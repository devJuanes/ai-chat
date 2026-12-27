import { getDb, newId } from '../db.js';
import { lessonById } from '../../src/core/englishCurriculum.js';
import { LEVEL_IDS, PASS_RATIO, buildRoute, isVocabWord, placementResult, starsFor } from '../../src/core/englishRoute.js';
import { storyById } from '../../src/core/englishStories.js';
import { kidsActivityById } from '../../src/core/englishKids.js';
import { drillById } from '../../src/core/englishDrills.js';
import { cleanProfile } from '../../src/core/englishProfile.js';
import { bogotaDay, buildDashboard } from '../../src/core/englishDashboard.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function asList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean).slice(0, 2000);
  if (value && typeof value === 'object' && Array.isArray(value.__matu_list)) {
    return asList(value.__matu_list);
  }
  return [];
}

function normalize(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const completed = [...new Set(asList(src.completed))].filter((id) => lessonById(id));
  const weak = [...new Set(asList(src.weak).map((item) => item.toLowerCase()))].filter(isVocabWord).slice(0, 80);
  const history = Array.isArray(src.history) ? src.history.slice(0, 40) : [];
  const placed = Boolean(src.placed);
  const asLevel = (value) => (LEVEL_IDS.includes(value) ? value : 'A1');
  // Registros viejos: 'level' era el resultado de la prueba y saltaba niveles sin avisar.
  const testLevel = placed ? asLevel(src.testLevel || src.level) : 'A1';
  const startLevel = LEVEL_IDS.indexOf(asLevel(src.startLevel)) <= LEVEL_IDS.indexOf(testLevel)
    ? asLevel(src.startLevel)
    : 'A1';
  const rawOnboarding = src.onboarding && typeof src.onboarding === 'object' && !Array.isArray(src.onboarding)
    ? src.onboarding
    : null;
  const onboarding = {
    completed: rawOnboarding ? Boolean(rawOnboarding.completed) : Boolean(src.placed),
    purpose: String(rawOnboarding?.purpose || '').slice(0, 80),
    currentLevel: ['A1', 'A2', 'B1', 'B2', 'not-sure'].includes(rawOnboarding?.currentLevel)
      ? rawOnboarding.currentLevel
      : '',
    goals: Array.isArray(rawOnboarding?.goals)
      ? [...new Set(rawOnboarding.goals.map(String).filter(Boolean))].slice(0, 8)
      : [],
  };
  const scores = {};
  const activityResults = Array.isArray(src.activityResults)
    ? src.activityResults.filter((item) => item && typeof item === 'object').slice(0, 120).map((item) => ({
      lessonId: String(item.lessonId || ''),
      id: String(item.id || ''),
      type: String(item.type || ''),
      score: Math.max(0, Number(item.score) || 0),
      total: Math.max(1, Number(item.total) || 1),
      passed: Boolean(item.passed),
      at: String(item.at || ''),
    })).filter((item) => item.lessonId && lessonById(item.lessonId))
    : [];
  const rawScores = src.scores && typeof src.scores === 'object' && !Array.isArray(src.scores) ? src.scores : {};
  for (const [id, value] of Object.entries(rawScores)) {
    if (!lessonById(id) || !value || typeof value !== 'object') continue;
    const total = Math.max(1, Number(value.total) || lessonById(id).quiz.length);
    scores[id] = {
      best: Math.max(0, Math.min(total, Number(value.best) || 0)),
      total,
      attempts: Math.max(0, Number(value.attempts) || 0),
      passed: Boolean(value.passed),
      stars: Math.max(0, Math.min(3, Math.floor(Number(value.stars) || 0))),
    };
  }
  const starMap = (raw, exists) => Object.fromEntries(Object.entries(raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {})
    .filter(([id]) => exists(id)).map(([id, stars]) => [id, Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)))]));
  return {
    stories: starMap(src.stories, storyById),
    kids: starMap(src.kids, kidsActivityById),
    drills: starMap(src.drills, drillById),
    profile: cleanProfile(src.profile),
    level: buildRoute({ completed, startLevel }).level,
    startLevel,
    testLevel,
    xp: Math.max(0, Number(src.xp) || 0),
    streak: Math.max(0, Number(src.streak) || 0),
    bestStreak: Math.max(0, Number(src.bestStreak) || 0, Number(src.streak) || 0),
    today: { day: String(src.today?.day || '').slice(0, 10), xp: Math.max(0, Number(src.today?.xp) || 0) },
    lastDay: String(src.lastDay || '').slice(0, 10),
    placed,
    completed,
    weak,
    history,
    scores,
    activityResults,
    onboarding,
    referralRewarded: Boolean(src.referralRewarded),
  };
}

function parsePayload(value) {
  if (!value) return normalize({});
  if (typeof value === 'object') return normalize(value);
  try {
    return normalize(JSON.parse(String(value)));
  } catch {
    return normalize({});
  }
}

function storePayload(progress) {
  return JSON.stringify(normalize(progress));
}

async function rowOf(userId) {
  const { data, error } = await getDb()
    .from('matuenglish_progress')
    .select('id, payload')
    .eq('user_id', userId)
    .limit(1);
  // Leer mal no es "no hay progreso": seguir aquí sobrescribiría el avance real con uno vacío.
  if (error) throw fail('No pudimos leer tu progreso. Inténtalo de nuevo en unos segundos.', 503);
  return Array.isArray(data) ? data[0] || null : data || null;
}

async function readLessonScores(userId) {
  try {
    const { data, error } = await getDb()
      .from('matuenglish_lesson_scores')
      .select('lesson_id, best_score, quiz_total, attempts, passed, stars')
      .eq('user_id', userId)
      .limit(1000);
    if (error) return {};
    const rows = Array.isArray(data) ? data : data ? [data] : [];
    const scores = {};
    for (const row of rows) {
      if (!lessonById(row.lesson_id)) continue;
      scores[row.lesson_id] = {
        best: Number(row.best_score) || 0,
        total: Number(row.quiz_total) || lessonById(row.lesson_id).quiz.length,
        attempts: Number(row.attempts) || 0,
        passed: Boolean(row.passed),
        stars: Number(row.stars) || 0,
      };
    }
    return scores;
  } catch {
    return {};
  }
}

async function syncLessonScore(userId, lesson, scoreRow, lastScore) {
  if (!lesson || !scoreRow) return;
  try {
    const { data } = await getDb()
      .from('matuenglish_lesson_scores')
      .select('id')
      .eq('user_id', userId)
      .eq('lesson_id', lesson.id)
      .limit(1);
    const existing = Array.isArray(data) ? data[0] : data;
    const payload = {
      level: lesson.level,
      best_score: scoreRow.best,
      quiz_total: scoreRow.total,
      attempts: scoreRow.attempts,
      passed: Boolean(scoreRow.passed),
      last_score: lastScore,
      stars: scoreRow.stars || 0,
      updated_at: new Date().toISOString(),
    };
    if (existing?.id) {
      await getDb().from('matuenglish_lesson_scores').eq('id', existing.id).eq('user_id', userId).update(payload);
      return;
    }
    await getDb().from('matuenglish_lesson_scores').insert({
      id: newId(),
      user_id: userId,
      lesson_id: lesson.id,
      ...payload,
    });
  } catch (err) {
    console.warn('[matuenglish] score', err?.message || err);
  }
}

async function syncAchievements(userId, progress) {
  const earned = buildDashboard(progress).achievements.filter((item) => item.done);
  if (!earned.length) return;
  try {
    const { data, error } = await getDb()
      .from('matuenglish_achievements')
      .select('achievement_id')
      .eq('user_id', userId)
      .limit(50);
    if (error) throw new Error(error.message);
    const saved = new Set((Array.isArray(data) ? data : data ? [data] : []).map((row) => row.achievement_id));
    for (const item of earned) {
      if (saved.has(item.id)) continue;
      await getDb().from('matuenglish_achievements').insert({
        id: newId(),
        user_id: userId,
        achievement_id: item.id,
        earned_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.warn('[matuenglish] achievement', err?.message || err);
  }
}

export async function getProgress(userId) {
  const row = await rowOf(userId);
  const stored = row ? parsePayload(row.payload) : normalize({});
  const tableScores = await readLessonScores(userId);
  return {
    ...stored,
    scores: { ...tableScores, ...(stored.scores || {}) },
    persisted: Boolean(row),
  };
}

async function saveProgress(userId, progress) {
  const payload = storePayload(progress);
  const existing = await rowOf(userId);
  if (existing?.id) {
    const { error } = await getDb()
      .from('matuenglish_progress')
      .eq('id', existing.id)
      .eq('user_id', userId)
      .update({ payload, updated_at: new Date().toISOString() });
    if (error) throw fail(error.message || 'No se pudo guardar el progreso', 500);
    const saved = normalize(progress);
    await syncAchievements(userId, saved);
    return saved;
  }
  const { error } = await getDb().from('matuenglish_progress').insert({
    id: newId(),
    user_id: userId,
    payload,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (error) throw fail(error.message || 'No se pudo crear el progreso', 500);
  const saved = normalize(progress);
  await syncAchievements(userId, saved);
  return saved;
}

function touchStreak(progress) {
  const today = bogotaDay();
  if (progress.lastDay === today) return progress;
  const yesterday = bogotaDay(new Date(Date.now() - 86400000));
  const streak = progress.lastDay === yesterday ? progress.streak + 1 : 1;
  return { ...progress, lastDay: today, streak, bestStreak: Math.max(progress.bestStreak || 0, streak) };
}

/** Suma puntos al total y al día, y deja marcada la racha. */
function reward(progress, points) {
  const day = bogotaDay();
  const xp = progress.today?.day === day ? progress.today.xp : 0;
  return touchStreak({ ...progress, xp: progress.xp + points, today: { day, xp: xp + points } });
}

const locks = new Map();

/** Una escritura a la vez por estudiante: el progreso se lee, se cambia y se guarda completo. */
function withLock(userId, job) {
  const key = String(userId);
  const next = (locks.get(key) || Promise.resolve()).then(job, job).finally(() => {
    if (locks.get(key) === next) locks.delete(key);
  });
  locks.set(key, next);
  return next;
}

export function savePlacement(userId, body) {
  return withLock(userId, async () => {
    const answers = Array.isArray(body?.answers) ? body.answers.map(String) : [];
    if (!answers.length) throw fail('El resultado de la prueba no es válido.');
    const current = await getProgress(userId);
    const { level, score, total } = placementResult(answers);
    const preferences = body?.preferences && typeof body.preferences === 'object' ? body.preferences : {};
    return saveProgress(userId, {
      ...reward(current, 20),
      placed: true,
      testLevel: level,
      // La prueba solo recomienda: saltar niveles lo decide el estudiante (saveStart).
      startLevel: 'A1',
      onboarding: {
        completed: true,
        purpose: preferences.purpose,
        currentLevel: preferences.currentLevel,
        goals: preferences.goals,
      },
      history: [{ at: new Date().toISOString(), kind: 'placement', level, score, total }, ...current.history],
    });
  });
}

export function saveStart(userId, body) {
  return withLock(userId, async () => {
    const level = String(body?.level || '');
    const current = await getProgress(userId);
    if (!LEVEL_IDS.includes(level) || LEVEL_IDS.indexOf(level) > LEVEL_IDS.indexOf(current.testLevel)) {
      throw fail('Para empezar en ese nivel primero tienes que aprobarlo en la prueba.');
    }
    return saveProgress(userId, { ...current, startLevel: level });
  });
}

export function completeLesson(userId, body) {
  return withLock(userId, () => closeLesson(userId, body));
}

async function closeLesson(userId, body) {
  const lesson = lessonById(String(body?.lessonId || ''));
  if (!lesson) throw fail('Esa lección no existe.');
  const score = Number(body?.score);
  const total = lesson.quiz.length;
  if (!(score >= 0) || score > total) throw fail('El resultado de la lección no es válido.');
  const current = await getProgress(userId);
  if (buildRoute(current).status[lesson.id] === 'locked') {
    throw fail(`Primero cierra "${buildRoute(current).current?.title}".`, 403);
  }
  const passed = score / total >= PASS_RATIO;
  const completed = passed && !current.completed.includes(lesson.id)
    ? [...current.completed, lesson.id]
    : current.completed;
  const missed = Array.isArray(body?.missed) ? body.missed.map(String).slice(0, 12) : [];
  const completedActivities = Array.isArray(body?.activities)
    ? body.activities.slice(0, 20).map((item) => ({
      lessonId: lesson.id,
      id: String(item?.id || ''),
      type: String(item?.type || ''),
      score: Math.max(0, Number(item?.score) || 0),
      total: Math.max(1, Number(item?.total) || 1),
      passed: Boolean(item?.passed),
      at: new Date().toISOString(),
    })).filter((item) => item.id)
    : [];
  const previousActivities = (current.activityResults || []).filter((item) =>
    !(item.lessonId === lesson.id && completedActivities.some((next) => next.id === item.id))
  );
  const weak = [...new Set([...(passed ? current.weak.filter((item) => !missed.includes(item)) : current.weak), ...missed])].slice(0, 80);
  const prevScore = current.scores?.[lesson.id];
  const stars = starsFor({ score, total, activities: completedActivities });
  const scores = {
    ...(current.scores || {}),
    [lesson.id]: {
      best: Math.max(prevScore?.best || 0, score),
      total,
      attempts: (prevScore?.attempts || 0) + 1,
      passed: Boolean(prevScore?.passed) || passed,
      stars: Math.max(prevScore?.stars || 0, stars),
    },
  };
  const next = {
    ...reward(current, passed ? 15 : 5),
    completed,
    weak,
    scores,
    activityResults: [...completedActivities, ...previousActivities].slice(0, 120),
    history: [
      ...completedActivities.map((item) => ({ at: item.at, kind: 'activity', lessonId: lesson.id, activityId: item.id, type: item.type, score: item.score, total: item.total, passed: item.passed })),
      { at: new Date().toISOString(), kind: 'lesson', lessonId: lesson.id, score, total, passed },
      ...current.history,
    ].slice(0, 40),
  };
  const saved = await saveProgress(userId, next);
  await syncLessonScore(userId, lesson, saved.scores?.[lesson.id], score);
  await logXp(userId, 'lesson', lesson.id, passed ? 15 : 5);
  return { ...saved, passed, stars };
}

/** Ronda de práctica: [{ word, known }]. */
export function savePractice(userId, body) {
  return withLock(userId, async () => {
    const results = (Array.isArray(body?.results) ? body.results : []).slice(0, 20)
      .map((item) => ({ word: String(item?.word || '').trim().toLowerCase(), known: item?.known === true }))
      .filter((item) => isVocabWord(item.word));
    if (!results.length) throw fail('La ronda no tiene palabras válidas.');
    const current = await getProgress(userId);
    const weak = new Set(current.weak);
    for (const { word, known } of results) {
      if (known) weak.delete(word);
      else weak.add(word);
    }
    const score = results.filter((item) => item.known).length;
    await logXp(userId, 'practice', String(body?.mode || '').slice(0, 20), 5 + score);
    return saveProgress(userId, {
      ...reward(current, 5 + score),
      weak: [...weak],
      history: [
        { at: new Date().toISOString(), kind: 'practice', mode: String(body?.mode || '').slice(0, 20), score, total: results.length },
        ...current.history,
      ],
    });
  });
}

/** Puntos por actividad y día: con esta tabla se arma después el ranking semanal. */
async function logXp(userId, kind, refId, xp) {
  try {
    const { error } = await getDb().from('matuenglish_xp_log').insert({
      id: newId(), user_id: userId, course_id: 'english', kind, ref_id: refId, xp, day: bogotaDay(), created_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.warn('[matuenglish] xp', err?.message || err);
  }
}

const EXTRAS = { kids: ['kids', kidsActivityById], story: ['stories', storyById], drill: ['drills', drillById] };

/** Historia, juego de niños o reto de práctica: guarda la mejor marca de estrellas. */
export function saveExtra(userId, body) {
  return withLock(userId, async () => {
    const kind = Object.hasOwn(EXTRAS, String(body?.kind)) ? body.kind : '';
    const id = String(body?.id || '');
    const stars = Math.floor(Number(body?.stars));
    if (!kind || !EXTRAS[kind][1](id)) throw fail('Esa actividad no existe.');
    if (!(stars >= 1 && stars <= 3)) throw fail('El resultado no es válido.');
    const current = await getProgress(userId);
    const [field] = EXTRAS[kind];
    const xp = current[field][id] ? 5 : 10;
    const saved = await saveProgress(userId, {
      ...reward(current, xp),
      [field]: { ...current[field], [id]: Math.max(current[field][id] || 0, stars) },
      history: [{ at: new Date().toISOString(), kind, id, stars }, ...current.history],
    });
    await logXp(userId, kind, id, xp);
    return { ...saved, earned: xp };
  });
}

/** Llamada terminada: cuenta para la racha si el estudiante habló de verdad. */
export function saveCall(userId, body) {
  return withLock(userId, async () => {
    const turns = Math.floor(Number(body?.turns));
    if (!(turns >= 2)) throw fail('La llamada fue muy corta para sumar puntos.');
    const xp = Math.min(20, 5 + turns);
    const current = await getProgress(userId);
    const saved = await saveProgress(userId, {
      ...reward(current, xp),
      history: [{ at: new Date().toISOString(), kind: 'call', scene: String(body?.scene || '').slice(0, 30), turns }, ...current.history],
    });
    await logXp(userId, 'call', String(body?.scene || '').slice(0, 30), xp);
    return { ...saved, earned: xp };
  });
}

export function saveProfile(userId, body) {
  return withLock(userId, async () => {
    const current = await getProgress(userId);
    return saveProgress(userId, { ...current, profile: cleanProfile({ ...current.profile, ...body }) });
  });
}

const CHAT_DAILY = 10;

/** Cada mensaje del chat suma 2 puntos, hasta 10 mensajes por día. */
export function rewardChat(userId) {
  return withLock(userId, async () => {
    const current = await getProgress(userId);
    const { data, error } = await getDb().from('matuenglish_xp_log').select('id')
      .eq('user_id', userId).eq('kind', 'chat').eq('day', bogotaDay()).limit(CHAT_DAILY);
    if (error || (Array.isArray(data) && data.length >= CHAT_DAILY)) return current;
    const saved = await saveProgress(userId, reward(current, 2));
    await logXp(userId, 'chat', '', 2);
    return saved;
  });
}

/** Puntos de la recompensa por invitar a 7 amigos. Solo se suma una vez. */
export function rewardReferral(userId, points) {
  return withLock(userId, async () => {
    const current = await getProgress(userId);
    if (current.referralRewarded) return current;
    const xp = Math.max(0, Math.floor(Number(points) || 0));
    const saved = await saveProgress(userId, {
      ...reward(current, xp),
      referralRewarded: true,
      history: [{ at: new Date().toISOString(), kind: 'referral', xp }, ...current.history],
    });
    await logXp(userId, 'referral', 'friends', xp);
    return saved;
  });
}

export async function exportProgress(userId) {
  const { readChat } = await import('./chat.js');
  return { product: 'MatuEnglish', exportedAt: new Date().toISOString(), progress: await getProgress(userId), chat: await readChat(userId) };
}

export async function deleteProgress(userId) {
  const existing = await rowOf(userId);
  if (existing?.id) {
    const { error } = await getDb().from('matuenglish_progress').eq('id', existing.id).eq('user_id', userId).delete();
    if (error) throw fail(error.message || 'No se pudo borrar el progreso', 500);
  }
  try {
    await getDb().from('matuenglish_lesson_scores').eq('user_id', userId).delete();
    await getDb().from('matuenglish_achievements').eq('user_id', userId).delete();
    await getDb().from('matuenglish_xp_log').eq('user_id', userId).delete();
    await getDb().from('matuenglish_chat_messages').eq('user_id', userId).delete();
    await getDb().from('matuenglish_feature_votes').eq('user_id', userId).delete();
    await getDb().from('matuenglish_referral_codes').eq('user_id', userId).delete();
    await getDb().from('matuenglish_referrals').eq('referrer_id', userId).delete();
    await getDb().from('matuenglish_referrals').eq('referred_id', userId).delete();
  } catch (err) {
    console.warn('[matuenglish] delete extra', err?.message || err);
  }
  return { ok: true };
}
