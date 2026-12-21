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
  'MatuTrade, semáforo, radar, planificador, lote, stop, forex, oro, cripto, MetaTrader 5, Matubyte, Colombia';

const FAQ = [
  {
    q: '¿Qué hace MatuTrade?',
    a: 'Lee el mercado con un semáforo, calcula el lote según tu capital y tu stop, y muestra el historial de las estrategias. También tiene gráfico, alertas, diario, reportes, academia, simulador y un libro de práctica.',
  },
  {
    q: '¿El semáforo es una orden?',
    a: 'No. Verde favorece compras, rojo favorece ventas y dorado es esperar. Se calcula solo con velas cerradas. La decisión sigue siendo tuya.',
  },
  {
    q: '¿MatuTrade abre operaciones solo?',
    a: 'No. El planificador te deja los valores para copiar en MetaTrader 5. Si pulsas La tomé y confirmas, la orden se abre en el MetaTrader 5 del computador donde está el terminal. Una estrategia en prueba solo se puede abrir si marcas que lo entiendes.',
  },
  {
    q: '¿De dónde salen los precios?',
    a: 'La cripto viene de Binance. Forex, metales, índices y acciones vienen de cotizaciones públicas con caché. El gráfico de XAUUSD usa el futuro COMEX, así que puede diferir del precio spot de tu broker. El planificador aplica ese desfase.',
  },
  {
    q: '¿Hay un porcentaje de acierto?',
    a: 'Solo si una combinación queda respaldada por el historial, con las pérdidas incluidas. Si está en prueba, la app lo dice y no la presenta como verificada.',
  },
  {
    q: '¿Cuánto cuesta?',
    a: 'Gratis incluye 8 mercados, 3 alertas y 1 backtest al día. Pro cuesta 39.900 COP al mes: 40 mercados, 50 alertas, 10 backtests y Telegram. Élite cuesta 99.900 COP al mes, con mercados y alertas ilimitados, 100 backtests y prueba hacia adelante. El anual cobra 10 meses. Hay prueba Pro de 7 días sin tarjeta.',
  },
  {
    q: '¿Puedo perder el capital?',
    a: 'Sí. Operar forex, metales, índices, cripto y acciones puede hacer perder todo el capital. MatuTrade no es broker, no administra dinero y no promete rentabilidad.',
  },
];

const STEPS = [
  {
    n: '01',
    t: 'Mira el radar',
    d: 'Cada mercado muestra el semáforo de 15 minutos, 1 hora, 4 horas y diario. Verde, rojo o dorado. Dorado es esperar.',
  },
  {
    n: '02',
    t: 'Arma el plan',
    d: 'En el gráfico lees la vela cerrada. El planificador saca entrada, stop, objetivo y lote con tu capital, tu riesgo y el desfase del broker.',
  },
  {
    n: '03',
    t: 'Mide el resultado',
    d: 'El diario y los reportes usan tus operaciones. Una estrategia sin muestra suficiente se queda en prueba y no muestra un acierto inventado.',
  },
];

const MARKETS = [
  { t: 'Forex', d: 'EURUSD, GBPUSD, USDJPY, USDCAD, AUDUSD, NZDUSD, EURGBP, EURJPY, GBPJPY, USDCHF, USDCOP, USDMXN y USDBRL.', color: '#e4c15a', ink: '#1a1a1a' },
  { t: 'Metales', d: 'Oro y plata. En el gráfico, XAUUSD sigue el futuro COMEX, no el spot del broker.', color: '#1f7a4d', ink: '#fff' },
  { t: 'Índices', d: 'Dow Jones, Nasdaq 100, S&P 500 y DAX.', color: '#fff', ink: '#1a1a1a' },
  { t: 'Cripto', d: 'Bitcoin, ether, solana, BNB, XRP, cardano y dogecoin, con velas de Binance.', color: '#0b1210', ink: '#f9f5f2' },
  { t: 'Acciones', d: 'Apple, Microsoft, NVIDIA, Tesla, Amazon y el resto de la lista de la app. Precio y lectura.', color: '#f3efe4', ink: '#1a1a1a' },
];

const MODULES = [
  { t: 'Radar', d: 'Precio, variación del día y semáforo de 15m, 1h, 4h y diario. Se actualiza cada 30 segundos, en hora de Colombia.' },
  { t: 'Gráfico', d: 'Velas de 1 minuto a semanal, medias, RSI, ATR y volumen. Puedes marcar una larga, una corta, una línea o una tendencia. Ese dibujo no abre la orden.' },
  { t: 'Planificador', d: 'Calcula el lote con tu capital y tu stop, redondeado al paso del broker. Te deja los precios listos para copiar, con el desfase de tu MetaTrader 5.' },
  { t: 'Alertas', d: 'Aviso de precio o de cambio de semáforo, al cierre de la vela. Llegan a la bandeja. También puedes usar el navegador, el correo, Telegram, un webhook o la torre.' },
  { t: 'Diario y reportes', d: 'Registras la operación, la emoción y si seguiste el plan. Puedes importar el historial de MT5. El reporte sale solo de esas operaciones cerradas.' },
  { t: 'Estrategias', d: 'Cada regla se muestra en lenguaje simple. Si el historial no alcanza, queda en prueba. Respaldada no significa que vaya a ganar la próxima.' },
  { t: 'Academia', d: 'Lecciones cortas por ruta. El certificado interno no tiene valor oficial.' },
  { t: 'Simulador y libro', d: 'El simulador practica con 10.000 USD sobre el mercado real, o vela a vela. El libro abre largos y cortos de papel y muestra el resultado contra el precio.' },
  { t: 'Comunidad', d: 'Ideas con mercado, dirección y razonamiento. No se vende nada ni se piden depósitos.' },
];

const PLANS = [
  {
    name: 'Gratis',
    price: '0',
    items: ['8 mercados en el radar', '3 alertas activas', '1 backtest al día', 'Sin Telegram'],
  },
  {
    name: 'Pro',
    price: '39.900',
    featured: true,
    items: ['40 mercados en el radar', '50 alertas activas', '10 backtests al día', 'Telegram con @MatuTraderBot', 'Prueba de 7 días sin tarjeta'],
  },
  {
    name: 'Élite',
    price: '99.900',
    items: ['Mercados ilimitados', 'Alertas ilimitadas', '100 backtests al día', 'Telegram', 'Prueba hacia adelante'],
  },
];

const TICKER = [
  'EURUSD',
  'XAUUSD',
  'BTCUSD',
  'semáforo',
  'radar',
  'stop',
  'lote',
  'planificador',
  'alertas',
  'diario',
  'academia',
  'sin promesa',
];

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
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'COP' },
      creator: { '@id': absoluteUrl('/#org') },
    },
    buildFaqLd(FAQ, '/matutrade#faq'),
    buildBreadcrumbLd([{ name: 'MatuTrade', path: '/matutrade' }]),
    {
      '@type': 'Course',
      name: 'Academia MatuTrade',
      description: 'Lecciones cortas de riesgo, lectura del gráfico y uso de MetaTrader 5. El certificado interno no tiene valor oficial.',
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
        description="Radar con semáforo, planificador de lote y stop, alertas y diario. MatuTrade no es broker y no promete rentabilidad."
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
            El radar te muestra el semáforo. El planificador calcula el lote y el stop. El diario mide lo que de verdad hiciste. Opera con criterio, no con corazonadas.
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
              <span>Verde, rojo o dorado, solo con velas cerradas.</span>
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
          Lo que sí está en la app.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Forex, metales, índices, cripto y acciones. El radar muestra precio, variación y semáforo. No muestra una promesa.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <p className="mt-6 max-w-2xl text-[14px] font-semibold leading-snug text-[#3a3632]">
          Si falta un dato, la app lo dice y marca las velas de ejemplo. El precio del gráfico puede no ser el mismo de tu broker.
        </p>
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
              <p className="mt-ticket-note"><b>El semáforo tiene reglas públicas.</b> Verde: las medias de 9, 21, 50 y 200 van al alza y la temporalidad mayor confirma. Rojo: lo mismo a la baja. Dorado: lateral, medias cruzadas o sin confirmación.</p>
            </article>
            <article className="mt-ticket">
              <p className="mt-ticket-note"><b>Una señal trae entrada, stop, objetivo y lote.</b> Si la combinación está en prueba, la tarjeta lo dice. La tomé pide confirmación antes de abrir nada en MetaTrader 5.</p>
            </article>
            <article className="mt-ticket">
              <p className="mt-ticket-note"><Link to="/matutrade/glosario">Glosario</Link> · <Link to="/matutrade/blog">Blog</Link> · <Link to="/matutrade/mercados/EURUSD">EURUSD</Link></p>
            </article>
          </div>
        </div>
      </section>

      <section id="casos" className="bg-[#0b1210] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">La app</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          Lo que encuentras adentro.
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((item) => (
            <article key={item.t} className="mt-use">
              <p className="mono opacity-70">Módulo</p>
              <h3 className="display mt-3 text-[28px] leading-none sm:text-[32px]">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="precios" className="bg-[#f3efe4] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Precios</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Los mismos límites de la app.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Puedes cambiar o cancelar cuando quieras. El plan anual cobra 10 meses. El reembolso aplica durante 14 días.
        </p>
        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className="mt-card-static"
              style={{ background: plan.featured ? '#1f7a4d' : '#fff', color: plan.featured ? '#fff' : '#1a1a1a' }}
            >
              <p className="mono opacity-80">{plan.featured ? 'Recomendado' : 'Plan'}</p>
              <h3 className="display mt-3 text-[32px] leading-none">{plan.name}</h3>
              <p className="mt-3 text-[22px] font-extrabold">{plan.price} COP / mes</p>
              <ul className="mt-4 grid gap-2 text-[15px] font-bold leading-snug">
                {plan.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-[#0b1210] px-5 py-16 md:px-10 lg:px-14">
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
          <input readOnly value="Radar · gráfico · plan · alertas · diario" aria-label="Abrir MatuTrade" />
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
