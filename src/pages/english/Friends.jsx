import { FRIENDS, avatarTone } from './friendsData';
import { Lori } from './Lori';

const EARS = {
  side: (skin, dark, face) => [13, 107].map((x) => <g key={x}><circle cx={x} cy="60" r="14" fill={skin} /><circle cx={x} cy="60" r="8" fill={face} /></g>),
  round: (skin, dark) => [28, 92].map((x) => <g key={x}><circle cx={x} cy="30" r="15" fill={dark} /><circle cx={x} cy="31" r="8" fill={skin} /></g>),
  point: (skin, dark) => [[20, 44, 22, 8, 50, 26], [100, 44, 98, 8, 70, 26]].map(([a, b, c, d, e, f]) => <g key={a}><path d={`M${a} ${b} Q${c - 2} ${d - 4} ${c + (a < 60 ? 6 : -6)} ${d} L${e} ${f} Z`} fill={skin} stroke={skin} strokeWidth="4" strokeLinejoin="round" /><path d={`M${a + (a < 60 ? 6 : -6)} ${b - 8} L${c + (a < 60 ? 4 : -4)} ${d + 8} L${e + (a < 60 ? -8 : 8)} ${f} Z`} fill={dark} /></g>),
  flop: (_, dark) => <><path d="M30 26 C8 26 4 56 14 76 C26 80 34 62 36 40 Z" fill={dark} /><path d="M90 26 C112 26 116 56 106 76 C94 80 86 62 84 40 Z" fill={dark} /></>,
  frog: (skin) => [38, 82].map((x) => <circle key={x} cx={x} cy="32" r="18" fill={skin} />),
  long: (skin, dark) => [[42, -8], [78, 8]].map(([x, turn]) => <g key={x} transform={`rotate(${turn} ${x} 34)`}><ellipse cx={x} cy="20" rx="11" ry="25" fill={skin} /><ellipse cx={x} cy="21" rx="5.5" ry="17" fill={dark} /></g>),
};

export function Friend({ id, size = 96, mood = 'happy', className = '' }) {
  if (!FRIENDS[id]) return <Lori mood={mood === 'happy' ? 'wave' : mood} size={size * 0.94} className={className} />;
  const { name, kind, skin, dark, face, ears, stripes, patch } = FRIENDS[id];
  const eyeY = ears === 'frog' ? 32 : 58;
  const eyes = ears === 'frog' ? [38, 82] : [43, 77];
  const joy = mood === 'cheer';
  return (
    <svg viewBox="0 0 120 124" width={size} height={size * 1.033} role="img" aria-label={`${name}, ${kind}`} className={`lori lori-${mood} shrink-0 overflow-visible ${className}`}>
      <g className="lori-all">
        <path d="M26 124 C26 98 44 90 60 90 C76 90 94 98 94 124 Z" fill={patch ? dark : skin} />
        <path d="M42 124 C42 108 50 102 60 102 C70 102 78 108 78 124 Z" fill={face} />
        {EARS[ears](skin, dark, face)}
        <ellipse cx="60" cy="62" rx="44" ry="39" fill={skin} />
        {ears === 'side' ? <path d="M60 44 C50 34 27 40 28 60 C29 74 44 80 60 80 C76 80 91 74 92 60 C93 40 70 34 60 44 Z" fill={face} /> : null}
        {stripes ? <path d="M60 24 v13 M47 26 l3 10 M73 26 l-3 10 M18 56 l11 3 M18 68 l11 0 M102 56 l-11 3 M102 68 l-11 0" stroke={dark} strokeWidth="5" strokeLinecap="round" /> : null}
        {patch ? eyes.map((x) => <ellipse key={x} cx={x} cy="58" rx="13" ry="15" fill={dark} transform={`rotate(${x < 60 ? 20 : -20} ${x} 58)`} />) : null}
        <ellipse cx="60" cy="78" rx="24" ry="18" fill={face} />
        {joy ? <path d={eyes.map((x) => `M${x - 8} ${eyeY + 3} q8 -12 16 0`).join(' ')} fill="none" stroke={patch ? '#fff' : '#102033'} strokeWidth="5" strokeLinecap="round" /> : (
          <g className="lori-eyes">{eyes.map((x) => <g key={x}><circle cx={x} cy={eyeY} r="10" fill="#fff" /><circle cx={x + 1} cy={eyeY + 1} r="6.5" fill="#102033" /><circle cx={x + 3.5} cy={eyeY - 1.5} r="2.2" fill="#fff" /></g>)}</g>
        )}
        {ears === 'frog' ? null : <path d="M53 69 Q60 65 67 69 Q65 76 60 77 Q55 76 53 69 Z" fill="#102033" />}
        <circle cx="29" cy="76" r="6" fill="#ff7d7d" opacity="0.5" /><circle cx="91" cy="76" r="6" fill="#ff7d7d" opacity="0.5" />
        {joy || mood === 'talk' || mood === 'wave'
          ? <path className="lori-jaw" d="M48 81 Q60 83 72 81 Q70 95 60 95 Q50 95 48 81 Z" fill="#8f2f2f" />
          : <path d="M50 82 q10 9 20 0" fill="none" stroke="#102033" strokeWidth="3.5" strokeLinecap="round" />}
      </g>
    </svg>
  );
}


export function Avatar({ profile, size = 44, className = '' }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${avatarTone(profile?.tone)} ${className}`} style={{ width: size, height: size }}>
      <Friend id={profile?.avatar || 'lori'} size={size * 0.8} mood="still" className="translate-y-[8%]" />
    </span>
  );
}
