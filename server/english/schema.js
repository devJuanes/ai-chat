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
    `ALTER TABLE matuenglish_lesson_scores ADD COLUMN IF NOT EXISTS stars INTEGER NOT NULL DEFAULT 0`,
    `CREATE TABLE IF NOT EXISTS matuenglish_xp_log (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL DEFAULT 'english',
      kind TEXT NOT NULL,
      ref_id TEXT NOT NULL DEFAULT '',
      xp INTEGER NOT NULL DEFAULT 0,
      day TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_xp_log_week_idx ON matuenglish_xp_log (course_id, day, user_id)`,
    `CREATE TABLE IF NOT EXISTS matuenglish_chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      content_es TEXT NOT NULL DEFAULT '',
      fix TEXT NOT NULL DEFAULT '',
      voice BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_chat_user_idx ON matuenglish_chat_messages (user_id, created_at)`,
    `CREATE TABLE IF NOT EXISTS lista_de_espera (
      id TEXT PRIMARY KEY,
      app TEXT NOT NULL DEFAULT 'matuenglish',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'esperando',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (app, email)
    )`,
    `ALTER TABLE lista_de_espera ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ`,
    `CREATE TABLE IF NOT EXISTS matuenglish_feature_votes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      feature TEXT NOT NULL,
      vote TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, feature)
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_feature_votes_feature_idx ON matuenglish_feature_votes (feature, vote)`,
    `CREATE TABLE IF NOT EXISTS matuenglish_referral_codes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      code TEXT NOT NULL UNIQUE,
      verified_at TIMESTAMPTZ,
      reward_xp INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS matuenglish_referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL,
      referred_id TEXT NOT NULL UNIQUE,
      referred_name TEXT NOT NULL DEFAULT '',
      code TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS matuenglish_referrals_referrer_idx ON matuenglish_referrals (referrer_id)`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) console.warn('[matuenglish] schema', error.message || error);
  }
}
