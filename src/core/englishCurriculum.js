/** Currículo de MatuEnglish. Lecciones cortas, en español, para hispanohablantes. */

import { A1_COURSE_UNITS, A1_LESSONS } from './englishA1.js';
import { A2_COURSE_UNITS, A2_LESSONS } from './englishA2.js';
import { B1_COURSE_UNITS, B1_LESSONS } from './englishB1.js';
import { B2_COURSE_UNITS, B2_LESSONS } from './englishB2.js';

/** Unidades de los niveles que ya tienen curso completo. */
export const COURSE_UNITS = { A1: A1_COURSE_UNITS, A2: A2_COURSE_UNITS, B1: B1_COURSE_UNITS, B2: B2_COURSE_UNITS };

export const LEVELS = [
  { id: 'A1', name: 'A1 · Principiante', blurb: 'Saludos, presente y frases del día.' },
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

export const LESSONS = [
  ...A1_LESSONS.map((lesson) => expand('A1', lesson)),
  ...A2_LESSONS.map((lesson) => expand('A2', lesson)),
  ...B1_LESSONS.map((lesson) => expand('B1', lesson)),
  ...B2_LESSONS.map((lesson) => expand('B2', lesson)),
];

export function lessonById(id) {
  return LESSONS.find((item) => item.id === id) || null;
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
  return (lesson?.vocab || [])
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
  ];
}

function blank(word) {
  return word.ex.replace(new RegExp(`\\b${word.en}\\b`, 'i'), '_____');
}

export function buildLessonActivities(lesson) {
  if (!lesson) return [];
  if (lesson.dialogue) return fullActivities(lesson);
  const words = lesson.vocab.slice(0, 3);
  const distractors = [...lesson.vocab.slice(3), ...LESSONS.flatMap((item) => item.vocab)]
    .filter((word, index, all) => !words.some((item) => item.es === word.es)
      && all.findIndex((item) => item.es === word.es) === index)
    .slice(0, 2);
  const others = [...lessonsForLevel(lesson.level), ...LESSONS].filter((item, index, all) => item.id !== lesson.id
    && item.listen !== lesson.listen && all.indexOf(item) === index)
    .slice(0, 2).map((item) => item.listen);
  const first = words[0];
  if (!first) return [];
  return [
    {
      id: `${lesson.id}-choice`,
      type: 'choice',
      title: 'Reto rápido',
      prompt: `¿Qué significa “${first.en}”?`,
      answer: first.es,
      options: rotate([first.es, ...distractors.map((word) => word.es)], `${lesson.id}-choice`),
    },
    {
      id: `${lesson.id}-fill`,
      type: 'fill',
      title: 'Completa la frase',
      prompt: blank(first),
      answer: first.en,
      hint: `Pista: ${first.es}`,
    },
    {
      id: `${lesson.id}-match`,
      type: 'match',
      title: 'Juego de asociación',
      pairs: words,
    },
    {
      id: `${lesson.id}-listen`,
      type: 'listen',
      title: 'Escucha y comprende',
      prompt: lesson.listen,
      answer: lesson.listen,
      options: rotate([lesson.listen, ...others], `${lesson.id}-listen`),
    },
  ];
}
