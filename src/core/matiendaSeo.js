/** SEO de cada tienda y de cada producto. Lo usan el servidor (al compartir y para buscadores) y la página. */
import { absoluteUrl } from '../lib/site.js';
import { isSample, money, productPath, storePath } from './matienda.js';

const short = (value, max = 155) => { const text = String(value || '').replace(/\s+/g, ' ').trim(); return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text; };
const full = (src) => (src?.startsWith('/') ? absoluteUrl(src) : src);
/** Tarjeta de 1200 × 630 que arma el servidor (server/matienda/cards.js). La versión cambia cuando cambia la foto. */
const version = (src) => { let sum = 7; for (const ch of String(src || '')) sum = (sum * 31 + ch.charCodeAt(0)) % 2147483647; return sum.toString(36); };
const card = (slug, id, src) => `/api/matienda/public/og/${slug}${id ? `/${id}` : ''}.jpg?v=${version(src)}`;

const seller = (store) => ({
  '@type': 'Store', '@id': `${absoluteUrl(storePath(store.slug))}#tienda`, name: store.name, url: absoluteUrl(storePath(store.slug)),
  ...(store.logo ? { logo: full(store.logo) } : null), ...(store.cover || store.logo ? { image: full(store.cover || store.logo) } : null),
  ...(store.whatsapp ? { telephone: `+${store.whatsapp}` } : null), ...(store.address ? { address: store.address } : null),
  ...(store.instagram ? { sameAs: [`https://instagram.com/${store.instagram}`] } : null),
});

export function shopSeo(store, categories = []) {
  const names = categories.map((item) => item.name).slice(0, 12);
  const description = short(store.about || store.tagline) || short(`Compra en ${store.name}${names.length ? `: ${names.slice(0, 5).join(', ').toLowerCase()}` : ''}. Mira precios y haz tu pedido en línea.`);
  const picture = store.cover || store.logo;
  return {
    site: store.name, title: store.tagline ? `${store.name}: ${short(store.tagline, 60)}` : `${store.name} · Tienda en línea`, description,
    keywords: [store.name, ...names, 'tienda en línea', 'catálogo'].join(', '), themeColor: store.color, imageAlt: store.name,
    ...(picture ? { image: card(store.slug, '', picture), sized: true } : null),
    jsonLd: { '@context': 'https://schema.org', '@graph': [{ ...seller(store), description }, { '@type': 'WebSite', name: store.name, url: absoluteUrl(storePath(store.slug)), inLanguage: 'es-CO' }] },
  };
}

/** `price` llega en null si la tienda no muestra precios. */
export function productSeo(store, product, category = '', about = product.description) {
  const url = absoluteUrl(productPath(store.slug, product));
  const cost = product.price === null ? '' : money(product.price, store.currency);
  const description = short([cost, about || `Pídelo en ${store.name}.`].filter(Boolean).join(' · '));
  const picture = product.images[0];
  const crumbs = [[store.name, absoluteUrl(storePath(store.slug))], ...(category && product.category_id ? [[category, `${absoluteUrl(storePath(store.slug))}?categoria=${product.category_id}`]] : []), [product.name, url]];
  return {
    site: store.name, title: `${product.name} | ${store.name}`, description, type: 'product', themeColor: store.color, imageAlt: product.name,
    keywords: [product.name, product.brand, category, store.name].filter(Boolean).join(', '),
    ...(isSample(product.id) ? { noindex: true } : null),
    ...(picture ? { image: card(store.slug, product.id, picture), sized: true } : store.cover || store.logo ? { image: card(store.slug, '', store.cover || store.logo), sized: true } : null),
    ...(cost ? { extra: [['property', 'product:price:amount', String(product.price / 100)], ['property', 'product:price:currency', store.currency]] } : null),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product', '@id': `${url}#producto`, name: product.name, url, description: short(about || product.name, 400),
          ...(product.images.length ? { image: product.images.map(full) } : null), ...(product.sku ? { sku: product.sku } : null), ...(category ? { category } : null),
          ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : null),
          ...(cost ? { offers: { '@type': 'Offer', url, price: String(product.price / 100), priceCurrency: store.currency, itemCondition: 'https://schema.org/NewCondition', availability: `https://schema.org/${product.track_stock && product.stock < 1 ? 'OutOfStock' : 'InStock'}`, seller: { '@id': seller(store)['@id'] } } } : null),
          ...(product.rating_count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating_avg, reviewCount: product.rating_count, bestRating: 5 } } : null),
        },
        seller(store),
        { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })) },
      ],
    },
  };
}
