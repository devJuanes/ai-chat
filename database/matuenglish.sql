-- ============================================================
-- MatuEnglish
-- Progreso del estudiante, puntaje por lección y logros.
-- Misma cuenta Matubyte; el acceso a la app vive en profile_apps.
-- Ejecutar en el SQL console del proyecto MatuDB.
-- No borra datos existentes.
-- ============================================================

CREATE TABLE IF NOT EXISTS matuenglish_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS matuenglish_progress_user_idx
  ON matuenglish_progress (user_id);

-- Una fila por estudiante y lección.
-- best_score / quiz_total es el mejor resultado real del quiz.
-- passed = true cuando el quiz llegó al 70% y la lección quedó cerrada.
CREATE TABLE IF NOT EXISTS matuenglish_lesson_scores (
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
);

CREATE INDEX IF NOT EXISTS matuenglish_lesson_scores_user_idx
  ON matuenglish_lesson_scores (user_id);

CREATE INDEX IF NOT EXISTS matuenglish_lesson_scores_level_idx
  ON matuenglish_lesson_scores (user_id, level);

-- Logros internos de MatuEnglish. No son un certificado oficial.
CREATE TABLE IF NOT EXISTS matuenglish_achievements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS matuenglish_achievements_user_idx
  ON matuenglish_achievements (user_id);
