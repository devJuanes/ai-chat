import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';

/**
 * Voz nativa en inglés. Cada frase se genera una sola vez y queda en disco, así que
 * las lecciones no vuelven a gastar saldo. Si el proveedor falla (por ejemplo, sin
 * saldo) se responde 503 y la app usa la mejor voz del dispositivo.
 */
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../storage/english-voice');
const MODEL = 'speech-2.8-turbo';
const VOICES = {
  lori: 'English_FriendlyPerson',
  woman: 'English_Graceful_Lady',
  man: 'English_Gentle-voiced_man',
  story: 'English_CaptivatingStoryteller',
  kids: 'English_PlayfulGirl',
};
const RETRY_AFTER = 10 * 60 * 1000;
const DAILY_CHARS = 12000;

let pausedUntil = 0;
const making = new Map();
const usage = new Map();

function unavailable() {
  const err = new Error('La voz nativa no está disponible ahora.');
  err.status = 503;
  return err;
}

/** Límite diario por estudiante: solo cuentan las frases nuevas, no las que ya están guardadas. */
function spend(userId, chars) {
  const day = new Date().toISOString().slice(0, 10);
  if (usage.get('day') !== day) {
    usage.clear();
    usage.set('day', day);
  }
  const total = (usage.get(userId) || 0) + chars;
  if (total > DAILY_CHARS) throw unavailable();
  usage.set(userId, total);
}

async function generate({ text, voice, speed }) {
  let json;
  try {
    const res = await fetch(`${config.upstream.baseUrl.replace(/\/$/, '')}/t2a_v2`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.upstream.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        text,
        stream: false,
        language_boost: 'English',
        voice_setting: { voice_id: VOICES[voice], speed, vol: 1, pitch: 0 },
        audio_setting: { sample_rate: 24000, bitrate: 64000, format: 'mp3', channel: 1 },
      }),
      signal: AbortSignal.timeout(15000),
    });
    json = await res.json();
  } catch (err) {
    json = { base_resp: { status_msg: err?.message } };
  }
  if (!json?.data?.audio) {
    pausedUntil = Date.now() + RETRY_AFTER;
    console.warn('[matuenglish] voz', json?.base_resp?.status_msg || 'sin audio');
    throw unavailable();
  }
  return Buffer.from(json.data.audio, 'hex');
}

export async function englishVoice(userId, query) {
  const text = String(query?.text || '').replace(/\s+/g, ' ').trim();
  const voice = Object.hasOwn(VOICES, query?.voice) ? query.voice : 'woman';
  const speed = query?.slow === '1' ? 0.75 : 0.95;
  if (!text || text.length > 400) {
    const err = new Error('Ese texto no se puede leer en voz alta.');
    err.status = 400;
    throw err;
  }
  const key = createHash('sha256').update(`${MODEL}|${VOICES[voice]}|${speed}|${text}`).digest('hex');
  const file = path.join(DIR, `${key}.mp3`);
  try {
    return await readFile(file);
  } catch {
    // Todavía no existe: se genera abajo.
  }
  if (!config.upstream.apiKey || Date.now() < pausedUntil) throw unavailable();
  if (!making.has(key)) {
    spend(userId, text.length);
    making.set(key, (async () => {
      const audio = await generate({ text, voice, speed });
      try {
        await mkdir(DIR, { recursive: true });
        await writeFile(`${file}.tmp`, audio);
        await rename(`${file}.tmp`, file);
      } catch (err) {
        console.warn('[matuenglish] voz sin guardar', err?.message || err);
      }
      return audio;
    })().finally(() => making.delete(key)));
  }
  return making.get(key);
}
