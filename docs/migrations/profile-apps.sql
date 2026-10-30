-- ============================================================
-- Suscripciones por producto (Matu AI / EduCreator / MaGrook)
-- Misma cuenta Matubyte; cada app se activa aparte.
-- Ejecutar en el SQL console del proyecto MatuDB.
-- ============================================================

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS apps TEXT NOT NULL DEFAULT '';

ALTER TABLE email_otps
  ADD COLUMN IF NOT EXISTS app_id TEXT NOT NULL DEFAULT 'matu';

CREATE TABLE IF NOT EXISTS profile_apps (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  app_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, app_id)
);

CREATE INDEX IF NOT EXISTS profile_apps_user_idx
  ON profile_apps (user_id);

CREATE INDEX IF NOT EXISTS profile_apps_app_idx
  ON profile_apps (app_id);
