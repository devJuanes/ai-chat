-- ============================================================
-- MaGrook — flujos de automatización (MatuDB / PostgreSQL)
-- Ejecutar en el SQL console del proyecto MatuDB de Matu AI.
-- Misma org / usuario que el resto del SaaS.
-- ============================================================

CREATE TABLE IF NOT EXISTS mg_workflows (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  graph_json TEXT NOT NULL DEFAULT '{"nodes":[],"edges":[]}',
  hook_token TEXT NOT NULL DEFAULT '',
  runs_count INT NOT NULL DEFAULT 0,
  ok_count INT NOT NULL DEFAULT 0,
  fail_count INT NOT NULL DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS mg_workflows_user_idx
  ON mg_workflows (user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS mg_workflows_org_idx
  ON mg_workflows (org_id, updated_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS mg_workflows_hook_uidx
  ON mg_workflows (hook_token)
  WHERE hook_token <> '';

CREATE TABLE IF NOT EXISTS mg_executions (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  org_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  trigger TEXT NOT NULL DEFAULT 'manual',
  input_json TEXT NOT NULL DEFAULT '{}',
  output_json TEXT NOT NULL DEFAULT '{}',
  error TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS mg_executions_flow_idx
  ON mg_executions (workflow_id, started_at DESC);

CREATE INDEX IF NOT EXISTS mg_executions_user_idx
  ON mg_executions (user_id, started_at DESC);

CREATE TABLE IF NOT EXISTS mg_execution_steps (
  id TEXT PRIMARY KEY,
  execution_id TEXT NOT NULL,
  node_id TEXT NOT NULL,
  node_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  input_json TEXT NOT NULL DEFAULT '{}',
  output_json TEXT NOT NULL DEFAULT '{}',
  error TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS mg_execution_steps_run_idx
  ON mg_execution_steps (execution_id);
