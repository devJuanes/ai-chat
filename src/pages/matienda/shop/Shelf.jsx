import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingCart, Star, Truck } from 'lucide-react';
import { MAX_UNITS, badgeOf, discount, money, productPath, stockState } from '../../../core/matienda';
import { Photo } from '../ui';
import { AddToCart } from './ShopLayout';
import { many, priceFrom, shipsFree } from './shop';

const COVER = 'text-ti-ink no-underline after:absolute after:inset-0 after:rounded-[16px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-1 focus-visible:after:outline-ti-ink';

/** Precio: en rojo si está rebajado, con el de antes tachado y el porcentaje. */
export function Price({ price, before, currency, size = 'md', from }) {
  if (price === null) return <span className={`font-bold text-ti-dim ${size === 'lg' ? 'text-[22px]' : 'text-[15px]'}`}>Consultar precio</span>;
  const off = discount(price, before);
  const big = { sm: 'text-[17px]', md: 'text-[18px] md:text-[20px]', lg: 'text-[32px] md:text-[38px]' }[size];
  const small = size === 'lg' ? 'text-[17px]' : 'text-[13px]';
  return (
    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-tight">
      {from ? <span className="text-[13px] text-ti-dim">Desde</span> : null}
      <b className={`${big} whitespace-nowrap font-extrabold tracking-[-0.03em] ${off ? 'text-[#bf3550]' : 'text-ti-ink'}`}>{money(price, currency)}</b>
      {off ? <><s className={`${small} whitespace-nowrap text-ti-dim`}><span className="sr-only">Antes </span>{money(before, currency)}</s><span className={`rounded-[5px] bg-[#bf3550] px-1 font-bold leading-[1.45] text-white ${small}`}>-{off}%</span></> : null}
    </span>
  );
}

const Facts = ({ product }) => (product.rating_count || product.sold ? (
  <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] leading-snug text-ti-dim">
    {product.rating_count ? <span className="inline-flex items-center gap-0.5"><Star size={13} aria-hidden="true" className="fill-[#f0a000] text-[#f0a000]" /><b className="font-bold text-ti-ink"><span className="sr-only">Calificación </span>{product.rating_avg.toLocaleString('es-CO', { maximumFractionDigits: 1 })}</b></span> : null}
    {product.sold ? <span>{many(product.sold)} {product.sold === 1 ? 'vendido' : 'vendidos'}</span> : null}
  </span>
) : null);

/** Tarjeta del catálogo. */
export function ProductTile({ product, store, index = 0, alone }) {
  const state = stockState(product);
  const buys = store.mode !== 'catalogo' && state !== 'agotado';
  const badge = badgeOf(product.badge);
  const colors = [...new Map(product.variants.filter((item) => item.color_hex).map((item) => [item.color, item.color_hex])).entries()];
  const { price, varies } = priceFrom(product);
  const free = store.shipping_free ? false : shipsFree(store, price);
  return (
    <article style={{ '--i': index % 10 }} className={`ti-rise ti-card group relative flex min-w-0 flex-col rounded-[16px] bg-white ${alone ? 'max-sm:col-span-2' : ''}`}>
      <span className="relative block"><span className="relative block overflow-hidden rounded-t-[16px] bg-[#f8f8fa]">
        <Photo src={product.images[0]} alt={product.name} fit="cover" className={`aspect-square w-full transition-[scale,opacity] duration-500 [transition-timing-function:var(--ti-ease)] group-hover:scale-105 motion-reduce:scale-100 ${state === 'agotado' ? 'opacity-45' : ''}`} />
        {product.images[1] ? <span aria-hidden="true" className="absolute inset-0 hidden bg-[#f8f8fa] opacity-0 transition-opacity duration-400 group-hover:opacity-100 [@media(hover:hover)]:block"><Photo src={product.images[1]} fit="cover" className="size-full" /></span> : null}
        {state === 'agotado' ? <span className="absolute left-0 top-2.5 rounded-r-full bg-[#4a4a52] px-2.5 py-0.5 text-[13px] font-bold text-white">Agotado</span> : badge ? <span className={`absolute left-0 top-2.5 max-w-[80%] truncate rounded-r-full px-2.5 py-0.5 text-[13px] font-bold ${product.badge === 'top' ? 'bg-[#ffd96a] text-[#1d1400]' : product.badge === 'ultimas' ? 'bg-[#bf3550] text-white' : 'bg-ti-ink text-white'}`}>{badge.name}</span> : null}
      </span>
        {/* Encima de la foto: al crecer con − 1 + no le quita espacio al precio. */}
        {buys && product.variants.length ? <span aria-hidden="true" className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full bg-white text-ti-ink shadow-[0_3px_12px_rgb(20_20_26/0.2)] transition-colors group-hover:bg-ti-ink group-hover:text-white"><ShoppingCart size={18} /></span> : null}
        {buys && !product.variants.length ? <AddToCart small product={product} limit={product.track_stock ? Math.min(product.stock, MAX_UNITS) : MAX_UNITS} className="!absolute bottom-2 right-2 z-10 shadow-[0_3px_12px_rgb(20_20_26/0.26)]" /> : null}
      </span>
      <span className="flex flex-1 flex-col gap-1 p-2.5 md:p-3">
        <Link to={productPath(store.slug, product)} className={`line-clamp-2 text-[14.5px] font-medium leading-[1.3] md:text-[15.5px] ${COVER}`}>{product.name}</Link>
        {colors.length > 1 ? <span className="flex gap-1" role="img" aria-label={`${colors.length} colores`}>{colors.slice(0, 6).map(([name, hex]) => <span key={name} style={{ background: hex }} className="size-3.5 rounded-full border border-black/15" />)}</span> : null}
        <Facts product={product} />
        {state === 'bajo' && store.show_stock ? <span className="text-[13px] font-bold text-[#a3481c]">{product.stock === 1 ? 'Queda 1' : `Quedan ${product.stock}`}</span> : null}
        {free ? <span className="inline-flex items-center gap-1 text-[13px] font-bold text-ti-ok"><Truck size={14} aria-hidden="true" />Envío gratis</span> : null}
        <span className="mt-auto block pt-0.5"><Price price={price} before={price === product.price ? product.compare_price : 0} currency={store.currency} from={varies} /></span>
      </span>
    </article>
  );
}

/** Tarjeta angosta para las filas que se deslizan. `rank` pone su puesto. */
export function MiniTile({ product, store, rank, bar }) {
  const { price, varies } = priceFrom(product);
  const left = store.show_stock && product.track_stock ? product.stock : null;
  return (
    <li className="ti-card group relative flex w-[142px] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] bg-white md:w-[190px]">
      <span className="relative block overflow-hidden bg-[#f8f8fa]"><Photo src={product.images[0]} alt="" name={product.name} fit="cover" className="aspect-square w-full transition-[scale] duration-500 group-hover:scale-105 motion-reduce:scale-100" />{rank ? <span className={`absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-br-[14px] text-[17px] font-extrabold ${['bg-[#ffd96a] text-[#1d1400]', 'bg-[#e3e6ec] text-[#2c3240]', 'bg-[#eebf97] text-[#3c1d04]'][rank - 1] || 'bg-ti-ink text-white'}`}>{rank}</span> : null}</span>
      <span className="flex flex-1 flex-col gap-1 p-2.5">
        <Link to={productPath(store.slug, product)} className={`truncate text-[14px] font-medium ${COVER}`}>{product.name}</Link>
        <Price size="sm" price={price} before={price === product.price ? product.compare_price : 0} currency={store.currency} from={varies} />
        {bar && left !== null && left <= 10 ? <span className="mt-auto pt-1"><span className="relative block h-[18px] overflow-hidden rounded-full bg-[#f7dedb]"><span style={{ width: `${Math.max(16, left * 10)}%` }} className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-[#f3bfb2] to-[#eba493]" /><span className="absolute inset-0 text-center text-[12.5px] font-bold leading-[18px] text-[#6d0c14]">{left === 1 ? 'Queda 1' : `Quedan ${left}`}</span></span></span> : <Facts product={product} />}
      </span>
    </li>
  );
}

/** Fila que se desliza con el dedo y, en computador, con flechas. */
export function Rail({ label, children, className = '', gap = 'gap-2.5 md:gap-3' }) {
  const box = useRef(null);
  const [ends, setEnds] = useState([true, true]);
  useEffect(() => {
    const el = box.current;
    const look = () => setEnds((old) => { const next = [el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8]; return next[0] === old[0] && next[1] === old[1] ? old : next; });
    look();
    const watch = new ResizeObserver(look);
    watch.observe(el);
    el.addEventListener('scroll', look, { passive: true });
    return () => { watch.disconnect(); el.removeEventListener('scroll', look); };
  }, []);
  const move = (way) => box.current.scrollBy({ left: way * box.current.clientWidth * 0.8, behavior: 'smooth' });
  const arrow = 'ti-press absolute top-1/2 z-20 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-ti-line bg-white text-ti-ink shadow-[0_6px_20px_rgb(20_20_26/0.18)] focus-visible:outline-2 focus-visible:outline-ti-ink md:grid';
  return (
    <div className="relative">
      <ul ref={box} aria-label={label} className={`m-0 flex snap-x list-none overflow-x-auto p-0 [scrollbar-width:none] ${gap} ${className}`}>{children}</ul>
      {ends[0] ? null : <button type="button" aria-label="Ver anteriores" onClick={() => move(-1)} className={`${arrow} -left-3`}><ChevronLeft size={22} aria-hidden="true" /></button>}
      {ends[1] ? null : <button type="button" aria-label="Ver más" onClick={() => move(1)} className={`${arrow} -right-3`}><ChevronRight size={22} aria-hidden="true" /></button>}
    </div>
  );
}

/** Cuenta regresiva hasta la fecha que puso la tienda. */
export function Countdown({ until }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const left = Math.max(0, Math.floor((new Date(until) - now) / 1000));
  if (!left) return null;
  const two = (value) => String(value).padStart(2, '0');
  const days = Math.floor(left / 86400);
  const parts = [two(Math.floor(left / 3600) % 24), two(Math.floor(left / 60) % 60), two(left % 60)];
  return (
    <span role="timer" className="inline-flex items-center gap-1 text-[14px] font-semibold tabular-nums"><span className="max-sm:sr-only">Termina en</span>{days ? <b className="rounded-[6px] bg-black/85 px-1.5 leading-6 text-white">{days} {days === 1 ? 'día' : 'días'}</b> : null}
      {parts.map((part, index) => <span key={index} className="inline-flex items-center gap-1">{index ? <span aria-hidden="true" className="font-bold">:</span> : null}<b className="min-w-7 rounded-[6px] bg-black/85 px-1 text-center leading-6 text-white">{part}</b></span>)}
    </span>
  );
}
