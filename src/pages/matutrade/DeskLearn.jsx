import { Check, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { INSTRUMENT_SPECS, specOf } from '../../core/instruments.js';
import { desk } from './deskApi';
import { fmtDate, useDeskData } from './deskHooks';
import { useAuth } from '../../lib/auth';
import TradeChart from './TradeChart';
import { Empty, ErrorBox, Modal, NewButton, Page, Preloader, Toast } from './ui';
import { useLiveFeed } from './liveFeed';
import { calcLot } from '../../core/lot.js';

function SymbolSelect({ value, onChange }) {
  return (
    <select className="td-select" value={value} onChange={(e) => onChange(e.target.value)}>
      {INSTRUMENT_SPECS.map((item) => <option key={item.symbol} value={item.symbol}>{item.symbol} · {item.name}</option>)}
    </select>
  );
}

const TFS = ['15m', '1h', '4h', '1d'];

/* ───────────────────────── Estrategias ───────────────────────── */
export function StrategiesPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/strategies');
  const [pick, setPick] = useState(null);
  const [form, setForm] = useState({ symbol: 'EURUSD', timeframe: '1h', walkForward: false });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [runError, setRunError] = useState('');
  const list = data?.strategies || [];

  const run = async (event) => {
    event.preventDefault();
    setBusy(true);
    setRunError('');
    setResult(null);
    try {
      setResult(await desk(token, '/desk/backtest', { method: 'POST', body: { strategy_id: pick.id, ...form } }));
    } catch (err) {
      setRunError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const s = result?.stats;
  return (
    <Page wide title="Estrategias" lead="Reglas en lenguaje simple y estadísticas reales. Una estrategia en revisión no se muestra como verificada.">
      <ErrorBox message={error} onRetry={reload} />
      <div className="ui-panel">
        {loading ? <Preloader /> : list.length ? (
          <table className="ui-table">
            <thead><tr><th>Estrategia</th><th>Estado</th><th>Reglas</th><th /></tr></thead>
            <tbody>
              {list.map((item) => (
                <tr key={item.id}>
                  <td><b>{item.name}</b></td>
                  <td>{item.status === 'verified' ? <span className="ui-badge is-up"><Check size={14} aria-hidden="true" className="inline align-[-2px]" /> Verificada</span> : <span className="ui-badge gold">En revisión</span>}</td>
                  <td className="wrap">{item.rules}</td>
                  <td className="act"><button type="button" className="td-btn" onClick={() => { setPick(item); setResult(null); setRunError(''); }}>Backtest</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty title="Sin estrategias publicadas" text="Cuando el equipo publique una estrategia aparece aquí con sus números." />}
      </div>

      <Modal
        open={Boolean(pick)}
        size="lg"
        title={pick ? `Backtest · ${pick.name}` : ''}
        onClose={() => setPick(null)}
        footer={<><button type="button" className="td-btn" onClick={() => setPick(null)}>Cerrar</button><button type="submit" form="bt-form" className="td-btn is-primary" disabled={busy}>Correr backtest</button></>}
      >
        <form id="bt-form" className="ui-grid2" onSubmit={run}>
          <label className="td-label">Instrumento<SymbolSelect value={form.symbol} onChange={(v) => setForm({ ...form, symbol: v })} /></label>
          <label className="td-label">Temporalidad
            <select className="td-select" value={form.timeframe} onChange={(e) => setForm({ ...form, timeframe: e.target.value })}>
              {TFS.map((tf) => <option key={tf}>{tf}</option>)}
            </select>
          </label>
          <label className="td-label">
            <span><input type="checkbox" checked={form.walkForward} onChange={(e) => setForm({ ...form, walkForward: e.target.checked })} /> Walk-forward (plan Élite)</span>
          </label>
        </form>
        <ErrorBox message={runError} />
        {busy ? <Preloader inline /> : null}
        {s ? (
          <>
            <div className="ui-kpis">
              <div className="ui-kpi"><span>Operaciones</span><strong>{s.trades}</strong></div>
              <div className="ui-kpi"><span>% aciertos</span><strong>{s.winRate == null ? '—' : `${(s.winRate * 100).toFixed(1)}%`}</strong></div>
              <div className="ui-kpi"><span>Factor de beneficio</span><strong>{s.profitFactor ?? '—'}</strong></div>
              <div className="ui-kpi"><span>Expectativa (R)</span><strong>{s.expectancyR ?? s.expectancy ?? '—'}</strong></div>
              <div className="ui-kpi"><span>Drawdown máx.</span><strong className="down">{s.maxDrawdownR ?? s.maxDrawdown ?? '—'}</strong></div>
            </div>
            {result.walkForward ? <p className="ui-hint">Walk-forward: dentro {result.walkForward.inside?.trades ?? 0} operaciones, fuera {result.walkForward.outside?.trades ?? 0}. El tramo de fuera no se usó para armar la lectura inicial.</p> : null}
            {result.note ? <p className="ui-hint">{result.note}</p> : null}
            {result.demo ? <div className="ui-note">Esta corrida usó datos de ejemplo. No la uses para decidir.</div> : null}
          </>
        ) : null}
      </Modal>
    </Page>
  );
}

/* ───────────────────────── Academia ───────────────────────── */
export function AcademyPage() {
  const { data, loading, error, reload } = useDeskData('/desk/academy');
  const paths = data?.paths || [];
  const lessons = data?.lessons || [];
  return (
    <Page wide title="Academia" lead="Lecciones cortas por ruta. El certificado interno no tiene valor oficial.">
      <ErrorBox message={error} onRetry={reload} />
      <section className="ui-panel">
        <div className="ui-panel-head"><h2>Biblioteca de trading</h2></div>
        <div className="ui-panel-body ui-cards">
          {[
            ['Retroceso', 'El precio vuelve hacia una media o una zona previa y luego sigue la tendencia. El stop va detrás del último giro.'],
            ['Rebote', 'El precio llega a un soporte o una resistencia y reacciona. Solo cuenta si la vela cierra a favor del rebote.'],
            ['Ruptura', 'El precio sale de un rango estrecho con cuerpo suficiente. El stop queda del otro lado del rango.'],
            ['Soporte y resistencia', 'Zonas donde el precio ya frenó antes. No son líneas exactas: son áreas.'],
            ['Riesgo y objetivo', 'El stop limita la pérdida. El objetivo, en estas señales, busca el doble de esa distancia.'],
          ].map(([title, text]) => (
            <article className="ui-card" key={title}><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>
      {loading ? <Preloader /> : paths.length ? (
        <div className="ui-cards">
          {paths.map((path, index) => {
            const items = lessons.filter((lesson) => lesson.path_id === path.id);
            return (
              <section className="ui-card" key={path.id}>
                <span className="ui-badge blue">Ruta {index + 1}</span>
                <h3>{path.title}</h3>
                <p>{path.summary}</p>
                <ol className="ui-lessons">
                  {items.map((lesson) => <li key={lesson.id}><Link to={`/matutrade/academia/${lesson.slug}`}>{lesson.title}</Link></li>)}
                </ol>
                {!items.length ? <p className="ui-hint">Lecciones en preparación.</p> : null}
              </section>
            );
          })}
        </div>
      ) : <div className="ui-panel"><Empty title="Academia en preparación" text="Pronto verás aquí las rutas de aprendizaje." /></div>}
    </Page>
  );
}

export function LessonPage() {
  const { slug } = useParams();
  const { data, loading, error, reload, token } = useDeskData(`/desk/lesson/${slug}`);
  const [done, setDone] = useState(false);
  const lesson = data?.lesson;
  if (loading) return <Page><Preloader /></Page>;
  return (
    <Page title={lesson?.title || 'Lección'} lead={<Link to="/matutrade/academia">← Volver a la academia</Link>}>
      <ErrorBox message={error} onRetry={reload} />
      {lesson ? (
        <article className="ui-panel ui-article">
          <div className="ui-panel-body">{String(lesson.body || '').split(/\n{2,}/).map((para) => <p key={para.slice(0, 40)}>{para}</p>)}</div>
          <div className="ui-panel-foot">
            <button type="button" className="td-btn is-primary" disabled={done} onClick={() => desk(token, `/desk/lesson/${lesson.id}/done`, { method: 'POST' }).then(() => setDone(true))}>
              {done ? <><Check size={14} aria-hidden="true" className="inline align-[-2px]" /> Lección terminada</> : 'Marcar como terminada'}
            </button>
          </div>
        </article>
      ) : <div className="ui-panel"><Empty title="Lección no encontrada" /></div>}
    </Page>
  );
}

/* ───────────────────────── Simulador en vivo ───────────────────────── */
const PRACTICE_KEY = 'mt-practice';

function readPractice() {
  try { return JSON.parse(localStorage.getItem(PRACTICE_KEY) || 'null') || { balance: 10000, history: [] }; } catch { return { balance: 10000, history: [] }; }
}

function practiceUsd(side, entry, price, lot, spec) {
  if (!spec || !lot) return 0;
  const pips = ((price - entry) / spec.pipSize) * (side === 'buy' ? 1 : -1);
  return pips * spec.pipValuePerLot * Number(lot);
}

function LiveSimulator({ onReplay }) {
  const token = useAuth().getToken();
  const [cfg, setCfg] = useState({ symbol: 'EURUSD', timeframe: '1h' });
  const [bundle, setBundle] = useState(null);
  const [error, setError] = useState('');
  const [account, setAccount] = useState(readPractice);
  const [draft, setDraft] = useState({ lot: '0.01', stop: '', target: '' });
  const [position, setPosition] = useState(null);
  const spec = specOf(cfg.symbol);
  const decimals = spec?.decimals ?? 5;
  const tick = useLiveFeed(cfg.symbol, cfg.timeframe, token);
  const price = tick?.close || bundle?.candles?.at(-1)?.close;

  useEffect(() => {
    let stop = false;
    desk(token, `/desk/chart?symbol=${cfg.symbol}&timeframe=${cfg.timeframe}`)
      .then((json) => { if (!stop) { setBundle(json); setError(''); } })
      .catch((err) => { if (!stop) setError(err.message); });
    return () => { stop = true; };
  }, [token, cfg.symbol, cfg.timeframe]);

  const save = (next) => {
    setAccount(next);
    try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(next)); } catch { /* lleno */ }
  };

  const closeAt = (exit, reason) => {
    if (!position) return;
    const pnl = practiceUsd(position.side, position.entry, exit, position.lot, spec);
    save({
      balance: Math.round((account.balance + pnl) * 100) / 100,
      history: [{ ...position, exit, pnl, reason, symbol: cfg.symbol }, ...(account.history || [])].slice(0, 40),
    });
    setPosition(null);
  };

  useEffect(() => {
    if (!position || !(price > 0)) return;
    if (position.side === 'buy' && price <= position.stop) closeAt(position.stop, 'Stop');
    else if (position.side === 'buy' && price >= position.target) closeAt(position.target, 'Objetivo');
    else if (position.side === 'sell' && price >= position.stop) closeAt(position.stop, 'Stop');
    else if (position.side === 'sell' && price <= position.target) closeAt(position.target, 'Objetivo');
  }, [price]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (side) => {
    const stop = Number(draft.stop);
    const target = Number(draft.target);
    if (!(price > 0) || !(stop > 0) || !(target > 0)) { setError('Escribe stop y objetivo antes de entrar.'); return; }
    if (side === 'buy' && !(stop < price && price < target)) { setError('En compra el stop va debajo y el objetivo arriba.'); return; }
    if (side === 'sell' && !(target < price && price < stop)) { setError('En venta el objetivo va debajo y el stop arriba.'); return; }
    const calc = calcLot({ capital: account.balance, riskUsd: Math.max(10, account.balance * 0.01), entry: price, stopLoss: stop, takeProfit: target, instrument: spec });
    const lot = Number(draft.lot) > 0 ? draft.lot : calc.lot;
    setError('');
    setPosition({ side, entry: price, stop, target, lot });
  };

  const openPnl = position && price ? practiceUsd(position.side, position.entry, price, position.lot, spec) : 0;
  const view = bundle ? { ...bundle, symbol: cfg.symbol, timeframe: cfg.timeframe } : null;

  return (
    <Page wide title="Simulador" lead="Cuenta de práctica con 10.000 USD. El gráfico usa el mercado real y la posición sigue el precio en vivo." actions={(
      <>
        <button type="button" className="td-btn" onClick={onReplay}>Repetir velas pasadas</button>
        <select className="td-select ui-inline" value={cfg.symbol} onChange={(e) => { setCfg({ ...cfg, symbol: e.target.value }); setPosition(null); }}>
          {INSTRUMENT_SPECS.map((item) => <option key={item.symbol} value={item.symbol}>{item.symbol}</option>)}
        </select>
      </>
    )}>
      <ErrorBox message={error} />
      <div className="ui-cols is-sim">
        <div className="ui-panel ui-sim-chart">
          <div className="ui-sim-stage">{view ? <TradeChart data={view} decimals={decimals} visible={{}} showVolume /> : <Preloader />}</div>
          <p className="ui-hint ui-pad">Precio en vivo <b className="td-mono">{price ? Number(price).toFixed(decimals) : '—'}</b> · {cfg.symbol} {cfg.timeframe}</p>
        </div>
        <div className="ui-stack">
          <div className="ui-kpis is-2">
            <div className="ui-kpi is-hero"><span>Saldo de práctica</span><strong>{account.balance.toFixed(2)} USD</strong></div>
            <div className="ui-kpi"><span>Resultado abierto</span><strong className={openPnl >= 0 ? 'up' : 'down'}>{position ? `${openPnl >= 0 ? '+' : ''}${openPnl.toFixed(2)} USD` : '—'}</strong></div>
          </div>
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Orden de práctica</h2></div>
            <div className="ui-panel-body ui-form">
              {position ? (
                <>
                  <p>{position.side === 'buy' ? '▲ Compra' : '▼ Venta'} {position.lot} desde {position.entry.toFixed(decimals)}. Stop {position.stop.toFixed(decimals)} · objetivo {position.target.toFixed(decimals)}.</p>
                  <button type="button" className="td-btn ui-block" onClick={() => closeAt(price, 'Manual')}>Cerrar posición</button>
                </>
              ) : (
                <>
                  <label className="td-label">Lote<input className="td-input td-mono" value={draft.lot} onChange={(e) => setDraft({ ...draft, lot: e.target.value })} /></label>
                  <label className="td-label">Stop<input className="td-input td-mono" value={draft.stop} onChange={(e) => setDraft({ ...draft, stop: e.target.value })} /></label>
                  <label className="td-label">Objetivo<input className="td-input td-mono" value={draft.target} onChange={(e) => setDraft({ ...draft, target: e.target.value })} /></label>
                  <div className="ui-side">
                    <button type="button" className="is-buy" onClick={() => open('buy')}>▲ Comprar</button>
                    <button type="button" className="is-sell" onClick={() => open('sell')}>▼ Vender</button>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Historial de práctica</h2></div>
            {(account.history || []).length ? (
              <table className="ui-table">
                <thead><tr><th>Mercado</th><th>Cierre</th><th className="num">USD</th></tr></thead>
                <tbody>
                  {account.history.map((item) => (
                    <tr key={`${item.entry}-${item.exit}-${item.reason}`}>
                      <td>{item.symbol}</td>
                      <td>{item.reason}</td>
                      <td className={`num ${item.pnl >= 0 ? 'up' : 'down'}`}>{item.pnl >= 0 ? '+' : ''}{item.pnl.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty title="Sin prácticas" text="Abre una compra o una venta con stop y objetivo. Se cierra sola si el precio llega." />}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* ───────────────────────── Simulador (replay) ───────────────────────── */
const SPEEDS = [[1200, '1x'], [500, '2x'], [180, '5x']];

function ReplaySimulator({ onLive }) {
  const token = useAuth().getToken();
  const [cfg, setCfg] = useState({ symbol: 'EURUSD', timeframe: '1h' });
  const [bundle, setBundle] = useState(null);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [position, setPosition] = useState(null);
  const [history, setHistory] = useState([]);
  const chart = useRef(null);
  const spec = specOf(cfg.symbol);
  const decimals = spec?.decimals ?? 5;
  const key = `${cfg.symbol}:${cfg.timeframe}`;
  const ready = bundle?.key === key;

  useEffect(() => {
    let stop = false;
    desk(token, `/desk/chart?symbol=${cfg.symbol}&timeframe=${cfg.timeframe}`)
      .then((json) => {
        if (stop) return;
        setBundle({ ...json, key });
        setIndex(Math.min(60, (json.candles?.length || 1) - 1));
        setPosition(null);
        setPlaying(false);
        setError('');
      })
      .catch((err) => { if (!stop) setError(err.message); });
    return () => { stop = true; };
  }, [token, cfg.symbol, cfg.timeframe, key]);

  const total = ready ? bundle.candles.length : 0;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setIndex((value) => {
        if (value >= total - 1) { setPlaying(false); return value; }
        return value + 1;
      });
    }, speed);
    return () => clearInterval(id);
  }, [playing, speed, total]);

  useEffect(() => {
    const onKey = (event) => {
      if (/input|select|textarea/i.test(document.activeElement?.tagName || '')) return;
      if (event.code === 'Space') { event.preventDefault(); setIndex((v) => Math.min(total - 1, v + 1)); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [total]);

  const view = useMemo(() => {
    if (!ready) return null;
    const cut = (arr) => (arr ? arr.slice(0, index + 1) : arr);
    return { ...bundle, symbol: `replay-${key}`, timeframe: 'replay', candles: cut(bundle.candles), ema9: cut(bundle.ema9), ema21: cut(bundle.ema21), ema50: cut(bundle.ema50), ema200: cut(bundle.ema200), rsi: cut(bundle.rsi) };
  }, [ready, bundle, index, key]);

  const candle = view?.candles?.at(-1);
  const pip = spec?.pipSize || 0.0001;
  const openPips = position && candle ? ((candle.close - position.entry) / pip) * (position.side === 'buy' ? 1 : -1) : 0;

  const close = () => {
    if (!position || !candle) return;
    setHistory((prev) => [{ ...position, exit: candle.close, pips: openPips, at: index }, ...prev]);
    setPosition(null);
  };

  const totalPips = history.reduce((sum, item) => sum + item.pips, 0);
  const wins = history.filter((item) => item.pips > 0).length;

  return (
    <Page
      wide
      title="Simulador"
      lead="Repite el mercado vela a vela y practica entradas. Es práctica, no una cuenta real. Barra espaciadora = siguiente vela."
      actions={(
        <>
          <button type="button" className="td-btn" onClick={onLive}>Volver al mercado en vivo</button>
          <select className="td-select ui-inline" value={cfg.symbol} onChange={(e) => setCfg({ ...cfg, symbol: e.target.value })}>
            {INSTRUMENT_SPECS.map((item) => <option key={item.symbol} value={item.symbol}>{item.symbol}</option>)}
          </select>
          <div className="ui-seg">{TFS.map((tf) => <button key={tf} type="button" className={cfg.timeframe === tf ? 'is-on' : ''} onClick={() => setCfg({ ...cfg, timeframe: tf })}>{tf}</button>)}</div>
        </>
      )}
    >
      <ErrorBox message={error} />
      <div className="ui-cols is-sim">
        <div className="ui-panel ui-sim-chart">
          <div className="ui-sim-stage">
            {view ? <TradeChart ref={chart} data={view} decimals={decimals} visible={{}} showVolume={false} /> : <Preloader />}
          </div>
          <div className="ui-player">
            <button type="button" className="td-btn" onClick={() => { setIndex(Math.min(60, total - 1)); setPlaying(false); }} title="Reiniciar" aria-label="Reiniciar"><RotateCcw size={14} aria-hidden="true" className="inline align-[-2px]" /></button>
            <button type="button" className="td-btn is-primary" onClick={() => setPlaying(!playing)} disabled={!ready}>{playing ? <><Pause size={14} aria-hidden="true" className="inline align-[-2px]" /> Pausa</> : <><Play size={14} aria-hidden="true" className="inline align-[-2px]" /> Reproducir</>}</button>
            <button type="button" className="td-btn" onClick={() => setIndex((v) => Math.min(total - 1, v + 1))} disabled={!ready} title="Siguiente vela" aria-label="Siguiente vela"><StepForward size={14} aria-hidden="true" className="inline align-[-2px]" /></button>
            <div className="ui-seg">{SPEEDS.map(([ms, label]) => <button key={ms} type="button" className={speed === ms ? 'is-on' : ''} onClick={() => setSpeed(ms)}>{label}</button>)}</div>
            <span className="ui-hint">Vela {index + 1} de {total || '—'} · cierre <b className="td-mono">{candle ? candle.close.toFixed(decimals) : '—'}</b></span>
          </div>
        </div>
        <div className="ui-stack">
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Orden de práctica</h2></div>
            <div className="ui-panel-body ui-form">
              {position ? (
                <>
                  <div className="ui-kpis is-2">
                    <div className="ui-kpi"><span>{position.side === 'buy' ? '▲ Compra' : '▼ Venta'} en</span><strong>{position.entry.toFixed(decimals)}</strong></div>
                    <div className="ui-kpi"><span>Resultado</span><strong className={openPips >= 0 ? 'up' : 'down'}>{openPips >= 0 ? '+' : ''}{openPips.toFixed(1)} pips</strong></div>
                  </div>
                  <button type="button" className="td-btn ui-block" onClick={close}>Cerrar posición</button>
                </>
              ) : (
                <div className="ui-side">
                  <button type="button" className="is-buy" disabled={!candle} onClick={() => setPosition({ side: 'buy', entry: candle.close, at: index })}>▲ Comprar</button>
                  <button type="button" className="is-sell" disabled={!candle} onClick={() => setPosition({ side: 'sell', entry: candle.close, at: index })}>▼ Vender</button>
                </div>
              )}
            </div>
          </div>
          <div className="ui-kpis is-2">
            <div className="ui-kpi"><span>Operaciones</span><strong>{history.length}</strong></div>
            <div className="ui-kpi"><span>Aciertos</span><strong>{history.length ? `${((wins / history.length) * 100).toFixed(0)}%` : '—'}</strong></div>
            <div className="ui-kpi"><span>Total</span><strong className={totalPips >= 0 ? 'up' : 'down'}>{totalPips >= 0 ? '+' : ''}{totalPips.toFixed(1)} pips</strong></div>
          </div>
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Historial</h2></div>
            {history.length ? (
              <table className="ui-table">
                <thead><tr><th>Lado</th><th className="num">Entrada</th><th className="num">Salida</th><th className="num">Pips</th></tr></thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={`${item.at}-${item.entry}-${item.exit}`}>
                      <td>{item.side === 'buy' ? <span className="ui-badge blue">▲</span> : <span className="ui-badge red">▼</span>}</td>
                      <td className="num">{item.entry.toFixed(decimals)}</td>
                      <td className="num">{item.exit.toFixed(decimals)}</td>
                      <td className={`num ${item.pips >= 0 ? 'up' : 'down'}`}>{item.pips.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty title="Sin operaciones" text="Compra o vende y avanza las velas para ver el resultado." />}
          </div>
        </div>
      </div>
    </Page>
  );
}

export function SimulatorPage() {
  const [mode, setMode] = useState('live');
  return mode === 'live'
    ? <LiveSimulator onReplay={() => setMode('replay')} />
    : <ReplaySimulator onLive={() => setMode('live')} />;
}

/* ───────────────────────── Comunidad ───────────────────────── */
const DIR = { buy: ['blue', '▲ Compra'], sell: ['red', '▼ Venta'], wait: ['gold', '● Esperar'] };

export function CommunityPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/community');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ symbol: 'EURUSD', direction: 'buy', reasoning: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [comment, setComment] = useState({ post: null, text: '' });
  const [toast, setToast] = useState('');
  const posts = data?.posts || [];

  const publish = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      await desk(token, '/desk/community', { method: 'POST', body: form });
      setOpen(false);
      setForm({ ...form, reasoning: '' });
      setToast('Idea publicada.');
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendComment = async (event) => {
    event.preventDefault();
    try {
      await desk(token, `/desk/community/${comment.post.id}/comment`, { method: 'POST', body: { body: comment.text } });
      setComment({ post: null, text: '' });
      setToast('Comentario enviado.');
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <Page wide title="Comunidad" lead="Ideas con mercado, dirección y razonamiento. Aquí no se vende nada ni se piden depósitos." actions={<NewButton onClick={() => setOpen(true)}>Nueva idea</NewButton>}>
      <ErrorBox message={error} onRetry={reload} />
      <div className="ui-panel">
        <div className="ui-panel-head"><h2>Ideas recientes</h2><span>{posts.length}</span></div>
        {loading ? <Preloader /> : posts.length ? (
          <div className="ui-feed">
            {posts.map((post) => {
              const [tone, label] = DIR[post.direction] || DIR.wait;
              return (
                <article key={post.id} className="ui-post">
                  <div className="ui-post-head">
                    <b>{post.symbol || 'Mercado'}</b>
                    <span className={`ui-badge ${tone}`}>{label}</span>
                    <span className="ui-hint">{fmtDate(post.created_at)}</span>
                  </div>
                  <p>{post.reasoning}</p>
                  <div><button type="button" className="ui-link-btn" onClick={() => setComment({ post, text: '' })}>Comentar</button></div>
                </article>
              );
            })}
          </div>
        ) : <Empty title="Aún no hay ideas" text="Comparte tu lectura de un mercado con su razonamiento."><NewButton onClick={() => setOpen(true)}>Nueva idea</NewButton></Empty>}
      </div>

      <Modal open={open} title="Nueva idea" onClose={() => setOpen(false)} footer={<><button type="button" className="td-btn" onClick={() => setOpen(false)}>Cancelar</button><button type="submit" form="idea-form" className="td-btn is-primary" disabled={busy || form.reasoning.trim().length < 50}>Publicar</button></>}>
        <form id="idea-form" className="ui-form" onSubmit={publish}>
          <label className="td-label">Instrumento<SymbolSelect value={form.symbol} onChange={(v) => setForm({ ...form, symbol: v })} /></label>
          <div className="ui-seg is-full">
            {Object.entries(DIR).map(([key, [, label]]) => <button key={key} type="button" className={form.direction === key ? 'is-on' : ''} onClick={() => setForm({ ...form, direction: key })}>{label}</button>)}
          </div>
          <label className="td-label">Razonamiento
            <textarea className="td-area is-text" value={form.reasoning} onChange={(e) => setForm({ ...form, reasoning: e.target.value })} placeholder="¿Qué ves en el gráfico y por qué? Mínimo 50 caracteres." />
            <span className="ui-hint">{form.reasoning.trim().length}/50 caracteres mínimos · sin enlaces ni teléfonos</span>
          </label>
          <ErrorBox message={formError} />
        </form>
      </Modal>

      <Modal open={Boolean(comment.post)} title="Comentar" size="sm" onClose={() => setComment({ post: null, text: '' })} footer={<><button type="button" className="td-btn" onClick={() => setComment({ post: null, text: '' })}>Cancelar</button><button type="submit" form="comment-form" className="td-btn is-primary" disabled={!comment.text.trim()}>Enviar</button></>}>
        <form id="comment-form" onSubmit={sendComment}>
          <textarea className="td-area is-text" value={comment.text} onChange={(e) => setComment({ ...comment, text: e.target.value })} placeholder="Tu comentario" />
        </form>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

