import { useRef, useState } from 'react';
import { BookOpen, Briefcase, Check, Coffee, HeartPulse, Languages, ListChecks, MessagesSquare, Plane, Pointer, Star, Target, Trophy, Users, Volume2, WandSparkles, X } from 'lucide-react';
import { Friend } from './Friends';
import { BIG_TITLE, SECTION } from './landingStyles';
import { LessonWheel } from './LessonWheel';
import { Lori } from './Lori';
import { StreakDemo } from './StreakDemo';
import { speakEnglish } from './speech';
import { playOk, playWin } from './sounds';
import { SpeakButton } from './ui';
import { useOnScreen } from './useOnScreen';

const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-en-text';

const STEPS = [
  { id: 'words', icon: Languages, name: 'Palabras', text: 'Ocho palabras nuevas, con audio y un ejemplo traducido.' },
  { id: 'rule', icon: BookOpen, name: 'Regla', text: 'Una sola regla, explicada en español y con el error típico.' },
  { id: 'talk', icon: MessagesSquare, name: 'Diálogo', text: 'Una conversación corta para oír todo en contexto.' },
  { id: 'quiz', icon: ListChecks, name: 'Ejercicios y quiz', text: 'Completas, ordenas, escuchas y hablas. Al final salen tus estrellas.', short: 'Practicas y ganas estrellas.' },
];

function StepPreview({ id }) {
  if (id === 'words') {
    return (
      <div className="flex items-center gap-4 rounded-3xl bg-en-raised p-5">
        <SpeakButton text="Breakfast. I have breakfast at seven." tone="bg-en-sun text-en-ink hover:bg-[#ffc83d]" />
        <div>
          <p lang="en" className="text-2xl font-bold">breakfast</p>
          <p className="text-en-soft">desayuno</p>
          <p lang="en" className="mt-2">I have breakfast at seven.</p>
        </div>
      </div>
    );
  }
  if (id === 'rule') {
    return (
      <div className="grid gap-3">
        <p className="text-lg">Con <b lang="en">he</b>, <b lang="en">she</b> o <b lang="en">it</b>, el verbo termina en <b className="text-en-sun">s</b>.</p>
        <p lang="en" className="flex items-center gap-3 rounded-2xl bg-en-bad-tint px-4 py-3 text-lg text-en-bad"><X size={20} aria-label="Mal" className="shrink-0" /> She work here.</p>
        <p lang="en" className="flex items-center gap-3 rounded-2xl bg-en-ok-tint px-4 py-3 text-lg text-en-ok"><Check size={20} aria-label="Bien" className="shrink-0" /> She works here.</p>
      </div>
    );
  }
  if (id === 'talk') {
    return (
      <div lang="en" className="grid gap-3 text-lg">
        <p className="w-fit max-w-[88%] rounded-3xl rounded-bl-md bg-en-raised px-4 py-2.5">What time do you get up?</p>
        <p className="w-fit max-w-[88%] justify-self-end rounded-3xl rounded-br-md bg-en-sky px-4 py-2.5 text-en-ink">I get up at six.</p>
        <p className="w-fit max-w-[88%] rounded-3xl rounded-bl-md bg-en-raised px-4 py-2.5">Wow, that is early!</p>
      </div>
    );
  }
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <Lori mood="cheer" size={112} />
      <p className="flex gap-1" role="img" aria-label="Tres estrellas">{[1, 2, 3].map((n) => <Star key={n} size={38} aria-hidden="true" className="fill-en-sun text-en-sun" />)}</p>
      <p className="text-xl font-bold">¡Lección completa!</p>
    </div>
  );
}

/** Una lección por dentro, paso a paso. */
export function LessonTour() {
  const [open, setOpen] = useState('words');
  return (
    <section id="leccion" className={SECTION}>
      <h2 className={BIG_TITLE}>Así es una <span className="text-en-sun">lección</span><br /><span className="text-en-ok">por</span> <span className="text-en-sky">dentro</span></h2>
      {/* Celular y tablet: rueda pegada a la izquierda. PC: lista con el ejemplo al lado. */}
      <div className="mt-6 grid items-center md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-6 lg:hidden">
        <div className="-mx-5 md:-ml-10 md:mr-0"><LessonWheel steps={STEPS} open={open} onOpen={setOpen} /></div>
        <div aria-live="polite" className="mt-3 grid min-h-64 content-center rounded-4xl bg-en-surface p-5 md:mt-0 md:min-h-80 md:p-7"><div key={open} className="en-pair-word"><StepPreview id={open} /></div></div>
      </div>
      <div className="mt-8 hidden grid-cols-2 items-stretch gap-10 lg:grid">
        <div className="grid content-start gap-2">
          {STEPS.map(({ id, icon: Icon, name, text }) => (
            <button key={id} type="button" aria-pressed={open === id} onClick={() => setOpen(id)} className={`flex w-full cursor-pointer items-start gap-4 rounded-3xl border-0 p-5 text-left font-[inherit] transition-colors ${FOCUS} ${open === id ? 'bg-en-text text-en-ink' : 'bg-transparent text-en-text hover:bg-en-surface'}`}>
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${open === id ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-sun'}`}><Icon size={24} aria-hidden="true" /></span>
              <span>
                <span className="block text-xl font-bold">{name}</span>
                <span className="mt-0.5 block text-[17px] leading-snug opacity-85">{text}</span>
              </span>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="grid min-h-80 content-center rounded-4xl bg-en-surface p-10"><StepPreview id={open} /></div>
      </div>
    </section>
  );
}

const MOMENTS = [
  { id: 'cafe', icon: Coffee, name: 'En un café', en: 'Can I have a coffee, please?', es: '¿Me das un café, por favor?', tone: 'bg-en-sun' },
  { id: 'trip', icon: Plane, name: 'De viaje', en: 'Excuse me, where is gate twelve?', es: 'Disculpa, ¿dónde está la puerta doce?', tone: 'bg-en-sky' },
  { id: 'job', icon: Briefcase, name: 'En una entrevista', en: 'I have worked in sales for three years.', es: 'He trabajado en ventas durante tres años.', tone: 'bg-en-ok' },
  { id: 'doctor', icon: HeartPulse, name: 'En el médico', en: 'My back has hurt since Monday.', es: 'Me duele la espalda desde el lunes.', tone: 'bg-en-bad' },
  { id: 'friends', icon: Users, name: 'Con amigos', en: 'Do you want to go out tonight?', es: '¿Quieres salir esta noche?', tone: 'bg-en-brand' },
];

/** Situaciones reales: se elige una y se oye la frase. */
export function Moments() {
  const [open, setOpen] = useState('cafe');
  const row = useRef(null);
  const item = MOMENTS.find((moment) => moment.id === open);

  // El botón tocado queda en el centro, y así se asoman los de al lado.
  function center(button) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.current.scrollTo({ left: button.offsetLeft - (row.current.clientWidth - button.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }

  return (
    <section id="momentos" className={SECTION}>
      <h2 className={`${BIG_TITLE} max-w-4xl`}><span className="text-en-ok">Inglés</span> para lo que <span className="text-en-sky">te pasa</span> <span className="text-en-sun">de verdad</span></h2>
      {/* Celular y tablet: una sola fila, de borde a borde, que se desliza hacia los lados. */}
      <div ref={row} className="en-row relative -mx-5 mt-6 flex gap-2.5 overflow-x-auto px-5 py-1 md:-mx-10 md:px-10 lg:mx-0 lg:px-0">
        {MOMENTS.map(({ id, icon: Icon, name, en }) => (
          <button key={id} type="button" aria-pressed={open === id} onClick={(event) => { setOpen(id); center(event.currentTarget); speakEnglish(en); }} className={`inline-flex min-h-12 shrink-0 whitespace-nowrap cursor-pointer items-center gap-2 rounded-2xl border-0 px-4 font-[inherit] text-base font-bold transition-colors ${FOCUS} ${open === id ? 'bg-en-text text-en-ink' : 'bg-en-surface text-en-text hover:bg-en-raised'}`}>
            <Icon size={19} aria-hidden="true" />{name}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={`mt-5 flex min-h-64 flex-col justify-between gap-8 rounded-4xl p-6 text-en-ink transition-colors sm:p-10 ${item.tone}`}>
        <p lang="en" className="max-w-4xl text-balance text-[clamp(30px,5.2vw,60px)] font-bold leading-[1.05] tracking-[-0.035em]">{item.en}</p>
        <div className="flex items-center justify-between gap-4">
          <p className="text-lg font-medium sm:text-xl">{item.es}</p>
          <SpeakButton text={item.en} tone="bg-en-ink text-en-text hover:bg-en-raised" />
        </div>
      </div>
    </section>
  );
}

const MISTAKES = [
  { wrong: 'I have hungry.', bad: 'have', right: 'I am hungry.', why: 'En inglés no se tiene hambre: se está con hambre.' },
  { wrong: 'People is nice here.', bad: 'is', right: 'People are nice here.', why: 'People es plural.' },
  { wrong: 'I am here since two years.', bad: 'since', right: 'I have been here for two years.', why: 'Para contar cuánto tiempo, se usa for.' },
  { wrong: 'She is more tall.', bad: 'more tall', right: 'She is taller.', why: 'Los adjetivos cortos terminan en er.' },
];

/** Palabra en rojo con una tacha que se dibuja al llegar a ella. */
function Crossed({ children }) {
  const word = useRef(null);
  const visible = useOnScreen(word);
  return (
    <span ref={word} className="relative mx-[0.06em] inline-block text-en-bad">
      {children}
      <svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none" className={`pointer-events-none absolute -left-[2%] top-[38%] h-[0.42em] w-[104%] ${visible ? 'en-cross' : ''}`}>
        <path d="M2 13 C24 4 44 5 58 10 S86 15 98 5" fill="none" stroke="#ff3b2f" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** Errores de hispanohablantes: al tocar uno, se corrige. */
export function Mistakes() {
  const [fixed, setFixed] = useState([]);
  const list = useRef(null);
  const visible = useOnScreen(list);
  const next = MISTAKES.find(({ wrong }) => !fixed.includes(wrong))?.wrong;

  function fix(wrong, right) {
    if (!fixed.includes(wrong)) {
      setFixed([...fixed, wrong]);
      (fixed.length === MISTAKES.length - 1 ? playWin : playOk)();
    }
    speakEnglish(right);
  }

  return (
    <section id="errores" className={SECTION}>
      <h2 className={`${BIG_TITLE} max-w-4xl`}>Conocemos los <Crossed>errores</Crossed> del que <span className="text-en-sun">piensa</span> <span className="text-en-sky">en español</span></h2>
      <p aria-live="polite" className="mt-3 text-lg text-en-soft">{!fixed.length ? 'Toca cada frase para corregirla.' : next ? `Vas ${fixed.length} de ${MISTAKES.length}.` : '¡Corregiste las cuatro!'}</p>
      <div ref={list} className="mt-7 grid gap-4 sm:grid-cols-2">
        {MISTAKES.map(({ wrong, bad, right, why }) => {
          const done = fixed.includes(wrong);
          const [before, after] = wrong.split(bad);
          return (
            <button key={wrong} type="button" onClick={() => fix(wrong, right)} className={`relative flex cursor-pointer items-center gap-4 rounded-3xl border-0 p-5 text-left font-[inherit] transition-[background-color,translate,box-shadow] duration-150 active:translate-y-1 active:shadow-none ${FOCUS} ${done ? 'bg-en-ok text-en-ink shadow-[0_5px_0_var(--color-en-ok-edge)]' : 'bg-en-raised text-en-text shadow-[0_5px_0_var(--color-en-deep)] hover:bg-[#2a4d6f]'}`}>
              {/* Los dos textos ocupan el mismo lugar: la tarjeta no cambia de tamaño al corregir. */}
              <span className="grid flex-1 items-center">
                <span className={`col-start-1 row-start-1 ${done ? 'invisible' : ''}`}>
                  <span lang="en" className="block text-[21px] font-bold leading-snug">{before}<span className="text-en-bad underline decoration-wavy decoration-2 underline-offset-[5px]">{bad}</span>{after}</span>
                  <span className="mt-2 block text-[15px] font-bold text-en-sun">Toca para corregir</span>
                </span>
                <span className={`col-start-1 row-start-1 ${done ? 'en-pair-word' : 'invisible'}`}>
                  <span lang="en" className="block text-[21px] font-bold leading-snug">{right}</span>
                  <span className="mt-1.5 block text-[15px] leading-snug">{why}</span>
                </span>
              </span>
              <span className={`relative grid size-12 shrink-0 place-items-center rounded-2xl ${done ? 'bg-en-ink text-en-ok' : 'bg-en-sun text-en-ink'}`}>
                {done ? <Volume2 size={23} aria-hidden="true" /> : <WandSparkles size={23} aria-hidden="true" />}
                {visible && wrong === next ? <Pointer size={40} aria-hidden="true" className="en-tap pointer-events-none absolute left-5 top-6 z-10 fill-en-text text-en-ink" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}


/** Racha, meta, logros y personajes. */
export function Progress() {
  const box = 'rounded-4xl p-6 sm:p-7';
  return (
    <section id="avance" className={SECTION}>
      <h2 className={BIG_TITLE}><span className="text-en-brand">Un poco</span> <span className="text-en-sun">cada día</span>,<br />y <span className="text-en-ok">se nota</span></h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-[1.25fr_1fr_1fr]">
        <StreakDemo className={`${box} md:max-lg:col-span-2`} />
        <article className={`${box} bg-en-surface`}>
          <h3 className="m-0 flex items-center gap-2.5 text-2xl font-bold"><Target size={26} aria-hidden="true" className="text-en-sun" />Tu meta</h3>
          <p className="mt-2 text-[17px] leading-snug text-en-soft">Suave o exigente: tú eliges cuántos puntos al día.</p>
          <div className="mt-7 h-4 overflow-hidden rounded-full bg-en-raised" aria-hidden="true"><div className="h-full w-2/3 rounded-full bg-en-sun" /></div>
          <p className="mt-3 flex items-center gap-2 font-bold"><Trophy size={18} aria-hidden="true" className="text-en-sun" />20 de 30 puntos</p>
        </article>
        <article className={`${box} bg-en-surface flex flex-col justify-between overflow-hidden !pb-0`}>
          <div>
            <h3 className="m-0 text-2xl font-bold">Tu personaje</h3>
            <p className="mt-2 text-[17px] leading-snug text-en-soft">Elige entre diez avatares para tu perfil.</p>
          </div>
          <div className="-mb-1 mt-6 flex items-end justify-center" aria-hidden="true"><Friend id="kiki" size={84} /><Friend id="nina" size={104} className="z-1 -mx-2" /><Friend id="max" size={84} /></div>
        </article>
      </div>
    </section>
  );
}
