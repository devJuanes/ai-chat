import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BANNER_THEMES, bannerHref, discount, money } from '../../../core/matienda';
import { Photo } from '../ui';

const TILT = ['rotate-[4deg]', '-rotate-[7deg]', 'rotate-[11deg]'];
const SPOT = { 1: ['right-[7%] top-[12%] h-[76%]'], 2: ['right-[4%] top-[20%] h-[62%]', 'right-[24%] top-[14%] h-[58%]'], 3: ['right-[3%] top-[34%] h-[56%]', 'right-[21%] top-[9%] h-[56%]', 'right-[2%] top-[4%] h-[36%]'] };

/** Un banner: imagen de la tienda, o uno armado con color, texto y fotos de productos. Todo crece con su ancho (cqw). */
export function Banner({ banner, slug, products = [], currency, still, eager }) {
  const to = still ? '' : bannerHref(slug, banner.link || (banner.button && banner.product && products.some((item) => item.id === banner.product) ? `prod:${banner.product}` : ''));
  const As = to ? Link : 'div';
  const box = 'group/b relative isolate flex size-full items-center overflow-hidden text-left no-underline [container-type:inline-size] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white';
  const words = (
    <span className={`ti-slide-in relative z-10 flex ${banner.kind === 'foto' ? 'w-[64%]' : 'w-[56%]'} flex-col items-start pl-[max(16px,5cqw)]`}>
      <span className="line-clamp-2 text-balance text-[clamp(19px,5.6cqw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] [overflow-wrap:anywhere]">{banner.title}</span>
      {banner.text ? <span className="mt-[max(4px,1cqw)] line-clamp-2 text-[clamp(13px,2.1cqw,22px)] font-medium leading-[1.22]">{banner.text}</span> : null}
      {banner.button ? <span className="mt-[max(8px,2cqw)] inline-flex max-w-full items-center gap-1 rounded-full bg-white px-[max(12px,2.2cqw)] py-[max(5px,1cqw)] text-[clamp(13px,1.8cqw,18px)] font-bold text-[#17171b] transition-transform duration-300 group-hover/b:translate-x-1"><span className="truncate">{banner.button}</span><ChevronRight size={16} strokeWidth={2.6} aria-hidden="true" className="shrink-0" /></span> : null}
    </span>
  );
  if (banner.kind === 'foto') {
    return (
      <As {...(to ? { to } : {})} className={`${box} bg-ti-soft text-white`}>
        <img src={banner.image} alt={banner.title ? '' : banner.alt || 'Banner de la tienda'} fetchPriority={eager ? 'high' : undefined} loading={eager ? undefined : 'lazy'} className="absolute inset-0 -z-10 size-full object-cover" />
        {banner.title || banner.text || banner.button ? <><span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-black/75 via-black/40 to-transparent" />{words}</> : null}
      </As>
    );
  }
  const theme = BANNER_THEMES[banner.theme];
  const paint = theme ? { background: `linear-gradient(112deg, ${theme.from} 34%, ${theme.to})`, color: theme.ink } : { background: 'linear-gradient(112deg, var(--shop) 30%, color-mix(in oklab, var(--shop) 62%, var(--shop-far)))', color: 'var(--shop-ink)' };
  const show = (banner.show || products.filter((item) => item.id === banner.product)).filter((item) => item.images[0]).slice(0, 3);
  const [first] = show;
  const off = show.length === 1 && first.price !== null ? discount(first.price, first.compare_price) : 0;
  return (
    <As {...(to ? { to } : {})} style={paint} className={box}>
      <span aria-hidden="true" className="absolute -right-[8%] -top-[60%] -z-10 aspect-square w-[62%] rounded-full bg-white/16" /><span aria-hidden="true" className="absolute -bottom-[70%] right-[18%] -z-10 aspect-square w-[44%] rounded-full bg-white/12" />
      {words}
      {show.map((item, index) => (
        <span key={item.id} aria-hidden="true" style={{ '--i': index }} className={`ti-slide-pic absolute aspect-square ${SPOT[show.length][index]} ${index === 2 ? 'max-md:hidden' : ''}`}>
          <Photo src={item.images[0]} fit="cover" className={`size-full rounded-[max(14px,2.6cqw)] bg-white shadow-[0_18px_44px_rgb(10_10_20/0.3)] ${TILT[index]}`} />
        </span>
      ))}
      {off ? <span aria-hidden="true" className="ti-slide-pic absolute right-[34%] top-[10%] grid size-[max(42px,9.5cqw)] -rotate-12 place-items-center rounded-full bg-[#ffdf85] text-[clamp(13px,2.7cqw,30px)] font-extrabold tracking-[-0.03em] text-[#1d1400]">-{off}%</span> : null}
      {show.length === 1 && first.price !== null ? <span aria-hidden="true" className="ti-slide-pic absolute bottom-[9%] right-[5%] z-10 rounded-full bg-white px-[max(9px,1.7cqw)] py-[max(3px,0.7cqw)] text-[clamp(13px,2.3cqw,25px)] font-extrabold tracking-[-0.02em] text-[#17171b] shadow-[0_8px_22px_rgb(10_10_20/0.24)]">{money(first.price, currency)}</span> : null}
    </As>
  );
}

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Carrusel que pasa solo. Se detiene con el mouse encima, al tocarlo, con su botón o si la persona pidió menos movimiento. */
export function Carousel({ slides, slug, products, currency, className = '' }) {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(calm);
  const [held, setHeld] = useState(false);
  const total = slides.length;
  const go = (index) => { const box = track.current; box.scrollTo({ left: ((index + total) % total) * box.clientWidth, behavior: calm() ? 'auto' : 'smooth' }); };
  useEffect(() => {
    if (total < 2 || stopped || held) return undefined;
    const timer = setTimeout(() => { if (!document.hidden && track.current) { const box = track.current; box.scrollTo({ left: ((at + 1) % total) * box.clientWidth, behavior: 'smooth' }); } }, 5200);
    return () => clearTimeout(timer);
  }, [at, held, stopped, total]);
  const arrow = 'ti-press absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/92 text-ti-ink opacity-0 shadow-[0_6px_20px_rgb(20_20_26/0.24)] transition-opacity group-hover/c:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ti-ink md:grid';
  return (
    <section aria-roledescription="carrusel" aria-label="Novedades de la tienda" onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHeld(true); }} onPointerLeave={() => setHeld(false)} onTouchStart={() => setHeld(true)} onTouchEnd={() => setHeld(false)} onFocus={(event) => { if (event.target.matches(':focus-visible')) setHeld(true); }} onBlur={() => setHeld(false)} className={`group/c relative ${className}`}>
      <div className="aspect-[12/5] overflow-hidden rounded-[20px] shadow-[0_10px_34px_rgb(20_20_26/0.14)] md:rounded-[26px]"><ul ref={track} onScroll={(event) => { const box = event.currentTarget; setAt(Math.round(box.scrollLeft / Math.max(1, box.clientWidth))); }} className="m-0 flex size-full snap-x snap-mandatory list-none overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none]">
        {slides.map((banner, index) => <li key={banner.id} inert={index !== at} data-on={index === at ? '' : undefined} aria-label={`${index + 1} de ${total}`} className="ti-slide size-full shrink-0 snap-start snap-always"><Banner banner={banner} slug={slug} products={products} currency={currency} eager={!index} /></li>)}
      </ul></div>
      {total > 1 ? (
        <>
          <button type="button" aria-label="Anterior" onClick={() => go(at - 1)} className={`${arrow} left-3`}><ChevronLeft size={22} aria-hidden="true" /></button>
          <button type="button" aria-label="Siguiente" onClick={() => go(at + 1)} className={`${arrow} right-3`}><ChevronRight size={22} aria-hidden="true" /></button>
          <div className="z-10 flex items-center justify-center gap-1.5 text-ti-ink max-md:mt-2.5 md:absolute md:bottom-3 md:left-1/2 md:-translate-x-1/2 md:rounded-full md:bg-black/45 md:px-2.5 md:py-1.5 md:text-white md:backdrop-blur-sm">
            {slides.map((banner, index) => <button key={banner.id} type="button" aria-label={`Ver ${index + 1} de ${total}`} aria-current={index === at ? 'true' : undefined} onClick={() => go(index)} className={`relative h-1.5 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-300 after:absolute after:-inset-x-1 after:-inset-y-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${index === at ? 'w-5 bg-current' : 'w-1.5 bg-current opacity-45'}`} />)}
            <button type="button" aria-label={stopped ? 'Pasar solo' : 'Detener'} onClick={() => setStopped(!stopped)} className="relative ml-0.5 grid size-3.5 cursor-pointer place-items-center border-0 bg-transparent p-0 text-current after:absolute after:-inset-3 after:left-0 focus-visible:outline-2 focus-visible:outline-current">{stopped ? <Play size={12} fill="currentColor" aria-hidden="true" /> : <Pause size={12} fill="currentColor" aria-hidden="true" />}</button>
          </div>
        </>
      ) : null}
    </section>
  );
}
