/** Nombres y estados del esquema de MatuTrade. El proyecto sigue en JavaScript. */

export const MATUTRADE_TABLES = [
  'matutrade_user_profiles',
  'matutrade_user_roles',
  'matutrade_plans',
  'matutrade_plan_features',
  'matutrade_subscriptions',
  'matutrade_payments',
  'matutrade_invoices',
  'matutrade_coupons',
  'matutrade_referrals',
  'matutrade_brokers',
  'matutrade_instruments',
  'matutrade_broker_symbols',
  'matutrade_user_broker_offsets',
  'matutrade_candles',
  'matutrade_economic_events',
  'matutrade_market_sessions',
  'matutrade_traffic_light_states',
  'matutrade_strategies',
  'matutrade_strategy_versions',
  'matutrade_signals',
  'matutrade_signal_outcomes',
  'matutrade_backtest_runs',
  'matutrade_backtest_trades',
  'matutrade_backtest_stats',
  'matutrade_trade_plans',
  'matutrade_risk_rules',
  'matutrade_daily_risk_usage',
  'matutrade_journal_trades',
  'matutrade_journal_tags',
  'matutrade_journal_trade_tags',
  'matutrade_mt5_connections',
  'matutrade_csv_imports',
  'matutrade_alerts',
  'matutrade_alert_events',
  'matutrade_notification_channels',
  'matutrade_devices',
  'matutrade_notifications',
  'matutrade_quiet_hours',
  'matutrade_learning_paths',
  'matutrade_lessons',
  'matutrade_quiz_questions',
  'matutrade_quiz_options',
  'matutrade_lesson_progress',
  'matutrade_quiz_attempts',
  'matutrade_glossary_terms',
  'matutrade_simulator_sessions',
  'matutrade_paper_accounts',
  'matutrade_paper_trades',
  'matutrade_onboarding_progress',
  'matutrade_onboarding_steps',
  'matutrade_user_levels',
  'matutrade_achievements',
  'matutrade_user_achievements',
  'matutrade_user_streaks',
  'matutrade_report_snapshots',
  'matutrade_data_exports',
  'matutrade_posts',
  'matutrade_comments',
  'matutrade_reactions',
  'matutrade_saved_posts',
  'matutrade_content_reports',
  'matutrade_moderation_actions',
  'matutrade_banned_words',
  'matutrade_bot_configs',
  'matutrade_bot_actions',
  'matutrade_legal_documents',
  'matutrade_user_consents',
  'matutrade_audit_logs',
  'matutrade_app_settings',
  'matutrade_feature_flags',
  'matutrade_announcements',
  'matutrade_feedback',
  'matutrade_watchlists',
  'matutrade_watchlist_items',
];

export const MATUTRADE_PLAN_IDS = ['free', 'pro', 'elite'];

export const MATUTRADE_LIGHTS = ['green', 'red', 'gold'];

export const MATUTRADE_DIRECTIONS = ['buy', 'sell'];

export const MATUTRADE_ORDER_TYPES = ['market', 'buy_limit', 'sell_limit', 'buy_stop', 'sell_stop'];

export const MATUTRADE_TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d', '1w'];

export const MATUTRADE_SIGNAL_STATUSES = ['open', 'tp', 'sl', 'cancelled', 'expired'];

export const MATUTRADE_ASSET_CLASSES = ['forex', 'metal', 'index', 'crypto', 'stock'];

export const MATUTRADE_CHANNELS = ['in_app', 'web_push', 'email', 'telegram', 'webhook', 'tower'];

export const MATUTRADE_ROLES = ['user', 'moderator', 'admin'];

export const MATUTRADE_STRATEGY_STATUSES = ['verified', 'review', 'retired'];

/**
 * @typedef {Object} MatuTradeUserProfile
 * @property {string} user_id
 * @property {string} experience_level
 * @property {string} capital
 * @property {string} currency
 * @property {string} risk_pct
 * @property {string} daily_loss_pct
 * @property {string|null} broker_id
 * @property {string} timezone
 * @property {string} locale
 * @property {'oscuro'|'claro'} theme
 * @property {boolean} apprentice_mode
 */

/**
 * @typedef {Object} MatuTradeInstrument
 * @property {string} id
 * @property {string} symbol
 * @property {string} name
 * @property {'forex'|'metal'|'index'|'crypto'|'stock'} asset_class
 * @property {string} contract_size
 * @property {string} pip_size
 * @property {string} pip_value_per_lot
 * @property {string} min_lot
 * @property {string} lot_step
 * @property {number} decimals
 */

/**
 * @typedef {Object} MatuTradeSignal
 * @property {string} id
 * @property {string} strategy_id
 * @property {string} instrument_id
 * @property {string} timeframe
 * @property {'buy'|'sell'} direction
 * @property {string} entry
 * @property {string} stop_loss
 * @property {string} take_profit
 * @property {'open'|'tp'|'sl'|'cancelled'|'expired'} status
 * @property {string} prev_hash
 * @property {string} hash
 */

/**
 * @typedef {Object} MatuTradePlan
 * @property {'free'|'pro'|'elite'} id
 * @property {string} name
 * @property {string} price_cop
 */
