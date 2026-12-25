import { newId } from '../db.js';
import { insert, fail, isDuplicate, join, one, query, sql } from './sql.js';
import { syncRating, syncStoreRating } from './products.js';
import { notify } from './stores.js';
import { openStore, productPage } from './public.js';
import { tell } from './live.js';
import { int, line, sha, text } from './util.js';

/** Una calificación por persona, aunque compre varias veces: se reconoce por el correo del pedido. */
const visitorOf = (order) => `cliente:${sha(`${order.store_id}:${order.customer_email}`).slice(0, 40)}`;

/** Lo que esta persona ya calificó: { tienda: 5, [producto]: 4 }. */
export async function ratingsOf(order) {
  const visitor = visitorOf(order);
  const [store, products] = await Promise.all([
    one(sql`SELECT rating FROM matienda_store_reviews WHERE store_id = ${order.store_id} AND visitor = ${visitor}`),
    query(sql`SELECT product_id, rating FROM matienda_reviews WHERE store_id = ${order.store_id} AND visitor = ${visitor}`),
  ]);
  return { ...Object.fromEntries(products.map((row) => [row.product_id, row.rating])), tienda: store?.rating || 0 };
}

const tokens = (list) => (Array.isArray(list) ? list : [list]).map(String).filter((item) => /^[\w-]{20,60}$/.test(item)).slice(0, 40);
/** El pedido entregado con el que se puede calificar. Con `productId`, uno que lo traiga. */
async function boughtWith(store, list, productId) {
  const known = tokens(list);
  if (!known.length) return null;
  const has = productId ? sql`AND EXISTS (SELECT 1 FROM matienda_order_items i WHERE i.order_id = o.id AND i.product_id = ${productId})` : sql``;
  return one(sql`SELECT o.token, o.store_id, o.customer_name, o.customer_email FROM matienda_orders o WHERE o.store_id = ${store.id} AND o.status = 'entregado' AND o.token IN (${join(known)}) ${has} ORDER BY o.created_at DESC LIMIT 1`);
}

/** Si este navegador recibió el producto, dice con qué pedido se califica y qué nota le puso. */
export async function canRate(slug, productId, body) {
  const store = await openStore(slug);
  const order = store.reviews_on ? await boughtWith(store, body.tokens || [], productId) : null;
  return order ? { order: order.token, rating: (await ratingsOf(order))[productId] || 0 } : { order: '', rating: 0 };
}

/** Guarda la nota apenas se toca una estrella; el comentario puede llegar después. */
async function save(table, match, row) {
  const change = async () => {
    const old = await one(sql`SELECT id, rating, comment FROM ${table} WHERE ${match}`);
    if (!old) return null;
    await query(sql`UPDATE ${table} SET rating = ${row.rating}, comment = ${row.comment || old.comment} WHERE id = ${old.id}`);
    return { fresh: Boolean(row.comment && row.comment !== old.comment) };
  };
  const done = await change();
  if (done) return done;
  try { await query(insert(table.text, row)); } catch (err) {
    // Dos toques a la vez: gana el primero y este lo corrige.
    if (!isDuplicate(err)) throw err;
    return change();
  }
  return { fresh: true };
}
const stars = (rating) => `${rating} ${rating === 1 ? 'estrella' : 'estrellas'}`;

async function read(slug, body, productId) {
  const store = await openStore(slug);
  if (!store.reviews_on) throw fail('Esta tienda no recibe calificaciones.', 403);
  const rating = int(body.rating, 0, 5, 0);
  if (!rating) throw fail('Elige cuántas estrellas le das.');
  const order = await boughtWith(store, body.order || '', productId);
  if (!order) throw fail(productId ? 'Solo puede calificarlo quien ya lo recibió.' : 'Puedes calificar la tienda cuando recibas tu pedido.', 403);
  return { store, row: { id: newId(), store_id: store.id, visitor: visitorOf(order), name: line(order.customer_name, 50).split(' ').slice(0, 2).join(' '), rating, comment: text(body.comment, 600), verified: true } };
}

export async function addReview(slug, productId, body) {
  const { store, row } = await read(slug, body, productId);
  const product = await one(sql`SELECT id, name FROM matienda_products WHERE id = ${productId} AND store_id = ${store.id}`);
  if (!product) throw fail('Este producto ya no está disponible.', 404);
  const { fresh } = await save(sql`matienda_reviews`, sql`product_id = ${productId} AND visitor = ${row.visitor}`, { ...row, product_id: productId });
  await syncRating(productId);
  tell(store.id, 'resenas');
  if (fresh) await notify(store.id, 'resenas', 'resena', `${stars(row.rating)} para ${product.name}`, `${row.name}${row.comment ? `: ${row.comment}` : ''}`, '/matienda/resenas');
  return productPage(slug, productId).catch(() => ({ reviews: [] }));
}

/** Reseña de la tienda completa: atención, envío, empaque. */
export async function addStoreReview(slug, body) {
  const { store, row } = await read(slug, body);
  const { fresh } = await save(sql`matienda_store_reviews`, sql`store_id = ${store.id} AND visitor = ${row.visitor}`, row);
  await syncStoreRating(store.id);
  tell(store.id, 'resenas');
  if (fresh) await notify(store.id, 'resenas', 'resena', `${stars(row.rating)} para tu tienda`, `${row.name}${row.comment ? `: ${row.comment}` : ''}`, '/matienda/resenas?ver=tienda');
  return { ok: true };
}
