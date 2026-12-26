/** SEO de cada tienda, categoría y producto. Lo usan el servidor (al compartir y para buscadores) y la página. */
import { absoluteUrl } from '../lib/site.js';
import { categoryLink, categoryPath, isSample, money, productPath, storePath } from './matienda.js';

const short = (value, max = 155) => { const text = String(value || '').replace(/\s+/g, ' ').trim(); return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text; };
const full = (src) => (src?.startsWith('/') ? absoluteUrl(src) : src);
/** Tarjeta de 1200 × 630 que arma el servidor (server/matienda/cards.js). La versión cambia con el logo, el nombre, el color o la foto. */
const CARD = 3;
const version = (...parts) => { let sum = 7; for (const ch of parts.join('|')) sum = (sum * 31 + ch.charCodeAt(0)) % 2147483647; return sum.toString(36); };
const card = (store, id = '', src = '') => ({ image: `/api/matienda/public/og/${store.slug}${id ? `/${id}` : ''}.jpg?v=${version(CARD, store.logo, store.cover, store.color, store.name, store.mode, store.trade, src)}`, sized: true });

const TRADE = { ropa: 'de ropa', calzado: 'de calzado', accesorios: 'de accesorios', tecnologia: 'de tecnología', comida: 'de comida', belleza: 'de belleza', hogar: 'para el hogar', libros: 'de libros' };
/** Qué es: "Tienda de ropa en línea", "Catálogo en línea". */
export const shopKind = (store) => [store.mode === 'venta' ? 'Tienda' : 'Catálogo', TRADE[store.trade], 'en línea'].filter(Boolean).join(' ');
const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : names[0] || '');
const how = (store) => {
  const ways = store.mode === 'venta' ? [store.delivery_on && 'recíbelo en tu casa', store.pickup_on && 'recógelo en la tienda'].filter(Boolean).join(' o ') : '';
  return ways ? `Pide en línea y ${ways}.` : store.mode === 'venta' ? 'Haz tu pedido en línea.' : store.mode === 'catalogo' ? 'Mira el catálogo y escríbenos.' : 'Pide tu cotización en línea.';
};
/** El texto automático. Si el dueño escribió el suyo en Mi tienda, gana ese. */
export function autoSeo(store, categories = []) {
  const names = categories.map((item) => item.name.toLowerCase());
  const what = names.length > 4 ? `${names.slice(0, 4).join(', ')} y más` : listed(names);
  return { title: `${store.name} · ${shopKind(store)}`, description: short(`${store.mode === 'venta' ? 'Compra en' : 'Conoce'} ${store.name}${what ? `: ${what}` : ''}. ${how(store)}`, 158) };
}

const seller = (store) => ({
  '@type': 'Store', '@id': `${absoluteUrl(storePath(store.slug))}#tienda`, name: store.name, url: absoluteUrl(storePath(store.slug)),
  ...(store.logo ? { logo: full(store.logo) } : null), ...(store.cover || store.logo ? { image: full(store.cover || store.logo) } : null),
  ...(store.whatsapp ? { telephone: `+${store.whatsapp}` } : null), ...(store.address ? { address: store.address } : null),
  ...(store.instagram ? { sameAs: [`https://instagram.com/${store.instagram}`] } : null),
});

const sameIcon = (store) => (store.logo ? { icon: store.logo, touchIcon: store.logo } : null);

export function shopSeo(store, categories = []) {
  const auto = autoSeo(store, categories);
  const title = store.seo_title || auto.title;
  const description = store.seo_text || auto.description;
  return {
    site: store.name, title, description, ...sameIcon(store),
    keywords: [store.name, ...categories.slice(0, 12).map((item) => item.name), shopKind(store).toLowerCase(), 'comprar en línea'].join(', '), themeColor: store.color, imageAlt: `${store.name}, ${shopKind(store).toLowerCase()}`,
    ...card(store),
    jsonLd: { '@context': 'https://schema.org', '@graph': [
      { ...seller(store), description, currenciesAccepted: store.currency, ...(store.tagline ? { slogan: store.tagline } : null) },
      { '@type': 'WebSite', name: store.name, url: absoluteUrl(storePath(store.slug)), inLanguage: 'es-CO', publisher: { '@id': seller(store)['@id'] } },
    ] },
  };
}

const trail = (crumbs) => ({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })) });

/** Una categoría con su propia página. `products`: los suyos, con enlace y nombre. */
export function categorySeo(store, category, products = []) {
  const url = absoluteUrl(categoryPath(store.slug, category));
  const real = products.filter((item) => !isSample(item.id));
  const names = products.slice(0, 3).map((item) => item.name);
  const description = short(`${category.name} en ${store.name}${names.length ? `: ${listed(names)}` : ''}. ${store.mode === 'venta' ? 'Mira precios y pide en línea.' : 'Mira el catálogo y escríbenos.'}`, 158);
  return {
    site: store.name, title: `${category.name} | ${store.name}`, description, themeColor: store.color, imageAlt: `${category.name} en ${store.name}`, ...sameIcon(store),
    keywords: [category.name, store.name, shopKind(store).toLowerCase()].join(', '),
    ...(real.length ? null : { noindex: true }),
    ...card(store, `c/${categoryLink(category)}`),
    jsonLd: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': `${url}#categoria`, name: category.name, url, description, inLanguage: 'es-CO', mainEntity: { '@type': 'ItemList', numberOfItems: real.length, itemListElement: real.slice(0, 30).map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: absoluteUrl(productPath(store.slug, item)) })) } },
      seller(store), trail([[store.name, absoluteUrl(storePath(store.slug))], [category.name, url]]),
    ] },
  };
}

/** `price` llega en null si la tienda no muestra precios. */
export function productSeo(store, product, category = '', about = product.description) {
  const url = absoluteUrl(productPath(store.slug, product));
  const cost = product.price === null ? '' : money(product.price, store.currency);
  const description = short([cost, about || `Pídelo en ${store.name}. ${how(store)}`].filter(Boolean).join(' · '));
  const picture = product.images[0];
  const crumbs = [[store.name, absoluteUrl(storePath(store.slug))], ...(category && product.category_id ? [[category, absoluteUrl(categoryPath(store.slug, { id: product.category_id, name: category }))]] : []), [product.name, url]];
  return {
    site: store.name, title: `${product.name} | ${store.name}`, description, type: 'product', themeColor: store.color, imageAlt: product.name,
    keywords: [product.name, product.brand, category, store.name].filter(Boolean).join(', '),
    ...(isSample(product.id) ? { noindex: true } : null),
    ...sameIcon(store), ...card(store, product.id, picture),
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
        trail(crumbs),
      ],
    },
  };
}
