import { api } from '../../lib/api';
import { apiUrl } from '../../lib/apiBase';

export const shopApi = (path, options) => api(`/api/matienda/public${path}`, options);

const MAX_SIDE = 1600;

/** Achica la foto antes de subirla: las del celular pesan de más y harían lento el catálogo. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bitmap) throw new Error('No pudimos abrir esa imagen. Prueba con una JPG, PNG o WebP.');
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // PNG y WebP pueden tener fondo transparente: WebP lo conserva.
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  return new Promise((resolve, reject) => { canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No pudimos preparar esa imagen.'))), type, 0.86); });
}

export const uploadImage = (token, storeId, file) => upload(`/api/matienda/stores/${storeId}/images`, file, { Authorization: `Bearer ${token}` });
/** Foto que manda el cliente en el chat de su pedido. */
export const uploadOrderImage = (order, file) => upload(`/api/matienda/public/orders/${order}/images`, file);

/** Sube una foto ya achicada y devuelve su dirección. */
export async function upload(path, file, headers) {
  if (!file.type.startsWith('image/')) throw new Error('Ese archivo no es una imagen.');
  const blob = await shrink(file);
  const res = await fetch(apiUrl(path), { method: 'POST', headers: { ...headers, 'Content-Type': blob.type }, body: blob }).catch(() => null);
  if (!res) throw new Error('No pudimos conectar. Revisa tu internet e inténtalo de nuevo.');
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.url) throw new Error(json?.error?.message || (res.status === 413 ? 'La imagen es muy pesada.' : 'No pudimos subir la imagen.'));
  return json.url;
}

const DAY = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const TIME = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
export const clock = (value) => TIME.format(new Date(value));
const LONG = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
/** Hoy, Ayer o "lunes, 3 de marzo". */
export function dayName(value) {
  const date = new Date(value).toDateString();
  if (date === new Date().toDateString()) return 'Hoy';
  return date === new Date(Date.now() - 86400000).toDateString() ? 'Ayer' : LONG.format(new Date(value));
}
/** "hace 5 min", "3:20 p. m." si es de hoy, o "12 dic". */
export function when(value) {
  const date = new Date(value);
  const minutes = Math.round((Date.now() - date) / 60000);
  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `hace ${minutes} min`;
  return date.toDateString() === new Date().toDateString() ? TIME.format(date) : DAY.format(date);
}

export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Sin permiso de portapapeles (por ejemplo, en http): el método de siempre.
    const area = Object.assign(document.createElement('textarea'), { value });
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}

/** Agrupa una lista. Como Map.groupBy, que en celulares viejos no existe. */
export function groupBy(list, keyOf) {
  const groups = new Map();
  for (const item of list) { const key = keyOf(item); if (groups.has(key)) groups.get(key).push(item); else groups.set(key, [item]); }
  return groups;
}
