// Bot de Telegram: bienvenida, enlace de la cuenta por correo y código.
import crypto from 'node:crypto';
import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { getDb } from '../db.js';
import { config } from '../config.js';
import { readSetting, writeSetting } from './settings.js';
import { saveChannel } from './notify.js';

const LINK_MS = 10 * 60_000;
const RESEND_MS = 45_000;
const CLEARED = { done: true };

function botToken() {
  return String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

function linkKey(chatId) {
  return `telegram-link:${chatId}`;
}

async function telegram(method, body) {
  const token = botToken();
  if (!token) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(method === 'getUpdates' ? 35_000 : 15_000),
  });
  return res.json().catch(() => null);
}

async function reply(chatId, text) {
  await telegram('sendMessage', { chat_id: chatId, text });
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

function maskEmail(email) {
  const value = String(email || '');
  const at = value.indexOf('@');
  if (at < 1) return 'tu correo';
  return `${value[0]}***${value.slice(at)}`;
}

function oneRow(data) {
  return Array.isArray(data) ? data[0] || null : data || null;
}

async function findProfile(text) {
  const value = String(text || '').trim();
  if (!value) return { error: 'empty' };
  const db = getDb();
  if (value.includes('@')) {
    const email = value.toLowerCase();
    const exact = await db.from('profiles').select('id, email, display_name').eq('email', email).limit(1);
    const row = oneRow(exact.data);
    if (row?.id) return { profile: row };
    if (value !== email) {
      const raw = await db.from('profiles').select('id, email, display_name').eq('email', value).limit(1);
      const found = oneRow(raw.data);
      if (found?.id) return { profile: found };
    }
    return { error: 'missing' };
  }
  const named = await db.from('profiles').select('id, email, display_name').eq('display_name', value).limit(3);
  const rows = Array.isArray(named.data) ? named.data : [];
  if (rows.length === 1 && rows[0]?.id) return { profile: rows[0] };
  if (rows.length > 1) return { error: 'ambiguous' };
  return { error: 'missing' };
}

async function linkedUser(chatId) {
  const { data } = await getDb()
    .from('matutrade_notification_channels')
    .select('user_id, address, active')
    .eq('channel', 'telegram')
    .eq('address', String(chatId))
    .limit(5);
  const row = (Array.isArray(data) ? data : []).find((item) => item.user_id && item.active !== false);
  return row?.user_id || null;
}

async function clearLink(chatId) {
  await writeSetting(linkKey(chatId), CLEARED);
}

function welcome(linked) {
  if (linked) {
    return [
      'Hola. Soy el bot de MatuTrade.',
      '',
      'Tu cuenta ya está conectada. Cuando salga una señal nueva te mando el mercado, si es compra o venta, el stop, el objetivo y el lote.',
      '',
      'Comandos:',
      '/estado para ver la cuenta conectada',
      '/desvincular para dejar de recibir avisos aquí',
    ].join('\n');
  }
  return [
    'Hola. Soy el bot de MatuTrade.',
    '',
    'Te aviso cuando haya una señal nueva, con el mercado, la compra o venta, el stop, el objetivo y el lote.',
    '',
    'Para saber que eres tú, escribe el correo con el que entras a MatuTrade. También puedes escribir el nombre de la cuenta si es único.',
    'Te mando un código a ese correo. Cuando lo respondas aquí, la cuenta queda conectada.',
  ].join('\n');
}

async function askEmail(chatId, text) {
  const found = await findProfile(text);
  if (found.error === 'ambiguous') {
    await reply(chatId, 'Ese nombre lo usan varias cuentas. Escribe el correo con el que entras a MatuTrade.');
    return;
  }
  if (!found.profile) {
    await reply(chatId, 'No encontré una cuenta de MatuTrade con ese dato. Escribe el correo con el que te registraste.');
    return;
  }
  const profile = found.profile;
  const pending = await readSetting(linkKey(chatId));
  if (pending?.code && pending.email === profile.email && Date.now() - Number(pending.sentAt || 0) < RESEND_MS) {
    await reply(chatId, 'Ya te envié un código hace un momento. Revisa el correo y escríbelo aquí.');
    return;
  }
  const transport = mailer();
  if (!transport) {
    await reply(chatId, 'Ahora no puedo enviar el código al correo. Inténtalo más tarde.');
    return;
  }
  const code = String(crypto.randomInt(100000, 1000000));
  await writeSetting(linkKey(chatId), {
    userId: profile.id,
    email: profile.email,
    code,
    tries: 0,
    sentAt: Date.now(),
    expires: Date.now() + LINK_MS,
  });
  try {
    await transport.sendMail({
      from: config.mail.from,
      to: profile.email,
      subject: 'Código para conectar Telegram en MatuTrade',
      text: `Tu código de MatuTrade es ${code}. Vence en 10 minutos. Si no pediste conectar Telegram, ignora este correo.`,
    });
  } catch {
    await clearLink(chatId);
    await reply(chatId, 'No pude enviar el código a ese correo. Revisa que esté bien escrito e inténtalo de nuevo.');
    return;
  }
  await reply(chatId, `Te envié un código de 6 dígitos a ${maskEmail(profile.email)}. Escríbelo aquí para conectar Telegram.`);
}

async function releaseOtherChats(chatId, userId) {
  const { data } = await getDb()
    .from('matutrade_notification_channels')
    .select('id, user_id, address')
    .eq('channel', 'telegram')
    .eq('address', String(chatId))
    .limit(20);
  for (const row of Array.isArray(data) ? data : []) {
    if (!row?.id || row.user_id === userId) continue;
    await getDb().from('matutrade_notification_channels').eq('id', row.id).eq('user_id', row.user_id).update({
      active: false,
      updated_at: new Date().toISOString(),
    });
  }
}

async function confirmCode(chatId, text) {
  const pending = await readSetting(linkKey(chatId));
  if (!pending?.code) return false;
  const value = String(text || '').trim();
  if (value.includes('@')) {
    await askEmail(chatId, value);
    return true;
  }
  if (!/^\d{6}$/.test(value)) {
    await reply(chatId, 'Escribe el código de 6 dígitos que llegó al correo. Si quieres usar otra cuenta, escribe ese correo.');
    return true;
  }
  if (Date.now() > Number(pending.expires || 0)) {
    await clearLink(chatId);
    await reply(chatId, 'El código venció. Escribe otra vez el correo de tu cuenta.');
    return true;
  }
  if (value !== String(pending.code)) {
    const tries = Number(pending.tries || 0) + 1;
    if (tries >= 5) {
      await clearLink(chatId);
      await reply(chatId, 'Demasiados intentos. Escribe otra vez el correo de tu cuenta.');
      return true;
    }
    await writeSetting(linkKey(chatId), { ...pending, tries });
    await reply(chatId, 'Ese código no coincide. Revísalo en el correo y escríbelo otra vez.');
    return true;
  }
  try {
    await releaseOtherChats(chatId, pending.userId);
    await saveChannel(pending.userId, { channel: 'telegram', address: String(chatId) });
  } catch {
    await reply(chatId, 'No pude conectar la cuenta ahora. Escribe el código otra vez en un momento.');
    return true;
  }
  await clearLink(chatId);
  await reply(chatId, 'Listo. Tu cuenta de MatuTrade quedó conectada. Te aviso aquí con señales respaldadas y con las alertas que tengas activas.');
  return true;
}

function commandOf(text) {
  return text.split(/\s+/)[0].toLowerCase().replace(/@\w+$/, '');
}

async function handleMessage(message) {
  const chatId = message?.chat?.id;
  const text = String(message?.text || '').trim();
  if (!chatId || !text) return;
  if (message.chat?.type && message.chat.type !== 'private') {
    await reply(chatId, 'Escríbeme en un chat privado para conectar tu cuenta de MatuTrade.');
    return;
  }
  const command = commandOf(text);
  const linked = await linkedUser(chatId);

  if (command === '/start' || command === '/ayuda' || /^hola$/i.test(text)) {
    await reply(chatId, welcome(Boolean(linked)));
    return;
  }
  if (command === '/estado') {
    await reply(chatId, linked ? 'Tu cuenta de MatuTrade está conectada a este chat.' : 'Este chat todavía no está conectado. Escribe /start y luego el correo de tu cuenta.');
    return;
  }
  if (command === '/desvincular') {
    if (!linked) {
      await reply(chatId, 'Este chat no tiene una cuenta conectada.');
      return;
    }
    const { data } = await getDb()
      .from('matutrade_notification_channels')
      .select('id')
      .eq('user_id', linked)
      .eq('channel', 'telegram')
      .limit(1);
    const row = oneRow(data);
    if (row?.id) {
      await getDb().from('matutrade_notification_channels').eq('id', row.id).eq('user_id', linked).update({
        active: false,
        updated_at: new Date().toISOString(),
      });
    }
    await clearLink(chatId);
    await reply(chatId, 'Listo. Este chat ya no recibe avisos de MatuTrade. Cuando quieras volver, escribe /start.');
    return;
  }
  if (await confirmCode(chatId, text)) return;
  if (text.includes('@') || !linked) {
    await askEmail(chatId, text);
    return;
  }
  await reply(chatId, 'No entendí ese mensaje. Escribe /start para ver cómo conectar la cuenta o /estado para revisarla.');
}

let running = false;

export function startTelegramBot() {
  if (running) return;
  if (!botToken()) {
    console.warn('[matutrade] TELEGRAM_BOT_TOKEN ausente: el bot y los avisos por Telegram quedan apagados');
    return;
  }
  running = true;
  let offset = 0;
  let booted = false;
  const loop = async () => {
    try {
      if (!booted) {
        await telegram('deleteWebhook', { drop_pending_updates: false });
        await telegram('setMyCommands', {
          commands: [
            { command: 'start', description: 'Conectar la cuenta de MatuTrade' },
            { command: 'estado', description: 'Ver si la cuenta está conectada' },
            { command: 'desvincular', description: 'Dejar de recibir avisos' },
            { command: 'ayuda', description: 'Ver cómo conectar la cuenta' },
          ],
        });
        booted = true;
        console.log('[matutrade] bot de Telegram en escucha');
      }
      const json = await telegram('getUpdates', { timeout: 20, offset: offset || undefined });
      if (json && json.ok === false) {
        if (json.error_code === 409) {
          console.warn('[matutrade] telegram 409: otro proceso está escuchando el mismo bot. Deja solo producción con pm2, o apaga el server local.');
        } else {
          console.warn('[matutrade] telegram getUpdates', json.description || json.error_code);
        }
        await new Promise((resolve) => setTimeout(resolve, json.error_code === 409 ? 4000 : 1500));
      } else {
        const freshAfter = Date.now() / 1000 - 5 * 60;
        for (const update of json?.result || []) {
          offset = update.update_id + 1;
          const message = update.message;
          if (!message) continue;
          if (Number(message.date || 0) >= freshAfter) {
            await handleMessage(message).catch(() => {});
          }
        }
      }
    } catch {
      /* el siguiente ciclo reintenta */
    }
    setTimeout(loop, 400);
  };
  loop();
}
