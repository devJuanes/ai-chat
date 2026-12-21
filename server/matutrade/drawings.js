import { readSetting, writeSetting } from './settings.js';

function keyOf(userId, symbol) {
  return `chart:${userId}:${String(symbol || '').toUpperCase()}`;
}

export async function loadDrawings(userId, symbol) {
  const value = await readSetting(keyOf(userId, symbol));
  return {
    drawings: Array.isArray(value?.drawings) ? value.drawings : [],
    position: value?.position || null,
  };
}

export async function saveDrawings(userId, symbol, body) {
  const drawings = Array.isArray(body?.drawings) ? body.drawings.slice(0, 80) : [];
  const position = body?.position && typeof body.position === 'object' ? body.position : null;
  await writeSetting(keyOf(userId, symbol), { drawings, position });
  return { drawings, position };
}
