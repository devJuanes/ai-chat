import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../lib/auth';
import MarketingShell from '../components/marketing/MarketingShell';
import SeoHead, {
  buildBreadcrumbLd,
  buildFaqLd,
  buildOrganizationLd,
  graphLd,
} from '../components/seo/SeoHead';
import { SITE, absoluteUrl } from '../lib/site';
import { MATUTRADE_RADAR, MATUTRADE_REGISTER } from '../lib/matutradePaths';

const KEYWORDS =
  'MatuTrade, trading, semáforo, riesgo, lote, forex, cripto, Matubyte, Colombia';

const FAQ = [
  {
    q: '¿Qué es MatuTrade?',
    a: 'Una herramienta de análisis y educación. Te dice cuándo el mercado está a favor, cuánto arriesgar y si una estrategia tiene historial.',
  },
  {
    q: '¿Es una señal para entrar?',
    a: 'No. El semáforo y el plan no son una orden. La decisión es tuya y el riesgo va primero.',
  },
  {
    q: '¿Mueve dinero?',
    a: 'MatuTrade no es broker y no administra cuentas. Si confirmas La tomé, la orden se abre en el MetaTrader 5 de este computador.',
  },
  {
    q: '¿Hay un porcentaje de acierto?',
    a: 'Solo si sale de un backtest o de un seguimiento real, con las pérdidas incluidas. Si no hay muestra, no se muestra un porcentaje.',
  },
  {
    q: '¿Es gratis?',
    a: 'Hay un plan Gratis. Pro cuesta 39.900 COP al mes y Élite 99.900 COP al mes.',
  },
  {
    q: '¿Puedo perder el capital?',
    a: 'Sí. Operar forex, metales, índices, cripto y acciones puede hacer perder todo el capital.',
  },
];

const STEPS = [
  {
    n: '01',
    t: 'Mira el semáforo',
    d: 'Verde, rojo o dorado. Dorado es esperar.',
  },
  {
    n: '02',
    t: 'Calcula el riesgo',
    d: 'Entrada, stop, objetivo y lote según tu capital.',
  },
  {
    n: '03',
    t: 'Revisa el historial',
    d: 'La estrategia muestra sus números reales, o dice que todavía no hay muestra.',
  },
];

const MARKETS = [
  { t: 'Cripto', d: 'Bitcoin, ether y el resto de la mesa, con variación de 24 horas.', color: '#1f7a4d', ink: '#fff' },
  { t: 'Divisas', d: 'USDCOP, euro, yen y pares de la región.', color: '#e4c15a', ink: '#1a1a1a' },
  { t: 'Acciones', d: 'Nombres líquidos de EE. UU. Precio y lectura, sin orden.', color: '#fff', ink: '#1a1a1a' },
  { t: 'Libro', d: 'Práctica en papel. Abres, marcas y cierras. No hay broker.', color: '#0b1210', ink: '#f9f5f2' },
];

const USES = [
  {
    t: 'Top de la mesa',
    d: 'El radar junta precio, variación y semáforo por temporalidad.',
  },
  {
    t: 'Un instrumento',
    d: 'Abres el gráfico, lees el semáforo y armas el plan con stop y lote.',
  },
  {
    t: 'Una práctica',
    d: 'Abres un largo o un corto de papel y ves el PnL contra el precio.',
  },
  {
    t: 'Sin certeza',
    d: 'Si falta dato, lo dice. No rellena un sesgo para verse seguro.',
  },
];

const TICKER = [
  'BTC',
  'ETH',
  'USDCOP',
  'semáforo',
  'riesgo',
  'lote',
  'stop',
  'EURUSD',
  'XAUUSD',
  'academia',
  'diario',
  'sin promesa',
];

const MOCKS = [
  {
    market: 'Cripto',
    symbol: 'BTCUSDT',
    name: 'Bitcoin',
    price: '96.420',
    change: '+1,8%',
    up: true,
    bias: 'Alcista',
    pct: 64,
    summary: 'El precio sostiene el rango alto. El sesgo no es una orden.',
  },
  {
    market: 'Divisas',
    symbol: 'USDCOP',
    name: 'Dólar / peso',
    price: '4.180',
    change: '—',
    bias: 'Lateral',
    pct: 71,
    summary: 'Top de la mesa. Sin variación usable, la lectura se queda corta de teatro.',
    top: true,
  },
];

function QuoteCard({ row }) {
  return (
    <article className={`mt-ticket${row.top ? ' is-top' : ''}`}>
      <div className="mt-ticket-meta">
        <span>
          {row.market} · {row.symbol}
        </span>
        <span>{row.change}</span>
      </div>
      <div className="mt-quote-row">
        <div>
          <strong>{row.name}</strong>
          <span>{row.price}</span>
        </div>
        <div className="mt-ticket-mid">
          <em>{row.pct}%</em>
          <span>{row.bias}</span>
        </div>
      </div>
      <p className="mt-ticket-note">
        <b>{row.bias}</b>
        {row.summary}
      </p>
    </article>
  );
}

const HEADLINE = 'Lee el\nmercado.';

function TypedHeadline() {
  return (
    <h1 className="mt-hero-title anim-rise anim-rise-delay-1">
      <span className="mt-sr">Lee el mercado.</span>
      <span aria-hidden="true">{HEADLINE}</span>
    </h1>
  );
}

function HeroVideo() {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => setReady(true);
    const id = window.setTimeout(start, 6500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready) return undefined;
    video.muted = true;
    const play = () => {
      video.play().catch(() => {});
    };
    play();
    video.addEventListener('canplay', play);
    return () => video.removeEventListener('canplay', play);
  }, [ready]);

  return (
    <video
      ref={videoRef}
      className="mt-hero-video"
      src={ready ? '/media/matutrade-hero-web.mp4' : undefined}
      poster="/media/matutrade-hero-web.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload={ready ? 'metadata' : 'none'}
      aria-label="Vista previa de MatuTrade"
    />
  );
}

export default function MatuTradeLanding() {
  const auth = useAuth();
  const navigate = useNavigate();
  const startTo = auth.user ? MATUTRADE_RADAR : MATUTRADE_REGISTER;
  const startState = auth.user ? undefined : { from: MATUTRADE_RADAR };
  const [openFaq, setOpenFaq] = useState(0);

  const goStart = (event) => {
    event.preventDefault();
    if (auth.user) {
      navigate(MATUTRADE_RADAR);
      return;
    }
    navigate(MATUTRADE_REGISTER, { state: { from: MATUTRADE_RADAR } });
  };

  const jsonLd = graphLd(
    buildOrganizationLd(),
    {
      '@type': 'SoftwareApplication',
      '@id': absoluteUrl('/matutrade#app'),
      name: 'MatuTrade',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      url: absoluteUrl('/matutrade'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      creator: { '@id': absoluteUrl('/#org') },
    },
    buildFaqLd(FAQ, '/matutrade#faq'),
    buildBreadcrumbLd([{ name: 'MatuTrade', path: '/matutrade' }]),
    {
      '@type': 'Course',
      name: 'Academia MatuTrade',
      description: 'Rutas cortas de riesgo, lectura del gráfico y uso de MetaTrader 5.',
      provider: { '@type': 'Organization', name: 'MatByte S.A.S.' },
    }
  );

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    navigator.serviceWorker.register('/matutrade-sw.js').catch(() => {});
    const manifest = document.querySelector('link[rel="manifest"]');
    if (manifest) manifest.setAttribute('href', '/matutrade.webmanifest');
    return undefined;
  }, []);

  const ticker = [...TICKER, ...TICKER];

  return (
    <MarketingShell variant="matutrade">
      <SeoHead
        title="Lee el mercado"
        brand="MatuTrade"
        description="MatuTrade te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia de verdad funciona."
        path="/matutrade"
        keywords={KEYWORDS}
        imageAlt="MatuTrade: lectura de mercados"
        jsonLd={jsonLd}
      />

      <section className="mt-hero px-5 pb-10 pt-6 md:px-10 lg:px-14">
        <div className="mt-hero-copy">
          <p className="mono anim-rise mb-4 tracking-[0.16em] text-[#7dcea0]">
            Software · MatuTrade
          </p>
          <TypedHeadline />
          <p className="anim-rise anim-rise-delay-2 mt-6 max-w-md text-[16px] font-medium leading-snug text-[rgba(249,245,242,0.9)] sm:text-[17px]">
            MatuTrade te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia de verdad funciona. Opera con criterio, no con corazonadas.
          </p>
          <div className="anim-rise anim-rise-delay-3 mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to={startTo}
              state={startState}
              className="mt-cta cta-label inline-flex h-12 items-center justify-center rounded-full bg-[#1f7a4d] px-5 text-[15px] !text-white no-underline"
            >
              {auth.user ? 'Abrir radar' : 'Abrir el software'}
              <span aria-hidden="true" className="ml-1.5">
                →
              </span>
            </Link>
            <a
              href="#como"
              className="mt-cta cta-label inline-flex h-12 items-center justify-center rounded-full border-[1.5px] border-[#f7f4ef] px-5 text-[15px] !text-[#f7f4ef] no-underline"
            >
              Cómo se usa
            </a>
          </div>
          <ul className="mt-facts anim-rise anim-rise-delay-3">
            <li>
              <strong>Semáforo</strong>
              <span>Verde, rojo o dorado, con reglas públicas.</span>
            </li>
            <li>
              <strong>Riesgo</strong>
              <span>Stop, lote y pérdida en dinero antes de operar.</span>
            </li>
            <li>
              <strong>Historial</strong>
              <span>Sin porcentaje inventado. MatuTrade no es broker.</span>
            </li>
          </ul>
        </div>

        <div className="mt-stage anim-rise anim-rise-delay-2">
          <HeroVideo />
        </div>
      </section>

      <div className="mt-ticker" aria-hidden="true">
        <div className="mt-ticker-track">
          {ticker.map((topic, index) => (
            <span key={`${topic}-${index}`}>
              {topic}
              <span className="ml-5 opacity-70">·</span>
            </span>
          ))}
        </div>
      </div>

      <section
        id="mesa"
        className="bg-[#f3efe4] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14"
      >
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Mercados</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          La mesa del día.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Forex, metales, índices, cripto y acciones. El radar muestra el semáforo, no una promesa.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {MARKETS.map((item) => (
            <article
              key={item.t}
              className="mt-card-static"
              style={{ background: item.color, color: item.ink }}
            >
              <p className="mono opacity-80">Mesa</p>
              <h3 className="display mt-3 text-[32px] leading-none">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="como"
        className="bg-[#f3efe4] px-5 pb-16 text-[#1a1a1a] md:px-10 lg:px-14"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div>
            <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Cómo lee</p>
            <h2 className="display m-0 max-w-xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
              Cómo funciona en 3 pasos
            </h2>
            <ol className="mt-8 grid gap-3">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  className="grid grid-cols-[auto_1fr] gap-4 rounded-[14px] border-[2.5px] border-black bg-white p-4 shadow-[4px_4px_0_#000]"
                >
                  <span className="display text-[28px] leading-none text-[#1f7a4d]">{step.n}</span>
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
          <div className="mt-ticket-list mt-ticket-list-lg" id="aprender">
            <article className="mt-ticket">
              <p className="mt-ticket-note"><b>Estrategias con números reales.</b> Si una estrategia no tiene muestra suficiente, se queda en revisión y no muestra un porcentaje de acierto.</p>
              <p className="mt-ticket-note"><Link to="/matutrade/glosario">Glosario</Link> · <Link to="/matutrade/blog">Blog</Link> · <Link to="/matutrade/mercados/EURUSD">EURUSD</Link></p>
            </article>
            <article className="mt-ticket" id="precios">
              <p className="mt-ticket-note"><b>Precios.</b> Gratis, Pro a 39.900 COP al mes y Élite a 99.900 COP al mes.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="casos" className="bg-[#0b1210] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Para qué</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          El mercado de hoy.
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {USES.map((item) => (
            <article key={item.t} className="mt-use">
              <p className="mono opacity-70">Uso</p>
              <h3 className="display mt-3 text-[28px] leading-none sm:text-[32px]">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-[#0b1210] px-5 pb-16 md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Preguntas</p>
        <h2 className="display m-0 text-[clamp(32px,5vw,52px)] !leading-[0.9] text-[#f7f4ef]">
          Antes de entrar.
        </h2>
        <div className="mt-8 max-w-3xl">
          {FAQ.map((item, index) => (
            <div key={item.q} className="mt-faq-item">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[16px] font-extrabold text-[#f7f4ef]"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
              >
                {item.q}
                <span aria-hidden="true">{openFaq === index ? '–' : '+'}</span>
              </button>
              <div className={`mt-faq-body${openFaq === index ? ' is-open' : ''}`}>
                <p className="pb-4 text-[15px] font-medium leading-relaxed text-white/80">
                  {item.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#1f7a4d] px-5 py-16 text-white md:px-10 md:py-20 lg:px-14">
        <h2 className="display m-0 max-w-xl text-[clamp(36px,6vw,68px)] !leading-[0.88]">
          Lee el mercado.
        </h2>
        <p className="mt-4 max-w-md text-[16px] font-semibold leading-snug">
          El semáforo, el riesgo y el historial quedan a la vista. Powered by {SITE.companyShort}. Operar puede hacer perder el capital.
        </p>
        <form className="mt-askbar" onSubmit={goStart}>
          <input readOnly value="Mesa de hoy · cripto, divisas, acciones" aria-label="Abrir mesa" />
          <button type="submit">{auth.user ? 'Abrir' : 'Empezar'}</button>
        </form>
        <Link
          to={startTo}
          state={startState}
          className="cta-label mt-5 inline-flex text-[13px] font-extrabold !text-white underline decoration-white/50 underline-offset-4"
        >
          o entra directo a MatuTrade →
        </Link>
      </section>
    </MarketingShell>
  );
}
