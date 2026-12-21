import { getDb, newId } from '../db.js';
import { specFromRow, specOf } from '../../src/core/instruments.js';
import { calcLot, levelError, formatMt5Price, brokerPrice } from '../../src/core/lot.js';
import { trafficLight } from '../../src/core/traffic.js';
import { readMarket } from '../../src/core/strategies.js';
import { ema, rsi, atr } from '../../src/core/indicators.js';
import { runBacktest, verifiedRule } from '../../src/core/backtest.js';
import { can, bannedText, PLAN_LIMITS } from '../../src/core/plans.js';
import { getChartBundle, getCandles, listMarketSymbols } from './market.js';

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function dbError(error, fallback) {
  if (!error) return;
  throw fail(error.message || fallback, 500);
}

async function rows(query, fallback) {
  const { data, error } = await query;
  dbError(error, fallback);
  return data || [];
}

async function one(query) {
  const { data, error } = await query;
  if (error) return null;
  if (Array.isArray(data)) return data[0] || null;
  return data || null;
}

export async function listInstruments() {
  const data = await rows(
    getDb().from('matutrade_instruments').select('*').limit(80),
    'No se pudieron leer los instrumentos'
  );
  return data.map(specFromRow);
}

export async function instrumentBySymbol(symbol) {
  const key = String(symbol || '').toUpperCase();
  const row = await one(getDb().from('matutrade_instruments').select('*').eq('symbol', key).limit(1));
  return specFromRow(row) || specOf(key);
}

export async function getPlanId(userId) {
  const sub = await one(
    getDb().from('matutrade_subscriptions').select('id, plan_id, status, current_period_end').eq('user_id', userId).eq('status', 'active').limit(1)
  );
  if (sub?.current_period_end && new Date(sub.current_period_end).getTime() < Date.now()) {
    await getDb().from('matutrade_subscriptions').eq('id', sub.id).update({
      status: 'expired',
      updated_at: new Date().toISOString(),
    });
    return 'free';
  }
  return sub?.plan_id || 'free';
}

function barLights(candles, htfCandles) {
  const out = new Array(candles.length).fill('gold');
  const start = Math.max(0, candles.length - 160);
  for (let i = start; i < candles.length; i += 1) {
    out[i] = trafficLight(candles.slice(0, i + 1), htfCandles).state;
  }
  return out;
}

export async function getProfile(userId) {
  return one(getDb().from('matutrade_user_profiles').select('*').eq('user_id', userId).limit(1));
}

export async function saveProfile(userId, body) {
  const risk = Number(body.risk_pct ?? 1);
  if (risk < 0.1 || risk > 3) throw fail('El riesgo por operación va de 0.1 % a 3 %.');
  const payload = {
    experience_level: body.experience_level || 'aprendiz',
    capital: Number(body.capital ?? 1000),
    currency: body.currency || 'USD',
    risk_pct: risk,
    daily_loss_pct: Number(body.daily_loss_pct ?? 3),
    broker_id: body.broker_id || null,
    timezone: body.timezone || 'America/Bogota',
    locale: 'es-CO',
    theme: body.theme === 'claro' ? 'claro' : 'oscuro',
    apprentice_mode: body.apprentice_mode !== false,
    updated_at: new Date().toISOString(),
  };
  const current = await getProfile(userId);
  if (current) {
    const { error } = await getDb().from('matutrade_user_profiles').eq('user_id', userId).update(payload);
    dbError(error, 'No se pudo guardar el perfil');
  } else {
    const { error } = await getDb().from('matutrade_user_profiles').insert({
      user_id: userId,
      ...payload,
      apprentice_until: new Date(Date.now() + 14 * 86400000).toISOString(),
    });
    dbError(error, 'No se pudo crear el perfil');
  }
  await markStep(userId, 'perfil');
  return getProfile(userId);
}

export async function listLegal() {
  return rows(
    getDb().from('matutrade_legal_documents').select('id, version, title, body').limit(20),
    'No se pudieron leer los documentos legales'
  );
}

export async function saveConsents(userId, items) {
  const docs = await listLegal();
  for (const doc of docs) {
    const accepted = (items || []).some((item) => item.id === doc.id && Number(item.version) === Number(doc.version));
    if (!accepted) throw fail('Hay que aceptar el aviso de riesgo, los términos y la privacidad.');
    const existing = await one(
      getDb()
        .from('matutrade_user_consents')
        .select('user_id')
        .eq('user_id', userId)
        .eq('document_id', doc.id)
        .eq('version', doc.version)
        .limit(1)
    );
    if (existing) continue;
    const { error } = await getDb().from('matutrade_user_consents').insert({
      user_id: userId,
      document_id: doc.id,
      version: doc.version,
      accepted_at: new Date().toISOString(),
    });
    dbError(error, 'No se pudo guardar el consentimiento');
  }
  await markStep(userId, 'riesgo');
  return { ok: true };
}

export async function listConsents(userId) {
  return rows(
    getDb().from('matutrade_user_consents').select('*').eq('user_id', userId).limit(20),
    'No se pudieron leer los consentimientos'
  );
}

async function markStep(userId, step) {
  const current = await one(
    getDb().from('matutrade_onboarding_progress').select('*').eq('user_id', userId).limit(1)
  );
  const done = new Set(Array.isArray(current?.steps_done) ? current.steps_done : []);
  done.add(step);
  const steps = [...done];
  if (current) {
    await getDb().from('matutrade_onboarding_progress').eq('user_id', userId).update({
      steps_done: steps,
      updated_at: new Date().toISOString(),
    });
  } else {
    await getDb().from('matutrade_onboarding_progress').insert({
      user_id: userId,
      steps_done: steps,
      tours_seen: [],
    });
  }
}

export async function onboardingStatus(userId) {
  const steps = await rows(
    getDb().from('matutrade_onboarding_steps').select('*').limit(20),
    'No se pudieron leer los pasos'
  );
  const progress = await one(
    getDb().from('matutrade_onboarding_progress').select('*').eq('user_id', userId).limit(1)
  );
  const done = Array.isArray(progress?.steps_done) ? progress.steps_done : [];
  return {
    steps: steps.sort((a, b) => a.position - b.position),
    done,
    tours: Array.isArray(progress?.tours_seen) ? progress.tours_seen : [],
    pct: steps.length ? Math.round((done.length / steps.length) * 100) : 0,
  };
}

export async function markTour(userId, tour) {
  const progress = await one(
    getDb().from('matutrade_onboarding_progress').select('*').eq('user_id', userId).limit(1)
  );
  const tours = new Set(Array.isArray(progress?.tours_seen) ? progress.tours_seen : []);
  tours.add(tour);
  if (progress) {
    await getDb().from('matutrade_onboarding_progress').eq('user_id', userId).update({
      tours_seen: [...tours],
      updated_at: new Date().toISOString(),
    });
  } else {
    await getDb().from('matutrade_onboarding_progress').insert({
      user_id: userId,
      steps_done: [],
      tours_seen: [...tours],
    });
  }
  return onboardingStatus(userId);
}

function sessionNow() {
  const hour = Number(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(new Date()));
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short' }).format(new Date());
  const weekend = weekday === 'Sat' || weekday === 'Sun';
  const open = [];
  if (!weekend && (hour >= 19 || hour < 2)) open.push('Asia');
  if (!weekend && hour >= 2 && hour < 11) open.push('Londres');
  if (!weekend && hour >= 8 && hour < 16) open.push('Nueva York');
  return { weekend, open, label: weekend ? 'Fin de semana' : open.join(' · ') || 'Fuera de sesión' };
}

const radarCache = new Map();

export async function radar(userId) {
  const hit = radarCache.get(userId);
  if (hit && Date.now() - hit.at < 30_000) return hit.value;
  const planId = await getPlanId(userId);
  const limit = can(planId, 'markets');
  const symbols = listMarketSymbols().slice(0, Number.isFinite(limit) ? limit : 40);
  const session = sessionNow();
  const rowsOut = [];
  const queue = [...symbols];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const symbol = queue.shift();
      const frames = {};
      let hour = null;
      for (const tf of ['15m', '1h', '4h', '1d']) {
        const pack = await getChartBundle(symbol, tf);
        const light = trafficLight(pack.candles, pack.htfCandles);
        frames[tf] = light.state;
        if (tf === '1h') hour = { pack, light };
      }
      const last = hour.pack.candles[hour.pack.candles.length - 1];
      const prev = hour.pack.candles[hour.pack.candles.length - 2];
      const change = last && prev ? ((last.close - prev.close) / prev.close) * 100 : null;
      rowsOut.push({
        symbol,
        name: specOf(symbol)?.name || symbol,
        assetClass: specOf(symbol)?.assetClass,
        price: last?.close ?? null,
        change,
        atrPct: hour.light.atr && last?.close ? (hour.light.atr / last.close) * 100 : null,
        lights: frames,
        reason: hour.light.reason,
        demo: hour.pack.demo,
        source: hour.pack.source,
      });
    }
  });
  await Promise.all(workers);
  rowsOut.sort((a, b) => symbols.indexOf(a.symbol) - symbols.indexOf(b.symbol));
  const clear = rowsOut.some((row) => row.lights['1h'] === 'green' || row.lights['1h'] === 'red');
  await markStep(userId, 'mercado');
  const value = { session, clear, instruments: rowsOut, planId };
  radarCache.set(userId, { at: Date.now(), value });
  return value;
}

export async function chartPayload(userId, symbol, timeframe) {
  const bundle = await getChartBundle(symbol, timeframe);
  const closes = bundle.candles.map((candle) => candle.close);
  const reading = readMarket(bundle.candles, bundle.htfCandles);
  if (userId) await markStep(userId, 'grafico');
  return {
    ...bundle,
    light: reading.light,
    signals: reading.signals,
    ema9: ema(closes, 9),
    ema21: ema(closes, 21),
    ema50: ema(closes, 50),
    ema200: ema(closes, 200),
    rsi: rsi(closes, 14),
    atr: atr(bundle.candles, 14),
    barLights: barLights(bundle.candles, bundle.htfCandles),
    instrument: await instrumentBySymbol(symbol),
  };
}

export async function previewPlan(userId, body) {
  const profile = await getProfile(userId);
  const instrument = await instrumentBySymbol(body.symbol);
  if (!instrument) throw fail('Ese mercado no está en el catálogo.');
  const direction = body.direction === 'sell' ? 'sell' : 'buy';
  const error = levelError(direction, body.entry, body.stop_loss, body.take_profit);
  if (error) throw fail(error);
  const calc = calcLot({
    capital: body.capital ?? profile?.capital ?? 1000,
    riskPct: body.risk_pct ?? profile?.risk_pct ?? 1,
    entry: body.entry,
    stopLoss: body.stop_loss,
    takeProfit: body.take_profit,
    instrument,
  });
  if (!calc.ok && calc.error) throw fail(calc.error);
  const offset = Number(body.offset || 0);
  const decimals = instrument.decimals;
  return {
    ...calc,
    direction,
    symbol: instrument.symbol,
    brokerSymbol: body.broker_symbol || instrument.symbol,
    orderType: body.order_type || 'market',
    mt5: {
      side: direction === 'buy' ? 'Buy' : 'Sell',
      volume: calc.lot,
      entry: formatMt5Price(brokerPrice(body.entry, offset), decimals),
      stopLoss: formatMt5Price(brokerPrice(body.stop_loss, offset), decimals),
      takeProfit: formatMt5Price(brokerPrice(body.take_profit, offset), decimals),
      note: 'La Buy Limit se llena en el Ask. MatuTrade no envía la orden.',
    },
  };
}

export async function savePlan(userId, body) {
  const preview = await previewPlan(userId, body);
  const instrument = await instrumentBySymbol(body.symbol);
  const usage = await one(
    getDb()
      .from('matutrade_daily_risk_usage')
      .select('*')
      .eq('user_id', userId)
      .eq('day', new Date().toISOString().slice(0, 10))
      .limit(1)
  );
  const profile = await getProfile(userId);
  const cap = Number(profile?.capital || 1000) * Number(profile?.daily_loss_pct || 3) / 100;
  if (usage && Number(usage.loss_usd) >= cap) throw fail('Se alcanzó el límite diario de pérdida.');
  const id = newId();
  const { error } = await getDb().from('matutrade_trade_plans').insert({
    id,
    user_id: userId,
    instrument_id: instrument.id,
    direction: preview.direction,
    order_type: preview.orderType,
    entry: body.entry,
    stop_loss: body.stop_loss,
    take_profit: body.take_profit,
    lot: preview.lot,
    risk_usd: preview.riskUsd,
    reward_r: preview.rewardRisk,
    broker_entry: preview.mt5.entry,
    broker_stop_loss: preview.mt5.stopLoss,
    broker_take_profit: preview.mt5.takeProfit,
    checklist_ok: Boolean(body.checklist_ok),
  });
  dbError(error, 'No se pudo guardar el plan');
  await markStep(userId, 'plan');
  return { id, ...preview };
}

export async function listPlans(userId) {
  return rows(
    getDb().from('matutrade_trade_plans').select('*').eq('user_id', userId).limit(50),
    'No se pudieron leer los planes'
  );
}

export async function listAlerts(userId) {
  return rows(getDb().from('matutrade_alerts').select('*').eq('user_id', userId).limit(100), 'No se pudieron leer las alertas');
}

export async function createAlert(userId, body) {
  const planId = await getPlanId(userId);
  const current = await listAlerts(userId);
  const active = current.filter((item) => item.active !== false && item.active !== 'false');
  const limit = can(planId, 'alerts');
  if (active.length >= limit) throw fail(`Tu plan permite ${limit} alertas activas.`);
  const linkedTelegram = await one(
    getDb().from('matutrade_notification_channels').select('id, active').eq('user_id', userId).eq('channel', 'telegram').limit(1)
  );
  const telegramReady = Boolean(linkedTelegram?.id && linkedTelegram.active !== false);
  let channels = Array.isArray(body.channels) ? [...body.channels] : ['in_app'];
  if (!channels.includes('in_app')) channels.unshift('in_app');
  if (telegramReady && !channels.includes('telegram')) channels.push('telegram');
  if (channels.includes('telegram') && !telegramReady) {
    throw fail('Conecta Telegram desde Canales con el bot @MatuTraderBot.');
  }
  const instrument = body.symbol ? await instrumentBySymbol(body.symbol) : null;
  if (!instrument) throw fail('Ese mercado no está en el catálogo.');
  const alertType = body.alert_type || 'price_cross';
  if (!['traffic_light', 'price_cross', 'strategy_signal', 'near_sl_tp', 'news'].includes(alertType)) {
    throw fail('Ese tipo de alerta no existe.');
  }
  if (alertType === 'price_cross' && !(Number(body.condition?.price) > 0)) throw fail('Escribe un precio mayor que cero.');
  const id = newId();
  const { error } = await getDb().from('matutrade_alerts').insert({
    id,
    user_id: userId,
    instrument_id: instrument?.id || null,
    alert_type: alertType,
    condition: body.condition || {},
    channels,
    active: true,
  });
  dbError(error, 'No se pudo crear la alerta');
  return { id };
}

export async function setAlertActive(userId, id, active) {
  const { error } = await getDb().from('matutrade_alerts').eq('id', id).eq('user_id', userId).update({
    active: Boolean(active),
    updated_at: new Date().toISOString(),
  });
  dbError(error, 'No se pudo actualizar la alerta');
  return { ok: true };
}

export async function listNotifications(userId) {
  return rows(
    getDb()
      .from('matutrade_notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(80),
    'No se pudieron leer los avisos'
  );
}

export async function pushNotice(userId, title, body) {
  await getDb().from('matutrade_notifications').insert({
    id: newId(),
    user_id: userId,
    title,
    body,
  });
}

export async function evaluateAlerts(userId) {
  const { evaluateUserAlerts } = await import('./notify.js');
  return evaluateUserAlerts(userId);
}

export async function listJournal(userId) {
  return rows(
    getDb().from('matutrade_journal_trades').select('*').eq('user_id', userId).limit(200),
    'No se pudo leer el diario'
  );
}

export async function addJournal(userId, body) {
  const instrument = body.symbol ? await instrumentBySymbol(body.symbol) : null;
  const id = newId();
  const { error } = await getDb().from('matutrade_journal_trades').insert({
    id,
    user_id: userId,
    source: body.source || 'manual',
    external_ticket: body.external_ticket || null,
    instrument_id: instrument?.id || null,
    strategy_id: body.strategy_id || null,
    direction: body.direction || null,
    result_usd: body.result_usd === '' || body.result_usd == null ? null : Number(body.result_usd),
    result_r: body.result_r === '' || body.result_r == null ? null : Number(body.result_r),
    emotion: body.emotion || '',
    notes: body.notes || '',
    screenshot_url: body.screenshot_url || '',
    followed_plan: body.followed_plan == null ? null : Boolean(body.followed_plan),
    opened_at: body.opened_at || new Date().toISOString(),
    closed_at: body.closed_at || null,
  });
  dbError(error, 'No se pudo guardar la operación');
  await markStep(userId, 'diario');
  return { id };
}

export async function importJournalCsv(userId, text) {
  const lines = String(text || '').split(/\r?\n/).filter(Boolean);
  let ok = 0;
  let bad = 0;
  for (const line of lines.slice(1)) {
    const [symbol, direction, result] = line.split(/[;,]/).map((part) => part.trim());
    if (!symbol || !direction) {
      bad += 1;
      continue;
    }
    try {
      await addJournal(userId, { symbol, direction: direction.toLowerCase().includes('sell') || direction.toLowerCase().includes('venta') ? 'sell' : 'buy', result_usd: result, source: 'csv' });
      ok += 1;
    } catch {
      bad += 1;
    }
  }
  await getDb().from('matutrade_csv_imports').insert({
    id: newId(),
    user_id: userId,
    filename: 'mt5.csv',
    rows_ok: ok,
    rows_error: bad,
  });
  return { ok, bad };
}

export function journalStats(trades, instruments) {
  const closed = trades.filter((trade) => trade.result_usd != null);
  const wins = closed.filter((trade) => Number(trade.result_usd) > 0);
  const byMarket = new Map();
  let equity = 0;
  let peak = 0;
  let dd = 0;
  for (const trade of closed) {
    const pnl = Number(trade.result_usd);
    equity += pnl;
    peak = Math.max(peak, equity);
    dd = Math.max(dd, peak - equity);
    const symbol = instruments.find((item) => item.id === trade.instrument_id)?.symbol || 'sin-mercado';
    byMarket.set(symbol, (byMarket.get(symbol) || 0) + pnl);
  }
  const ranked = [...byMarket.entries()].sort((a, b) => b[1] - a[1]);
  const habits = [];
  const losses = closed.filter((trade) => Number(trade.result_usd) < 0).length;
  if (closed.length >= 3 && losses / closed.length > 0.6) habits.push('Más de la mitad de las operaciones cerradas terminaron en pérdida.');
  if (closed.some((trade) => trade.followed_plan === false)) habits.push('Hay operaciones donde no se siguió el plan.');
  return {
    closed: closed.length,
    winRate: closed.length ? wins.length / closed.length : null,
    avgR: closed.length ? closed.reduce((sum, trade) => sum + Number(trade.result_r || 0), 0) / closed.length : null,
    result: equity,
    drawdown: dd,
    bestMarket: ranked[0]?.[0] || null,
    worstMarket: ranked.at(-1)?.[0] || null,
    habits,
  };
}

export async function reportSnapshot(userId, period) {
  const trades = await listJournal(userId);
  const instruments = await listInstruments();
  const stats = journalStats(trades, instruments);
  const id = newId();
  await getDb().from('matutrade_report_snapshots').insert({
    id,
    user_id: userId,
    period,
    period_start: new Date().toISOString().slice(0, 10),
    metrics: stats,
  });
  return stats;
}

export async function academy() {
  const paths = await rows(getDb().from('matutrade_learning_paths').select('*').limit(20), 'No se pudo leer la academia');
  const lessons = await rows(getDb().from('matutrade_lessons').select('*').limit(80), 'No se pudieron leer las lecciones');
  return {
    paths: paths.sort((a, b) => a.position - b.position),
    lessons: lessons.sort((a, b) => a.position - b.position),
  };
}

export async function lessonBySlug(slug) {
  return one(getDb().from('matutrade_lessons').select('*').eq('slug', slug).limit(1));
}

export async function completeLesson(userId, lessonId) {
  const existing = await one(
    getDb().from('matutrade_lesson_progress').select('user_id').eq('user_id', userId).eq('lesson_id', lessonId).limit(1)
  );
  if (!existing) {
    const { error } = await getDb().from('matutrade_lesson_progress').insert({
      user_id: userId,
      lesson_id: lessonId,
      completed_at: new Date().toISOString(),
    });
    dbError(error, 'No se pudo guardar el avance');
  }
  await markStep(userId, 'academia');
  return { ok: true };
}

export async function glossary() {
  return rows(getDb().from('matutrade_glossary_terms').select('*').limit(80), 'No se pudo leer el glosario');
}

export async function strategies() {
  const list = await rows(getDb().from('matutrade_strategies').select('*').limit(20), 'No se pudieron leer las estrategias');
  const versions = await rows(getDb().from('matutrade_strategy_versions').select('*').limit(20), 'No se pudieron leer las reglas');
  return list.map((item) => ({
    ...item,
    rules: versions.find((version) => version.strategy_id === item.id)?.rules_text || item.summary,
  }));
}

function bogotaDay(value = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(value);
}

async function assertBacktestQuota(userId, planId) {
  const limit = can(planId, 'backtests');
  if (!Number.isFinite(limit)) return;
  const runs = await rows(getDb().from('matutrade_backtest_runs').select('id, created_at').eq('user_id', userId).limit(200));
  const today = bogotaDay();
  const used = runs.filter((item) => item.created_at && bogotaDay(new Date(item.created_at)) === today).length;
  if (used >= limit) throw fail(`Tu plan permite ${limit} backtest${limit === 1 ? '' : 's'} por día.`);
}

function walkForward(bundle, body) {
  const candles = bundle.candles || [];
  const cut = Math.max(220, Math.floor(candles.length * 0.7));
  const shared = {
    htfCandles: bundle.htfCandles,
    strategyId: body.strategy_id || 'ema-pullback',
    spread: Number(body.spread || 0),
    commission: Number(body.commission || 0),
    slippage: Number(body.slippage || 0),
  };
  const inside = runBacktest({ ...shared, candles: candles.slice(0, cut) });
  const outside = runBacktest({ ...shared, candles: candles.slice(Math.max(0, cut - 210)) });
  return { inside: inside.stats, outside: outside.stats };
}

export async function runUserBacktest(userId, body) {
  const planId = await getPlanId(userId);
  await assertBacktestQuota(userId, planId);
  const symbol = String(body.symbol || 'EURUSD').toUpperCase();
  const timeframe = body.timeframe || '1h';
  const bundle = await getChartBundle(symbol, timeframe);
  const result = runBacktest({
    candles: bundle.candles,
    htfCandles: bundle.htfCandles,
    strategyId: body.strategy_id || 'ema-pullback',
    spread: Number(body.spread || 0),
    commission: Number(body.commission || 0),
    slippage: Number(body.slippage || 0),
  });
  const forward = body.walkForward ? (can(planId, 'backtest.walkForward') ? walkForward(bundle, body) : null) : null;
  if (body.walkForward && !forward) throw fail('El walk-forward está disponible en el plan Élite.');
  const instrument = await instrumentBySymbol(symbol);
  const runId = newId();
  await getDb().from('matutrade_backtest_runs').insert({
    id: runId,
    user_id: userId,
    strategy_id: body.strategy_id || 'ema-pullback',
    instrument_id: instrument.id,
    timeframe,
    params: { planId },
    spread: Number(body.spread || 0),
    commission: Number(body.commission || 0),
    slippage: Number(body.slippage || 0),
    period_start: new Date(bundle.candles[0]?.ts || Date.now()).toISOString(),
    period_end: new Date(bundle.candles.at(-1)?.ts || Date.now()).toISOString(),
    sample: 'in',
  });
  await getDb().from('matutrade_backtest_stats').insert({
    run_id: runId,
    trades: result.stats.trades,
    win_rate: result.stats.winRate,
    profit_factor: result.stats.profitFactor,
    expectancy_r: result.stats.expectancyR,
    max_drawdown: result.stats.maxDrawdown,
    worst_streak: result.stats.worstStreak,
    equity_curve: result.stats.equityCurve,
  });
  return {
    demo: bundle.demo,
    source: bundle.source,
    stats: result.stats,
    trades: result.trades.slice(-30),
    verified: verifiedRule({
      backtestTrades: result.stats.trades,
      years: 0,
      forwardTrades: 0,
      profitFactor: result.stats.profitFactor || 0,
      drawdownPct: 100,
    }),
    walkForward: forward,
    note: result.stats.trades
      ? 'Estas cifras salen de esta corrida, con las velas disponibles. No son una promesa.'
      : 'Esta muestra no alcanzó para abrir operaciones. No hay porcentaje que mostrar.',
  };
}

export async function listPosts() {
  return rows(getDb().from('matutrade_posts').select('*').limit(40), 'No se pudo leer la comunidad');
}

export async function createPost(userId, body) {
  const words = await rows(getDb().from('matutrade_banned_words').select('word').limit(40), 'No se pudo leer el filtro');
  const reasoning = String(body.reasoning || '').trim();
  if (reasoning.length < 50) throw fail('El razonamiento necesita al menos 50 caracteres.');
  const banned = bannedText(`${body.reasoning} ${body.direction || ''}`, words.map((item) => item.word));
  if (banned) throw fail('Ese texto usa una frase que la comunidad no permite.');
  if (/https?:\/\/|whatsapp|\d{7,}/i.test(reasoning)) throw fail('No se publican enlaces ni teléfonos.');
  const instrument = body.symbol ? await instrumentBySymbol(body.symbol) : null;
  const id = newId();
  const { error } = await getDb().from('matutrade_posts').insert({
    id,
    user_id: userId,
    instrument_id: instrument?.id || null,
    direction: body.direction || 'wait',
    levels: body.levels || {},
    reasoning,
    image_url: '',
  });
  dbError(error, 'No se pudo publicar');
  return { id };
}

export async function addComment(userId, postId, text) {
  const words = await rows(getDb().from('matutrade_banned_words').select('word').limit(40), 'No se pudo leer el filtro');
  const banned = bannedText(text, words.map((item) => item.word));
  if (banned) throw fail('Ese comentario usa una frase que la comunidad no permite.');
  const id = newId();
  const { error } = await getDb().from('matutrade_comments').insert({
    id,
    post_id: postId,
    user_id: userId,
    body: String(text || '').slice(0, 500),
  });
  dbError(error, 'No se pudo comentar');
  return { id };
}

export async function plansCatalog() {
  const plans = await rows(getDb().from('matutrade_plans').select('*').limit(10), 'No se pudieron leer los planes');
  const features = await rows(getDb().from('matutrade_plan_features').select('*').limit(40), 'No se pudieron leer los límites');
  return plans.map((plan) => ({
    ...plan,
    limits: PLAN_LIMITS[plan.id],
    features: features.filter((item) => item.plan_id === plan.id),
  }));
}

export async function choosePlan(userId, planId, coupon, extra = {}) {
  const { startCheckout } = await import('./billing.js');
  return startCheckout(userId, { planId, coupon, ...extra });
}

export async function cancelPlan(userId) {
  const { cancelAtPeriodEnd } = await import('./billing.js');
  return cancelAtPeriodEnd(userId);
}

export async function referralCode(userId) {
  return `MT-${String(userId).slice(0, 8).toUpperCase()}`;
}

export async function isAdmin(userId) {
  const profile = await one(getDb().from('profiles').select('is_admin').eq('id', userId).limit(1));
  return profile?.is_admin === true || profile?.is_admin === 'true' || profile?.is_admin === 1;
}

export async function adminOverview(userId) {
  if (!(await isAdmin(userId))) throw fail('Esta sección es solo para administración.', 403);
  const users = await rows(getDb().from('profiles').select('id, email, display_name').limit(40), 'No se pudieron leer los usuarios');
  const posts = await listPosts();
  const strategiesList = await strategies();
  const flags = await rows(getDb().from('matutrade_feature_flags').select('*').limit(20), 'No se pudieron leer las banderas');
  return { users, posts: posts.length, strategies: strategiesList, flags };
}

export async function getBot(userId) {
  const config = await one(getDb().from('matutrade_bot_configs').select('*').eq('user_id', userId).limit(1));
  return config || {
    user_id: userId,
    mode: 'copilot',
    max_risk_pct: 1,
    daily_loss_pct: 3,
    max_trades_day: 3,
    allowed_symbols: [],
    allowed_hours: '',
    kill_switch: true,
    execution: false,
  };
}

export async function saveBot(userId, body) {
  const payload = {
    mode: 'copilot',
    max_risk_pct: Math.min(2, Number(body.max_risk_pct || 1)),
    daily_loss_pct: Number(body.daily_loss_pct || 3),
    max_trades_day: Number(body.max_trades_day || 3),
    allowed_symbols: Array.isArray(body.allowed_symbols) ? body.allowed_symbols : [],
    allowed_hours: body.allowed_hours || '',
    kill_switch: true,
    updated_at: new Date().toISOString(),
  };
  const current = await one(getDb().from('matutrade_bot_configs').select('user_id').eq('user_id', userId).limit(1));
  if (current) {
    const { error } = await getDb().from('matutrade_bot_configs').eq('user_id', userId).update(payload);
    dbError(error, 'No se pudo guardar el copiloto');
  } else {
    const { error } = await getDb().from('matutrade_bot_configs').insert({ user_id: userId, ...payload });
    dbError(error, 'No se pudo crear el copiloto');
  }
  await getDb().from('matutrade_bot_actions').insert({
    id: newId(),
    user_id: userId,
    decision: 'config',
    detail: { execution: false, note: 'La ejecución del bot no está habilitada.' },
  });
  return getBot(userId);
}

export async function brokers() {
  return rows(getDb().from('matutrade_brokers').select('*').limit(10), 'No se pudieron leer los brokers');
}

export async function deleteUserData(userId) {
  const tables = [
    'matutrade_user_consents',
    'matutrade_journal_trades',
    'matutrade_alerts',
    'matutrade_trade_plans',
    'matutrade_notifications',
    'matutrade_onboarding_progress',
    'matutrade_user_profiles',
  ];
  for (const table of tables) {
    await getDb().from(table).eq('user_id', userId).delete();
  }
  return { ok: true };
}

export async function exportUserData(userId) {
  return {
    profile: await getProfile(userId),
    consents: await listConsents(userId),
    journal: await listJournal(userId),
    alerts: await listAlerts(userId),
    plans: await listPlans(userId),
  };
}

export async function publicMarket(symbol) {
  const bundle = await getChartBundle(String(symbol || '').toUpperCase(), '1h');
  const light = trafficLight(bundle.candles, bundle.htfCandles);
  const last = bundle.candles.at(-1);
  return {
    symbol: bundle.symbol,
    price: last?.close ?? null,
    light: light.state,
    reason: light.reason,
    demo: bundle.demo,
    source: bundle.source,
  };
}

export { getCandles };
