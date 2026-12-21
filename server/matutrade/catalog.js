export const MARKETS = [
  { id: 'crypto', label: 'Cripto' },
  { id: 'fx', label: 'Divisas' },
  { id: 'equity', label: 'Acciones' },
];

export const INSTRUMENTS = [
  { symbol: 'BTCUSDT', name: 'Bitcoin', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'ETHUSDT', name: 'Ether', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'SOLUSDT', name: 'Solana', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'BNBUSDT', name: 'BNB', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'XRPUSDT', name: 'XRP', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'ADAUSDT', name: 'Cardano', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'DOGEUSDT', name: 'Dogecoin', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'AVAXUSDT', name: 'Avalanche', market: 'crypto', quote: 'USDT', source: 'binance' },
  { symbol: 'USDCOP', name: 'Dólar / peso', market: 'fx', quote: 'COP', source: 'fx', base: 'USD', counter: 'COP' },
  { symbol: 'USDMXN', name: 'Dólar / peso MX', market: 'fx', quote: 'MXN', source: 'fx', base: 'USD', counter: 'MXN' },
  { symbol: 'EURUSD', name: 'Euro / dólar', market: 'fx', quote: 'USD', source: 'fx', base: 'EUR', counter: 'USD' },
  { symbol: 'GBPUSD', name: 'Libra / dólar', market: 'fx', quote: 'USD', source: 'fx', base: 'GBP', counter: 'USD' },
  { symbol: 'USDJPY', name: 'Dólar / yen', market: 'fx', quote: 'JPY', source: 'fx', base: 'USD', counter: 'JPY' },
  { symbol: 'USDBRL', name: 'Dólar / real', market: 'fx', quote: 'BRL', source: 'fx', base: 'USD', counter: 'BRL' },
  { symbol: 'AAPL', name: 'Apple', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'MSFT', name: 'Microsoft', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'NVDA', name: 'NVIDIA', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'TSLA', name: 'Tesla', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'AMZN', name: 'Amazon', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'GOOGL', name: 'Alphabet', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'META', name: 'Meta', market: 'equity', quote: 'USD', source: 'yahoo' },
  { symbol: 'NFLX', name: 'Netflix', market: 'equity', quote: 'USD', source: 'yahoo' },
];

export function marketLabel(id) {
  return MARKETS.find((item) => item.id === id)?.label || id;
}

export function getInstrument(symbol) {
  const key = String(symbol || '')
    .trim()
    .toUpperCase();
  return INSTRUMENTS.find((item) => item.symbol === key) || null;
}

export function findInstruments(query) {
  const q = String(query || '')
    .trim()
    .toLowerCase();
  if (!q) return INSTRUMENTS;
  return INSTRUMENTS.filter((item) =>
    [item.symbol, item.name, item.market, marketLabel(item.market)]
      .join(' ')
      .toLowerCase()
      .includes(q)
  );
}
