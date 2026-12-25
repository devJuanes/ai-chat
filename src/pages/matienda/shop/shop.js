import { createContext, useContext } from 'react';
import { defaultPerks, discount, freeShipping, inkOn, isOffer, money, stockState } from '../../../core/matienda.js';

export const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

/** Color de la tienda para fondos, y uno que siempre se lee como texto sobre blanco. */
export const shopColors = (color) => {
  const white = inkOn(color) === '#ffffff';
  // --shop-far: hacia dónde se oscurece (o aclara) el fondo sin que el texto deje de leerse.
  return { '--shop': color, '--shop-ink': inkOn(color), '--shop-text': white ? color : '#191918', '--shop-far': white ? '#000000' : '#ffffff' };
};

export function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* navegación privada: el carrito dura lo que dure la página */ }
}
const formKey = (slug) => `matienda_datos_${slug}`;
/** Lo escrito al comprar, mientras el cliente va a pagar y vuelve. Vive solo en esta pestaña. */
export function readForm(slug) {
  try { return JSON.parse(sessionStorage.getItem(formKey(slug))) || {}; } catch { return {}; }
}
export function keepForm(slug, value) {
  try { sessionStorage.setItem(formKey(slug), JSON.stringify(value)); } catch { /* navegación privada: tocaría escribirlo otra vez */ }
}
export function dropForm(slug) {
  try { sessionStorage.removeItem(formKey(slug)); } catch { /* no había nada */ }
}
const buysKey = (slug) => `matienda_compras_${slug}`;
/** Pedidos que se hicieron o se abrieron en este navegador, el más nuevo primero. */
export function myOrders(slug) {
  const last = readLocal(`matienda_pedido_${slug}`, '');
  const list = readLocal(buysKey(slug), []);
  return [...new Set([...(Array.isArray(list) ? list : []), last].filter((item) => typeof item === 'string' && item))].slice(0, 40);
}
export const keepOrder = (slug, token) => writeLocal(buysKey(slug), [token, ...myOrders(slug).filter((item) => item !== token)].slice(0, 40));

export const variantName = (variant) => (variant ? [variant.color, variant.size].filter(Boolean).join(', ') : '');

/** Une lo guardado en el carrito con los productos de hoy: precio, foto y cuántos se pueden pedir. */
export function cartLines(cart, products, max) {
  return cart.flatMap((item) => {
    const product = products.find((row) => row.id === item.product_id);
    const variant = product?.variants.find((row) => row.id === item.variant_id) || null;
    if (!product || (product.variants.length && !variant)) return [];
    const stock = variant ? variant.stock : product.stock;
    const limit = product.track_stock ? Math.min(stock, max) : max;
    if (limit < 1) return [];
    return [{ key: `${item.product_id}|${item.variant_id || ''}`, product, variant, limit, quantity: Math.min(item.quantity, limit), price: variant?.price ?? product.price, image: variant?.image || product.images[0] }];
  });
}

const COUNT = new Intl.NumberFormat('es-CO');
/** 1.240 → "1,2 mil". */
export const many = (value) => (value < 1000 ? COUNT.format(value) : `${COUNT.format(Math.floor(value / 100) / 10)} mil`);
export const units = (product) => (product.track_stock ? product.stock : Infinity);
const alive = (product) => stockState(product) !== 'agotado';
/** Precio más bajo de un producto con variantes, y si cambia entre ellas. */
export function priceFrom(product) {
  const prices = product.variants.map((item) => item.price ?? product.price);
  if (!prices.length || product.price === null) return { price: product.price, varies: false };
  return { price: Math.min(...prices), varies: new Set(prices).size > 1 };
}
export const offersOf = (products) => products.filter((item) => isOffer(item) && alive(item)).toSorted((a, b) => discount(b.price, b.compare_price) - discount(a.price, a.compare_price));
export const topOf = (products) => products.filter((item) => item.sold > 0 && alive(item)).toSorted((a, b) => b.sold - a.sold);
/** Envío gratis de verdad: si la tienda lo ofrece, o si este producto solo ya llega al mínimo. */
export const shipsFree = (store, price) => store.mode === 'venta' && store.delivery_on && price !== null && freeShipping(store, price);

/** Avisos de la franja de arriba: los que escribió la tienda o, si no ha tocado nada, los automáticos. */
export const perksOf = (store) => store.perks ?? defaultPerks(store);

const plain = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Busca por nombre, marca, código o categoría, sin importar tildes ni el orden de las palabras. */
export function findProducts(products, categories, text) {
  const words = plain(text).split(/\s+/).filter(Boolean);
  if (!words.length) return products;
  const names = new Map(categories.map((item) => [item.id, item.name]));
  const found = products.filter((item) => { const all = plain(`${item.name} ${item.brand} ${item.sku} ${names.get(item.category_id) || ''}`); return words.every((word) => all.includes(word)); });
  // Primero los que lo dicen en el nombre; después los que coinciden por marca o categoría.
  const named = (item) => { const name = plain(item.name); return words.every((word) => name.includes(word)) ? 0 : 1; };
  return found.toSorted((a, b) => named(a) - named(b));
}

/** Lo que pasa en el carrusel: la portada, los banners de la tienda y, si no ha hecho ninguno, unos que se arman solos con sus productos. */
export function slidesOf(store, products) {
  const cover = store.cover ? [{ id: 'portada', kind: 'foto', image: store.cover, alt: `Portada de ${store.name}` }] : [];
  if (store.banners.length) return [...cover, ...store.banners];
  const pictured = products.filter((item) => item.images[0]);
  const offers = offersOf(pictured); const top = topOf(pictured);
  const own = (id, theme, title, text, button, link, show) => ({ id, kind: 'diseno', theme, title, text, button, link, show });
  return [
    ...(cover.length ? cover : [own('tienda', 'tienda', store.name, store.tagline, '', '', pictured.slice(0, 3))]),
    offers.length ? own('ofertas', 'fuego', offers.length > 1 ? `Hasta ${discount(offers[0].price, offers[0].compare_price)}% menos` : `${discount(offers[0].price, offers[0].compare_price)}% menos`, 'Precios rebajados en productos elegidos', 'Ver ofertas', 'ofertas', offers.slice(0, 3)) : null,
    top.length > 2 ? own('vendidos', 'uva', 'Lo que todos piden', 'Los más vendidos de la tienda', 'Ver los más vendidos', 'vendidos', top.slice(0, 3)) : null,
    store.mode === 'venta' && store.delivery_on && !store.shipping_free && store.free_shipping_from ? own('envio', 'menta', `Envío gratis desde ${money(store.free_shipping_from, store.currency)}`, 'Arma tu pedido y te lo llevamos', '', '', pictured.slice(-2)) : null,
  ].filter(Boolean);
}
