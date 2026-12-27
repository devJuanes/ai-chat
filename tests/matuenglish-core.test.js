import { existsSync } from 'node:fs';
import { sendInvites } from '../server/english/invites.js';
import { codeMail, inviteMail, mailName, waitlistMail, welcomeMail } from '../server/english/mails.js';
import { checkWaitlist, cleanPhone } from '../src/core/waitlist.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, PLACEMENT, buildLessonActivities, hasWord, isEnglish, lessonById, lessonPhrase, lessonsForLevel, sentenceTiles, spokenAnswer } from '../src/core/englishCurriculum.js';
import { LEVEL_IDS, buildRoute, passMark, pickRound, placementResult, practiceWords, starsFor, starsOf, unitsForLevel, wrongMeanings } from '../src/core/englishRoute.js';
import { COUNTABLE, KIDS_GAMES, KIDS_TOPICS, LETTERS, SONGS } from '../src/core/englishKids.js';
import { STORIES, storyWords } from '../src/core/englishStories.js';
import { parseCallReply } from '../server/english/call.js';
import { buildDashboard, streakInfo, todayGoal } from '../src/core/englishDashboard.js';
import { ENGLISH_LOGIN, ENGLISH_REGISTER, ENGLISH_WAITLIST, englishAfterAuth, isEnglishPath } from '../src/lib/englishPaths.js';
import { REFERRAL_GOAL, cleanReferralCode, referralProgress } from '../src/core/englishReferral.js';
import { appFromPath, appRegisterPath, parseAppId } from '../src/lib/apps.js';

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

test('invitar a 7 amigos verifica la cuenta y limpia el código', () => {
  assert.equal(REFERRAL_GOAL, 7);
  assert.equal(cleanReferralCode(' ab-12xy '), 'AB12XY');
  assert.deepEqual(referralProgress(6), { friends: 6, goal: 7, verified: false, left: 1 });
  assert.equal(referralProgress(7).verified, true);
  assert.equal(referralProgress(9).left, 0);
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
  for (const level of FULL) assert.equal(lessonsForLevel(level).length, 100, level);
  const lessons = LESSONS.filter((lesson) => lesson.kind !== 'review');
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
    assert.ok(lesson.dialogue.lines.length >= 4 && new Set(lesson.dialogue.lines.map((line) => line.who)).size === 2, id);
    for (const item of lesson.order) {
      assert.ok(!sentenceTiles(item.en).includes(item.extra), `${id}: sobra una palabra que sí va en "${item.en}"`);
    }
    const activities = buildLessonActivities(lesson);
    assert.equal(new Set(activities.map((item) => item.id)).size, 10, id);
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
  assert.ok(words.length > 1150, String(words.length));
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

test('los repasos cierran cada unidad, no enseñan palabras nuevas y se pueden resolver', () => {
  const reviews = LESSONS.filter((lesson) => lesson.kind === 'review');
  assert.equal(reviews.length, 4 * (21 + 3));
  for (const lesson of reviews) {
    assert.equal(lesson.vocab.length, 0, lesson.id);
    assert.equal(lesson.words.length, 10, lesson.id);
    assert.ok(lesson.quiz.length >= 8, lesson.id);
    assert.equal(new Set(lesson.quiz.map((item) => item.q)).size, lesson.quiz.length, lesson.id);
    const activities = buildLessonActivities(lesson);
    assert.equal(activities.length, 7, lesson.id);
    for (const match of activities.filter((item) => item.type === 'match')) {
      assert.equal(new Set(match.pairs.map((pair) => pair.es)).size, 5, lesson.id);
    }
  }
  assert.equal(unitsForLevel('A1')[0].lessons.at(-1), 'a1-r-basics');
});

test('las estrellas cuentan los errores de ejercicios y quiz', () => {
  const activities = [{ score: 4, total: 4 }, { score: 1, total: 1 }];
  assert.equal(starsFor({ score: 6, total: 6, activities }), 3);
  assert.equal(starsFor({ score: 5, total: 6, activities }), 2);
  assert.equal(starsFor({ score: 5, total: 6, activities: [{ score: 1, total: 4 }] }), 1);
  assert.equal(starsFor({ score: 3, total: 6, activities }), 0);
  assert.equal(starsOf({ completed: ['a1-hello'] }, 'a1-hello'), 1);
  assert.equal(starsOf({}, 'a1-hello'), 0);
});

test('las lecciones nuevas no devuelven a quien ya iba más adelante', () => {
  const at = a1.indexOf('a1-family');
  const route = buildRoute({ completed: ['a1-hello', 'a1-countries', 'a1-family'] });
  assert.equal(route.current.id, a1[at + 1]);
  assert.equal(route.status['a1-months'], 'open');
  assert.equal(route.status[a1[at + 2]], 'locked');
  // Antes de A2 toca cerrar lo que quedó atrás.
  const pending = buildRoute({ completed: a1.filter((id) => id !== 'a1-months') });
  assert.equal(pending.current.id, 'a1-months');
  assert.equal(pending.level, 'A1');
});

test('el audio lee la frase completa y nunca una opción en español', () => {
  const [quiz] = lessonById('a1-hello').quiz;
  assert.equal(spokenAnswer(quiz), 'I am Ana.');
  assert.equal(isEnglish('número', 'nombre', 'niño'), false);
  assert.equal(isEnglish('goodbye', 'good night'), true);
  for (const lesson of LESSONS) {
    for (const item of lesson.quiz) assert.doesNotMatch(spokenAnswer(item).replace(/café|Bogotá|Medellín/g, ''), /[áéíóúñ¿¡_]/, `${lesson.id}: ${item.q}`);
  }
});

test('las historias y los temas de niños están completos', () => {
  assert.ok(STORIES.length >= 12);
  for (const story of STORIES) {
    assert.equal(story.pages.length, 6, story.id);
    assert.equal(story.quiz.length, 3, story.id);
    assert.ok(storyWords(story).length >= 6, story.id);
    for (const page of story.pages) {
      assert.ok(page.en && page.es && page.art, story.id);
      assert.doesNotMatch(page.en, /[[\]=']/, story.id);
      assert.ok(page.en.length <= 400, story.id);
    }
    for (const item of story.quiz) assert.equal(new Set(item.options).size, 3, story.id);
  }
  for (const topic of KIDS_TOPICS) {
    assert.equal(topic.items.length, 8, topic.id);
    for (const key of ['art', 'en', 'es']) assert.equal(new Set(topic.items.map((item) => item[key])).size, 8, `${topic.id} ${key}`);
  }
});

test('la respuesta de la llamada se lee aunque venga envuelta y no corrige solo puntuación', () => {
  const ok = parseCallReply('```json\n{"reply":"Nice! Where do you live?","reply_es":"¡Bien!","fix":{"wrong":"I have 25 years","right":"I am 25 years old","why":"La edad va con to be."}}\n```');
  assert.equal(ok.fix.right, 'I am 25 years old');
  assert.equal(parseCallReply('{"reply":"Hi","fix":{"wrong":"i am ana","right":"I am Ana."}}').fix, null);
  assert.equal(parseCallReply('Hello!'), null);
});

test('el micrófono une los trozos sin repetir palabras', async () => {
  const { joinSpeech } = await import('../src/pages/english/speechText.js');
  assert.equal(joinSpeech(['hello', 'hello how', 'hello how are you']), 'hello how are you');
  assert.equal(joinSpeech(['Hello.', 'how are you', 'my friend']), 'Hello. how are you my friend');
  assert.equal(joinSpeech(['', undefined, 'hi']), 'hi');
});

test('Lori corrige errores típicos y no toca las frases buenas del curso', async () => {
  const { correctEnglish, looksSpanish, loriTurn, loriScript } = await import('../src/core/loriTalk.js');
  const cases = { 'I have 25 years': 'I am 25 years old.', 'she have a dog': 'She has a dog.', 'I am agree': 'I agree.', 'I no speak english': "I don't speak english.", 'yesterday I go to the beach': 'Yesterday I went to the beach.', "he didn't went": "He didn't go.", 'I am student': 'I am a student.', 'I live here since 3 years': 'I have lived here for 3 years.' };
  for (const [wrong, right] of Object.entries(cases)) assert.equal(correctEnglish(wrong)?.right, right, wrong);
  for (const lesson of LESSONS) for (const word of lesson.vocab) assert.equal(correctEnglish(word.ex), null, word.ex);
  assert.equal(looksSpanish('hola yo soy ana'), true);
  assert.equal(looksSpanish('No, I am a student'), false);
  const history = [{ role: 'assistant', content: loriScript('meet')[0].q }];
  for (let i = 0; i < 40; i += 1) {
    const turn = loriTurn({ scene: 'meet', said: 'I like the sun', history });
    assert.match(turn.reply, /\?$|\.$/);
    assert.ok(turn.replyEs);
    assert.notEqual(turn.reply, history.at(-1).content);
    history.push({ role: 'user', content: 'I like the sun' }, { role: 'assistant', content: turn.reply });
  }
});

test('niños y retos: contenido completo', async () => {
  const { KIDS_TOPICS, KIDS_GAMES, LETTERS, SONGS, kidsActivityById } = await import('../src/core/englishKids.js');
  const { DRILLS } = await import('../src/core/englishDrills.js');
  for (const topic of KIDS_TOPICS) for (const item of topic.items) assert.ok(item.art && item.en && item.es && item.say && item.sayEs, `${topic.id} ${item.en}`);
  assert.equal(LETTERS.map((item) => item.letter).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.ok(SONGS.every((song) => song.lines.every((line) => line.length === 3)));
  assert.ok(KIDS_GAMES.every((game) => kidsActivityById(game.id)));
  for (const drill of DRILLS) for (const item of drill.items) assert.ok(Object.values(item).every(Boolean), JSON.stringify(item));
});

test('perfil: solo acepta avatares, colores y metas que existen', async () => {
  const { cleanProfile } = await import('../src/core/englishProfile.js');
  assert.deepEqual(cleanProfile({ name: '  <b>Ana</b> ', avatar: 'x', tone: 'y', goal: 7 }), { name: 'bAna/b', avatar: 'lori', tone: 'sky', goal: 30 });
  assert.deepEqual(cleanProfile({ name: 'Ana', avatar: 'luna', tone: 'ok', goal: 60 }), { name: 'Ana', avatar: 'luna', tone: 'ok', goal: 60 });
});

test('la lista de espera pide nombre, correo y WhatsApp, y ordena los datos', () => {
  const good = checkWaitlist({ name: '  Ana   Gómez ', email: ' ANA@Correo.com ', phone: '300 123 4567', country: 'CO' });
  assert.equal(good.ok, true);
  assert.deepEqual(good.values, { name: 'Ana Gómez', email: 'ana@correo.com', phone: '+573001234567' });
  assert.deepEqual(Object.keys(checkWaitlist({}).errors), ['name', 'email', 'phone']);
  assert.equal(cleanPhone('+57 300 123 4567'), '+573001234567');
  assert.equal(cleanPhone('573001234567'), '+573001234567');
  assert.equal(cleanPhone('55 1234 5678', 'MX'), '+525512345678');
  for (const bad of ['', '123', '6011234567', '30012345678', '+52 55 1234 5678']) assert.equal(cleanPhone(bad), '', bad);
  assert.equal(cleanPhone('3001234567', 'ZZ'), '');
});

test('sin cuenta, empezar en MatuEnglish lleva a la lista de espera', () => {
  assert.equal(appRegisterPath('matuenglish'), ENGLISH_WAITLIST);
  assert.equal(appRegisterPath('matutrade'), '/matutrade/registro');
});

test('los correos de MatuEnglish saludan por el nombre y no dejan colar mensajes', () => {
  assert.equal(mailName('  José Pérez '), 'José');
  for (const bad of ['', 'http://malo.com', '<b>Ana</b>', 'gana.dinero.ya', '12345']) assert.equal(mailName(bad), '', bad);
  for (const mail of [waitlistMail({ name: 'Ana Gómez' }), welcomeMail({ name: 'Ana Gómez' }), inviteMail({ name: 'Ana Gómez', email: 'ana@correo.com' }), codeMail({ name: 'Ana', code: '482913' })]) {
    assert.match(mail.html, /Ana/);
    assert.ok(!/localhost/.test(mail.html + mail.text));
    assert.ok(mail.html.includes(`cid:${mail.attachments[0].cid}`));
    assert.ok(existsSync(mail.attachments[0].path), mail.attachments[0].path);
    assert.ok(mail.html.length < 100_000, 'Gmail corta los correos largos');
  }
  const spam = waitlistMail({ name: 'http://malo.com entra' });
  assert.ok(!(spam.subject + spam.html + spam.text).includes('malo.com'));
  assert.match(codeMail({ code: '482913' }).subject, /^482913 /);
});

test('los dibujos salen de la librería, sin emojis', () => {
  const names = [
    ...KIDS_TOPICS.flatMap((topic) => [topic.cover, ...topic.items.map((item) => item.art)]),
    ...KIDS_GAMES.map((game) => game.cover), ...LETTERS.map((item) => item.art), ...COUNTABLE.map((item) => item.art),
    ...SONGS.flatMap((song) => [song.art, ...song.lines.map(([art]) => art)]),
    ...STORIES.flatMap((story) => [story.cover, ...story.pages.map((page) => page.art)]),
  ].flatMap((name) => name.split(' '));
  for (const name of names) {
    if (/^(i-(ask|talk|swap|sound|music|pencil|count)|n-[1-8]|color-[a-z]+|feel-[a-z]+|lori)$/.test(name)) continue;
    assert.match(name, /^[a-z-]+$/);
    assert.ok(existsSync(`public/english/art/${name}.svg`), name);
  }
});

test('la invitación lleva al registro con el mismo correo de la lista', () => {
  const mail = inviteMail({ name: 'Ana', email: ' Ana+uno@Correo.com ' });
  assert.match(mail.html, /\/matuenglish\/registro#correo=ana%2Buno%40correo\.com"/);
  assert.match(mail.html, />ana\+uno@correo\.com</);
  assert.ok(!inviteMail({ email: '<b>x</b>@a.co' }).html.includes('<b>x</b>'));
});

test('las invitaciones pendientes no se pierden si falla el correo', async () => {
  const rows = ['a', 'b', 'c'].map((id) => ({ id, name: 'Ana', email: `${id}@correo.com` }));
  const sent = [];
  const back = [];
  const claim = async () => rows;
  const giveBack = async (list) => back.push(...list.map((row) => row.id));
  assert.equal(await sendInvites({ claim, giveBack, sendMail: async ({ to }) => sent.push(to) }), 3);
  assert.deepEqual([sent.length, back], [3, []]);

  // Clave mala: devuelve la que falló y las que faltan, sin insistir con cada una.
  let tries = 0;
  await assert.rejects(sendInvites({ claim, giveBack, sendMail: async () => { tries += 1; if (tries === 2) throw new Error('535'); } }), /535/);
  assert.deepEqual([tries, back], [2, ['b', 'c']]);

  // Una dirección que no existe no detiene a las demás.
  const bad = Object.assign(new Error('no existe'), { code: 'EENVELOPE', command: 'RCPT TO', responseCode: 550 });
  assert.equal(await sendInvites({ claim, giveBack, sendMail: async ({ to }) => { if (to.startsWith('a')) throw bad; } }), 2);
});
