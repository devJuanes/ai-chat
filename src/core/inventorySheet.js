/** Inventario en Excel, de ida y vuelta: qué columnas lleva y qué cambia cuando vuelve. Sin tocar archivos ni red. */
import { WHOLE, guessKind, money, stockState, toCents } from './matienda.js';

const plain = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const tight = (value) => plain(value).replace(/[^a-z0-9]/g, '');

/** [campo, título, ancho, otros nombres con los que también se reconoce la columna] */
export const COLUMNS = [
  ['name', 'Producto', 38, ['nombre', 'nombredelproducto', 'articulo', 'item']],
  ['color', 'Color', 14, []],
  ['size', 'Talla u opción', 15, ['talla', 'opcion', 'medida', 'variante', 'capacidad', 'tamano']],
  ['units', 'Unidades', 11, ['cantidad', 'stock', 'existencias', 'existencia', 'inventario', 'disponible', 'disponibles']],
  ['enter', 'Entran', 11, ['entradas', 'entrada', 'ingreso', 'ingresan', 'llegan']],
  ['price', 'Precio', 15, ['preciodeventa', 'precioventa', 'venta', 'pvp', 'valorunitario']],
  ['cost', 'Costo', 15, ['costounitario', 'preciodecompra', 'preciocompra', 'compra']],
  ['total', 'Valor total', 17, []],
  ['state', 'Estado', 14, []],
  ['low', 'Avisar en', 11, ['stockminimo', 'minimo']],
  ['supplier', 'Proveedor', 22, []],
  ['place', 'Lugar', 18, ['ubicacion', 'bodega', 'dondeestaguardado']],
  ['sku', 'Código', 16, ['sku', 'codigosku', 'referencia', 'ref', 'codigodelproducto']],
  ['barcode', 'Código de barras', 19, ['ean', 'barras', 'upc']],
  ['ref', 'No cambiar', 12, []],
];
const KEYS = new Map(COLUMNS.flatMap(([key, title, , more]) => [title, ...more].map((name) => [tight(name), key])));
export const STATE_NAMES = { hay: 'En stock', bajo: 'Quedan pocas', agotado: 'Agotado', libre: 'Sin control' };

const nameOf = (one) => [one?.color, one?.size].filter(Boolean).join(', ');
const labelOf = (item, one) => item.name + (one ? ` (${nameOf(one)})` : '');

/** Una fila por cada cosa que se cuenta. `ref` recuerda qué había al descargar, para saber qué cambió la persona. */
export function sheetRows(items) {
  return items.flatMap((item) => (item.variants.length ? item.variants : [null]).map((one) => {
    const stock = one ? one.stock : item.stock;
    const price = one?.price ?? item.price;
    return {
      name: item.name, color: one?.color || '', size: one?.size || '', units: stock, price: price / 100, cost: item.cost ? item.cost / 100 : null, total: (stock * price) / 100,
      state: stockState({ ...item, stock }), low: item.low_stock, supplier: item.supplier, place: item.place, sku: item.sku, barcode: item.barcode,
      ref: [item.id, one?.id || '', stock, price, item.cost].join('|'),
    };
  }));
}

const blank = (value) => value === null || value === undefined || String(value).trim() === '';
/** Unidades: enteras. Acepta 1.200 como mil doscientas. undefined si está vacía, null si no se entiende. */
function whole(value, negative) {
  if (blank(value)) return undefined;
  if (typeof value === 'number') return Number.isInteger(value) && (negative || value >= 0) && Math.abs(value) <= 1e6 ? value : null;
  const text = String(value).replace(/\s/g, '');
  if (!/^[+-]?(\d+|\d{1,3}([.,]\d{3})+)$/.test(text)) return null;
  return whole(Number(text.replace(/[.,]/g, '')), negative);
}
const cash = (value, currency) => { if (blank(value)) return undefined; const cents = toCents(value, currency); return cents !== null && WHOLE.has(currency) ? Math.round(cents / 100) * 100 : cents; };

const TEXTS = [['supplier', 'supplier', 60, 'Proveedor'], ['place', 'place', 60, 'Lugar'], ['sku', 'sku', 40, 'Código'], ['barcode', 'barcode', 60, 'Código de barras']];

/**
 * Compara el archivo con lo que hay hoy y dice qué va a pasar, sin guardar nada.
 * Las unidades salen como diferencia: si algo se vendió después de descargar, esa venta no se pierde.
 */
export function planSheet(rows, items, currency = 'COP') {
  const head = rows.slice(0, 25).findIndex((row) => { const keys = row.map((cell) => KEYS.get(tight(cell))).filter(Boolean); return keys.includes('name') && new Set(keys).size > 1; });
  if (head < 0) return { error: 'No encontramos las columnas. El archivo necesita un encabezado con "Producto" y "Unidades".' };
  const at = {};
  rows[head].forEach((cell, index) => { const key = KEYS.get(tight(cell)); if (key && at[key] === undefined) at[key] = index; });
  const changes = new Map();
  const created = new Map();
  const problems = [];
  const seen = new Set();
  let same = 0;

  rows.slice(head + 1).forEach((cells, index) => {
    const cell = (key) => (at[key] === undefined ? null : cells[at[key]]);
    const words = (key, max) => String(cell(key) ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
    const name = words('name', 120);
    const [id, variantId, hadStock, hadPrice, hadCost] = String(cell('ref') ?? '').split('|');
    const sku = words('sku', 40);
    if (!name && !id && !sku) return;
    if (!id && /^total(es)?$/.test(plain(name))) return;
    const wrong = (text) => problems.push({ row: head + index + 2, name: name || sku, text });
    const values = { units: whole(cell('units')), enter: whole(cell('enter'), true), low: whole(cell('low')), price: cash(cell('price'), currency), cost: cash(cell('cost'), currency) };
    const bad = [['units', 'Unidades'], ['enter', 'Entran'], ['low', 'Avisar en'], ['price', 'Precio'], ['cost', 'Costo']].filter(([key]) => values[key] === null).map(([, title]) => title);
    if (bad.length) { wrong(`Revisa ${bad.join(' y ')}: no es un número válido.`); return; }

    const option = { color: words('color', 40), size: words('size', 20) };
    const chosen = option.color || option.size;
    let item = id && items.find((one) => one.id === id);
    // Copiar una fila y cambiarle el nombre es una forma natural de crear otro producto.
    const mark = `${id}|${variantId}`;
    const copied = Boolean(item) && seen.has(mark);
    const fresh = copied && name && plain(name) !== plain(item.name) ? item : null;
    if (copied) item = null;
    seen.add(mark);
    const known = Boolean(item);
    if (!item) {
      const barcode = fresh ? '' : words('barcode', 60);
      const by = (test) => items.filter(test);
      const found = [sku && !fresh && by((one) => plain(one.sku) === plain(sku)), barcode && by((one) => plain(one.barcode) === plain(barcode)), name && by((one) => plain(one.name) === plain(name))].find((list) => list?.length) || [];
      if (found.length > 1) { wrong('Hay varios productos así. Escribe el código para saber cuál es.'); return; }
      [item] = found;
    }

    if (item) {
      let one = null;
      if (item.variants.length) {
        one = (known && item.variants.find((row) => row.id === variantId)) || item.variants.find((row) => plain(row.color) === plain(option.color) && plain(row.size) === plain(option.size));
        if (!one) { wrong(chosen ? `${item.name} no tiene la opción ${nameOf(option)}. Créala primero en el producto.` : 'Este producto tiene opciones. Escribe el color o la talla.'); return; }
      } else if (chosen && !known) { wrong(`${item.name} no tiene colores ni tallas. Agrégalos primero en el producto.`); return; }
      const now = one ? one.stock : item.stock;
      const base = known && hadStock !== undefined && hadStock !== '' ? Number(hadStock) : now;
      const delta = (values.units === undefined ? 0 : values.units - base) + (values.enter || 0);
      if (delta && !item.track_stock) { wrong('Este producto no lleva la cuenta de unidades.'); return; }
      const key = `${item.id}|${one?.id || ''}`;
      const change = changes.get(key) || { id: item.id, variant_id: one?.id || '', name: labelOf(item, one), image: item.image, from: now, delta: 0, fields: {}, notes: [] };
      if (now + change.delta + delta < 0) { wrong(`Solo hay ${now} y se quieren sacar ${-(change.delta + delta)}.`); return; }
      change.delta += delta;
      const price = one?.price ?? item.price;
      if (values.price && values.price !== price && !(known && values.price === Number(hadPrice))) { change.fields.price = values.price; change.notes.push(`Precio ${money(price, currency)} → ${money(values.price, currency)}`); }
      // Lo que es del producto y no de la opción se anota una sola vez.
      if (known && name.length > 1 && name !== item.name && !changes.get(key)?.fields.name && ![...changes.values()].some((other) => other.id === item.id && other.fields.name)) { change.fields.name = name; change.notes.push(`Nuevo nombre: ${name}`); }
      const own = [...changes.values()].filter((other) => other.id === item.id);
      const put = (field, value, note) => { if (own.some((other) => other.fields[field] !== undefined) || change.fields[field] !== undefined) return; change.fields[field] = value; change.notes.push(note); };
      if (values.cost !== undefined && values.cost !== item.cost && !(known && values.cost === Number(hadCost))) put('cost', values.cost, `Costo ${item.cost ? `${money(item.cost, currency)} → ` : ''}${money(values.cost, currency)}`);
      if (values.low !== undefined && values.low !== item.low_stock) put('low_stock', values.low, `Avisar en ${values.low}`);
      for (const [from, field, max, title] of TEXTS) { const value = words(from, max); if (value && value !== item[field] && (known || plain(value) !== plain(item[field]))) put(field, value, `${title}: ${value}`); }
      if (change.delta || change.notes.length) changes.set(key, change); else { changes.delete(key); same += 1; }
      return;
    }

    if (name.length < 2) { wrong('Falta el nombre del producto.'); return; }
    const stock = (values.units || 0) + (values.enter || 0);
    if (stock < 0) { wrong('Un producto nuevo no puede empezar con menos de cero.'); return; }
    const key = plain(name);
    const product = created.get(key);
    if (!product) {
      created.set(key, { name, sku: fresh && plain(sku) === plain(fresh.sku) ? '' : sku, barcode: fresh && words('barcode', 60) === fresh.barcode ? '' : words('barcode', 60), supplier: words('supplier', 60), place: words('place', 60), price: values.price || 0, cost: values.cost || 0, low_stock: values.low ?? 5, kind: guessKind(name), stock: chosen ? 0 : stock, variants: chosen ? [{ ...option, stock, price: null }] : [] });
      return;
    }
    if (!product.variants.length || !chosen) { wrong('Está repetido en el archivo. Si viene en varios colores o tallas, escríbelos en cada fila.'); return; }
    if (product.variants.some((row) => plain(row.color) === plain(option.color) && plain(row.size) === plain(option.size))) { wrong('Esa opción está repetida en el archivo.'); return; }
    if (!product.price) product.price = values.price || 0;
    product.variants.push({ ...option, stock, price: values.price && values.price !== product.price ? values.price : null });
  });
  return { changes: [...changes.values()], created: [...created.values()], problems, same };
}
