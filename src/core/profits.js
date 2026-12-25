/** Ganancias: cómo se clasifica un producto y cómo se agrupa el tiempo. Sin red ni pantalla. */
import { WHOLE, money } from './matienda.js';

/** Dinero que no se parte entre el signo y el número al cambiar de línea. */
export const cashOf = (value, currency) => money(value, currency).replaceAll(' ', '\u00a0');

/** Por debajo de este margen, la ganancia es poquita. */
export const LOW_MARGIN = 15;
/** El margen que se propone cuando un precio no alcanza. */
export const GOOD_MARGIN = 25;

/** Lo que deja una unidad: { unit, margin, group }. Sin precio o sin costo no hay cuenta que hacer. */
export function unitProfit(price, cost) {
  if (!cost) return { unit: 0, margin: 0, group: 'sin' };
  if (!price) return { unit: 0, margin: 0, group: '' };
  const unit = price - cost;
  const margin = (unit / price) * 100;
  return { unit, margin, group: unit < 0 ? 'pierde' : unit === 0 ? 'nada' : margin < LOW_MARGIN ? 'poco' : 'bien' };
}

/** Precio redondo con el que un producto deja ese margen. */
export function priceFor(cost, currency = 'COP', margin = GOOD_MARGIN) {
  const step = WHOLE.has(currency) ? 10000 : 50;
  return Math.ceil(Math.round(cost / (1 - margin / 100)) / step) * step;
}

const DAY = 86400000;
const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time) => new Date(time).toISOString().slice(0, 10);

/**
 * Junta los días con ventas en barras que se puedan leer: por día, por semana o por mes según lo largo del periodo.
 * rows: [{ day: '2026-12-01', sales, costed, cost, orders }]. Los días sin ventas quedan en cero.
 */
export function bucketsOf(rows, today, days = 0) {
  const end = toTime(today);
  const first = days ? end - (days - 1) * DAY : Math.min(end - 6 * DAY, ...rows.map((row) => toTime(row.day)));
  const span = Math.round((end - first) / DAY) + 1;
  const by = span <= 31 ? 'dia' : span <= 182 ? 'semana' : 'mes';
  const list = [];
  if (by === 'mes') {
    let [year, month] = toDay(first).split('-').map(Number);
    while (Date.UTC(year, month - 1, 1) <= end) {
      list.push([Date.UTC(year, month - 1, 1), Math.min(end, Date.UTC(year, month, 0))]);
      month += 1;
      if (month > 12) { month = 1; year += 1; }
    }
  } else {
    const size = (by === 'dia' ? 1 : 7) * DAY;
    // Las semanas terminan hoy, para que la última barra no salga incompleta.
    for (let to = end; to >= first; to -= size) list.unshift([Math.max(first, to - size + DAY), to]);
  }
  const bars = list.map(([from, to]) => ({ from: toDay(from), to: toDay(to), orders: 0, sales: 0, costed: 0, cost: 0, profit: 0 }));
  for (const row of rows) {
    const bar = bars.find((one) => row.day >= one.from && row.day <= one.to);
    if (!bar) continue;
    for (const key of ['orders', 'sales', 'costed', 'cost']) bar[key] += row[key];
    bar.profit = bar.costed - bar.cost;
  }
  return { by, bars };
}
