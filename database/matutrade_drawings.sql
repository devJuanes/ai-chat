-- MatuTrade · dibujos del gráfico por usuario y símbolo.
-- Córrelo en MatuDB cuando quieras. La app, mientras tanto, guarda los dibujos en matutrade_app_settings.
-- No borra tablas existentes.

BEGIN;

CREATE TABLE IF NOT EXISTS matutrade_chart_drawings (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  drawings JSONB NOT NULL DEFAULT '[]'::jsonb,
  position JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, symbol)
);

COMMENT ON TABLE matutrade_chart_drawings IS 'Dibujos y herramienta de posición del gráfico, por usuario y símbolo.';

COMMIT;
