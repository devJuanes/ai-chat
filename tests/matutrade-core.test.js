import test from 'node:test';
import assert from 'node:assert/strict';
import { calcLot, levelError, validateLevels } from '../src/core/lot.js';
import { specOf } from '../src/core/instruments.js';
import { ema, rsi } from '../src/core/indicators.js';
import { trafficLight } from '../src/core/traffic.js';
import { summarize, verifiedRule } from '../src/core/backtest.js';
import { can } from '../src/core/plans.js';

const eurusd = specOf('EURUSD');

test('lote EURUSD del caso de prueba', () => {
  const result = calcLot({
    capital: 1000,
    riskPct: 1,
    entry: 1.07,
    stopLoss: 1.068,
    takeProfit: 1.074,
    instrument: eurusd,
  });
  assert.equal(result.lot, '0.05');
  assert.equal(result.lossUsd, '10.00');
  assert.equal(result.gainUsd, '20.00');
  assert.equal(result.rewardRisk, '2.00');
  assert.equal(result.riskUsd, '10.00');
});

test('compra exige stop debajo y objetivo arriba', () => {
  assert.equal(validateLevels('buy', 1.07, 1.068, 1.074), true);
  assert.equal(validateLevels('buy', 1.07, 1.072, 1.074), false);
  assert.match(levelError('sell', 1.07, 1.068, 1.074), /venta/);
});

test('EMA de una serie constante se queda en el mismo valor', () => {
  const series = ema(Array(30).fill(10), 9);
  assert.equal(series[8], 10);
  assert.equal(series[29], 10);
});

test('RSI queda entre 0 y 100', () => {
  const closes = Array.from({ length: 40 }, (_, i) => 100 + Math.sin(i / 3));
  const values = rsi(closes, 14).filter((value) => value != null);
  assert.ok(values.length > 0);
  for (const value of values) {
    assert.ok(value >= 0 && value <= 100);
  }
});

test('sin velas suficientes el semáforo pide esperar', () => {
  const candles = Array.from({ length: 20 }, (_, i) => ({
    ts: i,
    open: 1,
    high: 1.1,
    low: 0.9,
    close: 1,
    isClosed: true,
  }));
  const light = trafficLight(candles, candles);
  assert.equal(light.state, 'gold');
});

test('estadísticas de backtest no inventan operaciones', () => {
  const stats = summarize([]);
  assert.equal(stats.trades, 0);
  assert.equal(stats.winRate, null);
});

test('la regla verificada exige muestra y factor de beneficio', () => {
  assert.equal(verifiedRule({
    backtestTrades: 200,
    years: 3,
    forwardTrades: 50,
    profitFactor: 1.3,
    drawdownPct: 20,
  }), true);
  assert.equal(verifiedRule({
    backtestTrades: 20,
    years: 3,
    forwardTrades: 50,
    profitFactor: 1.3,
    drawdownPct: 20,
  }), false);
});

test('el plan gratis limita alertas y Telegram', () => {
  assert.equal(can('free', 'alerts'), 3);
  assert.equal(can('free', 'alerts.telegram'), false);
  assert.equal(can('elite', 'backtest.walkForward'), true);
});
