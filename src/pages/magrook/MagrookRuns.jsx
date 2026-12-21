import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';

const STATUS = {
  ok: 'Éxito',
  success: 'Éxito',
  error: 'Falló',
  failed: 'Falló',
  running: 'Corriendo',
  queued: 'Pendiente',
  pending: 'Pendiente',
  cancelled: 'Cancelada',
  waiting: 'En espera',
};

function when(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-CO', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function duration(start, end) {
  if (!start || !end) return '';
  const ms = new Date(end) - new Date(start);
  if (!Number.isFinite(ms) || ms < 0) return '';
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

export default function MagrookRuns() {
  const auth = useAuth();
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const json = await api('/api/mg/runs', { token: auth.getToken() });
        if (alive) setRows(json.executions || []);
      } catch (err) {
        if (alive) setError(err.message || 'No se pudieron cargar las ejecuciones');
      } finally {
        if (alive) setBusy(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [auth]);

  return (
    <div className="mg-dash">
      <div className="mg-dash-main">
        <div className="mg-dash-hero">
          <div>
            <p className="mg-hello">Historial</p>
            <h1 className="mg-title">Ejecuciones</h1>
            <p className="mg-lead">
              Cada corrida queda con estado, disparo y duración. Ábrela para ver entradas y salidas por nodo.
            </p>
          </div>
        </div>
        {error ? <div className="mg-error">{error}</div> : null}
        {busy ? (
          <p className="mg-empty">
            <LoaderCircle size={16} className="mg-spin" /> Cargando ejecuciones…
          </p>
        ) : rows.length === 0 ? (
          <div className="mg-empty-card">
            <p className="mg-empty">Aún no hay ejecuciones. Activa un flujo y mándale un webhook o córrelo a mano.</p>
            <Link to="/magrook/tablero" className="mg-btn primary">
              Ir al dashboard
            </Link>
          </div>
        ) : (
          <div className="mg-flow-list">
            {rows.map((row) => {
              const label = STATUS[row.status] || row.status;
              const kind = /ok|success/i.test(row.status)
                ? 'ok'
                : /error|fail/i.test(row.status)
                  ? 'fail'
                  : 'live';
              return (
                <article key={row.id} className="mg-flow-card">
                  <div className="mg-flow-card-top">
                    <span className={`mg-pill mg-pill-${kind === 'ok' ? 'live' : kind === 'fail' ? 'paused' : 'draft'}`}>
                      {label}
                    </span>
                    <span className="mg-flow-trigger">{row.trigger || 'manual'}</span>
                  </div>
                  <Link to={`/magrook/flujo/${row.workflow_id}`} className="mg-flow-card-link">
                    <h2>{row.workflow_name}</h2>
                    <p>{row.error || 'Sin error. Revisa el flujo para ver cada paso.'}</p>
                  </Link>
                  <div className="mg-flow-stats">
                    <span>{when(row.started_at)}</span>
                    <span>{duration(row.started_at, row.finished_at) || 'en curso'}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
