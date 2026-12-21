import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { SITE } from '../../lib/site';
import { ErrorBox, Page } from './ui';

const STEPS = [
  ['1', 'Lee el mercado', 'El semáforo combina medias de 9, 21, 50 y 200 con la temporalidad mayor: verde a favor de compras, rojo de ventas, dorado esperar.'],
  ['2', 'Calcula el riesgo', 'El planificador saca el lote exacto para tu capital y tu stop, y te da la orden lista para copiar a MT5.'],
  ['3', 'Mide lo que haces', 'El diario, los reportes y el backtest te dicen con números si tu estrategia de verdad funciona.'],
];

const FACTS = [
  ['Qué no hace', 'MatuTrade no administra dinero y no promete rentabilidad. La orden solo se abre en MetaTrader 5 cuando confirmas La tomé. Operar puede hacer perder el capital.'],
  ['Datos y fuentes', 'Cripto desde Binance; forex, metales, índices y acciones desde proveedores públicos con caché. Si un dato falta, la app lo dice y usa velas de ejemplo marcadas.'],
  ['Estadísticas honestas', 'Una estrategia solo se marca como verificada con muestra suficiente: 200 operaciones de backtest, 3 años de datos y forward test. Nunca inventamos porcentajes.'],
  ['Privacidad', 'Tus operaciones y alertas son tuyas. Puedes exportarlas o borrarlas desde Ajustes en cualquier momento (Ley 1581 de Colombia).'],
];

export default function MatuTradeAbout() {
  const auth = useAuth();
  const [form, setForm] = useState(() => ({ name: auth.user?.name || '', email: auth.user?.email || '', message: '', website: '' }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const set = (key) => (event) => { setForm((prev) => ({ ...prev, [key]: event.target.value })); setError(''); };

  const submit = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name) { setError('Escribe tu nombre.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('El correo no es válido.'); return; }
    if (message.length < 10) { setError('El mensaje necesita al menos 10 caracteres.'); return; }
    setBusy(true);
    try {
      await api('/api/contact', { method: 'POST', body: { name, email, phone: '', company: '', subject: 'MatuTrade', message, website: form.website, source: 'matutrade' } });
      setSent(true);
    } catch (err) {
      setError(err.message || 'No se pudo enviar el mensaje');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page wide title="Acerca de MatuTrade" lead={`Software de lectura de mercados hecho por ${SITE.companyName} en ${SITE.companyCountry}.`}>
      <div className="ui-cols is-about">
        <div className="ui-stack">
          <section className="ui-panel ui-hero-card">
            <div className="ui-panel-body">
              <p className="ui-eyebrow">Nuestra misión</p>
              <h2 className="ui-hero-title">Opera con criterio, no con corazonadas.</h2>
              <p className="ui-hint">MatuTrade te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia de verdad funciona. Es una herramienta de análisis y educación para traders de Latinoamérica.</p>
            </div>
          </section>

          <section className="ui-panel">
            <div className="ui-panel-head"><h2>Cómo funciona</h2></div>
            <div className="ui-steps">
              {STEPS.map(([n, title, text]) => (
                <div key={n} className="ui-step"><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div></div>
              ))}
            </div>
          </section>

          <div className="ui-cards is-2">
            {FACTS.map(([title, text]) => <article key={title} className="ui-card"><h3>{title}</h3><p>{text}</p></article>)}
          </div>

          <section className="ui-panel">
            <div className="ui-panel-head"><h2>Quiénes somos</h2></div>
            <div className="ui-panel-body">
              <p className="ui-hint">{SITE.companyName} ({SITE.companyShort}) es una empresa colombiana que diseña productos de software e inteligencia artificial. MatuTrade es su producto para trading: no es un broker ni está afiliado a uno. Más en <a href={SITE.url} target="_blank" rel="noreferrer">{SITE.domain}</a>.</p>
            </div>
          </section>
        </div>

        <aside className="ui-stack ui-sticky">
          <section className="ui-panel">
            <div className="ui-panel-head"><h2>Escríbenos</h2></div>
            {sent ? (
              <div className="ui-panel-body"><p><b>Mensaje enviado.</b></p><p className="ui-hint">Te respondemos a {form.email.trim()}.</p></div>
            ) : (
              <form className="ui-panel-body ui-form" onSubmit={submit}>
                <label className="td-label">Nombre<input className="td-input" value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} /></label>
                <label className="td-label">Correo<input className="td-input" type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={200} /></label>
                <label className="td-label">Mensaje<textarea className="td-area is-text" value={form.message} onChange={set('message')} maxLength={4000} placeholder="Qué necesitas y cómo te ayudamos." /></label>
                <input value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
                <ErrorBox message={error} />
                <button type="submit" className="td-btn is-primary ui-block" disabled={busy}>{busy ? <span className="ui-ring is-btn" /> : null}Enviar mensaje</button>
              </form>
            )}
          </section>
          <section className="ui-panel">
            <div className="ui-contact">
              <a href={`mailto:${SITE.contactEmail}`}><small>Correo</small><b>{SITE.contactEmail}</b></a>
              <a href={`${SITE.whatsappUrl}?text=${encodeURIComponent('Hola, escribo desde MatuTrade.')}`} target="_blank" rel="noreferrer"><small>WhatsApp</small><b>{SITE.whatsappDisplay}</b></a>
              <Link to="/matutrade/ayuda"><small>¿Necesitas ayuda?</small><b>Centro de ayuda y tickets</b></Link>
            </div>
          </section>
        </aside>
      </div>
    </Page>
  );
}
