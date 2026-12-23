/** Correos de MatuEnglish, con los colores de la app. Los encabezados salen de scripts/mail-images.mjs. */
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { publicBase } from '../public-base.js';

const BG = '#102033';
const CARD = '#183049';
const RAISED = '#22415f';
const TEXT = '#f7f1e6';
const SOFT = '#b4c1cf';
const SUN = '#ffb703';
const SKY = '#6cc6ff';
const OK = '#45dba0';
const BRAND = '#ff7a1f';
const FONT = "'DM Sans','Segoe UI',Helvetica,Arial,sans-serif";

/**
 * Primer nombre, solo con letras. Cualquiera puede escribir un nombre ajeno en un formulario público:
 * así no se puede usar el correo para mandar enlaces o mensajes.
 */
export function mailName(value) {
  const first = String(value || '').trim().split(/\s+/)[0] || '';
  return /^[\p{L}\p{M}'’-]{1,24}$/u.test(first) ? first : '';
}

const esc = (value) => String(value || '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const paint = (color, text) => `<span style="color:${color};">${text}</span>`;
const para = (html, color = SOFT, size = 17, gap = 0) => `<p style="margin:${gap}px 0 0;font-family:${FONT};font-size:${size}px;line-height:1.5;color:${color};">${html}</p>`;

function button(href, label) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;"><tr>
    <td align="center" bgcolor="${SUN}" style="background:${SUN};border-radius:16px;border-bottom:4px solid #c98f00;">
      <a href="${href}" style="display:block;padding:17px 20px 15px;font-family:${FONT};font-size:18px;font-weight:700;color:${BG};text-decoration:none;">${label}</a>
    </td></tr></table>`;
}

function steps(items) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:26px;">${items.map(([color, html], index) => `<tr>
    <td width="44" valign="top" style="padding:0 14px 16px 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="44" height="44" align="center" valign="middle" bgcolor="${color}" style="width:44px;height:44px;border-radius:22px;background:${color};font-family:${FONT};font-size:19px;font-weight:700;color:${BG};">${index + 1}</td></tr></table></td>
    <td valign="middle" style="padding:0 0 16px;font-family:${FONT};font-size:17px;line-height:1.35;font-weight:700;color:${TEXT};">${html}</td></tr>`).join('')}</table>`;
}

function letter({ image, alt, subject, preview, title, body, note, text }) {
  const cid = `english-${image}`;
  const html = `<!DOCTYPE html>
<html lang="es-CO">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${subject}</title>
</head>
<body bgcolor="${BG}" style="margin:0;padding:0;background:${BG};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${BG}" style="background:${BG};"><tr><td align="center" style="padding:28px 14px 36px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
      <tr><td bgcolor="${CARD}" style="background:${CARD};border-radius:28px;overflow:hidden;">
        <img src="cid:${cid}" alt="${alt}" width="560" style="display:block;width:100%;height:auto;border:0;border-radius:28px 28px 0 0;font-family:${FONT};font-size:22px;font-weight:700;color:${SUN};" />
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:30px 26px 34px;">
          <h1 style="margin:0;font-family:${FONT};font-size:36px;line-height:1.05;letter-spacing:-0.035em;font-weight:700;color:${TEXT};">${title}</h1>
          ${body}
        </td></tr></table>
      </td></tr>
      <tr><td align="center" style="padding:22px 18px 0;">
        ${para(note, SOFT, 14)}
        ${para(`<a href="${publicBase()}/matuenglish" style="color:${SUN};font-weight:700;text-decoration:none;">MatuEnglish</a> · <a href="mailto:${config.mail.contact}" style="color:${SOFT};">${config.mail.contact}</a>`, SOFT, 14, 10)}
        ${para(`© ${new Date().getFullYear()} MatByte S.A.S. · Colombia`, SOFT, 13, 6)}
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  return {
    brand: 'matuenglish',
    subject,
    html,
    text: `${text}\n\nMatuEnglish · ${config.mail.contact}`,
    attachments: [{ filename: `matuenglish-${image}.jpg`, path: fileURLToPath(new URL(`./mail/${image}.jpg`, import.meta.url)), cid, contentDisposition: 'inline' }],
  };
}

/** Al unirse a la lista de espera. */
export function waitlistMail({ name } = {}) {
  const who = mailName(name);
  const href = `${publicBase()}/matuenglish`;
  return letter({
    image: 'waitlist',
    alt: 'Lori celebra: You are in!',
    subject: who ? `${who}, ya estás en la lista de MatuEnglish` : 'Ya estás en la lista de MatuEnglish',
    preview: 'Guardamos tu lugar. Te avisamos cuando puedas entrar.',
    title: `${paint(SUN, `¡Listo${who ? `, ${who}` : ''}!`)}<br />Te damos ${paint(OK, 'la bienvenida')}`,
    body: para(`Ya tienes tu lugar en la lista de espera de <b style="color:${TEXT};">MatuEnglish</b>, la app para aprender inglés desde cero con lecciones cortas, juegos y conversación.`, SOFT, 17, 16)
      + steps([
        [SKY, 'Terminamos de preparar todo'],
        [OK, 'Te avisamos por WhatsApp o correo'],
        [SUN, 'Creas tu cuenta con este mismo correo'],
      ])
      + para('Mientras tanto puedes jugar gratis en la página.', SOFT, 17, 6)
      + button(href, 'Jugar mientras tanto'),
    note: '¿No fuiste tú? Ignora este mensaje.',
    text: `${who ? `Hola ${who}. ` : ''}Ya tienes tu lugar en la lista de espera de MatuEnglish.\n\n1. Terminamos de preparar todo.\n2. Te avisamos por WhatsApp o correo.\n3. Creas tu cuenta con este mismo correo.\n\nMientras tanto puedes jugar gratis: ${href}\n\n¿No fuiste tú? Ignora este mensaje.`,
  });
}

/** Al pasar a "invitado": ya puede crear su cuenta, con el mismo correo de la lista. */
export function inviteMail({ name, email } = {}) {
  const who = mailName(name);
  const mail = String(email || '').trim().toLowerCase();
  // Después del # el correo no llega a los registros del servidor. La pantalla de registro lo pone sola.
  const href = `${publicBase()}/matuenglish/registro#correo=${encodeURIComponent(mail)}`;
  return letter({
    image: 'invite',
    alt: 'Lori celebra: It is your turn!',
    subject: who ? `${who}, llegó tu turno: ya puedes entrar a MatuEnglish` : 'Llegó tu turno: ya puedes entrar a MatuEnglish',
    preview: 'Tu invitación está lista. Crea tu cuenta y empieza hoy.',
    title: `${who ? `${who}, ` : ''}${paint(SKY, who ? 'llegó' : 'Llegó')} ${paint(SUN, 'tu turno')}`,
    body: para(`Tienes una invitación para entrar a <b style="color:${TEXT};">MatuEnglish</b>. Gracias por esperar: tu lugar ya está abierto.`, SOFT, 17, 16)
      + button(href, 'Crear mi cuenta')
      + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:26px;"><tr><td bgcolor="${RAISED}" style="background:${RAISED};border-radius:20px;padding:18px 20px 20px;">
          ${para('Regístrate con este correo', SOFT, 15)}
          <p style="margin:4px 0 0;font-family:${FONT};font-size:18px;line-height:1.35;font-weight:700;color:${SUN};word-break:break-all;">${esc(mail)}</p>
          ${para('La invitación solo sirve con esta dirección.', SOFT, 15, 6)}
        </td></tr></table>`
      + steps([
        [SKY, 'Elige tu contraseña'],
        [BRAND, 'Escribe el código que te enviamos'],
        [OK, 'Empieza tu primera lección'],
      ]),
    note: 'Recibes este correo porque te uniste a la lista de espera de MatuEnglish.',
    text: `${who ? `Hola ${who}. ` : ''}Llegó tu turno: ya puedes entrar a MatuEnglish.\n\nCrea tu cuenta aquí: ${href}\n\nRegístrate con este correo: ${mail}. La invitación solo sirve con esta dirección.\n\n1. Elige tu contraseña.\n2. Escribe el código que te enviamos.\n3. Empieza tu primera lección.`,
  });
}

/** Código para confirmar el correo. */
export function codeMail({ name, code, signup = true }) {
  const who = mailName(name);
  const digits = String(code || '').replace(/\D/g, '').slice(0, 6);
  const why = signup ? 'crear tu cuenta' : 'confirmar tu correo';
  return {
    ...letter({
      image: 'code',
      alt: 'Lori te anima: Almost there!',
      subject: `${digits} es tu código de MatuEnglish`,
      preview: `Escríbelo en la app para ${why}. Dura 15 minutos.`,
      title: `${paint(SKY, 'Este es')} tu ${paint(SUN, 'código')}`,
      body: para(`${who ? `Hola, <b style="color:${TEXT};">${who}</b>. ` : ''}Escríbelo en la app para ${why}.`, SOFT, 17, 16)
        + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;"><tr><td align="center" bgcolor="${RAISED}" style="background:${RAISED};border-radius:20px;padding:24px 8px 22px;"><span id="verification-code" style="font-family:${FONT};font-size:42px;line-height:1;font-weight:700;letter-spacing:0.2em;padding-left:0.2em;color:${SUN};">${digits}</span></td></tr></table>`
        + para('Dura 15 minutos y sirve una sola vez.', SOFT, 15, 16),
      note: '¿No pediste este código? Ignora este mensaje y no lo compartas con nadie.',
      // Frase que Gmail, Apple y Android detectan para llenar el código solos.
      text: `${digits} es tu código de verificación de MatuEnglish.\nYour MatuEnglish verification code is ${digits}.\n\nDura 15 minutos. Si no lo pediste, ignora este mensaje.`,
    }),
    otp: digits,
  };
}

/** Al crear la cuenta. */
export function welcomeMail({ name } = {}) {
  const who = mailName(name);
  const href = `${publicBase()}/matuenglish/hoy`;
  return letter({
    image: 'welcome',
    alt: 'Lori saluda: Welcome!',
    subject: who ? `${who}, te damos la bienvenida a MatuEnglish` : 'Te damos la bienvenida a MatuEnglish',
    preview: 'Tu cuenta está lista. Tu primera lección dura seis minutos.',
    title: `${paint(SUN, `Hello${who ? `, ${who}` : ''}!`)}<br />Tu cuenta ${paint(OK, 'está lista')}`,
    body: para('Gracias por registrarte en MatuEnglish. Así puedes empezar hoy:', SOFT, 17, 16)
      + steps([
        [SKY, 'Haz la prueba corta y descubre tu nivel'],
        [BRAND, 'Completa tu primera lección'],
        [OK, 'Conversa con Lori, que te corrige en español'],
      ])
      + button(href, 'Empezar mi primera lección'),
    note: 'Recibes este correo porque creaste una cuenta en MatuEnglish.',
    text: `Hello${who ? `, ${who}` : ''}! Tu cuenta de MatuEnglish está lista.\n\n1. Haz la prueba corta y descubre tu nivel.\n2. Completa tu primera lección.\n3. Conversa con Lori, que te corrige en español.\n\nEmpieza aquí: ${href}`,
  });
}
