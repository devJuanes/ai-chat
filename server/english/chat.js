import { getDb, newId } from '../db.js';
import { loriScript } from '../../src/core/loriTalk.js';
import { callTurn } from './call.js';
import { getProgress, rewardChat } from './progress.js';

const KEEP = 80;

function fail(message, status) {
  return Object.assign(new Error(message), { status });
}

function asMessage(row) {
  let fix = null;
  try {
    fix = row.fix ? JSON.parse(row.fix) : null;
  } catch { /* una corrección dañada no debe tumbar el chat */ }
  return { id: row.id, role: row.role, content: row.content, es: row.content_es || '', fix, voice: Boolean(row.voice), at: row.created_at };
}

/** Últimos mensajes, del más viejo al más nuevo. Si no hay, Lori saluda (sin guardar nada). */
export async function readChat(userId) {
  const { data, error } = await getDb().from('matuenglish_chat_messages')
    .select('id, role, content, content_es, fix, voice, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(KEEP);
  if (error) throw fail('No pudimos abrir tu chat. Inténtalo de nuevo en unos segundos.', 503);
  const rows = (Array.isArray(data) ? data : data ? [data] : []).map(asMessage).reverse();
  if (rows.length) return rows;
  const [hello] = loriScript('chat');
  return [{ id: 'hello', role: 'assistant', content: hello.q, es: hello.es, fix: null, voice: false, at: new Date().toISOString() }];
}

export async function sendChat({ userId, name, body }) {
  const said = String(body?.said || '').trim().slice(0, 400);
  if (!said) throw fail('Escribe un mensaje en inglés.', 400);
  const voice = body?.voice === true;
  const [before, { level }] = await Promise.all([readChat(userId), getProgress(userId)]);
  const turn = await callTurn({ level, name, body: { scene: 'chat', said, history: before.map(({ role, content }) => ({ role, content })) } });
  const now = Date.now();
  const rows = [
    ...(before[0]?.id === 'hello' ? [{ ...before[0], id: newId(), at: new Date(now - 1).toISOString() }] : []),
    { id: newId(), role: 'user', content: said, es: '', fix: turn.fix, voice, at: new Date(now).toISOString() },
    { id: newId(), role: 'assistant', content: turn.reply, es: turn.replyEs, fix: null, voice, at: new Date(now + 1).toISOString() },
  ];
  for (const row of rows) {
    const { error } = await getDb().from('matuenglish_chat_messages').insert({
      id: row.id, user_id: userId, role: row.role, content: row.content, content_es: row.es || '',
      fix: row.fix ? JSON.stringify(row.fix) : '', voice: row.voice, created_at: row.at,
    });
    if (error) throw fail('Tu mensaje no se guardó. Envíalo otra vez.', 503);
  }
  const progress = await rewardChat(userId);
  return { messages: rows.slice(-2), hint: turn.hint || '', guided: Boolean(turn.guided), progress };
}

export async function clearChat(userId) {
  const { error } = await getDb().from('matuenglish_chat_messages').eq('user_id', userId).delete();
  if (error) throw fail('No pudimos borrar el chat. Inténtalo de nuevo.', 503);
  return { messages: await readChat(userId) };
}
