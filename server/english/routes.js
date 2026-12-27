import {
  completeLesson,
  deleteProgress,
  exportProgress,
  getProgress,
  saveCall,
  saveExtra,
  saveProfile,
  savePlacement,
  savePractice,
  saveStart,
} from './progress.js';
import { /* askEnglishAi, */ callTurn } from './call.js';
import { clearChat, readChat, sendChat } from './chat.js';
import { getFeatureVotes, saveFeatureVote } from './featureVotes.js';
import { getReferralStatus, peekReferral } from './referrals.js';
import { englishVoice } from './voice.js';

function fail(res, err, fallback) {
  const status = err?.status || 500;
  res.status(status).json({ error: { message: err?.message || fallback } });
}

export function registerEnglishRoutes(app, { authMiddleware, ensureWorkspace }) {
  const authed = (handler) => [
    authMiddleware(true),
    async (req, res) => {
      try {
        const { profile } = await ensureWorkspace(req.user);
        await handler(req, res, profile);
      } catch (err) {
        fail(res, err, 'No se pudo completar la operación');
      }
    },
  ];

  app.get('/api/matuenglish/progress', ...authed(async (_req, res, profile) => {
    const progress = await getProgress(profile.id);
    let referral = { friends: 0, goal: 7, verified: false, left: 7, code: '' };
    try {
      const status = await getReferralStatus(profile.id);
      referral = { friends: status.friends, goal: status.goal, verified: status.verified, left: status.left, code: status.code };
    } catch (err) {
      console.warn('[matuenglish] referral status', err?.message || err);
    }
    res.json({ ...progress, referral });
  }));
  app.post('/api/matuenglish/placement', ...authed(async (req, res, profile) => {
    res.json(await savePlacement(profile.id, req.body || {}));
  }));
  app.post('/api/matuenglish/lesson', ...authed(async (req, res, profile) => {
    res.json(await completeLesson(profile.id, req.body || {}));
  }));
  app.post('/api/matuenglish/start', ...authed(async (req, res, profile) => {
    res.json(await saveStart(profile.id, req.body || {}));
  }));
  app.post('/api/matuenglish/practice', ...authed(async (req, res, profile) => {
    res.json(await savePractice(profile.id, req.body || {}));
  }));
  app.post('/api/matuenglish/extra', ...authed(async (req, res, profile) => {
    res.json(await saveExtra(profile.id, req.body || {}));
  }));
  app.get('/api/matuenglish/voice', ...authed(async (req, res, profile) => {
    const audio = await englishVoice(profile.id, req.query);
    res.set({ 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=31536000, immutable' }).send(audio);
  }));
  app.post('/api/matuenglish/call', ...authed(async (req, res, profile) => {
    const { level } = await getProgress(profile.id);
    res.json(await callTurn({ level, name: String(req.user?.name || '').split(/\s+/)[0], body: req.body || {} }));
  }));
  app.post('/api/matuenglish/call/end', ...authed(async (req, res, profile) => {
    res.json(await saveCall(profile.id, req.body || {}));
  }));
  app.get('/api/matuenglish/chat', ...authed(async (_req, res, profile) => {
    res.json({ messages: await readChat(profile.id) });
  }));
  app.post('/api/matuenglish/chat', ...authed(async (req, res, profile) => {
    res.json(await sendChat({ userId: profile.id, name: String(req.user?.name || '').split(/\s+/)[0], body: req.body || {} }));
  }));
  app.post('/api/matuenglish/chat/clear', ...authed(async (_req, res, profile) => {
    res.json(await clearChat(profile.id));
  }));
  app.post('/api/matuenglish/profile', ...authed(async (req, res, profile) => {
    res.json(await saveProfile(profile.id, req.body || {}));
  }));
  app.get('/api/matuenglish/feature-vote', ...authed(async (_req, res, profile) => {
    res.json(await getFeatureVotes(profile.id));
  }));
  app.post('/api/matuenglish/feature-vote', ...authed(async (req, res, profile) => {
    res.json(await saveFeatureVote(profile.id, req.body || {}));
  }));
  app.get('/api/matuenglish/referrals', ...authed(async (_req, res, profile) => {
    res.json(await getReferralStatus(profile.id));
  }));
  app.get('/api/matuenglish/referrals/check', async (req, res) => {
    try {
      res.json(await peekReferral(req.query?.code));
    } catch (err) {
      fail(res, err, 'No pudimos revisar esa invitación');
    }
  });
  app.get('/api/matuenglish/export', ...authed(async (_req, res, profile) => {
    res.json(await exportProgress(profile.id));
  }));
  app.post('/api/matuenglish/delete', ...authed(async (_req, res, profile) => {
    res.json(await deleteProgress(profile.id));
  }));
  /* Tutor de gramática deshabilitado por ahora
  app.post('/api/matuenglish/tutor', ...authed(async (req, res, profile) => {
    const message = String(req.body?.message || '').trim().slice(0, 1200);
    if (!message) {
      res.status(400).json({ error: { message: 'Escribe una frase o una pregunta.' } });
      return;
    }
    const progress = await getProgress(profile.id);
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const onboarding = progress.onboarding || {};
    const preferences = [
      onboarding.purpose ? `El estudiante quiere usar el inglés principalmente para ${onboarding.purpose}.` : '',
      onboarding.goals?.length ? `Sus objetivos son: ${onboarding.goals.join(', ')}.` : '',
    ].filter(Boolean).join(' ');
    const system = [
      'Eres el tutor de MatuEnglish, una app de Matubyte para hispanohablantes que aprenden inglés.',
      `El nivel actual del estudiante es ${progress.level || 'A1'}.`,
      preferences,
      'Responde en español claro de Colombia, con ejemplos en inglés.',
      'Corrige la frase si el estudiante escribió en inglés: muestra la versión mejor y explica el error en una o dos frases.',
      'No inventes certificados oficiales ni prometas fluidez en un plazo.',
      'Si piden una práctica, da una frase corta para repetir en voz alta.',
      'Sé breve: máximo 120 palabras.',
    ].join(' ');
    const messages = [
      ...history
        .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && item.content)
        .map((item) => ({ role: item.role, content: String(item.content).slice(0, 800) })),
      { role: 'user', content: message },
    ];
    const text = await askEnglishAi({ system, messages, maxTokens: 400 });
    res.json({ reply: String(text || '').trim() || 'No pude responder ahora. Intenta de nuevo.' });
  }));
  */
}
