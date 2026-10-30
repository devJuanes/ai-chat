export const MAX_NODES = 80;
export const MAX_EDGES = 160;
export const MAX_WORKFLOWS = 30;
export const MAX_STEPS = 200;

export const NODE_GROUPS = ['Disparadores', 'Datos', 'Lógica', 'IA', 'Acciones'];

export const NODE_SPECS = {
  'trigger.manual': {
    group: 'Disparadores',
    label: 'A mano',
    kind: 'trigger',
    ins: [],
    outs: ['out'],
    defaults: {},
    hint: 'Lo corres cuando quieras desde el panel Correr.',
  },
  'trigger.webhook': {
    group: 'Disparadores',
    label: 'Webhook',
    kind: 'trigger',
    ins: [],
    outs: ['out'],
    defaults: {},
    hint: 'Otro sistema te llama por HTTP y el flujo arranca.',
  },
  'trigger.schedule': {
    group: 'Disparadores',
    label: 'Programado',
    kind: 'trigger',
    ins: [],
    outs: ['out'],
    defaults: { mode: 'interval', everyMinutes: 15, time: '08:00' },
    hint: 'Se dispara solo cada X minutos o a una hora fija.',
  },
  'trigger.form': {
    group: 'Disparadores',
    label: 'Formulario',
    kind: 'trigger',
    ins: [],
    outs: ['out'],
    defaults: {
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', required: true },
        { name: 'mensaje', label: 'Mensaje', type: 'textarea', required: false },
      ],
    },
    hint: 'Publica un formulario y cada respuesta arranca el flujo.',
  },
  'source.database': {
    group: 'Datos',
    label: 'Base de datos',
    kind: 'source',
    ins: ['in'],
    outs: ['out'],
    defaults: { table: '', filters: [], order: '', limit: 50 },
    hint: 'Lee filas de una tabla de MatuDB.',
  },
  'source.file': {
    group: 'Datos',
    label: 'Archivo',
    kind: 'source',
    ins: ['in'],
    outs: ['out'],
    defaults: { mode: 'inline', delimiter: ',', inline: '', fileId: '', url: '' },
    hint: 'Lee un CSV o TSV: pegado, subido o desde una URL.',
  },
  'logic.filter': {
    group: 'Lógica',
    label: 'Filtro',
    kind: 'logic',
    ins: ['in'],
    outs: ['true', 'false'],
    defaults: { path: 'input.status', op: 'eq', value: 'ok' },
    hint: 'Divide en dos caminos: sí cumple y no cumple.',
  },
  'logic.set': {
    group: 'Lógica',
    label: 'Asignar',
    kind: 'logic',
    ins: ['in'],
    outs: ['out'],
    defaults: { key: 'nota', value: '{{input}}' },
    hint: 'Guarda un valor para usarlo después.',
  },
  'logic.each': {
    group: 'Lógica',
    label: 'Por cada',
    kind: 'logic',
    ins: ['in'],
    outs: ['out'],
    defaults: { items: '{{input}}' },
    hint: 'Repite lo que sigue una vez por cada fila.',
  },
  'ai.grok': {
    group: 'IA',
    label: 'MaGrook',
    kind: 'ai',
    ins: ['in'],
    outs: ['out'],
    defaults: {
      prompt: 'Resume el siguiente contenido. Empieza por la versión corta.\n\n{{input}}',
      tone: 'auto',
      maxTokens: 1200,
    },
    hint: 'Entiende el texto y devuelve una respuesta.',
  },
  'action.http': {
    group: 'Acciones',
    label: 'HTTP',
    kind: 'action',
    ins: ['in'],
    outs: ['out'],
    defaults: { method: 'POST', url: 'https://', headers: '', body: '{{input}}', retries: 1, timeoutMs: 8000 },
    hint: 'Llama una API o webhook externo.',
  },
  'action.email': {
    group: 'Acciones',
    label: 'Correo',
    kind: 'action',
    ins: ['in'],
    outs: ['out'],
    defaults: { to: '', subject: 'Resultado del flujo', body: '{{input}}' },
    hint: 'Manda un correo con el resultado.',
  },
  'action.transform': {
    group: 'Acciones',
    label: 'Remapear',
    kind: 'action',
    ins: ['in'],
    outs: ['out'],
    defaults: { map: '{"nombre":"input.nombre","correo":"input.correo"}' },
    hint: 'Cambia la forma del dato antes de enviarlo.',
  },
  'action.log': {
    group: 'Acciones',
    label: 'Salida',
    kind: 'action',
    ins: ['in'],
    outs: ['out'],
    defaults: { message: '{{input}}' },
    hint: 'Guarda el resultado del flujo.',
  },
};

export const FILTER_OPS = [
  { value: 'eq', label: 'es igual a' },
  { value: 'neq', label: 'es distinto de' },
  { value: 'includes', label: 'contiene' },
  { value: 'exists', label: 'existe' },
  { value: 'gt', label: 'es mayor que' },
  { value: 'lt', label: 'es menor que' },
  { value: 'empty', label: 'está vacío' },
];

export const TONES = [
  { value: 'auto', label: 'Automático' },
  { value: 'short', label: 'Muy corto' },
  { value: 'explain', label: 'Explicado' },
  { value: 'list', label: 'En lista' },
  { value: 'json', label: 'Solo JSON' },
];

export const SOURCE_MODES = [
  { value: 'inline', label: 'Pegar en el nodo' },
  { value: 'file', label: 'Archivo subido' },
  { value: 'url', label: 'URL pública' },
];

export const SCHEDULE_MODES = [
  { value: 'interval', label: 'Cada X minutos' },
  { value: 'daily', label: 'Todos los días a una hora' },
];

export const FIELD_TYPES = [
  { value: 'text', label: 'Texto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'email', label: 'Correo' },
  { value: 'number', label: 'Número' },
];

export function nodeSpec(type) {
  return NODE_SPECS[type] || null;
}

export function nodePorts(type) {
  const spec = nodeSpec(type);
  return spec ? spec.outs : ['out'];
}

export function defaultGraph() {
  return { nodes: [], edges: [] };
}

export function parseJson(raw, fallback) {
  if (raw == null || raw === '') return fallback;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function sanitizeGraph(raw) {
  const source = raw && typeof raw === 'object' ? raw : parseJson(raw, defaultGraph());
  const nodes = Array.isArray(source?.nodes) ? source.nodes.slice(0, MAX_NODES) : [];
  const edges = Array.isArray(source?.edges) ? source.edges.slice(0, MAX_EDGES) : [];
  const seen = new Set();
  const cleanNodes = [];
  for (const node of nodes) {
    const id = String(node?.id || '').slice(0, 64);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const type = String(node?.type || 'action.log').slice(0, 48);
    const spec = nodeSpec(type);
    cleanNodes.push({
      id,
      type,
      x: Math.round(Number(node?.x) || 0),
      y: Math.round(Number(node?.y) || 0),
      name: String(node?.name || spec?.label || type).slice(0, 80),
      config: node?.config && typeof node.config === 'object' ? node.config : {},
    });
  }
  const ids = new Set(cleanNodes.map((node) => node.id));
  const specById = new Map(cleanNodes.map((node) => [node.id, nodeSpec(node.type)]));
  const cleanEdges = [];
  const edgeSeen = new Set();
  for (const edge of edges) {
    const id = String(edge?.id || '').slice(0, 64);
    const from = String(edge?.from || '').slice(0, 64);
    const to = String(edge?.to || '').slice(0, 64);
    let port = String(edge?.port || 'out').slice(0, 16);
    if (!ids.has(from) || !ids.has(to) || from === to) continue;
    const spec = specById.get(from);
    if (spec && !spec.outs.includes(port)) port = spec.outs[0];
    const key = `${from}->${to}:${port}`;
    if (edgeSeen.has(key)) continue;
    edgeSeen.add(key);
    cleanEdges.push({ id: id || `e_${from}_${to}_${port}`, from, to, port });
  }
  return { nodes: cleanNodes, edges: cleanEdges };
}

export function parseGraph(raw) {
  if (!raw) return defaultGraph();
  const value = typeof raw === 'string' ? parseJson(raw, null) : raw;
  if (!value || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) return defaultGraph();
  return sanitizeGraph(value);
}

export function getPath(obj, path) {
  const keys = String(path || '')
    .split('.')
    .filter(Boolean);
  return keys.reduce((cur, key) => {
    if (cur == null) return undefined;
    if (typeof cur !== 'object') return undefined;
    return cur[key];
  }, obj);
}

export function interpolate(text, ctx) {
  return String(text ?? '').replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, raw) => {
    const key = String(raw).trim();
    if (key === 'now') return new Date().toISOString();
    let value = getPath(ctx, key);
    if (value === undefined && ctx?.vars && !key.includes('.')) value = ctx.vars[key];
    if (value == null) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  });
}

export function compare(left, op, right) {
  const a = left == null ? '' : String(left);
  const b = right == null ? '' : String(right);
  if (op === 'neq') return a !== b;
  if (op === 'includes') return a.toLowerCase().includes(b.toLowerCase());
  if (op === 'exists') return left != null && a !== '';
  if (op === 'empty') return a.trim() === '';
  if (op === 'gt') return Number(a) > Number(b);
  if (op === 'lt') return Number(a) < Number(b);
  return a === b;
}

export function resolveValue(expression, ctx) {
  const raw = String(expression ?? '').trim();
  const exact = raw.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
  if (exact) {
    const key = exact[1].trim();
    if (key === 'now') return new Date().toISOString();
    const value = getPath(ctx, key);
    if (value !== undefined) return value;
    if (ctx?.vars && !key.includes('.')) return ctx.vars[key];
    return '';
  }
  const text = interpolate(raw, ctx).trim();
  if (!text) return '';
  if (text.startsWith('[') || text.startsWith('{')) {
    const parsed = parseJson(text, null);
    if (parsed !== null) return parsed;
  }
  return text;
}

export function topoSort(graph) {
  const nodes = graph.nodes || [];
  const edges = graph.edges || [];
  const ids = new Set(nodes.map((node) => node.id));
  const incoming = new Map();
  const outgoing = new Map();
  for (const id of ids) {
    incoming.set(id, 0);
    outgoing.set(id, []);
  }
  for (const edge of edges) {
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
  const cycle = order.length !== ids.size;
  return { order, outgoing, incoming, cycle };
}

export function findCycle(graph) {
  const { outgoing } = topoSort(graph);
  const state = new Map();
  const stack = [];
  let cycle = null;
  const visit = (id) => {
    if (cycle) return;
    const current = state.get(id);
    if (current === 'done') return;
    if (current === 'open') {
      const index = stack.indexOf(id);
      cycle = stack.slice(index).concat(id);
      return;
    }
    state.set(id, 'open');
    stack.push(id);
    for (const edge of outgoing.get(id) || []) visit(edge.to);
    stack.pop();
    state.set(id, 'done');
  };
  for (const node of graph.nodes || []) visit(node.id);
  return cycle;
}

export function validateGraph(graph) {
  const issues = [];
  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const push = (level, message, nodeId = '') => issues.push({ level, message, nodeId });

  if (!nodes.length) {
    push('info', 'El flujo está vacío. Agrega un disparador para empezar.');
    return issues;
  }

  const triggers = nodes.filter((node) => nodeSpec(node.type)?.kind === 'trigger');
  if (!triggers.length) push('error', 'Falta el disparador. Agrega Webhook, Programado, Formulario o A mano.');

  for (const node of nodes) {
    const spec = nodeSpec(node.type);
    if (!spec) {
      push('error', `Nodo desconocido: ${node.type}`, node.id);
      continue;
    }
    if (spec.kind === 'trigger') continue;
    const incoming = edges.filter((edge) => edge.to === node.id);
    if (!incoming.length) push('warn', `"${node.name}" no recibe nada. Conéctalo a un disparador.`, node.id);
  }

  for (const node of nodes) {
    const outs = edges.filter((edge) => edge.from === node.id);
    const spec = nodeSpec(node.type);
    if (spec && spec.kind !== 'trigger' && !outs.length) {
      push('warn', `"${node.name}" no conecta con nada.`, node.id);
    }
    if (node.type === 'logic.filter') {
      if (!String(node.config?.path || '').trim()) push('error', 'El filtro necesita un campo.', node.id);
      if (node.config?.op !== 'exists' && node.config?.op !== 'empty' && !String(node.config?.value ?? '').length) {
        push('warn', 'El filtro no tiene valor de comparación.', node.id);
      }
      if (!outs.some((edge) => edge.port === 'false')) {
        push('warn', 'La rama "no" del filtro está suelta.', node.id);
      }
    }
    if (node.type === 'logic.each') {
      if (!String(node.config?.items || '').trim()) push('error', 'El nodo Por cada necesita la lista a recorrer.', node.id);
    }
    if (node.type === 'action.http') {
      const url = String(node.config?.url || '').trim();
      if (!url || url === 'https://') push('error', 'El nodo HTTP no tiene URL.', node.id);
      else if (!/^https?:\/\//i.test(url)) push('error', 'La URL del nodo HTTP debe empezar con http:// o https://', node.id);
      if (node.config?.headers) {
        const parsed = parseJson(node.config.headers, null);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          push('error', 'Las cabeceras deben be un objeto JSON.', node.id);
        }
      }
    }
    if (node.type === 'action.email') {
      if (!String(node.config?.to || '').trim()) push('error', 'El nodo Correo no tiene destinatario.', node.id);
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(node.config.to).trim())) {
        push('error', 'El destinatario no parece un correo válido.', node.id);
      }
      if (!String(node.config?.subject || '').trim()) push('warn', 'El correo no tiene asunto.', node.id);
    }
    if (node.type === 'ai.grok') {
      if (!String(node.config?.prompt || '').trim()) push('error', 'El nodo MaGrook no tiene prompt.', node.id);
    }
    if (node.type === 'action.transform') {
      const parsed = parseJson(node.config?.map, null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        push('error', 'El remapeo debe ser un objeto JSON: {"destino":"origen"}.', node.id);
      }
    }
    if (node.type === 'source.database') {
      if (!String(node.config?.table || '').trim()) push('error', 'El nodo Base de datos no tiene tabla.', node.id);
    }
    if (node.type === 'source.file') {
      const mode = node.config?.mode || 'inline';
      if (mode === 'inline' && !String(node.config?.inline || '').trim()) {
        push('error', 'Pega el CSV o cambia el modo del nodo Archivo.', node.id);
      }
      if (mode === 'file' && !String(node.config?.fileId || '').trim()) {
        push('error', 'Sube un archivo en el nodo Archivo.', node.id);
      }
      if (mode === 'url' && !/^https?:\/\//i.test(String(node.config?.url || ''))) {
        push('error', 'La URL del archivo debe empezar con http:// o https://', node.id);
      }
    }
    if (node.type === 'logic.set' && !String(node.config?.key || '').trim()) {
      push('error', 'El nodo Asignar necesita un nombre de variable.', node.id);
    }
  }

  const cycle = findCycle(graph);
  if (cycle) {
    const names = cycle.map((id) => byId.get(id)?.name || id);
    push('error', `El flujo tiene un ciclo: ${names.join(' → ')}.`);
  }

  const seenEdge = new Set();
  for (const edge of edges) {
    const key = `${edge.from}->${edge.to}:${edge.port}`;
    if (seenEdge.has(key)) push('warn', 'Hay una conexión duplicada.', edge.to);
    seenEdge.add(key);
    const spec = nodeSpec(byId.get(edge.from)?.type);
    if (spec && !spec.outs.includes(edge.port)) {
      push('warn', `La salida "${edge.port}" no existe en "${byId.get(edge.from)?.name}".`, edge.from);
    }
    const target = nodeSpec(byId.get(edge.to)?.type);
    if (target && target.kind === 'trigger') {
      push('warn', 'Un disparador no puede recibir conexiones.', edge.to);
    }
  }

  return issues;
}

export function levelGraph(graph) {
  const { incoming, outgoing } = topoSort(graph);
  const depth = new Map();
  for (const id of incoming.keys()) depth.set(id, 0);
  const queue = [...depth.keys()].filter((id) => (incoming.get(id) || 0) === 0);
  while (queue.length) {
    const id = queue.shift();
    for (const edge of outgoing.get(id) || []) {
      const next = Math.max(depth.get(edge.to) || 0, (depth.get(id) || 0) + 1);
      depth.set(edge.to, next);
      if (!queue.includes(edge.to)) queue.push(edge.to);
    }
  }
  return depth;
}

export function parseCsv(text, delimiter = ',') {
  const rows = [];
  const source = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const sep = delimiter === ';' ? ';' : delimiter === '\t' ? '\t' : ',';
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === sep) {
      row.push(cell);
      cell = '';
      continue;
    }
    if (char === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }
    cell += char;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const clean = rows.filter((item) => item.some((cellValue) => String(cellValue).trim() !== ''));
  if (!clean.length) return [];
  const header = clean[0].map((cellValue) => String(cellValue).trim());
  return clean.slice(1).map((values) => {
    const record = {};
    header.forEach((key, index) => {
      record[key || `columna_${index + 1}`] = values[index] ?? '';
    });
    return record;
  });
}

export function csvPreview(text, delimiter = ',', limit = 5) {
  const rows = parseCsv(text, delimiter);
  return { total: rows.length, rows: rows.slice(0, limit) };
}

function node(type, id, x, y, name, config) {
  return { id, type, x, y, name, config };
}

function edge(from, to, port = 'out', id = '') {
  return { id: id || `${from}-${to}-${port}`, from, to, port };
}

export const FLOW_TEMPLATES = [
  {
    id: 'form-email',
    name: 'Formulario → correo',
    description: 'Publicas un formulario y cada respuesta te llega resumida por correo.',
    badge: 'Con formulario público',
    build: () => ({
      nodes: [
        node('trigger.form', 't_form', 60, 220, 'Formulario', {
          fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'empresa', label: 'Empresa', type: 'text', required: false },
            { name: 'mensaje', label: 'Qué necesitas', type: 'textarea', required: true },
          ],
        }),
        node('ai.grok', 't_grok', 340, 196, 'Resume', {
          prompt: 'Resume este mensaje en dos líneas y di qué toca hacer.\n\nNombre: {{input.nombre}}\nEmpresa: {{input.empresa}}\nMensaje: {{input.mensaje}}',
          tone: 'short',
          maxTokens: 600,
        }),
        node('action.email', 't_mail', 620, 196, 'Avisa al equipo', {
          to: 'soporte@matubyte.com',
          subject: 'Nuevo mensaje de {{input.nombre}}',
          body: '{{nodes.t_grok.text}}',
        }),
        node('action.log', 't_out', 900, 220, 'Salida', { message: 'Mensaje recibido de {{input.nombre}}' }),
      ],
      edges: [
        edge('t_form', 't_grok'),
        edge('t_grok', 't_mail'),
        edge('t_mail', 't_out'),
      ],
    }),
  },
  {
    id: 'webhook-crm',
    name: 'Webhook → CRM',
    description: 'Otro sistema te llama y el lead llega remapeado a tu CRM por HTTP.',
    badge: 'Webhook + HTTP',
    build: () => ({
      nodes: [
        node('trigger.webhook', 't_hook', 60, 220, 'Webhook', {}),
        node('action.transform', 't_map', 340, 200, 'Normaliza el lead', {
          map: '{"nombre":"input.name","correo":"input.email","telefono":"input.phone"}',
        }),
        node('action.http', 't_http', 620, 200, 'Manda al CRM', {
          method: 'POST',
          url: 'https://api.ejemplo.com/leads',
          headers: '{"Content-Type":"application/json"}',
          body: '{{nodes.t_map}}',
          retries: 2,
          timeoutMs: 8000,
        }),
        node('action.log', 't_out', 900, 220, 'Salida', { message: 'Lead enviado: {{nodes.t_http.status}}' }),
      ],
      edges: [
        edge('t_hook', 't_map'),
        edge('t_map', 't_http'),
        edge('t_http', 't_out'),
      ],
    }),
  },
  {
    id: 'csv-foreach-http',
    name: 'CSV → una llamada por fila',
    description: 'Sube un archivo, recorre cada fila y llama tu API una vez por cada una.',
    badge: 'Archivo + Por cada',
    build: () => ({
      nodes: [
        node('trigger.manual', 't_start', 60, 240, 'A mano', {}),
        node('source.file', 't_file', 340, 220, 'Lee el CSV', {
          mode: 'inline',
          delimiter: ',',
          inline: 'correo,nombre,ciudad\nana@acme.com,Ana,Bogotá\nbeto@acme.com,Beto,Medellín',
          fileId: '',
          url: '',
        }),
        node('logic.each', 't_each', 620, 220, 'Por cada fila', { items: '{{nodes.t_file.rows}}' }),
        node('action.http', 't_http', 900, 140, 'Registra la fila', {
          method: 'POST',
          url: 'https://api.ejemplo.com/registro',
          headers: '{"Content-Type":"application/json"}',
          body: '{"correo":"{{item.correo}}","nombre":"{{item.nombre}}","ciudad":"{{item.ciudad}}"}',
          retries: 1,
          timeoutMs: 8000,
        }),
        node('action.log', 't_out', 1180, 220, 'Salida', { message: 'Filas procesadas: {{nodes.t_file.count}}' }),
      ],
      edges: [
        edge('t_start', 't_file'),
        edge('t_file', 't_each'),
        edge('t_each', 't_http'),
        edge('t_http', 't_out'),
      ],
    }),
  },
  {
    id: 'db-foreach',
    name: 'Base de datos → una fila por vez',
    description: 'Lee una tabla, filtra y procesa cada fila que cumenga la condición.',
    badge: 'MatuDB + Por cada',
    build: () => ({
      nodes: [
        node('trigger.manual', 't_start', 60, 240, 'A mano', {}),
        node('source.database', 't_db', 340, 220, 'Lee la tabla', {
          table: 'mg_workflows',
          filters: [],
          order: 'updated_at',
          limit: 50,
        }),
        node('logic.each', 't_each', 620, 220, 'Por cada fila', { items: '{{nodes.t_db.rows}}' }),
        node('ai.grok', 't_grok', 900, 140, 'Resume la fila', {
          prompt: 'Resume esta fila en una línea:\n{{item}}',
          tone: 'short',
          maxTokens: 300,
        }),
        node('action.log', 't_out', 1180, 220, 'Salida', { message: 'Filas leídas: {{nodes.t_db.count}}' }),
      ],
      edges: [
        edge('t_start', 't_db'),
        edge('t_db', 't_each'),
        edge('t_each', 't_grok'),
        edge('t_grok', 't_out'),
      ],
    }),
  },
  {
    id: 'schedule-digest',
    name: 'Programado → resumen por correo',
    description: 'Todos los días a una hora te llega un resumen hecho por MaGrook.',
    badge: 'Cron + correo',
    build: () => ({
      nodes: [
        node('trigger.schedule', 't_sched', 60, 220, 'Cada mañana', { mode: 'daily', everyMinutes: 60, time: '07:30' }),
        node('source.database', 't_db', 340, 200, 'Lee lo de hoy', {
          table: 'mg_executions',
          filters: [{ column: 'status', op: 'eq', value: 'error' }],
          order: 'started_at',
          limit: 25,
        }),
        node('ai.grok', 't_grok', 620, 200, 'Escribe el resumen', {
          prompt: 'Escribe un resumen de dos párrafos de estos fallos:\n{{nodes.t_db.rows}}',
          tone: 'explain',
          maxTokens: 800,
        }),
        node('action.email', 't_mail', 900, 200, 'Manda el resumen', {
          to: 'soporte@matubyte.com',
          subject: 'Resumen diario de errores',
          body: '{{nodes.t_grok.text}}',
        }),
      ],
      edges: [
        edge('t_sched', 't_db'),
        edge('t_db', 't_grok'),
        edge('t_grok', 't_mail'),
      ],
    }),
  },
  {
    id: 'filter-routing',
    name: 'Webhook con dos caminos',
    description: 'Un mismo webhook decide: si el evento es urgente va a un lado, si no al otro.',
    badge: 'Filtro sí/no',
    build: () => ({
      nodes: [
        node('trigger.webhook', 't_hook', 60, 240, 'Webhook', {}),
        node('logic.filter', 't_filter', 340, 220, '¿Es urgente?', {
          path: 'input.priority',
          op: 'eq',
          value: 'alta',
        }),
        node('action.email', 't_mail', 620, 110, 'Avisa urgente', {
          to: 'soporte@matubyte.com',
          subject: 'Urgente: {{input.title}}',
          body: '{{input.detail}}',
        }),
        node('action.log', 't_out', 900, 240, 'Salida', { message: 'Evento registrado: {{input.title}}' }),
      ],
      edges: [
        edge('t_hook', 't_filter'),
        edge('t_filter', 't_mail', 'true'),
        edge('t_filter', 't_out', 'false'),
      ],
    }),
  },
];

export function templateById(id) {
  return FLOW_TEMPLATES.find((template) => template.id === id) || null;
}
