export const ENGLISH_LANDING = '/matuenglish';
export const ENGLISH_HOY = '/matuenglish/hoy';
export const ENGLISH_RUTA = '/matuenglish/ruta';
export const ENGLISH_NIVEL = '/matuenglish/nivel';
export const ENGLISH_REPASO = '/matuenglish/repaso';
export const ENGLISH_HABLAR = '/matuenglish/hablar';
export const ENGLISH_TUTOR = '/matuenglish/tutor';
export const ENGLISH_PROGRESO = '/matuenglish/progreso';
export const ENGLISH_AJUSTES = '/matuenglish/ajustes';
export const ENGLISH_AYUDA = '/matuenglish/ayuda';
export const ENGLISH_ACERCA = '/matuenglish/acerca';

export function englishLessonPath(id) {
  return `/matuenglish/leccion/${id}`;
}

export const ENGLISH_LOGIN = '/matuenglish/login';
export const ENGLISH_REGISTER = '/matuenglish/registro';

export function isEnglishPath(path) {
  const value = String(path || '');
  return value.startsWith('/matuenglish');
}

export function isEnglishAppPath(path) {
  const value = String(path || '');
  return value.startsWith('/matuenglish/');
}

/** Tras login/registro de MatuEnglish: siempre el día de estudio. */
export function englishAfterAuth(from) {
  const value = String(from || '');
  if (value === ENGLISH_LANDING || value === `${ENGLISH_LANDING}/`) return ENGLISH_HOY;
  if (value === ENGLISH_LOGIN || value.startsWith(`${ENGLISH_LOGIN}?`)) return ENGLISH_HOY;
  if (value === ENGLISH_REGISTER || value.startsWith(`${ENGLISH_REGISTER}?`)) return ENGLISH_HOY;
  if (value.startsWith(`${ENGLISH_LANDING}/`)) return value;
  return ENGLISH_HOY;
}
