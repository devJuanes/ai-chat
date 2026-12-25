import { Boxes, Check, MessageCircle, Pipette, ReceiptText, ShoppingBag } from 'lucide-react';
import { CURRENCIES, USES } from '../../core/matienda';
import { STORE_COLORS } from './trades';
import { Select, Tile } from './ui';

const MONEY = Object.entries(CURRENCIES).map(([id, item]) => [id, item.name, { flag: item.flag, text: item.place }]);
export const CurrencySelect = (props) => <Select center search="Buscar moneda o país" label="Moneda" options={MONEY} {...props} />;

export function ColorPick({ value, onChange, label = 'Color de tu tienda' }) {
  const own = !STORE_COLORS.includes(value);
  const ring = (on) => `ti-press relative grid size-12 cursor-pointer place-items-center rounded-full ${on ? 'outline-[3px] outline-offset-[3px] outline-ti-ink' : ''}`;
  const tick = (color) => <Check size={22} strokeWidth={3} aria-hidden="true" className={`ti-pop-in ${color === '#facc15' ? 'text-black' : 'text-white'}`} />;
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-3 p-0 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-3.5 px-1.5 pb-1.5">
        {STORE_COLORS.map((color) => <button key={color} type="button" aria-label={`Color ${color}`} aria-pressed={value === color} onClick={() => onChange(color)} style={{ background: color }} className={ring(value === color)}>{value === color ? tick(color) : null}</button>)}
        <label title="Elegir otro color" style={{ background: own ? value : 'conic-gradient(#ff3d7f, #ffb400, #1fae54, #2b7bff, #8650ff, #ff3d7f)' }} className={ring(own)}><Pipette size={19} aria-hidden="true" className="text-white" /><span className="sr-only">Otro color</span><input type="color" value={value} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" /></label>
      </div>
    </fieldset>
  );
}

const LOOK = { catalogo: [MessageCircle, 'green'], cotizacion: [ReceiptText, 'violet'], venta: [ShoppingBag, 'orange'], inventario: [Boxes, 'blue'] };
/** `compact` es la versión de los ajustes: lista corta en celular y de a dos en computador. */
export function ModePick({ value, onChange, compact }) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">¿Para qué la vas a usar?</legend>
      <div className={compact ? 'grid gap-2 sm:grid-cols-2 sm:gap-2.5' : 'flex flex-col gap-3 [@media(max-height:780px)]:gap-2'}>
        {Object.entries(USES).map(([id, mode]) => (
          <label key={id} className={`ti-press flex cursor-pointer items-center border-2 bg-white ${compact ? 'gap-3 rounded-[16px] p-3' : 'gap-4 rounded-[20px] p-4 [@media(max-height:780px)]:py-2.5'} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${value === id ? 'border-ti-accent shadow-[0_0_0_4px_rgb(245_90_10/0.12)]' : 'border-ti-line hover:border-[#cfcfd6]'}`}>
            <Tile icon={LOOK[id][0]} tone={LOOK[id][1]} size={compact ? 'md' : 'lg'} />
            <span className="min-w-0 flex-1"><span className={`block font-bold leading-snug tracking-[-0.01em] ${compact ? 'text-[16px]' : 'text-[18px]'}`}>{mode.name}</span><span className={`block leading-snug text-ti-dim ${compact ? 'text-[14px]' : 'text-[15px]'}`}>{mode.text}</span></span>
            <input type="radio" name="mode" checked={value === id} onChange={() => onChange(id)} className="sr-only" />
            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${value === id ? 'border-ti-accent bg-ti-accent text-white' : 'border-[#d3d3da]'}`}>{value === id ? <Check size={16} strokeWidth={3.5} className="ti-pop-in" /> : null}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
