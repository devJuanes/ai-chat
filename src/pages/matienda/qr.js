import qrcode from 'qrcode-generator';
import { inkOn } from '../../core/matienda';

/**
 * QR con puntos suaves (llenan su casilla, para que cualquier cámara los lea) y las esquinas en el color de la tienda. El centro queda libre para el logo:
 * la corrección H aguanta hasta 30% tapado y aquí se tapa cerca del 5%.
 */
export function qrShape(text) {
  const qr = qrcode(0, 'H');
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  const hole = Math.floor(size * 0.24) | 1;
  const from = (size - hole) / 2;
  const inHole = (row, col) => row >= from && row < from + hole && col >= from && col < from + hole;
  const inEye = (row, col) => (row < 7 && (col < 7 || col >= size - 7)) || (row >= size - 7 && col < 7);
  const dots = [];
  for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) if (qr.isDark(row, col) && !inEye(row, col) && !inHole(row, col)) dots.push([col, row]);
  return { size, dots, eyes: [[0, 0], [size - 7, 0], [0, size - 7]], hole };
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Un color muy claro no lo lee la cámara: en ese caso las esquinas van en negro. */
export const qrColor = (color) => (inkOn(color) === '#ffffff' ? color : '#191918');

function drawQr(ctx, x, y, side, { text, color, logo, letter }) {
  const { size, dots, eyes, hole } = qrShape(text);
  const unit = side / size;
  ctx.fillStyle = '#191918';
  for (const [col, row] of dots) { ctx.beginPath(); ctx.roundRect(x + col * unit, y + row * unit, unit, unit, unit * 0.32); ctx.fill(); }
  const box = (left, top, width, radius, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(left, top, width, width, radius); ctx.fill(); };
  for (const [col, row] of eyes) {
    const [left, top] = [x + col * unit, y + row * unit];
    box(left, top, unit * 7, unit * 1.5, qrColor(color));
    box(left + unit, top + unit, unit * 5, unit * 0.9, '#ffffff');
    box(left + unit * 2, top + unit * 2, unit * 3, unit * 0.6, qrColor(color));
  }
  const wide = (hole - 1) * unit;
  const at = [x + (side - wide) / 2, y + (side - wide) / 2];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(...at, wide, wide, wide * 0.24);
  ctx.clip();
  if (logo) {
    const scale = Math.max(wide / logo.width, wide / logo.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(...at, wide, wide);
    ctx.drawImage(logo, at[0] + (wide - logo.width * scale) / 2, at[1] + (wide - logo.height * scale) / 2, logo.width * scale, logo.height * scale);
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(...at, wide, wide);
    ctx.fillStyle = inkOn(color);
    ctx.font = `700 ${wide * 0.62}px Urbanist, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, at[0] + wide / 2, at[1] + wide * 0.54);
  }
  ctx.restore();
}

function lines(ctx, text, max, limit) {
  const out = [''];
  for (const word of text.split(' ')) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (ctx.measureText(next).width <= max || !out.at(-1)) out[out.length - 1] = next; else out.push(word);
  }
  if (out.length > limit) { out.length = limit; out[limit - 1] += '…'; }
  return out;
}

// Medidas de cada pieza: dónde van el nombre, la frase, el recuadro del QR y el enlace.
const LAYOUTS = {
  qr: { width: 1200, height: 1200 },
  cartel: { width: 1200, height: 1700, name: [104, 215, 160, 108], text: [50, 305, 350], box: [130, 420, 940, 70, 75], link: [46, 1470], tag: [42, 1560] },
  // En las historias, arriba y abajo quedan libres: ahí la app pone sus botones.
  historia: { width: 1080, height: 1920, name: [100, 400, 340, 104], text: [48, 490, 530], box: [120, 600, 840, 64, 66], link: [44, 1540], tag: [40, 1620] },
  post: { width: 1080, height: 1080, name: [76, 128, 128, 80], text: [40, 192, 192], box: [215, 236, 650, 50, 48], link: [38, 962], tag: [32, 1016] },
};
const THEMES = { color: (store) => store.color, oscuro: () => '#17171b', claro: () => '#f1f1f4' };

/** Pinta el QR solo, o en un cartel, una historia o una publicación. `theme` agrega el fondo decorado. */
export async function paintQr(canvas, { store, url, poster, kind = poster ? 'cartel' : 'qr', theme, text = 'Escanea y mira el catálogo' }) {
  // Si se cambia algo mientras carga el logo, solo se pinta lo último que se pidió.
  const turn = String(Number(canvas.dataset.turn || 0) + 1);
  canvas.dataset.turn = turn;
  await document.fonts?.load('700 60px Urbanist').catch(() => {});
  const logo = await loadImage(store.logo);
  if (canvas.dataset.turn !== turn) return;
  const qr = { text: url, color: store.color, logo, letter: store.name[0].toUpperCase() };
  const look = LAYOUTS[kind];
  const { width, height } = look;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const back = kind === 'qr' ? '#ffffff' : THEMES[theme || 'color'](store);
  ctx.fillStyle = back;
  ctx.fillRect(0, 0, width, height);
  if (kind === 'qr') { drawQr(ctx, 110, 110, 980, qr); return; }
  if (theme) {
    ctx.fillStyle = theme === 'color' ? (inkOn(back) === '#ffffff' ? 'rgb(255 255 255 / 0.1)' : 'rgb(255 255 255 / 0.28)') : store.color;
    ctx.globalAlpha = theme === 'claro' ? 0.14 : theme === 'oscuro' ? 0.45 : 1;
    for (const [x, y, radius] of [[width * 1.02, 0, width * 0.36], [0, height, width * 0.4]]) { ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  const ink = inkOn(back);
  const middle = width / 2;
  const max = width - 130;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink;
  ctx.font = `700 ${look.name[0]}px Urbanist, sans-serif`;
  const name = lines(ctx, store.name, max, kind === 'post' ? 1 : 2);
  const two = name.length > 1;
  name.forEach((row, index) => ctx.fillText(row, middle, (two ? look.name[2] : look.name[1]) + index * look.name[3], max));
  ctx.font = `600 ${look.text[0]}px Urbanist, sans-serif`;
  ctx.fillText(lines(ctx, text, max, 1)[0], middle, two ? look.text[2] : look.text[1], max);
  const [left, top, side, radius, pad] = look.box;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(left, top, side, side, radius);
  ctx.fill();
  drawQr(ctx, left + pad, top + pad, side - pad * 2, qr);
  ctx.fillStyle = ink;
  ctx.font = `700 ${look.link[0]}px Urbanist, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(url.replace(/^https?:\/\//, ''), middle, look.link[1], max);
  if (store.tagline) { ctx.font = `500 ${look.tag[0]}px Urbanist, sans-serif`; ctx.fillText(lines(ctx, store.tagline, max - 40, 1)[0], middle, look.tag[1], max); }
}

/** Hoja carta para imprimir: el cartel entero, o doce etiquetas para bolsas y empaques. */
export async function printPdf(options, labels) {
  const { jsPDF } = await import('jspdf');
  const canvas = document.createElement('canvas');
  await paintQr(canvas, { ...options, kind: labels ? 'post' : 'cartel' });
  const image = canvas.toDataURL('image/jpeg', 0.94);
  const pdf = new jsPDF({ unit: 'mm', format: 'letter', compress: true });
  if (labels) {
    const [side, gapX, gapY] = [58, 7, 6];
    const [x0, y0] = [(215.9 - side * 3 - gapX * 2) / 2, (279.4 - side * 4 - gapY * 3) / 2];
    pdf.setDrawColor(205);
    pdf.setLineDashPattern([1.5, 1.5], 0);
    for (let row = 0; row < 4; row += 1) for (let col = 0; col < 3; col += 1) {
      const [x, y] = [x0 + col * (side + gapX), y0 + row * (side + gapY)];
      pdf.addImage(image, 'JPEG', x, y, side, side, 'etiqueta', 'FAST');
      pdf.rect(x - 1.5, y - 1.5, side + 3, side + 3);
    }
  } else {
    const height = 255;
    const width = (height * 1200) / 1700;
    pdf.addImage(image, 'JPEG', (215.9 - width) / 2, (279.4 - height) / 2, width, height);
  }
  return pdf.output('blob');
}
