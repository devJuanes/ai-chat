/** Centro de ayuda: casos de quienes usan MaTienda, con chat, estados y avisos por correo. */
import { TICKET_STATUS, TICKET_TOPICS, emailOk } from '../../src/core/matienda.js';
import { config } from '../config.js';
import { newId } from '../db.js';
import { emit, tell, ticketRoom, watchingRoom } from './live.js';
import { ticketAlertMail, ticketMail } from './mails.js';
import { fail, insert, one, query, sql } from './sql.js';
import { image, int, line, newToken, omit, oneOf, text, tooMany } from './util.js';
import { isAdmin, onlyAdmin } from './wallet.js';

const SIZE = 25;
const HOUR = 60 * 60 * 1000;
let send = () => {};
export function setSupportMailer(mailer) {
  send = (to, mail) => { if (to) mailer({ to, ...mail })?.catch?.((err) => console.warn('[matienda] correo de ayuda', err?.message || err)); };
}

const messagesOf = (id) => query(sql`SELECT id, author, author_name, body, image, read_at IS NOT NULL AS read, created_at FROM matienda_ticket_messages WHERE ticket_id = ${id} ORDER BY created_at, id LIMIT 500`);
const add = (ticket, author, name, body, photo = '') => query(insert('matienda_ticket_messages', { id: newId(), ticket_id: ticket.id, author, author_name: name, body, image: photo }));
const byToken = async (token) => {
  const ticket = await one(sql`SELECT * FROM matienda_tickets WHERE token = ${String(token || '')}`);
  if (!ticket) throw fail('No encontramos este caso. Revisa que el enlace esté completo.', 404);
  return ticket;
};
const byId = async (id) => {
  const ticket = await one(sql`SELECT * FROM matienda_tickets WHERE id = ${String(id || '')}`);
  if (!ticket) throw fail('Este caso ya no existe.', 404);
  return ticket;
};
const show = (ticket, messages) => ({ token: ticket.token, number: Number(ticket.number), topic: ticket.topic, subject: ticket.subject, status: ticket.status, name: ticket.name, created_at: ticket.created_at, updated_at: ticket.updated_at, messages });
/** Avisa a quien tenga el caso abierto, al panel de esa persona y a la administración. */
function tellTicket(ticket) {
  emit(ticketRoom(ticket.id), { type: 'caso' });
  emit(ticketRoom('todos'), { type: 'caso', id: ticket.id });
  if (ticket.store_id) tell(ticket.store_id, 'soporte');
}
const readMessage = (body) => {
  const message = { body: text(body.body, 2000), image: image(body.image) };
  if (!message.body && !message.image) throw fail('Escribe un mensaje.');
  return message;
};

/** Abre un caso. `profile` y `store` llegan solo si la persona entró a su cuenta. */
export async function openTicket(body, { profile = null, store = null } = {}) {
  const row = {
    id: newId(), token: newToken(), user_id: profile?.id || '', store_id: store?.id || '', store_name: store?.name || '',
    name: line(profile?.display_name || body.name, 80) || line(profile?.email, 80).split('@')[0], email: line(profile?.email || body.email, 120).toLowerCase(),
    topic: oneOf(body.topic, TICKET_TOPICS, 'otro'), subject: line(body.subject, 100),
  };
  const message = text(body.message, 2000);
  if (!row.name) throw fail('Escribe tu nombre.');
  if (!emailOk(row.email)) throw fail('Revisa el correo: ahí te respondemos.');
  if (row.subject.length < 4) throw fail('Escribe en pocas palabras qué necesitas.');
  if (message.length < 10) throw fail('Cuéntanos un poco más para poder ayudarte.');
  // El correo lo escribe quien llena el formulario: sin este tope se podría usar para llenar el buzón de otra persona.
  if (tooMany(`caso:${row.email}`, 5, HOUR)) throw fail('Ya abriste varios casos. Escríbenos en uno de ellos o espera una hora.', 429);
  const ticket = await one(sql`${insert('matienda_tickets', row)} RETURNING *`);
  await add(ticket, 'cliente', row.name, message, image(body.image));
  send(row.email, ticketMail({ ticket, event: 'abierto' }));
  send(config.mail.alertTo, ticketAlertMail({ ticket, message }));
  tellTicket(ticket);
  return { token: ticket.token, number: Number(ticket.number) };
}

export async function readTicket(token) {
  const ticket = await byToken(token);
  return show(ticket, await messagesOf(ticket.id));
}
export const ticketIdOf = async (token) => (await byToken(token)).id;

export async function writeTicket(token, body) {
  const ticket = await byToken(token);
  const message = readMessage(body);
  await add(ticket, 'cliente', ticket.name, message.body, message.image);
  // Si ya estaba resuelto, escribir lo vuelve a abrir.
  await query(sql`UPDATE matienda_tickets SET status = CASE WHEN status = 'proceso' THEN 'proceso' ELSE 'abierto' END, updated_at = NOW() WHERE id = ${ticket.id}`);
  tellTicket(ticket);
  // Mensajes seguidos: un solo correo cada diez minutos.
  if (!tooMany(`caso-aviso:${ticket.id}`, 1, HOUR / 6)) send(config.mail.alertTo, ticketAlertMail({ ticket, message: message.body || 'Envió una foto.' }));
  return readTicket(token);
}
export async function solveTicket(token) {
  const ticket = await one(sql`UPDATE matienda_tickets SET status = 'resuelto', updated_at = NOW() WHERE token = ${String(token || '')} AND status <> 'resuelto' RETURNING *`);
  if (ticket) { await add(ticket, 'sistema', '', `${ticket.name} marcó el caso como resuelto`); tellTicket(ticket); }
  return readTicket(token);
}
async function seen(ticket, author) {
  const rows = await query(sql`UPDATE matienda_ticket_messages SET read_at = NOW() WHERE ticket_id = ${ticket.id} AND author = ${author} AND read_at IS NULL RETURNING id`);
  if (rows.length) tellTicket(ticket);
  return { ok: true };
}
export const seenByUser = async (token) => seen(await byToken(token), 'equipo');

const unread = (author) => sql`(SELECT COUNT(*) FROM matienda_ticket_messages m WHERE m.ticket_id = t.id AND m.author = ${author} AND m.read_at IS NULL)`;

/** Los casos de quien entró a su cuenta. También los que abrió antes de registrarse con el mismo correo. */
export async function myTickets(profile) {
  const rows = await query(sql`SELECT t.*, ${unread('equipo')} AS unread FROM matienda_tickets t WHERE t.user_id = ${profile.id} OR (t.user_id = '' AND t.email = ${String(profile.email || '').toLowerCase()}) ORDER BY t.updated_at DESC LIMIT 100`);
  return { admin: await isAdmin(profile.id), items: rows.map((row) => ({ ...show(row), messages: undefined, unread: Number(row.unread) })) };
}
/** Cuántas respuestas sin leer tiene esta persona y, si administra, cuántos casos esperan respuesta. */
export async function supportCount(userId) {
  const [mine, admin] = await Promise.all([
    one(sql`SELECT COUNT(*) AS n FROM matienda_tickets t WHERE t.user_id = ${userId} AND EXISTS (SELECT 1 FROM matienda_ticket_messages m WHERE m.ticket_id = t.id AND m.author = 'equipo' AND m.read_at IS NULL)`),
    isAdmin(userId),
  ]);
  const cases = admin ? await one(sql`SELECT COUNT(*) AS n FROM matienda_tickets WHERE status = 'abierto'`) : null;
  return { help: Number(mine?.n || 0), cases: Number(cases?.n || 0), admin };
}

/* ---------- Administración de MaTienda ---------- */

export async function listTickets(profile, params) {
  await onlyAdmin(profile);
  const page = int(params.page, 1, 1000);
  const status = Object.hasOwn(TICKET_STATUS, String(params.status)) ? String(params.status) : '';
  const q = line(params.q, 60).replace(/^#/, '');
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const where = sql`${status ? sql`t.status = ${status}` : sql`TRUE`} AND ${q ? sql`(t.number::text = ${q} OR t.name ILIKE ${like} OR t.email ILIKE ${like} OR t.subject ILIKE ${like} OR t.store_name ILIKE ${like})` : sql`TRUE`}`;
  const [rows, counts] = await Promise.all([
    query(sql`SELECT t.*, ${unread('cliente')} AS unread FROM matienda_tickets t WHERE ${where} ORDER BY t.updated_at DESC LIMIT ${SIZE + 1} OFFSET ${(page - 1) * SIZE}`),
    query(sql`SELECT status, COUNT(*) AS n FROM matienda_tickets GROUP BY status`),
  ]);
  return {
    page, more: rows.length > SIZE, counts: Object.fromEntries(counts.map((row) => [row.status, Number(row.n)])),
    items: rows.slice(0, SIZE).map((row) => ({ ...omit(row, 'token'), number: Number(row.number), unread: Number(row.unread) })),
  };
}
export async function adminTicket(profile, id) {
  await onlyAdmin(profile);
  const ticket = await byId(id);
  return { ...show(ticket, await messagesOf(ticket.id)), token: undefined, id: ticket.id, email: ticket.email, store_id: ticket.store_id, store_name: ticket.store_name };
}
export async function answerTicket(profile, id, body) {
  await onlyAdmin(profile);
  const ticket = await byId(id);
  const message = readMessage(body);
  await add(ticket, 'equipo', 'MaTienda', message.body, message.image);
  await query(sql`UPDATE matienda_tickets SET status = 'respondido', updated_at = NOW() WHERE id = ${ticket.id}`);
  // Quien tiene el caso abierto ya lo está leyendo.
  if (!watchingRoom(ticketRoom(ticket.id))) send(ticket.email, ticketMail({ ticket, event: 'respondido', message: message.body || 'Te enviamos una foto.' }));
  tellTicket(ticket);
  return adminTicket(profile, id);
}
export async function moveTicket(profile, id, body) {
  await onlyAdmin(profile);
  const status = String(body.status || '');
  if (!Object.hasOwn(TICKET_STATUS, status)) throw fail('Elige un estado.');
  const ticket = await one(sql`UPDATE matienda_tickets SET status = ${status}, updated_at = NOW() WHERE id = ${String(id)} AND status <> ${status} RETURNING *`);
  if (ticket) {
    if (status === 'proceso' || status === 'resuelto') await add(ticket, 'sistema', '', status === 'resuelto' ? 'MaTienda marcó el caso como resuelto' : 'Estamos revisando tu caso');
    if (status === 'resuelto') send(ticket.email, ticketMail({ ticket, event: 'resuelto' }));
    tellTicket(ticket);
  }
  return adminTicket(profile, id);
}
export const seenByAdmin = async (profile, id) => { await onlyAdmin(profile); return seen(await byId(id), 'cliente'); };
