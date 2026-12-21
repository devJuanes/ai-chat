import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { apiUrl } from '../../lib/apiBase';
import { NODE_GROUPS, NODE_TYPES, parseGraph } from './nodes.js';

const W = 228;
const H = 92;

function bezier(from, to) {
  const dx = Math.max(80, Math.abs(to.x - from.x) * 0.45);
  return `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`;
}

function portPos(node, port, kind) {
  const spec = NODE_TYPES[node.type] || NODE_TYPES['action.log'];
  if (kind === 'in') return { x: node.x, y: node.y + H / 2 };
  const outs = spec.outs || ['out'];
  const index = Math.max(0, outs.indexOf(port || 'out'));
  const y = node.y + (H * (index + 1)) / (outs.length + 1);
  return { x: node.x + W, y };
}

export default function MagrookFlow() {
  const { flowId } = useParams();
  const auth = useAuth();
  const board = useRef(null);
  const panRef = useRef({ x: 40, y: 40 });
  const [workflow, setWorkflow] = useState(null);
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [selected, setSelected] = useState(null);
  const [linking, setLinking] = useState(null);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  panRef.current = pan;
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [payload, setPayload] = useState('{"tema":"sube precio o baja para vender"}');
  const [lastRun, setLastRun] = useState(null);
  const [executions, setExecutions] = useState([]);
  const drag = useRef(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const json = await api(`/api/mg/workflows/${flowId}`, { token: auth.getToken() });
      setWorkflow(json.workflow);
      setGraph(parseGraph(json.workflow.graph));
      const runs = await api(`/api/mg/workflows/${flowId}/executions`, { token: auth.getToken() });
      setExecutions(runs.executions || []);
    } catch (err) {
      setError(err.message || 'No se pudo abrir el flujo');
    } finally {
      setBusy(false);
    }
  }, [auth, flowId]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (nextGraph, extra = {}) => {
    if (!workflow) return;
    setSaving(true);
    setError('');
    try {
      const json = await api(`/api/mg/workflows/${workflow.id}`, {
        token: auth.getToken(),
        method: 'PUT',
        body: { graph: nextGraph || graph, ...extra },
      });
      setWorkflow(json.workflow);
      if (nextGraph) setGraph(json.workflow.graph);
      setNotice('Guardado');
    } catch (err) {
      setError(err.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const selectedNode = graph.nodes.find((node) => node.id === selected) || null;

  const addNode = (type) => {
    const spec = NODE_TYPES[type];
    const id = `n_${crypto.randomUUID().slice(0, 8)}`;
    const node = {
      id,
      type,
      x: 180 + graph.nodes.length * 18,
      y: 140 + (graph.nodes.length % 5) * 24,
      name: spec.label,
      config: { ...spec.defaults },
    };
    const next = { ...graph, nodes: [...graph.nodes, node] };
    setGraph(next);
    setSelected(id);
  };

  const patchNode = (id, patch) => {
    setGraph((cur) => ({
      ...cur,
      nodes: cur.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    }));
  };

  const removeNode = (id) => {
    setGraph((cur) => ({
      nodes: cur.nodes.filter((node) => node.id !== id),
      edges: cur.edges.filter((edge) => edge.from !== id && edge.to !== id),
    }));
    setSelected(null);
  };

  const onBoardDown = (event) => {
    if (event.target !== board.current && !event.target.classList.contains('mg-world')) return;
    setSelected(null);
    setLinking(null);
    const start = { x: event.clientX, y: event.clientY, pan };
    const move = (ev) => {
      setPan({ x: start.pan.x + ev.clientX - start.x, y: start.pan.y + ev.clientY - start.y });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const onNodeDown = (event, node) => {
    if (event.target.closest('.mg-port')) return;
    event.stopPropagation();
    setSelected(node.id);
    drag.current = {
      id: node.id,
      dx: event.clientX - node.x - panRef.current.x,
      dy: event.clientY - node.y - panRef.current.y,
    };
    const move = (ev) => {
      if (!drag.current) return;
      patchNode(drag.current.id, {
        x: Math.round(ev.clientX - drag.current.dx - panRef.current.x),
        y: Math.round(ev.clientY - drag.current.dy - panRef.current.y),
      });
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const clickPort = (event, node, port, kind) => {
    event.stopPropagation();
    if (kind === 'out') {
      setLinking({ from: node.id, port });
      return;
    }
    if (!linking || linking.from === node.id) return;
    const id = `e_${crypto.randomUUID().slice(0, 8)}`;
    setGraph((cur) => ({
      ...cur,
      edges: [
        ...cur.edges.filter((edge) => !(edge.from === linking.from && edge.to === node.id && edge.port === linking.port)),
        { id, from: linking.from, to: node.id, port: linking.port },
      ],
    }));
    setLinking(null);
  };

  const run = async () => {
    if (running) return;
    setRunning(true);
    setError('');
    setNotice('');
    try {
      await save();
      let input = {};
      try {
        input = payload.trim() ? JSON.parse(payload) : {};
      } catch {
        throw new Error('El payload tiene que ser JSON');
      }
      const json = await api(`/api/mg/workflows/${workflow.id}/run`, {
        token: auth.getToken(),
        method: 'POST',
        body: { input },
      });
      setLastRun(json.execution);
      setExecutions((cur) => [json.execution, ...cur].slice(0, 30));
      setNotice(json.execution.status === 'ok' ? 'Corrida ok' : 'Corrida con error');
    } catch (err) {
      setError(err.message || 'No se pudo correr');
    } finally {
      setRunning(false);
    }
  };

  const stepByNode = useMemo(() => {
    const map = {};
    for (const step of lastRun?.steps || []) map[step.node_id] = step;
    return map;
  }, [lastRun]);

  const hookUrl = workflow?.hook_token
    ? `${window.location.origin}${apiUrl(`/api/mg/hook/${workflow.hook_token}`)}`
    : '';

  if (busy) {
    return (
      <div className="mg-page">
        <p className="mg-empty">Abriendo el flujo…</p>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="mg-page">
        <p className="mg-error">{error || 'Flujo no encontrado'}</p>
        <Link className="mg-btn" to="/magrook/tablero">
          Volver
        </Link>
      </div>
    );
  }

  return (
    <div className="mg-flow-app">
      <header className="mg-flow-bar">
        <Link to="/magrook/tablero" className="mg-flow-back">
          ← Flujos
        </Link>
        <input
          className="mg-flow-name"
          value={workflow.name}
          onChange={(event) => setWorkflow({ ...workflow, name: event.target.value })}
          onBlur={() => save(undefined, { name: workflow.name })}
        />
        <select
          value={workflow.status}
          onChange={(event) => {
            const status = event.target.value;
            setWorkflow({ ...workflow, status });
            save(undefined, { status });
          }}
        >
          <option value="draft">draft</option>
          <option value="live">live</option>
          <option value="paused">paused</option>
        </select>
        <button type="button" className="mg-btn" onClick={() => save()} disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" className="mg-btn" onClick={run} disabled={running}>
          {running ? 'Corriendo…' : 'Correr'}
        </button>
      </header>

      {error ? <div className="mg-flow-toast err">{error}</div> : null}
      {notice ? <div className="mg-flow-toast">{notice}</div> : null}

      <div className="mg-flow-body">
        <div className="mg-board" ref={board} onPointerDown={onBoardDown}>
          <div className="mg-world" style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}>
            <svg className="mg-wires" aria-hidden="true">
              {graph.edges.map((edge) => {
                const from = graph.nodes.find((node) => node.id === edge.from);
                const to = graph.nodes.find((node) => node.id === edge.to);
                if (!from || !to) return null;
                const a = portPos(from, edge.port, 'out');
                const b = portPos(to, 'in', 'in');
                return (
                  <path
                    key={edge.id}
                    d={bezier(a, b)}
                    className={edge.port === 'false' ? 'is-false' : ''}
                    onClick={() =>
                      setGraph((cur) => ({ ...cur, edges: cur.edges.filter((item) => item.id !== edge.id) }))
                    }
                  />
                );
              })}
            </svg>

            {graph.nodes.map((node) => {
              const spec = NODE_TYPES[node.type] || NODE_TYPES['action.log'];
              const step = stepByNode[node.id];
              return (
                <article
                  key={node.id}
                  className={`mg-node${selected === node.id ? ' is-on' : ''}${step ? ` is-${step.status}` : ''}`}
                  style={{ left: node.x, top: node.y, '--node': spec.color, '--ink': spec.ink }}
                  onPointerDown={(event) => onNodeDown(event, node)}
                >
                  {spec.hasIn ? (
                    <button
                      type="button"
                      className="mg-port in"
                      aria-label="Entrada"
                      onClick={(event) => clickPort(event, node, 'in', 'in')}
                    />
                  ) : null}
                  <p>{spec.label}</p>
                  <h3>{node.name}</h3>
                  <small>{spec.hint}</small>
                  {(spec.outs || ['out']).map((port) => (
                    <button
                      key={port}
                      type="button"
                      className={`mg-port out port-${port}${linking?.from === node.id && linking.port === port ? ' is-link' : ''}`}
                      style={{ top: `${((spec.outs.indexOf(port) + 1) / (spec.outs.length + 1)) * 100}%` }}
                      aria-label={port}
                      onClick={(event) => clickPort(event, node, port, 'out')}
                    />
                  ))}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="mg-flow-side">
          <section>
            <p className="mg-side-kicker">Nodos</p>
            {NODE_GROUPS.map((group) => (
              <div key={group} className="mg-palette">
                <span>{group}</span>
                <div>
                  {Object.entries(NODE_TYPES)
                    .filter(([, spec]) => spec.group === group)
                    .map(([type, spec]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => addNode(type)}
                        style={{ '--node': spec.color, color: spec.ink, background: spec.color }}
                      >
                        {spec.label}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </section>

          {selectedNode ? (
            <section>
              <p className="mg-side-kicker">Nodo</p>
              <label>
                Nombre
                <input
                  value={selectedNode.name}
                  onChange={(event) => patchNode(selectedNode.id, { name: event.target.value })}
                />
              </label>
              {selectedNode.type === 'ai.grok' ? (
                <label>
                  Prompt
                  <textarea
                    rows={6}
                    value={selectedNode.config?.prompt || ''}
                    onChange={(event) =>
                      patchNode(selectedNode.id, { config: { ...selectedNode.config, prompt: event.target.value } })
                    }
                  />
                </label>
              ) : null}
              {selectedNode.type === 'action.http' ? (
                <>
                  <label>
                    Método
                    <select
                      value={selectedNode.config?.method || 'POST'}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, method: event.target.value } })
                      }
                    >
                      <option>GET</option>
                      <option>POST</option>
                      <option>PUT</option>
                      <option>PATCH</option>
                    </select>
                  </label>
                  <label>
                    URL
                    <input
                      value={selectedNode.config?.url || ''}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, url: event.target.value } })
                      }
                    />
                  </label>
                  <label>
                    Body
                    <textarea
                      rows={4}
                      value={selectedNode.config?.body || ''}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, body: event.target.value } })
                      }
                    />
                  </label>
                </>
              ) : null}
              {selectedNode.type === 'logic.filter' ? (
                <>
                  <label>
                    Campo
                    <input
                      value={selectedNode.config?.path || ''}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, path: event.target.value } })
                      }
                    />
                  </label>
                  <label>
                    Operador
                    <select
                      value={selectedNode.config?.op || 'eq'}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, op: event.target.value } })
                      }
                    >
                      <option value="eq">igual</option>
                      <option value="neq">distinto</option>
                      <option value="includes">contiene</option>
                      <option value="exists">existe</option>
                    </select>
                  </label>
                  <label>
                    Valor
                    <input
                      value={selectedNode.config?.value || ''}
                      onChange={(event) =>
                        patchNode(selectedNode.id, { config: { ...selectedNode.config, value: event.target.value } })
                      }
                    />
                  </label>
                </>
              ) : null}
              {selectedNode.type === 'logic.set' || selectedNode.type === 'action.log' ? (
                <label>
                  {selectedNode.type === 'logic.set' ? 'Valor' : 'Mensaje'}
                  <textarea
                    rows={4}
                    value={selectedNode.config?.[selectedNode.type === 'logic.set' ? 'value' : 'message'] || ''}
                    onChange={(event) =>
                      patchNode(selectedNode.id, {
                        config: {
                          ...selectedNode.config,
                          [selectedNode.type === 'logic.set' ? 'value' : 'message']: event.target.value,
                        },
                      })
                    }
                  />
                </label>
              ) : null}
              {selectedNode.type === 'trigger.webhook' ? (
                <p className="mg-hook">
                  POST
                  <code>{hookUrl}</code>
                  El flujo tiene que estar <b>live</b>.
                </p>
              ) : null}
              <button type="button" className="mg-btn danger" onClick={() => removeNode(selectedNode.id)}>
                Quitar nodo
              </button>
            </section>
          ) : (
            <section>
              <p className="mg-side-kicker">Correr</p>
              <label>
                Payload JSON
                <textarea rows={7} value={payload} onChange={(event) => setPayload(event.target.value)} />
              </label>
              <p className="mg-help">Usa {`{{input}}`} y {`{{nodes.id.text}}`} en los nodos.</p>
            </section>
          )}

          <section>
            <p className="mg-side-kicker">Corridas</p>
            {executions.length === 0 ? (
              <p className="mg-empty">Todavía no corre. Dale a Correr.</p>
            ) : (
              <ul className="mg-runs">
                {executions.slice(0, 8).map((row) => (
                  <li key={row.id} className={row.status}>
                    <b>{row.status}</b>
                    <span>{row.trigger}</span>
                  </li>
                ))}
              </ul>
            )}
            {lastRun?.error ? <p className="mg-error">{lastRun.error}</p> : null}
            {lastRun?.status === 'ok' && lastRun.output ? (
              <pre className="mg-out">{JSON.stringify(lastRun.output, null, 2).slice(0, 1200)}</pre>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
