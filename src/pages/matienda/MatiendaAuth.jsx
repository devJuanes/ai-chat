import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { emailOk } from '../../core/matienda';
import { useAuth } from '../../lib/auth';
import { TIENDA_LOGIN, TIENDA_REGISTER, tiendaAfterAuth } from '../../lib/matiendaPaths';
import { passwordChecks } from '../../lib/password';
import EntryPage from './EntryPage';
import { Button, Field, Notice } from './ui';

const LINK = 'min-h-11 cursor-pointer border-0 bg-transparent p-0 text-[16px] font-semibold text-ti-ink underline underline-offset-4';
const FORM = 'flex flex-col gap-4';

export default function MatiendaAuth({ register = false }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = state?.from;
  const [name, setName] = useState('');
  const [email, setEmail] = useState(state?.email || '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  // start: datos · code: código del registro · recover: pedir enlace · sent: enlace enviado
  const [step, setStep] = useState('start');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const mail = email.trim().toLowerCase();
  const rules = passwordChecks(password);

  useEffect(() => { if (auth.user?.id && auth.getToken()) navigate(tiendaAfterAuth(from), { replace: true }); }, [auth, from, navigate]);

  const go = (next) => { setError(null); setNote(''); setStep(next); };
  const on = (work) => async (event) => {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setNote('');
    try { await work(); } catch (err) { setError({ code: err.code, message: /invalid credentials/i.test(err.message) ? 'El correo o la contraseña no coinciden. Revísalos.' : err.message }); } finally { setBusy(false); }
  };
  const askCode = () => auth.requestSignupCode(mail, password, name.trim() || mail.split('@')[0], 'matienda');

  const mailField = <Field label="Correo" type="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="ana@correo.com" required />;
  const problem = error ? <Notice>{error.code === 'has_account' ? 'Ese correo ya tiene cuenta de Matubyte. Entra con la misma contraseña.' : error.message}</Notice> : null;
  const seo = register ? <SeoHead path={TIENDA_REGISTER} /> : <SeoHead path={TIENDA_LOGIN} />;

  if (step === 'sent') return <EntryPage title="Revisa tu correo" text="Si hay una cuenta con ese correo, te enviamos un enlace para elegir otra contraseña.">{seo}<Button variant="primary" size="lg" className="w-full" onClick={() => go('start')}>Volver a entrar</Button></EntryPage>;
  if (step === 'recover') {
    return <EntryPage title="Recupera tu contraseña" text="Te enviamos un enlace al correo de tu cuenta.">{seo}<form className={FORM} onSubmit={on(async () => { await auth.requestPasswordReset(mail); setStep('sent'); })}>{mailField}{problem}<Button type="submit" variant="primary" size="lg" busy={busy} disabled={!emailOk(mail)}>Enviar enlace</Button><button type="button" className={LINK} onClick={() => go('start')}>Volver a entrar</button></form></EntryPage>;
  }
  if (step === 'code') {
    return (
      <EntryPage title="Escribe el código" text={<>Enviamos seis números a <b className="break-all text-ti-ink">{mail}</b>.</>}>
        {seo}
        <form className={FORM} onSubmit={on(async () => { await auth.confirmSignup(mail, code); navigate(tiendaAfterAuth(from), { replace: true }); })}>
          <Field label="Código" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" className="[&_input]:!h-14 [&_input]:text-center [&_input]:!text-[26px] [&_input]:font-semibold [&_input]:tracking-[0.3em]" required />
          {problem}{note ? <Notice tone="ok">{note}</Notice> : null}
          <Button type="submit" variant="primary" size="lg" busy={busy} disabled={code.length !== 6}>Crear mi cuenta</Button>
          <div className="flex flex-wrap justify-between gap-x-4"><button type="button" className={LINK} disabled={busy} onClick={on(async () => { const sent = await askCode(); setNote(sent?.sent === false ? 'El código anterior sigue sirviendo. Revisa tu correo.' : 'Te enviamos otro código.'); })}>Enviar otro código</button><button type="button" className={LINK} disabled={busy} onClick={() => { setCode(''); go('start'); }}>Corregir el correo</button></div>
        </form>
      </EntryPage>
    );
  }
  if (register) {
    return (
      <EntryPage title="Crea tu cuenta" text="Gratis. Sirve para todas las apps de Matubyte.">
        {seo}
        <form className={FORM} onSubmit={on(async () => { await askCode(); setCode(''); setStep('code'); })}>
          <Field label="Tu nombre" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Ana Gómez" maxLength={80} required />
          {mailField}
          <div><Field label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required /><ul className="m-0 mt-2.5 grid list-none grid-cols-2 gap-1.5 p-0 text-[15px]">{rules.map((rule) => <li key={rule.id} className={`flex items-center gap-1.5 ${rule.ok ? 'font-semibold text-ti-ok' : 'text-ti-dim'}`}><Check size={16} strokeWidth={3} aria-hidden="true" className={rule.ok ? '' : 'opacity-35'} />{rule.label}</li>)}</ul></div>
          {problem}
          {error?.code === 'has_account' ? <Button to={TIENDA_LOGIN} state={{ email: mail, from }} size="lg">Entrar con ese correo</Button> : null}
          <Button type="submit" variant="primary" size="lg" busy={busy} disabled={!emailOk(mail) || !rules.every((rule) => rule.ok)}>Continuar</Button>
          <p className="m-0 text-ti-dim">¿Ya tienes cuenta? <Link to={TIENDA_LOGIN} state={{ email: mail, from }} className="font-semibold text-ti-ink">Entra aquí</Link></p>
        </form>
      </EntryPage>
    );
  }
  return (
    <EntryPage title="Entra a tu tienda" text="Usa tu cuenta de Matubyte.">
      {seo}
      <form className={FORM} onSubmit={on(async () => { await auth.signIn(mail, password, 'matienda'); navigate(tiendaAfterAuth(from), { replace: true }); })}>
        {mailField}
        <div><Field label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /><button type="button" className={`mt-1 ${LINK}`} onClick={() => go('recover')}>Olvidé mi contraseña</button></div>
        {problem}
        <Button type="submit" variant="primary" size="lg" busy={busy} disabled={!emailOk(mail) || !password}>Entrar</Button>
        <p className="m-0 text-ti-dim">¿No tienes cuenta? <Link to={TIENDA_REGISTER} state={{ email: mail, from }} className="font-semibold text-ti-ink">Créala gratis</Link></p>
      </form>
    </EntryPage>
  );
}
