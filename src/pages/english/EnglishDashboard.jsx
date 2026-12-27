import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Check, ChevronRight, BookOpen, Flag, Flame, Lock, Sprout, Star, Target, Trophy, Zap } from 'lucide-react';
import { buildDashboard, streakInfo, todayGoal } from '../../core/englishDashboard';
import { buildRoute, practiceWords, wordOfDay } from '../../core/englishRoute';
import { ENGLISH_NIVEL, ENGLISH_REPASO, ENGLISH_RUTA, englishLessonPath } from '../../lib/englishPaths';
import { Lori } from './Lori';
import { FeatureSoonModal } from './FeatureSoonModal';
import { PRACTICE_MODES, PRACTICE_TOOLS } from './practiceModes';
import { Bar, Button, Modal, Notice, Panel, Soon, SpeakButton, WeekDots } from './ui';

const ACHIEVEMENT_ICON = { placed: Target, first: Sprout, streak: Flame, half: Flag, a1: Award, route: Trophy, stars: Star, stories: BookOpen, week: Zap };

function Next({ lesson, name }) {
  const hello = name ? `Hola, ${name}. ` : '';
  return (
    <section className="flex flex-col rounded-3xl bg-en-brand p-4 text-en-ink sm:p-8 lg:col-span-2">
      <h1 className="text-lg font-bold">{lesson ? `${hello}Sigue con ${lesson.title}` : `${hello}Cerraste toda la ruta`}</h1>
      <div className="mt-3 flex items-start justify-between gap-4">
        <p lang={lesson ? 'en' : undefined} className="max-w-xl text-[30px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[42px]">
          {lesson ? lesson.listen : 'Mantén el inglés activo practicando.'}
        </p>
        {lesson ? <SpeakButton text={lesson.listen} tone="bg-en-ink text-en-sun hover:bg-en-deep" /> : null}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5 sm:pt-8">
        <Button to={lesson ? englishLessonPath(lesson.id) : ENGLISH_REPASO} variant="dark" size="lg" iconEnd={ArrowRight}>{lesson ? 'Empezar lección' : 'Practicar'}</Button>
        {lesson ? <span className="font-medium">{lesson.level}, {lesson.minutes} minutos</span> : null}
        <Lori mood="wave" size={104} className="-mb-3 ml-auto max-sm:hidden" />
      </div>
    </section>
  );
}

function AchievementModal({ item, onClose }) {
  const Icon = ACHIEVEMENT_ICON[item.id];
  return (
    <Modal title={item.label} onClose={onClose}>
      <span className={`mt-2 grid size-20 place-items-center rounded-3xl ${item.done ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-soft'}`}><Icon size={38} aria-hidden="true" /></span>
      <p className="mt-5 text-lg">{item.done ? 'Ya lo conseguiste.' : item.hint}</p>
      <div className="mt-4 flex items-center gap-3">
        <Bar value={(item.value / item.goal) * 100} label={item.label} tone={item.done ? 'bg-en-ok' : 'bg-en-sun'} className="flex-1" />
        <span className="tabular-nums text-en-soft">{item.value}/{item.goal}</span>
      </div>
      {item.id === 'placed' && !item.done
        ? <Button to={ENGLISH_NIVEL} variant="primary" size="lg" className="mt-6 w-full">Hacer la prueba</Button>
        : <Button size="lg" className="mt-6 w-full" onClick={onClose}>Cerrar</Button>}
    </Modal>
  );
}

export default function EnglishDashboard({ data, error, reload, name }) {
  const board = useMemo(() => buildDashboard(data), [data]);
  const { current } = useMemo(() => buildRoute(data), [data]);
  const words = useMemo(() => practiceWords(data), [data]);
  const today = useMemo(() => wordOfDay(data), [data]);
  const [achievement, setAchievement] = useState(null);
  const [soonFeature, setSoonFeature] = useState(null);
  const goal = todayGoal(data);
  const { week } = streakInfo(data);
  const weak = words.filter((word) => word.weak).length;
  const earned = board.achievements.filter((item) => item.done).length;

  return (
    <div className="grid gap-3.5 sm:gap-6">
      {error ? <Notice action={<Button size="sm" onClick={() => reload().catch(() => {})}>Reintentar</Button>}>{error}</Notice> : null}
      <div className="grid gap-3.5 sm:gap-6 lg:grid-cols-3">
        <Next lesson={current} name={name} />
        <Panel className="flex flex-col p-4 sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Meta de hoy</h2>
            <span className="tabular-nums text-en-soft">{goal.xp} de {goal.goal}</span>
          </div>
          <Bar value={goal.percent} label="Meta de hoy" tone={goal.done ? 'bg-en-ok' : 'bg-en-brand'} className="mt-3" />
          <p className="mt-3 text-en-soft">{goal.done ? 'Meta cumplida.' : 'Una lección cerrada suma 15 puntos; una ronda de práctica, hasta 15.'}</p>
          <div className="mt-auto pt-4 sm:pt-6"><WeekDots week={week} /></div>
        </Panel>
      </div>

      <section>
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-4 sm:mb-3">
          <h2 className="text-lg font-bold">Practica jugando</h2>
          <span className="text-en-soft">{weak ? `${weak} ${weak === 1 ? 'palabra' : 'palabras'} por reforzar` : `${words.length} palabras listas`}</span>
        </div>
        <div className="mb-2.5 grid grid-cols-2 gap-2.5 sm:mb-4 sm:gap-4 lg:grid-cols-4">
          {PRACTICE_TOOLS.map(({ id, to, title, icon: Icon, tone, soon }) => soon ? (
            <button key={to} type="button" onClick={() => setSoonFeature(id)} className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-3xl p-3 text-center font-bold leading-tight text-en-ink outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-[0.97] sm:flex-row sm:gap-4 sm:p-4 ${tone}`}>
              <Icon size={36} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
              <span className="flex flex-col items-center gap-1 sm:items-start">
                <span className="sm:text-lg">{title}</span>
                <Soon className="!bg-en-ink" />
              </span>
            </button>
          ) : (
            <Link key={to} to={to} className={`flex flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center font-bold leading-tight text-en-ink no-underline outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-[0.97] sm:flex-row sm:gap-4 sm:p-4 sm:text-lg ${tone}`}>
              <Icon size={36} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />{title}
            </Link>
          ))}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-4">
          {PRACTICE_MODES.slice(0, 3).map(({ id, title, text, icon: Icon, tone }) => (
            <Link key={id} to={`${ENGLISH_REPASO}?modo=${id}`} className="flex items-center gap-3.5 rounded-3xl bg-en-surface p-3.5 text-en-text no-underline outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text sm:gap-4 sm:p-5">
              <span className={`grid size-13 shrink-0 place-items-center rounded-2xl text-en-ink ${tone}`}><Icon size={26} aria-hidden="true" /></span>
              <span><b className="block text-[17px] font-bold">{title}</b><span className="block text-[15px] leading-snug text-en-soft">{text}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex items-center gap-3.5 rounded-3xl bg-en-surface p-4 sm:gap-4 sm:p-6">
        <SpeakButton text={`${today.en}. ${today.ex}`} tone="bg-en-sky text-en-ink hover:bg-[#8fd3ff]" />
        <div className="min-w-0"><h2 className="text-[15px] font-bold text-en-sky">Palabra del día</h2><p className="text-xl"><b lang="en">{today.en}</b> <span className="text-en-soft">{today.es}</span></p><p lang="en" className="mt-1">{today.ex}</p><p className="text-[15px] text-en-soft">{today.exEs}</p></div>
      </section>

      <div className="grid items-start gap-3.5 sm:gap-6 lg:grid-cols-2">
        <Panel className="p-4 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Logros</h2>
            <span className="text-en-soft">{earned} de {board.achievements.length}</span>
          </div>
          <ul className="grid grid-cols-3 gap-2">
            {board.achievements.map((item) => {
              const Icon = ACHIEVEMENT_ICON[item.id];
              return (
                <li key={item.id}>
                  <button type="button" onClick={() => setAchievement(item)} className="flex h-full w-full flex-col items-center gap-2 rounded-2xl p-2 text-center outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text">
                    <span className={`grid size-14 place-items-center rounded-2xl ${item.done ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-soft'}`}><Icon size={26} aria-hidden="true" /></span>
                    <span className={`text-[15px] leading-tight ${item.done ? 'font-bold' : 'text-en-soft'}`}>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel className="p-4 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Tu ruta</h2>
            <Link to={ENGLISH_RUTA} className="inline-flex items-center gap-1 rounded-lg font-bold text-en-sun no-underline outline-none hover:underline focus-visible:ring-3 focus-visible:ring-en-text">Ver camino <ChevronRight size={18} aria-hidden="true" /></Link>
          </div>
          <ul className="grid gap-4">
            {board.levels.map((level) => (
              <li key={level.id} className="flex items-center gap-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl font-bold ${level.state === 'current' ? 'bg-en-sun text-en-ink' : level.state === 'done' ? 'bg-en-ok text-en-ink' : 'bg-en-raised text-en-soft'}`}>{level.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="mb-1.5 flex items-center justify-between gap-2">
                    <span className={level.state === 'current' ? 'font-bold' : 'text-en-soft'}>{level.name.split(' · ')[1]}</span>
                    <span className="flex items-center gap-2 text-[15px] tabular-nums text-en-soft">
                      {level.done}/{level.total}
                      {level.state === 'locked' ? <Lock size={15} aria-label="Bloqueado" /> : level.state === 'done' ? <Check size={16} className="text-en-ok" aria-label="Cerrado" /> : null}
                    </span>
                  </span>
                  <Bar value={level.percent} label={`Avance ${level.id}`} className="!h-2" />
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      {achievement ? <AchievementModal item={achievement} onClose={() => setAchievement(null)} /> : null}
      {soonFeature ? <FeatureSoonModal feature={soonFeature} onClose={() => setSoonFeature(null)} /> : null}
    </div>
  );
}
