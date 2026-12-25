import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { emailOk } from '../../core/matienda';
import { useAuth } from '../../lib/auth';
import { TIENDA_LOGIN, TIENDA_PRIVACY, TIENDA_REGISTER, TIENDA_TERMS, tiendaAfterAuth } from '../../lib/matiendaPaths';
import { passwordChecks } from '../../lib/password';
import EntryPage from './EntryPage';
import { CodeField, EntryField, PasswordMeter } from './entryFields';
import { Button, Notice } from './ui';

const LINK = 'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border-0 bg-transparent p-0 text-[16px] font-semibold text-[#9b2f5b] no-underline hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';
const FORM = 'flex flex-col gap-3 sm:gap-4';
const MAIN = 'min-h-13 w-full !rounded-[14px] !text-[17px]';
const OTHER = 'm-0 flex flex-wrap items-center justify-center gap-x-2 text-[16px] text-ti-dim sm:border-t sm:border-ti-line sm:pt-2.5';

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
  // Lo que falta en cada campo: sale al intentar seguir y se quita al corregirlo.
  const [miss, setMiss] = useState({});
  const mail = email.trim().toLowerCase();
  const rules = passwordChecks(password);

  useEffect(() => { if (auth.user?.id && auth.getToken()) navigate(tiendaAfterAuth(from), { replace: true }); }, [auth, from, navigate]);

  const go = (next) => { setMiss({}); setError(null); setNote(''); setStep(next); };
  const type = (key, save) => (value) => { save(value); setMiss((old) => ({ ...old, [key]: '' })); };
  const badMail = mail ? (emailOk(mail) ? '' : 'Revisa el correo: le falta algo.') : 'Escribe tu correo.';
  const on = (work, needs = {}) => async (event) => {
    event?.preventDefault();
    if (busy) return;
    setMiss(needs);
    const first = Object.keys(needs).find((key) => needs[key]);
    if (first) { event?.currentTarget?.querySelector?.(`[name="${first}"]`)?.focus(); return; }
    setBusy(true);
    setError(null);
    setNote('');
    try { await work(); } catch (err) { setError({ code: err.code, message: /invalid credentials/i.test(err.message) ? 'El correo o la contraseña no coinciden. Revísalos.' : err.message }); } finally { setBusy(false); }
  };
  const askCode = () => auth.requestSignupCode(mail, password, name.trim() || mail.split('@')[0], 'matienda');

  const mailField = <EntryField label="Correo" icon={Mail} type="email" name="email" value={email} onValue={type('email', setEmail)} error={miss.email} autoComplete="email" placeholder="ana@correo.com" />;
  const problem = error ? <Notice>{error.code === 'has_account' ? 'Ese correo ya tiene cuenta de Matubyte. Entra con la misma contraseña.' : error.message}</Notice> : null;
  const seo = register ? <SeoHead path={TIENDA_REGISTER} /> : <SeoHead path={TIENDA_LOGIN} />;

  const back = <button type="button" className={`self-center ${LINK}`} onClick={() => go('start')}><ArrowLeft size={18} aria-hidden="true" />Volver a entrar</button>;

  if (step === 'sent') return <EntryPage title="Revisa tu correo" text="Si hay una cuenta con ese correo, te enviamos un enlace para elegir otra contraseña.">{seo}<Button variant="dark" size="lg" className={MAIN} onClick={() => go('start')}>Volver a entrar</Button></EntryPage>;
  if (step === 'recover') {
    return <EntryPage title="Recupera tu contraseña" text="Te enviamos un enlace al correo de tu cuenta.">{seo}<form noValidate className={FORM} onSubmit={on(async () => { await auth.requestPasswordReset(mail); setStep('sent'); }, { email: badMail })}>{mailField}{problem}<Button type="submit" variant="dark" size="lg" className={MAIN} busy={busy}>Enviar enlace</Button>{back}</form></EntryPage>;
  }
  if (step === 'code') {
    const confirm = async (digits) => { await auth.confirmSignup(mail, digits); navigate(tiendaAfterAuth(from), { replace: true }); };
    return (
      <EntryPage title="Escribe el código" text={<>Enviamos seis números a <b className="text-ti-ink [overflow-wrap:anywhere]">{mail}</b>. Si no llega, mira en spam.</>}>
        {seo}
        <form noValidate className={FORM} onSubmit={on(() => confirm(code), { code: code.length === 6 ? '' : 'Escribe los seis números.' })}>
          {/* Al completar el sexto número se envía solo. */}
          <div><CodeField name="code" autoFocus value={code} error={miss.code || error} onValue={(value) => { type('code', setCode)(value); setError(null); if (value.length === 6 && code.length < 6) on(() => confirm(value))(); }} />{miss.code ? <p role="alert" className="m-0 mt-1.5 text-[15px] font-semibold text-ti-bad">{miss.code}</p> : null}</div>
          {problem}{note ? <Notice tone="ok">{note}</Notice> : null}
          <Button type="submit" variant="dark" size="lg" className={MAIN} busy={busy}>Crear mi cuenta</Button>
          <div className="flex flex-wrap justify-between gap-x-4"><button type="button" className={LINK} disabled={busy} onClick={on(async () => { const sent = await askCode(); setCode(''); setNote(sent?.sent === false ? 'El código anterior sigue sirviendo. Revisa tu correo.' : 'Te enviamos otro código.'); })}>Enviar otro código</button><button type="button" className={LINK} disabled={busy} onClick={() => { setCode(''); go('start'); }}>Corregir el correo</button></div>
        </form>
      </EntryPage>
    );
  }
  if (register) {
    const needs = { name: name.trim() ? '' : 'Escribe tu nombre.', email: badMail, password: rules.every((rule) => rule.ok) ? '' : 'Completa la contraseña.' };
    return (
      <EntryPage wide title="Crea tu tienda gratis" text="Primero tu cuenta. Después, tus productos.">
        {seo}
        <form noValidate className={FORM} onSubmit={on(async () => { await askCode(); setCode(''); setStep('code'); }, needs)}>
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-x-5">
            <EntryField label="Tu nombre" icon={UserRound} name="name" value={name} onValue={type('name', setName)} error={miss.name} autoComplete="name" placeholder="Ana Gómez" maxLength={80} />
            {mailField}
            <EntryField className="lg:col-span-2" label="Contraseña" icon={LockKeyhole} type="password" name="password" value={password} onValue={type('password', setPassword)} error={miss.password} autoComplete="new-password" placeholder="Crea una contraseña" note={<PasswordMeter rules={rules} empty={!password} />} />
          </div>
          {problem}
          {error?.code === 'has_account' ? <Button to={TIENDA_LOGIN} state={{ email: mail, from }} size="lg" className={MAIN}>Entrar con ese correo</Button> : null}
          <p className="m-0 text-[15px] leading-snug text-ti-dim">Al continuar aceptas los <Link to={TIENDA_TERMS} className="font-semibold text-ti-ink underline underline-offset-3">Términos</Link> y la <Link to={TIENDA_PRIVACY} className="font-semibold text-ti-ink underline underline-offset-3">Política de privacidad</Link>.</p>
          <Button type="submit" variant="dark" size="lg" className={MAIN} busy={busy} iconEnd={ArrowRight}>Continuar</Button>
          <p className={OTHER}>¿Ya tienes cuenta de Matubyte? <Link to={TIENDA_LOGIN} state={{ email: mail, from }} className={LINK}>Entra aquí</Link></p>
        </form>
      </EntryPage>
    );
  }
  return (
    <EntryPage title="Entra a tu tienda" text="Usa tu cuenta de Matubyte.">
      {seo}
      <form noValidate className={FORM} onSubmit={on(async () => { await auth.signIn(mail, password, 'matienda'); navigate(tiendaAfterAuth(from), { replace: true }); }, { email: badMail, password: password ? '' : 'Escribe tu contraseña.' })}>
        {mailField}
        <EntryField label="Contraseña" icon={LockKeyhole} type="password" name="password" value={password} onValue={type('password', setPassword)} error={miss.password} autoComplete="current-password" placeholder="Tu contraseña" />
        <button type="button" className={`-mt-3 self-end ${LINK}`} onClick={() => go('recover')}>Olvidé mi contraseña</button>
        {problem}
        <Button type="submit" variant="dark" size="lg" className={MAIN} busy={busy}>Entrar</Button>
        <p className={OTHER}>¿Aún no tienes tienda? <Link to={TIENDA_REGISTER} state={{ email: mail, from }} className={LINK}>Créala gratis</Link></p>
      </form>
    </EntryPage>
  );
}
