// Laboratorio de estrategias sobre las velas de MT5 guardadas por scripts/mt5-backtest.mjs (.cache/mt5).
// Calcula los indicadores una sola vez por serie, así cada prueba tarda segundos.
// Reglas de selección fijadas ANTES de ver resultados (ver SELECT): se eligen con el 70 % inicial
// y el 30 % final se mira una sola vez con --oos.
// Uso: node scripts/strategy-lab.mjs            → solo tramo de ajuste
//      node scripts/strategy-lab.mjs --oos      → además el tramo fuera de muestra de las elegidas
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, STRATS } from '../src/core/labStrategies.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, '.cache', 'mt5');
const OOS = process.argv.includes('--oos');
const SYMBOLS = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'EURJPY', 'GBPJPY', 'XAUUSD', 'US30', 'NAS100', 'BTCUSD'];
const TFS = ['1h', '4h', '1d'];
const MAX_BARS = 120;
const SELECT = { minN: 300, minAvgR: 0.05, minPf: 1.1, minShareSymbolsUp: 0.6, oosMinN: 100, oosMinAvgR: 0 };
// Para llevarla a la app se pide más: +0,05 R fuera de muestra.
const APP_MIN_OOS_R = 0.05;

export const CLASS = (s) => (/XAU|XAG/.test(s) ? 'metales' : /US30|NAS|SPX|GER/.test(s) ? 'índices' : /BTC|ETH/.test(s) ? 'cripto' : 'forex');

export function run(candles, d, strat) {
  const trades = [];
  let open = null;
  for (let i = 210; i < candles.length; i += 1) {
    const bar = candles[i];
    if (open) {
      const slHit = open.dir > 0 ? bar.low <= open.sl : bar.high >= open.sl;
      const tpHit = open.dir > 0 ? bar.high >= open.tp : bar.low <= open.tp;
      let exit = null;
      if (slHit) exit = open.sl; else if (tpHit) exit = open.tp; else if (i - open.i >= MAX_BARS) exit = bar.close;
      if (exit != null) {
        trades.push({ ts: open.ts, r: ((exit - open.entry) * open.dir - open.cost) / open.risk, costR: open.cost / open.risk });
        open = null;
      }
      continue;
    }
    const a = d.atr14[i];
    if (!a || d.ema200[i] == null) continue;
    const sig = strat(d, i);
    if (!sig) continue;
    const entry = bar.close;
    const risk = sig.slAtr * a;
    open = { i, ts: bar.ts, dir: sig.dir, entry, risk, sl: entry - sig.dir * risk, tp: entry + sig.dir * sig.tpAtr * a, cost: (bar.spread || 0) * 1.2 };
  }
  return trades;
}

export function stats(list) {
  if (!list.length) return { n: 0, avgR: null, win: null, pf: null };
  const sum = list.reduce((s, t) => s + t.r, 0);
  const gw = list.filter((t) => t.r > 0).reduce((s, t) => s + t.r, 0);
  const gl = -list.filter((t) => t.r <= 0).reduce((s, t) => s + t.r, 0);
  return { n: list.length, avgR: +(sum / list.length).toFixed(3), win: +(list.filter((t) => t.r > 0).length / list.length * 100).toFixed(1), pf: gl ? +(gw / gl).toFixed(2) : null };
}

function main() {
  const rows = [];
  const bySymbol = {};
  for (const tf of TFS) {
    for (const symbol of SYMBOLS) {
      const file = path.join(cacheDir, `${symbol}_${tf}.json`);
      if (!fs.existsSync(file)) continue;
      const candles = JSON.parse(fs.readFileSync(file, 'utf8')).candles;
      const d = prepare(candles);
      const split = candles[Math.floor(candles.length * 0.7)].ts;
      for (const [id, strat] of Object.entries(STRATS)) {
        for (const t of run(candles, d, strat)) {
          const row = { id, tf, symbol, cls: CLASS(symbol), sample: t.ts < split ? 'in' : 'out', ...t };
          rows.push(row);
          (bySymbol[`${id}|${tf}|${symbol}`] ||= []).push(row);
        }
      }
    }
  }
  const groups = {};
  for (const r of rows) {
    (groups[`${r.id}|${r.tf}|todos`] ||= []).push(r);
    (groups[`${r.id}|${r.tf}|${r.cls}`] ||= []).push(r);
  }
  const app = {};
  const table = Object.entries(groups).map(([key, list]) => {
    const [id, tf, cls] = key.split('|');
    const a = stats(list.filter((t) => t.sample === 'in'));
    const syms = [...new Set(list.map((t) => t.symbol))].map((s) => stats((bySymbol[`${id}|${tf}|${s}`] || []).filter((t) => t.sample === 'in'))).filter((s) => s.n >= 10);
    const share = syms.length ? syms.filter((s) => s.avgR > 0).length / syms.length : 0;
    const chosen = a.n >= SELECT.minN && a.avgR >= SELECT.minAvgR && (a.pf ?? 0) >= SELECT.minPf && share >= SELECT.minShareSymbolsUp;
    const row = { key, in_n: a.n, in_win: a.win, in_avgR: a.avgR, in_pf: a.pf, symbolsUp: `${Math.round(share * 100)}%`, elegida: chosen ? 'SÍ' : '' };
    if (OOS && chosen) {
      const b = stats(list.filter((t) => t.sample === 'out'));
      const pasa = b.n >= SELECT.oosMinN && b.avgR > SELECT.oosMinAvgR;
      Object.assign(row, { out_n: b.n, out_win: b.win, out_avgR: b.avgR, out_pf: b.pf, pasa: pasa ? 'SÍ' : 'NO' });
      if (pasa && b.avgR >= APP_MIN_OOS_R) {
        // Se respalda la estrategia en cada instrumento de su grupo, con las cifras del grupo.
        const members = cls === 'todos' ? SYMBOLS : SYMBOLS.filter((s) => CLASS(s) === cls);
        for (const s of members) app[`${id}|${tf}|${s}`] = { in: a, out: { ...b, win: b.win }, backed: true, source: `laboratorio · grupo ${cls}` };
      }
    }
    return row;
  }).sort((x, y) => (y.in_avgR ?? -9) - (x.in_avgR ?? -9));
  console.log(`Regla de selección: ${JSON.stringify(SELECT)}`);
  console.table(table);
  if (OOS && Object.keys(app).length) {
    const file = path.join(root, 'server', 'matutrade', 'backtest-validated.json');
    const current = JSON.parse(fs.readFileSync(file, 'utf8'));
    // Si un instrumento queda en dos grupos (p. ej. oro y "todos"), gana el de mejor resultado fuera de muestra.
    for (const [k, v] of Object.entries(app)) if (!current.combos[k]?.backed || current.combos[k].out.avgR < v.out.avgR) current.combos[k] = v;
    current.labAt = new Date().toISOString();
    fs.writeFileSync(file, JSON.stringify(current, null, 1));
    console.log(`Respaldadas para la app: ${[...new Set(Object.keys(app).map((k) => k.split('|').slice(0, 2).join(' ')))].join(', ')}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
