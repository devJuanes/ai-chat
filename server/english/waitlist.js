import { checkWaitlist } from '../../src/core/waitlist.js';
import { getDb, newId } from '../db.js';
import { waitlistMail } from './mails.js';

const APP = 'matuenglish';
const WINDOW_MS = 10 * 60 * 1000;
// Alto a propósito: un salón entero puede inscribirse desde la misma red.
const MAX_PER_WINDOW = 60;
const hits = new Map();

function fail(message, status, code) {
  return Object.assign(new Error(message), { status, code });
}

/** La última IP de la cadena la escribe nuestro proxy; las anteriores las puede inventar quien llama. */
function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim() || req.socket?.remoteAddress || '';
}

function tooMany(ip) {
  const now = Date.now();
  for (const [key, times] of hits) if (now - times.at(-1) > WINDOW_MS) hits.delete(key);
  const recent = (hits.get(ip) || []).filter((at) => now - at <= WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

async function findByEmail(email) {
  const { data, error } = await getDb().from('lista_de_espera').select('id, status').eq('app', APP).eq('email', email).limit(1);
  if (error) throw fail('No pudimos consultar la lista. Inténtalo de nuevo.', 503);
  return data?.[0] || null;
}

/** Guarda a la persona. Si el correo ya estaba responde igual, para no revelar quién está en la lista. Devuelve los datos solo si es nueva. */
export async function joinWaitlist(input) {
  const { values, errors, ok } = checkWaitlist(input);
  if (!ok) throw fail(Object.values(errors)[0], 400);
  if (await findByEmail(values.email)) return null;
  const { error } = await getDb().from('lista_de_espera').insert({ id: newId(), app: APP, ...values, status: 'esperando' });
  // Dos envíos a la vez chocan con el correo único: si ya quedó guardado, está bien.
  if (!error) return values;
  if (await findByEmail(values.email)) return null;
  throw fail('No pudimos guardar tus datos. Inténtalo de nuevo.', 503);
}

/** Mientras el registro esté cerrado, solo crea cuenta quien tenga el estado "invitado" en la lista. */
export async function assertInvited(email) {
  const row = await findByEmail(String(email || '').trim().toLowerCase());
  if (String(row?.status || '').trim().toLowerCase() === 'invitado') return;
  throw fail('El registro todavía no está abierto para este correo. Únete a la lista de espera y te avisamos.', 403, 'waitlist');
}

export function registerWaitlistRoutes(app, { sendMail }) {
  app.post('/api/matuenglish/waitlist', async (req, res) => {
    try {
      // Campo invisible para las personas: solo lo llenan los robots.
      if (req.body?.website) return res.status(201).json({ ok: true });
      if (tooMany(clientIp(req))) throw fail('Hay muchos registros desde tu red. Espera unos minutos.', 429);
      const added = await joinWaitlist(req.body);
      // Sin esperar: la persona ya quedó en la lista aunque el correo falle.
      if (added) sendMail({ to: added.email, ...waitlistMail(added) }).catch((err) => console.warn('[waitlist] correo', err?.message || err));
      return res.status(201).json({ ok: true });
    } catch (err) {
      return res.status(err.status || 503).json({ error: { message: err.status ? err.message : 'No pudimos guardar tus datos. Inténtalo de nuevo.' } });
    }
  });
}
