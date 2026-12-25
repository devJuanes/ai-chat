import { newId } from '../db.js';
import { emailOk, parsePermissions } from '../../src/core/matienda.js';
import { publicBase } from '../public-base.js';
import { fail, insert, one, query, sql } from './sql.js';
import { teamInviteMail } from './mails.js';
import { log } from './activity.js';
import { kick, online } from './live.js';
import { notify } from './stores.js';
import { line, newToken, sha } from './util.js';

const DAYS = 7;
const MAX_TEAM = 25;

/** Nadie puede dar un permiso que no tiene. */
function readPermissions(ctx, value) {
  const list = parsePermissions(value);
  if (!list.length) throw fail('Elige al menos un permiso.');
  if (!list.every(ctx.can)) throw fail('Solo puedes dar permisos que tú también tienes.', 403);
  return list.join(',');
}

export async function listTeam({ store }) {
  const members = await query(sql`SELECT m.id, m.user_id, m.email, m.name, m.role_name, m.permissions, m.created_at, m.last_seen,
      (SELECT COUNT(*) FROM matienda_activity a WHERE a.store_id = m.store_id AND a.user_id = m.user_id AND a.created_at > NOW() - INTERVAL '7 days')::int AS week
    FROM matienda_members m WHERE m.store_id = ${store.id} ORDER BY m.created_at`);
  const invites = await query(sql`SELECT id, email, role_name, permissions, expires_at, expires_at < NOW() AS expired FROM matienda_invites WHERE store_id = ${store.id} ORDER BY created_at DESC`);
  const here = online(store.id);
  return {
    members: members.map(({ user_id: user, ...row }) => ({ ...row, user, online: here.has(user), owner: user === store.owner_id, permissions: parsePermissions(row.permissions) })),
    invites: invites.map((row) => ({ ...row, permissions: parsePermissions(row.permissions) })),
  };
}

export async function invite(ctx, body, sendMail) {
  const { store, member } = ctx;
  const email = line(body.email, 160).toLowerCase();
  if (!emailOk(email)) throw fail('Revisa el correo de la persona.');
  const permissions = readPermissions(ctx, body.permissions);
  if (await one(sql`SELECT id FROM matienda_members WHERE store_id = ${store.id} AND LOWER(email) = ${email}`)) throw fail('Esa persona ya está en tu equipo.', 409);
  const count = await one(sql`SELECT (SELECT COUNT(*) FROM matienda_members WHERE store_id = ${store.id}) + (SELECT COUNT(*) FROM matienda_invites WHERE store_id = ${store.id} AND email <> ${email}) AS n`);
  if (Number(count.n) >= MAX_TEAM) throw fail(`Tu equipo puede tener hasta ${MAX_TEAM} personas.`);
  const token = newToken();
  await query(sql`DELETE FROM matienda_invites WHERE store_id = ${store.id} AND email = ${email}`);
  const role = line(body.role_name, 40);
  await query(insert('matienda_invites', { id: newId(), store_id: store.id, email, role_name: role, permissions, token_hash: sha(token), invited_by: member.user_id, expires_at: new Date(Date.now() + DAYS * 86400000).toISOString() }));
  // Después del # el código no llega a los registros del servidor.
  const path = `/matienda/invitacion#${token}`;
  let sent = true;
  try {
    await sendMail({ to: email, ...teamInviteMail({ store, inviter: member.name, role, href: publicBase() + path }) });
  } catch (err) {
    sent = false;
    console.warn('[matienda] invitación', err?.message || err);
  }
  await log(ctx, 'equipo', `Invitó a ${email}`, '/matienda/equipo');
  return { sent, path, ...(await listTeam(ctx)) };
}

export async function cancelInvite(ctx, id) {
  const row = await one(sql`DELETE FROM matienda_invites WHERE id = ${id} AND store_id = ${ctx.store.id} RETURNING email`);
  if (row) await log(ctx, 'equipo', `Canceló la invitación de ${row.email}`, '/matienda/equipo');
  return listTeam(ctx);
}

const findInvite = (token) => one(sql`SELECT i.*, s.name AS store FROM matienda_invites i JOIN matienda_stores s ON s.id = i.store_id WHERE i.token_hash = ${sha(token)} AND i.expires_at > NOW()`);

/** Para la pantalla de la invitación: a qué tienda y con qué correo entrar. */
export async function readInvite(token) {
  const row = await findInvite(token);
  if (!row) throw fail('Esta invitación venció o ya se usó. Pide una nueva.', 404);
  return { store: row.store, email: row.email, role: row.role_name, permissions: parsePermissions(row.permissions) };
}

export async function acceptInvite(profile, token) {
  const row = await findInvite(token);
  if (!row) throw fail('Esta invitación venció o ya se usó. Pide una nueva.', 404);
  if (String(profile.email).trim().toLowerCase() !== row.email) throw fail(`La invitación es para ${row.email}. Entra con ese correo.`, 403);
  const used = await one(sql`DELETE FROM matienda_invites WHERE id = ${row.id} RETURNING id`);
  if (!used) throw fail('Esta invitación ya se usó.', 409);
  await query(sql`${insert('matienda_members', { id: newId(), store_id: row.store_id, user_id: profile.id, email: row.email, name: line(profile.display_name, 80), role_name: row.role_name, permissions: row.permissions })} ON CONFLICT (store_id, user_id) DO NOTHING`);
  const name = line(profile.display_name, 80) || row.email;
  await log({ store: { id: row.store_id }, member: { user_id: profile.id, name } }, 'equipo', 'Aceptó la invitación y entró al equipo', '/matienda/equipo');
  await notify(row.store_id, 'equipo', 'equipo', `${name} ya está en tu equipo`, row.role_name ? `Entró con el rol ${row.role_name}.` : 'Aceptó la invitación.', '/matienda/equipo');
  return { store_id: row.store_id };
}

/** El dueño no se toca, nadie se cambia a sí mismo y nadie maneja a quien tiene más permisos. */
async function editable(ctx, id) {
  const row = await one(sql`SELECT * FROM matienda_members WHERE id = ${id} AND store_id = ${ctx.store.id}`);
  if (!row) throw fail('Esa persona ya no está en el equipo.', 404);
  if (row.user_id === ctx.store.owner_id) throw fail('Los permisos del dueño no se cambian.', 403);
  if (row.user_id === ctx.member.user_id) throw fail('No puedes cambiar tus propios permisos.', 403);
  if (!parsePermissions(row.permissions).every(ctx.can)) throw fail('Esa persona tiene permisos que tú no tienes.', 403);
  return row;
}
export async function updateMember(ctx, id, body) {
  const person = await editable(ctx, id);
  await query(sql`UPDATE matienda_members SET permissions = ${readPermissions(ctx, body.permissions)}, role_name = ${line(body.role_name, 40)} WHERE id = ${id}`);
  await log(ctx, 'equipo', `Cambió los permisos de ${person.name || person.email}`, '/matienda/equipo');
  kick(ctx.store.id, person.user_id);
  return listTeam(ctx);
}
export async function removeMember(ctx, id) {
  const person = await editable(ctx, id);
  await query(sql`DELETE FROM matienda_members WHERE id = ${id}`);
  await log(ctx, 'equipo', `Sacó a ${person.name || person.email} del equipo`, '/matienda/equipo');
  kick(ctx.store.id, person.user_id);
  return listTeam(ctx);
}
