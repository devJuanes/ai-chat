import crypto from 'node:crypto';
import { getDb, newId } from './db.js';

const SESSION_PREFIX = 'ms_';
const SESSION_TTL_DAYS = 180;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 86400000;
const RENEW_WINDOW_MS = 120 * 86400000;
const CACHE_TTL_MS = 60_000;

const sessionCache = new Map();

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function isAppSessionToken(token) {
  return typeof token === 'string' && token.startsWith(SESSION_PREFIX) && token.length > 20;
}

export async function ensureSessionSchema() {
  const db = getDb();
  const statements = [
    `CREATE TABLE IF NOT EXISTS matu_sessions (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      expires_at TIMESTAMPTZ NOT NULL,
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS matu_sessions_user_idx ON matu_sessions (user_id)`,
    `CREATE INDEX IF NOT EXISTS matu_sessions_expires_idx ON matu_sessions (expires_at)`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) console.warn('[sessions] schema', error.message || error);
  }
}

export async function createSession(user) {
  if (!user?.id || !user?.email) return null;
  try {
    const token = `${SESSION_PREFIX}${crypto.randomBytes(32).toString('base64url')}`;
    const tokenHash = hashToken(token);
    const now = Date.now();
    const expiresAtMs = now + SESSION_TTL_MS;
    const nowIso = new Date(now).toISOString();
    const expiresIso = new Date(expiresAtMs).toISOString();
    const id = newId();
    const cleanUser = {
      id: String(user.id),
      email: String(user.email),
      name: String(user.name || String(user.email).split('@')[0] || 'Usuario'),
    };
    const { error } = await getDb().from('matu_sessions').insert({
      id,
      token_hash: tokenHash,
      user_id: cleanUser.id,
      email: cleanUser.email,
      name: cleanUser.name,
      expires_at: expiresIso,
      last_seen_at: nowIso,
      created_at: nowIso,
    });
    if (error) {
      console.warn('[sessions] create', error.message || error);
      return null;
    }
    sessionCache.set(tokenHash, {
      id,
      user: cleanUser,
      expiresAtMs,
      cachedUntil: now + CACHE_TTL_MS,
    });
    return { token, expiresAt: Math.floor(expiresAtMs / 1000) };
  } catch (err) {
    console.warn('[sessions] create error', err?.message || err);
    return null;
  }
}

export async function verifySessionToken(token) {
  if (!isAppSessionToken(token)) return null;
  const tokenHash = hashToken(token);
  const now = Date.now();
  const cached = sessionCache.get(tokenHash);
  if (cached && cached.cachedUntil > now && cached.expiresAtMs > now) {
    return cached.user;
  }

  let data;
  let error;
  try {
    ({ data, error } = await getDb()
      .from('matu_sessions')
      .select('id, user_id, email, name, expires_at')
      .eq('token_hash', tokenHash)
      .limit(1));
  } catch {
    const err = new Error('No pudimos validar tu sesión. Inténtalo de nuevo en unos segundos.');
    err.status = 503;
    throw err;
  }

  if (error) {
    const err = new Error('No pudimos validar tu sesión. Inténtalo de nuevo en unos segundos.');
    err.status = 503;
    throw err;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.id || !row?.user_id || !row?.email) {
    sessionCache.delete(tokenHash);
    return null;
  }

  const expiresAtMs = new Date(row.expires_at).getTime();
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= now) {
    sessionCache.delete(tokenHash);
    getDb().from('matu_sessions').eq('id', row.id).delete().catch(() => {});
    return null;
  }

  const user = {
    id: String(row.user_id),
    email: String(row.email),
    name: String(row.name || String(row.email).split('@')[0] || 'Usuario'),
  };

  let nextExpiresAtMs = expiresAtMs;
  // Renovación automática deslizante para que una persona activa no tenga que iniciar sesión otra vez.
  if (expiresAtMs - now < RENEW_WINDOW_MS) {
    nextExpiresAtMs = now + SESSION_TTL_MS;
    const nowIso = new Date(now).toISOString();
    const nextIso = new Date(nextExpiresAtMs).toISOString();
    getDb()
      .from('matu_sessions')
      .eq('id', row.id)
      .update({ expires_at: nextIso, last_seen_at: nowIso })
      .catch(() => {});
  }

  sessionCache.set(tokenHash, {
    id: row.id,
    user,
    expiresAtMs: nextExpiresAtMs,
    cachedUntil: now + CACHE_TTL_MS,
  });
  return user;
}

export async function revokeSessionToken(token) {
  if (!isAppSessionToken(token)) return;
  const tokenHash = hashToken(token);
  sessionCache.delete(tokenHash);
  try {
    await getDb().from('matu_sessions').eq('token_hash', tokenHash).delete();
  } catch (err) {
    console.warn('[sessions] revoke', err?.message || err);
  }
}
