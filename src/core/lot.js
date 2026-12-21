import { Decimal, d, floorToStep, money } from './money.js';

export function validateLevels(direction, entry, stopLoss, takeProfit) {
  const e = d(entry);
  const sl = d(stopLoss);
  const tp = d(takeProfit);
  if (direction === 'buy') return sl.lt(e) && e.lt(tp);
  if (direction === 'sell') return tp.lt(e) && e.lt(sl);
  return false;
}

export function levelError(direction, entry, stopLoss, takeProfit) {
  if (validateLevels(direction, entry, stopLoss, takeProfit)) return '';
  if (direction === 'buy') return 'En una compra el stop va debajo de la entrada y el objetivo arriba.';
  if (direction === 'sell') return 'En una venta el objetivo va debajo de la entrada y el stop arriba.';
  return 'La dirección debe ser compra o venta.';
}

export function calcLot({ capital, riskPct, riskUsd, entry, stopLoss, takeProfit, instrument }) {
  if (!instrument) return { ok: false, error: 'Falta el instrumento.' };
  const risk = riskUsd != null && riskUsd !== ''
    ? d(riskUsd)
    : d(capital).mul(d(riskPct)).div(100);
  const distance = d(entry).minus(d(stopLoss)).abs();
  const pipSize = d(instrument.pipSize);
  const pipValue = d(instrument.pipValuePerLot);
  if (pipSize.lte(0) || pipValue.lte(0) || distance.lte(0)) {
    return { ok: false, error: 'El stop tiene que estar separado de la entrada.' };
  }
  const pips = distance.div(pipSize);
  const raw = risk.div(pips.mul(pipValue));
  const lot = floorToStep(raw, instrument.lotStep);
  const loss = lot.mul(pips).mul(pipValue);
  const rewardDistance = takeProfit == null || takeProfit === ''
    ? null
    : d(takeProfit).minus(d(entry)).abs();
  const rewardPips = rewardDistance ? rewardDistance.div(pipSize) : null;
  const gain = rewardPips ? lot.mul(rewardPips).mul(pipValue) : null;
  const rr = gain && loss.gt(0) ? gain.div(loss) : null;
  const warnings = [];
  if (d(riskPct || 0).gt(2)) warnings.push('El riesgo supera el 2 %.');
  if (rr && rr.lt(1.5)) warnings.push('La relación beneficio/riesgo es menor a 1.5.');
  if (lot.lt(instrument.minLot)) warnings.push('El lote queda por debajo del mínimo del instrumento.');
  return {
    ok: lot.gte(instrument.minLot) && risk.gt(0),
    riskUsd: money(risk),
    pips: pips.toFixed(2),
    lot: lot.toFixed(lotStepDigits(instrument.lotStep)),
    lossUsd: money(loss),
    gainUsd: gain ? money(gain) : null,
    rewardRisk: rr ? rr.toFixed(2) : null,
    warnings,
    error: lot.lt(instrument.minLot) ? 'El lote queda por debajo del mínimo.' : '',
  };
}

function lotStepDigits(step) {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

export function brokerPrice(price, offset) {
  return d(price).plus(d(offset || 0));
}

export function formatMt5Price(price, decimals) {
  return d(price).toFixed(Number(decimals) || 5);
}

export function rewardRisk(entry, stopLoss, takeProfit) {
  const risk = d(entry).minus(d(stopLoss)).abs();
  if (risk.lte(0)) return null;
  return d(takeProfit).minus(d(entry)).abs().div(risk);
}

export { Decimal };
