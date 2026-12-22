import { INSTRUMENT_SPECS } from '../../src/core/instruments.js';
import { publicBlog } from './admin.js';

/** Rutas públicas de MatuTrade que salen de sus datos: mercados y artículos. */
export async function publicPaths() {
  const posts = await publicBlog().catch(() => []);
  return [
    ...INSTRUMENT_SPECS.map((item) => `/matutrade/mercados/${item.symbol}`),
    ...posts.map((post) => `/matutrade/blog/${post.slug}`),
  ];
}

/** Texto de SEO de un mercado o un artículo. null si la ruta no es una de esas. */
export async function metaFor(pathname) {
  const path = String(pathname || '').replace(/\/+$/, '');
  const slug = path.match(/^\/matutrade\/blog\/([^/]+)$/)?.[1];
  if (slug) {
    const post = (await publicBlog()).find((item) => item.slug === slug);
    if (!post) return null;
    return {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      type: 'article',
    };
  }
  const symbol = path.match(/^\/matutrade\/mercados\/([A-Za-z0-9]+)$/)?.[1]?.toUpperCase();
  const spec = symbol && INSTRUMENT_SPECS.find((item) => item.symbol === symbol);
  if (!spec) return null;
  return {
    title: `${symbol}: precio y semáforo`,
    description: `Lectura pública de ${spec.name} (${symbol}): precio y semáforo. Esto no es una orden. Operar puede hacer perder el capital.`,
  };
}
