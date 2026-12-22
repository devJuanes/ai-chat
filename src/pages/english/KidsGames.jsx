import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Circle, Eraser, Heart, Play, Square, Star, Volume2 } from 'lucide-react';
import { COUNTABLE, LETTERS, NUMBER_WORDS, SONGS } from '../../core/englishKids';
import { shuffle } from '../../core/englishRoute';
import { Friend } from './Friends';
import { Lori } from './Lori';
import { playBad, playOk, playTap, playTune } from './sounds';
import { speakEnglish, speakLines, stopSpeaking } from './speech';
import { Button } from './ui';

const kids = { role: 'kids' };
const TILE = 'grid place-items-center outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-95';

/* ---------- Dibuja letras ---------- */
const SIDE = 300;
const BRUSH = 46;

function paintLetter(ctx, letter) {
  ctx.font = '700 250px "DM Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(letter, SIDE / 2, 238);
}

/** ¿Cuánto de la letra quedó pintado y cuánto se salió? */
function traceScore(canvas, letter) {
  const guide = document.createElement('canvas');
  guide.width = SIDE;
  guide.height = SIDE;
  const ctx = guide.getContext('2d');
  paintLetter(ctx, letter);
  const wanted = ctx.getImageData(0, 0, SIDE, SIDE).data;
  const drawn = canvas.getContext('2d').getImageData(0, 0, SIDE, SIDE).data;
  let inside = 0;
  let hit = 0;
  let ink = 0;
  for (let at = 3; at < wanted.length; at += 16) {
    const on = drawn[at] > 60;
    if (on) ink += 1;
    if (wanted[at] > 120) { inside += 1; if (on) hit += 1; }
  }
  return { cover: inside ? hit / inside : 0, neat: ink ? hit / ink : 0 };
}

function LettersGame({ onStep, onDone }) {
  const [order] = useState(() => { const from = Math.floor(Math.random() * 6) * 4; return LETTERS.slice(from, from + 4); });
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState('');
  const canvas = useRef(null);
  const last = useRef(null);
  const target = 4;
  const item = picked || order[0];

  useEffect(() => {
    if (picked) speakEnglish(`${picked.letter}. ${picked.letter} is for ${picked.en}!`, kids);
  }, [picked]);
  const clear = () => canvas.current?.getContext('2d').clearRect(0, 0, SIDE, SIDE);
  const point = (event) => {
    const box = canvas.current.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * SIDE, ((event.clientY - box.top) / box.height) * SIDE];
  };
  const draw = (event) => {
    if (!last.current || solved) return;
    const ctx = canvas.current.getContext('2d');
    const to = point(event);
    ctx.lineWidth = BRUSH;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff7a1f';
    ctx.beginPath();
    ctx.moveTo(...last.current);
    ctx.lineTo(to[0] + 0.01, to[1]);
    ctx.stroke();
    last.current = to;
  };
  const lift = () => {
    if (!last.current) return;
    last.current = null;
    const { cover, neat } = traceScore(canvas.current, item.letter);
    if (cover > 0.7 && neat > 0.4) {
      playOk();
      setSolved(true);
      setMessage('');
      speakEnglish(`Great! ${item.letter} is for ${item.en}!`, kids);
    } else if (cover > 0.6 && neat <= 0.4) setMessage('Te saliste mucho. Borra y prueba otra vez.');
  };
  const next = () => {
    const all = [...new Set([...done, item.letter])];
    setDone(all);
    onStep((all.length / target) * 100);
    if (all.length >= target) { onDone(0); return; }
    setSolved(false);
    setMessage('');
    setPicked(null);
  };

  if (!picked) {
    return (
      <>
        <div className="mb-5 flex items-center gap-4"><Friend id="mia" mood="wave" size={92} /><p className="flex-1 rounded-3xl rounded-bl-md bg-en-text p-4 text-xl font-bold text-en-ink">{done.length ? `¡Bien! Te faltan ${target - done.length}.` : 'Elige una letra y píntala con el dedo.'}</p></div>
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-7 sm:gap-3">
          {LETTERS.map((entry) => <button key={entry.letter} type="button" onClick={() => setPicked(entry)} aria-label={`Letra ${entry.letter}`} className={`${TILE} aspect-square rounded-3xl text-[40px] font-bold ${done.includes(entry.letter) ? 'bg-en-ok text-en-ink' : order.includes(entry) ? 'bg-en-sun text-en-ink' : 'bg-en-surface'}`}>{entry.letter}</button>)}
        </div>
      </>
    );
  }
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <button type="button" onClick={() => speakEnglish(`${item.letter} is for ${item.en}!`, kids)} aria-label="Escuchar otra vez" className="mx-auto flex items-center gap-3 rounded-3xl bg-en-text px-5 py-2.5 text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-sun"><span aria-hidden="true" className="text-5xl">{item.art}</span><span className="text-left"><b lang="en" className="block text-2xl leading-tight">{item.en}</b>{item.es}</span><Volume2 size={28} aria-hidden="true" /></button>
      <div className={`relative mx-auto mt-5 aspect-square w-full max-w-[min(340px,48dvh)] overflow-hidden rounded-[36px] ${solved ? 'bg-en-ok' : 'bg-en-surface'}`}>
        <svg viewBox={`0 0 ${SIDE} ${SIDE}`} aria-hidden="true" className="absolute inset-0 size-full"><text x="150" y="238" textAnchor="middle" fontSize="250" fontWeight="700" fontFamily='"DM Sans", Arial, sans-serif' fill="#3b628a" stroke="#6cc6ff" strokeWidth="3" strokeDasharray="8 8">{item.letter}</text></svg>
        <canvas
          ref={canvas} width={SIDE} height={SIDE} role="img" aria-label={`Pinta la letra ${item.letter}`}
          onPointerDown={(event) => { if (solved) return; event.currentTarget.setPointerCapture(event.pointerId); last.current = point(event); draw(event); }}
          onPointerMove={draw} onPointerUp={lift} onPointerCancel={lift}
          className="absolute inset-0 size-full cursor-crosshair touch-none"
        />
      </div>
      <p role="status" className="mt-4 min-h-7 text-lg font-bold">{solved ? <span className="text-en-ok">¡Qué linda letra!</span> : message || 'Pinta toda la letra'}</p>
      {solved ? <Button variant="ok" size="lg" iconEnd={ArrowRight} className="mt-3 !h-16 w-full text-xl" onClick={next}>Seguir</Button>
        : <div className="mt-3 grid grid-cols-2 gap-3"><Button size="lg" icon={Eraser} onClick={() => { clear(); setMessage(''); }}>Borrar</Button><Button size="lg" onClick={() => setPicked(null)}>Otra letra</Button></div>}
    </div>
  );
}

/* ---------- Cuenta conmigo ---------- */
function CountGame({ onStep, onDone }) {
  const [rounds] = useState(() => shuffle(COUNTABLE).slice(0, 8).map((thing, index) => {
    // Empieza con pocos y termina con hasta diez.
    const n = index < 3 ? 1 + ((index * 2 + Math.floor(Math.random() * 3)) % 5) : 3 + Math.floor(Math.random() * 8);
    const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((value) => value !== n && Math.abs(value - n) < 4)).slice(0, 2);
    return { thing, n, options: [n, ...others].sort((a, b) => a - b) };
  }));
  const [index, setIndex] = useState(0);
  const [counted, setCounted] = useState([]);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);
  const errors = useRef(0);
  const { thing, n, options } = rounds[index];
  const label = `${NUMBER_WORDS[n]} ${n === 1 ? thing.one : thing.many}`;
  useEffect(() => { speakEnglish(`How many ${thing.many}?`, kids); }, [thing]);
  const count = (at) => {
    if (counted.includes(at) || solved) return;
    playTap();
    setCounted([...counted, at]);
    speakEnglish(NUMBER_WORDS[counted.length + 1], kids);
  };
  const choose = (value) => {
    if (solved || wrong.includes(value)) return;
    if (value !== n) { errors.current += 1; playBad(); setWrong([...wrong, value]); return; }
    playOk();
    setSolved(true);
    speakEnglish(`Yes! ${label}!`, kids);
  };
  const next = () => {
    onStep(((index + 1) / rounds.length) * 100);
    if (index + 1 === rounds.length) { onDone(errors.current); return; }
    setCounted([]); setWrong([]); setSolved(false); setIndex(index + 1);
  };
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 flex items-center gap-4"><Friend id="teo" mood={solved ? 'cheer' : 'wave'} size={88} /><button type="button" onClick={() => speakEnglish(solved ? label : `How many ${thing.many}?`, kids)} className="flex flex-1 items-center gap-3 rounded-3xl rounded-bl-md bg-en-text p-4 text-left text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-sun"><Volume2 size={28} className="shrink-0" aria-hidden="true" /><b lang="en" className="text-2xl leading-tight">{solved ? `${label}!` : `How many ${thing.many}?`}</b></button></div>
      <div className="flex min-h-56 flex-wrap content-center items-center justify-center gap-2 rounded-[32px] bg-en-surface p-4">
        {Array.from({ length: n }, (_, at) => <button key={`${index}-${at}`} type="button" onClick={() => count(at)} aria-label={counted.includes(at) ? NUMBER_WORDS[counted.indexOf(at) + 1] : 'Contar'} className={`${TILE} relative size-[72px] rounded-2xl text-5xl sm:size-24 sm:text-6xl ${counted.includes(at) ? 'bg-en-raised' : ''}`}><span aria-hidden="true">{thing.art}</span>{counted.includes(at) ? <b aria-hidden="true" className="en-pop absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-en-sun text-en-ink">{counted.indexOf(at) + 1}</b> : null}</button>)}
      </div>
      <p className="my-4 text-center text-lg font-bold">{solved ? '¡Eso es!' : 'Tócalos para contar y elige el número'}</p>
      <div className="grid grid-cols-3 gap-3">
        {options.map((value) => <button key={value} type="button" onClick={() => choose(value)} aria-label={`Número ${value}`} className={`${TILE} h-24 rounded-3xl text-5xl font-bold ${solved && value === n ? 'bg-en-ok text-en-ink' : wrong.includes(value) ? 'en-shake bg-en-bad-tint opacity-40' : 'bg-en-sky text-en-ink'}`}><span>{value}{solved && value === n ? <span lang="en" className="block text-lg">{NUMBER_WORDS[n]}</span> : null}</span></button>)}
      </div>
      {solved ? <Button variant="ok" size="lg" iconEnd={ArrowRight} className="en-rise mt-6 !h-16 w-full text-xl" onClick={next}>Seguir</Button> : null}
    </div>
  );
}

/* ---------- Lori dice ---------- */
const SHAPES = [['star', 'estrella', Star], ['heart', 'corazón', Heart], ['circle', 'círculo', Circle], ['square', 'cuadrado', Square]];
const COLORS = [['red', 'rojo', 'roja', '#ff5a5a'], ['blue', 'azul', 'azul', '#4aa8ff'], ['yellow', 'amarillo', 'amarilla', '#ffd23f'], ['green', 'verde', 'verde', '#3fd08f'], ['purple', 'morado', 'morada', '#b48bff']];

function saysRound(index) {
  const all = shuffle(SHAPES.flatMap((shape) => COLORS.flatMap((color) => ['big', 'small'].map((size) => ({ shape, color, size })))));
  const target = all[0];
  const level = index < 2 ? 1 : index < 5 ? 2 : 3;
  // Las demás se parecen, pero ninguna cumple también la orden.
  const fits = (item) => item.shape === target.shape && (level < 2 || item.color === target.color) && (level < 3 || item.size === target.size);
  const pool = all.slice(1).filter((item) => !fits(item));
  const near = pool.filter((item) => item.shape === target.shape || item.color === target.color);
  const [shape, shapeEs] = target.shape;
  const color = target.color[0];
  const female = shape === 'star';
  const colorEs = target.color[female ? 2 : 1];
  const sizeEs = target.size === 'big' ? 'grande' : female ? 'pequeña' : 'pequeño';
  return {
    target,
    options: shuffle([target, ...near.slice(0, level + 1), ...pool.filter((item) => !near.includes(item))].slice(0, index < 2 ? 4 : 6)),
    order: `Touch the ${[level > 2 ? target.size : '', level > 1 ? color : '', shape].filter(Boolean).join(' ')}!`,
    es: `Toca ${female ? 'la' : 'el'} ${[shapeEs, level > 1 ? colorEs : '', level > 2 ? sizeEs : ''].filter(Boolean).join(' ')}`,
  };
}

function SaysGame({ onStep, onDone }) {
  const [rounds] = useState(() => Array.from({ length: 8 }, (_, index) => saysRound(index)));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);
  const errors = useRef(0);
  const { target, options, order, es } = rounds[index];
  useEffect(() => { speakEnglish(`Lori says: ${order}`, kids); }, [order, index]);
  const tap = (item, at) => {
    if (solved || wrong.includes(at)) return;
    if (item !== target) { errors.current += 1; playBad(); setWrong([...wrong, at]); return; }
    playOk();
    setSolved(true);
  };
  const next = () => {
    onStep(((index + 1) / rounds.length) * 100);
    if (index + 1 === rounds.length) { onDone(errors.current); return; }
    setWrong([]); setSolved(false); setIndex(index + 1);
  };
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-5 flex items-center gap-4"><Lori mood={solved ? 'cheer' : 'talk'} size={92} /><button type="button" onClick={() => speakEnglish(order, { ...kids, slow: true })} aria-label="Escuchar la orden otra vez" className="flex flex-1 items-center gap-3 rounded-3xl rounded-bl-md bg-en-text p-4 text-left text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-sun"><Volume2 size={28} className="shrink-0" aria-hidden="true" /><span><b lang="en" className="block text-2xl leading-tight">{order}</b>{solved || wrong.length ? es : null}</span></button></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {options.map((item, at) => {
          const Icon = item.shape[2];
          return <button key={at} type="button" data-ok={item === target || undefined} onClick={() => tap(item, at)} aria-label={`${item.shape[1]} ${item.color[1]} ${item.size === 'big' ? 'grande' : 'pequeño'}`} className={`${TILE} h-36 rounded-[32px] ${solved && item === target ? 'bg-en-text' : wrong.includes(at) ? 'en-shake bg-en-bad-tint opacity-40' : 'bg-en-surface hover:bg-en-raised'}`}><Icon size={item.size === 'big' ? 104 : 46} fill={item.color[3]} color={item.color[3]} aria-hidden="true" /></button>;
        })}
      </div>
      {solved ? <Button variant="ok" size="lg" iconEnd={ArrowRight} className="en-rise mt-6 !h-16 w-full text-xl" onClick={next}>Seguir</Button> : null}
    </div>
  );
}

/* ---------- Rondas y rimas ---------- */
function SongsGame({ onStep, onDone }) {
  const [song, setSong] = useState(null);
  const [line, setLine] = useState(-1);
  const [heard, setHeard] = useState(0);
  useEffect(() => stopSpeaking, []);
  const play = async (chosen, slow = false) => {
    setSong(chosen);
    const ended = await speakLines(chosen.lines.map(([, en]) => ({ en, who: 'Lori' })), { roles: { Lori: 'kids' }, slow, onLine: (at) => { setLine(at); playTune(at); } });
    if (!ended) return;
    setLine(-1);
    setHeard((value) => value + 1);
    onStep(80);
  };
  if (!song) {
    return (
      <>
        <div className="mb-5 flex items-center gap-4"><Friend id="pipo" mood="wave" size={92} /><p className="flex-1 rounded-3xl rounded-bl-md bg-en-text p-4 text-xl font-bold text-en-ink">Elige una ronda. ¡Dila y muévete con nosotros!</p></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SONGS.map((item) => <button key={item.id} type="button" onClick={() => play(item)} className="flex items-center gap-4 rounded-[28px] bg-en-surface p-4 text-left outline-none transition-colors hover:bg-en-raised focus-visible:ring-4 focus-visible:ring-en-text"><span aria-hidden="true" className="text-6xl">{item.art}</span><span><b lang="en" className="block text-xl leading-tight">{item.title}</b><span className="text-en-soft">{item.es}</span></span></button>)}
        </div>
      </>
    );
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 flex items-end justify-center gap-2"><Friend id="pipo" mood={line >= 0 ? 'cheer' : 'happy'} size={76} /><span key={line} aria-hidden="true" className="en-pop px-3 text-[88px] leading-none">{line >= 0 ? song.lines[line][0] : song.art}</span><Friend id="luna" mood={line >= 0 ? 'cheer' : 'happy'} size={76} /></div>
      <h2 lang="en" className="text-center text-2xl font-bold">{song.title}</h2>
      <ol className="mt-4 grid gap-2.5">
        {song.lines.map(([art, en, es], at) => (
          <li key={en}><button type="button" onClick={() => { setLine(-1); speakEnglish(en, kids); }} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left outline-none transition-colors focus-visible:ring-4 focus-visible:ring-en-text ${line === at ? 'bg-en-sun text-en-ink' : 'bg-en-surface'}`}><span aria-hidden="true" className="text-3xl">{art}</span><span><b lang="en" className="block text-lg leading-snug">{en}</b><span className={line === at ? '' : 'text-en-soft'}>{es}</span></span></button></li>
        ))}
      </ol>
      <div className="mt-6 grid grid-cols-2 gap-3"><Button size="lg" icon={Play} onClick={() => play(song)}>Otra vez</Button><Button size="lg" onClick={() => play(song, true)}>Despacio</Button></div>
      <Button variant="ok" size="lg" disabled={!heard} iconEnd={ArrowRight} className="mt-3 !h-16 w-full text-xl" onClick={() => { stopSpeaking(); onDone(0); }}>¡Ya me la sé!</Button>
    </div>
  );
}

export const KIDS_GAME_VIEWS = { abc: LettersGame, count: CountGame, says: SaysGame, songs: SongsGame };
