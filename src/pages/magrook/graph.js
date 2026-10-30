import { useCallback, useEffect, useRef, useState } from 'react';
import { NODE_SPECS, levelGraph, topoSort } from '../../../shared/magrook.js';

export { csvPreview, parseCsv } from '../../../shared/magrook.js';

export const NODE_W = 236;
export const NODE_H = 104;
export const GRID = 8;

export function makeId(prefix = 'n') {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

export function outsOf(type) {
  return NODE_SPECS[type]?.outs || ['out'];
}

export function portPos(node, port, kind) {
  if (kind === 'in') return { x: node.x, y: node.y + NODE_H / 2 };
  const outs = outsOf(node.type);
  const index = Math.max(0, outs.indexOf(port || 'out'));
  const y = node.y + (NODE_H * (index + 1)) / (outs.length + 1);
  return { x: node.x + NODE_W, y };
}

export function bezier(from, to) {
  const dx = Math.max(70, Math.abs(to.x - from.x) * 0.45);
  return `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`;
}

export function screenToWorld(rect, pan, scale, clientX, clientY) {
  return {
    x: Math.round((clientX - rect.left - pan.x) / scale),
    y: Math.round((clientY - rect.top - pan.y) / scale),
  };
}

export function snap(value, step = GRID) {
  return Math.round(value / step) * step;
}

export function boundsOf(nodes) {
  if (!nodes.length) return { x: 0, y: 0, w: 400, h: 240 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + NODE_W);
    maxY = Math.max(maxY, node.y + NODE_H);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function fitView(nodes, rect, padding = 80) {
  if (!nodes.length || !rect?.width || !rect?.height) return { x: 40, y: 40, scale: 1 };
  const box = boundsOf(nodes);
  const scale = Math.min(1.25, Math.max(0.35, Math.min((rect.width - padding) / box.w, (rect.height - padding) / box.h)));
  const x = (rect.width - box.w * scale) / 2 - box.x * scale;
  const y = (rect.height - box.h * scale) / 2 - box.y * scale;
  return { x: Math.round(x), y: Math.round(y), scale: Math.round(scale * 100) / 100 };
}

export function autoLayout(graph) {
  const depth = levelGraph(graph);
  const columns = new Map();
  for (const node of graph.nodes) {
    const level = depth.get(node.id) || 0;
    if (!columns.has(level)) columns.set(level, []);
    columns.get(level).push(node);
  }
  const nodes = graph.nodes.map((node) => {
    const level = depth.get(node.id) || 0;
    const column = columns.get(level) || [];
    const index = column.findIndex((item) => item.id === node.id);
    const gap = NODE_H + 44;
    const total = column.length * gap;
    return {
      ...node,
      x: 60 + level * (NODE_W + 92),
      y: snap(80 + index * gap - (total - gap) / 2),
    };
  });
  return { nodes, edges: graph.edges };
}

export function cloneGraph(graph) {
  return {
    nodes: graph.nodes.map((node) => ({ ...node, config: { ...(node.config || {}) } })),
    edges: graph.edges.map((edge) => ({ ...edge })),
  };
}

export function graphSignature(graph) {
  return JSON.stringify({ nodes: graph.nodes, edges: graph.edges });
}

export function useGraphHistory(initial) {
  const [state, setState] = useState(() => ({ past: [], present: initial, future: [] }));

  const commit = useCallback((next, { replace = false } = {}) => {
    setState((cur) => {
      if (replace) return { ...cur, present: next };
      return { past: [...cur.past.slice(-49), cur.present], present: next, future: [] };
    });
  }, []);

  const set = useCallback((updater, options) => {
    setState((cur) => {
      const next = typeof updater === 'function' ? updater(cur.present) : updater;
      if (!next || next === cur.present) return cur;
      if (options?.replace) return { ...cur, present: next };
      return { past: [...cur.past.slice(-49), cur.present], present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    setState((cur) => {
      if (!cur.past.length) return cur;
      const past = [...cur.past];
      const present = past.pop();
      return { past, present, future: [cur.present, ...cur.future].slice(0, 50) };
    });
  }, []);

  const redo = useCallback(() => {
    setState((cur) => {
      if (!cur.future.length) return cur;
      const [next, ...future] = cur.future;
      return { past: [...cur.past, cur.present].slice(-50), present: next, future };
    });
  }, []);

  const reset = useCallback((next) => {
    setState({ past: [], present: next, future: [] });
  }, []);

  const push = useCallback(() => {
    setState((cur) => ({ past: [...cur.past.slice(-49), cur.present], present: cur.present, future: [] }));
  }, []);

  return {
    graph: state.present,
    set,
    commit,
    push,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}

export function useHotkeys(handlers, deps = []) {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    const onKey = (event) => {
      const target = event.target;
      const tag = String(target?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;
      const fn = ref.current(event, typing);
      if (fn === false) event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function describeGraph(graph) {
  const { cycle } = topoSort(graph);
  const triggers = graph.nodes.filter((node) => NODE_SPECS[node.type]?.kind === 'trigger');
  const outputs = graph.nodes.filter((node) => node.type === 'action.log');
  return {
    cycle,
    triggers: triggers.length,
    outputs: outputs.length,
    nodes: graph.nodes.length,
    steps: graph.edges.length,
  };
}

export function formatWhen(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
