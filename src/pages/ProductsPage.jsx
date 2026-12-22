import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { APPS, appLoginPath, appRegisterPath, getApp, hasApp, parseAppId, parseAppsList } from '../lib/apps';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import BrandLogo from '../components/BrandLogo';
import SeoHead from '../components/seo/SeoHead';
import { SITE } from '../lib/site';
import '../styles/landing.css';

export default function ProductsPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const want = parseAppId(params.get('want') || '');
  const wanted = getApp(want);
  const logged = Boolean(auth.user?.id && auth.getToken());
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const ownedIds = useMemo(() => {
    const fromProfile = parseAppsList(auth.profile?.apps);
    if (fromProfile.length) return fromProfile;
    const fromState = parseAppsList(location.state?.apps);
    if (fromState.length) return fromState;
    return parseAppsList(params.get('have'));
  }, [auth.profile, location.state, params]);

  const owned = useMemo(
    () => APPS.filter((app) => ownedIds.includes(app.id)),
    [ownedIds]
  );

  const ranked = useMemo(() => {
    const mine = APPS.filter((app) => ownedIds.includes(app.id));
    const rest = APPS.filter((app) => !ownedIds.includes(app.id));
    return [...mine, ...rest];
  }, [ownedIds]);

  const activate = async (app) => {
    setError('');
    if (!logged) {
      navigate(appRegisterPath(app.id), {
        state: { from: `/productos?want=${app.id}` },
      });
      return;
    }
    if (hasApp(auth.profile, app.id)) {
      navigate(app.href);
      return;
    }
    setBusy(app.id);
    try {
      const json = await api('/api/me/apps', {
        token: auth.getToken(),
        method: 'POST',
        body: { app: app.id },
      });
      auth.setProfile((prev) =>
        prev ? { ...prev, apps: json.apps || [app.id] } : prev
      );
      navigate(app.href);
    } catch (err) {
      setError(err.message || 'No se pudo activar el producto');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="landing products-page min-h-dvh">
      <SeoHead
        title="Productos Matubyte"
        description="Activa Matu AI, EduCreator, MaGrook, MatuTrade o MatuEnglish con la misma cuenta. Sin registro extra."
        path="/productos"
      />
      <header className="relative z-20 flex items-center justify-between px-5 py-[17px] md:px-10">
        <Link to="/" className="link-underline">
          ← Inicio
        </Link>
        <Link
          to="/"
          className="display no-underline inline-flex items-center gap-2 text-[#f4ed36]"
          style={{ fontSize: 22, lineHeight: 1 }}
        >
          <BrandLogo size={28} decorative className="rounded-[6px] border-2 border-black" />
          Matubyte
        </Link>
        {logged ? (
          <button
            type="button"
            className="link-underline"
            onClick={() => auth.signOut({ redirectTo: '/productos' })}
          >
            Salir
          </button>
        ) : (
          <Link to={appLoginPath(want)} className="link-underline">
            Entrar
          </Link>
        )}
      </header>

      <section className="px-5 pb-16 pt-6 md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.65)]">
          Una cuenta · cinco productos
        </p>
        <h1 className="display m-0 max-w-[16ch] text-[clamp(40px,8vw,84px)] !leading-[0.84] text-[#f4ed36]">
          {owned.length
            ? `Ya tienes ${owned.map((app) => app.name).join(' y ')}.`
            : logged
              ? 'Activa el producto.'
              : params.get('want')
                ? 'Ya tienes cuenta.'
                : 'Cinco productos.'}
        </h1>
        <p className="mt-5 max-w-xl text-[16px] font-medium leading-snug text-[rgba(249,245,242,0.88)]">
          {owned.length
            ? `Esa es tu app ahora. Activa ${wanted.name} con la misma cuenta, sin registrarte otra vez.`
            : logged
              ? `Suscríbete a ${wanted.name} con la misma cuenta. No hay que crear otra.`
              : params.get('want')
                ? `Ese correo ya está en Matubyte. Entra y activa ${wanted.name} sin registrarte otra vez.`
                : 'Una cuenta Matubyte sirve para Matu AI, EduCreator, MaGrook y MatuTrade. Entra y activa el que quieras.'}
        </p>
        {error ? (
          <p className="mt-4 text-[14px] font-bold text-[#ffb4a8]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="products-grid">
          {ranked.map((app) => {
            const mine = ownedIds.includes(app.id);
            const highlight = app.id === want;
            return (
              <article
                key={app.id}
                className={`product-card${highlight ? ' is-want' : ''}${mine ? ' is-mine' : ''}`}
                style={{ background: app.color, color: app.ink }}
              >
                <p className="mono opacity-80">{mine ? 'La tienes' : app.tag}</p>
                <h2 className="display mt-3 text-[32px] leading-none">{app.name}</h2>
                <p className="mt-3 text-[15px] font-bold leading-snug">{app.blurb}</p>
                <p className="mt-auto pt-6 text-[13px] font-semibold opacity-80">{app.extra}</p>
                <button
                  type="button"
                  className="product-cta"
                  disabled={busy === app.id}
                  onClick={() => activate(app)}
                >
                  {busy === app.id
                    ? 'Activando…'
                    : mine
                      ? `Abrir ${app.name}`
                      : logged
                        ? 'Suscribirme'
                        : 'Entrar y suscribirme'}
                </button>
              </article>
            );
          })}
        </div>
        <p className="mono mt-10 text-[rgba(249,245,242,0.5)]">
          Powered by {SITE.companyShort} · {SITE.companyName}
        </p>
      </section>
    </div>
  );
}
