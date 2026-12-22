import { LESSONS, lessonById } from './englishCurriculum.js';
import { DAILY_GOAL, buildRoute, starsOf } from './englishRoute.js';

function asScoreMap(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const next = {};
  for (const [id, value] of Object.entries(raw)) {
    if (!lessonById(id) || !value || typeof value !== 'object') continue;
    const total = Math.max(1, Number(value.total) || lessonById(id).quiz.length);
    const best = Math.max(0, Math.min(total, Number(value.best) || 0));
    next[id] = {
      best,
      total,
      attempts: Math.max(0, Number(value.attempts) || 0),
      passed: Boolean(value.passed) || best / total >= 0.7,
    };
  }
  return next;
}

export function scoresFromProgress(progress = {}) {
  const scores = asScoreMap(progress.scores);
  const history = Array.isArray(progress.history) ? progress.history : [];
  for (const item of history) {
    if (!item || item.kind !== 'lesson' || !lessonById(item.lessonId)) continue;
    const lesson = lessonById(item.lessonId);
    const total = Math.max(1, Number(item.total) || lesson.quiz.length);
    const score = Math.max(0, Math.min(total, Number(item.score) || 0));
    const prev = scores[item.lessonId];
    scores[item.lessonId] = {
      best: Math.max(prev?.best || 0, score),
      total,
      attempts: (prev?.attempts || 0) + 1,
      passed: Boolean(prev?.passed) || Boolean(item.passed) || score / total >= 0.7,
    };
  }
  for (const id of progress.completed || []) {
    if (!lessonById(id) || scores[id]) continue;
    scores[id] = { best: 0, total: lessonById(id).quiz.length, attempts: 0, passed: true, legacy: true };
  }
  return scores;
}

export function modulePercent(score) {
  if (!score || !score.total) return 0;
  return Math.round((score.best / score.total) * 100);
}

export function moduleStatus(lessonId, progress, scores) {
  const score = scores[lessonId];
  const completed = (progress.completed || []).includes(lessonId);
  const done = completed || Boolean(score?.attempts && score.passed);
  if (!score?.attempts && !completed) return 'pending';
  if (done) return 'mastered';
  if (score?.attempts) return score.best / score.total < 0.7 ? 'attention' : 'working';
  return 'pending';
}

const DAY_MS = 86400000;

export function bogotaDay(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
}

/**
 * Racha vigente. El servidor guarda la última racha y el último día; si ya pasó
 * un día completo sin practicar, la racha está rota aunque el número siga guardado.
 */
export function streakInfo(progress = {}, now = new Date()) {
  const today = Date.parse(`${bogotaDay(now)}T00:00:00Z`);
  const last = Date.parse(`${progress?.lastDay || ''}T00:00:00Z`);
  const gap = Number.isNaN(last) ? Infinity : Math.round((today - last) / DAY_MS);
  const days = gap <= 1 ? Math.max(0, Number(progress.streak) || 0) : 0;
  const first = last - (days - 1) * DAY_MS;
  const week = Array.from({ length: 7 }, (_, index) => {
    const at = today - (6 - index) * DAY_MS;
    return {
      id: new Date(at).toISOString().slice(0, 10),
      label: ['D', 'L', 'M', 'X', 'J', 'V', 'S'][new Date(at).getUTCDay()],
      done: days > 0 && at >= first && at <= last,
      today: index === 6,
    };
  });
  return { days, doneToday: days > 0 && gap <= 0, week };
}

/** Puntos de hoy (día de Bogotá) contra la meta diaria. */
export function todayGoal(progress, now = new Date()) {
  const xp = progress?.today?.day === bogotaDay(now) ? Number(progress.today.xp) || 0 : 0;
  const goal = Number(progress?.profile?.goal) || DAILY_GOAL;
  return { xp, goal, percent: Math.min(100, Math.round((xp / goal) * 100)), done: xp >= goal };
}

export function buildDashboard(progress = {}) {
  const completed = Array.isArray(progress.completed) ? progress.completed : [];
  const scores = scoresFromProgress(progress);
  const weak = new Set((progress.weak || []).map((item) => String(item).toLowerCase()));
  const modules = LESSONS.map((lesson) => {
    const score = scores[lesson.id] || null;
    const status = moduleStatus(lesson.id, progress, scores);
    const weakHere = lesson.vocab.filter((word) => weak.has(String(word.en).toLowerCase())).length;
    const percent = score?.legacy
      ? null
      : score?.attempts
        ? modulePercent(score)
        : 0;
    return {
      id: lesson.id,
      level: lesson.level,
      title: lesson.title,
      skill: lesson.grammar?.title || lesson.title,
      goal: lesson.goal,
      lessonsDone: status === 'mastered' ? 1 : 0,
      lessonsTotal: 1,
      percent,
      status,
      weak: weakHere,
      attempts: score?.attempts || 0,
    };
  });

  const mastered = modules.filter((item) => item.status === 'mastered').length;
  const working = modules.filter((item) => item.status === 'working' || item.status === 'pending').length;
  const attention = modules.filter((item) => item.status === 'attention' || item.weak > 0).length;
  const overall = LESSONS.length ? Math.round((completed.length / LESSONS.length) * 100) : 0;
  const scored = modules.filter((item) => item.percent != null && (item.attempts > 0 || item.status === 'mastered'));
  const average = scored.length
    ? Math.round(scored.reduce((sum, item) => sum + item.percent, 0) / scored.length)
    : 0;

  const route = buildRoute(progress);
  const bestStreak = Math.max(progress.bestStreak || 0, progress.streak || 0);
  const a1 = route.levels[0];
  const half = Math.ceil(LESSONS.length / 2);
  const stars = completed.reduce((sum, id) => sum + starsOf(progress, id), 0);
  const achievements = [
    { id: 'placed', label: 'Punto de partida', hint: 'Haz la prueba de nivel.', value: progress.placed ? 1 : 0, goal: 1 },
    { id: 'first', label: 'Primera lección', hint: 'Cierra una lección.', value: completed.length, goal: 1 },
    { id: 'streak', label: 'Racha de 3 días', hint: 'Practica 3 días seguidos.', value: bestStreak, goal: 3 },
    { id: 'stars', label: '30 estrellas', hint: 'Gana 30 estrellas en tus lecciones.', value: stars, goal: 30 },
    { id: 'stories', label: 'Lector', hint: 'Termina 3 mini historias.', value: Object.keys(progress.stories || {}).length, goal: 3 },
    { id: 'week', label: 'Racha de 7 días', hint: 'Practica 7 días seguidos.', value: bestStreak, goal: 7 },
    { id: 'half', label: 'Mitad de la ruta', hint: `Cierra ${half} lecciones.`, value: completed.length, goal: half },
    { id: 'a1', label: 'A1 cerrado', hint: 'Cierra todas las lecciones de A1.', value: a1.done, goal: a1.total },
    { id: 'route', label: 'Ruta completa', hint: 'Cierra todas las lecciones.', value: completed.length, goal: LESSONS.length },
  ].map((item) => ({ ...item, value: Math.min(item.value, item.goal), done: item.value >= item.goal }));

  return {
    level: route.level,
    placed: Boolean(progress.placed),
    streak: progress.streak || 0,
    xp: progress.xp || 0,
    completed: completed.length,
    total: LESSONS.length,
    overall,
    average,
    mastered,
    working,
    attention,
    modules,
    levels: route.levels,
    achievements,
    weakCount: modules.reduce((sum, item) => sum + item.weak, 0),
  };
}
