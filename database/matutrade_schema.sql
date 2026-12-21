-- =============================================================================
-- MatuTrade — esquema completo para MatuDB (PostgreSQL)
-- Ejecutar en la consola SQL del proyecto. No lo aplica el servidor.
-- Idempotente: se puede correr más de una vez.
-- No borra ni recrea tablas existentes.
-- Las tablas nuevas usan el prefijo matutrade_ para no chocar con Matu AI.
-- La tabla plans de Matu AI (free / pro / team) no se modifica.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 0. Extensiones y tipos
-- MatuDB no exige ENUM: los estados van en TEXT con CHECK, para poder repetir el script.
-- -----------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Usuarios y perfil
-- profiles ya existe. No se altera: el perfil de trading vive aparte.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_user_profiles (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  experience_level TEXT NOT NULL DEFAULT 'aprendiz'
    CHECK (experience_level IN ('aprendiz', 'basico', 'intermedio', 'avanzado')),
  capital NUMERIC(20, 8) NOT NULL DEFAULT 1000 CHECK (capital >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  risk_pct NUMERIC(6, 3) NOT NULL DEFAULT 1 CHECK (risk_pct BETWEEN 0.1 AND 3),
  daily_loss_pct NUMERIC(6, 3) NOT NULL DEFAULT 3 CHECK (daily_loss_pct BETWEEN 0.1 AND 10),
  broker_id UUID,
  timezone TEXT NOT NULL DEFAULT 'America/Bogota',
  locale TEXT NOT NULL DEFAULT 'es-CO',
  theme TEXT NOT NULL DEFAULT 'oscuro' CHECK (theme IN ('oscuro', 'claro')),
  apprentice_mode BOOLEAN NOT NULL DEFAULT TRUE,
  apprentice_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE matutrade_user_profiles IS 'Perfil de trading. El id es el mismo de profiles.';
COMMENT ON COLUMN matutrade_user_profiles.risk_pct IS 'Riesgo por operación. 1 por defecto, máximo 3.';

CREATE TABLE IF NOT EXISTS matutrade_user_roles (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'moderator', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role)
);

COMMENT ON TABLE matutrade_user_roles IS 'Roles de MatuTrade. No reemplaza el admin de Matu AI.';

-- -----------------------------------------------------------------------------
-- 2. Planes y suscripciones
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_plans (
  id TEXT PRIMARY KEY CHECK (id IN ('free', 'pro', 'elite')),
  name TEXT NOT NULL,
  price_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  price_usd NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE matutrade_plans IS 'Planes de MatuTrade. Independientes de public.plans.';

CREATE TABLE IF NOT EXISTS matutrade_plan_features (
  plan_id TEXT NOT NULL REFERENCES matutrade_plans(id) ON DELETE CASCADE,
  feature_key TEXT NOT NULL,
  limit_value INTEGER,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (plan_id, feature_key)
);

COMMENT ON COLUMN matutrade_plan_features.limit_value IS 'Tope numérico. NULL significa sin tope de ese recurso.';

CREATE TABLE IF NOT EXISTS matutrade_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES matutrade_plans(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'cancelled', 'expired')),
  provider TEXT CHECK (provider IN ('wompi', 'stripe', 'manual')),
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES matutrade_subscriptions(id) ON DELETE SET NULL,
  provider TEXT NOT NULL CHECK (provider IN ('wompi', 'stripe', 'manual')),
  provider_ref TEXT,
  amount NUMERIC(20, 8) NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES matutrade_payments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  electronic_ref TEXT,
  amount NUMERIC(20, 8) NOT NULL,
  currency TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN matutrade_invoices.electronic_ref IS 'Referencia de facturación electrónica, cuando exista.';

CREATE TABLE IF NOT EXISTS matutrade_coupons (
  code TEXT PRIMARY KEY,
  plan_id TEXT REFERENCES matutrade_plans(id),
  percent_off NUMERIC(6, 3) CHECK (percent_off IS NULL OR (percent_off > 0 AND percent_off <= 100)),
  max_redemptions INTEGER,
  redeemed INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (referred_id)
);

-- -----------------------------------------------------------------------------
-- 3. Brokers e instrumentos
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_brokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_instruments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  asset_class TEXT NOT NULL CHECK (asset_class IN ('forex', 'metal', 'index', 'crypto', 'stock')),
  contract_size NUMERIC(20, 8) NOT NULL,
  pip_size NUMERIC(20, 8) NOT NULL,
  pip_value_per_lot NUMERIC(20, 8) NOT NULL,
  min_lot NUMERIC(20, 8) NOT NULL,
  lot_step NUMERIC(20, 8) NOT NULL,
  decimals INTEGER NOT NULL CHECK (decimals BETWEEN 0 AND 8),
  sessions TEXT NOT NULL DEFAULT '',
  quote_currency TEXT NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE matutrade_instruments IS 'Especificación de referencia. El broker puede usar otro símbolo y otro valor de pip.';
COMMENT ON COLUMN matutrade_instruments.pip_value_per_lot IS 'Valor aproximado de 1 pip o punto por 1 lote, en la moneda de cotización.';

CREATE TABLE IF NOT EXISTS matutrade_broker_symbols (
  broker_id UUID NOT NULL REFERENCES matutrade_brokers(id) ON DELETE CASCADE,
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  broker_symbol TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (broker_id, instrument_id)
);

CREATE TABLE IF NOT EXISTS matutrade_user_broker_offsets (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  price_offset NUMERIC(20, 8) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, instrument_id)
);

COMMENT ON TABLE matutrade_user_broker_offsets IS 'Diferencia entre el precio del gráfico y el del broker, por usuario y símbolo.';

ALTER TABLE matutrade_user_profiles
  DROP CONSTRAINT IF EXISTS matutrade_user_profiles_broker_fk;
ALTER TABLE matutrade_user_profiles
  ADD CONSTRAINT matutrade_user_profiles_broker_fk
  FOREIGN KEY (broker_id) REFERENCES matutrade_brokers(id) ON DELETE SET NULL;

-- -----------------------------------------------------------------------------
-- 4. Velas y datos de mercado
-- Sin partición: se deja una tabla única con llave compuesta.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_candles (
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m', '5m', '15m', '1h', '4h', '1d', '1w')),
  ts TIMESTAMPTZ NOT NULL,
  open NUMERIC(20, 8) NOT NULL,
  high NUMERIC(20, 8) NOT NULL,
  low NUMERIC(20, 8) NOT NULL,
  close NUMERIC(20, 8) NOT NULL,
  volume NUMERIC(20, 8) NOT NULL DEFAULT 0,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (instrument_id, timeframe, ts),
  CHECK (high >= low),
  CHECK (high >= open AND high >= close),
  CHECK (low <= open AND low <= close)
);

COMMENT ON TABLE matutrade_candles IS 'Velas. El motor solo usa is_closed = true.';

CREATE TABLE IF NOT EXISTS matutrade_economic_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  impact TEXT NOT NULL CHECK (impact IN ('low', 'medium', 'high')),
  starts_at TIMESTAMPTZ NOT NULL,
  instrument_hint TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_market_sessions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  timezone TEXT NOT NULL,
  opens_local TEXT NOT NULL,
  closes_local TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. Motor: semáforo, estrategias y señales
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_traffic_light_states (
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m', '5m', '15m', '1h', '4h', '1d', '1w')),
  ts TIMESTAMPTZ NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('green', 'red', 'gold')),
  ema9 NUMERIC(20, 8),
  ema21 NUMERIC(20, 8),
  ema50 NUMERIC(20, 8),
  ema200 NUMERIC(20, 8),
  htf_vector TEXT CHECK (htf_vector IN ('bull', 'bear', 'flat')),
  adx NUMERIC(20, 8),
  atr NUMERIC(20, 8),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (instrument_id, timeframe, ts)
);

COMMENT ON COLUMN matutrade_traffic_light_states.state IS 'green sube, red baja, gold esperar.';

CREATE TABLE IF NOT EXISTS matutrade_strategies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'review' CHECK (status IN ('verified', 'review', 'retired')),
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_strategy_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id TEXT NOT NULL REFERENCES matutrade_strategies(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  params JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (strategy_id, version)
);

CREATE TABLE IF NOT EXISTS matutrade_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id TEXT NOT NULL REFERENCES matutrade_strategies(id),
  strategy_version INTEGER NOT NULL DEFAULT 1,
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id),
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m', '5m', '15m', '1h', '4h', '1d', '1w')),
  direction TEXT NOT NULL CHECK (direction IN ('buy', 'sell')),
  entry NUMERIC(20, 8) NOT NULL,
  stop_loss NUMERIC(20, 8) NOT NULL,
  take_profit NUMERIC(20, 8) NOT NULL,
  candle_ts TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'tp', 'sl', 'cancelled', 'expired')),
  prev_hash TEXT NOT NULL DEFAULT 'genesis',
  hash TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (direction = 'buy' AND stop_loss < entry AND entry < take_profit)
    OR (direction = 'sell' AND take_profit < entry AND entry < stop_loss)
  )
);

COMMENT ON TABLE matutrade_signals IS 'Señales de solo inserción. El resultado vive en matutrade_signal_outcomes.';

CREATE TABLE IF NOT EXISTS matutrade_signal_outcomes (
  signal_id UUID PRIMARY KEY REFERENCES matutrade_signals(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('tp', 'sl', 'cancelled', 'expired')),
  exit_price NUMERIC(20, 8),
  closed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. Backtesting
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_backtest_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  strategy_id TEXT NOT NULL REFERENCES matutrade_strategies(id),
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id),
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m', '5m', '15m', '1h', '4h', '1d', '1w')),
  params JSONB NOT NULL DEFAULT '{}'::jsonb,
  spread NUMERIC(20, 8) NOT NULL DEFAULT 0,
  commission NUMERIC(20, 8) NOT NULL DEFAULT 0,
  slippage NUMERIC(20, 8) NOT NULL DEFAULT 0,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  sample TEXT NOT NULL CHECK (sample IN ('in', 'out', 'forward')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_backtest_trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES matutrade_backtest_runs(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('buy', 'sell')),
  entry NUMERIC(20, 8) NOT NULL,
  stop_loss NUMERIC(20, 8) NOT NULL,
  take_profit NUMERIC(20, 8) NOT NULL,
  exit_price NUMERIC(20, 8),
  result_r NUMERIC(20, 8),
  opened_at TIMESTAMPTZ NOT NULL,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_backtest_stats (
  run_id UUID PRIMARY KEY REFERENCES matutrade_backtest_runs(id) ON DELETE CASCADE,
  trades INTEGER NOT NULL DEFAULT 0,
  win_rate NUMERIC(8, 4),
  profit_factor NUMERIC(20, 8),
  expectancy_r NUMERIC(20, 8),
  max_drawdown NUMERIC(20, 8),
  worst_streak INTEGER,
  equity_curve JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN matutrade_backtest_stats.win_rate IS 'Sale del backtest. No se inventa.';

-- -----------------------------------------------------------------------------
-- 7. Planificador y gestión de riesgo
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_trade_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id),
  direction TEXT NOT NULL CHECK (direction IN ('buy', 'sell')),
  order_type TEXT NOT NULL DEFAULT 'market'
    CHECK (order_type IN ('market', 'buy_limit', 'sell_limit', 'buy_stop', 'sell_stop')),
  entry NUMERIC(20, 8) NOT NULL,
  stop_loss NUMERIC(20, 8) NOT NULL,
  take_profit NUMERIC(20, 8) NOT NULL,
  lot NUMERIC(20, 8) NOT NULL,
  risk_usd NUMERIC(20, 8) NOT NULL,
  reward_r NUMERIC(20, 8),
  broker_entry NUMERIC(20, 8),
  broker_stop_loss NUMERIC(20, 8),
  broker_take_profit NUMERIC(20, 8),
  checklist_ok BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (direction = 'buy' AND stop_loss < entry AND entry < take_profit)
    OR (direction = 'sell' AND take_profit < entry AND entry < stop_loss)
  )
);

CREATE TABLE IF NOT EXISTS matutrade_risk_rules (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  risk_pct NUMERIC(6, 3) NOT NULL DEFAULT 1 CHECK (risk_pct BETWEEN 0.1 AND 3),
  daily_loss_pct NUMERIC(6, 3) NOT NULL DEFAULT 3 CHECK (daily_loss_pct BETWEEN 0.1 AND 10),
  max_correlated INTEGER NOT NULL DEFAULT 2 CHECK (max_correlated BETWEEN 1 AND 5),
  pause_after_losses INTEGER NOT NULL DEFAULT 3,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_daily_risk_usage (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  loss_usd NUMERIC(20, 8) NOT NULL DEFAULT 0,
  trades INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, day)
);

-- -----------------------------------------------------------------------------
-- 8. Diario y conexión MT5
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_journal_trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('manual', 'mt5', 'paper', 'csv')),
  external_ticket TEXT,
  instrument_id UUID REFERENCES matutrade_instruments(id),
  strategy_id TEXT REFERENCES matutrade_strategies(id),
  direction TEXT CHECK (direction IN ('buy', 'sell')),
  result_usd NUMERIC(20, 8),
  result_r NUMERIC(20, 8),
  emotion TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  screenshot_url TEXT NOT NULL DEFAULT '',
  followed_plan BOOLEAN,
  opened_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_journal_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS matutrade_journal_trade_tags (
  trade_id UUID NOT NULL REFERENCES matutrade_journal_trades(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES matutrade_journal_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (trade_id, tag_id)
);

CREATE TABLE IF NOT EXISTS matutrade_mt5_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  method TEXT NOT NULL DEFAULT 'investor',
  login TEXT NOT NULL,
  server TEXT NOT NULL,
  secret_encrypted TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ok', 'error', 'revoked')),
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN matutrade_mt5_connections.secret_encrypted IS 'Solo investor password, cifrada. Nunca la contraseña maestra.';

CREATE TABLE IF NOT EXISTS matutrade_csv_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  rows_ok INTEGER NOT NULL DEFAULT 0,
  rows_error INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- El libro actual se conserva y se amplía. user_id sigue siendo TEXT, como hoy.
-- Si estas tablas todavía no existen, se crean con la forma actual y luego se amplían.
CREATE TABLE IF NOT EXISTS matutrade_reads (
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
);

CREATE TABLE IF NOT EXISTS matutrade_positions (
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
);

ALTER TABLE matutrade_positions ADD COLUMN IF NOT EXISTS stop_loss NUMERIC(20, 8);
ALTER TABLE matutrade_positions ADD COLUMN IF NOT EXISTS take_profit NUMERIC(20, 8);
ALTER TABLE matutrade_positions ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'paper';

ALTER TABLE matutrade_reads ADD COLUMN IF NOT EXISTS timeframe TEXT;
ALTER TABLE matutrade_reads ADD COLUMN IF NOT EXISTS traffic_light TEXT;

-- -----------------------------------------------------------------------------
-- 9. Alertas y notificaciones
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('traffic_light', 'price_cross', 'strategy_signal', 'near_sl_tp', 'news')),
  condition JSONB NOT NULL DEFAULT '{}'::jsonb,
  channels TEXT[] NOT NULL DEFAULT ARRAY['in_app']::TEXT[],
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_alert_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID NOT NULL REFERENCES matutrade_alerts(id) ON DELETE CASCADE,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  fired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_notification_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'web_push', 'email', 'telegram', 'webhook', 'tower')),
  address TEXT NOT NULL DEFAULT '',
  pairing_code TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, channel, address)
);

CREATE TABLE IF NOT EXISTS matutrade_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('web_push', 'tower')),
  endpoint TEXT NOT NULL DEFAULT '',
  pairing_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_quiet_hours (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  starts_local TEXT NOT NULL DEFAULT '22:00',
  ends_local TEXT NOT NULL DEFAULT '07:00',
  timezone TEXT NOT NULL DEFAULT 'America/Bogota',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 10. Academia y simulador
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_learning_paths (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path_id TEXT NOT NULL REFERENCES matutrade_learning_paths(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  required_plan TEXT NOT NULL DEFAULT 'free' CHECK (required_plan IN ('free', 'pro', 'elite')),
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES matutrade_lessons(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_quiz_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES matutrade_quiz_questions(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_lesson_progress (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES matutrade_lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS matutrade_quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES matutrade_lessons(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_glossary_terms (
  slug TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  definition TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_simulator_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES matutrade_instruments(id),
  timeframe TEXT CHECK (timeframe IN ('1m', '5m', '15m', '1h', '4h', '1d', '1w')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_paper_accounts (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  balance NUMERIC(20, 8) NOT NULL DEFAULT 1000,
  currency TEXT NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_paper_trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES matutrade_instruments(id),
  direction TEXT NOT NULL CHECK (direction IN ('buy', 'sell')),
  lot NUMERIC(20, 8) NOT NULL,
  entry NUMERIC(20, 8) NOT NULL,
  stop_loss NUMERIC(20, 8),
  take_profit NUMERIC(20, 8),
  exit_price NUMERIC(20, 8),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE matutrade_paper_trades IS 'Práctica nueva. matutrade_positions se conserva como libro actual.';

-- -----------------------------------------------------------------------------
-- 11. Onboarding y seguimiento
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_onboarding_progress (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  steps_done TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  tours_seen TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  apprentice_mode BOOLEAN NOT NULL DEFAULT TRUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_onboarding_steps (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_user_levels (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_user_achievements (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES matutrade_achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS matutrade_user_streaks (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  current_days INTEGER NOT NULL DEFAULT 0,
  best_days INTEGER NOT NULL DEFAULT 0,
  last_day DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 12. Reportes
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_report_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  period TEXT NOT NULL CHECK (period IN ('week', 'month')),
  period_start DATE NOT NULL,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, period, period_start)
);

CREATE TABLE IF NOT EXISTS matutrade_data_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  format TEXT NOT NULL CHECK (format IN ('pdf', 'csv', 'json')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 13. Comunidad y moderación
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES matutrade_instruments(id),
  direction TEXT CHECK (direction IN ('buy', 'sell', 'wait')),
  levels JSONB NOT NULL DEFAULT '{}'::jsonb,
  reasoning TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  auto_result TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (char_length(reasoning) >= 20)
);

CREATE TABLE IF NOT EXISTS matutrade_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES matutrade_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_reactions (
  post_id UUID NOT NULL REFERENCES matutrade_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'util',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS matutrade_saved_posts (
  post_id UUID NOT NULL REFERENCES matutrade_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS matutrade_content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES matutrade_posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES matutrade_comments(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id UUID NOT NULL REFERENCES profiles(id),
  target_user_id UUID REFERENCES profiles(id),
  post_id UUID REFERENCES matutrade_posts(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_banned_words (
  word TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 14. Bot copiloto
-- Solo modelo de datos. La ejecución no se implementa en esta fase.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_bot_configs (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  mode TEXT NOT NULL DEFAULT 'copilot' CHECK (mode IN ('copilot', 'auto')),
  max_risk_pct NUMERIC(6, 3) NOT NULL DEFAULT 1 CHECK (max_risk_pct BETWEEN 0.1 AND 3),
  daily_loss_pct NUMERIC(6, 3) NOT NULL DEFAULT 3,
  max_trades_day INTEGER NOT NULL DEFAULT 3,
  allowed_symbols TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  allowed_hours TEXT NOT NULL DEFAULT '',
  kill_switch BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_bot_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  decision TEXT NOT NULL,
  detail JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 15. Legal, consentimientos y auditoría
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_legal_documents (
  id TEXT NOT NULL,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id, version)
);

CREATE TABLE IF NOT EXISTS matutrade_user_consents (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  document_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, document_id, version)
);

ALTER TABLE matutrade_user_consents
  DROP CONSTRAINT IF EXISTS matutrade_user_consents_doc_fk;
ALTER TABLE matutrade_user_consents
  ADD CONSTRAINT matutrade_user_consents_doc_fk
  FOREIGN KEY (document_id, version) REFERENCES matutrade_legal_documents(id, version);

CREATE TABLE IF NOT EXISTS matutrade_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  detail JSONB NOT NULL DEFAULT '{}'::jsonb,
  prev_hash TEXT NOT NULL DEFAULT 'genesis',
  hash TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE matutrade_audit_logs IS 'Bitácora inmutable. Sin updated_at a propósito.';

-- -----------------------------------------------------------------------------
-- 16. Configuración y feature flags
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS matutrade_app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  plan_id TEXT REFERENCES matutrade_plans(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_watchlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Principal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matutrade_watchlist_items (
  watchlist_id UUID NOT NULL REFERENCES matutrade_watchlists(id) ON DELETE CASCADE,
  instrument_id UUID NOT NULL REFERENCES matutrade_instruments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (watchlist_id, instrument_id)
);

-- -----------------------------------------------------------------------------
-- 17. Vistas
-- -----------------------------------------------------------------------------

CREATE OR REPLACE VIEW matutrade_v_strategy_public_stats AS
SELECT
  r.strategy_id,
  i.symbol,
  i.asset_class,
  r.timeframe,
  r.sample,
  s.trades,
  s.win_rate,
  s.profit_factor,
  s.expectancy_r,
  s.max_drawdown,
  s.worst_streak
FROM matutrade_backtest_runs r
JOIN matutrade_backtest_stats s ON s.run_id = r.id
JOIN matutrade_instruments i ON i.id = r.instrument_id
WHERE r.user_id IS NULL;

COMMENT ON VIEW matutrade_v_strategy_public_stats IS 'Estadísticas públicas. Backtest y forward van en sample, por separado.';

CREATE OR REPLACE VIEW matutrade_v_user_journal_stats AS
WITH closed AS (
  SELECT
    j.user_id,
    j.id,
    COALESCE(i.symbol, 'sin-mercado') AS symbol,
    j.result_usd,
    j.result_r,
    COALESCE(j.closed_at, j.created_at) AS closed_at,
    COALESCE(p.timezone, 'America/Bogota') AS tz
  FROM matutrade_journal_trades j
  LEFT JOIN matutrade_instruments i ON i.id = j.instrument_id
  LEFT JOIN matutrade_user_profiles p ON p.user_id = j.user_id
  WHERE j.result_usd IS NOT NULL
),
ordered AS (
  SELECT
    c.*,
    SUM(c.result_usd) OVER (
      PARTITION BY c.user_id
      ORDER BY c.closed_at, c.id
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS equity
  FROM closed c
),
peaks AS (
  SELECT
    o.*,
    MAX(o.equity) OVER (
      PARTITION BY o.user_id
      ORDER BY o.closed_at, o.id
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS peak
  FROM ordered o
),
drawdown AS (
  SELECT user_id, MAX(peak - equity) AS max_drawdown
  FROM peaks
  GROUP BY user_id
),
market_pnl AS (
  SELECT user_id, symbol, SUM(result_usd) AS pnl
  FROM closed
  GROUP BY user_id, symbol
),
best_market AS (
  SELECT DISTINCT ON (user_id) user_id, symbol AS best_market
  FROM market_pnl
  ORDER BY user_id, pnl DESC, symbol
),
worst_market AS (
  SELECT DISTINCT ON (user_id) user_id, symbol AS worst_market
  FROM market_pnl
  ORDER BY user_id, pnl ASC, symbol
),
hour_pnl AS (
  SELECT
    user_id,
    EXTRACT(HOUR FROM (closed_at AT TIME ZONE tz))::INTEGER AS hour_local,
    SUM(result_usd) AS pnl
  FROM closed
  GROUP BY user_id, EXTRACT(HOUR FROM (closed_at AT TIME ZONE tz))::INTEGER
),
best_hour AS (
  SELECT DISTINCT ON (user_id) user_id, hour_local AS best_hour
  FROM hour_pnl
  ORDER BY user_id, pnl DESC, hour_local
),
worst_hour AS (
  SELECT DISTINCT ON (user_id) user_id, hour_local AS worst_hour
  FROM hour_pnl
  ORDER BY user_id, pnl ASC, hour_local
)
SELECT
  c.user_id,
  COUNT(*) AS closed_trades,
  AVG(CASE WHEN c.result_usd > 0 THEN 1 ELSE 0 END) AS win_rate,
  AVG(c.result_r) AS avg_r,
  SUM(c.result_usd) AS result_usd,
  COALESCE(d.max_drawdown, 0) AS max_drawdown,
  bm.best_market,
  wm.worst_market,
  bh.best_hour,
  wh.worst_hour
FROM closed c
LEFT JOIN drawdown d ON d.user_id = c.user_id
LEFT JOIN best_market bm ON bm.user_id = c.user_id
LEFT JOIN worst_market wm ON wm.user_id = c.user_id
LEFT JOIN best_hour bh ON bh.user_id = c.user_id
LEFT JOIN worst_hour wh ON wh.user_id = c.user_id
GROUP BY
  c.user_id,
  d.max_drawdown,
  bm.best_market,
  wm.worst_market,
  bh.best_hour,
  wh.worst_hour;

COMMENT ON VIEW matutrade_v_user_journal_stats IS 'Aciertos, R, resultado, drawdown y mejor o peor mercado y hora. La hora usa la zona del perfil.';

CREATE OR REPLACE VIEW matutrade_v_user_onboarding_status AS
SELECT
  p.user_id,
  COALESCE(array_length(p.steps_done, 1), 0) AS steps_done,
  (SELECT COUNT(*) FROM matutrade_onboarding_steps) AS steps_total,
  CASE
    WHEN (SELECT COUNT(*) FROM matutrade_onboarding_steps) = 0 THEN 0
    ELSE ROUND(
      100.0 * COALESCE(array_length(p.steps_done, 1), 0)
      / (SELECT COUNT(*) FROM matutrade_onboarding_steps)
    )
  END AS pct_complete
FROM matutrade_onboarding_progress p;

CREATE OR REPLACE VIEW matutrade_v_active_alerts_by_market AS
SELECT
  instrument_id,
  alert_type,
  COUNT(*) AS active_alerts
FROM matutrade_alerts
WHERE active = TRUE
GROUP BY instrument_id, alert_type;

-- -----------------------------------------------------------------------------
-- 18. Funciones y triggers
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION matutrade_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION matutrade_forbid_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Esta tabla de MatuTrade es de solo inserción';
END;
$$;

CREATE OR REPLACE FUNCTION matutrade_chain_hash()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  previous TEXT;
BEGIN
  IF TG_TABLE_NAME = 'matutrade_signals' THEN
    SELECT hash INTO previous FROM matutrade_signals ORDER BY created_at DESC, id DESC LIMIT 1;
    NEW.prev_hash := COALESCE(NULLIF(previous, ''), 'genesis');
    NEW.hash := encode(digest(
      NEW.prev_hash || '|' || NEW.id::text || '|' || NEW.created_at::text || '|' ||
      NEW.strategy_id || '|' || NEW.strategy_version::text || '|' || NEW.instrument_id::text || '|' ||
      NEW.timeframe || '|' || NEW.direction || '|' || NEW.entry::text || '|' ||
      NEW.stop_loss::text || '|' || NEW.take_profit::text || '|' || NEW.candle_ts::text,
      'sha256'
    ), 'hex');
  ELSE
    SELECT hash INTO previous FROM matutrade_audit_logs ORDER BY created_at DESC, id DESC LIMIT 1;
    NEW.prev_hash := COALESCE(NULLIF(previous, ''), 'genesis');
    NEW.hash := encode(digest(
      NEW.prev_hash || '|' || NEW.id::text || '|' || NEW.created_at::text || '|' ||
      COALESCE(NEW.user_id::text, '') || '|' || NEW.action || '|' || NEW.detail::text,
      'sha256'
    ), 'hex');
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION matutrade_calc_lot_size(
  p_instrument_id UUID,
  p_risk_usd NUMERIC,
  p_sl_distance NUMERIC
)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
  pip NUMERIC(20, 8);
  pip_value NUMERIC(20, 8);
  step NUMERIC(20, 8);
  min_lot NUMERIC(20, 8);
  raw NUMERIC(20, 8);
BEGIN
  SELECT pip_size, pip_value_per_lot, lot_step, matutrade_instruments.min_lot
    INTO pip, pip_value, step, min_lot
  FROM matutrade_instruments
  WHERE id = p_instrument_id;

  IF pip IS NULL OR pip = 0 OR pip_value IS NULL OR pip_value = 0 OR p_sl_distance IS NULL OR p_sl_distance <= 0 THEN
    RETURN NULL;
  END IF;

  raw := p_risk_usd / ((p_sl_distance / pip) * pip_value);
  raw := FLOOR(raw / step) * step;
  IF raw < min_lot THEN
    RETURN 0;
  END IF;
  RETURN raw;
END;
$$;

COMMENT ON FUNCTION matutrade_calc_lot_size IS 'Apoyo. La fuente de verdad del lote es el código de la aplicación.';

CREATE OR REPLACE FUNCTION matutrade_check_daily_loss()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  cap NUMERIC(20, 8);
  used NUMERIC(20, 8);
  capital NUMERIC(20, 8);
BEGIN
  SELECT daily_loss_pct INTO cap FROM matutrade_risk_rules WHERE user_id = NEW.user_id;
  SELECT matutrade_user_profiles.capital INTO capital FROM matutrade_user_profiles WHERE user_id = NEW.user_id;
  SELECT loss_usd INTO used FROM matutrade_daily_risk_usage
    WHERE user_id = NEW.user_id AND day = (NOW() AT TIME ZONE 'America/Bogota')::date;
  IF cap IS NOT NULL AND capital IS NOT NULL AND COALESCE(used, 0) >= (capital * cap / 100.0) THEN
    RAISE EXCEPTION 'Se alcanzó el límite diario de pérdida';
  END IF;
  RETURN NEW;
END;
$$;

-- Triggers de updated_at. Se recrean para que el script se pueda repetir.
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'matutrade_user_profiles', 'matutrade_user_roles', 'matutrade_plans', 'matutrade_plan_features',
    'matutrade_subscriptions', 'matutrade_payments', 'matutrade_invoices', 'matutrade_coupons',
    'matutrade_referrals', 'matutrade_brokers', 'matutrade_instruments', 'matutrade_broker_symbols',
    'matutrade_user_broker_offsets', 'matutrade_candles', 'matutrade_economic_events', 'matutrade_market_sessions',
    'matutrade_traffic_light_states', 'matutrade_strategies', 'matutrade_strategy_versions',
    'matutrade_signal_outcomes', 'matutrade_backtest_runs', 'matutrade_backtest_trades', 'matutrade_backtest_stats',
    'matutrade_trade_plans', 'matutrade_risk_rules', 'matutrade_daily_risk_usage', 'matutrade_journal_trades',
    'matutrade_journal_tags', 'matutrade_journal_trade_tags', 'matutrade_mt5_connections', 'matutrade_csv_imports', 'matutrade_alerts',
    'matutrade_alert_events', 'matutrade_notification_channels', 'matutrade_devices', 'matutrade_notifications',
    'matutrade_quiet_hours', 'matutrade_learning_paths', 'matutrade_lessons', 'matutrade_quiz_questions',
    'matutrade_quiz_options', 'matutrade_lesson_progress', 'matutrade_quiz_attempts', 'matutrade_glossary_terms',
    'matutrade_simulator_sessions', 'matutrade_paper_accounts', 'matutrade_paper_trades',
    'matutrade_onboarding_progress', 'matutrade_onboarding_steps', 'matutrade_user_levels', 'matutrade_achievements',
    'matutrade_user_achievements', 'matutrade_user_streaks', 'matutrade_report_snapshots', 'matutrade_data_exports', 'matutrade_posts',
    'matutrade_comments', 'matutrade_reactions', 'matutrade_saved_posts', 'matutrade_content_reports', 'matutrade_moderation_actions', 'matutrade_banned_words',
    'matutrade_bot_configs', 'matutrade_bot_actions', 'matutrade_legal_documents', 'matutrade_user_consents',
    'matutrade_app_settings', 'matutrade_feature_flags', 'matutrade_announcements', 'matutrade_feedback',
    'matutrade_watchlists', 'matutrade_watchlist_items'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', t || '_updated', t);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION matutrade_set_updated_at()',
      t || '_updated',
      t
    );
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS matutrade_signals_hash ON matutrade_signals;
CREATE TRIGGER matutrade_signals_hash
  BEFORE INSERT ON matutrade_signals
  FOR EACH ROW EXECUTE FUNCTION matutrade_chain_hash();

DROP TRIGGER IF EXISTS matutrade_signals_no_update ON matutrade_signals;
CREATE TRIGGER matutrade_signals_no_update
  BEFORE UPDATE OR DELETE ON matutrade_signals
  FOR EACH ROW EXECUTE FUNCTION matutrade_forbid_mutation();

DROP TRIGGER IF EXISTS matutrade_audit_hash ON matutrade_audit_logs;
CREATE TRIGGER matutrade_audit_hash
  BEFORE INSERT ON matutrade_audit_logs
  FOR EACH ROW EXECUTE FUNCTION matutrade_chain_hash();

DROP TRIGGER IF EXISTS matutrade_audit_no_update ON matutrade_audit_logs;
CREATE TRIGGER matutrade_audit_no_update
  BEFORE UPDATE OR DELETE ON matutrade_audit_logs
  FOR EACH ROW EXECUTE FUNCTION matutrade_forbid_mutation();

DROP TRIGGER IF EXISTS matutrade_trade_plans_daily_loss ON matutrade_trade_plans;
CREATE TRIGGER matutrade_trade_plans_daily_loss
  BEFORE INSERT ON matutrade_trade_plans
  FOR EACH ROW EXECUTE FUNCTION matutrade_check_daily_loss();

-- -----------------------------------------------------------------------------
-- 19. Índices
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS matutrade_subscriptions_user_idx ON matutrade_subscriptions (user_id, status);
CREATE INDEX IF NOT EXISTS matutrade_candles_lookup_idx ON matutrade_candles (instrument_id, timeframe, ts DESC);
CREATE INDEX IF NOT EXISTS matutrade_signals_instrument_idx ON matutrade_signals (instrument_id, candle_ts DESC);
CREATE INDEX IF NOT EXISTS matutrade_alerts_active_idx ON matutrade_alerts (instrument_id, active);
CREATE INDEX IF NOT EXISTS matutrade_notifications_user_idx ON matutrade_notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS matutrade_journal_user_idx ON matutrade_journal_trades (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS matutrade_posts_created_idx ON matutrade_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS matutrade_traffic_lookup_idx ON matutrade_traffic_light_states (instrument_id, timeframe, ts DESC);
CREATE INDEX IF NOT EXISTS matutrade_alerts_user_idx ON matutrade_alerts (user_id, active);
CREATE INDEX IF NOT EXISTS matutrade_trade_plans_user_idx ON matutrade_trade_plans (user_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 20. Seguridad por filas
-- La API entra con la service key del servidor. RLS queda activa para que
-- un cliente con el token del usuario no lea filas ajenas, si MatuDB la aplica.
-- -----------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regprocedure('auth.uid()') IS NULL THEN
    RAISE NOTICE 'MatuDB no expone auth.uid(). Se omite RLS. La API sigue cerrada con la service key.';
    RETURN;
  END IF;

  ALTER TABLE matutrade_user_profiles ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_trade_plans ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_journal_trades ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_alerts ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_notifications ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_watchlists ENABLE ROW LEVEL SECURITY;
  ALTER TABLE matutrade_posts ENABLE ROW LEVEL SECURITY;

  DROP POLICY IF EXISTS matutrade_profiles_own ON matutrade_user_profiles;
  CREATE POLICY matutrade_profiles_own ON matutrade_user_profiles
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_plans_own ON matutrade_trade_plans;
  CREATE POLICY matutrade_plans_own ON matutrade_trade_plans
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_journal_own ON matutrade_journal_trades;
  CREATE POLICY matutrade_journal_own ON matutrade_journal_trades
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_alerts_own ON matutrade_alerts;
  CREATE POLICY matutrade_alerts_own ON matutrade_alerts
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_notifications_own ON matutrade_notifications;
  CREATE POLICY matutrade_notifications_own ON matutrade_notifications
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_watchlists_own ON matutrade_watchlists;
  CREATE POLICY matutrade_watchlists_own ON matutrade_watchlists
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

  DROP POLICY IF EXISTS matutrade_posts_read ON matutrade_posts;
  CREATE POLICY matutrade_posts_read ON matutrade_posts
    FOR SELECT USING (TRUE);

  DROP POLICY IF EXISTS matutrade_posts_own ON matutrade_posts;
  CREATE POLICY matutrade_posts_own ON matutrade_posts
    FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
END $$;

-- -----------------------------------------------------------------------------
-- Comentarios de las tablas clave
-- -----------------------------------------------------------------------------

COMMENT ON TABLE matutrade_user_roles IS 'Roles de MatuTrade: user, moderator y admin.';
COMMENT ON TABLE matutrade_plans IS 'Planes Gratis, Pro y Élite. No usa public.plans.';
COMMENT ON TABLE matutrade_subscriptions IS 'Plan contratado por el usuario.';
COMMENT ON TABLE matutrade_payments IS 'Cobros de Wompi, Stripe o manuales.';
COMMENT ON TABLE matutrade_brokers IS 'Brokers de referencia para el desfase de precio.';
COMMENT ON TABLE matutrade_broker_symbols IS 'Nombre del símbolo en cada broker.';
COMMENT ON TABLE matutrade_economic_events IS 'Calendario de noticias. El motor evita señales cerca de un evento alto.';
COMMENT ON TABLE matutrade_market_sessions IS 'Sesiones de mercado y su horario local.';
COMMENT ON TABLE matutrade_strategies IS 'Estrategias. verified solo después de validarlas.';
COMMENT ON TABLE matutrade_strategy_versions IS 'Parámetros y reglas públicas de cada versión.';
COMMENT ON TABLE matutrade_signal_outcomes IS 'Cierre de una señal. La señal original no se modifica.';
COMMENT ON TABLE matutrade_backtest_runs IS 'Corrida de backtest con costos y tipo de muestra.';
COMMENT ON TABLE matutrade_backtest_trades IS 'Operaciones de una corrida.';
COMMENT ON TABLE matutrade_backtest_stats IS 'Resumen calculado. El porcentaje de acierto no se inventa.';
COMMENT ON TABLE matutrade_trade_plans IS 'Plan con entrada, stop, objetivo, lote y valores del broker.';
COMMENT ON TABLE matutrade_risk_rules IS 'Límites de riesgo del usuario.';
COMMENT ON TABLE matutrade_daily_risk_usage IS 'Pérdida acumulada del día.';
COMMENT ON TABLE matutrade_journal_trades IS 'Diario de operaciones.';
COMMENT ON TABLE matutrade_mt5_connections IS 'Conexión de solo lectura. El secreto va cifrado.';
COMMENT ON TABLE matutrade_alerts IS 'Alertas activas del usuario.';
COMMENT ON TABLE matutrade_notifications IS 'Bandeja de avisos.';
COMMENT ON TABLE matutrade_lessons IS 'Lecciones de la academia.';
COMMENT ON TABLE matutrade_glossary_terms IS 'Definiciones para la ayuda contextual.';
COMMENT ON TABLE matutrade_onboarding_progress IS 'Avance de Primeros pasos.';
COMMENT ON TABLE matutrade_posts IS 'Ideas de la comunidad. El razonamiento es obligatorio.';
COMMENT ON TABLE matutrade_bot_configs IS 'Límites del copiloto. La ejecución no está activa.';
COMMENT ON TABLE matutrade_legal_documents IS 'Textos legales versionados.';
COMMENT ON TABLE matutrade_user_consents IS 'Aceptación de términos, privacidad y riesgo.';
COMMENT ON TABLE matutrade_feature_flags IS 'Banderas por función y plan.';
COMMENT ON TABLE matutrade_watchlists IS 'Listas de seguimiento.';

-- -----------------------------------------------------------------------------
-- 21. Datos semilla
-- -----------------------------------------------------------------------------

INSERT INTO matutrade_plans (id, name, price_cop, price_usd) VALUES
  ('free', 'Gratis', 0, 0),
  ('pro', 'Pro', 39900, 0),
  ('elite', 'Élite', 99900, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_plan_features (plan_id, feature_key, limit_value, enabled) VALUES
  ('free', 'active_alerts', 3, TRUE),
  ('free', 'markets', 8, TRUE),
  ('free', 'backtests_per_day', 1, TRUE),
  ('pro', 'active_alerts', 30, TRUE),
  ('pro', 'markets', 40, TRUE),
  ('pro', 'backtests_per_day', 20, TRUE),
  ('elite', 'active_alerts', NULL, TRUE),
  ('elite', 'markets', NULL, TRUE),
  ('elite', 'backtests_per_day', NULL, TRUE)
ON CONFLICT (plan_id, feature_key) DO NOTHING;

INSERT INTO matutrade_brokers (slug, name) VALUES
  ('xm', 'XM'),
  ('exness', 'Exness'),
  ('ic-markets', 'IC Markets'),
  ('pepperstone', 'Pepperstone')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO matutrade_instruments
  (symbol, name, asset_class, contract_size, pip_size, pip_value_per_lot, min_lot, lot_step, decimals, sessions, quote_currency)
VALUES
  ('EURUSD', 'Euro / dólar', 'forex', 100000, 0.0001, 10, 0.01, 0.01, 5, 'london,newyork', 'USD'),
  ('GBPUSD', 'Libra / dólar', 'forex', 100000, 0.0001, 10, 0.01, 0.01, 5, 'london,newyork', 'USD'),
  ('USDJPY', 'Dólar / yen', 'forex', 100000, 0.01, 9.10, 0.01, 0.01, 3, 'tokyo,london,newyork', 'JPY'),
  ('USDCAD', 'Dólar / dólar canadiense', 'forex', 100000, 0.0001, 7.40, 0.01, 0.01, 5, 'newyork', 'CAD'),
  ('AUDUSD', 'Dólar australiano / dólar', 'forex', 100000, 0.0001, 10, 0.01, 0.01, 5, 'sydney,london', 'USD'),
  ('NZDUSD', 'Dólar neozelandés / dólar', 'forex', 100000, 0.0001, 10, 0.01, 0.01, 5, 'sydney,london', 'USD'),
  ('EURGBP', 'Euro / libra', 'forex', 100000, 0.0001, 12.70, 0.01, 0.01, 5, 'london', 'GBP'),
  ('EURJPY', 'Euro / yen', 'forex', 100000, 0.01, 9.10, 0.01, 0.01, 3, 'tokyo,london', 'JPY'),
  ('GBPJPY', 'Libra / yen', 'forex', 100000, 0.01, 9.10, 0.01, 0.01, 3, 'tokyo,london', 'JPY'),
  ('USDCHF', 'Dólar / franco', 'forex', 100000, 0.0001, 11.20, 0.01, 0.01, 5, 'london,newyork', 'CHF'),
  ('USDCOP', 'Dólar / peso', 'forex', 100000, 1, 25, 0.01, 0.01, 2, 'newyork', 'COP'),
  ('USDMXN', 'Dólar / peso mexicano', 'forex', 100000, 0.0001, 5.80, 0.01, 0.01, 5, 'newyork', 'MXN'),
  ('USDBRL', 'Dólar / real', 'forex', 100000, 0.0001, 1.90, 0.01, 0.01, 5, 'newyork', 'BRL'),
  ('XAUUSD', 'Oro', 'metal', 100, 0.01, 1, 0.01, 0.01, 2, 'london,newyork', 'USD'),
  ('XAGUSD', 'Plata', 'metal', 5000, 0.001, 5, 0.01, 0.01, 3, 'london,newyork', 'USD'),
  ('US30', 'Dow Jones', 'index', 1, 1, 1, 0.01, 0.01, 1, 'newyork', 'USD'),
  ('NAS100', 'Nasdaq 100', 'index', 1, 1, 1, 0.01, 0.01, 1, 'newyork', 'USD'),
  ('SPX500', 'S&P 500', 'index', 1, 0.1, 1, 0.01, 0.01, 1, 'newyork', 'USD'),
  ('GER40', 'DAX', 'index', 1, 0.1, 1, 0.01, 0.01, 1, 'london', 'EUR'),
  ('BTCUSD', 'Bitcoin', 'crypto', 1, 1, 1, 0.01, 0.01, 2, '24h', 'USD'),
  ('ETHUSD', 'Ether', 'crypto', 1, 0.1, 1, 0.01, 0.01, 2, '24h', 'USD'),
  ('SOLUSD', 'Solana', 'crypto', 1, 0.01, 1, 0.01, 0.01, 3, '24h', 'USD'),
  ('BNBUSD', 'BNB', 'crypto', 1, 0.01, 1, 0.01, 0.01, 2, '24h', 'USD'),
  ('XRPUSD', 'XRP', 'crypto', 1, 0.0001, 1, 0.01, 0.01, 4, '24h', 'USD'),
  ('ADAUSD', 'Cardano', 'crypto', 1, 0.0001, 1, 0.01, 0.01, 4, '24h', 'USD'),
  ('DOGEUSD', 'Dogecoin', 'crypto', 1, 0.00001, 1, 0.01, 0.01, 5, '24h', 'USD'),
  ('AAPL', 'Apple', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('MSFT', 'Microsoft', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('NVDA', 'NVIDIA', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('TSLA', 'Tesla', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('AMZN', 'Amazon', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('GOOGL', 'Alphabet', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('META', 'Meta', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('NFLX', 'Netflix', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('AMD', 'AMD', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('JPM', 'JPMorgan', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('XOM', 'Exxon', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('KO', 'Coca-Cola', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('DIS', 'Disney', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD'),
  ('BA', 'Boeing', 'stock', 1, 0.01, 0.01, 1, 1, 2, 'newyork', 'USD')
ON CONFLICT (symbol) DO NOTHING;

INSERT INTO matutrade_broker_symbols (broker_id, instrument_id, broker_symbol)
SELECT b.id, i.id, CASE
  WHEN b.slug = 'exness' AND i.symbol = 'ETHUSD' THEN 'ETHUSDm'
  WHEN b.slug = 'xm' AND i.symbol = 'ETHUSD' THEN 'ETHUSD'
  ELSE i.symbol
END
FROM matutrade_brokers b
CROSS JOIN matutrade_instruments i
WHERE i.symbol IN ('EURUSD', 'ETHUSD', 'XAUUSD', 'BTCUSD')
ON CONFLICT (broker_id, instrument_id) DO NOTHING;

INSERT INTO matutrade_market_sessions (id, name, timezone, opens_local, closes_local) VALUES
  ('sydney', 'Sídney', 'Australia/Sydney', '07:00', '16:00'),
  ('tokyo', 'Tokio', 'Asia/Tokyo', '09:00', '18:00'),
  ('london', 'Londres', 'Europe/London', '08:00', '17:00'),
  ('newyork', 'Nueva York', 'America/New_York', '08:00', '17:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_strategies (id, name, status, summary) VALUES
  ('trend-traffic-light', 'Semáforo de tendencia', 'review', 'EMA 9/21/50/200, vector de temporalidad mayor y filtro de lateralidad.'),
  ('ema-pullback', 'Pullback a la EMA', 'review', 'Con semáforo verde o rojo, el precio vuelve a la zona EMA21–EMA50.'),
  ('atr-breakout', 'Ruptura por ATR', 'review', 'Sale de un rango de al menos 12 velas con cuerpo mayor a 0.6 ATR.'),
  ('london-open', 'Apertura de Londres', 'review', 'Ruptura del rango asiático entre 2 y 5 a. m., hora de Colombia.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_strategy_versions (strategy_id, version, params, rules_text)
SELECT v.strategy_id, 1, v.params::jsonb, v.rules_text
FROM (VALUES
  ('trend-traffic-light', '{"ema":[9,21,50,200],"adxMin":18,"slopeBars":5}', 'Verde: abanico alcista y vector alcista. Rojo: lo contrario. Dorado: cualquier otro caso, o ADX menor a 18.'),
  ('ema-pullback', '{"zone":["ema21","ema50"],"swing":10,"atrStop":1.5,"rewardR":2}', 'El precio toca EMA21–EMA50 y cierra a favor. Stop: el más amplio entre el swing de 10 velas y 1.5 ATR. Objetivo: 2R.'),
  ('atr-breakout', '{"rangeBars":12,"rangeAtr":3,"bodyAtr":0.6,"rewardR":2}', 'Tras al menos 12 velas de rango, una vela cierra fuera con cuerpo mayor a 0.6 ATR.'),
  ('london-open', '{"asiaStart":"19:00","asiaEnd":"02:00","breakStart":"02:00","breakEnd":"05:00","flatAt":"11:00","tz":"America/Bogota"}', 'Rango asiático de 7 p. m. a 2 a. m. Ruptura entre 2 y 5 a. m. a favor del vector de 1 hora. Cierre a las 11 a. m.')
) AS v(strategy_id, params, rules_text)
WHERE NOT EXISTS (
  SELECT 1 FROM matutrade_strategy_versions s
  WHERE s.strategy_id = v.strategy_id AND s.version = 1
);

INSERT INTO matutrade_learning_paths (id, title, summary, position) VALUES
  ('primeros-pasos', 'Primeros pasos', 'Qué es MatuTrade y cómo leer el riesgo antes de mirar una señal.', 1),
  ('riesgo', 'Riesgo y lote', 'Capital, porcentaje de riesgo, stop y tamaño de posición.', 2),
  ('semaforo', 'Semáforo de tendencia', 'Las cuatro medias, el vector y cuándo el mercado pide esperar.', 3),
  ('sesiones', 'Sesiones y noticias', 'Londres, Nueva York y el cuidado alrededor de una noticia fuerte.', 4),
  ('diario', 'Diario y disciplina', 'Anotar la operación, la emoción y si se siguió el plan.', 5),
  ('backtest', 'Leer un backtest', 'Aciertos, pérdidas, rachas y por qué un porcentaje solo no basta.', 6),
  ('mt5', 'Del plan a MetaTrader 5', 'Copiar entrada, stop, objetivo y lote sin mover el riesgo.', 7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_lessons (path_id, slug, title, body, seo_title, seo_description, required_plan, position)
SELECT p.path_id, p.slug, p.title, p.body, p.title, p.body, 'free', p.position
FROM (VALUES
  ('primeros-pasos', 'que-es-matutrade', 'Qué es MatuTrade', 'Herramienta de análisis y educación. No administra dinero ni promete rentabilidad.', 1),
  ('primeros-pasos', 'aviso-de-riesgo', 'El aviso de riesgo', 'Operar puede hacer perder el capital. La decisión es tuya.', 2),
  ('riesgo', 'uno-por-ciento', 'El 1 por ciento', 'El riesgo por operación empieza en 1 por ciento y no pasa de 3.', 1),
  ('riesgo', 'calcular-lote', 'Calcular el lote', 'Lote = riesgo en dólares dividido entre pips de stop por valor del pip.', 2),
  ('semaforo', 'cuatro-emas', 'Las cuatro medias', 'EMA 9, 21, 50 y 200 en la temporalidad que estás mirando.', 1),
  ('semaforo', 'dorado-esperar', 'Dorado es esperar', 'Si no hay abanico y vector a favor, o el mercado está lateral, el semáforo queda dorado.', 2),
  ('sesiones', 'londres', 'La sesión de Londres', 'La apertura de Londres se lee en hora de Colombia.', 1),
  ('sesiones', 'noticias', 'Noticias de alto impacto', 'No hay señal de forex 30 minutos antes o después de una noticia fuerte.', 2),
  ('diario', 'anotar', 'Anotar la operación', 'Entrada, stop, resultado, emoción y si seguiste el plan.', 1),
  ('diario', 'tres-perdidas', 'Tres pérdidas seguidas', 'Después de tres pérdidas seguidas, la pausa es una sugerencia de riesgo, no una orden.', 2),
  ('backtest', 'numeros-reales', 'Números reales', 'El porcentaje de acierto solo vale si sale del backtest o del forward test, con las pérdidas.', 1),
  ('backtest', 'in-y-out', 'Muestra dentro y fuera', 'Una estrategia en revisión no se muestra como verificada.', 2),
  ('mt5', 'copiar-orden', 'Copiar la orden', 'Tipo de orden, volumen, stop y objetivo, sin separador de miles.', 1),
  ('mt5', 'desfase-broker', 'El desfase del broker', 'El precio del gráfico y el del broker pueden no ser el mismo.', 2)
) AS p(path_id, slug, title, body, position)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO matutrade_glossary_terms (slug, term, definition) VALUES
  ('pip', 'Pip', 'Unidad mínima habitual de movimiento de un par. En EURUSD es 0.0001.'),
  ('lote', 'Lote', 'Tamaño de la posición. En forex, 1 lote estándar suele ser 100000 unidades.'),
  ('spread', 'Spread', 'Diferencia entre el precio de compra y el de venta.'),
  ('stop-loss', 'Stop loss', 'Nivel donde la operación se cierra si el precio va en contra.'),
  ('take-profit', 'Take profit', 'Nivel donde la operación se cierra si el precio va a favor.'),
  ('r', 'R', 'El riesgo de la operación. Un objetivo de 2R busca el doble de lo arriesgado.'),
  ('drawdown', 'Drawdown', 'Caída desde el máximo de la curva de capital.'),
  ('ema', 'EMA', 'Media móvil exponencial. Pesa más las velas recientes.'),
  ('atr', 'ATR', 'Rango verdadero promedio. Mide cuánto se mueve el precio.'),
  ('adx', 'ADX', 'Fuerza de la tendencia. Por debajo de 18 el semáforo pide esperar.'),
  ('timeframe', 'Temporalidad', 'Duración de cada vela: 15 minutos, 1 hora, 1 día.'),
  ('htf', 'Temporalidad mayor', 'La vela más amplia que confirma o contradice la tendencia.'),
  ('semaforo', 'Semáforo', 'Verde a favor del alza, rojo a favor de la baja, dorado esperar.'),
  ('pullback', 'Pullback', 'Regreso del precio hacia la zona de las medias dentro de una tendencia.'),
  ('breakout', 'Ruptura', 'Cierre fuera de un rango, con cuerpo suficiente.'),
  ('backtest', 'Backtest', 'Prueba de una estrategia sobre velas pasadas, con costos.'),
  ('forward', 'Forward test', 'Seguimiento posterior, sin reescribir el historial.'),
  ('slippage', 'Deslizamiento', 'Diferencia entre el precio esperado y el precio obtenido.'),
  ('margen', 'Margen', 'Capital que el broker retiene para mantener la posición.'),
  ('apalancamiento', 'Apalancamiento', 'Operar un tamaño mayor que el capital. Aumenta ganancia y pérdida.'),
  ('sesion', 'Sesión', 'Horario de un mercado: Tokio, Londres o Nueva York.'),
  ('volatilidad', 'Volatilidad', 'Qué tanto cambia el precio en un periodo.'),
  ('tendencia', 'Tendencia', 'Dirección sostenida. No es una garantía de que continúe.'),
  ('rango', 'Rango', 'Precio que oscila entre un techo y un piso.'),
  ('soporte', 'Soporte', 'Zona donde el precio ha dejado de caer antes. Puede fallar.'),
  ('resistencia', 'Resistencia', 'Zona donde el precio ha dejado de subir antes. Puede fallar.'),
  ('vela', 'Vela', 'Apertura, máximo, mínimo y cierre de un periodo.'),
  ('cierre', 'Vela cerrada', 'Vela terminada. El motor no usa la vela que todavía se está formando.'),
  ('riesgo', 'Riesgo por operación', 'Porcentaje del capital que se pierde si salta el stop.'),
  ('capital', 'Capital', 'Dinero de la cuenta con el que se calcula el riesgo.'),
  ('correlacion', 'Correlación', 'Dos mercados que suelen moverse juntos. No se duplica el riesgo sin mirarlo.'),
  ('swap', 'Swap', 'Cargo o abono por dejar la posición de un día para otro.'),
  ('orden-limit', 'Orden limitada', 'Orden que espera un precio mejor que el actual.'),
  ('orden-stop', 'Orden stop', 'Orden que se activa cuando el precio llega a un nivel.'),
  ('paper', 'Cuenta de práctica', 'Operaciones simuladas. No mueven dinero real.'),
  ('diario', 'Diario', 'Registro de operaciones, emociones y si se siguió el plan.'),
  ('mt5', 'MetaTrader 5', 'Plataforma del broker. MatuTrade no envía la orden.'),
  ('desfase', 'Desfase', 'Diferencia entre el precio del gráfico y el precio del broker.'),
  ('noticia', 'Noticia de alto impacto', 'Dato económico que puede mover el precio con violencia.'),
  ('disciplina', 'Disciplina', 'Seguir el plan y el riesgo, incluso después de una pérdida.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO matutrade_onboarding_steps (id, title, position) VALUES
  ('riesgo', 'Aceptar el aviso de riesgo', 1),
  ('perfil', 'Completar experiencia, capital y riesgo', 2),
  ('mercado', 'Abrir un mercado en el radar', 3),
  ('grafico', 'Mirar el semáforo en el gráfico', 4),
  ('plan', 'Armar un plan con stop y lote', 5),
  ('diario', 'Anotar una operación de práctica', 6),
  ('academia', 'Terminar la primera lección', 7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_banned_words (word) VALUES
  ('garantizado'),
  ('señales vip'),
  ('senales vip'),
  ('deposita'),
  ('rentabilidad asegurada'),
  ('sin riesgo'),
  ('dinero fácil'),
  ('dinero facil')
ON CONFLICT (word) DO NOTHING;

INSERT INTO matutrade_legal_documents (id, version, title, body) VALUES
  ('terminos', 1, 'Términos de MatuTrade', 'MatuTrade es una herramienta de análisis y educación. No es un broker, no administra dinero de terceros y no da asesoría personalizada.'),
  ('privacidad', 1, 'Privacidad de MatuTrade', 'Los datos se tratan conforme a la Ley 1581 de 2012. No se pide la contraseña maestra de MetaTrader.'),
  ('riesgo', 1, 'Advertencia de riesgo', 'Operar forex, metales, índices, cripto y acciones puede hacer perder todo el capital. Ningún semáforo, señal o estadística garantiza un resultado.')
ON CONFLICT (id, version) DO NOTHING;

INSERT INTO matutrade_achievements (id, title, summary) VALUES
  ('primer-plan', 'Primer plan', 'Armaste un plan con stop y lote.'),
  ('primer-diario', 'Primer registro', 'Anotaste una operación en el diario.'),
  ('primera-leccion', 'Primera lección', 'Terminaste una lección de la academia.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO matutrade_app_settings (key, value) VALUES
  ('risk_default_pct', '1'::jsonb),
  ('risk_max_pct', '3'::jsonb),
  ('timezone_default', '"America/Bogota"'::jsonb)
ON CONFLICT (key) DO NOTHING;

INSERT INTO matutrade_feature_flags (key, enabled, plan_id) VALUES
  ('bot_copilot', FALSE, 'elite'),
  ('mt5_sync', FALSE, 'pro'),
  ('community', FALSE, 'free')
ON CONFLICT (key) DO NOTHING;

COMMIT;
