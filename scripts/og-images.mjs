/**
 * Genera las imágenes para compartir (public/og/*.jpg, 1200 × 630). Uso: npm run og [app]
 * Todo lo importante va en el cuadro central: WhatsApp a veces recorta la imagen a un cuadrado.
 * Necesita internet (fuentes de Google) y el navegador de Playwright.
 */
import { mkdir, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const root = new URL('../', import.meta.url);
const file = async (path, type) => `data:image/${type};base64,${(await readFile(new URL(path, root))).toString('base64')}`;
// Caché propia: con la compartida, un `npm run dev` abierto se queda en blanco.
const vite = await createServer({ cacheDir: join(tmpdir(), 'matu-og-vite'), optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { Lori } = await vite.ssrLoadModule('/src/pages/english/Lori.jsx');
const lori = renderToStaticMarkup(createElement(Lori, { mood: 'wave', size: 250 }));
await vite.close();
const papers = await file('public/logo-512.png', 'png');
const market = await file('public/media/matutrade-hero-web.jpg', 'jpeg');

const at = (x, y, turn, style, html = '') => `<div class="bit" style="left:${x}px;top:${y}px;transform:rotate(${turn}deg);${style}">${html}</div>`;
const candle = (x, y, h, up) => `<rect x="${x + 11}" y="${y - 26}" width="4" height="${h + 52}" fill="${up ? '#35c27d' : '#ef5b5b'}"/><rect x="${x}" y="${y}" width="26" height="${h}" rx="3" fill="${up ? '#35c27d' : '#ef5b5b'}"/>`;

const CARDS = {
  matu: {
    bg: '#8584bd', ink: '#f4ed36', sub: '#fff', name: 'MATU AI', line: 'Chat con IA para tu negocio',
    art: `<img src="${papers}" width="270">`,
    sides: at(40, 70, -5, 'background:#fff;', 'Escríbeme la propuesta') + at(60, 270, 4, 'background:#f9cc73;', 'Plan de ventas') + at(36, 465, -3, 'background:#f8c1ba;', 'Landing lista')
      + at(930, 84, 5, 'background:#b5c995;', 'Copy para ads') + at(884, 280, -4, 'background:#fff;', 'Agente de WhatsApp') + at(945, 470, 4, 'background:#f4ed36;', 'Tabla en Excel'),
  },
  educreator: {
    bg: '#8584bd', ink: '#fff82c', sub: '#fff', name: 'EDUCREATOR', line: 'Crea tu curso con IA y certifícate',
    art: `<svg width="250" height="250" viewBox="0 0 250 250"><rect x="34" y="42" width="190" height="190" rx="40" fill="#111"/><rect x="24" y="24" width="190" height="190" rx="40" fill="#fff82c" stroke="#111" stroke-width="9"/><rect x="66" y="58" width="106" height="122" rx="16" fill="none" stroke="#111" stroke-width="10"/><path d="M119 84 Q124 114 154 119 Q124 124 119 154 Q114 124 84 119 Q114 114 119 84Z" fill="#111"/></svg>`,
    sides: at(44, 80, -4, 'background:#fff;', '1. Dices el tema') + at(70, 280, 3, 'background:#ead8b5;', '2. Sale el curso') + at(40, 465, -3, 'background:#c8e0cd;', '3. Lo estudias')
      + at(925, 100, 4, 'background:#fff82c;', '4. Certificado') + at(950, 290, -4, 'background:#fff;', 'Quiz y videos') + at(930, 465, 4, 'background:#d9d4f7;', 'Comunidad'),
  },
  magrook: {
    bg: '#1a1a1a', ink: '#ff5a1f', sub: '#f7f4ef', name: 'MAGROOK', line: 'Pronósticos de fútbol, NBA y hockey',
    art: `<svg width="480" height="250" viewBox="0 0 480 250"><rect x="12" y="24" width="460" height="214" rx="26" fill="#ff5a1f"/><rect x="4" y="12" width="460" height="214" rx="26" fill="#f7f4ef" stroke="#111" stroke-width="6"/><circle cx="84" cy="106" r="46" fill="#0b6b3a"/><circle cx="384" cy="106" r="46" fill="#1b3fa0"/><path d="M84 78l24 14v28l-24 14-24-14V92z" fill="none" stroke="#fff" stroke-width="7"/><path d="M362 90h44v18q0 22-22 32-22-10-22-32z" fill="none" stroke="#fff" stroke-width="7"/><text x="234" y="124" text-anchor="middle" font-family="Archivo Black" font-size="76" fill="#1a1a1a">64%</text><text x="234" y="196" text-anchor="middle" font-family="DM Sans" font-weight="700" font-size="28" fill="#c43c08">Pick local</text></svg>`,
    sides: `<svg class="full" viewBox="0 0 1200 630"><g fill="none" stroke="#ff5a1f" stroke-opacity=".38" stroke-width="5"><path d="M0 120H150V510H0M0 225H66V405H0M150 250a76 76 0 0 1 0 130"/><path d="M1200 120H1050V510H1200M1200 225H1134V405H1200M1050 250a76 76 0 0 0 0 130"/></g></svg>`,
  },
  matutrade: {
    bg: '#07130e', ink: '#6fdca4', sub: '#fff', name: 'MATUTRADE', line: 'Semáforo, lote y riesgo del mercado',
    art: `<svg width="360" height="250" viewBox="0 0 360 250"><rect x="10" y="62" width="340" height="126" rx="63" fill="#04100b" stroke="#6fdca4" stroke-width="5"/><circle cx="76" cy="125" r="41" fill="#53262a"/><circle cx="180" cy="125" r="41" fill="#584621"/><circle cx="284" cy="125" r="58" fill="#35e08b" opacity=".25"/><circle cx="284" cy="125" r="41" fill="#35e08b"/></svg>`,
    sides: `<div class="full" style="background:url(${market}) center/cover;opacity:.14"></div><svg class="full" viewBox="0 0 1200 630">${candle(50, 380, 90, false)}${candle(110, 330, 96, true)}${candle(170, 270, 110, true)}${candle(230, 300, 54, false)}${candle(944, 290, 100, true)}${candle(1004, 230, 104, true)}${candle(1064, 250, 60, false)}${candle(1124, 140, 130, true)}</svg>`,
  },
  matuenglish: {
    bg: '#0f2036', ink: '#ffb703', sub: '#fff', name: 'MATUENGLISH', line: 'Aprende inglés desde cero',
    art: lori,
    sides: at(56, 90, -4, 'background:#ffb703;', 'Hello!') + at(44, 285, 3, 'background:#6cc6ff;', 'How are you?') + at(60, 492, -3, 'background:#48dca0;', 'I love music')
      + at(960, 80, 4, 'background:#fff;', '¡Hola!') + at(925, 280, -3, 'background:#ff8a8a;', '¿Cómo estás?') + at(950, 492, 3, 'background:#ff7a1f;', 'Amo la música'),
  },
  matienda: {
    bg: '#f2f2f1', ink: '#191918', sub: '#66645f', name: 'MATIENDA', line: 'Tu catálogo, listo para vender',
    art: '<svg width="230" height="250" viewBox="0 0 230 250"><path d="M72 84V66a43 43 0 0 1 86 0v18" stroke="#191918" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M28 78h174l18 148a16 16 0 0 1-16 18H26a16 16 0 0 1-16-18Z" fill="#cf4500"/><path d="M76 134c6 56 72 56 78 0" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none"/></svg>',
    sides: at(44, 86, -4, 'background:#fff;', 'Pedido nuevo') + at(56, 285, 3, 'background:#cf4500;color:#fff;', 'Comparte tu QR') + at(40, 480, -3, 'background:#dff5e6;', 'En stock (24)')
      + at(950, 86, 4, 'background:#dff5e6;', 'Pago recibido') + at(925, 285, -3, 'background:#fff;', 'Tu enlace propio') + at(935, 480, 3, 'background:#ffeee3;', 'Cotización lista'),
  },
};

const page = ({ bg, ink, sub, name, line, art, sides }) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=DM+Sans:wght@500;700&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};font-family:'DM Sans'}
.full{position:absolute;inset:0;width:1200px;height:630px}
.bit{position:absolute;padding:15px 22px;border-radius:18px;border:4px solid #111;box-shadow:6px 6px 0 #111;font:700 25px 'DM Sans';color:#111;white-space:nowrap}
main{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.art{height:276px;display:flex;align-items:center;justify-content:center}
h1{font:400 78px/1 'Archivo Black';letter-spacing:-.035em;color:${ink};margin-top:14px}
p{font:700 33px/1.25 'DM Sans';color:${sub};margin-top:18px}</style>
${sides}<main><div class="art">${art}</div><h1>${name}</h1><p>${line}</p></main>`;

await mkdir(new URL('public/og/', root), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const only = process.argv[2];
await Promise.all(Object.entries(CARDS).filter(([key]) => !only || key === only).map(async ([key, card]) => {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await tab.setContent(page(card), { waitUntil: 'networkidle' });
  await tab.evaluate(() => document.fonts.ready);
  const out = new URL(`public/og/${key}.jpg`, root);
  await tab.screenshot({ path: decodeURIComponent(out.pathname).replace(/^\/(?=[A-Za-z]:)/, ''), type: 'jpeg', quality: 86 });
  console.log(key, Math.round((await stat(out)).size / 1024) + ' KB');
}));
await browser.close();
