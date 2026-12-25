export const TIENDA_LANDING = '/matienda';
export const TIENDA_LOGIN = '/matienda/login';
export const TIENDA_REGISTER = '/matienda/registro';
export const TIENDA_PANEL = '/matienda/panel';
export const TIENDA_PRODUCTS = '/matienda/productos';
export const TIENDA_ORDERS = '/matienda/pedidos';
export const TIENDA_MESSAGES = '/matienda/mensajes';
export const TIENDA_REVIEWS = '/matienda/resenas';
export const TIENDA_TEAM = '/matienda/equipo';
export const TIENDA_ACTIVITY = '/matienda/equipo/actividad';
export const TIENDA_SETTINGS = '/matienda/tienda';
export const TIENDA_SHARE = '/matienda/compartir';
export const TIENDA_STOCK = '/matienda/inventario';
export const TIENDA_CUSTOMERS = '/matienda/clientes';
export const TIENDA_PROFITS = '/matienda/ganancias';
export const TIENDA_WALLET = '/matienda/billetera';
/** Solo administración de la plataforma. */
export const TIENDA_PAYOUTS = '/matienda/retiros';
export const TIENDA_COUPONS = '/matienda/cupones';
/** Ayuda y textos legales de MaTienda, para cualquiera. */
export const TIENDA_HELP = '/matienda/ayuda';
export const TIENDA_CASE = '/matienda/ayuda/caso';
export const TIENDA_TERMS = '/matienda/terminos';
export const TIENDA_PRIVACY = '/matienda/privacidad';
/** Ayuda dentro del panel. CASES solo la ve la administración de la plataforma. */
export const TIENDA_SUPPORT = '/matienda/soporte';
export const TIENDA_CASES = '/matienda/casos';
export const TIENDA_INVITE = '/matienda/invitacion';

export const isTiendaPath = (path) => /^\/(?:matienda|t)(?:\/|$)/.test(String(path || ''));

/** Tras entrar se vuelve a la pantalla que se quería abrir, solo si es del panel. */
export function tiendaAfterAuth(from) {
  const value = String(from || '');
  const inside = value.startsWith(`${TIENDA_LANDING}/`) && !value.startsWith(TIENDA_LOGIN) && !value.startsWith(TIENDA_REGISTER);
  return inside ? value : TIENDA_PANEL;
}
