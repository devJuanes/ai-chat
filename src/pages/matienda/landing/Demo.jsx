import { useRef, useState } from 'react';
import { BellRing, Check, Minus, Plus, RotateCcw, ShoppingBag, Truck } from 'lucide-react';
import { money } from '../../../core/matienda';
import { useWide } from '../motion';
import { GOODS, RING, SAMPLE, TITLE, WRAP, photo } from './look';

const FLOW = [
  ['Confirmado', 'Confirmar pedido'],
  ['En preparación', 'Empezar a prepararlo'],
  ['En camino', 'Marcar como enviado'],
  ['Entregado', 'Marcar como entregado'],
];
const CARD = 'flex min-h-[520px] min-w-0 flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_24px_70px_rgb(58_26_61/0.14)] lg:h-[600px]';
const GO = `ti-press mt-auto flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-[18px] border-0 px-5 text-[17px] font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#1b0d1e]`;
const Head = ({ who, name, children }) => <div className="flex h-18 shrink-0 items-center gap-3 px-5"><span className="min-w-0 flex-1 leading-tight"><span className="block text-[14px] font-medium opacity-80">{who}</span><b className="block truncate text-[19px] tracking-[-0.02em]">{name}</b></span>{children}</div>;

/** Una compra completa: quien visita hace de cliente a la izquierda y de vendedor a la derecha. */
export default function Demo() {
  const [cart, setCart] = useState({});
  // -1: comprando · 0: pedido nuevo · 1 a 4: los pasos de FLOW
  const [step, setStep] = useState(-1);
  const wide = useWide();
  const seller = useRef(null);
  const buyer = useRef(null);
  const lines = GOODS.filter((item) => cart[item.id]);
  const total = lines.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  const units = lines.reduce((sum, item) => sum + cart[item.id], 0);
  const put = (id, n) => setCart((old) => ({ ...old, [id]: Math.max(0, Math.min(4, (old[id] || 0) + n)) }));
  const show = (ref) => { if (!wide) setTimeout(() => ref.current?.scrollIntoView({ block: 'center' }), 60); };
  const pay = () => { setStep(0); show(seller); };
  const again = () => { setCart({}); setStep(-1); show(buyer); };

  return (
    <section id="prueba" className="scroll-mt-10 bg-[#fbf5ee] py-20 md:py-28"><div className={WRAP}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4"><h2 className={`${TITLE} max-w-[16ch]`}>Cómprate algo y mira cómo te llega</h2><p className="m-0 max-w-[36ch] text-[18px] leading-snug text-[#6b5a6d]">Eres el cliente y también quien vende. Es una prueba: no se cobra nada.</p></div>
      <div className="mt-9 grid gap-5 md:mt-12 lg:grid-cols-2 lg:gap-7">
        <article ref={buyer} className={CARD} aria-label="Lo que ve tu cliente">
          <div className="bg-[#9b2f5b] text-white"><Head who="Tu cliente ve" name={SAMPLE}><span aria-live="polite" className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-[16px] font-bold text-[#1b0d1e]"><ShoppingBag size={18} aria-hidden="true" /><span className="sr-only">En la bolsa: </span><span key={units} className="ti-pop-in">{units}</span></span></Head></div>
          {step < 0 ? (
            <div className="flex flex-1 flex-col p-4 md:p-5">
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
                {GOODS.map((item) => (
                  <li key={item.id} className="relative min-w-0">
                    <img src={photo(`p-${item.id}`)} alt="" width="560" height="560" loading="lazy" className="block h-36 w-full rounded-[18px] object-cover" />
                    <div className="absolute right-2 top-2 flex items-center rounded-full bg-white shadow-[0_4px_14px_rgb(27_13_30/0.22)]">
                      {cart[item.id] ? <><button type="button" aria-label={`Quitar ${item.name}`} onClick={() => put(item.id, -1)} className={`grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent ${RING}`}><Minus size={18} aria-hidden="true" /></button><b className="min-w-4 text-center text-[16px]">{cart[item.id]}</b></> : null}
                      <button type="button" aria-label={`Agregar ${item.name}`} onClick={() => put(item.id, 1)} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 ${cart[item.id] ? 'bg-transparent' : 'bg-white hover:bg-[#ffd97a]'} ${RING}`}><Plus size={20} aria-hidden="true" /></button>
                    </div>
                    <p className="m-0 mt-2 truncate text-[15px] text-[#6b5a6d]">{item.name}</p><b className="block text-[17px] leading-tight tracking-[-0.02em]">{money(item.price)}</b>
                  </li>
                ))}
              </ul>
              <button type="button" disabled={!units} onClick={pay} className={`${GO} !mt-4 bg-[#9b2f5b] text-white disabled:cursor-default disabled:bg-[#f1e7ea] disabled:text-[#6b5a6d] lg:!mt-auto`}>{units ? `Pagar ${money(total)}` : 'Agrega algo con el +'}</button>
            </div>
          ) : (
            <div className="ti-rise flex flex-1 flex-col p-5 md:p-7">
              <p className="m-0 text-[27px] font-medium leading-tight tracking-[-0.03em]" aria-live="polite">{step ? FLOW[step - 1][0] : 'Recibimos tu pago'}</p>
              <p className="m-0 mt-1 text-[16px] text-[#6b5a6d]">Pedido BV4T-Z9FB, {money(total)}</p>
              <ol className="m-0 mt-6 flex list-none flex-col p-0">
                {['Pagado', ...FLOW.map(([name]) => name)].map((name, index, all) => {
                  const done = index <= step;
                  return <li key={name} className="flex gap-3.5"><span aria-hidden="true" className="flex flex-col items-center"><span className={`grid size-8 place-items-center rounded-full transition-colors duration-500 ${done ? 'bg-[#1f6b4f] text-white' : 'bg-[#f1e7ea] text-transparent'}`}><Check size={17} strokeWidth={3.2} /></span>{index < all.length - 1 ? <span className={`h-8 w-0.5 transition-colors duration-500 ${index < step ? 'bg-[#1f6b4f]' : 'bg-[#f1e7ea]'}`} /> : null}</span><span className={`pt-1 text-[17px] ${done ? 'font-bold' : 'text-[#6b5a6d]'}`}>{name}</span></li>;
                })}
              </ol>
              <p className="m-0 mt-auto rounded-[16px] bg-[#fbf5ee] px-4 py-3 text-[15px] leading-snug text-[#6b5a6d]">Cada cambio le llega también por correo.</p>
            </div>
          )}
        </article>

        <article ref={seller} className={`${CARD} relative`} aria-label="Lo que ves tú">
          <div className="bg-[#1b0d1e] text-white"><Head who="Tú ves" name="Tu panel"><span className="shrink-0 text-right leading-tight"><span className="block text-[14px] opacity-80">Vendido hoy</span><b key={step < 0 ? 0 : 1} className="ti-pop-in block text-[19px] tabular-nums">{money(step < 0 ? 0 : total)}</b></span></Head></div>
          {step < 0 ? (
            <div className="grid flex-1 place-items-center p-8 text-center"><div><span className="mx-auto grid size-20 place-items-center rounded-full bg-[#ffe9ad]"><BellRing size={34} aria-hidden="true" /></span><p className="m-0 mt-5 text-[24px] font-medium tracking-[-0.025em]">Aquí suena tu próximo pedido</p><p className="m-0 mx-auto mt-1.5 max-w-[28ch] text-[17px] leading-snug text-[#6b5a6d]">Elige un producto en la tienda y págalo.</p></div></div>
          ) : (
            <div className="flex flex-1 flex-col p-4 md:p-5">
              {step === 0 ? <p role="status" className="ti-banner m-0 mb-4 flex items-center gap-3 rounded-[18px] bg-[#ffd97a] px-4 py-3 text-[17px] font-bold"><BellRing size={21} aria-hidden="true" />Pedido nuevo de Valentina</p> : step === 3 ? <p role="status" className="ti-banner m-0 mb-4 flex items-center gap-3 rounded-[18px] bg-[#bfe0c8] px-4 py-3 text-[17px] font-bold"><Truck size={21} aria-hidden="true" />Valentina ya sabe que va en camino</p> : null}
              <ul className="m-0 list-none p-0">
                {lines.map((item) => <li key={item.id} className="flex items-center gap-3 border-b border-[#f1e7ea] py-2.5"><img src={photo(`p-${item.id}`)} alt="" className="size-13 shrink-0 rounded-[14px] object-cover" /><span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[16px]">{cart[item.id]} × {item.name}</b><span className="text-[15px] text-[#6b5a6d]">Te quedan {item.stock - cart[item.id]}</span></span><b className="shrink-0 text-[16px] tabular-nums">{money(item.price * cart[item.id])}</b></li>)}
              </ul>
              <p className="m-0 flex items-center justify-between py-4 text-[18px]"><span className="flex items-center gap-1.5 text-[#1f6b4f]"><Check size={18} strokeWidth={3} aria-hidden="true" />Pagado con Nequi</span><b className="tabular-nums">{money(total)}</b></p>
              {step < FLOW.length ? <button type="button" onClick={() => setStep(step + 1)} className={`${GO} bg-[#1b0d1e] text-white hover:bg-[#3a1a3d]`}>{FLOW[step][1]}</button> : <button type="button" onClick={again} className={`${GO} bg-[#ffd97a] text-[#1b0d1e]`}><RotateCcw size={19} aria-hidden="true" />Hacer otra compra</button>}
            </div>
          )}
        </article>
      </div>
    </div></section>
  );
}
