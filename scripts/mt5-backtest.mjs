// Backtest de las estrategias de MatuTrade con años de velas del broker (MetaTrader 5).
// Usa el spread real de cada vela como costo y separa entrenamiento (70 %) y prueba fuera de muestra (30 %).
// Uso: node scripts/mt5-backtest.mjs [--refresh] [--symbols EURUSD,GBPUSD] [--tfs 1h,4h]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trafficLight } from '../src/core/traffic.js';
import { breakoutSignal, londonOpenSignal, pullbackSignal } from '../src/core/strategies.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, '.cache', 'mt5');
fs.mkdirSync(cacheDir, { recursive: true });
const python = path.join(root, '.venv-mt5', 'Scripts', 'python.exe');
const bridge = path.join(root, 'scripts', 'mt5_bridge.py');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const REFRESH = args.includes('--refresh');
const REPORT = args.includes('--report');
const FETCH = args.includes('--fetch');
const SYMBOLS = opt('symbols', 'EURUSD,GBPUSD,USDJPY,AUDUSD,USDCAD,USDCHF,NZDUSD,EURJPY,GBPJPY,XAUUSD,US30,NAS100,BTCUSD').split(',');
const TFS = opt('tfs', '1h,4h,15m').split(',');
const COUNT = { '15m': 50000, '1h': 40000, '4h': 15000, '1d': 4000 };
const HTF = { '15m': '1h', '1h': '4h', '4h': '1d' };
const MS = { '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5 };
const WINDOW = 400;
const HTF_WINDOW = 160;
const MAX_BARS_OPEN = 200;
// Para respaldar una combinación: gana en el 70 % de ajuste y en el 30 % final.
const RULE = { minIn: 40, minOut: 30, minAvgR: 0.08, minPf: 1.15 };

const RUNNERS = { 'ema-pullback': pullbackSignal, 'atr-breakout': breakoutSignal, 'london-open': londonOpenSignal };

export function loadRates(symbol, timeframe) {
  const file = path.join(cacheDir, `${symbol}_${timeframe}.json`);
  if (!REFRESH && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const run = spawnSync(python, [bridge], {
    input: JSON.stringify({ action: 'rates', symbol, timeframe, count: COUNT[timeframe] }),
    maxBuffer: 512 * 1024 * 1024,
    encoding: 'utf8',
  });
  const json = JSON.parse(run.stdout || '{}');
  if (!json.ok) throw new Error(json.error || `Sin velas de ${symbol} ${timeframe}`);
  const candles = json.rates.map(([ts, open, high, low, close, volume, spread]) => ({ ts, open, high, low, close, volume, spread }));
  const value = { symbol: json.symbol, candles };
  fs.writeFileSync(file, JSON.stringify(value));
  return value;
}

function simulate(symbol, timeframe, candles, htf) {
  const trades = [];
  const open = {};
  let h = 0;
  const step = MS[timeframe];
  const htfStep = MS[HTF[timeframe]];
  for (let i = WINDOW; i < candles.length; i += 1) {
    const bar = candles[i];
    // Cerrar operaciones abiertas con esta vela.
    for (const [id, t] of Object.entries(open)) {
      const buy = t.direction === 'buy';
      const sl = buy ? bar.low <= t.stopLoss : bar.high >= t.stopLoss;
      const tp = buy ? bar.high >= t.takeProfit : bar.low <= t.takeProfit;
      let exit = null;
      if (sl) exit = { price: t.stopLoss, result: 'sl' };
      else if (tp) exit = { price: t.takeProfit, result: 'tp' };
      else if (i - t.bar >= MAX_BARS_OPEN) exit = { price: bar.close, result: 'tiempo' };
      if (!exit) continue;
      const risk = Math.abs(t.entry - t.stopLoss);
      const raw = buy ? exit.price - t.entry : t.entry - exit.price;
      trades.push({ symbol, timeframe, strategyId: id, ts: t.ts, direction: t.direction, result: exit.result, r: (raw - t.cost) / risk, costR: t.cost / risk });
      delete open[id];
    }
    // Velas de la temporalidad mayor ya cerradas al cierre de esta vela.
    const closeAt = bar.ts + step;
    while (h < htf.length && htf[h].ts + htfStep <= closeAt) h += 1;
    if (h < 60) continue;
    const window = candles.slice(i - WINDOW + 1, i + 1);
    const htfWindow = htf.slice(Math.max(0, h - HTF_WINDOW), h);
    for (const [id, runner] of Object.entries(RUNNERS)) {
      if (open[id]) continue;
      const signal = runner(window, htfWindow);
      if (!signal) continue;
      // Costo: spread de la vela (ya en precio) más un 20 % de deslizamiento.
      const cost = (bar.spread || 0) * 1.2;
      open[id] = { ...signal, bar: i, ts: bar.ts, cost };
    }
  }
  return trades;
}

export function stats(list) {
  if (!list.length) return { n: 0 };
  const wins = list.filter((t) => t.r > 0).length;
  const sum = list.reduce((s, t) => s + t.r, 0);
  let eq = 0; let peak = 0; let dd = 0;
  for (const t of list) { eq += t.r; peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq); }
  const gw = list.filter((t) => t.r > 0).reduce((s, t) => s + t.r, 0);
  const gl = -list.filter((t) => t.r <= 0).reduce((s, t) => s + t.r, 0);
  return {
    n: list.length,
    win: +(wins / list.length * 100).toFixed(1),
    avgR: +(sum / list.length).toFixed(3),
    totalR: +sum.toFixed(1),
    pf: gl ? +(gw / gl).toFixed(2) : null,
    maxDdR: +dd.toFixed(1),
    costR: +(list.reduce((s, t) => s + t.costR, 0) / list.length).toFixed(3),
  };
}

function report(all) {
  const groups = {};
  for (const t of all) (groups[`${t.strategyId}|${t.timeframe}`] ||= []).push(t);
  const pick = (list, sample) => stats(list.filter((t) => t.sample === sample));
  console.log('\nPor estrategia y temporalidad (in = 70 % inicial, out = 30 % final, fuera de muestra):');
  console.table(Object.entries(groups).map(([key, list]) => {
    const a = pick(list, 'in'); const b = pick(list, 'out');
    return { key, in_n: a.n, in_win: a.win, in_avgR: a.avgR, out_n: b.n, out_win: b.win, out_avgR: b.avgR, out_pf: b.pf, out_ddR: b.maxDdR, costR: b.costR };
  }));
  const bySym = {};
  for (const t of all) (bySym[`${t.strategyId}|${t.timeframe}|${t.symbol}`] ||= []).push(t);
  const robust = Object.entries(bySym).map(([key, list]) => ({ key, a: pick(list, 'in'), b: pick(list, 'out') }))
    .filter((r) => r.a.n >= RULE.minIn && r.b.n >= RULE.minOut && r.a.avgR >= RULE.minAvgR && r.b.avgR >= RULE.minAvgR && (r.b.pf ?? 0) >= RULE.minPf)
    .map((r) => ({ key: r.key, in_n: r.a.n, in_avgR: r.a.avgR, out_n: r.b.n, out_win: r.b.win, out_avgR: r.b.avgR, out_pf: r.b.pf }));
  console.log(`\nCombinaciones positivas dentro Y fuera de muestra (${JSON.stringify(RULE)}):`);
  console.table(robust.sort((x, y) => y.out_avgR - x.out_avgR));
  // Archivo que lee el motor de señales: qué combinaciones tienen ventaja en el historial del broker.
  const combos = Object.fromEntries(Object.entries(bySym).map(([key, list]) => [key, { in: pick(list, 'in'), out: pick(list, 'out') }]));
  const file = path.join(root, 'server', 'matutrade', 'backtest-validated.json');
  const previous = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { combos: {} };
  fs.writeFileSync(file, JSON.stringify({
    generatedAt: new Date().toISOString(),
    source: 'MetaTrader 5 · spread real por vela + 20 % de deslizamiento · 70 % entrenamiento / 30 % fuera de muestra',
    rule: RULE,
    combos: { ...previous.combos, ...combos },
  }, null, 1));
  return robust;
}

async function main() {
  if (REPORT) {
    const all = fs.readdirSync(cacheDir).filter((f) => f.startsWith('trades-')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(cacheDir, f), 'utf8')));
    report(all);
    return;
  }
  if (FETCH) {
    for (const symbol of SYMBOLS) for (const tf of new Set([...TFS, ...TFS.map((t) => HTF[t])])) {
      try { const r = loadRates(symbol, tf); console.error(`${symbol} ${tf}: ${r.candles.length} velas desde ${new Date(r.candles[0].ts).toISOString().slice(0, 10)}`); } catch (err) { console.error(`${symbol} ${tf}: ${err.message}`); }
    }
    return;
  }
  const all = [];
  for (const tf of TFS) {
    for (const symbol of SYMBOLS) {
      try {
        const main = loadRates(symbol, tf).candles;
        const htf = loadRates(symbol, HTF[tf]).candles;
        const t0 = Date.now();
        const trades = simulate(symbol, tf, main, htf);
        const split = main[Math.floor(main.length * 0.7)].ts;
        trades.forEach((t) => { t.sample = t.ts < split ? 'in' : 'out'; });
        all.push(...trades);
        const from = new Date(main[0].ts).toISOString().slice(0, 10);
        console.error(`${symbol} ${tf}: ${main.length} velas desde ${from}, ${trades.length} operaciones (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
      } catch (err) {
        console.error(`${symbol} ${tf}: ${err.message}`);
      }
    }
  }
  fs.writeFileSync(path.join(cacheDir, `trades-${SYMBOLS.join('_')}-${TFS.join('_')}.json`), JSON.stringify(all));
  report(all);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
