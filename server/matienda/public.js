import { categoryOf, categoryPath, linkCategories, productPath, storePath } from '../../src/core/matienda.js';
import { categorySeo, productSeo, shopSeo } from '../../src/core/matiendaSeo.js';
import { absoluteUrl } from '../../src/lib/site.js';
import { fail, one, query, sql } from './sql.js';
import { productView, variantView } from './products.js';
import { openMethods } from './orders.js';
import { tell } from './live.js';
import { readJson, tooMany } from './util.js';

const HALF_HOUR = 30 * 60 * 1000;

export async function openStore(slug) {
  const store = await one(sql`SELECT * FROM matienda_stores WHERE slug = ${String(slug).toLowerCase()} AND published AND NOT inventory_only`);
  if (!store) throw fail('Esta tienda no existe o está cerrada por ahora.', 404);
  return store;
}

/** Las categorías que tienen algo publicado, con su enlace. */
export const openCategories = async (storeId) => linkCategories(await query(sql`SELECT c.id, c.name FROM matienda_categories c WHERE c.store_id = ${storeId} AND EXISTS (SELECT 1 FROM matienda_products p WHERE p.category_id = c.id AND p.status = 'activo') ORDER BY c.position, LOWER(c.name)`));

const storeView = (store) => ({
  id: store.id, slug: store.slug, name: store.name, tagline: store.tagline, about: store.about, trade: store.trade, seo_title: store.seo_title || '', seo_text: store.seo_text || '', logo: store.logo, cover: store.cover, color: store.color,
  whatsapp: store.whatsapp, instagram: store.instagram, address: store.address, currency: store.currency, mode: store.mode,
  show_prices: store.show_prices, show_stock: store.show_stock, reviews_on: store.reviews_on, rating_avg: Number(store.rating_avg || 0), rating_count: Number(store.rating_count || 0), delivery_on: store.delivery_on, pickup_on: store.pickup_on,
  shipping_fee: Number(store.shipping_fee), free_shipping_from: Number(store.free_shipping_from),
  shipping_free: Boolean(store.shipping_free), banners: readJson(store.banners, []), perks: readJson(store.perks, null), promo_text: store.promo_text || '', offers_end: store.offers_end && new Date(store.offers_end) > new Date() ? store.offers_end : null,
  methods: store.mode === 'venta' ? openMethods(store) : [],
});

/** Lo que ve el público: sin precio si la tienda lo oculta, y sin cantidades exactas si no quiere mostrarlas. */
function shelf(store, row, variants) {
  const product = productView(row);
  const cap = (stock) => (store.show_stock ? stock : Math.min(stock, 99));
  const price = (value) => (store.show_prices ? value : null);
  return {
    id: product.id, link: product.link, name: product.name, kind: product.kind, size_name: product.size_name, sku: product.sku, brand: product.brand, gender: product.gender, badge: product.badge, category_id: product.category_id,
    price: price(product.price), compare_price: store.show_prices ? product.compare_price : 0, images: product.images,
    track_stock: product.track_stock, stock: cap(product.stock), low_stock: store.show_stock ? product.low_stock : 0,
    sold: product.sold, rating_avg: product.rating_avg, rating_count: product.rating_count, created_at: product.created_at,
    variants: variants.filter((item) => item.product_id === product.id).map(variantView).map((item) => ({ id: item.id, color: item.color, color_hex: item.color_hex, size: item.size, image: item.image, price: price(item.price), stock: cap(item.stock) })),
  };
}

export async function storefront(slug, visitor) {
  const store = await openStore(slug);
  const [products, variants, categories, reviews, coupon] = await Promise.all([
    query(sql`SELECT * FROM matienda_products WHERE store_id = ${store.id} AND status = 'activo' ORDER BY created_at DESC LIMIT 1000`),
    query(sql`SELECT * FROM matienda_variants WHERE store_id = ${store.id} ORDER BY product_id, position LIMIT 20000`),
    query(sql`SELECT id, name FROM matienda_categories WHERE store_id = ${store.id} ORDER BY position, LOWER(name)`),
    store.reviews_on ? query(sql`SELECT id, name, rating, comment, verified, created_at FROM matienda_store_reviews WHERE store_id = ${store.id} AND NOT hidden ORDER BY created_at DESC LIMIT 30`) : [],
    store.mode === 'venta' ? one(sql`SELECT id FROM matienda_coupons WHERE store_id = ${store.id} AND active LIMIT 1`) : null,
  ]);
  // Una visita por persona cada media hora.
  if (visitor && !tooMany(`visit:${store.id}:${visitor}`, 1, HALF_HOUR)) {
    query(sql`INSERT INTO matienda_visits (store_id, day, visits) VALUES (${store.id}, (NOW() AT TIME ZONE 'America/Bogota')::date, 1) ON CONFLICT (store_id, day) DO UPDATE SET visits = matienda_visits.visits + 1`).then(() => tell(store.id, 'visitas'), () => {});
  }
  return { store: { ...storeView(store), coupons: Boolean(coupon) }, reviews, categories: linkCategories(categories.filter((item) => products.some((row) => row.category_id === item.id))), products: products.map((row) => shelf(store, row, variants)) };
}

export async function productPage(slug, id, visitor) {
  const store = await openStore(slug);
  const row = await one(sql`SELECT * FROM matienda_products WHERE id = ${id} AND store_id = ${store.id} AND status = 'activo'`);
  if (!row) throw fail('Este producto ya no está disponible.', 404);
  const reviews = store.reviews_on ? await query(sql`SELECT id, name, rating, comment, verified, created_at FROM matienda_reviews WHERE product_id = ${id} AND NOT hidden ORDER BY created_at DESC LIMIT 50`) : [];
  if (visitor && !tooMany(`view:${id}:${visitor}`, 1, HALF_HOUR)) query(sql`UPDATE matienda_products SET views = views + 1 WHERE id = ${id}`).catch(() => {});
  return { specs: readJson(row.specs, []), description: row.description, materials: row.materials, care: row.care, views: row.views, reviews };
}

/** SEO de una tienda, una categoría o un producto: lo que se ve al compartir el enlace. null si no es una de esas rutas. */
export async function storeMeta(pathname) {
  const match = String(pathname || '').match(/^\/t\/([a-z0-9-]+)(?:\/(.*?))?\/?$/i);
  if (!match) return null;
  const store = await openStore(match[1]).catch((err) => { if (err.status === 404) return null; throw err; });
  if (!store) return null;
  const [, part, link] = (match[2] || '').match(/^([pc])\/([\w-]+)$/) || [];
  if (part === 'p') {
    const row = await one(sql`SELECT p.*, c.name AS category FROM matienda_products p LEFT JOIN matienda_categories c ON c.id = p.category_id WHERE (p.link = ${link} OR p.id = ${link}) AND p.store_id = ${store.id} AND p.status = 'activo'`);
    if (row) {
      const product = productView(row);
      return productSeo(store, { ...product, price: store.show_prices ? product.price : null, compare_price: store.show_prices ? product.compare_price : 0 }, row.category || '');
    }
  }
  const categories = await openCategories(store.id);
  const category = part === 'c' ? categoryOf(categories, link) : null;
  if (category) return categorySeo(store, category, await query(sql`SELECT id, link, name FROM matienda_products WHERE store_id = ${store.id} AND category_id = ${category.id} AND status = 'activo' ORDER BY created_at DESC LIMIT 200`));
  // El carrito, un pedido o algo que ya no existe: se comparte con la cara de la tienda, sin salir en buscadores.
  return { ...shopSeo(store, categories), ...(match[2] ? { noindex: true } : null) };
}

/* ---------- Mapa del sitio: se arma solo con lo que hay publicado ---------- */

const REAL = sql`p.status = 'activo' AND p.id NOT LIKE 'demo-%'`;
const xml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const day = (value) => new Date(value).toISOString().slice(0, 10);

/** Un mapa por tienda. Solo tiendas con productos: una vacía no le sirve a un buscador. */
export async function shopsSitemap() {
  const rows = await query(sql`SELECT s.slug, GREATEST(s.updated_at, MAX(p.updated_at)) AS changed FROM matienda_stores s JOIN matienda_products p ON p.store_id = s.id AND ${REAL} WHERE s.published AND NOT s.inventory_only GROUP BY s.id ORDER BY s.created_at LIMIT 50000`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.map((row) => `  <sitemap><loc>${xml(absoluteUrl(`${storePath(row.slug)}/sitemap.xml`))}</loc><lastmod>${day(row.changed)}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`;
}

/** La portada de una tienda, sus categorías y todos sus productos, con sus fotos. */
export async function shopSitemap(slug) {
  const store = await openStore(slug);
  const [rows, categories] = await Promise.all([
    query(sql`SELECT id, link, name, images, category_id, updated_at FROM matienda_products p WHERE store_id = ${store.id} AND ${REAL} ORDER BY created_at DESC LIMIT 40000`),
    openCategories(store.id),
  ]);
  if (!rows.length) throw fail('Esta tienda todavía no tiene productos.', 404);
  const pics = (list) => list.filter(Boolean).map((src) => `<image:image><image:loc>${xml(src.startsWith('/') ? absoluteUrl(src) : src)}</image:loc></image:image>`).join('');
  const url = (path, changed, images = []) => `  <url><loc>${xml(absoluteUrl(path))}</loc><lastmod>${day(changed)}</lastmod>${pics(images)}</url>`;
  const newest = (list) => new Date(Math.max(...list.map((row) => new Date(row.updated_at))));
  const shelves = categories.map((item) => [item, rows.filter((row) => row.category_id === item.id)]).filter(([, list]) => list.length);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[url(storePath(store.slug), Math.max(new Date(store.updated_at), newest(rows)), [store.logo, store.cover]), ...shelves.map(([item, list]) => url(categoryPath(store.slug, item), newest(list))), ...rows.map((row) => url(productPath(store.slug, row), row.updated_at, readJson(row.images, [])))].join('\n')}\n</urlset>\n`;
}
