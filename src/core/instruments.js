/** Especificaciones de referencia. Coinciden con las semillas de MatuDB. */

const FX = (symbol, name, pipSize, pipValue, decimals, quote = 'USD') => ({
  symbol,
  name,
  assetClass: 'forex',
  contractSize: 100000,
  pipSize,
  pipValuePerLot: pipValue,
  minLot: 0.01,
  lotStep: 0.01,
  decimals,
  quote,
});

const STOCK = (symbol, name) => ({
  symbol,
  name,
  assetClass: 'stock',
  contractSize: 1,
  pipSize: 0.01,
  pipValuePerLot: 0.01,
  minLot: 1,
  lotStep: 1,
  decimals: 2,
  quote: 'USD',
});

export const INSTRUMENT_SPECS = [
  FX('EURUSD', 'Euro / dólar', 0.0001, 10, 5),
  FX('GBPUSD', 'Libra / dólar', 0.0001, 10, 5),
  FX('USDJPY', 'Dólar / yen', 0.01, 9.1, 3, 'JPY'),
  FX('USDCAD', 'Dólar / dólar canadiense', 0.0001, 7.4, 5, 'CAD'),
  FX('AUDUSD', 'Dólar australiano / dólar', 0.0001, 10, 5),
  FX('NZDUSD', 'Dólar neozelandés / dólar', 0.0001, 10, 5),
  FX('EURGBP', 'Euro / libra', 0.0001, 12.7, 5, 'GBP'),
  FX('EURJPY', 'Euro / yen', 0.01, 9.1, 3, 'JPY'),
  FX('GBPJPY', 'Libra / yen', 0.01, 9.1, 3, 'JPY'),
  FX('USDCHF', 'Dólar / franco', 0.0001, 11.2, 5, 'CHF'),
  FX('USDCOP', 'Dólar / peso', 1, 25, 2, 'COP'),
  FX('USDMXN', 'Dólar / peso mexicano', 0.0001, 5.8, 5, 'MXN'),
  FX('USDBRL', 'Dólar / real', 0.0001, 1.9, 5, 'BRL'),
  { symbol: 'XAUUSD', name: 'Oro', assetClass: 'metal', contractSize: 100, pipSize: 0.01, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 2, quote: 'USD' },
  { symbol: 'XAGUSD', name: 'Plata', assetClass: 'metal', contractSize: 5000, pipSize: 0.001, pipValuePerLot: 5, minLot: 0.01, lotStep: 0.01, decimals: 3, quote: 'USD' },
  { symbol: 'US30', name: 'Dow Jones', assetClass: 'index', contractSize: 1, pipSize: 1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 1, quote: 'USD' },
  { symbol: 'NAS100', name: 'Nasdaq 100', assetClass: 'index', contractSize: 1, pipSize: 1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 1, quote: 'USD' },
  { symbol: 'SPX500', name: 'S&P 500', assetClass: 'index', contractSize: 1, pipSize: 0.1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 1, quote: 'USD' },
  { symbol: 'GER40', name: 'DAX', assetClass: 'index', contractSize: 1, pipSize: 0.1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 1, quote: 'EUR' },
  { symbol: 'BTCUSD', name: 'Bitcoin', assetClass: 'crypto', contractSize: 1, pipSize: 1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 2, quote: 'USD' },
  { symbol: 'ETHUSD', name: 'Ether', assetClass: 'crypto', contractSize: 1, pipSize: 0.1, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 2, quote: 'USD' },
  { symbol: 'SOLUSD', name: 'Solana', assetClass: 'crypto', contractSize: 1, pipSize: 0.01, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 3, quote: 'USD' },
  { symbol: 'BNBUSD', name: 'BNB', assetClass: 'crypto', contractSize: 1, pipSize: 0.01, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 2, quote: 'USD' },
  { symbol: 'XRPUSD', name: 'XRP', assetClass: 'crypto', contractSize: 1, pipSize: 0.0001, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 4, quote: 'USD' },
  { symbol: 'ADAUSD', name: 'Cardano', assetClass: 'crypto', contractSize: 1, pipSize: 0.0001, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 4, quote: 'USD' },
  { symbol: 'DOGEUSD', name: 'Dogecoin', assetClass: 'crypto', contractSize: 1, pipSize: 0.00001, pipValuePerLot: 1, minLot: 0.01, lotStep: 0.01, decimals: 5, quote: 'USD' },
  STOCK('AAPL', 'Apple'),
  STOCK('MSFT', 'Microsoft'),
  STOCK('NVDA', 'NVIDIA'),
  STOCK('TSLA', 'Tesla'),
  STOCK('AMZN', 'Amazon'),
  STOCK('GOOGL', 'Alphabet'),
  STOCK('META', 'Meta'),
  STOCK('NFLX', 'Netflix'),
  STOCK('AMD', 'AMD'),
  STOCK('JPM', 'JPMorgan'),
  STOCK('XOM', 'Exxon'),
  STOCK('KO', 'Coca-Cola'),
  STOCK('DIS', 'Disney'),
  STOCK('BA', 'Boeing'),
];

const BY_SYMBOL = new Map(INSTRUMENT_SPECS.map((item) => [item.symbol, item]));

export function specOf(symbol) {
  return BY_SYMBOL.get(String(symbol || '').trim().toUpperCase()) || null;
}

export function specFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    assetClass: row.asset_class || row.assetClass,
    contractSize: Number(row.contract_size ?? row.contractSize),
    pipSize: Number(row.pip_size ?? row.pipSize),
    pipValuePerLot: Number(row.pip_value_per_lot ?? row.pipValuePerLot),
    minLot: Number(row.min_lot ?? row.minLot),
    lotStep: Number(row.lot_step ?? row.lotStep),
    decimals: Number(row.decimals),
    quote: row.quote_currency || row.quote || 'USD',
  };
}
