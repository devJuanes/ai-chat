import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { apiUrl, readJsonResponse } from './apiBase';

const SESSION_KEY = 'matu_ai_session';
const COMPANY_NAME = import.meta.env.VITE_COMPANY_NAME || 'Matu AI SaaS';
const COMPANY_URL = import.meta.env.VITE_COMPANY_URL || 'https://matubyte.com';

function normalizeUser(user) {
  if (!user) return null;
  const id = user.id || user.user_id || user.sub;
  const email = user.email;
  if (!id || !email) return null;
  return {
    id: String(id),
    email: String(email),
    name:
      user.name ||
      user.display_name ||
      String(email).split('@')[0] ||
      'Usuario',
  };
}

const PERSISTENT_PREFIX = 'ms_';
const FALLBACK_TTL_SEC = 180 * 86400;

/** Vencimiento real del JWT (segundos). null si el token no es JWT (ej. sesión persistente ms_). */
function tokenExpiry(token) {
  if (String(token || '').startsWith(PERSISTENT_PREFIX)) return null;
  try {
    const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return Number(JSON.parse(atob(part)).exp) || null;
  } catch {
    return null;
  }
}

function sessionFromMatu(session, userOverride) {
  if (!session?.access_token) return null;
  const now = Date.now() / 1000;
  const exp = tokenExpiry(session.access_token);
  if (exp && exp <= now) return null;
  const expiresAt = exp || Number(session.expires_at) || Math.floor(now) + FALLBACK_TTL_SEC;
  if (expiresAt <= now) return null;
  const user = normalizeUser(userOverride || session.user);
  if (!user) return null;
  return {
    access_token: session.access_token,
    token_type: session.token_type || 'bearer',
    expires_at: expiresAt,
    user,
  };
}

function readLocalSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return sessionFromMatu(session, session.user);
  } catch {
    return null;
  }
}

function writeLocalSession(session) {
  try {
    if (session?.access_token && session?.user?.id) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    /* noop */
  }
}

async function openAppSession({ path, email, password, app, setSession, setProfile }) {
  const cleanEmail = String(email || '')
    .trim()
    .toLowerCase();
  const cleanPassword = String(password || '');
  if (!cleanEmail || !cleanPassword) {
    throw new Error('Escribe tu correo y contraseña');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('El correo no es válido');
  }

  const json = await api(path, {
    method: 'POST',
    body: { email: cleanEmail, password: cleanPassword, app },
  });
  const next = sessionFromMatu(
    { access_token: json?.token, expires_at: json?.expiresAt },
    json?.user
  );
  if (!next) {
    throw new Error('Correo o contraseña incorrectos');
  }
  writeLocalSession(next);
  setSession(next);
  const boot = await bootstrapWorkspace(next.access_token);
  if (boot) setProfile(boot);
  return {
    user: next.user,
    session: next,
    apps: boot?.apps || json?.apps || [],
  };
}

/** Perfil/org en nuestro schema. status 0 = sin conexión. */
async function fetchWorkspace(token) {
  try {
    const res = await fetch(apiUrl('/api/me'), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const profile = res.ok ? await readJsonResponse(res).catch(() => null) : null;
    return { status: res.status, profile };
  } catch {
    return { status: 0, profile: null };
  }
}

async function bootstrapWorkspace(token) {
  if (!token) return null;
  return (await fetchWorkspace(token)).profile;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    typeof window !== 'undefined' ? readLocalSession() : null
  );
  const [profile, setProfile] = useState(null);

  const user = session?.user ?? null;

  useEffect(() => {
    const token = session?.access_token;
    if (!token) {
      setProfile(null);
      return undefined;
    }
    let cancelled = false;
    let timer = 0;
    let rejected = 0;
    let tries = 0;
    const load = async () => {
      const { status, profile: json } = await fetchWorkspace(token);
      if (cancelled) return;
      if (!json) {
        // Solo un 401 repetido cierra la sesión; una caída del API se reintenta.
        rejected = status === 401 ? rejected + 1 : 0;
        if (rejected >= 2) {
          writeLocalSession(null);
          setSession(null);
          return;
        }
        tries += 1;
        timer = window.setTimeout(load, Math.min(1500 * tries, 15000));
        return;
      }
      setProfile(json);
      if (json.user?.name || json.user?.email) {
        setSession((prev) => {
          if (!prev) return prev;
          const merged = {
            ...prev,
            user: {
              ...prev.user,
              name: json.user.name || prev.user.name,
              email: json.user.email || prev.user.email,
            },
          };
          writeLocalSession(merged);
          return merged;
        });
      }
      // Si el usuario tenía un JWT corto de antes, lo cambiamos silenciosamente por una sesión persistente.
      if (!String(token).startsWith(PERSISTENT_PREFIX)) {
        try {
          const upgraded = await api('/api/auth/session', { method: 'POST', token });
          if (!cancelled && upgraded?.token) {
            const next = sessionFromMatu(
              { access_token: upgraded.token, expires_at: upgraded.expiresAt },
              upgraded.user || json.user
            );
            if (next) {
              writeLocalSession(next);
              setSession(next);
            }
          }
        } catch {
          /* si falla, mantiene el token actual */
        }
      }
    };
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [session?.access_token]);

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      // La sesión se lee de forma síncrona de localStorage: nunca queda cargando.
      loading: false,
      companyName: COMPANY_NAME,
      companyUrl: COMPANY_URL,
      setProfile,
      updateUser(nextUser) {
        setSession((prev) => {
          if (!prev) return prev;
          const merged = { ...prev, user: { ...prev.user, ...nextUser } };
          writeLocalSession(merged);
          return merged;
        });
      },
      async signIn(email, password, app = 'matu') {
        return openAppSession({
          path: '/api/auth/login',
          email,
          password,
          app,
          setSession,
          setProfile,
        });
      },
      async activateApp(email, password, app) {
        return openAppSession({
          path: '/api/auth/activate',
          email,
          password,
          app,
          setSession,
          setProfile,
        });
      },
      async requestSignupCode(email, password, name, app, referral = '') {
        const cleanEmail = String(email || '')
          .trim()
          .toLowerCase();
        const cleanPassword = String(password || '');
        const cleanName = String(name || cleanEmail.split('@')[0]).trim();
        if (!cleanEmail || !cleanPassword) {
          throw new Error('Email y contraseña son requeridos');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          throw new Error('El correo no es válido');
        }
        if (cleanPassword.length < 8) {
          throw new Error('La contraseña debe tener al menos 8 caracteres');
        }
        if (!/[A-Za-zÁÉÍÓÚÜáéíóúüñÑ]/.test(cleanPassword)) {
          throw new Error('La contraseña debe incluir una letra');
        }
        if (!/\d/.test(cleanPassword)) {
          throw new Error('La contraseña debe incluir un número');
        }
        if (!/[^A-Za-zÁÉÍÓÚÜáéíóúüñÑ0-9\s]/.test(cleanPassword)) {
          throw new Error('La contraseña debe incluir un símbolo');
        }
        return api('/api/auth/register/code', {
          method: 'POST',
          body: {
            email: cleanEmail,
            password: cleanPassword,
            name: cleanName,
            app,
            referral: String(referral || '').trim(),
          },
        });
      },
      async confirmSignup(email, code, _password, referral = '') {
        const cleanEmail = String(email || '')
          .trim()
          .toLowerCase();
        const json = await api('/api/auth/register/confirm', {
          method: 'POST',
          body: { email: cleanEmail, code, referral: String(referral || '').trim() },
        });

        let next = null;
        if (json?.token && json?.user?.id) {
          next = sessionFromMatu(
            { access_token: json.token, expires_at: json.expiresAt },
            {
              id: String(json.user.id),
              email: String(json.user.email || cleanEmail),
              name: json.user.name || cleanEmail.split('@')[0],
            }
          );
        }
        if (!next) throw new Error('No se pudo crear la cuenta');
        if (json?.user?.name) next.user.name = json.user.name;
        writeLocalSession(next);
        setSession(next);
        const boot = await bootstrapWorkspace(next.access_token);
        if (boot) setProfile(boot);
        return {
          user: next.user,
          session: next,
          apps: json?.apps || boot?.apps || [],
        };
      },
      /** Correo de recuperación, a través de nuestro API. No revela si la cuenta existe. */
      async requestPasswordReset(email) {
        const cleanEmail = String(email || '')
          .trim()
          .toLowerCase();
        if (!cleanEmail) {
          throw new Error('Escribe tu correo');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          throw new Error('El correo no es válido');
        }

        await api('/api/auth/recover', { method: 'POST', body: { email: cleanEmail } });
        return { ok: true };
      },
      async signOut({ redirectTo = '/' } = {}) {
        const currentToken = session?.access_token || readLocalSession()?.access_token;
        writeLocalSession(null);
        setSession(null);
        setProfile(null);
        if (currentToken) {
          fetch(apiUrl('/api/auth/logout'), {
            method: 'POST',
            headers: { Authorization: `Bearer ${currentToken}` },
            keepalive: true,
          }).catch(() => {});
        }
        if (typeof window !== 'undefined' && redirectTo != null) {
          window.location.assign(redirectTo);
        }
      },
      getToken() {
        if (session?.access_token) return session.access_token;
        return readLocalSession()?.access_token || null;
      },
      isAuthenticated() {
        const token =
          session?.access_token || readLocalSession()?.access_token;
        const uid = session?.user?.id || readLocalSession()?.user?.id;
        return Boolean(token && uid);
      },
    }),
    [session, user, profile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
