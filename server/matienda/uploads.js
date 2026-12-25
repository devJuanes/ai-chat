import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { newId } from '../db.js';
import { fail } from './sql.js';

const DIR = path.join(config.root, 'storage', 'matienda');

/** El tipo sale del contenido, no de lo que diga el navegador. */
function kindOf(buffer) {
  if (buffer.length < 32) return '';
  if (buffer.readUInt16BE(0) === 0xffd8) return 'jpg';
  if (buffer.readUInt32BE(0) === 0x89504e47) return 'png';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return '';
}

export async function saveImage(buffer) {
  const kind = Buffer.isBuffer(buffer) ? kindOf(buffer) : '';
  if (!kind) throw fail('Sube una imagen JPG, PNG o WebP.');
  await mkdir(DIR, { recursive: true });
  const file = `${newId()}.${kind}`;
  await writeFile(path.join(DIR, file), buffer);
  return { url: `/api/matienda/img/${file}` };
}

export function sendImage(req, res) {
  const file = String(req.params.file || '');
  if (!/^[\w-]+\.(?:jpg|png|webp)$/.test(file)) return res.status(404).end();
  res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
  return res.sendFile(file, { root: DIR }, (err) => { if (err && !res.headersSent) res.set('Cache-Control', 'no-store').status(404).end(); });
}
