import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { INSTRUMENT_SPECS, specOf } from '../../core/instruments.js';
import TradeChart from './TradeChart';
import { EMA_LINES } from './chartConfig';
import { useLiveFeed } from './liveFeed';
import SignalCard from './SignalCard';
import { sizeSignal, useBestSignal } from './signalHooks';
import { desk, lightText } from './deskApi';
import { DrawingLayer, PositionOverlay, defaultPosition } from './ChartTools';
import SeoHead, { buildBreadcrumbLd, graphLd } from '../../components/seo/SeoHead';
import './matutrade.css';
import './terminal.css';

export { RadarPage, PlannerPage, AlertsPage, JournalPage, ReportsPage } from './DeskOps';
export { StrategiesPage, AcademyPage, LessonPage, SimulatorPage, CommunityPage } from './DeskLearn';
export { PlansPage, SettingsPage, HelpDeskPage, AdminDeskPage, BotPage } from './DeskAccount';
import { Page, Preloader, Toast } from './ui';

function useDesk() {
  const auth = useAuth();
  const token = auth.getToken();
  return { token, auth };
}

function useMatuTradePwa() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    navigator.serviceWorker.register('/matutrade-sw.js').catch(() => {});
    const manifest = document.querySelector('link[rel="manifest"]');
    if (manifest) manifest.setAttribute('href', '/matutrade.webmanifest');
    return undefined;
  }, []);
}

export function WelcomePage() {
  const { token } = useDesk();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [legal, setLegal] = useState([]);
  const [brokers, setBrokers] = useState([]);
  const [form, setForm] = useState({
    experience_level: 'aprendiz',
    capital: 1000,
    currency: 'USD',
    risk_pct: 1,
    daily_loss_pct: 3,
    timezone: 'America/Bogota',
    theme: 'oscuro',
    broker_id: '',
  });
  const [error, setError] = useState('');
  const slides = [
    ['Cuando el mercado está a favor', 'El semáforo dice verde, rojo o dorado. Dorado es esperar.'],
    ['Cuánto arriesgar', 'El lote sale de tu capital y de tu stop. El riesgo empieza en 1 %.'],
    ['Si la estrategia funciona', 'Los números salen del historial. Si no hay muestra, no hay porcentaje.'],
  ];

  useEffect(() => {
    desk(token, '/desk/profile').then((json) => {
      setLegal(json.legal || []);
      setBrokers(json.brokers || []);
    }).catch((err) => setError(err.message));
  }, [token]);

  const save = async () => {
    setError('');
    try {
      await desk(token, '/desk/consents', {
        method: 'POST',
        body: { items: legal.map((doc) => ({ id: doc.id, version: doc.version })) },
      });
      await desk(token, '/desk/profile', { method: 'PUT', body: form });
      navigate('/matutrade/radar');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Page title="Bienvenida" lead="Tres ideas antes de mirar un gráfico.">
      {step < 3 ? (
        <div className="td-card">
          <h2>{slides[step][0]}</h2>
          <p>{slides[step][1]}</p>
          <div className="td-row">
            <button type="button" className="td-btn is-primary" onClick={() => setStep(step + 1)}>Empezar</button>
            <button type="button" className="td-btn" onClick={() => setStep(3)}>Saltar</button>
          </div>
        </div>
      ) : (
        <form className="td-card td-form" onSubmit={(event) => { event.preventDefault(); save(); }}>
          <label className="td-label">Experiencia
            <select className="td-select" value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
              <option value="aprendiz">Aprendiz</option>
              <option value="basico">Básico</option>
              <option value="intermedio">Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>
          </label>
          <label className="td-label">Capital
            <input className="td-input" type="number" value={form.capital} onChange={(e) => setForm({ ...form, capital: e.target.value })} />
          </label>
          <label className="td-label">Riesgo %
            <input className="td-input" type="number" step="0.1" min="0.1" max="3" value={form.risk_pct} onChange={(e) => setForm({ ...form, risk_pct: e.target.value })} />
          </label>
          <label className="td-label">Broker
            <select className="td-select" value={form.broker_id} onChange={(e) => setForm({ ...form, broker_id: e.target.value })}>
              <option value="">Sin broker</option>
              {brokers.map((broker) => <option key={broker.id} value={broker.id}>{broker.name}</option>)}
            </select>
          </label>
          <p className="td-muted">Con 1.000 USD y 1 %, una operación arriesga 10 USD si salta el stop.</p>
          <label className="td-label">
            <span><input type="checkbox" required /> Acepto el aviso de riesgo, los términos y la privacidad.</span>
          </label>
          {error ? <p className="td-error">{error}</p> : null}
          <button className="td-btn is-primary" type="submit">Guardar y entrar</button>
        </form>
      )}
    </Page>
  );
}

const TIMEFRAMES = [
  ['1m', '1m'], ['5m', '5m'], ['15m', '15m'], ['1h', '1H'], ['4h', '4H'], ['1d', 'D'], ['1w', 'S'],
];
const CLASS_LABEL = { forex: 'Forex', metal: 'Metales', index: 'Índices', crypto: 'Cripto', stock: 'Acciones' };
const REFRESH_MS = { '1m': 15000, '5m': 30000, '15m': 30000, '1h': 60000, '4h': 120000, '1d': 300000, '1w': 600000 };

const LEVEL_COLORS = { brand: '#2962ff', bear: '#f23645', bull: '#089981', gold: '#f0b90b' };

function zoneOf(active, decimals) {
  const buy = active.direction === 'buy';
  return {
    direction: active.direction,
    entry: active.entry,
    stopLoss: active.stopLoss,
    takeProfit: active.takeProfit,
    ts: active.candleTs,
    labels: {
      entry: `${buy ? '▲ COMPRA' : '▼ VENTA'} ${fmt(active.entry, decimals)} · lote ${active.lot ?? '—'}`,
      profit: `TP ${fmt(active.takeProfit, decimals)} · +${active.gainUsd ?? '—'} USD · ${active.rewardRisk ?? '—'}R`,
      loss: `SL ${fmt(active.stopLoss, decimals)} · −${active.lossUsd ?? '—'} USD`,
    },
  };
}

function fmt(value, decimals) {
  return value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toFixed(decimals);
}

function SymbolPicker({ symbol, onPick }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (!box.current?.contains(event.target)) setOpen(false); };
    const esc = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const query = q.trim().toLowerCase();
  const list = INSTRUMENT_SPECS.filter((item) => !query || `${item.symbol} ${item.name}`.toLowerCase().includes(query));
  const groups = Object.keys(CLASS_LABEL).map((key) => [key, list.filter((item) => item.assetClass === key)]).filter(([, items]) => items.length);
  const spec = specOf(symbol);
  const pick = (value) => { onPick(value); setOpen(false); setQ(''); };
  return (
    <div className="tc-picker" ref={box}>
      <button type="button" className="tc-symbol" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="listbox">
        <strong>{symbol}</strong>
        <span>{spec?.name || ''}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      {open ? (
        <div className="tc-pop tc-pop-symbols">
          <input
            autoFocus
            className="tc-search"
            placeholder="Buscar mercado…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && list[0]) pick(list[0].symbol); }}
          />
          <div className="tc-symbol-list" role="listbox">
            {groups.map(([key, items]) => (
              <div key={key}>
                <p className="tc-group">{CLASS_LABEL[key]}</p>
                {items.map((item) => (
                  <button key={item.symbol} type="button" role="option" aria-selected={item.symbol === symbol} className={item.symbol === symbol ? 'is-on' : ''} onClick={() => pick(item.symbol)}>
                    <strong>{item.symbol}</strong><span>{item.name}</span>
                  </button>
                ))}
              </div>
            ))}
            {!groups.length ? <p className="tc-group">Sin resultados</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function readStored(key, fallback) {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return fallback; }
}

export function ChartPage() {
  const { token } = useDesk();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const symbol = (params.get('symbol') || 'EURUSD').toUpperCase();
  const timeframe = params.get('tf') || '1h';
  const spec = specOf(symbol);
  const [loaded, setData] = useState(null);
  const [failure, setFailure] = useState(null);
  const [hover, setHover] = useState(null);
  const [menu, setMenu] = useState('');
  const [view, setView] = useState(() => readStored('mt-chart-view', { ema9: true, ema21: true, ema50: true, ema200: true, volume: true, rsi: false, atr: false, semaphore: false }));
  const [position, setPosition] = useState(null);
  const [drawings, setDrawings] = useState([]);
  const [drawTool, setDrawTool] = useState('');
  const [pending, setPending] = useState(null);
  const [profile, setProfile] = useState(null);
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 1024);
  const wrap = useRef(null);
  const chart = useRef(null);
  const reqId = useRef(0);

  const tick = useLiveFeed(symbol, timeframe, token);
  const setQuery = (next) => setParams({ symbol, tf: timeframe, ...next }, { replace: true });

  const key = `${symbol}:${timeframe}`;
  const load = () => {
    const id = ++reqId.current;
    return desk(token, `/desk/chart?symbol=${encodeURIComponent(symbol)}&timeframe=${timeframe}`)
      .then((json) => {
        if (id !== reqId.current) return;
        const next = { ...json, symbol, timeframe, loadedAt: Date.now() };
        setData(next);
        setFailure(null);
        try { sessionStorage.setItem(`mt-chart:${symbol}:${timeframe}`, JSON.stringify(next)); } catch { /* lleno */ }
      })
      .catch((err) => { if (id === reqId.current) setFailure({ key, message: err.message || 'No se pudieron cargar las velas.' }); });
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS[timeframe] || 60000);
    return () => clearInterval(timer);
  }, [token, symbol, timeframe]);

  useEffect(() => { localStorage.setItem('mt-chart-view', JSON.stringify(view)); }, [view]);

  useEffect(() => {
    desk(token, '/desk/profile').then((json) => setProfile(json.profile || null)).catch(() => {});
  }, [token]);

  useEffect(() => {
    let stop = false;
    setPosition(null);
    setDrawings([]);
    setPending(null);
    desk(token, `/desk/drawings?symbol=${encodeURIComponent(symbol)}`)
      .then((json) => {
        if (stop) return;
        setDrawings(json.drawings || []);
        setPosition(json.position || null);
      })
      .catch(() => {});
    return () => { stop = true; };
  }, [token, symbol]);

  const persistDrawings = (nextDrawings, nextPosition) => {
    desk(token, '/desk/drawings', { method: 'PUT', body: { symbol, drawings: nextDrawings, position: nextPosition } }).catch(() => {});
  };

  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => { if (!event.target.closest?.('.tc-menu-wrap')) setMenu(''); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const cached = useMemo(() => {
    try { return JSON.parse(sessionStorage.getItem(`mt-chart:${symbol}:${timeframe}`) || 'null'); } catch { return null; }
  }, [symbol, timeframe]);
  const fresh = loaded?.symbol === symbol && loaded?.timeframe === timeframe;
  const data = fresh ? loaded : cached || loaded;
  const error = failure?.key === key ? failure.message : '';
  const loading = !fresh && !error;
  const decimals = data?.instrument?.decimals ?? spec?.decimals ?? 5;
  const candles = useMemo(() => (data?.symbol === symbol ? data.candles || [] : []), [data, symbol]);
  const tail = candles.at(-1);
  const last = tail && tick?.close ? { ...tail, close: tick.close, high: Math.max(tail.high, tick.close), low: Math.min(tail.low, tick.close) } : tail;
  const prev = candles.at(-2);
  const bar = hover || last;
  const barIndex = bar ? candles.findIndex((c) => Math.floor(c.ts / 1000) === bar.time || c === bar) : -1;
  const before = barIndex > 0 ? candles[barIndex - 1] : prev;
  const change = bar && before ? ((bar.close - before.close) / before.close) * 100 : null;
  const lastValue = (key) => {
    const values = data?.[key];
    if (!values) return null;
    const index = barIndex >= 0 ? barIndex : values.length - 1;
    return values[index];
  };
  const lastChange = last && prev ? ((last.close - prev.close) / prev.close) * 100 : null;
  const signal = data?.signals?.[0];
  const rsiNow = data?.rsi?.filter((v) => v != null).at(-1);
  const light = data?.light?.state || 'gold';

  const exportPng = () => {
    const canvas = chart.current?.snapshot();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,233,239,0.55)';
    ctx.fillText(`MatuTrade · ${symbol} · ${timeframe}`, 12, canvas.height - 14);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-Math.PI / 8);
    ctx.font = '700 42px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,233,239,0.16)';
    ctx.textAlign = 'center';
    ctx.fillText('MatuTrade', 0, 0);
    ctx.restore();
    const link = document.createElement('a');
    link.download = `${symbol}-${timeframe}-matutrade.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setMenu('');
  };

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrap.current?.requestFullscreen?.();
  };

  const toPlan = () => {
    const query = new URLSearchParams({ symbol });
    if (signal) {
      query.set('direction', signal.direction);
      query.set('entry', signal.entry);
      query.set('sl', signal.stopLoss);
      query.set('tp', signal.takeProfit);
    } else if (last) {
      query.set('entry', fmt(last.close, decimals));
    }
    navigate(`/matutrade/plan?${query}`);
  };

  const toggle = (key) => setView((v) => ({ ...v, [key]: !v[key] }));

  // Alertas de precio del instrumento, dibujadas en el gráfico.
  const [alerts, setAlerts] = useState({ key: '', rows: [] });
  const [toast, setToast] = useState('');
  const loadAlerts = () => desk(token, '/desk/alerts')
    .then((json) => setAlerts({ key: symbol, rows: (json.alerts || []).filter((a) => a.symbol === symbol && a.alert_type === 'price_cross' && a.active !== false && Number(a.condition?.price) > 0) }))
    .catch(() => {});
  useEffect(() => { loadAlerts(); }, [token, symbol]); // eslint-disable-line react-hooks/exhaustive-deps

  const p = LEVEL_COLORS;
  // Mejor señal (una a la vez) y la del gráfico actual, con lote según la pérdida máxima.
  const best = useBestSignal(token);
  const maxLoss = best.risk?.maxLossUsd;
  const active = useMemo(() => {
    if (best.signal && best.signal.symbol === symbol && best.signal.timeframe === timeframe) return best.signal;
    if (!signal) return null;
    return sizeSignal({ ...signal, candleTs: candles.at(-2)?.ts, timeframe }, symbol, maxLoss);
  }, [best.signal, signal, symbol, timeframe, maxLoss, candles]);

  // Zona verde/roja: la posición manual si la hay; si no, la de la señal.
  const manual = useMemo(() => (position ? sizeSignal({ direction: position.direction, entry: position.entry, stopLoss: position.sl, takeProfit: position.tp, candleTs: candles.at(-1)?.ts }, symbol, maxLoss) : null), [position, symbol, maxLoss, candles]);
  const zone = useMemo(() => {
    const active2 = manual || active;
    if (!active2 || view.levels === false) return null;
    return zoneOf(active2, decimals);
  }, [manual, active, view.levels, decimals]);

  const levels = useMemo(() => {
    const out = [];
    if (active && !position && view.levels !== false) {
      out.push({ price: active.entry, color: p.brand, title: `Entrada ${fmt(active.entry, decimals)}` });
      out.push({ price: active.stopLoss, color: p.bear, title: `SL ${fmt(active.stopLoss, decimals)}` });
      out.push({ price: active.takeProfit, color: p.bull, title: `TP ${fmt(active.takeProfit, decimals)}` });
    }
    if (alerts.key === symbol) alerts.rows.forEach((a) => out.push({ price: a.condition.price, color: p.gold, title: 'Alerta', dashed: true }));
    return out;
  }, [active, position, alerts, symbol, view.levels, p]);

  const alertSignal = async (target = active) => {
    if (!target) return;
    try {
      await Promise.all([target.stopLoss, target.takeProfit].map((price) => desk(token, '/desk/alerts', {
        method: 'POST',
        body: { symbol: target.symbol || symbol, alert_type: 'price_cross', condition: { price: Number(price) }, channels: ['in_app'] },
      })));
      setToast('Te avisamos cuando el precio toque el SL o el TP.');
      loadAlerts();
    } catch (err) {
      setToast(err.message);
    }
  };

  const planSignal = (target) => {
    const query = new URLSearchParams({ symbol: target.symbol, direction: target.direction, entry: target.entry, sl: target.stopLoss, tp: target.takeProfit });
    navigate(`/matutrade/plan?${query}`);
  };

  const liveNow = Boolean(tick && data?.loadedAt && tick.ts > data.loadedAt - 120_000);

  return (
    <div className="tc-page" ref={wrap}>
      <div className="tc-toolbar">
        <SymbolPicker symbol={symbol} onPick={(value) => setQuery({ symbol: value })} />
        <div className="tc-seg" role="group" aria-label="Temporalidad">
          {TIMEFRAMES.map(([tf, label]) => (
            <button key={tf} type="button" className={timeframe === tf ? 'is-on' : ''} aria-pressed={timeframe === tf} onClick={() => setQuery({ tf })}>{label}</button>
          ))}
        </div>
        <div className="tc-menu-wrap">
          <button type="button" className="tc-tool" onClick={() => setMenu(menu === 'ind' ? '' : 'ind')} aria-expanded={menu === 'ind'}>
            <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l5-6 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            <span>Indicadores</span>
          </button>
          {menu === 'ind' ? (
            <div className="tc-pop tc-pop-menu">
              {EMA_LINES.map((line) => (
                <label key={line.key} className="tc-check">
                  <input type="checkbox" checked={view[line.key] !== false} onChange={() => toggle(line.key)} />
                  <i style={{ background: line.color }} />{line.label}
                </label>
              ))}
              <label className="tc-check"><input type="checkbox" checked={view.volume} onChange={() => toggle('volume')} /><i className="is-vol" />Volumen</label>
              <label className="tc-check"><input type="checkbox" checked={view.rsi} onChange={() => toggle('rsi')} /><i style={{ background: '#a78bfa' }} />RSI 14</label>
              <label className="tc-check"><input type="checkbox" checked={Boolean(view.atr)} onChange={() => toggle('atr')} /><i style={{ background: '#f0b90b' }} />ATR 14</label>
              <label className="tc-check"><input type="checkbox" checked={view.levels !== false} onChange={() => setView((v) => ({ ...v, levels: v.levels === false }))} /><i style={{ background: 'var(--mt-bear)' }} />Entrada, SL y TP</label>
              <label className="tc-check"><input type="checkbox" checked={Boolean(view.semaphore)} onChange={() => toggle('semaphore')} /><i style={{ background: 'var(--mt-gold)' }} />Velas por semáforo</label>
            </div>
          ) : null}
        </div>
        <button type="button" className={`tc-tool ${position?.direction === 'buy' ? 'is-primary' : ''}`} onClick={() => {
          const next = defaultPosition('buy', last?.close || 0, data?.light?.atr, decimals);
          setPosition(next);
          persistDrawings(drawings, next);
        }}>▲ Larga</button>
        <button type="button" className={`tc-tool ${position?.direction === 'sell' ? 'is-primary' : ''}`} onClick={() => {
          const next = defaultPosition('sell', last?.close || 0, data?.light?.atr, decimals);
          setPosition(next);
          persistDrawings(drawings, next);
        }}>▼ Corta</button>
        <button type="button" className={`tc-tool ${drawTool === 'hline' ? 'is-primary' : ''}`} onClick={() => setDrawTool(drawTool === 'hline' ? '' : 'hline')}>Línea</button>
        <button type="button" className={`tc-tool ${drawTool === 'trend' ? 'is-primary' : ''}`} onClick={() => { setDrawTool(drawTool === 'trend' ? '' : 'trend'); setPending(null); }}>Tendencia</button>
        <button type="button" className="tc-tool" onClick={() => { setDrawings([]); setPosition(null); setPending(null); persistDrawings([], null); }}>Borrar</button>
        <span className="tc-spacer" />
        <button type="button" className={`tc-chip is-${light}`} onClick={() => setPanelOpen(!panelOpen)} aria-expanded={panelOpen} title="Lectura del mercado">
          <i />{best.signal ? `Señal: ${best.signal.symbol} ${best.signal.direction === 'buy' ? '▲' : '▼'}` : light === 'green' ? 'Compras' : light === 'red' ? 'Ventas' : 'Esperar'}
        </button>
        <span className={`tc-status ${error ? 'is-bad' : loading ? 'is-wait' : ''}`} title={data?.source ? `Fuente: ${data.source}` : ''}>
          <i />{error ? 'Sin conexión' : loading ? 'Conectando' : data?.demo ? 'Datos de ejemplo' : liveNow ? 'En vivo' : tick && data?.loadedAt - tick.ts > 3_600_000 ? 'Mercado cerrado' : 'Retrasado'}
        </span>
        <button type="button" className="tc-tool tc-icon" onClick={() => chart.current?.fit()} title="Ver todo" aria-label="Ver todo">
          <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
        <button type="button" className="tc-tool tc-icon" onClick={fullscreen} title="Pantalla completa" aria-label="Pantalla completa">
          <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
        <div className="tc-menu-wrap">
          <button type="button" className="tc-tool tc-icon" onClick={() => setMenu(menu === 'more' ? '' : 'more')} aria-label="Más opciones" aria-expanded={menu === 'more'}>
            <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /><circle cx="19" cy="12" r="1.8" fill="currentColor" /></svg>
          </button>
          {menu === 'more' ? (
            <div className="tc-pop tc-pop-menu tc-pop-right">
              <button type="button" onClick={exportPng}>Exportar PNG</button>
              <button type="button" onClick={() => { setMenu(''); load(); }}>Recargar velas</button>
              <button type="button" onClick={() => { setMenu(''); setPanelOpen(!panelOpen); }}>{panelOpen ? 'Ocultar lectura' : 'Mostrar lectura'}</button>
            </div>
          ) : null}
        </div>
      </div>

      <div className={`tc-body ${panelOpen ? '' : 'is-wide'}`}>
        <div className="tc-stage">
          <div className="tc-legend">
            <div className="tc-legend-main">
              <strong>{symbol}</strong>
              <span className="tc-dim">{timeframe}</span>
              {bar ? (
                <>
                  <span><em>O</em>{fmt(bar.open, decimals)}</span>
                  <span><em>H</em>{fmt(bar.high, decimals)}</span>
                  <span><em>L</em>{fmt(bar.low, decimals)}</span>
                  <span><em>C</em>{fmt(bar.close, decimals)}</span>
                  {change != null ? <span className={change >= 0 ? 'is-up' : 'is-down'}>{change >= 0 ? '+' : ''}{change.toFixed(2)}%</span> : null}
                </>
              ) : null}
            </div>
            <div className="tc-legend-emas">
              {EMA_LINES.map((line) => (
                <button key={line.key} type="button" className={view[line.key] === false ? 'is-off' : ''} onClick={() => toggle(line.key)} title={view[line.key] === false ? 'Mostrar' : 'Ocultar'}>
                  <i style={{ background: line.color }} />{line.label} <b>{fmt(lastValue(line.key), decimals)}</b>
                </button>
              ))}
            </div>
          </div>
          <TradeChart
            ref={chart}
            data={candles.length ? data : null}
            decimals={decimals}
            visible={view}
            showVolume={view.volume}
            showRsi={view.rsi}
            showAtr={Boolean(view.atr)}
            onHover={setHover}
            live={tick}
            lines={levels}
            zone={zone}
            paintSemaphore={Boolean(view.semaphore)}
          />
          <DrawingLayer
            chart={chart}
            drawings={drawings}
            tool={drawTool}
            pending={pending}
            onPlace={(point) => {
              if (drawTool === 'hline') {
                const next = [...drawings, { id: String(Date.now()), kind: 'hline', price: point.price }];
                setDrawings(next);
                persistDrawings(next, position);
                setToast('Línea marcada en el gráfico.');
                return;
              }
              if (!pending) {
                setPending(point);
                return;
              }
              const next = [...drawings, { id: String(Date.now()), kind: 'trend', a: pending, b: point }];
              setDrawings(next);
              setPending(null);
              persistDrawings(next, position);
            }}
          />
          {drawTool ? (
            <p className="tc-draw-hint">
              {drawTool === 'hline'
                ? 'Toca el gráfico para marcar el precio. Arrastra para mover las velas.'
                : pending
                  ? 'Toca el segundo punto de la tendencia. Arrastra para mover las velas.'
                  : 'Toca el primer punto de la tendencia. Arrastra para mover las velas.'}
            </p>
          ) : null}
          <PositionOverlay
            chart={chart}
            position={position}
            decimals={decimals}
            profile={profile}
            instrument={data?.instrument || spec}
            maxLossUsd={maxLoss}
            onChange={(next) => {
              setPosition(next);
              persistDrawings(drawings, next);
            }}
          />
          {loading && !candles.length ? <div className="tc-overlay"><Preloader inline /></div> : null}
          {error && !candles.length ? (
            <div className="tc-overlay">
              <p>No pudimos cargar las velas de {symbol}.</p>
              <p className="tc-dim">{error}</p>
              <button type="button" className="tc-tool is-primary" onClick={() => load()}>Reintentar</button>
            </div>
          ) : null}
          {error && candles.length ? (
            <div className="tc-toast">Mostrando las últimas velas guardadas. <button type="button" onClick={() => load()}>Reintentar</button></div>
          ) : null}
          <button type="button" className="tc-present" onClick={() => chart.current?.toPresent()} title="Ir a la última vela" aria-label="Ir a la última vela">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>

        {panelOpen ? (
          <aside className="tc-panel" aria-label="Lectura del mercado">
            <div className="tc-panel-head">
              <h2>Lectura del mercado</h2>
              <button type="button" className="tc-x" onClick={() => setPanelOpen(false)} aria-label="Cerrar lectura">×</button>
            </div>
            <SignalCard
              best={best}
              current={{ symbol, timeframe }}
              decimalsOf={(sym) => specOf(sym)?.decimals ?? 5}
              onOpen={(target) => setQuery({ symbol: target.symbol, tf: target.timeframe })}
              onPlan={planSignal}
              onAlert={alertSignal}
            />
            <div className={`tc-light is-${light}`}>
              <i />
              <div>
                <strong>{light === 'green' ? 'A favor de compras' : light === 'red' ? 'A favor de ventas' : 'Esperar'}</strong>
                <span>Semáforo {timeframe} · última vela cerrada</span>
              </div>
            </div>
            {data?.light?.reason ? <p className="tc-reason">{data.light.reason}</p> : null}
            <dl className="tc-stats">
              <div><dt>Precio</dt><dd>{fmt(last?.close, decimals)}</dd></div>
              <div><dt>Var.</dt><dd className={lastChange == null ? '' : lastChange >= 0 ? 'is-up' : 'is-down'}>{lastChange == null ? '—' : `${lastChange >= 0 ? '+' : ''}${lastChange.toFixed(2)}%`}</dd></div>
              <div><dt>RSI 14</dt><dd>{fmt(rsiNow, 1)}</dd></div>
              <div><dt>ATR 14</dt><dd>{fmt(data?.light?.atr ?? data?.atr?.filter((v) => v != null).at(-1), decimals)}</dd></div>
            </dl>
            <button type="button" className="tc-cta is-ghost" onClick={toPlan}>Planear con el precio actual</button>
            {alerts.key === symbol && alerts.rows.length ? <p className="tc-dim">{alerts.rows.length} alerta{alerts.rows.length > 1 ? 's' : ''} de precio dibujada{alerts.rows.length > 1 ? 's' : ''} en el gráfico.</p> : null}
            <p className="tc-foot">{data?.source ? `Fuente ${data.source}` : ''}{data?.demo ? ' · datos de ejemplo, no decidas con ellos' : ''} · Gráfico TradingView</p>
          </aside>
        ) : null}
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </div>
  );
}

export function PublicMarketPage() {
  useMatuTradePwa();
  const { symbol } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`/api/matutrade/public/market/${symbol}`).then((res) => res.json()).then(setData).catch(() => {});
  }, [symbol]);
  const spec = specOf(symbol);
  return (
    <div className="mt-app td-page" data-theme="oscuro" style={{ minHeight: '100dvh', display: 'block', padding: '28px 20px 48px' }}>
      <SeoHead
        title={`${symbol} · lectura pública`}
        brand="MatuTrade"
        description={`Precio y semáforo de ${spec?.name || symbol}. Esto no es una orden. Operar puede hacer perder el capital.`}
        path={`/matutrade/mercados/${symbol}`}
        jsonLd={graphLd(buildBreadcrumbLd([{ name: 'MatuTrade', path: '/matutrade' }, { name: symbol, path: `/matutrade/mercados/${symbol}` }]))}
      />
      <h1>{spec?.name || symbol}</h1>
      {data ? <p className="td-mono">{data.price == null ? '—' : Number(data.price).toFixed(spec?.decimals ?? 5)} · {lightText(data.light)} · {data.reason}</p> : <Preloader />}
      <p>MatuTrade es una herramienta de análisis. No administra dinero ni envía órdenes.</p>
      <p><Link to="/matutrade">Volver a MatuTrade</Link> · <Link to="/matutrade/glosario">Glosario</Link> · <Link to="/matutrade/blog">Blog</Link></p>
    </div>
  );
}

export function PublicGlossaryPage() {
  useMatuTradePwa();
  const [terms, setTerms] = useState(null);
  useEffect(() => {
    fetch('/api/matutrade/public/glossary').then((res) => res.json()).then((json) => setTerms(json.terms || [])).catch(() => setTerms([]));
  }, []);
  return (
    <div className="mt-app td-page" data-theme="oscuro" style={{ minHeight: '100dvh', display: 'block', padding: '28px 20px 48px' }}>
      <SeoHead title="Glosario" brand="MatuTrade" description="Términos de MatuTrade: lote, stop, semáforo y riesgo, en español." path="/matutrade/glosario" />
      <h1>Glosario</h1>
      {!terms ? <Preloader /> : (
        <dl>
          {terms.map((item) => (
            <div key={item.id || item.term}>
              <dt><b>{item.term}</b></dt>
              <dd>{item.definition || item.body}</dd>
            </div>
          ))}
        </dl>
      )}
      <p><Link to="/matutrade">Volver a MatuTrade</Link></p>
    </div>
  );
}

export function PublicBlogPage() {
  useMatuTradePwa();
  const { slug } = useParams();
  const [posts, setPosts] = useState(null);
  const [post, setPost] = useState(null);
  useEffect(() => {
    if (slug) {
      fetch(`/api/matutrade/public/blog/${slug}`).then((res) => res.json()).then((json) => setPost(json.post || null)).catch(() => setPost(null));
      return;
    }
    fetch('/api/matutrade/public/blog').then((res) => res.json()).then((json) => setPosts(json.posts || [])).catch(() => setPosts([]));
  }, [slug]);
  const current = slug ? post : null;
  return (
    <div className="mt-app td-page" data-theme="oscuro" style={{ minHeight: '100dvh', display: 'block', padding: '28px 20px 48px' }}>
      <SeoHead
        title={current?.seo_title || current?.title || 'Blog'}
        brand="MatuTrade"
        description={current?.seo_description || 'Notas de MatuTrade sobre riesgo, semáforo y lectura del mercado.'}
        path={slug ? `/matutrade/blog/${slug}` : '/matutrade/blog'}
        type={current ? 'article' : 'website'}
      />
      {slug ? (
        current ? <article><h1>{current.title}</h1><p>{current.body}</p></article> : <Preloader />
      ) : (
        <>
          <h1>Blog</h1>
          {!posts ? <Preloader /> : posts.map((item) => (
            <p key={item.slug}><Link to={`/matutrade/blog/${item.slug}`}>{item.title}</Link> — {item.excerpt}</p>
          ))}
        </>
      )}
      <p><Link to="/matutrade/blog">Todas las notas</Link> · <Link to="/matutrade">MatuTrade</Link></p>
    </div>
  );
}
