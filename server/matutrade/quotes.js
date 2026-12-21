import { INSTRUMENTS, getInstrument } from './catalog.js';

const CACHE_MS = {
  crypto: 20_000,
  equity: 45_000,
  fx: 10 * 60_000,
};

const cache = {
  crypto: { at: 0, rows: new Map() },
  equity: { at: 0, rows: new Map() },
  fx: { at: 0, rows: new Map() },
};

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function fetchJson(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12_000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', ...headers },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function loadCrypto() {
  const symbols = INSTRUMENTS.filter((item) => item.source === 'binance').map(
    (item) => item.symbol
  );
  const encoded = encodeURIComponent(JSON.stringify(symbols));
  const rows = await fetchJson(
    `https://api.binance.com/api/v3/ticker/24hr?symbols=${encoded}`
  );
  const map = new Map();
  for (const row of Array.isArray(rows) ? rows : []) {
    map.set(String(row.symbol || '').toUpperCase(), {
      price: num(row.lastPrice),
      changePct: num(row.priceChangePercent),
      high: num(row.highPrice),
      low: num(row.lowPrice),
      volume: num(row.volume),
      asOf: new Date().toISOString(),
    });
  }
  return map;
}

async function loadFx() {
  const json = await fetchJson('https://open.er-api.com/v6/latest/USD');
  const rates = json?.rates || {};
  const usd = (code) => (code === 'USD' ? 1 : num(rates[code]));
  const map = new Map();
  for (const item of INSTRUMENTS.filter((row) => row.source === 'fx')) {
    const base = usd(item.base);
    const counter = usd(item.counter);
    const price = base && counter ? counter / base : null;
    map.set(item.symbol, {
      price,
      changePct: null,
      high: null,
      low: null,
      volume: null,
      asOf: json?.time_last_update_utc || new Date().toISOString(),
    });
  }
  return map;
}

async function loadEquityOne(symbol) {
  const json = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`,
    { 'User-Agent': 'Mozilla/5.0 MatuTrade' }
  );
  const meta = json?.chart?.result?.[0]?.meta || {};
  const price = num(meta.regularMarketPrice);
  const prev = num(meta.chartPreviousClose) || num(meta.previousClose);
  const changePct =
    price != null && prev ? Number((((price - prev) / prev) * 100).toFixed(3)) : null;
  return {
    price,
    changePct,
    high: num(meta.regularMarketDayHigh),
    low: num(meta.regularMarketDayLow),
    volume: num(meta.regularMarketVolume),
    asOf: meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : new Date().toISOString(),
  };
}

async function loadEquity() {
  const symbols = INSTRUMENTS.filter((item) => item.source === 'yahoo').map(
    (item) => item.symbol
  );
  const map = new Map();
  await Promise.all(
    symbols.map(async (symbol) => {
      try {
        map.set(symbol, await loadEquityOne(symbol));
      } catch (err) {
        console.warn('[matutrade] yahoo', symbol, err?.message || err);
      }
    })
  );
  return map;
}

async function loadMarket(market) {
  const now = Date.now();
  const slot = cache[market];
  if (slot && now - slot.at < CACHE_MS[market] && slot.rows.size) return slot.rows;
  try {
    const rows =
      market === 'crypto'
        ? await loadCrypto()
        : market === 'fx'
          ? await loadFx()
          : await loadEquity();
    cache[market] = { at: now, rows };
    return rows;
  } catch (err) {
    console.warn('[matutrade] quotes', market, err?.message || err);
    return slot?.rows || new Map();
  }
}

export async function loadQuotes({ market = '', q = '' } = {}) {
  const wanted = INSTRUMENTS.filter((item) => {
    if (market && item.market !== market) return false;
    if (!q) return true;
    const hay = `${item.symbol} ${item.name} ${item.market}`.toLowerCase();
    return hay.includes(String(q).toLowerCase());
  });
  const markets = [...new Set(wanted.map((item) => item.market))];
  const maps = {};
  await Promise.all(
    markets.map(async (id) => {
      maps[id] = await loadMarket(id);
    })
  );
  return wanted.map((item) => {
    const quote = maps[item.market]?.get(item.symbol) || {};
    return {
      ...item,
      price: quote.price ?? null,
      changePct: quote.changePct ?? null,
      high: quote.high ?? null,
      low: quote.low ?? null,
      volume: quote.volume ?? null,
      asOf: quote.asOf || null,
    };
  });
}

export async function loadQuote(symbol) {
  const item = getInstrument(symbol);
  if (!item) return null;
  const rows = await loadQuotes({ market: item.market });
  return rows.find((row) => row.symbol === item.symbol) || { ...item };
}
