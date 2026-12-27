import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { config } from './config.js';
import {
  authMiddleware,
  ensureWorkspace,
  checkUsage,
  bumpUsage,
  getPlanForOrg,
  verifyAccessToken,
} from './auth.js';
import { matudbLogin, matudbRecover } from './matudb-auth.js';
import { APP_NAMES, appAccessGate, ensureAppsSchema, parseAppId } from './apps.js';
import { ensureEmailSchema, registerEmailRoutes, sendAppMail } from './email-verify.js';
import { ensureLiveSupportSchema, registerLiveSupportRoutes } from './live-support.js';
import { registerEduRoutes } from './edu/routes.js';
import { registerMagrookFlowRoutes } from './magrook/flows.js';
import { registerMatuTradeRoutes, startMatuTradeWorkers } from './matutrade/routes.js';
import { ensureMatuTradeSchema } from './matutrade/schema.js';
import { pageHtml, sitemapXml } from './seo.js';
import { registerEnglishRoutes } from './english/routes.js';
import { ensureEnglishSchema } from './english/schema.js';
import { createSession, ensureSessionSchema, revokeSessionToken } from './sessions.js';
import { startInvites } from './english/invites.js';
import { registerWaitlistRoutes } from './english/waitlist.js';
import { registerMatiendaRoutes, registerPublicStoreRoutes } from './matienda/routes.js';
import { rememberGate } from './matienda/gate.js';
import { ensureMatiendaSchema } from './matienda/schema.js';
import { buildTradeChatContext } from './matutrade/context.js';
import { ensureEduSchema } from './edu/schema.js';
import { startEduPulse } from './edu/hub.js';
import { getDb, newId } from './db.js';
import {
  listPublicModels,
  loadSystemPrompt,
  getModel,
  isModelAllowed,
} from './models.js';
import {
  streamUpstreamChat,
  parseSseStream,
  estimateTokens,
  stripThinkTags,
} from './upstream.js';
import { registerExtraRoutes, loadProjectContext, generateChatTitle } from './extras.js';
import { buildTemplatePromptBlock } from './templates.js';
import {
  isImageGenerationRequest,
  extractImagePrompt,
  extractAspectRatio,
  generateAndStoreImage,
  formatImageAssistantMessage,
  registerGeneratedImageRoutes,
} from './image-gen.js';
import { registerMetaRoutes, metaConfigured } from './meta/index.js';
import { startSportsScheduler } from './sports/scheduler.js';
import { buildSportsChatContext } from './sports/context.js';
import {
  buildSportsCardFence,
  generateCardForecast,
  listBoardMatches,
  loadSlateCards,
} from './sports/slate.js';
import { zonedParts } from './sports/time.js';

const app = express();
app.use(cors({ origin: true, credentials: true }));
const captureRawBody = (req, _res, buf) => {
  if (req.originalUrl?.startsWith('/api/meta/webhook') || req.originalUrl?.startsWith('/api/matienda/public/landapay')) {
    req.rawBody = buf;
  }
};
const jsonSmall = express.json({ limit: '4mb', verify: captureRawBody });
const jsonCertMail = express.json({ limit: '12mb', verify: captureRawBody });
app.use((req, res, next) => {
  if (req.originalUrl?.includes('/certificate/email')) return jsonCertMail(req, res, next);
  return jsonSmall(req, res, next);
});

const skipTradeGate = (path) =>
  path.startsWith('/api/matutrade/public') ||
  path.startsWith('/api/matutrade/sitemap') ||
  path.startsWith('/api/matutrade/tower') ||
  path.startsWith('/api/matutrade/billing/wompi');
const skipEduGate = (path) =>
  path.startsWith('/api/edu/public') ||
  path.startsWith('/api/edu/certificates/verify') ||
  path.startsWith('/api/edu/coins/wompi');
const skipMagrookGate = (path) => path.startsWith('/api/mg/hook/');
const skipEnglishGate = (path) => path.startsWith('/api/matuenglish/referrals/check');

// Públicas: van antes del control de acceso.
registerWaitlistRoutes(app, { sendMail: sendAppMail });
registerPublicStoreRoutes(app);
app.use('/api/matienda', rememberGate(appAccessGate('matienda', { authMiddleware, ensureWorkspace })));
app.use('/api/matuenglish', appAccessGate('matuenglish', { authMiddleware, ensureWorkspace, skip: skipEnglishGate }));
app.use('/api/matutrade', appAccessGate('matutrade', { authMiddleware, ensureWorkspace, skip: skipTradeGate }));
app.use('/api/edu', appAccessGate('edu', { authMiddleware, ensureWorkspace, skip: skipEduGate }));
app.use('/api/mg', appAccessGate('magrook', { authMiddleware, ensureWorkspace, skip: skipMagrookGate }));
app.use('/api/sports', appAccessGate('magrook', { authMiddleware, ensureWorkspace }));

app.get('/api/sports/slate', authMiddleware(true), async (req, res) => {
  try {
    const asked = String(req.query.date || '').slice(0, 10);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : zonedParts().date;
    const cards = await loadSlateCards(date, { limit: 24 });
    res.json({ date, cards });
  } catch (err) {
    res.status(500).json({
      error: { message: err?.message || 'No se pudieron leer los pronósticos' },
    });
  }
});

app.get('/api/sports/board', authMiddleware(true), async (req, res) => {
  try {
    const asked = String(req.query.date || '').slice(0, 10);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : zonedParts().date;
    const sport = String(req.query.sport || '');
    const q = String(req.query.q || '');
    const matches = await listBoardMatches({ date, sport, q });
    res.json({ date, matches });
  } catch (err) {
    res.status(500).json({
      error: { message: err?.message || 'No se pudieron leer los partidos' },
    });
  }
});

app.post('/api/sports/forecast', authMiddleware(true), async (req, res) => {
  const fixtureId = String(req.body?.fixtureId || '');
  if (!/^[0-9a-f-]{36}$/i.test(fixtureId)) {
    return res.status(400).json({ error: { message: 'Partido inválido' } });
  }
  try {
    const card = await generateCardForecast(fixtureId);
    res.json({ card });
  } catch (err) {
    res.status(500).json({
      error: { message: err?.message || 'No se pudo generar el pronóstico' },
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    company: config.companyName,
    projectId: config.matudb.projectId,
    upstreamConfigured: Boolean(config.upstream.apiKey),
    upstreamModel: config.upstream.model,
    imageModel: config.upstream.imageModel,
    metaConfigured: metaConfigured(),
  });
});

registerExtraRoutes(app);
registerGeneratedImageRoutes(app);
registerMetaRoutes(app, { authMiddleware, ensureWorkspace });

registerEmailRoutes(app, { authMiddleware, ensureWorkspace, verifyAccessToken });
registerLiveSupportRoutes(app, { authMiddleware, ensureWorkspace });
registerEduRoutes(app, { authMiddleware, ensureWorkspace });
registerMagrookFlowRoutes(app, { authMiddleware, ensureWorkspace });
registerMatuTradeRoutes(app, { authMiddleware, ensureWorkspace });
registerEnglishRoutes(app, { authMiddleware, ensureWorkspace });
registerMatiendaRoutes(app, { sendMail: sendAppMail });

app.post('/api/auth/register', (_req, res) => {
  res.status(400).json({
    error: {
      message:
        'Confirma el código que enviamos a tu correo para crear la cuenta.',
    },
  });
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');
    const want = parseAppId(req.body?.app || 'matu');

    if (!email || !password) {
      return res.status(400).json({
        error: { message: 'Email y contraseña son requeridos' },
      });
    }

    let user;
    let token;
    try {
      ({ user, token } = await matudbLogin({ email, password }));
    } catch (err) {
      return res.status(401).json({
        error: {
          message:
            err.message ||
            'Correo o contraseña incorrectos. Si no tienes cuenta, regístrate.',
        },
      });
    }

    if (!token || !user?.id || !user?.email) {
      return res.status(401).json({
        error: { message: 'Correo o contraseña incorrectos' },
      });
    }

    const verified = await verifyAccessToken(token);
    if (!verified?.id) {
      return res.status(401).json({
        error: { message: 'Sesión inválida tras el login' },
      });
    }

    if (user.name) verified.name = user.name;
    const { profile } = await ensureWorkspace(verified);
    if (!profile?.id) {
      return res.status(500).json({
        error: { message: 'No se pudo preparar tu espacio de trabajo' },
      });
    }

    // Existing Matubyte accounts belong to the central ecosystem and may enter
    // connected apps; app membership is applied during registration/grants.
    const apps = Array.isArray(profile.apps) ? profile.apps : [];
    const sessionUser = {
      id: profile.id,
      email: profile.email,
      name: profile.display_name || user.name || verified.name,
    };
    const persistent = await createSession(sessionUser);

    return res.json({
      token: persistent?.token || token,
      expiresAt: persistent?.expiresAt || null,
      apps,
      user: sessionUser,
    });
  } catch (err) {
    return res.status(401).json({
      error: {
        message: err.message || 'Correo o contraseña incorrectos',
      },
    });
  }
});

const recoverHits = new Map();

/** Correo de recuperación. Siempre responde ok para no revelar si la cuenta existe. */
app.post('/api/auth/recover', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: { message: 'El correo no es válido' } });
  }
  const now = Date.now();
  for (const [key, hits] of recoverHits) {
    if (hits.every((at) => now - at > 900000)) recoverHits.delete(key);
  }
  const recent = (recoverHits.get(email) || []).filter((at) => now - at <= 900000);
  if (recent.length >= 3) {
    return res.status(429).json({ error: { message: 'Ya te enviamos varios enlaces. Espera unos minutos.' } });
  }
  recoverHits.set(email, [...recent, now]);
  try {
    const { status } = await matudbRecover(email);
    if (status >= 500) throw new Error('recover');
    return res.json({ ok: true });
  } catch {
    return res.status(503).json({ error: { message: 'No pudimos enviar el enlace. Inténtalo de nuevo.' } });
  }
});

app.post('/api/auth/activate', async (req, res) => {
  try {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');
    const want = parseAppId(req.body?.app || '');
    if (!email || !password || !req.body?.app) {
      return res.status(400).json({
        error: { message: 'Correo, contraseña y aplicación son requeridos' },
      });
    }

    let user;
    let token;
    try {
      ({ user, token } = await matudbLogin({ email, password }));
    } catch (err) {
      return res.status(401).json({
        error: { message: err.message || 'Correo o contraseña incorrectos' },
      });
    }
    if (!token || !user?.id) {
      return res.status(401).json({
        error: { message: 'Correo o contraseña incorrectos' },
      });
    }
    const verified = await verifyAccessToken(token);
    if (!verified?.id) {
      return res.status(401).json({
        error: { message: 'Sesión inválida tras activar la aplicación' },
      });
    }
    if (user.name) verified.name = user.name;
    const { profile } = await ensureWorkspace(verified, { app: want, grant: true });
    const apps = Array.isArray(profile.apps) ? profile.apps : [want];
    const sessionUser = {
      id: profile.id,
      email: profile.email,
      name: profile.display_name || user.name || verified.name,
    };
    const persistent = await createSession(sessionUser);
    return res.json({
      token: persistent?.token || token,
      expiresAt: persistent?.expiresAt || null,
      apps,
      user: sessionUser,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: { message: err.message || 'No se pudo activar la aplicación' },
    });
  }
});

/** Cambia una sesión JWT heredada por una sesión persistente sin pedir login otra vez. */
app.post('/api/auth/session', authMiddleware(true), async (req, res) => {
  try {
    const { profile } = await ensureWorkspace(req.user);
    const sessionUser = {
      id: profile.id,
      email: profile.email,
      name: profile.display_name || req.user.name,
    };
    const persistent = await createSession(sessionUser);
    if (!persistent) {
      return res.status(503).json({ error: { message: 'No pudimos renovar la sesión' } });
    }
    return res.json({
      token: persistent.token,
      expiresAt: persistent.expiresAt,
      user: sessionUser,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: { message: err.message || 'No pudimos renovar la sesión' },
    });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (token) await revokeSessionToken(token);
  return res.json({ ok: true });
});

app.get('/api/models', authMiddleware(false), async (req, res) => {
  let planId = 'free';
  let modelsAllowed = '';
  if (req.user) {
    try {
      const { org } = await ensureWorkspace(req.user);
      const plan = await getPlanForOrg(org);
      planId = plan.id;
      modelsAllowed = plan.models_allowed || '';
    } catch {
      /* use free */
    }
  }
  res.json({
    models: listPublicModels(planId, modelsAllowed),
    sizorOnly: false,
  });
});

app.get('/api/conversations', authMiddleware(true), async (req, res) => {
  try {
    const { profile } = await ensureWorkspace(req.user);
    const db = getDb();
    const archived = req.query.archived === '1';
    const projectId = req.query.project_id || null;

    let q = db
      .from('conversations')
      .select(
        'id, title, preview, model_id, project_id, pinned_at, share_token, archived_at, updated_at, created_at'
      )
      .eq('user_id', profile.id)
      .eq('source', 'app')
      .order('updated_at', { ascending: false })
      .limit(100);

    if (archived) {
      // MatuDB may not support "not null" easily — filter in JS
    } else {
      q = q.is('archived_at', null);
    }
    if (projectId) q = q.eq('project_id', projectId);

    const { data, error } = await q;
    if (error) throw new Error(error.message);

    let list = data || [];
    if (archived) {
      list = list.filter((c) => c.archived_at);
    }
    // Fijados primero
    list.sort((a, b) => {
      const ap = a.pinned_at ? 1 : 0;
      const bp = b.pinned_at ? 1 : 0;
      if (ap !== bp) return bp - ap;
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

    res.json({ conversations: list });
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

app.get(
  '/api/conversations/:id',
  authMiddleware(true),
  async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      const { data: conversation, error } = await db
        .from('conversations')
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', profile.id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!conversation) {
        return res.status(404).json({ error: { message: 'No encontrado' } });
      }
      // Meta / canal chats viven en Inbox + Tablero, no en el historial de IA
      if (conversation.source && conversation.source !== 'app') {
        return res.status(404).json({
          error: {
            message:
              'Este chat es de un canal (WhatsApp / Instagram / Messenger). Ábrelo en Inbox.',
          },
        });
      }
      const { data: messages, error: msgErr } = await db
        .from('messages')
        .select('id, role, content, model_id, created_at')
        .eq('conversation_id', conversation.id)
        .order('created_at', { ascending: true });
      if (msgErr) throw new Error(msgErr.message);
      res.json({ conversation, messages: messages || [] });
    } catch (err) {
      res.status(500).json({ error: { message: err.message } });
    }
  }
);

app.post('/api/conversations', authMiddleware(true), async (req, res) => {
  try {
    const { profile, org } = await ensureWorkspace(req.user);
    const plan = await getPlanForOrg(org);
    const db = getDb();

    const { data: existing } = await db
      .from('conversations')
      .select('id')
      .eq('user_id', profile.id)
      .eq('source', 'app')
      .is('archived_at', null);

    if (
      plan.max_conversations >= 0 &&
      (existing?.length || 0) >= plan.max_conversations
    ) {
      return res.status(403).json({
        error: {
          message: `Límite de conversaciones alcanzado (${plan.max_conversations}).`,
        },
      });
    }

    const modelId = getModel(req.body?.model_id || 'matu').id;
    const projectId = req.body?.project_id || null;
    if (projectId) {
      const { data: proj } = await db
        .from('projects')
        .select('id')
        .eq('id', projectId)
        .eq('user_id', profile.id)
        .maybeSingle();
      if (!proj) {
        return res.status(400).json({ error: { message: 'Proyecto no válido' } });
      }
    }
    const id = newId();
    const row = {
      id,
      org_id: org.id,
      user_id: profile.id,
      title: 'Nuevo chat',
      model_id: modelId,
      project_id: projectId,
      preview: '',
    };
    const { error } = await db.from('conversations').insert(row);
    if (error) throw new Error(error.message);
    res.status(201).json({ conversation: row });
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

app.delete(
  '/api/conversations/:id',
  authMiddleware(true),
  async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const db = getDb();
      await db
        .from('conversations')
        .eq('id', req.params.id)
        .eq('user_id', profile.id)
        .update({ archived_at: new Date().toISOString() });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: { message: err.message } });
    }
  }
);

app.post('/api/chat', authMiddleware(true), async (req, res) => {
  const abort = new AbortController();
  req.on('close', () => abort.abort());

  try {
    const { profile, org } = await ensureWorkspace(req.user);
    const plan = await getPlanForOrg(org);
    const db = getDb();

    const content = String(req.body?.content || '').trim();
    const regenerateOf = req.body?.regenerate_of || null;
    const continueOf = req.body?.continue_of || null;
    if (!content && !regenerateOf && !continueOf) {
      return res.status(400).json({ error: { message: 'Mensaje vacío' } });
    }

    const modelId = getModel(req.body?.model_id || 'matu').id;
    if (!isModelAllowed(modelId, plan.id, plan.models_allowed)) {
      return res.status(403).json({
        error: { message: 'Este modelo no está disponible en tu plan.' },
      });
    }

    const limit = await checkUsage(org, profile.id, modelId);
    if (!limit.ok) {
      return res.status(429).json({ error: { message: limit.error } });
    }

    let conversationId = req.body?.conversation_id || null;
    let conversation = null;
    let userContent = content;
    const projectId = req.body?.project_id || null;

    if (conversationId) {
      const { data } = await db
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .eq('user_id', profile.id)
        .maybeSingle();
      conversation = data;
      if (!conversation) {
        return res.status(404).json({ error: { message: 'Conversación no encontrada' } });
      }
    } else {
      let resolvedProjectId = projectId || null;
      if (resolvedProjectId) {
        const { data: proj } = await db
          .from('projects')
          .select('id')
          .eq('id', resolvedProjectId)
          .eq('user_id', profile.id)
          .maybeSingle();
        if (!proj) resolvedProjectId = null;
      }
      conversationId = newId();
      conversation = {
        id: conversationId,
        org_id: org.id,
        user_id: profile.id,
        title: 'Nuevo chat',
        model_id: modelId,
        project_id: resolvedProjectId,
        preview: '',
      };
      const { error } = await db.from('conversations').insert(conversation);
      if (error) throw new Error(error.message);
    }

    const needsTitle = !conversation.title || conversation.title === 'Nuevo chat';
    let chatTitle = conversation.title || 'Nuevo chat';
    if (needsTitle && userContent && !regenerateOf && !continueOf) {
      chatTitle = await generateChatTitle(userContent, config.upstream);
    }

    const projectContext = await loadProjectContext(
      conversation.project_id,
      profile.id,
      conversationId
    );

    let userMsgId = newId();
    let continueBase = '';
    let continueMsgId = null;

    if (continueOf) {
      if (!conversationId) {
        return res.status(400).json({
          error: { message: 'Se necesita una conversación para continuar' },
        });
      }

      let oldMsg = null;
      const wantedId =
        continueOf && continueOf !== 'last' && !String(continueOf).startsWith('local-')
          ? String(continueOf)
          : null;

      if (wantedId) {
        try {
          const { data } = await db
            .from('messages')
            .select('*')
            .eq('id', wantedId)
            .eq('conversation_id', conversationId)
            .maybeSingle();
          oldMsg = data;
        } catch {
          oldMsg = null;
        }
      }

      if (!oldMsg || oldMsg.role !== 'assistant') {
        try {
          const { data: recent } = await db
            .from('messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: false })
            .limit(20);
          oldMsg =
            (recent || []).find((m) => m.role === 'assistant') || null;
        } catch {
          oldMsg = null;
        }
      }

      // Fallback sin order si el cliente MatuDB falla el sort
      if (!oldMsg || oldMsg.role !== 'assistant') {
        try {
          const { data: all } = await db
            .from('messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .limit(40);
          const list = Array.isArray(all) ? all : [];
          oldMsg =
            [...list]
              .reverse()
              .find((m) => m.role === 'assistant') || null;
        } catch {
          oldMsg = null;
        }
      }

      if (!oldMsg || oldMsg.role !== 'assistant') {
        return res.status(400).json({
          error: {
            message:
              'No encontré el mensaje HTML para continuar. Abre el chat de nuevo e inténtalo.',
          },
        });
      }
      continueBase = oldMsg.content || '';
      continueMsgId = oldMsg.id;
      userMsgId = oldMsg.id;
      userContent = continueBase;
      modelId = getModel(oldMsg.model_id || modelId).id;
    } else if (regenerateOf) {
      const { data: oldMsg } = await db
        .from('messages')
        .select('*')
        .eq('id', regenerateOf)
        .eq('conversation_id', conversationId)
        .maybeSingle();
      if (!oldMsg || oldMsg.role !== 'assistant') {
        return res.status(400).json({ error: { message: 'Objetivo de regeneración inválido' } });
      }
      const { data: prior } = await db
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      const idx = (prior || []).findIndex((m) => m.id === regenerateOf);
      const lastUser = [...(prior || [])]
        .slice(0, idx)
        .reverse()
        .find((m) => m.role === 'user');
      if (!lastUser) {
        return res.status(400).json({ error: { message: 'No hay mensaje de usuario para regenerar' } });
      }
      userContent = lastUser.content;
      userMsgId = lastUser.id;
      await db.from('messages').eq('id', regenerateOf).delete();
    } else {
      await db.from('messages').insert({
        id: userMsgId,
        conversation_id: conversationId,
        role: 'user',
        content: userContent,
        model_id: modelId,
      });
    }

    const { data: history } = await db
      .from('messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(40);

    let sportsBlock = '';
    let cardFence = '';
    if (modelId === 'matu-sports-pro' && userContent && !continueOf) {
      try {
        sportsBlock = await buildSportsChatContext(userContent);
        cardFence = await buildSportsCardFence(userContent);
      } catch (err) {
        console.warn('[sports] contexto', err?.message || err);
      }
    }
    if (modelId === 'matutrade' && userContent && !continueOf) {
      try {
        sportsBlock = await buildTradeChatContext(userContent);
      } catch (err) {
        console.warn('[matutrade] contexto', err?.message || err);
      }
    }

    const system = loadSystemPrompt(modelId, projectContext, {
      templateBlock: continueOf
        ? ''
        : buildTemplatePromptBlock(userContent, modelId),
      sportsBlock,
    });
    const assistantId = continueMsgId || newId();

    const upstreamMessages = (history || []).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (continueOf && continueBase) {
      const tail = continueBase.slice(-1200);
      upstreamMessages.push({
        role: 'user',
        content: `El documento HTML anterior se cortó por longitud. Continúa EXACTAMENTE desde donde terminó.

Reglas:
- NO repitas nada de lo ya escrito.
- NO abras un fence \`\`\`html nuevo.
- NO escribas explicación ni comentarios fuera del código.
- Escribe solo la continuación del código.
- Cierra el documento con </html> y, si aplica, cierra el fence con \`\`\`.

Último fragmento ya generado (continúa justo después):
\`\`\`
${tail}
\`\`\``,
      });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (event, data) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    writeEvent('meta', {
      conversation_id: conversationId,
      message_id: assistantId,
      user_message_id: userMsgId,
      model_id: modelId,
      title: chatTitle,
      project_id: conversation.project_id || null,
      continued: Boolean(continueOf),
    });

    let full = continueOf ? continueBase : '';
    if (cardFence && !continueOf) {
      full = cardFence;
      writeEvent('delta', { content: cardFence });
    }

    // Generación de imagen cuando el usuario la pide en el chat
    const wantImage =
      !continueOf && isImageGenerationRequest(userContent);

    if (wantImage) {
      writeEvent('delta', { content: 'Generando imagen…' });
      try {
        const imagePrompt = extractImagePrompt(userContent);
        const aspectRatio = extractAspectRatio(userContent);
        const image = await generateAndStoreImage({
          prompt: imagePrompt,
          aspectRatio,
          signal: abort.signal,
        });
        full = formatImageAssistantMessage(image);
      } catch (err) {
        writeEvent('error', {
          message: err.message || 'No se pudo generar la imagen',
        });
        return res.end();
      }
    } else {
      try {
        const upstream = await streamUpstreamChat({
          system,
          messages: upstreamMessages,
          signal: abort.signal,
        });

        for await (const chunk of parseSseStream(upstream)) {
          full += chunk;
          writeEvent('delta', { content: chunk });
        }
      } catch (err) {
        if (!full || (continueOf && full === continueBase)) {
          writeEvent('error', {
            message: err.message || 'No se pudo generar la respuesta',
          });
          return res.end();
        }
      }
    }

    if (!full || (continueOf && full === continueBase)) {
      const fallback = continueOf
        ? ''
        : 'No pude generar una respuesta. Inténtalo de nuevo.';
      if (fallback) {
        full = fallback;
        writeEvent('delta', { content: full });
      }
    }

    full = stripThinkTags(full);

    const tokensIn = estimateTokens(
      continueOf ? `continue:${continueBase.slice(-400)}` : userContent
    );
    const tokensOut = estimateTokens(
      continueOf ? full.slice(continueBase.length) : full
    );

    if (continueOf) {
      await db
        .from('messages')
        .eq('id', assistantId)
        .update({
          content: full,
          tokens_out: (tokensOut || 0) + (estimateTokens(continueBase) || 0),
        });
    } else {
      await db.from('messages').insert({
        id: assistantId,
        conversation_id: conversationId,
        role: 'assistant',
        content: full,
        model_id: modelId,
        tokens_in: tokensIn,
        tokens_out: tokensOut,
      });
    }

    await db
      .from('conversations')
      .eq('id', conversationId)
      .update({
        title: chatTitle,
        preview: full.slice(0, 80),
        model_id: modelId,
        updated_at: new Date().toISOString(),
      });

    await bumpUsage(org, profile.id, tokensIn, tokensOut, modelId).catch(() => {});

    writeEvent('done', {
      conversation_id: conversationId,
      message_id: assistantId,
      content: full,
      title: chatTitle,
      continued: Boolean(continueOf),
    });
    res.end();
  } catch (err) {
    if (res.headersSent) {
      res.write(
        `event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`
      );
      return res.end();
    }
    res.status(500).json({ error: { message: err.message } });
  }
});

app.post(
  '/api/messages/:id/feedback',
  authMiddleware(true),
  async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const rating = req.body?.rating;
      if (rating !== 'up' && rating !== 'down') {
        return res.status(400).json({ error: { message: 'Valoración inválida' } });
      }
      const db = getDb();
      const id = newId();
      const { data: existing } = await db
        .from('message_feedback')
        .select('id')
        .eq('message_id', req.params.id)
        .eq('user_id', profile.id)
        .maybeSingle();

      if (existing) {
        await db
          .from('message_feedback')
          .eq('id', existing.id)
          .update({ rating, comment: req.body?.comment || null });
      } else {
        await db.from('message_feedback').insert({
          id,
          message_id: req.params.id,
          user_id: profile.id,
          rating,
          comment: req.body?.comment || null,
        });
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: { message: err.message } });
    }
  }
);

// Producción detrás de nginx: sirve el build de Vite (mismo origen que /api).
const distDir = path.join(config.root, 'dist');
const indexHtml = path.join(distDir, 'index.html');
if (fs.existsSync(indexHtml)) {
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!String(req.headers['accept-encoding'] || '').includes('gzip')) return next();
    if (/\.(?:png|jpe?g|webp|gif|mp4|woff2?|ico)$/i.test(req.path)) return next();
    const chunks = [];
    const write = res.write.bind(res);
    const end = res.end.bind(res);
    const push = (chunk, enc) => {
      if (chunk == null || typeof chunk === 'function') return;
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof enc === 'string' ? enc : 'utf8'));
    };
    res.write = (chunk, enc, cb) => {
      push(chunk, enc);
      if (typeof enc === 'function') enc();
      else if (typeof cb === 'function') cb();
      return true;
    };
    res.end = (chunk, enc, cb) => {
      push(chunk, enc);
      const done = typeof enc === 'function' ? enc : cb;
      const body = Buffer.concat(chunks);
      const finish = (buf, gzipped) => {
        res.write = write;
        res.end = end;
        if (gzipped) {
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Vary', 'Accept-Encoding');
          res.removeHeader('Content-Length');
        }
        return end(buf, done);
      };
      if (res.headersSent || body.length < 1024 || res.getHeader('Content-Encoding')) return finish(body, false);
      zlib.gzip(body, (err, gz) => finish(err ? body : gz, !err));
      return res;
    };
    next();
  });
  app.get('/sitemap.xml', async (_req, res) => {
    res.type('application/xml').send(await sitemapXml());
  });
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
  app.get(/^(?!\/(?:api|sites)(?:\/|$)).*/, async (req, res) => {
    try {
      res.type('html').send(await pageHtml(fs.readFileSync(indexHtml, 'utf8'), req.path, req.hostname));
    } catch {
      res.sendFile(indexHtml);
    }
  });
}

const host = process.env.HOST || '127.0.0.1';
ensureAppsSchema().catch((err) => {
  console.warn('[apps] schema', err?.message || err);
});
ensureEmailSchema().catch((err) => {
  console.warn('[email] schema', err?.message || err);
});
ensureEduSchema()
  .catch((err) => console.warn('[edu] schema', err?.message || err))
  .finally(() => startEduPulse());
ensureLiveSupportSchema().catch((err) => {
  console.warn('[live] schema', err?.message || err);
});
ensureMatuTradeSchema().catch((err) => {
  console.warn('[matutrade] schema', err?.message || err);
});
ensureMatiendaSchema().catch((err) => {
  console.warn('[matienda] schema', err?.message || err);
});
ensureSessionSchema().catch((err) => {
  console.warn('[sessions] schema init failed:', err.message);
});
ensureEnglishSchema().catch((err) => {
  console.warn('[matuenglish] schema', err?.message || err);
}).then(() => {
  // Solo en producción: el servidor de desarrollo usa la misma base y no debe invitar a nadie.
  if (process.env.NODE_ENV === 'production') startInvites({ sendMail: sendAppMail });
});

const server = app.listen(config.port, host, () => {
  console.log(
    `Matu AI → http://${host}:${config.port} | project=${config.matudb.projectId.slice(0, 8)}… | model=${config.upstream.model} | upstream=${config.upstream.apiKey ? 'ok' : 'missing'} | static=${fs.existsSync(indexHtml) ? 'dist' : 'off'}`
  );
  startSportsScheduler();
  startMatuTradeWorkers();
});
server.on('error', (err) => {
  console.error('[api]', err?.message || err);
  process.exit(1);
});
