import { INSTRUMENT_SPECS } from '../../src/core/instruments.js';
import { publicBlog } from './admin.js';

const ORIGIN = 'https://matubyte.com';

export function publicPaths() {
  return [
    '/matutrade',
    '/matutrade/glosario',
    '/matutrade/blog',
    ...INSTRUMENT_SPECS.map((item) => `/matutrade/mercados/${item.symbol}`),
  ];
}

export async function metaFor(pathname) {
  const path = String(pathname || '').replace(/\/$/, '') || '/';
  if (path === '/matutrade') {
    return {
      title: 'Semáforo, lote y riesgo en forex, oro y cripto · MatuTrade',
      description: 'MatuTrade es el software de Matubyte para leer forex, oro, índices, cripto y acciones. Semáforo con reglas públicas, planificador de lote y stop, alertas y diario. No es broker.',
      keywords: 'MatuTrade, semáforo de trading, calcular lote forex, stop loss, EURUSD, XAUUSD, MetaTrader 5, trading Colombia, Matubyte',
      path,
    };
  }
  if (path === '/matutrade/glosario') {
    return { title: 'Glosario · MatuTrade', description: 'Términos de trading en español: lote, stop, semáforo y riesgo.', path };
  }
  if (path === '/matutrade/blog' || path.startsWith('/matutrade/blog/')) {
    const slug = path.split('/')[3];
    const posts = await publicBlog();
    const post = posts.find((item) => item.slug === slug);
    return {
      title: `${post?.seo_title || post?.title || 'Blog'} · MatuTrade`,
      description: post?.seo_description || 'Notas de MatuTrade sobre riesgo, semáforo y lectura del mercado.',
      path,
      type: post ? 'article' : 'website',
    };
  }
  const market = path.match(/^\/matutrade\/mercados\/([A-Za-z0-9]+)$/);
  if (market) {
    const symbol = market[1].toUpperCase();
    const spec = INSTRUMENT_SPECS.find((item) => item.symbol === symbol);
    return {
      title: `${symbol} · MatuTrade`,
      description: spec
        ? `Lectura pública de ${spec.name} (${symbol}): precio y semáforo. Esto no es una orden.`
        : `Mercado ${symbol} en MatuTrade.`,
      path,
    };
  }
  return null;
}

export function injectHtml(html, meta) {
  if (!meta) return html;
  const url = `${ORIGIN}${meta.path}`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`);
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  out = out.replace(/<meta property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
  out = out.replace(/<meta property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${desc}" />`);
  out = out.replace(/<meta property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  if (meta.keywords) {
    const keywords = escapeHtml(meta.keywords);
    out = out.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${keywords}" />`);
  }
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': meta.type === 'article' ? 'Article' : 'WebPage',
    name: meta.title,
    description: meta.description,
    url,
    inLanguage: 'es-CO',
  });
  return out.replace('</head>', `<script type="application/ld+json">${ld}</script></head>`);
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

export async function sitemapXml() {
  const posts = await publicBlog();
  const urls = [
    ...publicPaths(),
    ...posts.map((post) => `/matutrade/blog/${post.slug}`),
  ];
  const body = urls.map((path) => `  <url><loc>${ORIGIN}${path}</loc><changefreq>daily</changefreq></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
