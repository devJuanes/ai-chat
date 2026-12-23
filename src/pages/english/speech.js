/**
 * Voz de la app. Primero intenta la voz nativa del servidor; si no está disponible,
 * usa la mejor voz en inglés del dispositivo. Todas las funciones devuelven una
 * promesa que termina cuando deja de sonar.
 */
import { apiUrl } from '../../lib/apiBase';
import { joinSpeech } from './speechText';

const NATIVE_PAUSE = 10 * 60 * 1000;
const PAUSE_KEY = 'matuenglish-voz-pausa';
let token = null;
let turn = 0;
let player = null;
let release = null;
const clips = new Map();

export function setSpeechToken(value) {
  token = value;
}

/* Las voces "naturales" de cada sistema suenan mucho mejor que la que viene por defecto. */
const GOOD = [
  [/natural|neural|premium|enhanced|mejorada/i, 60],
  [/google us english/i, 50],
  [/\b(aria|jenny|guy|ava|andrew|emma|brian|samantha|allison|zoe|evan|nathan|joelle|noelle)\b/i, 30],
  [/google/i, 20],
  [/\b(zira|david|mark)\b/i, 5],
  [/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|ralph|junior|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i, -80],
];
const MALE = /\b(guy|andrew|brian|evan|nathan|david|mark|male|christopher|eric|roger|steffan|aaron|tom|daniel)\b/i;

export function rankVoices(voices) {
  return voices.filter((voice) => /^en([-_]|$)/i.test(voice.lang))
    .map((voice) => ({
      voice,
      score: (/en[-_]US/i.test(voice.lang) ? 25 : /en[-_]GB/i.test(voice.lang) ? 10 : 0)
        + GOOD.reduce((sum, [pattern, points]) => sum + (pattern.test(voice.name) ? points : 0), 0),
    }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.voice);
}

function deviceVoice(role) {
  const ranked = rankVoices(window.speechSynthesis?.getVoices() || []);
  const best = ranked[0];
  if (role !== 'man') return { voice: best, pitch: role === 'kids' || role === 'lori' ? 1.15 : 1 };
  const male = ranked.slice(0, 12).find((voice) => MALE.test(voice.name));
  return male ? { voice: male, pitch: 1 } : { voice: ranked[1] || best, pitch: 0.8 };
}

/** ¿Hay una voz en inglés instalada? Si no, el sistema leería con acento español. */
export const hasEnglishVoice = () => rankVoices(window.speechSynthesis?.getVoices() || []).length > 0;

// Algunos navegadores cargan la lista de voces tarde: pedirla aquí la deja lista.
if (typeof window !== 'undefined') window.speechSynthesis?.getVoices();

export function stopSpeaking() {
  turn += 1;
  window.speechSynthesis?.cancel();
  player?.pause();
  player = null;
  release?.();
  release = null;
}

async function nativeClip(text, role, slow) {
  if (!token || Date.now() < Number(sessionStorage.getItem(PAUSE_KEY) || 0)) return null;
  const query = new URLSearchParams({ text, voice: role, ...(slow ? { slow: '1' } : {}) }).toString();
  if (clips.has(query)) return clips.get(query);
  try {
    const res = await fetch(apiUrl(`/api/matuenglish/voice?${query}`), { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(9000) });
    if (!res.ok) throw new Error(String(res.status));
    const url = URL.createObjectURL(await res.blob());
    if (clips.size > 80) {
      const [oldest, old] = clips.entries().next().value;
      URL.revokeObjectURL(old);
      clips.delete(oldest);
    }
    clips.set(query, url);
    return url;
  } catch {
    sessionStorage.setItem(PAUSE_KEY, String(Date.now() + NATIVE_PAUSE));
    return null;
  }
}

function playClip(url) {
  return new Promise((resolve) => {
    player = new Audio(url);
    release = resolve;
    player.onended = resolve;
    player.onerror = resolve;
    player.play().catch(resolve);
  });
}

function playDevice(text, role, slow, onWord) {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve();
  return new Promise((resolve) => {
    const utter = new SpeechSynthesisUtterance(text);
    const { voice, pitch } = deviceVoice(role);
    utter.lang = voice?.lang || 'en-US';
    if (voice) utter.voice = voice;
    utter.pitch = pitch;
    utter.rate = slow ? 0.65 : 0.92;
    release = resolve;
    if (onWord) utter.onboundary = (event) => { if (event.name !== 'sentence') onWord(event.charIndex); };
    utter.onend = resolve;
    utter.onerror = resolve;
    // Chrome a veces no avisa que terminó: se calcula un máximo según el largo.
    window.setTimeout(resolve, 2500 + text.length * (slow ? 170 : 110));
    synth.speak(utter);
  });
}

async function say(mine, text, role, slow, onWord) {
  const url = await nativeClip(text, role, slow);
  if (mine !== turn) return;
  await (url ? playClip(url) : playDevice(text, role, slow, onWord));
}

/** `onWord` recibe la posición de cada palabra al sonar; no todas las voces lo avisan. */
export async function speakEnglish(text, { role = 'woman', slow = false, onWord } = {}) {
  const clean = String(text || '').trim();
  stopSpeaking();
  if (!clean) return;
  await say(turn, clean, role, slow, onWord);
}

/** Lee varias líneas seguidas con una voz por persona. Devuelve false si se interrumpe. */
export async function speakLines(lines, { roles, slow = false, onLine } = {}) {
  stopSpeaking();
  const mine = turn;
  for (const [index, line] of lines.entries()) {
    onLine?.(index);
    await say(mine, line.en, roles?.[line.who] || 'woman', slow);
    if (mine !== turn) return false;
  }
  return true;
}

const FEMALE = /^(Ana|Emma|Lucía|Rosa|Nina|Marta|Kim|Julia|Eva|Sofía|Laura|Lucy|Clara|Nora|Mia|Mom|Andrea|Sara|Amy|Lina|Irma|Rita|Karen|Vera|Olga|Tina|Woman|Gloria|Ivy|Lady|Fay|Zoe|Gina|Grandma|Ema|Pam|Bea|Dora|Joy|Nat|Gabi|Holly|Lara|Maria|María)$/;

/** Reparte voces: por nombre si se reconoce y, si no, una para cada persona. */
export function dialogueRoles(lines) {
  const [first, second] = [...new Set(lines.map((line) => line.who))];
  const guess = FEMALE.test(first) ? 'woman' : FEMALE.test(second) ? 'man' : 'woman';
  return { [first]: guess, [second]: guess === 'woman' ? 'man' : 'woman' };
}

export const canListen = () => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

/**
 * Escucha hasta que la persona termina: espera `wait` ms a que empiece y corta cuando
 * lleva `silence` ms callada. Si el navegador cierra el micrófono antes, lo vuelve a abrir.
 * `finish()` entrega lo dicho hasta ahora; `stop()` cancela y el resultado es null.
 */
export function listenEnglish({ onPartial, silence = 1800, wait = 9000, max = 60000 } = {}) {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return { stop() {}, finish() {}, result: Promise.reject(new Error('Este navegador no reconoce voz. Prueba en Chrome o Safari, o escribe tu frase.')) };
  let rec = null;
  let kept = '';
  let text = '';
  let over = false;
  let timer = 0;
  let settle;
  const result = new Promise((resolve, reject) => { settle = { resolve, reject }; });
  const close = (how, value) => {
    if (over) return;
    over = true;
    window.clearTimeout(timer);
    window.clearTimeout(limit);
    try { rec?.abort(); } catch { /* ya estaba cerrado */ }
    settle[how](value);
  };
  const limit = window.setTimeout(() => close('resolve', text), max);
  const arm = (ms) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => close('resolve', text), ms);
  };
  const open = () => {
    const openedAt = Date.now();
    rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    // Oír ruido no basta para cortar: solo da más tiempo para empezar.
    rec.onspeechstart = () => { if (!over) arm(text ? silence : wait); };
    rec.onresult = (event) => {
      if (over) return;
      const now = joinSpeech(Array.from(event.results, (item) => item[0]?.transcript));
      const next = [kept, now].filter(Boolean).join(' ');
      if (next === text) return;
      text = next;
      onPartial?.(text);
      arm(silence);
    };
    rec.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') close('reject', new Error('Falta el permiso del micrófono. Actívalo en el candado de la barra de direcciones.'));
      else if (event.error === 'audio-capture') close('reject', new Error('No encontramos un micrófono. Conéctalo o revisa que otra app no lo esté usando.'));
      else if (event.error === 'network') close('reject', new Error('El reconocimiento de voz necesita internet. Revisa tu conexión o escribe tu frase.'));
    };
    rec.onend = () => {
      if (over) return;
      kept = text;
      // Una pausa mínima evita un ciclo sin fin si el navegador cierra apenas abre.
      window.setTimeout(() => { if (!over) open(); }, Date.now() - openedAt < 400 ? 400 : 60);
    };
    try {
      rec.start();
    } catch {
      close('reject', new Error('No se pudo abrir el micrófono. Intenta otra vez.'));
    }
  };
  arm(wait);
  open();
  return { finish: () => close('resolve', text), stop: () => close('resolve', null), result };
}
