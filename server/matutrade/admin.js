import crypto from 'node:crypto';
import { getDb, newId } from '../db.js';
import { readSetting, writeSetting } from './settings.js';
import { getChartBundle } from './market.js';
import { runBacktest } from '../../src/core/backtest.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function rows(query) {
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

async function one(query) {
  const { data, error } = await query;
  if (error) return null;
  return Array.isArray(data) ? data[0] || null : data || null;
}

export async function assertAdmin(userId) {
  const profile = await one(getDb().from('profiles').select('is_admin').eq('id', userId).limit(1));
  const ok = profile?.is_admin === true || profile?.is_admin === 'true' || profile?.is_admin === 1;
  if (!ok) throw fail('Esta sección es solo para administración.', 403);
}

export async function isSuspended(userId) {
  const list = await readSetting('suspended_users');
  return Array.isArray(list) && list.includes(userId);
}

export async function writeAudit(userId, action, detail) {
  const previous = await rows(getDb().from('matutrade_audit_logs').select('hash, created_at').limit(40));
  const last = previous.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))[0];
  const id = newId();
  const createdAt = new Date().toISOString();
  const prevHash = last?.hash || 'genesis';
  const payload = detail || {};
  const hash = crypto.createHash('sha256').update(`${prevHash}|${id}|${createdAt}|${userId || ''}|${action}|${JSON.stringify(payload)}`).digest('hex');
  const { error } = await getDb().from('matutrade_audit_logs').insert({
    id,
    user_id: userId,
    action,
    detail: payload,
    prev_hash: prevHash,
    hash,
    created_at: createdAt,
  });
  if (error) throw fail(error.message || 'No se pudo escribir la auditoría.', 500);
}

export async function adminBoard(userId) {
  await assertAdmin(userId);
  const users = await rows(getDb().from('profiles').select('id, email, display_name, is_admin').limit(80));
  const subs = await rows(getDb().from('matutrade_subscriptions').select('*').limit(200));
  const suspended = (await readSetting('suspended_users')) || [];
  const payments = await rows(getDb().from('matutrade_payments').select('*').limit(200));
  const events = await rows(getDb().from('matutrade_alert_events').select('id').limit(400));
  const reports = await rows(getDb().from('matutrade_content_reports').select('*').limit(40));
  const strategies = await rows(getDb().from('matutrade_strategies').select('*').limit(20));
  const versions = await rows(getDb().from('matutrade_strategy_versions').select('*').limit(40));
  const lessons = await rows(getDb().from('matutrade_lessons').select('id, slug, title, seo_title, seo_description, body, path_id').limit(80));
  const announcements = await rows(getDb().from('matutrade_announcements').select('*').limit(30));
  const audit = await rows(getDb().from('matutrade_audit_logs').select('id, user_id, action, detail, hash, created_at').limit(40));
  const blog = await publicBlog();
  const storedHelp = await readSetting('help_articles');
  const help = Array.isArray(storedHelp) && storedHelp.length ? storedHelp : defaultHelp();
  const flags = await rows(getDb().from('matutrade_feature_flags').select('*').limit(20));
  const desks = await rows(getDb().from('matutrade_user_profiles').select('user_id').limit(200));
  const activeSubs = subs.filter((item) => item.status === 'active');
  const paid = payments.filter((item) => item.status === 'paid');
  const refunded = payments.filter((item) => item.status === 'refunded');
  const monthAgo = Date.now() - 30 * 86400000;
  const churned = subs.filter((item) => item.status === 'cancelled' && new Date(item.updated_at).getTime() > monthAgo).length;
  const mrr = activeSubs.reduce((sum, item) => sum + (item.plan_id === 'elite' ? 99900 : item.plan_id === 'pro' ? 39900 : 0), 0);
  const converted = activeSubs.filter((item) => item.plan_id !== 'free').length;
  return {
    users: users.map((user) => {
      const sub = activeSubs.find((item) => item.user_id === user.id);
      return {
        ...user,
        planId: sub?.plan_id || 'free',
        status: suspended.includes(user.id) ? 'suspendido' : 'activo',
      };
    }),
    metrics: {
      users: users.length,
      activeUsers: new Set(desks.map((item) => item.user_id).filter(Boolean)).size,
      conversion: users.length ? Number(((converted / users.length) * 100).toFixed(1)) : 0,
      churn: activeSubs.length + churned ? Number(((churned / (activeSubs.length + churned)) * 100).toFixed(1)) : 0,
      mrr,
      alertsSent: events.length,
      feedErrors: Number((await readSetting('feed_errors'))?.count || 0),
      paid: paid.length,
      refunded: refunded.length,
    },
    reports,
    strategies: strategies.map((item) => ({
      ...item,
      versions: versions.filter((version) => version.strategy_id === item.id),
    })),
    lessons,
    blog,
    help,
    announcements,
    flags,
    audit: audit.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))),
  };
}

export async function setUserPlan(adminId, targetId, planId) {
  await assertAdmin(adminId);
  if (!['free', 'pro', 'elite'].includes(planId)) throw fail('Ese plan no existe.');
  const current = await one(getDb().from('matutrade_subscriptions').select('id').eq('user_id', targetId).eq('status', 'active').limit(1));
  if (current) {
    await getDb().from('matutrade_subscriptions').eq('id', current.id).update({ status: 'cancelled', updated_at: new Date().toISOString() });
  }
  if (planId !== 'free') {
    const { error } = await getDb().from('matutrade_subscriptions').insert({
      id: newId(),
      user_id: targetId,
      plan_id: planId,
      status: 'active',
      provider: 'manual',
    });
    if (error) throw fail(error.message, 500);
  }
  await writeAudit(adminId, 'plan', { targetId, planId });
  return { ok: true };
}

export async function setSuspended(adminId, targetId, suspended) {
  await assertAdmin(adminId);
  const list = new Set((await readSetting('suspended_users')) || []);
  if (suspended) list.add(targetId);
  else list.delete(targetId);
  await writeSetting('suspended_users', [...list]);
  await writeAudit(adminId, suspended ? 'suspend' : 'unsuspend', { targetId });
  return { ok: true };
}

export async function saveLesson(adminId, body) {
  await assertAdmin(adminId);
  const id = body.id;
  if (!id) throw fail('Falta la lección.');
  const { error } = await getDb().from('matutrade_lessons').eq('id', id).update({
    title: String(body.title || '').slice(0, 160),
    body: String(body.body || ''),
    seo_title: String(body.seo_title || '').slice(0, 160),
    seo_description: String(body.seo_description || '').slice(0, 240),
    updated_at: new Date().toISOString(),
  });
  if (error) throw fail(error.message, 500);
  await writeAudit(adminId, 'lesson', { id });
  return { ok: true };
}

export async function saveBlog(adminId, posts) {
  await assertAdmin(adminId);
  const clean = (Array.isArray(posts) ? posts : []).slice(0, 40).map((post) => ({
    slug: String(post.slug || '').slice(0, 80),
    title: String(post.title || '').slice(0, 160),
    excerpt: String(post.excerpt || '').slice(0, 240),
    body: String(post.body || ''),
    seo_title: String(post.seo_title || post.title || '').slice(0, 160),
    seo_description: String(post.seo_description || post.excerpt || '').slice(0, 240),
  })).filter((post) => post.slug && post.title);
  await writeSetting('blog_posts', clean);
  await writeAudit(adminId, 'blog', { count: clean.length });
  return { posts: clean };
}

export async function saveHelp(adminId, articles) {
  await assertAdmin(adminId);
  await writeSetting('help_articles', Array.isArray(articles) ? articles.slice(0, 40) : []);
  await writeAudit(adminId, 'help', {});
  return { ok: true };
}

export async function setStrategy(adminId, id, body) {
  await assertAdmin(adminId);
  const status = ['verified', 'review', 'retired'].includes(body.status) ? body.status : 'review';
  const { error } = await getDb().from('matutrade_strategies').eq('id', id).update({
    status,
    updated_at: new Date().toISOString(),
  });
  if (error) throw fail(error.message, 500);
  await writeAudit(adminId, 'strategy', { id, status });
  return { ok: true };
}

export async function rerunStrategy(adminId, id) {
  await assertAdmin(adminId);
  const bundle = await getChartBundle('EURUSD', '1h');
  const result = runBacktest({
    candles: bundle.candles,
    htfCandles: bundle.htfCandles,
    strategyId: id,
    spread: 0.00012,
    commission: 0,
    slippage: 0.00002,
  });
  await writeAudit(adminId, 'backtest', { id, trades: result.stats.trades, demo: bundle.demo });
  return {
    stats: result.stats,
    demo: bundle.demo,
    note: result.stats.trades ? 'Cifras de esta corrida, con las velas disponibles.' : 'La muestra no abrió operaciones.',
  };
}

export async function resolveReport(adminId, id, action) {
  await assertAdmin(adminId);
  const report = await one(getDb().from('matutrade_content_reports').select('*').eq('id', id).limit(1));
  if (!report) throw fail('Ese reporte no existe.');
  await getDb().from('matutrade_moderation_actions').insert({
    id: newId(),
    moderator_id: adminId,
    post_id: report.post_id || null,
    action: String(action || 'revisado').slice(0, 40),
    note: 'Revisado desde administración.',
  });
  await writeAudit(adminId, 'moderate', { id, action });
  return { ok: true };
}

export async function publishAnnouncement(adminId, body) {
  await assertAdmin(adminId);
  const id = newId();
  const { error } = await getDb().from('matutrade_announcements').insert({
    id,
    title: String(body.title || '').slice(0, 120),
    body: String(body.body || '').slice(0, 800),
    published_at: new Date().toISOString(),
  });
  if (error) throw fail(error.message, 500);
  const meta = (await readSetting('announce_meta')) || {};
  meta[id] = { planId: body.planId || 'all' };
  await writeSetting('announce_meta', meta);
  const segment = meta[id].planId;
  const profiles = await rows(getDb().from('profiles').select('id').limit(200));
  const subs = await rows(getDb().from('matutrade_subscriptions').select('user_id, plan_id, status').limit(300));
  for (const profile of profiles) {
    const sub = subs.find((item) => item.user_id === profile.id && item.status === 'active');
    const planId = sub?.plan_id || 'free';
    if (segment !== 'all' && segment !== planId) continue;
    await getDb().from('matutrade_notifications').insert({
      id: newId(),
      user_id: profile.id,
      title: String(body.title || '').slice(0, 120),
      body: String(body.body || '').slice(0, 800),
    });
  }
  await writeAudit(adminId, 'announce', { id, planId: segment });
  return { id };
}

export async function helpArticles() {
  const stored = await readSetting('help_articles');
  return Array.isArray(stored) && stored.length ? stored : defaultHelp();
}

export function defaultHelp() {
  return [
    {
      slug: 'que-hace-matutrade',
      title: '¿Qué hace MatuTrade?',
      seo_title: 'Qué hace MatuTrade',
      seo_description: 'Semáforo, riesgo y diario. No administra dinero ni envía órdenes.',
      body: 'Te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia de verdad funciona. No administra dinero ni envía órdenes. Operar puede hacer perder el capital.',
    },
    {
      slug: 'conectar-telegram',
      title: '¿Cómo conecto Telegram?',
      seo_title: 'Conectar Telegram en MatuTrade',
      seo_description: 'Abre @MatuTraderBot, escribe el correo de tu cuenta y responde el código.',
      body: 'Abre @MatuTraderBot, pulsa Iniciar y escribe el correo de tu cuenta. Te llega un código al correo. Cuando lo respondes en el chat, la cuenta queda conectada.',
    },
  ];
}

export async function publicBlog() {
  const stored = await readSetting('blog_posts');
  if (Array.isArray(stored) && stored.length) return stored;
  return defaultBlog();
}

export function defaultBlog() {
  return [
    {
      slug: 'semaforo-sin-promesas',
      title: 'El semáforo no es una orden',
      excerpt: 'Verde, rojo y dorado explican el contexto. La decisión y el riesgo siguen siendo tuyos.',
      seo_title: 'El semáforo de MatuTrade no es una orden',
      seo_description: 'Cómo leer verde, rojo y dorado sin tratarlos como una señal de entrada.',
      body: 'El semáforo resume si las medias y la temporalidad mayor van en la misma dirección. Dorado significa esperar. Ningún color garantiza un resultado. El lote sale de tu capital y de tu stop, y operar puede hacer perder el capital.',
    },
    {
      slug: 'lote-desde-el-riesgo',
      title: 'El lote sale del riesgo, no de la corazonada',
      excerpt: 'Con 1.000 USD y 1 %, el riesgo de una operación es 10 USD. El lote se redondea hacia abajo.',
      seo_title: 'Cómo se calcula el lote en MatuTrade',
      seo_description: 'La fórmula del lote usa el riesgo en dinero y la distancia del stop.',
      body: 'Lote = riesgo en dinero ÷ (pips del stop × valor del pip por lote). Se redondea hacia abajo al paso del instrumento. Si el stop queda del lado equivocado, el plan no se guarda.',
    },
  ];
}
