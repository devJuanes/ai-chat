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
import { hasApp } from '../lib/apps';

const KEYWORDS = [
  'MatuTrade',
  'semáforo de trading',
  'calcular lote forex',
  'stop loss',
  'take profit',
  'gestión de riesgo',
  'EURUSD',
  'XAUUSD',
  'oro',
  'bitcoin',
  'MetaTrader 5',
  'alertas de trading',
  'diario de trading',
  'academia de trading',
  'trading Colombia',
  'Matubyte',
].join(', ');

const SEO_TITLE = 'Semáforo, lote y riesgo en forex, oro y cripto';
const SEO_DESCRIPTION =
  'MatuTrade es el software de Matubyte para leer forex, oro, índices, cripto y acciones. Semáforo con reglas públicas, planificador de lote y stop, alertas y diario. No es broker.';

const FAQ = [
  {
    q: '¿Qué es MatuTrade?',
    a: 'MatuTrade es un software web de análisis, riesgo y educación para trading. Muestra el semáforo de cada mercado, calcula el lote según tu capital y tu stop, y deja a la vista el historial de las estrategias. Incluye radar, gráfico, planificador, alertas, diario, reportes, academia, simulador, comunidad y un libro de práctica. Está hecho por MatByte S.A.S. en Colombia.',
  },
  {
    q: '¿Para quién es?',
    a: 'Para quien opera o quiere aprender forex, metales, índices, cripto o acciones y necesita ver el riesgo antes de entrar. Sirve si usas MetaTrader 5 y quieres copiar entrada, stop, objetivo y lote con orden. También sirve si todavía estás en práctica: el simulador y el libro no mueven dinero real.',
  },
  {
    q: '¿El semáforo es una señal para entrar?',
    a: 'No. Verde favorece buscar compras, rojo favorece buscar ventas y dorado es esperar. El color sale de las medias de 9, 21, 50 y 200, de la temporalidad mayor y de un filtro de mercado lateral. Se calcula solo con velas cerradas. Un color no abre una operación y no garantiza el siguiente movimiento.',
  },
  {
    q: '¿Cómo se calcula el lote?',
    a: 'El lote sale del dinero que aceptas perder y de la distancia del stop. Con 1.000 USD y 1 % de riesgo, el tope de esa operación es 10 USD. El planificador redondea el lote hacia abajo al paso del broker. Si el lote mínimo del broker arriesga más de lo que marcaste, la app lo avisa antes de que copies la orden.',
  },
  {
    q: '¿MatuTrade mueve dinero o abre operaciones solo?',
    a: 'No administra cuentas ni custodia dinero. El planificador te deja los valores para copiar en MetaTrader 5. Si pulsas La tomé, ves la misma compra o venta, el lote, el stop y el objetivo, medidos desde el precio de tu broker. Solo si confirmas, la orden se abre en el MetaTrader 5 del computador donde está el terminal. Una estrategia en prueba pide que marques que entiendes el riesgo.',
  },
  {
    q: '¿De dónde salen los precios?',
    a: 'La cripto viene de Binance. Forex, metales, índices y acciones vienen de cotizaciones públicas con caché. El gráfico de XAUUSD usa el futuro COMEX, así que puede diferir del oro spot de tu broker. El planificador aplica el desfase entre el gráfico y tu MetaTrader 5. Si falta un dato, la app lo dice y marca las velas de ejemplo.',
  },
  {
    q: '¿Hay un porcentaje de acierto?',
    a: 'Solo cuando una combinación queda respaldada por el historial, con las pérdidas incluidas. Si la muestra no alcanza, la estrategia queda en prueba y la tarjeta lo dice. Un resultado pasado no garantiza el resultado de la próxima operación. MatuTrade no publica un porcentaje inventado.',
  },
  {
    q: '¿Dónde llegan las alertas?',
    a: 'En la bandeja de la app, cuando el precio o el semáforo cambian al cierre de la vela. También puedes conectar avisos del navegador, correo, Telegram, un webhook o la torre MatuTrade. Telegram va con @MatuTraderBot y está disponible desde el plan Pro. En Gratis el límite es de 3 alertas activas.',
  },
  {
    q: '¿Cuánto cuesta?',
    a: 'Gratis incluye 8 mercados, 3 alertas y 1 backtest al día. Pro cuesta 39.900 COP al mes: 40 mercados, 50 alertas, 10 backtests y Telegram. Élite cuesta 99.900 COP al mes, con mercados y alertas ilimitados, 100 backtests y prueba hacia adelante. El plan anual cobra 10 meses. Hay prueba Pro de 7 días sin tarjeta, cancelación cuando quieras y reembolso durante 14 días.',
  },
  {
    q: '¿Qué pasa con mis datos?',
    a: 'Tus operaciones y alertas son tuyas. Desde Ajustes puedes exportarlas o borrarlas. El tratamiento sigue la Ley 1581 de 2012 de Colombia. MatuTrade no vende tu historial ni pide depósitos para operar.',
  },
  {
    q: '¿Puedo perder el capital?',
    a: 'Sí. Operar forex, metales, índices, cripto y acciones puede hacer perder todo el capital. MatuTrade no es broker, no da asesoría personalizada y no promete rentabilidad. La decisión y el riesgo son tuyos.',
  },
];

const PATH = [
  { n: '01', t: 'Crea la cuenta', d: 'En la bienvenida marcas experiencia, mercados, capital y el porcentaje de riesgo. El riesgo empieza en 1 %.' },
  { n: '02', t: 'Abre el radar', d: 'Ahí ves precio, variación del día y el semáforo de 15 minutos, 1 hora, 4 horas y diario.' },
  { n: '03', t: 'Lee el gráfico', d: 'Cambia la temporalidad, mira la última vela cerrada y abre la lectura del mercado. Dorado es esperar.' },
  { n: '04', t: 'Arma el plan', d: 'El planificador calcula lote, stop y objetivo. Copias esos valores o confirmas La tomé si hay una señal.' },
  { n: '05', t: 'Deja una alerta', d: 'Puedes pedir aviso cuando el precio toque un nivel o cuando cambie el semáforo.' },
  { n: '06', t: 'Anota el resultado', d: 'El diario guarda la operación, la emoción y si seguiste el plan. Los reportes salen de ahí.' },
];

const LIGHTS = [
  { t: 'Verde', d: 'Las medias van al alza y la temporalidad mayor confirma. Favorece buscar compras. No es una orden de compra.', color: '#1f7a4d', ink: '#fff' },
  { t: 'Rojo', d: 'Las medias van a la baja y la temporalidad mayor confirma. Favorece buscar ventas. No es una orden de venta.', color: '#8d2f2f', ink: '#fff' },
  { t: 'Dorado', d: 'El mercado está lateral, las medias están cruzadas o falta confirmación. La lectura pide esperar.', color: '#e4c15a', ink: '#1a1a1a' },
];

const MARKETS = [
  { t: 'Forex', d: 'EURUSD, GBPUSD, USDJPY, USDCAD, AUDUSD, NZDUSD, EURGBP, EURJPY, GBPJPY, USDCHF, USDCOP, USDMXN y USDBRL. El radar muestra el par, el precio y el semáforo de cada reloj.', color: '#e4c15a', ink: '#1a1a1a', to: '/matutrade/mercados/EURUSD' },
  { t: 'Metales', d: 'Oro y plata. En el gráfico, XAUUSD sigue el futuro COMEX. El precio de tu broker puede ser otro, y el planificador corrige ese desfase.', color: '#1f7a4d', ink: '#fff', to: '/matutrade/mercados/XAUUSD' },
  { t: 'Índices', d: 'Dow Jones, Nasdaq 100, S&P 500 y DAX. Sirven para leer la sesión, no para prometer una entrada.', color: '#fff', ink: '#1a1a1a' },
  { t: 'Cripto', d: 'Bitcoin, ether, solana, BNB, XRP, cardano y dogecoin. Las velas de cripto vienen de Binance.', color: '#0b1210', ink: '#f9f5f2', to: '/matutrade/mercados/BTCUSD' },
  { t: 'Acciones', d: 'Apple, Microsoft, NVIDIA, Tesla, Amazon, Alphabet, Meta, Netflix y el resto de la lista de la app. Precio y lectura.', color: '#f3efe4', ink: '#1a1a1a' },
];

const MODULES = [
  { t: 'Radar', d: 'Es la mesa de todos los mercados. Filtras forex, metales, índices, cripto o acciones, y ves el semáforo de 15m, 1h, 4h y diario. Se actualiza cada 30 segundos, en hora de Colombia. Tocas una fila y se abre el gráfico.' },
  { t: 'Gráfico', d: 'Velas de 1 minuto, 5 minutos, 15 minutos, 1 hora, 4 horas, diario y semanal. Trae medias, RSI, ATR y volumen. Puedes pintar las velas por semáforo y marcar una larga, una corta, una línea o una tendencia. Ese dibujo es un plan: no abre la orden.' },
  { t: 'Planificador', d: 'Escribes entrada, stop, objetivo, capital y riesgo. La app calcula el lote, la pérdida en dinero y la ganancia si llega el objetivo. También aplica el desfase de tu broker y te deja los precios listos para MetaTrader 5.' },
  { t: 'Señales', d: 'Cuando hay una lectura, la tarjeta muestra compra o venta, temporalidad, entrada, stop, objetivo y lote. Si la combinación está en prueba, lo dice. Si está respaldada, muestra el historial fuera de muestra. Ganar antes no garantiza ganar ahora.' },
  { t: 'Alertas', d: 'Creas un aviso de precio o de cambio de semáforo. Se revisa al cierre de la vela. El historial guarda qué pasó después. Los límites son 3 alertas en Gratis, 50 en Pro e ilimitadas en Élite.' },
  { t: 'Diario', d: 'Registras cada operación con su resultado, la emoción y si seguiste el plan. Puedes importar el historial de MetaTrader 5. El diario no opera por ti: sirve para medir tu disciplina.' },
  { t: 'Reportes', d: 'Salen solo de las operaciones cerradas de tu diario. Si el diario está vacío, el reporte lo dice y no inventa una curva.' },
  { t: 'Estrategias', d: 'Cada regla se explica en lenguaje simple. Entre ellas están el pullback a las medias, la ruptura, la apertura de Londres, el retroceso a la EMA 20, la ruptura de 20 o 55 velas, la reversión RSI 2 y el impulso RSI. Sin muestra suficiente, quedan en revisión.' },
  { t: 'Academia', d: 'Lecciones cortas por ruta, para riesgo, lectura del gráfico y uso de MetaTrader 5. El certificado interno no tiene valor oficial.' },
  { t: 'Simulador', d: 'Practicas con una cuenta de 10.000 USD sobre el mercado real, o repites velas pasadas y avanzas una por una. Pides stop y objetivo antes de entrar. Es práctica, no una cuenta real.' },
  { t: 'Libro', d: 'Abres un largo o un corto de papel y ves el resultado contra el precio en vivo. No hay broker y no se mueve dinero.' },
  { t: 'Comunidad', d: 'Publicas una idea con mercado, dirección y razonamiento. El razonamiento pide al menos 50 caracteres. Aquí no se vende nada ni se piden depósitos.' },
];

const PLANS = [
  {
    name: 'Gratis',
    price: '0',
    items: ['8 mercados en el radar', '3 alertas activas', '1 backtest al día', 'Sin Telegram', 'Radar, gráfico, planificador y diario'],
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
  'USDCOP',
  'semáforo',
  'radar',
  'stop loss',
  'lote',
  'planificador',
  'alertas',
  'diario',
  'MetaTrader 5',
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
      aria-label="Vista previa del radar y el gráfico de MatuTrade"
    />
  );
}

export default function MatuTradeLanding() {
  const auth = useAuth();
  const navigate = useNavigate();
  const tradeIn = Boolean(auth.user && (!auth.profile || hasApp(auth.profile, 'matutrade')));
  const startTo = tradeIn ? MATUTRADE_RADAR : MATUTRADE_REGISTER;
  const startState = auth.user ? undefined : { from: MATUTRADE_RADAR };
  const [openFaq, setOpenFaq] = useState(0);

  const goStart = (event) => {
    event.preventDefault();
    if (tradeIn) {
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
      alternateName: 'MatuTrade by Matubyte',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      inLanguage: 'es-CO',
      url: absoluteUrl('/matutrade'),
      description: SEO_DESCRIPTION,
      featureList: MODULES.map((item) => item.t),
      offers: [
        { '@type': 'Offer', name: 'Gratis', price: '0', priceCurrency: 'COP' },
        { '@type': 'Offer', name: 'Pro', price: '39900', priceCurrency: 'COP' },
        { '@type': 'Offer', name: 'Élite', price: '99900', priceCurrency: 'COP' },
      ],
      creator: { '@id': absoluteUrl('/#org') },
    },
    {
      '@type': 'HowTo',
      name: 'Cómo usar MatuTrade',
      description: 'Recorrido para leer el mercado, calcular el riesgo y anotar el resultado.',
      step: PATH.map((item, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: item.t,
        text: item.d,
      })),
    },
    buildFaqLd(FAQ, '/matutrade#faq'),
    buildBreadcrumbLd([{ name: 'MatuTrade', path: '/matutrade' }]),
    {
      '@type': 'Course',
      name: 'Academia MatuTrade',
      description: 'Lecciones cortas de riesgo, lectura del gráfico y uso de MetaTrader 5. El certificado interno no tiene valor oficial.',
      provider: { '@type': 'Organization', name: 'MatByte S.A.S.' },
      inLanguage: 'es-CO',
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
        title={SEO_TITLE}
        brand="MatuTrade"
        description={SEO_DESCRIPTION}
        path="/matutrade"
        keywords={KEYWORDS}
        imageAlt="MatuTrade: semáforo, lote y riesgo para leer el mercado"
        jsonLd={jsonLd}
      />

      <section className="mt-hero px-5 pb-10 pt-6 md:px-10 lg:px-14">
        <div className="mt-hero-copy">
          <p className="mono anim-rise mb-4 tracking-[0.16em] text-[#7dcea0]">
            Software de trading · MatuTrade
          </p>
          <TypedHeadline />
          <p className="anim-rise anim-rise-delay-2 mt-6 max-w-lg text-[16px] font-medium leading-snug text-[rgba(249,245,242,0.9)] sm:text-[17px]">
            MatuTrade te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia tiene historial. Sirve para forex, oro, índices, cripto y acciones. Opera con criterio, no con corazonadas.
          </p>
          <div className="anim-rise anim-rise-delay-3 mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to={startTo}
              state={startState}
              className="mt-cta cta-label inline-flex h-12 items-center justify-center rounded-full bg-[#1f7a4d] px-5 text-[15px] !text-white no-underline"
            >
              {tradeIn ? 'Abrir radar' : 'Crear cuenta gratis'}
              <span aria-hidden="true" className="ml-1.5">
                →
              </span>
            </Link>
            <a
              href="#como"
              className="mt-cta cta-label inline-flex h-12 items-center justify-center rounded-full border-[1.5px] border-[#f7f4ef] px-5 text-[15px] !text-[#f7f4ef] no-underline"
            >
              Ver el recorrido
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

      <section className="bg-[#f3efe4] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Qué es</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Una mesa para leer, calcular y medir.
        </h2>
        <div className="mt-6 grid max-w-3xl gap-4 text-[16px] font-semibold leading-snug text-[#3a3632]">
          <p>
            MatuTrade es el software de Matubyte para traders de habla hispana. No reemplaza tu criterio. Te ordena lo que hay que mirar antes de una operación: la tendencia, el stop, el lote y el historial.
          </p>
          <p>
            El semáforo resume si las medias y la temporalidad mayor van en la misma dirección. El planificador convierte tu capital y tu stop en un lote. El diario y los reportes miden lo que de verdad hiciste, no lo que pensabas hacer.
          </p>
          <p>
            Está pensado para usarse junto a MetaTrader 5. Puedes copiar los valores a mano. Si confirmas La tomé, la orden se abre en el terminal de ese computador. MatuTrade no es un broker y no guarda tu dinero.
          </p>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          <article className="mt-card-static" style={{ background: '#fff', color: '#1a1a1a' }}>
            <p className="mono opacity-80">Sí hace</p>
            <h3 className="display mt-3 text-[32px] leading-none">Te orienta</h3>
            <p className="mt-3 text-[15px] font-bold leading-snug">
              Muestra el semáforo, calcula el riesgo, avisa cuando cambia el precio y guarda tu diario. Si falta un dato o una muestra, lo dice.
            </p>
          </article>
          <article className="mt-card-static" style={{ background: '#0b1210', color: '#f7f4ef' }}>
            <p className="mono opacity-80">No hace</p>
            <h3 className="display mt-3 text-[32px] leading-none">No promete</h3>
            <p className="mt-3 text-[15px] font-bold leading-snug">
              No administra cuentas, no da asesoría personalizada y no publica un porcentaje de acierto sin historial. Operar puede hacer perder el capital.
            </p>
          </article>
        </div>
      </section>

      <section className="bg-[#0b1210] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Semáforo</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          Tres colores. Ninguno es una orden.
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[rgba(249,245,242,0.82)]">
          El semáforo usa las medias de 9, 21, 50 y 200, la temporalidad mayor y un filtro de mercado lateral. Mira solo velas ya cerradas, para que la lectura no cambie mientras la vela se forma.
        </p>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {LIGHTS.map((item) => (
            <article key={item.t} className="mt-card-static" style={{ background: item.color, color: item.ink }}>
              <p className="mono opacity-80">Color</p>
              <h3 className="display mt-3 text-[36px] leading-none">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="como"
        className="bg-[#f3efe4] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14"
      >
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Cómo funciona</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          El recorrido, paso a paso.
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Si es tu primera vez, sigue este orden. Cada paso deja algo concreto: un color, un lote o una anotación. Ningún paso abre una operación sin tu confirmación.
        </p>
        <ol className="mt-8 grid gap-3 md:grid-cols-2">
          {PATH.map((step) => (
            <li
              key={step.n}
              className="grid grid-cols-[auto_1fr] gap-4 rounded-[14px] border-[2.5px] border-black bg-white p-4 shadow-[4px_4px_0_#000]"
            >
              <span className="display text-[28px] leading-none text-[#1f7a4d]">{step.n}</span>
              <div>
                <h3 className="m-0 text-[18px] font-extrabold">{step.t}</h3>
                <p className="mt-1 text-[14px] font-semibold leading-snug text-[#3a3632]">{step.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="mesa"
        className="bg-[#f3efe4] px-5 pb-16 text-[#1a1a1a] md:px-10 lg:px-14"
      >
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Mercados</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Los mercados que sí están en la app.
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          El radar junta precio, variación del día y semáforo. Hay lectura pública de algunos mercados, sin necesidad de entrar a operar.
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
              {item.to ? (
                <Link to={item.to} className="mt-4 text-[14px] font-extrabold underline underline-offset-4" style={{ color: item.ink }}>
                  Ver lectura pública
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section id="casos" className="bg-[#0b1210] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">La app</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          Todo lo que encuentras adentro.
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[rgba(249,245,242,0.82)]">
          Estas son las pantallas reales de MatuTrade. Cada una hace una sola cosa, y ninguna promete una ganancia.
        </p>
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

      <section className="bg-[#f3efe4] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Riesgo y MetaTrader 5</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Primero el dinero que puedes perder.
        </h2>
        <div className="mt-6 grid max-w-3xl gap-4 text-[16px] font-semibold leading-snug text-[#3a3632]">
          <p>
            El riesgo por defecto es 1 % del capital. Con 1.000 USD, eso son 10 USD en el stop. Si el riesgo pasa de 2 %, la app avisa, porque una racha normal de pérdidas puede dejar la cuenta difícil de recuperar.
          </p>
          <p>
            El lote se redondea hacia abajo al paso del broker. En muchos pares el lote mínimo es 0,01. Si ese mínimo pierde más que tu tope, MatuTrade lo muestra en dólares antes de que copies la orden.
          </p>
          <p>
            En MetaTrader 5 el símbolo puede llamarse distinto, por ejemplo EURUSDm. El precio también puede diferir del gráfico. Por eso el planificador pide el desfase y La tomé vuelve a medir el stop y el objetivo desde el bid y el ask del broker.
          </p>
        </div>
      </section>

      <section id="aprender" className="bg-[#f3efe4] px-5 pb-16 text-[#1a1a1a] md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Aprender</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Si un término no está claro, está escrito.
        </h2>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          <article className="mt-ticket">
            <h3 className="m-0 text-[20px] font-extrabold">Glosario</h3>
            <p className="mt-ticket-note">Lote, pip, stop, semáforo y riesgo, en español. Sirve para leer la app sin adivinar la palabra.</p>
            <p className="mt-ticket-note"><Link to="/matutrade/glosario">Abrir el glosario</Link></p>
          </article>
          <article className="mt-ticket">
            <h3 className="m-0 text-[20px] font-extrabold">Blog</h3>
            <p className="mt-ticket-note">Notas cortas: el semáforo no es una orden, y el lote sale del riesgo, no de la corazonada.</p>
            <p className="mt-ticket-note"><Link to="/matutrade/blog">Leer el blog</Link></p>
          </article>
          <article className="mt-ticket">
            <h3 className="m-0 text-[20px] font-extrabold">Academia</h3>
            <p className="mt-ticket-note">Dentro de la cuenta hay lecciones cortas por ruta. El certificado interno no tiene valor oficial.</p>
            <p className="mt-ticket-note"><Link to="/matutrade/mercados/EURUSD">Ver EURUSD en público</Link></p>
          </article>
        </div>
      </section>

      <section id="precios" className="bg-[#fff] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Precios</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Los mismos límites de la app.
        </h2>
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Empiezas en Gratis. Puedes cambiar o cancelar cuando quieras. El plan anual cobra 10 meses. El reembolso aplica durante 14 días.
        </p>
        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className="mt-card-static"
              style={{ background: plan.featured ? '#1f7a4d' : '#f3efe4', color: plan.featured ? '#fff' : '#1a1a1a' }}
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
        <p className="mt-4 max-w-2xl text-[16px] font-semibold leading-snug text-[rgba(249,245,242,0.82)]">
          Estas respuestas salen de lo que la app hace hoy. Si una función no está lista, no aparece aquí como si ya cobrara o prometiera.
        </p>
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
        <p className="mt-4 max-w-lg text-[16px] font-semibold leading-snug">
          Entras al radar, lees el semáforo y calculas el riesgo antes de tocar MetaTrader 5. Powered by {SITE.companyShort}. Operar puede hacer perder el capital. Tus datos se tratan según la Ley 1581 de 2012.
        </p>
        <form className="mt-askbar" onSubmit={goStart}>
          <input readOnly value="Radar · gráfico · plan · alertas · diario" aria-label="Abrir MatuTrade" />
          <button type="submit">{tradeIn ? 'Abrir' : 'Empezar'}</button>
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
