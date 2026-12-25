import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ChevronRight, ImagePlus, LoaderCircle, Plus, Search, Star, TriangleAlert, X } from 'lucide-react';
import { ToastContext } from './toast';
import { useDragDown, useLeaving, useSlider } from './motion';
import './matienda.css';
import Garment from './Garment';
import { WHOLE, currencySign } from '../../core/matienda';
import { artFor } from './trades';

const cx = (...list) => list.filter(Boolean).join(' ');
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';

const VARIANTS = {
  primary: 'bg-ti-accent text-white shadow-[0_6px_16px_rgb(245_90_10/0.28)] hover:bg-ti-press',
  dark: 'bg-ti-ink text-white hover:bg-black',
  plain: 'border border-ti-line bg-ti-card text-ti-ink hover:border-[#cfcfd6] hover:bg-ti-soft',
  ghost: 'text-ti-ink hover:bg-black/5',
  danger: 'bg-ti-bad-tint text-ti-bad hover:bg-[#ffd8dc]',
  // Tienda pública: el color que eligió cada quien.
  shop: 'bg-[var(--shop)] text-[var(--shop-ink)] hover:brightness-95',
};

export function Button({ to, href, variant = 'plain', size = 'md', icon: Icon, iconEnd: IconEnd, busy, disabled, short, className, children, ...rest }) {
  const style = cx('inline-flex cursor-pointer items-center justify-center gap-2 ti-press rounded-[13px] font-semibold no-underline disabled:cursor-not-allowed disabled:opacity-50', FOCUS, size === 'lg' ? 'min-h-12 px-6 text-[17px]' : size === 'sm' ? 'min-h-9 px-3 text-[14px]' : 'min-h-11 px-4 text-[15px]', VARIANTS[variant], short && 'max-md:size-11 max-md:!px-0', className);
  const inside = <>{busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : Icon ? <Icon size={18} aria-hidden="true" className="shrink-0" /> : null}{short ? <span className="max-md:sr-only">{children}</span> : children}{IconEnd ? <IconEnd size={18} aria-hidden="true" className="shrink-0" /> : null}</>;
  if (to) return <Link to={to} className={style} {...rest}>{inside}</Link>;
  if (href) return <a href={href} className={style} {...rest}>{inside}</a>;
  return <button type="button" disabled={disabled || busy} className={style} {...rest}>{inside}</button>;
}

/** Globo rojo con lo que falta por ver. */
export const Count = ({ n, className }) => <span key={n} className={cx('ti-pop-in grid min-w-5 place-items-center rounded-full bg-[#d9202e] px-1 text-[12px] font-bold leading-5 text-white', className)}>{n > 99 ? '99+' : n}</span>;

export function IconButton({ label, icon: Icon, dot, className, size = 19, ...rest }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('ti-press relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-[13px] text-ti-ink hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40', FOCUS, className)} {...rest}>
      <Icon size={size} aria-hidden="true" />
      {dot ? <Count n={dot} className="absolute -right-1 -top-1" /> : null}
    </button>
  );
}

const BOX = 'w-full rounded-[12px] border border-ti-line bg-ti-card px-3.5 text-[16px] text-ti-ink transition-[border-color,box-shadow] duration-200 placeholder:text-[#8b8b94] focus:border-ti-accent focus:shadow-[0_0_0_4px_rgb(245_90_10/0.14)] focus:outline-none disabled:opacity-60';

export function Field({ label, hint, error, area, prefix, className, id: given, ...rest }) {
  const auto = useId();
  const id = given || auto;
  const Tag = area ? 'textarea' : 'input';
  return (
    <div className={className}>
      {label ? <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label> : null}
      <div className={prefix ? 'flex items-stretch' : undefined}>
        {prefix ? <span className="flex items-center rounded-l-[10px] border border-r-0 border-ti-line bg-ti-soft px-3 text-[15px] text-ti-dim">{prefix}</span> : null}
        <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={hint || error ? `${id}-note` : undefined} className={cx(BOX, area ? 'min-h-24 py-2.5 leading-snug' : 'h-11', prefix && 'rounded-l-none', error && 'border-ti-bad')} {...rest} />
      </div>
      {hint || error ? <p id={`${id}-note`} className={cx('m-0 mt-1.5 text-[14px] leading-snug', error ? 'text-ti-bad' : 'text-ti-dim')}>{error || hint}</p> : null}
    </div>
  );
}

/** 45900 → 45.900 mientras se escribe. Guarda solo los dígitos. En monedas con centavos no toca nada. */
export function MoneyField({ currency, value, onChange, sign = true, ...rest }) {
  const whole = WHOLE.has(currency);
  const [caret, setCaret] = useState(null);
  // Al poner los puntos, el cursor vuelve a su sitio contando los dígitos que tiene a la derecha.
  useLayoutEffect(() => {
    if (!caret || document.activeElement !== caret.box) return;
    let at = caret.box.value.length;
    for (let left = caret.after; at > 0 && left > 0;) { at -= 1; if (/\d/.test(caret.box.value[at])) left -= 1; }
    // Nunca justo después de un punto: ahí borrar no haría nada.
    if (caret.box.value[at - 1] === '.') at -= 1;
    caret.box.setSelectionRange(at, at);
  }, [caret]);
  const shown = whole && value !== '' && Number.isFinite(Number(value)) ? Math.round(Number(value)).toLocaleString('es-CO') : value;
  const type = (event) => {
    if (!whole) { onChange(event); return; }
    const box = event.target;
    const after = box.value.slice(box.selectionStart).replace(/\D/g, '').length;
    onChange({ target: { value: box.value.replace(/,\d{0,2}$/, '').replace(/\D/g, '').replace(/^0+(?=\d)/, '') } });
    setCaret({ box, after });
  };
  return <Field prefix={sign ? currencySign(currency) : undefined} inputMode={whole ? 'numeric' : 'decimal'} autoComplete="off" value={shown} onChange={type} {...rest} />;
}

/** Coloca un menú junto a su botón, del lado donde haya más espacio. En celular no hace falta: sube desde abajo. */
function place(panel, align, match) {
  const box = document.querySelector(`[popovertarget="${panel.id}"]`)?.getBoundingClientRect();
  if (!box) return;
  const below = window.innerHeight - box.bottom;
  const up = below < 280 && box.top > below;
  const right = align === 'end';
  const set = {
    '--ti-top': up ? 'auto' : `${box.bottom + 8}px`, '--ti-bottom': up ? `${window.innerHeight - box.top + 8}px` : 'auto',
    '--ti-left': right ? 'auto' : `${Math.max(12, Math.min(box.left, window.innerWidth - Math.max(box.width, 210) - 12))}px`, '--ti-right': right ? `${Math.max(12, document.documentElement.clientWidth - box.right)}px` : 'auto',
    '--ti-max': `${Math.min(420, (up ? box.top : below) - 20)}px`, '--ti-min': match ? `${Math.max(box.width, 180)}px` : '0px', '--ti-from': `${up ? 'bottom' : 'top'} ${right ? 'right' : 'left'}`,
  };
  for (const [key, value] of Object.entries(set)) panel.style.setProperty(key, value);
}

/**
 * Panel que se abre con un botón (popoverTarget={id}). En celular siempre sube desde abajo.
 * En computador sale junto al botón, o en el centro como una ventana con `center`.
 */
export function Sheet({ id, ref, title, align = 'start', match, center, tall, head, className, onOpen, onShown, onToggle, onClick, children, ...rest }) {
  const auto = useRef(null);
  const box = ref || auto;
  const drag = useDragDown(() => box.current.hidePopover());
  return (
    <div
      ref={box} id={id} popover="auto" className={cx('ti-pop', center && 'ti-center', tall && 'ti-tall')}
      onBeforeToggle={(event) => { if (event.target !== event.currentTarget) return; const open = event.newState === 'open'; if (open) { place(event.currentTarget, align, match); onOpen?.(); } onToggle?.(open); }}
      onToggle={(event) => { if (event.target === event.currentTarget && event.newState === 'open') onShown?.(); }}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.hidePopover(); else onClick?.(event); }}
      {...rest}
    >
      <div className={cx('ti-pop-body', className)}>
        <div className="ti-pop-head" {...drag}>
          <span aria-hidden="true" className="ti-grab" />
          {title ? <div className="flex items-center justify-between gap-3 pb-2 pl-3 pr-1"><b className="text-[21px] tracking-[-0.02em]">{title}</b><IconButton label="Cerrar" icon={X} size={18} className="!size-9 !rounded-full bg-black/6" onClick={() => box.current.hidePopover()} /></div> : null}
        </div>
        {head}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
}

/** Menú de acciones. `trigger` recibe las propiedades que lo abren. Se cierra al elegir, tocar afuera o con Escape. */
export function Menu({ trigger, align = 'end', className, onOpen, title, children }) {
  const id = useId();
  const box = useRef(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      {trigger({ popoverTarget: id, 'aria-expanded': open }, open)}
      <Sheet ref={box} id={id} title={title} align={align} className={className} onOpen={onOpen} onToggle={setOpen} onClick={(event) => { if (event.target.closest('a,button')) box.current.hidePopover(); }}>{children}</Sheet>
    </>
  );
}

const ROW = 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[12px] px-2.5 text-left text-[16px] font-semibold no-underline transition-colors hover:bg-black/5 focus-visible:bg-black/5 focus-visible:outline-none';
export function MenuItem({ icon, tone, to, href, danger, children, ...rest }) {
  const Tag = to ? Link : href ? 'a' : 'button';
  const target = to ? { to } : href ? { href, target: '_blank', rel: 'noreferrer' } : { type: 'button' };
  return <Tag {...target} className={cx(ROW, danger ? 'text-ti-bad' : 'text-ti-ink')} {...rest}>{icon ? <Tile icon={icon} tone={danger ? 'red' : tone} size="sm" /> : null}<span className="flex min-w-0 flex-1 items-center gap-3">{children}</span></Tag>;
}
export const MenuLine = () => <hr className="mx-2.5 my-1.5 border-0 border-t border-black/8" />;

export const Flag = ({ iso, className = 'h-5 w-7.5' }) => <img src={`/flags/${iso}.svg`} alt="" loading="lazy" className={cx('ti-flag shrink-0 rounded-[5px] object-cover', className)} />;
const plain = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Lista para elegir uno. Cada opción es [valor, nombre, { flag, text, side, color }]. `search` agrega un buscador y `onCreate`, crear lo que se escribió. */
export function Picker({ id, title, options, value, onPick, onCreate, search, onToggle, ...rest }) {
  const box = useRef(null);
  const [q, setQ] = useState('');
  const [used, setUsed] = useState(!search);
  const shown = q ? options.filter(([, name, more]) => plain(`${name} ${more?.text || ''} ${more?.side || ''}`).includes(plain(q.trim()))) : options;
  const typed = q.trim();
  const isNew = onCreate && typed && !options.some(([, name]) => plain(name) === plain(typed));
  const create = () => { box.current.hidePopover(); onCreate(typed); };
  const rows = () => [...box.current.querySelectorAll('[role=option]')];
  const move = (event) => {
    const all = rows();
    const at = all.indexOf(document.activeElement);
    const typing = event.target.tagName === 'INPUT';
    if (typing && event.key === 'Enter') { event.preventDefault(); if (isNew) create(); else all[0]?.click(); return; }
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, ...(typing ? {} : { Home: 0, End: all.length - 1 }) }[event.key];
    if (to !== undefined && all.length) { event.preventDefault(); all[(to + all.length) % all.length].focus(); return; }
    if (event.key === 'Tab') box.current.hidePopover();
    if (!typing && !search && event.key.length === 1 && event.key !== ' ') [...all.slice(at + 1), ...all].find((row) => plain(row.textContent).startsWith(plain(event.key)))?.focus();
  };
  const shownNow = () => {
    // En celular el buscador no toma el foco solo, para no tapar la lista con el teclado.
    if (search && window.matchMedia('(hover: hover)').matches) box.current.querySelector('input').focus();
    else (rows().find((row) => row.ariaSelected === 'true') || rows()[0])?.focus();
  };
  return (
    <Sheet
      ref={box} id={id} title={title} tall={search} onKeyDown={move} onOpen={() => { setQ(''); setUsed(true); }} onShown={shownNow} onToggle={onToggle} {...rest}
      head={search ? <label className="relative mx-1 mb-2 block shrink-0"><span className="sr-only">Buscar</span><Search size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ti-dim" /><input type="search" value={q} onChange={(event) => setQ(event.target.value)} placeholder={search} autoComplete="off" className="h-12 w-full rounded-[14px] border-0 bg-black/6 pl-10.5 pr-3 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ti-accent)]" /></label> : null}
    >
      <div role="listbox" aria-label={title}>
        {used ? shown.map(([key, name, more]) => (
          <button key={key} type="button" role="option" tabIndex={-1} aria-selected={key === value} onClick={() => { box.current.hidePopover(); onPick(key); }} className={cx(ROW, 'text-ti-ink max-md:min-h-13', more?.text && 'py-2', key === value ? 'bg-black/4' : '!font-medium')}>
            {more?.flag ? <Flag iso={more.flag} className="h-6 w-9" /> : null}
            {more?.color ? <span aria-hidden="true" style={{ background: more.color }} className="size-7 shrink-0 rounded-full border border-black/12" /> : null}
            <span className="min-w-0 flex-1"><span className={cx('block leading-snug', more?.text && 'font-semibold')}>{name}</span>{more?.text ? <span className="block text-[14px] font-normal leading-snug text-ti-dim">{more.text}</span> : null}</span>
            {more?.side ? <span className="shrink-0 text-[15px] tabular-nums text-ti-dim">{more.side}</span> : null}
            {key === value ? <Check size={19} strokeWidth={2.8} aria-hidden="true" className="shrink-0 text-ti-hot" /> : <span className="w-[19px] shrink-0" />}
          </button>
        )) : null}
      </div>
      {isNew ? <button type="button" onClick={create} className={cx(ROW, 'mt-1 text-ti-hot max-md:min-h-13')}><Tile icon={Plus} tone="orange" size="sm" /><span className="min-w-0 truncate">Crear “{typed}”</span></button> : null}
      {shown.length || isNew ? null : <p className="m-0 px-3 py-6 text-center text-[16px] text-ti-dim">{onCreate ? 'Escribe un nombre para crearlo.' : 'No encontramos nada con ese nombre.'}</p>}
    </Sheet>
  );
}

/** Campo con buscador que también crea opciones nuevas. `options` es una lista de textos. Queda guardado para la próxima. */
export function Combo({ label, hint, options, value, onChange, placeholder = 'Elige o crea', icon: Icon, className, disabled }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const list = [...new Set([value, ...options].filter(Boolean))].map((name) => [name, name]);
  return (
    <div className={className}>
      <span id={`${id}-l`} className="mb-1.5 block text-[15px] font-semibold">{label}</span>
      <div className="relative">
        <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-l ${id}-v`} disabled={disabled} popoverTarget={id} className={cx(BOX, 'flex h-12 cursor-pointer items-center gap-2.5 text-left font-medium hover:border-[#cfcfd6]', open && 'border-ti-accent')}>
          {Icon ? <Icon size={18} aria-hidden="true" className="shrink-0 text-ti-dim" /> : null}
          <span id={`${id}-v`} className={cx('min-w-0 flex-1 truncate', !value && 'font-normal text-[#767680]')}>{value || placeholder}</span>
          {value ? <span className="w-8" /> : <ChevronDown size={17} aria-hidden="true" className="shrink-0 text-ti-dim" />}
        </button>
        {value && !disabled ? <IconButton label={`Quitar ${value}`} icon={X} size={16} className="!absolute right-1 top-1/2 !size-10 -translate-y-1/2" onClick={() => onChange('')} /> : null}
      </div>
      {hint ? <p className="m-0 mt-1.5 text-[14px] leading-snug text-ti-dim">{hint}</p> : null}
      <Picker id={id} title={label} options={list} value={value} match search="Busca o escribe uno nuevo" onToggle={setOpen} onPick={onChange} onCreate={onChange} />
    </div>
  );
}

/** Aviso pequeño de que se guardó solo. */
export function Saved({ state, error, className }) {
  if (!state) return null;
  if (state === 'error') return <span role="alert" className={cx('ti-saved inline-flex items-center gap-1.5 rounded-full bg-ti-bad-tint px-3 py-1.5 text-[14px] font-semibold text-ti-bad', className)}><TriangleAlert size={15} aria-hidden="true" className="shrink-0" />{error}</span>;
  const done = state === 'listo';
  return <span role="status" key={done ? 1 : 0} className={cx('ti-saved inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[14px] font-semibold', done ? 'bg-ti-ok-tint text-ti-ok' : 'bg-[#ebebef] text-ti-dim', className)}>{done ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}{done ? 'Guardado' : 'Guardando'}</span>;
}

/** Botón con ícono de color, para ponerlos de a dos por fila. */
export function Quick({ icon, tone, count, to, href, className, children, ...rest }) {
  const As = to ? Link : href ? 'a' : 'button';
  const target = to ? { to } : href ? { href, target: '_blank', rel: 'noreferrer' } : { type: 'button' };
  return (
    <As {...target} className={cx('ti-press flex min-h-14 min-w-0 cursor-pointer items-center gap-2.5 rounded-[16px] border border-ti-line bg-ti-card px-3 text-left text-[15px] font-semibold leading-tight text-ti-ink no-underline hover:bg-ti-soft', FOCUS, className)} {...rest}>
      <Tile icon={icon} tone={tone} size="sm" /><span className="min-w-0 flex-1">{children}</span>{count ? <Count n={count} /> : null}
    </As>
  );
}

/** Campo que abre una lista. Con `center` en computador se abre como ventana en vez de lista. */
export function Select({ label, options, value, onChange, className, hideLabel, disabled, tall, center, search, icon: Icon }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const now = options.find(([key]) => key === value) || options[0];
  return (
    <div className={className}>
      <span id={`${id}-l`} className={hideLabel ? 'sr-only' : 'mb-1.5 block text-[15px] font-semibold'}>{label}</span>
      <button
        type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-labelledby={`${id}-l ${id}-v`} disabled={disabled} popoverTarget={id}
        onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); document.getElementById(id).showPopover(); } }}
        className={cx(BOX, 'flex cursor-pointer items-center gap-2.5 text-left text-[15px] font-medium hover:border-[#cfcfd6] disabled:cursor-not-allowed', tall ? 'h-12' : 'h-11', Icon && cx('max-md:justify-center max-md:!px-0', tall ? 'max-md:!w-12' : 'max-md:!w-11'), open && 'border-ti-accent')}
        title={Icon ? label : undefined}
      >
        {now?.[2]?.flag ? <Flag iso={now[2].flag} /> : null}
        {Icon ? <Icon size={18} aria-hidden="true" className={cx('shrink-0 md:hidden', value && 'text-ti-hot')} /> : null}
        <span id={`${id}-v`} className={cx('min-w-0 flex-1 truncate', Icon && 'max-md:sr-only')}>{now?.[1]}</span>
        <ChevronDown size={17} aria-hidden="true" className={cx('shrink-0', Icon && 'max-md:hidden', ' text-ti-dim transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <Picker id={id} title={label} options={options} value={value} match center={center} search={search} onToggle={setOpen} onPick={(key) => { if (key !== value) onChange({ target: { value: key } }); }} />
    </div>
  );
}

export function Toggle({ label, text, checked, onChange, disabled }) {
  return (
    <label className={cx('relative flex justify-between gap-4 py-3', text ? 'items-start' : 'items-center', disabled ? 'opacity-60' : 'cursor-pointer')}>
      <span className="min-w-0">
        <span className="block text-[16px] font-semibold leading-snug">{label}</span>
        {text ? <span className="mt-0.5 block text-[14px] leading-snug text-ti-dim">{text}</span> : null}
      </span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-[#d3d3da] transition-colors duration-300 after:absolute after:left-0.5 after:top-0.5 after:size-6 after:rounded-full after:bg-white after:shadow-[0_2px_6px_rgb(0_0_0/0.22)] after:transition-transform after:duration-300 after:[transition-timing-function:var(--ti-ease)] peer-checked:bg-[#1fae54] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ti-ink" />
    </label>
  );
}

const TONES = {
  orange: 'bg-[#ffe6d5] text-[#ad3a00]', blue: 'bg-ti-blue-tint text-ti-blue', green: 'bg-ti-ok-tint text-ti-ok',
  red: 'bg-ti-bad-tint text-ti-bad', violet: 'bg-ti-violet-tint text-ti-violet', yellow: 'bg-[#fff0c7] text-[#7a5200]', gray: 'bg-[#ebebef] text-[#4a4a52]',
};
export const Tag = ({ tone = 'gray', className, children }) => <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-[8px] px-2 py-0.5 text-[13px] font-semibold leading-5', TONES[tone], className)}>{children}</span>;

/** Cuadrito de color con ícono, como los de Ajustes en iOS. */
const TILES = { orange: '#ff6a13', blue: '#2b7bff', green: '#1fae54', pink: '#ff3d7f', violet: '#8650ff', yellow: '#f5a800', red: '#ee3344', teal: '#0fa8b8', ink: '#2a2a31', gray: '#8b8b96' };
export function Tile({ icon: Icon, tone = 'ink', size = 'md' }) {
  const [box, icon] = { sm: ['size-8 rounded-[9px]', 17], md: ['size-10 rounded-[12px]', 20], lg: ['size-13 rounded-[16px]', 26] }[size];
  return <span aria-hidden="true" style={{ background: TILES[tone] }} className={cx('grid shrink-0 place-items-center text-white', box)}><Icon size={icon} strokeWidth={2.2} /></span>;
}
const PEOPLE = ['#ff6a13', '#2b7bff', '#1fae54', '#e8306f', '#8650ff', '#0b8f9d', '#c98500'];
/** Inicial de una persona. El color sale de su nombre, así siempre es el mismo. */
export function Avatar({ name, size = 'size-11 text-[17px]' }) {
  const sum = [...String(name || '?')].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return <span aria-hidden="true" style={{ background: PEOPLE[sum % PEOPLE.length] }} className={cx('grid shrink-0 place-items-center rounded-full font-bold text-white', size)}>{String(name || '?')[0].toUpperCase()}</span>;
}

export const Card = ({ as: As = 'section', className, ...rest }) => <As className={cx('rounded-[20px] border border-ti-line/80 bg-ti-card shadow-[0_1px_2px_rgb(23_23_27/0.04)]', className)} {...rest} />;

/** En celular los botones quedan junto al título. `keep` deja el texto a la vista también ahí. */
export function PageTitle({ title, text, keep, children }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-x-4 gap-y-3 md:mb-5 md:items-end">
      <div className="min-w-0">
        <h1 className="m-0 text-[30px] font-bold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere] max-[359px]:text-[25px] md:text-[36px]">{title}</h1>
        {text ? <p className={cx('m-0 mt-1 text-[16px] leading-snug text-ti-dim', !keep && 'max-md:sr-only')}>{text}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </div>
  );
}

/** Silueta de lo que está por cargar. `kind`: cards, list o page. */
export function Skeleton({ kind = 'list', count = 5, className }) {
  const bar = (style) => <span className={cx('ti-skel block rounded-[8px]', style)} />;
  const items = Array.from({ length: count }, (_, index) => index);
  return (
    <div role="status" className={cx('ti-wait', className)}>
      <span className="sr-only">Cargando</span>
      <div aria-hidden="true">
        {kind === 'page' ? <>{bar('mb-5 h-10 w-52')}{bar('mb-4 h-28 !rounded-[26px]')}<div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((n) => <span key={n} className="ti-skel block h-32 rounded-[22px]" />)}</div>{bar('mt-4 h-64 !rounded-[22px]')}</> : null}
        {kind === 'cards' ? <div className="grid grid-cols-2 gap-3 p-3 md:grid-cols-3 lg:grid-cols-4">{items.map((n) => <div key={n}>{bar('aspect-square !rounded-[20px]')}{bar('mt-3 h-4 w-4/5')}{bar('mt-2 h-5 w-1/2')}</div>)}</div> : null}
        {kind === 'list' ? items.map((n) => <div key={n} className="flex items-center gap-4 border-t border-ti-line px-4 py-4 first:border-0"><span className="ti-skel size-11 shrink-0 rounded-full" /><span className="flex-1">{bar('h-4 w-2/5')}{bar('mt-2 h-3.5 w-3/5')}</span>{bar('h-5 w-20')}</div>) : null}
      </div>
    </div>
  );
}

export function Empty({ art = 'tee', title, text, children }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="ti-pop-in grid size-36 place-items-center rounded-[36px] bg-ti-tint"><Garment kind={art} className="ti-float size-24" /></span>
      <h2 className="m-0 mt-4 text-[21px] font-semibold">{title}</h2>
      {text ? <p className="m-0 mt-1.5 max-w-[42ch] text-[16px] text-ti-dim">{text}</p> : null}
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}

export const Loading = ({ label = 'Cargando' }) => <div role="status" className="grid place-items-center py-20 text-ti-dim"><LoaderCircle size={28} className="animate-spin" aria-hidden="true" /><span className="sr-only">{label}</span></div>;

export const Notice = ({ tone = 'bad', children }) => (children ? <p role={tone === 'bad' ? 'alert' : 'status'} className={cx('m-0 rounded-[12px] px-4 py-3 text-[15px] font-medium leading-snug', tone === 'bad' ? 'bg-ti-bad-tint text-ti-bad' : tone === 'ok' ? 'bg-ti-ok-tint text-ti-ok' : 'bg-ti-tint text-[#8a2f00]')}>{children}</p> : null);

/** Foto de producto. Si falta o no carga, un dibujo tranquilo en su lugar. */
export function Photo({ src, alt = '', name, className, fit = 'contain', kind }) {
  const [broken, setBroken] = useState('');
  if (!src || broken === src) return <span className={cx('grid place-items-center overflow-hidden', className)}><Garment kind={kind || artFor(name || alt)} muted className="h-3/5 w-3/5" /></span>;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(src)} className={cx(fit === 'cover' ? 'object-cover' : 'object-contain', className)} />;
}

export function Stars({ value, size = 16, className }) {
  return (
    <span className={cx('inline-flex', className)} role="img" aria-label={`${Number(value).toLocaleString('es-CO', { maximumFractionDigits: 1 })} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} aria-hidden="true" className={value >= n - 0.25 ? 'fill-[#f0a000] text-[#f0a000]' : 'fill-[#dedcd7] text-[#dedcd7]'} />)}
    </span>
  );
}

/** Ventana sobre la página. `side` la pega a la derecha; en celular siempre sube desde abajo. Va dentro de <Presence>. */
export function Modal({ title, onClose, side, wide, footer, children }) {
  const ref = useRef(null);
  const id = useId();
  const leaving = useLeaving();
  const drag = useDragDown(onClose);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      data-leaving={leaving ? '' : undefined}
      onCancel={(event) => { if (event.target !== ref.current) return; event.preventDefault(); onClose(); }}
      onMouseDown={(event) => { if (event.target === ref.current) onClose(); }}
      className={cx('ti-dialog m-0 max-h-none max-w-none overflow-visible bg-transparent p-0 font-ti text-ti-ink', 'fixed inset-x-0 bottom-0 top-auto w-full', side ? 'ti-side md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:w-[476px]' : cx('md:inset-0 md:m-auto md:h-fit', wide ? 'md:w-[720px]' : 'md:w-[480px]'))}
    >
      <div className={cx('ti-sheet flex max-h-[92dvh] flex-col rounded-t-[28px] bg-ti-card shadow-[0_30px_80px_rgb(20_20_26/0.3)]', side ? 'md:my-3 md:mr-3 md:h-[calc(100dvh-24px)] md:max-h-none md:rounded-[28px]' : 'md:max-h-[88dvh] md:rounded-[28px]')}>
        <div className="shrink-0 max-md:touch-none" {...drag}><span aria-hidden="true" className="ti-grab" />
        <div className="flex items-center justify-between gap-3 pb-1 pl-6 pr-4 pt-2 md:pt-4">
          <h2 id={id} className="m-0 text-[22px] font-bold tracking-[-0.02em]">{title}</h2>
          <IconButton label="Cerrar" icon={X} size={18} className="!size-9 !rounded-full bg-[#ebebef]" onClick={onClose} />
        </div></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 pt-3">{children}</div>
        {footer ? <div className="shrink-0 border-t border-ti-line/70 px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div> : null}
      </div>
    </dialog>
  );
}

export function Confirm({ title, text, action, danger = true, busy, error, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button variant={danger ? 'danger' : 'primary'} busy={busy} onClick={onConfirm}>{action}</Button></div>}>
      <p className="m-0 text-[16px] text-ti-dim">{text}</p>
      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
    </Modal>
  );
}

/** `segment`: control de dos o tres opciones estilo iOS. Sin él, pestañas con subrayado que se desliza. */
/** Pestañas. Si no caben, el borde se desvanece y una flecha lleva a las que faltan. */
export function Tabs({ items, value, onChange, label, segment, shop }) {
  const key = `${value}|${items.map((item) => item.join()).join()}`;
  const ref = useSlider(key);
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const box = ref.current;
    if (segment || !box) return undefined;
    const look = () => {
      const next = { left: box.scrollLeft > 6, right: box.scrollWidth - box.clientWidth - box.scrollLeft > 6 };
      setMore((old) => (old.left === next.left && old.right === next.right ? old : next));
    };
    const watch = new ResizeObserver(look);
    watch.observe(box);
    box.addEventListener('scroll', look, { passive: true });
    return () => { watch.disconnect(); box.removeEventListener('scroll', look); };
  }, [ref, segment, key]);
  // Si la elegida quedó fuera de la vista (al volver o al abrir un enlace), se acerca.
  useEffect(() => {
    const box = ref.current;
    const on = box?.querySelector('[data-on="true"]');
    if (!on || segment) return;
    if (on.offsetLeft < box.scrollLeft || on.offsetLeft + on.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
  }, [ref, segment, value]);
  const list = (
    <div ref={ref} role="group" aria-label={label} className={segment ? 'relative flex rounded-[14px] bg-[#e6e6eb] p-1' : 'relative -mb-px flex gap-1 overflow-x-auto [scrollbar-width:none]'}>
      <span aria-hidden="true" className={cx('ti-slider', segment ? 'inset-y-1 rounded-[11px] bg-white shadow-[0_2px_8px_rgb(23_23_27/0.14)]' : cx('bottom-0 h-[3px] rounded-full', shop ? 'bg-[var(--shop)]' : 'bg-ti-accent'))} />
      {items.map(([id, name, count]) => (
        <button key={id} type="button" aria-pressed={value === id} data-on={value === id} onClick={(event) => { onChange(id); event.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }} className={cx('relative shrink-0 cursor-pointer px-3.5 text-[15px] font-semibold transition-colors duration-200', segment ? 'min-h-10 flex-1 rounded-[11px] focus-visible:outline-2 focus-visible:outline-ti-ink' : 'min-h-12 rounded-[8px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink', value === id ? 'text-ti-ink' : 'text-ti-dim hover:text-ti-ink')}>
          {name}{count === undefined ? null : <span className="font-medium text-ti-dim"> ({count})</span>}
        </button>
      ))}
    </div>
  );
  if (segment) return list;
  return (
    <div className="relative min-w-0">
      {list}
      {['left', 'right'].map((side) => (
        // Con teclado o lector no hace falta: al pasar por las pestañas se deslizan solas.
        <span key={side} aria-hidden="true" className={cx('pointer-events-none absolute inset-y-0 flex w-20 items-center transition-opacity duration-200', side === 'left' ? 'left-0 justify-start rounded-tl-[16px] bg-linear-to-r' : 'right-0 justify-end rounded-tr-[16px] bg-linear-to-l', 'from-ti-card from-45% to-transparent', more[side] ? '' : 'opacity-0')}>
          <button type="button" tabIndex={-1} onClick={() => ref.current.scrollBy({ left: (side === 'left' ? -0.7 : 0.7) * ref.current.clientWidth, behavior: 'smooth' })} className={cx('ti-press grid size-11 cursor-pointer place-items-center', more[side] && 'pointer-events-auto')}><span className="grid size-8 place-items-center rounded-full border border-ti-line bg-white text-ti-ink shadow-[0_2px_8px_rgb(23_23_27/0.12)]"><ChevronRight size={18} strokeWidth={2.4} className={side === 'left' ? 'rotate-180' : 'ti-hint'} /></span></button>
        </span>
      ))}
    </div>
  );
}

/** Pie de una ventana de filtros: quitar y ver cuántos quedan, siempre en una línea. */
export function FilterFoot({ n, one, many, dirty, onClear, onClose }) {
  return (
    <div className="flex gap-2.5">
      <Button size="lg" className="shrink-0 !px-5" disabled={!dirty} onClick={onClear}>Quitar</Button>
      <Button variant="primary" size="lg" className="min-w-0 flex-1 whitespace-nowrap !px-3" disabled={n === 0} onClick={onClose}><span aria-live="polite" className="tabular-nums">{n === undefined ? `Ver ${many}` : n === 0 ? 'Sin resultados' : `Ver ${n} ${n === 1 ? one : many}`}</span></Button>
    </div>
  );
}

/** Buscador que responde mientras se escribe. `value` es lo que ya se buscó; `onSearch` recibe lo nuevo. */
export function SearchField({ label, placeholder, value, onSearch, busy, className }) {
  const [q, setQ] = useState(value);
  const [seen, setSeen] = useState(value);
  const [sent, setSent] = useState(value);
  // Cambió desde afuera (al quitar los filtros o volver a la sección): el cuadro lo sigue.
  if (seen !== value) { setSeen(value); if (value !== sent) { setSent(value); setQ(value); } }
  const send = useRef(onSearch);
  useEffect(() => { send.current = onSearch; });
  useEffect(() => {
    const next = q.trim();
    if (next === sent) return undefined;
    const timer = setTimeout(() => { setSent(next); send.current(next); }, 250);
    return () => clearTimeout(timer);
  }, [q, sent]);
  return (
    <div role="search" className={cx('relative min-w-0', className)}>
      <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ti-dim">{busy && q ? <LoaderCircle size={18} className="animate-spin" /> : <Search size={18} />}</span>
      <input type="search" enterKeyHint="search" autoComplete="off" aria-label={label} placeholder={placeholder} value={q} onChange={(event) => setQ(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} className="h-11 w-full rounded-[13px] border border-ti-line bg-ti-card pl-10 pr-11 text-[16px] transition-shadow focus:border-ti-accent focus:shadow-[0_0_0_4px_rgb(245_90_10/0.14)] focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
      {q ? <button type="button" aria-label="Borrar la búsqueda" onClick={(event) => { setQ(''); event.currentTarget.parentElement.querySelector('input').focus(); }} className={cx('absolute right-0 top-0 grid size-11 cursor-pointer place-items-center rounded-[13px] text-ti-dim hover:text-ti-ink', FOCUS)}><X size={18} aria-hidden="true" /></button> : null}
    </div>
  );
}

/** Sección que se abre y se cierra con suavidad. */
export function Fold({ icon, tone, title, text, open: start = false, children }) {
  const id = useId();
  const [open, setOpen] = useState(start);
  return (
    <div className="border-b border-ti-line/80 last:border-0">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)} className="flex min-h-[66px] w-full cursor-pointer items-center gap-3 rounded-[12px] text-left focus-visible:outline-2 focus-visible:outline-ti-ink">
        {icon ? <Tile icon={icon} tone={tone} /> : null}
        <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold leading-snug">{title}</span>{text ? <span className="block truncate text-[14px] text-ti-dim">{text}</span> : null}</span>
        <ChevronDown size={18} aria-hidden="true" className={cx('shrink-0 text-ti-dim transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <div id={id} inert={!open} data-open={open ? '' : undefined} className="ti-fold"><div><div className="px-1 pb-5 pt-1 text-[15px] leading-relaxed">{children}</div></div></div>
    </div>
  );
}

export function PhotoInput({ onFiles, multiple, busy, className, label = 'Subir foto' }) {
  const [over, setOver] = useState(false);
  const take = (files) => { const list = [...files]; if (list.length) onFiles(multiple ? list : list.slice(0, 1)); };
  return (
    <label
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => { event.preventDefault(); setOver(false); take(event.dataTransfer.files); }}
      className={cx('relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border-2 border-dashed text-center text-[14px] font-semibold transition-colors focus-within:border-ti-ink', over ? 'border-ti-accent bg-ti-tint' : 'border-[#d3d1cc] bg-ti-soft hover:border-ti-dim', className)}
    >
      {busy ? <LoaderCircle size={22} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={22} aria-hidden="true" />}
      <span className="px-2">{busy ? 'Subiendo…' : label}</span>
      <input type="file" accept="image/*" multiple={multiple} disabled={busy} className="sr-only" onChange={(event) => { take(event.target.files); event.target.value = ''; }} />
    </label>
  );
}

export function Toasts({ children }) {
  const [items, setItems] = useState([]);
  const box = useRef(null);
  const push = useCallback((text, tone = 'ok') => {
    const id = Math.random();
    setItems((list) => [...list.slice(-2), { id, text, tone }]);
    setTimeout(() => setItems((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item))), 3800);
    setTimeout(() => setItems((list) => list.filter((item) => item.id !== id)), 4050);
    // Se vuelve a abrir para quedar encima de cualquier ventana.
    if (box.current?.matches(':popover-open')) box.current.hidePopover();
    box.current?.showPopover();
  }, []);
  return (
    <ToastContext value={push}>
      {children}
      <div ref={box} popover="manual" role="status" className="ti-toasts inset-x-4 bottom-28 top-auto w-auto font-ti xl:bottom-7">
        <div className="flex flex-col items-center gap-2">
          {items.map((item) => <p key={item.id} data-leaving={item.leaving ? '' : undefined} className="ti-toast m-0 flex items-center gap-2.5 rounded-full bg-[#1d1d22]/95 py-2.5 pl-2.5 pr-5 text-[16px] font-semibold text-white shadow-[0_12px_36px_rgb(20_20_26/0.32)]"><span className={cx('grid size-7 shrink-0 place-items-center rounded-full', item.tone === 'bad' ? 'bg-[#ee3344]' : 'bg-[#1fae54]')}>{item.tone === 'bad' ? <X size={17} strokeWidth={3} aria-hidden="true" /> : <Check size={17} strokeWidth={3} aria-hidden="true" />}</span>{item.text}</p>)}
        </div>
      </div>
    </ToastContext>
  );
}
