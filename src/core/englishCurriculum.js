/** Currículo de MatuEnglish. Lecciones cortas, en español, para hispanohablantes. */

import { A1_COURSE_UNITS, A1_LESSONS } from './englishA1.js';
import { A1_EXTRA_LESSONS } from './englishA1Extra.js';
import { A2_COURSE_UNITS, A2_LESSONS } from './englishA2.js';
import { A2_EXTRA_LESSONS } from './englishA2Extra.js';
import { B1_COURSE_UNITS, B1_LESSONS } from './englishB1.js';
import { B1_EXTRA_LESSONS } from './englishB1Extra.js';
import { B2_COURSE_UNITS, B2_LESSONS } from './englishB2.js';
import { B2_EXTRA_LESSONS } from './englishB2Extra.js';

/** Unidades escritas a mano. COURSE_UNITS (abajo) les suma los repasos. */
const WRITTEN_UNITS = { A1: A1_COURSE_UNITS, A2: A2_COURSE_UNITS, B1: B1_COURSE_UNITS, B2: B2_COURSE_UNITS };
/** Después de estas unidades hay un reto que junta varias. */
const CHECKPOINTS = { A1: ['places', 'food2', 'media'], A2: ['a2-streets', 'a2-plans', 'a2-ideas'], B1: ['b1-creative', 'b1-business', 'b1-wonder'], B2: ['b2-wellbeing', 'b2-bonds', 'b2-questions'] };

export const LEVELS = [
  { id: 'A1', name: 'A1 · Principiante', blurb: 'Desde cero: saludos, presente y todo lo del día a día.' },
  { id: 'A2', name: 'A2 · Básico', blurb: 'Pasado, viajes y conversaciones cortas.' },
  { id: 'B1', name: 'B1 · Intermedio', blurb: 'Opiniones, trabajo y condiciones.' },
  { id: 'B2', name: 'B2 · Independiente', blurb: 'Matices, correo formal y debate.' },
];

export const PLACEMENT = [
  { q: 'I ___ a student.', options: ['am', 'is', 'are'], answer: 'am', level: 'A1', area: 'Gramática' },
  { q: 'She ___ coffee every morning.', options: ['like', 'likes', 'liking'], answer: 'likes', level: 'A1', area: 'Gramática' },
  { q: 'There ___ two books on the table.', options: ['is', 'are', 'be'], answer: 'are', level: 'A1', area: 'Gramática' },
  { q: 'Yesterday I ___ to the park.', options: ['go', 'went', 'gone'], answer: 'went', level: 'A2', area: 'Vocabulario y pasado' },
  { q: 'I have lived here ___ 2020.', options: ['since', 'for', 'from'], answer: 'since', level: 'A2', area: 'Gramática' },
  { q: 'If it rains, we ___ stay home.', options: ['will', 'would', 'did'], answer: 'will', level: 'B1', area: 'Condicionales' },
  { q: 'Read: “Please submit the report before Friday.” What should happen?', options: ['Submit it after Friday', 'Submit it before Friday', 'Ignore the report'], answer: 'Submit it before Friday', level: 'B1', area: 'Comprensión' },
  { q: 'Had I known, I ___ have called you.', options: ['will', 'would', 'can'], answer: 'would', level: 'B2', area: 'Gramática avanzada' },
];

/** Rota las opciones según el id: la correcta no queda siempre de primera. */
function rotate(list, seed) {
  const hash = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);
  const shift = Math.floor(hash / 7) % list.length;
  return [...list.slice(shift), ...list.slice(0, shift)];
}

/** Pasa una lección del formato corto (ver englishA1.js) al que usa la app. */
function expand(level, raw) {
  const question = ([q, answer, ...wrong], seed) => ({ q, answer, options: rotate([answer, ...wrong], seed) });
  const [listen, ...similar] = raw.listen;
  const [wrong, right, why] = raw.grammar.mistake;
  return {
    ...raw,
    level,
    vocab: raw.vocab.map(([en, es, ex, exEs]) => ({ en, es, ex, exEs })),
    grammar: { ...raw.grammar, examples: raw.grammar.examples.map(([en, es]) => ({ en, es })), mistake: { wrong, right, why } },
    listen,
    similar,
    dialogue: {
      scene: raw.dialogue.scene,
      lines: raw.dialogue.lines.map(([who, en, es]) => ({ who, en, es })),
      ...question(raw.dialogue.ask, `${raw.id}-dialogue`),
    },
    order: raw.order.map(([en, es, extra]) => ({ en, es, extra })),
    quiz: raw.quiz.map((item, index) => question(item, `${raw.id}-${index}`)),
  };
}

const WRITTEN = [
  ...[...A1_LESSONS, ...A1_EXTRA_LESSONS].map((lesson) => expand('A1', lesson)),
  ...[...A2_LESSONS, ...A2_EXTRA_LESSONS].map((lesson) => expand('A2', lesson)),
  ...[...B1_LESSONS, ...B1_EXTRA_LESSONS].map((lesson) => expand('B1', lesson)),
  ...[...B2_LESSONS, ...B2_EXTRA_LESSONS].map((lesson) => expand('B2', lesson)),
];
const writtenById = new Map(WRITTEN.map((lesson) => [lesson.id, lesson]));

/** Toma `count` elementos repartidos por toda la lista. */
function spread(list, count) {
  if (list.length <= count) return list;
  return Array.from({ length: count }, (_, index) => list[Math.floor((index * list.length) / count)]);
}

/**
 * Lección de repaso armada con lecciones ya escritas: mezcla sus palabras, frases y
 * preguntas. `vocab` va vacío porque no enseña palabras nuevas; las repasadas van en `words`.
 */
function reviewLesson({ id, level, title, goal, lessons, questions }) {
  const words = spread(lessons.flatMap((lesson) => lesson.vocab), 10);
  const pool = lessons.flatMap((lesson) => [1, 3, 5, 0, 2, 4].map((index) => ({ ...lesson.quiz[index], rank: [1, 3, 5, 0, 2, 4].indexOf(index) })))
    .sort((a, b) => a.rank - b.rank);
  const seen = new Set();
  const quiz = pool.filter((item) => !seen.has(item.q) && seen.add(item.q)).slice(0, questions)
    .map(({ q, answer, options }) => ({ q, answer, options }));
  const last = lessons[lessons.length - 1];
  return { id, level, kind: 'review', title, goal, minutes: 6, vocab: [], words, sources: lessons, quiz, listen: last.listen, similar: last.similar, speak: last.speak };
}

function withReviews(level, units) {
  const reviews = [];
  let sinceCheckpoint = [];
  let checkpoint = 0;
  const next = units.map((unit) => {
    const lessons = unit.lessons.map((id) => writtenById.get(id));
    sinceCheckpoint.push(...lessons);
    const prefix = level.toLowerCase();
    const review = reviewLesson({ id: `${prefix}-r-${unit.id}`, level, title: `Repaso: ${unit.title}`, goal: 'Junta lo que viste en esta unidad antes de seguir.', lessons, questions: 8 });
    reviews.push(review);
    const ids = [...unit.lessons, review.id];
    if (CHECKPOINTS[level]?.includes(unit.id)) {
      checkpoint += 1;
      const challenge = reviewLesson({ id: `${prefix}-c-${checkpoint}`, level, title: `Gran reto ${checkpoint}`, goal: 'Demuestra lo que recuerdas de las últimas unidades.', lessons: spread(sinceCheckpoint, 12), questions: 12 });
      reviews.push(challenge);
      ids.push(challenge.id);
      sinceCheckpoint = [];
    }
    return { ...unit, lessons: ids };
  });
  return { units: next, reviews };
}

const BUILT = Object.fromEntries(Object.entries(WRITTEN_UNITS).map(([level, units]) => [level, withReviews(level, units)]));

/** Unidades de cada nivel, con sus repasos, en el orden en que se estudian. */
export const COURSE_UNITS = Object.fromEntries(Object.entries(BUILT).map(([level, item]) => [level, item.units]));

export const LESSONS = [...WRITTEN, ...Object.values(BUILT).flatMap((item) => item.reviews)];
const byId = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

export function lessonById(id) {
  return byId.get(id) || null;
}

const lettersOf = (text) => text.toLowerCase().replace(/[^\p{L}’\s]/gu, ' ').split(/\s+/).filter(Boolean);
let vocabulary = null;

/** ¿Este texto está en inglés? Compara sus palabras con las de todo el curso. */
export function isEnglish(...texts) {
  if (!vocabulary) {
    const phrases = WRITTEN.flatMap((lesson) => [...lesson.vocab.flatMap((word) => [[word.en, word.es], [word.ex, word.exEs]]), ...lesson.dialogue.lines.map((line) => [line.en, line.es])]);
    vocabulary = { en: new Set(phrases.flatMap(([en]) => lettersOf(en))), es: new Set(phrases.flatMap(([, es]) => lettersOf(es))) };
  }
  let score = 0;
  for (const word of lettersOf(texts.join(' '))) {
    if (vocabulary.en.has(word)) score += 1;
    if (vocabulary.es.has(word) || /[áéíóúñ]/.test(word)) score -= 1;
  }
  return score > 0;
}

/** Lo que se oye al resolver una pregunta: la frase completa, la opción o la palabra preguntada. */
export function spokenAnswer(question) {
  const blankIn = /^(?:Completa: )?(.*___.*)$/.exec(question.q);
  if (blankIn) {
    const phrase = blankIn[1].replace(/_+/, question.answer === '—' ? '' : question.answer).replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    // Una consigna en español ("No estás seguro. He ___...") no se lee con voz inglesa.
    const english = (phrase.match(/[^.?!:]+[.?!:]*/g) || []).filter((part) => isEnglish(part)).join(' ').replace(/\s+/g, ' ').trim();
    if (english) return english;
  }
  if (isEnglish(...question.options)) return question.answer;
  return askedWord(question.q);
}

/** Palabra en inglés dentro de “¿Qué significa “number”?”, para poder oírla antes de responder. */
export function askedWord(q) {
  const found = /^¿Qué significa “(.+)”\?$/.exec(q) || /^(\w[\w ]*) significa…$/.exec(q);
  return found ? found[1] : '';
}

export function lessonsForLevel(level) {
  return LESSONS.filter((item) => item.level === level);
}

/** Frase para decir en voz alta, sin la consigna ("Say:") ni espacios por llenar. */
export function lessonPhrase(lesson) {
  const phrase = String(lesson?.speak || '').replace(/^[A-Z][^:.?!]{0,30}:\s*/, '');
  return !phrase || /[[_]/.test(phrase) ? String(lesson?.listen || '') : phrase;
}

/** Busca la palabra completa: "son" no está dentro de "persona". */
export function hasWord(text, word) {
  const plain = word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${plain}(?![\\p{L}])`, 'iu').test(text);
}

/** Palabras de la lección que toca una pregunta del quiz (para el repaso). */
export function wordsInQuestion(lesson, quiz) {
  const text = `${quiz?.q || ''} ${quiz?.answer || ''}`.toLowerCase();
  return (lesson?.words || lesson?.vocab || [])
    .filter((word) => hasWord(text, word.en) || quiz?.answer === word.es)
    .map((word) => word.en.toLowerCase());
}

/** Fichas de una frase para ordenar: sin puntuación y sin la mayúscula que delata la primera. */
export function sentenceTiles(sentence) {
  const words = sentence.replace(/[.,?!¿¡]/g, '').split(/\s+/);
  return words.map((word, index) => (index === 0 && word !== 'I' ? word.toLowerCase() : word));
}

/** Ejercicios de una lección completa: reconocer, escribir, oír, ordenar y entender un diálogo. */
function fullActivities(lesson) {
  const { id, vocab, order, dialogue } = lesson;
  const recall = vocab[7];
  const typed = vocab[5];
  return [
    { id: `${id}-choice`, type: 'choice', prompt: `¿Qué significa “${vocab[0].en}”?`, answer: vocab[0].es, options: rotate([vocab[0].es, vocab[3].es, vocab[6].es], `${id}-choice`) },
    { id: `${id}-match`, type: 'match', pairs: vocab.slice(1, 5) },
    { id: `${id}-order-1`, type: 'order', ...order[0] },
    { id: `${id}-listen`, type: 'listen', prompt: lesson.listen, answer: lesson.listen, options: rotate([lesson.listen, ...lesson.similar], `${id}-listen`) },
    { id: `${id}-fill`, type: 'fill', prompt: blank(typed), answer: typed.en, hint: typed.exEs },
    { id: `${id}-dialogue`, type: 'dialogue', scene: dialogue.scene, lines: dialogue.lines, prompt: dialogue.q, answer: dialogue.answer, options: dialogue.options },
    { id: `${id}-order-2`, type: 'order', ...order[1] },
    { id: `${id}-recall`, type: 'choice', prompt: `¿Cómo se dice “${recall.es}”?`, answer: recall.en, options: rotate([recall.en, vocab[2].en, vocab[5].en], `${id}-recall`) },
    { id: `${id}-dictation`, type: 'dictation', answer: vocab[6].en, hint: vocab[6].es },
    { id: `${id}-say`, type: 'say', phrase: lessonPhrase(lesson), ungraded: true },
  ];
}

/** Ejercicios de un repaso: palabras, frases y oído de varias lecciones a la vez. */
function reviewActivities(lesson) {
  const { id, words, sources } = lesson;
  const [first, second = first, third = second] = spread(sources, 3);
  return [
    { id: `${id}-match-1`, type: 'match', pairs: words.slice(0, 5) },
    { id: `${id}-listen`, type: 'listen', prompt: second.listen, answer: second.listen, options: rotate([second.listen, ...second.similar], `${id}-listen`) },
    { id: `${id}-order-1`, type: 'order', ...first.order[1] },
    { id: `${id}-dictation`, type: 'dictation', answer: third.vocab[1].en, hint: third.vocab[1].es },
    { id: `${id}-match-2`, type: 'match', pairs: words.slice(5, 10) },
    { id: `${id}-order-2`, type: 'order', ...third.order[0] },
    { id: `${id}-say`, type: 'say', phrase: lessonPhrase(first), ungraded: true },
  ];
}

function blank(word) {
  return word.ex.replace(new RegExp(`\\b${word.en}\\b`, 'i'), '_____');
}

export function buildLessonActivities(lesson) {
  if (!lesson) return [];
  return lesson.kind === 'review' ? reviewActivities(lesson) : fullActivities(lesson);
}
