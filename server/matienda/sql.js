import { getDb } from '../db.js';

/** MatuDB no recibe parámetros: cada valor se escribe aquí como literal de PostgreSQL. */
function literal(value) {
  if (value === null || value === undefined) return 'NULL';
  if (value instanceof Raw) return value.text;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Número inválido');
    return value < 0 ? `(${value})` : String(value);
  }
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return `'${text.replaceAll('\0', '').replaceAll("'", "''")}'`;
}

class Raw {
  constructor(text) { this.text = text; }
}

/** sql`SELECT * FROM t WHERE id = ${id}`: los valores siempre quedan escapados; un sql`` dentro de otro se inserta tal cual. */
export function sql(parts, ...values) {
  return new Raw(parts.reduce((out, part, index) => out + literal(values[index - 1]) + part));
}
export const join = (list, by = ', ') => new Raw(list.map(literal).join(by));
/** SET a = 1, b = 2. Los nombres de columna salen siempre del código, nunca de quien llama. */
export function assign(row) {
  return new Raw(Object.entries(row).map(([key, value]) => {
    if (!/^[a-z_]+$/.test(key)) throw new Error('Columna inválida');
    return `${key} = ${literal(value)}`;
  }).join(', '));
}
export const insert = (table, row) => insertAll(table, [row]);
/** Varias filas en una sola orden. Todas con las mismas columnas. */
export function insertAll(table, rows) {
  const keys = Object.keys(rows[0]);
  if (![table, ...keys].every((key) => /^[a-z_]+$/.test(key))) throw new Error('Columna inválida');
  return new Raw(`INSERT INTO ${table} (${keys.join(', ')}) VALUES ${rows.map((row) => `(${keys.map((key) => literal(row[key])).join(', ')})`).join(', ')}`);
}

let run = async (text) => {
  const { data, error } = await getDb().rpc(text);
  if (error) throw Object.assign(new Error(error.message || 'Error de base de datos'), { db: true });
  return Array.isArray(data) ? data : [];
};
/** Para las pruebas: cambia la base por una en memoria. */
export function setRunner(runner) { run = runner; }

export async function query(statement) {
  if (!(statement instanceof Raw)) throw new Error('Usa la plantilla sql');
  return run(statement.text);
}
export const one = async (statement) => (await query(statement))[0] || null;

export function fail(message, status = 400, code) {
  return Object.assign(new Error(message), { status, code });
}
export const isDuplicate = (err) => /duplicate|unique/i.test(String(err?.message || ''));
