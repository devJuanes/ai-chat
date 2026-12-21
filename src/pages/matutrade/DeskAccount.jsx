import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { SITE } from '../../lib/site';
import { desk } from './deskApi';
import { fmtDate, useDeskData } from './deskHooks';
import { Empty, ErrorBox, Modal, NewButton, Page, Preloader, Toast } from './ui';

function applyTheme(value) {
  const theme = value === 'claro' ? 'claro' : 'oscuro';
  try { localStorage.setItem('mt-theme', theme); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new CustomEvent('mt-theme', { detail: theme }));
}

/* ───────────────────────── Planes ───────────────────────── */
const LIMIT_LABEL = { markets: 'Mercados en el radar', alerts: 'Alertas activas', backtests: 'Backtests por día', journal: 'Operaciones en el diario' };

export function PlansPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/billing');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const [cycle, setCycle] = useState('month');
  const [coupon, setCoupon] = useState('');
  const [referral, setReferral] = useState('');
  const current = data?.planId || 'free';

  const openWompi = (checkout) => {
    const go = () => {
      const widget = new window.WidgetCheckout(checkout);
      widget.open(() => reload());
    };
    if (window.WidgetCheckout) return go();
    const script = document.createElement('script');
    script.src = 'https://checkout.wompi.co/widget.js';
    script.onload = go;
    document.body.appendChild(script);
  };

  const choose = async (planId) => {
    setBusy(planId);
    try {
      const json = await desk(token, '/desk/billing', { method: 'POST', body: { planId, cycle, coupon, referral } });
      if (json.checkout) openWompi(json.checkout);
      else if (json.url) window.location.assign(json.url);
      else {
        setToast('Plan actualizado.');
        reload();
      }
    } catch (err) {
      setToast(err.message);
    } finally {
      setBusy('');
    }
  };

  const priceOf = (plan) => {
    const monthly = Number(plan.price_cop) || 0;
    if (!monthly) return { amount: 0, label: 'mes' };
    if (cycle === 'annual') return { amount: monthly * 10, label: 'año · 2 meses gratis' };
    return { amount: monthly, label: 'mes' };
  };

  return (
    <Page wide title="Planes" lead="Cambia o cancela cuando quieras. Prueba Pro 7 días sin tarjeta. Reembolso durante 14 días.">
      <ErrorBox message={error} onRetry={reload} />
      {loading ? <Preloader /> : (
        <>
          <div className="ui-row-between">
            <div className="ui-seg">
              <button type="button" className={cycle === 'month' ? 'is-on' : ''} onClick={() => setCycle('month')}>Mensual</button>
              <button type="button" className={cycle === 'annual' ? 'is-on' : ''} onClick={() => setCycle('annual')}>Anual</button>
            </div>
            <p className="ui-hint">Tu código para invitar: <b>{data?.referral}</b></p>
          </div>
          <div className="ui-grid2">
            <label className="td-label">Cupón<input className="td-input" value={coupon} onChange={(e) => setCoupon(e.target.value)} /></label>
            <label className="td-label">Código de quien te invitó<input className="td-input" value={referral} onChange={(e) => setReferral(e.target.value)} /></label>
          </div>
          {!data?.trialUsed && current === 'free' ? (
            <p><button type="button" className="td-btn is-primary" disabled={busy === 'trial'} onClick={() => {
              setBusy('trial');
              desk(token, '/desk/billing/trial', { method: 'POST' }).then(() => { setToast('Prueba Pro activa por 7 días.'); reload(); }).catch((err) => setToast(err.message)).finally(() => setBusy(''));
            }}>Probar Pro 7 días</button></p>
          ) : null}
          <div className="ui-plans">
            {(data?.plans || []).map((plan) => {
              const isCurrent = plan.id === current;
              const price = priceOf(plan);
              return (
                <article key={plan.id} className={`ui-plan ${isCurrent ? 'is-current' : ''} ${plan.id === 'pro' ? 'is-featured' : ''}`}>
                  <div className="ui-plan-head">
                    <h3>{plan.name}</h3>
                    {isCurrent ? <span className="ui-badge blue">Tu plan</span> : plan.id === 'pro' ? <span className="ui-badge gold">Recomendado</span> : null}
                  </div>
                  <p className="ui-price"><b>{price.amount ? price.amount.toLocaleString('es-CO') : '0'}</b> COP / {price.label}</p>
                  <ul>
                    {Object.entries(plan.limits || {}).filter(([key]) => LIMIT_LABEL[key]).map(([key, value]) => (
                      <li key={key}>{LIMIT_LABEL[key]}: <b>{Number.isFinite(value) ? value : 'Ilimitado'}</b></li>
                    ))}
                    <li>Telegram: <b>Sí, con la cuenta registrada</b></li>
                    {(plan.features || []).filter((item) => item.label || item.description).map((item) => <li key={item.id || item.feature_key || item.label}>{item.label || item.description}</li>)}
                  </ul>
                  <button type="button" className={`td-btn ui-block ${isCurrent ? '' : 'is-primary'}`} disabled={isCurrent || busy === plan.id} onClick={() => choose(plan.id)}>
                    {isCurrent ? 'Plan actual' : `Elegir ${plan.name}`}
                  </button>
                </article>
              );
            })}
          </div>
          {current !== 'free' ? (
            <p className="ui-hint ui-center">
              <button type="button" className="ui-link-btn is-danger" onClick={() => setConfirm(true)}>Cancelar mi plan</button>
              {' · '}
              <button type="button" className="ui-link-btn" onClick={() => desk(token, '/desk/billing/refund', { method: 'POST' }).then(() => { setToast('Reembolso registrado. Volviste a Gratis.'); reload(); }).catch((err) => setToast(err.message))}>Pedir reembolso</button>
            </p>
          ) : null}
          {(data?.invoices || []).length ? (
            <div className="ui-panel">
              <div className="ui-panel-head"><h2>Facturas</h2></div>
              <table className="ui-table">
                <tbody>
                  {data.invoices.map((item) => (
                    <tr key={item.id}><td>{fmtDate(item.issued_at)}</td><td>{Number(item.amount).toLocaleString('es-CO')} {item.currency}</td><td>{item.electronic_ref}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <p className="ui-hint">El cobro en Colombia usa Wompi o Mercado Pago. Fuera de Colombia, Stripe o Paddle. La factura electrónica DIAN se emite cuando Alegra o Siigo están conectados.</p>
          <p className="ui-hint">Cobro listo: {[
            data?.providers?.wompi ? 'Wompi' : '',
            data?.providers?.mercadopago ? 'Mercado Pago' : '',
            data?.providers?.stripe ? 'Stripe' : '',
            data?.providers?.paddle ? 'Paddle' : '',
          ].filter(Boolean).join(', ') || 'ninguna pasarela tiene llaves todavía'}. DIAN: {data?.providers?.dian ? 'conectada' : 'pendiente de Alegra o Siigo'}.</p>
        </>
      )}
      <Modal
        open={confirm}
        size="sm"
        title="Cancelar plan"
        onClose={() => setConfirm(false)}
        footer={<><button type="button" className="td-btn" onClick={() => setConfirm(false)}>Volver</button><button type="button" className="td-btn is-danger" onClick={() => desk(token, '/desk/billing/cancel', { method: 'POST' }).then(() => { setConfirm(false); setToast('Plan cancelado.'); reload(); })}>Sí, cancelar</button></>}
      >
        <p>Vuelves al plan Gratis. Tus datos se conservan.</p>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

/* ───────────────────────── Ajustes ───────────────────────── */
export function SettingsPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/profile');
  const [edits, setEdits] = useState({});
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const base = data?.profile || {};
  const profile = data ? {
    capital: base.capital == null ? 1000 : Number(base.capital),
    risk_pct: base.risk_pct == null ? 1 : Number(base.risk_pct),
    daily_loss_pct: base.daily_loss_pct == null ? 3 : Number(base.daily_loss_pct),
    timezone: base.timezone || 'America/Bogota',
    theme: (() => { try { return localStorage.getItem('mt-theme') || base.theme || 'oscuro'; } catch { return base.theme || 'oscuro'; } })(),
    broker_id: base.broker_id || '',
    ...edits,
  } : null;
  const setProfile = (next) => setEdits((prev) => ({ ...prev, ...next }));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await desk(token, '/desk/profile', { method: 'PUT', body: profile });
      applyTheme(profile.theme);
      setToast('Ajustes guardados.');
    } catch (err) {
      setToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const exportData = async () => {
    const json = await desk(token, '/desk/export');
    const url = URL.createObjectURL(new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'matutrade-mis-datos.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const set = (key) => (e) => setProfile({ ...profile, [key]: e.target.value });

  return (
    <Page title="Ajustes" lead="Tu capital, tu riesgo y cómo se ve la app.">
      <ErrorBox message={error} onRetry={reload} />
      {loading || !profile ? <Preloader /> : (
        <>
          <form className="ui-panel" onSubmit={save}>
            <div className="ui-panel-head"><h2>Riesgo y cuenta</h2></div>
            <div className="ui-panel-body ui-grid3">
              <label className="td-label">Capital (USD)<input className="td-input td-mono" inputMode="decimal" value={profile.capital} onChange={set('capital')} /></label>
              <label className="td-label">Riesgo por operación (%)<input className="td-input td-mono" inputMode="decimal" value={profile.risk_pct} onChange={set('risk_pct')} /></label>
              <label className="td-label">Pérdida diaria máx. (%)<input className="td-input td-mono" inputMode="decimal" value={profile.daily_loss_pct} onChange={set('daily_loss_pct')} /></label>
              <label className="td-label">Zona horaria
                <select className="td-select" value={profile.timezone} onChange={set('timezone')}>
                  {['America/Bogota', 'America/Mexico_City', 'America/Lima', 'America/Santiago', 'America/Argentina/Buenos_Aires', 'America/New_York', 'Europe/Madrid'].map((tz) => <option key={tz}>{tz}</option>)}
                </select>
              </label>
              <div className="td-label">Tema
                <div className="ui-seg is-full ui-theme" role="group" aria-label="Tema">
                  <button type="button" className={profile.theme !== 'claro' ? 'is-on' : ''} aria-pressed={profile.theme !== 'claro'} onClick={() => { setProfile({ theme: 'oscuro' }); applyTheme('oscuro'); }}><Moon size={15} /> Oscuro</button>
                  <button type="button" className={profile.theme === 'claro' ? 'is-on' : ''} aria-pressed={profile.theme === 'claro'} onClick={() => { setProfile({ theme: 'claro' }); applyTheme('claro'); }}><Sun size={15} /> Claro</button>
                </div>
              </div>
            </div>
            <div className="ui-panel-foot"><button type="submit" className="td-btn is-primary" disabled={busy}>Guardar cambios</button></div>
          </form>
          <SignalRiskPanel token={token} onSaved={() => setToast('Pérdida máxima guardada.')} />
          <TelegramTestPanel token={token} onToast={setToast} />
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Tus datos</h2></div>
            <div className="ui-panel-body ui-row-between">
              <p className="ui-hint">Descarga todo lo que MatuTrade guarda de ti, o bórralo (Ley 1581).</p>
              <div className="ui-head-actions">
                <button type="button" className="td-btn" onClick={exportData}>Exportar mis datos</button>
                <button type="button" className="td-btn is-danger-ghost" onClick={() => setConfirm('open')}>Eliminar mis datos</button>
              </div>
            </div>
          </div>
        </>
      )}
      <Modal
        open={Boolean(confirm)}
        size="sm"
        title="Eliminar mis datos"
        onClose={() => setConfirm('')}
        footer={<><button type="button" className="td-btn" onClick={() => setConfirm('')}>Cancelar</button><button type="button" className="td-btn is-danger" disabled={confirm !== 'ELIMINAR'} onClick={() => desk(token, '/desk/delete-data', { method: 'POST' }).then(() => { setConfirm(''); setToast('Datos eliminados.'); reload(); })}>Eliminar</button></>}
      >
        <p>Se borran tu diario, alertas, planes y progreso de MatuTrade. No se puede deshacer.</p>
        <label className="td-label">Escribe ELIMINAR para confirmar<input className="td-input" value={confirm === 'open' ? '' : confirm} onChange={(e) => setConfirm(e.target.value || 'open')} /></label>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

function TelegramTestPanel({ token, onToast }) {
  const { data, loading, reload } = useDeskData('/desk/channels');
  const [busy, setBusy] = useState(false);
  const linked = (data?.channels || []).some((item) => item.channel === 'telegram' && item.active !== false);
  const sendTest = async () => {
    setBusy(true);
    try {
      const json = await desk(token, '/desk/channels/telegram-test', { method: 'POST' });
      onToast(json.message || 'Mensaje de prueba enviado.');
      await reload();
    } catch (err) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="ui-panel">
      <div className="ui-panel-head"><h2>Telegram</h2></div>
      <div className="ui-panel-body ui-form">
        {loading ? <Preloader /> : (
          <>
            <p className="ui-hint">{linked ? 'El bot @MatuTraderBot está conectado a tu cuenta. Las señales respaldadas y las alertas con canal Telegram te llegan ahí.' : 'Todavía no hay chat vinculado. Abre el bot, pulsa Iniciar y escribe el correo de tu cuenta.'}</p>
            <div className="ui-head-actions">
              <a className="td-btn" href="https://t.me/MatuTraderBot" target="_blank" rel="noreferrer">Abrir @MatuTraderBot</a>
              <button type="button" className="td-btn is-primary" disabled={!linked || busy} onClick={sendTest}>
                {busy ? <span className="ui-ring is-btn" /> : null}
                Enviar mensaje de prueba
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SignalRiskPanel({ token, onSaved }) {
  const { data, setData } = useDeskData('/desk/risk');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const value = draft ?? (data?.maxLossUsd ?? '');
  const save = async (event) => {
    event.preventDefault();
    try {
      setError('');
      const json = await desk(token, '/desk/risk', { method: 'PUT', body: { maxLossUsd: Number(value) } });
      setData(json);
      setDraft(null);
      try { sessionStorage.removeItem('mt-best-signal'); } catch { /* nada */ }
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form className="ui-panel" onSubmit={save}>
      <div className="ui-panel-head"><h2>Riesgo de las señales</h2></div>
      <div className="ui-panel-body ui-form">
        <label className="td-label">Pérdida máxima por operación (USD)
          <input className="td-input td-mono" inputMode="decimal" value={value} onChange={(e) => setDraft(e.target.value)} />
          <span className="ui-hint">Las señales calculan el lote para que tocar el stop loss te cueste como máximo esta cantidad.</span>
        </label>
        <ErrorBox message={error} />
      </div>
      <div className="ui-panel-foot"><button type="submit" className="td-btn is-primary">Guardar</button></div>
    </form>
  );
}

/* ───────────────────────── Centro de ayuda ───────────────────────── */
const FAQ = [
  ['Primeros pasos', '¿Qué hace MatuTrade?', 'Te dice cuándo el mercado está a favor (semáforo), cuánto arriesgar (planificador) y si tu estrategia de verdad funciona (diario, reportes y backtest). No administra dinero ni envía órdenes.'],
  ['Semáforo', '¿Qué significan verde, rojo y dorado?', 'Verde: las medias están alineadas al alza y la temporalidad mayor confirma. Rojo: lo mismo a la baja. Dorado: mercado lateral o sin confirmación; lo mejor es esperar.'],
  ['Semáforo', '¿Con qué velas se calcula?', 'Solo con velas cerradas, para que la lectura no cambie mientras la vela se forma.'],
  ['Riesgo', '¿Cómo se calcula el lote?', 'Lote = riesgo en dinero ÷ (pips de stop × valor del pip por lote), redondeado hacia abajo al paso del broker. Con 1.000 USD y 1 % arriesgas 10 USD.'],
  ['Riesgo', '¿Por qué me avisa si el riesgo supera 2 %?', 'Porque una racha normal de pérdidas con más de 2 % por operación puede dejar la cuenta en un drawdown difícil de recuperar.'],
  ['MT5', '¿Cómo se abre la operación en MetaTrader 5?', 'En la señal, La tomé muestra la misma compra o venta, el lote, el stop y el objetivo. Al confirmar, MatuTrade la abre en el MetaTrader 5 de este computador. El planificador sigue sirviendo para copiar los valores a mano.'],
  ['Alertas', '¿Dónde me llegan las alertas?', 'En la campana y en la bandeja. Telegram se conecta con @MatuTraderBot: pulsas Iniciar, escribes el correo de tu cuenta y respondes el código que llega al correo. También puedes conectar avisos del navegador, correo, un webhook o la torre MatuTrade.'],
  ['Planes', '¿Puedo cancelar cuando quiera?', 'Sí, desde Planes en un clic. Tienes 14 días de reembolso.'],
  ['Datos', '¿De dónde salen los precios?', 'Cripto de Binance; forex, metales, índices y acciones de proveedores públicos con caché. Si no hay datos, se muestran velas de ejemplo y se avisa.'],
];

const GUIDES = [
  ['/matutrade/radar', 'Mercados', 'Lee el semáforo de todos los instrumentos en una sola tabla.'],
  ['/matutrade/grafico', 'Gráfico', 'Velas, medias, RSI y la lectura del mercado con su señal.'],
  ['/matutrade/plan', 'Planificador', 'Calcula el lote exacto y copia la orden a MT5.'],
  ['/matutrade/alertas', 'Alertas', 'Te avisamos cuando el precio o el semáforo cambian.'],
  ['/matutrade/diario', 'Diario', 'Registra cada operación y mide tu disciplina.'],
  ['/matutrade/simulador', 'Simulador', 'Practica vela a vela sin arriesgar dinero.'],
];

const CATEGORIES = ['Cuenta y acceso', 'Datos y gráficos', 'Alertas', 'Planes y pagos', 'Sugerencia', 'Otro'];

export function HelpDeskPage() {
  const { data: glossary } = useDeskData('/desk/glossary');
  const { data: helpData } = useDeskData('/desk/help');
  const token = useAuth().getToken();
  const [tab, setTab] = useState('faq');
  const [q, setQ] = useState('');
  const [tickets, setTickets] = useState({ loading: true, rows: [] });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ category: CATEGORIES[0], subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');

  const loadTickets = () => api('/api/support/tickets', { token })
    .then((json) => setTickets({ loading: false, rows: json.tickets || [] }))
    .catch(() => setTickets({ loading: false, rows: [] }));

  useEffect(() => { loadTickets(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const query = q.trim().toLowerCase();
  const published = (helpData?.articles || []).map((item) => [item.seo_title || 'Ayuda', item.title, item.body]);
  const faq = useMemo(() => [...FAQ, ...published].filter(([cat, question, answer]) => !query || `${cat} ${question} ${answer}`.toLowerCase().includes(query)), [query, helpData]);
  const terms = (glossary?.terms || []).filter((term) => !query || `${term.term} ${term.definition}`.toLowerCase().includes(query));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      await api('/api/support/tickets', { method: 'POST', token, body: { kind: 'ticket', category: `MatuTrade · ${form.category}`, subject: form.subject, message: form.message } });
      setOpen(false);
      setForm({ category: CATEGORIES[0], subject: '', message: '' });
      setToast('Ticket creado. Te respondemos por correo.');
      setTab('tickets');
      loadTickets();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tour = () => driver({
    showProgress: true,
    steps: [
      { popover: { title: 'Bienvenido a MatuTrade', description: 'Te mostramos dónde está cada herramienta.' } },
      { element: '.mt-nav', popover: { title: 'Menú', description: 'Mercados, gráfico, planificador, alertas y diario.' } },
      { element: '.mt-head-search', popover: { title: 'Buscar', description: 'Escribe un instrumento (Ctrl K) para abrir su gráfico.' } },
    ],
  }).drive();

  return (
    <Page wide title="Centro de ayuda" lead="Respuestas, guías y soporte del equipo." actions={<NewButton onClick={() => setOpen(true)}>Nuevo ticket</NewButton>}>
      <input className="td-input ui-help-search" placeholder="Busca en preguntas frecuentes y glosario…" value={q} onChange={(e) => { setQ(e.target.value); if (tab === 'tickets' || tab === 'guides') setTab('faq'); }} />
      <div className="ui-cols">
        <div className="ui-panel">
          <div className="ui-tabs">
            <button type="button" className={tab === 'faq' ? 'is-on' : ''} onClick={() => setTab('faq')}>Preguntas frecuentes</button>
            <button type="button" className={tab === 'guides' ? 'is-on' : ''} onClick={() => setTab('guides')}>Guías</button>
            <button type="button" className={tab === 'glossary' ? 'is-on' : ''} onClick={() => setTab('glossary')}>Glosario</button>
            <button type="button" className={tab === 'tickets' ? 'is-on' : ''} onClick={() => setTab('tickets')}>Mis tickets<em>{tickets.rows.length}</em></button>
          </div>
          {tab === 'faq' ? (
            faq.length ? (
              <div className="ui-faq">
                {faq.map(([cat, question, answer]) => (
                  <details key={question}><summary><span><small className="ui-faq-cat">{cat}</small>{question}</span></summary><p>{answer}</p></details>
                ))}
              </div>
            ) : <Empty title="Sin resultados" text="Prueba con otra palabra o crea un ticket." />
          ) : null}
          {tab === 'guides' ? (
            <div className="ui-panel-body">
              <div className="ui-cards">
                {GUIDES.map(([to, title, text]) => <Link key={to} to={to} className="ui-card"><h3>{title}</h3><p>{text}</p></Link>)}
                <button type="button" className="ui-card" onClick={tour}><h3>Ver tutorial</h3><p>Recorrido guiado por la aplicación.</p></button>
              </div>
            </div>
          ) : null}
          {tab === 'glossary' ? (
            !glossary ? <Preloader /> : terms.length ? (
              <table className="ui-table"><tbody>{terms.map((term) => <tr key={term.slug}><td><b>{term.term}</b></td><td className="wrap">{term.definition}</td></tr>)}</tbody></table>
            ) : <Empty title="Sin términos" />
          ) : null}
          {tab === 'tickets' ? (
            tickets.loading ? <Preloader /> : tickets.rows.length ? (
              <table className="ui-table">
                <thead><tr><th>Asunto</th><th>Categoría</th><th>Estado</th><th>Fecha</th></tr></thead>
                <tbody>
                  {tickets.rows.map((row) => (
                    <tr key={row.id}>
                      <td><b>{row.subject || 'Ticket'}</b></td>
                      <td>{String(row.category || '').replace('MatuTrade · ', '') || '—'}</td>
                      <td><span className={`ui-badge ${/cerr|resuel|closed/i.test(row.status || '') ? 'is-up' : 'blue'}`}>{row.status || 'Abierto'}</span></td>
                      <td>{fmtDate(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty title="No tienes tickets" text="Si algo no funciona o tienes una idea, escríbenos."><NewButton onClick={() => setOpen(true)}>Nuevo ticket</NewButton></Empty>
          ) : null}
        </div>

        <aside className="ui-stack">
          <div className="ui-panel">
            <div className="ui-panel-head"><h2>Contacto</h2></div>
            <div className="ui-contact">
              <a href={`mailto:${SITE.supportEmail}`}><small>Correo de soporte</small><b>{SITE.supportEmail}</b></a>
              <a href={`${SITE.whatsappUrl}?text=${encodeURIComponent('Hola, escribo desde MatuTrade.')}`} target="_blank" rel="noreferrer"><small>WhatsApp</small><b>{SITE.whatsappDisplay}</b></a>
              <a href={SITE.url} target="_blank" rel="noreferrer"><small>Equipo de desarrollo</small><b>{SITE.companyName}</b></a>
            </div>
          </div>
          <div className="ui-panel">
            <div className="ui-panel-body">
              <h2 className="ui-h2">Horario de atención</h2>
              <p className="ui-hint">Lunes a viernes, 8:00 a 18:00 (hora de Colombia). Los tickets se responden por correo.</p>
            </div>
          </div>
        </aside>
      </div>

      <Modal open={open} title="Nuevo ticket" onClose={() => setOpen(false)} footer={<><button type="button" className="td-btn" onClick={() => setOpen(false)}>Cancelar</button><button type="submit" form="ticket-form" className="td-btn is-primary" disabled={busy || form.subject.trim().length < 4 || form.message.trim().length < 10}>Enviar ticket</button></>}>
        <form id="ticket-form" className="ui-form" onSubmit={submit}>
          <label className="td-label">Categoría
            <select className="td-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="td-label">Asunto<input className="td-input" maxLength={160} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
          <label className="td-label">Descripción<textarea className="td-area is-text" maxLength={4000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Qué pasó, en qué pantalla y qué esperabas." /></label>
          <ErrorBox message={formError} />
        </form>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

/* ───────────────────────── Admin y Bot ───────────────────────── */
export function AdminDeskPage() {
  const { data, loading, error, reload, token } = useDeskData('/desk/admin');
  const [tab, setTab] = useState('users');
  const [toast, setToast] = useState('');
  const [lesson, setLesson] = useState(null);
  const [announce, setAnnounce] = useState({ title: '', body: '', planId: 'all' });
  const [blog, setBlog] = useState([]);
  const [help, setHelp] = useState([]);
  const metrics = data?.metrics || {};

  useEffect(() => {
    if (!data) return;
    setBlog(data.blog || []);
    setHelp(data.help || []);
  }, [data]);

  const act = (path, body) => desk(token, path, { method: 'POST', body }).then(() => { setToast('Guardado.'); reload(); }).catch((err) => setToast(err.message));

  return (
    <Page wide title="Administración" lead="Usuarios, contenido, estrategias, moderación y auditoría.">
      <ErrorBox message={error} onRetry={reload} />
      {loading ? <Preloader /> : data ? (
        <>
          <div className="ui-kpis">
            <div className="ui-kpi"><span>Usuarios</span><strong>{metrics.users ?? 0}</strong></div>
            <div className="ui-kpi"><span>Usuarios activos</span><strong>{metrics.activeUsers ?? 0}</strong></div>
            <div className="ui-kpi"><span>Free → Pro</span><strong>{metrics.conversion ?? 0}%</strong></div>
            <div className="ui-kpi"><span>Churn 30 días</span><strong>{metrics.churn ?? 0}%</strong></div>
            <div className="ui-kpi"><span>MRR</span><strong>{Number(metrics.mrr || 0).toLocaleString('es-CO')}</strong></div>
            <div className="ui-kpi"><span>Alertas enviadas</span><strong>{metrics.alertsSent ?? 0}</strong></div>
            <div className="ui-kpi"><span>Errores de feed</span><strong>{metrics.feedErrors ?? 0}</strong></div>
          </div>
          <div className="ui-tabs">
            {[['users', 'Usuarios'], ['cms', 'Contenido'], ['strategies', 'Estrategias'], ['mod', 'Moderación'], ['news', 'Anuncios'], ['flags', 'Banderas'], ['audit', 'Auditoría']].map(([id, label]) => (
              <button key={id} type="button" className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>
          {tab === 'users' ? (
            <table className="ui-table">
              <thead><tr><th>Usuario</th><th>Plan</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {(data.users || []).map((user) => (
                  <tr key={user.id}>
                    <td><b>{user.display_name || user.email}</b><div className="ui-hint">{user.email}</div></td>
                    <td>
                      <select className="td-select" value={user.planId} onChange={(e) => act('/desk/admin/plan', { userId: user.id, planId: e.target.value })}>
                        <option value="free">Gratis</option>
                        <option value="pro">Pro</option>
                        <option value="elite">Élite</option>
                      </select>
                    </td>
                    <td>{user.status}</td>
                    <td><button type="button" className="ui-link-btn" onClick={() => act('/desk/admin/suspend', { userId: user.id, suspended: user.status !== 'suspendido' })}>{user.status === 'suspendido' ? 'Reactivar' : 'Suspender'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {tab === 'cms' ? (
            <div className="ui-panel">
              <div className="ui-panel-head"><h2>Lecciones</h2></div>
              <table className="ui-table">
                <tbody>
                  {(data.lessons || []).map((item) => (
                    <tr key={item.id}><td><b>{item.title}</b></td><td>{item.seo_title || 'Sin SEO'}</td><td><button type="button" className="ui-link-btn" onClick={() => setLesson(item)}>Editar</button></td></tr>
                  ))}
                </tbody>
              </table>
              <div className="ui-panel-head"><h2>Blog</h2></div>
              {blog.map((post, index) => (
                <div key={post.slug || index} className="ui-form">
                  <label className="td-label">Título<input className="td-input" value={post.title || ''} onChange={(e) => setBlog((prev) => prev.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)))} /></label>
                  <label className="td-label">Título SEO<input className="td-input" value={post.seo_title || ''} onChange={(e) => setBlog((prev) => prev.map((item, i) => (i === index ? { ...item, seo_title: e.target.value } : item)))} /></label>
                  <label className="td-label">Descripción SEO<input className="td-input" value={post.seo_description || ''} onChange={(e) => setBlog((prev) => prev.map((item, i) => (i === index ? { ...item, seo_description: e.target.value } : item)))} /></label>
                  <label className="td-label">Texto<textarea className="td-area" value={post.body || ''} onChange={(e) => setBlog((prev) => prev.map((item, i) => (i === index ? { ...item, body: e.target.value } : item)))} /></label>
                </div>
              ))}
              <button type="button" className="td-btn is-primary" onClick={() => act('/desk/admin/blog', { posts: blog })}>Guardar blog</button>
              <div className="ui-panel-head"><h2>Ayuda</h2></div>
              {help.map((article, index) => (
                <div key={article.slug || index} className="ui-form">
                  <label className="td-label">Título<input className="td-input" value={article.title || ''} onChange={(e) => setHelp((prev) => prev.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)))} /></label>
                  <label className="td-label">Título SEO<input className="td-input" value={article.seo_title || ''} onChange={(e) => setHelp((prev) => prev.map((item, i) => (i === index ? { ...item, seo_title: e.target.value } : item)))} /></label>
                  <label className="td-label">Descripción SEO<input className="td-input" value={article.seo_description || ''} onChange={(e) => setHelp((prev) => prev.map((item, i) => (i === index ? { ...item, seo_description: e.target.value } : item)))} /></label>
                  <label className="td-label">Texto<textarea className="td-area" value={article.body || ''} onChange={(e) => setHelp((prev) => prev.map((item, i) => (i === index ? { ...item, body: e.target.value } : item)))} /></label>
                </div>
              ))}
              <button type="button" className="td-btn" onClick={() => setHelp((prev) => [...prev, { slug: `ayuda-${prev.length + 1}`, title: '', seo_title: '', seo_description: '', body: '' }])}>Nueva guía</button>
              <button type="button" className="td-btn is-primary" onClick={() => act('/desk/admin/help', { articles: help })}>Guardar ayuda</button>
            </div>
          ) : null}
          {tab === 'strategies' ? (
            <table className="ui-table">
              <thead><tr><th>Estrategia</th><th>Estado</th><th>Versiones</th><th /></tr></thead>
              <tbody>
                {(data.strategies || []).map((item) => (
                  <tr key={item.id}>
                    <td><b>{item.name}</b></td>
                    <td>
                      <select className="td-select" value={item.status} onChange={(e) => act(`/desk/admin/strategy/${item.id}`, { status: e.target.value })}>
                        <option value="review">En revisión</option>
                        <option value="verified">Verificada</option>
                        <option value="retired">Retirada</option>
                      </select>
                    </td>
                    <td>{item.versions?.length || 0}</td>
                    <td><button type="button" className="ui-link-btn" onClick={() => desk(token, `/desk/admin/strategy/${item.id}/backtest`, { method: 'POST' }).then((json) => setToast(json.note)).catch((err) => setToast(err.message))}>Relanzar backtest</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {tab === 'mod' ? (
            (data.reports || []).length ? (
              <table className="ui-table">
                <tbody>
                  {data.reports.map((item) => (
                    <tr key={item.id}><td>{item.reason}</td><td><button type="button" className="ui-link-btn" onClick={() => act(`/desk/admin/report/${item.id}`, { action: 'revisado' })}>Marcar revisado</button></td></tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty title="Cola vacía" text="Los reportes de la comunidad aparecen aquí." />
          ) : null}
          {tab === 'news' ? (
            <form className="ui-form" onSubmit={(event) => { event.preventDefault(); act('/desk/admin/announce', announce); }}>
              <label className="td-label">Título<input className="td-input" value={announce.title} onChange={(e) => setAnnounce({ ...announce, title: e.target.value })} /></label>
              <label className="td-label">Mensaje<textarea className="td-area" value={announce.body} onChange={(e) => setAnnounce({ ...announce, body: e.target.value })} /></label>
              <label className="td-label">Segmento
                <select className="td-select" value={announce.planId} onChange={(e) => setAnnounce({ ...announce, planId: e.target.value })}>
                  <option value="all">Todos</option>
                  <option value="free">Gratis</option>
                  <option value="pro">Pro</option>
                  <option value="elite">Élite</option>
                </select>
              </label>
              <button className="td-btn is-primary" type="submit">Publicar anuncio</button>
              <ul>{(data.announcements || []).map((item) => <li key={item.id}><b>{item.title}</b> — {item.body}</li>)}</ul>
            </form>
          ) : null}
          {tab === 'flags' ? (
            <table className="ui-table">
              <thead><tr><th>Bandera</th><th>Plan</th><th>Estado</th></tr></thead>
              <tbody>
                {(data.flags || []).map((item) => (
                  <tr key={item.key}><td><b>{item.key}</b></td><td>{item.plan_id || '—'}</td><td>{item.enabled ? 'Activa' : 'Apagada'}</td></tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {tab === 'audit' ? (
            <table className="ui-table">
              <thead><tr><th>Fecha</th><th>Acción</th><th>Hash</th></tr></thead>
              <tbody>
                {(data.audit || []).map((item) => (
                  <tr key={item.id}><td>{fmtDate(item.created_at)}</td><td>{item.action}</td><td className="td-mono">{String(item.hash || '').slice(0, 12)}</td></tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </>
      ) : null}
      <Modal open={Boolean(lesson)} title="Editar lección" onClose={() => setLesson(null)} footer={<><button type="button" className="td-btn" onClick={() => setLesson(null)}>Cerrar</button><button type="button" className="td-btn is-primary" onClick={() => act('/desk/admin/lesson', lesson).then(() => setLesson(null))}>Guardar</button></>}>
        {lesson ? (
          <div className="ui-form">
            <label className="td-label">Título<input className="td-input" value={lesson.title || ''} onChange={(e) => setLesson({ ...lesson, title: e.target.value })} /></label>
            <label className="td-label">Título SEO<input className="td-input" value={lesson.seo_title || ''} onChange={(e) => setLesson({ ...lesson, seo_title: e.target.value })} /></label>
            <label className="td-label">Descripción SEO<input className="td-input" value={lesson.seo_description || ''} onChange={(e) => setLesson({ ...lesson, seo_description: e.target.value })} /></label>
            <label className="td-label">Texto<textarea className="td-area" value={lesson.body || ''} onChange={(e) => setLesson({ ...lesson, body: e.target.value })} /></label>
          </div>
        ) : null}
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}

export function BotPage() {
  const { loading } = useDeskData('/desk/bot');
  return (
    <Page title="Bot copiloto" lead="En preparación.">
      {loading ? <Preloader /> : (
        <div className="ui-panel"><Empty title="El bot aún no está disponible" text="Primero lo validamos en cuentas demo. Te avisamos cuando puedas activarlo." /></div>
      )}
    </Page>
  );
}
