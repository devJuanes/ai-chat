import { useId, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { IconButton } from './ui';

const flat = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
const CHIP = 'ti-press inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';

/** Texto que se vuelve etiqueta con Enter, coma o el botón. Sugiere mientras se escribe lo que la tienda ya ha usado. */
export function TagInput({ label, name: title, hint, items, options = [], onChange, placeholder, max = 40, limit = 30, dot, uppercase }) {
  const id = useId();
  const [text, setText] = useState('');
  const has = (name) => items.some((item) => flat(item) === flat(name));
  const add = (value) => {
    const next = [];
    for (const part of value.split(',')) { const name = part.trim().slice(0, max); if (name && !has(name) && !next.some((item) => flat(item) === flat(name))) next.push(name); }
    if (next.length) onChange([...items, ...next].slice(0, limit));
    setText('');
  };
  const shown = [...new Set(options)].filter((name) => !has(name) && (!text.trim() || flat(name).includes(flat(text)))).slice(0, text ? 8 : 12);
  return (
    <div>
      {label ? <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label> : null}
      <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-[14px] border border-ti-line bg-ti-card p-1.5 transition-[border-color,box-shadow] focus-within:border-ti-accent focus-within:shadow-[0_0_0_4px_rgb(245_90_10/0.14)]">
        {items.map((name) => <span key={name} className="ti-pop-in inline-flex h-9 max-w-full items-center gap-2 rounded-[10px] bg-ti-ink pl-3 text-[15px] font-semibold text-white">{dot?.(name)}<span className="truncate">{name}</span><button type="button" aria-label={`Quitar ${name}`} onClick={() => onChange(items.filter((item) => item !== name))} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"><X size={15} aria-hidden="true" /></button></span>)}
        <input id={id} aria-label={label ? undefined : title} value={text} maxLength={max * 4} placeholder={items.length ? 'Agregar otro' : placeholder} autoComplete="off" autoCapitalize={uppercase ? 'characters' : 'sentences'} onChange={(event) => { if (event.target.value.endsWith(',')) add(event.target.value); else setText(event.target.value); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); add(text); } if (event.key === 'Backspace' && !text && items.length) onChange(items.slice(0, -1)); }} className="h-9 min-w-28 flex-1 border-0 bg-transparent px-2 text-[16px] outline-none placeholder:text-[#767680]" />
        {text.trim() ? <button type="button" onClick={() => add(text)} className="ti-press h-9 cursor-pointer rounded-[10px] bg-ti-accent px-3 text-[15px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink">Crear</button> : null}
      </div>
      {shown.length ? <div className="mt-2 flex flex-wrap gap-1.5">{shown.map((name) => <button key={name} type="button" onClick={() => add(name.replaceAll(',', ' '))} className={`${CHIP} border-dashed border-[#c9c9d1] bg-ti-soft hover:border-ti-ink`}>{dot?.(name) || <Plus size={15} aria-hidden="true" />}{name}</button>)}</div> : null}
      {hint ? <p className="m-0 mt-1.5 text-[14px] text-ti-dim">{hint}</p> : null}
    </div>
  );
}

const BASE = [['Negro', '#111111'], ['Blanco', '#ffffff'], ['Gris', '#8c8c8c'], ['Beige', '#e3d3b4'], ['Café', '#6b4a34'], ['Rojo', '#c62828'], ['Vino', '#7b1e2e'], ['Rosado', '#ec7fa9'], ['Naranja', '#ef6c00'], ['Amarillo', '#f4c20d'], ['Verde', '#2e7d32'], ['Celeste', '#7ec3ea'], ['Azul', '#1f4fbf'], ['Morado', '#6539b8'], ['Dorado', '#c9a227'], ['Plateado', '#c0c0c0']];
const light = (hex) => { const n = parseInt(String(hex || '#888888').slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 160; };

/** Colores: se tocan de la paleta, o se crea uno con su nombre y su tono. Lo creado queda en la paleta de la tienda. */
export function ColorBox({ colors, saved = [], onChange }) {
  const [name, setName] = useState('');
  const [hex, setHex] = useState('#ff6a13');
  const [making, setMaking] = useState(false);
  const palette = [...new Map([...BASE, ...saved.filter(([, tone]) => tone)].map(([title, tone]) => [flat(title), [title, tone]])).values()];
  const on = (title) => colors.find((item) => flat(item.name) === flat(title));
  const toggle = (title, tone) => onChange(on(title) ? colors.filter((item) => flat(item.name) !== flat(title)) : [...colors, { name: title, hex: tone }]);
  const create = () => { const title = name.trim(); if (title && !on(title)) onChange([...colors, { name: title, hex }]); setName(''); setMaking(false); };
  return (
    <div>
      <p className="m-0 mb-2 text-[15px] font-semibold">Colores</p>
      {colors.length ? (
        <ul aria-label="Colores elegidos" className="m-0 mb-3 flex list-none gap-0 overflow-x-auto rounded-[16px] border border-ti-line p-0 [scrollbar-width:none]">
          {colors.map((item) => (
            <li key={item.name} style={{ background: item.hex || '#8c8c8c', color: light(item.hex) ? '#17171b' : '#fff' }} className="ti-pop-in relative flex h-16 min-w-24 flex-1 items-end justify-between gap-1 border-l border-black/10 pb-1.5 pl-3 pr-1 first:border-0">
              <label className="absolute inset-0 cursor-pointer has-focus-visible:outline-3 has-focus-visible:-outline-offset-3" title={`Cambiar el tono de ${item.name}`}><span className="sr-only">Tono de {item.name}</span><input type="color" value={item.hex || '#8c8c8c'} onChange={(event) => onChange(colors.map((row) => (row.name === item.name ? { ...row, hex: event.target.value } : row)))} className="size-full cursor-pointer opacity-0" /></label>
              <span className="pointer-events-none relative truncate text-[14px] font-bold">{item.name}</span>
              <button type="button" aria-label={`Quitar ${item.name}`} onClick={() => onChange(colors.filter((row) => row.name !== item.name))} className="relative -mt-8 grid size-8 shrink-0 cursor-pointer place-items-center self-start rounded-full hover:bg-black/15 focus-visible:outline-2 focus-visible:outline-current"><X size={15} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {palette.map(([title, tone]) => <button key={title} type="button" aria-pressed={Boolean(on(title))} aria-label={title} title={title} onClick={() => toggle(title, tone)} style={{ background: tone }} className={`ti-press grid size-10 cursor-pointer place-items-center rounded-full border border-black/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${on(title) ? 'ring-2 ring-ti-ink ring-offset-2' : ''}`}>{on(title) ? <Check size={18} strokeWidth={3} aria-hidden="true" className={`ti-pop-in ${light(tone) ? 'text-black' : 'text-white'}`} /> : null}</button>)}
        <button type="button" aria-expanded={making} onClick={() => setMaking((value) => !value)} className={`${CHIP} border-dashed border-[#c9c9d1] bg-ti-soft`}><Plus size={16} aria-hidden="true" />Otro color</button>
      </div>
      {making ? <div className="ti-rise mt-3 flex items-center gap-2 rounded-[16px] bg-ti-soft p-2"><label style={{ background: hex }} title="Elegir tono" className="relative size-11 shrink-0 cursor-pointer rounded-[12px] border border-black/15 has-focus-visible:outline-2"><span className="sr-only">Tono</span><input type="color" value={hex} onChange={(event) => setHex(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" /></label><input value={name} onChange={(event) => { setName(event.target.value); const near = palette.find(([title]) => flat(event.target.value).split(' ')[0] === flat(title)); if (near) setHex(near[1]); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); create(); } }} aria-label="Nombre del color" placeholder="Ej: Verde oliva" maxLength={40} className="h-11 min-w-0 flex-1 rounded-[12px] border border-ti-line bg-white px-3 text-[16px] focus:border-ti-accent focus:outline-none" /><button type="button" disabled={!name.trim()} onClick={create} className="ti-press h-11 cursor-pointer rounded-[12px] bg-ti-ink px-4 text-[15px] font-semibold text-white disabled:opacity-40">Crear</button></div> : null}
    </div>
  );
}

/**
 * Unidades con − y +. Con `onCommit` avisa al terminar (salir del campo, Enter o parar de tocar los botones);
 * con `onChange`, en cada cambio.
 */
export function Units({ value, onChange, onCommit, label, disabled, className = '' }) {
  const [draft, setDraft] = useState(null);
  const shown = draft ?? String(value ?? '');
  const put = (next) => { const clean = String(next).replace(/\D/g, '').slice(0, 6); if (onChange) onChange(clean); else setDraft(clean); };
  const done = (next = draft) => { if (onCommit && next !== null && next !== '' && Number(next) !== Number(value)) onCommit(Number(next)); setDraft(null); };
  const step = (by) => { const next = Math.max(0, Number(shown || 0) + by); if (onChange) onChange(String(next)); else onCommit(next); };
  return (
    <div role="group" aria-label={label} className={`flex h-11 w-fit items-center rounded-[13px] border border-ti-line bg-white focus-within:border-ti-accent ${disabled ? 'opacity-50' : ''} ${className}`}>
      <IconButton label="Quitar una" icon={Minus} size={16} className="!size-10" disabled={disabled || !Number(shown)} onClick={() => step(-1)} />
      <input inputMode="numeric" aria-label={label} value={shown} placeholder="0" disabled={disabled} onFocus={(event) => event.target.select()} onChange={(event) => put(event.target.value)} onBlur={() => done()} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur(); } }} className="h-full w-12 border-0 bg-transparent p-0 text-center text-[17px] font-bold tabular-nums outline-none" />
      <IconButton label="Agregar una" icon={Plus} size={16} className="!size-10" disabled={disabled} onClick={() => step(1)} />
    </div>
  );
}

const EXAMPLE = { 'Garantía': 'Ej: 1 año', Modelo: 'Ej: K380', 'Batería': 'Ej: 10 horas', 'Conexión': 'Ej: Bluetooth', 'Compatible con': 'Ej: Android y iPhone', Dimensiones: 'Ej: 20 × 10 cm', Peso: 'Ej: 500 g', Horma: 'Ej: ajustada', Largo: 'Ej: 70 cm', Suela: 'Ej: goma', Porciones: 'Ej: 2 personas', Autor: 'Ej: Gabriel García Márquez', 'Páginas': 'Ej: 320', Idioma: 'Ej: español', Vencimiento: 'Ej: 24 meses' };

/**
 * Características: las del tipo de producto ya están puestas y solo se llenan. Se pueden crear otras.
 * `items` guarda [nombre, valor]; las del tipo entran cuando tienen valor.
 */
export function Specs({ items, base, used = [], onChange }) {
  const same = (a, b) => flat(a) === flat(b);
  const own = items.map((row, index) => [row, index]).filter(([[name]]) => !base.some((item) => same(item, name)));
  const fill = (name, value) => {
    const at = items.findIndex(([item]) => same(item, name));
    if (at < 0) onChange([...items, [name, value]]);
    else onChange(value ? items.map((row, index) => (index === at ? [row[0], value] : row)) : items.filter((_, index) => index !== at));
  };
  const set = (index, side, value) => onChange(items.map((row, n) => (n === index ? row.map((text, at) => (at === side ? value : text)) : row)));
  const free = [...new Set(used)].filter((name) => ![...base, ...items.map(([item]) => item)].some((item) => same(item, name))).slice(0, 8);
  const row = 'flex min-h-13 items-center border-t border-ti-line first:border-0 focus-within:bg-[#fff8f3]';
  const box = 'h-13 min-w-0 border-0 bg-transparent text-[16px] outline-none placeholder:text-[#767680]';
  return (
    <div>
      {base.length || own.length ? (
        <div className="overflow-hidden rounded-[16px] border border-ti-line transition-colors focus-within:border-ti-accent">
          {base.map((name) => <label key={name} className={`${row} cursor-text`}><span className="w-[38%] shrink-0 px-3.5 text-[15px] font-semibold leading-snug sm:w-52">{name}</span><input value={items.find(([item]) => same(item, name))?.[1] || ''} onChange={(event) => fill(name, event.target.value)} placeholder={EXAMPLE[name] || 'Escribe aquí'} maxLength={160} className={`${box} flex-1 pr-3.5`} /></label>)}
          {own.map(([[name, value], index]) => (
            <div key={`otra-${index}`} className={`${row} ti-rise`}>
              <input aria-label="Nombre de la característica" value={name} onChange={(event) => set(index, 0, event.target.value)} placeholder="Nombre" maxLength={40} className={`${box} w-[38%] shrink-0 px-3.5 !text-[15px] font-semibold sm:w-52`} />
              <input aria-label={`Valor de ${name || 'la característica'}`} value={value} onChange={(event) => set(index, 1, event.target.value)} placeholder="Escribe aquí" maxLength={160} className={`${box} flex-1`} />
              <IconButton label={`Quitar ${name || 'característica'}`} icon={X} size={17} onClick={() => onChange(items.filter((_, n) => n !== index))} />
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => onChange([...items, ['', '']])} className={`${CHIP} border-ti-line bg-white hover:border-ti-ink`}><Plus size={16} aria-hidden="true" />Agregar otra</button>
        {free.map((name) => <button key={name} type="button" onClick={() => onChange([...items, [name, '']])} className={`${CHIP} border-dashed border-[#c9c9d1] bg-ti-soft hover:border-ti-ink`}><Plus size={15} aria-hidden="true" />{name}</button>)}
      </div>
    </div>
  );
}
