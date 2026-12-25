/** Correos de MaTienda. Los que recibe el cliente llevan el nombre y el color de la tienda. Los encabezados salen de scripts/tienda-mail-images.mjs. */
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { publicBase } from '../public-base.js';
import { ORDER_STATUS, PAY_METHODS, colorOk, luminance, money, orderPath, purchasesPath, showCode, rateText, TICKET_TOPICS } from '../../src/core/matienda.js';

const INK = '#1a1a1a';
const SOFT = '#6b6b6b';
const LINE = '#e7e5e1';
const ACCENT = '#f55a0a';
const FONT = "Urbanist,'Segoe UI',Helvetica,Arial,sans-serif";
/** Texto blanco sobre el color de la tienda. Solo va en negro si el color es tan claro que el blanco no se leería. */
const inkFor = (bg) => (1.05 / (luminance(bg) + 0.05) >= 3 ? '#ffffff' : '#111111');
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const para = (html, color = SOFT, size = 16) => `<p style="margin:14px 0 0;font-family:${FONT};font-size:${size}px;line-height:1.5;color:${color};">${html}</p>`;

const ALT = { soporte: 'Centro de ayuda', retiro: 'Tu retiro', codigo: 'Tu código', bienvenida: 'Tu tienda ya existe', pedido: 'Recibimos tu pedido', nuevo: 'Pedido nuevo', cotizacion: 'Tu cotización', preparando: 'Lo estamos preparando', enviado: 'Va en camino', entregado: 'Que lo disfrutes', cancelado: 'Pedido cancelado', mensaje: 'Tienes un mensaje', equipo: 'Únete al equipo', compras: 'Tus compras' };

/** Correo completo: la imagen de cada tipo arriba y el mensaje debajo. Devuelve html y adjuntos. */
function letter({ image, brand, color, preview, title, body, button, note }) {
  const bg = colorOk(color) ? color : ACCENT;
  const cid = `matienda-${image}`;
  const html = `<!DOCTYPE html>
<html lang="es-CO"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="color-scheme" content="light" /></head>
<body style="margin:0;padding:0;background:#f3f3f5;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preview || title)}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f3f5;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:28px;overflow:hidden;">
<tr><td><img src="cid:${cid}" alt="${ALT[image]}" width="560" style="display:block;width:100%;height:auto;border:0;border-radius:28px 28px 0 0;font-family:${FONT};font-size:24px;font-weight:700;color:${INK};" /></td></tr>
<tr><td style="padding:26px 28px 34px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${bg};border-radius:99px;padding:6px 14px;font-family:${FONT};font-size:14px;font-weight:700;color:${inkFor(bg)};">${esc(brand)}</td></tr></table>
<h1 style="margin:14px 0 0;font-family:${FONT};font-size:28px;line-height:1.2;font-weight:700;color:${INK};">${title}</h1>
${body}
${button ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:26px;"><tr><td align="center" style="background:${bg};border-radius:16px;"><a href="${esc(button.href)}" style="display:block;padding:15px 26px;font-family:${FONT};font-size:19px;font-weight:700;color:${inkFor(bg)};text-decoration:none;">${button.label}</a></td></tr></table>` : ''}
</td></tr></table>
<p style="margin:18px 0 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${SOFT};">${note}<br />Enviado con <a href="${publicBase()}/matienda" style="color:${SOFT};">MaTienda</a> · ${esc(config.mail.contact)}</p>
</td></tr></table></body></html>`;
  return { html, attachments: [{ filename: `matienda-${image}.jpg`, path: fileURLToPath(new URL(`./mail/${image}.jpg`, import.meta.url)), cid, contentDisposition: 'inline' }] };
}

const hidePrices = (order, store) => order.kind === 'cotizacion' && order.status === 'nuevo' && !store.show_prices;

function itemsTable(order, items, store) {
  const blind = hidePrices(order, store);
  const cell = `padding:10px 0;border-bottom:1px solid ${LINE};font-family:${FONT};font-size:15px;color:${INK};`;
  const total = (label, value, bold) => `<tr><td style="padding:8px 0 0;font-family:${FONT};font-size:15px;color:${bold ? INK : SOFT};${bold ? 'font-weight:700;' : ''}">${label}</td><td align="right" style="padding:8px 0 0;font-family:${FONT};font-size:15px;color:${INK};${bold ? 'font-weight:700;' : ''}">${value}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
${items.map((item) => `<tr><td style="${cell}">${item.quantity} × ${esc(item.name)}${item.variant || item.sku ? `<br /><span style="color:${SOFT};font-size:14px;">${[item.variant, item.sku && `Ref. ${item.sku}`].filter(Boolean).map(esc).join(' · ')}</span>` : ''}</td><td align="right" valign="top" style="${cell}">${blind ? 'Por cotizar' : money(item.price * item.quantity, order.currency)}</td></tr>`).join('')}
${blind ? '' : (order.discount ? total(`Cupón ${esc(order.coupon)}`, `−${money(order.discount, order.currency)}`) : '') + (order.shipping ? total('Envío', money(order.shipping, order.currency)) : '') + total('Total', money(order.total, order.currency), true)}</table>`;
}
const plainItems = (order, items, store) => items.map((item) => `- ${item.quantity} x ${item.name}${item.variant ? ` (${item.variant})` : ''}`).join('\n') + (hidePrices(order, store) ? '' : `\nTotal: ${money(order.total, order.currency)}`);
const trackUrl = (store, order) => publicBase() + orderPath(store.slug, order.token);
/** Con qué se nombra el pedido: el cliente ve su código, la tienda también el número. */
const ref = (order) => showCode(order.code) || `#${order.number}`;
const what = (order) => (order.kind === 'cotizacion' ? 'cotización' : 'pedido');
const base = { brand: 'matienda' };

/** Al cliente, cuando pide. */
export function orderClientMail({ store, order, items, payInfo }) {
  const href = trackUrl(store, order);
  const quote = order.kind === 'cotizacion';
  const lead = quote ? 'Recibimos tu solicitud. La tienda revisa los productos y te responde con el precio final.' : order.payment_status === 'pagado' ? (order.status === 'confirmado' ? 'Recibimos tu pago y tu pedido quedó confirmado. Te avisamos por aquí cuando vaya en camino.' : 'Recibimos tu pago. La tienda está revisando tu pedido y te escribe pronto.') : 'Recibimos tu pedido. Te avisamos por aquí cuando la tienda lo confirme.';
  return {
    ...base, fromName: `${store.name} en MaTienda`, replyTo: store.email || undefined,
    subject: `${quote ? 'Tu cotización' : 'Tu pedido'} ${ref(order)} en ${store.name}`,
    ...letter({
      image: quote ? 'cotizacion' : 'pedido', brand: store.name, color: store.color, title: `${quote ? 'Cotización' : 'Pedido'} ${ref(order)}`,
      body: para(lead) + itemsTable(order, items, store)
        + (payInfo ? `${para(`<b>${esc(PAY_METHODS[order.payment_method]?.name)}</b>`, INK)}${para(esc(payInfo).replace(/\n/g, '<br />'))}` : '')
        + para(`Para seguirlo cuando quieras: <a href="${publicBase()}${purchasesPath(store.slug)}" style="color:${INK};">Mis compras</a>, con el código <b style="color:${INK};">${ref(order)}</b> y tu correo o celular.`, SOFT, 14),
      button: { href, label: quote ? 'Ver mi cotización' : 'Ver mi pedido' },
      note: `Recibes este correo porque alguien usó esta dirección en ${esc(store.name)}. ¿No fuiste tú? Ignóralo.`,
    }),
    text: `${lead}\n\n${plainItems(order, items, store)}${payInfo ? `\n\n${PAY_METHODS[order.payment_method]?.name}: ${payInfo}` : ''}\n\nMíralo aquí: ${href}`,
  };
}

/** A la tienda, cuando entra un pedido. */
export function orderStoreMail({ store, order, items }) {
  const href = `${publicBase()}/matienda/pedidos/${order.id}?tienda=${store.id}`;
  const contact = [order.customer_name, order.customer_phone && `+${order.customer_phone}`, order.customer_email, order.city, order.address].filter(Boolean);
  return {
    ...base,
    subject: `${order.kind === 'cotizacion' ? 'Nueva cotización' : order.payment_status === 'pagado' ? 'Pedido pagado' : 'Nuevo pedido'} #${order.number} de ${order.customer_name}`,
    ...letter({
      image: 'nuevo', brand: store.name, color: ACCENT, title: `${order.kind === 'cotizacion' ? 'Te pidieron una cotización' : order.payment_status === 'pagado' ? 'Tienes un pedido pagado' : 'Tienes un pedido nuevo'}`,
      body: para(`${esc(store.name)} · Pedido #${order.number} · Código ${ref(order)}`) + itemsTable(order, items, { ...store, show_prices: true })
        + para(contact.map(esc).join('<br />'), INK) + (order.notes ? para(`Nota: ${esc(order.notes)}`) : ''),
      button: { href, label: 'Atender ahora' },
      note: `Llega al correo de contacto de ${esc(store.name)}.`,
    }),
    text: `#${order.number} (${ref(order)}) en ${store.name}\n\n${plainItems(order, items, { show_prices: true })}\n\n${contact.join('\n')}${order.notes ? `\nNota: ${order.notes}` : ''}\n\nAtender: ${href}`,
  };
}

const STEP_IMAGE = { nuevo: 'cotizacion', confirmado: 'preparando', preparando: 'preparando', enviado: 'enviado', entregado: 'entregado', cancelado: 'cancelado' };
/** Al cliente, cuando cambia el estado o le mandan precios. */
export function orderUpdateMail({ store, order, items }) {
  const href = trackUrl(store, order);
  const priced = order.kind === 'cotizacion' && order.status === 'nuevo';
  const title = priced ? 'Tu cotización está lista' : ORDER_STATUS[order.status].client;
  const shown = priced ? { ...store, show_prices: true } : store;
  const done = order.status === 'entregado';
  return {
    ...base, fromName: `${store.name} en MaTienda`, replyTo: store.email || undefined,
    subject: `${title.replace(/\.$/, '')} · ${ref(order)} en ${store.name}`,
    ...letter({
      image: STEP_IMAGE[order.status], brand: store.name, color: store.color, title,
      body: para(`Tu ${what(order)} <b style="color:${INK};">${ref(order)}</b>${done ? '. ¿Qué te pareció? Tu calificación le ayuda a otras personas.' : ''}`) + itemsTable(order, items, shown),
      button: { href, label: done && store.reviews_on ? 'Calificar mi compra' : 'Ver detalles' },
      note: `Es sobre tu ${what(order)} en ${esc(store.name)}.`,
    }),
    text: `${title}\n\n${plainItems(order, items, shown)}\n\n${href}`,
  };
}

/** Mensajes del chat, para el cliente o para la tienda. El botón abre la conversación. */
export function chatMail({ store, order, list, to }) {
  const client = to === 'cliente';
  const href = client ? `${trackUrl(store, order)}?chat=1` : `${publicBase()}/matienda/mensajes/${order.id}?tienda=${store.id}`;
  const from = client ? store.name : order.customer_name;
  const title = list.length > 1 ? `${from} te escribió ${list.length} mensajes` : `${from} te escribió`;
  const said = (item) => item.body || 'Te envió una foto. Ábrela en el chat.';
  return {
    ...base, ...(client ? { fromName: `${store.name} en MaTienda` } : { fromName: `${line(order.customer_name)} en MaTienda` }), replyTo: (client ? store.email : order.customer_email) || undefined,
    subject: `${title} · ${what(order)} ${client ? ref(order) : `#${order.number}`}`,
    ...letter({
      image: 'mensaje', brand: store.name, color: client ? store.color : ACCENT, title: esc(title), preview: said(list[0]),
      body: para(`Sobre ${client ? 'tu' : 'su'} ${what(order)} ${client ? ref(order) : `#${order.number}`}`)
        + list.map((item) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:12px;"><tr><td style="background:#f0f0f3;border-radius:20px 20px 20px 6px;padding:13px 18px;font-family:${FONT};font-size:17px;line-height:1.45;color:${INK};">${esc(said(item)).replace(/\n/g, '<br />')}</td></tr></table>`).join(''),
      button: { href, label: 'Responder en el chat' },
      note: client ? `Es sobre tu ${what(order)} en ${esc(store.name)}.` : `Llega al correo de contacto de ${esc(store.name)}.`,
    }),
    text: `${title}\n\n${list.map(said).join('\n\n')}\n\nResponder: ${href}`,
  };
}
const line = (value) => String(value || '').replace(/[\r\n"<>]/g, ' ').slice(0, 60);

/** Al cliente que pidió recuperar sus compras. */
export function purchasesMail({ store, orders }) {
  const row = (order) => `<tr><td style="padding:14px 0;border-bottom:1px solid ${LINE};font-family:${FONT};font-size:16px;color:${INK};"><a href="${esc(trackUrl(store, order))}" style="color:${INK};font-weight:700;">${order.kind === 'cotizacion' ? 'Cotización' : 'Pedido'} ${ref(order)}</a><br /><span style="font-size:14px;color:${SOFT};">${ORDER_STATUS[order.status].name}</span></td><td align="right" style="padding:14px 0;border-bottom:1px solid ${LINE};font-family:${FONT};font-size:16px;font-weight:700;color:${INK};">${hidePrices(order, store) ? '' : money(order.total, order.currency)}</td></tr>`;
  return {
    ...base, fromName: `${store.name} en MaTienda`, replyTo: store.email || undefined,
    subject: `Tus compras en ${store.name}`,
    ...letter({
      image: 'compras', brand: store.name, color: store.color, title: 'Aquí están tus compras',
      body: para('Toca un pedido para ver cómo va, escribirle a la tienda o pagarlo.') + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">${orders.map(row).join('')}</table>`,
      note: `Pediste este correo en ${esc(store.name)}. ¿No fuiste tú? Ignóralo.`,
    }),
    text: `Tus compras en ${store.name}\n\n${orders.map((order) => `${ref(order)}: ${trackUrl(store, order)}`).join('\n')}`,
  };
}

/** A quien crea su tienda. */
export function welcomeMail({ store, name }) {
  const own = store.inventory_only;
  const link = `${publicBase()}/t/${store.slug}`;
  const href = `${publicBase()}/matienda/panel?tienda=${store.id}`;
  return {
    ...base, subject: `${store.name} ya está lista`,
    ...letter({
      image: 'bienvenida', brand: 'MaTienda', color: ACCENT, title: `${esc(String(name || '').split(' ')[0] || 'Hola')}, ${esc(store.name)} ya está lista`,
      body: para(own ? 'Sube tus productos y empieza a llevar tus existencias.' : `Este es tu enlace para compartir:<br /><a href="${link}" style="color:${INK};font-weight:700;">${link.replace(/^https?:\/\//, '')}</a>`)
        + para(own ? 'Puedes invitar a tu equipo y ver quién movió cada cosa.' : 'Sube tus primeros productos, ponle tu portada y mándalo por WhatsApp o con su QR.'),
      button: { href, label: 'Abrir mi panel' },
      note: 'Recibes este correo porque creaste una tienda en MaTienda.',
    }),
    text: `${store.name} ya está lista.${own ? '' : ` Tu enlace: ${link}`}\n\nAbre tu panel: ${href}`,
  };
}

/** A quien crea su cuenta y todavía no tiene tienda. */
export function tiendaHelloMail(name) {
  const href = `${publicBase()}/matienda/panel`;
  const first = String(name || '').trim().split(/\s+/)[0] || 'Hola';
  return {
    ...base, subject: 'Te damos la bienvenida a MaTienda',
    ...letter({
      image: 'bienvenida', brand: 'MaTienda', color: ACCENT, title: `${esc(first)}, crea tu tienda`,
      body: para('Son cinco pasos cortos: nombre, qué vendes, cómo vendes, tu estilo y tu WhatsApp. Al final tienes tu enlace y tu QR para compartir.'),
      button: { href, label: 'Crear mi tienda' }, note: 'Recibes este correo porque creaste una cuenta en MaTienda.',
    }),
    text: `Crea tu tienda en MaTienda: ${href}`,
  };
}

/** Código para entrar o crear la cuenta. */
export function tiendaCodeMail({ name, code, signup }) {
  const digits = String(code || '').replace(/\D/g, '').slice(0, 6);
  const first = String(name || '').trim().split(/\s+/)[0] || '';
  const hello = /^[\p{L}\p{M}'’-]{1,24}$/u.test(first) ? `${first}, este` : 'Este';
  return {
    subject: `${digits} es tu código de MaTienda`,
    ...letter({
      image: 'codigo', brand: 'MaTienda', color: ACCENT, title: `${hello} es tu código`, preview: `Tu código es ${digits}`,
      body: para(signup ? 'Escríbelo para confirmar tu correo y crear tu tienda.' : 'Escríbelo en la pantalla que dejaste abierta.')
        + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;"><tr><td align="center" style="background:#fff0e6;border-radius:20px;padding:24px 10px;font-family:${FONT};font-size:42px;letter-spacing:0.24em;font-weight:800;color:${INK};"><span id="verification-code">${digits}</span></td></tr></table>`
        + para('Vence en 15 minutos. Nadie de MaTienda te lo va a pedir.', SOFT, 14),
      note: '¿No lo pediste tú? Ignora este correo.',
    }),
    text: `Tu código de MaTienda es ${digits}. No lo compartas con nadie.`,
  };
}

export function teamInviteMail({ store, inviter, role, href }) {
  return {
    ...base,
    subject: `Te invitaron al equipo de ${store.name}`,
    ...letter({
      image: 'equipo', brand: 'MaTienda', color: ACCENT, title: `Únete al equipo de ${esc(store.name)}`,
      body: para(`${esc(inviter || 'El administrador')} te invitó a manejar la tienda${role ? ` como <b style="color:${INK};">${esc(role)}</b>` : ''}. Entra con este mismo correo; si no tienes cuenta de Matubyte, la creas gratis.`) + para('El enlace dura 7 días.'),
      button: { href, label: 'Aceptar invitación' },
      note: '¿No conoces esta tienda? Ignora este mensaje.',
    }),
    text: `${inviter || 'El administrador'} te invitó al equipo de ${store.name} en MaTienda.\n\nAcepta aquí (dura 7 días): ${href}`,
  };
}

const walletButton = { href: `${publicBase()}/matienda/billetera`, label: 'Ver mi billetera' };
const PAYOUT_SAY = {
  pendiente: ['Recibimos tu retiro', (item) => `Vamos a enviarte el dinero a ${esc(item.account_label)}. Te avisamos apenas salga.`],
  pagado: ['Tu retiro ya salió', (item) => `Lo enviamos a ${esc(item.account_label)}. Según tu banco puede tardar en verse.`],
  rechazado: ['No pudimos enviar tu retiro', () => 'El dinero sigue en tu billetera. Revisa los datos de tu cuenta y pídelo otra vez.'],
};
/** El retiro como en un extracto: lo que sale, la comisión si hay, y lo que llega. */
const payoutRows = (item, arrives = 'Te llega') => [
  ['Retiro', money(item.amount, 'COP')],
  ...(item.fee ? [[`Comisión (${rateText(item.fee_rate)})`, `−${money(item.fee, 'COP')}`]] : []),
  [arrives, money(item.amount - item.fee, 'COP')],
];
const payoutTable = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;">${rows.map(([name, value], index) => {
  const cell = `padding:10px 0;${index < rows.length - 1 ? `border-bottom:1px solid ${LINE};` : 'font-weight:700;'}font-family:${FONT};font-size:16px;`;
  return `<tr><td style="${cell}color:${index < rows.length - 1 ? SOFT : INK};">${esc(name)}</td><td align="right" style="${cell}color:${INK};">${esc(value)}</td></tr>`;
}).join('')}</table>`;
const plainRows = (rows) => rows.map((row) => row.join(': ')).join('\n');
/** A quien pidió el retiro: cuando lo pide y cuando se cierra. */
export function payoutMail({ store, payout }) {
  const [title, say] = PAYOUT_SAY[payout.status];
  const amount = money(payout.amount - payout.fee, 'COP');
  const rows = payoutRows(payout, payout.status === 'rechazado' ? 'Iba a llegarte' : 'Te llega');
  return {
    ...base,
    subject: `${title}: ${amount}`,
    ...letter({
      image: 'retiro', brand: 'MaTienda', color: ACCENT, title,
      body: para(`<b style="font-size:26px;color:${INK};">${amount}</b>`, INK) + para(say(payout)) + payoutTable(rows) + (payout.note ? para(`${payout.status === 'pagado' ? 'Comprobante' : 'Motivo'}: <b style="color:${INK};">${esc(payout.note)}</b>`) : ''),
      button: walletButton, note: `Billetera de ${esc(store.name)}. ¿No fuiste tú? Escríbenos ya mismo.`,
    }),
    text: `${title}\n\n${amount}\n${say(payout).replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code))}\n\n${plainRows(rows)}${payout.note ? `\n${payout.note}` : ''}\n\n${walletButton.href}`,
  };
}
/** Cambió la cuenta a la que llega el dinero. */
export function payoutAccountMail({ store, label }) {
  return {
    ...base,
    subject: `Cambió la cuenta de tus retiros en ${store.name}`,
    ...letter({
      image: 'retiro', brand: 'MaTienda', color: ACCENT, title: 'Cambió la cuenta de tus retiros',
      body: para(`Desde ahora los retiros de ${esc(store.name)} llegan a <b style="color:${INK};">${esc(label)}</b>.`) + para('¿No fuiste tú? Entra, corrige la cuenta y cambia tu clave.'),
      button: walletButton, note: `Billetera de ${esc(store.name)}.`,
    }),
    text: `Los retiros de ${store.name} ahora llegan a ${label}. ¿No fuiste tú? Entra y corrígela: ${walletButton.href}`,
  };
}
/** A la administración: hay un retiro por pagar. Los datos de la cuenta no van en el correo. */
export function payoutAskMail({ store, payout }) {
  const amount = money(payout.amount - payout.fee, 'COP');
  const href = `${publicBase()}/matienda/retiros`;
  const rows = [['Tienda', store.name], ['Lo pidió', `${payout.person} (${payout.person_email})`], ['Cuenta', payout.account_label], ...payoutRows(payout, 'Debes transferir')];
  return {
    ...base,
    subject: `${payout.live ? '' : '[Prueba] '}Retiro por pagar: ${amount} de ${store.name}`,
    ...letter({
      image: 'retiro', brand: 'MaTienda', color: ACCENT, title: 'Hay un retiro por pagar',
      body: para(`${esc(store.name)} pidió un retiro. Los datos completos de la cuenta están en la página de retiros.`) + payoutTable(rows),
      button: { href, label: 'Ver retiros' }, note: 'Aviso para la administración de MaTienda.',
    }),
    text: `${store.name} pidió un retiro.\n\n${plainRows(rows)}\n\n${href}`,
  };
}

const ticketUrl = (ticket) => `${publicBase()}/matienda/ayuda/caso/${ticket.token}`;
/** A quien pidió ayuda: cuando abre el caso, cuando le responden y cuando se cierra. */
export function ticketMail({ ticket, event, message = '' }) {
  const number = `#${ticket.number}`;
  const [title, lead, label] = {
    abierto: ['Recibimos tu caso', 'Ya lo tiene nuestro equipo. Te respondemos a este correo y en el enlace de tu caso.', 'Ver mi caso'],
    respondido: ['Te respondimos', '', 'Leer y contestar'],
    resuelto: ['Tu caso quedó resuelto', '¿Todavía necesitas ayuda? Escribe en el mismo caso y lo abrimos otra vez.', 'Ver mi caso'],
  }[event];
  return {
    ...base, subject: `${title} (caso ${number})`,
    ...letter({
      image: 'soporte', brand: 'Centro de ayuda', color: ACCENT, title,
      body: para(`Caso <b style="color:${INK};">${number}</b>: ${esc(ticket.subject)}`) + (lead ? para(lead) : '') + (message ? `<div style="margin-top:18px;padding:16px 18px;border-radius:16px;background:#f5f4f1;font-family:${FONT};font-size:16px;line-height:1.5;color:${INK};">${esc(message).replace(/\n/g, '<br />')}</div>` : ''),
      button: { href: ticketUrl(ticket), label }, note: 'Este enlace es solo tuyo: quien lo tenga puede leer el caso. ¿No pediste ayuda? Ignora este correo.',
    }),
    text: `${title}\nCaso ${number}: ${ticket.subject}\n\n${message || lead}\n\n${ticketUrl(ticket)}`,
  };
}
/** A la administración, cuando llega un caso o un mensaje nuevo. */
export function ticketAlertMail({ ticket, message }) {
  const href = `${publicBase()}/matienda/casos/${ticket.id}`;
  const rows = [['De', `${ticket.name} (${ticket.email})`], ...(ticket.store_name ? [['Tienda', ticket.store_name]] : []), ['Tema', TICKET_TOPICS[ticket.topic]]];
  return {
    ...base, replyTo: ticket.email, subject: `Caso #${ticket.number}: ${ticket.subject}`,
    ...letter({ image: 'soporte', brand: 'Centro de ayuda', color: ACCENT, title: esc(ticket.subject), body: payoutTable(rows) + para(esc(message).replace(/\n/g, '<br />'), INK), button: { href, label: 'Responder' }, note: 'Aviso para la administración de MaTienda.' }),
    text: `${plainRows(rows)}\n\n${message}\n\n${href}`,
  };
}
