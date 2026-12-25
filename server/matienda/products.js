import { newId } from '../db.js';
import { GENDERS, KINDS, PRODUCT_STATUS, colorOk, skuFrom, slugify, toCents } from '../../src/core/matienda.js';
import { assign, fail, insert, insertAll, isDuplicate, join, one, query, sql } from './sql.js';
import { log } from './activity.js';
import { tell } from './live.js';
import { options, remember } from './options.js';
import { image, int, line, omit, oneOf, readJson, text } from './util.js';

const MAX_PRODUCTS = 1000;
const MAX_IMAGES = 8;
const MAX_VARIANTS = 80;
const PAGE = 24;
const MAX_STOCK = 1_000_000;

export const productView = (row) => ({
  ...row,
  price: Number(row.price),
  compare_price: Number(row.compare_price),
  cost: Number(row.cost || 0),
  specs: readJson(row.specs, []),
  rating_avg: Number(row.rating_avg),
  images: readJson(row.images, []),
});
export const variantView = (row) => ({ ...row, price: row.price === null ? null : Number(row.price) });
export const variantName = (variant) => [variant?.color, variant?.size].filter(Boolean).join(', ');

const STOCK_FILTER = {
  hay: sql`(NOT track_stock OR stock > low_stock)`,
  bajo: sql`(track_stock AND stock > 0 AND stock <= low_stock)`,
  agotado: sql`(track_stock AND stock = 0)`,
};
const SORTS = {
  nuevos: sql`created_at DESC`, nombre: sql`LOWER(name)`, precio: sql`price`, 'precio-mayor': sql`price DESC`,
  stock: sql`stock`, vistos: sql`views DESC`, vendidos: sql`sold DESC`,
};
const like = (value) => `%${line(value, 80).replace(/[\\%_]/g, '\\$&')}%`;

/** Los filtros de la lista, sin el de existencias. */
function filterOf(store, params) {
  const where = [sql`store_id = ${store.id}`];
  if (params.q) where.push(sql`(name ILIKE ${like(params.q)} OR sku ILIKE ${like(params.q)} OR brand ILIKE ${like(params.q)} OR barcode = ${line(params.q, 60)} OR supplier ILIKE ${like(params.q)})`);
  // Sin filtro no se muestran los archivados.
  where.push(Object.hasOwn(PRODUCT_STATUS, String(params.status)) ? sql`status = ${params.status}` : sql`status <> 'archivado'`);
  if (params.category) where.push(params.category === 'ninguna' ? sql`category_id IS NULL` : sql`category_id = ${String(params.category)}`);
  if (params.gender) where.push(sql`gender = ${String(params.gender)}`);
  if (params.brand) where.push(sql`brand = ${String(params.brand)}`);
  if (params.offer === '1') where.push(sql`compare_price > price`);
  return join(where, ' AND ');
}
const stockOf = (params) => (Object.hasOwn(STOCK_FILTER, String(params.stock)) ? sql`AND ${STOCK_FILTER[params.stock]}` : sql``);

export async function listProducts({ store }, params) {
  const base = filterOf(store, params);
  const stock = stockOf(params);
  const page = int(params.page, 1, 1000);
  const [counts, rows] = await Promise.all([one(sql`SELECT COUNT(*) AS todos, COUNT(*) FILTER (WHERE ${STOCK_FILTER.hay}) AS hay, COUNT(*) FILTER (WHERE ${STOCK_FILTER.bajo}) AS bajo, COUNT(*) FILTER (WHERE ${STOCK_FILTER.agotado}) AS agotado FROM matienda_products WHERE ${base}`),
    query(sql`SELECT * FROM matienda_products WHERE ${base} ${stock} ORDER BY ${SORTS[params.sort] || SORTS.nuevos}, id LIMIT ${PAGE + 1} OFFSET ${(page - 1) * PAGE}`)]);
  return {
    items: rows.slice(0, PAGE).map(productView), more: rows.length > PAGE, page,
    counts: Object.fromEntries(Object.entries(counts).map(([name, value]) => [name, Number(value)])),
  };
}

/** Todos los publicados, solo con lo que necesita un banner. */
export async function showcase({ store }) {
  const rows = await query(sql`SELECT id, name, images, price, compare_price FROM matienda_products WHERE store_id = ${store.id} AND status = 'activo' ORDER BY sold DESC, created_at DESC LIMIT 1000`);
  return { items: rows.map((row) => ({ id: row.id, name: row.name, images: readJson(row.images, []).slice(0, 1), price: Number(row.price), compare_price: Number(row.compare_price) })) };
}

export async function productMeta({ store }) {
  const [categories, brands, count, saved, used] = await Promise.all([
    query(sql`SELECT c.id, c.name, COUNT(p.id) AS products FROM matienda_categories c LEFT JOIN matienda_products p ON p.category_id = c.id WHERE c.store_id = ${store.id} GROUP BY c.id, c.name, c.position ORDER BY c.position, LOWER(c.name)`),
    query(sql`SELECT DISTINCT brand FROM matienda_products WHERE store_id = ${store.id} AND brand <> '' ORDER BY brand LIMIT 100`),
    one(sql`SELECT COUNT(*) AS n FROM matienda_products WHERE store_id = ${store.id}`),
    options(store.id),
    query(sql`SELECT DISTINCT status, gender FROM matienda_products WHERE store_id = ${store.id}`),
  ]);
  return { statuses: [...new Set(used.map((row) => row.status))], genders: [...new Set(used.map((row) => row.gender).filter(Boolean))], categories: categories.map((row) => ({ ...row, products: Number(row.products) })), brands: brands.map((row) => row.brand), saved, next: Number(count.n) + 1 };
}

async function findProduct(store, id) {
  const row = await one(sql`SELECT * FROM matienda_products WHERE id = ${id} AND store_id = ${store.id}`);
  if (!row) throw fail('Ese producto ya no existe.', 404);
  return row;
}
const variantsOf = (productId) => query(sql`SELECT id, color, color_hex, size, price, stock, image, position FROM matienda_variants WHERE product_id = ${productId} ORDER BY position`);

export async function getProduct({ store }, id) {
  const [row, variants] = await Promise.all([findProduct(store, id), variantsOf(id)]);
  return { ...productView(row), variants: variants.map(variantView) };
}

/** Revisa lo que llega del formulario. */
async function readProduct(store, body, had = []) {
  const price = toCents(body.price === '' || body.price == null ? 0 : body.price, store.currency);
  const compare = body.compare_price === '' || body.compare_price == null ? 0 : toCents(body.compare_price, store.currency);
  const name = line(body.name, 120);
  if (name.length < 2) throw fail('Escribe el nombre del producto.');
  if (price === null || compare === null) throw fail('Revisa el precio.');
  if (compare && compare <= price) throw fail('El precio con descuento debe ser menor que el precio normal.');
  const cost = body.cost === '' || body.cost == null ? 0 : toCents(body.cost, store.currency);
  if (cost === null) throw fail('Revisa el costo.');
  let category = null;
  if (body.category_id) {
    category = (await one(sql`SELECT id FROM matienda_categories WHERE id = ${String(body.category_id)} AND store_id = ${store.id}`))?.id || null;
  }
  const row = {
    name, price, compare_price: compare, category_id: category,
    sku: line(body.sku, 40), brand: line(body.brand, 60),
    description: text(body.description, 4000), materials: text(body.materials, 1500), care: text(body.care, 1500),
    gender: oneOf(body.gender, GENDERS, ''), badge: line(body.badge, 24),
    kind: oneOf(body.kind, KINDS, ''), size_name: line(body.size_name, 24),
    specs: JSON.stringify((Array.isArray(body.specs) ? body.specs : []).map((item) => [line(item?.[0], 40), line(item?.[1], 160)]).filter(([key, value]) => key && value).slice(0, 20)),
    cost, supplier: line(body.supplier, 60), place: line(body.place, 60), barcode: line(body.barcode, 60),
    status: oneOf(body.status, PRODUCT_STATUS, 'activo'),
    track_stock: body.track_stock !== false,
    low_stock: int(body.low_stock, 0, 10000, 5),
    images: JSON.stringify((Array.isArray(body.images) ? body.images : []).map((src) => (had.includes(src) ? src : image(src))).filter(Boolean).slice(0, MAX_IMAGES)),
  };
  const variants = [];
  for (const item of Array.isArray(body.variants) ? body.variants : []) {
    const variant = { color: line(item?.color, 40), size: line(item?.size, 20) };
    if (!variant.color && !variant.size) continue;
    if (variants.some((other) => other.color === variant.color && other.size === variant.size)) continue;
    const own = item.price === '' || item.price == null ? null : toCents(item.price, store.currency);
    if (own === null && item.price !== '' && item.price != null) throw fail(`Revisa el precio de ${variantName(variant)}.`);
    variants.push({ ...variant, id: String(item.id || ''), color_hex: colorOk(item.color_hex) ? item.color_hex : '', price: own, stock: int(item.stock, 0, MAX_STOCK, 0), image: image(item.image) });
  }
  if (variants.length > MAX_VARIANTS) throw fail(`Son demasiadas combinaciones. El máximo es ${MAX_VARIANTS}.`);
  return { row, variants };
}

export const syncStock = (productId) => query(sql`UPDATE matienda_products p SET stock = v.total FROM (SELECT COALESCE(SUM(stock), 0) AS total, COUNT(*) AS n FROM matienda_variants WHERE product_id = ${productId}) v WHERE p.id = ${productId} AND v.n > 0`);

const logMove = (move) => query(insert('matienda_stock_moves', { id: newId(), ...move }));
const linkTo = (id) => `/matienda/productos?ver=${id}`;

/** Guarda lo que se escribió en el producto para sugerirlo en el próximo. */
const lessons = (row, variants) => [
  ['marca', row.brand], ['etiqueta', row.badge], ['proveedor', row.supplier], ['lugar', row.place],
  ...row.materials.split(/[,\n]/).filter((item) => item.trim().length <= 40).map((item) => ['material', item]),
  ...readJson(row.specs, []).map(([name]) => ['dato', name]),
  ...variants.flatMap((item) => [['color', item.color, item.color_hex], ['talla', item.size, row.kind]]),
];
const learn = (store, row, variants) => remember(store.id, lessons(row, variants));

/** Código libre a partir del nombre. */
async function freeSku(store, name) {
  const count = await one(sql`SELECT COUNT(*) AS n FROM matienda_products WHERE store_id = ${store.id}`);
  for (let turn = 1; turn < 30; turn += 1) {
    const sku = skuFrom(name, Number(count.n) + turn);
    if (!await one(sql`SELECT id FROM matienda_products WHERE store_id = ${store.id} AND sku = ${sku} LIMIT 1`)) return sku;
  }
  return skuFrom(name, Date.now() % 1e6);
}

/** Enlace libre con el nombre del producto. Si ya hay otro igual, lleva un número. */
async function freeLink(store, name, id = '') {
  const base = slugify(name, 60) || 'producto';
  const taken = new Set((await query(sql`SELECT link FROM matienda_products WHERE store_id = ${store.id} AND id <> ${id} AND link LIKE ${`${base}%`}`)).map((row) => row.link));
  if (!taken.has(base)) return base;
  for (let turn = 2; turn < 100; turn += 1) if (!taken.has(`${base}-${turn}`)) return `${base}-${turn}`;
  return `${base}-${newId().slice(0, 6)}`;
}

export async function createProduct(ctx, body) {
  const { store, member } = ctx;
  const count = await one(sql`SELECT COUNT(*) AS n FROM matienda_products WHERE store_id = ${store.id}`);
  if (Number(count.n) >= MAX_PRODUCTS) throw fail(`Llegaste al máximo de ${MAX_PRODUCTS} productos.`);
  const { row, variants } = await readProduct(store, body);
  if (body.sku_auto === true) row.sku = await freeSku(store, row.name);
  const id = newId();
  const stock = variants.length ? variants.reduce((sum, item) => sum + item.stock, 0) : int(body.stock, 0, MAX_STOCK, 0);
  const add = async (link) => query(insert('matienda_products', { id, store_id: store.id, ...row, link, stock }));
  // Dos iguales al mismo tiempo: el segundo toma otro enlace.
  try { await add(await freeLink(store, row.name)); } catch (err) { if (!isDuplicate(err)) throw err; await add(`${slugify(row.name, 60) || 'producto'}-${id.slice(0, 6)}`); }
  try {
    if (variants.length) await query(insertAll('matienda_variants', variants.map((variant, position) => ({ ...variant, id: newId(), store_id: store.id, product_id: id, position }))));
  } catch (err) {
    await query(sql`DELETE FROM matienda_products WHERE id = ${id}`);
    throw err;
  }
  await Promise.all([
    stock ? logMove({ store_id: store.id, product_id: id, label: row.name, delta: stock, reason: 'Existencias iniciales', user_name: member.name }) : null,
    learn(store, row, variants),
  ]);
  log(ctx, 'producto', `Creó ${row.name}`, linkTo(id));
  tell(store.id, 'productos', { id });
  return getProduct(ctx, id);
}

/**
 * Guarda la ficha. Las existencias de lo que ya existe no se tocan aquí (pudo venderse algo mientras se editaba):
 * se cambian en Inventario. Las combinaciones nuevas sí entran con las suyas.
 */
export async function updateProduct(ctx, id, body) {
  const { store, member } = ctx;
  const [before, old] = await Promise.all([findProduct(store, id), variantsOf(id)]);
  const { row, variants } = await readProduct(store, body, readJson(before.images, []));
  if (body.sku_auto === true && !row.sku) row.sku = await freeSku(store, row.name);
  // Mientras es borrador el enlace sigue al nombre. Ya publicado no cambia, para no dañar lo que se compartió.
  if (before.status === 'borrador' && before.name !== row.name) row.link = await freeLink(store, row.name, id);
  await query(sql`UPDATE matienda_products SET ${assign(row)}, updated_at = NOW() WHERE id = ${id}`);
  const kept = new Set();
  const match = (item) => old.find((other) => other.id === item.id) || old.find((other) => other.color === item.color && other.size === item.size);
  const plan = variants.map((item) => {
    const same = match(item);
    const found = same && !kept.has(same.id) ? same : null;
    if (found) kept.add(found.id);
    return { item, found };
  });
  const gone = old.filter((item) => !kept.has(item.id));
  if (gone.length) await query(sql`DELETE FROM matienda_variants WHERE id IN (${join(gone.map((item) => item.id))})`);
  const rows = plan.map(({ item, found }, position) => ({ found, data: { ...omit(item, 'id', 'stock'), position }, stock: item.stock }));
  // Solo se escribe lo que cambió.
  const now = (found) => ({ ...found, price: found.price === null ? null : Number(found.price), position: Number(found.position) });
  await Promise.all(rows.filter(({ found, data }) => found && Object.entries(data).some(([key, value]) => now(found)[key] !== value))
    .map(({ found, data }) => query(sql`UPDATE matienda_variants SET ${assign(data)} WHERE id = ${found.id}`)));
  const fresh = rows.filter(({ found }) => !found).map(({ data, stock }) => ({ id: newId(), store_id: store.id, product_id: id, stock, ...data }));
  if (fresh.length) {
    await query(insertAll('matienda_variants', fresh));
    const moves = fresh.filter((item) => item.stock).map((item) => ({ id: newId(), store_id: store.id, product_id: id, variant_id: item.id, label: `${row.name} (${variantName(item)})`, delta: item.stock, reason: 'Existencias iniciales', user_name: member.name }));
    if (moves.length) await query(insertAll('matienda_stock_moves', moves));
  }
  if (variants.length) await syncStock(id);
  // Sin combinaciones, las unidades que tenían dejan de existir: se empieza de cero.
  else if (old.length) await query(sql`UPDATE matienda_products SET stock = 0 WHERE id = ${id}`);
  const after = await getProduct(ctx, id);
  if (old.length && after.stock !== before.stock && gone.length) {
    const lost = gone.reduce((sum, item) => sum + Number(item.stock), 0);
    if (lost) await logMove({ store_id: store.id, product_id: id, label: row.name, delta: -lost, reason: 'Se quitaron combinaciones', user_name: member.name });
  }
  learn(store, row, variants);
  const priced = Number(before.price) !== row.price || Number(before.compare_price) !== row.compare_price;
  log(ctx, 'producto', before.status !== row.status ? `Dejó ${row.name} en ${PRODUCT_STATUS[row.status].toLowerCase()}` : priced ? `Cambió el precio de ${row.name}` : `Editó ${row.name}`, linkTo(id));
  tell(store.id, 'productos', { id });
  return after;
}

/** Publicar, esconder o archivar, sin tocar lo demás. */
export async function setStatus(ctx, id, body) {
  const { store } = ctx;
  if (!Object.hasOwn(PRODUCT_STATUS, String(body.status))) throw fail('Elige un estado válido.');
  const row = await one(sql`UPDATE matienda_products SET status = ${String(body.status)}, updated_at = NOW() WHERE id = ${id} AND store_id = ${store.id} RETURNING name, status`);
  if (!row) throw fail('Ese producto ya no existe.', 404);
  log(ctx, 'producto', `Dejó ${row.name} en ${PRODUCT_STATUS[row.status].toLowerCase()}`, linkTo(id));
  tell(store.id, 'productos', { id });
  return { id, status: row.status };
}

/**
 * Cambia varios de una vez: los elegidos (`ids`) o todos los que cumplen los filtros (`filter`).
 * Con filtros llega también cuántos se vieron: si ya no son los mismos, no se toca nada.
 */
export async function bulkProducts(ctx, body) {
  const { store } = ctx;
  const action = oneOf(body.action, { activo: 1, borrador: 1, archivado: 1, categoria: 1, borrar: 1 }, '');
  if (!action) throw fail('Elige qué quieres hacer.');
  if (!ctx.can(action === 'borrar' ? 'borrar' : 'productos')) throw fail('No tienes permiso para esto. Pídeselo a quien administra la tienda.', 403);
  const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(String))].slice(0, MAX_PRODUCTS);
  const filter = body.filter && typeof body.filter === 'object' ? body.filter : null;
  if (!ids.length && !filter) throw fail('Elige al menos un producto.');
  const pick = filter ? sql`${filterOf(store, filter)} ${stockOf(filter)}` : sql`store_id = ${store.id} AND id IN (${join(ids)})`;
  let category = null;
  if (action === 'categoria' && body.category_id) {
    category = await one(sql`SELECT id, name FROM matienda_categories WHERE id = ${String(body.category_id)} AND store_id = ${store.id}`);
    if (!category) throw fail('Esa categoría ya no existe.', 404);
  }
  const found = await query(sql`SELECT id, name FROM matienda_products WHERE ${pick} LIMIT ${MAX_PRODUCTS}`);
  if (!found.length) throw fail('Esos productos ya no existen.', 404);
  if (filter && found.length !== Number(body.expect)) throw fail('Tus productos cambiaron mientras elegías. Revisa la lista e inténtalo de nuevo.', 409);
  const these = sql`store_id = ${store.id} AND id IN (${join(found.map((row) => row.id))})`;
  if (action === 'borrar') await query(sql`DELETE FROM matienda_products WHERE ${these}`);
  else if (action === 'categoria') await query(sql`UPDATE matienda_products SET category_id = ${category?.id || null}, updated_at = NOW() WHERE ${these}`);
  else await query(sql`UPDATE matienda_products SET status = ${action}, updated_at = NOW() WHERE ${these}`);
  const what = found.length === 1 ? found[0].name : `${found.length} productos`;
  log(ctx, 'producto', action === 'borrar' ? `Eliminó ${what}` : action === 'categoria' ? `Pasó ${what} a ${category?.name || 'sin categoría'}` : `Dejó ${what} en ${PRODUCT_STATUS[action].toLowerCase()}`);
  tell(store.id, 'productos');
  return { done: found.length };
}

export async function deleteProduct(ctx, id) {
  const { store } = ctx;
  const row = await findProduct(store, id);
  await query(sql`DELETE FROM matienda_products WHERE id = ${id}`);
  log(ctx, 'producto', `Eliminó ${row.name}`);
  tell(store.id, 'productos', { id });
  return { ok: true };
}

/** Suma o resta existencias. En una sola orden: dos personas a la vez no se pisan y nunca queda negativo. */
export async function moveStock(ctx, id, body) {
  const { store, member } = ctx;
  const [product, variants] = await Promise.all([findProduct(store, id), variantsOf(id)]);
  let delta = Math.trunc(Number(body.delta));
  // Conteo físico: se manda cuántas hay y aquí sale la diferencia.
  if (body.count !== undefined) {
    const now = variants.length ? variants.find((item) => item.id === body.variant_id)?.stock : product.stock;
    const count = Math.trunc(Number(body.count));
    if (now === undefined) throw fail('Elige cuál vas a contar.');
    if (!Number.isFinite(count) || count < 0) throw fail('Escribe cuántas unidades hay.');
    delta = count - Number(now);
    if (!delta) return getProduct(ctx, id);
    body.reason ||= 'Conteo físico';
  }
  if (!Number.isFinite(delta) || !delta || Math.abs(delta) > MAX_STOCK) throw fail('Escribe cuántas unidades entran o salen.');
  let variant = null;
  if (variants.length) {
    variant = variants.find((item) => item.id === body.variant_id);
    if (!variant) throw fail('Elige cuál opción.');
  }
  const done = variant
    ? await one(sql`UPDATE matienda_variants SET stock = stock + ${delta} WHERE id = ${variant.id} AND stock + ${delta} BETWEEN 0 AND ${MAX_STOCK} RETURNING stock`)
    : await one(sql`UPDATE matienda_products SET stock = stock + ${delta} WHERE id = ${id} AND stock + ${delta} BETWEEN 0 AND ${MAX_STOCK} RETURNING stock`);
  if (!done) throw fail('No hay tantas unidades para sacar.', 409);
  await Promise.all([variant ? syncStock(id) : null, logMove({
    store_id: store.id, product_id: id, variant_id: variant?.id || null, label: product.name + (variant ? ` (${variantName(variant)})` : ''),
    delta, reason: line(body.reason, 120) || (delta > 0 ? 'Entrada' : 'Salida'), user_name: member.name,
  })]);
  log(ctx, 'inventario', `${delta > 0 ? 'Sumó' : 'Sacó'} ${Math.abs(delta)} de ${product.name}${variant ? ` (${variantName(variant)})` : ''}`, linkTo(id));
  tell(store.id, 'productos', { id });
  return getProduct(ctx, id);
}

export const listMoves = async ({ store }, productId) => query(sql`SELECT id, product_id, label, delta, reason, user_name, order_id, created_at FROM matienda_stock_moves WHERE store_id = ${store.id} ${productId ? sql`AND product_id = ${String(productId)}` : sql``} ORDER BY created_at DESC LIMIT 60`);

/** Todo el inventario en una tabla, con lo que vale. */
export async function inventory({ store }) {
  const [rows, variants] = await Promise.all([query(sql`SELECT id, name, sku, barcode, supplier, place, price, cost, stock, low_stock, track_stock, status, images, size_name, kind FROM matienda_products WHERE store_id = ${store.id} AND status <> 'archivado' ORDER BY LOWER(name) LIMIT 1000`),
    query(sql`SELECT id, product_id, color, color_hex, size, stock, price FROM matienda_variants WHERE store_id = ${store.id} ORDER BY product_id, position LIMIT 20000`)]);
  return { items: rows.map(({ images, ...row }) => ({ ...row, price: Number(row.price), cost: Number(row.cost), image: readJson(images, [])[0] || '', variants: variants.filter((item) => item.product_id === row.id).map(variantView) })) };
}

/**
 * Lo que llega de un Excel ya revisado en pantalla: cambios a lo que existe y productos nuevos.
 * Todo va en pocas órdenes, para que cien productos no tarden cien veces más que uno.
 * Las unidades llegan como diferencia: lo que se haya vendido mientras tanto se respeta.
 */
export async function importInventory(ctx, body) {
  const { store, member, can } = ctx;
  const changes = (Array.isArray(body.changes) ? body.changes : []).slice(0, 5000);
  const created = (Array.isArray(body.created) ? body.created : []).slice(0, MAX_PRODUCTS);
  if (!changes.length && !created.length) throw fail('El archivo no trae cambios.');
  if (!can('productos') && (created.length || changes.some((item) => ['name', 'price', 'sku'].some((key) => item?.fields?.[key] !== undefined)))) throw fail('Para crear productos o cambiar nombres, precios o códigos necesitas el permiso de Productos.', 403);
  const [products, variants] = await Promise.all([
    query(sql`SELECT id, name, sku, barcode, supplier, place, price, compare_price, cost, low_stock, track_stock, link FROM matienda_products WHERE store_id = ${store.id}`),
    query(sql`SELECT id, product_id, color, size, price FROM matienda_variants WHERE store_id = ${store.id}`)]);
  if (created.length && products.length + created.length > MAX_PRODUCTS) throw fail(`Pasarías del máximo de ${MAX_PRODUCTS} productos.`);
  const byId = new Map(products.map((item) => [item.id, item]));
  const optionOf = new Map(variants.map((item) => [item.id, item]));
  const many = new Set(variants.map((item) => item.product_id));

  // Lo nuevo se revisa antes de escribir nada: si algo está mal, no queda a medias.
  const codes = new Set(products.map((item) => item.sku));
  const links = new Set(products.map((item) => item.link));
  const pick = (taken, make) => { let turn = 1; while (taken.has(make(turn))) turn += 1; const value = make(turn); taken.add(value); return value; };
  const fresh = [];
  for (const item of created) {
    const { row, variants: options } = await readProduct(store, {
      name: item?.name, sku: item?.sku, barcode: item?.barcode, supplier: item?.supplier, place: item?.place, low_stock: item?.low_stock, kind: item?.kind, status: 'borrador',
      price: Number(item?.price || 0) / 100, cost: Number(item?.cost || 0) / 100,
      variants: (Array.isArray(item?.variants) ? item.variants : []).map((one) => ({ color: one?.color, size: one?.size, stock: one?.stock, price: one?.price ? Number(one.price) / 100 : null })),
    });
    if (body.publish === true && row.price) row.status = 'activo';
    if (!row.sku) row.sku = pick(codes, (turn) => skuFrom(row.name, products.length + fresh.length + turn));
    const slug = slugify(row.name, 60) || 'producto';
    fresh.push({ options, row: { id: newId(), store_id: store.id, ...row, link: pick(links, (turn) => (turn > 1 ? `${slug}-${turn}` : slug)), stock: options.length ? options.reduce((sum, one) => sum + one.stock, 0) : int(item.stock, 0, MAX_STOCK, 0) } });
  }

  const moves = [];
  const skipped = [];
  const touched = new Set();
  const label = (item, one) => item.name + (one ? ` (${variantName(one)})` : '');
  const deltas = { product: new Map(), variant: new Map() };
  const edits = new Map();
  const prices = new Map();
  for (const { id, variant_id: variantId, delta: raw, fields = {} } of changes) {
    const item = byId.get(String(id));
    const one = variantId ? optionOf.get(String(variantId)) : null;
    if (!item || (variantId && one?.product_id !== item.id)) { skipped.push('Un producto que ya no existe'); continue; }
    const delta = int(raw, -MAX_STOCK, MAX_STOCK, 0);
    if (delta) {
      if (!item.track_stock || (!one && many.has(item.id))) skipped.push(label(item, one));
      else { const list = one ? deltas.variant : deltas.product; const key = one?.id || item.id; list.set(key, { item, one, delta: (list.get(key)?.delta || 0) + delta }); }
    }
    const next = {};
    const cents = (value) => { const n = Number(value); return Number.isSafeInteger(n) && n >= 0 && n <= 1e13 ? n : null; };
    if (fields.cost !== undefined && cents(fields.cost) !== null) next.cost = cents(fields.cost);
    if (fields.low_stock !== undefined) next.low_stock = int(fields.low_stock, 0, 10000, Number(item.low_stock));
    for (const [key, max] of [['supplier', 60], ['place', 60], ['sku', 40], ['barcode', 60]]) if (fields[key]) next[key] = line(fields[key], max);
    if (line(fields.name, 120).length > 1) next.name = line(fields.name, 120);
    if (cents(fields.price)) {
      if (one) prices.set(one.id, { item, price: cents(fields.price) });
      // Si el precio nuevo alcanza al normal, ya no hay descuento que mostrar.
      else { next.price = cents(fields.price); if (Number(item.compare_price) <= next.price) next.compare_price = 0; }
    }
    if (Object.keys(next).length) edits.set(item.id, { ...edits.get(item.id), ...next });
  }

  const values = (rows) => join(rows.map((row) => sql`(${join(row)})`));
  if (deltas.product.size) {
    const rows = await query(sql`UPDATE matienda_products p SET stock = p.stock + v.delta, updated_at = NOW() FROM (VALUES ${values([...deltas.product].map(([id, row]) => [id, row.delta]))}) AS v(id, delta) WHERE p.id = v.id AND p.store_id = ${store.id} AND p.stock + v.delta BETWEEN 0 AND ${MAX_STOCK} RETURNING p.id`);
    const done = new Set(rows.map((row) => row.id));
    for (const [id, row] of deltas.product) if (done.has(id)) { touched.add(id); moves.push({ product_id: id, variant_id: null, label: label(row.item), delta: row.delta, reason: 'Excel' }); } else skipped.push(label(row.item));
  }
  if (deltas.variant.size) {
    const rows = await query(sql`UPDATE matienda_variants p SET stock = p.stock + v.delta FROM (VALUES ${values([...deltas.variant].map(([id, row]) => [id, row.delta]))}) AS v(id, delta) WHERE p.id = v.id AND p.store_id = ${store.id} AND p.stock + v.delta BETWEEN 0 AND ${MAX_STOCK} RETURNING p.id`);
    const done = new Set(rows.map((row) => row.id));
    const sums = new Set();
    for (const [id, row] of deltas.variant) if (done.has(id)) { touched.add(row.item.id); sums.add(row.item.id); moves.push({ product_id: row.item.id, variant_id: id, label: label(row.item, row.one), delta: row.delta, reason: 'Excel' }); } else skipped.push(label(row.item, row.one));
    if (sums.size) await query(sql`UPDATE matienda_products p SET stock = v.total, updated_at = NOW() FROM (SELECT product_id, SUM(stock) AS total FROM matienda_variants WHERE product_id IN (${join([...sums])}) GROUP BY product_id) v WHERE p.id = v.product_id`);
  }
  if (prices.size) {
    await query(sql`UPDATE matienda_variants p SET price = v.price FROM (VALUES ${values([...prices].map(([id, row]) => [id, row.price]))}) AS v(id, price) WHERE p.id = v.id AND p.store_id = ${store.id}`);
    for (const row of prices.values()) touched.add(row.item.id);
  }
  if (edits.size) {
    const keys = ['price', 'compare_price', 'cost', 'low_stock', 'supplier', 'place', 'sku', 'barcode', 'name'];
    const number = new Set(keys.slice(0, 4));
    const rows = [...edits].map(([id, next]) => [id, ...keys.map((key) => next[key] ?? (number.has(key) ? Number(byId.get(id)[key]) : byId.get(id)[key]))]);
    await query(sql`UPDATE matienda_products p SET price = v.price, compare_price = v.compare_price, cost = v.cost, low_stock = v.low_stock, supplier = v.supplier, place = v.place, sku = v.sku, barcode = v.barcode, name = v.name, updated_at = NOW() FROM (VALUES ${values(rows)}) AS v(id, price, compare_price, cost, low_stock, supplier, place, sku, barcode, name) WHERE p.id = v.id AND p.store_id = ${store.id}`);
    for (const id of edits.keys()) touched.add(id);
  }
  if (fresh.length) {
    const ids = fresh.map(({ row }) => row.id);
    await query(insertAll('matienda_products', fresh.map(({ row }) => row)));
    const options = fresh.flatMap(({ row, options: list }) => list.map((one, position) => ({ ...one, id: newId(), store_id: store.id, product_id: row.id, position })));
    try { if (options.length) await query(insertAll('matienda_variants', options)); } catch (err) {
      await query(sql`DELETE FROM matienda_products WHERE id IN (${join(ids)})`);
      throw err;
    }
    for (const { row, options: list } of fresh) if (row.stock) moves.push({ product_id: row.id, variant_id: null, label: row.name + (list.length ? ` (${list.length} ${list.length === 1 ? 'opción' : 'opciones'})` : ''), delta: row.stock, reason: 'Existencias iniciales' });
  }
  await Promise.all([
    moves.length ? query(insertAll('matienda_stock_moves', moves.map((move) => ({ id: newId(), store_id: store.id, ...move, user_name: member.name })))) : null,
    remember(store.id, [...fresh.flatMap(({ row, options }) => lessons(row, options)), ...[...edits.values()].flatMap((next) => [['proveedor', next.supplier], ['lugar', next.place]])]),
  ]);
  log(ctx, 'inventario', `Subió un Excel: ${touched.size} con cambios y ${fresh.length} ${fresh.length === 1 ? 'nuevo' : 'nuevos'}`, '/matienda/inventario');
  tell(store.id, 'productos');
  return { updated: touched.size, created: fresh.length, skipped: [...new Set(skipped)] };
}

export async function saveCategory({ store }, id, body) {
  const name = line(body.name, 40);
  if (name.length < 2) throw fail('Escribe el nombre de la categoría.');
  try {
    if (id) {
      const row = await one(sql`UPDATE matienda_categories SET name = ${name} WHERE id = ${id} AND store_id = ${store.id} RETURNING id, name`);
      if (!row) throw fail('Esa categoría ya no existe.', 404);
      return row;
    }
    const count = await one(sql`SELECT COUNT(*) AS n FROM matienda_categories WHERE store_id = ${store.id}`);
    if (Number(count.n) >= 60) throw fail('Llegaste al máximo de 60 categorías.');
    const row = { id: newId(), store_id: store.id, name, position: Number(count.n) };
    await query(insert('matienda_categories', row));
    return { id: row.id, name };
  } catch (err) {
    if (err.db && isDuplicate(err)) throw fail('Ya tienes una categoría con ese nombre.', 409);
    throw err;
  }
}
export async function deleteCategory({ store }, id) {
  await query(sql`DELETE FROM matienda_categories WHERE id = ${id} AND store_id = ${store.id}`);
  return { ok: true };
}

/**
 * Descuenta (sign -1) o devuelve (sign 1) las unidades de un pedido. Si algo no alcanza,
 * devuelve lo que ya descontó y dice qué producto falta.
 */
export async function moveOrderStock(store, order, items, sign, userName = '') {
  const done = [];
  try {
    for (const item of items) {
      const product = await one(sql`SELECT id, name, track_stock FROM matienda_products WHERE id = ${item.product_id} AND store_id = ${store.id}`);
      if (!product) {
        if (sign > 0) continue;
        throw fail(`${item.name} ya no está disponible.`, 409, 'stock');
      }
      const delta = sign * item.quantity;
      if (product.track_stock) {
        const table = item.variant_id
          ? await one(sql`UPDATE matienda_variants SET stock = stock + ${delta} WHERE id = ${item.variant_id} AND product_id = ${product.id} AND stock + ${delta} >= 0 RETURNING stock`)
          : await one(sql`UPDATE matienda_products SET stock = stock + ${delta} WHERE id = ${product.id} AND stock + ${delta} >= 0 RETURNING stock`);
        if (!table && sign < 0) throw fail(`No quedan suficientes unidades de ${item.name}${item.variant ? ` (${item.variant})` : ''}.`, 409, 'stock');
        if (table) {
          done.push(item);
          if (item.variant_id) await syncStock(product.id);
        }
      }
    }
  } catch (err) {
    for (const item of done) {
      if (item.variant_id) {
        await query(sql`UPDATE matienda_variants SET stock = stock - ${sign * item.quantity} WHERE id = ${item.variant_id}`);
        await syncStock(item.product_id);
      } else await query(sql`UPDATE matienda_products SET stock = stock - ${sign * item.quantity} WHERE id = ${item.product_id}`);
    }
    throw err;
  }
  tell(store.id, 'productos');
  await Promise.all(items.map((item) => query(sql`UPDATE matienda_products SET sold = GREATEST(0, sold - ${sign * item.quantity}) WHERE id = ${item.product_id} AND store_id = ${store.id}`)));
  if (done.length) {
    await query(insertAll('matienda_stock_moves', done.map((item) => ({
      id: newId(), store_id: store.id, product_id: item.product_id, variant_id: item.variant_id, label: item.name + (item.variant ? ` (${item.variant})` : ''),
      delta: sign * item.quantity, reason: sign < 0 ? `Pedido #${order.number}` : `Pedido #${order.number} cancelado`, order_id: order.id, user_name: userName,
    }))));
  }
}

export async function listReviews({ store }) {
  const rows = await query(sql`SELECT r.id, r.product_id, p.name AS product, p.images, r.name, r.rating, r.comment, r.verified, r.hidden, r.created_at
    FROM matienda_reviews r JOIN matienda_products p ON p.id = r.product_id WHERE r.store_id = ${store.id} ORDER BY r.created_at DESC LIMIT 400`);
  return rows.map(({ images, ...row }) => ({ ...row, image: readJson(images, [])[0] || '' }));
}
export const listStoreReviews = ({ store }) => query(sql`SELECT id, name, rating, comment, verified, hidden, created_at FROM matienda_store_reviews WHERE store_id = ${store.id} ORDER BY created_at DESC LIMIT 400`);
export const syncStoreRating = (storeId) => query(sql`UPDATE matienda_stores SET
  rating_avg = COALESCE((SELECT AVG(rating) FROM matienda_store_reviews WHERE store_id = ${storeId} AND NOT hidden), 0),
  rating_count = (SELECT COUNT(*) FROM matienda_store_reviews WHERE store_id = ${storeId} AND NOT hidden) WHERE id = ${storeId}`);
export const syncRating = (productId) => query(sql`UPDATE matienda_products SET
  rating_avg = COALESCE((SELECT AVG(rating) FROM matienda_reviews WHERE product_id = ${productId} AND NOT hidden), 0),
  rating_count = (SELECT COUNT(*) FROM matienda_reviews WHERE product_id = ${productId} AND NOT hidden) WHERE id = ${productId}`);
export async function hideReview(ctx, id, body) {
  const { store } = ctx;
  const hidden = body.hidden === true;
  const own = body.of === 'tienda';
  const row = own
    ? await one(sql`UPDATE matienda_store_reviews SET hidden = ${hidden} WHERE id = ${id} AND store_id = ${store.id} RETURNING name, hidden`)
    : await one(sql`UPDATE matienda_reviews SET hidden = ${hidden} WHERE id = ${id} AND store_id = ${store.id} RETURNING product_id, name, hidden`);
  if (!row) throw fail('Esa reseña ya no existe.', 404);
  await (own ? syncStoreRating(store.id) : syncRating(row.product_id));
  log(ctx, 'resena', `${hidden ? 'Ocultó' : 'Mostró'} la reseña de ${row.name}`, '/matienda/resenas');
  tell(store.id, 'resenas');
  return { hidden: row.hidden };
}
