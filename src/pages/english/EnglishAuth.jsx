import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { useAuth } from '../../lib/auth';
import { cleanReferralCode } from '../../core/englishReferral';
import { ENGLISH_LOGIN, ENGLISH_REGISTER, ENGLISH_WAITLIST, englishAfterAuth } from '../../lib/englishPaths';
import { passwordChecks } from '../../lib/password';
import { EntryShell, Field, Notice, TEXT_BUTTON } from './EntryShell';
import { useEnglishPwa } from './useEnglishPwa';
import { Button } from './ui';

/** Correo que trae el enlace de la invitación: /matuenglish/registro#correo=… */
function invitedEmail(hash) {
  const value = (new URLSearchParams(String(hash || '').slice(1)).get('correo') || '').trim();
  return EMAIL.test(value) ? value : '';
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Submit({ busy, disabled, children }) {
  return (
    <Button type="submit" variant="primary" size="lg" disabled={busy || disabled} icon={busy ? LoaderCircle : undefined} iconEnd={busy ? undefined : ArrowRight} className={`h-14 w-full text-lg ${busy ? '[&_svg]:animate-spin' : ''}`}>
      {busy ? 'Un momento…' : children}
    </Button>
  );
}

const HEADING = 'm-0 text-2xl font-bold tracking-[-0.02em]';
const FORM = 'flex flex-col gap-5';

/** Entrada de MatuEnglish. `register` queda para quien ya fue invitado desde la lista de espera. */
export default function EnglishAuth({ register = false }) {
  useEnglishPwa();
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || new URLSearchParams(location.search).get('from');
  const queryRef = cleanReferralCode(new URLSearchParams(location.search).get('ref'));
  const storedRef = (() => { try { return cleanReferralCode(localStorage.getItem('matuenglish-ref') || ''); } catch { return ''; } })();
  const referral = queryRef || (register ? storedRef : '');
  const invited = register || Boolean(queryRef);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(location.state?.email || (invited ? invitedEmail(location.hash) : ''));
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  // start: datos · code: código del registro · recover: pedir enlace · sent: enlace enviado
  const [step, setStep] = useState('start');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [inviteCheck, setInviteCheck] = useState({ code: '', ok: false });
  const inviteOk = !referral || (inviteCheck.code === referral && inviteCheck.ok);
  const inviteBad = Boolean(referral) && inviteCheck.code === referral && !inviteCheck.ok;
  const mail = email.trim();
  const mailReady = EMAIL.test(mail);
  const rules = passwordChecks(password);

  useEffect(() => {
    if (!referral) return;
    try { localStorage.setItem('matuenglish-ref', referral); } catch { /* noop */ }
  }, [referral]);

  useEffect(() => {
    if (!referral) return undefined;
    let active = true;
    fetch(`/api/matuenglish/referrals/check?code=${encodeURIComponent(referral)}`)
      .then((res) => res.json())
      .then((json) => { if (active) setInviteCheck({ code: referral, ok: Boolean(json?.ok) }); })
      .catch(() => { if (active) setInviteCheck({ code: referral, ok: false }); });
    return () => { active = false; };
  }, [referral]);

  useEffect(() => {
    if (register || !queryRef) return;
    navigate(`${ENGLISH_REGISTER}?ref=${encodeURIComponent(queryRef)}`, { replace: true });
  }, [register, queryRef, navigate]);

  useEffect(() => {
    if (auth.loading || !auth.user?.id || !auth.getToken()) return;
    navigate(englishAfterAuth(from), { replace: true });
  }, [auth, from, navigate]);

  function go(next) {
    setError(null);
    setNote('');
    setStep(next);
  }

  async function run(work) {
    if (busy) return;
    setError(null);
    setNote('');
    setBusy(true);
    try {
      await work();
    } catch (err) {
      setError({ code: err.code, message: /invalid credentials/i.test(err.message) ? 'El correo o la contraseña no coinciden. Revísalos.' : err.message || 'Algo salió mal. Inténtalo de nuevo.' });
    } finally {
      setBusy(false);
    }
  }

  function enter(result) {
    if (!result?.session?.access_token || !result?.user?.id) throw new Error('No pudimos abrir tu cuenta. Inténtalo de nuevo.');
    navigate(englishAfterAuth(from), { replace: true });
  }

  const submitOn = (work) => (event) => { event.preventDefault(); run(work); };
  const askCode = () => auth.requestSignupCode(mail, password, name.trim() || mail.split('@')[0], 'matuenglish', referral);

  const problem = error ? (
    <Notice>
      {error.code === 'has_account' ? 'Ese correo ya tiene cuenta de Matubyte. Entra con la misma contraseña.' : error.message}
    </Notice>
  ) : null;
  const mailField = <Field label="Correo" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" placeholder="ana@correo.com" required />;

  let form;
  if (step === 'sent') {
    form = (
      <div className={FORM}>
        <h2 className={HEADING}>Revisa tu correo</h2>
        <Notice tone="ok">Si hay una cuenta con ese correo, te enviamos un enlace para elegir una contraseña nueva.</Notice>
        <Button variant="primary" size="lg" className="h-14 w-full" onClick={() => go('start')}>Volver a entrar</Button>
      </div>
    );
  } else if (step === 'recover') {
    form = (
      <form className={FORM} onSubmit={submitOn(async () => { await auth.requestPasswordReset(mail); setStep('sent'); })}>
        <h2 className={HEADING}>Recupera tu contraseña</h2>
        <p className="text-en-soft">Escribe el correo de tu cuenta y te enviamos un enlace.</p>
        {mailField}
        {problem}
        <Submit busy={busy} disabled={!mailReady}>Enviar enlace</Submit>
        <button type="button" className={`self-center ${TEXT_BUTTON}`} onClick={() => go('start')}>Volver a entrar</button>
      </form>
    );
  } else if (step === 'code') {
    form = (
      <form className={FORM} onSubmit={submitOn(async () => {
        const result = await auth.confirmSignup(mail, code, password, referral);
        try { localStorage.removeItem('matuenglish-ref'); } catch { /* noop */ }
        enter(result);
      })}>
        <h2 className={HEADING}>Escribe el código</h2>
        <p className="break-words text-en-soft">Enviamos seis números a <b className="text-en-text">{mail}</b>.</p>
        <Field label="Código" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" className="text-center !text-2xl !font-bold tracking-[0.3em]" required />
        {problem}
        {note ? <Notice tone="ok">{note}</Notice> : null}
        <Submit busy={busy} disabled={code.length !== 6}>Crear mi cuenta</Submit>
        <div className="flex flex-wrap justify-between gap-x-4">
          <button type="button" disabled={busy} className={TEXT_BUTTON} onClick={() => run(async () => { const sent = await askCode(); setNote(sent?.sent === false ? 'El código anterior sigue sirviendo. Revisa tu correo.' : 'Te enviamos otro código.'); })}>Enviar otro código</button>
          <button type="button" disabled={busy} className={TEXT_BUTTON} onClick={() => { setCode(''); go('start'); }}>Corregir el correo</button>
        </div>
      </form>
    );
  } else if (invited) {
    form = (
      <form className={FORM} onSubmit={submitOn(async () => { await askCode(); setCode(''); setStep('code'); })}>
        <h2 className={HEADING}>Crea tu cuenta</h2>
        {referral && inviteOk ? <p className="text-en-soft">Un amigo te invitó a MatuEnglish. Crea tu cuenta con este enlace.</p> : null}
        {inviteBad ? <Notice>Ese enlace de invitación no es válido. Pide uno nuevo o únete a la lista de espera.</Notice> : null}
        <Field label="Nombre" name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Ana Gómez" maxLength={80} />
        {mailField}
        <div>
          <Field label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
          <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-x-3 gap-y-1.5 p-0 text-[15px]">
            {rules.map((rule) => (
              <li key={rule.id} className={`flex items-start gap-1.5 ${rule.ok ? 'font-bold text-en-ok' : 'text-en-soft'}`}>
                <Check size={17} strokeWidth={3} aria-hidden="true" className={`mt-0.5 shrink-0 ${rule.ok ? '' : 'opacity-35'}`} />{rule.label}
              </li>
            ))}
          </ul>
        </div>
        {problem}
        {error?.code === 'waitlist' ? <Button to={ENGLISH_WAITLIST} state={{ email: mail }} variant="outline" size="lg" className="w-full">Unirme a la lista</Button> : null}
        {error?.code === 'has_account' ? <Button to={ENGLISH_LOGIN} state={{ email: mail, from }} variant="outline" size="lg" className="w-full">Entrar con ese correo</Button> : null}
        {inviteBad ? <Button to={ENGLISH_WAITLIST} variant="outline" size="lg" className="w-full">Unirme a la lista</Button> : null}
        <Submit busy={busy} disabled={!mailReady || !rules.every((rule) => rule.ok) || Boolean(referral && !inviteOk)}>Enviar código</Submit>
      </form>
    );
  } else {
    form = (
      <form className={FORM} onSubmit={submitOn(async () => enter(await auth.signIn(mail, password, 'matuenglish')))}>
        <h2 className={HEADING}>Entra a tu cuenta</h2>
        {mailField}
        <div>
          <Field label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          <button type="button" className={`mt-2 ${TEXT_BUTTON}`} onClick={() => go('recover')}>Olvidé mi contraseña</button>
        </div>
        {problem}
        <Submit busy={busy} disabled={!mailReady || !password}>Entrar</Submit>
        <div className="border-t-2 border-en-raised pt-5">
          <p className="mb-3 text-center text-en-soft">¿Todavía no tienes cuenta?</p>
          <Button to={ENGLISH_WAITLIST} variant="outline" size="lg" className="w-full">Unirme a la lista de espera</Button>
        </div>
      </form>
    );
  }

  return (
    <EntryShell
      mood={busy ? 'think' : error ? 'sad' : 'wave'}
      bubble={invited ? 'Welcome!' : 'Hello again!'}
      title={invited
        ? <><span className="text-en-ok">Llegó</span><br />tu <span className="text-en-sun">turno</span></>
        : <><span className="text-en-sun">Hola</span><br /><span className="text-en-sky">otra vez</span></>}
      text={inviteOk && referral ? 'Tu amigo te abrió la puerta. Crea tu cuenta y empieza a practicar.' : invited ? 'Usa el mismo correo que dejaste en la lista de espera.' : 'Tu racha y tus lecciones están donde las dejaste.'}
      login={invited}
    >
      {invited ? <SeoHead path={ENGLISH_REGISTER} title="Crear cuenta" noindex /> : <SeoHead path={ENGLISH_LOGIN} />}
      {form}
    </EntryShell>
  );
}
