import Decimal from 'decimal.js';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };

export function d(value) {
  if (value instanceof Decimal) return value;
  if (value == null || value === '') return new Decimal(0);
  return new Decimal(value);
}

export function money(value) {
  return d(value).toFixed(2);
}

export function floorToStep(value, step) {
  const unit = d(step);
  if (unit.lte(0)) return d(0);
  return d(value).div(unit).toDecimalPlaces(0, Decimal.ROUND_DOWN).mul(unit);
}
