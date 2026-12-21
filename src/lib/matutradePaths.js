export const MATUTRADE_LANDING = '/matutrade';
export const MATUTRADE_MESA = '/matutrade/mesa';
export const MATUTRADE_RADAR = '/matutrade/radar';
export const MATUTRADE_CHART = '/matutrade/grafico';
export const MATUTRADE_PLAN = '/matutrade/plan';
export const MATUTRADE_ALERTS = '/matutrade/alertas';
export const MATUTRADE_JOURNAL = '/matutrade/diario';
export const MATUTRADE_WELCOME = '/matutrade/bienvenida';
export const MATUTRADE_CHAT = '/matutrade/conversar';
export const MATUTRADE_LIBRO = '/matutrade/libro';
export const MATUTRADE_EXPLORAR = '/matutrade/explorar';
export const MATUTRADE_SOPORTE = '/matutrade/soporte';
export const MATUTRADE_ACERCA = '/matutrade/acerca';

export function matutradeChatPath(id = 'new') {
  return `${MATUTRADE_CHAT}/${id}`;
}

export const MATUTRADE_LOGIN = `/login?from=${MATUTRADE_RADAR}`;
export const MATUTRADE_REGISTER = `/register?from=${MATUTRADE_RADAR}`;

export function isMatuTradePath(path) {
  const value = String(path || '');
  return value.startsWith('/matutrade');
}

export function isMatuTradeAppPath(path) {
  const value = String(path || '');
  return value.startsWith('/matutrade/');
}

/** Tras login/registro de MatuTrade: siempre la mesa, nunca Matu ni la landing. */
export function matutradeAfterAuth(from) {
  const value = String(from || '');
  if (value === MATUTRADE_LANDING || value === `${MATUTRADE_LANDING}/`) return MATUTRADE_RADAR;
  if (value.startsWith(`${MATUTRADE_LANDING}/`)) return value;
  return MATUTRADE_RADAR;
}
