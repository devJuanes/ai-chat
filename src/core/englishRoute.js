import { COURSE_UNITS, LESSONS, LEVELS, PLACEMENT, lessonById, lessonsForLevel } from './englishCurriculum.js';

/** Puntos que cuentan como un día bien estudiado. */
export const DAILY_GOAL = 30;
export const PASS_RATIO = 0.7;
export const LEVEL_IDS = LEVELS.map((level) => level.id);

/** Aciertos mínimos para cerrar una lección. */
export function passMark(total) {
  return Math.ceil(total * PASS_RATIO);
}

/** Unidades de cada nivel, en el orden en que se estudian. */
export function unitsForLevel(levelId) {
  if (COURSE_UNITS[levelId]) return COURSE_UNITS[levelId];
  const level = LEVELS.find((item) => item.id === levelId);
  if (!level) return [];
  return [{
    id: levelId,
    title: level.name.split(' · ')[1],
    subtitle: level.blurb,
    lessons: lessonsForLevel(levelId).map((item) => item.id),
  }];
}

/**
 * Única fuente de verdad de la ruta: qué está cerrado, qué sigue y qué está bloqueado.
 * - Se estudia en orden desde startLevel (A1 si el estudiante no eligió otro).
 * - Un nivel se abre cuando se cierra el anterior.
 * - Si agregamos lecciones antes de donde ya va el estudiante, quedan abiertas pero no lo
 *   devuelven: sigue desde su última lección cerrada y las completa antes de cambiar de nivel.
 * - Los niveles anteriores a startLevel quedan abiertos y son opcionales.
 */
export function buildRoute(progress) {
  const completed = new Set(progress?.completed || []);
  const start = Math.max(0, LEVEL_IDS.indexOf(progress?.startLevel));
  const status = {};
  let current = null;

  const levels = LEVELS.map((level, index) => {
    const units = unitsForLevel(level.id);
    const ids = units.flatMap((unit) => unit.lessons);
    const done = ids.filter((id) => completed.has(id)).length;
    const skipped = index < start;
    const last = ids.findLastIndex((id) => completed.has(id));
    const pending = ids.find((id, at) => at > last && !completed.has(id)) || ids.find((id) => !completed.has(id));
    if (!skipped && !current && pending) current = pending;
    ids.forEach((id, at) => {
      status[id] = completed.has(id) ? 'done' : skipped || id === current || at < last ? 'open' : 'locked';
    });
    let state = 'locked';
    if (done === ids.length) state = 'done';
    else if (skipped) state = 'optional';
    else if (ids.includes(current)) state = 'current';
    return { ...level, units, done, total: ids.length, percent: Math.round((done / ids.length) * 100), state };
  });

  const lesson = current ? lessonById(current) : null;
  return { levels, status, current: lesson, level: lesson?.level || levels[levels.length - 1].id };
}

/**
 * Estrellas de una lección: 3 sin errores, 2 con pocos y 1 si la cerraste con varios.
 * Cuentan los ejercicios y el quiz; hablar no resta porque depende del micrófono.
 */
export function starsFor({ score, total, activities = [] }) {
  if (!total || score / total < PASS_RATIO) return 0;
  const right = activities.reduce((sum, item) => sum + Math.min(item.score, item.total), score);
  const all = activities.reduce((sum, item) => sum + item.total, total);
  if (right >= all) return 3;
  return right / all >= 0.85 ? 2 : 1;
}

/** Estrellas guardadas. Las lecciones cerradas antes de que existieran usan su mejor quiz. */
export function starsOf(progress, lessonId) {
  const row = progress?.scores?.[lessonId];
  if (row?.stars) return row.stars;
  if (!(progress?.completed || []).includes(lessonId)) return 0;
  return row?.attempts ? Math.max(1, starsFor({ score: row.best, total: row.total })) : 1;
}

/**
 * Nivel según las respuestas: hay que aprobar las preguntas de cada nivel para
 * pasar al siguiente. Acertar al azar una pregunta de B2 no sube a nadie.
 */
export function placementResult(answers = []) {
  const byLevel = Object.fromEntries(LEVEL_IDS.map((id) => [id, { right: 0, total: 0 }]));
  PLACEMENT.forEach((item, index) => {
    byLevel[item.level].total += 1;
    if (answers[index] === item.answer) byLevel[item.level].right += 1;
  });
  const failed = LEVEL_IDS.find((id) => byLevel[id].right / Math.max(1, byLevel[id].total) < 0.66);
  const score = LEVEL_IDS.reduce((sum, id) => sum + byLevel[id].right, 0);
  return { level: failed || LEVEL_IDS[LEVEL_IDS.length - 1], score, total: PLACEMENT.length };
}

/** Palabras para practicar: las que fallaste, las de lecciones cerradas y las de la lección actual. */
export function practiceWords(progress) {
  const { current } = buildRoute(progress);
  const weak = new Set(progress?.weak || []);
  const ids = [...(progress?.completed || []), ...(current ? [current.id] : [])];
  const seen = new Set();
  const words = [];
  for (const id of ids) {
    for (const word of lessonById(id)?.vocab || []) {
      const key = word.en.toLowerCase();
      if (seen.has(key) || seen.has(word.es)) continue;
      seen.add(key).add(word.es);
      words.push({ ...word, id: key, weak: weak.has(key) });
    }
  }
  return words;
}

/** Una palabra distinta cada día, del nivel del estudiante. */
export function wordOfDay(progress, now = new Date()) {
  const words = unitsForLevel(progress?.level || 'A1').flatMap((unit) => unit.lessons).flatMap((id) => (/-[rc]-/.test(id) ? [] : lessonById(id)?.vocab || []));
  const day = Math.floor((now.getTime() - 5 * 3600000) / 86400000);
  return words[(day * 37) % words.length];
}

export function shuffle(list, random = Math.random) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** Ronda de práctica: primero las débiles, luego al azar. */
export function pickRound(words, size = 10, random = Math.random) {
  const mixed = shuffle(words, random);
  return shuffle([...mixed.filter((word) => word.weak), ...mixed.filter((word) => !word.weak)].slice(0, size), random);
}

/** Significados falsos para una palabra, tomados de su mismo nivel. */
export function wrongMeanings(word, count, random = Math.random) {
  const level = LESSONS.find((lesson) => lesson.vocab.some((item) => item.en === word.en))?.level;
  const all = [...new Set(LESSONS.filter((lesson) => lesson.level === level).flatMap((lesson) => lesson.vocab)
    .filter((item) => item.en.toLowerCase() !== word.en.toLowerCase()).map((item) => item.es))];
  return shuffle(all.filter((es) => es !== word.es), random).slice(0, count);
}

export function isVocabWord(value) {
  return LESSONS.some((lesson) => lesson.vocab.some((word) => word.en.toLowerCase() === value));
}
