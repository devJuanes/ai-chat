/** Historial del equipo: quién hizo qué. */
import { newId } from '../db.js';
import { insert, one, query, sql } from './sql.js';
import { line } from './util.js';
import { tell } from './live.js';

/** Un fallo aquí nunca frena el trabajo. Lo mismo repetido en diez minutos cuenta una vez. */
export async function log({ store, member }, kind, body, link = '') {
  try {
    const text = line(body, 160);
    const same = await one(sql`UPDATE matienda_activity SET created_at = NOW() WHERE store_id = ${store.id} AND user_id = ${member.user_id} AND body = ${text} AND link = ${link} AND created_at > NOW() - INTERVAL '10 minutes' RETURNING id`);
    if (!same) await query(insert('matienda_activity', { id: newId(), store_id: store.id, user_id: member.user_id, user_name: member.name || member.email, kind, body: text, link }));
    tell(store.id, 'equipo');
  } catch (err) {
    console.warn('[matienda] historial', err.message);
  }
}

const PAGE = 25;
const plain = (column) => sql`TRANSLATE(LOWER(${column}), 'áéíóúüñ', 'aeiouun')`;

/** `who` es "yo" u "otros"; `user`, una persona. `limit` trae solo lo último, sin contar ni buscar filtros. */
export async function listActivity({ store, member }, params) {
  const where = [sql`store_id = ${store.id}`];
  if (params.user) where.push(sql`user_id = ${String(params.user)}`);
  else if (params.who === 'yo') where.push(sql`user_id = ${member.user_id}`);
  else if (params.who === 'otros') where.push(sql`user_id <> ${member.user_id}`);
  if (params.kind) where.push(sql`kind = ${String(params.kind)}`);
  const days = Math.min(365, Math.floor(Number(params.days)) || 0);
  if (days > 0) where.push(sql`(created_at AT TIME ZONE 'America/Bogota')::date > (NOW() AT TIME ZONE 'America/Bogota')::date - ${days}::int`);
  const q = line(params.q, 60).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (q) { const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`; where.push(sql`(${plain(sql`body`)} LIKE ${like} OR ${plain(sql`user_name`)} LIKE ${like})`); }
  const all = where.reduce((a, b) => sql`${a} AND ${b}`);
  const read = (size, skip) => query(sql`SELECT id, user_id, user_name, kind, body, link, created_at FROM matienda_activity WHERE ${all} ORDER BY created_at DESC, id DESC LIMIT ${size}::int OFFSET ${skip}::int`);

  const limit = Math.min(PAGE, Math.floor(Number(params.limit)) || 0);
  if (limit > 0) { const rows = await read(limit + 1, 0); return { items: rows.slice(0, limit), more: rows.length > limit }; }
  const page = Math.min(4000, Math.max(1, Math.floor(Number(params.page)) || 1));
  // Los filtros salen de lo que de verdad hay en el historial, también de quien ya no está en el equipo.
  const [items, count, people, kinds] = await Promise.all([
    read(PAGE, (page - 1) * PAGE),
    one(sql`SELECT COUNT(*)::int AS total FROM matienda_activity WHERE ${all}`),
    query(sql`SELECT DISTINCT ON (user_id) user_id AS id, user_name AS name FROM matienda_activity WHERE store_id = ${store.id} ORDER BY user_id, created_at DESC`),
    query(sql`SELECT DISTINCT kind FROM matienda_activity WHERE store_id = ${store.id}`),
  ]);
  const total = count?.total || 0;
  return { items, page, size: PAGE, total, more: page * PAGE < total, people, kinds: kinds.map((row) => row.kind), me: member.user_id };
}
