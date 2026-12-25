import crypto from 'node:crypto';
import { SignatureVerificationError } from 'landapay';
import { newId } from '../db.js';
import { ratingsOf } from './reviews.js';
import { CODE_CHARS, MAX_UNITS, ONLINE_METHODS, ORDER_STATUS, PAYMENT_STATUS, PAY_METHODS, canMove, cleanCode, cleanWhatsapp, emailOk, freeShipping, payPath, shippingFor, toCents } from '../../src/core/matienda.js';
import { assign, fail, insert, insertAll, isDuplicate, join, one, query, sql } from './sql.js';
import { moveOrderStock, variantName } from './products.js';
import { closeLinks, linkOf, onlineReady, payUrl, readEvent, readPayment, recordPayment } from './landa.js';
import { notify, payMethods } from './stores.js';
import { chatMail, orderClientMail, orderStoreMail, orderUpdateMail, purchasesMail } from './mails.js';
import { log } from './activity.js';
import { couponValue, findCoupon, giveBack, publicCoupon, takeCoupon } from './coupons.js';
import { emit, orderRoom, tell, tellOrder } from './live.js';
import { image, int, line, newToken, omit, readJson, text, tooMany } from './util.js';

let post = async () => {};
/** Quien arranca el servidor dice cómo se envía el correo. Un fallo de correo nunca tumba un pedido. */
export function setMailer(send) {
  post = (to, mail) => (to ? send({ to, ...mail }).catch((err) => console.warn('[matienda] correo', err?.message || err)) : null);
}

const QUIET = 2 * 60 * 1000;
const waiting = new Map();
/**
 * Correos del chat: el primer mensaje sale de una vez. Si escriben varios seguidos,
 * los siguientes llegan juntos en un solo correo a los dos minutos.
 */
function chatPost(id, to, mail, message) {
  if (!to) return;
  const open = waiting.get(id);
  if (open) { open.push(message); return; }
  waiting.set(id, []);
  post(to, mail([message]));
  const later = () => {
    const list = waiting.get(id);
    waiting.delete(id);
    if (!list?.length) return;
    post(to, mail(list));
    waiting.set(id, []);
    setTimeout(later, QUIET).unref();
  };
  setTimeout(later, QUIET).unref();
}

/** Código corto que el cliente lee y dicta. Sin 0, 1, I, L, O ni U para que no se confundan. */
const newCode = () => Array.from({ length: 8 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join('');
const orderView = (row) => ({ ...row, discount: Number(row.discount || 0), subtotal: Number(row.subtotal), shipping: Number(row.shipping), total: Number(row.total) });
/** Sin el costo: esto también lo recibe el cliente. */
const itemsOf = async (orderId) => (await query(sql`SELECT * FROM matienda_order_items WHERE order_id = ${orderId} ORDER BY id`)).map((row) => ({ ...omit(row, 'cost'), price: Number(row.price) }));
const messagesOf = (orderId) => query(sql`SELECT id, author, author_name, body, image, read_at IS NOT NULL AS read, created_at FROM matienda_messages WHERE order_id = ${orderId} ORDER BY created_at, id LIMIT 500`);
async function say(order, author, name, body, photo = '') {
  await query(insert('matienda_messages', { id: newId(), store_id: order.store_id, order_id: order.id, author, author_name: name, body, image: photo }));
  tellOrder(order, author === 'sistema' ? 'pedidos' : 'mensajes');
}
/** Mensaje escrito o foto. */
function readMessage(body) {
  const message = { body: text(body.body, 1000), image: image(body.image) };
  if (!message.body && !message.image) throw fail('Escribe un mensaje.');
  return message;
}

/** Formas de pago que la tienda tiene listas. */
export function openMethods(store) {
  return Object.entries(payMethods(store)).filter(([id, method]) => method.on && (id !== 'landapay' || (onlineReady() && store.currency === 'COP'))).map(([id, method]) => ({ id, text: method.text }));
}

/** Los precios y el total salen siempre de la base; del navegador solo se aceptan productos y cantidades. */
async function readCart(store, list) {
  const wanted = new Map();
  for (const item of (Array.isArray(list) ? list : []).slice(0, 60)) {
    const id = `${item?.product_id}|${item?.variant_id || ''}`;
    wanted.set(id, Math.min(MAX_UNITS, (wanted.get(id) || 0) + int(item?.quantity, 1, MAX_UNITS)));
  }
  if (!wanted.size) throw fail('Tu carrito está vacío.');
  const ids = [...new Set([...wanted.keys()].map((id) => id.split('|')[0]))];
  const products = await query(sql`SELECT * FROM matienda_products WHERE store_id = ${store.id} AND status = 'activo' AND id IN (${join(ids)})`);
  const variants = await query(sql`SELECT * FROM matienda_variants WHERE store_id = ${store.id} AND product_id IN (${join(ids)})`);
  return [...wanted].map(([id, quantity]) => {
    const [productId, variantId] = id.split('|');
    const product = products.find((item) => item.id === productId);
    const own = variants.filter((item) => item.product_id === productId);
    const variant = own.find((item) => item.id === variantId);
    if (!product || (variantId && !variant)) throw fail('Un producto de tu carrito ya no está disponible. Quítalo e inténtalo de nuevo.', 409, 'cart');
    if (own.length && !variant) throw fail(`Elige el color y la talla de ${product.name}.`, 409, 'cart');
    return {
      product_id: productId, sku: product.sku, variant_id: variant?.id || null, name: product.name, variant: variantName(variant),
      image: variant?.image || readJson(product.images, [])[0] || '', price: Number(variant?.price ?? product.price), cost: Number(product.cost || 0), quantity,
    };
  });
}

export async function placeOrder(store, body) {
  if (store.mode === 'catalogo') throw fail('Esta tienda no recibe pedidos por aquí. Escríbele directamente.', 403);
  const kind = store.mode === 'venta' ? 'pedido' : 'cotizacion';
  const customer = {
    customer_name: line(body.name, 80), customer_email: line(body.email, 160).toLowerCase(), customer_phone: cleanWhatsapp(body.phone),
    delivery: body.delivery === 'recoger' ? 'recoger' : 'envio', city: line(body.city, 80), address: line(body.address, 200), notes: text(body.notes, 600),
  };
  if (customer.customer_name.length < 2) throw fail('Escribe tu nombre.');
  if (!customer.customer_phone) throw fail('Revisa tu número de WhatsApp.');
  if (!emailOk(customer.customer_email)) throw fail('Revisa tu correo. Ahí te llega el resumen.');
  if (customer.delivery === 'envio' ? !store.delivery_on : !store.pickup_on) throw fail('Elige otra forma de entrega.');
  if (customer.delivery === 'recoger') Object.assign(customer, { city: '', address: '' });
  else if (!customer.city || (kind === 'pedido' && !customer.address)) throw fail('Escribe la ciudad y la dirección de entrega.');

  const methods = openMethods(store);
  const method = kind === 'pedido' ? methods.find((item) => item.id === body.payment_method) : null;
  if (kind === 'pedido' && methods.length && !method) throw fail('Elige cómo vas a pagar.');

  const items = await readCart(store, body.items);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = shippingFor(store, subtotal, customer.delivery);
  const coupon = kind === 'pedido' && body.coupon ? await findCoupon(store, body.coupon, { subtotal, email: customer.customer_email, phone: customer.customer_phone }) : null;
  const discount = couponValue(coupon, subtotal, shipping);
  const total = subtotal - discount + shipping;
  if (kind === 'pedido' && body.total !== undefined && Number(body.total) !== total) throw fail('Un precio cambió mientras comprabas. Revisa el total y confirma otra vez.', 409, 'price');

  const order = {
    id: newId(), store_id: store.id, code: newCode(), token: newToken(), kind, ...customer,
    payment_method: method?.id || (kind === 'pedido' ? 'acordar' : ''), currency: store.currency, subtotal, discount, coupon: coupon?.code || '', shipping, total,
    status: 'nuevo', payment_status: 'pendiente', stock_taken: kind === 'pedido',
  };
  // En línea primero se paga: el pedido nace cuando la pasarela aprueba el pago.
  if (method?.id === 'landapay' && total > 0) return openCheckout(store, order, items);
  // Un cupón cubrió todo: no hay nada que cobrar.
  if (method?.id === 'landapay') Object.assign(order, { status: 'confirmado', payment_status: 'pagado' });
  order.number = await nextNumber(store.id);
  const { number } = order;
  if (coupon) await takeCoupon(coupon);
  try {
    if (kind === 'pedido') await moveOrderStock(store, order, items, -1);
  } catch (err) {
    if (coupon) await giveBack(store.id, coupon.code);
    throw err;
  }
  try {
    await query(insert('matienda_orders', order));
    await query(insertAll('matienda_order_items', items.map((item) => ({ id: newId(), order_id: order.id, ...item }))));
  } catch (err) {
    await query(sql`DELETE FROM matienda_orders WHERE id = ${order.id}`).catch(() => {});
    if (kind === 'pedido') await moveOrderStock(store, order, items, 1).catch((back) => console.warn('[matienda] devolver existencias', back.message));
    if (coupon) await giveBack(store.id, coupon.code)?.catch(() => {});
    throw err;
  }
  tellOrder(order);
  await notify(store.id, 'pedidos', kind, kind === 'pedido' ? `Pedido #${number}` : `Cotización #${number}`, `${order.customer_name} · ${unitsOf(items)}`, `/matienda/pedidos/${order.id}`);
  post(store.email, orderStoreMail({ store, order, items }));
  post(order.customer_email, orderClientMail({ store, order, items, payInfo: method?.text }));
  if (kind === 'pedido') warnLow(store, items).catch((err) => console.warn('[matienda] aviso de existencias', err.message));
  return { token: order.token, number };
}
const nextNumber = async (storeId) => (await one(sql`UPDATE matienda_stores SET last_order = last_order + 1 WHERE id = ${storeId} RETURNING last_order`)).last_order;
const unitsOf = (items) => { const units = items.reduce((sum, item) => sum + item.quantity, 0); return `${units} ${units === 1 ? 'unidad' : 'unidades'}`; };

/* ---------- Pago en línea: primero se paga, después existe el pedido ---------- */

const HOLD = 24 * 60 * 60 * 1000;
/** Antes de cobrar se mira que haya unidades. Se descuentan cuando el pago se aprueba. */
async function checkStock(store, items) {
  const ids = join(items.map((item) => item.product_id));
  const [products, variants] = await Promise.all([query(sql`SELECT id, stock FROM matienda_products WHERE store_id = ${store.id} AND track_stock AND id IN (${ids})`), query(sql`SELECT id, stock FROM matienda_variants WHERE store_id = ${store.id} AND product_id IN (${ids})`)]);
  for (const item of items) {
    const product = products.find((row) => row.id === item.product_id);
    const left = product && (item.variant_id ? variants.find((row) => row.id === item.variant_id) : product)?.stock;
    if (product && Number(left) < item.quantity) throw fail(`No quedan suficientes unidades de ${item.name}${item.variant ? ` (${item.variant})` : ''}.`, 409, 'stock');
  }
}
async function openCheckout(store, order, items) {
  await checkStock(store, items);
  const url = await payUrl(store, order, { back: payPath(store.slug, order.token), until: new Date(Date.now() + HOLD) });
  await query(insert('matienda_checkouts', { id: order.id, store_id: store.id, token: order.token, data: JSON.stringify({ order, items }) }));
  // Los datos de quien no terminó de pagar no se guardan para siempre.
  query(sql`DELETE FROM matienda_checkouts WHERE created_at < NOW() - INTERVAL '15 days'`).catch(() => {});
  return { token: order.token, url };
}

async function checkoutBy(token) {
  const row = TOKEN.test(String(token)) && await one(sql`SELECT * FROM matienda_checkouts WHERE token = ${token}`);
  if (!row) throw fail('No encontramos esa compra. Vuelve a hacer tu pedido.', 404);
  return row;
}
/** Cómo va el pago: abierto, proceso, rechazado o pagado. Con "pagado" ya existe el pedido, con el mismo token. */
export async function checkoutState(token) {
  const row = await checkoutBy(token);
  if (await one(sql`SELECT 1 AS yes FROM matienda_orders WHERE id = ${row.id}`)) return { state: 'pagado' };
  return { state: row.status, reason: row.reason, total: readJson(row.data, {}).order?.total || 0, late: Date.now() - new Date(row.created_at).getTime() > HOLD };
}
/** Al volver de la pasarela. Se le pregunta a ella; lo que diga la dirección no se cree. */
export async function verifyCheckout(token, paymentId) {
  const row = await checkoutBy(token);
  if (!/^pay_[\w-]{4,80}$/.test(String(paymentId))) throw fail('No reconocemos ese pago.');
  const payment = await readPayment(paymentId).catch(() => null);
  if (!payment) return { ...await checkoutState(token), state: 'proceso' };
  const link = payment.paymentLink && await linkOf(payment.paymentLink);
  if (link?.order_id !== row.id) throw fail('Ese pago no es de esta compra.');
  await settle(payment);
  const now = await checkoutState(token);
  return payment.status === 'pending' && now.state !== 'pagado' ? { ...now, state: 'proceso' } : now;
}
/** Intentar otra vez con los mismos datos. */
export async function payCheckout(token) {
  const row = await checkoutBy(token);
  const now = await checkoutState(token);
  if (now.state === 'pagado') throw fail('Esta compra ya está pagada.', 409, 'paid');
  if (now.late) throw fail('Este pago venció. Revisa tu pedido y vuelve a intentarlo.', 409, 'late');
  const { order, items } = JSON.parse(row.data);
  const store = await one(sql`SELECT * FROM matienda_stores WHERE id = ${row.store_id}`);
  if (!store.published || !openMethods(store).some((item) => item.id === 'landapay')) throw fail('La tienda no está recibiendo pagos en línea.', 409);
  await checkStock(store, items);
  const url = await payUrl(store, order, { back: payPath(store.slug, order.token), until: new Date(new Date(row.created_at).getTime() + HOLD) });
  await query(sql`UPDATE matienda_checkouts SET status = 'abierto', reason = '' WHERE id = ${row.id}`);
  return { url };
}

/** El pago de una compra en espera fue aprobado: aquí nace su pedido. Si dos avisos llegan a la vez, solo uno lo crea. */
async function createPaid(row, payment) {
  const { order: draft, items } = JSON.parse(row.data);
  const store = await one(sql`SELECT * FROM matienda_stores WHERE id = ${row.store_id}`);
  const exact = payment.amountCop === draft.total;
  const order = {
    ...draft, number: await nextNumber(store.id), stock_taken: false, payment_ref: line(payment.id, 80), paid_with: line(payment.paymentMethod?.type, 40),
    ...(exact ? { status: 'confirmado', payment_status: 'pagado' } : null),
  };
  try {
    // En una sola orden: o queda el pedido con todos sus productos, o no queda nada.
    await query(sql`WITH new_order AS (${insert('matienda_orders', order)}) ${insertAll('matienda_order_items', items.map((item) => ({ id: newId(), order_id: order.id, ...item })))}`);
  } catch (err) {
    if (isDuplicate(err)) return null;
    throw err;
  }
  if (order.coupon) await query(sql`UPDATE matienda_coupons SET uses = uses + 1 WHERE store_id = ${store.id} AND code = ${order.coupon}`);
  let short = '';
  try {
    await moveOrderStock(store, order, items, -1);
    await query(sql`UPDATE matienda_orders SET stock_taken = TRUE WHERE id = ${order.id}`);
  } catch (err) {
    // Ya pagó: el pedido entra igual y la tienda decide si repone o devuelve el dinero.
    if (!err.status) console.warn('[matienda] existencias de un pedido pagado', err.message);
    short = err.status ? err.message : 'Revisa las existencias.';
    await query(sql`UPDATE matienda_orders SET status = 'nuevo' WHERE id = ${order.id}`);
    order.status = 'nuevo';
  }
  await say(order, 'sistema', '', exact ? PAID_NOTE : 'Recibimos tu pago. La tienda lo está revisando.');
  await notify(store.id, 'pedidos', 'pedido', `Pedido #${order.number} pagado`, short ? `${order.customer_name} ya pagó. ${short}` : `${order.customer_name} · ${unitsOf(items)}`, `/matienda/pedidos/${order.id}`);
  if (!exact) await notify(store.id, 'pedidos', 'pago', `Revisa el pago del pedido #${order.number}`, `${order.customer_name} pagó un valor distinto al total`, `/matienda/pedidos/${order.id}`);
  post(store.email, orderStoreMail({ store, order, items }));
  post(order.customer_email, orderClientMail({ store, order, items }));
  warnLow(store, items).catch((err) => console.warn('[matienda] aviso de existencias', err.message));
  return order;
}
const PAID_NOTE = 'Recibimos tu pago y tu pedido quedó confirmado.';

/** Avisa a bodega cuando una venta deja un producto por debajo de su mínimo. Un aviso por producto cada doce horas. */
async function warnLow(store, items) {
  const rows = await query(sql`SELECT id, name, stock FROM matienda_products WHERE store_id = ${store.id} AND track_stock AND stock <= low_stock AND id IN (${join(items.map((item) => item.product_id))})`);
  for (const row of rows) {
    if (tooMany(`low:${row.id}:${row.stock > 0}`, 1, 12 * 60 * 60 * 1000)) continue;
    await notify(store.id, 'inventario', 'stock', row.stock ? `Quedan ${row.stock} de ${row.name}` : `Se agotó ${row.name}`, 'Repón existencias para seguir vendiendo.', `/matienda/productos?ver=${row.id}`);
  }
}

/* ---------- Compras del cliente, sin cuenta ---------- */

export async function checkCoupon(store, body) {
  if (store.mode !== 'venta') throw fail('Esta tienda no recibe cupones.');
  const items = await readCart(store, body.items);
  return publicCoupon(await findCoupon(store, body.code, { subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0), email: line(body.email, 160).toLowerCase(), phone: cleanWhatsapp(body.phone) }));
}

/** Con el código del pedido y el correo o celular con que se hizo. El número consecutivo no sirve: se adivina. */
export async function findPurchase(store, body) {
  const code = cleanCode(body.code);
  const contact = line(body.contact, 160).toLowerCase();
  const phone = contact.includes('@') ? '' : cleanWhatsapp(contact);
  if (code.length < 8 || !(contact.includes('@') || phone)) throw fail('Escribe el código completo del pedido y el correo o celular con que lo hiciste.');
  if (tooMany(`track:${store.id}:${code}`, 12, 60 * 60 * 1000)) throw fail('Muchos intentos con ese pedido. Espera una hora.', 429);
  const row = await one(sql`SELECT token FROM matienda_orders WHERE store_id = ${store.id} AND code = ${code} AND (customer_email = ${contact} OR (customer_phone = ${phone || '-'}))`);
  if (!row) throw fail('No encontramos un pedido con esos datos. Revisa el código y el correo o celular.', 404);
  return { token: row.token };
}

const TOKEN = /^[\w-]{20,60}$/;
/** Resumen de los pedidos que este navegador ya conoce. */
export async function purchases(store, body) {
  const tokens = (Array.isArray(body.tokens) ? body.tokens : []).map(String).filter((item) => TOKEN.test(item)).slice(0, 40);
  if (!tokens.length) return { items: [] };
  const rows = await query(sql`SELECT o.token, o.code, o.number, o.kind, o.status, o.payment_status, o.payment_ref, o.total, o.currency, o.created_at,
      (SELECT COALESCE(SUM(quantity), 0) FROM matienda_order_items i WHERE i.order_id = o.id)::int AS units,
      (SELECT string_agg(name, ', ') FROM matienda_order_items i WHERE i.order_id = o.id) AS names,
      (SELECT image FROM matienda_order_items i WHERE i.order_id = o.id AND image <> '' ORDER BY id LIMIT 1) AS image,
      (SELECT COUNT(*) FROM matienda_messages m WHERE m.order_id = o.id AND m.author = 'tienda' AND m.read_at IS NULL)::int AS unread
    FROM matienda_orders o WHERE o.store_id = ${store.id} AND o.token IN (${join(tokens)}) ORDER BY o.created_at DESC`);
  return { items: rows.map(({ payment_ref: ref, ...row }) => { const blind = hidesPrices(row, store, ref); return { ...row, blind, total: blind ? 0 : Number(row.total), names: line(row.names, 140), image: row.image || '' }; }) };
}
/** Manda al correo los enlaces de sus pedidos. Nunca dice si ese correo compró o no. */
export async function mailPurchases(store, body) {
  const email = line(body.email, 160).toLowerCase();
  if (!emailOk(email)) throw fail('Revisa tu correo.');
  if (!tooMany(`compras:${store.id}:${email}`, 2, 60 * 60 * 1000)) {
    const orders = (await query(sql`SELECT * FROM matienda_orders WHERE store_id = ${store.id} AND customer_email = ${email} ORDER BY created_at DESC LIMIT 20`)).map(orderView);
    if (orders.length) post(email, purchasesMail({ store, orders }));
  }
  return { ok: true };
}
const hidesPrices = (order, store, ref) => order.kind === 'cotizacion' && !store.show_prices && order.status === 'nuevo' && ref !== 'cotizada';

/* ---------- Panel ---------- */

/**
 * Qué se puede filtrar en esta tienda: las formas de pago que ofrece hoy y lo que ya aparece en sus pedidos.
 * Una forma que se desactivó sigue saliendo mientras haya pedidos con ella, marcada con `off`.
 */
async function orderFilters(store) {
  const used = await query(sql`SELECT DISTINCT kind, payment_status, payment_method, paid_with FROM matienda_orders WHERE store_id = ${store.id}`);
  const paid = used.filter((row) => row.kind === 'pedido');
  const open = new Set(openMethods(store).map((item) => item.id));
  if (!open.size) open.add('acordar'); // Sin ninguna activa, los pedidos entran así.
  const seen = new Set(paid.map((row) => row.payment_method));
  return {
    kinds: ['pedido', 'cotizacion'].filter((kind) => used.some((row) => row.kind === kind)),
    pays: Object.keys(PAYMENT_STATUS).filter((id) => paid.some((row) => row.payment_status === id)),
    methods: Object.keys(PAY_METHODS).filter((id) => open.has(id) || seen.has(id)).map((id) => ({ id, off: !open.has(id) })),
    paid: Object.keys(ONLINE_METHODS).filter((id) => used.some((row) => row.paid_with === id)),
  };
}

const ORDER_SORT = { nuevos: sql`created_at DESC`, viejos: sql`created_at`, valor: sql`total DESC, created_at DESC` };
export async function listOrders({ store }, params) {
  const where = [sql`store_id = ${store.id}`];
  if (params.kind === 'pedido' || params.kind === 'cotizacion') where.push(sql`kind = ${params.kind}`);
  if (Object.hasOwn(PAYMENT_STATUS, String(params.pay))) where.push(sql`kind = 'pedido' AND payment_status = ${params.pay}`);
  if (Object.hasOwn(PAY_METHODS, String(params.method))) where.push(sql`kind = 'pedido' AND payment_method = ${params.method}`);
  if (Object.hasOwn(ONLINE_METHODS, String(params.with))) where.push(sql`paid_with = ${params.with}`);
  // El día empieza donde está quien mira: la fecha llega ya calculada.
  const since = new Date(String(params.since || ''));
  if (!Number.isNaN(since.getTime())) where.push(sql`created_at >= ${since.toISOString()}::timestamptz`);
  if (params.unread === '1') where.push(sql`EXISTS (SELECT 1 FROM matienda_messages m WHERE m.order_id = o.id AND m.author = 'cliente' AND m.read_at IS NULL)`);
  const q = line(params.q, 80);
  let product = sql`NULL`;
  if (/^#\s*\d+$/.test(q)) where.push(sql`number::text LIKE ${`${q.replace(/\D/g, '')}%`}`);
  else if (q) {
    // Sin importar tildes, mayúsculas ni los espacios del teléfono.
    const flat = (column) => sql`TRANSLATE(LOWER(${column}), 'áéíóúüñ', 'aeiouun')`;
    const like = `%${q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\\%_]/g, '\\$&')}%`;
    const digits = /^[\d\s()+.-]+$/.test(q) ? q.replace(/\D/g, '') : '';
    const code = cleanCode(q);
    product = sql`(SELECT i.name FROM matienda_order_items i WHERE i.order_id = o.id AND ${flat(sql`i.name`)} LIKE ${like} LIMIT 1)`;
    where.push(sql`(${flat(sql`customer_name`)} LIKE ${like} OR customer_email ILIKE ${like} OR ${flat(sql`city`)} LIKE ${like} OR ${product} IS NOT NULL
      ${digits ? sql`OR number::text LIKE ${`${digits}%`}` : sql``} ${digits.length > 2 ? sql`OR customer_phone LIKE ${`%${digits}%`}` : sql``} ${code.length > 2 ? sql`OR code LIKE ${`${code}%`}` : sql``})`);
  }
  const base = join(where, ' AND ');
  const status = Object.hasOwn(ORDER_STATUS, String(params.status)) ? sql`AND status = ${params.status}` : sql``;
  const page = int(params.page, 1, 1000);
  const [filters, counts, rows] = await Promise.all([orderFilters(store), query(sql`SELECT status, COUNT(*) AS n FROM matienda_orders o WHERE ${base} GROUP BY status`),
    query(sql`SELECT o.*, (SELECT COALESCE(SUM(quantity), 0) FROM matienda_order_items i WHERE i.order_id = o.id) AS units,
      (SELECT COUNT(*) FROM matienda_messages m WHERE m.order_id = o.id AND m.author = 'cliente' AND m.read_at IS NULL) AS unread, ${product} AS found
    FROM matienda_orders o WHERE ${base} ${status} ORDER BY ${ORDER_SORT[params.sort] || ORDER_SORT.nuevos} LIMIT 31 OFFSET ${(page - 1) * 30}`)]);
  return {
    items: rows.slice(0, 30).map((row) => ({ ...orderView(row), units: Number(row.units), unread: Number(row.unread), found: row.found || '' })), more: rows.length > 30, page, filters,
    counts: Object.fromEntries(counts.map((row) => [row.status, Number(row.n)])),
  };
}

async function findOrder(store, id) {
  const row = await one(sql`SELECT * FROM matienda_orders WHERE id = ${id} AND store_id = ${store.id}`);
  if (!row) throw fail('Ese pedido ya no existe.', 404);
  return orderView(row);
}
export async function getOrder({ store, can }, id) {
  const [order, messages, items] = await Promise.all([findOrder(store, id), can('mensajes') || can('pedidos') ? messagesOf(id) : [], itemsOf(id)]);
  return { ...order, items, messages, unread: messages.filter((item) => item.author === 'cliente' && !item.read).length };
}
/** El chat quedó a la vista: lo del otro lado pasa a leído. */
async function readFrom(order, author) {
  const rows = await query(sql`UPDATE matienda_messages SET read_at = NOW() WHERE order_id = ${order.id} AND author = ${author} AND read_at IS NULL RETURNING id`);
  if (rows.length) tellOrder(order, 'mensajes');
  return { ok: true };
}
export const readByStore = async ({ store }, id) => readFrom(await findOrder(store, id), 'cliente');
export async function typingStore({ store }, id) {
  const order = await findOrder(store, id);
  emit(orderRoom(order.id), { type: 'escribe' });
  return { ok: true };
}

export async function moveOrder(ctx, id, body) {
  const { store, member } = ctx;
  const [order, items] = await Promise.all([findOrder(store, id), itemsOf(id)]);
  const to = String(body.status);
  if (!canMove(order.status, to)) throw fail(`El pedido está ${ORDER_STATUS[order.status].name.toLowerCase()} y no puede pasar a ese estado.`, 409);
  // Solo una persona gana el cambio, aunque dos lo toquen a la vez.
  const won = await one(sql`UPDATE matienda_orders SET status = ${to}, updated_at = NOW() WHERE id = ${id} AND status = ${order.status} RETURNING stock_taken`);
  if (!won) throw fail('Alguien de tu equipo ya cambió este pedido. Actualiza la página.', 409);
  try {
    if (to !== 'cancelado' && !won.stock_taken) {
      await moveOrderStock(store, order, items, -1, member.name);
      await query(sql`UPDATE matienda_orders SET stock_taken = TRUE WHERE id = ${id}`);
    }
    if (to === 'cancelado' && won.stock_taken) {
      await moveOrderStock(store, order, items, 1, member.name);
      await query(sql`UPDATE matienda_orders SET stock_taken = FALSE WHERE id = ${id}`);
    }
  } catch (err) {
    await query(sql`UPDATE matienda_orders SET status = ${order.status} WHERE id = ${id}`);
    throw err;
  }
  if (to === 'cancelado') { await giveBack(store.id, order.coupon); closeLinks(id).catch(() => {}); }
  await say(order, 'sistema', member.name, ORDER_STATUS[to].client);
  log(ctx, 'pedido', `Pasó el ${order.kind === 'cotizacion' ? 'la cotización' : 'pedido'} #${order.number} a ${ORDER_STATUS[to].name.toLowerCase()}`.replace('el la', 'la'), `/matienda/pedidos/${id}`);
  post(order.customer_email, orderUpdateMail({ store, order: { ...order, status: to }, items }));
  return getOrder(ctx, id);
}

export async function setPayment(ctx, id, body) {
  const order = await findOrder(ctx.store, id);
  const to = String(body.payment_status);
  if (!Object.hasOwn(PAYMENT_STATUS, to)) throw fail('Elige el estado del pago.');
  await query(sql`UPDATE matienda_orders SET payment_status = ${to}, updated_at = NOW() WHERE id = ${id}`);
  if (to === 'pagado') closeLinks(id).catch(() => {});
  if (to !== order.payment_status) {
    await say(order, 'sistema', ctx.member.name, `${PAYMENT_STATUS[to]}.`);
    log(ctx, 'pago', `Marcó el pedido #${order.number} como ${PAYMENT_STATUS[to].toLowerCase()}`, `/matienda/pedidos/${id}`);
  }
  return getOrder(ctx, id);
}

/** Responde una cotización con precios. Se puede ajustar hasta que se confirme. */
export async function quoteOrder(ctx, id, body) {
  const { store, member } = ctx;
  const order = await findOrder(store, id);
  if (order.kind !== 'cotizacion' || order.status !== 'nuevo') throw fail('Solo se cambian precios en cotizaciones nuevas.', 409);
  const items = await itemsOf(id);
  const prices = items.map((item) => {
    const given = body.prices?.[item.id];
    const cents = given === undefined ? item.price : toCents(given, order.currency);
    if (cents === null) throw fail(`Revisa el precio de ${item.name}.`);
    return { ...item, price: cents };
  });
  const shipping = body.shipping === '' || body.shipping === undefined ? order.shipping : toCents(body.shipping, order.currency);
  if (shipping === null) throw fail('Revisa el valor del envío.');
  for (const item of prices) await query(sql`UPDATE matienda_order_items SET price = ${item.price} WHERE id = ${item.id}`);
  const subtotal = prices.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const next = { subtotal, shipping, total: subtotal - order.discount + shipping, payment_ref: 'cotizada' };
  await query(sql`UPDATE matienda_orders SET ${assign(next)}, updated_at = NOW() WHERE id = ${id}`);
  await say(order, 'sistema', member.name, 'La tienda envió los precios de tu cotización.');
  log(ctx, 'pedido', `Envió precios de la cotización #${order.number}`, `/matienda/pedidos/${id}`);
  post(order.customer_email, orderUpdateMail({ store, order: { ...order, ...next }, items: prices }));
  return getOrder(ctx, id);
}

export async function replyOrder(ctx, id, body) {
  const { store, member } = ctx;
  const order = await findOrder(store, id);
  const message = readMessage(body);
  await say(order, 'tienda', member.name, message.body, message.image);
  log(ctx, 'mensaje', `Respondió a ${order.customer_name} en el pedido #${order.number}`, `/matienda/mensajes/${id}`);
  chatPost(`tienda:${id}`, order.customer_email, (list) => chatMail({ store, order, list, to: 'cliente' }), message);
  return { messages: await messagesOf(id) };
}

export async function inbox({ store }) {
  return query(sql`SELECT o.id, o.number, o.kind, o.status, o.customer_name, m.body, m.image, m.author, m.created_at,
      (SELECT COUNT(*) FROM matienda_messages u WHERE u.order_id = o.id AND u.author = 'cliente' AND u.read_at IS NULL)::int AS unread
    FROM matienda_orders o JOIN LATERAL (SELECT body, image, author, created_at FROM matienda_messages WHERE order_id = o.id AND author <> 'sistema' ORDER BY created_at DESC LIMIT 1) m ON TRUE
    WHERE o.store_id = ${store.id} ORDER BY m.created_at DESC LIMIT 60`);
}

/* ---------- Cliente ---------- */

async function byToken(token) {
  const row = TOKEN.test(String(token)) && await one(sql`SELECT * FROM matienda_orders WHERE token = ${token}`);
  if (!row) throw fail('No encontramos ese pedido. Revisa el enlace.', 404);
  return { order: orderView(row), store: await one(sql`SELECT * FROM matienda_stores WHERE id = ${row.store_id}`) };
}

export async function trackOrder(token) {
  const { order, store } = await byToken(token);
  const method = openMethods(store).find((item) => item.id === order.payment_method);
  const [items, messages, ratings] = await Promise.all([itemsOf(order.id), messagesOf(order.id), order.status === 'entregado' && store.reviews_on ? ratingsOf(order) : {}]);
  // Precio oculto hasta que la tienda responda.
  const blind = hidesPrices(order, store, order.payment_ref);
  return {
    ...omit(order, 'id', 'store_id', 'stock_taken', 'payment_ref'), blind, ...(blind ? { subtotal: 0, discount: 0, shipping: 0, total: 0 } : null),
    quoted: order.payment_ref === 'cotizada',
    free_shipping: freeShipping(store, order.subtotal), rated: ratings.tienda || 0,
    items: items.map((item) => ({ ...omit(item, 'order_id'), rated: ratings[item.product_id] || 0, ...(blind ? { price: 0 } : null) })),
    unread: messages.filter((item) => item.author === 'tienda' && !item.read).length,
    messages: messages.map((item) => (item.author === 'tienda' ? { ...item, author_name: store.name } : item)),
    pay_text: method?.text || '',
    can_pay: canPay(order, store),
    store: { name: store.name, slug: store.slug, logo: store.logo, color: store.color, whatsapp: store.whatsapp, reviews_on: store.reviews_on },
  };
}
/** También se paga en línea una cotización ya confirmada. */
const online = (order) => order.payment_method === 'landapay' || (order.kind === 'cotizacion' && order.status !== 'nuevo');
const canPay = (order, store) => online(order) && order.total > 0 && !['pagado', 'devuelto'].includes(order.payment_status) && order.status !== 'cancelado' && openMethods(store).some((item) => item.id === 'landapay');

export async function clientMessage(token, body) {
  const { order, store } = await byToken(token);
  const message = readMessage(body);
  await say(order, 'cliente', order.customer_name, message.body, message.image);
  await notify(store.id, 'mensajes', 'mensaje', `Mensaje de ${order.customer_name}`, message.body || 'Te envió una foto', `/matienda/mensajes/${order.id}`);
  chatPost(`cliente:${order.id}`, store.email, (list) => chatMail({ store, order, list, to: 'tienda' }), message);
  return { messages: (await trackOrder(token)).messages };
}
export async function readByClient(token) { return readFrom((await byToken(token)).order, 'tienda'); }
export async function typingClient(token) {
  const { order } = await byToken(token);
  tell(order.store_id, 'escribe', { id: order.id });
  return { ok: true };
}
export const orderIdOf = async (token) => (await byToken(token)).order.id;

/** Página de pago de Landa Pay. El dinero entra a la billetera de la tienda. */
export async function payOrder(token) {
  const { order, store } = await byToken(token);
  if (!canPay(order, store)) throw fail('Este pedido no tiene pagos pendientes.', 409);
  return { url: await payUrl(store, order) };
}

/** Anota lo que Landa Pay dice de un pago. Se puede repetir: el mismo pago cuenta una sola vez. */
async function settle(payment) {
  const link = payment?.paymentLink && await linkOf(payment.paymentLink);
  if (!link) return null;
  const { store_id: storeId, order_id: id } = link;
  let row = await one(sql`SELECT * FROM matienda_orders WHERE id = ${id}`);
  const draft = row ? null : await one(sql`SELECT * FROM matienda_checkouts WHERE id = ${id}`);
  const seen = `/matienda/pedidos/${id}`;
  if (payment.status === 'approved') {
    const { fresh, good } = await recordPayment(link, row || (draft && { number: 0, customer_name: readJson(draft.data, {}).order?.customer_name }), payment, 'aprobado');
    if (fresh) tell(storeId, 'billetera');
    if (draft) {
      // Un pago que ya se devolvió no crea pedidos.
      const order = good ? await createPaid(draft, payment) : null;
      if (order) {
        await query(sql`UPDATE matienda_payments SET order_number = ${order.number} WHERE order_id = ${id}`);
        closeLinks(id).catch(() => {});
        tellOrder(order);
        tell(storeId, 'billetera');
        return id;
      }
      row = good && await one(sql`SELECT * FROM matienda_orders WHERE id = ${id}`);
    }
    if (!row || row.payment_ref === payment.id) return id;
    const exact = payment.amountCop === Number(row.total);
    // Si llega tarde y ese pago ya se había devuelto, el pedido no vuelve a quedar pagado.
    const first = exact && await one(sql`UPDATE matienda_orders SET payment_status = 'pagado', payment_ref = ${line(payment.id, 80)}, paid_with = ${line(payment.paymentMethod?.type, 40)},
      status = CASE WHEN kind = 'pedido' AND status = 'nuevo' THEN 'confirmado' ELSE status END, updated_at = NOW() WHERE id = ${id} AND payment_status IN ('pendiente', 'rechazado')
      AND EXISTS (SELECT 1 FROM matienda_payments WHERE id = ${payment.id} AND status = 'aprobado') RETURNING id`);
    if (first) {
      await say(row, 'sistema', '', row.kind === 'pedido' && row.status === 'nuevo' ? PAID_NOTE : 'Recibimos tu pago.');
      await notify(storeId, 'pedidos', 'pago', `Pago del pedido #${row.number}`, row.status === 'cancelado' ? `${row.customer_name} pagó, pero el pedido está cancelado` : `${row.customer_name} pagó en línea`, seen);
    } else if (fresh) {
      await notify(storeId, 'pedidos', 'pago', `Revisa el pago del pedido #${row.number}`, exact ? `${row.customer_name} pagó otra vez` : `${row.customer_name} pagó un valor distinto al total`, seen);
    }
    closeLinks(id).catch(() => {});
  } else if (['refunded', 'voided'].includes(payment.status)) {
    await recordPayment(link, row, payment, 'devuelto');
    tell(storeId, 'billetera');
    const back = row && await one(sql`UPDATE matienda_orders SET payment_status = 'devuelto', updated_at = NOW() WHERE id = ${id} AND payment_ref = ${payment.id} AND payment_status = 'pagado' RETURNING id`);
    if (back) {
      await say(row, 'sistema', '', 'Tu pago fue devuelto.');
      await notify(storeId, 'pedidos', 'pago', `Pago devuelto del pedido #${row.number}`, `Se le devolvió el dinero a ${row.customer_name}`, seen);
    }
  } else if (['declined', 'error'].includes(payment.status) && draft) {
    await query(sql`UPDATE matienda_checkouts SET status = 'rechazado', reason = ${line(payment.failure?.message, 160)} WHERE id = ${id}`);
  } else if (['declined', 'error'].includes(payment.status) && row) {
    await query(sql`UPDATE matienda_orders SET payment_status = 'rechazado', updated_at = NOW() WHERE id = ${id} AND payment_status = 'pendiente'`);
    tellOrder(row);
  }
  return id;
}

/** Al volver de pagar: se le pregunta a Landa Pay, nunca se cree lo que diga la dirección. */
export async function verifyPayment(token, paymentId) {
  const { order } = await byToken(token);
  if (!/^pay_[\w-]{4,80}$/.test(String(paymentId))) throw fail('No reconocemos ese pago.');
  const payment = await readPayment(paymentId).catch(() => null);
  if (!payment) throw fail('Todavía no nos confirman el pago. Espera un momento.', 503);
  const link = payment.paymentLink && await linkOf(payment.paymentLink);
  if (link?.order_id !== order.id) throw fail('Ese pago no es de este pedido.');
  await settle(payment);
  return trackOrder(token);
}

/** Aviso automático de Landa Pay. Sin firma válida no se cree nada. Si algo falla responde error y lo reintentan. */
export async function landaEvent(raw, signature) {
  let event;
  try {
    event = readEvent(raw || '', signature);
  } catch (err) {
    if (err instanceof SignatureVerificationError) throw fail('La firma no coincide.', 400);
    throw err;
  }
  if (event.type.startsWith('payment.')) await settle(event.data.object);
  return { ok: true };
}
