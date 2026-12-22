import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useId, useState } from 'react';
import { useAuth } from '../lib/auth';
import { ConfettiBit } from '../components/BrandMascot';
import BrandLogo from '../components/BrandLogo';
import SeoHead from '../components/seo/SeoHead';
import { SITE } from '../lib/site';
import { getApp, hasApp, parseAppId, readApps } from '../lib/apps';
import './english/english.css';
import {
  MAGROOK_LANDING,
  MAGROOK_LOGIN,
  MAGROOK_REGISTER,
  isMagrookPath,
  magrookAfterAuth,
} from '../lib/magrookPaths';
import {
  MATUTRADE_LANDING,
  MATUTRADE_LOGIN,
  MATUTRADE_REGISTER,
  isMatuTradePath,
  matutradeAfterAuth,
} from '../lib/matutradePaths';
import {
  ENGLISH_LANDING,
  ENGLISH_LOGIN,
  ENGLISH_REGISTER,
  englishAfterAuth,
  isEnglishPath,
} from '../lib/englishPaths';
import {
  EDU_LANDING,
  EDU_LOGIN,
  EDU_REGISTER,
  eduAfterAuth,
  isEduPath,
} from '../lib/eduPaths';
import '../styles/landing.css';

const PASS_LETTER = /[A-Za-zÁÉÍÓÚÜáéíóúüñÑ]/;
const PASS_DIGIT = /\d/;
const PASS_SYMBOL = /[^A-Za-zÁÉÍÓÚÜáéíóúüñÑ0-9\s]/;

function passwordChecks(value) {
  const password = String(value || '');
  return [
    { id: 'len', label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { id: 'letter', label: 'Una letra', ok: PASS_LETTER.test(password) },
    { id: 'digit', label: 'Un número', ok: PASS_DIGIT.test(password) },
    { id: 'symbol', label: 'Un símbolo (!@#…)', ok: PASS_SYMBOL.test(password) },
  ];
}

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 3l18 18M10.5 10.6a2.5 2.5 0 0 0 3 3M9.9 5.2A10.4 10.4 0 0 1 12 5c5.2 0 8.8 4.1 10 7-0.4 1-1.2 2.4-2.5 3.7M6.1 6.1C4.2 7.5 2.9 9.3 2 12c1.2 2.9 4.8 7 10 7 1.5 0 2.9-.3 4.1-.9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function AuthForm({ mode = 'login', app = 'matu' }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState('');
  const [recoverError, setRecoverError] = useState('');
  const [recoverBusy, setRecoverBusy] = useState(false);
  const [recoverSent, setRecoverSent] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [activate, setActivate] = useState(false);
  const recoverTitleId = useId();

  const isRegister = mode === 'register';
  const queryFrom = new URLSearchParams(location.search).get('from');
  const authApp = parseAppId(app);
  const homeDefault =
    authApp === 'matutrade'
      ? '/matutrade/radar'
      : authApp === 'magrook'
        ? '/magrook/tablero'
        : authApp === 'matuenglish'
          ? '/matuenglish/hoy'
          : authApp === 'edu'
            ? '/edu'
            : '/c/new';
  const from = location.state?.from || queryFrom || homeDefault;
  const trade = authApp === 'matutrade' || isMatuTradePath(from);
  const magrook = authApp === 'magrook' || (!trade && isMagrookPath(from));
  const english = authApp === 'matuenglish' || (!trade && !magrook && isEnglishPath(from));
  const edu = authApp === 'edu' || (!trade && !magrook && !english && isEduPath(from));
  const homeTo = trade ? MATUTRADE_LANDING : magrook ? MAGROOK_LANDING : english ? ENGLISH_LANDING : edu ? EDU_LANDING : '/';
  const otherTo = trade
    ? isRegister
      ? MATUTRADE_LOGIN
      : MATUTRADE_REGISTER
    : magrook
      ? isRegister
        ? MAGROOK_LOGIN
        : MAGROOK_REGISTER
      : english
        ? isRegister
          ? ENGLISH_LOGIN
          : ENGLISH_REGISTER
        : edu
          ? isRegister
            ? EDU_LOGIN
            : EDU_REGISTER
          : isRegister
            ? '/login'
            : '/register';
  const branded = trade || magrook || english;
  const appName = getApp(authApp).name;
  const passRules = passwordChecks(password);
  const passwordReady = passRules.every((rule) => rule.ok);
  const emailReady = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmitRegister = activate
    ? emailReady && password.length > 0
    : codeSent
      ? code.replace(/\D/g, '').length === 6
      : emailReady && passwordReady;
  const canSubmitLogin = emailReady && password.length > 0;
  const canSubmit = !busy && (isRegister ? canSubmitRegister : canSubmitLogin);

  const closeRecover = () => {
    if (recoverBusy) return;
    setRecoverOpen(false);
    setRecoverError('');
    setRecoverSent(false);
  };

  const openRecover = () => {
    setRecoverEmail(email.trim());
    setRecoverError('');
    setRecoverSent(false);
    setRecoverOpen(true);
  };

  const submitRecover = async (e) => {
    e.preventDefault();
    setRecoverError('');
    setRecoverBusy(true);
    try {
      await auth.requestPasswordReset(recoverEmail);
      setRecoverSent(true);
    } catch (err) {
      setRecoverError(err.message || 'No pudimos enviar el enlace');
    } finally {
      setRecoverBusy(false);
    }
  };

  const afterAuth = () => {
    if (trade) return matutradeAfterAuth(from);
    if (magrook) return magrookAfterAuth(from);
    if (english) return englishAfterAuth(from);
    if (edu) return eduAfterAuth(from);
    const safeFrom =
      typeof from === 'string' &&
      (from.startsWith('/c') ||
        from.startsWith('/p') ||
        from.startsWith('/explore') ||
        from.startsWith('/settings') ||
        from.startsWith('/usage') ||
        from.startsWith('/library') ||
        from.startsWith('/search'))
        ? from
        : '/c/new';
    return safeFrom;
  };

  useEffect(() => {
    if (auth.loading || !auth.user?.id || !auth.getToken()) return;
    const apps = readApps(auth.profile);
    if (!Array.isArray(apps)) return;
    // Central ecosystem accounts may enter connected apps; app grants are
    // handled during registration rather than as login-time restrictions.
    navigate(afterAuth(), { replace: true });
  }, [auth.loading, auth.user, auth.profile, authApp, from, isRegister, navigate, otherTo]);

  useEffect(() => {
    if (!recoverOpen) return undefined;
    const onKey = (ev) => {
      if (ev.key === 'Escape' && !recoverBusy) {
        setRecoverOpen(false);
        setRecoverError('');
        setRecoverSent(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [recoverOpen, recoverBusy]);

  const submit = async (e) => {
    e.preventDefault();
    if (isRegister && !codeSent && !passwordReady) return;
    if (isRegister && codeSent && code.replace(/\D/g, '').length !== 6) return;
    if (!isRegister && (!emailReady || !password)) return;
    setError('');
    setBusy(true);
    try {
      let result;
      if (isRegister && activate) {
        result = await auth.activateApp(email.trim(), password, authApp);
      } else if (isRegister && !codeSent) {
        await auth.requestSignupCode(
          email.trim(),
          password,
          name.trim() || email.split('@')[0],
          authApp
        );
        setCode('');
        setCodeSent(true);
        return;
      } else if (isRegister) {
        result = await auth.confirmSignup(email.trim(), code, password);
      } else {
        result = await auth.signIn(email.trim(), password, authApp);
      }
      if (!result?.session?.access_token || !result?.user?.id) {
        throw new Error(
          isRegister
            ? 'No se pudo crear la cuenta'
            : 'Correo o contraseña incorrectos'
        );
      }
      navigate(afterAuth(), { replace: true });
    } catch (err) {
      if (isRegister && err.code === 'has_account') {
        setActivate(true);
        setCodeSent(false);
        setError(
          `Ese correo ya tiene cuenta Matubyte. Escribe la misma contraseña para activar ${appName}. No se crea otra cuenta.`
        );
        return;
      }
      if (!isRegister && err.code === 'app_required') {
        setError(
          `${err.message} Entra a registro de ${appName} y actívala con este correo.`
        );
        return;
      }
      setError(err.message || 'Algo salió mal');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`landing fp auth-page flex min-h-dvh flex-col${trade ? ' mt-auth' : ''}${magrook ? ' mg-auth' : ''}${english ? ' en-auth' : ''}${edu ? ' edu-auth' : ''}`}
    >
      <SeoHead
        title={isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
        brand={trade ? 'MatuTrade' : magrook ? 'MaGrook' : english ? 'MatuEnglish' : edu ? 'EduCreator' : undefined}
        description={
          trade
            ? isRegister
              ? `Crea tu cuenta de ${SITE.companyShort} y entra a MatuTrade, el software de lectura de mercados.`
              : `Entra a MatuTrade con tu cuenta de ${SITE.companyShort}. Mesa, sesgo y porcentaje.`
            : magrook
            ? isRegister
              ? `Crea tu cuenta de ${SITE.companyShort} y entra a MaGrook, el software de pronósticos deportivos.`
              : `Entra a MaGrook con tu cuenta de ${SITE.companyShort}. Tablero, pick y porcentaje.`
            : english
            ? isRegister
              ? `Crea tu cuenta de ${SITE.companyShort} y entra a MatuEnglish para aprender inglés.`
              : `Entra a MatuEnglish con tu cuenta de ${SITE.companyShort}. Nivel, lecciones y práctica oral.`
            : edu
              ? isRegister
                ? `Crea tu cuenta de ${SITE.companyShort} y entra a EduCreator: cursos con IA, aula y certificado.`
                : `Entra a EduCreator con tu cuenta de ${SITE.companyShort}. Crea cursos, estudia y certifícate.`
              : isRegister
                ? `Crea tu cuenta gratis en Matu AI, el chat de ${SITE.companyShort} con modelos propios.`
                : `Entra a Matu AI, el chat de ${SITE.companyShort} con modelos propios para negocio, diseño y agentes.`
        }
        path={isRegister ? (authApp === 'matu' ? '/register' : `/${authApp === 'edu' ? 'educreator' : authApp === 'matuenglish' ? 'matuenglish' : authApp}/registro`) : (authApp === 'matu' ? '/login' : `/${authApp === 'edu' ? 'educreator' : authApp}/login`)}
      />
      <header className="relative z-20 flex shrink-0 items-center justify-between px-5 py-[17px] md:px-10">
        <Link to={homeTo} className="link-underline">
          {trade ? '← MatuTrade' : magrook ? '← MaGrook' : english ? '← MatuEnglish' : edu ? '← EduCreator' : '← Inicio'}
        </Link>
        <Link
          to={homeTo}
          className="display no-underline inline-flex items-center gap-2"
          style={{
            background: '#000',
            color: trade ? '#7dcea0' : magrook ? '#ff5a1f' : english ? '#ffb703' : edu ? '#fff82c' : '#fff',
            fontSize: 14,
            letterSpacing: '0.06em',
            padding: '6px 12px 6px 6px',
            borderRadius: 4,
            lineHeight: 1,
          }}
        >
          <BrandLogo
            size={28}
            decorative
            className="rounded-[3px] border border-white/20"
          />
          {trade ? 'MatuTrade' : magrook ? 'MaGrook' : english ? 'MatuEnglish' : edu ? 'EduCreator' : 'Matu AI'}
        </Link>
        <Link to={otherTo} state={{ from }} className="link-underline">
          {isRegister ? 'Login' : 'Registro'}
        </Link>
      </header>

      <div className="auth-grid relative mx-auto grid w-full max-w-[1200px] flex-1 gap-8 px-5 pb-16 pt-4 md:grid-cols-2 md:gap-12 md:px-10 md:pb-20 lg:gap-16">
        <ConfettiBit
          className="anim-float absolute left-[4%] top-[8%] hidden sm:block"
          fill={trade ? '#1f7a4d' : magrook ? '#ff5a1f' : edu ? '#fff82c' : '#f8c1ba'}
        />
        <ConfettiBit
          className="anim-float absolute bottom-[12%] left-[28%] hidden md:block"
          fill={edu ? '#8485bd' : '#f4ed36'}
        />
        <ConfettiBit
          className="anim-float absolute right-[8%] top-[18%] hidden lg:block"
          fill={trade ? '#e4c15a' : magrook ? '#8584bd' : edu ? '#fff82c' : '#b5c995'}
        />

        <div className="relative z-10 flex flex-col items-center text-center md:items-start md:text-left">
          {trade ? (
            <p className="mt-auth-mark anim-bob mb-5 hidden sm:flex">
              Lee el mercado
            </p>
          ) : magrook ? (
            <p className="mg-auth-mark anim-bob mb-5 hidden sm:flex">
              Lee el partido
            </p>
          ) : edu ? (
            <p className="edu-auth-mark anim-bob mb-5 hidden sm:flex">
              Crea tu curso
            </p>
          ) : english ? (
            <p className="en-auth-mark anim-bob mb-5 hidden sm:flex">
              Habla de verdad
            </p>
          ) : (
            <BrandLogo
              decorative
              className="anim-bob mb-4 hidden h-28 w-28 sm:block md:mb-5 md:h-40 md:w-40 lg:h-48 lg:w-48"
            />
          )}

          <p
            className="mono anim-rise mb-3 md:mb-4"
            style={{ color: 'rgba(249,245,242,0.85)' }}
          >
            {trade
              ? isRegister
                ? 'MatuTrade · Matubyte'
                : 'Bienvenido de nuevo'
              : magrook
              ? isRegister
                ? 'MaGrook · Matubyte'
                : 'Bienvenido de nuevo'
              : edu
                ? isRegister
                  ? 'EduCreator · Matubyte'
                  : 'Bienvenido de nuevo'
              : english
                ? isRegister
                  ? 'MatuEnglish · Matubyte'
                  : 'Bienvenido de nuevo'
                : isRegister
                  ? 'Crea tu espacio'
                  : 'Bienvenido de nuevo'}
          </p>

          <h1
            className="display anim-rise anim-rise-delay-1"
            style={{
              color: trade
                ? '#7dcea0'
                : magrook
                ? '#ff5a1f'
                : edu
                  ? '#fff82c'
                : english
                  ? '#ffb703'
                  : 'var(--color-hi-vis-yellow)',
              fontSize: 'clamp(40px, 11vw, 110px)',
              lineHeight: 0.85,
            }}
          >
            {trade ? (
              isRegister ? (
                <>
                  Lee.
                  <br />
                  El mercado.
                </>
              ) : (
                <>
                  Lee.
                  <br />
                  Otra vez.
                </>
              )
            ) : magrook ? (
              isRegister ? (
                <>
                  Lee.
                  <br />
                  El partido.
                </>
              ) : (
                <>
                  Lee.
                  <br />
                  Otra vez.
                </>
              )
            ) : edu ? (
              isRegister ? (
                <>
                  Crea.
                  <br />
                  Tu curso.
                </>
              ) : (
                <>
                  Hola.
                  <br />
                  Aula.
                </>
              )
            ) : english ? (
              isRegister ? (
                <>
                  Habla.
                  <br />
                  De verdad.
                </>
              ) : (
                <>
                  Hola.
                  <br />
                  Otra vez.
                </>
              )
            ) : isRegister ? (
              <>
                Entra.
                <br />
                Crece.
              </>
            ) : (
              <>
                Hola.
                <br />
                Otra vez.
              </>
            )}
          </h1>

          <p
            className="anim-rise anim-rise-delay-2 mt-5 max-w-sm text-[15px] font-medium leading-snug md:mt-6 md:text-[16px]"
            style={{ color: 'rgba(249,245,242,0.88)' }}
          >
            {trade
              ? isRegister
                ? 'Una cuenta de Matubyte. Entras a la mesa, generas el sesgo y conversas el instrumento.'
                : 'Misma cuenta de Matubyte. La mesa de MatuTrade te espera con el mercado del día.'
              : magrook
              ? isRegister
                ? 'Una cuenta de Matubyte. Entras al tablero, generas el pick y conversas el partido.'
                : 'Misma cuenta de Matubyte. El tablero de MaGrook te espera con los partidos del día.'
              : edu
                ? isRegister
                  ? 'Una cuenta de Matubyte para EduCreator. Pides el tema, armas el curso y sales con certificado.'
                  : 'Misma cuenta de Matubyte. Entras al aula de EduCreator, no al chat de Matu AI.'
              : english
                ? isRegister
                  ? 'Una cuenta de Matubyte para MatuEnglish. Prueba de nivel, lección corta y práctica oral. Si ya tienes cuenta, activas esta app sin registrarte otra vez.'
                  : 'Misma cuenta de Matubyte. Entras a MatuEnglish, no al chat de Matu AI.'
                : isRegister
                  ? 'Abre tu cuenta gratis y empieza a chatear con los modelos Matu.'
                  : 'Tus chats, proyectos y modelos siguen aquí. Retómalos cuando quieras.'}
          </p>

          <p
            className="mono mt-6 hidden md:mt-8 md:block"
            style={{ color: 'rgba(249,245,242,0.55)' }}
          >
            MatByte S.A.S. · Colombia
          </p>
        </div>

        <div className="relative z-10 flex w-full justify-center md:justify-end">
          <form
            className="card card-bone anim-rise anim-rise-delay-2 w-full max-w-[420px] border-[2.5px] border-black shadow-[4px_4px_0_#000]"
            onSubmit={submit}
          >
            <p className="mono mb-5" style={{ color: 'rgba(26,26,26,0.55)' }}>
              {isRegister
                ? activate
                  ? `Activar ${appName}`
                  : codeSent
                    ? 'Verifica tu correo'
                    : 'Crear cuenta'
                : 'Iniciar sesión'}
            </p>

            <div className="flex flex-col gap-3.5">
              {isRegister && codeSent ? (
                <>
                  <p className="text-[15px] font-medium leading-snug">
                    Te enviamos un código de 6 dígitos a{' '}
                    <strong>{email.trim()}</strong>. La cuenta se crea cuando lo
                    confirmas.
                  </p>
                  <label className="flex flex-col gap-1.5">
                    <span className="mono" style={{ color: 'rgba(26,26,26,0.65)' }}>
                      Código
                    </span>
                    <input
                      value={code}
                      onChange={(e) =>
                        setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="000000"
                      className="fp-input text-center text-[24px] font-bold tracking-[0.35em]"
                      required
                      minLength={6}
                      maxLength={6}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      className="text-[14px] font-medium underline underline-offset-2"
                      disabled={busy}
                      onClick={async () => {
                        setError('');
                        setBusy(true);
                        try {
                          const json = await auth.requestSignupCode(
                            email.trim(),
                            password,
                            name.trim() || email.split('@')[0],
                            authApp
                          );
                          if (json && json.sent === false) {
                            setError('El código anterior sigue vigente. Revisa tu bandeja.');
                          }
                        } catch (err) {
                          setError(err.message || 'No se pudo reenviar');
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Reenviar código
                    </button>
                    <button
                      type="button"
                      className="text-[14px] font-medium underline underline-offset-2"
                      onClick={() => {
                        setCodeSent(false);
                        setCode('');
                        setError('');
                      }}
                    >
                      Corregir correo
                    </button>
                  </div>
                </>
              ) : null}
              {isRegister && !codeSent && !activate && (
                <label className="flex flex-col gap-1.5">
                  <span
                    className="mono"
                    style={{ color: 'rgba(26,26,26,0.65)' }}
                  >
                    Nombre
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Tu nombre"
                    className="fp-input"
                  />
                </label>
              )}
              {!codeSent && (
              <label className="flex flex-col gap-1.5">
                <span className="mono" style={{ color: 'rgba(26,26,26,0.65)' }}>
                  Correo
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="tu@empresa.com"
                  className="fp-input"
                />
              </label>
              )}
              {!codeSent && (
              <div className="flex flex-col gap-1.5">
                <span className="mono" style={{ color: 'rgba(26,26,26,0.65)' }}>
                  Contraseña
                </span>
                <div className="auth-pass-wrap relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      isRegister ? 'new-password' : 'current-password'
                    }
                    placeholder="••••••••"
                    className="fp-input auth-pass-input w-full"
                    aria-describedby={isRegister ? 'auth-pass-rules' : undefined}
                  />
                  <button
                    type="button"
                    className="auth-pass-eye"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    aria-pressed={showPassword}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                {isRegister && !activate ? (
                  <ul
                    id="auth-pass-rules"
                    className="auth-pass-rules"
                    aria-live="polite"
                  >
                    {passRules.map((rule) => (
                      <li
                        key={rule.id}
                        className={rule.ok ? 'is-ok' : password ? 'is-bad' : ''}
                      >
                        <span aria-hidden="true">{rule.ok ? '✓' : '•'}</span>
                        {rule.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              )}

              {!isRegister && (
                <div className="-mt-1 flex justify-end">
                  <button
                    type="button"
                    className="py-1 text-[14px] font-medium underline underline-offset-2"
                    style={{ color: 'var(--color-ink-black)' }}
                    onClick={openRecover}
                  >
                    ¿Olvidaste la clave?
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="btn-pill cta-label mt-1 w-full"
                disabled={!canSubmit}
                style={{
                  opacity: canSubmit ? 1 : 0.45,
                  cursor: busy ? 'wait' : canSubmit ? 'pointer' : 'not-allowed',
                }}
              >
                {busy
                  ? 'Un momento…'
                  : isRegister
                    ? codeSent
                      ? 'Verificar y crear cuenta'
                      : 'Enviar código'
                    : activate
                      ? `Activar ${appName}`
                    : trade
                      ? 'Entrar a MatuTrade'
                    : magrook
                      ? 'Entrar a MaGrook'
                    : english
                      ? 'Entrar a MatuEnglish'
                      : edu
                        ? 'Entrar a EduCreator'
                        : 'Entrar al chat'}
              </button>
            </div>

            <p
              className="mt-5 text-center text-[14px] font-medium"
              style={{ color: 'rgba(26,26,26,0.75)' }}
            >
              {isRegister ? (
                <>
                  ¿Ya tienes cuenta?{' '}
                  <Link
                    to={trade ? MATUTRADE_LOGIN : magrook ? MAGROOK_LOGIN : english ? ENGLISH_LOGIN : edu ? EDU_LOGIN : '/login'}
                    state={{ from }}
                    className="underline underline-offset-2"
                    style={{ color: 'var(--color-ink-black)' }}
                  >
                    Inicia sesión
                  </Link>
                </>
              ) : (
                <>
                  ¿Eres nuevo?{' '}
                  <Link
                    to={
                      trade
                        ? MATUTRADE_REGISTER
                      : magrook
                        ? MAGROOK_REGISTER
                      : english
                        ? ENGLISH_REGISTER
                        : edu
                          ? EDU_REGISTER
                          : '/register'
                    }
                    state={{ from }}
                    className="underline underline-offset-2"
                    style={{ color: 'var(--color-ink-black)' }}
                  >
                    Crea una cuenta
                  </Link>
                </>
              )}
            </p>
          </form>
        </div>
      </div>

      {recoverOpen ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby={recoverTitleId}
          onClick={closeRecover}
        >
          <div
            className="w-full max-w-md rounded-[8px] border-[2.5px] border-black bg-[#f9f5f2] p-5 text-[#1a1a1a] shadow-[6px_6px_0_#000]"
            onClick={(ev) => ev.stopPropagation()}
          >
            <p className="mono text-[11px] opacity-55">Recuperar contraseña</p>
            <h2
              id={recoverTitleId}
              className="display mt-2 text-[28px] leading-none"
            >
              {recoverSent ? 'Revisa tu correo' : '¿Olvidaste la clave?'}
            </h2>

            {recoverSent ? (
              <>
                <p className="mt-3 text-[15px] font-medium leading-snug">
                  Si hay una cuenta con ese correo, te enviamos un enlace para
                  elegir una clave nueva. Ábrelo desde tu bandeja.
                </p>
                <button
                  type="button"
                  className={`btn-pill cta-label mt-5 w-full${branded ? '' : ' !bg-[#f4ed36] !text-black'}`}
                  onClick={closeRecover}
                >
                  Entendido
                </button>
              </>
            ) : (
              <form className="mt-4 flex flex-col gap-3.5" onSubmit={submitRecover}>
                <p className="text-[15px] font-medium leading-snug">
                  Escribe el correo de tu cuenta. Te enviaremos un enlace para
                  restablecer la clave.
                </p>
                <label className="flex flex-col gap-1.5">
                  <span className="mono" style={{ color: 'rgba(26,26,26,0.65)' }}>
                    Correo
                  </span>
                  <input
                    type="email"
                    required
                    value={recoverEmail}
                    onChange={(ev) => setRecoverEmail(ev.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="tu@empresa.com"
                    className="fp-input"
                    autoFocus
                  />
                </label>
                {recoverError ? (
                  <p className="text-[14px] font-medium leading-snug text-[#c94245]" role="alert">
                    {recoverError}
                  </p>
                ) : null}
                <button
                  type="submit"
                  className={`btn-pill cta-label mt-1 w-full${branded ? '' : ' !bg-[#f4ed36] !text-black'}`}
                  disabled={recoverBusy}
                  style={{
                    opacity: recoverBusy ? 0.7 : 1,
                    cursor: recoverBusy ? 'wait' : 'pointer',
                  }}
                >
                  {recoverBusy ? 'Enviando…' : 'Enviar enlace'}
                </button>
                <button
                  type="button"
                  className="text-center text-[14px] font-medium underline underline-offset-2"
                  style={{ color: 'var(--color-ink-black)' }}
                  onClick={closeRecover}
                  disabled={recoverBusy}
                >
                  Volver al inicio de sesión
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="auth-error-title"
          onClick={() => setError('')}
        >
          <div
            className="w-full max-w-md rounded-[8px] border-[2.5px] border-black bg-[#f9f5f2] p-5 text-[#1a1a1a] shadow-[6px_6px_0_#000]"
            onClick={(ev) => ev.stopPropagation()}
          >
            <p className="mono text-[11px] opacity-55">
              {isRegister ? 'Registro' : 'Inicio de sesión'}
            </p>
            <h2
              id="auth-error-title"
              className="display mt-2 text-[28px] leading-none"
            >
              No pudimos entrar
            </h2>
            <p className="mt-3 text-[15px] font-medium leading-snug">{error}</p>
            <p className="mt-2 text-[13px] opacity-70">
              {/SMTP|Zoho|correo de la app|enviar el código|enviar el correo|servidor no respondió/i.test(
                error
              )
                ? 'No es tu contraseña: falló el envío del correo desde el servidor. Revisa SMTP_PASS o espera un momento.'
                : isRegister
                  ? 'Revisa el correo o prueba con otro.'
                  : 'Si aún no tienes cuenta, regístrate primero. Si ya la tienes, revisa correo y contraseña.'}
            </p>
            <button
              type="button"
              className={`btn-pill cta-label mt-5 w-full${branded ? '' : ' !bg-[#f4ed36] !text-black'}`}
              onClick={() => setError('')}
            >
              Entendido
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
