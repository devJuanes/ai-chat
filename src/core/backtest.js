import { closedCandles } from './traffic.js';
import { breakoutSignal, londonOpenSignal, pullbackSignal } from './strategies.js';

const RUNNERS = {
  'ema-pullback': pullbackSignal,
  'atr-breakout': breakoutSignal,
  'london-open': londonOpenSignal,
};

function hit(trade, candle) {
  if (trade.direction === 'buy') {
    if (candle.low <= trade.stopLoss) return { price: trade.stopLoss, result: 'sl' };
    if (candle.high >= trade.takeProfit) return { price: trade.takeProfit, result: 'tp' };
  } else {
    if (candle.high >= trade.stopLoss) return { price: trade.stopLoss, result: 'sl' };
    if (candle.low <= trade.takeProfit) return { price: trade.takeProfit, result: 'tp' };
  }
  return null;
}

export function runBacktest({ candles, htfCandles, strategyId, spread = 0, commission = 0, slippage = 0 }) {
  const tf = closedCandles(candles);
  const htf = closedCandles(htfCandles);
  const runner = RUNNERS[strategyId];
  const trades = [];
  if (!runner || tf.length < 220) {
    return { trades, stats: emptyStats() };
  }

  let open = null;
  for (let i = 210; i < tf.length; i += 1) {
    const slice = tf.slice(0, i + 1);
    const candle = tf[i];
    if (open) {
      const closed = hit(open, candle);
      if (closed) {
        const raw = open.direction === 'buy'
          ? closed.price - open.entry
          : open.entry - closed.price;
        const cost = Number(spread) + Number(commission) + Number(slippage);
        const pnl = raw - cost;
        const risk = Math.abs(open.entry - open.stopLoss) || 1;
        trades.push({
          ...open,
          exit: closed.price,
          result: closed.result,
          pnl,
          r: pnl / risk,
          closedAt: candle.ts,
        });
        open = null;
      }
      continue;
    }
    const signal = runner(slice, htf.filter((row) => row.ts <= candle.ts));
    if (!signal) continue;
    open = { ...signal, openedAt: candle.ts };
  }

  return { trades, stats: summarize(trades) };
}

function emptyStats() {
  return {
    trades: 0,
    winRate: null,
    profitFactor: null,
    expectancyR: null,
    maxDrawdown: null,
    worstStreak: 0,
    equityCurve: [],
  };
}

export function summarize(trades) {
  if (!trades.length) return emptyStats();
  let equity = 0;
  let peak = 0;
  let maxDd = 0;
  let wins = 0;
  let grossWin = 0;
  let grossLoss = 0;
  let streak = 0;
  let worst = 0;
  let sumR = 0;
  const curve = [];
  for (const trade of trades) {
    equity += trade.pnl;
    peak = Math.max(peak, equity);
    maxDd = Math.max(maxDd, peak - equity);
    sumR += trade.r;
    if (trade.pnl > 0) {
      wins += 1;
      grossWin += trade.pnl;
      streak = 0;
    } else {
      grossLoss += Math.abs(trade.pnl);
      streak += 1;
      worst = Math.max(worst, streak);
    }
    curve.push(Number(equity.toFixed(4)));
  }
  return {
    trades: trades.length,
    winRate: wins / trades.length,
    profitFactor: grossLoss === 0 ? null : grossWin / grossLoss,
    expectancyR: sumR / trades.length,
    maxDrawdown: maxDd,
    worstStreak: worst,
    equityCurve: curve,
  };
}

export function verifiedRule({ backtestTrades, years, forwardTrades, profitFactor, drawdownPct }) {
  return backtestTrades >= 200
    && years >= 3
    && forwardTrades >= 50
    && profitFactor > 1.2
    && drawdownPct < 25;
}
