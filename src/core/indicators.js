export function sma(values, period) {
  const out = Array(values.length).fill(null);
  if (period <= 0) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export function ema(values, period) {
  const out = Array(values.length).fill(null);
  if (values.length < period || period <= 0) return out;
  const k = 2 / (period + 1);
  let prev = 0;
  for (let i = 0; i < period; i += 1) prev += values[i];
  prev /= period;
  out[period - 1] = prev;
  for (let i = period; i < values.length; i += 1) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function trueRange(candles) {
  return candles.map((candle, index) => {
    if (index === 0) return candle.high - candle.low;
    const prev = candles[index - 1].close;
    return Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - prev),
      Math.abs(candle.low - prev)
    );
  });
}

export function atr(candles, period = 14) {
  const tr = trueRange(candles);
  const out = Array(candles.length).fill(null);
  if (candles.length < period) return out;
  let prev = 0;
  for (let i = 0; i < period; i += 1) prev += tr[i];
  prev /= period;
  out[period - 1] = prev;
  for (let i = period; i < candles.length; i += 1) {
    prev = (prev * (period - 1) + tr[i]) / period;
    out[i] = prev;
  }
  return out;
}

export function rsi(closes, period = 14) {
  const out = Array(closes.length).fill(null);
  if (closes.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i += 1) {
    const change = closes[i] - closes[i - 1];
    if (change >= 0) gain += change;
    else loss -= change;
  }
  gain /= period;
  loss /= period;
  out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  for (let i = period + 1; i < closes.length; i += 1) {
    const change = closes[i] - closes[i - 1];
    const up = change > 0 ? change : 0;
    const down = change < 0 ? -change : 0;
    gain = (gain * (period - 1) + up) / period;
    loss = (loss * (period - 1) + down) / period;
    out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  }
  return out;
}

export function adx(candles, period = 14) {
  const out = Array(candles.length).fill(null);
  if (candles.length < period * 2) return out;
  const plusDM = [0];
  const minusDM = [0];
  const tr = [candles[0].high - candles[0].low];
  for (let i = 1; i < candles.length; i += 1) {
    const up = candles[i].high - candles[i - 1].high;
    const down = candles[i - 1].low - candles[i].low;
    plusDM.push(up > down && up > 0 ? up : 0);
    minusDM.push(down > up && down > 0 ? down : 0);
    const prevClose = candles[i - 1].close;
    tr.push(Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - prevClose),
      Math.abs(candles[i].low - prevClose)
    ));
  }

  let trS = 0;
  let plusS = 0;
  let minusS = 0;
  for (let i = 1; i <= period; i += 1) {
    trS += tr[i];
    plusS += plusDM[i];
    minusS += minusDM[i];
  }

  const dx = [];
  const pushDx = (index) => {
    const plusDI = trS === 0 ? 0 : (100 * plusS) / trS;
    const minusDI = trS === 0 ? 0 : (100 * minusS) / trS;
    const sum = plusDI + minusDI;
    dx[index] = sum === 0 ? 0 : (100 * Math.abs(plusDI - minusDI)) / sum;
  };
  pushDx(period);

  for (let i = period + 1; i < candles.length; i += 1) {
    trS = trS - trS / period + tr[i];
    plusS = plusS - plusS / period + plusDM[i];
    minusS = minusS - minusS / period + minusDM[i];
    pushDx(i);
  }

  let adxValue = 0;
  for (let i = period; i < period * 2; i += 1) adxValue += dx[i] || 0;
  adxValue /= period;
  out[period * 2 - 1] = adxValue;
  for (let i = period * 2; i < candles.length; i += 1) {
    adxValue = (adxValue * (period - 1) + (dx[i] || 0)) / period;
    out[i] = adxValue;
  }
  return out;
}

export function lastNumber(values) {
  for (let i = values.length - 1; i >= 0; i -= 1) {
    if (values[i] != null && Number.isFinite(values[i])) return values[i];
  }
  return null;
}
