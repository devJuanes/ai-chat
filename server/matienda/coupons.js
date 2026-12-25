import { newId } from '../db.js';
import { COUPON_KINDS, couponCode, couponValue, money, toCents } from '../../src/core/matienda.js';
import { assign, fail, insert, isDuplicate, one, query, sql } from './sql.js';
import { log } from './activity.js';
import { int } from './util.js';
import { tell } from './live.js';

const view = (row) => ({ ...row, amount: Number(row.amount), min_total: Number(row.min_total) });

export async function listCoupons({ store }) {
  return { items: (await query(sql`SELECT * FROM matienda_coupons WHERE store_id = ${store.id} ORDER BY created_at DESC LIMIT 200`)).map(view) };
}

function read(store, body) {
  const code = couponCode(body.code);
  if (code.length < 3) throw fail('El código lleva al menos 3 letras o números.');
  if (!Object.hasOwn(COUPON_KINDS, String(body.kind))) throw fail('Elige qué descuenta el cupón.');
  const amount = body.kind === 'envio' ? 0 : body.kind === 'porcentaje' ? int(body.amount, 0, 100, 0) : toCents(body.amount, store.currency);
  if (body.kind !== 'envio' && !amount) throw fail(body.kind === 'porcentaje' ? 'Escribe un porcentaje entre 1 y 100.' : 'Escribe cuánto descuenta.');
  const min = body.min_total === '' || body.min_total == null ? 0 : toCents(body.min_total, store.currency);
  if (min === null) throw fail('Revisa la compra mínima.');
  let ends = null;
  if (body.ends_at) {
    // El día elegido cuenta completo, en hora de Colombia.
    ends = new Date(`${String(body.ends_at).slice(0, 10)}T23:59:59-05:00`);
    if (Number.isNaN(ends.getTime())) throw fail('Revisa la fecha.');
  }
  return { code, kind: body.kind, amount, min_total: min, max_uses: int(body.max_uses, 0, 100000, 0), once: body.once === true, ends_at: ends && ends.toISOString(), active: body.active !== false };
}

export async function saveCoupon(ctx, id, body) {
  const row = read(ctx.store, body);
  try {
    if (id) {
      if (!await one(sql`UPDATE matienda_coupons SET ${assign(row)} WHERE id = ${id} AND store_id = ${ctx.store.id} RETURNING id`)) throw fail('Ese cupón ya no existe.', 404);
    } else {
      const count = await one(sql`SELECT COUNT(*) AS n FROM matienda_coupons WHERE store_id = ${ctx.store.id}`);
      if (Number(count.n) >= 100) throw fail('Llegaste al máximo de 100 cupones. Elimina los que ya no uses.');
      await query(insert('matienda_coupons', { id: newId(), store_id: ctx.store.id, ...row }));
    }
  } catch (err) {
    if (err.db && isDuplicate(err)) throw fail('Ya tienes un cupón con ese código.', 409);
    throw err;
  }
  log(ctx, 'cupon', `${id ? 'Cambió' : 'Creó'} el cupón ${row.code}`, '/matienda/cupones');
  tell(ctx.store.id, 'cupones');
  return listCoupons(ctx);
}
export async function toggleCoupon(ctx, id, body) {
  const row = await one(sql`UPDATE matienda_coupons SET active = ${body.active === true} WHERE id = ${id} AND store_id = ${ctx.store.id} RETURNING code`);
  if (!row) throw fail('Ese cupón ya no existe.', 404);
  log(ctx, 'cupon', `${body.active === true ? 'Activó' : 'Pausó'} el cupón ${row.code}`, '/matienda/cupones');
  tell(ctx.store.id, 'cupones');
  return listCoupons(ctx);
}
export async function deleteCoupon(ctx, id) {
  const row = await one(sql`DELETE FROM matienda_coupons WHERE id = ${id} AND store_id = ${ctx.store.id} RETURNING code`);
  if (row) log(ctx, 'cupon', `Eliminó el cupón ${row.code}`, '/matienda/cupones');
  tell(ctx.store.id, 'cupones');
  return listCoupons(ctx);
}

/** Revisa un cupón para una compra. Lanza un mensaje claro si no sirve. */
export async function findCoupon(store, given, { subtotal, email, phone }) {
  const code = couponCode(given);
  const row = code && await one(sql`SELECT * FROM matienda_coupons WHERE store_id = ${store.id} AND code = ${code} AND active`);
  if (!row) throw fail('Ese cupón no existe o ya no está activo.', 409, 'coupon');
  const coupon = view(row);
  if (coupon.ends_at && new Date(coupon.ends_at) < new Date()) throw fail('Ese cupón ya venció.', 409, 'coupon');
  if (coupon.max_uses && coupon.uses >= coupon.max_uses) throw fail('Ese cupón ya se agotó.', 409, 'coupon');
  if (subtotal < coupon.min_total) throw fail(`Ese cupón sirve en compras desde ${money(coupon.min_total, store.currency)}.`, 409, 'coupon');
  if (coupon.once && (email || phone) && await one(sql`SELECT id FROM matienda_orders WHERE store_id = ${store.id} AND coupon = ${code} AND status <> 'cancelado' AND (customer_email = ${email || '-'} OR customer_phone = ${phone || '-'}) LIMIT 1`)) throw fail('Ya usaste este cupón.', 409, 'coupon');
  return coupon;
}
export const publicCoupon = ({ code, kind, amount, min_total: min }) => ({ code, kind, amount, min_total: min });

/** Aparta un uso. Dos compras a la vez no pasan del tope. */
export async function takeCoupon(coupon) {
  if (!await one(sql`UPDATE matienda_coupons SET uses = uses + 1 WHERE id = ${coupon.id} AND active AND (max_uses = 0 OR uses < max_uses) RETURNING id`)) throw fail('Ese cupón se acaba de agotar.', 409, 'coupon');
}
export const giveBack = (storeId, code) => (code ? query(sql`UPDATE matienda_coupons SET uses = GREATEST(0, uses - 1) WHERE store_id = ${storeId} AND code = ${code}`) : null);
export { couponValue };
