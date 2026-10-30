import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'tú';
}

function when(iso) {
  if (!iso) return 'Sin corridas';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function coverage(rows) {
  const runs = rows.reduce((sum, row) => sum + (Number(row.runs_count) || 0), 0);
  const ok = rows.reduce((sum, row) => sum + (Number(row.ok_count) || 0), 0);
  if (!runs) return 0;
  return Math.round((ok / runs) * 100);
}

export default function MagrookHome() {
  const auth = useAuth();
  const navigate = useNavigate();
  const name = firstName(auth.user?.name || auth.user?.email?.split('@')[0]);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');

  const load = async () => {
    setError('');
    try {
      const json = await api('/api/mg/workflows', { token: auth.getToken() });
      setRows(json.workflows || []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los flujos');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async () => {
    if (creating) return;
    setCreating(true);
    setError('');
    try {
      const json = await api('/api/mg/workflows', {
        token: auth.getToken(),
        method: 'POST',
        body: { name: 'Nuevo flujo' },
      });
      navigate(`/grok/f/${json.workflow.id}`);
    } catch (err) {
      setError(err.message || 'No se pudo crear');
      setCreating(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => `${row.name} ${row.description}`.toLowerCase().includes(q));
  }, [rows, query]);

  const live = rows.filter((row) => row.status === 'live');
  const pct = coverage(rows);
  const runs = rows.reduce((sum, row) => sum + (Number(row.runs_count) || 0), 0);

  return (
    <div className="mg-dash">
      <div className="mg-dash-main">
        <div className="mg-dash-hero">
          <div>
            <p className="mg-hello">Hola {name}</p>
            <h1 className="mg-title">Automatiza el flujo.</h1>
            <p className="mg-lead">
              Como n8n, pero grokeado: disparas, filtras, llamas HTTP y MaGrook entiende el payload.
            </p>
          </div>
          <button type="button" className="mg-btn" onClick={create} disabled={creating}>
            {creating ? 'Creando…' : 'Nuevo flujo'}
          </button>
        </div>

        {error ? <div className="mg-error">{error}</div> : null}

        {busy ? (
          <p className="mg-empty">Cargando flujos…</p>
        ) : filtered.length === 0 ? (
          <div className="mg-empty-card">
            <p className="mg-empty">
              Aún no hay flujos. Crea uno: sale con disparo manual, nodo MaGrook y salida. Luego lo conectas a un webhook.
            </p>
            <button type="button" className="mg-btn" onClick={create} disabled={creating}>
              Crear el primero
            </button>
          </div>
        ) : (
          <div className="mg-flow-list">
            {filtered.map((row) => {
              const total = Number(row.runs_count) || 0;
              const ok = Number(row.ok_count) || 0;
              const fail = Number(row.fail_count) || 0;
              return (
                <Link key={row.id} to={`/grok/f/${row.id}`} className="mg-flow-card">
                  <div className="mg-flow-card-top">
                    <span className={`mg-pill mg-pill-${row.status}`}>{row.status}</span>
                    <small>{when(row.last_run_at)}</small>
                  </div>
                  <h2>{row.name}</h2>
                  <p>{row.description || 'Disparo → grokear → salida.'}</p>
                  <div className="mg-flow-stats">
                    <span>{total} corridas</span>
                    <span className="ok">{ok} ok</span>
                    <span className="fail">{fail} error</span>
                    <span>{ok + fail ? Math.round((ok / Math.max(1, ok + fail)) * 100) : 0}%</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <aside className="mg-insight">
        <label className="mg-insight-search">
          <span>Insight</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar flujo…"
          />
        </label>

        <article className="mg-insight-card">
          <p>Cobertura</p>
          <strong>{pct}%</strong>
          <div className="mg-bar">
            <i style={{ width: `${pct}%` }} />
          </div>
          <span>
            {runs} corridas · {live.length} en vivo
          </span>
        </article>

        {rows.slice(0, 3).map((row) => {
          const ok = Number(row.ok_count) || 0;
          const fail = Number(row.fail_count) || 0;
          const total = Math.max(1, ok + fail);
          return (
            <article key={row.id} className="mg-insight-card">
              <p>{row.name}</p>
              <div className="mg-mini-bar">
                <i className="ok" style={{ width: `${(ok / total) * 100}%` }} />
                <i className="fail" style={{ width: `${(fail / total) * 100}%` }} />
              </div>
              <span>
                {ok} ok · {fail} error
              </span>
            </article>
          );
        })}

        <article className="mg-insight-card">
          <p>Objetivos</p>
          <ul>
            <li>Un disparo claro (manual o webhook).</li>
            <li>Un filtro si el payload no sirve.</li>
            <li>MaGrook grokea. HTTP entrega.</li>
          </ul>
        </article>
      </aside>
    </div>
  );
}
