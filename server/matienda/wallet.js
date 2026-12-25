import { config } from '../config.js';
import { newId } from '../db.js';
import { BANKS, BREB_KEYS, PAYOUT_KINDS, emailOk, feeOf, toCents } from '../../src/core/matienda.js';
import { log } from './activity.js';
import { balanceSql, isLive, onlineReady, readPayment } from './landa.js';
import { tell } from './live.js';
import { payoutAccountMail, payoutAskMail, payoutMail } from './mails.js';
import { fail, isDuplicate, one, query, sql } from './sql.js';
import { notify } from './stores.js';
import { int, line, readJson, seal, unseal } from './util.js';

const SIZE = 20;
const DAYS = [7, 30, 90];
const WALLET = '/matienda/billetera';
/** Las transferencias van en pesos enteros: los centavos sueltos se quedan para el próximo retiro. */
const whole = (cents) => Math.floor(Number(cents) / 100) * 100;

/** Comisiones de MaTienda en porcentaje. Vacías en la base = 0: no se cobra y no se menciona. */
export async function rates() {
  const row = await one(sql`SELECT sale_rate, payout_rate FROM matienda_config WHERE id = 1`);
  return { sale: Number(row?.sale_rate || 0), payout: Number(row?.payout_rate || 0) };
}

/** A quién se le avisa de un retiro por pagar. */
async function adminEmail() {
  const row = await one(sql`SELECT alert_email FROM matienda_config WHERE id = 1`);
  return row?.alert_email || config.mail.alertTo;
}

/** Landa Pay a veces confirma primero el pago y después la comisión. */
async function fillNets(store, live) {
  const rows = await query(sql`SELECT id FROM matienda_payments WHERE store_id = ${store.id} AND live = ${live} AND status = 'aprobado' AND net IS NULL ORDER BY paid_at LIMIT 5`);
  let found = false;
  for (const { id } of rows) {
    const payment = await readPayment(id).catch(() => null);
    if (typeof payment?.netAmountCop !== 'number') continue;
    await query(sql`UPDATE matienda_payments SET net = ${payment.netAmountCop} WHERE id = ${id} AND net IS NULL`);
    found = true;
  }
  if (found) tell(store.id, 'billetera');
}

export async function wallet({ store, owner, member }, params) {
  const live = isLive();
  const days = DAYS.includes(Number(params.days)) ? Number(params.days) : 0;
  const page = int(params.page, 1, 1000);
  const since = (column) => (days ? sql`AND (${column} AT TIME ZONE 'America/Bogota')::date > (NOW() AT TIME ZONE 'America/Bogota')::date - ${days}` : sql``);
  const own = sql`store_id = ${store.id} AND live = ${live}`;
  const sales = sql`SELECT 'venta' AS type, id, order_id, order_number, customer AS name, amount, net, fee, fee_rate, method, status, '' AS note, paid_at AS at FROM matienda_payments WHERE ${own} ${since(sql`paid_at`)}`;
  const outs = sql`SELECT 'retiro' AS type, id, '' AS order_id, 0 AS order_number, account_label AS name, amount, amount AS net, fee, fee_rate, '' AS method, status, note, created_at AS at FROM matienda_payouts WHERE ${own} ${since(sql`created_at`)}`;
  const rows = params.type === 'ventas' ? sales : params.type === 'retiros' ? outs : sql`${sales} UNION ALL ${outs}`;
  const [fees, now, sums, direct, methods, waiting, items] = await Promise.all([
    rates(),
    one(sql`SELECT ${balanceSql(store.id, live)} AS balance, (SELECT COALESCE(SUM(amount), 0) FROM matienda_payments WHERE ${own} AND status = 'aprobado' AND net IS NULL) AS coming`),
    one(sql`SELECT COUNT(*) AS sales, COALESCE(SUM(amount), 0) AS gross, COALESCE(SUM(net - fee), 0) AS net, COALESCE(SUM(amount - net), 0) AS fee, COALESCE(SUM(fee) FILTER (WHERE net IS NOT NULL), 0) AS ours, COALESCE(SUM(amount) FILTER (WHERE net IS NULL), 0) AS coming FROM matienda_payments WHERE ${own} AND status = 'aprobado' ${since(sql`paid_at`)}`),
    // Lo que pagaron contra entrega o acordado no pasa por aquí: le llega directo a la tienda.
    one(sql`SELECT COALESCE(SUM(total), 0) AS total FROM matienda_orders o WHERE store_id = ${store.id} AND currency = 'COP' AND payment_status = 'pagado' AND NOT EXISTS (SELECT 1 FROM matienda_payments p WHERE p.order_id = o.id AND p.status = 'aprobado') ${since(sql`created_at`)}`),
    query(sql`SELECT method, COUNT(*) AS n, SUM(amount) AS total FROM matienda_payments WHERE ${own} AND status = 'aprobado' ${since(sql`paid_at`)} GROUP BY method ORDER BY total DESC`),
    one(sql`SELECT id, amount, fee, account_label, created_at FROM matienda_payouts WHERE ${own} AND status = 'pendiente'`),
    query(sql`SELECT * FROM (${rows}) m ORDER BY at DESC, id LIMIT ${SIZE + 1} OFFSET ${(page - 1) * SIZE}`),
  ]);
  fillNets(store, live).catch((err) => console.warn('[matienda] comisión', err.message));
  const balance = Number(now.balance);
  return {
    ready: onlineReady(), fees, days, page, owner, admin: await isAdmin(member.user_id),
    balance, available: Math.max(0, whole(balance)), coming: Number(now.coming), direct: Number(direct.total),
    sums: Object.fromEntries(Object.entries(sums).map(([key, value]) => [key, Number(value)])),
    methods: methods.map((row) => ({ method: row.method, n: Number(row.n), total: Number(row.total) })),
    waiting: waiting && { ...waiting, amount: Number(waiting.amount), fee: Number(waiting.fee) },
    account: { label: store.payout_label, data: owner ? readJson(unseal(store.payout_enc), null) : null },
    items: items.slice(0, SIZE).map((row) => ({ ...row, order_number: Number(row.order_number), amount: Number(row.amount), fee: Number(row.fee), fee_rate: Number(row.fee_rate), net: row.net === null ? null : Number(row.net) })),
    more: items.length > SIZE,
  };
}

/** Mover dinero es solo de quien creó la tienda, aunque haya más gente en el equipo. */
const onlyOwner = (ctx) => { if (!ctx.owner) throw fail('Solo el dueño de la tienda puede manejar los retiros.', 403); };

/** Una llave de Bre-B: celular, cédula, correo o alfanumérica con @. */
function readKey(type, value) {
  const raw = line(value, 120).replace(/\s/g, '');
  const digits = raw.replace(/\D/g, '');
  if (type === 'celular') { if (/^3\d{9}$/.test(digits)) return digits; throw fail('La llave de celular tiene 10 dígitos y empieza por 3.'); }
  if (type === 'documento') { if (/^\d{5,11}$/.test(digits)) return digits; throw fail('Revisa el número de cédula de la llave.'); }
  if (type === 'correo') { if (emailOk(raw.toLowerCase())) return raw.toLowerCase(); throw fail('Revisa el correo de la llave.'); }
  if (type === 'alfanumerica') { const key = `@${raw.replace(/^@/, '')}`; if (/^@[A-Za-z0-9]{5,20}$/.test(key)) return key; throw fail('La llave empieza por @ y lleva entre 5 y 20 letras o números.'); }
  throw fail('Elige el tipo de llave.');
}

function readAccount(body) {
  const kind = String(body.kind);
  if (kind === 'breb') {
    const key = String(body.key);
    const number = readKey(Object.hasOwn(BREB_KEYS, key) ? key : '', body.number);
    return { kind, key, bank: '', number, ...readHolder(key === 'documento' ? { ...body, document: number } : body) };
  }
  if (!Object.hasOwn(PAYOUT_KINDS, kind) || PAYOUT_KINDS[kind].old) throw fail('Elige a dónde te enviamos el dinero.');
  const type = PAYOUT_KINDS[kind];
  const number = String(body.number || '').replace(/\D/g, '');
  const bank = type.bank ? line(body.bank, 60) : '';
  if (type.bank && bank.length < 2) throw fail('Elige tu banco.');
  if (type.bank ? !/^\d{6,20}$/.test(number) : !/^3\d{9}$/.test(number)) throw fail(type.bank ? 'Revisa el número de la cuenta.' : `Revisa el número de ${type.name}: son 10 dígitos y empieza por 3.`);
  return { kind, bank: BANKS.find((name) => name.toLowerCase() === bank.toLowerCase()) || bank, number, ...readHolder(body) };
}
function readHolder(body) {
  const holder = line(body.holder, 80);
  const document = String(body.document || '').replace(/[^\dA-Za-z-]/g, '').slice(0, 20);
  if (holder.length < 5) throw fail('Escribe el nombre completo del titular.');
  if (document.length < 5) throw fail('Escribe el documento del titular.');
  return { holder, document };
}
/** Cómo se nombra la cuenta sin mostrarla completa. */
const labelOf = (account) => account.kind === 'breb' && !/^\d+$/.test(account.number) ? `Bre-B ${account.number.replace(/^(@?.{2})[^@]*/, '$1•••')}` : `${PAYOUT_KINDS[account.kind].bank ? account.bank : PAYOUT_KINDS[account.kind].name} terminada en ${account.number.slice(-4)}`;

export async function saveAccount(ctx, body) {
  onlyOwner(ctx);
  const { store, member } = ctx;
  const account = readAccount(body);
  const label = labelOf(account);
  await query(sql`UPDATE matienda_stores SET payout_enc = ${seal(JSON.stringify(account))}, payout_label = ${label}, updated_at = NOW() WHERE id = ${store.id}`);
  log(ctx, 'pago', `Cambió la cuenta de los retiros: ${label}`, WALLET);
  // Si no fue la persona dueña, así se entera antes de que salga dinero.
  send(member.email, payoutAccountMail({ store, label }));
  tell(store.id, 'billetera');
  return { label, data: account };
}

let send = () => {};
export function setWalletMailer(mailer) {
  send = (to, mail) => { if (to) mailer({ to, ...mail })?.catch?.((err) => console.warn('[matienda] correo', err?.message || err)); };
}

export async function askPayout(ctx, body) {
  onlyOwner(ctx);
  const { store, member } = ctx;
  if (!store.payout_enc) throw fail('Primero dinos a qué cuenta te enviamos el dinero.', 409, 'account');
  const cents = toCents(body.amount, 'COP');
  if (!cents) throw fail('Escribe cuánto quieres retirar.');
  // La comisión que vio la persona tiene que ser la de hoy.
  const rate = (await rates()).payout;
  const fee = feeOf(cents, rate);
  if (body.fee !== undefined && Number(body.fee) !== fee) throw fail('La comisión del retiro cambió. Revisa el valor y confirma otra vez.', 409, 'fee');
  if (cents - fee < 100) throw fail('Ese valor es muy bajo para retirarlo.');
  const live = isLive();
  const row = { id: newId(), amount: cents, fee, fee_rate: rate, store_name: store.name, account_label: store.payout_label, person: member.name, person_email: member.email, live };
  let saved;
  try {
    // El saldo se revisa en la misma orden que guarda el retiro.
    saved = await one(sql`INSERT INTO matienda_payouts (id, store_id, store_name, amount, account_enc, account_label, person, person_email, live, fee, fee_rate)
      SELECT ${row.id}, ${store.id}, ${store.name}, ${cents}, ${store.payout_enc}, ${store.payout_label}, ${member.name}, ${member.email}, ${live}, ${fee}, ${rate} WHERE ${cents} <= ${balanceSql(store.id, live)} RETURNING id`);
  } catch (err) {
    if (isDuplicate(err)) throw fail('Ya tienes un retiro en camino. Cuando llegue puedes pedir otro.', 409);
    throw err;
  }
  if (!saved) throw fail('Ese valor es más de lo que tienes disponible.', 409);
  log(ctx, 'pago', 'Pidió un retiro de la billetera', WALLET);
  send(member.email, payoutMail({ store, payout: { ...row, status: 'pendiente' } }));
  send(await adminEmail(), payoutAskMail({ store, payout: row }));
  tell(store.id, 'billetera');
  return { ok: true, id: row.id };
}

/* ---------- Administración de la plataforma ---------- */

export async function isAdmin(userId) {
  const row = await one(sql`SELECT is_admin FROM profiles WHERE id::text = ${userId}`).catch(() => null);
  return [true, 'true', 't', 1, '1'].includes(row?.is_admin);
}
export async function onlyAdmin(profile) {
  if (!(await isAdmin(profile.id))) throw fail('Esta sección es solo para la administración de MaTienda.', 403);
}

/** Retiros de todas las tiendas. Aquí sí va la cuenta completa: hace falta para enviar el dinero. */
export async function listPayouts(profile, params) {
  await onlyAdmin(profile);
  const live = isLive();
  const done = params.view === 'listos';
  const page = int(params.page, 1, 1000);
  const rows = await query(sql`SELECT p.*, s.slug, ${balanceSql(sql`p.store_id`, live)} AS balance FROM matienda_payouts p LEFT JOIN matienda_stores s ON s.id = p.store_id
    WHERE p.live = ${live} AND p.status ${done ? sql`<>` : sql`=`} 'pendiente' ORDER BY ${done ? sql`p.done_at DESC` : sql`p.created_at`} LIMIT ${SIZE + 1} OFFSET ${(page - 1) * SIZE}`);
  const sums = await one(sql`SELECT COUNT(*) AS n, COALESCE(SUM(amount - fee), 0) AS total FROM matienda_payouts WHERE live = ${live} AND status = 'pendiente'`);
  return {
    fees: await rates(), email: await adminEmail(), live, page, more: rows.length > SIZE, waiting: { n: Number(sums.n), total: Number(sums.total) },
    // short: le devolvieron un pago después de pedir el retiro y ya no le alcanza.
    items: rows.slice(0, SIZE).map(({ account_enc: account, balance, ...row }) => ({ ...row, amount: Number(row.amount), fee: Number(row.fee), fee_rate: Number(row.fee_rate), short: !done && Number(balance) < 0, account: readJson(unseal(account), {}) })),
  };
}

/** Cambia las comisiones y el correo de avisos. Las comisiones solo valen para ventas y retiros nuevos. */
export async function saveFees(profile, body) {
  await onlyAdmin(profile);
  const read = (value) => {
    const raw = String(value ?? '').trim().replace('%', '').replace(',', '.');
    if (!raw) return null;
    if (!/^\d{1,2}(\.\d{1,2})?$/.test(raw) || Number(raw) > 50) throw fail('Escribe un porcentaje entre 0 y 50, con máximo dos decimales.');
    return Number(raw);
  };
  const email = line(body.email, 120).toLowerCase();
  if (email && !emailOk(email)) throw fail('Revisa el correo de los avisos.');
  await query(sql`INSERT INTO matienda_config (id, sale_rate, payout_rate, alert_email) VALUES (1, ${read(body.sale)}, ${read(body.payout)}, ${email})
    ON CONFLICT (id) DO UPDATE SET sale_rate = EXCLUDED.sale_rate, payout_rate = EXCLUDED.payout_rate, alert_email = EXCLUDED.alert_email, updated_at = NOW()`);
  return { ok: true };
}

export async function closePayout(profile, id, body) {
  await onlyAdmin(profile);
  const status = body.status === 'pagado' ? 'pagado' : body.status === 'rechazado' ? 'rechazado' : '';
  if (!status) throw fail('Elige si lo pagaste o lo rechazas.');
  const note = line(body.note, 160);
  if (status === 'rechazado' && note.length < 4) throw fail('Escribe por qué lo rechazas: la tienda lo va a leer.');
  const row = await one(sql`UPDATE matienda_payouts SET status = ${status}, note = ${note}, done_at = NOW() WHERE id = ${id} AND status = 'pendiente' RETURNING *`);
  if (!row) throw fail('Ese retiro ya se había cerrado.', 409);
  const payout = { ...row, amount: Number(row.amount), fee: Number(row.fee), fee_rate: Number(row.fee_rate) };
  const store = await one(sql`SELECT * FROM matienda_stores WHERE id = ${row.store_id}`);
  if (store) {
    await notify(store.id, 'billetera', 'retiro', status === 'pagado' ? 'Tu retiro ya salió' : 'No pudimos enviar tu retiro', status === 'pagado' ? `A ${row.account_label}` : note, WALLET);
    send(row.person_email, payoutMail({ store, payout }));
    tell(store.id, 'billetera');
  }
  return { ok: true };
}
