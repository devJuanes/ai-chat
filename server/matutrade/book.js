import { getDb, newId } from '../db.js';
import { getInstrument } from './catalog.js';
import { loadQuote, loadQuotes } from './quotes.js';

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function pnlOf(row, mark) {
  const entry = num(row.entry);
  const qty = num(row.qty);
  const price = num(mark);
  if (entry == null || qty == null || price == null) return null;
  const diff = row.side === 'corto' ? entry - price : price - entry;
  return Number((diff * qty).toFixed(6));
}

function publicPosition(row, quote) {
  const mark = row.status === 'closed' ? num(row.exit) : quote?.price ?? null;
  return {
    id: row.id,
    symbol: row.symbol,
    market: row.market,
    name: getInstrument(row.symbol)?.name || row.symbol,
    side: row.side,
    qty: num(row.qty),
    entry: num(row.entry),
    exit: num(row.exit),
    mark,
    pnl: pnlOf(row, mark),
    status: row.status,
    note: row.note || '',
    openedAt: row.opened_at,
    closedAt: row.closed_at,
  };
}

export async function listPositions(userId) {
  const db = getDb();
  const { data, error } = await db
    .from('matutrade_positions')
    .select(
      'id, symbol, market, side, qty, entry, status, note, exit, opened_at, closed_at'
    )
    .eq('user_id', userId)
    .limit(80);
  if (error) {
    console.warn('[matutrade] book', error.message || error);
    return [];
  }
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  const quotes = await loadQuotes();
  const map = new Map(quotes.map((item) => [item.symbol, item]));
  return rows
    .map((row) => publicPosition(row, map.get(row.symbol)))
    .sort((a, b) => String(b.openedAt || '').localeCompare(String(a.openedAt || '')));
}

export async function openPosition(userId, body) {
  const instrument = getInstrument(body?.symbol);
  if (!instrument) {
    const err = new Error('Instrumento inválido');
    err.status = 400;
    throw err;
  }
  const side = String(body?.side || '').toLowerCase() === 'corto' ? 'corto' : 'largo';
  const qty = num(body?.qty);
  if (qty == null || qty <= 0 || qty > 1_000_000) {
    const err = new Error('La cantidad de práctica no es válida.');
    err.status = 400;
    throw err;
  }
  const quote = await loadQuote(instrument.symbol);
  if (quote?.price == null) {
    const err = new Error('No hay precio en vivo para abrir la práctica.');
    err.status = 502;
    throw err;
  }
  const db = getDb();
  const row = {
    id: newId(),
    user_id: String(userId),
    symbol: instrument.symbol,
    market: instrument.market,
    side,
    qty,
    entry: quote.price,
    status: 'open',
    note: String(body?.note || '').slice(0, 180),
    opened_at: new Date().toISOString(),
  };
  const { error } = await db.from('matutrade_positions').insert(row);
  if (error) throw new Error(error.message || 'No se pudo abrir la práctica');
  return publicPosition(row, quote);
}

export async function closePosition(userId, id) {
  const db = getDb();
  const { data, error } = await db
    .from('matutrade_positions')
    .select('id, user_id, symbol, market, side, qty, entry, status, note, exit, opened_at, closed_at')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message || 'No se pudo leer la práctica');
  if (!data) {
    const err = new Error('Esa práctica no existe.');
    err.status = 404;
    throw err;
  }
  if (data.status === 'closed') return publicPosition(data, null);
  const quote = await loadQuote(data.symbol);
  if (quote?.price == null) {
    const err = new Error('No hay precio en vivo para cerrar la práctica.');
    err.status = 502;
    throw err;
  }
  const now = new Date().toISOString();
  const { error: updErr } = await db
    .from('matutrade_positions')
    .eq('id', data.id)
    .update({
      status: 'closed',
      exit: quote.price,
      closed_at: now,
    });
  if (updErr) throw new Error(updErr.message || 'No se pudo cerrar la práctica');
  return publicPosition({ ...data, status: 'closed', exit: quote.price, closed_at: now }, quote);
}
