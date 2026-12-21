import { HTF } from '../../src/core/traffic.js';
import { INSTRUMENT_SPECS } from '../../src/core/instruments.js';
import { readSetting, writeSetting } from './settings.js';

async function noteFeedError(symbol, timeframe) {
  const prev = await readSetting('feed_errors');
  await writeSetting('feed_errors', {
    count: Number(prev?.count || 0) + 1,
    at: new Date().toISOString(),
    symbol,
    timeframe,
  });
}

const BINANCE = {
  BTCUSD: 'BTCUSDT',
  ETHUSD: 'ETHUSDT',
  SOLUSD: 'SOLUSDT',
  BNBUSD: 'BNBUSDT',
  XRPUSD: 'XRPUSDT',
  ADAUSD: 'ADAUSDT',
  DOGEUSD: 'DOGEUSDT',
};

const YAHOO = {
  EURUSD: 'EURUSD=X',
  GBPUSD: 'GBPUSD=X',
  USDJPY: 'USDJPY=X',
  USDCAD: 'USDCAD=X',
  AUDUSD: 'AUDUSD=X',
  NZDUSD: 'NZDUSD=X',
  EURGBP: 'EURGBP=X',
  EURJPY: 'EURJPY=X',
  GBPJPY: 'GBPJPY=X',
  USDCHF: 'USDCHF=X',
  USDCOP: 'USDCOP=X',
  USDMXN: 'USDMXN=X',
  USDBRL: 'USDBRL=X',
  XAUUSD: 'GC=F',
  XAGUSD: 'SI=F',
  US30: '^DJI',
  NAS100: '^NDX',
  SPX500: '^GSPC',
  GER40: '^GDAXI',
  AAPL: 'AAPL',
  MSFT: 'MSFT',
  NVDA: 'NVDA',
  TSLA: 'TSLA',
  AMZN: 'AMZN',
  GOOGL: 'GOOGL',
  META: 'META',
  NFLX: 'NFLX',
  AMD: 'AMD',
  JPM: 'JPM',
  XOM: 'XOM',
  KO: 'KO',
  DIS: 'DIS',
  BA: 'BA',
};

const BINANCE_TF = { '1m': '1m', '5m': '5m', '15m': '15m', '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w' };
const YAHOO_TF = {
  '1m': { interval: '1m', range: '5d' },
  '5m': { interval: '5m', range: '5d' },
  '15m': { interval: '15m', range: '10d' },
  '1h': { interval: '60m', range: '1mo' },
  '4h': { interval: '60m', range: '3mo' },
  '1d': { interval: '1d', range: '2y' },
  '1w': { interval: '1wk', range: '5y' },
};

const cache = new Map();
const CACHE_MS = 45_000;

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12_000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'MatuTrade/1.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function candle(ts, open, high, low, close, volume, isClosed) {
  return {
    ts,
    open: Number(open),
    high: Number(high),
    low: Number(low),
    close: Number(close),
    volume: Number(volume) || 0,
    isClosed,
  };
}

function aggregate(candles, hours) {
  const size = hours * 60 * 60 * 1000;
  const buckets = new Map();
  for (const row of candles) {
    const key = Math.floor(row.ts / size) * size;
    const prev = buckets.get(key);
    if (!prev) {
      buckets.set(key, { ...row, ts: key });
    } else {
      prev.high = Math.max(prev.high, row.high);
      prev.low = Math.min(prev.low, row.low);
      prev.close = row.close;
      prev.volume += row.volume;
      prev.isClosed = row.isClosed;
    }
  }
  return [...buckets.values()];
}

function demoCandles(symbol, timeframe, count = 260) {
  const spec = INSTRUMENT_SPECS.find((item) => item.symbol === symbol);
  const base = spec?.assetClass === 'crypto' ? 100 : spec?.assetClass === 'stock' ? 150 : 1.1;
  const step = { '1m': 60_000, '5m': 300_000, '15m': 900_000, '1h': 3_600_000, '4h': 14_400_000, '1d': 86_400_000, '1w': 604_800_000 }[timeframe] || 3_600_000;
  const now = Date.now();
  const seed = [...symbol].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const rows = [];
  let price = base;
  for (let i = count; i > 0; i -= 1) {
    const wave = Math.sin((seed + i) / 9) * base * 0.004;
    const open = price;
    const close = price + wave;
    const high = Math.max(open, close) + base * 0.0015;
    const low = Math.min(open, close) - base * 0.0015;
    rows.push(candle(now - i * step, open, high, low, close, 1000 + i, true));
    price = close;
  }
  return rows;
}

async function loadBinance(symbol, timeframe) {
  const pair = BINANCE[symbol];
  const interval = BINANCE_TF[timeframe];
  if (!pair || !interval) throw new Error('Símbolo sin velas de Binance');
  const rows = await fetchJson(
    `https://api.binance.com/api/v3/klines?symbol=${pair}&interval=${interval}&limit=300`
  );
  const now = Date.now();
  return rows.map((row) => candle(row[0], row[1], row[2], row[3], row[4], row[5], row[6] < now));
}

async function loadYahoo(symbol, timeframe) {
  const ticker = YAHOO[symbol];
  const spec = YAHOO_TF[timeframe === '4h' ? '1h' : timeframe];
  if (!ticker || !spec) throw new Error('Símbolo sin velas');
  const json = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=${spec.interval}&range=${spec.range}`
  );
  const result = json?.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  const stamps = result?.timestamp || [];
  if (!quote || !stamps.length) throw new Error('Yahoo no devolvió velas');
  const rows = [];
  for (let i = 0; i < stamps.length; i += 1) {
    const open = quote.open?.[i];
    const close = quote.close?.[i];
    if (open == null || close == null) continue;
    rows.push(candle(
      stamps[i] * 1000,
      open,
      quote.high?.[i] ?? Math.max(open, close),
      quote.low?.[i] ?? Math.min(open, close),
      close,
      quote.volume?.[i] || 0,
      true
    ));
  }
  if (rows.length) rows[rows.length - 1].isClosed = false;
  return timeframe === '4h' ? aggregate(rows, 4) : rows;
}

export async function getCandles(symbol, timeframe = '1h') {
  const key = `${symbol}:${timeframe}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  let source = 'demo';
  let candles = [];
  try {
    if (BINANCE[symbol]) {
      candles = await loadBinance(symbol, timeframe);
      source = 'binance';
    } else {
      candles = await loadYahoo(symbol, timeframe);
      source = 'yahoo';
    }
  } catch {
    candles = [];
  }
  if (candles.length < 30) {
    candles = demoCandles(symbol, timeframe);
    source = 'demo';
    noteFeedError(symbol, timeframe).catch(() => {});
  }
  const value = { symbol, timeframe, source, demo: source === 'demo', candles };
  cache.set(key, { at: Date.now(), value });
  return value;
}

export async function getChartBundle(symbol, timeframe = '1h') {
  const main = await getCandles(symbol, timeframe);
  const higher = HTF[timeframe];
  const htf = higher ? await getCandles(symbol, higher) : { candles: [], demo: main.demo, source: main.source };
  return {
    ...main,
    htfTimeframe: higher,
    htfCandles: htf.candles,
    demo: main.demo || htf.demo,
  };
}

export function listMarketSymbols() {
  return INSTRUMENT_SPECS.map((item) => item.symbol);
}

const liveCache = new Map();

/** Último precio para mover la vela en vivo. Caché de 4 s por símbolo. */
export async function getLivePrice(symbol) {
  const hit = liveCache.get(symbol);
  if (hit && Date.now() - hit.at < 4_000) return hit.value;
  let value = { symbol, price: null, ts: Date.now(), source: 'none' };
  try {
    if (BINANCE[symbol]) {
      const json = await fetchJson(`https://api.binance.com/api/v3/ticker/price?symbol=${BINANCE[symbol]}`);
      value = { symbol, price: Number(json.price), ts: Date.now(), source: 'binance' };
    } else if (YAHOO[symbol]) {
      const json = await fetchJson(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(YAHOO[symbol])}?interval=1m&range=1d`
      );
      const meta = json?.chart?.result?.[0]?.meta;
      const price = Number(meta?.regularMarketPrice);
      value = {
        symbol,
        price: Number.isFinite(price) ? price : null,
        ts: (Number(meta?.regularMarketTime) || Date.now() / 1000) * 1000,
        source: 'yahoo',
      };
    }
  } catch {
    /* sin precio vivo: el cliente sigue con las velas */
  }
  liveCache.set(symbol, { at: Date.now(), value });
  return value;
}
