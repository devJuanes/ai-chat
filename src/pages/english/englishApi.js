import { api } from '../../lib/api';

export function englishApi(token, path, options = {}) {
  return api(`/api/matuenglish${path}`, { token, ...options });
}

export function similarSpeech(said, expected) {
  const clean = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const a = clean(said);
  const b = clean(expected);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const words = b.split(' ').filter((word) => word.length > 2);
  const hit = words.filter((word) => a.includes(word)).length;
  return words.length ? hit / words.length >= 0.6 : false;
}
