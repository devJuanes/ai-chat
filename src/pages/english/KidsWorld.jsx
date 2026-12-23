import { useEffect, useRef, useState } from 'react';
import { ArrowRight, PawPrint, Pointer, Star, Volume2 } from 'lucide-react';
import { COUNTABLE, KIDS_GAMES, KIDS_TOPICS, NUMBER_WORDS, SONGS, kidsTopicById } from '../../core/englishKids';
import { Art } from './Art';
import { preloadArt } from './preloadArt';
import { Cheer } from './Cheer';
import { Friend } from './Friends';
import { FRIENDS } from './friendsData';
import { WRAP } from './landingStyles';
import { playBad, playOk, playWin } from './sounds';
import { speakEnglish } from './speech';
import { Button } from './ui';
import { useOnScreen } from './useOnScreen';

const CARD = 'relative overflow-hidden rounded-4xl p-5 text-en-ink sm:p-7';
const CARD_TITLE = 'm-0 text-[28px] font-bold leading-tight tracking-[-0.03em] sm:text-[32px]';
const TILE = 'cursor-pointer border-0 font-[inherit] text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-ink';

/** Corre `run` una sola vez, `ms` después de que `on` se vuelve verdadero. */
function useAfter(on, ms, run) {
  const latest = useRef(run);
  useEffect(() => { latest.current = run; });
  useEffect(() => {
    if (!on) return undefined;
    const timer = setTimeout(() => latest.current(), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
}

/** Borde cortado con tijeras de picos, con las tijeras recorriéndolo. */
function Cut({ end = false }) {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const tone = end ? 'bg-en-ok' : 'bg-en-sky';
  return (
    <div ref={box} aria-hidden="true" className={`relative h-14 overflow-hidden bg-en-bg ${end ? 'rotate-180' : ''}`}>
      <div className="en-teeth absolute inset-x-0 bottom-2 bg-en-text" />
      <div className="absolute inset-x-0 bottom-0 h-2 bg-en-text" />
      <div className={`en-teeth absolute inset-x-0 bottom-0 ${tone}`} />
      <div className={`absolute left-0 top-1 w-full ${visible ? 'en-cut-run' : 'pl-[8%]'}`}>
        <svg viewBox="0 0 64 44" width="64" height="44" className="overflow-visible">
          <g className={visible ? 'en-snip' : ''}>
            <path d="M26 24 L62 13 Q64 19 56 22 L28 29 Z" fill="#dfe8f0" />
            <circle cx="14" cy="33" r="8" fill="none" stroke="var(--color-en-brand)" strokeWidth="6" />
            <path d="M20 29 L32 23" stroke="var(--color-en-brand)" strokeWidth="6" strokeLinecap="round" />
          </g>
          <g className={visible ? 'en-snip en-snip-other' : ''}>
            <path d="M26 20 L62 31 Q64 25 56 22 L28 15 Z" fill="#b9c8d6" />
            <circle cx="14" cy="11" r="8" fill="none" stroke="var(--color-en-brand)" strokeWidth="6" />
            <path d="M20 15 L32 21" stroke="var(--color-en-brand)" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle cx="32" cy="22" r="3" fill="var(--color-en-ink)" />
        </svg>
      </div>
    </div>
  );
}

function Cloud({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 60" className={`en-cloud pointer-events-none absolute ${className}`}>
      <path d="M24 56 a18 18 0 0 1 0 -36 a26 26 0 0 1 48 -6 a20 20 0 0 1 26 18 a12 12 0 0 1 0 24 Z" fill="#fff" />
    </svg>
  );
}

/** Personaje que da la orden en voz alta. Tocarlo empieza el juego o repite la orden. */
function Ask({ friend, text, started, hint, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`${TILE} relative flex w-full items-end gap-2 rounded-3xl bg-transparent p-0 text-left`}>
      <Friend id={friend} size={76} mood={started ? 'talk' : 'happy'} className="max-[380px]:w-14" />
      <span className="relative mb-2 flex min-h-14 min-w-0 flex-1 items-center justify-between gap-2 rounded-3xl rounded-bl-md bg-en-ink px-4 py-2 text-lg font-bold leading-tight max-[380px]:min-h-20 max-[380px]:px-3 max-[380px]:text-base text-en-text">
        <span lang={started ? 'en' : 'es'} aria-live="polite">{started ? text : '¡A jugar!'}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-en-sun text-en-ink"><Volume2 size={20} aria-hidden="true" /></span>
        {hint && !started ? <Pointer size={40} aria-hidden="true" className="en-tap pointer-events-none absolute -bottom-5 right-1 z-10 fill-en-text text-en-ink" /> : null}
      </span>
    </button>
  );
}

const BALLOONS = [['red', 'rojo', '#ff5147'], ['blue', 'azul', '#2f7df6'], ['yellow', 'amarillo', '#ffc21a'], ['green', 'verde', '#22b573'], ['orange', 'naranja', '#ff8a1f'], ['purple', 'morado', '#8f63e6']];
const POP_ORDERS = [[1, 0, 3, 2, 5, 4], [2, 5, 0, 4, 1, 3], [3, 4, 2, 0, 5, 1]];

/** Colores: la voz pide un color y se revienta ese globo. */
function Balloons() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState([]);
  const [wrong, setWrong] = useState(null);
  const order = POP_ORDERS[round % POP_ORDERS.length];
  const target = order[popped.length];
  const done = popped.length === BALLOONS.length;
  const ask = (id) => `Pop the ${BALLOONS[id][0]} one!`;

  useAfter(done, 2300, () => {
    const next = POP_ORDERS[(round + 1) % POP_ORDERS.length][0];
    setPopped([]);
    setRound(round + 1);
    if (visible) speakEnglish(ask(next));
    else setStarted(false);
  });
  useAfter(wrong !== null, 700, () => setWrong(null));

  function tap(id) {
    if (done || popped.includes(id)) return;
    if (!started) { setStarted(true); speakEnglish(ask(target)); return; }
    if (id !== target) {
      setWrong(id);
      playBad();
      speakEnglish(`That is ${BALLOONS[id][0]}. ${ask(target)}`);
      return;
    }
    const next = order[popped.length + 1];
    setPopped([...popped, id]);
    if (next === undefined) { playWin(); speakEnglish(`Yes, ${BALLOONS[id][0]}! Great job!`); } else { playOk(); speakEnglish(`Yes, ${BALLOONS[id][0]}! Now, ${ask(next)}`); }
  }

  return (
    <article ref={box} className={`${CARD} grid gap-5 bg-en-text lg:col-span-2 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-10`}>
      <div>
        <h3 className={CARD_TITLE}>Revienta los globos</h3>
        <p className="mb-4 mt-1.5 text-lg leading-snug">La voz dice un color y tú buscas ese globo.</p>
        <Ask friend="teo" text={done ? 'Great job!' : ask(target)} started={started} hint={visible} onClick={() => { setStarted(true); if (!done) speakEnglish(ask(target)); }} />
      </div>
      <div className="grid grid-cols-3 gap-x-2 gap-y-3 rounded-3xl bg-[#d9f0ff] px-3 pb-3 pt-5 sm:grid-cols-6 lg:grid-cols-3 lg:px-6">
        {BALLOONS.map(([en, es, color], id) => {
          const gone = popped.includes(id);
          return (
            <button key={`${round}-${en}`} type="button" aria-label={`Globo ${es}`} disabled={gone} onClick={() => tap(id)} className={`${TILE} relative grid h-30 place-items-center rounded-3xl bg-transparent p-0 disabled:cursor-default ${wrong === id ? 'en-pair-bad' : ''}`}>
              {gone ? (
                <span className="en-pop grid justify-items-center" style={{ color }}><Star size={38} aria-hidden="true" className="fill-current" /><span lang="en" className="text-xl font-bold text-en-ink">{en}</span></span>
              ) : (
                <svg viewBox="0 0 80 120" className={`h-30 w-20 overflow-visible ${visible ? 'en-float' : ''}`} style={{ animationDelay: `${id * -0.6}s` }}>
                  <path d="M40 84 q-10 12 0 20 t0 16" fill="none" stroke="#102033" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M33 86 L47 86 L40 76 Z" fill={color} />
                  <ellipse cx="40" cy="42" rx="34" ry="39" fill={color} />
                  <ellipse cx="27" cy="27" rx="7" ry="11" fill="#fff" opacity="0.55" transform="rotate(24 27 27)" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      {done ? <Cheer text="Great job!" className="inset-y-0 bg-en-text [&_p]:bg-en-ink [&_p]:text-en-text" /> : null}
    </article>
  );
}

const SHADOWS = [['farm', [0, 2, 4], 0], ['zoo', [1, 4, 0], 1], ['farm', [6, 7, 5], 1], ['sea', [2, 0, 5], 0], ['zoo', [3, 2, 7], 2], ['sea', [6, 7, 1], 1]];

/** Animales: se busca al que nombra la voz entre tres sombras. */
function Shadows() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState(null);
  const read = (n) => { const [topic, ids, right] = SHADOWS[n % SHADOWS.length]; const items = ids.map((id) => kidsTopicById(topic).items[id]); return { items, right: items[right] }; };
  const { items, right } = read(round);
  const ask = (item) => `Where is the ${item.en}?`;
  const found = seen === right.en;

  useAfter(found, 2400, () => {
    setSeen(null);
    setRound(round + 1);
    if (visible) speakEnglish(ask(read(round + 1).right));
    else setStarted(false);
  });
  useAfter(Boolean(seen) && !found, 1500, () => setSeen(null));

  function tap(item) {
    if (seen) return;
    if (!started) { setStarted(true); speakEnglish(ask(right)); return; }
    setSeen(item.en);
    if (item === right) { playOk(); speakEnglish(item.say); } else { playBad(); speakEnglish(`That is the ${item.en}. ${ask(right)}`); }
  }

  return (
    <article ref={box} className={`${CARD} bg-en-sun`}>
      <h3 className={CARD_TITLE}>¿De quién es la sombra?</h3>
      <p className="mb-4 mt-1.5 text-lg leading-snug">Oye el animal y encuéntralo.</p>
      <Ask friend="luna" text={found ? right.say : ask(right)} started={started} hint={visible} onClick={() => { setStarted(true); if (!seen) speakEnglish(ask(right)); }} />
      <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-4">
        {items.map((item, index) => {
          const shown = seen === item.en;
          return (
            <button key={`${round}-${item.en}`} type="button" aria-label={shown ? item.es : `Sombra ${index + 1}`} onClick={() => tap(item)} className={`${TILE} relative grid h-32 place-items-center rounded-3xl transition-colors ${shown ? (item === right ? 'bg-en-ok' : 'en-pair-bad bg-en-bad') : 'bg-en-text shadow-[0_5px_0_var(--color-en-sun-edge)] active:translate-y-1 active:shadow-none'}`}>
              <span aria-hidden="true" className={`text-[58px] leading-none transition-[filter,translate] duration-300 sm:text-[68px] ${shown ? '-translate-y-3' : 'brightness-0'}`}><Art name={item.art} /></span>
              <span lang="en" className={`absolute inset-x-0 bottom-2.5 text-lg font-bold leading-none ${shown ? '' : 'invisible'}`}>{item.en}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

const COUNTS = [[1, 3], [0, 5], [3, 4], [7, 2], [8, 6]];

/** Números: cada dibujo que se toca se cuenta en voz alta. */
function Counting() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [round, setRound] = useState(0);
  const [order, setOrder] = useState([]);
  const [started, setStarted] = useState(false);
  const [thing, total] = COUNTS[round % COUNTS.length];
  useEffect(() => { if (visible) preloadArt(COUNTABLE.map((item) => item.art)); }, [visible]);
  const { art, many } = COUNTABLE[thing];
  const done = order.length === total;

  useAfter(done, 900, () => { playWin(); speakEnglish(`${NUMBER_WORDS[total]} ${many}!`); });
  useAfter(done, 2900, () => { setOrder([]); setRound(round + 1); if (!visible) setStarted(false); });

  function tap(id) {
    if (done || order.includes(id)) return;
    setStarted(true);
    setOrder([...order, id]);
    speakEnglish(NUMBER_WORDS[order.length + 1]);
  }

  return (
    <article ref={box} className={`${CARD} bg-en-brand`}>
      <h3 className={CARD_TITLE}>Cuenta conmigo</h3>
      <p className="mb-4 mt-1.5 text-lg leading-snug">Tócalos todos, uno por uno.</p>
      <Ask friend="pipo" text={done ? `${NUMBER_WORDS[total]} ${many}!` : `Count the ${many}!`} started={started} hint={visible} onClick={() => { setStarted(true); if (!done) speakEnglish(`Count the ${many}!`); }} />
      <div className="mt-4 flex h-32 flex-wrap place-content-center items-center justify-center gap-x-2.5 gap-y-2 rounded-3xl bg-en-text px-2">
        {Array.from({ length: total }, (_, id) => {
          const at = order.indexOf(id);
          return (
            <button key={`${round}-${id}`} type="button" aria-label={at < 0 ? `Contar el dibujo ${id + 1}` : NUMBER_WORDS[at + 1]} onClick={() => tap(id)} className={`${TILE} relative grid size-14 place-items-center rounded-2xl bg-transparent p-0 text-[40px] leading-none transition-[scale] duration-200 sm:size-15 ${at < 0 ? 'hover:scale-110' : 'scale-90'}`}>
              <span aria-hidden="true" className={at < 0 ? '' : 'opacity-45'}><Art name={art} /></span>
              {at < 0 ? null : <span aria-hidden="true" className="en-pop absolute inset-0 m-auto grid size-10 place-items-center rounded-full bg-en-ink text-xl font-bold text-en-sun">{at + 1}</span>}
            </button>
          );
        })}
      </div>
    </article>
  );
}

function Gang() {
  const [hello, setHello] = useState('');
  return (
    <div className="en-row relative -mx-5 flex items-end gap-1 overflow-x-auto px-5 pt-14 md:-mx-10 md:px-10 lg:mx-0 lg:justify-between lg:px-0">
      {Object.entries(FRIENDS).map(([id, { name }]) => (
        <button key={id} type="button" aria-label={`Saludar a ${name}`} onClick={() => { setHello(id); speakEnglish(`Hi! I am ${name}!`); }} className={`${TILE} relative grid shrink-0 justify-items-center rounded-3xl bg-transparent px-1 pb-0 pt-2`}>
          {hello === id ? <span lang="en" className="en-pop absolute -top-9 whitespace-nowrap rounded-2xl bg-en-text px-3 py-1.5 text-base font-bold">Hi! I am {name}!</span> : null}
          <Friend id={id} size={112} mood={hello === id ? 'cheer' : 'happy'} />
        </button>
      ))}
    </div>
  );
}

const BLOCKS = [['n', 'bg-en-sun', '-rotate-6'], ['i', 'bg-en-brand', 'rotate-3'], ['ñ', 'bg-en-ok', '-rotate-3'], ['o', 'bg-en-text', 'rotate-6'], ['s', 'bg-en-bad', '-rotate-3']];

/** Todo un tramo de la página para los niños, con su propio fondo y bordes de tijera. */
export function KidsWorld({ to, inside }) {
  return (
    <div className="pt-6">
      <Cut />
      <section id="ninos" className="relative -mt-px scroll-mt-0 overflow-hidden bg-en-sky text-en-ink">
        <Cloud className="left-[4%] top-8 w-24 opacity-70 md:w-36" />
        <Cloud className="right-[6%] top-24 w-28 opacity-80 [animation-delay:-5s] md:top-16 md:w-52" />
        <Cloud className="left-[42%] top-[36%] w-40 opacity-50 [animation-delay:-9s]" />
        <Cloud className="-left-8 top-[62%] w-44 opacity-60 [animation-delay:-3s]" />

        <div className={`${WRAP} relative pb-10 pt-20 md:pt-24`}>
          <h2 aria-label="Un mundo para los niños" className="m-0 text-[clamp(44px,12vw,54px)] font-bold leading-[1] tracking-[-0.045em] sm:text-[clamp(56px,7vw,80px)]">
            <span aria-hidden="true">Un mundo<br />para los<br className="sm:hidden" /> <span className="mt-3 inline-flex gap-1.5 align-middle tracking-normal sm:ml-2 sm:mt-0">
              {BLOCKS.map(([letter, tone, turn]) => <span key={letter} className={`grid size-[1.12em] place-items-center rounded-[0.24em] pb-[0.08em] shadow-[0_5px_0_var(--color-en-sky-edge)] ${tone} ${turn}`}>{letter}</span>)}
            </span></span>
          </h2>
          <p className="mt-6 max-w-lg text-pretty text-xl font-medium leading-snug">Tocan, escuchan, cantan y dibujan letras. No necesitan saber leer. Prueben estos tres juegos aquí mismo.</p>

          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-5 lg:grid-cols-2">
            <Balloons />
            <Shadows />
            <Counting />
          </div>

          <h3 className="m-0 mt-14 text-[clamp(30px,5vw,44px)] font-bold leading-[1.05] tracking-[-0.035em]">{KIDS_TOPICS.length} temas con dibujos y voz</h3>
          <p className="mt-2 max-w-xl text-pretty text-lg font-medium leading-snug">Además hay {KIDS_GAMES.length} juegos, {SONGS.length} rondas para cantar y un álbum de pegatinas para llenar.</p>
          <div className="en-row relative -mx-5 mt-5 flex gap-3 overflow-x-auto px-5 pb-3 pt-1 md:-mx-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0">
            {KIDS_TOPICS.map(({ id, title, en, cover }) => (
              <button key={id} type="button" onClick={() => speakEnglish(en)} className={`${TILE} grid w-36 shrink-0 content-start justify-items-center gap-1 rounded-3xl bg-en-text px-2 py-4 text-center shadow-[0_5px_0_var(--color-en-sky-edge)] active:translate-y-1 active:shadow-none lg:w-auto`}>
                <Art name={cover} className={cover.includes(' ') ? 'h-15 text-[32px]' : 'h-15 text-5xl'} />
                <span lang="en" className="text-lg font-bold leading-tight">{en}</span>
                <span className="text-[15px] leading-tight">{title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <svg aria-hidden="true" viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-40 w-full"><path d="M0 90 C240 10 420 20 660 80 S1160 150 1440 40 V200 H0 Z" fill="#2fc48a" /></svg>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[158px] bg-[#2fc48a]" />
          <div className={`${WRAP} relative`}><Gang /></div>
          <div className="relative -mt-3 rounded-t-[50%_28px] bg-en-ok pb-12 pt-10">
            {[['left-[5%] top-10', 'rotate-12'], ['left-[14%] bottom-8', '-rotate-12'], ['right-[7%] top-12', '-rotate-12'], ['right-[17%] bottom-6', 'rotate-12']].map(([spot, turn]) => <PawPrint key={spot} size={44} aria-hidden="true" className={`absolute fill-current text-[#2fc48a] max-md:hidden ${spot} ${turn}`} />)}
            <div className={`${WRAP} relative flex flex-col items-center gap-5 text-center`}>
              <p className="m-0 max-w-md text-balance text-2xl font-bold leading-tight tracking-[-0.02em]">Toca a los personajes: todos saludan en inglés</p>
              <Button to={to} variant="dark" size="lg" iconEnd={ArrowRight} className="max-sm:h-14 max-sm:w-full">{inside ? 'Abrir la app' : 'Empezar con los niños'}</Button>
            </div>
          </div>
        </div>
      </section>
      <div className="-mt-px"><Cut end /></div>
    </div>
  );
}
