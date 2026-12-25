import { useEffect, useRef } from 'react';
import { BatteryFull, Search, ShoppingCart, Signal, Wifi } from 'lucide-react';
import { WHOLE, inkOn, money } from '../../core/matienda';
import Garment from './Garment';
import { TRADES } from './trades';

const BUTTON = { catalogo: 'Escribir', cotizacion: 'Cotizar', venta: 'Comprar', inventario: 'Ver' };
const WIDE = 390;
const TALL = 844;

/** Celular con sus medidas reales: marco de metal, botones a los lados, isla y barra de estado. `size` es el ancho del marco. */
export function PhoneFrame({ size = 300, className = '', children }) {
  const edge = Math.round(size * 0.034);
  const scale = (size - edge * 2) / WIDE;
  const key = 'absolute -z-10 rounded-[2px] bg-[#6e6e75]';
  return (
    <div style={{ width: size, padding: edge, borderRadius: size * 0.17 }} className={`relative isolate shrink-0 bg-[#0c0c0f] shadow-[0_0_0_1.5px_#8b8b92,0_0_0_4px_#3f3f46,0_0_0_5px_#a3a3aa,0_34px_70px_rgb(20_20_26/0.32)] ${className}`}>
      <span aria-hidden="true" className={`${key} -left-[7px] top-[17%] h-[4%] w-1`} /><span aria-hidden="true" className={`${key} -left-[7px] top-[24%] h-[8%] w-1`} /><span aria-hidden="true" className={`${key} -left-[7px] top-[34%] h-[8%] w-1`} /><span aria-hidden="true" className={`${key} -right-[7px] top-[27%] h-[13%] w-1`} />
      <div style={{ height: TALL * scale, borderRadius: size * 0.14 }} className="relative overflow-hidden bg-white">
        <div style={{ width: WIDE, height: TALL, transform: `scale(${scale})` }} className="flex origin-top-left flex-col text-ti-ink">
          <div aria-hidden="true" className="relative flex h-[54px] shrink-0 items-center justify-between px-8 pt-1 text-[17px] font-semibold"><span>9:41</span><span className="absolute left-1/2 top-[11px] h-[35px] w-[122px] -translate-x-1/2 rounded-full bg-[#0c0c0f]" /><span className="flex items-center gap-1.5"><Signal size={17} strokeWidth={2.6} /><Wifi size={17} strokeWidth={2.6} /><BatteryFull size={25} /></span></div>
          <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-1/2 h-[5px] w-[136px] -translate-x-1/2 rounded-full bg-[#0c0c0f]" />
        </div>
      </div>
    </div>
  );
}

/** La página de verdad dentro del celular. `mark` cambia cuando se guarda algo, y la página se pone al día sin recargar. */
export function LivePhone({ src, mark, ...rest }) {
  const frame = useRef(null);
  useEffect(() => { frame.current?.contentDocument?.dispatchEvent(new Event('visibilitychange')); }, [mark]);
  const clean = (event) => { const page = event.target.contentDocument; if (page) page.head.append(Object.assign(page.createElement('style'), { textContent: '*{scrollbar-width:none}' })); };
  return <PhoneFrame {...rest}><iframe ref={frame} src={src} onLoad={clean} title="Así se ve tu tienda en un celular" className="size-full border-0" /></PhoneFrame>;
}

/** La tienda en un celular mientras se crea: cambia con cada dato. */
export default function StorePhone({ name, tagline, logo, color, trade = 'ropa', mode = 'venta', currency = 'COP', size, className }) {
  const shown = name.trim() || 'Tu tienda';
  const { items } = TRADES[trade] || TRADES.ropa;
  const paint = 'bg-[var(--shop)] text-[var(--shop-ink)] transition-colors duration-500';
  return (
    <div aria-hidden="true" style={{ '--shop': color, '--shop-ink': inkOn(color) }} className={className}>
      <PhoneFrame size={size}>
        <div className="flex items-center gap-3 px-5 pb-3 pt-1">
          {logo ? <img src={logo} alt="" className="size-11 rounded-[13px] object-cover" /> : <span className={`grid size-11 shrink-0 place-items-center rounded-[13px] text-[21px] font-bold ${paint}`}>{shown[0].toUpperCase()}</span>}
          <span className="min-w-0 flex-1 truncate text-[21px] font-bold tracking-[-0.02em]">{shown}</span>
          <span className="grid size-11 place-items-center rounded-full bg-[#f1f1f4]">{mode === 'catalogo' ? <Search size={21} /> : <ShoppingCart size={21} />}</span>
        </div>
        <div className={`mx-4 flex min-h-[132px] flex-col justify-end rounded-[26px] p-5 ${paint}`}>
          <span className="line-clamp-2 text-[33px] font-bold leading-[1.05] tracking-[-0.03em] [overflow-wrap:anywhere]">{shown}</span>
          {tagline?.trim() ? <span className="mt-1.5 line-clamp-2 text-[17px] font-medium leading-snug">{tagline}</span> : null}
        </div>
        <div key={trade} className="grid grid-cols-2 gap-x-3.5 gap-y-5 p-4 pt-5">
          {items.map(([kind, title, price, colors], index) => (
            <div key={title} style={{ '--i': index * 2 }} className="ti-rise min-w-0">
              <span className="grid h-[150px] place-items-center rounded-[20px] bg-[#f3f3f6]"><Garment kind={kind} colors={colors} className="h-[104px]" /></span>
              <span className="mt-2 block truncate text-[16px] font-semibold">{title}</span>
              <span className="mt-1 flex items-center justify-between gap-1"><span className="truncate text-[17px] font-bold">{money((WHOLE.has(currency) ? price : Math.round(price / 4000)) * 100, currency)}</span><span className={`rounded-full px-3 py-1 text-[14px] font-bold ${paint}`}>{BUTTON[mode]}</span></span>
            </div>
          ))}
        </div>
      </PhoneFrame>
    </div>
  );
}
