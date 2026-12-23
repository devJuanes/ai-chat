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

-- Estrellas de cada lección (1 a 3)
ALTER TABLE matuenglish_lesson_scores ADD COLUMN IF NOT EXISTS stars INTEGER NOT NULL DEFAULT 0;

-- Puntos por actividad y día: base del ranking semanal. course_id separa los cursos futuros.
CREATE TABLE IF NOT EXISTS matuenglish_xp_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL DEFAULT 'english',
  kind TEXT NOT NULL,
  ref_id TEXT NOT NULL DEFAULT '',
  xp INTEGER NOT NULL DEFAULT 0,
  day TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matuenglish_xp_log_week_idx ON matuenglish_xp_log (course_id, day, user_id);


-- Chat con Lori. fix guarda la corrección en JSON: {wrong, right, why}
CREATE TABLE IF NOT EXISTS matuenglish_chat_messages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  content_es TEXT NOT NULL DEFAULT '',
  fix TEXT NOT NULL DEFAULT '',
  voice BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matuenglish_chat_user_idx ON matuenglish_chat_messages (user_id, created_at);

-- Lista de espera. phone va en formato internacional (+573001234567).
-- status: 'esperando' o 'invitado'. Solo quien está 'invitado' puede crear su cuenta.
--   Abrirle a una persona: UPDATE lista_de_espera SET status = 'invitado' WHERE email = 'ana@correo.com';
--   Abrirles a todas:      UPDATE lista_de_espera SET status = 'invitado' WHERE app = 'matuenglish';
CREATE TABLE IF NOT EXISTS lista_de_espera (
  id TEXT PRIMARY KEY,
  app TEXT NOT NULL DEFAULT 'matuenglish',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'esperando',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (app, email)
);
-- Cuándo se envió el correo de invitación. El servidor lo envía solo, una vez, al ver status = 'invitado'.
ALTER TABLE lista_de_espera ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ;
