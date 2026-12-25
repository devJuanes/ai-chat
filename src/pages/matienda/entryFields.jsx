import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const NOTE = 'm-0 mt-1.5 text-[15px] font-semibold text-ti-bad';

/** Campo grande para entrar y registrarse. Si es contraseña, se puede ver lo escrito. */
export function EntryField({ label, className, icon: Icon, type = 'text', error, note, onValue, ...rest }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const secret = type === 'password';
  const See = open ? EyeOff : Eye;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[16px] font-bold sm:mb-1.5">{label}</label>
      <div className="relative">
        <Icon size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ti-dim" />
        <input id={id} type={secret && open ? 'text' : type} aria-invalid={error ? true : undefined} aria-describedby={error || note ? `${id}-nota` : undefined} onChange={(event) => onValue(event.target.value)} className={`h-13 w-full rounded-[14px] border-2 bg-ti-canvas pl-12 text-[17px] font-semibold text-ti-ink transition-colors duration-200 placeholder:font-medium placeholder:text-ti-dim focus:border-[#9b2f5b] focus:bg-white focus:outline-none ${secret ? 'pr-14' : 'pr-4'} ${error ? 'border-ti-bad' : 'border-transparent'}`} {...rest} />
        {secret ? <button type="button" aria-label={open ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setOpen(!open)} className="ti-press absolute right-1.5 top-1 grid size-11 cursor-pointer place-items-center rounded-[12px] border-0 bg-transparent text-ti-dim hover:text-ti-ink focus-visible:outline-2 focus-visible:outline-ti-ink"><See size={20} aria-hidden="true" /></button> : null}
      </div>
      {error || note ? <div id={`${id}-nota`}>{error ? <p role="alert" className={NOTE}>{error}</p> : null}{note}</div> : null}
    </div>
  );
}

/** Qué tan completa va la contraseña: una barra por regla y lo que falta, en palabras. */
export function PasswordMeter({ rules, empty }) {
  const done = rules.filter((rule) => rule.ok).length;
  const missing = rules.filter((rule) => !rule.ok).map((rule) => rule.label.toLowerCase().replace(/ \(.*/, ''));
  return (
    <div className="mt-2">
      <span aria-hidden="true" className="grid grid-cols-4 gap-1.5">{rules.map((rule, index) => <span key={rule.id} className={`h-1.5 rounded-full transition-colors duration-300 ${index < done ? (done === rules.length ? 'bg-[#1fae54]' : 'bg-[#9b2f5b]') : 'bg-ti-line'}`} />)}</span>
      <p className={`m-0 mt-1.5 text-[15px] leading-snug ${missing.length ? 'text-ti-dim' : 'font-bold text-ti-ok'}`}>{missing.length ? `${empty ? 'Usa' : 'Le falta'}: ${missing.join(', ')}` : 'Contraseña lista'}</p>
    </div>
  );
}

/** Seis casillas para el código del correo. Es un solo campo, así se puede pegar y autocompletar. */
export function CodeField({ value, onValue, error, ...rest }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[16px] font-bold">Código</label>
      <div className="group relative">
        <span aria-hidden="true" className="grid grid-cols-6 gap-2">{Array.from({ length: 6 }, (_, at) => <span key={at} className={`grid h-14 place-items-center rounded-[16px] border-2 text-[28px] font-extrabold transition-colors duration-200 ${error ? 'border-ti-bad bg-white' : value[at] ? 'border-ti-ink bg-white' : at === value.length ? 'border-transparent bg-ti-canvas group-focus-within:border-[#9b2f5b]' : 'border-transparent bg-ti-canvas'}`}>{value[at] ? <span className="ti-pop-in">{value[at]}</span> : null}</span>)}</span>
        <input id={id} value={value} onChange={(event) => onValue(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" aria-invalid={error ? true : undefined} className="absolute inset-0 size-full cursor-text border-0 bg-transparent text-transparent caret-transparent opacity-0" {...rest} />
      </div>
    </div>
  );
}
