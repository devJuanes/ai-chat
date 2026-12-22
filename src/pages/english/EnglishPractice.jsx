import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, Volume2, X } from 'lucide-react';
import { pickRound, practiceWords, shuffle, wrongMeanings } from '../../core/englishRoute';
import { ENGLISH_REPASO } from '../../lib/englishPaths';
import { englishApi, speakEnglish } from './englishApi';
import { PRACTICE_MODES } from './practiceModes';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Notice, Option, PageHead, Panel, SpeakButton, Spinner } from './ui';

const PAUSE = 900;

export function EnglishReview() {
  const { data, error } = useEnglishProgress();
  const [params] = useSearchParams();
  const [round, setRound] = useState(0);
  if (!data) return error ? null : <Spinner label="Cargando tus palabras" />;
  const mode = PRACTICE_MODES.find((item) => item.id === params.get('modo'));
  if (mode) return <Round key={`${mode.id}-${round}`} mode={mode} data={data} onAgain={() => setRound(round + 1)} />;

  const words = practiceWords(data);
  const weak = words.filter((word) => word.weak);
  return (
    <>
      <PageHead title="Practicar">Rondas cortas con las palabras de tus lecciones. Las que fallas vuelven a salir primero.</PageHead>
      <div className="grid gap-4 md:grid-cols-3">
        {PRACTICE_MODES.map(({ id, title, text, icon: Icon, tone }) => (
          <Link key={id} to={`${ENGLISH_REPASO}?modo=${id}`} className={`flex items-center gap-5 rounded-3xl p-5 text-en-ink no-underline outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-[0.98] md:min-h-60 md:flex-col md:items-start md:p-6 ${tone}`}>
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-en-ink text-en-text"><Icon size={32} aria-hidden="true" /></span>
            <span className="md:mt-auto"><b className="block text-2xl font-bold">{title}</b><span className="mt-1 block font-medium leading-snug">{text}</span></span>
          </Link>
        ))}
      </div>
      <Panel className="mt-5 p-5 sm:p-6">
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
    </>
  );
}

function Round({ mode, data, onAgain }) {
  const { token, setData } = useEnglishProgress();
  // Las palabras quedan fijas durante la ronda.
  const [words] = useState(() => pickRound(practiceWords(data)));
  const [done, setDone] = useState(0);
  const [results, setResults] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const Game = { desliza: SwipeGame, parejas: PairsGame, escucha: ListenGame }[mode.id];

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
  const missed = results ? words.filter((word) => results.some((item) => item.word === word.id && !item.known)) : [];

  return (
    <div className="mx-auto w-full max-w-xl pb-8">
      <div className="mb-5 flex items-center gap-3">
        <Button to={ENGLISH_REPASO} variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Salir de la ronda"><X size={24} aria-hidden="true" /></Button>
        <Bar value={(done / words.length) * 100} label="Avance de la ronda" className="flex-1" />
        <span className="w-12 text-right tabular-nums text-en-soft">{done}/{words.length}</span>
      </div>
      {results ? (
        <Panel className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold tracking-[-0.02em]">{known === words.length ? 'Ronda perfecta' : 'Ronda terminada'}</h1>
          <p className="mt-2 text-lg text-en-soft">Acertaste {known} de {words.length}{saving || error ? '.' : ` y sumaste ${5 + known} puntos.`}</p>
          {missed.length ? (
            <ul className="mt-6 grid gap-3">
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
        </Panel>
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
    return groups.map((group) => ({ left: group, right: shuffle(group) }));
  });
  const [board, setBoard] = useState(0);
  const [solved, setSolved] = useState([]);
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState(null);
  const failed = useRef(new Set());
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tap = (side, word) => {
    if (wrong) return;
    if (side === 'en') speakEnglish(word.en);
    if (!picked || picked.side === side) {
      setPicked({ side, id: word.id });
      return;
    }
    setPicked(null);
    if (picked.id !== word.id) {
      failed.current.add(picked.id).add(word.id);
      setWrong({ [side]: word.id, [picked.side]: picked.id });
      timer.current = window.setTimeout(() => setWrong(null), 600);
      return;
    }
    const next = [...solved, word.id];
    setSolved(next);
    onStep(next.length);
    if (next.length === words.length) {
      timer.current = window.setTimeout(() => onFinish(words.map(({ id }) => ({ word: id, known: !failed.current.has(id) }))), 500);
    } else if (boards[board].left.every(({ id }) => next.includes(id))) {
      timer.current = window.setTimeout(() => setBoard(board + 1), 500);
    }
  };
  const column = (side, list) => (
    <div className="grid content-start gap-3">
      {list.map((word) => {
        const isSolved = solved.includes(word.id);
        const isWrong = wrong?.[side] === word.id;
        return (
          <Option
            key={word.id}
            lang={side === 'en' ? 'en' : undefined}
            disabled={isSolved}
            state={isSolved ? 'ok' : isWrong ? 'bad' : picked?.side === side && picked.id === word.id ? 'picked' : 'idle'}
            className={`min-h-16 ${isSolved ? 'opacity-45' : ''} ${isWrong ? 'en-shake' : ''}`}
            onClick={() => tap(side, word)}
          >{word[side]}</Option>
        );
      })}
    </div>
  );
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">Toca una palabra y su significado</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {column('en', boards[board].left)}
        {column('es', boards[board].right)}
      </div>
    </>
  );
}

function ListenGame({ words, onStep, onFinish }) {
  const [options] = useState(() => words.map((word) => shuffle([word.es, ...wrongMeanings(word, 2)])));
  const { index, word, verdict, answer, next } = useSteps(words, onStep, onFinish);
  useEffect(() => { speakEnglish(word.en); }, [word]);
  return (
    <>
      <p className="mb-5 text-center text-lg font-medium">¿Qué significa lo que oyes?</p>
      <button
        type="button"
        onClick={() => speakEnglish(word.en)}
        aria-label="Escuchar otra vez"
        className="mx-auto grid size-32 place-items-center rounded-[36px] bg-en-sun text-en-ink shadow-[0_8px_0_var(--color-en-sun-edge)] outline-none focus-visible:ring-4 focus-visible:ring-en-text active:translate-y-2 active:shadow-none"
      ><Volume2 size={56} aria-hidden="true" /></button>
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
