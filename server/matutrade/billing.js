import crypto from 'node:crypto';
import { getDb, newId } from '../db.js';
import { config } from '../config.js';
import { readSetting, writeSetting } from './settings.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function one(query) {
  const { data, error } = await query;
  if (error) return null;
  return Array.isArray(data) ? data[0] || null : data || null;
}

async function rows(query) {
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

const PRICES = { pro: 39900, elite: 99900 };

export function paymentReady() {
  return {
    wompi: Boolean(config.wompi.publicKey && config.wompi.integrity && config.wompi.privateKey),
    stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    mercadopago: Boolean(process.env.MP_ACCESS_TOKEN),
    paddle: Boolean(process.env.PADDLE_API_KEY),
    dian: Boolean(process.env.ALEGRA_TOKEN || process.env.SIIGO_TOKEN),
  };
}

async function activeSub(userId) {
  return one(getDb().from('matutrade_subscriptions').select('*').eq('user_id', userId).eq('status', 'active').limit(1));
}

async function closeActive(userId) {
  const current = await activeSub(userId);
  if (!current) return;
  await getDb().from('matutrade_subscriptions').eq('id', current.id).update({
    status: 'cancelled',
    updated_at: new Date().toISOString(),
  });
}

async function openSub(userId, planId, provider, days) {
  await closeActive(userId);
  const id = newId();
  const end = new Date(Date.now() + days * 86400000).toISOString();
  const { error } = await getDb().from('matutrade_subscriptions').insert({
    id,
    user_id: userId,
    plan_id: planId,
    status: 'active',
    provider,
    current_period_end: end,
  });
  if (error) throw fail(error.message, 500);
  return { id, planId, current_period_end: end };
}

export async function billingState(userId) {
  const sub = await activeSub(userId);
  const expired = sub?.current_period_end && new Date(sub.current_period_end).getTime() < Date.now();
  if (expired && sub) {
    await getDb().from('matutrade_subscriptions').eq('id', sub.id).update({ status: 'expired', updated_at: new Date().toISOString() });
  }
  const payments = await rows(getDb().from('matutrade_payments').select('*').eq('user_id', userId).limit(20));
  const invoices = await rows(getDb().from('matutrade_invoices').select('*').eq('user_id', userId).limit(20));
  const trial = await readSetting(`trial:${userId}`);
  return {
    planId: expired ? 'free' : (sub?.plan_id || 'free'),
    subscription: expired ? null : sub,
    payments,
    invoices,
    trialUsed: Boolean(trial),
    referral: `MT-${String(userId).slice(0, 8).toUpperCase()}`,
    providers: paymentReady(),
  };
}

export async function startTrial(userId) {
  const used = await readSetting(`trial:${userId}`);
  if (used) throw fail('La prueba Pro ya se usó en esta cuenta.');
  const sub = await openSub(userId, 'pro', 'manual', 7);
  await writeSetting(`trial:${userId}`, { at: new Date().toISOString(), subscriptionId: sub.id });
  return { planId: 'pro', trial: true, current_period_end: sub.current_period_end };
}

async function couponPrice(code, planId, amount) {
  if (!code) return { amount, code: '' };
  const coupon = await one(getDb().from('matutrade_coupons').select('*').eq('code', String(code).toUpperCase()).limit(1));
  if (!coupon) throw fail('Ese cupón no existe.');
  if (coupon.plan_id && coupon.plan_id !== planId) throw fail('Ese cupón no aplica a este plan.');
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) throw fail('Ese cupón ya venció.');
  if (coupon.max_redemptions != null && Number(coupon.redeemed) >= Number(coupon.max_redemptions)) throw fail('Ese cupón ya se agotó.');
  const off = Number(coupon.percent_off || 0);
  return { amount: Math.max(0, Math.round(amount * (1 - off / 100))), code: coupon.code, percent: off };
}

export async function applyReferral(userId, code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean.startsWith('MT-')) throw fail('El código de referido no es válido.');
  const existing = await one(getDb().from('matutrade_referrals').select('id').eq('referred_id', userId).limit(1));
  if (existing) throw fail('Esta cuenta ya tiene un referido.');
  const profiles = await rows(getDb().from('profiles').select('id').limit(200));
  const referrer = profiles.find((item) => `MT-${String(item.id).slice(0, 8).toUpperCase()}` === clean);
  if (!referrer) throw fail('No encontramos a quien te invitó.');
  if (referrer.id === userId) throw fail('No puedes usar tu propio código.');
  const { error } = await getDb().from('matutrade_referrals').insert({
    id: newId(),
    referrer_id: referrer.id,
    referred_id: userId,
    code: clean,
  });
  if (error) throw fail(error.message, 500);
  return { ok: true };
}

function amountOf(planId, cycle) {
  const monthly = PRICES[planId];
  if (!monthly) return 0;
  return cycle === 'annual' ? monthly * 10 : monthly;
}

export async function startCheckout(userId, body) {
  const planId = body.planId;
  if (planId === 'free') {
    await closeActive(userId);
    return { planId: 'free' };
  }
  if (!['pro', 'elite'].includes(planId)) throw fail('Ese plan no existe.');
  if (body.referral) await applyReferral(userId, body.referral).catch((err) => { if (!String(err.message).includes('ya tiene')) throw err; });
  const cycle = body.cycle === 'annual' ? 'annual' : 'month';
  const priced = await couponPrice(body.coupon, planId, amountOf(planId, cycle));
  const ready = paymentReady();
  const provider = body.provider || (ready.wompi ? 'wompi' : ready.mercadopago ? 'mercadopago' : ready.stripe ? 'stripe' : ready.paddle ? 'paddle' : '');
  if (!provider || (provider === 'wompi' && !ready.wompi) || (provider === 'stripe' && !ready.stripe) || (provider === 'mercadopago' && !ready.mercadopago) || (provider === 'paddle' && !ready.paddle)) {
    throw fail('El cobro queda listo cuando existan las llaves de Wompi, Mercado Pago, Stripe o Paddle. Puedes activar la prueba Pro de 7 días sin tarjeta.', 409);
  }
  const paymentId = newId();
  const days = cycle === 'annual' ? 365 : 30;
  await getDb().from('matutrade_payments').insert({
    id: paymentId,
    user_id: userId,
    provider: provider === 'mercadopago' || provider === 'paddle' ? 'manual' : provider,
    provider_ref: paymentId,
    amount: priced.amount,
    currency: 'COP',
    status: 'pending',
  });
  await writeSetting(`checkout:${paymentId}`, { userId, planId, cycle, days, coupon: priced.code, amount: priced.amount });

  if (provider === 'wompi') {
    const amount_cents = priced.amount * 100;
    const signature = crypto.createHash('sha256').update(`${paymentId}${amount_cents}COP${config.wompi.integrity}`).digest('hex');
    return {
      provider: 'wompi',
      checkout: {
        reference: paymentId,
        public_key: config.wompi.publicKey,
        currency: 'COP',
        amount_in_cents: amount_cents,
        signature,
        redirect_url: `${config.publicAppUrl}/matutrade/planes`,
      },
    };
  }
  if (provider === 'stripe') {
    const params = new URLSearchParams();
    params.set('mode', 'payment');
    params.set('success_url', `${config.publicAppUrl}/matutrade/planes?pago=ok`);
    params.set('cancel_url', `${config.publicAppUrl}/matutrade/planes?pago=cancelado`);
    params.set('client_reference_id', paymentId);
    params.set('line_items[0][quantity]', '1');
    params.set('line_items[0][price_data][currency]', 'cop');
    params.set('line_items[0][price_data][unit_amount]', String(priced.amount * 100));
    params.set('line_items[0][price_data][product_data][name]', `MatuTrade ${planId} ${cycle === 'annual' ? 'anual' : 'mensual'}`);
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });
    const json = await res.json();
    if (!res.ok) throw fail(json.error?.message || 'Stripe no pudo crear el cobro.', 502);
    return { provider: 'stripe', url: json.url };
  }
  if (provider === 'paddle') {
    const res = await fetch('https://api.paddle.com/transactions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.PADDLE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{
          quantity: 1,
          price: {
            description: `MatuTrade ${planId}`,
            name: `MatuTrade ${planId}`,
            unit_price: { amount: String(priced.amount * 100), currency_code: 'COP' },
            product: { name: `MatuTrade ${planId}`, tax_category: 'standard' },
          },
        }],
        custom_data: { paymentId },
      }),
    });
    const json = await res.json().catch(() => ({}));
    const url = json?.data?.checkout?.url;
    if (!res.ok || !url) throw fail(json?.error?.detail || 'Paddle no pudo crear el cobro.', 502);
    return { provider: 'paddle', url };
  }
  const pref = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ title: `MatuTrade ${planId}`, quantity: 1, currency_id: 'COP', unit_price: priced.amount }],
      external_reference: paymentId,
      back_urls: { success: `${config.publicAppUrl}/matutrade/planes?pago=ok`, failure: `${config.publicAppUrl}/matutrade/planes` },
    }),
  });
  const json = await pref.json();
  if (!pref.ok) throw fail(json.message || 'Mercado Pago no pudo crear el cobro.', 502);
  return { provider: 'mercadopago', url: json.init_point || json.sandbox_init_point };
}

export async function fulfillPayment(paymentId, providerRef) {
  const payment = await one(getDb().from('matutrade_payments').select('*').eq('id', paymentId).limit(1));
  if (!payment || payment.status === 'paid') return payment;
  const checkout = await readSetting(`checkout:${paymentId}`);
  if (!checkout) return payment;
  const sub = await openSub(checkout.userId, checkout.planId, payment.provider === 'manual' ? 'manual' : payment.provider, checkout.days || 30);
  await getDb().from('matutrade_payments').eq('id', paymentId).update({
    status: 'paid',
    subscription_id: sub.id,
    provider_ref: providerRef || payment.provider_ref,
    updated_at: new Date().toISOString(),
  });
  if (checkout.coupon) {
    const coupon = await one(getDb().from('matutrade_coupons').select('code, redeemed').eq('code', checkout.coupon).limit(1));
    if (coupon) {
      await getDb().from('matutrade_coupons').eq('code', coupon.code).update({
        redeemed: Number(coupon.redeemed || 0) + 1,
        updated_at: new Date().toISOString(),
      });
    }
  }
  await issueInvoice(checkout.userId, paymentId, checkout.amount);
  return { ok: true, planId: checkout.planId };
}

async function issueInvoice(userId, paymentId, amount) {
  let electronic = '';
  if (process.env.ALEGRA_TOKEN) {
    electronic = await alegraInvoice(amount).catch(() => '');
  } else if (process.env.SIIGO_TOKEN) {
    electronic = 'siigo-pendiente';
  }
  await getDb().from('matutrade_invoices').insert({
    id: newId(),
    payment_id: paymentId,
    user_id: userId,
    electronic_ref: electronic || 'pendiente-dian',
    amount,
    currency: 'COP',
  });
}

async function alegraInvoice(amount) {
  const res = await fetch('https://api.alegra.com/api/v1/invoices', {
    method: 'POST',
    headers: { Authorization: `Basic ${process.env.ALEGRA_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [{ name: 'MatuTrade', price: amount, quantity: 1 }] }),
  });
  const json = await res.json().catch(() => ({}));
  return json.number || json.id || '';
}

export async function wompiEvent(body) {
  const tx = body?.data?.transaction;
  if (!tx) return { ok: true };
  const secret = config.wompi.events;
  if (secret && body.signature?.checksum) {
    const props = body.signature.properties || [];
    const values = props.map((path) => path.split('.').reduce((acc, key) => acc?.[key], body.data)).join('');
    const checksum = crypto.createHash('sha256').update(`${values}${body.timestamp}${secret}`).digest('hex');
    if (checksum !== body.signature.checksum) throw fail('La firma de Wompi no coincide.', 401);
  }
  if (tx.status === 'APPROVED') await fulfillPayment(tx.reference, tx.id);
  return { ok: true };
}

export async function requestRefund(userId) {
  const payments = await rows(getDb().from('matutrade_payments').select('*').eq('user_id', userId).limit(20));
  const paid = payments.filter((item) => item.status === 'paid').sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
  if (!paid) throw fail('No hay un pago para reembolsar.');
  if (Date.now() - new Date(paid.created_at).getTime() > 14 * 86400000) throw fail('El reembolso aplica durante los primeros 14 días.');
  await getDb().from('matutrade_payments').eq('id', paid.id).eq('user_id', userId).update({
    status: 'refunded',
    updated_at: new Date().toISOString(),
  });
  await closeActive(userId);
  return { ok: true, planId: 'free' };
}

export async function cancelAtPeriodEnd(userId) {
  const current = await activeSub(userId);
  if (current) {
    await getDb().from('matutrade_subscriptions').eq('id', current.id).update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    });
  }
  return { planId: 'free' };
}
