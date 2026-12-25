import { useState } from 'react';
import { MapPin, Search, ShoppingCart } from 'lucide-react';
import { discount, inkOn, money, slugify, storePath } from '../../core/matienda';
import { SITE } from '../../lib/site';
import WhatsApp from './shop/WhatsApp';

const photo = (id) => `/media/matienda/${id}.webp`;
const SHELF = [
  ['p-ramo', 'Ramo de peonías', 9500000, 0],
  ['p-torta', 'Torta de vainilla', 7800000, 0],
  ['p-jarron', 'Jarrón de barro', 6400000, 8000000],
  ['p-cafe', 'Café con leche frío', 1200000, 1500000],
];
const host = () => (/^(localhost|127\.)/.test(window.location.hostname) ? new URL(SITE.url).host : window.location.host);

/** La tienda de verdad en pequeño: toma el nombre y el color de quien la prueba. */
export default function LiveStore({ name, color, className = '' }) {
  const [cart, setCart] = useState(0);
  const link = `${host()}${storePath(slugify(name) || 'mi-tienda')}`;
  return (
    <div className={`overflow-hidden rounded-[22px] bg-white text-ti-ink shadow-[0_30px_70px_rgb(12_4_14/0.45)] ${className}`} style={{ '--shop': color, '--shop-ink': inkOn(color) }}>
      <p className="m-0 flex h-10 items-center justify-center bg-[#ececf0] px-4 text-[13px] text-ti-dim"><span className="max-w-full truncate rounded-[8px] bg-white px-4 py-1">{link}</span></p>
      <div className="flex h-15 items-center gap-3 bg-[var(--shop)] px-3.5 text-[var(--shop-ink)] transition-colors duration-500 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-white text-[17px] font-extrabold text-ti-ink">{name[0].toUpperCase()}</span>
        <b className="min-w-0 flex-1 truncate text-[18px]">{name}</b>
        <span aria-hidden="true" className="hidden h-9 w-[38%] items-center justify-between rounded-full bg-white pl-4 pr-1 text-[14px] text-ti-dim sm:flex">Buscar<span className="grid size-7 place-items-center rounded-full bg-ti-ink text-white"><Search size={14} /></span></span>
        <span aria-live="polite" className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] font-bold text-ti-ink"><ShoppingCart size={16} aria-hidden="true" /><span className="sr-only">Productos en el carrito: </span><span key={cart} className="ti-pop-in">{cart}</span></span>
      </div>
      <div className="p-3 sm:p-4">
        <div aria-hidden="true" className="relative flex h-32 items-center overflow-hidden rounded-[16px] bg-[var(--shop)] px-5 text-[var(--shop-ink)] transition-colors duration-500 sm:h-40 sm:px-7">
          <span className="absolute -right-10 -top-24 size-72 rounded-full bg-white/12" />
          <span className="relative w-[52%]"><b className="line-clamp-2 text-[24px] font-extrabold leading-[1.05] tracking-[-0.03em] [overflow-wrap:anywhere] sm:text-[32px]">{name}</b><span className="mt-2 inline-block rounded-[9px] bg-white px-3 py-1 text-[13px] font-bold text-ti-ink">Ver ofertas</span></span>
          <img src={photo('p-ramo')} alt="" className="absolute inset-y-0 right-0 h-full w-[44%] rounded-l-[26px] object-cover" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SHELF.map(([id, title, price, before]) => (
            <div key={id} className="min-w-0 overflow-hidden rounded-[14px] border border-ti-line">
              <div className="relative"><img src={photo(id)} alt="" width="640" height="800" className="aspect-square w-full object-cover" /><button type="button" aria-label={`Agregar ${title} al carrito de muestra`} onClick={() => setCart((n) => n + 1)} className="ti-press absolute bottom-2 right-2 grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-white text-ti-ink shadow-[0_3px_12px_rgb(20_20_26/0.24)] hover:bg-ti-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><ShoppingCart size={17} aria-hidden="true" /></button></div>
              <p className="m-0 truncate px-2.5 pt-2 text-[14px] font-medium">{title}</p>
              <p className="m-0 flex flex-wrap items-center gap-x-1.5 px-2.5 pb-2.5"><b className={`whitespace-nowrap text-[16px] font-extrabold tracking-[-0.02em] ${before ? 'text-[#bf3550]' : ''}`}>{money(price)}</b>{before ? <span className="rounded-[5px] bg-[#bf3550] px-1 text-[12px] font-bold text-white">-{discount(price, before)}%</span> : null}</p>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="mt-3 hidden items-center justify-between rounded-[14px] border border-ti-line px-4 py-2.5 text-[14px] sm:flex"><span className="flex items-center gap-1.5 text-ti-dim"><MapPin size={15} />Envíos y recogida en tu local</span><span className="flex items-center gap-1.5 rounded-full bg-[#0b7a3b] px-3.5 py-1.5 font-bold text-white"><WhatsApp size={15} />WhatsApp</span></div>
      </div>
    </div>
  );
}
