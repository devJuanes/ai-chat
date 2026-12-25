import { useState } from 'react';
import Loop from './Loop';
import { TITLE, WRAP } from './look';

const WAYS = [
  { id: 'empaque', name: 'Venta en línea', text: 'Arman su carrito y pagan ahí mismo con tarjeta, PSE o Nequi. También puedes aceptar contra entrega.' },
  { id: 'pasteleria', name: 'Cotizaciones', text: 'Te piden varios productos a la vez. Tú ajustas precio y envío, y ellos aceptan el total.' },
  { id: 'cliente', name: 'Solo catálogo', text: 'Miran tus productos y te escriben al WhatsApp con el nombre del producto ya puesto.' },
];
/** Tres formas de vender: la elegida se abre y muestra su video. */
export default function Ways() {
  const [open, setOpen] = useState('empaque');
  return (
    <section id="formas" className="ti-plum scroll-mt-10 py-20 text-white md:py-28"><div className={WRAP}>
      <h2 className={`${TITLE} max-w-[18ch]`}><span className="block">Elige cómo vender.</span>Cámbialo cuando quieras.</h2>
      <div className="mt-9 flex flex-col gap-3 md:mt-14 md:h-[540px] md:flex-row md:gap-4">
        {WAYS.map((way) => {
          const on = open === way.id;
          return (
            <button key={way.id} type="button" aria-expanded={on} onClick={() => setOpen(way.id)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(way.id); }} style={{ flexGrow: on ? 3.2 : 1 }} className={`ti-widen relative min-w-0 cursor-pointer overflow-hidden rounded-[26px] border-0 bg-[#3a1a3d] p-0 text-left text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ffd97a] md:h-full md:basis-0 ${on ? 'h-[420px]' : 'h-[92px]'}`}>
              <Loop name={way.id} paused={!on} className={`transition-opacity duration-500 ${on ? '' : 'opacity-45'}`} />
              <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#1b0d1e] via-[#1b0d1e]/45 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 md:inset-x-7 md:bottom-7"><span className={`block font-medium leading-tight tracking-[-0.03em] ${on ? 'text-[32px] md:text-[42px]' : 'text-[24px]'}`}>{way.name}</span><span className={`block max-w-[42ch] text-[17px] leading-snug md:text-[19px] ${on ? 'ti-fade-in mt-2' : 'sr-only'}`}>{way.text}</span></span>
            </button>
          );
        })}
      </div>
      <p className="m-0 mt-7 text-[17px] text-[#d5c3d7]">¿Vendes solo en tu local? Úsala para llevar el inventario, sin página pública.</p>
    </div></section>
  );
}
