import { getDb, newId } from './db.js';

export const APP_IDS = ['matu', 'edu', 'magrook', 'matutrade', 'matuenglish', 'matienda'];

export const APP_NAMES = {
  matu: 'Matu AI',
  edu: 'EduCreator',
  magrook: 'MaGrook',
  matutrade: 'MatuTrade',
  matuenglish: 'MatuEnglish',
  matienda: 'MaTienda',
};

export function parseAppId(value) {
  const id = String(value || '')
    .trim()
    .toLowerCase();
  return APP_IDS.includes(id) ? id : 'matu';
}

export function appFromPath(from) {
  const path = String(from || '');
  if (path.startsWith('/edu') || path.includes('educreator')) return 'edu';
  if (path.startsWith('/grok') || path.startsWith('/magrook') || path.includes('magrook'))
    return 'magrook';
  if (path.startsWith('/matutrade') || path.includes('matutrade')) return 'matutrade';
  if (path.startsWith('/matuenglish') || path.includes('matuenglish')) return 'matuenglish';
  if (path.startsWith('/matienda')) return 'matienda';
  return 'matu';
}

export function parseApps(raw) {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || '').split(/[,\s]+/);
  const next = [];
  for (const item of list) {
    const id = String(item || '')
      .trim()
      .toLowerCase();
    if (!APP_IDS.includes(id) || next.includes(id)) continue;
    next.push(id);
  }
  return next;
}

function serializeApps(apps) {
  return parseApps(apps).join(',');
}

function isMissingColumn(err) {
  return /column|does not exist|unknown/i.test(String(err?.message || err || ''));
}

function isDuplicate(err) {
  return /duplicate|unique|already exists/i.test(String(err?.message || err || ''));
}

export async function ensureAppsSchema() {
  const db = getDb();
  const statements = [
    `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS apps TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE email_otps ADD COLUMN IF NOT EXISTS app_id TEXT NOT NULL DEFAULT 'matu'`,
    `CREATE TABLE IF NOT EXISTS profile_apps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      app_id TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, app_id)
    )`,
    `CREATE INDEX IF NOT EXISTS profile_apps_user_idx ON profile_apps (user_id)`,
  ];
  for (const sql of statements) {
    const { error } = await db.rpc(sql);
    if (error) console.warn('[apps] schema', error.message || error);
  }
}

export async function listProfileApps(userId, csvFallback) {
  const db = getDb();
  try {
    const { data, error } = await db
      .from('profile_apps')
      .select('app_id')
      .eq('user_id', userId)
      .limit(20);
    if (!error) {
      const rows = Array.isArray(data) ? data : data ? [data] : [];
      const apps = parseApps(rows.map((row) => row.app_id));
      if (apps.length) return apps;
    } else if (!isMissingColumn(error)) {
      console.warn('[apps] list', error.message || error);
    }
  } catch (err) {
    if (!isMissingColumn(err)) console.warn('[apps] list', err?.message || err);
  }
  return parseApps(csvFallback);
}

export async function grantApp(userId, appId) {
  const id = parseAppId(appId);
  const db = getDb();
  try {
    const { data: existing } = await db
      .from('profile_apps')
      .select('id')
      .eq('user_id', userId)
      .eq('app_id', id)
      .maybeSingle();
    if (!existing) {
      const { error } = await db.from('profile_apps').insert({
        id: newId(),
        user_id: String(userId),
        app_id: id,
        created_at: new Date().toISOString(),
      });
      if (error && !isDuplicate(error) && !isMissingColumn(error)) {
        console.warn('[apps] grant', error.message || error);
      }
    }
  } catch (err) {
    if (!isDuplicate(err) && !isMissingColumn(err)) {
      console.warn('[apps] grant', err?.message || err);
    }
  }

  const current = await listProfileApps(userId);
  const next = current.includes(id) ? current : [...current, id];
  try {
    const { error } = await db
      .from('profiles')
      .eq('id', userId)
      .update({ apps: serializeApps(next) });
    if (error && !isMissingColumn(error)) {
      console.warn('[apps] csv', error.message || error);
    }
  } catch (err) {
    if (!isMissingColumn(err)) console.warn('[apps] csv', err?.message || err);
  }
  return next;
}

export async function listAppsByEmail(email) {
  const db = getDb();
  const { data, error } = await db
    .from('profiles')
    .select('id, apps')
    .eq('email', email)
    .limit(1);
  if (error) {
    console.warn('[apps] by email', error.message || error);
    return [];
  }
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  const row = rows[0];
  if (!row) return [];
  const apps = await listProfileApps(row.id, row.apps);
  return apps.length ? apps : ['matu'];
}

export function assertApp(profile, appId) {
  const id = parseAppId(appId);
  const apps = parseApps(profile?.apps);
  if (apps.includes(id)) return apps;
  const err = new Error(
    `Esta cuenta no tiene ${APP_NAMES[id]}. Regístrate en ${APP_NAMES[id]} con el mismo correo. No se crea otra cuenta.`
  );
  err.status = 403;
  err.code = 'app_required';
  err.want = id;
  err.apps = apps;
  throw err;
}

export function appAccessGate(appId, { authMiddleware, ensureWorkspace, skip } = {}) {
  return async (req, res, next) => {
    const path = String(req.originalUrl || req.path || '').split('?')[0];
    if (typeof skip === 'function' && skip(path)) return next();
    return authMiddleware(true)(req, res, async () => {
      try {
        const { profile } = await ensureWorkspace(req.user);
        // Ecosystem apps share the central Matubyte account. App memberships are
        // registration/onboarding grants, not login-time restrictions.
        req.profile = profile;
        next();
      } catch (err) {
        res.status(err.status || 500).json({
          error: {
            message: err.message || 'No tienes esta aplicación',
            code: err.code,
            want: err.want,
            apps: err.apps,
          },
        });
      }
    });
  };
}

export async function attachProfileApps(profile, { app, grant = false } = {}) {
  if (!profile?.id) return [];
  let apps = await listProfileApps(profile.id, profile.apps);
  if (!apps.length) {
    const seed = grant && app ? parseAppId(app) : 'matu';
    apps = await grantApp(profile.id, seed);
  } else if (grant && app) {
    const id = parseAppId(app);
    if (!apps.includes(id)) apps = await grantApp(profile.id, id);
  }
  profile.apps = apps;
  return apps;
}
