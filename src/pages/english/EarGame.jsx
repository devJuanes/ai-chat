import { useEffect, useRef, useState } from 'react';
import { Pointer, Star, Volume2 } from 'lucide-react';
import { Cheer } from './Cheer';
import { SECTION, TITLE } from './landingStyles';
import { playBad, playOk, playWin } from './sounds';
import { speakEnglish } from './speech';
import { useOnScreen } from './useOnScreen';

// Palabras que a un hispanohablante le suenan casi igual; `play` es la que suena.
const ROUNDS = [
  { words: [['ship', 'barco'], ['sheep', 'oveja']], play: 'sheep' },
  { words: [['cat', 'gato'], ['cut', 'cortar']], play: 'cat' },
  { words: [['sit', 'sentarse'], ['seat', 'asiento']], play: 'sit' },
  { words: [['walk', 'caminar'], ['work', 'trabajar']], play: 'work' },
  { words: [['hat', 'sombrero'], ['hot', 'caliente']], play: 'hot' },
  { words: [['three', 'tres'], ['tree', 'árbol']], play: 'three' },
  { words: [['pen', 'lapicero'], ['pan', 'sartén']], play: 'pan' },
  { words: [['bad', 'malo'], ['bed', 'cama']], play: 'bed' },
];
const PRAISE = ['Great!', 'Nice!', 'Perfect!', 'Wow!'];
const BARS = [0.5, 1, 0.7];

/** Barras de sonido que se mueven mientras suena la palabra. */
function Bars({ on, flip }) {
  return (
    <span aria-hidden="true" className={`flex h-12 items-center gap-1.5 ${flip ? 'flex-row-reverse' : ''}`}>
      {BARS.map((size, index) => <span key={size} className={`w-1.5 rounded-full bg-en-sun ${on ? 'en-bar' : 'opacity-35'}`} style={{ height: on ? `${size * 100}%` : 10, animationDelay: `${index * -0.17}s` }} />)}
    </span>
  );
}

/** Oído fino: suena una palabra y se elige cuál fue. Al acertar, Lori celebra y sigue otra sola. */
export function EarGame() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('start'); // start | ask | wrong | right | cheer
  const [picked, setPicked] = useState('');
  const [missed, setMissed] = useState(false);
  const [stars, setStars] = useState(0);
  const [sounding, setSounding] = useState(0);
  const { words, play } = ROUNDS[round % ROUNDS.length];

  function listen(word = play) {
    setSounding((n) => n + 1);
    speakEnglish(word);
  }

  useEffect(() => {
    if (!sounding) return undefined;
    const timer = setTimeout(() => setSounding(0), 1100);
    return () => clearTimeout(timer);
  }, [sounding]);

  // Cada momento pasa solo al siguiente.
  useEffect(() => {
    const steps = {
      wrong: [900, () => { setPhase('ask'); setPicked(''); listen(); }],
      right: [650, () => { setPhase('cheer'); playWin(); }],
      cheer: [1500, () => {
        setRound(round + 1);
        setPicked('');
        setMissed(false);
        // Si ya no está mirando el juego, la palabra nueva espera a que vuelva.
        setPhase(visible ? 'ask' : 'start');
        if (visible) listen(ROUNDS[(round + 1) % ROUNDS.length].play);
      }],
    }[phase];
    if (!steps) return undefined;
    const timer = setTimeout(steps[1], steps[0]);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function choose(word) {
    if (phase !== 'ask') return;
    setPicked(word);
    if (word === play) {
      setPhase('right');
      if (!missed) setStars(stars + 1);
      playOk();
    } else {
      setPhase('wrong');
      setMissed(true);
      playBad();
    }
  }

  const waiting = phase === 'start';
  const won = phase === 'right' || phase === 'cheer';
  const status = waiting ? 'Toca para oír' : phase === 'wrong' ? 'Esa no fue. Oye otra vez' : won ? '¡Buen oído!' : '¿Cuál oíste?';
  return (
    <section id="oido" className={SECTION}>
      <div className="grid items-center gap-6 rounded-4xl bg-en-text p-4 text-en-ink sm:p-8 min-[900px]:grid-cols-2 min-[900px]:gap-14 min-[900px]:p-10">
        <div className="px-2 pt-3 sm:p-0">
          <h2 className={TITLE}>¿Oíste ship o sheep?</h2>
          <p className="mt-3 max-w-md text-lg leading-snug">Si tu idioma es el español, suenan casi igual. Aquí entrenas el oído hasta notar la diferencia.</p>
        </div>
        <div ref={box} className="relative overflow-hidden rounded-3xl bg-en-ink p-4 text-en-text sm:p-6">
          <div className="flex min-h-7 items-center justify-between gap-3">
            <p role="status" className={`font-bold ${won ? 'text-en-ok' : phase === 'wrong' ? 'text-en-bad' : ''}`}>{status}</p>
            {stars ? <p className="flex shrink-0 items-center gap-1.5 font-bold" aria-label={`${stars} aciertos`}><Star key={stars} size={20} aria-hidden="true" className="en-path-star fill-en-sun text-en-sun" />{stars}</p> : null}
          </div>
          <div className="my-5 flex items-center justify-center gap-5">
            <Bars on={sounding > 0} />
            <button type="button" aria-label={waiting ? 'Oír la palabra' : 'Oír otra vez'} disabled={won} onClick={() => { if (waiting) setPhase('ask'); listen(); }} className="relative grid size-22 cursor-pointer place-items-center rounded-full border-0 bg-en-sun text-en-ink shadow-[0_6px_0_var(--color-en-sun-edge)] outline-none transition-[translate,box-shadow] duration-150 hover:bg-[#ffc83d] focus-visible:ring-4 focus-visible:ring-en-text active:translate-y-1.5 active:shadow-none disabled:cursor-default">
              {waiting && visible ? <span aria-hidden="true" className="en-ear-ring absolute inset-0 rounded-full border-4 border-en-sun" /> : null}
              <Volume2 size={40} aria-hidden="true" />
              {waiting && visible ? <Pointer size={42} aria-hidden="true" className="en-tap pointer-events-none absolute left-13 top-13 fill-en-text text-en-ink" /> : null}
            </button>
            <Bars on={sounding > 0} flip />
          </div>
          <div className="grid grid-cols-2 gap-3 pb-1">
            {words.map(([en, es]) => {
              const right = won && en === play;
              const wrong = phase === 'wrong' && en === picked;
              const tone = right ? 'bg-en-ok text-en-ink shadow-[0_5px_0_var(--color-en-ok-edge)]' : wrong ? 'en-pair-bad bg-en-bad text-en-ink shadow-[0_5px_0_var(--color-en-bad-edge)]' : `bg-en-raised text-en-text shadow-[0_5px_0_var(--color-en-deep)] ${waiting || won ? 'opacity-55' : 'hover:bg-[#2a4d6f] active:translate-y-1 active:shadow-none'}`;
              return (
                <button key={en} type="button" disabled={waiting || won} onClick={() => choose(en)} className={`min-h-24 cursor-pointer rounded-3xl border-0 px-2 font-[inherit] outline-none transition-[background-color,opacity,translate,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-en-text disabled:cursor-default ${tone}`}>
                  <span className="en-pair-word grid content-center"><span lang="en" className="text-[26px] font-bold leading-tight">{en}</span><span>{es}</span></span>
                </button>
              );
            })}
          </div>
          {phase === 'cheer' ? <Cheer text={PRAISE[round % PRAISE.length]} className="inset-y-0 bg-en-ink" /> : null}
        </div>
      </div>
    </section>
  );
}
