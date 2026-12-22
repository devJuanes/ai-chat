import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../lib/auth';
import BrandLogo from '../components/BrandLogo';
import MarketingShell from '../components/marketing/MarketingShell';
import SeoHead, { buildBreadcrumbLd, buildFaqLd, buildOrganizationLd, graphLd } from '../components/seo/SeoHead';
import { absoluteUrl } from '../lib/site';
import { ENGLISH_HOY, ENGLISH_LOGIN, ENGLISH_REGISTER } from '../lib/englishPaths';
import { hasApp } from '../lib/apps';
import { COURSE_UNITS, LEVELS, LESSONS } from '../core/englishCurriculum';
import './english/english.css';

const SEO_TITLE = 'Aprende inglés con ruta, voz y tutor';
const SEO_DESCRIPTION =
  'MatuEnglish es la app de Matubyte para aprender inglés. Prueba de nivel, lecciones de A1 a B2, repaso, práctica oral y tutor en español. Para hispanohablantes en Colombia.';

const FAQ = [
  { q: '¿Qué es MatuEnglish?', a: 'Es la app de Matubyte para aprender inglés. Haces una prueba de nivel, sigues lecciones cortas, practicas con juegos, lees mini historias y conversas en inglés. También hay una sección para niños. Las explicaciones van en español.' },
  { q: '¿Qué voy a aprender?', a: 'De A1 a B2. En A1: presentarte, familia, trabajo, rutina, hora, casa, ciudad, restaurante, compras, salud, clima y planes. En A2: contar el pasado, viajar, comparar, dar consejos, hacer planes y hablar de tu experiencia. En B1: opinar, entrevistas de trabajo, condiciones, reclamos y negociar. En B2: correos formales, debatir, presentar, liderar y contar historias. Cada lección trae vocabulario, una regla, audio y un quiz.' },
  { q: '¿Qué voy a hablar?', a: 'Frases de uso real: presentarte, pedir en un café, preguntar una ruta, decir cómo te sientes, dar una opinión, hablar de trabajo, escribir un correo y defender una idea con matices.' },
  { q: '¿Para quién es?', a: 'Para quien empieza de cero y para quien ya entiende algo pero no habla con soltura. El recorrido va de A1 a B2.' },
  { q: '¿Necesito otra cuenta?', a: 'La cuenta es la misma de Matubyte, pero MatuEnglish tiene su propio registro. Si ya tienes cuenta en otra app, activas MatuEnglish con ese correo y esa contraseña. No se crea una cuenta duplicada. Si solo tienes inglés, no entras a MatuTrade ni a las otras apps hasta registrarte ahí.' },
  { q: '¿Es un título oficial?', a: 'No. El avance y el cierre de nivel son internos de la app. No reemplazan un examen ni un certificado de una institución.' },
  { q: '¿Cómo practico la pronunciación?', a: 'Escuchas la frase, la dices y ves qué se entendió. En Chrome, Edge o Safari puedes hablar; en otros navegadores, escribes. No es una calificación oficial.' },
  { q: '¿Qué hace el tutor?', a: 'Corrige frases, explica el error en español y propone una práctica corta. No reemplaza a un profesor.' },
  { q: '¿Mis datos son míos?', a: 'Sí. En Ajustes puedes exportar o borrar tu progreso. El tratamiento sigue la Ley 1581 de 2012.' },
];

const SPEAK = [
  ['A1', 'Hello, my name is Ana. Nice to meet you.', 'Saludar y presentarte.'],
  ['A1', 'I would like coffee and bread, please.', 'Pedir en un café o restaurante.'],
  ['A2', 'How do I get to the airport?', 'Pedir una ruta y comprar un tiquete.'],
  ['A2', 'I have a headache. Where is the pharmacy?', 'Decir cómo te sientes.'],
  ['B1', 'In my opinion, speaking every day is the best practice.', 'Dar una opinión y defenderla.'],
  ['B1', 'I have experience in sales and I can join the meeting.', 'Hablar de trabajo.'],
  ['B2', 'Dear Ana, could you please send the file? Kind regards.', 'Escribir y decir un correo formal.'],
  ['B2', 'On the one hand it is useful. On the other hand, it takes time.', 'Debatir con matices.'],
];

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
      className="en-hero-video"
      src={ready ? '/media/matuenglish-hero-web.mp4' : undefined}
      poster="/media/matuenglish-hero-web.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload={ready ? 'metadata' : 'none'}
      aria-label="Persona estudiando inglés con un libro de vocabulario"
    />
  );
}

export default function MatuEnglishLanding() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);
  const englishReady = !auth.user || Boolean(auth.profile);
  const englishIn = Boolean(auth.user && auth.profile && hasApp(auth.profile, 'matuenglish'));
  const startTo = !englishReady || englishIn ? ENGLISH_HOY : ENGLISH_REGISTER;
  const startState = auth.user ? undefined : { from: ENGLISH_HOY };

  const jsonLd = graphLd(
    buildOrganizationLd(),
    {
      '@type': 'SoftwareApplication',
      '@id': absoluteUrl('/matuenglish#app'),
      name: 'MatuEnglish',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      inLanguage: 'es-CO',
      url: absoluteUrl('/matuenglish'),
      description: SEO_DESCRIPTION,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'COP' },
    },
    buildFaqLd(FAQ, '/matuenglish#faq'),
    buildBreadcrumbLd([{ name: 'MatuEnglish', path: '/matuenglish' }])
  );

  return (
    <MarketingShell variant="matuenglish">
      <SeoHead
        title={SEO_TITLE}
        brand="MatuEnglish"
        description={SEO_DESCRIPTION}
        path="/matuenglish"
        keywords="MatuEnglish, aprender inglés, inglés A1, práctica oral, tutor de inglés, Matubyte, Colombia"
        jsonLd={jsonLd}
      />

      <section className="en-hero px-5 pb-12 pt-8 md:px-10 lg:px-14">
        <div className="en-hero-copy">
          <p className="mono mb-4 tracking-[0.16em] text-[#ffb703]">Inglés · MatuEnglish</p>
          <h1 className="display m-0 text-[clamp(40px,7vw,76px)] !leading-[0.88]">Habla de verdad.</h1>
          <p className="mt-6 max-w-xl text-[17px] font-medium leading-snug text-[rgba(247,241,230,0.9)]">
            MatuEnglish te ubica, te da una lección corta y te pone a hablar. Explica en español. Practica en inglés. Sin prometer fluidez en 30 días.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to={startTo} state={startState} className="en-btn is-primary" onClick={(event) => {
              if (!englishIn) return;
              event.preventDefault();
              navigate(ENGLISH_HOY);
            }}>
              {!englishReady || englishIn ? 'Abrir mi ruta' : 'Crear cuenta gratis'}
            </Link>
            {englishIn ? null : <Link to={ENGLISH_LOGIN} className="en-btn">Entrar</Link>}
            <a href="#como" className="en-btn">Ver cómo funciona</a>
          </div>
        </div>
        <div className="en-stage">
          <HeroVideo />
        </div>
      </section>

      <section id="como" className="bg-[#f4efe4] px-5 py-16 text-[#142033] md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Cómo funciona</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,52px)] !leading-[0.9]">Prueba, lección, voz.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['01', 'Te ubicamos', 'Ocho preguntas. Quedas en A1, A2, B1 o B2. No hay ranking ni porcentaje inventado.'],
            ['02', 'Estudias corto', 'Vocabulario, una regla, audio y un quiz. Ganas hasta tres estrellas por lección.'],
            ['03', 'Hablas', 'Oyes el modelo, dices la frase y, si quieres, el tutor corrige lo que escribiste.'],
          ].map(([n, t, d]) => (
            <article key={n} className="en-card">
              <p className="mono">{n}</p>
              <h3 className="display mt-2 text-[28px] leading-none">{t}</h3>
              <p className="mt-3 font-semibold">{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="aprender" className="bg-[#102033] px-5 py-16 md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#ffb703]">Qué vas a aprender</p>
        <h2 className="display m-0 text-[clamp(32px,5vw,52px)] !leading-[0.9]">De A1 a B2, lección por lección.</h2>
        <p className="mt-4 max-w-2xl font-semibold text-[rgba(247,241,230,0.85)]">Hoy hay {LESSONS.length} lecciones. Las nuevas traen vocabulario, una regla, audio, un quiz y una frase para decir en voz alta. Al cerrar cada unidad hay un repaso.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {LEVELS.map((level) => (
            <article key={level.id} className="en-card" style={{ background: '#173049', color: '#f7f1e6' }}>
              <h3>{level.name}</h3>
              <p>{level.blurb}</p>
              <ul className="en-learn">
                {/* Con curso completo se muestran las unidades; si no, las lecciones sueltas. */}
                {(COURSE_UNITS[level.id] || LESSONS.filter((lesson) => lesson.level === level.id)).map((item) => (
                  <li key={item.id}>
                    <strong>{item.title}</strong>
                    <span>{item.subtitle || item.goal}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="hablar" className="bg-[#f4efe4] px-5 py-16 text-[#142033] md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Qué vas a hablar</p>
        <h2 className="display m-0 max-w-3xl text-[clamp(32px,5vw,52px)] !leading-[0.9]">Frases reales, no listas sueltas.</h2>
        <p className="mt-4 max-w-2xl font-semibold">Cada lección cierra con una frase. La oyes, la dices y, si quieres, el tutor corrige lo que escribiste.</p>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {SPEAK.map(([level, phrase, use]) => (
            <article key={phrase} className="en-card">
              <p className="mono">{level}</p>
              <h3 className="mt-2 text-[20px] font-extrabold leading-snug">{phrase}</h3>
              <p className="mt-2 font-semibold">{use}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#f4efe4] px-5 py-16 text-[#142033] md:px-10 lg:px-14">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="en-card">
            <p className="mono">Sí hace</p>
            <h3 className="display mt-2 text-[30px] leading-none">Te pone a practicar</h3>
            <p className="mt-3 font-semibold">Ruta, quiz, repaso, micrófono y tutor. El progreso se guarda en tu cuenta.</p>
          </article>
          <article className="en-card" style={{ background: '#142033', color: '#f7f1e6' }}>
            <p className="mono">No hace</p>
            <h3 className="display mt-2 text-[30px] leading-none">No vende un milagro</h3>
            <p className="mt-3 font-semibold">No certifica un nivel oficial ni promete que hablarás como nativo en un mes.</p>
          </article>
        </div>
      </section>

      <section id="faq" className="en-faq-wrap px-5 py-16 md:px-10 lg:px-14">
        <p className="mono mb-3 tracking-[0.16em] text-[#8a847c]">Preguntas</p>
        <h2 className="display m-0 text-[clamp(32px,5vw,52px)] !leading-[0.9] text-[#142033]">Lo que conviene saber antes de entrar.</h2>
        <div className="en-faq mt-8 grid gap-3">
          {FAQ.map((item, index) => (
            <article key={item.q} className={`en-faq-item${openFaq === index ? ' is-open' : ''}`}>
              <button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                <span>{item.q}</span>
                <span aria-hidden="true">{openFaq === index ? '–' : '+'}</span>
              </button>
              {openFaq === index ? <p>{item.a}</p> : null}
            </article>
          ))}
        </div>
        <div className="mt-10 flex items-center gap-3">
          <BrandLogo size={36} decorative />
          <p className="m-0 font-semibold text-[#142033]">MatuEnglish · MatByte S.A.S. · Colombia</p>
        </div>
      </section>
    </MarketingShell>
  );
}
