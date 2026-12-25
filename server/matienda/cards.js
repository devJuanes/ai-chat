import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { colorOk } from '../../src/core/matienda.js';
import { config } from '../config.js';
import { one, sql } from './sql.js';
import { openStore } from './public.js';
import { image, readJson } from './util.js';

const WIDE = 1200; const HIGH = 630;
const made = new Map();

async function read(src) {
  if (image(src)) return readFile(path.join(config.root, 'storage', 'matienda', path.basename(src)));
  // Fotos de los productos de muestra. Ningún otro sitio: esta ruta es pública.
  if (!String(src).startsWith('https://cdn.dummyjson.com/')) return null;
  const res = await fetch(src, { redirect: 'error', signal: AbortSignal.timeout(8000) });
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}

const round = (width, height, radius) => Buffer.from(`<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${radius}" fill="#fff"/></svg>`);
const OPTIONS = { limitInputPixels: 50e6 };
/** Imagen con esquinas redondas y fondo claro, por si trae transparencia. */
async function tile(src, width, height, radius, fit) {
  const flat = await sharp(src, OPTIONS).rotate().resize(width, height, { fit, background: '#f8f8fa' }).flatten({ background: '#f8f8fa' }).png().toBuffer();
  return sharp(flat).composite([{ input: round(width, height, radius), blend: 'dest-in' }]).png().toBuffer();
}

/** Producto: su foto completa en un recuadro sobre el color de la tienda, con el logo. Tienda: su portada a lo ancho. */
async function draw(photo, logo, color, product) {
  const { width, height } = await sharp(photo, OPTIONS).rotate().toBuffer({ resolveWithObject: true }).then((file) => file.info);
  const scale = Math.min((WIDE - 80) / width, (HIGH - 80) / height);
  const size = product ? [HIGH - 60, HIGH - 60] : [Math.round(width * scale), Math.round(height * scale)];
  const [left, top] = [Math.round((WIDE - size[0]) / 2), Math.round((HIGH - size[1]) / 2)];
  const back = Buffer.from(`<svg width="${WIDE}" height="${HIGH}"><rect width="100%" height="100%" fill="${color}"/><circle cx="1130" cy="20" r="300" fill="#fff" fill-opacity=".13"/><circle cx="90" cy="640" r="270" fill="#fff" fill-opacity=".1"/><rect x="${left + 4}" y="${top + 12}" width="${size[0] - 8}" height="${size[1] - 4}" rx="40" fill="#000" fill-opacity=".16"/></svg>`);
  const layers = [{ input: await tile(photo, ...size, 40, 'contain'), left, top }];
  if (logo) layers.push({ input: await tile(logo, 150, 150, 36, 'cover'), left: 68, top: 48 });
  return sharp(back).composite(layers).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

/** Imagen que muestran WhatsApp, Facebook y otros al compartir. JPG porque varios no leen WebP. */
export async function sendCard(req, res) {
  try {
    const store = await openStore(req.params.slug);
    const { id } = req.params;
    const row = id ? await one(sql`SELECT images FROM matienda_products WHERE (link = ${id} OR id = ${id}) AND store_id = ${store.id} AND status = 'activo'`) : null;
    const src = id ? readJson(row?.images, [])[0] : store.cover || store.logo;
    if (!src) return res.status(404).end();
    const key = `${src}|${id ? store.logo : ''}|${store.color}`;
    if (!made.has(key)) {
      if (made.size > 60) made.delete(made.keys().next().value);
      const work = (async () => { const [photo, logo] = await Promise.all([read(src), id && store.logo ? read(store.logo).catch(() => null) : null]); return photo ? draw(photo, logo, colorOk(store.color) ? store.color : '#ff6a13', Boolean(id)) : null; })();
      made.set(key, work);
      work.then((file) => { if (!file) made.delete(key); }, () => made.delete(key));
    }
    const file = await made.get(key);
    if (!file) return res.status(404).end();
    return res.type('jpg').set({ 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' }).send(file);
  } catch (err) {
    if (!err.status) console.warn('[matienda] tarjeta', err?.message || err);
    return res.status(err.status || 404).end();
  }
}
