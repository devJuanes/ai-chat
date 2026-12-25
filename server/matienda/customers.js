import { join, one, query, sql } from './sql.js';
import { int, line } from './util.js';

const PAGE = 30;
const SORTS = { recientes: sql`last_at DESC`, compras: sql`spent DESC, last_at DESC`, pedidos: sql`orders DESC, last_at DESC`, nombre: sql`LOWER(name)` };
// Misma regla que el Resumen: una cotización cuenta como venta cuando la tienda la confirma.
export const SOLD = sql`status <> 'cancelado' AND (kind = 'pedido' OR status <> 'nuevo')`;

/** Quién ha pedido, sin cuentas ni registro: cada persona es su correo o, si no dejó, su celular. */
export async function listCustomers({ store }, params) {
  const people = sql`SELECT COALESCE(NULLIF(LOWER(customer_email), ''), customer_phone) AS id,
      (ARRAY_AGG(customer_name ORDER BY created_at DESC))[1] AS name, (ARRAY_AGG(customer_email ORDER BY created_at DESC))[1] AS email,
      (ARRAY_AGG(customer_phone ORDER BY created_at DESC))[1] AS phone, COALESCE((ARRAY_AGG(city ORDER BY created_at DESC) FILTER (WHERE city <> ''))[1], '') AS city,
      COUNT(*) AS orders, COUNT(*) FILTER (WHERE ${SOLD}) AS sales, COALESCE(SUM(total) FILTER (WHERE ${SOLD} AND currency = ${store.currency}), 0) AS spent,
      MIN(created_at) AS first_at, MAX(created_at) AS last_at
    FROM matienda_orders WHERE store_id = ${store.id} GROUP BY 1`;
  const where = [sql`TRUE`];
  const q = line(params.q, 80);
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    const digits = q.replace(/\D/g, '');
    where.push(sql`(name ILIKE ${like} OR email ILIKE ${like} OR city ILIKE ${like} ${digits.length > 2 ? sql`OR phone LIKE ${`%${digits}%`}` : sql``})`);
  }
  if (params.ver === 'nuevos') where.push(sql`first_at > NOW() - INTERVAL '30 days'`);
  if (params.ver === 'vuelven') where.push(sql`sales > 1`);
  const page = int(params.page, 1, 1000);
  const [totals, rows] = await Promise.all([
    one(sql`SELECT COUNT(*) AS todos, COUNT(*) FILTER (WHERE first_at > NOW() - INTERVAL '30 days') AS nuevos, COUNT(*) FILTER (WHERE sales > 1) AS vuelven, COUNT(*) FILTER (WHERE sales > 0) AS buyers, COALESCE(SUM(spent), 0) AS spent FROM (${people}) p`),
    query(sql`SELECT * FROM (${people}) p WHERE ${join(where, ' AND ')} ORDER BY ${SORTS[params.sort] || SORTS.recientes}, id LIMIT ${PAGE + 1} OFFSET ${(page - 1) * PAGE}`),
  ]);
  return {
    items: rows.slice(0, PAGE).map((row) => ({ ...row, orders: Number(row.orders), sales: Number(row.sales), spent: Number(row.spent) })), more: rows.length > PAGE, page,
    totals: Object.fromEntries(Object.entries(totals).map(([name, value]) => [name, Number(value)])),
  };
}
