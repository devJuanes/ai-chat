import crypto from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

dns.setDefaultResultOrder('ipv4first');
import { config } from './config.js';
import { getDb, newId } from './db.js';
import { matudbLogin, matudbRegister } from './matudb-auth.js';
import { createSession } from './sessions.js';
import { listAppsByEmail, parseAppId } from './apps.js';
import { codeMail, welcomeMail } from './english/mails.js';
import { tiendaCodeMail, tiendaHelloMail } from './matienda/mails.js';
import { attachReferral, isValidReferralCode } from './english/referrals.js';
import { assertInvited } from './english/waitlist.js';
import { publicBase } from './public-base.js';

const CODE_TTL_MS = 15 * 60 * 1000;
const RESEND_MS = 45 * 1000;
const MAX_ATTEMPTS = 5;

function esc(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MAIL_BRANDS = {
  matu: {
    id: 'matu',
    name: 'Matu AI',
    fromName: 'Matu AI',
    mark: 'MATU AI',
    accent: '#111111',
    ink: '#ffffff',
    ctaBg: '#111111',
    ctaInk: '#ffffff',
    tag: 'Chat y agentes',
    href: '/c/new',
    cta: 'IR AL CHAT',
    banner: 'matu-ai-banner.png',
    welcomeLead:
      'Entra al chat para crear tu primer agente y empezar a conversar.',
  },
  edu: {
    id: 'edu',
    name: 'EduCreator',
    fromName: 'EduCreator',
    mark: 'EDUCREATOR',
    accent: '#8485bd',
    ink: '#1a1a1a',
    ctaBg: '#1a1a1a',
    ctaInk: '#ffffff',
    tag: 'Aula y certificados',
    href: '/edu',
    cta: 'IR AL AULA',
    banner: 'educreator-banner.png',
    welcomeTitle: 'Bienvenido a EduCreator',
    welcomeLead:
      'Entra al aula para crear tu primer curso con IA y certificar tu aprendizaje.',
  },
  magrook: {
    id: 'magrook',
    name: 'MaGrook',
    fromName: 'MaGrook',
    mark: 'MAGROOK',
    accent: '#ff5a1f',
    ink: '#ffffff',
    ctaBg: '#111111',
    ctaInk: '#ffffff',
    tag: 'Pronósticos deportivos',
    href: '/magrook/tablero',
    cta: 'IR AL TABLERO',
    banner: 'magrook-banner.png',
    welcomeLead:
      'Entra al tablero para ver tus pronósticos y seguir el siguiente partido.',
  },
  matutrade: {
    id: 'matutrade',
    name: 'MatuTrade',
    fromName: 'MatuTrade',
    mark: 'MATUTRADE',
    accent: '#1f7a4d',
    ink: '#ffffff',
    ctaBg: '#111111',
    ctaInk: '#ffffff',
    tag: 'Lectura de mercados',
    href: '/matutrade/mesa',
    cta: 'IR A LA MESA',
    banner: 'matu-ai-banner.png',
    welcomeLead:
      'Entra a la mesa para leer el mercado y seguir el siguiente instrumento.',
  },
  // Sus correos tienen diseño propio en english/mails.js.
  matuenglish: { id: 'matuenglish', name: 'MatuEnglish', fromName: 'MatuEnglish', accent: '#e85d04' },
  // Los correos de pedidos y equipo están en matienda/mails.js.
  matienda: {
    id: 'matienda',
    name: 'MaTienda',
    fromName: 'MaTienda',
    mark: 'MATIENDA',
    accent: '#cf4500',
    ctaBg: '#cf4500',
    ctaInk: '#ffffff',
    href: '/matienda/panel',
    cta: 'CREAR MI TIENDA',
    welcomeTitle: 'Te damos la bienvenida a MaTienda',
    welcomeLead: 'Crea tu tienda, sube tus productos y comparte tu catálogo con un enlace o un QR.',
  },
};

function mailBrand(id) {
  return MAIL_BRANDS[parseAppId(id)] || MAIL_BRANDS.matu;
}

/** Remitente visible en la bandeja: "EduCreator" <SMTP_USER> */
function mailFrom(brand, given) {
  const product = mailBrand(brand);
  const addr = config.mail.user;
  const name = String(given || product.fromName || product.name || 'Matubyte')
    .replace(/[\r\n"<>]/g, '')
    .trim();
  return `"${name}" <${addr}>`;
}

function brandBanner(brand) {
  if (!brand.banner) return { src: '', attachments: [] };
  const file = path.join(config.root, 'public', brand.banner);
  if (!fs.existsSync(file)) {
    return { src: '', attachments: [] };
  }
  const cid = `brand-${brand.id}`;
  return {
    src: `cid:${cid}`,
    attachments: [
      {
        filename: brand.banner,
        path: file,
        cid,
        contentDisposition: 'inline',
      },
    ],
  };
}

function mailKey() {
  const raw = config.matudb.serviceKey || config.mail.pass || 'matu-email';
  return crypto.createHash('sha256').update(raw).digest();
}

function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', mailKey(), iv);
  const enc = Buffer.concat([
    cipher.update(String(plain), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString('base64');
}

function decryptSecret(payload) {
  const buf = Buffer.from(String(payload || ''), 'base64');
  if (buf.length < 29) throw new Error('No se pudo leer el registro pendiente');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', mailKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

function hashCode(email, purpose, code) {
  return crypto
    .createHash('sha256')
    .update(`${mailKey().toString('hex')}:${purpose}:${email}:${code}`)
    .digest('hex');
}

function codesMatch(stored, next) {
  const a = Buffer.from(String(stored || ''), 'hex');
  const b = Buffer.from(String(next || ''), 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

function newCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

function layout({ brand, title, intro, extra }) {
  const year = new Date().getFullYear();
  const product = mailBrand(brand);
  const banner = brandBanner(product);
  const img = banner.src
    ? `<img src="${esc(banner.src)}" alt="${esc(product.name)}" width="220" style="display:block;width:220px;max-width:70%;height:auto;border:0;margin:0 auto 36px;" />`
    : `<p style="margin:0 0 36px;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:700;color:${esc(product.accent)};">${esc(product.name)}</p>`;
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Language" content="es-CO" />
  <meta name="language" content="es" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)}</title>
</head>
<body lang="es-CO" style="margin:0;padding:0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;" lang="es-CO">
    <tr>
      <td align="center" style="padding:56px 24px 64px;" lang="es-CO">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;">
          <tr>
            <td align="center" style="font-family:Arial,Helvetica,sans-serif;" lang="es-CO">
              ${img}
              <h1 style="margin:0 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:28px;line-height:1.25;font-weight:700;color:#111111;">${esc(title)}</h1>
              <p style="margin:0 auto 20px;max-width:420px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#555555;">${intro}</p>
              ${extra}
              <p style="margin:48px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#9a9a9a;">${esc(config.mail.contact)}&nbsp;&nbsp;·&nbsp;&nbsp;© ${year} ${esc(product.name)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function codeEmail({ name, code, app }) {
  const who = esc(name || 'hola');
  const product = mailBrand(app);
  const digits = String(code || '').replace(/\D/g, '').slice(0, 6);
  const html = layout({
    brand: product.id,
    title: `Tu código de verificación`,
    intro: `Hola <strong style="color:#111111;">${who}</strong>, usa este código de un solo uso para crear tu cuenta de <strong style="color:#111111;">${esc(product.name)}</strong>.`,
    extra: `
      <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.12em;font-weight:700;color:#8a8a8a;text-transform:uppercase;">Código de verificación</p>
      <p id="verification-code" style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:36px;letter-spacing:0.28em;font-weight:800;color:#111111;">${esc(digits)}</p>
      <p style="margin:0 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#555555;">Tu código de verificación de ${esc(product.name)} es <strong style="color:#111111;letter-spacing:0.08em;">${esc(digits)}</strong>.</p>
      <p style="margin:0 auto;max-width:400px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#8a8a8a;">Caduca en 15 minutos. Si no pediste este código, ignora este mensaje.</p>
    `,
  });
  // Frases que Gmail / Apple / Android suelen detectar para autofill OTP.
  const text = [
    `${product.name}`,
    ``,
    `Hola ${name || ''},`,
    ``,
    `${digits} es tu código de verificación de ${product.name}.`,
    `Your ${product.name} verification code is ${digits}.`,
    ``,
    `Caduca en 15 minutos. Si no pediste este código, ignora este mensaje.`,
  ].join('\n');
  return {
    subject: `${digits} es tu código de ${product.name}`,
    html,
    text,
    brand: product.id,
    otp: digits,
  };
}

function welcomeEmail({ name, app }) {
  const who = esc(name || 'hola');
  const product = mailBrand(app);
  const href = `${publicBase(product.id)}${product.href}`;
  const title =
    product.welcomeTitle || `Bienvenido a ${product.name}`;
  const lead =
    product.welcomeLead ||
    `Entra para empezar a usar ${product.name}.`;
  const cta = product.cta || `ENTRAR A ${product.mark}`;
  const ctaBg = product.ctaBg || '#111111';
  const ctaInk = product.ctaInk || '#ffffff';
  const html = layout({
    brand: product.id,
    title,
    intro: `Hola <strong style="color:#111111;">${who}</strong>, gracias por registrarte. Tu cuenta ya está lista.`,
    extra: `
      <p style="margin:0 auto 32px;max-width:400px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#555555;">${esc(lead)}</p>
      <a href="${esc(href)}" style="display:inline-block;background:${esc(ctaBg)};color:${esc(ctaInk)};font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.04em;text-decoration:none;padding:14px 28px;border-radius:6px;">${esc(cta)}</a>
    `,
  });
  const text = `Hola ${name || ''}, gracias por registrarte. ${title}. ${lead} Entra: ${href}`;
  return {
    subject: title,
    html,
    text,
    brand: product.id,
  };
}

function transport() {
  if (!config.mail.user || !config.mail.pass) {
    const err = new Error(
      'Falta el correo o la clave de Zoho. Agrégalos en SMTP_USER y SMTP_PASS.'
    );
    err.status = 503;
    throw err;
  }
  return nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.port === 465 ? true : config.mail.secure,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    dnsTimeout: 10000,
    auth: {
      user: config.mail.user,
      pass: config.mail.pass,
    },
    lookup(hostname, options, callback) {
      dns.lookup(hostname, { ...options, family: 4 }, callback);
    },
  });
}

function transientMailError(err) {
  const code = String(err?.code || '');
  return ['ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET', 'ESOCKET', 'ECONNECTION'].includes(
    code
  );
}

export function certificateEmail({ name, courseTitle, code, issuedLabel }) {
  const who = esc(name || 'hola');
  const course = esc(courseTitle || 'tu curso');
  const when = esc(issuedLabel || '');
  const verify = `${publicBase()}/edu/validar/${encodeURIComponent(code || '')}`;
  const html = layout({
    brand: 'edu',
    title: 'Tu certificado ya está listo',
    intro: `Hola <strong style="color:#111111;">${who}</strong>, completaste <strong style="color:#111111;">${course}</strong> en EduCreator. El diploma va adjunto en PDF para que lo guardes, lo imprimas o lo compartas.`,
    extra: `
      <p style="margin:0 auto 8px;max-width:400px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.14em;font-weight:800;color:#111111;">CÓDIGO</p>
      <p style="margin:0 0 18px;font-family:Arial,Helvetica,sans-serif;font-size:22px;letter-spacing:2px;font-weight:800;color:#111111;">${esc(code)}</p>
      <p style="margin:0 auto 32px;max-width:400px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#555555;">Lo emitió MatuAI Academy${when ? ` el ${when}` : ''}. Con el código se puede comprobar que el certificado es auténtico.</p>
      <a href="${esc(verify)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.04em;text-decoration:none;padding:14px 28px;border-radius:6px;">VALIDAR CERTIFICADO</a>
    `,
  });
  const plainCourse = String(courseTitle || 'tu curso').replace(/\s+/g, ' ').trim();
  const text = `Hola ${name || ''}. Completaste ${plainCourse} en EduCreator. El diploma va adjunto en PDF. Código: ${code || ''}.${when ? ` Emitido el ${issuedLabel}.` : ''} Validar: ${verify}`;
  const short = plainCourse.slice(0, 72);
  return {
    subject: `Tu certificado · ${short || 'EduCreator'}`,
    html,
    text,
  };
}

function mailSendMessage(err) {
  const raw = `${err?.message || ''} ${err?.response || ''}`;
  if (/535|authentication failed|invalid login/i.test(raw)) {
    return 'No pudimos enviar el código: Zoho rechazó SMTP_PASS. En Accounts → Security → App Passwords crea una clave nueva para “Mail”, pégala en SMTP_PASS (sin espacios) y reinicia el servidor.';
  }
  if (err?.status === 503) return err.message;
  return 'No pudimos enviar el correo. Inténtalo de nuevo en un momento.';
}

export async function sendAppMail({ to, subject, html, text, attachments, brand, fromName, replyTo }) {
  return sendMail({ to, subject, html, text, attachments, brand, fromName, replyTo });
}

async function sendMail({ to, subject, html, text, attachments = [], brand, otp, fromName, replyTo = config.mail.contact }) {
  const product = mailBrand(brand);
  const from = mailFrom(product.id, fromName);
  const headers = {
    'Content-Language': 'es-CO',
    'Accept-Language': 'es-CO, es',
    'X-Entity-Ref-ID': `${product.id}-${Date.now()}`,
  };
  if (otp) {
    headers['X-One-Time-Code'] = String(otp);
  }
  let last;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await transport().sendMail({
        from,
        to,
        subject,
        html,
        text,
        replyTo,
        encoding: 'utf-8',
        headers,
        attachments: [...brandBanner(product).attachments, ...attachments],
      });
    } catch (err) {
      last = err;
      if (!transientMailError(err) || attempt === 3) break;
      await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    }
  }
  throw last;
}

export async function ensureEmailSchema() {
  const db = getDb();
  const statements = [
    `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false`,
    `CREATE TABLE IF NOT EXISTS email_otps (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      password_enc TEXT NOT NULL DEFAULT '',
      app_id TEXT NOT NULL DEFAULT 'matu',
      attempts INT NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `ALTER TABLE email_otps ADD COLUMN IF NOT EXISTS app_id TEXT NOT NULL DEFAULT 'matu'`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) {
      console.warn('[email] schema', error.message || error);
    }
  }
}

function cleanEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function assertEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const err = new Error('El correo no es válido');
    err.status = 400;
    throw err;
  }
}

async function listOtps(email, purpose) {
  const db = getDb();
  const cols =
    'id, email, purpose, code_hash, name, password_enc, app_id, attempts, expires_at, created_at';
  let { data, error } = await db
    .from('email_otps')
    .select(cols)
    .eq('email', email)
    .eq('purpose', purpose)
    .limit(10);
  if (error && /app_id|column/i.test(error.message || '')) {
    ({ data, error } = await db
      .from('email_otps')
      .select(
        'id, email, purpose, code_hash, name, password_enc, attempts, expires_at, created_at'
      )
      .eq('email', email)
      .eq('purpose', purpose)
      .limit(10));
  }
  if (error) {
    const err = new Error(error.message || 'No se pudo leer el código');
    err.status = /does not exist|relation/i.test(err.message) ? 503 : 500;
    throw err;
  }
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return rows;
}

async function deletePurpose(email, purpose) {
  const db = getDb();
  const { error } = await db
    .from('email_otps')
    .eq('email', email)
    .eq('purpose', purpose)
    .delete();
  if (error) console.warn('[email] delete otp', error.message || error);
}

async function issueOtp({ email, purpose, name, password, app }) {
  const rows = await listOtps(email, purpose);
  const latest = rows[0];
  if (latest) {
    const age = Date.now() - new Date(latest.created_at).getTime();
    const alive = new Date(latest.expires_at).getTime() > Date.now();
    if (alive && age < RESEND_MS) {
      return { reused: true };
    }
  }

  const code = newCode();
  const db = getDb();
  await deletePurpose(email, purpose);
  const appId = parseAppId(app);
  const row = {
    id: newId(),
    email,
    purpose,
    code_hash: hashCode(email, purpose, code),
    name: name || '',
    password_enc: password ? encryptSecret(password) : '',
    app_id: appId,
    attempts: 0,
    expires_at: new Date(Date.now() + CODE_TTL_MS).toISOString(),
    created_at: new Date().toISOString(),
  };
  let { error } = await db.from('email_otps').insert(row);
  if (error && /app_id|column/i.test(error.message || '')) {
    const fallback = { ...row };
    delete fallback.app_id;
    ({ error } = await db.from('email_otps').insert(fallback));
  }
  if (error) {
    const err = new Error(error.message || 'No se pudo guardar el código');
    err.status = 500;
    throw err;
  }

  const letter = appId === 'matuenglish'
    ? codeMail({ name, code, signup: purpose === 'signup' })
    : appId === 'matienda' ? { brand: 'matienda', otp: code, ...tiendaCodeMail({ name, code, signup: purpose === 'signup' }) }
    : codeEmail({ name, code, app: appId });
  try {
    await sendMail({ to: email, ...letter });
  } catch (err) {
    await deletePurpose(email, purpose);
    const wrapped = new Error(mailSendMessage(err));
    // 503 = fallo de correo/config; evita confundir con proxy 502.
    wrapped.status = err.status || 503;
    console.warn('[email] send', err?.message || err);
    throw wrapped;
  }
  return { reused: false };
}

async function takeOtp({ email, purpose, code }) {
  const digits = String(code || '').replace(/\D/g, '');
  if (digits.length !== 6) {
    const err = new Error('Escribe el código de 6 dígitos');
    err.status = 400;
    throw err;
  }
  const rows = await listOtps(email, purpose);
  const row = rows[0];
  if (!row) {
    const err = new Error('Pide un código nuevo');
    err.status = 400;
    throw err;
  }
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await deletePurpose(email, purpose);
    const err = new Error('El código caducó. Pide otro.');
    err.status = 400;
    throw err;
  }
  if (!codesMatch(row.code_hash, hashCode(email, purpose, digits))) {
    const attempts = Number(row.attempts || 0) + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await deletePurpose(email, purpose);
      const err = new Error('Demasiados intentos. Pide un código nuevo.');
      err.status = 400;
      throw err;
    }
    const db = getDb();
    const { error } = await db
      .from('email_otps')
      .eq('id', row.id)
      .update({ attempts });
    if (error) console.warn('[email] attempts', error.message || error);
    const err = new Error('Ese código no coincide');
    err.status = 400;
    throw err;
  }
  return row;
}

async function emailTaken(email) {
  const db = getDb();
  const { data, error } = await db
    .from('profiles')
    .select('id')
    .eq('email', email)
    .limit(1);
  if (error) return false;
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  return rows.length > 0;
}

function assertPassword(password) {
  const value = String(password || '');
  if (value.length < 8) {
    const err = new Error('La contraseña debe tener al menos 8 caracteres');
    err.status = 400;
    throw err;
  }
  if (!/[A-Za-zÁÉÍÓÚÜáéíóúüñÑ]/.test(value)) {
    const err = new Error('La contraseña debe incluir una letra');
    err.status = 400;
    throw err;
  }
  if (!/\d/.test(value)) {
    const err = new Error('La contraseña debe incluir un número');
    err.status = 400;
    throw err;
  }
  if (!/[^A-Za-zÁÉÍÓÚÜáéíóúüñÑ0-9\s]/.test(value)) {
    const err = new Error('La contraseña debe incluir un símbolo');
    err.status = 400;
    throw err;
  }
}

export async function requestSignupCode({ email, password, name, app, referral }) {
  const clean = cleanEmail(email);
  assertEmail(clean);
  assertPassword(password);
  const want = parseAppId(app);
  if (want === 'matuenglish') {
    const invitedByFriend = await isValidReferralCode(referral);
    if (!invitedByFriend) await assertInvited(clean);
  }
  if (await emailTaken(clean)) {
    const apps = await listAppsByEmail(clean);
    const err = new Error(
      'Ese correo ya tiene una cuenta Matubyte. Entra y activa este producto.'
    );
    err.status = 409;
    err.code = 'has_account';
    err.apps = apps;
    err.want = want;
    throw err;
  }
  const display = String(name || clean.split('@')[0]).trim().slice(0, 80);
  return issueOtp({
    email: clean,
    purpose: 'signup',
    name: display,
    password,
    app: want,
  });
}

export async function confirmSignupCode({ email, code, referral }, deps) {
  const clean = cleanEmail(email);
  assertEmail(clean);
  const row = await takeOtp({ email: clean, purpose: 'signup', code });
  const password = decryptSecret(row.password_enc);
  const name = row.name || clean.split('@')[0];

  let user;
  let token;
  try {
    ({ user, token } = await matudbRegister({ email: clean, password, name }));
  } catch (err) {
    const msg = String(err?.message || '');
    if (!/exist|already|registrad|duplicate/i.test(msg)) throw err;
    ({ user, token } = await matudbLogin({ email: clean, password }));
  }
  if (!user) {
    const err = new Error('No se pudo crear la cuenta');
    err.status = 500;
    throw err;
  }
  const verified = await deps.verifyAccessToken(token);
  if (!verified?.id) {
    const err = new Error('No se pudo abrir la sesión de la cuenta nueva');
    err.status = 500;
    throw err;
  }
  verified.name = name || verified.name;
  verified.email = verified.email || clean;
  const app = parseAppId(row.app_id);
  const { profile } = await deps.ensureWorkspace(verified, {
    app,
    grant: true,
  });

  const db = getDb();
  const { error: markErr } = await db
    .from('profiles')
    .eq('id', profile.id)
    .update({ email_verified: true });
  if (markErr) console.warn('[email] verify flag', markErr.message || markErr);

  await deletePurpose(clean, 'signup');

  try {
    const who = { name: profile.display_name || name, app };
    const letter = app === 'matuenglish' ? welcomeMail(who) : app === 'matienda' ? tiendaHelloMail(who.name) : welcomeEmail(who);
    await sendMail({ to: clean, ...letter });
  } catch (err) {
    console.warn('[email] welcome', err?.message || err);
  }

  const sessionUser = {
    id: profile.id,
    email: profile.email || clean,
    name: profile.display_name || name,
  };
  const persistent = await createSession(sessionUser);

  if (app === 'matuenglish' && referral) {
    try {
      await attachReferral({ referredId: profile.id, referredName: sessionUser.name, code: referral });
    } catch (err) {
      console.warn('[matuenglish] referral', err?.message || err);
    }
  }

  return {
    token: persistent?.token || token,
    expiresAt: persistent?.expiresAt || null,
    apps: Array.isArray(profile.apps) ? profile.apps : [app],
    user: {
      ...sessionUser,
      email_verified: true,
    },
  };
}

export async function sendAccountCode({ email, name, app }) {
  const clean = cleanEmail(email);
  assertEmail(clean);
  return issueOtp({
    email: clean,
    purpose: 'verify',
    name: name || clean.split('@')[0],
    password: '',
    app,
  });
}

export async function confirmAccountCode({ userId, email, code }) {
  const clean = cleanEmail(email);
  assertEmail(clean);
  await takeOtp({ email: clean, purpose: 'verify', code });
  const db = getDb();
  const { error } = await db
    .from('profiles')
    .eq('id', userId)
    .update({ email_verified: true });
  if (error) {
    const err = new Error(error.message || 'No se pudo marcar el correo como verificado');
    err.status = 500;
    throw err;
  }
  await deletePurpose(clean, 'verify');
  return { ok: true, email_verified: true };
}

function sendError(res, err) {
  const status = err.status || 400;
  const error = { message: err.message || 'No se pudo completar' };
  if (err.code) error.code = err.code;
  if (err.apps) error.apps = err.apps;
  if (err.want) error.want = err.want;
  res.status(status).json({ error });
}

export function registerEmailRoutes(app, deps) {
  app.post('/api/auth/register/code', async (req, res) => {
    try {
      const result = await requestSignupCode({
        email: req.body?.email,
        password: req.body?.password,
        name: req.body?.name,
        app: req.body?.app,
        referral: req.body?.referral,
      });
      res.json({ ok: true, sent: !result.reused });
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/auth/register/confirm', async (req, res) => {
    try {
      const result = await confirmSignupCode(
        { email: req.body?.email, code: req.body?.code, referral: req.body?.referral },
        deps
      );
      res.status(201).json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/auth/verify/send', deps.authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await deps.ensureWorkspace(req.user);
      if (profile.email_verified === true) {
        return res.json({ ok: true, already: true });
      }
      const result = await sendAccountCode({
        email: profile.email,
        name: profile.display_name,
      });
      res.json({ ok: true, sent: !result.reused, email: profile.email });
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/auth/verify/confirm', deps.authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await deps.ensureWorkspace(req.user);
      if (profile.email_verified === true) {
        return res.json({ ok: true, email_verified: true });
      }
      const result = await confirmAccountCode({
        userId: profile.id,
        email: profile.email,
        code: req.body?.code,
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });
}
