import { attachReads, bogotaDate, generateRead, listReads } from './reads.js';
import { closePosition, listPositions, openPosition } from './book.js';
import { loadQuotes } from './quotes.js';
import * as desk from './platform.js';
import { getLivePrice } from './market.js';
import { loadDrawings, saveDrawings } from './drawings.js';
import * as notify from './notify.js';
import * as billing from './billing.js';
import * as admin from './admin.js';
import { metaFor, sitemapXml } from './seo.js';
import * as signals from './signals.js';
import { startTelegramBot } from './telegram.js';

function fail(res, err, fallback) {
  const status = err?.status || 500;
  res.status(status).json({
    error: { message: err?.message || fallback },
  });
}

export function registerMatuTradeRoutes(app, { authMiddleware, ensureWorkspace }) {
  app.get('/api/matutrade/board', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const market = String(req.query.market || '');
      const q = String(req.query.q || '');
      const date = bogotaDate();
      const [quotes, reads] = await Promise.all([
        loadQuotes({ market, q }),
        listReads(profile.id, date),
      ]);
      res.json({ date, instruments: attachReads(quotes, reads) });
    } catch (err) {
      fail(res, err, 'No se pudo leer la mesa');
    }
  });

  app.post('/api/matutrade/read', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const instrument = await generateRead(profile.id, req.body?.symbol);
      res.json({ instrument });
    } catch (err) {
      fail(res, err, 'No se pudo generar la lectura');
    }
  });

  app.get('/api/matutrade/book', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const positions = await listPositions(profile.id);
      res.json({ positions });
    } catch (err) {
      fail(res, err, 'No se pudo leer el libro');
    }
  });

  app.post('/api/matutrade/book', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const position = await openPosition(profile.id, req.body || {});
      res.json({ position });
    } catch (err) {
      fail(res, err, 'No se pudo abrir la práctica');
    }
  });

  app.post('/api/matutrade/book/:id/close', authMiddleware(true), async (req, res) => {
    try {
      const { profile } = await ensureWorkspace(req.user);
      const position = await closePosition(profile.id, String(req.params.id || ''));
      res.json({ position });
    } catch (err) {
      fail(res, err, 'No se pudo cerrar la práctica');
    }
  });

  const authed = (handler) => [
    authMiddleware(true),
    async (req, res) => {
      try {
        const { profile } = await ensureWorkspace(req.user);
        if (await admin.isSuspended(profile.id)) {
          const err = new Error('Esta cuenta está suspendida.');
          err.status = 403;
          throw err;
        }
        await handler(req, res, profile);
      } catch (err) {
        fail(res, err, 'No se pudo completar la operación');
      }
    },
  ];

  app.get('/api/matutrade/public/glossary', async (_req, res) => {
    try {
      res.json({ terms: await desk.glossary() });
    } catch (err) {
      fail(res, err, 'No se pudo leer el glosario');
    }
  });
  app.get('/api/matutrade/public/market/:symbol', async (req, res) => {
    try {
      res.json(await desk.publicMarket(req.params.symbol));
    } catch (err) {
      fail(res, err, 'No se pudo leer el mercado');
    }
  });
  app.get('/api/matutrade/public/plans', async (_req, res) => {
    try {
      res.json({ plans: await desk.plansCatalog() });
    } catch (err) {
      fail(res, err, 'No se pudieron leer los planes');
    }
  });

  app.get('/api/matutrade/desk/profile', ...authed(async (_req, res, profile) => {
    const [p, consents, legal, planId, isAdmin, brokers, onboarding] = await Promise.all([
      desk.getProfile(profile.id),
      desk.listConsents(profile.id),
      desk.listLegal(),
      desk.getPlanId(profile.id),
      desk.isAdmin(profile.id),
      desk.brokers(),
      desk.onboardingStatus(profile.id),
    ]);
    res.json({ profile: p, consents, legal, planId, isAdmin, brokers, onboarding });
  }));
  app.put('/api/matutrade/desk/profile', ...authed(async (req, res, profile) => {
    res.json({ profile: await desk.saveProfile(profile.id, req.body || {}) });
  }));
  app.post('/api/matutrade/desk/consents', ...authed(async (req, res, profile) => {
    res.json(await desk.saveConsents(profile.id, req.body?.items || []));
  }));
  app.get('/api/matutrade/desk/radar', ...authed(async (_req, res, profile) => {
    res.json(await desk.radar(profile.id));
  }));
  app.get('/api/matutrade/desk/signal', ...authed(async (req, res, profile) => {
    res.json(await signals.nextSignal(profile.id, { symbol: req.query.symbol ? String(req.query.symbol).toUpperCase() : undefined }));
  }));
  app.post('/api/matutrade/desk/signal/decision', ...authed(async (req, res, profile) => {
    res.json(await signals.decideSignal(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/mt5', ...authed(async (_req, res) => {
    res.json(await signals.signalMt5Status());
  }));
  app.post('/api/matutrade/desk/signal/preview', ...authed(async (req, res, profile) => {
    res.json(await signals.previewSignalOrder(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/signal/stats', ...authed(async (_req, res) => {
    res.json(await signals.signalStats());
  }));
  app.get('/api/matutrade/desk/risk', ...authed(async (_req, res, profile) => {
    res.json(await signals.getRisk(profile.id));
  }));
  app.put('/api/matutrade/desk/risk', ...authed(async (req, res, profile) => {
    res.json(await signals.saveRisk(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/live', ...authed(async (req, res) => {
    res.json(await getLivePrice(String(req.query.symbol || 'EURUSD').toUpperCase()));
  }));
  app.get('/api/matutrade/desk/chart', ...authed(async (req, res, profile) => {
    res.json(await desk.chartPayload(profile.id, String(req.query.symbol || 'EURUSD'), String(req.query.timeframe || '1h')));
  }));
  app.get('/api/matutrade/desk/drawings', ...authed(async (req, res, profile) => {
    res.json(await loadDrawings(profile.id, String(req.query.symbol || 'EURUSD')));
  }));
  app.put('/api/matutrade/desk/drawings', ...authed(async (req, res, profile) => {
    res.json(await saveDrawings(profile.id, String(req.body?.symbol || 'EURUSD'), req.body || {}));
  }));
  app.post('/api/matutrade/desk/plan/preview', ...authed(async (req, res, profile) => {
    res.json(await desk.previewPlan(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/plan', ...authed(async (req, res, profile) => {
    res.json(await desk.savePlan(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/plans', ...authed(async (_req, res, profile) => {
    res.json({ plans: await desk.listPlans(profile.id) });
  }));
  app.get('/api/matutrade/desk/alerts', ...authed(async (_req, res, profile) => {
    const [alerts, notices, instruments] = await Promise.all([
      desk.listAlerts(profile.id),
      desk.listNotifications(profile.id),
      desk.listInstruments(),
    ]);
    const symbolOf = new Map(instruments.map((item) => [item.id, item.symbol]));
    const newest = (a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''));
    const [history, channels, quiet, planId] = await Promise.all([
      notify.listAlertHistory(profile.id),
      notify.listChannels(profile.id),
      notify.getQuiet(profile.id),
      desk.getPlanId(profile.id),
    ]);
    res.json({
      alerts: alerts.map((item) => ({ ...item, symbol: symbolOf.get(item.instrument_id) || null })).sort(newest),
      notices: [...notices].sort(newest),
      history,
      channels,
      quiet,
      planId,
      unread: notices.filter((item) => !item.read_at).length,
    });
  }));
  app.post('/api/matutrade/desk/notices/read', ...authed(async (_req, res, profile) => {
    res.json(await notify.markNoticesRead(profile.id));
  }));
  app.get('/api/matutrade/desk/channels', ...authed(async (_req, res, profile) => {
    res.json({ channels: await notify.listChannels(profile.id), quiet: await notify.getQuiet(profile.id), vapid: await notify.ensureVapid() });
  }));
  app.post('/api/matutrade/desk/channels', ...authed(async (req, res, profile) => {
    res.json(await notify.saveChannel(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/channels/telegram-test', ...authed(async (_req, res, profile) => {
    res.json(await notify.sendTelegramTest(profile.id));
  }));
  app.post('/api/matutrade/desk/push', ...authed(async (req, res, profile) => {
    res.json(await notify.savePushDevice(profile.id, req.body?.subscription));
  }));
  app.put('/api/matutrade/desk/quiet', ...authed(async (req, res, profile) => {
    res.json({ quiet: await notify.saveQuiet(profile.id, req.body || {}) });
  }));
  app.post('/api/matutrade/desk/alerts', ...authed(async (req, res, profile) => {
    res.json(await desk.createAlert(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/alerts/:id', ...authed(async (req, res, profile) => {
    res.json(await desk.setAlertActive(profile.id, req.params.id, req.body?.active));
  }));
  app.post('/api/matutrade/desk/alerts-eval', ...authed(async (_req, res, profile) => {
    res.json(await desk.evaluateAlerts(profile.id));
  }));
  app.get('/api/matutrade/desk/journal', ...authed(async (_req, res, profile) => {
    const trades = await desk.listJournal(profile.id);
    const instruments = await desk.listInstruments();
    const symbolOf = new Map(instruments.map((item) => [item.id, item.symbol]));
    const rowsOut = trades
      .map((item) => ({ ...item, symbol: symbolOf.get(item.instrument_id) || null }))
      .sort((a, b) => String(b.opened_at || b.created_at || '').localeCompare(String(a.opened_at || a.created_at || '')));
    res.json({ trades: rowsOut, stats: desk.journalStats(trades, instruments) });
  }));
  app.post('/api/matutrade/desk/journal', ...authed(async (req, res, profile) => {
    res.json(await desk.addJournal(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/journal/csv', ...authed(async (req, res, profile) => {
    res.json(await desk.importJournalCsv(profile.id, req.body?.csv || ''));
  }));
  app.post('/api/matutrade/desk/report', ...authed(async (req, res, profile) => {
    res.json({ stats: await desk.reportSnapshot(profile.id, req.body?.period === 'month' ? 'month' : 'week') });
  }));
  app.get('/api/matutrade/desk/academy', ...authed(async (_req, res) => {
    res.json(await desk.academy());
  }));
  app.get('/api/matutrade/desk/lesson/:slug', ...authed(async (req, res) => {
    res.json({ lesson: await desk.lessonBySlug(req.params.slug) });
  }));
  app.post('/api/matutrade/desk/lesson/:id/done', ...authed(async (req, res, profile) => {
    res.json(await desk.completeLesson(profile.id, req.params.id));
  }));
  app.get('/api/matutrade/desk/strategies', ...authed(async (_req, res) => {
    res.json({ strategies: await desk.strategies() });
  }));
  app.post('/api/matutrade/desk/backtest', ...authed(async (req, res, profile) => {
    res.json(await desk.runUserBacktest(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/community', ...authed(async (_req, res) => {
    const [posts, instruments] = await Promise.all([desk.listPosts(), desk.listInstruments()]);
    const symbolOf = new Map(instruments.map((item) => [item.id, item.symbol]));
    res.json({
      posts: posts
        .map((item) => ({ ...item, symbol: symbolOf.get(item.instrument_id) || null }))
        .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))),
    });
  }));
  app.post('/api/matutrade/desk/community', ...authed(async (req, res, profile) => {
    res.json(await desk.createPost(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/community/:id/comment', ...authed(async (req, res, profile) => {
    res.json(await desk.addComment(profile.id, req.params.id, req.body?.body || ''));
  }));
  app.get('/api/matutrade/desk/billing', ...authed(async (_req, res, profile) => {
    const state = await billing.billingState(profile.id);
    res.json({
      ...state,
      plans: await desk.plansCatalog(),
    });
  }));
  app.post('/api/matutrade/desk/billing', ...authed(async (req, res, profile) => {
    res.json(await desk.choosePlan(profile.id, req.body?.planId, req.body?.coupon, req.body || {}));
  }));
  app.post('/api/matutrade/desk/billing/trial', ...authed(async (_req, res, profile) => {
    res.json(await billing.startTrial(profile.id));
  }));
  app.post('/api/matutrade/desk/billing/refund', ...authed(async (_req, res, profile) => {
    res.json(await billing.requestRefund(profile.id));
  }));
  app.post('/api/matutrade/desk/billing/referral', ...authed(async (req, res, profile) => {
    res.json(await billing.applyReferral(profile.id, req.body?.code));
  }));
  app.post('/api/matutrade/desk/billing/cancel', ...authed(async (_req, res, profile) => {
    res.json(await desk.cancelPlan(profile.id));
  }));
  app.get('/api/matutrade/desk/admin', ...authed(async (_req, res, profile) => {
    res.json(await admin.adminBoard(profile.id));
  }));
  app.post('/api/matutrade/desk/admin/plan', ...authed(async (req, res, profile) => {
    res.json(await admin.setUserPlan(profile.id, req.body?.userId, req.body?.planId));
  }));
  app.post('/api/matutrade/desk/admin/suspend', ...authed(async (req, res, profile) => {
    res.json(await admin.setSuspended(profile.id, req.body?.userId, Boolean(req.body?.suspended)));
  }));
  app.post('/api/matutrade/desk/admin/lesson', ...authed(async (req, res, profile) => {
    res.json(await admin.saveLesson(profile.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/admin/blog', ...authed(async (req, res, profile) => {
    res.json(await admin.saveBlog(profile.id, req.body?.posts));
  }));
  app.post('/api/matutrade/desk/admin/help', ...authed(async (req, res, profile) => {
    res.json(await admin.saveHelp(profile.id, req.body?.articles));
  }));
  app.post('/api/matutrade/desk/admin/strategy/:id', ...authed(async (req, res, profile) => {
    res.json(await admin.setStrategy(profile.id, req.params.id, req.body || {}));
  }));
  app.post('/api/matutrade/desk/admin/strategy/:id/backtest', ...authed(async (req, res, profile) => {
    res.json(await admin.rerunStrategy(profile.id, req.params.id));
  }));
  app.post('/api/matutrade/desk/admin/report/:id', ...authed(async (req, res, profile) => {
    res.json(await admin.resolveReport(profile.id, req.params.id, req.body?.action));
  }));
  app.post('/api/matutrade/desk/admin/announce', ...authed(async (req, res, profile) => {
    res.json(await admin.publishAnnouncement(profile.id, req.body || {}));
  }));
  app.get('/api/matutrade/desk/bot', ...authed(async (_req, res, profile) => {
    res.json({ bot: await desk.getBot(profile.id), execution: false });
  }));
  app.put('/api/matutrade/desk/bot', ...authed(async (req, res, profile) => {
    res.json({ bot: await desk.saveBot(profile.id, req.body || {}), execution: false });
  }));
  app.get('/api/matutrade/desk/export', ...authed(async (_req, res, profile) => {
    res.json(await desk.exportUserData(profile.id));
  }));
  app.post('/api/matutrade/desk/delete-data', ...authed(async (_req, res, profile) => {
    res.json(await desk.deleteUserData(profile.id));
  }));
  app.post('/api/matutrade/desk/tour', ...authed(async (req, res, profile) => {
    res.json(await desk.markTour(profile.id, String(req.body?.tour || 'inicio')));
  }));
  app.get('/api/matutrade/desk/glossary', ...authed(async (_req, res) => {
    res.json({ terms: await desk.glossary() });
  }));

  app.get('/api/matutrade/desk/help', ...authed(async (_req, res) => {
    res.json({ articles: await admin.helpArticles() });
  }));
  app.get('/api/matutrade/public/blog', async (_req, res) => {
    try {
      res.json({ posts: await admin.publicBlog() });
    } catch (err) {
      fail(res, err, 'No se pudo leer el blog');
    }
  });
  app.get('/api/matutrade/public/blog/:slug', async (req, res) => {
    try {
      const posts = await admin.publicBlog();
      const post = posts.find((item) => item.slug === req.params.slug);
      if (!post) return res.status(404).json({ error: { message: 'Esa nota no existe.' } });
      res.json({ post });
    } catch (err) {
      fail(res, err, 'No se pudo leer la nota');
    }
  });
  app.get('/api/matutrade/tower/:code', async (req, res) => {
    try {
      res.json(await notify.towerPeek(req.params.code));
    } catch (err) {
      fail(res, err, 'No se pudo leer la torre');
    }
  });
  app.post('/api/matutrade/billing/wompi', async (req, res) => {
    try {
      res.json(await billing.wompiEvent(req.body || {}));
    } catch (err) {
      fail(res, err, 'No se pudo confirmar el pago');
    }
  });
  app.get('/api/matutrade/sitemap.xml', async (_req, res) => {
    try {
      res.type('application/xml').send(await sitemapXml());
    } catch (err) {
      fail(res, err, 'No se pudo armar el mapa');
    }
  });
  app.get('/api/matutrade/public/meta', async (req, res) => {
    res.json({ meta: await metaFor(String(req.query.path || '/matutrade')) });
  });

}

/** Arranca avisos y el bot solo en el proceso que ya abrió el puerto. */
export function startMatuTradeWorkers() {
  notify.startAlertPulse();
  signals.startSignalWatch();
  startTelegramBot();
  console.log('[matutrade] workers: alertas, señales y bot');
}
