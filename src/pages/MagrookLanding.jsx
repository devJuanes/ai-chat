import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ConfettiBit } from '../components/BrandMascot';
import { useAuth } from '../lib/auth';
import MarketingShell from '../components/marketing/MarketingShell';
import SeoHead, {
  buildBreadcrumbLd,
  buildFaqLd,
  buildOrganizationLd,
  graphLd,
} from '../components/seo/SeoHead';
import { SITE, absoluteUrl } from '../lib/site';

const KEYWORDS =
  'MaGrook, grokear, asistente IA, Matubyte, Matu AI, entender un tema, respuestas claras, chat IA Colombia';

const FAQ = [
  {
    q: '¿Qué es MaGrook?',
    a: 'Es la rama de Matubyte para grokear un tema: preguntas, contraste de ideas y respuestas que van al grano. Matu AI es el copiloto de negocio. EduCreator es el aula.',
  },
  {
    q: '¿En qué se diferencia de Matu AI?',
    a: 'Matu AI opera el negocio: copy, planes, agentes. MaGrook entiende lo que preguntas y te lo deja claro, sin el tono de copiloto corporativo.',
  },
  {
    q: '¿Necesito otra cuenta?',
    a: 'No. Entras con la misma cuenta de Matubyte. MaGrook abre su propio espacio en /grok. Los hilos no se mezclan con el chat de Matu AI ni con el aula.',
  },
  {
    q: '¿Es gratis?',
    a: 'Sí, con la cuota de tokens de tu plan. Pro y Team suben capacidad, igual que en Matu AI.',
  },
  {
    q: '¿Inventa lo que no sabe?',
    a: 'No debería. Si falta un dato, lo pide. Si no se puede afirmar, lo dice. Eso es grokear: ordenar el lío, no rellenarlo.',
  },
  {
    q: '¿Para qué lo uso de verdad?',
    a: 'Cuando tienes dos caminos, un concepto que no cierra, un sí-pero del equipo o un número que no te cuadra. Escribes el tema y te lo deja claro.',
  },
];

const STEPS = [
  {
    n: '01',
    t: 'Preguntas',
    d: 'El tema, lo que te traba, las dos opciones. Sin armar el brief perfecto.',
  },
  {
    n: '02',
    t: 'Grokea',
    d: 'Ordena el lío, pide el dato que falta y no inventa el resto.',
  },
  {
    n: '03',
    t: 'Te lo deja claro',
    d: 'Primero la versión corta. Después el contraste y el detalle, si lo pediste.',
  },
];

const USES = [
  {
    t: 'Dos caminos',
    d: 'Subir precio o bajar para vender. Contraste, trade-off y qué sí se puede afirmar.',
    color: '#ff5a1f',
    ink: '#fff',
  },
  {
    t: 'Un concepto',
    d: 'Te lo explicaron tres veces y sigue sin cerrar. Versión corta, después el detalle.',
    color: '#f4ed36',
    ink: '#1a1a1a',
  },
  {
    t: 'Un lío de notas',
    d: 'WhatsApps, un PDF y media idea. Qué es, qué no es, y el siguiente paso.',
    color: '#8584bd',
    ink: '#f9f5f2',
  },
  {
    t: 'Un sí, pero',
    d: 'El equipo no se pone de acuerdo. Criterio, riesgo y recomendación para hoy.',
    color: '#fff',
    ink: '#1a1a1a',
  },
];

const BRANCHES = [
  {
    to: '/',
    kicker: 'Negocio',
    t: 'Matu AI',
    d: 'Copiloto, modelos y agentes para operar el negocio.',
    extra: 'Copy, planes, WhatsApp, CRM.',
    color: '#8584bd',
    ink: '#f9f5f2',
  },
  {
    to: '/educreator',
    kicker: 'Aula',
    t: 'EduCreator',
    d: 'Pides el tema, armas el curso y sales con certificado.',
    extra: 'Módulos, quiz, horario, diploma.',
    color: '#b5c995',
    ink: '#1a1a1a',
  },
];

const TOPICS = [
  'precio',
  'oferta',
  'un conflicto',
  'un concepto',
  'dos caminos',
  'un número',
  'un sí-pero',
  'un brief',
  'un trade-off',
  'un PDF',
  'una duda',
  'un lío',
];

function GrokMock() {
  return (
    <div className="mg-mock" aria-hidden="true">
      <div className="mg-mock-bar">
        <span className="mg-mock-dot" />
        <span className="mg-mock-dot" style={{ background: '#f4ed36' }} />
        <span className="mg-mock-dot" style={{ background: '#b5c995' }} />
        <span className="mono ml-1 text-[11px] tracking-[0.1em] uppercase opacity-80">
          MaGrook · grokeando
        </span>
      </div>
      <div className="mg-mock-body">
        <p className="mg-mock-msg mg-mock-you">
          ¿Subo el precio o bajo para vender más?
        </p>
        <div className="mg-mock-msg mg-mock-ai">
          <strong>Corto</strong>
          No bajes. Sube si el valor se sostiene. Si no se sostiene, cambia la oferta, no el número.
        </div>
        <div className="mg-mock-msg mg-mock-ai">
          <strong>Contraste · falta un dato</strong>
          Bajar compra volumen y entrena descuento. Subir con prueba protege margen. Dime ticket medio y si el “no vendo” es precio o claridad.
        </div>
      </div>
      <div className="mg-mock-foot">
        El tema, la duda, las dos opciones…
        <span
          className="inline-flex h-8 items-center rounded-full bg-[#ff5a1f] px-3 text-[12px] font-extrabold text-white"
        >
          Grokear
        </span>
      </div>
    </div>
  );
}

export default function MagrookLanding() {
  const auth = useAuth();
  const navigate = useNavigate();
  const startTo = auth.user ? '/grok' : '/register?from=/grok';
  const startState = auth.user ? undefined : { from: '/grok' };
  const [openFaq, setOpenFaq] = useState(0);
  const [prompt, setPrompt] = useState('');

  const goPrompt = (event) => {
    event.preventDefault();
    const text = prompt.trim();
    if (auth.user) {
      navigate('/grok/c/new', text ? { state: { draft: text } } : undefined);
      return;
    }
    navigate('/register?from=/grok', { state: { from: '/grok' } });
  };

  const jsonLd = graphLd(
    buildOrganizationLd(),
    {
      '@type': 'SoftwareApplication',
      '@id': absoluteUrl('/magrook#app'),
      name: 'MaGrook',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: absoluteUrl('/magrook'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      creator: { '@id': absoluteUrl('/#org') },
    },
    buildFaqLd(FAQ, '/magrook#faq'),
    buildBreadcrumbLd([
      { name: 'Inicio', path: '/' },
      { name: 'MaGrook', path: '/magrook' },
    ])
  );

  const ticker = [...TOPICS, ...TOPICS];

  return (
    <MarketingShell variant="magrook">
      <SeoHead
        title="Grokea el tema"
        description="MaGrook entiende lo que preguntas y te lo deja claro. La rama de Matubyte para responder sin teatro, junto a Matu AI y EduCreator."
        path="/magrook"
        keywords={KEYWORDS}
        imageAlt="MaGrook de Matubyte: grokea el tema"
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
            MaGrook · {SITE.companyShort}
          </p>
          <h1 className="display anim-rise anim-rise-delay-1 m-0 max-w-[14ch] text-[clamp(52px,10vw,108px)] !leading-[0.8] !tracking-[-0.045em]">
            <span className="block text-[#ff5a1f]">Grokea.</span>
            <span className="block text-[#f7f4ef]">El</span>
            <span className="block text-[#f7f4ef]">tema.</span>
          </h1>
          <p className="anim-rise anim-rise-delay-2 mt-6 max-w-md text-[16px] font-medium leading-snug text-[rgba(249,245,242,0.9)] sm:text-[17px]">
            Preguntas. MaGrook entiende y te responde sin rodeos. La tercera rama de Matubyte, junto a Matu AI y EduCreator.
          </p>
          <div className="anim-rise anim-rise-delay-3 mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to={startTo}
              state={startState}
              className="mg-cta cta-label inline-flex h-12 items-center justify-center rounded-full bg-[#ff5a1f] px-5 text-[15px] !text-white no-underline"
            >
              {auth.user ? 'Abrir MaGrook' : 'Empezar en MaGrook'}
              <span aria-hidden="true" className="ml-1.5">
                →
              </span>
            </Link>
            <a
              href="#como"
              className="mg-cta cta-label inline-flex h-12 items-center justify-center rounded-full border-[1.5px] border-[#f7f4ef] px-5 text-[15px] !text-[#f7f4ef] no-underline"
            >
              Cómo grokea
            </a>
          </div>
          <div className="mg-stats">
            <p className="mg-stat">
              <strong>1 cuenta</strong>
              <span>La de Matubyte. Sin registro extra.</span>
            </p>
            <p className="mg-stat">
              <strong>Hilo propio</strong>
              <span>No se mezcla con Matu AI ni el aula.</span>
            </p>
            <p className="mg-stat">
              <strong>Al grano</strong>
              <span>Corto primero. Detalle si lo pides.</span>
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
            Versión corta primero
          </span>
          <span
            className="mg-stamp bg-white text-[#1a1a1a]"
            style={{ bottom: 28, left: -18, transform: 'rotate(-7deg)' }}
          >
            Sin teatro
          </span>
          <GrokMock />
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

      <section className="bg-[#f4efe6] px-5 py-16 text-[#1a1a1a] md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Tres ramas</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
          Matu AI. EduCreator. MaGrook.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] font-semibold leading-snug text-[#3a3632]">
          Tres productos. Una cuenta. Cada uno tiene un trabajo y no se pisa al otro.
        </p>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {BRANCHES.map((item) => (
            <Link
              key={item.t}
              to={item.to}
              className="mg-card-link"
              style={{ background: item.color, color: item.ink }}
            >
              <p className="mono opacity-80">{item.kicker}</p>
              <h3 className="display mt-3 text-[32px] leading-none">{item.t}</h3>
              <p className="mt-3 text-[15px] font-bold leading-snug">{item.d}</p>
              <p className="mt-auto pt-6 text-[13px] font-semibold opacity-80">{item.extra}</p>
            </Link>
          ))}
          <div
            className="mg-card-static text-white"
            style={{ background: '#ff5a1f' }}
          >
            <p className="mono opacity-80">Entender</p>
            <h3 className="display mt-3 text-[32px] leading-none">MaGrook</h3>
            <p className="mt-3 text-[15px] font-bold leading-snug">
              Grokea lo que preguntas y te lo deja claro.
            </p>
            <p className="mt-auto pt-6 text-[13px] font-semibold opacity-80">
              Preguntas, contraste, versión corta.
            </p>
          </div>
        </div>
      </section>

      <section
        id="como"
        className="bg-[#f4efe6] px-5 pb-16 text-[#1a1a1a] md:px-10 lg:px-14"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div>
            <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Cómo grokea</p>
            <h2 className="display m-0 max-w-xl text-[clamp(32px,5vw,56px)] !leading-[0.88]">
              Tres gestos. Cero teatro.
            </h2>
            <p className="mt-4 max-w-md text-[16px] font-semibold leading-snug text-[#3a3632]">
              No es un copiloto de negocio ni un aula. Es el espacio para entender el tema ahora.
            </p>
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
          <div className="relative">
            <p className="mono mb-3 tracking-[0.16em] text-[#8a847c] lg:hidden">Producto en uso</p>
            <span
              className="mg-stamp hidden bg-[#1a1a1a] text-[#f4ed36] lg:inline-flex"
              style={{ top: -16, right: 16 }}
            >
              Producto en uso
            </span>
            <GrokMock />
            <p className="mt-4 text-[13px] font-bold leading-snug text-[#6b665f]">
              Así responde: corto primero, contraste después, y el dato que falta en vez de inventarlo.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#1a1a1a] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[rgba(249,245,242,0.55)]">Para qué</p>
        <h2 className="display m-0 max-w-2xl text-[clamp(32px,5vw,56px)] !leading-[0.88] text-[#f7f4ef]">
          El tema que te traba.
        </h2>
        <p className="mt-4 max-w-lg text-[16px] font-semibold leading-snug text-white/75">
          No hace el curso. No opera el negocio. Grokea lo que no te cierra y te lo deja usable.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {USES.map((item) => (
            <article
              key={item.t}
              className="mg-use"
              style={{ background: item.color, color: item.ink }}
            >
              <p className="mono opacity-70">Caso</p>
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
        <div
          className="mg-paper anim-bob hidden h-28 w-24 rotate-[-10deg] bg-[#f4ed36] lg:block"
          style={{ top: 24, right: 48 }}
        />
        <div
          className="mg-paper anim-float hidden h-16 w-16 rotate-[12deg] bg-[#1a1a1a] lg:block"
          style={{ bottom: 32, right: 180 }}
        />
        <h2 className="display m-0 max-w-xl text-[clamp(36px,6vw,68px)] !leading-[0.88]">
          Grokea el tema.
        </h2>
        <p className="mt-4 max-w-md text-[16px] font-semibold leading-snug">
          Pide el tema, estúdialo en EduCreator o ciérralo en Matu AI. MaGrook es para entenderlo ya.
        </p>
        <form className="mg-askbar" onSubmit={goPrompt}>
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="El tema, la duda, las dos opciones…"
            maxLength={4000}
            aria-label="Tema para grokear"
          />
          <button type="submit">{auth.user ? 'Grokear' : 'Empezar'}</button>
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
