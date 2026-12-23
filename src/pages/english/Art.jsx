import { ArrowLeftRight, CircleHelp, Hash, MessageCircle, Music, Pencil, Volume2 } from 'lucide-react';
import { Lori } from './Lori';

/**
 * Dibujos de MatuEnglish. Reemplazan a los emojis, que cambian en cada celular.
 * Nombres: un archivo de public/english/art (cow, house…), un icono (i-talk), un color (color-red),
 * un número (n-3), una emoción (feel-sad) o "lori". Varios nombres separados por espacio salen juntos.
 * El tamaño es el de la letra: se cambia con text-*.
 */
const ICONS = { 'i-ask': CircleHelp, 'i-talk': MessageCircle, 'i-swap': ArrowLeftRight, 'i-sound': Volume2, 'i-music': Music, 'i-pencil': Pencil, 'i-count': Hash };

const PAINT = { red: '#e53935', blue: '#2f7de1', yellow: '#ffd028', green: '#35b765', orange: '#ff8a1f', purple: '#8e4fd1', brown: '#8a5a3a', black: '#1b1b22' };
const DIGITS = ['#ff7a1f', '#ffb703', '#45dba0', '#6cc6ff', '#ff8b8b', '#b79bff', '#ff9ad1', '#ffd98a'];

const EYE = '#102033';
const line = (d, extra) => <path d={d} fill="none" stroke={EYE} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" {...extra} />;
const dots = (r = 6) => <><circle cx="43" cy="57" r={r} fill={EYE} /><circle cx="77" cy="57" r={r} fill={EYE} /><circle cx="45" cy="54.5" r="2" fill="#fff" /><circle cx="79" cy="54.5" r="2" fill="#fff" /></>;
const wide = <>{[43, 77].map((x) => <g key={x}><circle cx={x} cy="55" r="11" fill="#fff" /><circle cx={x} cy="56" r="5" fill={EYE} /></g>)}</>;
const TEAR = '#6cc6ff';
/** Coco, el mono de la pandilla, con cada emoción. */
const FEELINGS = {
  happy: <>{line('M35 58 q8 -11 16 0 M69 58 q8 -11 16 0')}<path d="M42 74 Q60 78 78 74 Q75 94 60 94 Q45 94 42 74 Z" fill="#8f2f2f" /><path d="M50 88 Q60 80 70 88 Q66 94 60 94 Q54 94 50 88 Z" fill="#ff8b8b" /></>,
  sad: <>{dots()}{line('M33 46 L49 41 M87 46 L71 41')}{line('M48 88 q12 -12 24 0')}<path d="M38 66 q-8 12 0 16 q8 -4 0 -16 Z" fill={TEAR} /></>,
  angry: <>{dots()}{line('M32 41 L52 50 M88 41 L68 50', { strokeWidth: 6 })}{line('M46 88 q14 -11 28 0')}<path d="M100 20 l12 -8 M106 30 l14 -1" stroke="#ff5a4f" strokeWidth="5" strokeLinecap="round" /></>,
  sleepy: <>{line('M35 57 q8 8 16 0 M69 57 q8 8 16 0')}<ellipse cx="60" cy="84" rx="7" ry="8" fill="#8f2f2f" /><path d="M92 14 h12 l-12 14 h12 M110 0 h8 l-8 9 h8" fill="none" stroke={TEAR} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></>,
  scared: <>{wide}{line('M33 39 L48 34 M87 39 L72 34')}{line('M42 86 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6')}<path d="M98 30 q-8 12 0 16 q8 -4 0 -16 Z" fill={TEAR} /></>,
  surprised: <>{wide}{line('M35 36 q8 -7 16 0 M69 36 q8 -7 16 0')}<ellipse cx="60" cy="85" rx="10" ry="12" fill="#8f2f2f" /></>,
  sick: <>{line('M35 57 h15 M70 57 h15')}{line('M48 85 q6 -6 12 0 t12 0')}<path d="M66 86 L98 72" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><path d="M66 86 L84 78" stroke="#ff5a4f" strokeWidth="3.5" strokeLinecap="round" /><path d="M20 40 Q60 14 100 40 L97 27 Q60 4 23 27 Z" fill={TEAR} /></>,
  hungry: <>{line('M35 58 q8 -11 16 0 M69 58 q8 -11 16 0')}{line('M44 77 Q60 90 76 77')}<path d="M58 84 h16 v8 a8 8 0 0 1 -16 0 Z" fill="#ff6f7d" /></>,
};

function Feeling({ name }) {
  const skin = name === 'sick' ? '#8d8a4c' : '#9a5b34';
  return (
    <svg viewBox="0 -4 124 118" className="size-full overflow-visible">
      {[12, 108].map((x) => <g key={x}><circle cx={x} cy="60" r="13" fill={skin} /><circle cx={x} cy="60" r="7" fill="#f3cfa4" /></g>)}
      <ellipse cx="60" cy="60" rx="47" ry="46" fill={skin} />
      <path d="M60 40 C50 28 24 36 26 60 C26 86 42 100 60 100 C78 100 94 86 94 60 C96 36 70 28 60 40 Z" fill={name === 'sick' ? '#dfe3a0' : '#f3cfa4'} />
      {FEELINGS[name]}
      <path d="M55 67 Q60 64 65 67 Q63 72 60 72 Q57 72 55 67 Z" fill={EYE} />
    </svg>
  );
}

function One({ name }) {
  const Icon = ICONS[name];
  if (Icon) return <Icon className="size-[0.82em]" strokeWidth={2.4} />;
  if (name === 'lori') return <Lori size={100} mood="wave" className="size-full" />;
  const [kind, value] = [name.slice(0, name.indexOf('-')), name.slice(name.indexOf('-') + 1)];
  if (kind === 'color' && PAINT[value]) {
    return (
      <svg viewBox="0 0 100 100" className="size-full">
        <path d="M50 6 C62 6 63 17 73 18 C86 19 95 30 90 42 C87 50 96 56 93 67 C89 81 76 78 69 87 C61 97 46 97 39 88 C32 79 18 84 10 72 C3 61 13 54 10 44 C6 31 17 21 28 20 C38 19 39 6 50 6 Z" fill={PAINT[value]} stroke="#fff" strokeOpacity=".55" strokeWidth="4" />
        <path d="M27 40 C28 33 34 29 41 29" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'n') {
    return <svg viewBox="0 0 100 100" className="size-full"><text x="50" y="84" textAnchor="middle" fontSize="100" fontWeight="800" fill={DIGITS[(Number(value) - 1) % DIGITS.length]} stroke="#102033" strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">{value}</text></svg>;
  }
  if (kind === 'feel' && FEELINGS[value]) return <Feeling name={value} />;
  return <img src={`/english/art/${name}.svg`} alt="" draggable="false" className="size-full select-none object-contain" />;
}

export function Art({ name, className = '' }) {
  return (
    <span aria-hidden="true" className={`inline-flex flex-wrap items-center justify-center gap-[0.12em] align-middle leading-none ${className}`}>
      {String(name || '').split(' ').filter(Boolean).map((part, index) => <span key={`${part}-${index}`} className="inline-grid size-[1em] shrink-0 place-items-center"><One name={part} /></span>)}
    </span>
  );
}
