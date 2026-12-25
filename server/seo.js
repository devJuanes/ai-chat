/** SEO que sale del servidor: WhatsApp, Facebook y otros leen el HTML sin ejecutar la app. */
import { injectSeo, publicSeoPaths, seoFor } from '../src/core/seo.js';
import { absoluteUrl } from '../src/lib/site.js';
import { storeMeta } from './matienda/public.js';
import { metaFor, publicPaths } from './matutrade/seo.js';

/** Si la base falla, la página sale con el SEO general de su aplicación. */
export async function pageHtml(html, pathname, hostname = '') {
  const path = pathname === '/' && hostname.startsWith('educreator.') ? '/educreator' : pathname;
  const page = await (path.startsWith('/t/') ? storeMeta(path) : metaFor(path)).catch(() => null);
  return injectSeo(html, seoFor(path, page || {}));
}

export async function sitemapXml() {
  const paths = [...new Set([...publicSeoPaths(), ...(await publicPaths())])];
  const urls = paths.map((path) => `  <url><loc>${absoluteUrl(path)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
