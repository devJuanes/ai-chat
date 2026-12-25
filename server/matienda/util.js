import crypto from 'node:crypto';
import { config } from '../config.js';

/** Texto de una línea, recortado. */
export const line = (value, max = 120) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
/** Texto con saltos de línea. */
export const text = (value, max = 2000) => String(value ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
export const int = (value, min, max, fallback = min) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};
export const oneOf = (value, options, fallback) => (Object.hasOwn(options, String(value)) ? String(value) : fallback);
export const readJson = (value, fallback) => {
  try { return JSON.parse(value) ?? fallback; } catch { return fallback; }
};

const IMAGE = /^\/api\/matienda\/img\/[\w-]+\.(?:jpg|png|webp)$/;
export const image = (value) => (IMAGE.test(String(value || '')) ? String(value) : '');

const key = () => crypto.createHash('sha256').update(`matienda:${config.matudb.serviceKey}`).digest();
export function seal(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
}
export function unseal(payload) {
  if (!payload) return '';
  try {
    const raw = Buffer.from(payload, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}
export const sha = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');
export const newToken = () => crypto.randomBytes(24).toString('base64url');

/** La última IP de la cadena la escribe nuestro proxy; las anteriores las puede inventar quien llama. */
export const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim() || req.socket?.remoteAddress || '';

const hits = new Map();
/** true si `id` ya hizo `max` veces algo en la ventana. Cuenta esta vez. */
export function tooMany(id, max, windowMs) {
  const now = Date.now();
  if (hits.size > 5000) for (const [name, entry] of hits) if (entry.until < now) hits.delete(name);
  const entry = hits.get(id);
  if (!entry || entry.until < now) {
    hits.set(id, { count: 1, until: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}
/** El objeto sin esas claves. */
export const omit = (row, ...keys) => Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
