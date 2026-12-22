import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ConfettiBit } from '../components/BrandMascot';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../lib/auth';
import MarketingShell from '../components/marketing/MarketingShell';
import SeoHead, {
  buildBreadcrumbLd,
  buildFaqLd,
  buildOrganizationLd,
  graphLd,
} from '../components/seo/SeoHead';
import { SITE, absoluteUrl } from '../lib/site';
import {
  MAGROOK_REGISTER,
  MAGROOK_TABLERO,
} from '../lib/magrookPaths';
import { hasApp } from '../lib/apps';

const KEYWORDS =
  'MaGrook, pronósticos deportivos, fútbol, NBA, picks, probabilidad, Matubyte, Colombia';

const FAQ = [
  {
    q: '¿Qué es MaGrook?',
    a: 'Software de pronósticos deportivos. Lees el partido, ves el pick y el porcentaje. Fútbol, NBA y más, con la misma cuenta Matubyte.',
  },
  {
    q: '¿Es una certeza?',
    a: 'No. Es una lectura con probabilidad. Si no hay dato, lo dice. Nunca vende un resultado como hecho.',
  },
  {
    q: '¿Qué deportes cubre?',
    a: 'Fútbol, NBA, baloncesto y hockey. El tablero del día. Eliges fecha, liga y generas el pronóstico.',
  },
  {
    q: '¿Necesito otra cuenta?',
    a: 'No. Si ya tienes cuenta Matubyte, entras y activas MaGrook. Si no, creas una desde aquí.',
  },
  {
    q: '¿Es gratis?',
    a: 'Sí, con la cuota de tokens de tu plan. Generar un pronóstico consume tokens, igual que el chat.',
  },
  {
    q: '¿Puedo hablar del partido?',
    a: 'Sí. En Conversar le preguntas a MaGrook por el pick, el riesgo o el contraste. El tablero es la base.',
  },
];

const STEPS = [
  {
    n: '01',
    t: 'El tablero',
    d: 'Fecha, deporte y los partidos del día. Escudos, hora y liga.',
  },
  {
    n: '02',
    t: 'El pick',
    d: 'MaGrook lee el partido y deja un lado con porcentaje. Sin teatro.',
  },
  {
    n: '03',
    t: 'La conversación',
    d: 'Si quieres el porqué, abres el chat y contrastas. El tablero sigue ahí.',
  },
];

const SPORTS = [
  { t: 'Fútbol', d: 'Ligas, hora de Bogotá y el pick del partido.', color: '#ff5a1f', ink: '#fff' },
  { t: 'NBA', d: 'El juego de la noche, el porcentaje y el resumen corto.', color: '#f4ed36', ink: '#1a1a1a' },
  { t: 'Hockey', d: 'El tablero también trae NHL cuando hay fecha.', color: '#fff', ink: '#1a1a1a' },
  { t: 'Baloncesto', d: 'Más allá de la NBA: el mismo tablero, otro filtro.', color: '#8584bd', ink: '#f9f5f2' },
];

const USES = [
  {
    t: 'Top del día',
    d: 'Los picks de 70% o más, arriba. El resto queda en Todos.',
  },
  {
    t: 'Un partido',
    d: 'Generas el pronóstico, ves el porcentaje y el resumen. Luego lo conversas.',
  },
  {
    t: 'Una fecha',
    d: 'Cambias el día, filtras liga o equipo y MaGrook lee esa pizarra.',
  },
  {
    t: 'Sin certeza',
    d: 'Si falta dato, lo dice. No rellena un pick para verse seguro.',
  },
];

const TICKER = [
  'fútbol',
  'NBA',
  'pick',
  '70%',
  'liga',
  'escudo',
  'hora Bogotá',
  'hockey',
  'valor',
  'riesgo',
  'tablero',
  'pronóstico',
];

const MOCKS = [
  {
    sport: 'Fútbol',
    league: 'Liga BetPlay',
    when: '20:00',
    home: 'Nacional',
    away: 'Millonarios',
    homeL: 'N',
    awayL: 'M',
    homeColor: '#007a33',
    awayColor: '#0033a0',
    pick: 'Local',
    pct: 64,
    summary: 'Casa sostiene el ritmo. El visitante llega justo de banco.',
  },
  {
    sport: 'NBA',
    league: 'Western',
    when: '21:30',
    home: 'Nuggets',
    away: 'Lakers',
    homeL: 'D',
    awayL: 'L',
    homeColor: '#0e2240',
    awayColor: '#552583',
    pick: 'Local',
    pct: 71,
    summary: 'Top del día. Altitud y rotación a favor de Denver.',
    top: true,
  },
];

function Crest({ letter, color }) {
  return (
    <span className="mg-ticket-crest" style={{ background: color }}>
      {letter}
    </span>
  );
}

function MatchCard({ match }) {
  const homePick = match.pick === 'Local';
  return (
    <article className={`mg-ticket${match.top ? ' is-top' : ''}`}>
      <div className="mg-ticket-meta">
        <span>
          {match.sport} · {match.league}
        </span>
        <span>{match.when}</span>
      </div>
      <div className="mg-ticket-vs">
        <div className={`mg-ticket-team${homePick ? ' is-pick' : ''}`}>
          <Crest letter={match.homeL} color={match.homeColor} />
          <strong>{match.home}</strong>
        </div>
        <div className="mg-ticket-mid">
          <em>{match.pct}%</em>
          <span>vs</span>
        </div>
        <div className={`mg-ticket-team is-away${!homePick ? ' is-pick' : ''}`}>
          <strong>{match.away}</strong>
          <Crest letter={match.awayL} color={match.awayColor} />
        </div>
      </div>
      <p className="mg-ticket-note">
        <b>Pick {match.pick}</b>
        {match.summary}
      </p>
    </article>
  );
}

function PreviewIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  if (name === 'board') {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M4 10h16M10 5v14" />
      </svg>
    );
  }
  if (name === 'chat') {
    return (
      <svg {...common}>
        <path d="M5 6.5h14v9H9l-4 3.5V6.5Z" />
      </svg>
    );
  }
  if (name === 'compass') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="m14.8 9.2-1.6 4.6-4.6 1.6 1.6-4.6z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.2 9.2a2.8 2.8 0 0 1 5.4.9c0 1.9-2.7 2.2-2.7 4" />
      <path d="M12 17.2h.01" />
    </svg>
  );
}

function BoardPreview() {
  return (
    <div className="mg-app-preview" aria-hidden="true">
      <aside className="mg-app-preview-aside">
        <p className="mg-app-preview-brand">
          <BrandLogo size={32} decorative className="mg-app-preview-logo" />
          <span>
            <strong>MaGrook</strong>
            <span>Lee el partido.</span>
          </span>
        </p>
        <p className="is-on">
          <PreviewIcon name="board" />
          Pronósticos
        </p>
        <p>
          <PreviewIcon name="chat" />
          Conversar
        </p>
        <p>
          <PreviewIcon name="compass" />
          Explorar
        </p>
        <p>
          <PreviewIcon name="help" />
          Soporte
        </p>
      </aside>
      <div className="mg-app-preview-main">
        <div className="mg-app-preview-head">¿Qué partido quieres leer?</div>
        <div className="mg-app-preview-dash">
          <div className="mg-app-preview-hero">
            <div>
              <p>Hoy</p>
              <h3>Top del día.</h3>
            </div>
            <div className="mg-app-preview-tabs">
              <span className="is-on">Top</span>
              <span>Todos</span>
            </div>
          </div>
          <div className="mg-ticket-list">
            {MOCKS.map((match) => (
              <MatchCard key={match.home} match={match} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MagrookLanding() {
  const auth = useAuth();
  const navigate = useNavigate();
  const magrookIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'magrook')));
  const startTo = magrookIn ? MAGROOK_TABLERO : MAGROOK_REGISTER;
  const startState = auth.user ? undefined : { from: MAGROOK_TABLERO };
  const [openFaq, setOpenFaq] = useState(0);

  const goStart = (event) => {
    event.preventDefault();
    if (magrookIn) {
      navigate(MAGROOK_TABLERO);
      return;
    }
    navigate(MAGROOK_REGISTER, { state: { from: MAGROOK_TABLERO } });
  };

  const jsonLd = graphLd(
    buildOrganizationLd(),
    {
      '@type': 'SoftwareApplication',
      '@id': absoluteUrl('/magrook#app'),
      name: 'MaGrook',
      applicationCategory: 'SportsApplication',
      operatingSystem: 'Web',
      url: absoluteUrl('/magrook'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      creator: { '@id': absoluteUrl('/#org') },
    },
    buildFaqLd(FAQ, '/magrook#faq'),
    buildBreadcrumbLd([{ name: 'MaGrook', path: '/magrook' }])
  );

  const ticker = [...TICKER, ...TICKER];

  return (
    <MarketingShell variant="magrook">
      <SeoHead
        title="Lee el partido"
        brand="MaGrook"
        description="MaGrook es el software de pronósticos deportivos de Matubyte: tablero del día, pick y porcentaje. Sin vender certeza."
        path="/magrook"
        keywords={KEYWORDS}
        imageAlt="MaGrook: pronósticos deportivos"
        jsonLd={jsonLd}
      />

      <section className="mg-hero px-5 pb-10 pt-6 md:px-10 lg:px-14">
        <ConfettiBit
          className="anim-float absolute left-[42%] top-[12%] hidden lg:block"
          fill="#ff5a1f"
        />
        <ConfettiBit
          className="anim-bob absolute bottom-[18%] left-[46%] hidden lg:block"
          fill="#f4ed36"
        />

        <div className="mg-hero-copy">
          <p className="mono anim-rise mb-4 tracking-[0.16em] text-[rgba(249,245,242,0.7)]">
            MaGrook · pronósticos
          </p>
          <h1 className="display anim-rise anim-rise-delay-1 m-0 max-w-[11ch] text-[clamp(52px,10vw,108px)] !leading-[0.8] !tracking-[-0.045em]">
            <span className="block text-[#ff5a1f]">Lee.</span>
            <span className="block text-[#f7f4ef]">El</span>
            <span className="block text-[#f7f4ef]">partido.</span>
          </h1>
          <p className="anim-rise anim-rise-delay-2 mt-6 max-w-md text-[16px] font-medium leading-snug text-[rgba(249,245,242,0.9)] sm:text-[17px]">
            Tablero del día, pick y porcentaje. Fútbol, NBA y hockey. Sin vender el resultado como hecho.
          </p>
          <div className="anim-rise anim-rise-delay-3 mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to={startTo}
              state={startState}
              className="mg-cta cta-label inline-flex h-12 items-center justify-center rounded-full bg-[#ff5a1f] px-5 text-[15px] !text-white no-underline"
            >
              {magrookIn ? 'Abrir tablero' : 'Empezar a leer'}
              <span aria-hidden="true" className="ml-1.5">
                →
              </span>
            </Link>
            <a
              href="#como"
              className="mg-cta cta-label inline-flex h-12 items-center justify-center rounded-full border-[1.5px] border-[#f7f4ef] px-5 text-[15px] !text-[#f7f4ef] no-underline"
            >
              Cómo lee
            </a>
          </div>
          <div className="mg-stats">
            <p className="mg-stat">
              <strong>Top 70%</strong>
              <span>Los picks altos, primero.</span>
            </p>
            <p className="mg-stat">
              <strong>El tablero</strong>
              <span>Fútbol, NBA y hockey.</span>
            </p>
            <p className="mg-stat">
              <strong>Sin certeza</strong>
              <span>Si falta dato, lo dice.</span>
            </p>
          </div>
        </div>

        <div className="mg-stage anim-rise anim-rise-delay-2">
          <div
            className="mg-paper anim-bob hidden h-24 w-20 rotate-[-12deg] bg-[#f4ed36] lg:block"
            style={{ top: 8, left: -18 }}
          />
          <div
            className="mg-paper anim-float hidden h-16 w-28 rotate-[8deg] bg-[#8584bd] lg:block"
            style={{ right: -12, bottom: 48 }}
          />
          <span
            className="mg-stamp anim-bob bg-[#f4ed36] text-[#1a1a1a]"
            style={{ top: 18, right: -8, transform: 'rotate(8deg)' }}
          >
            Pick y %
          </span>
          <span
            className="mg-stamp bg-white text-[#1a1a1a]"
            style={{ bottom: 28, left: -18, transform: 'rotate(-7deg)' }}
          >
            Sin teatro
          </span>
          <BoardPreview />
        </div>
      </section>

      <div className="mg-ticker" aria-hidden="true">
        <div className="mg-ticker-track">
          {ticker.map((topic, index) => (
            <span key={`${topic}-${index}`}>
              {topic}
              <span className="ml-5 opacity-70">·</span>
            </span>
          ))}
        </div>
      </div>

      <section
        id="liga"
        className="bg-[#f4efe6] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14"
      >
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Deportes</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          El tablero del día.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Filtras por deporte. Generas el pronóstico. Queda el pick y el porcentaje.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {SPORTS.map((item) => (
            <article
              key={item.t}
              className="mg-card-static"
              style={{ background: item.color, color: item.ink }}
            >
              <p className="mono opacity-80">Deporte</p>
              <h3 className="display mt-3 text-[32px] leading-none">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="como"
        className="bg-[#f4efe6] px-5 pb-16 text-[#1a1a1a] md:px-10 lg:px-14"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div>
            <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Cómo lee</p>
            <h2 className="display m-0 max-w-xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
              Tres gestos. Un pick.
            </h2>
            <ol className="mt-8 grid gap-3">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  className="grid grid-cols-[auto_1fr] gap-4 rounded-[14px] border-[2.5px] border-black bg-white p-4 shadow-[4px_4px_0_#000]"
                >
                  <span className="display text-[28px] leading-none text-[#ff5a1f]">{step.n}</span>
                  <div>
                    <h3 className="m-0 text-[18px] font-extrabold">{step.t}</h3>
                    <p className="mt-1 text-[14px] font-semibold leading-snug text-[#3a3632]">
                      {step.d}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mg-ticket-list mg-ticket-list-lg">
            {MOCKS.map((match) => (
              <MatchCard key={`how-${match.home}`} match={match} />
            ))}
          </div>
        </div>
      </section>

      <section id="casos" className="bg-[#1a1a1a] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Para qué</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          El partido de hoy.
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {USES.map((item) => (
            <article key={item.t} className="mg-use">
              <p className="mono opacity-70">Uso</p>
              <h3 className="display mt-3 text-[28px] leading-none sm:text-[32px]">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-[#1a1a1a] px-5 pb-16 md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Preguntas</p>
        <h2 className="display m-0 text-[clamp(32px,5vw,52px)] !leading-[0.9] text-[#f7f4ef]">
          Antes de entrar.
        </h2>
        <div className="mt-8 max-w-3xl">
          {FAQ.map((item, index) => (
            <div key={item.q} className="mg-faq-item">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[16px] font-extrabold text-[#f7f4ef]"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
              >
                {item.q}
                <span aria-hidden="true">{openFaq === index ? '–' : '+'}</span>
              </button>
              <div className={`mg-faq-body${openFaq === index ? ' is-open' : ''}`}>
                <p className="pb-4 text-[15px] font-medium leading-relaxed text-white/80">
                  {item.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#ff5a1f] px-5 py-16 text-white md:px-10 md:py-20 lg:px-14">
        <h2 className="display m-0 max-w-xl text-[clamp(36px,6vw,68px)] !leading-[0.88]">
          Lee el partido.
        </h2>
        <p className="mt-4 max-w-md text-[16px] font-semibold leading-snug">
          Entra al tablero, genera el pick y conversa el porqué. Powered by {SITE.companyShort}.
        </p>
        <form className="mg-askbar" onSubmit={goStart}>
          <input readOnly value="Tablero de hoy · fútbol, NBA, hockey" aria-label="Abrir tablero" />
          <button type="submit">{magrookIn ? 'Abrir' : 'Empezar'}</button>
        </form>
        <Link
          to={startTo}
          state={startState}
          className="cta-label mt-5 inline-flex text-[13px] font-extrabold !text-white underline decoration-white/50 underline-offset-4"
        >
          o entra directo a MaGrook →
        </Link>
      </section>
    </MarketingShell>
  );
}
