const clean = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '').replace(/\s+/g, ' ').trim();

/**
 * Une los trozos que manda el navegador. En Android cada trozo repite todo lo anterior
 * ("hello", "hello how", "hello how are"); en computador cada uno trae solo lo nuevo.
 */
export function joinSpeech(parts) {
  let text = '';
  for (const part of parts) {
    const next = String(part || '').trim();
    if (!next) continue;
    if (!text || `${clean(next)} `.startsWith(`${clean(text)} `)) text = next;
    else if (!`${clean(text)} `.startsWith(`${clean(next)} `)) text = `${text} ${next}`;
  }
  return text;
}
