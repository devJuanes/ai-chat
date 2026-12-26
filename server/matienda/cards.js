import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { categoryOf, colorOk, inkOn } from '../../src/core/matienda.js';
import { shopKind } from '../../src/core/matiendaSeo.js';
import { config } from '../config.js';
import { one, query, sql } from './sql.js';
import { openCategories, openStore } from './public.js';
import { image, readJson } from './util.js';

const WIDE = 1200; const HIGH = 630;
// La letra va con la app: el servidor puede no tener ninguna instalada.
const FONT = fileURLToPath(new URL('./fonts/urbanist-800.ttf', import.meta.url));
const FIVE_MINUTES = 5 * 60 * 1000;
const made = new Map();

/** La foto, o null si no está. Una foto perdida no deja la tarjeta sin salir. */
async function read(src) {
  if (!src) return null;
  try {
    if (image(src)) return await readFile(path.join(config.root, 'storage', 'matienda', path.basename(src)));
    // Fotos de los productos de muestra. Ningún otro sitio: esta ruta es pública.
    if (!String(src).startsWith('https://cdn.dummyjson.com/')) return null;
    const res = await fetch(src, { redirect: 'error', signal: AbortSignal.timeout(4000) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  } catch { return null; }
}

const OPTIONS = { limitInputPixels: 50e6 };
const svg = (width, height, inside) => Buffer.from(`<svg width="${width}" height="${height}">${inside}</svg>`);
/** Imagen con esquinas redondas y fondo claro, por si trae transparencia. null si el archivo está dañado. */
async function tile(src, width, height, radius, fit) {
  if (!src) return null;
  try {
    const flat = await sharp(src, OPTIONS).rotate().resize(width, height, { fit, background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();
    return await sharp(flat).composite([{ input: svg(width, height, `<rect width="${width}" height="${height}" rx="${radius}" fill="#fff"/>`), blend: 'dest-in' }]).png().toBuffer();
  } catch { return null; }
}

/** Texto del mayor tamaño que quepa. Sin emojis ni letras que la fuente no trae: saldrían como cuadros. */
async function words(value, { color, width, height, sizes }) {
  const text = String(value || '').normalize('NFC').replace(/[^\u0020-\u007e\u00a1-\u00ff\u2013\u2014\u2018-\u201d\u2022\u2026]/g, '').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let last = null;
  for (const size of sizes) {
    last = await sharp({ text: { text: `<span foreground="${color}">${safe}</span>`, font: `Urbanist ExtraBold ${size}`, fontfile: FONT, rgba: true, width, align: 'centre', wrap: 'word-char', dpi: 72 } }).png().toBuffer({ resolveWithObject: true });
    if (last.info.height <= height) break;
  }
  if (last.info.height > height) last = await sharp(last.data).extract({ left: 0, top: 0, width: last.info.width, height }).png().toBuffer({ resolveWithObject: true });
  return { input: last.data, width: last.info.width, height: last.info.height };
}

const backdrop = (color) => `<rect width="100%" height="100%" fill="${color}"/><circle cx="1130" cy="20" r="300" fill="#fff" fill-opacity=".13"/><circle cx="90" cy="640" r="270" fill="#fff" fill-opacity=".1"/>`;
const jpg = (base, layers) => sharp(base).composite(layers.filter((layer) => layer?.input)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
const shade = (left, top, width, height, radius) => `<rect x="${left + 4}" y="${top + 12}" width="${width - 8}" height="${height - 4}" rx="${radius}" fill="#000" fill-opacity=".16"/>`;

/** El logo o, si no hay, la inicial del nombre en un cuadro blanco. */
async function mark(logo, name, color, size) {
  const made = await tile(logo, size, size, Math.round(size * 0.24), 'cover');
  if (made) return made;
  const ink = inkOn(color) === '#ffffff' ? color : '#17171b';
  const letter = await words((name.match(/[\p{L}\p{N}]/u) || ['T'])[0].toUpperCase(), { color: ink, width: size, height: size, sizes: [Math.round(size * 0.62)] });
  const box = svg(size, size, `<rect width="${size}" height="${size}" rx="${Math.round(size * 0.24)}" fill="#fff"/>`);
  return sharp(box).composite(letter ? [{ input: letter.input, gravity: 'centre' }] : []).png().toBuffer();
}

/**
 * Tienda o categoría: logo y nombre al centro, con fotos de sus productos a los lados.
 * Todo lo importante cabe en el cuadrado del centro, porque WhatsApp a veces recorta la imagen así.
 */
async function drawStore({ photos, cover, logo, color, name, label }) {
  const ink = inkOn(color);
  const spots = photos.length > 3 ? [[-34, -28, 300, 334], [-34, 330, 300, 334], [934, -28, 300, 334], [934, 330, 300, 334]] : photos.length > 1 ? [[-34, 60, 300, 510], [934, 60, 300, 510]] : [];
  const tiles = await Promise.all(spots.map(async ([left, top, width, height], index) => {
    const file = await tile(photos[index], width, height, 38, 'cover');
    if (!file) return null;
    // Lo que se sale de la tarjeta se recorta antes: sharp no acepta posiciones por fuera.
    const [x, y] = [Math.max(0, -left), Math.max(0, -top)];
    return { input: await sharp(file).extract({ left: x, top: y, width: Math.min(width - x, WIDE - Math.max(0, left)), height: Math.min(height - y, HIGH - Math.max(0, top)) }).png().toBuffer(), left: Math.max(0, left), top: Math.max(0, top) };
  }));
  const wide = !tiles.some(Boolean) && cover ? await sharp(cover, OPTIONS).rotate().resize(WIDE, HIGH, { fit: 'cover' }).blur(9).png().toBuffer().catch(() => null) : null;
  const [icon, title, tag] = await Promise.all([
    mark(logo, name, color, 208),
    words(name, { color: ink, width: 560, height: 168, sizes: [84, 74, 64, 56, 48, 42] }),
    words(label, { color: ink === '#ffffff' ? color : '#17171b', width: 500, height: 40, sizes: [32, 28, 24, 20] }),
  ]);
  const pill = tag ? [tag.width + 60, 64] : [0, 0];
  const total = 208 + 34 + (title?.height || 0) + 32 + pill[1];
  let top = Math.round((HIGH - total) / 2);
  const middle = (width) => Math.round((WIDE - width) / 2);
  const at = { icon: top }; top += 208 + 34; at.title = top; top += (title?.height || 0) + 32; at.pill = top;
  const back = svg(WIDE, HIGH, `${backdrop(color)}`);
  const front = svg(WIDE, HIGH, `${wide ? `<rect width="100%" height="100%" fill="${color}" fill-opacity=".8"/>` : ''}${shade(middle(208), at.icon, 208, 208, 50)}${tag ? `<rect x="${middle(pill[0])}" y="${at.pill}" width="${pill[0]}" height="${pill[1]}" rx="32" fill="#fff"/>` : ''}`);
  return jpg(back, [
    wide && { input: wide, left: 0, top: 0 }, ...tiles, { input: front, left: 0, top: 0 }, { input: icon, left: middle(208), top: at.icon },
    title && { input: title.input, left: middle(title.width), top: at.title }, tag && { input: tag.input, left: middle(tag.width), top: at.pill + Math.round((64 - tag.height) / 2) },
  ]);
}

/** Producto: su foto completa en un recuadro sobre el color de la tienda, con el logo. null si la foto no abre. */
async function drawProduct({ photo, logo, color }) {
  const size = HIGH - 60; const left = Math.round((WIDE - size) / 2);
  const main = await tile(photo, size, size, 40, 'contain');
  if (!main) return null;
  const badge = await tile(logo, 150, 150, 36, 'cover');
  return jpg(svg(WIDE, HIGH, `${backdrop(color)}${shade(left, 30, size, size, 40)}`), [{ input: main, left, top: 30 }, badge && { input: badge, left: 68, top: 48 }]);
}

/** Fotos de los productos más pedidos, de la tienda o de una categoría. */
async function photosOf(store, category) {
  const rows = await query(sql`SELECT images FROM matienda_products WHERE store_id = ${store.id} AND status = 'activo' AND images <> '[]' AND (${category?.id || ''} = '' OR category_id = ${category?.id || ''}) ORDER BY (id LIKE 'demo-%'), sold DESC, created_at DESC LIMIT 6`);
  return rows.map((row) => readJson(row.images, [])[0]).filter(Boolean);
}

async function build(store, product, category) {
  const color = colorOk(store.color) ? store.color : '#9b2f5b';
  const logo = await read(store.logo);
  let whole = Boolean(logo) || !store.logo;
  if (product) {
    const src = readJson(product.images, [])[0];
    const file = src && await drawProduct({ photo: await read(src), logo, color });
    if (file) return { file, whole };
    if (src) whole = false;
  }
  const list = await photosOf(store, category);
  const found = (await Promise.all(list.map(read))).filter(Boolean);
  const cover = found.length < 2 ? await read(store.cover) : null;
  const file = await drawStore({ photos: found, cover, logo, color, name: product?.name || category?.name || store.name, label: product || category ? store.name : shopKind(store) });
  return { file, whole: whole && found.length === list.length };
}

/** Imagen que muestran WhatsApp, Facebook y otros al compartir. JPG porque varios no leen WebP. Siempre hay una, aunque falten fotos. */
export async function sendCard(req, res) {
  try {
    const store = await openStore(req.params.slug);
    const { id, category: link } = req.params;
    const product = id ? await one(sql`SELECT id, name, images FROM matienda_products WHERE (link = ${id} OR id = ${id}) AND store_id = ${store.id} AND status = 'activo'`) : null;
    const category = link ? categoryOf(await openCategories(store.id), link) : null;
    const key = [store.id, store.logo, store.cover, store.color, store.name, store.mode, store.trade, product ? `${product.id}${product.images}${product.name}` : '', category ? `${category.id}${category.name}` : ''].join('|');
    let entry = made.get(key);
    if (!entry || entry.until < Date.now()) {
      if (made.size > 80) made.delete(made.keys().next().value);
      entry = { until: Date.now() + 24 * 60 * 60 * 1000, work: build(store, product, category) };
      made.set(key, entry);
      // Si faltó una foto se vuelve a intentar pronto.
      const mine = entry;
      mine.work.then(({ whole }) => { if (!whole) mine.until = Date.now() + FIVE_MINUTES; }, () => made.delete(key));
    }
    const { file, whole } = await entry.work;
    return res.type('jpg').set({ 'Cache-Control': `public, max-age=${whole ? 86400 : 300}`, 'X-Content-Type-Options': 'nosniff' }).send(file);
  } catch (err) {
    if (!err.status) console.warn('[matienda] tarjeta', err?.message || err);
    return res.status(err.status || 404).end();
  }
}
