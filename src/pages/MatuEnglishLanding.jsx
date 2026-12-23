import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Star, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import MarketingShell from '../components/marketing/MarketingShell';
import SeoHead, { buildBreadcrumbLd, buildFaqLd, buildOrganizationLd, graphLd } from '../components/seo/SeoHead';
import { absoluteUrl } from '../lib/site';
import { ENGLISH_HOY, ENGLISH_LOGIN, ENGLISH_WAITLIST } from '../lib/englishPaths';
import { ENGLISH_LESSONS, SEO_APPS } from '../core/seo';
import { EarGame } from './english/EarGame';
import { KidsWorld } from './english/KidsWorld';
import { LessonTour, Mistakes, Moments, Progress } from './english/LandingSections';
import { LessonPathDemo } from './english/LessonPathDemo';
import { BIG_TITLE, TITLE, WRAP } from './english/landingStyles';
import { Lori } from './english/Lori';
import { LoriChatDemo } from './english/LoriChatDemo';
import { PairsDemo } from './english/PairsDemo';
import { StoryDemo } from './english/StoryDemo';
import { speakEnglish } from './english/speech';
import { Button } from './english/ui';
import './english/english.css';

// No importa el curso (englishCurriculum): pesa mucho y aquí solo se resume.

const HERO_BUTTON = 'whitespace-nowrap max-sm:h-14 max-sm:!px-2 max-[359px]:text-[15px] max-[359px]:[&_svg]:hidden';

const TRY = [
  { before: 'I', after: '25 years old.', es: 'Tengo 25 años.', options: ['have', 'am'], answer: 'am', why: 'En inglés la edad va con to be: I am, no I have.' },
  { before: 'Yesterday I', after: 'to the beach.', es: 'Ayer fui a la playa.', options: ['went', 'go'], answer: 'went', why: 'Ya pasó, así que go cambia a went.' },
  { before: 'She', after: 'coffee every day.', es: 'Ella toma café todos los días.', options: ['drink', 'drinks'], answer: 'drinks', why: 'Con she, he o it, el verbo lleva una s.' },
];

const LEVELS = [
  ['A1', 'Principiante', 'Te presentas, pides comida y hablas de tu día.', 'bg-en-sun'],
  ['A2', 'Básico', 'Cuentas lo que hiciste y te mueves en un viaje.', 'bg-en-brand'],
  ['B1', 'Intermedio', 'Opinas, trabajas y resuelves problemas.', 'bg-en-sky'],
  ['B2', 'Independiente', 'Debates, negocias y suenas natural.', 'bg-en-ok'],
];

const FAQ = [
  { q: '¿Cuándo puedo entrar?', a: 'Estamos preparando la apertura. Únete a la lista de espera con tu nombre, correo y WhatsApp, y te avisamos cuando puedas crear tu cuenta.' },
  { q: 'Empiezo de cero. ¿Me sirve?', a: 'Sí. A1 empieza con los saludos y todo se explica en español. Si ya sabes algo, una prueba corta te dice en qué nivel entrar.' },
  { q: '¿Funciona en el celular?', a: 'Sí, desde el navegador y sin instalar nada. Para hablar con el micrófono usa Chrome, Edge o Safari.' },
  { q: '¿Necesito otra cuenta si ya uso Matubyte?', a: 'No. Entras con el mismo correo y la misma contraseña.' },
  { q: '¿Da un certificado oficial?', a: 'No. Tu avance y tus niveles son de la app y no reemplazan un examen oficial.' },
];

/** Un ejercicio de verdad para probar la app sin crear cuenta. */
function TryIt({ startTo }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState('');
  const [hits, setHits] = useState(0);
  const item = TRY[step];
  const good = picked === item?.answer;

  function pick(option) {
    if (picked) return;
    setPicked(option);
    if (option === item.answer) setHits((n) => n + 1);
    speakEnglish(`${item.before} ${item.answer} ${item.after}`);
  }

  if (!item) {
    return (
      <div className="flex min-h-105 flex-col items-center justify-center gap-4 rounded-4xl bg-en-surface p-6 text-center sm:p-8">
        <Lori mood="cheer" size={150} />
        <p className="flex gap-1.5" role="img" aria-label={`${hits} de 3 aciertos`}>
          {TRY.map((q, i) => <Star key={q.es} size={34} aria-hidden="true" className={i < hits ? 'fill-en-sun text-en-sun' : 'text-en-line'} />)}
        </p>
        <p className="text-2xl font-bold">{hits === 3 ? '¡Tres de tres!' : 'Así se aprende aquí'}</p>
        <p className="max-w-xs text-en-soft">Esto fue una muestra. Tu ruta empieza donde tú estás.</p>
        <Button to={startTo} variant="primary" size="lg" iconEnd={ArrowRight} className="max-sm:h-14 max-sm:w-full">Seguir aprendiendo</Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-105 flex-col rounded-4xl bg-en-surface p-5 sm:p-8">
      <div className="flex items-center gap-2" role="img" aria-label={`Pregunta ${step + 1} de 3`}>
        {TRY.map((q, i) => <span key={q.es} className={`h-2.5 flex-1 rounded-full ${i < step || (i === step && picked) ? 'bg-en-sun' : 'bg-en-raised'}`} />)}
      </div>
      <div className="mt-6 flex items-end gap-3">
        <Lori mood={!picked ? 'think' : good ? 'cheer' : 'happy'} size={92} />
        <p className="mb-3 rounded-3xl rounded-bl-md bg-en-text px-4 py-3 font-bold text-en-ink">{item.es}</p>
      </div>
      <p lang="en" className="mt-6 text-[clamp(22px,2.6vw,28px)] font-bold leading-snug">
        {item.before}{' '}
        <span className={`inline-block min-w-20 border-b-4 px-1 text-center ${picked ? 'border-en-ok text-en-ok' : 'border-en-line'}`}>{picked ? item.answer : '\u00a0'}</span>{' '}
        {item.after}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {item.options.map((option) => {
          const right = picked && option === item.answer;
          const wrong = picked === option && !right;
          return (
            <Button key={option} lang="en" size="lg" variant={right ? 'ok' : wrong ? 'danger' : 'outline'} disabled={Boolean(picked) && !right && !wrong} icon={right ? Check : wrong ? X : undefined} onClick={() => pick(option)} className="text-lg">
              {option}
            </Button>
          );
        })}
      </div>
      <div className="mt-auto flex min-h-21 items-end justify-between gap-4 pt-5" aria-live="polite">
        {picked ? (
          <>
            <p className="self-center text-[15px] text-en-soft"><b className={good ? 'text-en-ok' : 'text-en-bad'}>{good ? '¡Bien!' : 'Casi.'}</b> {item.why}</p>
            <Button variant="primary" onClick={() => { setPicked(''); setStep(step + 1); }} className="self-center">Seguir</Button>
          </>
        ) : <p className="self-center text-[15px] text-en-soft">Pruébalo: toca la palabra que falta.</p>}
      </div>
    </div>
  );
}

function Feature({ title, text, className = '', children }) {
  return (
    <article className={`flex flex-col justify-between gap-7 overflow-hidden rounded-4xl p-6 sm:p-8 ${className}`}>
      <div>
        <h3 className="m-0 text-2xl font-bold tracking-[-0.02em] sm:text-[28px]">{title}</h3>
        <p className="mt-2 max-w-md text-[17px] leading-snug opacity-90">{text}</p>
      </div>
      {children}
    </article>
  );
}

export default function MatuEnglishLanding() {
  const auth = useAuth();
  // Cualquier cuenta de Matubyte entra directo; el resto se une a la lista de espera.
  const inside = Boolean(auth.user);
  const startTo = inside ? ENGLISH_HOY : ENGLISH_WAITLIST;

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
      description: SEO_APPS.matuenglish.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'COP' },
    },
    buildFaqLd(FAQ, '/matuenglish#faq'),
    buildBreadcrumbLd([{ name: 'MatuEnglish', path: '/matuenglish' }])
  );

  return (
    <MarketingShell variant="matuenglish">
      <SeoHead path="/matuenglish" jsonLd={jsonLd} />

      <section className={`${WRAP} grid items-center gap-10 pb-16 pt-8 min-[980px]:min-h-[calc(100dvh-68px)] min-[980px]:grid-cols-[1.05fr_1fr] min-[980px]:gap-14 min-[980px]:py-10`}>
        <div>
          <h1 className="m-0 text-balance text-[clamp(44px,7vw,80px)] font-bold leading-[0.98] tracking-[-0.045em]">
            Aprende inglés <span className="text-en-sun">hablando.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-snug text-en-soft sm:text-xl">
            Lecciones cortas, juegos y Lori, una lorita que conversa contigo y te corrige en español.
          </p>
          {/* En celular van lado a lado, a mitades iguales. */}
          <div className={`mt-8 grid gap-3 sm:flex ${inside ? '' : 'grid-cols-2'}`}>
            {inside ? null : <Button to={ENGLISH_LOGIN} variant="outline" size="lg" className={HERO_BUTTON}>Ya tengo cuenta</Button>}
            <Button to={startTo} variant="primary" size="lg" iconEnd={ArrowRight} className={HERO_BUTTON}>{inside ? 'Abrir mi ruta' : 'Empezar gratis'}</Button>
          </div>
        </div>
        <TryIt startTo={startTo} />
      </section>

      <section id="incluye" className={`${WRAP} scroll-mt-6 pb-12 pt-4 md:py-16`}>
        <h2 className={BIG_TITLE}>
          <span className="text-en-sun">Habla</span>, <span className="text-en-ok">juega</span> y <span className="text-en-sky">lee</span>
          <br />en inglés
        </h2>
        <p className="mt-4 max-w-lg text-balance text-lg leading-snug text-en-soft sm:text-xl">Cuatro formas de practicar, para que ningún día sea igual.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-6 md:gap-5">
          <Feature title="Habla con Lori" text="Llámala o escríbele. Te responde en inglés y te muestra cómo se dice mejor." className="bg-en-sun text-en-ink md:col-span-4">
            <div className="flex items-end gap-3 sm:gap-5">
              <Lori mood="talk" size={116} className="hidden sm:block" />
              <LoriChatDemo />
            </div>
          </Feature>
          <Feature title="Lecciones cortas" text="Ocho palabras, una regla y un diálogo. Ganas hasta tres estrellas." className="bg-en-surface md:col-span-2">
            <LessonPathDemo />
          </Feature>
          <Feature title="Juegos" text="Parejas, memoria, dictado y contrarreloj con las palabras que más te cuestan." className="bg-en-surface md:col-span-6 lg:col-span-3">
            <PairsDemo />
          </Feature>
          <Feature title="Mini historias" text="Libros cortos con audio. Tocas una palabra y ves qué significa. Este se lee aquí mismo." className="bg-en-surface md:col-span-6 lg:col-span-3">
            <StoryDemo />
          </Feature>
        </div>
      </section>

      <LessonTour />

      <section id="niveles" className={`${WRAP} scroll-mt-6 py-12 md:py-16`}>
        <h2 className={BIG_TITLE}><span className="text-en-sky">{ENGLISH_LESSONS}</span> lecciones,<br /><span className="text-en-brand">de cero</span> <span className="text-en-ok">a B2</span></h2>
        <p className="mt-3 max-w-xl text-lg text-en-soft">Una prueba corta te dice dónde empezar. Cierras un nivel y se abre el siguiente.</p>
        <ol className="relative m-0 mt-10 grid list-none gap-8 p-0 md:grid-cols-4 md:gap-6">
          <span aria-hidden="true" className="absolute bottom-10 left-[30px] top-8 w-1.5 rounded-full bg-en-raised md:bottom-auto md:left-8 md:right-1/4 md:top-[29px] md:h-1.5 md:w-auto" />
          {LEVELS.map(([id, name, text, tone]) => (
            <li key={id} className="relative flex gap-5 md:block">
              <span className={`grid size-16 shrink-0 place-items-center rounded-full text-xl font-bold text-en-ink ring-8 ring-en-bg ${tone}`}>{id}</span>
              <div className="md:mt-5">
                <h3 className="m-0 text-xl font-bold">{name}</h3>
                <p className="mt-1.5 max-w-xs text-en-soft">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Moments />
      <Mistakes />
      <EarGame />

      <KidsWorld to={startTo} inside={inside} />

      <Progress />

      <section id="faq" className={`${WRAP} grid scroll-mt-6 gap-8 py-12 md:py-16 min-[900px]:grid-cols-[0.8fr_1.2fr] min-[900px]:gap-14`}>
        <h2 className={BIG_TITLE}><span className="text-en-ok">Antes</span> de <span className="text-en-sun">empezar</span></h2>
        <div>
          {FAQ.map((item) => (
            <details key={item.q} name="faq" className="group border-b-2 border-en-raised first:border-t-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-5 text-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-en-sun [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown size={22} aria-hidden="true" className="shrink-0 text-en-sun transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-xl pb-5 text-[17px] leading-relaxed text-en-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${WRAP} pb-10 pt-6`}>
        <div className="flex flex-col items-center gap-6 rounded-4xl bg-en-brand px-6 py-10 text-center text-en-ink sm:flex-row sm:px-10 sm:text-left">
          <div className="grid size-36 shrink-0 place-items-center rounded-full bg-en-ink"><Lori mood="wave" size={104} /></div>
          <div className="flex-1">
            <h2 className={TITLE}>Tu primera lección dura seis minutos</h2>
          </div>
          <Button to={startTo} variant="dark" size="lg" iconEnd={ArrowRight} className="max-sm:h-14 max-sm:w-full">{inside ? 'Abrir mi ruta' : 'Empezar gratis'}</Button>
        </div>
      </section>
    </MarketingShell>
  );
}
