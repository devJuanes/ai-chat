import { getDb } from '../db.js';

export async function ensureMatuTradeSchema() {
  const db = getDb();
  const statements = [
    `CREATE TABLE IF NOT EXISTS matutrade_reads (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      symbol TEXT NOT NULL,
      market TEXT NOT NULL,
      bias TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      invalidation TEXT NOT NULL DEFAULT '',
      price NUMERIC,
      change_pct NUMERIC,
      read_date TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, symbol, read_date)
    )`,
    `CREATE INDEX IF NOT EXISTS matutrade_reads_user_idx ON matutrade_reads (user_id, read_date)`,
    `CREATE TABLE IF NOT EXISTS matutrade_positions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      symbol TEXT NOT NULL,
      market TEXT NOT NULL,
      side TEXT NOT NULL,
      qty NUMERIC NOT NULL,
      entry NUMERIC NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      note TEXT NOT NULL DEFAULT '',
      exit NUMERIC,
      opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      closed_at TIMESTAMPTZ
    )`,
    `CREATE INDEX IF NOT EXISTS matutrade_positions_user_idx ON matutrade_positions (user_id, status)`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) console.warn('[matutrade] schema', error.message || error);
  }
}
