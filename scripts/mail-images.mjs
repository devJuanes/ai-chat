/**
 * Genera los encabezados de los correos de MatuEnglish (server/english/mail/*.jpg, 1120 × 440).
 * Uso: npm run mail-images. Necesita internet (fuentes de Google) y el navegador de Playwright.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const root = new URL('../', import.meta.url);
const vite = await createServer({ cacheDir: join(tmpdir(), 'matu-mail-vite'), optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { Lori } = await vite.ssrLoadModule('/src/pages/english/Lori.jsx');
await vite.close();
const logo = `data:image/png;base64,${(await readFile(new URL('public/logo-512.png', root))).toString('base64')}`;

const PAPER = ['#102033', '#ff7a1f', '#6cc6ff', '#45dba0', '#ff8b8b', '#f7f1e6', '#ffb703'];
const CARDS = {
  waitlist: { bg: '#ffb703', mood: 'cheer', say: 'You are in!', party: true },
  invite: { bg: '#f7f1e6', bubble: '#ff7a1f', mood: 'cheer', say: 'It’s your turn!', party: true },
  code: { bg: '#f7f1e6', bubble: '#102033', ink: '#f7f1e6', mood: 'talk', say: 'Almost there!' },
  welcome: { bg: '#45dba0', mood: 'wave', say: 'Welcome!', party: true },
};

function confetti(bg) {
  const colors = PAPER.filter((color) => color !== bg);
  return Array.from({ length: 34 }, (_, i) => {
    const round = i % 3 === 0;
    return `<i style="left:${(i * 37 + 3) % 100}%;top:${(i * 53 + 4) % 92}%;width:${round ? 18 : 14}px;height:${round ? 18 : 26}px;border-radius:${round ? 9 : 4}px;background:${colors[i % colors.length]};transform:rotate(${(i * 71) % 180}deg)"></i>`;
  }).join('');
}

const page = ({ bg, mood, say, party, bubble = '#f7f1e6', ink = '#102033' }) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@700&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1120px;height:440px;overflow:hidden;position:relative;background:${bg};font:700 40px 'DM Sans';color:#102033}
i{position:absolute}
.brand{position:absolute;left:44px;top:34px;display:flex;align-items:center;gap:16px;letter-spacing:-.02em;background:${bg};padding:6px 14px 6px 6px;border-radius:20px}
main{position:absolute;inset:96px 0 0;display:flex;align-items:flex-end;justify-content:center;gap:34px;padding-bottom:18px}
p{font-size:72px;letter-spacing:-.045em;line-height:1;background:${bubble};color:${ink};padding:32px 42px 36px;border-radius:44px 44px 44px 10px;margin-bottom:104px;white-space:nowrap}</style>
${party ? confetti(bg) : ''}<div class="brand"><img src="${logo}" width="58">MatuEnglish</div>
<main>${renderToStaticMarkup(createElement(Lori, { mood, size: 284 }))}<p>${say}</p></main>`;

await mkdir(new URL('server/english/mail/', root), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
await Promise.all(Object.entries(CARDS).map(async ([key, card]) => {
  const tab = await browser.newPage({ viewport: { width: 1120, height: 440 } });
  await tab.setContent(page(card), { waitUntil: 'networkidle' });
  const loaded = await tab.evaluate(async () => (await document.fonts.load("700 40px 'DM Sans'")).length);
  if (!loaded) throw new Error('No cargó la fuente DM Sans. Revisa tu internet e inténtalo de nuevo.');
  await tab.screenshot({ path: fileURLToPath(new URL(`server/english/mail/${key}.jpg`, root)), type: 'jpeg', quality: 86 });
}));
await browser.close();
