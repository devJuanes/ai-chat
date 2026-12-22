import { api } from '../../lib/api';

export function englishApi(token, path, options = {}) {
  return api(`/api/matuenglish${path}`, { token, ...options });
}

export function speakEnglish(text) {
  if (!window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(String(text));
  utter.lang = 'en-US';
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

/** Lee varias líneas seguidas. La primera persona suena más aguda y la otra más grave. */
export function speakDialogue(lines, asFirst = true) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const first = lines[0]?.who;
  for (const line of lines) {
    const utter = new SpeechSynthesisUtterance(line.en);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    utter.pitch = (line.who === first) === asFirst ? 1.2 : 0.8;
    window.speechSynthesis.speak(utter);
  }
}

export function listenEnglish() {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return Promise.reject(new Error('Este navegador no reconoce voz. Prueba en Chrome.'));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => resolve(String(event.results?.[0]?.[0]?.transcript || '').trim());
    rec.onerror = () => reject(new Error('No se pudo escuchar. Revisa el micrófono e intenta otra vez.'));
    rec.start();
  });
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
