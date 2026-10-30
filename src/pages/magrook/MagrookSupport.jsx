import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const FAQ = [
  {
    q: '¿Dónde quedan mis hilos?',
    a: 'En Inicio, bajo Tus hilos. Cada conversación de MaGrook se guarda con el modelo MaGrook, aparte de los chats de Matu AI.',
  },
  {
    q: '¿Puedo usar Matu o EduCreator desde aquí?',
    a: 'MaGrook es su propia rama. Matu AI está en el chat principal. EduCreator abre el aula en /edu.',
  },
  {
    q: 'Se cortó una respuesta',
    a: 'Abre el hilo otra vez y pide continuar. Si el plan se quedó sin tokens, revisa Uso y plan en Matu AI.',
  },
  {
    q: '¿Cómo cambio mi contraseña?',
    a: 'Es la de tu cuenta de Matubyte. Entra a Matu AI → Perfil. No escribas la clave en un ticket.',
  },
];

export default function MagrookSupport() {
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
        body: { kind: 'ticket', category: 'MaGrook', subject, message },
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
    <div className="mg-page">
      <p className="mg-hello">Soporte</p>
      <h1 className="mg-title">Si algo no grokea.</h1>

      <section className="mg-faq mg-section" style={{ maxWidth: 760 }}>
        {FAQ.map((item, index) => (
          <div key={item.q} className="mg-faq-item">
            <button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
              {item.q}
              <span aria-hidden="true">{openFaq === index ? '–' : '+'}</span>
            </button>
            {openFaq === index ? <p>{item.a}</p> : null}
          </div>
        ))}
      </section>

      <section className="mg-section">
        <h2>Ticket</h2>
        {sent ? (
          <div className="mg-about-card" style={{ maxWidth: 760 }}>
            <strong>Ticket creado.</strong>
            <p>Lo vemos en la cola de soporte de Matubyte.</p>
          </div>
        ) : (
          <form className="mg-form" onSubmit={submit}>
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
            {error ? <div className="mg-error">{error}</div> : null}
            <button type="submit" disabled={busy || subject.trim().length < 4 || message.trim().length < 10}>
              {busy ? 'Enviando…' : 'Crear ticket'}
            </button>
          </form>
        )}
      </section>

      {tickets.length ? (
        <section className="mg-section">
          <h2>Tus solicitudes</h2>
          <div className="mg-threads">
            {tickets.slice(0, 8).map((row) => (
              <article key={row.id} className="mg-card">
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
