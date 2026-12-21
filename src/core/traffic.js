import { adx, atr, ema, lastNumber } from './indicators.js';

export const HTF = {
  '1m': '15m',
  '5m': '1h',
  '15m': '1h',
  '1h': '4h',
  '4h': '1d',
  '1d': '1w',
  '1w': null,
};

export function closedCandles(candles) {
  const rows = Array.isArray(candles) ? candles : [];
  if (!rows.length) return [];
  const last = rows[rows.length - 1];
  if (last && last.isClosed === false) return rows.slice(0, -1);
  return rows;
}

function slopeUp(series, bars = 5) {
  const end = series.length - 1;
  const start = end - bars;
  if (start < 0 || series[end] == null || series[start] == null) return null;
  return series[end] - series[start];
}

export function trafficLight(candles, htfCandles) {
  const tf = closedCandles(candles);
  const htf = closedCandles(htfCandles);
  // La semanal no tiene temporalidad mayor: se confirma con sus propias medias.
  const confirm = htf.length >= 55 ? htf : tf;
  if (tf.length < 205 || confirm.length < 55) {
    return {
      state: 'gold',
      reason: 'Todavía no hay suficientes velas cerradas para leer el semáforo.',
      ema9: null,
      ema21: null,
      ema50: null,
      ema200: null,
      adx: null,
      atr: null,
      htfVector: 'flat',
    };
  }

  const closes = tf.map((candle) => candle.close);
  const ema9 = ema(closes, 9);
  const ema21 = ema(closes, 21);
  const ema50 = ema(closes, 50);
  const ema200 = ema(closes, 200);
  const atrSeries = atr(tf, 14);
  const adxSeries = adx(tf, 14);
  const e9 = lastNumber(ema9);
  const e21 = lastNumber(ema21);
  const e50 = lastNumber(ema50);
  const e200 = lastNumber(ema200);
  const atrNow = lastNumber(atrSeries);
  const adxNow = lastNumber(adxSeries);
  const slope = slopeUp(ema50, 5);

  const fanBull = e9 > e21 && e21 > e50 && e50 > e200 && slope > 0;
  const fanBear = e9 < e21 && e21 < e50 && e50 < e200 && slope < 0;

  const htfCloses = confirm.map((candle) => candle.close);
  const htfEma21 = lastNumber(ema(htfCloses, 21));
  const htfEma50 = lastNumber(ema(htfCloses, 50));
  const htfClose = confirm[confirm.length - 1].close;
  let htfVector = 'flat';
  if (htfClose > htfEma50 && htfEma21 > htfEma50) htfVector = 'bull';
  if (htfClose < htfEma50 && htfEma21 < htfEma50) htfVector = 'bear';

  const sideways = (adxNow != null && adxNow < 18)
    || (atrNow ? Math.abs(e9 - e50) / atrNow < 0.5 : true);

  let state = 'gold';
  let reason = 'El mercado no muestra una tendencia clara. Dorado es esperar.';
  if (!sideways && fanBull && htfVector === 'bull') {
    state = 'green';
    reason = 'Las medias están en abanico alcista y la temporalidad mayor confirma.';
  } else if (!sideways && fanBear && htfVector === 'bear') {
    state = 'red';
    reason = 'Las medias están en abanico bajista y la temporalidad mayor confirma.';
  } else if (sideways) {
    reason = 'El filtro de lateralidad pide esperar: ADX bajo o medias demasiado juntas.';
  }

  return {
    state,
    reason,
    ema9: e9,
    ema21: e21,
    ema50: e50,
    ema200: e200,
    adx: adxNow,
    atr: atrNow,
    htfVector,
    close: tf[tf.length - 1].close,
    ts: tf[tf.length - 1].ts,
  };
}

export function lightLabel(state) {
  if (state === 'green') return 'Verde · a favor del alza';
  if (state === 'red') return 'Rojo · a favor de la baja';
  return 'Dorado · esperar';
}

export function lightMark(state) {
  if (state === 'green') return '▲';
  if (state === 'red') return '▼';
  return '●';
}
