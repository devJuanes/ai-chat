export const NODE_TYPES = {
  'trigger.manual': {
    group: 'Disparo',
    label: 'Manual',
    hint: 'Lo lanzas tú desde el dashboard.',
    color: '#ff5a1f',
    ink: '#fff',
    hasIn: false,
    outs: ['out'],
    defaults: {},
  },
  'trigger.webhook': {
    group: 'Disparo',
    label: 'Webhook',
    hint: 'POST JSON a la URL del flujo.',
    color: '#8584bd',
    ink: '#f9f5f2',
    hasIn: false,
    outs: ['out'],
    defaults: {},
  },
  'logic.filter': {
    group: 'Lógica',
    label: 'Filtro',
    hint: 'Sigue por sí o no según un campo.',
    color: '#b5c995',
    ink: '#1a1a1a',
    hasIn: true,
    outs: ['true', 'false'],
    defaults: { path: 'input.status', op: 'eq', value: 'ok' },
  },
  'logic.set': {
    group: 'Lógica',
    label: 'Asignar',
    hint: 'Guarda un valor en el contexto.',
    color: '#f4ed36',
    ink: '#1a1a1a',
    hasIn: true,
    outs: ['out'],
    defaults: { key: 'nota', value: '{{input}}' },
  },
  'ai.grok': {
    group: 'IA',
    label: 'MaGrook',
    hint: 'Grokea el payload y deja texto.',
    color: '#ff5a1f',
    ink: '#fff',
    hasIn: true,
    outs: ['out'],
    defaults: {
      prompt: 'Versión corta primero. El tema:\n{{input}}',
    },
  },
  'action.http': {
    group: 'Acción',
    label: 'HTTP',
    hint: 'Llama a una URL pública.',
    color: '#1a1a1a',
    ink: '#f9f5f2',
    hasIn: true,
    outs: ['out'],
    defaults: { method: 'POST', url: 'https://', body: '{{input}}' },
  },
  'action.log': {
    group: 'Acción',
    label: 'Salida',
    hint: 'Deja el resultado del flujo.',
    color: '#fff',
    ink: '#1a1a1a',
    hasIn: true,
    outs: ['out'],
    defaults: { message: '{{nodes}}' },
  },
};

export const NODE_GROUPS = ['Disparo', 'Lógica', 'IA', 'Acción'];

export function emptyGraph() {
  return {
    nodes: [
      {
        id: 'n_start',
        type: 'trigger.manual',
        x: 72,
        y: 200,
        name: 'Inicio',
        config: {},
      },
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

export function parseGraph(raw) {
  if (!raw) return emptyGraph();
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(value?.nodes) || !Array.isArray(value?.edges)) return emptyGraph();
    return { nodes: value.nodes, edges: value.edges };
  } catch {
    return emptyGraph();
  }
}
