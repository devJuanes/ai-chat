/** Avisos del navegador: llegan aunque la pestaña esté en segundo plano, minimizada o cerrada. */
import { sendNotification } from 'web-push';
import { ensureVapid } from '../matutrade/notify.js';
import { insert, fail, query, sql } from './sql.js';
import { line } from './util.js';

// Solo los servicios de avisos de los navegadores: así nadie usa el servidor para llamar a otra parte.
const HOSTS = /(?:^|\.)(?:fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;

export const pushKey = async () => ({ key: await ensureVapid() });

export async function savePush(userId, body) {
  const { endpoint, keys } = body.subscription || {};
  let host = '';
  try { const url = new URL(endpoint); host = url.protocol === 'https:' ? url.hostname : ''; } catch { /* no es una dirección */ }
  if (!HOSTS.test(host) || endpoint.length > 1000 || !keys?.p256dh || !keys?.auth) throw fail('Este navegador no pudo activar los avisos.');
  const data = JSON.stringify({ endpoint, keys: { p256dh: line(keys.p256dh, 200), auth: line(keys.auth, 100) } });
  await query(sql`${insert('matienda_push', { endpoint, user_id: userId, data })} ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, data = EXCLUDED.data`);
  return { ok: true };
}
export async function dropPush(userId, body) {
  await query(sql`DELETE FROM matienda_push WHERE endpoint = ${String(body.endpoint || '')} AND user_id = ${userId}`);
  return { ok: true };
}

/** Una notificación por aviso, a cada navegador de quien tenga el permiso. */
export async function pushToTeam(storeId, permission, note) {
  const rows = await query(sql`SELECT p.endpoint, p.data FROM matienda_push p JOIN matienda_members m ON m.user_id = p.user_id JOIN matienda_stores s ON s.id = m.store_id
    WHERE m.store_id = ${storeId} AND (s.owner_id = m.user_id OR ${permission} = ANY(string_to_array(m.permissions, ','))) LIMIT 100`);
  if (!rows.length) return;
  await ensureVapid();
  await Promise.all(rows.map(async (row) => {
    try {
      await sendNotification(JSON.parse(row.data), JSON.stringify(note), { TTL: 86400, urgency: 'high' });
    } catch (err) {
      // Ese navegador ya no existe o quitó el permiso.
      if ([404, 410].includes(err.statusCode)) await query(sql`DELETE FROM matienda_push WHERE endpoint = ${row.endpoint}`);
      else console.warn('[matienda] aviso del navegador', err.statusCode || err.message);
    }
  }));
}
