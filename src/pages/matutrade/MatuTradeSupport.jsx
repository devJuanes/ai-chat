import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const FAQ = [
  {
    q: '¿Dónde quedan las lecturas?',
    a: 'En Mesa. Cada sesgo queda guardado con el instrumento del día. Conversar abre un hilo aparte.',
  },
  {
    q: '¿El porcentaje es una certeza?',
    a: 'No. Es una lectura. 70% o más entra a Top. Si falta dato, MatuTrade lo dice.',
  },
  {
    q: '¿El libro mueve dinero?',
    a: 'No. El libro es de práctica. Abre y cierra con el precio en vivo. No hay broker ni órdenes reales.',
  },
  {
    q: 'Se cortó una respuesta',
    a: 'Abre el hilo otra vez y pide continuar. Si el plan se quedó sin tokens, revisa Uso y plan.',
  },
];

export default function MatuTradeSupport() {
  const auth = useAuth();
  const [openFaq, setOpenFaq] = useState(0);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    let stop = false;
    api('/api/support/tickets', { token: auth.getToken() })
      .then((json) => {
        if (!stop) setTickets(json.tickets || []);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [auth]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const json = await api('/api/support/tickets', {
        method: 'POST',
        token: auth.getToken(),
        body: { kind: 'ticket', category: 'MatuTrade', subject, message },
      });
      if (json.ticket) setTickets((prev) => [json.ticket, ...prev]);
      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'No se pudo enviar');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-page">
      <p className="mt-hello">Soporte</p>
      <h1 className="mt-title">Si la mesa no carga.</h1>

      <section className="mt-faq mt-section" style={{ maxWidth: 760 }}>
        {FAQ.map((item, index) => (
          <div key={item.q} className="mt-faq-item">
            <button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
              {item.q}
              <span aria-hidden="true">{openFaq === index ? '–' : '+'}</span>
            </button>
            {openFaq === index ? <p>{item.a}</p> : null}
          </div>
        ))}
      </section>

      <section className="mt-section">
        <h2>Ticket</h2>
        {sent ? (
          <div className="mt-about-card" style={{ maxWidth: 760 }}>
            <strong>Ticket creado.</strong>
            <p>Lo vemos en la cola de soporte de Matubyte.</p>
          </div>
        ) : (
          <form className="mt-form" onSubmit={submit}>
            <label>
              Asunto
              <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={160} required />
            </label>
            <label>
              Detalle
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={4000}
                required
                placeholder="Qué pasó y qué esperabas."
              />
            </label>
            {error ? <div className="mt-error">{error}</div> : null}
            <button type="submit" disabled={busy || subject.trim().length < 4 || message.trim().length < 10}>
              {busy ? 'Enviando…' : 'Crear ticket'}
            </button>
          </form>
        )}
      </section>

      {tickets.length ? (
        <section className="mt-section">
          <h2>Tus solicitudes</h2>
          <div className="mt-threads">
            {tickets.slice(0, 8).map((row) => (
              <article key={row.id} className="mt-card">
                <small>{row.status || 'Abierto'}</small>
                <h2>{row.subject || 'Ticket'}</h2>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
