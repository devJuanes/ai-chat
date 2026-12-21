// Auditoría: backtest de las estrategias con spread sobre los datos disponibles. Uso: node scripts/audit-backtest.mjs
import { getChartBundle } from '../server/matutrade/market.js';
import { runBacktest, summarize } from '../src/core/backtest.js';
import { specOf } from '../src/core/instruments.js';
// Costo típico por operación (spread + deslizamiento) en precio.
const COST = { EURUSD: 0.00014, GBPUSD: 0.00018, USDJPY: 0.016, USDCAD: 0.0002, AUDUSD: 0.00016, NZDUSD: 0.0002, EURGBP: 0.00018, EURJPY: 0.022, GBPJPY: 0.03, USDCHF: 0.0002, XAUUSD: 0.35, XAGUSD: 0.035, US30: 3, NAS100: 2, SPX500: 0.6, GER40: 1.5 };
const symbols = Object.keys(COST).concat(['BTCUSD', 'ETHUSD']);
const costOf = (s, price) => COST[s] ?? price * 0.0006;
const rows = [];
const all = {};
for (const tf of ['15m', '1h', '4h']) {
  for (const s of symbols) {
    let b; try { b = await getChartBundle(s, tf); } catch { continue; }
    if (b.demo || b.candles.length < 230) continue;
    const flat = b.candles.filter((c) => c.high === c.low).length / b.candles.length;
    for (const strategyId of ['ema-pullback', 'atr-breakout', 'london-open']) {
      const res = runBacktest({ candles: b.candles, htfCandles: b.htfCandles, strategyId, spread: costOf(s, b.candles.at(-1).close) });
      const pip = specOf(s)?.pipSize || 1;
      for (const t of res.trades) {
        const k = `${strategyId}|${tf}`; (all[k] ||= []).push(t);
        t.slPips = Math.abs(t.entry - t.stopLoss) / pip; t.costR = costOf(s, t.entry) / Math.abs(t.entry - t.stopLoss);
      }
      if (res.trades.length) rows.push({ tf, s, strategyId, n: res.trades.length, win: +(res.stats.winRate * 100).toFixed(0), expR: +res.stats.expectancyR.toFixed(2), flatPct: +(flat * 100).toFixed(0) });
    }
  }
}
const summary = Object.entries(all).map(([k, tr]) => { const st = summarize(tr); return { k, n: st.trades, win: +(st.winRate * 100).toFixed(1), expR: +st.expectancyR.toFixed(3), pf: st.profitFactor ? +st.profitFactor.toFixed(2) : null, medSlPips: +tr.map((t) => t.slPips).sort((a, b) => a - b)[Math.floor(tr.length / 2)].toFixed(1), medCostR: +tr.map((t) => t.costR).sort((a, b) => a - b)[Math.floor(tr.length / 2)].toFixed(2) }; });
console.table(summary);
console.table(rows.filter((r) => /USD|JPY|GBP|CHF|CAD/.test(r.s) && r.tf === '15m').slice(0, 30));
process.exit(0);
