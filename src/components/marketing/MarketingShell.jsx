import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../lib/auth';
import BrandLogo from '../BrandLogo';
import { SITE } from '../../lib/site';
import {
  MAGROOK_LOGIN,
  MAGROOK_REGISTER,
  MAGROOK_TABLERO,
} from '../../lib/magrookPaths';
import {
  MATUTRADE_LOGIN,
  MATUTRADE_MESA,
  MATUTRADE_REGISTER,
} from '../../lib/matutradePaths';
import {
  ENGLISH_HOY,
  ENGLISH_LOGIN,
  ENGLISH_REGISTER,
} from '../../lib/englishPaths';
import { hasApp } from '../../lib/apps';
import {
  EDU_HOME,
  EDU_LANDING,
  EDU_LOGIN,
  EDU_REGISTER,
  eduAbsoluteUrl,
} from '../../lib/eduPaths';
import '../../styles/landing.css';

export function MarketingHeader({ onContact, variant }) {
  const auth = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const edu = variant === 'edu';
  const magrook = variant === 'magrook';
  const trade = variant === 'matutrade';
  const english = variant === 'matuenglish';
  const branded = edu || magrook || trade || english;
  const loginTo = auth.user ? '/c/new' : '/login';
  const tradeIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'matutrade')));
  const magrookIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'magrook')));
  const englishIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'matuenglish')));
  const eduIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'edu')));
  const startTo = trade
    ? tradeIn
      ? MATUTRADE_MESA
      : MATUTRADE_REGISTER
    : magrook
      ? magrookIn
        ? MAGROOK_TABLERO
        : MAGROOK_REGISTER
      : english
        ? englishIn
          ? ENGLISH_HOY
          : ENGLISH_REGISTER
        : edu
          ? eduIn
            ? EDU_HOME
            : EDU_REGISTER
          : auth.user
            ? '/c/new'
            : '/register';
  const startState = !auth.user && trade
    ? { from: MATUTRADE_MESA }
    : !auth.user && magrook
      ? { from: MAGROOK_TABLERO }
      : !auth.user && english
        ? { from: ENGLISH_HOY }
        : undefined;
  const item = branded ? 'edu-nav-link hidden sm:inline' : 'link-underline hidden sm:inline';
  const brandTo = trade ? '/matutrade' : magrook ? '/magrook' : english ? '/matuenglish' : edu ? EDU_LANDING : '/';
  const brandName = trade ? 'MatuTrade' : magrook ? 'MaGrook' : english ? 'MatuEnglish' : edu ? 'EduCreator' : 'Matu AI';
  const contactClass = branded ? 'edu-nav-link hidden md:inline' : 'link-underline hidden md:inline';
  const eduOpenHref = eduAbsoluteUrl(EDU_LANDING);
  const accent = trade ? '#7dcea0' : magrook ? '#ff5a1f' : english ? '#ffb703' : 'var(--color-hi-vis-yellow)';

  return (
    <header className={`mkt-header relative z-20 flex items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-[17px] md:px-10${branded ? ' min-[980px]:h-[68px] min-[980px]:py-0' : ''}`}>
      <Link
        to={brandTo}
        className="display no-underline inline-flex min-w-0 shrink items-center gap-2 sm:gap-2.5"
        style={{
          color: accent,
          fontSize: 'clamp(17px, 4.2vw, 28px)',
          lineHeight: 1,
        }}
      >
        <BrandLogo
          size={28}
          decorative
          className="shrink-0 rounded-[6px] border-2 border-black shadow-[2px_2px_0_#000] sm:h-[34px] sm:w-[34px]"
        />
        <span className={trade ? 'mt-brand-name' : 'truncate'}>{brandName}</span>
      </Link>

      <nav className="mkt-header__nav flex shrink-0 items-center gap-2.5 sm:gap-4 md:gap-5">
        {trade ? (
          <>
            <a href="#como" className={item}>
              Cómo funciona
            </a>
            <a href="#mesa" className={item}>
              Mercados
            </a>
            <a href="#aprender" className={item}>
              Aprender
            </a>
            <a href="#precios" className={item}>
              Precios
            </a>
            <a href="#faq" className={item}>
              Ayuda
            </a>
          </>
        ) : magrook ? (
          <>
            <a href="#liga" className={item}>
              Deportes
            </a>
            <a href="#como" className={item}>
              Cómo lee
            </a>
            <a href="#faq" className={item}>
              Preguntas
            </a>
          </>
        ) : english ? (
          <>
            <a href="#como" className={item}>
              Cómo funciona
            </a>
            <a href="#aprender" className={item}>
              Qué aprendes
            </a>
            <a href="#hablar" className={item}>
              Qué hablas
            </a>
            <a href="#faq" className={item}>
              Preguntas
            </a>
          </>
        ) : (
          <>
            <a
              href={`https://${SITE.domain}`}
              className="mono no-underline hidden lg:inline"
              style={{ color: 'rgba(249,245,242,0.75)' }}
              target="_blank"
              rel="noreferrer"
            >
              {SITE.domain}
            </a>
            {edu ? (
              <Link to={EDU_LANDING} className={`${item} is-on`}>
                EduCreator
              </Link>
            ) : (
              <a
                href={eduOpenHref}
                target="_blank"
                rel="noopener noreferrer"
                className={item}
              >
                EduCreator
              </a>
            )}
            <Link to="/magrook" className={item}>
              MaGrook
            </Link>
            <Link to="/matutrade" className={item}>
              MatuTrade
            </Link>
            <Link to="/matuenglish" className={item}>
              MatuEnglish
            </Link>
            <Link to="/modelos" className={item}>
              Modelos
            </Link>
            <Link to="/precios" className={item}>
              Precios
            </Link>
          </>
        )}
        {onContact ? (
          <button type="button" className={contactClass} onClick={onContact}>
            Contacto
          </button>
        ) : (
          <Link to="/contacto" className={contactClass}>
            Contacto
          </Link>
        )}
        {branded ? (
          english && !englishIn ? (
            <Link to={ENGLISH_LOGIN} className={`${item} !inline`}>
              Entrar
            </Link>
          ) : trade && !tradeIn ? (
            <Link to={MATUTRADE_LOGIN} className={`${item} !inline`}>
              Entrar
            </Link>
          ) : magrook && !magrookIn ? (
            <Link to={MAGROOK_LOGIN} className={`${item} !inline`}>
              Entrar
            </Link>
          ) : edu && !eduIn ? (
            <Link to={EDU_LOGIN} className={`${item} !inline`}>
              Entrar
            </Link>
          ) : null
        ) : (
          <Link
            to={loginTo}
            className="link-underline whitespace-nowrap !text-[11px] sm:!text-[12px]"
          >
            {auth.user ? 'Chat' : 'Entrar'}
          </Link>
        )}
        <Link
          to={startTo}
          state={startState}
          className={
            branded
              ? 'edu-start cta-label mkt-header__cta whitespace-nowrap'
              : 'btn-pill cta-label mkt-header__cta whitespace-nowrap !px-3.5 !py-2 !text-[12px] sm:!px-4 sm:!py-2.5 sm:!text-[13px]'
          }
        >
          {trade
            ? tradeIn
              ? 'Mesa'
              : 'Empezar'
            : magrook
              ? magrookIn
                ? 'Tablero'
                : 'Empezar'
              : english
                ? englishIn
                  ? 'Hoy'
                  : 'Empezar'
                : edu
                ? eduIn
                  ? 'Abrir'
                  : 'Empezar'
                : auth.user
                  ? 'Espacio'
                  : 'Empezar'}
          {branded ? <span aria-hidden="true">→</span> : null}
        </Link>
        {trade ? (
          <button
            type="button"
            className="mt-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mt-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Cerrar' : 'Menú'}
          </button>
        ) : null}
      </nav>
      {trade && menuOpen ? (
        <div className="mt-menu-panel" id="mt-menu">
          <a href="#como" onClick={() => setMenuOpen(false)}>
            Cómo funciona
          </a>
          <a href="#mesa" onClick={() => setMenuOpen(false)}>
            Mercados
          </a>
          <a href="#aprender" onClick={() => setMenuOpen(false)}>
            Aprender
          </a>
          <a href="#precios" onClick={() => setMenuOpen(false)}>
            Precios
          </a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>
            Ayuda
          </a>
          {onContact ? (
            <button type="button" onClick={() => { setMenuOpen(false); onContact(); }}>
              Contacto
            </button>
          ) : (
            <Link to="/contacto" onClick={() => setMenuOpen(false)}>
              Contacto
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}

export function MarketingFooter({ variant } = {}) {
  const year = new Date().getFullYear();
  const magrook = variant === 'magrook';
  const trade = variant === 'matutrade';
  const english = variant === 'matuenglish';
  const edu = variant === 'edu';
  const accent = trade ? '#7dcea0' : magrook ? '#ff5a1f' : english ? '#ffb703' : 'var(--color-hi-vis-yellow)';
  return (
    <footer
      className="mt-10 px-4 py-12 sm:px-5 md:px-10 md:py-10"
      style={{ background: trade ? '#07110d' : magrook ? '#141414' : english ? '#0b1624' : edu ? '#5f608f' : '#375027' }}
    >
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo
              size={40}
              decorative
              className="rounded-[6px] border-2 border-black shadow-[3px_3px_0_#000]"
            />
            <div
              className="display"
              style={{
                color: accent,
                fontSize: 26,
                lineHeight: 1.1,
              }}
            >
              {trade ? 'MatuTrade' : magrook ? 'MaGrook' : english ? 'MatuEnglish' : 'Matu AI'}
            </div>
          </div>
          <p
            className="mt-4 max-w-xs text-[14px] leading-relaxed sm:mt-3 sm:leading-snug"
            style={{ color: 'rgba(249,245,242,0.85)' }}
          >
            {trade ? (
              <>
                Análisis y educación de mercados de <strong>{SITE.companyShort}</strong>. Opera con criterio, no con corazonadas.
                El trading puede hacer perder el capital. MatuTrade no es un broker.
              </>
            ) : magrook ? (
              <>
                Software de pronósticos de <strong>{SITE.companyShort}</strong>. Tablero, pick y
                porcentaje. Sin vender certeza.
              </>
            ) : english ? (
              <>
                App de inglés de <strong>{SITE.companyShort}</strong>. Prueba de nivel, lecciones cortas, voz y tutor. Explica en español.
              </>
            ) : (
              <>
                Producto de <strong>{SITE.companyName}</strong> ({SITE.companyShort}
                ). Inteligencia artificial sectorizada para negocios reales.
              </>
            )}
          </p>
          <p className="mono mt-4 sm:mt-3" style={{ color: 'rgba(249,245,242,0.65)' }}>
            {SITE.companyCountry} · {year}
          </p>
        </div>

        <div>
          <p className="mono mb-4 sm:mb-3" style={{ color: accent }}>
            {trade ? 'MatuTrade' : magrook ? 'MaGrook' : english ? 'MatuEnglish' : 'Producto'}
          </p>
          <ul className="flex flex-col gap-2.5 text-[14px] leading-relaxed sm:gap-2">
            {trade ? (
              <>
                <li>
                  <a href="#como" className="link-underline">
                    Cómo funciona
                  </a>
                </li>
                <li>
                  <a href="#mesa" className="link-underline">
                    Mercados
                  </a>
                </li>
                <li>
                  <a href="#aprender" className="link-underline">
                    Aprender
                  </a>
                </li>
                <li>
                  <a href="#precios" className="link-underline">
                    Precios
                  </a>
                </li>
                <li>
                  <a href="#faq" className="link-underline">
                    Ayuda
                  </a>
                </li>
              </>
            ) : magrook ? (
              <>
                <li>
                  <a href="#liga" className="link-underline">
                    Deportes
                  </a>
                </li>
                <li>
                  <a href="#como" className="link-underline">
                    Cómo lee
                  </a>
                </li>
                <li>
                  <a href="#faq" className="link-underline">
                    Preguntas
                  </a>
                </li>
              </>
            ) : english ? (
              <>
                <li>
                  <a href="#aprender" className="link-underline">
                    Qué aprendes
                  </a>
                </li>
                <li>
                  <a href="#hablar" className="link-underline">
                    Qué hablas
                  </a>
                </li>
                <li>
                  <a href="#faq" className="link-underline">
                    Preguntas
                  </a>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/modelos" className="link-underline">
                    Modelos
                  </Link>
                </li>
                <li>
                  <Link to="/precios" className="link-underline">
                    Precios
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link
                to={trade ? MATUTRADE_REGISTER : magrook ? MAGROOK_REGISTER : english ? ENGLISH_REGISTER : edu ? EDU_REGISTER : '/register'}
                state={trade ? { from: MATUTRADE_MESA } : magrook ? { from: MAGROOK_TABLERO } : english ? { from: ENGLISH_HOY } : undefined}
                className="link-underline"
              >
                Crear cuenta
              </Link>
            </li>
            <li>
              <Link
                to={trade ? MATUTRADE_LOGIN : magrook ? MAGROOK_LOGIN : english ? ENGLISH_LOGIN : edu ? EDU_LOGIN : '/login'}
                state={trade ? { from: MATUTRADE_MESA } : magrook ? { from: MAGROOK_TABLERO } : english ? { from: ENGLISH_HOY } : undefined}
                className="link-underline"
              >
                Iniciar sesión
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mono mb-4 sm:mb-3" style={{ color: accent }}>
            Empresa
          </p>
          <ul className="flex flex-col gap-2.5 text-[14px] leading-relaxed sm:gap-2">
            {magrook || trade || english ? null : (
              <>
                <li>
                  <Link to="/acerca" className="link-underline">
                    Acerca de Matubyte
                  </Link>
                </li>
                <li>
                  {edu ? (
                    <Link to={EDU_LANDING} className="link-underline">
                      EduCreator
                    </Link>
                  ) : (
                    <a
                      href={eduAbsoluteUrl(EDU_LANDING)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline"
                    >
                      EduCreator
                    </a>
                  )}
                </li>
                <li>
                  <Link to="/magrook" className="link-underline">
                    MaGrook
                  </Link>
                </li>
                <li>
                  <Link to="/matutrade" className="link-underline">
                    MatuTrade
                  </Link>
                </li>
                <li>
                  <Link to="/matuenglish" className="link-underline">
                    MatuEnglish
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link to="/contacto" className="link-underline">
                Contacto
              </Link>
            </li>
            <li>
              <a
                href={`https://${SITE.domain}`}
                target="_blank"
                rel="noreferrer"
                className="link-underline"
              >
                {SITE.domain}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="mono mb-4 sm:mb-3" style={{ color: accent }}>
            Legal
          </p>
          <ul className="flex flex-col gap-2.5 text-[14px] leading-relaxed sm:gap-2">
            <li>
              <Link to="/privacidad" className="link-underline">
                Privacidad
              </Link>
            </li>
            <li>
              <Link to="/terminos" className="link-underline">
                Términos
              </Link>
            </li>
            <li>
              <a href={`mailto:${SITE.contactEmail}`} className="link-underline">
                {SITE.contactEmail}
              </a>
            </li>
            <li>
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="link-underline"
              >
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="mx-auto mt-10 max-w-6xl border-t pt-6 text-[12px] leading-relaxed sm:pt-5"
        style={{
          borderColor: 'rgba(249,245,242,0.2)',
          color: 'rgba(249,245,242,0.65)',
        }}
      >
        © {year} {SITE.companyName}
      </div>
    </footer>
  );
}

export default function MarketingShell({ children, onContact, variant }) {
  return (
    <div className={`landing min-h-dvh${variant === 'edu' ? ' edu-landing' : ''}${variant === 'magrook' ? ' mg-landing' : ''}${variant === 'matutrade' ? ' mt-landing' : ''}${variant === 'matuenglish' ? ' en-landing' : ''}`}>
      <MarketingHeader onContact={onContact} variant={variant} />
      {children}
      <MarketingFooter variant={variant} />
    </div>
  );
}
