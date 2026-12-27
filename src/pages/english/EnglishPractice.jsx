import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, Timer, Volume2, X } from 'lucide-react';
import { hasWord } from '../../core/englishCurriculum';
import { pickRound, practiceWords, shuffle, wrongMeanings } from '../../core/englishRoute';
import { ENGLISH_REPASO } from '../../lib/englishPaths';
import { DRILLS, drillById } from '../../core/englishDrills';
import { Celebration, Stars } from './Celebration';
import { DrillRound } from './EnglishDrills';
import { englishApi } from './englishApi';
import { FeatureSoonModal } from './FeatureSoonModal';
import { PairsBoard } from './PairsBoard';
import { DRILL_STYLE, PRACTICE_MODES, PRACTICE_TOOLS } from './practiceModes';
import { playBad, playOk } from './sounds';
import { speakEnglish } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Notice, Option, PageHead, Panel, Soon, SpeakButton, Spinner } from './ui';

const PAUSE = 900;

export function EnglishReview() {
  const { data, error } = useEnglishProgress();
  const [params] = useSearchParams();
  const [round, setRound] = useState(0);
  const [soonFeature, setSoonFeature] = useState(null);
  if (!data) return error ? null : <Spinner label="Cargando tus palabras" />;
  const mode = PRACTICE_MODES.find((item) => item.id === params.get('modo'));
  if (mode) return <Round key={`${mode.id}-${round}`} mode={mode} data={data} onAgain={() => setRound(round + 1)} />;

  const drill = drillById(params.get('modo'));
  if (drill) return <DrillRound key={`${drill.id}-${round}`} drill={drill} onAgain={() => setRound(round + 1)} />;

  const words = practiceWords(data);
  const weak = words.filter((word) => word.weak);
  return (
    <>
      <PageHead title="Practicar">Elige cómo quieres practicar hoy. Las palabras que fallas vuelven a salir primero.</PageHead>
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {PRACTICE_TOOLS.map(({ id, to, title, text, icon: Icon, tone, soon }) => soon ? (
          <button key={to} type="button" onClick={() => setSoonFeature(id)} className={`flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-3xl p-4 text-left text-en-ink outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-[0.98] sm:min-h-52 sm:flex-col sm:items-start sm:gap-4 sm:p-5 ${tone}`}>
            <div className="flex shrink-0 items-center justify-between gap-2 sm:w-full sm:items-start">
              <Icon aria-hidden="true" strokeWidth={2.1} className="size-12 shrink-0 sm:size-16" />
              <Soon className="hidden !bg-en-ink sm:inline-block" />
            </div>
            <span className="sm:mt-auto">
              <span className="flex flex-wrap items-center gap-2"><b className="text-2xl font-bold leading-tight">{title}</b><Soon className="!bg-en-ink sm:hidden" /></span>
              <span className="mt-1 block font-medium leading-snug">{text}</span>
            </span>
          </button>
        ) : (
          <Link key={to} to={to} className={`flex items-center gap-3.5 overflow-hidden rounded-3xl p-4 text-en-ink no-underline outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-[0.98] sm:min-h-52 sm:flex-col sm:items-start sm:gap-4 sm:p-5 ${tone}`}>
            <Icon aria-hidden="true" strokeWidth={2.1} className="size-12 shrink-0 sm:size-16" />
            <span className="sm:mt-auto"><b className="block text-2xl font-bold leading-tight">{title}</b><span className="mt-1 block font-medium leading-snug">{text}</span></span>
          </Link>
        ))}
      </div>
      <h2 className="mb-2.5 mt-6 text-lg font-bold sm:mb-3 sm:mt-8">Retos</h2>
      <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
        {DRILLS.map(({ id, title, text }) => {
          const { icon: Icon, tone } = DRILL_STYLE[id];
          return (
            <Link key={id} to={`${ENGLISH_REPASO}?modo=${id}`} className="flex items-center gap-3.5 rounded-3xl bg-en-surface p-3.5 text-en-text no-underline outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text sm:gap-4 sm:p-4 lg:p-5">
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-en-ink ${tone}`}><Icon size={28} aria-hidden="true" /></span>
              <span><b className="block text-lg font-bold">{title}</b><span className="block text-[15px] leading-snug text-en-soft">{text}</span>{data.drills?.[id] ? <Stars value={data.drills[id]} size={18} className="mt-1.5" /> : null}</span>
            </Link>
          );
        })}
      </div>
      <h2 className="mb-2.5 mt-6 text-lg font-bold sm:mb-3 sm:mt-8">Juegos con tus palabras</h2>
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {PRACTICE_MODES.map(({ id, title, text, icon: Icon, tone }) => (
          <Link key={id} to={`${ENGLISH_REPASO}?modo=${id}`} className="flex items-center gap-3.5 rounded-3xl bg-en-surface p-3.5 text-en-text no-underline outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text sm:gap-4 sm:p-4 lg:flex-col lg:items-start lg:p-5">
            <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-en-ink ${tone}`}><Icon size={28} aria-hidden="true" /></span>
            <span><b className="block text-lg font-bold">{title}</b><span className="block text-[15px] leading-snug text-en-soft">{text}</span></span>
          </Link>
        ))}
      </div>
      <Panel className="mt-4 p-4 sm:mt-5 sm:p-6">
        <h2 className="text-lg font-bold">{weak.length ? 'Por reforzar' : 'Nada por reforzar'}</h2>
        {weak.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weak.map((word) => (
              <li key={word.id} className="flex items-center gap-3.5">
                <SpeakButton text={word.en} />
                <span className="min-w-0"><b lang="en" className="block font-bold">{word.en}</b><span className="text-en-soft">{word.es}</span></span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-1 text-en-soft">Aquí aparecen las palabras que falles. Tienes {words.length} para practicar.</p>}
      </Panel>
      {soonFeature ? <FeatureSoonModal feature={soonFeature} onClose={() => setSoonFeature(null)} /> : null}
    </>
  );
}

function Round({ mode, data, onAgain }) {
  const { token, setData } = useEnglishProgress();
  // Las palabras quedan fijas durante la ronda.
  const [words] = useState(() => {
    const all = practiceWords(data);
    if (mode.id === 'completa') return pickRound(all.filter((word) => hasWord(word.ex, word.en)));
    return pickRound(all, { memoria: 6, contrarreloj: 20 }[mode.id] || 10);
  });
  const [done, setDone] = useState(0);
  const [results, setResults] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const Game = { desliza: SwipeGame, parejas: PairsGame, escucha: ListenGame, memoria: MemoryGame, dictado: DictationGame, completa: GapGame, contrarreloj: RaceGame }[mode.id];

  const save = async (list) => {
    setResults(list);
    setSaving(true);
    setError('');
    try {
      setData(await englishApi(token, '/practice', { method: 'POST', body: { mode: mode.id, results: list } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const known = results?.filter((item) => item.known).length;
  const played = results?.length || 1;
  const stars = results ? (known === played ? 3 : known / played >= 0.7 ? 2 : known ? 1 : 0) : 0;
  const missed = results ? words.filter((word) => results.some((item) => item.word === word.id && !item.known)) : [];

  return (
    <div className="mx-auto w-full max-w-xl pb-8">
      <div className="mb-5 flex items-center gap-3">
        <Button to={ENGLISH_REPASO} variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Salir de la ronda"><X size={24} aria-hidden="true" /></Button>
        <Bar value={(done / words.length) * 100} label="Avance de la ronda" className="flex-1" />
        <span className="w-12 text-right tabular-nums text-en-soft">{done}/{words.length}</span>
      </div>
      {results ? (
        <Celebration stars={stars} title={known === played ? '¡Ronda perfecta!' : 'Ronda terminada'} message={`Acertaste ${known} de ${results.length}${saving || error ? '.' : ` y sumaste ${5 + known} puntos.`}`}>
          {missed.length ? (
            <ul className="mt-6 grid gap-3 rounded-3xl bg-en-surface p-5 text-left">
              {missed.map((word) => (
                <li key={word.id} className="flex items-center gap-3.5">
                  <SpeakButton text={word.en} /><span><b lang="en" className="font-bold">{word.en}</b> <span className="text-en-soft">{word.es}</span></span>
                </li>
              ))}
            </ul>
          ) : null}
          {error ? <div className="mt-6"><Notice action={<Button size="sm" onClick={() => save(results)}>Guardar otra vez</Button>}>{error}</Notice></div> : null}
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Button variant="primary" size="lg" icon={RotateCcw} disabled={saving} onClick={onAgain}>Otra ronda</Button>
            <Button to={ENGLISH_REPASO} size="lg">Cambiar de juego</Button>
          </div>
        </Celebration>
      ) : (
        <>
          <h1 className="sr-only">{mode.title}</h1>
          <Game words={words} onStep={setDone} onFinish={save} />
        </>
      )}
    </div>
  );
}

/** Avance común: acierto sigue solo, fallo espera a que leas la respuesta. */
function useSteps(words, onStep, onFinish) {
  const [index, setIndex] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const results = useRef([]);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const next = useCallback(() => {
    window.clearTimeout(timer.current);
    setVerdict(null);
    onStep(index + 1);
    if (index + 1 < words.length) setIndex(index + 1);
    else onFinish(results.current);
  }, [index, words.length, onStep, onFinish]);

  const answer = useCallback((value, ok) => {
    if (verdict) return;
    results.current = [...results.current, { word: words[index].id, known: ok }];
    setVerdict({ value, ok });
    (ok ? playOk : playBad)();
    if (ok) timer.current = window.setTimeout(next, PAUSE);
  }, [verdict, words, index, next]);

  return { index, word: words[index], verdict, answer, next };
}

function SwipeGame({ words, onStep, onFinish }) {
  // La mitad de las cartas trae el significado correcto y la otra uno falso.
  const [shown] = useState(() => shuffle(words.map((_, i) => i % 2 === 0))
    .map((truth, i) => ({ truth, es: truth ? words[i].es : wrongMeanings(words[i], 1)[0] })));
  const { index, word, verdict, answer, next } = useSteps(words, onStep, onFinish);
  const card = shown[index];
  const [drag, setDrag] = useState(null);
  const x = drag ? drag.x : 0;
  const lean = Math.max(-1, Math.min(1, x / 100));

  const decide = useCallback((yes) => {
    if (verdict) return;
    speakEnglish(word.en);
    answer(yes, yes === card.truth);
  }, [verdict, word, answer, card]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') decide(true);
      else if (event.key === 'ArrowLeft') decide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [decide]);

  const release = () => {
    if (Math.abs(x) > 80) decide(x > 0);
    setDrag(null);
  };
  const tone = verdict ? (verdict.ok ? 'bg-en-ok text-en-ink' : 'bg-en-bad text-en-ink') : 'bg-en-text text-en-ink';

  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">¿Está bien traducida?</p>
      <div className="relative mx-auto h-[min(380px,48dvh)] max-w-sm select-none">
        {index + 1 < words.length ? <div aria-hidden="true" className="absolute inset-x-4 -bottom-3 top-6 rounded-[32px] bg-en-raised" /> : null}
        <div
          data-testid="carta"
          onPointerDown={(event) => {
            if (verdict || event.target.closest('button')) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDrag({ from: event.clientX, x: 0 });
          }}
          onPointerMove={(event) => { if (drag) setDrag({ ...drag, x: event.clientX - drag.from }); }}
          onPointerUp={release}
          onPointerCancel={() => setDrag(null)}
          className={`absolute inset-0 flex cursor-grab touch-pan-y flex-col items-center justify-center rounded-[32px] p-6 text-center active:cursor-grabbing ${tone} ${drag ? '' : 'transition-[transform,background-color] duration-200'} ${verdict && !verdict.ok ? 'en-shake' : ''}`}
          style={{ transform: `translateX(${x}px) rotate(${lean * 8}deg)` }}
        >
          <span aria-hidden="true" className="absolute left-5 top-5 rounded-xl bg-en-ok px-3 py-1 text-lg font-bold" style={{ opacity: Math.max(0, lean) }}>Sí</span>
          <span aria-hidden="true" className="absolute right-5 top-5 rounded-xl bg-en-bad px-3 py-1 text-lg font-bold" style={{ opacity: Math.max(0, -lean) }}>No</span>
          <button type="button" onClick={() => speakEnglish(word.en)} aria-label={`Escuchar: ${word.en}`} className="grid size-12 place-items-center rounded-2xl bg-en-ink text-en-sun outline-none focus-visible:ring-4 focus-visible:ring-en-brand"><Volume2 size={22} aria-hidden="true" /></button>
          <b lang="en" className="mt-4 block text-[clamp(30px,9vw,44px)] font-bold leading-tight tracking-[-0.02em]">{word.en}</b>
          <span role="status" className="mt-3 block text-2xl font-medium">
            {verdict && !card.truth ? <><s className="opacity-60">{card.es}</s><b className="block font-bold">{word.es}</b></> : card.es}
          </span>
          {verdict ? <span lang="en" className="mt-3 block font-medium">{word.ex}</span> : null}
        </div>
      </div>
      <div className="mx-auto mt-9 max-w-sm">
        {verdict && !verdict.ok ? (
          <Button variant="primary" size="lg" iconEnd={ArrowRight} className="w-full" onClick={next}>{card.truth ? 'Sí estaba bien. Seguir' : 'No era esa. Seguir'}</Button>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <Button variant="danger" size="lg" icon={X} disabled={Boolean(verdict)} onClick={() => decide(false)}>No</Button>
            <Button variant="ok" size="lg" icon={Check} disabled={Boolean(verdict)} onClick={() => decide(true)}>Sí</Button>
          </div>
        )}
        <p className="mt-5 text-center text-[15px] text-en-soft">Desliza la carta<span className="max-lg:hidden"> o usa las flechas del teclado</span>.</p>
      </div>
    </>
  );
}

function PairsGame({ words, onStep, onFinish }) {
  const [boards] = useState(() => {
    const groups = [];
    for (let i = 0; i < words.length; i += 5) groups.push(words.slice(i, i + 5));
    return groups;
  });
  const [board, setBoard] = useState(0);
  const done = useRef(0);
  const failed = useRef([]);
  const close = (missed) => {
    failed.current.push(...missed);
    if (board + 1 < boards.length) setBoard(board + 1);
    else onFinish(words.map(({ id, en }) => ({ word: id, known: !failed.current.includes(en) })));
  };
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">Une las parejas: toca o arrastra</p>
      <PairsBoard key={board} pairs={boards[board]} onSolved={() => { done.current += 1; onStep(done.current); }} onDone={close} />
    </>
  );
}

/** Memoria: 12 cartas, cada palabra con su significado. */
function MemoryGame({ words, onStep, onFinish }) {
  const [cards] = useState(() => shuffle(words.flatMap((word) => [{ id: word.id, side: 'en', text: word.en }, { id: word.id, side: 'es', text: word.es }])));
  const [open, setOpen] = useState([]);
  const [solved, setSolved] = useState([]);
  const misses = useRef({});
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const flip = (index) => {
    if (open.length === 2 || open.includes(index) || solved.includes(cards[index].id)) return;
    if (cards[index].side === 'en') speakEnglish(cards[index].text);
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next.map((at) => cards[at]);
    if (a.id !== b.id) {
      for (const card of [a, b]) misses.current[card.id] = (misses.current[card.id] || 0) + 1;
      timer.current = window.setTimeout(() => setOpen([]), 1000);
      return;
    }
    playOk();
    const all = [...solved, a.id];
    setSolved(all);
    setOpen([]);
    onStep(all.length);
    // Buscar a ciegas es parte del juego: solo cuenta como fallo si costó mucho.
    if (all.length === words.length) timer.current = window.setTimeout(() => onFinish(words.map(({ id }) => ({ word: id, known: (misses.current[id] || 0) <= 3 }))), 800);
  };
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">Encuentra cada palabra con su significado</p>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {cards.map((card, index) => {
          const done = solved.includes(card.id);
          const shown = done || open.includes(index);
          return (
            <button
              key={`${card.id}-${card.side}`}
              type="button"
              onClick={() => flip(index)}
              aria-label={shown ? card.text : `Carta ${index + 1}, tapada`}
              className={`grid aspect-[4/5] place-items-center rounded-2xl p-1.5 text-center font-bold leading-tight outline-none transition-colors [overflow-wrap:anywhere] focus-visible:ring-4 focus-visible:ring-en-text sm:text-lg ${
                done ? 'bg-en-ok text-en-ink' : shown ? 'bg-en-text text-en-ink' : 'bg-en-raised shadow-[0_5px_0_var(--color-en-deep)] hover:bg-[#2a4d6f]'
              }`}
            >{shown ? <span key="on" className="en-pop">{card.text}</span> : <span aria-hidden="true" className="text-3xl text-en-sun">?</span>}</button>
          );
        })}
      </div>
    </>
  );
}

const plain = (text) => text.trim().toLowerCase().replace(/[’`´]/g, "'").replace(/[.?!,]/g, '').replace(/\s+/g, ' ');

function DictationGame({ words, onStep, onFinish }) {
  const { word, verdict, answer, next } = useSteps(words, onStep, onFinish);
  const [value, setValue] = useState('');
  const [help, setHelp] = useState(false);
  useEffect(() => { speakEnglish(word.en); }, [word]);
  const [shown, setShown] = useState(word.id);
  if (shown !== word.id) {
    setShown(word.id);
    setValue('');
    setHelp(false);
  }
  const submit = (event) => {
    event.preventDefault();
    if (verdict) next();
    else if (value.trim()) answer(value, plain(value) === plain(word.en));
  };
  return (
    <form onSubmit={submit}>
      <p className="mb-5 text-center text-lg font-medium">Escribe lo que oyes</p>
      <div className="flex justify-center gap-3">
        <BigListen text={word.en} />
        <Button size="lg" className="self-end" onClick={() => speakEnglish(word.en, { slow: true })}>Despacio</Button>
      </div>
      <p className="mt-6 text-center text-en-soft">Significa: <b className="text-en-text">{word.es}</b></p>
      <input
        autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} aria-label="Tu respuesta en inglés"
        readOnly={Boolean(verdict)} value={value} onChange={(event) => setValue(event.target.value)} placeholder="Escribe en inglés"
        className={`mt-4 h-16 w-full rounded-2xl border-2 bg-en-surface px-4 text-center text-2xl font-bold placeholder:font-normal placeholder:text-en-soft ${verdict ? (verdict.ok ? 'border-en-ok text-en-ok' : 'border-en-bad text-en-bad') : 'border-en-line focus:border-en-sun'}`}
      />
      <p role="status" lang="en" className="mt-3 min-h-8 text-center text-xl font-bold text-en-ok">{verdict && !verdict.ok ? word.en : help && !verdict ? word.en.replace(/(?<=\S)\S/g, ' _') : ''}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button size="lg" disabled={Boolean(verdict) || help} onClick={() => setHelp(true)}>Dame una pista</Button>
        <Button type="submit" variant="primary" size="lg" disabled={!value.trim()}>{verdict ? 'Seguir' : 'Comprobar'}</Button>
      </div>
    </form>
  );
}

/** Completa la frase: el español debajo hace que solo una opción sirva. */
function GapGame({ words, onStep, onFinish }) {
  const [options] = useState(() => words.map((word) => shuffle([word.en, ...shuffle(words.filter((item) => item.id !== word.id)).slice(0, 2).map((item) => item.en)])));
  const { index, word, verdict, answer, next } = useSteps(words, onStep, onFinish);
  const at = word.ex.toLowerCase().search(new RegExp(`(?<![\\p{L}])${word.en.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u'));
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">Completa la frase</p>
      <div className="rounded-3xl bg-en-text p-6 text-center text-en-ink">
        <p lang="en" className="text-2xl font-bold leading-snug">
          {word.ex.slice(0, at)}
          <span className={`mx-1 inline-block min-w-20 rounded-lg px-2 ${verdict ? (verdict.ok ? 'bg-en-ok' : 'bg-en-bad') : 'border-b-4 border-en-ink/40'}`}>{verdict ? word.ex.slice(at, at + word.en.length) : '\u00a0'}</span>
          {word.ex.slice(at + word.en.length)}
        </p>
        <p className="mt-3 opacity-75">{word.exEs}</p>
      </div>
      <div className="mt-5 grid gap-3">
        {options[index].map((en) => (
          <Option key={en} lang="en" disabled={Boolean(verdict)} state={!verdict ? 'idle' : en === word.en ? 'ok' : en === verdict.value ? 'bad' : 'idle'} onClick={() => { speakEnglish(word.ex); answer(en, en === word.en); }}>{en}</Option>
        ))}
      </div>
      {verdict && !verdict.ok ? <Button variant="primary" size="lg" iconEnd={ArrowRight} className="mt-6 w-full" onClick={next}>Seguir</Button> : null}
    </>
  );
}

const RACE = 60;

/** Contrarreloj: 60 segundos, dos opciones. Un fallo no frena, pero queda para repasar. */
function RaceGame({ words, onStep, onFinish }) {
  const [options] = useState(() => words.map((word) => shuffle([word.es, wrongMeanings(word, 1)[0]])));
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(RACE);
  const [flash, setFlash] = useState(null);
  const results = useRef([]);
  const ended = useRef(false);
  const finish = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    onFinish(results.current.length ? results.current : [{ word: words[0].id, known: false }]);
  }, [onFinish, words]);
  const latest = useRef(finish);
  useEffect(() => { latest.current = finish; }, [finish]);
  useEffect(() => {
    const end = Date.now() + RACE * 1000;
    const clock = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (!seconds) {
        window.clearInterval(clock);
        latest.current();
      }
    }, 200);
    return () => window.clearInterval(clock);
  }, []);
  const word = words[index];
  const choose = (es) => {
    if (ended.current) return;
    const ok = es === word.es;
    (ok ? playOk : playBad)();
    results.current.push({ word: word.id, known: ok });
    setFlash({ ok, text: `${word.en}: ${word.es}` });
    onStep(index + 1);
    if (index + 1 < words.length) setIndex(index + 1);
    else finish();
  };
  return (
    <>
      <p role="timer" className={`mx-auto flex w-fit items-center gap-2 rounded-2xl px-5 py-2 text-3xl font-bold tabular-nums ${left <= 10 ? 'bg-en-bad text-en-ink' : 'bg-en-surface'}`}><Timer size={28} aria-hidden="true" />{left}</p>
      <div key={word.id} className="en-rise mt-6 grid min-h-44 place-items-center rounded-[32px] bg-en-text p-6 text-center text-en-ink"><b lang="en" className="text-[clamp(32px,10vw,48px)] font-bold leading-tight">{word.en}</b></div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {options[index].map((es) => <Option key={es} className="min-h-24 text-center text-lg [&>span]:w-full" onClick={() => choose(es)}>{es}</Option>)}
      </div>
      <p role="status" className={`mt-5 min-h-7 text-center font-bold ${flash?.ok ? 'text-en-ok' : 'text-en-bad'}`}>{flash?.text}</p>
    </>
  );
}

function BigListen({ text }) {
  return (
    <button
      type="button"
      onClick={() => speakEnglish(text)}
      aria-label="Escuchar otra vez"
      className="grid size-28 place-items-center rounded-[36px] bg-en-sun text-en-ink shadow-[0_8px_0_var(--color-en-sun-edge)] outline-none focus-visible:ring-4 focus-visible:ring-en-text active:translate-y-2 active:shadow-none"
    ><Volume2 size={50} aria-hidden="true" /></button>
  );
}

function ListenGame({ words, onStep, onFinish }) {
  const [options] = useState(() => words.map((word) => shuffle([word.es, ...wrongMeanings(word, 2)])));
  const { index, word, verdict, answer, next } = useSteps(words, onStep, onFinish);
  useEffect(() => { speakEnglish(word.en); }, [word]);
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">¿Qué significa lo que oyes?</p>
      <div className="grid justify-center"><BigListen text={word.en} /></div>
      <p role="status" lang="en" className="mt-6 min-h-8 text-center text-xl font-bold">{verdict ? word.en : ''}</p>
      <div className="mt-4 grid gap-3">
        {options[index].map((es) => (
          <Option
            key={es}
            disabled={Boolean(verdict)}
            state={!verdict ? 'idle' : es === word.es ? 'ok' : es === verdict.value ? 'bad' : 'idle'}
            onClick={() => answer(es, es === word.es)}
          >{es}</Option>
        ))}
      </div>
      {verdict && !verdict.ok ? <Button variant="primary" size="lg" iconEnd={ArrowRight} className="mt-6 w-full" onClick={next}>Seguir</Button> : null}
    </>
  );
}
