/** Rutas y orígenes de EduCreator — app aparte de Matu AI. */

export const EDU_LANDING = '/educreator';
export const EDU_HOME = '/edu';
export const EDU_CREATE = '/edu/crear';
export const EDU_PUBLIC_HOST = 'educreator.matubyte.com';

export const EDU_LOGIN = '/educreator/login';
/** Tras registro/login: siempre el inicio del aula, no Crear. */
export const EDU_REGISTER = '/educreator/registro';
/** Solo cuando el CTA pide crear curso después de autenticarse. */
export const EDU_REGISTER_CREATE = `/educreator/registro?from=${encodeURIComponent(EDU_CREATE)}`;

export function isEduPath(path) {
  const value = String(path || '');
  return (
    value.startsWith('/edu') ||
    value.startsWith('/educreator') ||
    value.includes('educreator')
  );
}

/** Tras login/registro desde EduCreator: aula o crear, nunca Matu `/`. */
export function eduAfterAuth(from) {
  const value = String(from || '');
  if (value === EDU_LANDING || value === `${EDU_LANDING}/`) return EDU_HOME;
  if (value === EDU_LOGIN || value.startsWith(`${EDU_LOGIN}?`)) return EDU_HOME;
  if (value === EDU_REGISTER || value.startsWith(`${EDU_REGISTER}?`)) return EDU_HOME;
  if (value === EDU_CREATE || value.startsWith(`${EDU_CREATE}/`)) return EDU_CREATE;
  if (value.startsWith('/edu')) return value;
  return EDU_HOME;
}

function eduConfiguredOrigin() {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_EDUCREATOR_URL) {
    return String(import.meta.env.VITE_EDUCREATOR_URL).replace(/\/$/, '');
  }
  return '';
}

/** ¿Estamos en el host de EduCreator (subdominio)? */
export function isEduCreatorHost(hostname = '') {
  const host = String(hostname || (typeof window !== 'undefined' ? window.location.hostname : '')).toLowerCase();
  if (!host) return false;
  if (host === EDU_PUBLIC_HOST || host.startsWith('educreator.')) return true;
  const configured = eduConfiguredOrigin();
  if (!configured) return false;
  try {
    return new URL(configured).hostname.toLowerCase() === host;
  } catch {
    return false;
  }
}

/**
 * URL absoluta para abrir EduCreator en otra pestaña desde Matu/MaGrook.
 * En local (sin VITE_EDUCREATOR_URL) usa ruta relativa mismo origen.
 */
export function eduAbsoluteUrl(path = EDU_LANDING) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const configured = eduConfiguredOrigin();
  if (configured) return `${configured}${clean}`;

  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (host === 'ai.matubyte.com' || host === 'matubyte.com' || host.endsWith('.matubyte.com')) {
      if (host !== EDU_PUBLIC_HOST && !host.startsWith('educreator.')) {
        return `https://${EDU_PUBLIC_HOST}${clean}`;
      }
    }
  }
  return clean;
}
