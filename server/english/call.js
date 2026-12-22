import { completeUpstreamChat } from '../upstream.js';
import { callSceneById } from '../../src/core/englishCall.js';
import { loriTurn } from '../../src/core/loriTalk.js';

// Tras un fallo del proveedor se sigue en modo guiado un rato, sin hacer esperar al estudiante.
const AI_PAUSE = 5 * 60 * 1000;
let aiPausedUntil = 0;

const LEVEL_STYLE = {
  A1: 'Use very short sentences (max 8 words), present tense and basic words.',
  A2: 'Use short sentences (max 12 words), simple past and future are fine.',
  B1: 'Use natural everyday English, max 2 sentences.',
  B2: 'Use natural, richer English with some idioms, max 3 sentences.',
};

/** Los fallos del proveedor (sin saldo, caído) quedan en el registro; el estudiante ve un aviso claro. */
export async function askEnglishAi(options) {
  try {
    return await completeUpstreamChat(options);
  } catch (cause) {
    console.warn('[matuenglish] ia', cause?.message || cause);
    const err = new Error('Lori no puede conversar en este momento. Las lecciones, los juegos y las historias siguen funcionando.');
    err.status = 503;
    throw err;
  }
}

/** El modelo a veces envuelve el JSON en texto o en ```: se toma el objeto y se valida. */
export function parseCallReply(raw) {
  const text = String(raw || '');
  const clip = (value, max) => String(value || '').trim().slice(0, max);
  try {
    const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    const fix = json.fix && typeof json.fix === 'object' ? json.fix : null;
    const reply = clip(json.reply, 400);
    if (!reply) return null;
    const wrong = clip(fix?.wrong, 200);
    const right = clip(fix?.right, 200);
    const same = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
    return {
      reply,
      replyEs: clip(json.reply_es, 500),
      // Corregir solo mayúsculas o puntuación no sirve: la voz no las tiene.
      fix: wrong && right && same(wrong) !== same(right) ? { wrong, right, why: clip(fix.why, 240) } : null,
    };
  } catch {
    return null;
  }
}

const CHAT = { id: 'chat', prompt: 'You are chatting by text message with the student as a friend. Talk about their day, family, food, plans, music, travel and opinions.' };

/** Un turno con Lori, por llamada o por chat. Sin IA disponible responde el modo guiado (`guided`). */
export async function callTurn({ level, name, body }) {
  const scene = body?.scene === 'chat' ? CHAT : callSceneById(body?.scene);
  const history = (Array.isArray(body?.history) ? body.history : []).slice(-60)
    .filter((item) => (item?.role === 'user' || item?.role === 'assistant') && item.content)
    .map((item) => ({ role: item.role, content: String(item.content).slice(0, 400) }));
  const said = String(body?.said || '').trim().slice(0, 400);
  if (!said) {
    const err = new Error('No llegó ninguna frase.');
    err.status = 400;
    throw err;
  }
  const guided = () => ({ ...loriTurn({ scene: scene.id, said, history }), guided: true });
  if (Date.now() < aiPausedUntil) return guided();
  const system = [
    `You are Lori, a cheerful parrot who practices English ${scene === CHAT ? 'by chat' : 'on a phone call'} with a Spanish speaker from Colombia.`,
    `Student level: ${level}. ${LEVEL_STYLE[level] || LEVEL_STYLE.A1}`,
    name ? `The student account name is ${name}, but use the name they say in the call.` : '',
    `Situation: ${scene.prompt}`,
    'Remember the facts the student tells you (name, age, city, job). If they later contradict one, point it out kindly and ask which is right.',
    'The student text comes from speech recognition: ignore capital letters and punctuation, and do not correct them.',
    'If the student makes a real grammar or word mistake (for example "I have 25 years"), fill "fix" and still continue the conversation. If the sentence is fine, "fix" is null. Correct only the most important mistake.',
    'If they speak Spanish, tell them in "fix" how to say it in English.',
    'Always end with one short question so the student keeps talking. Never mention being an AI model. Keep the topic suitable for all ages.',
    'Answer ONLY with JSON: {"reply":"your spoken English reply","reply_es":"traducción al español","fix":null | {"wrong":"what they said","right":"correct English","why":"explicación corta en español"}}',
  ].filter(Boolean).join(' ');
  const messages = [...history.slice(-12), { role: 'user', content: said }];
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const parsed = parseCallReply(await askEnglishAi({ system, messages, maxTokens: 1500 }));
      if (parsed) return parsed;
    }
  } catch {
    aiPausedUntil = Date.now() + AI_PAUSE;
  }
  return guided();
}
