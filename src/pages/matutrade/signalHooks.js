import { useCallback, useEffect, useState } from 'react';
import { calcLot } from '../../core/lot.js';
import { specOf } from '../../core/instruments.js';
import { desk } from './deskApi';

const CACHE = 'mt-best-signal';

function readCache() {
  try { return JSON.parse(sessionStorage.getItem(CACHE) || 'null'); } catch { return null; }
}

/** Mejor señal pendiente (una a la vez) + riesgo máximo del usuario. */
export function useBestSignal(token) {
  const [state, setState] = useState(readCache);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [mt5, setMt5] = useState(null);
  const [notice, setNotice] = useState('');

  const apply = useCallback((json) => {
    setState(json);
    try { sessionStorage.setItem(CACHE, JSON.stringify(json)); } catch { /* lleno */ }
    return json;
  }, []);

  const reload = useCallback(() => desk(token, '/desk/signal').then(apply).catch((err) => setError(err.message)), [token, apply]);
  const reloadMt5 = useCallback(() => desk(token, '/desk/mt5').then(setMt5).catch((err) => setMt5({ ok: false, error: err.message })), [token]);

  useEffect(() => {
    reload();
    reloadMt5();
    const id = setInterval(() => { if (!document.hidden) reload(); }, 60_000);
    return () => clearInterval(id);
  }, [reload, reloadMt5]);

  const decide = async (decision, extra = {}) => {
    if (!state?.signal) return null;
    setBusy(decision);
    setError('');
    try {
      const json = await desk(token, '/desk/signal/decision', { method: 'POST', body: { decision, signal: state.signal, ...extra } });
      if (json.order) {
        const side = json.order.direction === 'buy' ? 'compra' : 'venta';
        setNotice(`Orden abierta en MT5: ${side} ${json.order.volume} ${json.order.symbol}, ticket ${json.order.ticket}.`);
      } else {
        setNotice('');
      }
      if (json.journalWarning) setError(json.journalWarning);
      return apply(json);
    } catch (err) {
      setError(err.message);
      reloadMt5();
      return null;
    } finally {
      setBusy('');
    }
  };

  const preview = async () => {
    if (!state?.signal) return null;
    setBusy('preview');
    setError('');
    try {
      const json = await desk(token, '/desk/signal/preview', { method: 'POST', body: { signal: state.signal } });
      setMt5({ ok: true, account: json.account });
      return json;
    } catch (err) {
      setError(err.message);
      reloadMt5();
      return null;
    } finally {
      setBusy('');
    }
  };

  const saveRisk = async (maxLossUsd) => {
    setBusy('risk');
    setError('');
    try {
      await desk(token, '/desk/risk', { method: 'PUT', body: { maxLossUsd } });
      await reload();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy('');
    }
  };

  return { ...(state || {}), loaded: Boolean(state), busy, error, notice, mt5, decide, preview, saveRisk, reload, reloadMt5 };
}

/** Calcula lote, pips y dinero de una señal con la pérdida máxima del usuario. */
export function sizeSignal(signal, symbol, maxLossUsd) {
  if (!signal) return null;
  if (signal.lot != null && signal.slPips != null) return signal;
  const spec = specOf(symbol);
  const pip = spec?.pipSize || 0.0001;
  const base = { capital: 1000, entry: signal.entry, stopLoss: signal.stopLoss, takeProfit: signal.takeProfit, instrument: spec };
  const wanted = calcLot({ ...base, riskUsd: maxLossUsd || 10 });
  const minLossUsd = spec ? Math.round((Math.abs(signal.entry - signal.stopLoss) / pip) * spec.pipValuePerLot * spec.minLot * 100) / 100 : null;
  const tooSmall = !(Number(wanted.lot) > 0) || (spec && Number(wanted.lot) < spec.minLot);
  const calc = tooSmall && spec ? calcLot({ ...base, riskUsd: minLossUsd * 1.001 }) : wanted;
  return {
    ...signal,
    symbol,
    lot: calc.lot,
    lossUsd: calc.lossUsd,
    gainUsd: calc.gainUsd,
    rewardRisk: calc.rewardRisk,
    slPips: Math.abs(signal.entry - signal.stopLoss) / pip,
    tpPips: Math.abs(signal.takeProfit - signal.entry) / pip,
    lotTooSmall: tooSmall,
    minLot: spec?.minLot,
    minLossUsd,
  };
}
