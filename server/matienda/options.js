/** Lo que la tienda ya escribió una vez (marcas, tallas, colores, materiales…) se guarda para sugerirlo después. */
import { join, query, sql } from './sql.js';
import { line } from './util.js';

const KINDS = ['marca', 'material', 'color', 'talla', 'etiqueta', 'proveedor', 'lugar', 'dato'];

/** list: [[tipo, valor, extra]] */
export async function remember(storeId, list) {
  const seen = new Map();
  for (const [kind, value, extra = ''] of list) {
    const text = line(value, 60);
    if (KINDS.includes(kind) && text) seen.set(`${kind}|${text}`, sql`(${storeId}, ${kind}, ${text}, ${line(extra, 20)})`);
  }
  if (!seen.size) return;
  await query(sql`INSERT INTO matienda_options (store_id, kind, value, extra) VALUES ${join([...seen.values()].slice(0, 120))}
    ON CONFLICT (store_id, kind, value) DO UPDATE SET used_at = NOW(), extra = CASE WHEN EXCLUDED.extra = '' THEN matienda_options.extra ELSE EXCLUDED.extra END`).catch((err) => console.warn('[matienda] opciones', err.message));
}

/** { marca: [['Casio', '']], color: [['Negro', '#111111']] }: lo más reciente primero. */
export async function options(storeId) {
  const rows = await query(sql`SELECT kind, value, extra FROM matienda_options WHERE store_id = ${storeId} ORDER BY used_at DESC, value LIMIT 800`);
  return Object.fromEntries(KINDS.map((kind) => [kind, rows.filter((row) => row.kind === kind).slice(0, 80).map((row) => [row.value, row.extra])]));
}
export async function forget({ store }, body) {
  await query(sql`DELETE FROM matienda_options WHERE store_id = ${store.id} AND kind = ${line(body.kind, 20)} AND value = ${line(body.value, 60)}`);
  return { ok: true };
}
