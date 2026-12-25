import { useId, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { COUNTRIES, countryByDial, countryOf, spaced, splitPhone } from '../../core/countries';
import { Flag, Picker } from './ui';

const OPTIONS = COUNTRIES.map((item) => [item.iso, item.name, { flag: item.iso, side: `+${item.dial}` }]);
const read = (value, home) => {
  const { iso, number } = splitPhone(value);
  return iso ? { iso, dial: countryOf(iso).dial, number: spaced(number) } : { iso: home, dial: countryOf(home)?.dial || '', number: spaced(number) };
};
/** Lo que se guarda: '' sin número, '+573001234567' completo, o '+' si el código no existe. */
const join = ({ iso, dial, number }) => { const digits = number.replace(/\D/g, ''); return digits ? `+${iso ? dial + digits : ''}` : ''; };

/** WhatsApp en dos partes, como en Telegram: al completar el código sale la bandera y se pasa solo al número. */
export default function PhoneField({ label = 'WhatsApp', hint, value, onChange, onCountry, home = 'CO', big, required, className }) {
  const id = useId();
  const code = useRef(null);
  const phone = useRef(null);
  const [state, setState] = useState(() => read(value, home));
  const [seen, setSeen] = useState(value);
  // Si el valor cambia desde afuera (deshacer, guardar), se vuelve a leer.
  if (seen !== value) { setSeen(value); if (value !== join(state)) setState(read(value, home)); }

  const update = (next) => {
    setState(next);
    const joined = join(next);
    if (next.iso && next.iso !== state.iso) onCountry?.(next.iso);
    if (joined !== value) { setSeen(joined); onChange({ target: { value: joined } }); }
  };
  const typeCode = (event) => {
    const digits = event.target.value.replace(/\D/g, '');
    const country = countryByDial(digits.slice(0, 3)) || countryByDial(digits.slice(0, 2)) || countryByDial(digits.slice(0, 1));
    if (!country) { update({ ...state, dial: digits.slice(0, 3), iso: '' }); return; }
    const rest = digits.slice(country.dial.length);
    update({ iso: country.iso, dial: country.dial, number: rest ? spaced(rest) : state.number });
    // Solo al escribir: borrar un dígito no debe mandar al número.
    if (digits.length > state.dial.length || rest || digits !== state.dial.slice(0, digits.length)) phone.current.focus();
  };
  const typeNumber = (event) => {
    const text = event.target.value;
    if (/^\s*(\+|00)/.test(text)) { const whole = read(text.replace(/^\s*00/, ''), ''); if (whole.iso) { update(whole); return; } }
    const number = text.replace(/[^\d\s-]/g, '').slice(0, 18);
    // Con el 1, República Dominicana o Puerto Rico se reconocen por el comienzo del número.
    const iso = state.dial === '1' && number.replace(/\D/g, '').length >= 3 && state.iso === 'US' ? splitPhone(`1${number}`).iso : state.iso;
    update({ ...state, iso, number });
  };
  const pick = (iso) => { update({ ...state, iso, dial: countryOf(iso).dial }); setTimeout(() => phone.current?.focus(), 60); };

  const input = `min-w-0 border-0 bg-transparent font-semibold tabular-nums outline-none placeholder:font-medium placeholder:text-[#8b8b94] ${big ? 'text-[20px]' : 'text-[16px]'}`;
  const box = `flex items-center rounded-[14px] border border-ti-line bg-ti-card transition-[border-color,box-shadow] duration-200 focus-within:border-ti-accent focus-within:shadow-[0_0_0_4px_rgb(245_90_10/0.14)] ${big ? 'h-14' : 'h-11'}`;
  return (
    <div className={className}>
      <label htmlFor={`${id}-n`} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      <div className="flex gap-2">
        <div className={`${box} w-[122px] shrink-0 pr-2`}>
          <button type="button" popoverTarget={`${id}-p`} aria-label={state.iso ? `País: ${countryOf(state.iso).name}. Cambiar` : 'Elegir país'} className="flex h-full shrink-0 cursor-pointer items-center gap-1 rounded-l-[13px] pl-3 pr-1.5 focus-visible:outline-2 focus-visible:outline-ti-ink">
            {state.iso ? <span key={state.iso} className="ti-pop-in flex"><Flag iso={state.iso} /></span> : <span className="grid w-7.5 place-items-center"><Globe size={21} aria-hidden="true" className="text-ti-dim" /></span>}
            <ChevronDown size={15} aria-hidden="true" className="text-ti-dim" />
          </button>
          <input ref={code} type="text" inputMode="numeric" autoComplete="tel-country-code" aria-label="Código del país" placeholder="57" required={required} value={state.dial} onChange={typeCode} onFocus={(event) => event.target.select()} onClick={(event) => event.target.select()} className={`${input} w-full flex-1`} />
        </div>
        <div className={`${box} min-w-0 flex-1 px-4`}>
          <input ref={phone} id={`${id}-n`} type="tel" autoComplete="tel-national" placeholder="300 123 4567" required={required} aria-describedby={hint ? `${id}-h` : undefined} value={state.number} onChange={typeNumber} onKeyDown={(event) => { if (event.key === 'Backspace' && !state.number) { event.preventDefault(); code.current.focus(); } }} className={`${input} w-full`} />
        </div>
      </div>
      {hint ? <p id={`${id}-h`} className="m-0 mt-1.5 text-[14px] leading-snug text-ti-dim">{hint}</p> : null}
      <Picker id={`${id}-p`} center search="Buscar país o código" title="Elige tu país" options={OPTIONS} value={state.iso} onPick={pick} />
    </div>
  );
}
