import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PERMISSIONS, askMessage, canMove, categoryOf, categoryPath, cleanCode, cleanWhatsapp, couponCode, couponValue, defaultPerks, discount, guessKind, inkOn, linkCategories, money, orderMessage, parsePermissions, productPath, shippingFor, showCode, sizeName, skuFrom, slugify, slugOk, stockState, toCents } from '../src/core/matienda.js';
import { COLUMNS, planSheet, sheetRows } from '../src/core/inventorySheet.js';
import { bucketsOf, priceFor, unitProfit } from '../src/core/profits.js';
import { COUNTRIES, prettyPhone, splitPhone } from '../src/core/countries.js';
import { insert, join, sql } from '../server/matienda/sql.js';
import { schemaStatements } from '../server/matienda/schema.js';
import { autoSeo, categorySeo, productSeo, shopKind, shopSeo } from '../src/core/matiendaSeo.js';
import { cartLines, findProducts } from '../src/pages/matienda/shop/shop.js';

const textOf = (query) => String(query.text ?? query);

test('los precios escritos a mano quedan en centavos', () => {
  assert.equal(toCents('45.900'), 4590000);
  assert.equal(toCents('$ 1.250.000'), 125000000);
  assert.equal(toCents('45,90', 'USD'), 4590);
  assert.equal(toCents('1,250.50', 'USD'), 125050);
  assert.equal(toCents(45900), 4590000);
  for (const bad of ['', 'gratis', '-5', null]) assert.equal(toCents(bad), null);
  assert.equal(money(4590000), '$ 45.900');
});

test('descuento, envío y existencias', () => {
  assert.equal(discount(7500, 10000), 25);
  assert.equal(discount(10000, 7500), 0);
  const store = { shipping_fee: 1200000, free_shipping_from: 15000000 };
  assert.equal(shippingFor(store, 5000000, 'envio'), 1200000);
  assert.equal(shippingFor(store, 15000000, 'envio'), 0);
  assert.equal(shippingFor(store, 5000000, 'recoger'), 0);
  assert.equal(stockState({ track_stock: true, stock: 0, low_stock: 5 }), 'agotado');
  assert.equal(stockState({ track_stock: true, stock: 5, low_stock: 5 }), 'bajo');
  assert.equal(stockState({ track_stock: false, stock: 0 }), 'libre');
});

test('enlaces, WhatsApp, permisos y estados', () => {
  assert.equal(slugify('Peluquería Ñandú & Co.'), 'peluqueria-nandu-co');
  assert.equal(slugOk('admin'), false);
  assert.equal(cleanWhatsapp('300 123 4567'), '573001234567');
  assert.equal(cleanWhatsapp('+52 55 1234 5678'), '525512345678');
  assert.equal(cleanWhatsapp('123'), '');
  assert.equal(cleanWhatsapp('+5730012345'), '');
  assert.equal(cleanWhatsapp('+50688887777'), '50688887777');
  assert.deepEqual(splitPhone('573001234567'), { iso: 'CO', number: '3001234567' });
  assert.deepEqual(splitPhone('+18095551234'), { iso: 'DO', number: '8095551234' });
  assert.equal(splitPhone('593987654321').iso, 'EC');
  assert.equal(prettyPhone('573001234567'), '+57 300 123 4567');
  // Ningún código puede ser el comienzo de otro: así se salta al número sin equivocarse.
  const dials = [...new Set(COUNTRIES.map((item) => item.dial))];
  assert.ok(dials.every((a) => dials.every((b) => a === b || !b.startsWith(a))));
  assert.deepEqual(parsePermissions('equipo,productos,inventado'), ['productos', 'equipo']);
  assert.equal(ALL_PERMISSIONS.length, 10);
  assert.equal(canMove('nuevo', 'confirmado'), true);
  assert.equal(canMove('entregado', 'nuevo'), false);
  assert.equal(inkOn('#ffff00'), '#111111');
  assert.equal(inkOn('#cf4500'), '#ffffff');
});

test('el SQL escapa todo lo que viene de afuera', () => {
  const evil = "x'); DROP TABLE matienda_stores; --";
  assert.ok(textOf(sql`SELECT ${evil}`).includes("x''); DROP"));
  assert.ok(textOf(sql`SELECT ${null}, ${true}, ${5}`).includes('NULL'));
  assert.ok(textOf(insert('matienda_orders', { id: "a'b" })).includes("a''b"));
  assert.ok(textOf(join([sql`a = ${"o'k"}`, sql`b = ${2}`], ' AND ')).includes("o''k"));
});

test('el esquema se puede correr varias veces', () => {
  const list = schemaStatements();
  assert.ok(list.length >= 14);
  // O solo crea lo que falta, o solo llena lo que está vacío.
  for (const statement of list) assert.match(statement, /IF NOT EXISTS|ON CONFLICT .* DO NOTHING$|^\s*(?:--.*\n\s*)*UPDATE .* WHERE .*\w+ = ''/i);
});

test('el carrito se ajusta a lo que hay hoy', () => {
  const products = [
    { id: 'a', price: 1000, stock: 3, track_stock: true, images: ['x'], variants: [] },
    { id: 'b', price: 2000, stock: 9, track_stock: true, images: [], variants: [{ id: 'v', price: 2500, stock: 0 }, { id: 'w', price: null, stock: 4 }] },
  ];
  const lines = cartLines([{ product_id: 'a', quantity: 8 }, { product_id: 'b', variant_id: 'v', quantity: 1 }, { product_id: 'b', variant_id: 'w', quantity: 2 }, { product_id: 'ido', quantity: 1 }], products, 99);
  assert.deepEqual(lines.map((line) => [line.product.id, line.quantity, line.price]), [['a', 3, 1000], ['b', 2, 2000]]);
});

test('reconoce el tipo por el nombre y solo la ropa pide talla', () => {
  assert.equal(guessKind('Camiseta oversize'), 'ropa');
  assert.equal(guessKind('Audífonos inalámbricos'), 'tecnologia');
  assert.equal(guessKind('Algo raro'), '');
  assert.equal(sizeName({ kind: 'ropa' }), 'Talla');
  assert.notEqual(sizeName({ kind: 'tecnologia' }), 'Talla');
  assert.equal(sizeName({ kind: 'ropa', size_name: 'Medida' }), 'Medida');
});
test('arma el código con el nombre', () => {
  assert.equal(skuFrom('Soporte para reloj', 7), 'SOP-REL-007');
  assert.equal(skuFrom('', 1), '001');
});
test('un cupón nunca descuenta más de lo que se paga', () => {
  assert.equal(couponCode(' navidad-10 '), 'NAVIDAD10');
  assert.equal(couponValue({ kind: 'porcentaje', amount: 10 }, 5000000, 0), 500000);
  assert.equal(couponValue({ kind: 'valor', amount: 9000000 }, 5000000, 800000), 5000000);
  assert.equal(couponValue({ kind: 'envio' }, 5000000, 800000), 800000);
  assert.equal(couponValue(null, 5000000, 0), 0);
});

test('el envío es gratis solo si la tienda lo dice', () => {
  assert.equal(shippingFor({ shipping_fee: 1200000, shipping_free: true }, 100, 'envio'), 0);
  const perks = defaultPerks({ mode: 'venta', whatsapp: '573001234567', pickup_on: true, address: 'Calle 1', delivery_on: true, shipping_fee: 0, methods: [] });
  assert.equal(perks.length, 4);
  assert.ok(perks.every((item) => !/gratis/i.test(item.text)));
});

test('código del pedido y buscador', () => {
  assert.equal(cleanCode(' 7k4p-9xq2 '), '7K4P9XQ2');
  assert.equal(showCode('7K4P9XQ2'), '7K4P-9XQ2');
  const list = [{ id: 'a', name: 'Audífonos de diadema', brand: 'Beats', sku: 'AUD-1', category_id: 'c' }, { id: 'b', name: 'Sofá', brand: '', sku: '', category_id: null }];
  assert.deepEqual(findProducts(list, [{ id: 'c', name: 'Audio' }], 'diadema AUDIFONOS').map((item) => item.id), ['a']);
  assert.deepEqual(findProducts(list, [], '  ').length, 2);
});

test('SEO de un producto: precio solo si se muestra, muestras fuera de buscadores', () => {
  const store = { slug: 'luna', name: 'Luna', currency: 'COP' };
  const product = { id: 'p1', name: 'Taza', price: 4590000, images: ['/api/matienda/img/a.webp'], track_stock: true, stock: 0 };
  const seo = productSeo(store, product);
  assert.match(seo.image, /^\/api\/matienda\/public\/og\/luna\/p1\.jpg/);
  assert.match(seo.jsonLd['@graph'][0].offers.availability, /OutOfStock/);
  assert.equal(seo.noindex, undefined);
  assert.equal(productSeo(store, { ...product, price: null }).jsonLd['@graph'][0].offers, undefined);
  assert.equal(productSeo(store, { ...product, id: 'demo-245d9e57-1' }).noindex, true);
});

test('enlace del producto y mensaje de WhatsApp', () => {
  assert.equal(productPath('luna', { id: 'x1', link: 'cargador-usb-c' }), '/t/luna/p/cargador-usb-c');
  assert.equal(productPath('luna', { id: 'x1', link: '' }), '/t/luna/p/x1');
  assert.equal(productPath('luna', 'x1'), '/t/luna/p/x1');
  const text = askMessage({ name: 'Luna', currency: 'COP' }, { name: 'Taza' }, { url: 'https://a.co/t' });
  assert.equal(text, 'Hola, Luna. Me interesa este producto:\n\n*Taza*\n\n¿Está disponible?\n\nhttps://a.co/t');
  const full = askMessage({ name: 'Luna', currency: 'COP' }, { name: 'Taza' }, { price: 4500000, url: 'u' }).replace(/\u00a0/g, ' ');
  assert.match(full, /\*Taza\*\nPrecio: \$ ?45\.000\n\n¿Está/);
  const order = { kind: 'pedido', code: '7K4P9XQ2', total: 0, items: [{ quantity: 2, name: 'Taza', variant: 'Azul' }] };
  assert.equal(orderMessage('Hola.', order, 'COP', 'u'), 'Hola.\n\n*Pedido 7K4P-9XQ2*\n2 × Taza (Azul)\n\nu');
});

test('el Excel del inventario vuelve sin cambios y respeta lo que se vendió mientras tanto', () => {
  const item = { id: 'a', name: 'Jarra', sku: 'JAR-1', barcode: '', supplier: '', place: '', price: 2000000, cost: 0, stock: 10, low_stock: 5, track_stock: true, variants: [] };
  const grid = () => [['Inventario'], COLUMNS.map(([, title]) => title), ...sheetRows([item]).map((row) => COLUMNS.map(([key]) => row[key]))];
  const col = (key) => COLUMNS.findIndex(([name]) => name === key);
  assert.deepEqual(planSheet(grid(), [item]), { changes: [], created: [], problems: [], same: 1 });
  const edited = grid();
  edited[2][col('units')] = 15;
  // Se vendieron 3 después de descargar: 7 + 5.
  const [change] = planSheet(edited, [{ ...item, stock: 7 }]).changes;
  assert.deepEqual([change.from, change.delta], [7, 5]);
});

test('subir inventario crea lo nuevo y avisa lo que no se entiende', () => {
  const plan = planSheet([['Artículo', 'Cantidad', 'Precio de venta', 'Color'], ['Gorra', 3, '25.000', 'Azul'], ['Gorra', '1.200', 25000, 'Rojo'], ['Vaso', 'muchos', 1000, null], ['Total', 99, null, null]], []);
  assert.equal(plan.created.length, 1);
  assert.deepEqual(plan.created[0].variants.map((row) => [row.color, row.stock, row.price]), [['Azul', 3, null], ['Rojo', 1200, null]]);
  assert.equal(plan.created[0].price, 2500000);
  assert.deepEqual(plan.problems.map((row) => row.row), [4]);
  assert.ok(planSheet([['a', 'b'], [1, 2]], []).error);
});

test('cada producto cae en su grupo según lo que deja', () => {
  assert.deepEqual([[100, 0], [0, 50], [100, 120], [100, 100], [100, 90], [100, 85], [100, 40]].map(([price, cost]) => unitProfit(price, cost).group), ['sin', '', 'pierde', 'nada', 'poco', 'bien', 'bien']);
  const price = priceFor(1234500);
  assert.equal(price % 10000, 0);
  assert.ok(unitProfit(price, 1234500).margin >= 25);
});

test('las barras de ganancias cubren todo el periodo sin perder ventas', () => {
  const sale = (day) => ({ day, orders: 1, sales: 100, costed: 100, cost: 40 });
  assert.equal(bucketsOf([], '2026-12-25').bars.length, 7);
  const weeks = bucketsOf([sale('2026-10-01'), sale('2026-12-25')], '2026-12-25', 90);
  assert.equal(weeks.by, 'semana');
  assert.equal(weeks.bars.reduce((sum, bar) => sum + bar.profit, 0), 120);
  const months = bucketsOf([sale('2025-11-30'), sale('2026-12-01')], '2026-12-25');
  assert.deepEqual([months.by, months.bars.length, months.bars[0].profit, months.bars.at(-1).to], ['mes', 14, 60, '2026-12-25']);
});

test('SEO de la tienda: se arma solo, no usa la frase corta y respeta el texto del dueño', () => {
  const store = { slug: 'luna', name: 'Luna', tagline: 'Desarrollo de software', mode: 'venta', trade: 'ropa', currency: 'COP', delivery_on: true, pickup_on: false };
  const seo = shopSeo(store, [{ name: 'Buzos' }, { name: 'Zapatos' }]);
  assert.equal(seo.title, 'Luna · Tienda de ropa en línea');
  assert.match(seo.description, /^Compra en Luna: buzos y zapatos\./);
  assert.doesNotMatch(seo.title + seo.description, /software/);
  assert.match(seo.image, /^\/api\/matienda\/public\/og\/luna\.jpg\?v=/, 'hay tarjeta aunque no tenga logo ni portada');
  assert.equal(shopKind({ mode: 'catalogo' }), 'Catálogo en línea');
  assert.ok(autoSeo({ ...store, name: 'N'.repeat(60) }, Array.from({ length: 9 }, () => ({ name: 'Categoría larga' }))).description.length <= 158);
  const mine = shopSeo({ ...store, seo_title: 'Ropa Luna', seo_text: 'Hecha en Cali' }, []);
  assert.deepEqual([mine.title, mine.description], ['Ropa Luna', 'Hecha en Cali']);
});

test('página y SEO de cada categoría', () => {
  const [a, b] = linkCategories([{ id: 'x1', name: 'Niños y niñas' }, { id: 'x2', name: 'Ninos y ninas' }]);
  assert.equal(categoryPath('luna', a), '/t/luna/c/ninos-y-ninas');
  assert.equal(categoryPath('luna', b), '/t/luna/c/x2');
  assert.equal(categoryOf([a, b], 'ninos-y-ninas').id, 'x1');
  assert.equal(categoryOf([a, b], 'nada'), null);
  const store = { slug: 'luna', name: 'Luna', mode: 'venta', currency: 'COP' };
  const seo = categorySeo(store, a, [{ id: 'p1', link: 'buzo', name: 'Buzo' }]);
  assert.equal(seo.title, 'Niños y niñas | Luna');
  assert.equal(seo.noindex, undefined);
  assert.equal(categorySeo(store, a, [{ id: 'demo-1', name: 'Muestra' }]).noindex, true);
});
