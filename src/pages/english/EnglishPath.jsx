import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, Clock, Lock, Play, Star, Swords, Repeat2, RotateCcw, Trophy, Type } from 'lucide-react';
import { lessonById } from '../../core/englishCurriculum';
import { todayGoal } from '../../core/englishDashboard';
import { buildRoute, starsOf } from '../../core/englishRoute';
import { ENGLISH_NIVEL, englishLessonPath } from '../../lib/englishPaths';
import { Stars } from './Celebration';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Modal, Panel, SpeakButton, Spinner } from './ui';

// Curva del camino: desplazamiento horizontal de cada parada, en px.
const SWAY = [0, 58, 84, 58, 0, -58, -84, -58];
const ROW = 158;
const WIDTH = 340;
const ACCENTS = [
  { banner: 'bg-en-brand', fill: 'var(--color-en-brand)', edge: 'var(--color-en-brand-edge)' },
  { banner: 'bg-en-sky', fill: 'var(--color-en-sky)', edge: 'var(--color-en-sky-edge)' },
  { banner: 'bg-en-ok', fill: 'var(--color-en-ok)', edge: 'var(--color-en-ok-edge)' },
];
const LOCKED = { fill: 'var(--color-en-raised)', edge: 'var(--color-en-deep)' };
const CURRENT = { fill: 'var(--color-en-sun)', edge: 'var(--color-en-sun-edge)' };

const swayOf = (index) => SWAY[index % SWAY.length];

/** Línea que une las paradas de una unidad. */
function trail(from, count) {
  const point = (i) => [WIDTH / 2 + swayOf(from + i), i * ROW + 40];
  let d = `M ${point(0).join(' ')}`;
  for (let i = 1; i < count; i += 1) {
    const [x0, y0] = point(i - 1);
    const [x1, y1] = point(i);
    d += ` C ${x0} ${y0 + ROW / 2}, ${x1} ${y1 - ROW / 2}, ${x1} ${y1}`;
  }
  return d;
}

/** Parada con forma de globo de diálogo: aquí se viene a hablar. */
function Stop({ title, state, stars = 0, isCurrent, accent, index, onOpen, nodeRef, icon }) {
  const Icon = icon || (state === 'done' ? Check : state === 'locked' ? Lock : Play);
  const { fill, edge } = isCurrent ? CURRENT : state === 'locked' ? LOCKED : accent;
  const label = { done: 'cerrada', locked: 'bloqueada', open: isCurrent ? 'sigue esta' : 'disponible' }[state] + (stars ? `, ${stars} de 3 estrellas` : '');
  return (
    <li className="absolute w-[168px] -translate-x-1/2 text-center" style={{ top: index.row * ROW, left: `calc(50% + ${swayOf(index.sway)}px)` }}>
      <button
        ref={nodeRef}
        type="button"
        onClick={onOpen}
        aria-label={`${title}, ${label}`}
        aria-current={isCurrent ? 'step' : undefined}
        className="group relative mx-auto block outline-none"
      >
        {isCurrent ? <span aria-hidden="true" className="absolute -inset-2 animate-pulse rounded-[30px] border-4 border-en-sun/45" /> : null}
        <span aria-hidden="true" className="absolute -bottom-3 left-4 h-5 w-6 [clip-path:polygon(0_0,100%_0,0_100%)]" style={{ background: edge }} />
        <span
          className={`relative grid h-[68px] w-[84px] place-items-center rounded-3xl transition-transform group-active:translate-y-1.5 group-active:!shadow-none group-focus-visible:ring-4 group-focus-visible:ring-en-text ${state === 'locked' ? 'text-en-soft' : 'text-en-ink'}`}
          style={{ background: fill, boxShadow: `0 6px 0 ${edge}` }}
        >
          <Icon size={30} strokeWidth={2.75} aria-hidden="true" className={Icon === Play ? 'fill-en-ink' : ''} />
        </span>
      </button>
      {state === 'done' && stars ? <span aria-hidden="true" className="mt-3.5 flex justify-center"><Stars value={stars} size={24} className="rounded-full bg-en-bg px-1.5" /></span> : null}
      <span aria-hidden="true" className={`${state === 'done' && stars ? 'mt-0.5' : 'mt-4'} inline-block rounded-lg bg-en-bg px-2 text-[15px] font-bold leading-tight ${state === 'locked' ? 'text-en-soft' : ''}`}>{title}</span>
    </li>
  );
}

function LessonModal({ lesson, state, stars, current, onClose }) {
  const words = (lesson.words || lesson.vocab).length;
  if (state === 'locked') {
    return (
      <Modal title={lesson.title} onClose={onClose}>
        <p className="text-en-soft">{lesson.goal}</p>
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-en-raised p-4">
          <Lock size={22} className="shrink-0 text-en-soft" aria-hidden="true" />
          <span>{current.level === lesson.level ? <>Vas en <b>{current.title}</b>. Sigue en orden y se abrirá.</> : <>Se abre cuando cierres todo <b>{current.level}</b>.</>}</span>
        </div>
        <Button size="lg" className="mt-6 w-full" onClick={onClose}>Entendido</Button>
      </Modal>
    );
  }
  return (
    <Modal title={lesson.title} onClose={onClose}>
      <p className="text-en-soft">{lesson.goal}</p>
      {state === 'done' ? <div className="mt-4 flex items-center gap-3"><Stars value={stars} size={32} /><span className="text-en-soft">{stars === 3 ? 'Sin errores' : 'Repítela sin errores para ganar las 3'}</span></div> : null}
      <div className="mt-5 flex items-center gap-4 rounded-2xl bg-en-bg p-4">
        <SpeakButton text={lesson.listen} />
        <span lang="en" className="text-lg font-medium leading-snug">{lesson.listen}</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-en-soft">
        <span className="inline-flex items-center gap-2"><Clock size={18} aria-hidden="true" />{lesson.minutes} minutos</span>
        <span className="inline-flex items-center gap-2"><Type size={18} aria-hidden="true" />{words} palabras{lesson.kind === 'review' ? ' de repaso' : ''}</span>
      </div>
      <Button to={englishLessonPath(lesson.id)} variant="primary" size="lg" icon={state === 'done' ? RotateCcw : undefined} iconEnd={state === 'done' ? undefined : ArrowRight} className="mt-6 w-full">
        {state === 'done' ? 'Repasar lección' : 'Empezar lección'}
      </Button>
    </Modal>
  );
}

function LevelTabs({ levels, selected, onSelect }) {
  return (
    <div role="group" aria-label="Nivel" className="grid grid-cols-4 gap-2 sm:gap-3">
      {levels.map((level) => (
        <button
          key={level.id}
          type="button"
          aria-pressed={selected === level.id}
          onClick={() => onSelect(level.id)}
          className={`rounded-2xl border-2 px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-en-text sm:px-4 ${
            selected === level.id ? 'border-en-sun bg-en-surface' : 'border-transparent bg-en-surface/60 hover:bg-en-surface'
          }`}
        >
          <span className="flex items-center justify-between gap-2">
            <b className="text-lg font-bold">{level.id}</b>
            {level.state === 'locked' ? <Lock size={16} className="text-en-soft" aria-label="Bloqueado" /> : null}
            {level.state === 'done' ? <Check size={18} strokeWidth={3} className="text-en-ok" aria-label="Cerrado" /> : null}
          </span>
          <span className="block text-sm tabular-nums text-en-soft">{level.state === 'optional' ? 'Opcional' : `${level.done}/${level.total}`}</span>
        </button>
      ))}
    </div>
  );
}

export function EnglishPath() {
  const { data, error } = useEnglishProgress();
  if (!data) return error ? null : <Spinner label="Cargando ruta" />;
  return <Route data={data} />;
}

function Route({ data }) {
  const route = useMemo(() => buildRoute(data), [data]);
  const [selected, setSelected] = useState(route.level);
  const [opened, setOpened] = useState(null);
  const currentRef = useRef(null);
  const level = route.levels.find((item) => item.id === selected);
  const index = route.levels.indexOf(level);
  const goal = todayGoal(data);
  const lesson = route.current;
  const offsets = level.units.map((_, i) => level.units.slice(0, i).reduce((sum, unit) => sum + unit.lessons.length, 0));

  const stars = level.units.flatMap((unit) => unit.lessons).reduce((sum, id) => sum + starsOf(data, id), 0);
  const [view, setView] = useState({ top: true, current: 'here' });
  const goTo = (node) => node?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  // Abre el camino donde vas, no desde el principio.
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, [selected]);

  // Botones flotantes: volver al inicio y volver a donde vas.
  useEffect(() => {
    const main = document.querySelector('main');
    const check = () => {
      const box = currentRef.current?.getBoundingClientRect();
      const area = main.getBoundingClientRect();
      setView({ top: main.scrollTop < 500, current: !box || (box.bottom > area.top && box.top < area.bottom) ? 'here' : box.top < area.top ? 'up' : 'down' });
    };
    check();
    main.addEventListener('scroll', check, { passive: true });
    return () => main.removeEventListener('scroll', check);
  }, [selected]);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <h1 className="sr-only">Ruta de estudio</h1>
        <div className="sticky top-0 z-10 -mx-2.5 bg-en-bg px-2.5 pb-3 pt-1 sm:mx-0 sm:px-0">
          <LevelTabs levels={route.levels} selected={selected} onSelect={setSelected} />
          {level.state === 'locked' ? null : <p className="mt-2 flex items-center justify-end gap-1.5 text-[15px] text-en-soft"><Star size={17} className="fill-en-sun text-en-sun" aria-hidden="true" /><span className="tabular-nums">{stars} de {level.total * 3} estrellas en {level.id}</span></p>}
        </div>
        {level.state === 'locked' ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-en-surface p-4">
            <Lock size={22} className="shrink-0 text-en-soft" aria-hidden="true" />
            <span>{level.id} se abre cuando cierres {route.levels[index - 1].id}. Mientras tanto, mira lo que viene.</span>
          </div>
        ) : null}
        {level.state === 'optional' ? <p className="mt-4 rounded-2xl bg-en-surface p-4">Tu prueba te dejó empezar más arriba. Estas lecciones están abiertas si quieres reforzar.</p> : null}

        {level.units.map((unit, unitIndex) => {
          const accent = ACCENTS[unitIndex % ACCENTS.length];
          const done = unit.lessons.filter((id) => route.status[id] === 'done').length;
          const isLast = unitIndex === level.units.length - 1;
          const count = unit.lessons.length + (isLast ? 1 : 0);
          return (
            <section key={unit.id} className="mt-5">
              <header className={`flex items-center justify-between gap-4 rounded-3xl px-5 py-4 text-en-ink ${accent.banner} ${level.state === 'locked' ? 'opacity-50' : ''}`}>
                <div>
                  <h2 className="text-xl font-bold leading-tight">{unit.title}</h2>
                  <p className="font-medium">{unit.subtitle}</p>
                </div>
                <span className="shrink-0 rounded-xl bg-en-ink px-3 py-1.5 font-bold tabular-nums text-en-text">{done}/{unit.lessons.length}</span>
              </header>
              <ol className="relative -mx-4 mt-6 overflow-x-clip pt-2" style={{ height: count * ROW }}>
                <svg aria-hidden="true" className="absolute left-1/2 top-0 -translate-x-1/2" width={WIDTH} height={count * ROW} fill="none">
                  <path d={trail(offsets[unitIndex], count)} stroke="var(--color-en-line)" strokeWidth="10" strokeLinecap="round" strokeDasharray="1 20" />
                </svg>
                {unit.lessons.map((id, i) => {
                  const isCurrent = id === lesson?.id;
                  return (
                    <Stop
                      key={id}
                      title={lessonById(id).title}
                      state={route.status[id]}
                      stars={starsOf(data, id)}
                      icon={route.status[id] === 'done' || lessonById(id).kind !== 'review' ? undefined : id.includes('-c-') ? Swords : Repeat2}
                      isCurrent={isCurrent}
                      accent={accent}
                      index={{ row: i, sway: offsets[unitIndex] + i }}
                      onOpen={() => setOpened(id)}
                      nodeRef={isCurrent ? currentRef : undefined}
                    />
                  );
                })}
                {isLast ? (
                  <Stop
                    title={`Meta ${level.id}`}
                    icon={Trophy}
                    state={level.state === 'done' ? 'done' : 'locked'}
                    accent={CURRENT}
                    index={{ row: unit.lessons.length, sway: offsets[unitIndex] + unit.lessons.length }}
                    onOpen={() => setOpened('goal')}
                  />
                ) : null}
              </ol>
            </section>
          );
        })}
      </div>

      <aside className="sticky top-0 grid gap-5 max-lg:hidden">
        {lesson ? (
          <Panel className="p-6">
            <h2 className="text-en-soft">Sigue con</h2>
            <p className="mt-1 text-2xl font-bold leading-tight">{lesson.title}</p>
            <p className="mt-2 text-en-soft">{lesson.goal}</p>
            <Button to={englishLessonPath(lesson.id)} variant="primary" size="lg" iconEnd={ArrowRight} className="mt-5 w-full">Empezar</Button>
          </Panel>
        ) : null}
        <Panel className="p-6">
          <div className="flex items-baseline justify-between gap-3"><h2 className="font-bold">Meta de hoy</h2><span className="tabular-nums text-en-soft">{goal.xp}/{goal.goal}</span></div>
          <Bar value={goal.percent} label="Meta de hoy" tone={goal.done ? 'bg-en-ok' : 'bg-en-brand'} className="mt-3" />
        </Panel>
        {data.placed ? null : (
          <Panel className="p-6">
            <h2 className="font-bold">¿Ya sabes algo de inglés?</h2>
            <p className="mt-1 text-en-soft">Con 8 preguntas puedes empezar más arriba.</p>
            <Button to={ENGLISH_NIVEL} className="mt-4 w-full">Hacer la prueba</Button>
          </Panel>
        )}
      </aside>

      {opened === 'goal' ? (
        <Modal title={level.state === 'done' ? `Cerraste ${level.id}` : `Meta ${level.id}`} onClose={() => setOpened(null)}>
          <p className="text-en-soft">{level.state === 'done' ? `Completaste las ${level.total} lecciones de este nivel.` : `Te faltan ${level.total - level.done} de ${level.total} lecciones para llegar.`}</p>
          <Bar value={level.percent} label={`Avance ${level.id}`} className="mt-5" />
          <Button size="lg" className="mt-6 w-full" onClick={() => setOpened(null)}>Seguir</Button>
        </Modal>
      ) : opened ? <LessonModal lesson={lessonById(opened)} state={route.status[opened]} stars={starsOf(data, opened)} current={lesson} onClose={() => setOpened(null)} /> : null}

      <div className="fixed bottom-[calc(80px+env(safe-area-inset-bottom))] right-4 z-10 flex items-center gap-2.5 lg:bottom-6 lg:right-6">
        {view.current !== 'here' ? <Button variant="primary" icon={view.current === 'up' ? ArrowUp : ArrowDown} className="en-rise" onClick={() => goTo(currentRef.current)}>Ir a donde voy</Button> : null}
        {view.top ? null : <Button className="en-rise !size-13 !rounded-full !px-0" aria-label="Subir al inicio" title="Subir al inicio" onClick={() => document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={24} strokeWidth={2.75} aria-hidden="true" /></Button>}
      </div>
    </div>
  );
}
