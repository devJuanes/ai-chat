import { getDb, newId } from '../db.js';
import { completeUpstreamChat } from '../upstream.js';
import { loadSystemPrompt } from '../models.js';

function parseJson(raw, fallback) {
  if (raw == null || raw === '') return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function dbMessage(err) {
  const msg = String(err?.message || err || 'Error');
  if (/mg_|does not exist|schema cache|could not find|relation/i.test(msg)) {
    return 'Faltan las tablas de MaGrook. Ejecuta docs/migrations/magrook-flows.sql en MatuDB.';
  }
  return msg.slice(0, 400);
}

function dump(value) {
  return JSON.stringify(value ?? {});
}

function getPath(obj, path) {
  return String(path || '')
    .split('.')
    .filter(Boolean)
    .reduce((cur, key) => (cur == null ? cur : cur[key]), obj);
}

function interpolate(text, ctx) {
  return String(text ?? '').replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, raw) => {
    const value = getPath(ctx, String(raw).trim());
    if (value == null) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  });
}

function defaultGraph() {
  return {
    nodes: [
      { id: 'n_start', type: 'trigger.manual', x: 72, y: 200, name: 'Inicio', config: {} },
      {
        id: 'n_grok',
        type: 'ai.grok',
        x: 340,
        y: 176,
        name: 'Grokea',
        config: { prompt: 'Versión corta primero. El tema:\n{{input}}' },
      },
      {
        id: 'n_out',
        type: 'action.log',
        x: 620,
        y: 200,
        name: 'Salida',
        config: { message: '{{nodes.n_grok.text}}' },
      },
    ],
    edges: [
      { id: 'e1', from: 'n_start', to: 'n_grok', port: 'out' },
      { id: 'e2', from: 'n_grok', to: 'n_out', port: 'out' },
    ],
  };
}

function sanitizeGraph(raw) {
  const graph = raw && typeof raw === 'object' ? raw : parseJson(raw, defaultGraph());
  const nodes = Array.isArray(graph.nodes) ? graph.nodes.slice(0, 80) : [];
  const edges = Array.isArray(graph.edges) ? graph.edges.slice(0, 160) : [];
  return {
    nodes: nodes.map((node) => ({
      id: String(node.id || newId()).slice(0, 64),
      type: String(node.type || 'action.log').slice(0, 48),
      x: Math.round(Number(node.x) || 0),
      y: Math.round(Number(node.y) || 0),
      name: String(node.name || '').slice(0, 80),
      config: node.config && typeof node.config === 'object' ? node.config : {},
    })),
    edges: edges.map((edge) => ({
      id: String(edge.id || newId()).slice(0, 64),
      from: String(edge.from || '').slice(0, 64),
      to: String(edge.to || '').slice(0, 64),
      port: String(edge.port || 'out').slice(0, 16),
    })),
  };
}

function topo(graph) {
  const ids = new Set(graph.nodes.map((node) => node.id));
  const incoming = new Map([...ids].map((id) => [id, 0]));
  const outgoing = new Map([...ids].map((id) => [id, []]));
  for (const edge of graph.edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) continue;
    incoming.set(edge.to, (incoming.get(edge.to) || 0) + 1);
    outgoing.get(edge.from).push(edge);
  }
  const queue = [...ids].filter((id) => incoming.get(id) === 0);
  const order = [];
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    for (const edge of outgoing.get(id) || []) {
      incoming.set(edge.to, incoming.get(edge.to) - 1);
      if (incoming.get(edge.to) === 0) queue.push(edge.to);
    }
  }
  return { order, outgoing };
}

function blockedHost(url) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return true;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function compare(left, op, right) {
  const a = left == null ? '' : String(left);
  const b = right == null ? '' : String(right);
  if (op === 'neq') return a !== b;
  if (op === 'includes') return a.includes(b);
  if (op === 'exists') return left != null && a !== '';
  if (op === 'gt') return Number(a) > Number(b);
  if (op === 'lt') return Number(a) < Number(b);
  return a === b;
}

async function runHttp(config, ctx) {
  const url = interpolate(config.url || '', ctx).trim();
  if (!url || blockedHost(url)) {
    throw new Error('URL HTTP no permitida');
  }
  const method = String(config.method || 'POST').toUpperCase();
  const body = interpolate(config.body || '', ctx);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method) ? method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : body,
      signal: controller.signal,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return {
      status: res.status,
      ok: res.ok,
      body: json ?? text.slice(0, 4000),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runNode(node, ctx) {
  const config = node.config || {};
  if (node.type === 'trigger.manual' || node.type === 'trigger.webhook') {
    return { ok: true, input: ctx.input };
  }
  if (node.type === 'logic.set') {
    const key = String(config.key || 'value').slice(0, 40);
    const value = interpolate(config.value || '', ctx);
    return { ok: true, key, value };
  }
  if (node.type === 'logic.filter') {
    const left = getPath(ctx, config.path || 'input');
    const pass = compare(left, config.op || 'eq', interpolate(config.value || '', ctx));
    return { ok: pass, pass, left };
  }
  if (node.type === 'action.log') {
    const message = interpolate(config.message || '', ctx);
    return { ok: true, message };
  }
  if (node.type === 'action.http') {
    const result = await runHttp(config, ctx);
    return result;
  }
  if (node.type === 'ai.grok') {
    const prompt = interpolate(config.prompt || '{{input}}', ctx).slice(0, 8000);
    const system = loadSystemPrompt('magrook');
    const text = await completeUpstreamChat({
      system,
      messages: [{ role: 'user', content: prompt || 'Grokea este flujo.' }],
      maxTokens: 1200,
    });
    return { ok: true, text: String(text || '').slice(0, 8000) };
  }
  throw new Error(`Nodo no soportado: ${node.type}`);
}

function publicWorkflow(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    graph: parseJson(row.graph_json, defaultGraph()),
    hook_token: row.hook_token,
    runs_count: Number(row.runs_count) || 0,
    ok_count: Number(row.ok_count) || 0,
    fail_count: Number(row.fail_count) || 0,
    last_run_at: row.last_run_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function loadOwned(db, userId, id) {
  const { data, error } = await db.from('mg_workflows').select('*').eq('id', id).limit(1);
  if (error) throw new Error(error.message);
  const row = data?.[0];
  if (!row || String(row.user_id) !== String(userId)) return null;
  return row;
}

async function writeSteps(db, executionId, steps) {
  for (const step of steps) {
    const { error } = await db.from('mg_execution_steps').insert({
      id: newId(),
      execution_id: executionId,
      node_id: step.node_id,
      node_type: step.node_type,
      status: step.status,
      input_json: dump(step.input),
      output_json: dump(step.output),
      error: step.error || '',
      started_at: step.started_at,
      finished_at: step.finished_at,
    });
    if (error) console.error('[mg] step', error.message);
  }
}

async function executeWorkflow(row, { trigger, input, userId }) {
  const db = getDb();
  const graph = sanitizeGraph(row.graph_json);
  const executionId = newId();
  const started = new Date().toISOString();
  const { error: runErr } = await db.from('mg_executions').insert({
    id: executionId,
    workflow_id: row.id,
    org_id: row.org_id,
    user_id: userId || row.user_id,
    status: 'running',
    trigger,
    input_json: dump(input),
    output_json: '{}',
    error: '',
    started_at: started,
  });
  if (runErr) throw new Error(runErr.message);

  const ctx = { input, nodes: {} };
  const { order, outgoing } = topo(graph);
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  const skipped = new Set();
  const steps = [];
  let failed = null;

  const skipTree = (start) => {
    const queue = [start];
    while (queue.length) {
      const id = queue.shift();
      if (!id || skipped.has(id)) continue;
      skipped.add(id);
      for (const edge of outgoing.get(id) || []) queue.push(edge.to);
    }
  };

  for (const id of order) {
    if (skipped.has(id)) continue;
    const node = byId.get(id);
    if (!node) continue;
    const now = new Date().toISOString();
    const step = {
      node_id: id,
      node_type: node.type,
      status: 'ok',
      input: ctx.input,
      output: {},
      error: '',
      started_at: now,
      finished_at: now,
    };
    try {
      const output = await runNode(node, ctx);
      step.output = output;
      step.finished_at = new Date().toISOString();
      ctx.nodes[id] = output;
      const edges = outgoing.get(id) || [];
      if (node.type === 'logic.filter') {
        const want = output.pass ? 'true' : 'false';
        for (const edge of edges) {
          if ((edge.port || 'out') !== want) skipTree(edge.to);
        }
      }
    } catch (err) {
      step.status = 'error';
      step.error = String(err.message || err).slice(0, 400);
      step.finished_at = new Date().toISOString();
      failed = step.error;
      const edges = outgoing.get(id) || [];
      for (const edge of edges) skipTree(edge.to);
    }
    steps.push(step);
    if (failed) break;
  }

  const finished = new Date().toISOString();
  const status = failed ? 'error' : 'ok';
  await db.from('mg_executions').eq('id', executionId).update({
    status,
    output_json: dump(ctx.nodes),
    error: failed || '',
    finished_at: finished,
  });
  await writeSteps(db, executionId, steps);
  await db.from('mg_workflows').eq('id', row.id).update({
    runs_count: (Number(row.runs_count) || 0) + 1,
    ok_count: (Number(row.ok_count) || 0) + (failed ? 0 : 1),
    fail_count: (Number(row.fail_count) || 0) + (failed ? 1 : 0),
    last_run_at: finished,
    updated_at: finished,
  });

  return {
    id: executionId,
    status,
    trigger,
    input,
    output: ctx.nodes,
    error: failed || '',
    steps,
    started_at: started,
    finished_at: finished,
  };
}

export function registerMagrookFlowRoutes(app, { authMiddleware, ensureWorkspace }) {
  app.get('/api/mg/workflows', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const { data, error } = await db
        .from('mg_workflows')
        .select(
          'id, name, description, status, hook_token, runs_count, ok_count, fail_count, last_run_at, created_at, updated_at'
        )
        .eq('user_id', profile.id)
        .order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      res.json({ workflows: data || [] });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.post('/api/mg/workflows', authMiddleware(true), async (req, res) => {
    try {
      const { profile, org } = await ensureWorkspace(req.user);
      const name = String(req.body?.name || 'Nuevo flujo').trim().slice(0, 80) || 'Nuevo flujo';
      const id = newId();
      const now = new Date().toISOString();
      const graph = sanitizeGraph(req.body?.graph || defaultGraph());
      const row = {
        id,
        org_id: String(org?.id || profile.id),
        user_id: profile.id,
        name,
        description: String(req.body?.description || '').slice(0, 280),
        status: 'draft',
        graph_json: dump(graph),
        hook_token: newId().replace(/-/g, '').slice(0, 24),
        runs_count: 0,
        ok_count: 0,
        fail_count: 0,
        created_at: now,
        updated_at: now,
      };
      const db = getDb();
      const { error } = await db.from('mg_workflows').insert(row);
      if (error) throw new Error(error.message);
      res.json({ workflow: publicWorkflow(row) });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.get('/api/mg/workflows/:id', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const row = await loadOwned(getDb(), profile.id, req.params.id);
      if (!row) return res.status(404).json({ error: { message: 'Flujo no encontrado' } });
      res.json({ workflow: publicWorkflow(row) });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.put('/api/mg/workflows/:id', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const row = await loadOwned(db, profile.id, req.params.id);
      if (!row) return res.status(404).json({ error: { message: 'Flujo no encontrado' } });
      const patch = {
        updated_at: new Date().toISOString(),
      };
      if (req.body?.name != null) patch.name = String(req.body.name).trim().slice(0, 80) || row.name;
      if (req.body?.description != null) patch.description = String(req.body.description).slice(0, 280);
      if (req.body?.status === 'live' || req.body?.status === 'draft' || req.body?.status === 'paused') {
        patch.status = req.body.status;
      }
      if (req.body?.graph) patch.graph_json = dump(sanitizeGraph(req.body.graph));
      const { error } = await db.from('mg_workflows').eq('id', row.id).update(patch);
      if (error) throw new Error(error.message);
      res.json({ workflow: publicWorkflow({ ...row, ...patch }) });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.delete('/api/mg/workflows/:id', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const row = await loadOwned(db, profile.id, req.params.id);
      if (!row) return res.status(404).json({ error: { message: 'Flujo no encontrado' } });
      const { error } = await db.from('mg_workflows').eq('id', row.id).delete();
      if (error) throw new Error(error.message);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.get('/api/mg/workflows/:id/executions', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const row = await loadOwned(db, profile.id, req.params.id);
      if (!row) return res.status(404).json({ error: { message: 'Flujo no encontrado' } });
      const { data, error } = await db
        .from('mg_executions')
        .select('id, status, trigger, error, started_at, finished_at')
        .eq('workflow_id', row.id)
        .order('started_at', { ascending: false })
        .limit(30);
      if (error) throw new Error(error.message);
      res.json({ executions: data || [] });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.post('/api/mg/workflows/:id/run', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const row = await loadOwned(db, profile.id, req.params.id);
      if (!row) return res.status(404).json({ error: { message: 'Flujo no encontrado' } });
      const input = req.body?.input && typeof req.body.input === 'object' ? req.body.input : req.body?.input ?? {};
      const execution = await executeWorkflow(row, {
        trigger: 'manual',
        input,
        userId: profile.id,
      });
      res.json({ execution });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.get('/api/mg/executions/:id', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const { data, error } = await db.from('mg_executions').select('*').eq('id', req.params.id).limit(1);
      if (error) throw new Error(error.message);
      const row = data?.[0];
      if (!row || String(row.user_id) !== String(profile.id)) {
        return res.status(404).json({ error: { message: 'Ejecución no encontrada' } });
      }
      const steps = await db
        .from('mg_execution_steps')
        .select('*')
        .eq('execution_id', row.id);
      res.json({
        execution: {
          id: row.id,
          workflow_id: row.workflow_id,
          status: row.status,
          trigger: row.trigger,
          input: parseJson(row.input_json, {}),
          output: parseJson(row.output_json, {}),
          error: row.error,
          started_at: row.started_at,
          finished_at: row.finished_at,
          steps: steps.data || [],
        },
      });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });

  app.post('/api/mg/hook/:token', async (req, res) => {
    try {
      const token = String(req.params.token || '').trim();
      if (!token) return res.status(404).json({ error: { message: 'Hook no encontrado' } });
      const db = getDb();
      const { data, error } = await db.from('mg_workflows').select('*').eq('hook_token', token).limit(1);
      if (error) throw new Error(error.message);
      const row = data?.[0];
      if (!row || row.status !== 'live') {
        return res.status(404).json({ error: { message: 'Hook inactivo' } });
      }
      const input = req.body && typeof req.body === 'object' ? req.body : { body: req.body };
      const execution = await executeWorkflow(row, {
        trigger: 'webhook',
        input,
        userId: row.user_id,
      });
      res.json({ ok: execution.status === 'ok', id: execution.id, status: execution.status });
    } catch (err) {
      res.status(500).json({ error: { message: dbMessage(err) } });
    }
  });
}
