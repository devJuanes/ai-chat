import { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { money } from '../../../core/matienda';
import { useProgress } from '../motion';
import Loop from './Loop';
import { RING, TITLE, WRAP } from './look';

const SHOPS = [
  ['flores', 'Floristería', 'Ramo de peonías', 9500000],
  ['pasteleria', 'Pastelería', 'Torta de vainilla', 7800000],
  ['moda', 'Ropa', 'Vestido a la medida', 24000000],
  ['ceramica', 'Cerámica', 'Jarrón de barro', 6400000],
  ['cafe', 'Café', 'Café con leche frío', 1200000],
  ['belleza', 'Belleza', 'Labial mate', 3200000],
  ['joyas', 'Joyería', 'Collar dorado', 18500000],
];

/** Al bajar, las tiendas pasan de lado. El alto de la sección es lo que hay que correr. */
export default function Gallery() {
  const ref = useProgress();
  const track = useRef(null);
  useLayoutEffect(() => {
    const measure = () => {
      const shift = Math.max(0, track.current.scrollWidth - ref.current.clientWidth);
      ref.current.style.setProperty('--shift', `${shift}px`);
      ref.current.style.height = `${window.innerHeight + shift}px`;
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(track.current);
    window.addEventListener('resize', measure);
    return () => { watch.disconnect(); window.removeEventListener('resize', measure); };
  }, [ref]);
  // Con el teclado, el último enlace queda fuera de la pantalla: se corre la sección hasta él.
  const reach = () => ref.current.scrollIntoView({ block: 'end' });
  return (
    <section ref={ref} id="negocios" className="relative bg-[#ffc2cf]">
      <div className="sticky top-0 flex h-dvh min-h-[540px] flex-col justify-center overflow-clip pb-6 pt-[84px]">
        <div className={WRAP}><h2 className={`${TITLE} max-w-[18ch] max-md:text-[32px]`}>Sea lo que sea que vendas, aquí se ve bien</h2></div>
        <ul ref={track} className="ti-aside m-0 mt-6 flex w-max min-h-0 list-none gap-4 px-5 md:mt-9 md:gap-6 md:pl-[max(40px,calc((100vw-1240px)/2))] md:pr-10">
          {SHOPS.map(([id, kind, item, price]) => (
            <li key={id} className="relative aspect-[4/5] h-[min(56dvh,520px,104vw)] shrink-0 overflow-hidden rounded-[26px] bg-[#3a1a3d] text-white">
              <Loop name={id} />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/55 to-transparent" />
              <h3 className="absolute left-5 top-4 m-0 text-[25px] font-medium tracking-[-0.025em] md:text-[30px]">{kind}</h3>
              <p className="absolute inset-x-3 bottom-3 m-0 flex items-center justify-between gap-2 rounded-[18px] bg-white px-4 py-3 text-[#1b0d1e]"><span className="min-w-0 truncate text-[16px] font-medium">{item}</span><b className="shrink-0 text-[17px] tracking-[-0.02em]">{money(price)}</b></p>
            </li>
          ))}
          <li className="aspect-[4/5] h-[min(56dvh,520px,104vw)] shrink-0"><a href="#tuya" onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) reach(); }} className={`group flex size-full flex-col justify-between rounded-[26px] bg-[#1b0d1e] p-6 text-white no-underline ${RING}`}><span className="text-[34px] leading-[1.05] tracking-[-0.03em] md:text-[46px]">¿Y la tuya cómo se vería?</span><span className="flex items-center justify-between text-[18px] font-semibold">Ponle tu nombre<span className="grid size-12 place-items-center rounded-full bg-[#ffd97a] text-[#1b0d1e] transition-transform duration-300 group-hover:translate-x-1"><ArrowRight size={22} aria-hidden="true" /></span></span></a></li>
        </ul>
        <div className={`${WRAP} mt-6`}><span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-[#1b0d1e]/15"><span className="ti-gone block h-full rounded-full bg-[#1b0d1e]" /></span></div>
      </div>
    </section>
  );
}
