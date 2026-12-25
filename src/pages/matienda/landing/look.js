/** Medidas y estilos que comparten las páginas públicas de MaTienda. */
export const WRAP = 'mx-auto w-full max-w-[1320px] px-5 md:px-10';
export const TITLE = 'm-0 text-[38px] font-normal leading-[1.05] tracking-[-0.035em] text-balance md:text-[60px]';
export const RING = 'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current';
export const ROUND = `ti-press inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-0 px-7 text-[17px] font-semibold no-underline ${RING}`;
export const BUTTER = `${ROUND} bg-[#ffd97a] text-[#1b0d1e] hover:bg-[#ffe6a6] focus-visible:outline-white`;
export const DARK = `${ROUND} bg-[#1b0d1e] text-white hover:bg-[#3a1a3d] focus-visible:outline-[#1b0d1e]`;
export const GLASS = `${ROUND} bg-white/15 text-white backdrop-blur-md hover:bg-white/25`;
export const photo = (id) => `/media/matienda/${id}.webp`;
/** Tienda inventada para los ejemplos. */
export const SAMPLE = 'Casa Amapola';
export const GOODS = [
  { id: 'ramo', name: 'Ramo de peonías', price: 9500000, stock: 6 },
  { id: 'torta', name: 'Torta de vainilla', price: 7800000, stock: 4 },
  { id: 'jarron', name: 'Jarrón de barro', price: 6400000, stock: 9 },
  { id: 'cafe', name: 'Café con leche frío', price: 1200000, stock: 24 },
];
