export const MAGROOK_LANDING = '/magrook';
export const MAGROOK_TABLERO = '/magrook/tablero';
export const MAGROOK_CHAT = '/magrook/conversar';
export const MAGROOK_EXPLORAR = '/magrook/explorar';
export const MAGROOK_SOPORTE = '/magrook/soporte';
export const MAGROOK_ACERCA = '/magrook/acerca';
export const MAGROOK_FLUJO = '/magrook/flujo';

export function magrookChatPath(id = 'new') {
  return `${MAGROOK_CHAT}/${id}`;
}

export function magrookFlowPath(id) {
  return `${MAGROOK_FLUJO}/${id}`;
}

export const MAGROOK_LOGIN = '/magrook/login';
export const MAGROOK_REGISTER = '/magrook/registro';

export function isMagrookPath(path) {
  const value = String(path || '');
  return value.startsWith('/magrook') || value.startsWith('/grok');
}

export function isMagrookAppPath(path) {
  const value = String(path || '');
  return value.startsWith('/magrook/') || value.startsWith('/grok');
}

export function magrookFromGrok(pathname) {
  const rest = String(pathname || '').replace(/^\/grok\/?/, '');
  if (!rest) return MAGROOK_TABLERO;
  if (rest.startsWith('c/')) return magrookChatPath(rest.slice(2));
  if (rest.startsWith('f/')) return magrookFlowPath(rest.slice(2));
  if (rest === 'explorar' || rest.startsWith('explorar/')) return MAGROOK_EXPLORAR;
  if (rest === 'soporte' || rest.startsWith('soporte/')) return MAGROOK_SOPORTE;
  if (rest === 'acerca' || rest.startsWith('acerca/')) return MAGROOK_ACERCA;
  return MAGROOK_TABLERO;
}

/** Tras login/registro de MaGrook: siempre el tablero, nunca Matu ni la landing. */
export function magrookAfterAuth(from) {
  const value = String(from || '');
  if (value.startsWith('/grok')) return magrookFromGrok(value);
  if (value === MAGROOK_LANDING || value === `${MAGROOK_LANDING}/`) return MAGROOK_TABLERO;
  if (value === MAGROOK_LOGIN || value.startsWith(`${MAGROOK_LOGIN}?`)) return MAGROOK_TABLERO;
  if (value === MAGROOK_REGISTER || value.startsWith(`${MAGROOK_REGISTER}?`)) return MAGROOK_TABLERO;
  if (value.startsWith(`${MAGROOK_LANDING}/`)) return value;
  return MAGROOK_TABLERO;
}
