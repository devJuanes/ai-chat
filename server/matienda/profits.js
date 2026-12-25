import { bucketsOf } from '../../src/core/profits.js';
import { SOLD } from './customers.js';
import { fail, one, query, sql } from './sql.js';
import { readJson } from './util.js';

const DAYS = [7, 30, 90];
const DAY = sql`(created_at AT TIME ZONE 'America/Bogota')::date`;
const TODAY = sql`(NOW() AT TIME ZONE 'America/Bogota')::date`;

/** Cada venta con lo que se cobró, ya sin su parte del cupón, y lo que costaba. El envío no cuenta. */
const linesOf = (store, days, skip = 0) => sql`SELECT i.product_id, i.order_id, i.name, i.image, i.quantity, o.created_at,
    i.price * i.quantity * GREATEST(0, 1 - COALESCE(o.discount::numeric / NULLIF(o.subtotal, 0), 0)) AS sales,
    COALESCE(NULLIF(i.cost, 0), p.cost, 0) * i.quantity AS cost
  FROM matienda_order_items i
  JOIN (SELECT id, discount, subtotal, created_at FROM matienda_orders WHERE store_id = ${store.id} AND currency = ${store.currency} AND ${SOLD}
    ${days ? sql`AND ${DAY} > ${TODAY} - ${days + skip} AND ${DAY} <= ${TODAY} - ${skip}` : sql``}) o ON o.id = i.order_id
  LEFT JOIN matienda_products p ON p.id = i.product_id AND p.store_id = ${store.id}`;
// La utilidad sale solo de lo que tiene costo; lo demás se cuenta aparte para no inflarla.
const SUMS = sql`COUNT(DISTINCT order_id) AS orders, COALESCE(SUM(quantity), 0) AS units, COALESCE(ROUND(SUM(sales)), 0) AS sales,
  COALESCE(ROUND(SUM(sales) FILTER (WHERE cost > 0)), 0) AS costed, COALESCE(SUM(cost), 0) AS cost`;
const view = (row) => {
  const [orders, units, sales, costed, cost] = ['orders', 'units', 'sales', 'costed', 'cost'].map((key) => Number(row[key]));
  return { orders, units, sales, costed, cost, profit: costed - cost, margin: costed ? Math.round(((costed - cost) / costed) * 100) : 0 };
};
/** Junta ventas y costos: hacen falta los dos permisos. */
const check = (can) => { if (!can('pedidos') || !can('inventario')) throw fail('No tienes permiso para ver las ganancias.', 403); };

export async function productProfit({ store, can }, id) {
  check(can);
  return view(await one(sql`SELECT ${SUMS} FROM (${linesOf(store)}) l WHERE product_id = ${id}`));
}

export async function listProfits({ store, can }, params) {
  check(can);
  const days = DAYS.includes(Number(params.days)) ? Number(params.days) : 0;
  const [total, before, rows, daily, today, catalog] = await Promise.all([
    one(sql`SELECT ${SUMS} FROM (${linesOf(store, days)}) l`),
    days ? one(sql`SELECT ${SUMS} FROM (${linesOf(store, days, days)}) l`) : null,
    query(sql`SELECT l.*, p.name AS now_name, p.images, p.id AS live FROM (SELECT product_id, (ARRAY_AGG(name ORDER BY created_at DESC))[1] AS name, (ARRAY_AGG(image ORDER BY created_at DESC))[1] AS image, ${SUMS} FROM (${linesOf(store, days)}) x GROUP BY product_id) l
      LEFT JOIN matienda_products p ON p.id = l.product_id AND p.store_id = ${store.id} ORDER BY l.costed - l.cost DESC, l.sales DESC, l.product_id LIMIT 200`),
    query(sql`SELECT to_char(${DAY}, 'YYYY-MM-DD') AS day, ${SUMS} FROM (${linesOf(store, days)}) l GROUP BY 1 ORDER BY 1`),
    one(sql`SELECT to_char(${TODAY}, 'YYYY-MM-DD') AS day`),
    // Si una talla o un color tiene su propio precio, cuenta el más bajo: ahí es donde se puede perder.
    query(sql`SELECT p.id, p.name, p.images, p.cost, COALESCE(v.low, p.price) AS price, COALESCE(v.low <> v.high, FALSE) AS several FROM matienda_products p
      LEFT JOIN (SELECT v.product_id, MIN(COALESCE(v.price, q.price)) AS low, MAX(COALESCE(v.price, q.price)) AS high FROM matienda_variants v JOIN matienda_products q ON q.id = v.product_id WHERE v.store_id = ${store.id} GROUP BY v.product_id) v ON v.product_id = p.id
      WHERE p.store_id = ${store.id} AND p.status = 'activo' ORDER BY LOWER(p.name) LIMIT 1000`),
  ]);
  const cover = (images, other = '') => readJson(images, [])[0] || other;
  return {
    days, total: view(total), before: before ? view(before) : null,
    ...bucketsOf(daily.map((row) => ({ day: row.day, ...view(row) })), today.day, days),
    missing: catalog.filter((row) => !Number(row.cost)).length,
    items: rows.map((row) => ({ id: row.product_id, live: Boolean(row.live), name: row.now_name || row.name, image: cover(row.images, row.image || ''), ...view(row) })),
    catalog: catalog.map((row) => ({ id: row.id, name: row.name, image: cover(row.images), price: Number(row.price), cost: Number(row.cost), several: Boolean(row.several) })),
  };
}
