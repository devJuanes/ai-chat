import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookA, Briefcase, Check, CircleHelp, Ear, FileCheck, GraduationCap, Mic, PenLine, Plane, SpellCheck, User,
} from 'lucide-react';
import { LEVELS, PLACEMENT, lessonById } from '../../core/englishCurriculum';
import { buildRoute, unitsForLevel } from '../../core/englishRoute';
import { ENGLISH_RUTA, englishLessonPath } from '../../lib/englishPaths';
import { englishApi } from './englishApi';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Notice, Option, Panel } from './ui';

const PURPOSES = [
  ['Trabajo', Briefcase], ['Estudios', GraduationCap], ['Viajes', Plane],
  ['Uso personal', User], ['Preparación de examen', FileCheck],
];
const SELF_LEVELS = [
  ['A1', 'Principiante'], ['A2', 'Básico'], ['B1', 'Intermedio'], ['B2', 'Avanzado'], ['not-sure', 'No estoy seguro'],
];
const GOALS = [
  ['Hablar con confianza', Mic], ['Ampliar vocabulario', BookA], ['Gramática', SpellCheck],
  ['Comprensión', Ear], ['Escritura', PenLine],
];
const STAGES = ['purpose', 'level', 'goals', 'test'];

function Card({ on, badge, icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`flex min-h-16 items-center gap-3.5 rounded-xl border px-4 py-3 text-left font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-en-sun ${
        on ? 'border-en-sun bg-en-raised ring-1 ring-en-sun' : 'border-en-line bg-en-surface hover:border-en-soft hover:bg-en-raised'
      }`}
      {...props}
    >
      <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${on ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-sun'}`}>
        {Icon ? <Icon size={20} aria-hidden="true" /> : badge}
      </span>
      <span className="flex-1">{children}</span>
      {on ? <Check size={18} aria-hidden="true" /> : null}
    </button>
  );
}

export function EnglishPlacement() {
  const { token, setData } = useEnglishProgress();
  const navigate = useNavigate();
  const [stage, setStage] = useState('purpose');
  const [purpose, setPurpose] = useState('');
  const [currentLevel, setCurrentLevel] = useState('');
  const [goals, setGoals] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [picked, setPicked] = useState('');
  const [done, setDone] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const item = PLACEMENT[index];
  const position = STAGES.indexOf(stage) + (stage === 'test' ? index : 0);
  const total = STAGES.length - 1 + PLACEMENT.length;

  const next = async () => {
    const nextAnswers = [...answers, picked];
    if (index + 1 < PLACEMENT.length) {
      setAnswers(nextAnswers);
      setIndex(index + 1);
      setPicked('');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const json = await englishApi(token, '/placement', {
        method: 'POST',
        body: { answers: nextAnswers, preferences: { purpose, currentLevel, goals } },
      });
      setData(json);
      setDone(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startAt = async (levelId) => {
    setSaving(true);
    setError('');
    try {
      const json = await englishApi(token, '/start', { method: 'POST', body: { level: levelId } });
      setData(json);
      const { current } = buildRoute(json);
      navigate(current ? englishLessonPath(current.id) : ENGLISH_RUTA);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (done) {
    const level = LEVELS.find((entry) => entry.id === done.testLevel);
    const first = lessonById(unitsForLevel(level.id)[0].lessons[0]);
    return (
      <Panel className="mx-auto max-w-2xl p-6 sm:p-10">
        <span className="grid size-20 place-items-center rounded-2xl bg-en-sun text-3xl font-bold text-en-ink">{level.id}</span>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.02em]">Tu prueba dio {level.name.split(' · ')[1].toLowerCase()}</h1>
        <p className="mt-2 text-lg text-en-soft">
          {level.id === 'A1' ? 'Arrancas desde la primera lección.' : 'Tú decides: seguir desde ahí o asegurar primero las bases.'} Es un punto de partida, no un certificado.
        </p>
        {error ? <div className="mt-5"><Notice>{error}</Notice></div> : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="primary" size="lg" disabled={saving} iconEnd={ArrowRight} onClick={() => startAt('A1')}>{level.id === 'A1' ? `Empezar: ${first.title}` : 'Empezar desde A1'}</Button>
          {level.id === 'A1' ? null : <Button size="lg" disabled={saving} onClick={() => startAt(level.id)}>Empezar en {level.id}</Button>}
        </div>
      </Panel>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h1 className="text-lg font-bold">Prueba de nivel</h1>
        <span className="text-en-soft">{stage === 'test' ? `Pregunta ${index + 1} de ${PLACEMENT.length}` : 'Antes de empezar'}</span>
      </div>
      <Bar value={(position / total) * 100} label="Progreso de la prueba" className="mb-5" />
      <Panel className="p-5 sm:p-8">
        {stage === 'purpose' ? (
          <>
            <h2 className="text-2xl font-bold tracking-[-0.01em]">¿Para qué quieres el inglés?</h2>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {PURPOSES.map(([label, icon]) => <Card key={label} icon={icon} on={purpose === label} onClick={() => setPurpose(label)}>{label}</Card>)}
            </div>
            <div className="mt-7 flex justify-end"><Button variant="primary" disabled={!purpose} iconEnd={ArrowRight} onClick={() => setStage('level')}>Continuar</Button></div>
          </>
        ) : null}
        {stage === 'level' ? (
          <>
            <h2 className="text-2xl font-bold tracking-[-0.01em]">¿En qué nivel crees que estás?</h2>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {SELF_LEVELS.map(([id, label]) => (
                <Card key={id} badge={id} icon={id === 'not-sure' ? CircleHelp : undefined} on={currentLevel === id} onClick={() => setCurrentLevel(id)}>{label}</Card>
              ))}
            </div>
            <div className="mt-7 flex justify-between gap-3">
              <Button variant="ghost" onClick={() => setStage('purpose')}>Atrás</Button>
              <Button variant="primary" disabled={!currentLevel} iconEnd={ArrowRight} onClick={() => setStage('goals')}>Continuar</Button>
            </div>
          </>
        ) : null}
        {stage === 'goals' ? (
          <>
            <h2 className="text-2xl font-bold tracking-[-0.01em]">¿Qué quieres mejorar?</h2>
            <p className="mt-2 text-en-soft">Puedes elegir varios.</p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {GOALS.map(([label, icon]) => (
                <Card key={label} icon={icon} on={goals.includes(label)} onClick={() => setGoals((prev) => (prev.includes(label) ? prev.filter((goal) => goal !== label) : [...prev, label]))}>{label}</Card>
              ))}
            </div>
            <div className="mt-7 flex justify-between gap-3">
              <Button variant="ghost" onClick={() => setStage('level')}>Atrás</Button>
              <Button variant="primary" disabled={!goals.length} iconEnd={ArrowRight} onClick={() => setStage('test')}>Empezar prueba</Button>
            </div>
          </>
        ) : null}
        {stage === 'test' ? (
          <>
            <p className="text-en-soft">{item.area}</p>
            <h2 lang="en" className="mt-1 text-2xl font-bold leading-snug tracking-[-0.01em]">{item.q.replace('___', '_____')}</h2>
            <div className="mt-6 grid gap-2.5">
              {item.options.map((option) => (
                <Option key={option} disabled={saving} state={picked === option ? 'picked' : 'idle'} onClick={() => setPicked(option)}>{option}</Option>
              ))}
            </div>
            {error ? <div className="mt-5"><Notice>{error}</Notice></div> : null}
            <div className="mt-7 flex justify-end">
              <Button variant="primary" disabled={!picked || saving} iconEnd={ArrowRight} onClick={next}>
                {saving ? 'Guardando…' : index + 1 < PLACEMENT.length ? 'Siguiente' : error ? 'Guardar otra vez' : 'Ver mi nivel'}
              </Button>
            </div>
          </>
        ) : null}
      </Panel>
    </div>
  );
}
