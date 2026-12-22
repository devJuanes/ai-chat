import { getDb } from '../db.js';

export async function ensureEnglishSchema() {
  const db = getDb();
  const statements = [
    `CREATE TABLE IF NOT EXISTS matuenglish_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      payload TEXT NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_progress_user_idx ON matuenglish_progress (user_id)`,
    `CREATE TABLE IF NOT EXISTS matuenglish_lesson_scores (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'A1',
      best_score INTEGER NOT NULL DEFAULT 0,
      quiz_total INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      passed BOOLEAN NOT NULL DEFAULT FALSE,
      last_score INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, lesson_id)
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_lesson_scores_user_idx ON matuenglish_lesson_scores (user_id)`,
    `CREATE TABLE IF NOT EXISTS matuenglish_achievements (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, achievement_id)
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_achievements_user_idx ON matuenglish_achievements (user_id)`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) console.warn('[matuenglish] schema', error.message || error);
  }
}
