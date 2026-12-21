// Estrategias de seguimiento de tendencia probadas con scripts/strategy-lab.mjs sobre el historial de MT5.
// El laboratorio y el motor de señales usan ESTE mismo código, así lo que se ofrece es exactamente lo que se probó.
import { atr, ema, rsi } from './indicators.js';

function rollMax(values, n) {
  const out = new Array(values.length).fill(null);
  for (let i = n; i < values.length; i += 1) { let m = -Infinity; for (let k = i - n; k < i; k += 1) m = Math.max(m, values[k]); out[i] = m; }
  return out;
}
function rollMin(values, n) {
  const out = new Array(values.length).fill(null);
  for (let i = n; i < values.length; i += 1) { let m = Infinity; for (let k = i - n; k < i; k += 1) m = Math.min(m, values[k]); out[i] = m; }
  return out;
}

export function prepare(candles) {
  const c = candles.map((x) => x.close);
  return {
    c,
    h: candles.map((x) => x.high),
    l: candles.map((x) => x.low),
    o: candles.map((x) => x.open),
    ema20: ema(c, 20), ema50: ema(c, 50), ema200: ema(c, 200),
    atr14: atr(candles, 14), rsi2: rsi(c, 2), rsi14: rsi(c, 14),
    hi20: rollMax(candles.map((x) => x.high), 20), lo20: rollMin(candles.map((x) => x.low), 20),
    hi55: rollMax(candles.map((x) => x.high), 55), lo55: rollMin(candles.map((x) => x.low), 55),
  };
}

// Cada estrategia: (ind, i) → { dir, slAtr, tpAtr } o null. Todas con stop y objetivo fijos (ejecutables en MT5).
export const STRATS = {
  // Ruptura de 20 velas a favor de la EMA 200.
  'donchian20-2r': (d, i) => {
    if (d.c[i] > d.hi20[i] && d.c[i] > d.ema200[i]) return { dir: 1, slAtr: 2, tpAtr: 4 };
    if (d.c[i] < d.lo20[i] && d.c[i] < d.ema200[i]) return { dir: -1, slAtr: 2, tpAtr: 4 };
    return null;
  },
  // Ruptura de 55 velas (tortuga), objetivo amplio.
  'donchian55-3r': (d, i) => {
    if (d.c[i] > d.hi55[i] && d.c[i] > d.ema200[i]) return { dir: 1, slAtr: 2, tpAtr: 6 };
    if (d.c[i] < d.lo55[i] && d.c[i] < d.ema200[i]) return { dir: -1, slAtr: 2, tpAtr: 6 };
    return null;
  },
  // Reversión RSI(2) a favor de la tendencia mayor, objetivo corto.
  'rsi2-revert': (d, i) => {
    if (d.c[i] > d.ema200[i] && d.rsi2[i] < 10) return { dir: 1, slAtr: 2, tpAtr: 1 };
    if (d.c[i] < d.ema200[i] && d.rsi2[i] > 90) return { dir: -1, slAtr: 2, tpAtr: 1 };
    return null;
  },
  // Retroceso a la EMA 20 en tendencia (EMA 50 > 200) con cierre a favor, stop amplio.
  'pullback-ema20': (d, i) => {
    const up = d.ema50[i] > d.ema200[i] && d.l[i] <= d.ema20[i] && d.c[i] > d.ema20[i] && d.c[i] > d.o[i];
    const dn = d.ema50[i] < d.ema200[i] && d.h[i] >= d.ema20[i] && d.c[i] < d.ema20[i] && d.c[i] < d.o[i];
    if (up) return { dir: 1, slAtr: 2, tpAtr: 3 };
    if (dn) return { dir: -1, slAtr: 2, tpAtr: 3 };
    return null;
  },
  // Impulso: RSI 14 cruza 55/45 a favor de la tendencia.
  'momentum-rsi': (d, i) => {
    if (d.ema50[i] > d.ema200[i] && d.rsi14[i - 1] < 55 && d.rsi14[i] >= 55) return { dir: 1, slAtr: 1.5, tpAtr: 3 };
    if (d.ema50[i] < d.ema200[i] && d.rsi14[i - 1] > 45 && d.rsi14[i] <= 45) return { dir: -1, slAtr: 1.5, tpAtr: 3 };
    return null;
  },
};


export const LAB_NAMES = {
  'pullback-ema20': 'Retroceso a la EMA 20',
  'donchian20-2r': 'Ruptura de 20 velas',
  'donchian55-3r': 'Ruptura de 55 velas',
  'rsi2-revert': 'Reversión RSI 2',
  'momentum-rsi': 'Impulso RSI',
};

const REASON = {
  'pullback-ema20': 'Tendencia con EMA 50 sobre/bajo EMA 200; el precio tocó la EMA 20 y cerró a favor.',
  'donchian20-2r': 'Cierre fuera del rango de las últimas 20 velas, a favor de la EMA 200.',
  'donchian55-3r': 'Cierre fuera del rango de las últimas 55 velas, a favor de la EMA 200.',
  'rsi2-revert': 'RSI 2 extremo a favor de la EMA 200.',
  'momentum-rsi': 'El RSI 14 cruzó 55/45 a favor de la tendencia (EMA 50 vs EMA 200).',
};

/** Señal de la última vela CERRADA para una estrategia del laboratorio, con stop y objetivo fijos por ATR. */
export function labSignal(id, closedCandles) {
  const strat = STRATS[id];
  if (!strat || closedCandles.length < 210) return null;
  const d = prepare(closedCandles);
  const i = closedCandles.length - 1;
  const a = d.atr14[i];
  if (!a || d.ema200[i] == null) return null;
  const sig = strat(d, i);
  if (!sig) return null;
  const entry = closedCandles[i].close;
  const risk = sig.slAtr * a;
  return {
    strategyId: id,
    direction: sig.dir > 0 ? 'buy' : 'sell',
    entry,
    stopLoss: entry - sig.dir * risk,
    takeProfit: entry + sig.dir * sig.tpAtr * a,
    reason: `${REASON[id]} Stop a ${sig.slAtr} ATR y objetivo a ${sig.tpAtr} ATR.`,
  };
}
