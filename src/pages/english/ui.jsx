import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Check, LoaderCircle, Mic, SendHorizontal, Volume2, X } from 'lucide-react';
import { speakEnglish } from './speech';

const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-en-text';
// Relieve de los botones: el borde inferior se hunde al presionar.
const VARIANTS = {
  primary: 'bg-en-sun text-en-ink hover:bg-[#ffc83d] shadow-[0_4px_0_var(--color-en-sun-edge)] active:shadow-none active:translate-y-1',
  outline: 'bg-en-raised text-en-text hover:bg-[#2a4d6f] shadow-[0_4px_0_var(--color-en-deep)] active:shadow-none active:translate-y-1',
  dark: 'bg-en-ink text-en-text hover:bg-en-deep shadow-[0_4px_0_var(--color-en-brand-edge)] active:shadow-none active:translate-y-1',
  ok: 'bg-en-ok text-en-ink hover:bg-[#6be6b6] shadow-[0_4px_0_var(--color-en-ok-edge)] active:shadow-none active:translate-y-1',
  danger: 'bg-en-bad text-en-ink hover:bg-[#ffa3a3] shadow-[0_4px_0_var(--color-en-bad-edge)] active:shadow-none active:translate-y-1',
  ghost: 'text-en-soft hover:bg-en-raised hover:text-en-text',
};
const SIZES = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-[15px]', lg: 'h-13 px-6 text-base' };

export function Button({ to, variant = 'outline', size = 'md', icon: Icon, iconEnd: IconEnd, className = '', children, ...props }) {
  const classes = `inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl font-bold no-underline transition-[background-color,transform,box-shadow] duration-100 disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {Icon ? <Icon size={19} aria-hidden="true" /> : null}
      {children}
      {IconEnd ? <IconEnd size={19} aria-hidden="true" /> : null}
    </>
  );
  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>;
  return <button type="button" className={classes} {...props}>{content}</button>;
}

/** Botón redondo que lee una frase en inglés. */
export function SpeakButton({ text, tone = 'bg-en-raised text-en-sun hover:bg-[#2a4d6f]' }) {
  return (
    <button
      type="button"
      onClick={() => speakEnglish(text)}
      aria-label={`Escuchar: ${text}`}
      title="Escuchar"
      className={`grid size-12 shrink-0 place-items-center rounded-2xl transition-colors ${FOCUS} ${tone}`}
    >
      <Volume2 size={22} aria-hidden="true" />
    </button>
  );
}

/** Micrófono: un toque para hablar y otro para enviar sin esperar el silencio. */
export function MicButton({ mic, onStart, disabled, size = 'size-20', icon = 34 }) {
  const Icon = mic.listening ? SendHorizontal : Mic;
  return (
    <span className={`relative grid shrink-0 place-items-center ${size}`}>
      {mic.listening ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-en-bad/40" /> : null}
      <button
        type="button"
        disabled={disabled}
        onClick={mic.listening ? mic.finish : onStart}
        aria-label={mic.listening ? 'Ya terminé de hablar' : 'Hablar'}
        className={`relative grid size-full place-items-center rounded-full text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-text disabled:opacity-50 ${mic.listening ? 'bg-en-bad' : 'bg-en-sun shadow-[0_6px_0_var(--color-en-sun-edge)] active:translate-y-1.5 active:shadow-none'}`}
      ><Icon size={icon} aria-hidden="true" /></button>
    </span>
  );
}

export function Beta({ className = '' }) {
  return <span className={`rounded-lg bg-en-ink px-2 py-0.5 text-[13px] font-bold text-en-sun ${className}`}>Beta</span>;
}

export function Soon({ className = '' }) {
  return <span className={`rounded-lg bg-en-raised px-2 py-0.5 text-[12px] font-bold text-en-sun ${className}`}>Próximamente</span>;
}

export function Panel({ as: Tag = 'section', className = '', children, ...props }) {
  return <Tag className={`rounded-3xl bg-en-surface ${className}`} {...props}>{children}</Tag>;
}

export function PageHead({ title, children, action }) {
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:gap-4">
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">{title}</h1>
        {children ? <p className="mt-1.5 max-w-xl text-en-soft">{children}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function Bar({ value, label, tone = 'bg-en-sun', track = 'bg-en-raised', className = '' }) {
  const width = Math.max(0, Math.min(100, value || 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-3 overflow-hidden rounded-full ${track} ${className}`}
    >
      <div className={`h-full rounded-full transition-[width] duration-300 ${tone}`} style={{ width: `${width}%` }} />
    </div>
  );
}

/** Ventana modal. En celular sube desde abajo; en pantallas grandes queda centrada. */
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="en-sheet m-0 mx-auto mt-auto max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-en-surface p-0 font-en text-base text-en-text backdrop:bg-[#060e18]/75 sm:m-auto sm:w-[min(440px,calc(100vw-32px))] sm:rounded-3xl"
    >
      <div className="p-4 pb-[max(20px,env(safe-area-inset-bottom))] sm:p-7">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 id={id} className="text-2xl font-bold leading-tight tracking-[-0.02em]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className={`-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-xl text-en-soft hover:bg-en-raised hover:text-en-text ${FOCUS}`}><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Opción de respuesta. state: idle | picked | ok | bad */
export function Option({ state = 'idle', icon = true, className = '', children, onClick, ...props }) {
  const tone = {
    idle: 'border-en-line bg-en-surface enabled:hover:bg-en-raised',
    picked: 'border-en-sun bg-en-raised',
    ok: 'border-en-ok bg-en-ok-tint text-en-ok',
    bad: 'border-en-bad bg-en-bad-tint text-en-bad',
  }[state];
  return (
    <button
      type="button"
      aria-pressed={state !== 'idle'}
      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-medium transition-colors disabled:cursor-default ${FOCUS} ${tone} ${className}`}
      onClick={onClick}
      {...props}
    >
      <span className="min-w-0 hyphens-auto break-words">{children}</span>
      {icon && state === 'ok' ? <Check size={20} className="shrink-0" aria-hidden="true" /> : null}
      {icon && state === 'bad' ? <X size={20} className="shrink-0" aria-hidden="true" /> : null}
    </button>
  );
}

export function WeekDots({ week }) {
  return (
    <ol className="grid grid-cols-7 gap-1.5" aria-label="Últimos 7 días">
      {week.map((day) => (
        <li key={day.id} className="grid justify-items-center gap-1.5 text-[13px] font-bold text-en-soft">
          <span className={`grid size-9 place-items-center rounded-xl ${
            day.done ? 'bg-en-brand text-en-ink' : day.today ? 'border-2 border-dashed border-en-brand' : 'bg-en-raised'
          }`}>{day.done ? <Check size={18} strokeWidth={3} aria-label="Practicaste" /> : null}</span>
          <span className={day.today ? 'text-en-text' : ''}>{day.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function Notice({ tone = 'bad', children, action }) {
  const style = tone === 'ok' ? 'bg-en-ok-tint text-en-ok' : 'bg-en-bad-tint text-en-bad';
  return (
    <div role={tone === 'ok' ? 'status' : 'alert'} className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 font-medium ${style}`}>
      <span>{children}</span>
      {action}
    </div>
  );
}

export function Spinner({ label = 'Cargando' }) {
  return (
    <div role="status" aria-label={label} className="grid place-items-center py-16 text-en-sun">
      <LoaderCircle size={32} className="animate-spin" aria-hidden="true" />
    </div>
  );
}
