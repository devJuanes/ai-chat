import { getDb } from '../db.js';
import { inviteMail } from './mails.js';

/**
 * Avisa por correo a quien pasa a "invitado" en lista_de_espera, aunque el cambio se haga a mano en MatuDB.
 * invited_at guarda cuándo se envió: cada persona recibe la invitación una sola vez.
 * Para repetirla: UPDATE lista_de_espera SET invited_at = NULL WHERE email = '…';
 */
const EVERY_MS = 60 * 1000;
const BATCH = 10;
const MAX_WAIT_MS = 6 * 60 * 60 * 1000;

const query = async (sql) => {
  const { data, error } = await getDb().rpc(sql);
  if (error) throw new Error(error.message || String(error));
  return data || [];
};

/** Aparta y devuelve a los que faltan. En una sola orden, para que dos servidores no inviten a la misma persona. */
const claimPending = () => query(`UPDATE lista_de_espera SET invited_at = NOW()
  WHERE invited_at IS NULL AND id IN (
    SELECT id FROM lista_de_espera
    WHERE app = 'matuenglish' AND LOWER(TRIM(status)) = 'invitado' AND invited_at IS NULL
    ORDER BY created_at LIMIT ${BATCH} FOR UPDATE SKIP LOCKED
  ) RETURNING id, name, email`);

async function release(rows) {
  const ids = rows.map((row) => String(row.id)).filter((id) => /^[\w-]+$/.test(id));
  if (ids.length) await query(`UPDATE lista_de_espera SET invited_at = NULL WHERE id IN (${ids.map((id) => `'${id}'`).join(',')})`);
}

/** La dirección no existe o no recibe: insistir no sirve. */
const badAddress = (err) => err?.code === 'EENVELOPE' && err?.command === 'RCPT TO' && err?.responseCode >= 550 && err?.responseCode <= 553;

/** Envía las invitaciones pendientes. Si el correo falla, las devuelve a la fila y lanza el error. */
export async function sendInvites({ sendMail, claim = claimPending, giveBack = release }) {
  const rows = await claim();
  let sent = 0;
  for (const [index, row] of rows.entries()) {
    try {
      await sendMail({ to: row.email, ...inviteMail(row) });
      sent += 1;
    } catch (err) {
      if (badAddress(err)) {
        console.warn('[invitaciones] dirección rechazada, fila', row.id);
        continue;
      }
      await giveBack(rows.slice(index));
      throw err;
    }
  }
  return sent;
}

/** Revisa cada minuto. Tras un fallo espera cada vez más: insistir con una clave mala bloquea la cuenta de correo. */
export function startInvites({ sendMail }) {
  let wait = EVERY_MS;
  const tick = async () => {
    try {
      const sent = await sendInvites({ sendMail });
      if (sent) console.log(`[invitaciones] enviadas: ${sent}`);
      wait = EVERY_MS;
    } catch (err) {
      wait = Math.min(Math.max(wait * 2, 15 * 60 * 1000), MAX_WAIT_MS);
      console.warn(`[invitaciones] correo: ${err?.message || err}. Reintento en ${Math.round(wait / 60000)} min.`);
    }
    setTimeout(tick, wait).unref();
  };
  setTimeout(tick, 10 * 1000).unref();
}
