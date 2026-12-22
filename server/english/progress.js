import { getDb, newId } from '../db.js';
import { lessonById } from '../../src/core/englishCurriculum.js';
import { LEVEL_IDS, PASS_RATIO, buildRoute, isVocabWord, lessonBefore, placementResult } from '../../src/core/englishRoute.js';
import { bogotaDay, buildDashboard } from '../../src/core/englishDashboard.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function asList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean).slice(0, 200);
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
    };
  }
  return {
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
      .select('lesson_id, best_score, quiz_total, attempts, passed')
      .eq('user_id', userId)
      .limit(80);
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
    throw fail(`Primero cierra "${lessonBefore(lesson.id)?.title}".`, 403);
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
  const scores = {
    ...(current.scores || {}),
    [lesson.id]: {
      best: Math.max(prevScore?.best || 0, score),
      total,
      attempts: (prevScore?.attempts || 0) + 1,
      passed: Boolean(prevScore?.passed) || passed,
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
  return { ...saved, passed };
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

export async function exportProgress(userId) {
  return { product: 'MatuEnglish', exportedAt: new Date().toISOString(), progress: await getProgress(userId) };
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
  } catch (err) {
    console.warn('[matuenglish] delete extra', err?.message || err);
  }
  return { ok: true };
}
