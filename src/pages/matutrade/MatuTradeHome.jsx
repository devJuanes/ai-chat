import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { matutradeChatPath } from '../../lib/matutradePaths';
import { Preloader } from './ui';

const MARKETS = [
  { id: '', label: 'Todos' },
  { id: 'crypto', label: 'Cripto' },
  { id: 'fx', label: 'Divisas' },
  { id: 'equity', label: 'Acciones' },
];

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'tú';
}

function marketLabel(id) {
  return MARKETS.find((item) => item.id === id)?.label || id;
}

function formatPrice(value, quote) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const digits = n >= 1000 ? 2 : n >= 1 ? 4 : 6;
  return `${n.toLocaleString('es-CO', { maximumFractionDigits: digits })} ${quote || ''}`.trim();
}

function formatChange(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

function hasRead(row) {
  return Boolean(row?.ready) && Boolean(row?.bias);
}

function isTop(row) {
  return hasRead(row) && Number(row.confidence) >= 70;
}

export default function MatuTradeHome() {
  const auth = useAuth();
  const navigate = useNavigate();
  const name = firstName(auth.user?.name || auth.user?.email?.split('@')[0]);
  const [market, setMarket] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('todos');
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const token = auth.getToken();
    if (!token) return undefined;
    let stop = false;
    setBusy(true);
    setError('');
    const params = new URLSearchParams();
    if (market) params.set('market', market);
    if (search) params.set('q', search);
    api(`/api/matutrade/board?${params}`, { token })
      .then((data) => {
        if (stop) return;
        const next = Array.isArray(data?.instruments) ? data.instruments : [];
        setRows(next);
        setSelectedId((current) =>
          current && next.some((row) => row.symbol === current) ? current : next[0]?.symbol || ''
        );
      })
      .catch((err) => {
        if (!stop) setError(err.message || 'No se pudo cargar la mesa');
      })
      .finally(() => {
        if (!stop) setBusy(false);
      });
    return () => {
      stop = true;
    };
  }, [auth, market, search]);

  const stats = useMemo(() => {
    const withRead = rows.filter(hasRead);
    const top = rows.filter(isTop);
    const up = rows.filter((row) => Number(row.changePct) > 0);
    const down = rows.filter((row) => Number(row.changePct) < 0);
    const avg =
      withRead.length === 0
        ? 0
        : Math.round(withRead.reduce((sum, row) => sum + Number(row.confidence || 0), 0) / withRead.length);
    return {
      total: rows.length,
      withRead: withRead.length,
      top: top.length,
      up: up.length,
      down: down.length,
      avg,
    };
  }, [rows]);

  const shown = useMemo(() => {
    const next = rows.filter((row) => (tab === 'top' ? isTop(row) : true));
    next.sort((a, b) => {
      const aTop = isTop(a);
      const bTop = isTop(b);
      if (aTop !== bTop) return aTop ? -1 : 1;
      if (aTop && bTop) return Number(b.confidence) - Number(a.confidence);
      return String(a.symbol).localeCompare(String(b.symbol));
    });
    return next;
  }, [rows, tab]);

  const selected = rows.find((row) => row.symbol === selectedId) || shown[0] || null;

  const topReads = useMemo(
    () =>
      rows
        .filter(hasRead)
        .sort((a, b) => Number(b.confidence) - Number(a.confidence))
        .slice(0, 6),
    [rows]
  );

  const generate = async (row) => {
    if (!auth.getToken() || busyId) return;
    setBusyId(row.symbol);
    setError('');
    try {
      const data = await api('/api/matutrade/read', {
        token: auth.getToken(),
        method: 'POST',
        body: { symbol: row.symbol },
      });
      if (data?.instrument) {
        setRows((current) =>
          current.map((item) => (item.symbol === row.symbol ? { ...item, ...data.instrument } : item))
        );
      }
    } catch (err) {
      setError(err.message || 'No se pudo generar la lectura');
    } finally {
      setBusyId('');
    }
  };

  const ask = (row) => {
    const text = `Lee ${row.symbol} (${row.name}) y dime el sesgo, el porcentaje y el riesgo.`;
    navigate(matutradeChatPath('new'), { state: { draft: text } });
  };

  return (
    <div className="mt-dash mt-dash-board">
      <div className="mt-dash-main">
        <div className="mt-dash-hero">
          <div>
            <p className="mt-hello">Hola {name}</p>
            <h1 className="mt-title">Mesa de hoy.</h1>
            <p className="mt-lead">
              {stats.withRead} lecturas de {stats.total} instrumentos. Top de la mesa son 70% o más. Esto no es una orden.
            </p>
          </div>
          <div className="mt-tabs">
            <button
              type="button"
              className={tab === 'todos' ? 'is-on' : undefined}
              onClick={() => setTab('todos')}
            >
              Todos
            </button>
            <button
              type="button"
              className={tab === 'top' ? 'is-on' : undefined}
              onClick={() => setTab('top')}
            >
              Top{stats.top ? ` · ${stats.top}` : ''}
            </button>
          </div>
        </div>

        <div className="mt-kpis">
          <button type="button" className="mt-kpi" onClick={() => setTab('todos')}>
            <small>Mesa</small>
            <strong>{stats.total}</strong>
          </button>
          <button type="button" className="mt-kpi" onClick={() => setTab('todos')}>
            <small>Con lectura</small>
            <strong>{stats.withRead}</strong>
          </button>
          <button
            type="button"
            className={`mt-kpi${tab === 'top' ? ' is-on' : ''}`}
            onClick={() => setTab('top')}
          >
            <small>Top 70%+</small>
            <strong>{stats.top}</strong>
          </button>
          <div className="mt-kpi">
            <small>Arriba</small>
            <strong>{stats.up}</strong>
          </div>
          <div className="mt-kpi">
            <small>Abajo</small>
            <strong>{stats.down}</strong>
          </div>
          <div className="mt-kpi">
            <small>Media</small>
            <strong>{stats.avg ? `${stats.avg}%` : '—'}</strong>
          </div>
        </div>

        <div className="mt-filters">
          <label>
            <span>Mercado</span>
            <select value={market} onChange={(event) => setMarket(event.target.value)}>
              {MARKETS.map((item) => (
                <option key={item.id || 'all'} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-filters-search">
            <span>Símbolo o nombre</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="BTC, dólar, Apple…"
            />
          </label>
        </div>

        {error ? <div className="mt-error">{error}</div> : null}

        {busy ? (
          <Preloader />
        ) : shown.length === 0 ? (
          <div className="mt-empty-card">
            <p className="mt-empty">
              {tab === 'top'
                ? 'Ninguna lectura de hoy pasa del 70%.'
                : 'No hay instrumentos con esos filtros.'}
            </p>
            {tab === 'top' ? (
              <button type="button" className="mt-btn" onClick={() => setTab('todos')}>
                Ver todos
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mt-board-list">
            {shown.map((row) => {
              const ready = hasRead(row);
              const change = Number(row.changePct);
              return (
                <article
                  key={row.symbol}
                  className={`mt-board-card${row.symbol === selected?.symbol ? ' is-on' : ''}${
                    isTop(row) ? ' is-top' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="mt-board-hit"
                    onClick={() => setSelectedId(row.symbol)}
                  >
                    <div className="mt-ticket-meta">
                      <span>
                        {marketLabel(row.market)} · {row.symbol}
                      </span>
                      <span className={change > 0 ? 'is-up' : change < 0 ? 'is-down' : undefined}>
                        {formatChange(row.changePct)}
                      </span>
                    </div>
                    <div className="mt-quote-row">
                      <div>
                        <strong>{row.name}</strong>
                        <span>{formatPrice(row.price, row.quote)}</span>
                      </div>
                      <div className="mt-ticket-mid">
                        <em>{ready ? `${row.confidence}%` : '—'}</em>
                        <span>{ready ? row.bias : 'leer'}</span>
                      </div>
                    </div>
                    {ready ? (
                      <p className="mt-ticket-note">
                        <b>{row.bias}</b>
                        {row.summary}
                      </p>
                    ) : null}
                  </button>
                  <div className="mt-board-actions">
                    {ready ? null : (
                      <button
                        type="button"
                        className="mt-btn"
                        disabled={busyId === row.symbol}
                        onClick={() => generate(row)}
                      >
                        {busyId === row.symbol ? <span className="ui-ring is-btn" /> : 'Generar lectura'}
                      </button>
                    )}
                    <button type="button" className="mt-ghost" onClick={() => ask(row)}>
                      Conversar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <aside className="mt-insight">
        {selected ? (
          <div className="mt-insight-card">
            <p>Instrumento</p>
            <strong>
              {selected.name}
              <span> {selected.symbol}</span>
            </strong>
            <span>
              {marketLabel(selected.market)} · {formatPrice(selected.price, selected.quote)}
            </span>
            <div className="mt-bar" aria-hidden="true">
              <i style={{ width: `${hasRead(selected) ? selected.confidence : 0}%` }} />
            </div>
            {hasRead(selected) ? (
              <ul>
                <li>
                  Sesgo: {selected.bias} ({selected.confidence}%)
                </li>
                {selected.summary ? <li>{selected.summary}</li> : null}
                {selected.invalidation ? <li>Se rompe si: {selected.invalidation}</li> : null}
              </ul>
            ) : (
              <ul>
                <li>Variación {formatChange(selected.changePct)}</li>
                <li>Aún no hay lectura guardada.</li>
              </ul>
            )}
            <div className="mt-board-actions" style={{ marginTop: 12 }}>
              {!hasRead(selected) ? (
                <button
                  type="button"
                  className="mt-btn"
                  disabled={busyId === selected.symbol}
                  onClick={() => generate(selected)}
                >
                  {busyId === selected.symbol ? <span className="ui-ring is-btn" /> : 'Generar'}
                </button>
              ) : null}
              <button type="button" className="mt-ghost" onClick={() => ask(selected)}>
                Conversar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-insight-card">
            <p>Instrumento</p>
            <strong>Elige uno.</strong>
            <span>El detalle de la lectura sale aquí.</span>
          </div>
        )}

        <div className="mt-insight-card">
          <p>Top lecturas</p>
          {topReads.length ? (
            <ul className="mt-rail-list">
              {topReads.map((row) => (
                <li key={row.symbol}>
                  <button type="button" onClick={() => setSelectedId(row.symbol)}>
                    <b>{row.confidence}%</b>
                    <span>
                      {row.symbol} · {row.bias}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span>Todavía no hay lecturas en esta mesa.</span>
          )}
        </div>
      </aside>
    </div>
  );
}
