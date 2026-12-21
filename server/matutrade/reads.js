import { getDb, newId } from '../db.js';
import { completeUpstreamChat } from '../upstream.js';
import { getInstrument, marketLabel } from './catalog.js';
import { loadQuote } from './quotes.js';

const SYSTEM = `Eres MatuTrade, lector de mercados de Matu AI SaaS (MatByte S.A.S.).
Generas UNA lectura para guardarla. No es una orden ni una certeza.

Reglas:
- Usa solo el paquete. No inventes noticias, velas, volúmenes ni precios.
- bias debe ser exactamente Alcista, Bajista o Lateral.
- confidence es un entero de 1 a 100: qué tan sostenida ves ESA lectura, no una probabilidad de ganancia.
- Si falta precio o el dato es pobre, baja confidence y dilo. No subas el número para que parezca un top.
- summary: 2 frases cortas.
- invalidation: una frase de dónde se rompe la lectura.
- No prometas rentabilidad.

Responde únicamente JSON válido, sin markdown:
{"bias":"Lateral","confidence":54,"summary":"dos frases","invalidation":"dónde se rompe"}`;

function bogotaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function parseJson(text) {
  const fenced = String(text || '').match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : String(text || '');
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  return JSON.parse(body.slice(start, end + 1));
}

function clampConfidence(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 48;
  return Math.min(86, Math.max(28, n));
}

function normalizeBias(value) {
  const text = String(value || '')
    .trim()
    .toLowerCase();
  if (text.startsWith('alc')) return 'Alcista';
  if (text.startsWith('baj')) return 'Bajista';
  return 'Lateral';
}

function fallbackRead(quote) {
  const change = Number(quote?.changePct);
  if (!Number.isFinite(change)) {
    return {
      bias: 'Lateral',
      confidence: 42,
      summary:
        'Hay precio, pero no hay variación usable. La lectura se queda en lateral hasta tener más dato.',
      invalidation: 'Un movimiento claro fuera del rango reciente rompería esta lectura.',
    };
  }
  if (change >= 1.2) {
    return {
      bias: 'Alcista',
      confidence: Math.min(68, 50 + Math.round(change)),
      summary: `El precio viene ${change.toFixed(2)}% arriba en la ventana disponible. Eso es sesgo, no certeza.`,
      invalidation: 'Si pierde el mínimo de la ventana, el sesgo alcista se rompe.',
    };
  }
  if (change <= -1.2) {
    return {
      bias: 'Bajista',
      confidence: Math.min(68, 50 + Math.round(Math.abs(change))),
      summary: `El precio viene ${change.toFixed(2)}% abajo en la ventana disponible. Eso es sesgo, no certeza.`,
      invalidation: 'Si recupera el máximo de la ventana, el sesgo bajista se rompe.',
    };
  }
  return {
    bias: 'Lateral',
    confidence: 46,
    summary: `La variación (${change.toFixed(2)}%) no alcanza para un sesgo fuerte. La mesa lo deja lateral.`,
    invalidation: 'Una salida clara del rango de hoy rompería la lectura lateral.',
  };
}

function publicRead(row) {
  if (!row) return null;
  return {
    bias: row.bias,
    confidence: Number(row.confidence) || 0,
    summary: row.summary || '',
    invalidation: row.invalidation || '',
    readDate: row.read_date,
    ready: true,
  };
}

export async function listReads(userId, date = bogotaDate()) {
  const db = getDb();
  const { data, error } = await db
    .from('matutrade_reads')
    .select(
      'id, symbol, market, bias, confidence, summary, invalidation, price, change_pct, read_date'
    )
    .eq('user_id', userId)
    .eq('read_date', date)
    .limit(80);
  if (error) {
    console.warn('[matutrade] reads', error.message || error);
    return [];
  }
  return Array.isArray(data) ? data : data ? [data] : [];
}

export async function generateRead(userId, symbol) {
  const instrument = getInstrument(symbol);
  if (!instrument) {
    const err = new Error('Instrumento inválido');
    err.status = 400;
    throw err;
  }
  const quote = await loadQuote(instrument.symbol);
  if (quote?.price == null) {
    const err = new Error('No hay precio en vivo para este instrumento.');
    err.status = 502;
    throw err;
  }

  const pack = {
    symbol: instrument.symbol,
    name: instrument.name,
    market: marketLabel(instrument.market),
    price: quote.price,
    changePct: quote.changePct,
    high: quote.high,
    low: quote.low,
    volume: quote.volume,
    asOf: quote.asOf,
  };

  let parsed = null;
  try {
    const text = await completeUpstreamChat({
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Paquete de mercado:\n${JSON.stringify(pack, null, 2)}`,
        },
      ],
      maxTokens: 400,
    });
    parsed = parseJson(text);
  } catch (err) {
    console.warn('[matutrade] lectura', err?.message || err);
  }

  const fallback = fallbackRead(quote);
  const read = {
    bias: parsed ? normalizeBias(parsed.bias) : fallback.bias,
    confidence: parsed ? clampConfidence(parsed.confidence) : fallback.confidence,
    summary: String(parsed?.summary || fallback.summary).slice(0, 400),
    invalidation: String(parsed?.invalidation || fallback.invalidation).slice(0, 280),
  };
  if (quote.changePct == null && read.confidence > 58) read.confidence = 58;

  const db = getDb();
  const date = bogotaDate();
  const now = new Date().toISOString();
  const { data: existing } = await db
    .from('matutrade_reads')
    .select('id')
    .eq('user_id', userId)
    .eq('symbol', instrument.symbol)
    .eq('read_date', date)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await db
      .from('matutrade_reads')
      .eq('id', existing.id)
      .update({
        bias: read.bias,
        confidence: read.confidence,
        summary: read.summary,
        invalidation: read.invalidation,
        price: quote.price,
        change_pct: quote.changePct,
        updated_at: now,
      });
    if (error) throw new Error(error.message || 'No se pudo guardar la lectura');
  } else {
    const { error } = await db.from('matutrade_reads').insert({
      id: newId(),
      user_id: String(userId),
      symbol: instrument.symbol,
      market: instrument.market,
      bias: read.bias,
      confidence: read.confidence,
      summary: read.summary,
      invalidation: read.invalidation,
      price: quote.price,
      change_pct: quote.changePct,
      read_date: date,
      created_at: now,
      updated_at: now,
    });
    if (error) throw new Error(error.message || 'No se pudo guardar la lectura');
  }

  return {
    ...instrument,
    ...quote,
    ...read,
    ready: true,
    readDate: date,
  };
}

export function attachReads(rows, reads) {
  const map = new Map((reads || []).map((row) => [row.symbol, row]));
  return rows.map((row) => {
    const read = publicRead(map.get(row.symbol));
    return read ? { ...row, ...read } : { ...row, ready: false };
  });
}

export { bogotaDate };
