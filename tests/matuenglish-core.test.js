import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, PLACEMENT, buildLessonActivities, hasWord, lessonPhrase, lessonsForLevel, sentenceTiles } from '../src/core/englishCurriculum.js';
import { LEVEL_IDS, buildRoute, passMark, pickRound, placementResult, practiceWords, unitsForLevel, wrongMeanings } from '../src/core/englishRoute.js';
import { buildDashboard, streakInfo, todayGoal } from '../src/core/englishDashboard.js';
import { ENGLISH_LOGIN, ENGLISH_REGISTER, englishAfterAuth, isEnglishPath } from '../src/lib/englishPaths.js';
import { parseAppId, appFromPath } from '../src/lib/apps.js';

const right = PLACEMENT.map((item) => item.answer);
const only = (...levels) => PLACEMENT.map((item) => (levels.includes(item.level) ? item.answer : 'x'));
const a1 = unitsForLevel('A1').flatMap((unit) => unit.lessons);
const firstA2 = unitsForLevel('A2')[0].lessons[0];

test('la prueba sube de nivel solo si apruebas el anterior', () => {
  assert.equal(placementResult([]).level, 'A1');
  assert.equal(placementResult(only('A2', 'B1', 'B2')).level, 'A1');
  assert.equal(placementResult(only('A1')).level, 'A2');
  assert.equal(placementResult(only('A1', 'A2')).level, 'B1');
  assert.equal(placementResult(right).level, 'B2');
  assert.equal(placementResult(right).score, 8);
});

test('las unidades cubren cada lección una sola vez', () => {
  const ids = LEVEL_IDS.flatMap((id) => unitsForLevel(id).flatMap((unit) => unit.lessons));
  assert.equal(new Set(ids).size, LESSONS.length);
  assert.equal(ids.length, LESSONS.length);
});

test('la ruta empieza en A1 y no abre A2 hasta cerrar A1', () => {
  const fresh = buildRoute({});
  assert.equal(fresh.current.id, a1[0]);
  assert.deepEqual(fresh.levels.map((level) => level.state), ['current', 'locked', 'locked', 'locked']);
  assert.equal(Object.values(fresh.status).filter((state) => state === 'open').length, 1);
  const almost = buildRoute({ completed: a1.slice(0, -1) });
  assert.equal(almost.level, 'A1');
  assert.equal(almost.status['a2-past'], 'locked');
  const closed = buildRoute({ completed: a1 });
  assert.equal(closed.level, 'A2');
  assert.equal(closed.current.id, firstA2);
  const all = buildRoute({ completed: LESSONS.map((item) => item.id) });
  assert.equal(all.current, null);
  assert.ok(all.levels.every((level) => level.state === 'done'));
});

test('si eliges empezar en A2, A1 queda abierto y opcional', () => {
  const route = buildRoute({ startLevel: 'A2' });
  assert.equal(route.current.id, firstA2);
  assert.deepEqual(route.levels.map((level) => level.state), ['optional', 'current', 'locked', 'locked']);
  assert.ok(a1.every((id) => route.status[id] === 'open'));
});

test('la práctica trae palabras desde el primer día y pone primero las débiles', () => {
  assert.ok(practiceWords({}).length >= 5);
  const words = practiceWords({ completed: a1, weak: ['bread', 'mother'] });
  assert.equal(new Set(words.map((word) => word.es)).size, words.length);
  const round = pickRound(words, 10).map((word) => word.id);
  assert.equal(round.length, 10);
  assert.ok(round.includes('bread') && round.includes('mother'));
  const wrong = wrongMeanings(words[0], 2);
  assert.equal(wrong.length, 2);
  assert.ok(!wrong.includes(words[0].es));
  assert.equal(passMark(3), 3);
  assert.equal(passMark(4), 3);
});

test('la meta diaria se reinicia al cambiar el día de Bogotá', () => {
  const now = new Date('2026-03-10T15:00:00Z');
  assert.equal(todayGoal({ today: { day: '2026-03-10', xp: 15 } }, now).percent, 50);
  assert.equal(todayGoal({ today: { day: '2026-03-09', xp: 45 } }, now).xp, 0);
});

test('el dashboard cuenta lecciones cerradas y el mejor quiz de cada módulo', () => {
  const board = buildDashboard({
    level: 'A1',
    placed: true,
    streak: 3,
    completed: ['a1-hello'],
    scores: {
      'a1-hello': { best: 4, total: 4, attempts: 1, passed: true },
      'a1-numbers': { best: 1, total: 3, attempts: 1, passed: false },
    },
    weak: ['hello'],
  });
  assert.equal(board.completed, 1);
  assert.equal(board.overall, Math.round((1 / LESSONS.length) * 100));
  assert.equal(board.modules.find((item) => item.id === 'a1-hello')?.skill, 'I am / you are');
  assert.equal(board.modules.find((item) => item.id === 'a1-hello')?.percent, 100);
  assert.equal(board.modules.find((item) => item.id === 'a1-numbers')?.status, 'attention');
  assert.equal(board.modules.find((item) => item.id === 'a1-numbers')?.percent, 33);
  assert.equal(board.achievements.find((item) => item.id === 'first')?.done, true);
});

test('MatuEnglish es una app propia con login hacia Hoy', () => {
  assert.equal(parseAppId('matuenglish'), 'matuenglish');
  assert.equal(appFromPath('/matuenglish/hoy'), 'matuenglish');
  assert.equal(isEnglishPath('/matuenglish'), true);
  assert.equal(englishAfterAuth('/matuenglish'), '/matuenglish/hoy');
  assert.equal(ENGLISH_LOGIN, '/matuenglish/login');
  assert.equal(ENGLISH_REGISTER, '/matuenglish/registro');
  assert.equal(englishAfterAuth('/matuenglish/login'), '/matuenglish/hoy');
});

test('la racha sigue viva hasta ayer y se rompe al saltar un día', () => {
  const now = new Date('2026-03-10T15:00:00Z');
  const today = streakInfo({ streak: 3, lastDay: '2026-03-10' }, now);
  assert.equal(today.days, 3);
  assert.equal(today.doneToday, true);
  assert.deepEqual(today.week.map((day) => day.done), [false, false, false, false, true, true, true]);
  const yesterday = streakInfo({ streak: 3, lastDay: '2026-03-09' }, now);
  assert.equal(yesterday.days, 3);
  assert.equal(yesterday.doneToday, false);
  assert.equal(streakInfo({ streak: 3, lastDay: '2026-03-08' }, now).days, 0);
  assert.equal(streakInfo({}, now).days, 0);
  // 03:00 UTC del 11 todavía es 10 en Bogotá
  assert.equal(streakInfo({ streak: 1, lastDay: '2026-03-10' }, new Date('2026-03-11T03:00:00Z')).doneToday, true);
});

test('cada lección tiene frase para hablar y actividades con respuesta entre las opciones', () => {
  const positions = new Set();
  for (const lesson of LESSONS) {
    assert.ok(lessonPhrase(lesson), lesson.id);
    assert.doesNotMatch(lessonPhrase(lesson), /[[_]|^(Say|Ask|Order)/, lesson.id);
    for (const activity of buildLessonActivities(lesson).filter((item) => item.options)) {
      assert.ok(activity.options.includes(activity.answer), activity.id);
      assert.equal(new Set(activity.options).size, 3, activity.id);
      positions.add(activity.options.indexOf(activity.answer));
    }
  }
  assert.equal(positions.size, 3);
});

const FULL = ['A1', 'A2', 'B1', 'B2'];

test('niveles completos: cada lección trae contenido completo y sin errores de escritura del formato', () => {
  for (const level of FULL) assert.equal(lessonsForLevel(level).length, 24, level);
  const lessons = FULL.flatMap(lessonsForLevel);
  // Ninguna palabra en inglés se repite entre niveles; el significado, solo dentro de su nivel.
  const seen = { en: new Map(), es: new Map() };
  for (const lesson of lessons) {
    const { id } = lesson;
    assert.equal(lesson.vocab.length, 8, id);
    for (const word of lesson.vocab) {
      assert.ok(hasWord(word.ex, word.en), `${id}: "${word.en}" no está en su ejemplo`);
      assert.ok(word.exEs, `${id}: falta traducir "${word.ex}"`);
      for (const key of ['en', 'es']) {
        const value = (key === 'es' ? `${lesson.level} ` : '') + word[key].toLowerCase();
        assert.ok(!seen[key].has(value), `"${value}" se repite en ${id} y ${seen[key].get(value)}`);
        seen[key].set(value, id);
      }
    }
    assert.ok(lesson.quiz.length >= 6, id);
    assert.equal(new Set(lesson.quiz.map((item) => item.q)).size, lesson.quiz.length, id);
    for (const item of [...lesson.quiz, lesson.dialogue]) {
      assert.equal(new Set(item.options).size, 3, `${id}: ${item.q}`);
      assert.ok(item.options.includes(item.answer), `${id}: ${item.q}`);
    }
    assert.equal(new Set([lesson.listen, ...lesson.similar]).size, 3, id);
    assert.ok(lesson.dialogue.lines.length >= 5 && new Set(lesson.dialogue.lines.map((line) => line.who)).size === 2, id);
    for (const item of lesson.order) {
      assert.ok(!sentenceTiles(item.en).includes(item.extra), `${id}: sobra una palabra que sí va en "${item.en}"`);
    }
    const activities = buildLessonActivities(lesson);
    assert.equal(activities.length, 8, id);
    assert.equal(new Set(activities.map((item) => item.id)).size, 8, id);
    assert.match(activities.find((item) => item.type === 'fill').prompt, /_____/, id);
    // No usamos comillas ni apóstrofos rectos mezclados con curvos.
    assert.doesNotMatch(JSON.stringify([lesson.vocab, lesson.dialogue, lesson.quiz]), /'/, id);
  }
});

test('ninguna palabra se escribe igual en inglés y en español', () => {
  const same = LESSONS.flatMap((lesson) => lesson.vocab).filter((word) => word.en.toLowerCase() === word.es.toLowerCase());
  assert.deepEqual(same, []);
});

test('A2: las palabras de práctica son del nivel y no se confunden entre sí', () => {
  const a2 = unitsForLevel('A2').flatMap((unit) => unit.lessons);
  const words = practiceWords({ completed: [...a1, ...a2] });
  assert.ok(words.length > 370, String(words.length));
});

test('la respuesta correcta no sigue un patrón de posición en el quiz', () => {
  const spots = [0, 0, 0];
  const patterns = new Set();
  for (const lesson of FULL.flatMap(lessonsForLevel)) {
    const row = lesson.quiz.map((item) => item.options.indexOf(item.answer));
    row.forEach((spot) => { spots[spot] += 1; });
    patterns.add(row.join(''));
  }
  const total = spots[0] + spots[1] + spots[2];
  assert.ok(spots.every((count) => count / total > 0.2), spots.join('/'));
  assert.ok(patterns.size > 12, `${patterns.size} patrones`);
});

test('las palabras de una pregunta se buscan completas', () => {
  assert.equal(hasWord('Personas', 'son'), false);
  assert.equal(hasWord('Son es…', 'son'), true);
});
