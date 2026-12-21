import { INSTRUMENTS, getInstrument, marketLabel } from './catalog.js';
import { loadQuote } from './quotes.js';

function mentioned(text) {
  const raw = String(text || '').toUpperCase();
  return INSTRUMENTS.filter((item) => {
    if (raw.includes(item.symbol)) return true;
    return raw.includes(item.name.toUpperCase());
  }).slice(0, 3);
}

export async function buildTradeChatContext(userContent) {
  const hits = mentioned(userContent);
  if (!hits.length) {
    const symbolGuess = String(userContent || '').match(/\b[A-Z]{3,10}\b/);
    const guessed = symbolGuess ? getInstrument(symbolGuess[0]) : null;
    if (guessed) hits.push(guessed);
  }
  if (!hits.length) return '';
  const lines = [];
  for (const item of hits) {
    try {
      const quote = await loadQuote(item.symbol);
      if (!quote) continue;
      lines.push(
        [
          `${item.symbol} · ${item.name} · ${marketLabel(item.market)}`,
          quote.price != null ? `precio ${quote.price}` : 'sin precio',
          quote.changePct != null ? `variación ${quote.changePct}%` : 'sin variación',
          quote.high != null ? `máximo ${quote.high}` : null,
          quote.low != null ? `mínimo ${quote.low}` : null,
          quote.asOf ? `dato ${quote.asOf}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      );
    } catch (err) {
      console.warn('[matutrade] contexto', err?.message || err);
    }
  }
  if (!lines.length) return '';
  return `## Mesa en vivo\nUsa solo estos precios. Si falta un dato, dilo. No inventes cifras.\n${lines.join('\n')}`;
}
