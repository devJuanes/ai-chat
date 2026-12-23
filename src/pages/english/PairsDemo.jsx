import { useEffect, useId, useRef, useState } from 'react';
import { Pointer, Star } from 'lucide-react';
import { Cheer } from './Cheer';
import { playBad, playOk, playWin } from './sounds';
import { speakEnglish } from './speech';
import { useOnScreen } from './useOnScreen';

// Cada ronda: tres parejas y el orden en que salen las traducciones.
const ROUNDS = [
  { pairs: [['house', 'casa'], ['water', 'agua'], ['friend', 'amigo']], order: [1, 2, 0] },
  { pairs: [['bread', 'pan'], ['milk', 'leche'], ['apple', 'manzana']], order: [2, 0, 1] },
  { pairs: [['eat', 'comer'], ['sleep', 'dormir'], ['walk', 'caminar']], order: [1, 0, 2] },
  { pairs: [['happy', 'feliz'], ['tired', 'cansado'], ['sad', 'triste']], order: [2, 1, 0] },
  { pairs: [['street', 'calle'], ['bridge', 'puente'], ['church', 'iglesia']], order: [1, 2, 0] },
  { pairs: [['rain', 'lluvia'], ['snow', 'nieve'], ['wind', 'viento']], order: [2, 0, 1] },
  { pairs: [['kitchen', 'cocina'], ['chair', 'silla'], ['window', 'ventana']], order: [0, 2, 1] },
  { pairs: [['cheap', 'barato'], ['heavy', 'pesado'], ['empty', 'vacío']], order: [1, 2, 0] },
];
const ROW = 62;
const GAP = 16;
const WIDTH = 64; // espacio entre las dos columnas, donde van las cuerdas
const HEIGHT = 3 * ROW + 2 * GAP;
const COLORS = [
  { line: 'var(--color-en-ok)', word: 'bg-en-ok text-en-ink' },
  { line: 'var(--color-en-sun)', word: 'bg-en-sun text-en-ink' },
  { line: 'var(--color-en-sky)', word: 'bg-en-sky text-en-ink' },
];
const middle = (row) => row * (ROW + GAP) + ROW / 2;

/** Curva de una cuerda; `sway` la mece hacia un lado o hacia el otro. */
function curve(x1, y1, x2, y2, sway = 14) {
  const pull = (x2 - x1) * 0.85;
  return `C ${x1 + pull} ${y1 - sway} ${x2 - pull} ${y2 + sway} ${x2} ${y2}`;
}
const rope = (y1, y2, sway) => `M 0 ${y1} ${curve(0, y1, WIDTH, y2, sway)}`;

function Rope({ from, to, color, still }) {
  return (
    <path d={rope(from, to, 14)} pathLength="1" className="en-pair-line" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
      {still ? null : <animate attributeName="d" dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" values={[14, -14, 14].map((sway) => rope(from, to, sway)).join(';')} />}
    </path>
  );
}

/** Pista: una mano enseña a unir dos palabras. Nunca enseña una respuesta. */
function Hint({ from, to }) {
  const id = useId();
  const path = rope(from, to, 14);
  return (
    <>
      <svg width={WIDTH} height={HEIGHT} className="absolute inset-0 overflow-visible">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-20" width={WIDTH + 20} height={HEIGHT + 40}><path d={path} pathLength="1" className="en-hint-draw" fill="none" stroke="#fff" strokeWidth="14" /></mask>
        <path d={path} mask={`url(#${id})`} fill="none" stroke="var(--color-en-text)" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 10" />
      </svg>
      <span className="en-hint-hand absolute left-0 top-0" style={{ offsetPath: `path('M -34 ${from} L 0 ${from} ${curve(0, from, WIDTH, to)} L ${WIDTH + 34} ${to}')` }}>
        <Pointer size={34} strokeWidth={2} className="fill-en-text text-en-ink" />
      </span>
    </>
  );
}

/** Juego de parejas: se tocan o se arrastran, y al unir las tres sigue otra ronda. */
export function PairsDemo() {
  const box = useRef(null);
  const ropes = useRef(null);
  const press = useRef(null);
  const visible = useOnScreen(box);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState(null); // { side: 'en' | 'es', id }
  const [drag, setDrag] = useState(null); // punta suelta de la cuerda: { x, y }
  const [joined, setJoined] = useState([]);
  const [wrong, setWrong] = useState(null); // { en, es }
  const [total, setTotal] = useState(0);
  const [intro, setIntro] = useState(false);
  const [moves, setMoves] = useState(0);
  const [idle, setIdle] = useState(true);
  const [hintStep, setHintStep] = useState(0);
  const { pairs, order } = ROUNDS[round % ROUNDS.length];
  const complete = joined.length === pairs.length;
  const rowOf = (side, id) => middle(side === 'en' ? id : order.indexOf(id));

  useEffect(() => {
    if (!complete) return undefined;
    const timer = setTimeout(() => { setJoined([]); setPicked(null); setRound((n) => n + 1); setIntro(true); playWin(); }, 1100);
    return () => clearTimeout(timer);
  }, [complete]);

  useEffect(() => {
    if (!intro) return undefined;
    const timer = setTimeout(() => setIntro(false), 1900);
    return () => clearTimeout(timer);
  }, [intro]);

  useEffect(() => {
    if (!wrong) return undefined;
    const timer = setTimeout(() => setWrong(null), 750);
    return () => clearTimeout(timer);
  }, [wrong]);

  // La pista vuelve si pasan unos segundos sin jugar.
  useEffect(() => {
    if (!moves) return undefined;
    const timer = setTimeout(() => { setIdle(true); setPicked(null); }, 7000);
    return () => clearTimeout(timer);
  }, [moves]);

  const left = pairs.map((_, id) => id).filter((id) => !joined.includes(id));
  const hinting = idle && visible && !picked && !wrong && !intro && left.length > 1;
  useEffect(() => {
    if (!hinting) return undefined;
    const timer = setInterval(() => setHintStep((n) => n + 1), 3400);
    return () => clearInterval(timer);
  }, [hinting]);
  const hint = hinting ? { en: left[hintStep % left.length], es: left[(hintStep + 1) % left.length] } : null;

  function act() { setMoves((n) => n + 1); setIdle(false); }

  function join(en, es) {
    setPicked(null);
    if (en === es) {
      setJoined([...joined, en]);
      setTotal(total + 1);
      playOk();
    } else {
      setWrong({ en, es });
      playBad();
    }
  }

  function tap(side, id) {
    act();
    if (joined.includes(id) || wrong || intro) return;
    if (side === 'en') speakEnglish(pairs[id][0]);
    if (!picked || picked.side === side) setPicked(picked?.id === id ? null : { side, id });
    else if (side === 'en') join(id, picked.id);
    else join(picked.id, id);
  }

  function move(event) {
    const start = press.current;
    if (!start) return;
    if (!start.dragging) {
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 10) return;
      start.dragging = true;
      box.current.setPointerCapture(event.pointerId);
      act();
      setPicked({ side: start.side, id: start.id });
      if (start.side === 'en') speakEnglish(pairs[start.id][0]);
    }
    const area = ropes.current.getBoundingClientRect();
    setDrag({ x: event.clientX - area.left, y: event.clientY - area.top });
  }

  function drop(event) {
    const start = press.current;
    press.current = null;
    if (!start?.dragging) return;
    setDrag(null);
    const target = event.type === 'pointerup' ? document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pair]') : null;
    const [side, id] = target && box.current.contains(target) ? target.dataset.pair.split('-') : [];
    if (!side || side === start.side || joined.includes(Number(id))) setPicked(null);
    else if (side === 'en') join(Number(id), start.id);
    else join(start.id, Number(id));
  }

  function word(side, id) {
    const at = joined.indexOf(id);
    const bad = wrong?.[side] === id;
    const on = picked?.side === side && picked.id === id;
    const tone = at >= 0 ? COLORS[at].word : bad ? 'en-pair-bad bg-en-bad text-en-ink shadow-[0_4px_0_var(--color-en-bad-edge)]' : on ? 'bg-en-text text-en-ink shadow-[0_4px_0_var(--color-en-deep)]' : 'bg-en-raised text-en-text shadow-[0_4px_0_var(--color-en-deep)] hover:bg-[#2a4d6f]';
    return (
      <button
        key={side + id}
        type="button"
        data-pair={`${side}-${id}`}
        aria-pressed={on}
        aria-disabled={at >= 0}
        onClick={() => tap(side, id)}
        onPointerDown={(event) => { if (at < 0 && !wrong && !intro && event.isPrimary && event.button === 0) press.current = { side, id, x: event.clientX, y: event.clientY }; }}
        style={{ height: ROW }}
        className={`relative w-full cursor-pointer select-none rounded-2xl border-0 px-1.5 font-[inherit] text-base font-bold outline-none transition-[background-color,transform,box-shadow] duration-150 focus-visible:ring-3 focus-visible:ring-en-text aria-disabled:cursor-default sm:text-lg ${tone}`}
      >
        {hint?.[side] === id ? <span key={`pista-${hintStep}`} aria-hidden="true" className={`absolute inset-0 rounded-2xl border-3 border-en-text ${side === 'en' ? 'en-hint-from' : 'en-hint-to'}`} /> : null}
        <span key={`ronda-${round}`} lang={side} className="en-pair-word block">{pairs[id][side === 'en' ? 0 : 1]}</span>
      </button>
    );
  }

  function knob(side, id) {
    const at = joined.indexOf(id);
    const waiting = picked && picked.side !== side && at < 0;
    const on = picked?.side === side && picked.id === id;
    const fill = at >= 0 ? COLORS[at].line : wrong?.[side] === id ? 'var(--color-en-bad)' : on || waiting ? 'var(--color-en-text)' : 'var(--color-en-soft)';
    return <circle key={side + id} cx={side === 'en' ? 0 : WIDTH} cy={rowOf(side, id)} r="8" fill={fill} stroke="var(--color-en-surface)" strokeWidth="4" className={waiting ? 'en-knob-wait' : ''} />;
  }

  const ends = drag && picked ? { x: picked.side === 'en' ? 0 : WIDTH, y: rowOf(picked.side, picked.id) } : null;
  return (
    <div>
      <div ref={box} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} className="relative touch-pan-y">
        <div className="grid" style={{ gridTemplateColumns: `minmax(0,1fr) ${WIDTH}px minmax(0,1fr)` }}>
          <div className="grid" style={{ gap: GAP }}>{pairs.map((_, id) => word('en', id))}</div>
          <div ref={ropes} aria-hidden="true" className="pointer-events-none relative z-10" style={{ height: HEIGHT }}>
            <svg width={WIDTH} height={HEIGHT} className="absolute inset-0 overflow-visible">
              {joined.map((id, at) => <Rope key={`${round}-${id}`} from={middle(id)} to={rowOf('es', id)} color={COLORS[at].line} still={!visible} />)}
              {wrong ? <path d={rope(middle(wrong.en), rowOf('es', wrong.es), 14)} fill="none" stroke="var(--color-en-bad)" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 11" /> : null}
              {ends ? <path d={`M ${ends.x} ${ends.y} ${curve(ends.x, ends.y, drag.x, drag.y, 10)}`} fill="none" stroke="var(--color-en-text)" strokeWidth="6" strokeLinecap="round" /> : null}
              {['en', 'es'].map((side) => pairs.map((_, id) => knob(side, id)))}
              {ends ? <circle cx={drag.x} cy={drag.y} r="8" fill="var(--color-en-text)" /> : null}
            </svg>
            {hint ? <Hint key={hintStep} from={middle(hint.en)} to={rowOf('es', hint.es)} /> : null}
          </div>
          <div className="grid" style={{ gap: GAP }}>{order.map((id) => word('es', id))}</div>
        </div>
        {intro ? <Cheer text={`Round ${round + 1}!`} className="-bottom-2 top-0 bg-en-surface" /> : null}
      </div>
      <div className="mt-5 flex min-h-7 items-center justify-between gap-3">
        <p role="status" className={`font-bold ${complete || intro ? 'text-en-ok' : wrong ? 'text-en-bad' : 'text-en-soft'}`}>
          {intro ? 'Van tres nuevas' : complete ? '¡Todas unidas!' : wrong ? 'No es su pareja' : picked ? 'Únela con su pareja' : 'Toca o arrastra'}
        </p>
        {total ? <p className="flex shrink-0 items-center gap-1.5 font-bold" aria-label={`${total} parejas unidas`}><Star key={total} size={20} aria-hidden="true" className="en-path-star fill-en-sun text-en-sun" />{total}</p> : null}
      </div>
    </div>
  );
}
