/**
 * Genera los encabezados de los correos de MaTienda (server/matienda/mail/*.jpg, 1120 × 440).
 * Uso: node scripts/tienda-mail-images.mjs (todas) o con los nombres de las que quieras: … retiro. Necesita internet (fuentes de Google) y el navegador de Playwright.
 */
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { BellRing, Check, CircleX, Gift, KeyRound, LifeBuoy, MessageCircle, Package, PackageSearch, ReceiptText, Store, Truck, Users, Wallet } from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const root = new URL('../', import.meta.url);
const vite = await createServer({ cacheDir: join(tmpdir(), 'matu-mail-vite'), optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { default: Garment } = await vite.ssrLoadModule('/src/pages/matienda/Garment.jsx');
const { default: Brand } = await vite.ssrLoadModule('/src/pages/matienda/Brand.jsx');
await vite.close();

const DARK = '#17171b';
// fondo, color del círculo, texto, ícono, dibujos que acompañan
const CARDS = {
  codigo: ['#ffb400', '#ffcf57', 'Aquí está<br>tu código', KeyRound, ['phone', 'star']],
  bienvenida: ['#ff6a13', '#ff8d48', '¡Tu tienda<br>ya existe!', Store, ['hoodie', 'shoe'], '#fff'],
  pedido: ['#35d07a', '#6fe3a2', '¡Recibimos<br>tu pedido!', Check, ['bag', 'tee']],
  nuevo: ['#ff6a13', '#ff8d48', '¡Tienes un<br>pedido nuevo!', BellRing, ['box', 'bag'], '#fff'],
  cotizacion: ['#7b45f5', '#976bff', 'Tu cotización', ReceiptText, ['lamp', 'bag'], '#fff'],
  preparando: ['#ffb400', '#ffcf57', 'Lo estamos<br>preparando', Package, ['box', 'tee']],
  enviado: ['#2470f5', '#5593ff', '¡Va en<br>camino!', Truck, ['box', 'shoe'], '#fff'],
  entregado: ['#ff5c94', '#ff8cb3', '¡Que lo<br>disfrutes!', Gift, ['shoe', 'star']],
  cancelado: ['#3a3a44', '#53535f', 'Pedido<br>cancelado', CircleX, ['box', 'bag'], '#fff'],
  mensaje: ['#13b9cc', '#58d5e2', 'Tienes un<br>mensaje', MessageCircle, ['chat', 'phone']],
  equipo: ['#7b45f5', '#976bff', 'Únete al<br>equipo', Users, ['team', 'box'], '#fff'],
  compras: ['#35d07a', '#6fe3a2', 'Tus compras', PackageSearch, ['bag', 'shoe']],
  soporte: ['#7b45f5', '#976bff', 'Estamos<br>para ayudarte', LifeBuoy, ['chat', 'phone'], '#fff'],
  retiro: ['#13b9cc', '#58d5e2', 'Tu dinero', Wallet, ['phone', 'bag']],
};
const PAPER = ['#ffffff', '#ffb400', '#ff6a13', '#35d07a', '#2470f5', '#ff5c94', '#7b45f5'];
const confetti = (bg) => { const colors = PAPER.filter((color) => color !== bg); return Array.from({ length: 22 }, (_, i) => (i % 2 === 0 && (i * 41 + 5) % 100 < 36 ? '' : `<i style="left:${(i * 41 + 5) % 100}%;top:${i % 2 ? 84 + ((i * 7) % 12) : 3 + ((i * 5) % 11)}%;width:${i % 3 ? 12 : 16}px;height:${i % 3 ? 22 : 16}px;border-radius:${i % 3 ? 4 : 9}px;background:${colors[i % colors.length]};transform:rotate(${(i * 67) % 180}deg)"></i>`)).join(''); };
const html = (element, props) => renderToStaticMarkup(createElement(element, props));

const page = ([bg, soft, title, Icon, art, ink = DARK]) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@800&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1120px;height:440px;overflow:hidden;position:relative;background:${bg};font:800 40px Urbanist;color:${ink}}
i{position:absolute}.blob{position:absolute;right:-60px;top:-90px;width:620px;height:620px;border-radius:50%;background:${soft}}
.brand{position:absolute;left:60px;top:46px;font-size:32px;letter-spacing:-.03em}.brand>span{display:flex;align-items:center;gap:16px}.brand>span>span{display:grid;place-items:center;width:64px;height:64px;border-radius:19px;background:#fff}.brand>span>span svg{width:47px}.brand>span>svg{width:190px;height:34px}
h1{position:absolute;left:60px;bottom:62px;font-size:92px;line-height:.98;letter-spacing:-.045em}
.card{position:absolute;display:grid;place-items:center;background:#fff;border-radius:54px;box-shadow:0 30px 60px rgb(20 20 26/.22)}
.main{right:214px;top:92px;width:250px;height:250px;transform:rotate(-7deg);color:${bg === '#ffb400' ? '#c77800' : bg}}
.a{right:62px;top:52px;width:168px;height:168px;border-radius:42px;transform:rotate(10deg)}.b{right:86px;bottom:44px;width:186px;height:186px;border-radius:46px;transform:rotate(-4deg)}
.card svg{width:72%;height:72%}.main svg{width:56%;height:56%}</style>
<div class="blob"></div>${Icon === CircleX ? '' : confetti(bg)}<div class="brand">${html(Brand, { tile: true })}</div><h1>${title}</h1>
<div class="card a">${html(Garment, { kind: art[0] })}</div><div class="card main">${html(Icon, { strokeWidth: 2.3 })}</div><div class="card b">${html(Garment, { kind: art[1] })}</div>`;

const out = new URL('server/matienda/mail/', root);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
await Promise.all(Object.entries(CARDS).filter(([key]) => process.argv.length < 3 || process.argv.includes(key)).map(async ([key, card]) => {
  const tab = await browser.newPage({ viewport: { width: 1120, height: 440 } });
  await tab.setContent(page(card), { waitUntil: 'networkidle' });
  const loaded = await tab.evaluate(async () => (await document.fonts.load('800 40px Urbanist')).length);
  if (!loaded) throw new Error('No cargó la fuente Urbanist. Revisa tu internet e inténtalo de nuevo.');
  await tab.screenshot({ path: fileURLToPath(new URL(`${key}.jpg`, out)), type: 'jpeg', quality: 84 });
}));
await browser.close();
