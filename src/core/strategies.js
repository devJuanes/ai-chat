import { atr, lastNumber } from './indicators.js';
import { closedCandles, trafficLight } from './traffic.js';

function swingLow(candles, bars) {
  return Math.min(...candles.slice(-bars).map((candle) => candle.low));
}

function swingHigh(candles, bars) {
  return Math.max(...candles.slice(-bars).map((candle) => candle.high));
}

function bogotaParts(ts) {
  const date = new Date(ts);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return {
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: get('weekday'),
  };
}

export function pullbackSignal(candles, htfCandles) {
  const tf = closedCandles(candles);
  const light = trafficLight(tf, htfCandles);
  if (light.state !== 'green' && light.state !== 'red') return null;
  if (tf.length < 12) return null;
  const last = tf[tf.length - 1];
  const zoneLow = Math.min(light.ema21, light.ema50);
  const zoneHigh = Math.max(light.ema21, light.ema50);
  const touched = last.low <= zoneHigh && last.high >= zoneLow;
  if (!touched) return null;
  const atrNow = light.atr || lastNumber(atr(tf, 14));
  if (!atrNow) return null;

  if (light.state === 'green' && last.close > light.ema50) {
    const swing = swingLow(tf, 10) - 0.2 * atrNow;
    const wide = last.close - 1.5 * atrNow;
    const stop = Math.min(swing, wide);
    const risk = last.close - stop;
    if (risk <= 0) return null;
    return {
      strategyId: 'ema-pullback',
      direction: 'buy',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close + 2 * risk,
      reason: 'Pullback alcista: el precio volvió a la zona de las medias y cerró a favor.',
    };
  }

  if (light.state === 'red' && last.close < light.ema50) {
    const swing = swingHigh(tf, 10) + 0.2 * atrNow;
    const wide = last.close + 1.5 * atrNow;
    const stop = Math.max(swing, wide);
    const risk = stop - last.close;
    if (risk <= 0) return null;
    return {
      strategyId: 'ema-pullback',
      direction: 'sell',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close - 2 * risk,
      reason: 'Pullback bajista: el precio volvió a la zona de las medias y cerró a favor.',
    };
  }
  return null;
}

export function breakoutSignal(candles, htfCandles) {
  const tf = closedCandles(candles);
  if (tf.length < 30) return null;
  const window = tf.slice(-13, -1);
  if (window.length < 12) return null;
  const atrNow = lastNumber(atr(tf, 14));
  if (!atrNow) return null;
  const high = Math.max(...window.map((candle) => candle.high));
  const low = Math.min(...window.map((candle) => candle.low));
  if (high - low >= 3 * atrNow) return null;
  const last = tf[tf.length - 1];
  const body = Math.abs(last.close - last.open);
  if (body <= 0.6 * atrNow) return null;
  const light = trafficLight(tf, htfCandles);
  if (last.close > high && light.state === 'green') {
    const stop = Math.min(low, last.close - 1.5 * atrNow);
    const risk = last.close - stop;
    return {
      strategyId: 'atr-breakout',
      direction: 'buy',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close + 2 * risk,
      reason: 'Ruptura alcista de un rango estrecho, con cuerpo suficiente.',
    };
  }
  if (last.close < low && light.state === 'red') {
    const stop = Math.max(high, last.close + 1.5 * atrNow);
    const risk = stop - last.close;
    return {
      strategyId: 'atr-breakout',
      direction: 'sell',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close - 2 * risk,
      reason: 'Ruptura bajista de un rango estrecho, con cuerpo suficiente.',
    };
  }
  return null;
}

export function londonOpenSignal(candles, htfCandles) {
  const tf = closedCandles(candles);
  if (tf.length < 20) return null;
  const last = tf[tf.length - 1];
  const clock = bogotaParts(last.ts);
  if (clock.weekday === 'Sat' || clock.weekday === 'Sun') return null;
  const minutes = clock.hour * 60 + clock.minute;
  if (minutes < 2 * 60 || minutes > 5 * 60) return null;

  const asia = tf.filter((candle) => {
    const part = bogotaParts(candle.ts);
    const mins = part.hour * 60 + part.minute;
    return mins >= 19 * 60 || mins < 2 * 60;
  }).slice(-32);
  if (asia.length < 4) return null;
  const high = Math.max(...asia.map((candle) => candle.high));
  const low = Math.min(...asia.map((candle) => candle.low));
  const range = high - low;
  if (range <= 0) return null;
  const light = trafficLight(tf, htfCandles);
  if (last.close > high && light.htfVector === 'bull') {
    const stop = last.close - range * 0.5;
    return {
      strategyId: 'london-open',
      direction: 'buy',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close + range,
      reason: 'Ruptura del rango asiático a favor del vector de 1 hora.',
    };
  }
  if (last.close < low && light.htfVector === 'bear') {
    const stop = last.close + range * 0.5;
    return {
      strategyId: 'london-open',
      direction: 'sell',
      entry: last.close,
      stopLoss: stop,
      takeProfit: last.close - range,
      reason: 'Ruptura bajista del rango asiático a favor del vector de 1 hora.',
    };
  }
  return null;
}

export function readMarket(candles, htfCandles) {
  const light = trafficLight(candles, htfCandles);
  const signals = [
    pullbackSignal(candles, htfCandles),
    breakoutSignal(candles, htfCandles),
    londonOpenSignal(candles, htfCandles),
  ].filter(Boolean);
  return { light, signals };
}
