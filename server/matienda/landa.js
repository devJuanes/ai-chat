import { LandapayError, landapay } from 'landapay';
import { publicBase } from '../public-base.js';
import { orderPath, showCode } from '../../src/core/matienda.js';
import { fail, one, query, sql } from './sql.js';
import { line } from './util.js';

/**
 * Cobro en línea con la cuenta de la plataforma en Landa Pay. Las llaves viven en .env
 * (LANDAPAY_API_KEY y LANDAPAY_WEBHOOK_SECRET): ninguna tienda las ve ni las escribe.
 */
let gateway = landapay;
/** Para las pruebas: cambia Landa Pay por uno simulado. */
export function setGateway(client) { gateway = client; }

/** Sin el secreto de avisos un pago podría quedar sin confirmar: hacen falta los dos. */
export const onlineReady = () => Boolean(gateway.config.apiKey && gateway.config.webhookSecret);
/** false con una llave de prueba: esos pagos no mueven dinero. */
export const isLive = () => gateway.livemode;

/** Lanza si la firma no es de Landa Pay. Necesita el cuerpo tal como llegó. */
export const readEvent = (raw, signature) => gateway.webhooks.constructEvent(raw, signature);
export const readPayment = (id) => gateway.payments.retrieve(id, { timeout: 12000, maxRetries: 1 });

/** Página de pago de un pedido o de una compra en espera. Si ya tiene una abierta por el mismo valor, se usa esa. */
export async function payUrl(store, order, { back = orderPath(store.slug, order.token), until } = {}) {
  const links = await query(sql`SELECT * FROM matienda_pay_links WHERE order_id = ${order.id} AND live = ${isLive()} ORDER BY created_at DESC`);
  const same = links.find((item) => item.open && Number(item.amount) === order.total);
  if (same) return same.url;
  await closeLinks(order.id);
  try {
    const link = await gateway.paymentLinks.create({
      title: line(`Pedido ${showCode(order.code)} en ${store.name}`, 80),
      amount: order.total,
      currency: 'COP',
      redirectUrl: publicBase() + back,
      ...(until ? { expiresAt: until } : null),
      metadata: { app: 'matienda', orderId: order.id, storeId: store.id },
    }, { idempotencyKey: `matienda-${order.id}-${order.total}-${links.length}`, timeout: 15000 });
    await query(sql`INSERT INTO matienda_pay_links (id, store_id, order_id, amount, url, live) VALUES (${link.id}, ${store.id}, ${order.id}, ${order.total}, ${link.url}, ${link.livemode}) ON CONFLICT (id) DO NOTHING`);
    return link.url;
  } catch (err) {
    if (!(err instanceof LandapayError)) throw err;
    console.warn('[matienda] Landa Pay', err.code, err.message, err.requestId || '');
    // El valor se sale de lo que recibe la pasarela: su mensaje dice cuál es el límite.
    if (err.code === 'parameter_invalid' && err.param === 'amount') throw fail(`${line(err.message, 120).replace(/\.$/, '')} para pagar en línea.`, 409, 'amount');
    throw fail('No pudimos abrir el pago en línea. Inténtalo de nuevo en un momento.', 502);
  }
}

/** El pedido ya no espera pago: sus enlaces dejan de cobrar. */
export async function closeLinks(orderId) {
  const rows = await query(sql`UPDATE matienda_pay_links SET open = FALSE WHERE order_id = ${orderId} AND open RETURNING id`);
  await Promise.all(rows.map((row) => gateway.paymentLinks.disable(row.id, { timeout: 8000, maxRetries: 1 }).catch((err) => console.warn('[matienda] cerrar enlace de pago', err.code || err.message))));
}
export const linkOf = (id) => one(sql`SELECT * FROM matienda_pay_links WHERE id = ${id}`);

/** Anota un pago en el libro. fresh: es la primera vez que llega. good: cuenta como aprobado. Uno devuelto nunca vuelve a contar como aprobado. */
export async function recordPayment(link, order, payment, status) {
  const row = await one(sql`INSERT INTO matienda_payments (id, store_id, order_id, order_number, customer, amount, net, method, status, live, paid_at, fee_rate, fee)
    SELECT ${payment.id}, ${link.store_id}, ${link.order_id}, ${order?.number || 0}, ${order?.customer_name || line(payment.payer?.name, 80)}, ${payment.amountCop}, ${payment.netAmountCop}, ${payment.paymentMethod?.type || ''}, ${status}, ${payment.livemode === true}, ${payment.paidAt || payment.createdAt}::timestamptz, r.rate, ROUND(${payment.amountCop} * r.rate / 10000) * 100
    FROM (SELECT COALESCE((SELECT sale_rate FROM matienda_config WHERE id = 1), 0) AS rate) r
    ON CONFLICT (id) DO UPDATE SET net = COALESCE(EXCLUDED.net, matienda_payments.net), status = CASE WHEN matienda_payments.status = 'devuelto' THEN 'devuelto' ELSE EXCLUDED.status END,
      order_number = GREATEST(matienda_payments.order_number, EXCLUDED.order_number)
    RETURNING status, (xmax = 0) AS fresh`);
  return { fresh: [true, 't', 'true'].includes(row.fresh), good: row.status === 'aprobado' };
}

/** Lo que la tienda puede retirar: lo recibido, sin comisiones, menos lo ya retirado o pedido. */
export const balanceSql = (storeId, live) => sql`((SELECT COALESCE(SUM(net - fee), 0) FROM matienda_payments WHERE store_id = ${storeId} AND live = ${live} AND status = 'aprobado')
  - (SELECT COALESCE(SUM(amount), 0) FROM matienda_payouts WHERE store_id = ${storeId} AND live = ${live} AND status <> 'rechazado'))`;

/** Dinero real que todavía es de la tienda: con saldo o un retiro en camino no se puede borrar. */
export async function owes(storeId) {
  const row = await one(sql`SELECT ${balanceSql(storeId, true)} AS balance, EXISTS (SELECT 1 FROM matienda_payouts WHERE store_id = ${storeId} AND live AND status = 'pendiente') AS waiting,
    EXISTS (SELECT 1 FROM matienda_payments WHERE store_id = ${storeId} AND live AND status = 'aprobado' AND net IS NULL) AS coming`);
  return Number(row.balance) >= 100 || row.waiting === true || row.coming === true;
}
