import fs from 'node:fs';
// Motor de "mejor señal": busca en todos los mercados, puntúa y entrega una a la vez.
// Las decisiones del usuario (aceptada / rechazada) se guardan para no repetirlas.
import { specOf } from '../../src/core/instruments.js';
import { calcLot } from '../../src/core/lot.js';
import { trafficLight } from '../../src/core/traffic.js';
import { readMarket } from '../../src/core/strategies.js';
import { costOf, costShare } from '../../src/core/costs.js';
import { LAB_NAMES, labSignal, STRATS as LAB_STRATS } from '../../src/core/labStrategies.js';
import { getChartBundle, getLivePrice, listMarketSymbols } from './market.js';
import { levelError } from '../../src/core/lot.js';
import { readSetting, writeSetting } from './settings.js';
import { addJournal, getProfile } from './platform.js';
import { mt5Open, mt5Preview, mt5Status } from './mt5.js';
import { deliver } from './notify.js';
import { getDb } from '../db.js';
import { config } from '../config.js';

const FRAMES = ['15m', '1h', '4h', '1d'];
// 15m solo para combinaciones respaldadas por el historial: en general pierde (auditoría 20-dic).
const ENTRY_FRAMES = ['15m', '1h', '4h'];
// Máxima parte del riesgo que puede irse en spread y deslizamiento.
const MAX_COST_SHARE = 0.1;
const LAB_FRAMES = ['1h', '4h', '1d'];

const STRATEGY_NAME = {
  ...LAB_NAMES,
  'ema-pullback': 'Pullback a las medias',
  'atr-breakout': 'Ruptura de rango',
  'london-open': 'Apertura de Londres',
};

const scanCache = { at: 0, value: null, running: null };
const SCAN_MS = 60_000;

const riskKey = (userId) => `risk:${userId}`;
const decisionsKey = (userId) => `signals:${userId}`;

/* ───────── Registro de señales y su resultado real (forward test) ───────── */
const LOG_KEY = 'signal-log';
const LOG_MAX = 600;
let logCache = null;

async function readLog() {
  if (logCache) return logCache;
  const saved = await readSetting(LOG_KEY);
  logCache = Array.isArray(saved?.items) ? saved.items : [];
  return logCache;
}

async function writeLog(items) {
  logCache = items.slice(0, LOG_MAX);
  await writeSetting(LOG_KEY, { items: logCache });
}

/** Resultado de una señal: la primera de stop u objetivo que tocan las velas siguientes. */
function resolveOne(item, candles) {
  const after = candles.filter((c) => c.ts > item.candleTs);
  const done = closed(after);
  const risk = Math.abs(item.entry - item.stopLoss) || 1;
  const cost = costOf(item.symbol, item.entry) / risk;
  const buy = item.direction === 'buy';
  for (const c of done) {
    const slHit = buy ? c.low <= item.stopLoss : c.high >= item.stopLoss;
    const tpHit = buy ? c.high >= item.takeProfit : c.low <= item.takeProfit;
    // Si una vela toca los dos, se cuenta como stop (lo prudente).
    if (slHit) return { status: 'sl', r: -1 - cost, closedAt: c.ts };
    if (tpHit) return { status: 'tp', r: Math.abs(item.takeProfit - item.entry) / risk - cost, closedAt: c.ts };
  }
  if (done.length >= 60) {
    const last = done.at(-1);
    const move = buy ? last.close - item.entry : item.entry - last.close;
    return { status: 'expirada', r: move / risk - cost, closedAt: last.ts };
  }
  return null;
}

async function trackSignals(ranked) {
  const log = await readLog();
  const known = new Set(log.map((item) => item.key));
  let changed = false;
  const fresh = ranked.filter((item) => !known.has(item.key)).map((item) => ({
    key: item.key,
    symbol: item.symbol,
    timeframe: item.timeframe,
    strategyId: item.strategyId,
    direction: item.direction,
    entry: item.entry,
    stopLoss: item.stopLoss,
    takeProfit: item.takeProfit,
    candleTs: item.candleTs,
    status: 'abierta',
    at: new Date().toISOString(),
  }));
  if (fresh.length) changed = true;
  const items = [...fresh, ...log];
  for (const item of items) {
    if (item.status !== 'abierta') continue;
    try {
      const pack = await getChartBundle(item.symbol, item.timeframe);
      const result = resolveOne(item, pack.candles || []);
      if (result) { Object.assign(item, result); changed = true; }
    } catch { /* sin datos: se reintenta */ }
  }
  if (changed) await writeLog(items);
}

function statsOf(items) {
  const done = items.filter((item) => item.status !== 'abierta' && Number.isFinite(item.r));
  const wins = done.filter((item) => item.r > 0).length;
  const sumR = done.reduce((sum, item) => sum + item.r, 0);
  return {
    trades: done.length,
    open: items.length - done.length,
    winRate: done.length ? wins / done.length : null,
    avgR: done.length ? sumR / done.length : null,
    totalR: sumR,
  };
}

let validationIndex = new Map();

function rebuildValidation(log) {
  const groups = new Map();
  for (const item of log) {
    const key = `${item.strategyId}|${item.timeframe}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  validationIndex = new Map([...groups].map(([key, items]) => {
    const st = statsOf(items);
    return [key, st];
  }));
}

/* Respaldo del historial del broker (scripts/mt5-backtest.mjs). */
let backtestFile = { combos: {} };
let backtestAt = 0;
function backtestOf(item) {
  if (Date.now() - backtestAt > 10 * 60_000) {
    backtestAt = Date.now();
    try {
      backtestFile = JSON.parse(fs.readFileSync(new URL('./backtest-validated.json', import.meta.url), 'utf8'));
    } catch { backtestFile = { combos: {} }; }
  }
  return backtestFile.combos?.[`${item.strategyId}|${item.timeframe}|${item.symbol}`] || null;
}

const BACK_RULE = { minIn: 40, minOut: 30, minAvgR: 0.08, minPf: 1.15 };
function backedBy(bt) {
  if (typeof bt.backed === 'boolean') return bt.backed;
  const rule = { ...BACK_RULE, ...(backtestFile.rule || {}) };
  return bt.in.n >= rule.minIn && bt.out.n >= rule.minOut && bt.in.avgR >= rule.minAvgR
    && bt.out.avgR >= rule.minAvgR && (bt.out.pf ?? 0) >= rule.minPf;
}

/**
 * Estado de una señal:
 * - respaldada: gana en el historial del broker, dentro y fuera de muestra.
 * - sin ventaja: el historial dice que pierde o no gana: no se muestra.
 * - en prueba: no hay historial suficiente.
 * Si en vivo lleva 30+ señales cerradas con −0,1 R o peor, deja de estar respaldada.
 */
function validationOf(item) {
  const live = validationIndex.get(`${item.strategyId}|${item.timeframe}`) || { trades: 0, winRate: null, avgR: null };
  const bt = backtestOf(item);
  let status = 'en prueba';
  if (bt && bt.in.n >= 40 && bt.out.n >= 15) status = backedBy(bt) ? 'respaldada' : 'sin ventaja';
  if (status === 'respaldada' && live.trades >= 30 && live.avgR <= -0.1) status = 'en prueba';
  return {
    status,
    live,
    backtest: bt ? { n: bt.out.n, winRate: bt.out.win / 100, avgR: bt.out.avgR, pf: bt.out.pf, since: backtestFile.generatedAt } : null,
    trades: live.trades,
    winRate: live.winRate,
    avgR: live.avgR,
  };
}

/** Rendimiento real de las señales emitidas. */
export async function signalStats() {
  const log = await readLog();
  rebuildValidation(log);
  const groups = [...validationIndex].map(([key, value]) => {
    const [strategyId, timeframe] = key.split('|');
    return { strategyId, strategyName: STRATEGY_NAME[strategyId] || strategyId, timeframe, status: 'en vivo', ...value };
  }).sort((a, b) => b.trades - a.trades);
  return {
    total: statsOf(log),
    groups,
    recent: log.slice(0, 60),
    rule: { maxCostShare: MAX_COST_SHARE, ...(backtestFile.rule || {}) },
    backtest: Object.entries(backtestFile.combos || {})
      .map(([key, v]) => { const [strategyId, timeframe, symbol] = key.split('|'); return { strategyId, strategyName: STRATEGY_NAME[strategyId] || strategyId, timeframe, symbol, in: v.in, out: v.out, backed: v.backed, source: v.source }; })
      .filter((r) => backedBy(r))
      .sort((a, b) => b.out.avgR - a.out.avgR),
    backtestAt: backtestFile.generatedAt || null,
  };
}

function closed(candles) {
  return candles.length > 1 ? candles.slice(0, -1) : candles;
}

async function scanSymbol(symbol) {
  const lights = {};
  const packs = {};
  for (const tf of FRAMES) {
    const pack = await getChartBundle(symbol, tf);
    packs[tf] = pack;
    lights[tf] = trafficLight(pack.candles, pack.htfCandles).state;
  }
  const out = [];
  for (const tf of ENTRY_FRAMES) {
    const pack = packs[tf];
    if (!pack?.candles?.length || pack.demo) continue;
    const bars = closed(pack.candles);
    const last = bars.at(-1);
    if (!last) continue;
    const reading = readMarket(pack.candles, pack.htfCandles);
    const side = reading.light.state === 'green' ? 'buy' : reading.light.state === 'red' ? 'sell' : null;
    const aligned = FRAMES.filter((f) => lights[f] === reading.light.state).length;

    for (const signal of reading.signals) {
      // Stop demasiado corto: el costo se come la operación.
      if (costShare(symbol, signal.entry, signal.stopLoss) > MAX_COST_SHARE) continue;
      // El historial del broker dice que esta combinación no gana: no se ofrece.
      const status = validationOf({ ...signal, symbol, timeframe: tf }).status;
      if (status === 'sin ventaja' || (tf === '15m' && status !== 'respaldada')) continue;
      out.push({ symbol, timeframe: tf, candleTs: last.ts, lights, aligned, ...signal });
    }
  }
  // Estrategias del laboratorio: solo donde el historial del broker las respalda.
  for (const tf of LAB_FRAMES) {
    const pack = packs[tf];
    if (!pack?.candles?.length || pack.demo) continue;
    const bars = closed(pack.candles);
    const last = bars.at(-1);
    if (!last) continue;
    for (const id of Object.keys(LAB_STRATS)) {
      if (validationOf({ strategyId: id, timeframe: tf, symbol }).status !== 'respaldada') continue;
      const signal = labSignal(id, bars);
      if (!signal || costShare(symbol, signal.entry, signal.stopLoss) > MAX_COST_SHARE) continue;
      out.push({ symbol, timeframe: tf, candleTs: last.ts, lights, aligned: FRAMES.filter((f) => lights[f] === (signal.direction === 'buy' ? 'green' : 'red')).length, ...signal });
    }
  }
  return out;
}

function score(item) {
  const rr = Math.abs(item.takeProfit - item.entry) / (Math.abs(item.entry - item.stopLoss) || 1);
  const frame = item.timeframe === '1d' ? 8 : item.timeframe === '4h' ? 6 : 4;
  const proof = validationOf(item).status === 'respaldada' ? 40 : 0;
  return proof + item.aligned * 12 + frame + Math.min(rr, 3) * 3;
}

async function scanAll() {
  // Devuelve lo último conocido al instante y refresca en segundo plano.
  if (scanCache.value) {
    if (Date.now() - scanCache.at > SCAN_MS && !scanCache.running) refresh();
    return scanCache.value;
  }
  return scanCache.running || refresh();
}

// Calentar al arrancar y mantener fresco.
setTimeout(() => refresh().catch(() => {}), 5_000).unref?.();
setInterval(() => { if (!scanCache.running) refresh().catch(() => {}); }, 2 * SCAN_MS).unref?.();

function refresh() {
  scanCache.running = (async () => {
    const queue = [...listMarketSymbols()];
    const found = [];
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const symbol = queue.shift();
        try { found.push(...(await scanSymbol(symbol))); } catch { /* mercado sin datos */ }
      }
    }));
    const ranked = found
      .map((item) => ({ ...item, key: `${item.symbol}|${item.timeframe}|${item.candleTs}|${item.direction}`, score: score(item) }))
      .sort((a, b) => b.score - a.score);
    try {
      await trackSignals(ranked);
      rebuildValidation(await readLog());
    } catch { /* el registro no bloquea el escaneo */ }
    scanCache.value = ranked.map((item) => ({ ...item, score: score(item) })).sort((a, b) => b.score - a.score);
    scanCache.at = Date.now();
    scanCache.running = null;
    return scanCache.value;
  })().catch((err) => { scanCache.running = null; throw err; });
  return scanCache.running;
}

export async function getRisk(userId) {
  const [profile, saved] = await Promise.all([getProfile(userId), readSetting(riskKey(userId))]);
  const capital = Number(profile?.capital ?? 1000);
  const riskPct = Number(profile?.risk_pct ?? 1);
  const maxLoss = Number(saved?.maxLossUsd) > 0 ? Number(saved.maxLossUsd) : Math.round(capital * riskPct) / 100;
  return { capital, riskPct, maxLossUsd: maxLoss, custom: Number(saved?.maxLossUsd) > 0 };
}

export async function saveRisk(userId, body) {
  const value = Number(body?.maxLossUsd);
  if (!(value > 0) || value > 1_000_000) {
    throw Object.assign(new Error('Escribe una pérdida máxima mayor que cero.'), { status: 400 });
  }
  await writeSetting(riskKey(userId), { maxLossUsd: Math.round(value * 100) / 100 });
  return getRisk(userId);
}

function sized(item, risk) {
  const calc = calcLot({
    capital: risk.capital,
    riskUsd: risk.maxLossUsd,
    entry: item.entry,
    stopLoss: item.stopLoss,
    takeProfit: item.takeProfit,
    instrument: specOf(item.symbol),
  });
  const spec = specOf(item.symbol);
  const pip = spec?.pipSize || 0.0001;
  const minLossUsd = spec ? Math.round((Math.abs(item.entry - item.stopLoss) / pip) * spec.pipValuePerLot * spec.minLot * 100) / 100 : null;
  const tooSmall = !(Number(calc.lot) > 0) || (spec && Number(calc.lot) < spec.minLot);
  const atMin = tooSmall && spec ? calcLot({
    capital: risk.capital,
    riskUsd: minLossUsd * 1.001,
    entry: item.entry,
    stopLoss: item.stopLoss,
    takeProfit: item.takeProfit,
    instrument: spec,
  }) : null;
  const use = atMin && Number(atMin.lot) > 0 ? atMin : calc;
  return {
    ...item,
    name: specOf(item.symbol)?.name || item.symbol,
    strategyName: STRATEGY_NAME[item.strategyId] || item.strategyId,
    lot: use.lot,
    lossUsd: use.lossUsd,
    gainUsd: use.gainUsd,
    rewardRisk: use.rewardRisk ?? calc.rewardRisk,
    warnings: calc.warnings || [],
    lotTooSmall: tooSmall,
    validation: validationOf(item),
    costShare: costShare(item.symbol, item.entry, item.stopLoss),
    minLot: spec?.minLot,
    minLossUsd,
    slPips: Math.abs(item.entry - item.stopLoss) / pip,
    tpPips: Math.abs(item.takeProfit - item.entry) / pip,
  };
}

async function readDecisions(userId) {
  const saved = await readSetting(decisionsKey(userId));
  return Array.isArray(saved?.items) ? saved.items : [];
}

const BAR_MS = { '15m': 15 * 60_000, '1h': 60 * 60_000, '4h': 4 * 60 * 60_000, '1d': 24 * 60 * 60_000 };

/** Una señal deja de servir si ya tocó el stop o el objetivo, o si la entrada se alejó. */
async function missReason(item) {
  const age = Date.now() - Number(item.candleTs || 0);
  const life = (BAR_MS[item.timeframe] || BAR_MS['1h']) * 3;
  if (age > life) return 'La señal ya tiene más de tres velas. La entrada de ese momento ya pasó.';
  const live = await getLivePrice(item.symbol).catch(() => null);
  const price = Number(live?.price);
  if (!(price > 0)) return '';
  const buy = item.direction === 'buy';
  if (buy && price >= Number(item.takeProfit)) return 'El precio ya llegó al objetivo. Esa entrada ya no está.';
  if (buy && price <= Number(item.stopLoss)) return 'El precio ya tocó el stop. Esa entrada ya no está.';
  if (!buy && price <= Number(item.takeProfit)) return 'El precio ya llegó al objetivo. Esa entrada ya no está.';
  if (!buy && price >= Number(item.stopLoss)) return 'El precio ya tocó el stop. Esa entrada ya no está.';
  const span = Math.abs(Number(item.takeProfit) - Number(item.entry));
  const moved = buy ? price - Number(item.entry) : Number(item.entry) - price;
  if (span > 0 && moved > span * 0.4) return 'El precio ya avanzó hacia el objetivo. Ya no alcanzamos esa entrada.';
  // La prueba entra al cierre de la vela: si el precio ya fue mucho contra la señal, ya no es la misma operación.
  const risk = Math.abs(Number(item.entry) - Number(item.stopLoss));
  if (risk > 0 && -moved > risk * 0.5) return 'El precio ya fue en contra más de la mitad del stop. Esa entrada ya no es la que se probó.';
  return '';
}

/** La mejor señal que el usuario aún no ha decidido. */
export async function nextSignal(userId, { symbol } = {}) {
  const [ranked, decisions, risk] = await Promise.all([scanAll(), readDecisions(userId), getRisk(userId)]);
  const decided = new Set(decisions.map((d) => d.key));
  // Tampoco repetir el mismo mercado y dirección decidido en las últimas 4 horas.
  const recent = new Set(decisions.filter((d) => Date.now() - new Date(d.at).getTime() < 4 * 3600_000).map((d) => `${d.symbol}|${d.direction}`));
  const open = ranked.filter((item) => !decided.has(item.key) && !recent.has(`${item.symbol}|${item.direction}`));
  const filtered = symbol ? open.filter((item) => item.symbol === symbol) : open;
  // Primero las señales cuyo stop cabe en la pérdida máxima del usuario con el lote mínimo.
  const fits = (item) => !sized(item, risk).lotTooSmall;
  const pool = [...filtered.filter(fits), ...filtered.filter((item) => !fits(item))];
  let chosen = null;
  let missed = 0;
  for (const item of pool.slice(0, 8)) {
    const reason = await missReason(item);
    if (reason) {
      missed += 1;
      continue;
    }
    chosen = item;
    break;
  }
  const live = chosen ? await getLivePrice(chosen.symbol).catch(() => null) : null;
  const signal = chosen ? sized(chosen, risk) : null;
  if (signal && Number(live?.price) > 0) signal.livePrice = Number(live.price);
  if (signal) announceSignal(userId, signal).catch(() => {});
  return {
    signal,
    pending: Math.max(0, pool.length - missed),
    missed,
    risk,
    history: decisions.slice(0, 20),
    scannedAt: scanCache.at,
  };
}

const announceChain = new Map();

function announceSignal(userId, signal) {
  const prev = announceChain.get(userId) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => sendSignalNotice(userId, signal));
  announceChain.set(userId, next);
  next.finally(() => {
    if (announceChain.get(userId) === next) announceChain.delete(userId);
  });
  return next;
}

async function sendSignalNotice(userId, signal) {
  // Solo se avisa por Telegram y push una estrategia validada con resultados reales.
  if (signal.validation?.status !== 'respaldada') return;
  // El lote mínimo no cabe en la pérdida máxima: no se anuncia como si el lote ya estuviera calculado.
  if (signal.lotTooSmall) return;
  const key = `signal-seen:${userId}`;
  const prev = await readSetting(key);
  if (prev?.key === signal.key) return;
  await writeSetting(key, { key: signal.key, at: new Date().toISOString() });
  const side = signal.direction === 'buy' ? 'COMPRA' : 'VENTA';
  const decimals = specOf(signal.symbol)?.decimals ?? 5;
  const price = (value) => (Number.isFinite(Number(value)) ? Number(value).toFixed(decimals) : '—');
  const chart = `${config.publicAppUrl}/matutrade/grafico?symbol=${encodeURIComponent(signal.symbol)}&tf=${encodeURIComponent(signal.timeframe || '1h')}`;
  const title = `Nueva señal · ${signal.symbol} ${side}`;
  const body = [
    `Temporalidad: ${signal.timeframe}`,
    `Entrada: ${price(signal.entry)}`,
    signal.livePrice ? `Precio ahora: ${price(signal.livePrice)}` : null,
    `Stop loss: ${price(signal.stopLoss)}`,
    `Take profit: ${price(signal.takeProfit)}`,
    `R:R: ${signal.rewardRisk ?? '—'}`,
    `Lote: ${signal.lot ?? '—'}`,
    `Pérdida en el stop: ${signal.lossUsd ?? '—'} USD`,
    `Gráfico: ${chart}`,
    'No es una orden automática.',
  ].filter(Boolean).join('\n');
  await deliver(userId, ['in_app', 'web_push', 'telegram'], title, body, { url: `/matutrade/grafico?symbol=${encodeURIComponent(signal.symbol)}&tf=${encodeURIComponent(signal.timeframe || '1h')}` });
}

let signalTimer = null;

/** Revisa señales de las cuentas con Telegram, aunque la app esté cerrada. */
export function startSignalWatch() {
  if (signalTimer) return;
  const tick = async () => {
    try {
      const { data } = await getDb()
        .from('matutrade_notification_channels')
        .select('user_id, active')
        .eq('channel', 'telegram')
        .limit(200);
      const users = [...new Set((Array.isArray(data) ? data : []).filter((item) => item.active !== false).map((item) => item.user_id))];
      for (const userId of users) await nextSignal(userId).catch(() => {});
    } catch {
      /* el siguiente pulso reintenta */
    }
  };
  signalTimer = setInterval(tick, 60_000);
  setTimeout(tick, 12_000);
}

const opening = new Set();

function bad(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

/** Misma señal de la tarjeta, con el lote recalculado en el servidor. */
async function prepareOrder(userId, raw) {
  const signal = raw || {};
  if (!signal.key || !signal.symbol) throw bad('Falta la señal.');
  if (!specOf(signal.symbol)) throw bad('Ese mercado no está en el catálogo.');
  const direction = signal.direction === 'sell' ? 'sell' : 'buy';
  const error = levelError(direction, signal.entry, signal.stopLoss, signal.takeProfit);
  if (error) throw bad(error);
  const sizedSignal = sized({
    ...signal,
    symbol: String(signal.symbol).toUpperCase(),
    direction,
    entry: Number(signal.entry),
    stopLoss: Number(signal.stopLoss),
    takeProfit: Number(signal.takeProfit),
  }, await getRisk(userId));
  if (!(Number(sizedSignal.lot) > 0)) throw bad('No hay un lote válido para esta señal.');
  return sizedSignal;
}

export async function signalMt5Status() {
  return mt5Status();
}

export async function previewSignalOrder(userId, body) {
  const signal = await prepareOrder(userId, body?.signal);
  const preview = await mt5Preview({
    symbol: signal.symbol,
    direction: signal.direction,
    lot: signal.lot,
    entry: signal.entry,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
  });
  return {
    signal: {
      symbol: signal.symbol,
      direction: signal.direction,
      lot: signal.lot,
      entry: signal.entry,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      lossUsd: signal.lossUsd,
      lotTooSmall: signal.lotTooSmall,
      minLossUsd: signal.minLossUsd,
    },
    ...preview,
  };
}

async function recordDecision(userId, signal, decision, extra = {}) {
  const items = await readDecisions(userId);
  const entry = {
    key: signal.key,
    symbol: signal.symbol,
    timeframe: signal.timeframe,
    direction: signal.direction,
    entry: signal.entry,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
    lot: signal.lot,
    strategyId: signal.strategyId,
    decision,
    at: new Date().toISOString(),
    ...extra,
  };
  await writeSetting(decisionsKey(userId), { items: [entry, ...items.filter((item) => item.key !== signal.key)].slice(0, 200) });
}

export async function decideSignal(userId, body) {
  const decision = body?.decision === 'accepted' ? 'accepted' : body?.decision === 'missed' ? 'missed' : 'rejected';
  const raw = body?.signal || {};
  if (!raw.key || !raw.symbol) throw bad('Falta la señal.');
  if (decision !== 'accepted') {
    await recordDecision(userId, raw, decision, decision === 'missed' ? { reason: 'La entrada ya no estaba disponible.' } : {});
    return nextSignal(userId);
  }

  const signal = await prepareOrder(userId, raw);
  if (signal.validation?.status !== 'respaldada' && body?.acceptTesting !== true) {
    throw bad('Esta estrategia está en prueba: aún no tiene resultados que demuestren que gana. Úsala solo en cuenta demo y confírmalo para abrir la orden.', 409);
  }
  const previous = (await readDecisions(userId)).find((item) => item.key === signal.key && item.decision === 'accepted' && item.ticket);
  if (previous) throw bad(`Esta señal ya se abrió en MT5 con el ticket ${previous.ticket}.`, 409);
  if (opening.has(signal.key)) throw bad('Esta señal ya se está enviando a MetaTrader 5.', 409);
  opening.add(signal.key);
  try {
    const opened = await mt5Open({
      symbol: signal.symbol,
      direction: signal.direction,
      lot: signal.lot,
      entry: signal.entry,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      comment: `MT ${signal.symbol} ${signal.timeframe || ''}`.trim(),
    });
    const order = opened.order;
    await recordDecision(userId, signal, 'accepted', {
      ticket: order.ticket,
      brokerSymbol: order.symbol,
      fill: order.price,
      volume: order.volume,
    });
    let journalWarning = '';
    try {
      await addJournal(userId, {
        symbol: signal.symbol,
        direction: signal.direction,
        source: 'mt5',
        external_ticket: order.ticket,
        strategy_id: signal.strategyId,
        followed_plan: true,
        notes: `MT5 ${order.symbol} ticket ${order.ticket}: ${signal.direction === 'buy' ? 'compra' : 'venta'} ${order.volume} a ${order.price}, SL ${order.stopLoss}, TP ${order.takeProfit}. Señal ${STRATEGY_NAME[signal.strategyId] || signal.strategyId} ${signal.timeframe}.`,
      });
    } catch (err) {
      journalWarning = err.message || 'La orden quedó abierta, pero no se pudo anotar en el diario.';
    }
    return { ...(await nextSignal(userId)), order, journalWarning };
  } finally {
    opening.delete(signal.key);
  }
}
