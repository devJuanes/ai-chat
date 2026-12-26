import { newId } from '../db.js';
import { ALL_PERMISSIONS, BANNER_THEMES, CURRENCIES, KINDS, MODES, USES, MAX_BANNERS, MAX_PERKS, PAY_METHODS, PERK_ICONS, bannerLinkOk, cleanWhatsapp, colorOk, emailOk, parsePermissions, slugOk, slugify, toCents } from '../../src/core/matienda.js';
import { assign, fail, insert, isDuplicate, one, query, sql } from './sql.js';
import { log } from './activity.js';
import { onlineReady, owes } from './landa.js';
import { tell } from './live.js';
import { welcomeMail } from './mails.js';
import { pushToTeam } from './push.js';
import { image, line, omit, readJson, text } from './util.js';

const MAX_STORES = 5;

export function payMethods(store) {
  const saved = readJson(store.pay_methods, {});
  // El pago en línea viene listo: la tienda solo decide si lo apaga.
  return Object.fromEntries(Object.keys(PAY_METHODS).map((id) => [id, { on: id === 'landapay' ? saved[id]?.on !== false : saved[id]?.on === true, text: String(saved[id]?.text || '') }]));
}

/** Lo que ve el equipo. Los secretos no salen: solo se dice si están guardados. */
export function teamView(store, member) {
  return {
    ...omit(store, 'wompi_public', 'wompi_integrity_enc', 'wompi_events_enc', 'payout_enc', 'payout_label', 'last_order'),
    mode: store.inventory_only ? 'inventario' : store.mode,
    rating_avg: Number(store.rating_avg || 0),
    banners: readJson(store.banners, []),
    perks: readJson(store.perks, null),
    shipping_fee: Number(store.shipping_fee),
    free_shipping_from: Number(store.free_shipping_from),
    pay_methods: payMethods(store),
    online_ready: onlineReady(),
    owner: store.owner_id === member.user_id,
    permissions: permissionsOf(store, member),
  };
}
const permissionsOf = (store, member) => (store.owner_id === member.user_id ? ALL_PERMISSIONS : parsePermissions(member.permissions));

/** Tienda y permisos de quien llama. Sin fila en el equipo la tienda no existe para esa persona. */
export async function access(storeId, userId) {
  const [member, store] = await Promise.all([
    one(sql`SELECT * FROM matienda_members WHERE store_id = ${storeId} AND user_id = ${userId}`),
    one(sql`SELECT * FROM matienda_stores WHERE id = ${storeId}`),
  ]);
  if (!member || !store) throw fail('No encontramos esa tienda en tu cuenta.', 404);
  const permissions = permissionsOf(store, member);
  return { store, member, permissions, owner: store.owner_id === userId, can: (id) => permissions.includes(id) };
}

export async function listStores(userId) {
  const [members, stores] = await Promise.all([
    query(sql`SELECT * FROM matienda_members WHERE user_id = ${userId} ORDER BY created_at`),
    query(sql`SELECT s.* FROM matienda_stores s JOIN matienda_members m ON m.store_id = s.id WHERE m.user_id = ${userId} ORDER BY m.created_at`),
  ]);
  return stores.map((store) => teamView(store, members.find((member) => member.store_id === store.id)));
}

async function freeSlug(name) {
  const base = slugOk(slugify(name)) ? slugify(name) : `tienda-${slugify(name)}`.replace(/-+$/, '').slice(0, 34);
  for (let turn = 0; turn < 40; turn += 1) {
    const slug = turn ? `${base.slice(0, 34)}-${turn + 1}` : base;
    if (slugOk(slug) && !(await one(sql`SELECT id FROM matienda_stores WHERE slug = ${slug}`))) return slug;
  }
  return `tienda-${newId().slice(0, 8)}`;
}

export async function createStore(profile, body, sendMail) {
  const name = line(body.name, 60);
  if (name.length < 2) throw fail('Escribe el nombre de tu tienda.');
  const whatsapp = cleanWhatsapp(body.whatsapp);
  if (body.whatsapp && !whatsapp) throw fail('Revisa el código del país y el número de WhatsApp.');
  const mine = await one(sql`SELECT COUNT(*) AS n FROM matienda_stores WHERE owner_id = ${profile.id}`);
  if (Number(mine.n) >= MAX_STORES) throw fail(`Puedes tener hasta ${MAX_STORES} tiendas.`);
  const id = newId();
  const row = {
    id, owner_id: profile.id, name, whatsapp, slug: await freeSlug(name), email: profile.email,
    tagline: line(body.tagline, 120),
    color: colorOk(body.color) ? body.color : '#cf4500',
    mode: Object.hasOwn(MODES, String(body.mode)) ? body.mode : body.mode === 'inventario' ? 'catalogo' : 'cotizacion',
    inventory_only: body.mode === 'inventario',
    trade: Object.hasOwn(KINDS, String(body.trade)) ? body.trade : '',
    currency: Object.hasOwn(CURRENCIES, String(body.currency)) ? body.currency : 'COP',
    pay_methods: JSON.stringify({ acordar: { on: true, text: '' } }),
  };
  try {
    await query(insert('matienda_stores', row));
  } catch (err) {
    if (!isDuplicate(err)) throw err;
    await query(insert('matienda_stores', { ...row, slug: `${row.slug.slice(0, 31)}-${id.slice(0, 6)}` }));
  }
  const member = { id: newId(), store_id: id, user_id: profile.id, email: profile.email, name: line(profile.display_name, 80), role_name: 'Titular', permissions: ALL_PERMISSIONS.join(',') };
  try {
    await query(insert('matienda_members', member));
  } catch (err) {
    await query(sql`DELETE FROM matienda_stores WHERE id = ${id}`);
    throw err;
  }
  const store = await one(sql`SELECT * FROM matienda_stores WHERE id = ${id}`);
  await log({ store, member }, 'tienda', 'Creó la tienda');
  sendMail?.({ to: profile.email, ...welcomeMail({ store, name: member.name }) })?.catch?.((err) => console.warn('[matienda] correo', err?.message || err));
  return teamView(store, member);
}

const BOOLEANS = ['show_prices', 'show_stock', 'reviews_on', 'published', 'delivery_on', 'pickup_on', 'shipping_free'];
const LINES = { tagline: 120, address: 160, seo_title: 70, seo_text: 170 };

const FIELDS = { perks: 'los avisos', shipping_free: 'el envío', name: 'el nombre', slug: 'el enlace', tagline: 'la frase', seo_title: 'el título para Google', seo_text: 'el texto para Google', about: 'la descripción', logo: 'el logo', cover: 'la portada', color: 'el color', email: 'el correo', whatsapp: 'el WhatsApp', instagram: 'el Instagram', address: 'la dirección', currency: 'la moneda', mode: 'la forma de vender', inventory_only: 'la forma de vender', show_prices: 'los precios a la vista', show_stock: 'las unidades a la vista', reviews_on: 'las reseñas', published: 'si la tienda está abierta', delivery_on: 'los envíos', pickup_on: 'recoger en tienda', shipping_fee: 'el valor del envío', free_shipping_from: 'el envío gratis', trade: 'lo que vende', banners: 'los banners', promo_text: 'la franja de arriba', offers_end: 'la fecha de las ofertas' };

function cleanBanners(list) {
  if (!Array.isArray(list)) throw fail('No pudimos leer los banners.');
  if (list.length > MAX_BANNERS) throw fail(`Puedes tener hasta ${MAX_BANNERS} banners.`);
  return JSON.stringify(list.map((item) => {
    const kind = item?.kind === 'foto' ? 'foto' : 'diseno';
    const row = {
      id: line(item?.id, 40).replace(/[^\w-]/g, '') || newId(), kind, image: image(item?.image), title: line(item?.title, 60), text: line(item?.text, 90), button: line(item?.button, 24),
      link: bannerLinkOk(item?.link) ? String(item.link || '') : '', theme: Object.hasOwn(BANNER_THEMES, String(item?.theme)) ? item.theme : 'fuego', product: line(item?.product, 60).replace(/[^\w-]/g, ''),
    };
    if (kind === 'foto' && !row.image) throw fail('Sube la imagen del banner.');
    if (kind === 'diseno' && !row.title) throw fail('Escribe el título del banner.');
    return row;
  }));
}

export async function updateStore(ctx, body) {
  const { store } = ctx;
  const next = {};
  const has = (key) => body[key] !== undefined;
  if (has('name')) {
    next.name = line(body.name, 60);
    if (next.name.length < 2) throw fail('Escribe el nombre de tu tienda.');
  }
  if (has('slug') && body.slug !== store.slug) {
    next.slug = String(body.slug || '').trim().toLowerCase();
    if (!slugOk(next.slug)) throw fail('El enlace lleva entre 3 y 40 letras minúsculas, números o guiones.');
  }
  for (const [key, max] of Object.entries(LINES)) if (has(key)) next[key] = line(body[key], max);
  if (has('about')) next.about = text(body.about, 1500);
  if (has('logo')) next.logo = image(body.logo);
  if (has('cover')) next.cover = image(body.cover);
  if (has('banners')) next.banners = cleanBanners(body.banners);
  if (has('perks')) {
    if (body.perks !== null && !Array.isArray(body.perks)) throw fail('No pudimos leer los avisos.');
    if (body.perks?.length > MAX_PERKS) throw fail(`Puedes tener hasta ${MAX_PERKS} avisos.`);
    // null vuelve a los automáticos; una lista vacía quita la franja.
    next.perks = body.perks ? JSON.stringify(body.perks.map((item) => ({ icon: Object.hasOwn(PERK_ICONS, String(item?.icon)) ? item.icon : 'promo', text: line(item?.text, 60) })).filter((item) => item.text)) : '';
    next.promo_text = '';
  }
  if (has('offers_end')) {
    const day = String(body.offers_end || '').slice(0, 10);
    next.offers_end = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T23:59:59-05:00`) : null;
    if (next.offers_end && !(next.offers_end > new Date())) throw fail('Elige una fecha que no haya pasado.');
    if (next.offers_end) next.offers_end = next.offers_end.toISOString();
  }
  if (has('color') && colorOk(body.color)) next.color = body.color;
  if (has('email')) {
    next.email = line(body.email, 160).toLowerCase();
    if (next.email && !emailOk(next.email)) throw fail('Revisa el correo de la tienda.');
  }
  if (has('whatsapp')) {
    next.whatsapp = cleanWhatsapp(body.whatsapp);
    if (body.whatsapp && !next.whatsapp) throw fail('Revisa el código del país y el número de WhatsApp.');
  }
  if (has('instagram')) next.instagram = line(body.instagram, 200).replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, '').replace(/[^\w.].*$/, '').slice(0, 30) || line(body.instagram, 60).replace(/^@/, '').replace(/[^\w.]/g, '').slice(0, 30);
  if (has('currency') && Object.hasOwn(CURRENCIES, body.currency)) next.currency = body.currency;
  if (has('mode') && Object.hasOwn(USES, body.mode)) {
    next.inventory_only = body.mode === 'inventario';
    if (!next.inventory_only) next.mode = body.mode;
  }
  if (has('trade') && (body.trade === '' || Object.hasOwn(KINDS, body.trade))) next.trade = body.trade;
  for (const key of BOOLEANS) if (has(key)) next[key] = body[key] === true;
  for (const key of ['shipping_fee', 'free_shipping_from']) {
    if (!has(key)) continue;
    next[key] = body[key] === '' ? 0 : toCents(body[key], next.currency || store.currency);
    if (next[key] === null) throw fail('Revisa los valores del envío.');
  }
  const final = { ...store, ...next };
  if (final.mode === 'venta') next.show_prices = true;
  if (!final.delivery_on && !final.pickup_on) throw fail('Deja activa al menos una forma de entrega.');
  return save(ctx, next);
}

export async function updatePayments(ctx, body) {
  const { store } = ctx;
  const next = {};
  if (body.pay_methods) {
    const saved = payMethods(store);
    for (const id of Object.keys(PAY_METHODS)) {
      const given = body.pay_methods[id];
      if (given) saved[id] = { on: given.on === true, text: text(given.text, 300) };
    }
    next.pay_methods = JSON.stringify(saved);
  }
  return save(ctx, next, 'Cambió las formas de pago');
}

async function save(ctx, next, title) {
  const { store, member } = ctx;
  const changed = Object.keys(next).filter((key) => String(next[key]) !== String(store[key]));
  if (!changed.length) return teamView(store, member);
  try {
    const row = await one(sql`UPDATE matienda_stores SET ${assign(next)}, updated_at = NOW() WHERE id = ${store.id} RETURNING *`);
    await log(ctx, 'tienda', title || `Cambió ${[...new Set(changed.map((key) => FIELDS[key]).filter(Boolean))].slice(0, 3).join(', ')}`, '/matienda/tienda');
    tell(store.id, 'tienda');
    return teamView(row, member);
  } catch (err) {
    if (isDuplicate(err)) throw fail('Ese enlace ya lo usa otra tienda. Prueba con otro.', 409);
    throw err;
  }
}

export async function deleteStore({ store, owner }, body) {
  if (!owner) throw fail('Solo el dueño puede eliminar la tienda.', 403);
  if (line(body.name, 60) !== store.name) throw fail('Escribe el nombre de la tienda tal como aparece.');
  if (await owes(store.id)) throw fail('Todavía tienes dinero en la billetera. Retíralo antes de eliminar la tienda.', 409);
  await query(sql`DELETE FROM matienda_stores WHERE id = ${store.id}`);
  return { ok: true };
}

/** Guarda el aviso y lo manda ya mismo: al panel abierto y a los navegadores con avisos activos. permission decide quién lo ve. */
export async function notify(storeId, permission, kind, title, body, link) {
  const note = { id: newId(), kind, title: line(title, 120), body: line(body, 200), link };
  try {
    await query(insert('matienda_notifications', { ...note, store_id: storeId, permission }));
  } catch (err) {
    console.warn('[matienda] aviso', err.message);
  }
  tell(storeId, 'aviso', { permission, note });
  pushToTeam(storeId, permission, { ...note, url: `${link}${link.includes('?') ? '&' : '?'}tienda=${storeId}&aviso=${note.id}` }).catch((err) => console.warn('[matienda] aviso del navegador', err.message));
}

const visible = (permissions) => sql`permission = ANY(string_to_array(${permissions.join(',')}, ','))`;

/** Lo que el panel consulta cada pocos segundos. */
export async function pulse({ store, member, permissions, can }) {
  const [items, counts] = await Promise.all([query(sql`SELECT id, kind, title, body, link, created_at, created_at > ${new Date(member.seen_at).toISOString()}
      AND NOT EXISTS (SELECT 1 FROM matienda_notification_reads r WHERE r.member_id = ${member.id} AND r.notification_id = n.id) AS unread
    FROM matienda_notifications n WHERE store_id = ${store.id} AND ${visible(permissions)} ORDER BY created_at DESC LIMIT 100`), one(sql`SELECT
    (SELECT COUNT(*) FROM matienda_orders WHERE store_id = ${store.id} AND status = 'nuevo') AS orders,
    (SELECT COUNT(DISTINCT order_id) FROM matienda_messages WHERE store_id = ${store.id} AND author = 'cliente' AND read_at IS NULL) AS messages`)]);
  return {
    // Las 30 últimas, y las más viejas que sigan sin leer.
    items: items.filter((item, index) => index < 30 || item.unread), unread: items.filter((item) => item.unread).length,
    orders: can('pedidos') ? Number(counts.orders) : 0,
    messages: can('mensajes') ? Number(counts.messages) : 0,
  };
}
/** Una notificación se lee al abrirla. Todas a la vez, solo si la persona lo pide. */
export async function markSeen({ store, member, permissions }, body) {
  if (body.all === true) await query(sql`UPDATE matienda_members SET seen_at = NOW() WHERE id = ${member.id}`);
  else {
    await query(sql`INSERT INTO matienda_notification_reads (member_id, notification_id)
      SELECT ${member.id}, id FROM matienda_notifications WHERE id = ${String(body.id || '')} AND store_id = ${store.id} AND ${visible(permissions)} ON CONFLICT DO NOTHING`);
  }
  return { ok: true };
}

const DAYS = 14;
/** Resumen: cada bloque sale solo si la persona tiene permiso para verlo. */
export async function overview({ store, can }) {
  const id = store.id;
  const zone = 'America/Bogota';
  // Se lee el doble de días para comparar con los 14 anteriores.
  const [products, visits, low, top, today] = await Promise.all([
    one(sql`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status = 'activo') AS active,
      COUNT(*) FILTER (WHERE track_stock AND stock = 0 AND status = 'activo') AS out,
      COUNT(*) FILTER (WHERE track_stock AND stock > 0 AND stock <= low_stock AND status = 'activo') AS low,
      COALESCE(SUM(views), 0) AS views FROM matienda_products WHERE store_id = ${id}`),
    query(sql`SELECT to_char(day, 'YYYY-MM-DD') AS day, visits FROM matienda_visits WHERE store_id = ${id} AND day > (NOW() AT TIME ZONE ${zone})::date - ${DAYS * 2}`),
    query(sql`SELECT id, name, stock, images FROM matienda_products WHERE store_id = ${id} AND status = 'activo' AND track_stock AND stock <= low_stock ORDER BY stock, name LIMIT 4`),
    query(sql`SELECT id, name, images, views, sold, rating_avg, rating_count FROM matienda_products WHERE store_id = ${id} AND status = 'activo' ORDER BY sold DESC, views DESC LIMIT 5`),
    one(sql`SELECT to_char(NOW() AT TIME ZONE ${zone}, 'YYYY-MM-DD') AS day`),
  ]);
  const seesOrders = can('pedidos');
  // Una cotización cuenta como venta cuando la tienda la confirma.
  const [sales, recent] = seesOrders ? await Promise.all([
    query(sql`SELECT to_char(created_at AT TIME ZONE ${zone}, 'YYYY-MM-DD') AS day, COUNT(*) AS orders,
        COALESCE(SUM(total) FILTER (WHERE status <> 'cancelado' AND (kind = 'pedido' OR status <> 'nuevo')), 0) AS total
      FROM matienda_orders WHERE store_id = ${id} AND (created_at AT TIME ZONE ${zone})::date > (NOW() AT TIME ZONE ${zone})::date - ${DAYS * 2} GROUP BY 1`),
    query(sql`SELECT id, number, kind, status, payment_status, customer_name, total, currency, created_at FROM matienda_orders WHERE store_id = ${id} ORDER BY created_at DESC LIMIT 5`),
  ]) : [[], null];
  const all = Array.from({ length: DAYS * 2 }, (_, index) => {
    const day = new Date(Date.parse(`${today.day}T12:00:00Z`) - (DAYS * 2 - 1 - index) * 86400000).toISOString().slice(0, 10);
    const row = sales.find((item) => item.day === day);
    return { day, visits: Number(visits.find((item) => item.day === day)?.visits || 0), ...(seesOrders ? { orders: Number(row?.orders || 0), total: Number(row?.total || 0) } : {}) };
  });
  const sum = (rows) => Object.fromEntries(['visits', ...(seesOrders ? ['orders', 'total'] : [])].map((key) => [key, rows.reduce((acc, row) => acc + row[key], 0)]));
  return {
    products: Object.fromEntries(Object.entries(products).map(([name, value]) => [name, Number(value)])),
    days: all.slice(DAYS), now: sum(all.slice(DAYS)), before: sum(all.slice(0, DAYS)),
    low: low.map(withCover), top: top.map(withCover), recent: recent?.map((row) => ({ ...row, total: Number(row.total) })) || null,
  };
}
const withCover = ({ images, ...row }) => ({ ...row, rating_avg: Number(row.rating_avg || 0), image: readJson(images, [])[0] || '' });
