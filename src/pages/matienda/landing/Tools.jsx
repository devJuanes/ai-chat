import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { PERMISSIONS, ROLES, money } from '../../../core/matienda';
import { Avatar } from '../ui';
import { GOODS, RING, TITLE, WRAP, photo } from './look';

const BOX = 'w-full max-w-[520px] rounded-[24px] bg-white p-5 max-sm:p-4 max-[359px]:!p-3 text-[#1b0d1e] shadow-[0_22px_60px_rgb(27_13_30/0.16)] md:p-7';
const CHIP = `ti-press min-h-11 cursor-pointer rounded-full border-2 px-5 text-[16px] font-semibold ${RING}`;

function Stock() {
  const [left, setLeft] = useState({ ramo: 6, torta: 2, jarron: 9 });
  const move = (id, n) => setLeft((old) => ({ ...old, [id]: Math.max(0, Math.min(20, old[id] + n)) }));
  return (
    <ul className={`${BOX} m-0 list-none`}>
      {GOODS.slice(0, 3).map((item) => {
        const n = left[item.id];
        const [say, look] = n === 0 ? ['Agotado', 'text-[#b3203a]'] : n < 4 ? ['Se está acabando', 'text-[#8a5200]'] : ['Hay suficiente', 'text-[#1f6b4f]'];
        return (
          <li key={item.id} className="flex items-center gap-3 border-b border-[#f1e7ea] py-3 first:pt-0 last:border-0 last:pb-0">
            <img src={photo(`p-${item.id}`)} alt="" loading="lazy" className="size-11 shrink-0 rounded-[12px] object-cover sm:size-14" />
            <span className="min-w-0 flex-1 leading-tight"><b className="block text-[16px]">{item.name}</b><span aria-live="polite" className={`text-[15px] font-semibold ${look}`}>{say}</span></span>
            <span className="flex shrink-0 items-center"><button type="button" aria-label={`Quitar una unidad de ${item.name}`} onClick={() => move(item.id, -1)} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-[#fbf5ee] ${RING}`}><Minus size={18} aria-hidden="true" /></button><b className="w-9 text-center text-[19px] tabular-nums">{n}</b><button type="button" aria-label={`Sumar una unidad de ${item.name}`} onClick={() => move(item.id, 1)} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-[#fbf5ee] ${RING}`}><Plus size={18} aria-hidden="true" /></button></span>
          </li>
        );
      })}
    </ul>
  );
}

const COST = 52000;
function Profit() {
  const [price, setPrice] = useState(95000);
  const gain = price - COST;
  const margin = Math.round((gain / price) * 100);
  const say = gain < 0 ? 'Así pierdes plata en cada venta.' : gain === 0 ? 'Así no ganas nada.' : margin < 15 ? 'Te queda muy poquito.' : 'Buen margen.';
  return (
    <div className={BOX}>
      <div className="flex items-center gap-3"><img src={photo('p-ramo')} alt="" loading="lazy" className="size-14 shrink-0 rounded-[14px] object-cover" /><span className="leading-tight"><b className="block text-[17px]">Ramo de peonías</b><span className="text-[16px] text-[#6b5a6d]">Te costó {money(COST * 100)}</span></span></div>
      <p className="m-0 mt-5 text-[16px] text-[#6b5a6d]">Ganas por cada uno</p>
      <p aria-live="polite" className="m-0 leading-tight"><b className={`block text-[46px] font-medium tracking-[-0.04em] tabular-nums ${gain <= 0 ? 'text-[#b3203a]' : ''}`}>{money(gain * 100)}</b><span className="text-[17px] font-semibold">{gain > 0 ? `${margin} % del precio. ` : ''}{say}</span></p>
      <label className="mt-5 block"><span className="flex justify-between text-[17px] font-semibold">Lo vendes a<span className="tabular-nums">{money(price * 100)}</span></span><input type="range" min="40000" max="140000" step="1000" value={price} onChange={(event) => setPrice(Number(event.target.value))} aria-valuetext={money(price * 100)} style={{ '--at': `${((price - 40000) / 100000) * 100}%` }} className="ti-range mt-1" /></label>
    </div>
  );
}

const WAYS = { nequi: ['Nequi', '300 555 0142'], breb: ['Bre-B', '@casaamapola'], ahorros: ['Cuenta de ahorros', 'Terminada en 4821'] };
function Money() {
  const [to, setTo] = useState('nequi');
  return (
    <div className={BOX}>
      <p className="m-0 text-[16px] text-[#6b5a6d]">Disponible para retirar</p><p className="m-0 text-[46px] font-medium leading-tight tracking-[-0.04em]">{money(48600000)}</p>
      <div role="group" aria-label="A dónde llega" className="mt-5 flex flex-wrap gap-2">{Object.entries(WAYS).map(([id, [name]]) => <button key={id} type="button" aria-pressed={to === id} onClick={() => setTo(id)} className={`${CHIP} ${to === id ? 'border-[#1b0d1e] bg-[#1b0d1e] text-white' : 'border-[#e6d9e0] bg-white hover:border-[#1b0d1e]'}`}>{name}</button>)}</div>
      <p aria-live="polite" className="m-0 mt-5 flex items-center justify-between gap-3 rounded-[16px] bg-[#fbf5ee] px-4 py-3.5 text-[17px]"><span className="text-[#6b5a6d]">Llega a</span><b key={to} className="ti-fade-in text-right">{WAYS[to][1]}</b></p>
    </div>
  );
}

const PEOPLE = { catalogo: 'Camilo Vargas', bodega: 'Andrés Ospina', ventas: 'Daniela Rueda', admin: 'Laura Mejía' };
function Team() {
  const [role, setRole] = useState('ventas');
  const allowed = ROLES[role].permissions;
  return (
    <div className={BOX}>
      <div role="group" aria-label="Rol" className="flex flex-wrap gap-2">{Object.entries(ROLES).map(([id, item]) => <button key={id} type="button" aria-pressed={role === id} onClick={() => setRole(id)} className={`${CHIP} !px-4 ${role === id ? 'border-[#1b0d1e] bg-[#1b0d1e] text-white' : 'border-[#e6d9e0] bg-white hover:border-[#1b0d1e]'}`}>{item.name}</button>)}</div>
      <p key={role} className="ti-fade-in m-0 mt-5 flex items-center gap-3"><Avatar name={PEOPLE[role]} /><b className="text-[18px]">{PEOPLE[role]}</b></p>
      <ul aria-live="polite" className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">{Object.entries(PERMISSIONS).map(([id, item]) => { const on = allowed.includes(id); return <li key={id} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[15px] transition-colors duration-300 ${on ? 'bg-[#bfe0c8] font-bold' : 'bg-[#fbf5ee] text-[#6b5a6d]'}`}>{on ? <Check size={15} strokeWidth={3.5} aria-label="Sí:" /> : <span className="sr-only">No: </span>}{item.name}</li>; })}</ul>
    </div>
  );
}

const CARDS = [
  { id: 'stock', name: 'Sabes qué te queda', text: 'Cada venta descuenta sola. Te avisa cuando algo se acaba y puedes subir todo tu inventario desde un Excel.', look: 'bg-[#ffd97a]', View: Stock },
  { id: 'profit', name: 'Sabes cuánto ganas', text: 'Mueve el precio y mira. En tu panel lo ves en cada producto, con los que más dejan y los que no.', look: 'bg-[#ffc2cf]', View: Profit },
  { id: 'money', name: 'Tu dinero, cuando lo pidas', text: 'Los pagos en línea quedan en tu billetera, con cada costo a la vista. Pides el retiro y te llega a donde quieras.', look: 'bg-[#bfe0c8]', View: Money },
  { id: 'team', name: 'Cada persona, con su permiso', text: 'Invitas por correo y eliges qué puede ver y hacer. Queda anotado lo que hizo cada quien.', look: 'bg-[#d9c8f0]', View: Team },
];

/** Cuatro tarjetas que se van apilando al bajar. Todas se pueden usar. */
export default function Tools() {
  return (
    <section id="panel" className="scroll-mt-10 bg-[#fbf5ee] pb-20 pt-6 md:pb-28"><div className={WRAP}>
      <h2 className={`${TITLE} max-w-[17ch]`}>Y por dentro, llevas todo tu negocio</h2>
      <div className="mt-9 flex flex-col gap-5 md:mt-14">
        {CARDS.map(({ id, name, text, look, View }, index) => (
          <article key={id} style={{ '--at': index }} className={`ti-stack grid grid-cols-[minmax(0,1fr)] items-center gap-7 rounded-[30px] p-4 pt-8 sm:p-5 sm:pt-8 md:min-h-[520px] md:p-12 lg:grid-cols-2 lg:gap-14 lg:p-16 ${look}`}>
            <div><h3 className="m-0 text-[32px] font-normal leading-[1.05] tracking-[-0.035em] text-balance md:text-[52px]">{name}</h3><p className="m-0 mt-3 max-w-[40ch] text-[18px] leading-snug md:mt-5 md:text-[20px]">{text}</p></div>
            <div className="flex justify-center lg:justify-end"><View /></div>
          </article>
        ))}
      </div>
    </div></section>
  );
}
