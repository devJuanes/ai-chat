// Costo típico de una operación (spread + deslizamiento) en unidades de precio.
// Sirve para descartar señales cuyo stop es tan corto que el costo se come la operación.
const COST = {
  EURUSD: 0.00014, GBPUSD: 0.00018, USDJPY: 0.016, USDCAD: 0.0002, AUDUSD: 0.00016, NZDUSD: 0.0002,
  EURGBP: 0.00018, EURJPY: 0.022, GBPJPY: 0.03, USDCHF: 0.0002, USDCOP: 12, USDMXN: 0.004, USDBRL: 0.004,
  XAUUSD: 0.35, XAGUSD: 0.035, US30: 3, NAS100: 2, SPX500: 0.6, GER40: 1.5,
};

/** Costo en precio. Si no está en la tabla: 0,06 % del precio (cripto y acciones). */
export function costOf(symbol, price) {
  return COST[String(symbol || '').toUpperCase()] ?? Math.abs(Number(price) || 0) * 0.0006;
}

/** Qué parte del riesgo (distancia al stop) se va en costos. */
export function costShare(symbol, entry, stopLoss) {
  const risk = Math.abs(Number(entry) - Number(stopLoss));
  return risk > 0 ? costOf(symbol, entry) / risk : Infinity;
}
