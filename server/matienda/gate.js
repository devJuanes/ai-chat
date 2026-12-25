import { sha } from './util.js';

const KEEP = 60_000;
const MAX = 5000;

/**
 * Recuerda por un minuto quién es el dueño de un token ya validado. Sin esto, cada petición del panel
 * vuelve a preguntar por la cuenta, y las que llegan juntas hacen fila. Los permisos de la tienda no se
 * guardan aquí: se leen siempre de la base.
 */
export function rememberGate(gate, { now = Date.now } = {}) {
  const known = new Map();
  const asking = new Map();
  const find = (key) => {
    const hit = known.get(key);
    if (hit && hit.until > now()) return hit;
    known.delete(key);
    return null;
  };
  const enter = (req, token, hit, next) => { req.user = hit.user; req.profile = hit.profile; req.accessToken = token; next(); };

  return async (req, res, next) => {
    const token = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1].trim();
    if (!token) { gate(req, res, next); return; }
    const key = sha(token);
    // Varias a la vez: una pregunta y las demás esperan su respuesta.
    if (!find(key) && asking.has(key)) await asking.get(key);
    const hit = find(key);
    if (hit) { enter(req, token, hit, next); return; }
    let free;
    const turn = new Promise((done) => { free = done; });
    asking.set(key, turn);
    const release = () => { if (asking.get(key) === turn) asking.delete(key); free(); };
    res.once('close', release);
    gate(req, res, () => {
      if (known.size >= MAX) known.delete(known.keys().next().value);
      known.set(key, { user: req.user, profile: req.profile, until: Math.min(now() + KEEP, expires(token)) });
      release();
      next();
    });
  };
}

function expires(token) {
  try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).exp * 1000 || Infinity; } catch { return Infinity; }
}
