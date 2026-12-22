import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, AudioLines, Check, CircleCheck, CircleX, Languages, Lock, RotateCcw, Trophy, Volume2, X } from 'lucide-react';
import {
  buildLessonActivities, lessonById, lessonPhrase, sentenceTiles, wordsInQuestion,
} from '../../core/englishCurriculum';
import { buildRoute, lessonBefore, passMark, shuffle } from '../../core/englishRoute';
import { ENGLISH_HABLAR, ENGLISH_HOY, ENGLISH_RUTA, englishLessonPath } from '../../lib/englishPaths';
import { englishApi, speakDialogue, speakEnglish } from './englishApi';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Modal, Notice, Option, SpeakButton, Spinner } from './ui';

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
        Primero cierra {lessonBefore(lesson.id).title}.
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

/** Pregunta de opción única: elegir, comprobar, continuar. */
function ChoiceStep({ title, audio, children, options, answer, onNext, busy = false, last = false }) {
  const [picked, setPicked] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = picked === answer;
  return (
    <>
      {children}
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">{title}</h2>
      {audio ? (
        <Button size="lg" icon={Volume2} className="mt-5" onClick={() => speakEnglish(audio)}>Escuchar frase</Button>
      ) : null}
      <div className="mt-6 grid gap-3 pb-6">
        {options.map((option) => (
          <Option key={option} disabled={checked} state={optionState(option, picked, answer, checked)} onClick={() => setPicked(option)}>{option}</Option>
        ))}
      </div>
      <StepFoot checked={checked} ok={ok} answer={answer}>
        {checked
          ? <Button variant="primary" disabled={busy} iconEnd={ArrowRight} onClick={() => onNext(ok ? 1 : 0, 1)}>{busy ? 'Guardando…' : last ? 'Ver resultado' : 'Continuar'}</Button>
          : <Button variant="primary" disabled={!picked} onClick={() => setChecked(true)}>Comprobar</Button>}
      </StepFoot>
    </>
  );
}

/** Compara sin castigar mayúsculas, espacios dobles, punto final ni el tipo de apóstrofo. */
const clean = (text) => text.trim().toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ').replace(/[.?!]+$/, '');

function FillStep({ activity, onNext }) {
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = clean(value) === clean(activity.answer);
  const submit = (event) => {
    event.preventDefault();
    if (checked) onNext(ok ? 1 : 0, 1);
    else if (value.trim()) setChecked(true);
  };
  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">Completa la frase</h2>
      <p lang="en" className="mt-5 text-xl">{activity.prompt}</p>
      <label className="mt-6 block">
        <span className="mb-2 block text-en-soft">{activity.hint}</span>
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
  const { pairs } = activity;
  const [active, setActive] = useState('');
  const [matches, setMatches] = useState({});
  const [checked, setChecked] = useState(false);
  const right = useMemo(() => [...pairs].reverse(), [pairs]);
  const score = pairs.filter((pair) => matches[pair.en] === pair.es).length;
  const complete = Object.keys(matches).length === pairs.length;
  const order = (en) => pairs.findIndex((pair) => pair.en === en) + 1;
  const state = (en) => {
    if (!en) return 'idle';
    if (checked) return pairs.find((pair) => pair.en === en).es === matches[en] ? 'ok' : 'bad';
    return 'picked';
  };
  const pickLeft = (en) => {
    // Tocar una palabra ya unida la suelta para poder corregir.
    if (matches[en]) setMatches((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== en)));
    setActive(en);
  };
  const pickRight = (es) => {
    setMatches((prev) => ({ ...prev, [active]: es }));
    setActive('');
  };
  return (
    <>
      <h2 className="text-[26px] font-bold leading-snug tracking-[-0.01em]">Une cada palabra con su significado</h2>
      <p className="mt-2 text-en-soft">Toca una palabra en inglés y luego su significado.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 pb-6 sm:gap-4">
        <div className="grid min-w-0 gap-2.5 *:max-sm:px-3">
          {pairs.map(({ en }) => (
            <Option key={en} disabled={checked} state={active === en ? 'picked' : state(matches[en] ? en : '')} onClick={() => pickLeft(en)}>
              {matches[en] ? <b className="mr-2 tabular-nums">{order(en)}</b> : null}<span lang="en">{en}</span>
            </Option>
          ))}
        </div>
        <div className="grid min-w-0 gap-2.5 *:max-sm:px-3">
          {right.map(({ es }) => {
            const en = Object.keys(matches).find((key) => matches[key] === es);
            return (
              <Option key={es} disabled={checked || !active || Boolean(en)} state={state(en)} onClick={() => pickRight(es)}>
                {en ? <b className="mr-2 tabular-nums">{order(en)}</b> : null}{es}
              </Option>
            );
          })}
        </div>
      </div>
      <StepFoot checked={checked} ok={score === pairs.length} answer={pairs.map((pair) => `${pair.en} = ${pair.es}`).join(', ')}>
        {checked
          ? <Button variant="primary" iconEnd={ArrowRight} onClick={() => onNext(score, pairs.length)}>Continuar</Button>
          : <Button variant="primary" disabled={!complete} onClick={() => setChecked(true)}>Comprobar</Button>}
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
    speakEnglish(activity.en);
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
  return (
    <section aria-label="Diálogo" className="mb-8">
      <p className="text-lg">{scene}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="primary" icon={Volume2} onClick={() => speakDialogue(lines)}>Escuchar todo</Button>
        <Button aria-pressed={translated} icon={Languages} onClick={() => setTranslated(!translated)}>{translated ? 'Ocultar español' : 'Ver en español'}</Button>
      </div>
      <ol className="mt-5 grid gap-3">
        {lines.map((line) => {
          const left = line.who === first;
          return (
            <li key={line.en} className={`max-w-[88%] ${left ? 'justify-self-start' : 'justify-self-end'}`}>
              <span className={`mb-1 block text-sm font-bold text-en-soft ${left ? '' : 'text-right'}`}>{line.who}</span>
              <button type="button" onClick={() => speakDialogue([line], left)} className={`block w-full rounded-3xl px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-en-text ${left ? 'rounded-tl-md bg-en-raised' : 'rounded-tr-md bg-en-sky text-en-ink'}`}>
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

function VocabStep({ lesson, onNext }) {
  return (
    <>
      <h2 className="text-[26px] font-bold tracking-[-0.01em]">Palabras de esta lección</h2>
      <p className="mt-2 text-en-soft">{lesson.goal} Toca cada una para oírla y repítela.</p>
      <ul className="mt-6 grid gap-3 pb-6 sm:grid-cols-2">
        {lesson.vocab.map((word) => (
          <li key={word.en}>
            <button
              type="button"
              onClick={() => speakEnglish(`${word.en}. ${word.ex}`)}
              className="flex h-full w-full items-start justify-between gap-3 rounded-2xl border-2 border-b-4 border-en-line bg-en-surface p-4 text-left outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text active:border-en-sun"
            >
              <span>
                <b lang="en" className="block text-xl font-bold leading-tight">{word.en}</b>
                <span className="block font-medium text-en-sun">{word.es}</span>
                <span lang="en" className="mt-1.5 block text-[15px] leading-snug">{word.ex}</span>
                {word.exEs ? <span className="block text-[15px] leading-snug text-en-soft">{word.exEs}</span> : null}
              </span>
              <Volume2 size={20} className="mt-0.5 shrink-0 text-en-soft" aria-label="Escuchar" />
            </button>
          </li>
        ))}
      </ul>
      <StepFoot><Button variant="primary" iconEnd={ArrowRight} onClick={onNext}>Ver la regla</Button></StepFoot>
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

function LessonPlayer({ lesson }) {
  const { token, setData } = useEnglishProgress();
  const activities = useMemo(() => buildLessonActivities(lesson), [lesson]);
  // Pasos: 0 palabras, 1 regla, luego ejercicios y al final el quiz.
  const quizStart = 2 + activities.length;
  const total = quizStart + lesson.quiz.length;
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [activityResults, setActivityResults] = useState([]);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState([]);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const activity = activities[step - 2];
  const quiz = lesson.quiz[step - quizStart];

  useEffect(() => {
    document.querySelector('main')?.scrollTo(0, 0);
  }, [step]);

  const nextActivity = (points, of) => {
    setActivityResults((prev) => [...prev, { id: activity.id, type: activity.type, score: points, total: of, passed: points / of >= 0.7 }]);
    setStep(step + 1);
  };

  const nextQuestion = async (points) => {
    const nextScore = score + points;
    const nextMissed = points ? missed : [...missed, ...wordsInQuestion(lesson, quiz)];
    if (step + 1 < total) {
      setScore(nextScore);
      setMissed(nextMissed);
      setStep(step + 1);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const json = await englishApi(token, '/lesson', {
        method: 'POST',
        body: { lessonId: lesson.id, score: nextScore, total: lesson.quiz.length, missed: nextMissed, activities: activityResults },
      });
      setData(json);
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
    setResult(null);
    setRound(round + 1);
    setStep(quizStart);
  };

  const phase = step === 0 ? 'Palabras' : step === 1 ? 'Regla' : activity ? `Ejercicio ${step - 1} de ${activities.length}`
    : quiz ? `Quiz: pregunta ${step - quizStart + 1} de ${lesson.quiz.length}` : 'Resultado';

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Salir de la lección" onClick={() => (step > 0 && !result ? setLeaving(true) : navigate(ENGLISH_RUTA))}><X size={26} aria-hidden="true" /></Button>
        <Bar value={(step / total) * 100} label="Progreso de la lección" className="flex-1" />
      </div>
      <h1 className="sr-only">{lesson.title}</h1>
      <p className="mb-2 text-en-soft">{phase}</p>
        {step === 0 ? <VocabStep lesson={lesson} onNext={() => setStep(1)} /> : null}
        {step === 1 ? <GrammarStep lesson={lesson} onBack={() => setStep(0)} onNext={() => setStep(2)} /> : null}
        {activity?.type === 'choice' ? <ChoiceStep key={activity.id} title={activity.prompt} options={activity.options} answer={activity.answer} onNext={nextActivity} /> : null}
        {activity?.type === 'listen' ? <ChoiceStep key={activity.id} title="¿Qué frase escuchaste?" audio={activity.prompt} options={activity.options} answer={activity.answer} onNext={nextActivity} /> : null}
        {activity?.type === 'fill' ? <FillStep key={activity.id} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'match' ? <MatchStep key={activity.id} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'order' ? <OrderStep key={activity.id} activity={activity} onNext={nextActivity} /> : null}
        {activity?.type === 'dialogue' ? <ChoiceStep key={activity.id} title={activity.prompt} options={activity.options} answer={activity.answer} onNext={nextActivity}><Dialogue scene={activity.scene} lines={activity.lines} /></ChoiceStep> : null}
        {quiz ? <ChoiceStep key={`${round}-${step}`} title={quiz.q} options={quiz.options} answer={quiz.answer} onNext={nextQuestion} busy={saving} last={step + 1 === total} /> : null}
        {result ? <LessonResult lesson={lesson} result={result} onRepeat={repeatQuiz} /> : null}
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

function LessonResult({ lesson, result, onRepeat }) {
  const { current: following, levels } = buildRoute(result);
  const phrase = lessonPhrase(lesson);
  const total = lesson.quiz.length;
  const level = levels.find((item) => item.id === lesson.level);
  const closedLevel = result.passed && level.state === 'done';
  const Icon = result.passed ? Trophy : RotateCcw;
  return (
    <div className="m-auto w-full py-6 text-center">
      <span className={`mx-auto grid size-24 place-items-center rounded-[32px] text-en-ink ${result.passed ? 'bg-en-sun' : 'bg-en-bad'}`}><Icon size={46} aria-hidden="true" /></span>
      <h2 className="mt-6 text-4xl font-bold tracking-[-0.02em]">{closedLevel ? `Cerraste ${lesson.level}` : result.passed ? 'Lección cerrada' : 'Te faltó poco'}</h2>
      <p className="mt-2 text-lg text-en-soft">
        {result.score} de {total} correctas. {result.passed ? 'Sumaste 15 puntos.' : `Necesitas ${passMark(total) === total ? `las ${total}` : passMark(total)} para cerrarla. Repite solo el quiz.`}
      </p>
      <div className="mt-8 flex items-center gap-4 rounded-3xl bg-en-surface p-4 text-left">
        <SpeakButton text={phrase} />
        <span><span className="block text-[15px] text-en-soft">Dila en voz alta</span><span lang="en" className="text-lg font-medium leading-snug">{phrase}</span></span>
      </div>
      <div className="mt-8 grid gap-3">
        {!result.passed ? <Button variant="primary" size="lg" icon={RotateCcw} onClick={onRepeat}>Repetir quiz</Button>
          : following ? <Button to={englishLessonPath(following.id)} variant="primary" size="lg" iconEnd={ArrowRight}>Siguiente: {following.title}</Button>
            : <Button to={ENGLISH_HOY} variant="primary" size="lg">Ir al dashboard</Button>}
        <div className="grid grid-cols-2 gap-3">
          <Button to={ENGLISH_RUTA} size="lg">Ver la ruta</Button>
          <Button to={ENGLISH_HABLAR} size="lg" icon={AudioLines}>Hablar</Button>
        </div>
      </div>
    </div>
  );
}
