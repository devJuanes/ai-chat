import { readFileSync } from 'node:fs';
import { getDb } from '../db.js';

/** Las instrucciones de database/matienda.sql, sin comentarios. */
export function schemaStatements() {
  const text = readFileSync(new URL('../../database/matienda.sql', import.meta.url), 'utf8');
  return text.replace(/^\s*--.*$/gm, '').split(/;\s*$/m).map((part) => part.trim()).filter(Boolean);
}

export async function ensureMatiendaSchema() {
  for (const statement of schemaStatements()) {
    const { error } = await getDb().rpc(statement);
    if (error) console.warn('[matienda] schema', error.message || error);
  }
}
