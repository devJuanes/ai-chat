import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { SITE } from '../../lib/site';

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  subject: 'MaGrook',
  message: '',
  website: '',
};

export default function MagrookAbout() {
  const auth = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      name: prev.name || auth.user?.name || '',
      email: prev.email || auth.user?.email || '',
    }));
  }, [auth.user?.name, auth.user?.email]);

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name) {
      setError('Escribe tu nombre.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('El correo no es válido.');
      return;
    }
    if (message.length < 10) {
      setError('El mensaje necesita al menos 10 caracteres.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api('/api/contact', {
        method: 'POST',
        body: {
          name,
          email,
          phone: form.phone.trim(),
          company: '',
          subject: form.subject,
          message,
          website: form.website,
          source: 'magrook',
        },
      });
      setSent(true);
    } catch (err) {
      setError(err.message || 'No se pudo enviar el mensaje');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mg-page">
      <p className="mg-hello">{SITE.companyShort}</p>
      <h1 className="mg-title">Acerca de MaGrook.</h1>
      <p className="mg-lead" style={{ maxWidth: 560, marginBottom: 22 }}>
        MaGrook lo hace {SITE.companyName}, en {SITE.companyCountry}. Es la rama para grokear un tema. Matu AI opera el negocio. EduCreator arma el aula.
      </p>

      <div className="mg-about-grid">
        <article className="mg-about-card">
          <h2>Quiénes somos</h2>
          <p>
            {SITE.companyName} ({SITE.companyShort}) diseña productos de inteligencia artificial. MaGrook es una rama de esa misma plataforma, no otra compañía.
          </p>
        </article>
        <article className="mg-about-card">
          <h2>Dónde estamos</h2>
          <p>
            Empresa colombiana. La casa pública es{' '}
            <a href={SITE.url} target="_blank" rel="noreferrer">
              {SITE.domain}
            </a>
            .
          </p>
        </article>
      </div>

      <section className="mg-section">
        <h2>Contactos</h2>
        <div className="mg-contacts">
          <a className="mg-contact" href={`mailto:${SITE.contactEmail}`}>
            <small>Correo</small>
            <strong>{SITE.contactEmail}</strong>
          </a>
          <a className="mg-contact" href={`mailto:${SITE.supportEmail}`}>
            <small>Soporte</small>
            <strong>{SITE.supportEmail}</strong>
          </a>
          <a
            className="mg-contact"
            href={`${SITE.whatsappUrl}?text=${encodeURIComponent('Hola Matubyte, escribo desde MaGrook.')}`}
            target="_blank"
            rel="noreferrer"
          >
            <small>WhatsApp</small>
            <strong>{SITE.whatsappDisplay}</strong>
          </a>
          <Link className="mg-contact" to="/">
            <small>Matu AI</small>
            <strong>Volver al inicio</strong>
          </Link>
        </div>
      </section>

      <section className="mg-section">
        <h2>Escríbenos</h2>
        {sent ? (
          <div className="mg-about-card">
            <strong>Mensaje enviado.</strong>
            <p>Te respondemos al correo {form.email.trim()}.</p>
          </div>
        ) : (
          <form className="mg-form" onSubmit={submit}>
            <label>
              Nombre
              <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} required />
            </label>
            <label>
              Correo
              <input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={200} required />
            </label>
            <label>
              Mensaje
              <textarea
                value={form.message}
                onChange={set('message')}
                maxLength={4000}
                required
                placeholder="Qué necesitas y cómo te ayudamos."
              />
            </label>
            <label className="sr-only" style={{ position: 'absolute', left: -9999 }}>
              Sitio web
              <input value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" />
            </label>
            {error ? <div className="mg-error">{error}</div> : null}
            <button type="submit" disabled={busy}>
              {busy ? 'Enviando…' : 'Enviar mensaje'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
