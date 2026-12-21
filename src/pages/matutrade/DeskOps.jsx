import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { useAuth } from '../../lib/auth';
import { calcLot } from '../../core/lot.js';
import { INSTRUMENT_SPECS, specOf } from '../../core/instruments.js';
import { desk } from './deskApi';
import { fmtDate, fmtNum, useDeskData } from './deskHooks';
import { Empty, ErrorBox, Modal, NewButton, Page, Preloader, Toast } from './ui';

const CLASS_TABS = [['', 'Todos'], ['forex', 'Forex'], ['metal', 'Metales'], ['index', 'Índices'], ['crypto', 'Cripto'], ['stock', 'Acciones']];
const LIGHT = { green: ['green', '▲', 'Compra'], red: ['red', '▼', 'Venta'], gold: ['gold', '●', 'Esperar'] };

function Light({ state, short = false }) {
  const [tone, icon, text] = LIGHT[state] || LIGHT.gold;
  return <span className={`ui-badge ${tone}`}>{icon}{short ? '' : ` ${text}`}</span>;
}

function decimalsOf(symbol) {
  return specOf(symbol)?.decimals ?? 5;
}

function SymbolSelect({ value, onChange, id }) {
  return (
    <select id={id} className="td-select" value={value} onChange={(e) => onChange(e.target.value)}>
      {INSTRUMENT_SPECS.map((item) => <option key={item.symbol} value={item.symbol}>{item.symbol} · {item.name}</option>)}
    </select>
  );
}

/* ───────────────────────── Radar ───────────────────────── */
export function RadarPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useDeskData('/desk/radar');
  const [cls, setCls] = useState('');
  const [light, setLight] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ key: '', dir: 1 });
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) reload(); }, 30000);
    return () => clearInterval(id);
  }, [reload]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = (data?.instruments || []).map((row) => ({ ...row, spec: specOf(row.symbol) }));
    if (cls) list = list.filter((row) => row.spec?.assetClass === cls);
    if (light) list = list.filter((row) => row.lights?.['1h'] === light);
    if (query) list = list.filter((row) => `${row.symbol} ${row.spec?.name || ''}`.toLowerCase().includes(query));
    if (sort.key) {
      list = [...list].sort((a, b) => {
        const va = sort.key === 'symbol' ? a.symbol : Number(a[sort.key] ?? -Infinity);
        const vb = sort.key === 'symbol' ? b.symbol : Number(b[sort.key] ?? -Infinity);
        return (va > vb ? 1 : va < vb ? -1 : 0) * sort.dir;
      });
    }
    return list;
  }, [data, cls, light, q, sort]);

  const th = (key, label, num) => (
    <th className={num ? 'num' : ''}>
      <button type="button" className="ui-sort" onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }))}>
        {label}{sort.key === key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}
      </button>
    </th>
  );

  return (
    <Page
      wide
      title="Mercados"
      lead={data ? `${data.session?.label || ''} · hora de Colombia · se actualiza cada 30 s` : 'Precio, variación y semáforo por temporalidad.'}
      actions={(
        <>
        <button type="button" className="td-btn" onClick={() => setHelp(true)} aria-label="Qué es el radar">?</button>
        <div className="ui-seg" role="group" aria-label="Semáforo 1h">
          {[['', 'Todos'], ['green', '▲ Compra'], ['red', '▼ Venta'], ['gold', '● Esperar']].map(([key, label]) => (
            <button key={key || 'all'} type="button" className={light === key ? 'is-on' : ''} onClick={() => setLight(key)}>{label}</button>
          ))}
        </div>
        </>
      )}
    >
      <ErrorBox message={error} onRetry={reload} />
      {data && data.clear === false ? <div className="ui-note">Hoy no hay una operación clara. Dorado es esperar.</div> : null}
      <div className="ui-panel">
        <div className="ui-panel-head ui-toolbar">
          <div className="ui-tabs is-flat">
            {CLASS_TABS.map(([key, label]) => (
              <button key={key || 'all'} type="button" className={cls === key ? 'is-on' : ''} onClick={() => setCls(key)}>{label}</button>
            ))}
          </div>
          <input className="td-input ui-search" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {loading && !data ? <Preloader /> : (
          <div className="ui-scroll">
            <table className="ui-table">
              <thead>
                <tr>
                  {th('symbol', 'Instrumento')}
                  {th('price', 'Precio', true)}
                  {th('change', 'Var. día', true)}
                  <th>15m</th><th>1h</th><th>4h</th><th>D</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.symbol} className="is-link" tabIndex={0} onClick={() => navigate(`/matutrade/grafico?symbol=${row.symbol}`)} onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/matutrade/grafico?symbol=${row.symbol}`); }}>
                    <td>
                      <div className="ui-sym">
                        <div><b>{row.symbol}</b><small>{row.spec?.name || ''}{row.demo ? ' · ejemplo' : ''}</small></div>
                      </div>
                    </td>
                    <td className="num">{row.price == null ? '—' : Number(row.price).toFixed(decimalsOf(row.symbol))}</td>
                    <td className="num">
                      {row.change == null ? '—' : (
                        <span className={`ui-badge ${row.change > 0 ? 'is-up' : row.change < 0 ? 'is-down' : ''}`}>
                          {row.change > 0 ? '+' : ''}{row.change.toFixed(2)}%
                        </span>
                      )}
                    </td>
                    {['15m', '1h', '4h', '1d'].map((tf) => <td key={tf}><Light state={row.lights?.[tf]} short /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length ? <Empty title="Sin mercados" text="Ningún instrumento cumple el filtro." /> : null}
          </div>
        )}
      </div>
      <p className="ui-legend"><Light state="green" short /> compra · <Light state="red" short /> venta · <Light state="gold" short /> esperar (lateral). Toca una fila para abrir el gráfico.</p>
      <Modal open={help} title="Para qué sirve el radar" onClose={() => setHelp(false)} footer={<button type="button" className="td-btn is-primary" onClick={() => setHelp(false)}>Entendido</button>}>
        <p>El radar es la mesa de todos los mercados. No abre operaciones. Te dice dónde mirar.</p>
        <p><b>Precio</b> es la última cotización. <b>Var. día</b> es cuánto subió o bajó hoy.</p>
        <p><b>15m, 1h, 4h y D</b> son el semáforo de cada temporalidad. Verde favorece compras, rojo favorece ventas y dorado es esperar.</p>
        <p>Si varias columnas del mismo mercado están verdes, la tendencia va alineada al alza. Si están mezcladas, conviene esperar. Toca la fila para ver el gráfico, el stop y el objetivo.</p>
      </Modal>
    </Page>
  );
}

/* ───────────────────────── Planificador ───────────────────────── */
export function PlannerPage() {
  const [params] = useSearchParams();
  const token = useAuth().getToken();
  const [form, setForm] = useState({
    symbol: params.get('symbol') || 'EURUSD',
    direction: params.get('direction') || 'buy',
    entry: params.get('entry') || '1.07000',
    stop_loss: params.get('sl') || '1.06800',
    take_profit: params.get('tp') || '1.07400',
    capital: 1000,
    risk_pct: 1,
    offset: 0,
    order_type: 'market',
  });
  const [server, setServer] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const spec = specOf(form.symbol);
  const decimals = spec?.decimals ?? 5;
  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setServer(null); };

  const local = useMemo(() => calcLot({
    capital: form.capital,
    riskPct: form.risk_pct,
    entry: form.entry,
    stopLoss: form.stop_loss,
    takeProfit: form.take_profit,
    instrument: specOf(form.symbol),
  }), [form]);

  const sideError = (() => {
    const e = Number(form.entry); const sl = Number(form.stop_loss); const tp = Number(form.take_profit);
    if (!e || !sl) return '';
    if (form.direction === 'buy' && !(sl < e)) return 'En compra el stop va por debajo de la entrada.';
    if (form.direction === 'sell' && !(sl > e)) return 'En venta el stop va por encima de la entrada.';
    if (tp && form.direction === 'buy' && !(tp > e)) return 'En compra el objetivo va por encima de la entrada.';
    if (tp && form.direction === 'sell' && !(tp < e)) return 'En venta el objetivo va por debajo de la entrada.';
    return '';
  })();

  const result = server || local;
  const price = (value) => (value === '' || value == null || !Number.isFinite(Number(value)) ? '' : (Number(value) + Number(form.offset || 0)).toFixed(decimals));
  const mt5 = [['Volumen', result.lot], ['Precio', price(form.entry)], ['S/L', price(form.stop_loss)], ['T/P', price(form.take_profit)]];

  const save = async () => {
    setError('');
    try {
      const json = await desk(token, '/desk/plan', { method: 'POST', body: form });
      setServer(json);
      setToast('Plan guardado en el diario.');
    } catch (err) {
      setError(err.message);
    }
  };

  const copy = async (label, value) => {
    await navigator.clipboard.writeText(String(value));
    setToast(`${label} copiado.`);
  };

  return (
    <Page wide title="Planificador" lead="Calcula el lote exacto para tu riesgo. MatuTrade no envía la orden.">
      <div className="ui-cols is-plan">
        <div className="ui-panel">
          <div className="ui-panel-head"><h2>Operación</h2></div>
          <div className="ui-panel-body ui-form">
            <div className="ui-side">
              <button type="button" className={form.direction === 'buy' ? 'is-buy' : ''} onClick={() => setForm({ ...form, direction: 'buy' })}>▲ Compra</button>
              <button type="button" className={form.direction === 'sell' ? 'is-sell' : ''} onClick={() => setForm({ ...form, direction: 'sell' })}>▼ Venta</button>
            </div>
            <label className="td-label">Instrumento<SymbolSelect value={form.symbol} onChange={(v) => { setForm({ ...form, symbol: v }); setServer(null); }} /></label>
            <div className="ui-grid3">
              <label className="td-label">Entrada<input className="td-input td-mono" inputMode="decimal" value={form.entry} onChange={set('entry')} /></label>
              <label className="td-label">Stop loss<input className="td-input td-mono" inputMode="decimal" value={form.stop_loss} onChange={set('stop_loss')} /></label>
              <label className="td-label">Take profit<input className="td-input td-mono" inputMode="decimal" value={form.take_profit} onChange={set('take_profit')} /></label>
            </div>
            <div className="ui-grid3">
              <label className="td-label">Capital (USD)<input className="td-input td-mono" inputMode="decimal" value={form.capital} onChange={set('capital')} /></label>
              <label className="td-label">Riesgo %<input className="td-input td-mono" inputMode="decimal" value={form.risk_pct} onChange={set('risk_pct')} /></label>
              <label className="td-label">Desfase broker<input className="td-input td-mono" inputMode="decimal" value={form.offset} onChange={set('offset')} /></label>
            </div>
            {sideError ? <p className="ui-warn is-bad">{sideError}</p> : null}
            {(result.warnings || []).map((item) => <p key={item} className="ui-warn">{item}</p>)}
            <ErrorBox message={error} />
          </div>
        </div>

        <div className="ui-stack">
          <div className="ui-kpis is-2">
            <div className="ui-kpi is-hero"><span>Lote</span><strong>{result.lot || '—'}</strong></div>
            <div className="ui-kpi"><span>R:R</span><strong>{result.rewardRisk || '—'}</strong></div>
            <div className="ui-kpi"><span>Pérdida en SL</span><strong className="down">−{result.lossUsd || '0'} USD</strong></div>
            <div className="ui-kpi"><span>Ganancia en TP</span><strong className="up">+{result.gainUsd || '0'} USD</strong></div>
          </div>
          <div className="ui-panel">
            <div className="ui-panel-head">
              <h2>Copiar a MT5</h2>
              <span className={`ui-badge ${form.direction === 'buy' ? 'blue' : 'red'}`}>{form.direction === 'buy' ? 'BUY' : 'SELL'} · {form.symbol}</span>
            </div>
            <table className="ui-table">
              <tbody>
                {mt5.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td className="num">{value || '—'}</td>
                    <td className="act"><button type="button" className="ui-link-btn" disabled={!value} onClick={() => copy(label, value)}>Copiar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="ui-hint ui-pad">La Buy Limit se llena en el Ask. Precios sin separador de miles.</p>
          </div>
          <button type="button" className="td-btn is-primary ui-block" disabled={Boolean(sideError) || !result.ok} onClick={save}>Guardar plan en el diario</button>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

/* ───────────────────────── Alertas ───────────────────────── */
function conditionText(alert) {
  const c = alert.condition || {};
  if (alert.alert_type === 'traffic_light') return `Semáforo ${c.timeframe || '1h'} pasa a ${LIGHT[c.state]?.[2] || c.state}`;
  if (alert.alert_type === 'strategy_signal') return `Señal de estrategia en ${c.timeframe || '1h'}`;
  if (alert.alert_type === 'near_sl_tp') return 'Cerca del stop o del objetivo del plan';
  if (alert.alert_type === 'news' && c.kind === 'session') return 'Mercado abre o cierra';
  if (alert.alert_type === 'news') return 'Noticia de alto impacto en 30 minutos';
  if (alert.alert_type === 'price_cross') return `Precio cruza ${Number(c.price || 0).toFixed(decimalsOf(alert.symbol))}`;
  return 'Condición sin definir';
}

const ALERT_TYPES = [
  ['price_cross', 'Precio cruza'],
  ['traffic_light', 'Semáforo'],
  ['strategy_signal', 'Señal'],
  ['near_sl_tp', 'Cerca de SL/TP'],
  ['news', 'Noticia'],
  ['session', 'Sesión'],
];

function vapidKey(value) {
  const pad = '='.repeat((4 - (String(value).length % 4)) % 4);
  const raw = atob((String(value) + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (ch) => ch.charCodeAt(0));
}

const CHANNELS = [
  ['in_app', 'App'],
  ['web_push', 'Push'],
  ['email', 'Correo'],
  ['telegram', 'Telegram'],
  ['webhook', 'Webhook'],
  ['tower', 'Torre'],
];

export function AlertsPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/alerts');
  const [tab, setTab] = useState('alerts');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ symbol: 'EURUSD', type: 'price_cross', price: '', state: 'green', timeframe: '1h', channels: ['in_app'] });
  const [channelForm, setChannelForm] = useState({ email: '', webhook: '' });
  const [quiet, setQuiet] = useState({ starts_local: '22:00', ends_local: '07:00' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');
  const [live, setLive] = useState(null);
  const alerts = data?.alerts || [];
  const notices = data?.notices || [];

  useEffect(() => {
    if (!open) return;
    desk(token, `/desk/live?symbol=${form.symbol}`).then((json) => setLive(json?.price ?? null)).catch(() => setLive(null));
  }, [open, form.symbol, token]);

  useEffect(() => {
    const linked = (data?.channels || []).some((item) => item.channel === 'telegram' && item.active !== false);
    if (!linked) return;
    setForm((prev) => (prev.channels.includes('telegram') ? prev : { ...prev, channels: [...prev.channels, 'telegram'] }));
  }, [data?.channels]);

  const create = async (event) => {
    event.preventDefault();
    setFormError('');
    if (form.type === 'price_cross' && !(Number(form.price) > 0)) { setFormError('Escribe un precio mayor que cero.'); return; }
    setBusy(true);
    try {
      const alertType = form.type === 'session' ? 'news' : form.type;
      const condition = form.type === 'price_cross'
        ? { price: Number(form.price) }
        : form.type === 'traffic_light'
          ? { state: form.state, timeframe: form.timeframe }
          : form.type === 'session'
            ? { kind: 'session' }
            : { timeframe: form.timeframe };
      await desk(token, '/desk/alerts', { method: 'POST', body: { symbol: form.symbol, alert_type: alertType, condition, channels: form.channels } });
      setOpen(false);
      setForm({ ...form, price: '' });
      setToast('Alerta creada.');
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (alert) => {
    await desk(token, `/desk/alerts/${alert.id}`, { method: 'POST', body: { active: !(alert.active !== false) } }).catch(() => {});
    reload();
  };

  return (
    <Page wide title="Alertas" lead="Se evalúan al cierre de la vela. Los límites son 3 en Gratis, 50 en Pro e ilimitadas en Élite." actions={<><button type="button" className="td-btn" onClick={() => desk(token, '/desk/alerts-eval', { method: 'POST' }).then((json) => { setToast(json.fired?.length ? json.fired.join(' ') : 'Ninguna alerta se cumplió en esta revisión.'); reload(); }).catch((err) => setToast(err.message))}>Revisar ahora</button><NewButton onClick={() => setOpen(true)}>Nueva alerta</NewButton></>}>
      <ErrorBox message={error} onRetry={reload} />
      <div className="ui-panel">
        <div className="ui-tabs">
          <button type="button" className={tab === 'alerts' ? 'is-on' : ''} onClick={() => setTab('alerts')}>Mis alertas<em>{alerts.length}</em></button>
          <button type="button" className={tab === 'inbox' ? 'is-on' : ''} onClick={() => setTab('inbox')}>Bandeja<em>{notices.length}</em></button>
          <button type="button" className={tab === 'history' ? 'is-on' : ''} onClick={() => setTab('history')}>Historial<em>{(data?.history || []).length}</em></button>
          <button type="button" className={tab === 'channels' ? 'is-on' : ''} onClick={() => setTab('channels')}>Canales</button>
        </div>
        {loading ? <Preloader /> : tab === 'alerts' ? (
          alerts.length ? (
            <div className="ui-scroll">
              <table className="ui-table">
                <thead><tr><th>Instrumento</th><th>Condición</th><th>Canal</th><th>Estado</th><th>Creada</th><th /></tr></thead>
                <tbody>
                  {alerts.map((alert) => {
                    const on = alert.active !== false && alert.active !== 'false';
                    return (
                      <tr key={alert.id}>
                        <td><b>{alert.symbol || '—'}</b></td>
                        <td>{conditionText(alert)}</td>
                        <td>{(alert.channels || ['in_app']).map((c) => (c === 'in_app' ? 'App' : c)).join(', ')}</td>
                        <td><span className={`ui-badge ${on ? 'is-up' : ''}`}>{on ? 'Activa' : 'Pausada'}</span></td>
                        <td>{fmtDate(alert.created_at)}</td>
                        <td className="act"><button type="button" className="ui-link-btn" onClick={() => toggle(alert)}>{on ? 'Pausar' : 'Activar'}</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty title="No tienes alertas" text="Crea una alerta de precio o de cambio de semáforo y te avisamos aquí."><NewButton onClick={() => setOpen(true)}>Nueva alerta</NewButton></Empty>
        ) : tab === 'inbox' ? (
          notices.length ? (
            <div className="ui-scroll">
              <table className="ui-table">
                <thead><tr><th>Fecha</th><th>Aviso</th><th>Detalle</th></tr></thead>
                <tbody>
                  {notices.map((notice) => (
                    <tr key={notice.id}><td>{fmtDate(notice.created_at)}</td><td><b>{notice.title}</b></td><td className="wrap">{notice.body}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Bandeja vacía" text="Cuando una alerta se cumpla, el aviso aparece aquí." />
        ) : tab === 'history' ? (
          (data?.history || []).length ? (
            <div className="ui-scroll">
              <table className="ui-table">
                <thead><tr><th>Fecha</th><th>Aviso</th><th>Resultado posterior</th></tr></thead>
                <tbody>
                  {(data.history || []).map((item) => (
                    <tr key={item.id}><td>{fmtDate(item.fired_at)}</td><td className="wrap">{item.payload?.text}</td><td>{item.payload?.outcome || '—'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Sin disparos" text="Cuando una alerta se cumpla al cierre de la vela, el historial guarda qué pasó después." />
        ) : (
          <div className="ui-panel-body ui-form">
            <p className="ui-hint">La bandeja siempre avisa. Push, correo, Telegram, webhook y la torre se conectan aquí. En horario de silencio solo queda la bandeja.</p>
            <button type="button" className="td-btn" onClick={() => {
              if (!window.Notification) { setToast('Este navegador no muestra avisos de Windows.'); return; }
              Notification.requestPermission().then((state) => setToast(state === 'granted' ? 'Avisos de Windows activados. También suena una alarma cuando sale una señal.' : 'Windows no dio permiso para los avisos.'));
            }}>Activar avisos de Windows</button>
            <p className="ui-hint">Telegram envía señales respaldadas y también las alertas de precio o semáforo cuando el canal está conectado. Abre el bot, pulsa Iniciar y escribe el correo de tu cuenta. Te llega un código al correo; cuando lo respondes en el chat, la cuenta queda conectada.</p>
            <p className="ui-hint">{(data?.channels || []).some((item) => item.channel === 'telegram' && item.active !== false) ? 'Telegram está conectado a esta cuenta.' : 'Telegram todavía no está conectado.'}</p>
            <div className="ui-head-actions">
              <a className="td-btn" href="https://t.me/MatuTraderBot" target="_blank" rel="noreferrer">Abrir @MatuTraderBot</a>
              <button
                type="button"
                className="td-btn is-primary"
                disabled={!(data?.channels || []).some((item) => item.channel === 'telegram' && item.active !== false)}
                onClick={() => desk(token, '/desk/channels/telegram-test', { method: 'POST' }).then((json) => { setToast(json.message || 'Mensaje de prueba enviado.'); reload(); }).catch((err) => setToast(err.message))}
              >
                Enviar mensaje de prueba
              </button>
            </div>
            <label className="td-label">Correo<input className="td-input" value={channelForm.email} onChange={(e) => setChannelForm({ ...channelForm, email: e.target.value })} /></label>
            <button type="button" className="td-btn" onClick={() => desk(token, '/desk/channels', { method: 'POST', body: { channel: 'email', address: channelForm.email } }).then(() => { setToast('Correo conectado.'); reload(); }).catch((err) => setToast(err.message))}>Conectar correo</button>
            <label className="td-label">Webhook https<input className="td-input" value={channelForm.webhook} onChange={(e) => setChannelForm({ ...channelForm, webhook: e.target.value })} /></label>
            <button type="button" className="td-btn" onClick={() => desk(token, '/desk/channels', { method: 'POST', body: { channel: 'webhook', address: channelForm.webhook } }).then(() => { setToast('Webhook conectado.'); reload(); }).catch((err) => setToast(err.message))}>Conectar webhook</button>
            <button type="button" className="td-btn" onClick={() => desk(token, '/desk/channels', { method: 'POST', body: { channel: 'tower' } }).then((json) => { setToast(`Código de la torre: ${json.pairing_code}`); reload(); }).catch((err) => setToast(err.message))}>Crear código de la torre</button>
            <button type="button" className="td-btn" onClick={async () => {
              try {
                const info = await desk(token, '/desk/channels');
                const reg = await navigator.serviceWorker.ready;
                const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey(info.vapid) });
                await desk(token, '/desk/push', { method: 'POST', body: { subscription: sub.toJSON() } });
                setToast('Avisos del navegador activados.');
              } catch (err) {
                setToast(err.message || 'El navegador no activó los avisos.');
              }
            }}>Activar avisos del navegador</button>
            <div className="ui-grid2">
              <label className="td-label">Silencio desde<input className="td-input" value={quiet.starts_local} onChange={(e) => setQuiet({ ...quiet, starts_local: e.target.value })} /></label>
              <label className="td-label">Hasta<input className="td-input" value={quiet.ends_local} onChange={(e) => setQuiet({ ...quiet, ends_local: e.target.value })} /></label>
            </div>
            <button type="button" className="td-btn is-primary" onClick={() => desk(token, '/desk/quiet', { method: 'PUT', body: quiet }).then(() => setToast('Horario de silencio guardado.')).catch((err) => setToast(err.message))}>Guardar silencio</button>
            <p className="ui-hint">Canales conectados: {(data?.channels || []).filter((item) => item.active !== false).map((item) => item.channel).join(', ') || 'solo la app'}.</p>
          </div>
        )}
      </div>

      <Modal
        open={open}
        title="Nueva alerta"
        onClose={() => setOpen(false)}
        footer={(
          <>
            <button type="button" className="td-btn" onClick={() => setOpen(false)}>Cancelar</button>
            <button type="submit" form="alert-form" className="td-btn is-primary" disabled={busy}>{busy ? <span className="ui-ring is-btn" /> : null}Crear alerta</button>
          </>
        )}
      >
        <form id="alert-form" className="ui-form" onSubmit={create}>
          <label className="td-label">Instrumento<SymbolSelect value={form.symbol} onChange={(v) => setForm({ ...form, symbol: v })} /></label>
          <div className="ui-seg is-full">
            {ALERT_TYPES.map(([id, label]) => (
              <button key={id} type="button" className={form.type === id ? 'is-on' : ''} onClick={() => setForm({ ...form, type: id })}>{label}</button>
            ))}
          </div>
          <div className="ui-seg is-full">
            {CHANNELS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={form.channels.includes(id) ? 'is-on' : ''}
                onClick={() => setForm({
                  ...form,
                  channels: form.channels.includes(id) ? form.channels.filter((item) => item !== id) : [...form.channels, id],
                })}
              >{label}</button>
            ))}
          </div>
          {form.type === 'price_cross' ? (
            <label className="td-label">
              Precio
              <input className="td-input td-mono" inputMode="decimal" placeholder={live ? Number(live).toFixed(decimalsOf(form.symbol)) : '0.00000'} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              {live ? <span className="ui-hint">Precio actual {Number(live).toFixed(decimalsOf(form.symbol))} · <button type="button" className="ui-link-btn" onClick={() => setForm({ ...form, price: Number(live).toFixed(decimalsOf(form.symbol)) })}>usar</button></span> : null}
            </label>
          ) : form.type === 'traffic_light' ? (
            <div className="ui-grid2">
              <label className="td-label">Pasa a
                <select className="td-select" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
                  <option value="green">▲ Compra (verde)</option>
                  <option value="red">▼ Venta (rojo)</option>
                  <option value="gold">● Esperar (dorado)</option>
                </select>
              </label>
              <label className="td-label">Temporalidad
                <select className="td-select" value={form.timeframe} onChange={(e) => setForm({ ...form, timeframe: e.target.value })}>
                  {['15m', '1h', '4h', '1d'].map((tf) => <option key={tf} value={tf}>{tf}</option>)}
                </select>
              </label>
            </div>
          ) : form.type === 'strategy_signal' || form.type === 'near_sl_tp' || form.type === 'news' ? (
            <label className="td-label">Temporalidad
              <select className="td-select" value={form.timeframe} onChange={(e) => setForm({ ...form, timeframe: e.target.value })}>
                {['15m', '1h', '4h', '1d'].map((tf) => <option key={tf} value={tf}>{tf}</option>)}
              </select>
            </label>
          ) : <p className="ui-hint">Te avisamos al abrir Londres, al abrir Nueva York y al cerrar Nueva York, hora de Colombia.</p>}
          <ErrorBox message={formError} />
        </form>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

/* ───────────────────────── Diario ───────────────────────── */
const EMPTY_TRADE = { symbol: 'EURUSD', direction: 'buy', result_usd: '', result_r: '', emotion: '', notes: '', followed_plan: true };

export function JournalPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/journal');
  const [modal, setModal] = useState('');
  const [form, setForm] = useState(EMPTY_TRADE);
  const [csv, setCsv] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');
  const trades = data?.trades || [];
  const stats = data?.stats;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      if (modal === 'csv') {
        const json = await desk(token, '/desk/journal/csv', { method: 'POST', body: { csv } });
        setToast(`Importadas ${json?.ok ?? ''} operaciones.`);
        setCsv('');
      } else {
        await desk(token, '/desk/journal', { method: 'POST', body: form });
        setToast('Operación guardada.');
        setForm(EMPTY_TRADE);
      }
      setModal('');
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const readFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsv(String(reader.result || ''));
    reader.readAsText(file);
  };

  return (
    <Page
      wide
      title="Diario de trading"
      lead="Cada operación con su resultado, emoción y si seguiste el plan."
      actions={(
        <>
          <button type="button" className="td-btn" onClick={() => setModal('csv')}>Importar CSV</button>
          <NewButton onClick={() => setModal('trade')}>Nueva operación</NewButton>
        </>
      )}
    >
      <ErrorBox message={error} onRetry={reload} />
      {loading ? <Preloader /> : (
        <>
          <div className="ui-kpis">
            <div className="ui-kpi"><span>Operaciones cerradas</span><strong>{stats?.closed ?? 0}</strong></div>
            <div className="ui-kpi"><span>% aciertos</span><strong>{stats?.winRate == null ? '—' : `${(stats.winRate * 100).toFixed(1)}%`}</strong></div>
            <div className="ui-kpi"><span>R promedio</span><strong>{stats?.avgR == null ? '—' : stats.avgR.toFixed(2)}</strong></div>
            <div className="ui-kpi"><span>Resultado</span><strong className={Number(stats?.result) >= 0 ? 'up' : 'down'}>{fmtNum(stats?.result)} USD</strong></div>
            <div className="ui-kpi"><span>Drawdown máx.</span><strong className="down">{fmtNum(stats?.drawdown)} USD</strong></div>
          </div>
          {stats?.habits?.length ? <div className="ui-note">{stats.habits.join(' ')}</div> : null}
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Operaciones</h2><span>{trades.length}</span></div>
            {trades.length ? (
              <div className="ui-scroll">
                <table className="ui-table">
                  <thead><tr><th>Fecha</th><th>Instrumento</th><th>Lado</th><th className="num">Resultado</th><th className="num">R</th><th>Plan</th><th>Emoción</th><th>Notas</th></tr></thead>
                  <tbody>
                    {trades.map((trade) => {
                      const pnl = trade.result_usd == null ? null : Number(trade.result_usd);
                      return (
                        <tr key={trade.id}>
                          <td>{fmtDate(trade.opened_at || trade.created_at)}</td>
                          <td><b>{trade.symbol || '—'}</b></td>
                          <td>{trade.direction === 'sell' ? <span className="ui-badge red">▼ Venta</span> : trade.direction === 'buy' ? <span className="ui-badge blue">▲ Compra</span> : '—'}</td>
                          <td className={`num ${pnl > 0 ? 'up' : pnl < 0 ? 'down' : ''}`}>{pnl == null ? 'Abierta' : `${pnl > 0 ? '+' : ''}${fmtNum(pnl)}`}</td>
                          <td className="num">{trade.result_r == null ? '—' : Number(trade.result_r).toFixed(2)}</td>
                          <td>{trade.followed_plan === false ? <span className="ui-badge red">No</span> : trade.followed_plan ? <span className="ui-badge is-up">Sí</span> : '—'}</td>
                          <td>{trade.emotion || '—'}</td>
                          <td className="wrap">{trade.notes || ''}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : <Empty title="Tu diario está vacío" text="Registra tu primera operación o importa el historial de MT5."><NewButton onClick={() => setModal('trade')}>Nueva operación</NewButton></Empty>}
          </div>
        </>
      )}

      <Modal
        open={modal === 'trade'}
        title="Nueva operación"
        onClose={() => setModal('')}
        footer={<><button type="button" className="td-btn" onClick={() => setModal('')}>Cancelar</button><button type="submit" form="trade-form" className="td-btn is-primary" disabled={busy}>Guardar</button></>}
      >
        <form id="trade-form" className="ui-form" onSubmit={submit}>
          <div className="ui-side">
            <button type="button" className={form.direction === 'buy' ? 'is-buy' : ''} onClick={() => setForm({ ...form, direction: 'buy' })}>▲ Compra</button>
            <button type="button" className={form.direction === 'sell' ? 'is-sell' : ''} onClick={() => setForm({ ...form, direction: 'sell' })}>▼ Venta</button>
          </div>
          <label className="td-label">Instrumento<SymbolSelect value={form.symbol} onChange={(v) => setForm({ ...form, symbol: v })} /></label>
          <div className="ui-grid2">
            <label className="td-label">Resultado (USD)<input className="td-input td-mono" inputMode="decimal" placeholder="Vacío si sigue abierta" value={form.result_usd} onChange={(e) => setForm({ ...form, result_usd: e.target.value })} /></label>
            <label className="td-label">Resultado (R)<input className="td-input td-mono" inputMode="decimal" placeholder="Ej. 2 o -1" value={form.result_r} onChange={(e) => setForm({ ...form, result_r: e.target.value })} /></label>
          </div>
          <label className="td-label">Emoción
            <select className="td-select" value={form.emotion} onChange={(e) => setForm({ ...form, emotion: e.target.value })}>
              <option value="">Sin indicar</option>
              {['Tranquilo', 'Confiado', 'Ansioso', 'Con miedo', 'Eufórico', 'Revancha', 'Aburrido'].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="td-check"><input type="checkbox" checked={form.followed_plan} onChange={(e) => setForm({ ...form, followed_plan: e.target.checked })} /> Seguí el plan</label>
          <label className="td-label">Notas<textarea className="td-area is-text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Qué viste, por qué entraste, qué aprendiste." /></label>
          <ErrorBox message={formError} />
        </form>
      </Modal>

      <Modal
        open={modal === 'csv'}
        title="Importar operaciones"
        onClose={() => setModal('')}
        footer={<><button type="button" className="td-btn" onClick={() => setModal('')}>Cancelar</button><button type="submit" form="csv-form" className="td-btn is-primary" disabled={busy || !csv.trim()}>Importar</button></>}
      >
        <form id="csv-form" className="ui-form" onSubmit={submit}>
          <label className="ui-drop">
            <input type="file" accept=".csv,.txt" onChange={(e) => readFile(e.target.files?.[0])} />
            <strong>Elige un archivo CSV</strong>
            <span>Columnas: symbol, direction, result</span>
          </label>
          <label className="td-label">O pega el contenido<textarea className="td-area" value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={'symbol,direction,result\nEURUSD,buy,10'} /></label>
          <ErrorBox message={formError} />
        </form>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

/* ───────────────────────── Reportes ───────────────────────── */
const STATUS_TEXT = { tp: ['is-up', 'Objetivo'], sl: ['red', 'Stop'], expirada: ['', 'Venció'], abierta: ['blue', 'Abierta'] };

/** Rendimiento real de las señales que la app emitió (forward test). */
function SignalPerformance() {
  const { data, loading } = useDeskData('/desk/signal/stats');
  const total = data?.total;
  const sign = (n) => (n == null ? '—' : `${n >= 0 ? '+' : ''}${n.toFixed(2)} R`);
  return (
    <div className="ui-panel">
      <div className="ui-panel-head"><h2>Rendimiento real de las señales</h2><span>{total ? `${total.trades} cerradas · ${total.open} abiertas` : ''}</span></div>
      {loading ? <Preloader /> : (
        <>
          <div className="ui-panel-body">
            <p className="ui-hint">Solo se ofrecen señales de combinaciones que ganan en el historial de tu broker (MetaTrader 5, con spread real), tanto en el 70 % con que se ajustaron como en el 30 % final que no se usó para ajustarlas. Además, cada señal que la app muestra queda registrada y se cierra sola cuando toca el stop o el objetivo: esa es la medida en vivo. Ganar en el pasado no garantiza ganar ahora.</p>
          </div>
          {data?.backtest?.length ? (
            <div className="ui-scroll">
              <table className="ui-table">
                <thead><tr><th>Respaldadas por el historial</th><th>Instrumento</th><th>TF</th><th className="num">Ops. fuera de muestra</th><th className="num">% aciertos</th><th className="num">R promedio</th><th className="num">Factor de beneficio</th></tr></thead>
                <tbody>
                  {data.backtest.map((g) => (
                    <tr key={`${g.strategyId}-${g.timeframe}-${g.symbol}`}>
                      <td><b>{g.strategyName}</b></td>
                      <td>{g.symbol}</td>
                      <td>{g.timeframe}</td>
                      <td className="num">{g.out.n}</td>
                      <td className="num">{g.out.win}%</td>
                      <td className="num up">{sign(g.out.avgR)}</td>
                      <td className="num">{g.out.pf ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="ui-panel-body"><p className="ui-warn">Ninguna combinación gana en el historial del broker. Por eso no se ofrecen señales respaldadas.</p></div>}
          {data?.groups?.length ? (
            <div className="ui-scroll">
              <table className="ui-table">
                <thead><tr><th>En vivo</th><th>TF</th><th>Estado</th><th className="num">Cerradas</th><th className="num">% aciertos</th><th className="num">R promedio</th><th className="num">R total</th></tr></thead>
                <tbody>
                  {data.groups.map((g) => (
                    <tr key={`${g.strategyId}-${g.timeframe}`}>
                      <td><b>{g.strategyName}</b></td>
                      <td>{g.timeframe}</td>
                      <td><span className="ui-badge blue">Midiendo</span></td>
                      <td className="num">{g.trades}</td>
                      <td className="num">{g.winRate == null ? '—' : `${(g.winRate * 100).toFixed(0)}%`}</td>
                      <td className={`num ${g.avgR > 0 ? 'up' : g.avgR < 0 ? 'down' : ''}`}>{sign(g.avgR)}</td>
                      <td className={`num ${g.totalR > 0 ? 'up' : g.totalR < 0 ? 'down' : ''}`}>{sign(g.totalR)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Aún no hay señales registradas" text="El registro empieza ahora; los resultados aparecen a medida que se cierran." />}
          {data?.recent?.length ? (
            <details className="ui-details">
              <summary>Últimas señales ({data.recent.length})</summary>
              <div className="ui-scroll">
                <table className="ui-table">
                  <thead><tr><th>Fecha</th><th>Instrumento</th><th>Lado</th><th>TF</th><th>Resultado</th><th className="num">R</th></tr></thead>
                  <tbody>
                    {data.recent.map((r) => {
                      const [tone, label] = STATUS_TEXT[r.status] || STATUS_TEXT.abierta;
                      return (
                        <tr key={r.key}>
                          <td>{fmtDate(r.at)}</td>
                          <td><b>{r.symbol}</b></td>
                          <td>{r.direction === 'buy' ? <span className="ui-badge blue">▲</span> : <span className="ui-badge red">▼</span>}</td>
                          <td>{r.timeframe}</td>
                          <td><span className={`ui-badge ${tone}`}>{label}</span></td>
                          <td className={`num ${r.r > 0 ? 'up' : r.r < 0 ? 'down' : ''}`}>{Number.isFinite(r.r) ? sign(r.r) : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          ) : null}
        </>
      )}
    </div>
  );
}

export function ReportsPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/journal');
  const [period, setPeriod] = useState('week');
  const stats = data?.stats;
  const trades = useMemo(() => data?.trades || [], [data]);

  const byMarket = useMemo(() => {
    const map = new Map();
    trades.filter((t) => t.result_usd != null).forEach((t) => {
      const key = t.symbol || '—';
      const row = map.get(key) || { symbol: key, n: 0, pnl: 0, wins: 0 };
      row.n += 1; row.pnl += Number(t.result_usd); if (Number(t.result_usd) > 0) row.wins += 1;
      map.set(key, row);
    });
    return [...map.values()].sort((a, b) => b.pnl - a.pnl);
  }, [trades]);

  const pdf = async () => {
    await desk(token, '/desk/report', { method: 'POST', body: { period } }).catch(() => {});
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Reporte MatuTrade · ${period === 'week' ? 'semanal' : 'mensual'}`, 14, 20);
    doc.setFontSize(11);
    const lines = [
      `Operaciones cerradas: ${stats?.closed ?? 0}`,
      `% aciertos: ${stats?.winRate == null ? '—' : `${(stats.winRate * 100).toFixed(1)}%`}`,
      `R promedio: ${stats?.avgR == null ? '—' : stats.avgR.toFixed(2)}`,
      `Resultado: ${fmtNum(stats?.result)} USD`,
      `Drawdown máximo: ${fmtNum(stats?.drawdown)} USD`,
      `Mejor mercado: ${stats?.bestMarket || '—'} · Peor mercado: ${stats?.worstMarket || '—'}`,
      '',
      'Por mercado:',
      ...byMarket.map((row) => `  ${row.symbol}: ${row.n} ops · ${fmtNum(row.pnl)} USD · ${((row.wins / row.n) * 100).toFixed(0)}% aciertos`),
    ];
    lines.forEach((line, index) => doc.text(line, 14, 34 + index * 7));
    doc.save(`matutrade-reporte-${period}.pdf`);
  };

  return (
    <Page
      wide
      title="Reportes"
      lead="Salen solo de las operaciones de tu diario."
      actions={(
        <>
          <div className="ui-seg">
            <button type="button" className={period === 'week' ? 'is-on' : ''} onClick={() => setPeriod('week')}>Semanal</button>
            <button type="button" className={period === 'month' ? 'is-on' : ''} onClick={() => setPeriod('month')}>Mensual</button>
          </div>
          <button type="button" className="td-btn" onClick={pdf} disabled={!stats?.closed}>Descargar PDF</button>
        </>
      )}
    >
      <SignalPerformance />
      <ErrorBox message={error} onRetry={reload} />
      {loading ? <Preloader /> : !stats?.closed ? (
        <div className="ui-panel"><Empty title="Aún no hay datos" text="El reporte se arma con las operaciones cerradas de tu diario." /></div>
      ) : (
        <>
          <div className="ui-kpis">
            <div className="ui-kpi"><span>Cerradas</span><strong>{stats.closed}</strong></div>
            <div className="ui-kpi"><span>% aciertos</span><strong>{stats.winRate == null ? '—' : `${(stats.winRate * 100).toFixed(1)}%`}</strong></div>
            <div className="ui-kpi"><span>R promedio</span><strong>{stats.avgR == null ? '—' : stats.avgR.toFixed(2)}</strong></div>
            <div className="ui-kpi"><span>Resultado</span><strong className={stats.result >= 0 ? 'up' : 'down'}>{fmtNum(stats.result)} USD</strong></div>
            <div className="ui-kpi"><span>Drawdown máx.</span><strong className="down">{fmtNum(stats.drawdown)} USD</strong></div>
          </div>
          {stats.habits?.length ? <div className="ui-note">{stats.habits.join(' ')}</div> : null}
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Por mercado</h2></div>
            <table className="ui-table">
              <thead><tr><th>Instrumento</th><th className="num">Operaciones</th><th className="num">% aciertos</th><th className="num">Resultado</th></tr></thead>
              <tbody>
                {byMarket.map((row) => (
                  <tr key={row.symbol}>
                    <td><b>{row.symbol}</b></td>
                    <td className="num">{row.n}</td>
                    <td className="num">{((row.wins / row.n) * 100).toFixed(0)}%</td>
                    <td className={`num ${row.pnl >= 0 ? 'up' : 'down'}`}>{row.pnl >= 0 ? '+' : ''}{fmtNum(row.pnl)} USD</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Page>
  );
}
