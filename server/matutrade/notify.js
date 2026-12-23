import crypto from 'node:crypto';
import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { generateVAPIDKeys, sendNotification, setVapidDetails } from 'web-push';

import { getDb, newId } from '../db.js';
import { config } from '../config.js';
import { trafficLight, closedCandles } from '../../src/core/traffic.js';
import { readMarket } from '../../src/core/strategies.js';
import { calcLot } from '../../src/core/lot.js';
import { getChartBundle } from './market.js';
import { specOf } from '../../src/core/instruments.js';
import { readSetting, writeSetting } from './settings.js';
import { costShare } from '../../src/core/costs.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function rows(query) {
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

async function one(query) {
  const { data, error } = await query;
  if (error) return null;
  return Array.isArray(data) ? data[0] || null : data || null;
}

const TYPES = new Set(['traffic_light', 'price_cross', 'strategy_signal', 'near_sl_tp', 'news']);

export async function ensureVapid() {
  const fromEnv = process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
    ? { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY }
    : null;
  const stored = fromEnv || await readSetting('vapid');
  const keys = stored?.publicKey && stored?.privateKey ? stored : generateVAPIDKeys();
  if (!fromEnv && !(stored?.publicKey)) await writeSetting('vapid', keys);
  setVapidDetails(process.env.VAPID_SUBJECT || (config.mail.contact ? `mailto:${config.mail.contact}` : config.companyUrl), keys.publicKey, keys.privateKey);
  return keys.publicKey;
}

export async function listChannels(userId) {
  return rows(getDb().from('matutrade_notification_channels').select('*').eq('user_id', userId).limit(20));
}

/** Si Telegram está activo, las alertas de precio/semáforo también lo usan. */
export async function ensureTelegramOnAlerts(userId) {
  const alerts = await rows(getDb().from('matutrade_alerts').select('id, channels, active').eq('user_id', userId).limit(100));
  let updated = 0;
  for (const alert of alerts) {
    if (alert.active === false || alert.active === 'false') continue;
    const channels = Array.isArray(alert.channels) ? [...alert.channels] : ['in_app'];
    if (channels.includes('telegram')) continue;
    if (!channels.includes('in_app')) channels.unshift('in_app');
    channels.push('telegram');
    const { error } = await getDb().from('matutrade_alerts').eq('id', alert.id).eq('user_id', userId).update({
      channels,
      updated_at: new Date().toISOString(),
    });
    if (!error) updated += 1;
  }
  return { updated };
}

export async function saveChannel(userId, body) {
  const channel = String(body.channel || '');
  if (!['web_push', 'email', 'telegram', 'webhook', 'tower'].includes(channel)) throw fail('Ese canal no existe.');
  let address = String(body.address || '').trim().slice(0, 300);
  let pairing = null;
  if (channel === 'tower') {
    pairing = String(body.pairing_code || pairingCode()).toUpperCase();
    address = address || pairing;
  }
  if (channel === 'email' && !address.includes('@')) throw fail('Escribe un correo válido.');
  if (channel === 'webhook' && !/^https:\/\//i.test(address)) throw fail('El webhook tiene que empezar por https://');
  if (channel === 'telegram' && !/^-?\d+$/.test(address)) throw fail('Conecta Telegram desde el bot @MatuTraderBot con el correo de tu cuenta.');
  const existing = await one(
    getDb().from('matutrade_notification_channels').select('id').eq('user_id', userId).eq('channel', channel).limit(1)
  );
  const payload = { address, pairing_code: pairing, active: body.active !== false, updated_at: new Date().toISOString() };
  if (existing) {
    const { error } = await getDb().from('matutrade_notification_channels').eq('id', existing.id).eq('user_id', userId).update(payload);
    if (error) throw fail(error.message, 500);
    if (channel === 'telegram' && payload.active !== false) await ensureTelegramOnAlerts(userId).catch(() => {});
    return { id: existing.id, channel, pairing_code: pairing };
  }
  const id = newId();
  const { error } = await getDb().from('matutrade_notification_channels').insert({
    id, user_id: userId, channel, ...payload,
  });
  if (error) throw fail(error.message, 500);
  if (channel === 'tower' || channel === 'web_push') {
    await getDb().from('matutrade_devices').insert({
      id: newId(),
      user_id: userId,
      kind: channel === 'tower' ? 'tower' : 'web_push',
      endpoint: address,
      pairing_code: pairing,
    });
  }
  if (channel === 'telegram' && payload.active !== false) await ensureTelegramOnAlerts(userId).catch(() => {});
  return { id, channel, pairing_code: pairing };
}

export async function sendTelegramTest(userId) {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token) throw fail('El servidor no tiene TELEGRAM_BOT_TOKEN. Ponlo en el .env y reinicia con pm2 restart matuai.', 503);
  const channel = await one(
    getDb().from('matutrade_notification_channels').select('id, address, active').eq('user_id', userId).eq('channel', 'telegram').limit(1)
  );
  if (!channel?.address || channel.active === false) {
    throw fail('Telegram todavía no está conectado. Abre @MatuTraderBot, pulsa Iniciar y escribe el correo de tu cuenta.');
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: channel.address,
      text: [
        'Prueba de MatuTrade',
        '',
        'Si lees esto, el bot está conectado a tu cuenta.',
        'Las señales respaldadas y las alertas con canal Telegram te llegan aquí.',
        '',
        'Esto no es una señal ni una orden.',
      ].join('\n'),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = await res.json().catch(() => null);
  if (!json?.ok) {
    const detail = json?.description || `HTTP ${res.status}`;
    console.warn('[matutrade] telegram test', detail);
    throw fail(`Telegram no pudo enviar la prueba: ${detail}`, 502);
  }
  await ensureTelegramOnAlerts(userId).catch(() => {});
  return { ok: true, message: 'Mensaje de prueba enviado. Revisa @MatuTraderBot.' };
}

export async function savePushDevice(userId, subscription) {
  const endpoint = String(subscription?.endpoint || '');
  if (!endpoint) throw fail('Falta la suscripción del navegador.');
  await saveChannel(userId, { channel: 'web_push', address: endpoint.slice(0, 300) });
  await writeSetting(`push:${userId}`, subscription);
  return { ok: true };
}

function pairingCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

export async function getQuiet(userId) {
  return one(getDb().from('matutrade_quiet_hours').select('*').eq('user_id', userId).limit(1));
}

export async function saveQuiet(userId, body) {
  const payload = {
    starts_local: String(body.starts_local || '22:00').slice(0, 5),
    ends_local: String(body.ends_local || '07:00').slice(0, 5),
    timezone: String(body.timezone || 'America/Bogota').slice(0, 60),
    updated_at: new Date().toISOString(),
  };
  const current = await getQuiet(userId);
  if (current) {
    const { error } = await getDb().from('matutrade_quiet_hours').eq('user_id', userId).update(payload);
    if (error) throw fail(error.message, 500);
  } else {
    const { error } = await getDb().from('matutrade_quiet_hours').insert({ user_id: userId, ...payload });
    if (error) throw fail(error.message, 500);
  }
  return getQuiet(userId);
}

export async function markNoticesRead(userId) {
  const list = await rows(getDb().from('matutrade_notifications').select('id, read_at').eq('user_id', userId).limit(80));
  const now = new Date().toISOString();
  for (const item of list.filter((row) => !row.read_at)) {
    await getDb().from('matutrade_notifications').eq('id', item.id).eq('user_id', userId).update({ read_at: now });
  }
  return { ok: true };
}

export async function listAlertHistory(userId) {
  const alerts = await rows(getDb().from('matutrade_alerts').select('id').eq('user_id', userId).limit(100));
  const events = [];
  for (const alert of alerts) {
    events.push(...await alertEvents(alert.id, 40));
  }
  return events.sort((a, b) => String(b.fired_at || b.created_at || '').localeCompare(String(a.fired_at || a.created_at || '')));
}

function localMinutes(timezone) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timezone || 'America/Bogota', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return hour * 60 + minute;
}

function inQuiet(quiet) {
  if (!quiet) return false;
  const now = localMinutes(quiet.timezone);
  const [sh, sm] = String(quiet.starts_local || '22:00').split(':').map(Number);
  const [eh, em] = String(quiet.ends_local || '07:00').split(':').map(Number);
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  if (start === end) return false;
  if (start < end) return now >= start && now < end;
  return now >= start || now < end;
}

function mailer() {
  if (!config.mail.pass) return null;
  return nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.port === 465 ? true : config.mail.secure,
    auth: { user: config.mail.user, pass: config.mail.pass },
    lookup(hostname, options, callback) {
      dns.lookup(hostname, { ...options, family: 4 }, callback);
    },
  });
}

export async function deliver(userId, channels, title, body, extra) {
  const quiet = await getQuiet(userId);
  const silent = inQuiet(quiet);
  const list = await listChannels(userId);
  const wanted = new Set(channels?.length ? channels : ['in_app']);
  wanted.add('in_app');
  await getDb().from('matutrade_notifications').insert({ id: newId(), user_id: userId, title, body });
  if (silent) return;
  if (wanted.has('email')) {
    const channel = list.find((item) => item.channel === 'email' && item.active !== false);
    const transport = mailer();
    if (channel?.address && transport) {
      await transport.sendMail({
        from: config.mail.from,
        to: channel.address,
        subject: title,
        text: `${body}\n\nEsto no es una orden. Operar puede hacer perder el capital.`,
      }).catch(() => {});
    }
  }
  if (wanted.has('web_push')) {
    const sub = await readSetting(`push:${userId}`);
    if (sub?.endpoint) {
      await ensureVapid();
      await sendNotification(sub, JSON.stringify({ title, body, url: extra?.url || '/matutrade/alertas' })).catch(() => {});
    }
  }
  if (wanted.has('telegram')) {
    const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const channel = list.find((item) => item.channel === 'telegram' && item.active !== false);
    if (!token) {
      console.warn('[matutrade] telegram: TELEGRAM_BOT_TOKEN ausente');
    } else if (!channel?.address) {
      console.warn('[matutrade] telegram: cuenta sin chat vinculado', String(userId).slice(0, 8));
    } else {
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: channel.address, text: `${title}\n${body}` }),
          signal: AbortSignal.timeout(15_000),
        });
        const json = await res.json().catch(() => null);
        if (!json?.ok) console.warn('[matutrade] telegram send', json?.description || `HTTP ${res.status}`);
      } catch (err) {
        console.warn('[matutrade] telegram send', err?.message || err);
      }
    }
  }
  for (const kind of ['webhook', 'tower']) {
    if (!wanted.has(kind)) continue;
    const channel = list.find((item) => item.channel === kind && item.active !== false);
    if (kind === 'webhook' && channel?.address) {
      await fetch(channel.address, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, ...extra }),
      }).catch(() => {});
    }
    if (kind === 'tower' && channel?.pairing_code) {
      await writeSetting(`tower:${channel.pairing_code}`, { title, body, at: new Date().toISOString(), ...extra });
    }
  }
}

export async function towerPeek(code) {
  const value = await readSetting(`tower:${String(code || '').toUpperCase()}`);
  return value || { empty: true };
}

async function alertEvents(alertId, limit = 40) {
  return rows(
    getDb().from('matutrade_alert_events').select('*').eq('alert_id', alertId).order('fired_at', { ascending: false }).limit(limit),
  );
}

async function recentlyFired(alertId) {
  const events = await alertEvents(alertId, 8);
  const last = events[0];
  const stamp = last?.fired_at || last?.created_at;
  if (!stamp) return false;
  return Date.now() - new Date(stamp).getTime() < 15 * 60_000;
}

function alreadyFiredCandle(events, candleTs, close) {
  if (candleTs == null) return false;
  return events.some((item) => {
    if (Number(item.payload?.candleTs) === Number(candleTs)) return true;
    // Eventos anteriores no guardaban la vela: el mismo cierre no se vuelve a avisar.
    return item.payload?.candleTs == null && close != null && Number(item.payload?.close) === Number(close);
  });
}

function sessionState(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value;
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const mins = hour * 60 + minute;
  if (weekday === 'Sat' || weekday === 'Sun') return { open: false, label: 'Fin de semana' };
  if (mins >= 2 * 60 && mins < 2 * 60 + 15) return { open: true, label: 'Abre Londres' };
  if (mins >= 8 * 60 && mins < 8 * 60 + 15) return { open: true, label: 'Abre Nueva York' };
  if (mins >= 16 * 60 && mins < 16 * 60 + 15) return { open: false, label: 'Cierra Nueva York' };
  return null;
}

const CALENDAR_URL = 'https://nfs.faireconomy.media/ff_calendar_thisweek.json';

function hintOf(country) {
  const code = String(country || '').toUpperCase();
  if (code === 'USD') return 'USD';
  if (['EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD', 'CNY'].includes(code)) return code;
  return code.slice(0, 3);
}

export async function syncCalendar() {
  const last = await readSetting('calendar_sync');
  if (last?.at && Date.now() - new Date(last.at).getTime() < 6 * 3600_000) return { skipped: true };
  let payload = [];
  try {
    const res = await fetch(CALENDAR_URL);
    if (!res.ok) throw new Error('calendario');
    payload = await res.json();
  } catch {
    return { ok: false };
  }
  if (!Array.isArray(payload)) return { ok: false };
  const existing = await rows(getDb().from('matutrade_economic_events').select('title, starts_at').limit(300));
  const seen = new Set(existing.map((item) => `${item.title}|${item.starts_at}`));
  let saved = 0;
  for (const item of payload.slice(0, 180)) {
    const impactRaw = String(item.impact || '').toLowerCase();
    const impact = impactRaw.includes('high') ? 'high' : impactRaw.includes('medium') ? 'medium' : 'low';
    const starts = new Date(item.date || item.starts_at || '');
    const title = String(item.title || '').trim().slice(0, 180);
    if (!title || Number.isNaN(starts.getTime())) continue;
    const startsAt = starts.toISOString();
    if (seen.has(`${title}|${startsAt}`)) continue;
    const { error } = await getDb().from('matutrade_economic_events').insert({
      id: newId(),
      title,
      country: String(item.country || '').slice(0, 8),
      impact,
      starts_at: startsAt,
      instrument_hint: hintOf(item.country),
    });
    if (!error) {
      seen.add(`${title}|${startsAt}`);
      saved += 1;
    }
  }
  await writeSetting('calendar_sync', { at: new Date().toISOString(), saved });
  return { ok: true, saved };
}

async function newsSoon(symbol) {
  await syncCalendar().catch(() => {});
  const events = await rows(getDb().from('matutrade_economic_events').select('*').eq('impact', 'high').limit(120));
  const horizon = Date.now() + 30 * 60_000;
  return events.find((item) => {
    const at = new Date(item.starts_at).getTime();
    const hint = String(item.instrument_hint || '').toUpperCase();
    const matches = !hint || symbol.includes(hint) || hint.includes(symbol.slice(0, 3));
    return matches && at >= Date.now() && at <= horizon;
  }) || null;
}

async function signalText(userId, symbol, signal, instrument, timeframe) {
  const profile = await one(getDb().from('matutrade_user_profiles').select('capital, risk_pct').eq('user_id', userId).limit(1));
  const calc = calcLot({
    capital: profile?.capital || 1000,
    riskPct: profile?.risk_pct || 1,
    entry: signal.entry,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
    instrument,
  });
  const side = signal.direction === 'sell' ? 'venta' : 'compra';
  const decimals = specOf(symbol)?.decimals ?? instrument?.decimals ?? 5;
  const price = (value) => (Number.isFinite(Number(value)) ? Number(value).toFixed(decimals) : '—');
  return [
    `${symbol}: señal de ${side}.`,
    `Entrada ${price(signal.entry)}`,
    `SL ${price(signal.stopLoss)}`,
    `TP ${price(signal.takeProfit)}`,
    `R:R ${calc.rewardRisk || '—'}`,
    `Lote ${calc.lot || '—'}`,
    `Gráfico: ${config.publicAppUrl}/matutrade/grafico?symbol=${encodeURIComponent(symbol)}${timeframe ? `&tf=${encodeURIComponent(timeframe)}` : ''}`,
    'Estrategia EN PRUEBA: todavía no hay resultados que demuestren que gana. Úsala solo en cuenta demo.',
    'Esto no es una orden.',
  ].join('\n');
}

async function nearLevels(userId, instrumentId, symbol) {
  const plans = await rows(getDb().from('matutrade_trade_plans').select('*').eq('user_id', userId).limit(30));
  const plan = plans.find((item) => item.instrument_id === instrumentId);
  if (plan) return { stop: Number(plan.stop_loss), target: Number(plan.take_profit), label: 'plan' };
  const saved = await readSetting(`signals:${userId}`);
  const taken = (saved?.items || []).find((item) => item.decision === 'accepted' && item.symbol === symbol);
  if (taken) return { stop: Number(taken.stopLoss), target: Number(taken.takeProfit), label: 'señal tomada' };
  return null;
}

export async function evaluateUserAlerts(userId) {
  const alerts = (await rows(getDb().from('matutrade_alerts').select('*').eq('user_id', userId).limit(100)))
    .filter((item) => item.active !== false && item.active !== 'false');
  const fired = [];
  for (const alert of alerts) {
    if (!TYPES.has(alert.alert_type)) continue;
    if (await recentlyFired(alert.id)) continue;
    const previous = await alertEvents(alert.id);
    const instrument = alert.instrument_id
      ? await one(getDb().from('matutrade_instruments').select('*').eq('id', alert.instrument_id).limit(1))
      : null;
    const symbol = instrument?.symbol;
    let hit = false;
    let text = '';
    let extra = { symbol, alertId: alert.id };

    if (alert.alert_type === 'news' && alert.condition?.kind === 'session') {
      const session = sessionState();
      if (session) {
        hit = true;
        text = `${session.label}. Hora de Colombia.`;
      }
    } else if (alert.alert_type === 'news' && symbol) {
      const event = await newsSoon(symbol);
      if (event) {
        hit = true;
        text = `${symbol}: noticia de alto impacto en menos de 30 minutos (${event.title}). Espera.`;
      }
    } else if (symbol) {
      const timeframe = alert.condition?.timeframe || '1h';
      const bundle = await getChartBundle(symbol, timeframe);
      const closed = closedCandles(bundle.candles);
      const last = closed.at(-1);
      const light = trafficLight(bundle.candles, bundle.htfCandles);
      const reading = readMarket(bundle.candles, bundle.htfCandles);
      if (alert.alert_type === 'traffic_light' && light.state === alert.condition?.state && last && !alreadyFiredCandle(previous, last.ts, last.close)) {
        const prior = trafficLight(closed.slice(0, -1), bundle.htfCandles);
        if (prior.state !== light.state) {
          hit = true;
          text = `${symbol}: el semáforo ${timeframe} pasó a ${light.state}.`;
        }
      }
      if (alert.alert_type === 'price_cross' && last && !alreadyFiredCandle(previous, last.ts, last.close)) {
        const level = Number(alert.condition?.price);
        const prev = closed.at(-2);
        if (Number.isFinite(level) && level > 0 && prev) {
          const crossed = (prev.close < level && last.close >= level) || (prev.close > level && last.close <= level);
          if (crossed) {
            hit = true;
            text = `${symbol} cerró al otro lado de ${level}. Gráfico: ${config.publicAppUrl}/matutrade/grafico?symbol=${encodeURIComponent(symbol)}.`;
          }
        }
      }
      // Sin 15m y sin stops que el costo se coma (auditoría 20-dic).
      const usable = (reading.signals || []).find((item) => timeframe !== '15m' && costShare(symbol, item.entry, item.stopLoss) <= 0.1);
      if (alert.alert_type === 'strategy_signal' && usable && last && !alreadyFiredCandle(previous, last.ts, last.close)) {
        hit = true;
        text = await signalText(userId, symbol, usable, instrument, timeframe);
        extra = { ...extra, signal: usable, url: `/matutrade/grafico?symbol=${encodeURIComponent(symbol)}&tf=${encodeURIComponent(timeframe)}` };
      }
      if (alert.alert_type === 'near_sl_tp' && last && !alreadyFiredCandle(previous, last.ts, last.close)) {
        const levels = await nearLevels(userId, alert.instrument_id, symbol);
        if (levels) {
          const price = Number(last.close);
          const near = (level) => Number(level) > 0 && Math.abs(price - level) / Math.max(Math.abs(level), 1e-8) <= 0.0015;
          if (near(levels.stop) || near(levels.target)) {
            hit = true;
            const decimals = specOf(symbol)?.decimals ?? 5;
            const level = near(levels.stop) ? levels.stop : levels.target;
            text = `${symbol} está cerca del ${near(levels.stop) ? 'stop' : 'objetivo'} de la ${levels.label} (${Number(level).toFixed(decimals)}). Gráfico: ${config.publicAppUrl}/matutrade/grafico?symbol=${encodeURIComponent(symbol)}.`;
          }
        }
      }
      extra.demo = bundle.demo;
      extra.close = last?.close ?? null;
      extra.candleTs = last?.ts ?? null;
    }

    if (!hit) continue;
    const eventId = newId();
    const firedAt = new Date().toISOString();
    await getDb().from('matutrade_alert_events').insert({
      id: eventId,
      alert_id: alert.id,
      payload: { text, outcome: 'pendiente', ...extra },
      fired_at: firedAt,
    });
    await deliver(userId, alert.channels, 'Alerta de MatuTrade', text, extra);
    fired.push(text);
  }
  await settleOutcomes(userId);
  return { fired };
}

async function settleOutcomes(userId) {
  const alerts = await rows(getDb().from('matutrade_alerts').select('id, instrument_id, alert_type, condition').eq('user_id', userId).limit(100));
  const byId = new Map(alerts.map((item) => [item.id, item]));
  const events = [];
  for (const alert of alerts) {
    const own = await alertEvents(alert.id, 40);
    events.push(...own);
  }
  for (const event of events) {
    const alert = byId.get(event.alert_id);
    const payload = event.payload || {};
    if (!alert || (payload.outcome && payload.outcome !== 'pendiente')) continue;
    const instrument = await one(getDb().from('matutrade_instruments').select('symbol, decimals').eq('id', alert.instrument_id).limit(1));
    if (!instrument) continue;
    const timeframe = alert.condition?.timeframe || '1h';
    const bundle = await getChartBundle(instrument.symbol, timeframe);
    const closed = closedCandles(bundle.candles);
    const last = closed.at(-1);
    if (!last) continue;
    const firedAt = new Date(event.fired_at || 0).getTime();
    if (!(last.ts > firedAt)) continue;
    let outcome = '';
    const decimals = specOf(instrument.symbol)?.decimals ?? instrument.decimals ?? 5;
    if (payload.signal) {
      const signal = payload.signal;
      if (signal.direction === 'buy') {
        if (last.low <= Number(signal.stopLoss)) outcome = 'tocó el stop';
        else if (last.high >= Number(signal.takeProfit)) outcome = 'tocó el objetivo';
      } else if (last.high >= Number(signal.stopLoss)) outcome = 'tocó el stop';
      else if (last.low <= Number(signal.takeProfit)) outcome = 'tocó el objetivo';
      if (!outcome) outcome = `después cerró en ${Number(last.close).toFixed(decimals)}`;
    } else if (alert.alert_type === 'price_cross') {
      const level = Number(alert.condition?.price);
      if (!(level > 0)) {
        outcome = 'el nivel de la alerta no era válido';
      } else {
      const firedClose = Number(payload.close);
      const side = Number.isFinite(firedClose) && firedClose >= level ? 'arriba' : 'abajo';
      const nowSide = last.close >= level ? 'arriba' : 'abajo';
      outcome = nowSide === side
        ? `se mantuvo ${nowSide} de ${level} y cerró en ${Number(last.close).toFixed(decimals)}`
        : `volvió a cruzar ${level} y cerró en ${Number(last.close).toFixed(decimals)}`;
      }
    } else if (alert.alert_type === 'traffic_light') {
      const light = trafficLight(bundle.candles, bundle.htfCandles);
      outcome = `el semáforo ${timeframe} quedó en ${light.state}`;
    } else {
      outcome = `después cerró en ${Number(last.close).toFixed(decimals)}`;
    }
    if (!outcome) continue;
    await getDb().from('matutrade_alert_events').eq('id', event.id).update({
      payload: { ...payload, outcome },
      updated_at: new Date().toISOString(),
    });
  }
}

let pulseTimer = null;

export function startAlertPulse() {
  if (pulseTimer) return;
  const tick = async () => {
    try {
      const alerts = await rows(getDb().from('matutrade_alerts').select('user_id, active').limit(400));
      const users = [...new Set(alerts.filter((item) => item.active !== false).map((item) => item.user_id))];
      for (const userId of users) {
        await evaluateUserAlerts(userId).catch(() => {});
      }
    } catch {
      /* el siguiente pulso reintenta */
    }
  };
  pulseTimer = setInterval(tick, 60_000);
  setTimeout(tick, 8_000);
}
