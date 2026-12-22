import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, CircleX, Gauge, Languages, Lock, RotateCcw, Volume2, X } from 'lucide-react';
import {
  askedWord, buildLessonActivities, isEnglish, lessonById, sentenceTiles, spokenAnswer, wordsInQuestion,
} from '../../core/englishCurriculum';
import { buildRoute, passMark, shuffle } from '../../core/englishRoute';
import { ENGLISH_HOY, ENGLISH_REPASO, ENGLISH_RUTA, englishLessonPath } from '../../lib/englishPaths';
import { Celebration } from './Celebration';
import { englishApi, similarSpeech } from './englishApi';
import { Lori } from './Lori';
import { PairsBoard } from './PairsBoard';
import { playBad, playOk } from './sounds';
import { canListen, dialogueRoles, speakEnglish, speakLines, stopSpeaking } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { useMic } from './useMic';
import { Bar, Button, MicButton, Modal, Notice, Option, SpeakButton, Spinner } from './ui';

function Blocked({ title, children, to, action }) {
  return (
    <div className="m-auto py-16 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-en-surface text-en-soft"><Lock size={36} aria-hidden="true" /></span>
      <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em]">{title}</h1>
      <p className="mt-2 text-lg text-en-soft">{children}</p>
      <Button to={to} variant="primary" size="lg" className="mt-8">{action}</Button>
    </div>
  );
}

export function EnglishLesson() {
  const { lessonId } = useParams();
  const { data, error, reload } = useEnglishProgress();
  const lesson = lessonById(lessonId);
  if (!lesson) return <Blocked title="Esta lección no existe" to={ENGLISH_RUTA} action="Ver la ruta">Puede que el enlace esté mal escrito.</Blocked>;
  if (!data) return error ? <Button className="m-auto" onClick={() => reload().catch(() => {})}>Reintentar</Button> : <Spinner label="Cargando lección" />;
  const route = buildRoute(data);
  if (route.status[lesson.id] === 'locked') {
    return (
      <Blocked title={`${lesson.title} está bloqueada`} to={englishLessonPath(route.current.id)} action={`Ir a ${route.current.title}`}>
        Primero cierra {route.current.title}.
      </Blocked>
    );
  }
  return <LessonPlayer key={lesson.id} lesson={lesson} />;
}

function optionState(option, picked, answer, checked) {
  if (!checked) return option === picked ? 'picked' : 'idle';
  if (option === answer) return 'ok';
  return option === picked ? 'bad' : 'idle';
}

/** Pie de cada paso: resultado a la izquierda, botón a la derecha. */
function StepFoot({ checked, ok, answer, children }) {
  return (
    <div className={`sticky bottom-0 -mx-4 mt-auto flex flex-wrap items-center justify-between gap-4 px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 sm:-mx-6 sm:px-6 ${
      !checked ? 'bg-en-bg' : ok ? 'bg-en-ok-tint sm:rounded-t-3xl' : 'bg-en-bad-tint sm:rounded-t-3xl'
    }`}>
      <div role="status" className={`flex min-w-0 items-start gap-2.5 sm:flex-1 ${ok ? 'text-en-ok' : 'text-en-bad'}`}>
        {checked ? (
          <>
            {ok ? <CircleCheck size={22} className="mt-0.5 shrink-0" aria-hidden="true" /> : <CircleX size={22} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span><b className="font-bold">{ok ? 'Correcto' : 'No era esa'}</b>{!ok && answer ? <span className="block">La respuesta es: {answer}</span> : null}</span>
          </>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2.5 max-sm:w-full max-sm:*:flex-1">{children}</div>
    </div>
  );
}

/** Suena el resultado y, un momento después, la respuesta en inglés. */
function reveal(ok, spoken) {
  (ok ? playOk : playBad)();
  if (spoken) window.setTimeout(() => speakEnglish(spoken), 420);
}

/** Botones para oír: normal y despacio. */
function ListenButtons({ text, label = 'Escuchar', autoPlay = false }) {
  useEffect(() => { if (autoPlay) speakEnglish(text); }, [autoPlay, text]);
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <Button variant="primary" size="lg" icon={Volume2} onClick={() => speakEnglish(text)}>{label}</Button>
      <Button size="lg" icon={Gauge} onClick={() => speakEnglish(text, { slow: true })}>Despacio</Button>
    </div>
  );
}

/**
 * Pregunta de opción única: elegir, comprobar, continuar.
 * `audio` es lo que hay que oír para responder; en ese caso las opciones no se leen,
 * porque escucharlas daría la respuesta.
 */
export function ChoiceStep({ title, audio, word, spoken, children, options, answer, onNext, busy = false, last = false }) {
  const [picked, setPicked] = useState('');
  const [checked, setChecked] = useState(false);
  const readable = useMemo(() => !audio && isEnglish(...options), [audio, options]);
  const ok = picked === answer;
  const pick = (option) => {
    setPicked(option);
    if (readable) speakEnglish(option);
  };
  return (
    <>
      {children}
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">{title}</h2>
      {audio ? <ListenButtons text={audio} label="Escuchar frase" autoPlay /> : null}
      {word ? <Button icon={Volume2} className="mt-4 self-start" onClick={() => speakEnglish(word)}>Oír “{word}”</Button> : null}
      <div className="mt-6 grid gap-3 pb-6">
        {options.map((option) => (
          <Option key={option} lang={readable ? 'en' : undefined} disabled={checked} state={optionState(option, picked, answer, checked)} onClick={() => pick(option)}>{option}</Option>
        ))}
      </div>
      <StepFoot checked={checked} ok={ok} answer={answer}>
        {checked
          ? <Button variant="primary" disabled={busy} iconEnd={ArrowRight} onClick={() => onNext(ok ? 1 : 0, 1)}>{busy ? 'Guardando…' : last ? 'Ver resultado' : 'Continuar'}</Button>
          : <Button variant="primary" disabled={!picked} onClick={() => { setChecked(true); reveal(ok, spoken); }}>Comprobar</Button>}
      </StepFoot>
    </>
  );
}

/** Compara sin castigar mayúsculas, espacios dobles, punto final ni el tipo de apóstrofo. */
const clean = (text) => text.trim().toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ').replace(/[.?!]+$/, '');

/** Escribir: completa una frase o, en el dictado, escribe lo que oyes. */
function FillStep({ activity, onNext }) {
  const dictation = activity.type === 'dictation';
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = clean(value) === clean(activity.answer);
  const submit = (event) => {
    event.preventDefault();
    if (checked) onNext(ok ? 1 : 0, 1);
    else if (value.trim()) {
      setChecked(true);
      reveal(ok, dictation ? activity.answer : activity.prompt.replace(/_+/, activity.answer));
    }
  };
  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">{dictation ? 'Escribe lo que oyes' : 'Completa la frase'}</h2>
      {dictation ? <ListenButtons text={activity.answer} autoPlay /> : <p lang="en" className="mt-5 text-xl">{activity.prompt}</p>}
      <label className="mt-6 block">
        <span className="mb-2 block text-en-soft">{dictation ? `Pista: significa “${activity.hint}”` : activity.hint}</span>
        <input
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          readOnly={checked}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Escribe en inglés"
          className="h-14 w-full rounded-2xl border-2 border-en-line bg-en-surface px-4 text-lg placeholder:text-en-soft focus:border-en-sun"
        />
      </label>
      <StepFoot checked={checked} ok={ok} answer={activity.answer}>
        <Button type="submit" variant="primary" disabled={!value.trim()} iconEnd={checked ? ArrowRight : undefined}>{checked ? 'Continuar' : 'Comprobar'}</Button>
      </StepFoot>
    </form>
  );
}

function MatchStep({ activity, onNext }) {
  return (
    <>
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">Une cada palabra con su significado</h2>
      <p className="mb-6 mt-2 text-en-soft">Toca las dos fichas o arrastra una línea entre ellas.</p>
      <PairsBoard pairs={activity.pairs} onDone={(failed) => onNext(activity.pairs.length - failed.length, activity.pairs.length, failed)} />
    </>
  );
}

/** Hablar no resta estrellas: el reconocimiento depende del micrófono y del ruido. */
function SayStep({ activity, onNext }) {
  const mic = useMic();
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const good = heard && similarSpeech(heard, activity.phrase);
  const talk = async () => {
    setError('');
    setHeard('');
    try {
      const text = await mic.listen();
      if (text === null) return;
      setHeard(text);
      if (!text) setError('No alcancé a oír nada. Intenta otra vez.');
      else (similarSpeech(text, activity.phrase) ? playOk : playBad)();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <>
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">Ahora dilo tú</h2>
      <div className="mt-6 flex items-end gap-4">
        <Lori mood={mic.listening ? 'think' : good ? 'cheer' : 'wave'} size={104} />
        <div className="relative mb-6 flex-1 rounded-3xl rounded-bl-md bg-en-raised p-4"><p lang="en" className="text-xl font-bold leading-snug">{activity.phrase}</p></div>
      </div>
      <ListenButtons text={activity.phrase} label="Oír la frase" autoPlay />
      <div className="mt-8 grid justify-items-center gap-3 pb-6 text-center" role="status">
        {canListen() ? (
          <MicButton mic={mic} onStart={talk} size="size-24" icon={38} />
        ) : <p className="text-en-soft">Este navegador no reconoce voz. Repítela en voz alta y continúa.</p>}
        {mic.listening ? <><b>Te escucho…</b><span lang="en" className="min-h-6 text-lg">{mic.live}</span></> : null}
        {heard ? <p><b className={good ? 'text-en-ok' : 'text-en-bad'}>{good ? '¡Se entiende muy bien!' : 'Casi. Prueba otra vez, más despacio.'}</b><span className="block text-en-soft">Entendí: <span lang="en">{heard}</span></span></p> : null}
        {error ? <p className="text-en-bad">{error}</p> : null}
      </div>
      <StepFoot>
        <Button variant={good || !canListen() ? 'primary' : 'outline'} iconEnd={ArrowRight} onClick={() => onNext()}>{good || !canListen() ? 'Continuar' : 'Ahora no puedo hablar'}</Button>
      </StepFoot>
    </>
  );
}

/** Ordenar la frase: se tocan fichas para subirlas y se tocan arriba para devolverlas. */
function OrderStep({ activity, onNext }) {
  const answer = useMemo(() => sentenceTiles(activity.en), [activity]);
  const [tiles] = useState(() => shuffle([...answer, activity.extra]));
  const [placed, setPlaced] = useState([]);
  const [checked, setChecked] = useState(false);
  const ok = placed.map((index) => tiles[index]).join(' ') === answer.join(' ');
  const tile = 'min-h-12 rounded-2xl border-2 border-b-4 px-4 py-2 text-lg font-medium outline-none focus-visible:ring-3 focus-visible:ring-en-text';
  const check = () => {
    setChecked(true);
    reveal(ok, activity.en);
  };
  return (
    <>
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">Ordena la frase</h2>
      <p className="mt-2 text-xl text-en-sun">{activity.es}</p>
      <div lang="en" aria-label="Tu frase" role="group" className="mt-6 flex min-h-32 flex-wrap content-start gap-2.5 rounded-3xl bg-en-deep p-4">
        {placed.map((index) => (
          <button key={index} type="button" disabled={checked} aria-label={`Quitar ${tiles[index]}`} onClick={() => setPlaced(placed.filter((item) => item !== index))} className={`${tile} ${!checked ? 'border-en-sun bg-en-raised' : ok ? 'border-en-ok bg-en-ok-tint text-en-ok' : 'border-en-bad bg-en-bad-tint text-en-bad'}`}>{tiles[index]}</button>
        ))}
      </div>
      <div lang="en" className="mt-6 flex flex-wrap gap-2.5 pb-6">
        {tiles.map((word, index) => (
          <button key={index} type="button" disabled={checked || placed.includes(index)} onClick={() => setPlaced([...placed, index])} className={`${tile} border-en-line bg-en-surface enabled:hover:bg-en-raised disabled:opacity-25`}>{word}</button>
        ))}
      </div>
      <StepFoot checked={checked} ok={ok} answer={answer.join(' ')}>
        {checked
          ? <Button variant="primary" iconEnd={ArrowRight} onClick={() => onNext(ok ? 1 : 0, 1)}>Continuar</Button>
          : <Button variant="primary" disabled={!placed.length} onClick={check}>Comprobar</Button>}
      </StepFoot>
    </>
  );
}

/** Diálogo en burbujas, con una voz por persona. */
function Dialogue({ scene, lines }) {
  const [translated, setTranslated] = useState(false);
  const first = lines[0].who;
  const roles = useMemo(() => dialogueRoles(lines), [lines]);
  const [speaking, setSpeaking] = useState(-1);
  const playAll = async () => {
    if (await speakLines(lines, { roles, onLine: setSpeaking })) setSpeaking(-1);
  };
  const playOne = (index) => {
    setSpeaking(-1);
    speakLines([lines[index]], { roles });
  };
  return (
    <section aria-label="Diálogo" className="mb-8">
      <p className="text-lg">{scene}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="primary" icon={Volume2} onClick={playAll}>Escuchar todo</Button>
        <Button aria-pressed={translated} icon={Languages} onClick={() => setTranslated(!translated)}>{translated ? 'Ocultar español' : 'Ver en español'}</Button>
      </div>
      <ol className="mt-5 grid gap-3">
        {lines.map((line, index) => {
          const left = line.who === first;
          return (
            <li key={line.en} className={`max-w-[88%] ${left ? 'justify-self-start' : 'justify-self-end'}`}>
              <span className={`mb-1 block text-sm font-bold text-en-soft ${left ? '' : 'text-right'}`}>{line.who}</span>
              <button type="button" onClick={() => playOne(index)} className={`block w-full transition-transform ${speaking === index ? 'scale-[1.03] ring-3 ring-en-sun' : ''} rounded-3xl px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-en-text ${left ? 'rounded-tl-md bg-en-raised' : 'rounded-tr-md bg-en-sky text-en-ink'}`}>
                <span lang="en" className="block text-lg font-medium leading-snug">{line.en}</span>
                {translated ? <span className="mt-1 block text-[15px] leading-snug">{line.es}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Palabras nuevas, una carta a la vez: se oye sola y se repite en voz alta. */
function VocabStep({ lesson, onNext }) {
  const [index, setIndex] = useState(0);
  const word = lesson.vocab[index];
  const last = index + 1 === lesson.vocab.length;
  // La primera suena al tocarla: los navegadores no dejan sonar antes de un toque.
  const move = (to) => {
    setIndex(to);
    speakEnglish(lesson.vocab[to].en);
  };
  return (
    <>
      <h2 className="text-[26px] font-bold tracking-[-0.01em]">Palabras nuevas</h2>
      <p className="mt-1 text-en-soft">{lesson.goal}</p>
      <div key={word.en} className="en-rise my-auto rounded-[32px] bg-en-text p-6 text-center text-en-ink sm:p-9">
        <button type="button" onClick={() => speakEnglish(word.en)} aria-label={`Escuchar: ${word.en}`} className="mx-auto grid size-18 place-items-center rounded-3xl bg-en-sun shadow-[0_6px_0_var(--color-en-sun-edge)] outline-none focus-visible:ring-4 focus-visible:ring-en-brand active:translate-y-1.5 active:shadow-none"><Volume2 size={34} aria-hidden="true" /></button>
        <b lang="en" className="mt-6 block text-[clamp(32px,9vw,48px)] font-bold leading-tight tracking-[-0.02em]">{word.en}</b>
        <span className="mt-1 block text-2xl font-medium text-en-brand-edge">{word.es}</span>
        <button type="button" onClick={() => speakEnglish(word.ex)} className="mt-6 flex w-full items-center gap-3 rounded-2xl bg-en-ink/8 p-4 text-left outline-none hover:bg-en-ink/12 focus-visible:ring-4 focus-visible:ring-en-brand">
          <Volume2 size={22} className="shrink-0" aria-label="Escuchar ejemplo" />
          <span><span lang="en" className="block text-lg font-medium leading-snug">{word.ex}</span><span className="block leading-snug opacity-75">{word.exEs}</span></span>
        </button>
      </div>
      <div className="my-5 flex justify-center gap-2" role="img" aria-label={`Palabra ${index + 1} de ${lesson.vocab.length}`}>
        {lesson.vocab.map((item, at) => <span key={item.en} className={`h-2.5 rounded-full transition-all ${at === index ? 'w-7 bg-en-sun' : at < index ? 'w-2.5 bg-en-ok' : 'w-2.5 bg-en-raised'}`} />)}
      </div>
      <StepFoot>
        {index ? <Button icon={ArrowLeft} onClick={() => move(index - 1)}>Anterior</Button> : null}
        <Button variant="primary" iconEnd={ArrowRight} onClick={() => (last ? onNext() : move(index + 1))}>{last ? 'Ver la regla' : 'Siguiente palabra'}</Button>
      </StepFoot>
    </>
  );
}

function ReviewIntro({ lesson, onNext }) {
  return (
    <>
      <div className="flex items-center gap-4">
        <Lori mood="wave" size={104} />
        <div><h2 className="text-[26px] font-bold leading-tight tracking-[-0.01em]">{lesson.title}</h2><p className="mt-1 text-en-soft">{lesson.goal} Toca una palabra si quieres oírla.</p></div>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 pb-6">
        {lesson.words.map((word) => (
          <li key={word.en}>
            <button type="button" onClick={() => speakEnglish(word.en)} className="h-full w-full rounded-2xl border-2 border-b-4 border-en-line bg-en-surface px-4 py-3 text-left outline-none hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text">
              <b lang="en" className="block leading-tight">{word.en}</b><span className="text-[15px] text-en-soft">{word.es}</span>
            </button>
          </li>
        ))}
      </ul>
      <StepFoot><Button variant="primary" iconEnd={ArrowRight} onClick={onNext}>Empezar repaso</Button></StepFoot>
    </>
  );
}

function GrammarStep({ lesson, onBack, onNext }) {
  const { mistake } = lesson.grammar;
  return (
    <>
      <h2 className="text-[26px] font-bold tracking-[-0.01em]">{lesson.grammar.title}</h2>
      <p className="mt-3 max-w-[60ch] text-lg leading-relaxed">{lesson.grammar.body}</p>
      <ul className="mt-6 grid gap-3 pb-6">
        {lesson.grammar.examples.map((example) => (
          <li key={example.en} className="flex items-center gap-4 rounded-2xl bg-en-surface p-3">
            <SpeakButton text={example.en} />
            <span><span lang="en" className="block text-lg font-medium leading-snug">{example.en}</span>{example.es ? <span className="text-en-soft">{example.es}</span> : null}</span>
          </li>
        ))}
        {mistake ? (
          <li className="rounded-2xl border-2 border-en-line p-4">
            <b className="font-bold">Error común</b>
            <span lang="en" className="mt-2 flex items-start gap-2 text-en-bad"><X size={20} className="mt-0.5 shrink-0" aria-label="Mal" />{mistake.wrong}</span>
            <span lang="en" className="mt-1 flex items-start gap-2 font-medium text-en-ok"><Check size={20} className="mt-0.5 shrink-0" aria-label="Bien" />{mistake.right}</span>
            <span className="mt-2 block text-en-soft">{mistake.why}</span>
          </li>
        ) : null}
      </ul>
      <StepFoot>
        <Button variant="ghost" onClick={onBack}>Volver</Button>
        <Button variant="primary" iconEnd={ArrowRight} onClick={onNext}>Practicar</Button>
      </StepFoot>
    </>
  );
}

/** Palabras de la lección que tienen que ver con un ejercicio fallado. */
function wordsMissed(lesson, activity, failed) {
  if (failed?.length) return failed.map((en) => en.toLowerCase());
  return (lesson.words || lesson.vocab)
    .filter((word) => word.en === activity.answer || word.es === activity.answer)
    .map((word) => word.en.toLowerCase());
}

function LessonPlayer({ lesson }) {
  const { token, setData } = useEnglishProgress();
  const activities = useMemo(() => buildLessonActivities(lesson), [lesson]);
  const review = lesson.kind === 'review';
  // Pasos: palabras, regla (los repasos no tienen), ejercicios y al final el quiz.
  const intro = review ? 1 : 2;
  const quizStart = intro + activities.length;
  const total = quizStart + lesson.quiz.length;
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [activityResults, setActivityResults] = useState([]);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState([]);
  const [errors, setErrors] = useState([]);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const activity = activities[step - intro];
  const quiz = lesson.quiz[step - quizStart];

  useEffect(() => {
    document.querySelector('main')?.scrollTo(0, 0);
    return stopSpeaking;
  }, [step]);

  const nextActivity = (points, of, failed) => {
    setStep(step + 1);
    if (activity.ungraded) return;
    setActivityResults((prev) => [...prev, { id: activity.id, type: activity.type, score: points, total: of, passed: points / of >= 0.7 }]);
    setStreak(points === of ? streak + 1 : 0);
    if (points === of) return;
    setMissed((prev) => [...prev, ...wordsMissed(lesson, activity, failed)]);
    const answer = activity.answer || activity.en;
    if (answer) setErrors((prev) => [...prev, { q: { order: 'Ordenar la frase', listen: 'Reconocer lo que oyes', dictation: 'Escribir lo que oyes', dialogue: activity.prompt }[activity.type] || activity.prompt, answer }]);
  };

  const nextQuestion = async (points) => {
    const nextScore = score + points;
    const nextMissed = points ? missed : [...missed, ...wordsInQuestion(lesson, quiz)];
    const nextErrors = points ? errors : [...errors, { q: quiz.q, answer: quiz.answer }];
    if (step + 1 < total) {
      setScore(nextScore);
      setMissed(nextMissed);
      setErrors(nextErrors);
      setStreak(points ? streak + 1 : 0);
      setStep(step + 1);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const json = await englishApi(token, '/lesson', {
        method: 'POST',
        body: { lessonId: lesson.id, score: nextScore, total: lesson.quiz.length, missed: [...new Set(nextMissed)], activities: activityResults },
      });
      setData(json);
      setMissed(nextMissed);
      setErrors(nextErrors);
      setResult({ ...json, score: nextScore });
      setStep(total);
    } catch (err) {
      setError(`${err.message} Toca "Ver resultado" para guardar otra vez.`);
    } finally {
      setSaving(false);
    }
  };

  const repeatQuiz = () => {
    setScore(0);
    setMissed([]);
    setErrors([]);
    setResult(null);
    setRound(round + 1);
    setStep(quizStart);
  };
  const again = () => {
    setActivityResults([]);
    repeatQuiz();
    setStep(intro);
  };

  const phase = step === 0 ? '' : step < intro ? 'Regla' : activity ? `Ejercicio ${step - intro + 1} de ${activities.length}`
    : quiz ? `Quiz: pregunta ${step - quizStart + 1} de ${lesson.quiz.length}` : '';
  const key = `${round}-${step}`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-5 flex items-center gap-3">
        <Button variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Salir de la lección" onClick={() => (step > 0 && !result ? setLeaving(true) : navigate(ENGLISH_RUTA))}><X size={26} aria-hidden="true" /></Button>
        <Bar value={(step / total) * 100} label="Progreso de la lección" className="flex-1" />
      </div>
      <h1 className="sr-only">{lesson.title}</h1>
      {phase ? <p className="mb-2 flex min-h-7 items-center justify-between gap-3 text-en-soft">{phase}{streak >= 3 ? <b key={streak} className="en-pop rounded-full bg-en-ok-tint px-3 py-0.5 text-en-ok">{streak} seguidas</b> : null}</p> : null}
        {step === 0 && review ? <ReviewIntro lesson={lesson} onNext={() => setStep(1)} /> : null}
        {step === 0 && !review ? <VocabStep lesson={lesson} onNext={() => setStep(1)} /> : null}
        {step === 1 && !review ? <GrammarStep lesson={lesson} onBack={() => setStep(0)} onNext={() => setStep(2)} /> : null}
        {activity?.type === 'choice' ? <ChoiceStep key={key} title={activity.prompt} word={askedWord(activity.prompt)} spoken={isEnglish(activity.answer) ? activity.answer : ''} options={activity.options} answer={activity.answer} onNext={nextActivity} /> : null}
        {activity?.type === 'listen' ? <ChoiceStep key={key} title="¿Qué frase escuchaste?" audio={activity.prompt} options={activity.options} answer={activity.answer} onNext={nextActivity} /> : null}
        {activity?.type === 'fill' || activity?.type === 'dictation' ? <FillStep key={key} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'match' ? <MatchStep key={key} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'order' ? <OrderStep key={key} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'say' ? <SayStep key={key} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'dialogue' ? <ChoiceStep key={key} title={activity.prompt} options={activity.options} answer={activity.answer} onNext={nextActivity}><Dialogue scene={activity.scene} lines={activity.lines} /></ChoiceStep> : null}
        {quiz ? <ChoiceStep key={key} title={quiz.q} word={askedWord(quiz.q)} spoken={spokenAnswer(quiz)} options={quiz.options} answer={quiz.answer} onNext={nextQuestion} busy={saving} last={step + 1 === total} /> : null}
        {result ? <LessonResult lesson={lesson} result={result} missed={missed} errors={errors} onRepeatQuiz={repeatQuiz} onAgain={again} /> : null}
      {error ? <div className="pb-4"><Notice>{error}</Notice></div> : null}
      {leaving ? (
        <Modal title="¿Salir de la lección?" onClose={() => setLeaving(false)}>
          <p className="text-en-soft">Si sales ahora, esta lección empieza de nuevo la próxima vez.</p>
          <div className="mt-6 grid gap-3">
            <Button variant="primary" size="lg" onClick={() => setLeaving(false)}>Seguir en la lección</Button>
            <Button to={ENGLISH_RUTA} size="lg">Salir</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

const TITLES = { 3: '¡Perfecta!', 2: '¡Muy bien!', 1: '¡Lección cerrada!' };

/** Consejo concreto según lo que pasó en la lección. */
function adviceFor({ stars, missed, passed, need }) {
  if (!passed) return `Necesitas ${need} respuestas correctas en el quiz. Repite solo esa parte: lo que fallaste está aquí abajo.`;
  if (stars === 3) return 'Ni un error. Sigue con la próxima mientras vas con ritmo.';
  if (missed.length) return `Practica ${missed.length === 1 ? 'esta palabra' : `estas ${missed.length} palabras`} unos minutos: ya quedaron primero en tu lista de práctica.`;
  return 'Repítela cuando quieras para ganar las tres estrellas.';
}

function LessonResult({ lesson, result, missed, errors, onRepeatQuiz, onAgain }) {
  const { current: following, levels } = buildRoute(result);
  const { passed } = result;
  const stars = result.stars || 0;
  const total = lesson.quiz.length;
  const level = levels.find((item) => item.id === lesson.level);
  const words = lesson.words || lesson.vocab;
  const weak = words.filter((word) => missed.includes(word.en.toLowerCase()));
  const learned = words.filter((word) => !weak.includes(word));
  const need = passMark(total) === total ? `las ${total}` : passMark(total);
  const chip = (word, tone) => (
    <button key={word.en} type="button" onClick={() => speakEnglish(word.en)} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-left font-medium outline-none focus-visible:ring-3 focus-visible:ring-en-text ${tone}`}>
      <Volume2 size={16} aria-hidden="true" /><span><b lang="en">{word.en}</b> {word.es}</span>
    </button>
  );
  return (
    <Celebration
      stars={stars}
      title={passed && level.state === 'done' ? `¡Cerraste ${lesson.level}!` : passed ? TITLES[stars] || TITLES[1] : 'Te faltó poco'}
      message={adviceFor({ stars, missed: weak, passed, need })}
    >
      <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
        <div className="rounded-2xl bg-en-surface p-4"><dt className="text-en-soft">Puntos</dt><dd className="text-2xl font-bold text-en-sun">+{passed ? 15 : 5}</dd></div>
        <div className="rounded-2xl bg-en-surface p-4"><dt className="text-en-soft">Quiz</dt><dd className="text-2xl font-bold tabular-nums">{result.score} de {total}</dd></div>
      </dl>
      <div className="mt-6 grid gap-4 text-left">
        {passed && learned.length ? (
          <section className="rounded-3xl bg-en-surface p-5"><h3 className="font-bold">{lesson.kind === 'review' ? 'Recordaste' : 'Aprendiste'}</h3><div className="mt-3 flex flex-wrap gap-2">{learned.map((word) => chip(word, 'bg-en-ok-tint text-en-ok'))}</div></section>
        ) : null}
        {weak.length || errors.length ? (
          <section className="rounded-3xl bg-en-surface p-5">
            <h3 className="font-bold">Para mejorar</h3>
            {weak.length ? <div className="mt-3 flex flex-wrap gap-2">{weak.map((word) => chip(word, 'bg-en-bad-tint text-en-bad'))}</div> : null}
            {errors.length ? <ul className="mt-3 grid gap-2.5">{errors.slice(0, 4).map((item, index) => <li key={index}><span className="block text-[15px] text-en-soft">{item.q}</span><b className="text-en-ok">{item.answer}</b></li>)}</ul> : null}
          </section>
        ) : null}
      </div>
      <div className="mt-6 grid gap-3">
        {!passed ? <Button variant="primary" size="lg" icon={RotateCcw} onClick={onRepeatQuiz}>Repetir quiz</Button>
          : following ? <Button to={englishLessonPath(following.id)} variant="primary" size="lg" iconEnd={ArrowRight}>Siguiente: {following.title}</Button>
            : <Button to={ENGLISH_HOY} variant="primary" size="lg">Ir al dashboard</Button>}
        <div className="grid grid-cols-2 gap-3">
          <Button to={ENGLISH_RUTA} size="lg">Ver la ruta</Button>
          {passed && stars < 3 ? <Button size="lg" icon={RotateCcw} onClick={onAgain}>Ir por 3</Button> : <Button to={ENGLISH_REPASO} size="lg">Practicar</Button>}
        </div>
      </div>
    </Celebration>
  );
}
