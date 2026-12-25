import { BADGES, guessKind } from '../../core/matienda';

const inUnits = (cents) => (cents ? String(cents / 100) : '');

/** De como viene un producto del servidor a como se escribe. Con descuento, `normal` es el precio tachado y `sale` el que se paga. */
export const toDraft = (product) => ({
  ...product, category_id: product.category_id || '', low_stock: String(product.low_stock), cost: inUnits(product.cost),
  kind: product.kind || guessKind(product.name), specs: product.specs || [],
  normal: inUnits(product.compare_price || product.price), sale: product.compare_price ? inUnits(product.price) : '',
  variants: product.variants.map((item) => ({ ...item, price: item.price === null ? '' : String(item.price / 100) })),
});
/** Y de vuelta. */
export const toBody = ({ normal, sale, ...draft }) => ({ ...draft, price: sale || normal, compare_price: sale ? normal : '' });

/** Qué falta para poder guardar, o ''. */
export function missing(draft) {
  if (draft.name.trim().length < 2) return 'Escribe el nombre del producto.';
  if (!String(draft.normal).trim()) return 'Escribe el precio normal.';
  if (draft.sale && Number(String(draft.sale).replace(',', '.')) >= Number(String(draft.normal).replace(',', '.'))) return 'El precio con descuento debe ser menor que el normal.';
  return '';
}

const names = Object.fromEntries(Object.entries(BADGES).map(([id, item]) => [item.name, id]));
/** La etiqueta se elige por nombre y se guarda por id si es una de las nuestras. */
export const badgeId = (name) => names[name] || name;
