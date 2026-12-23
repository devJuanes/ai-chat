/** Dibujos del cuento de muestra «The Lost Cat». Todos son decorativos. */
const FUR = '#262b38';

function Moon({ asleep = false, ...props }) {
  return (
    <g {...props}>
      <path d="M20 58 C-6 60 -8 34 6 30" fill="none" stroke={FUR} strokeWidth="8" strokeLinecap="round" className="st-tail" />
      <path d="M14 64 C10 36 22 26 36 26 C52 26 62 38 58 64 Z" fill={FUR} />
      <path d="M20 4 L22 24 L36 14 Z M56 4 L54 24 L40 14 Z" fill={FUR} />
      <circle cx="38" cy="23" r="18" fill={FUR} />
      {asleep ? <path d="M26 23 q5 5 9 0 M41 23 q5 5 9 0" fill="none" stroke="#ffb703" strokeWidth="2.5" strokeLinecap="round" /> : <g className="st-blink"><circle cx="31" cy="21" r="5" fill="#ffb703" /><circle cx="45" cy="21" r="5" fill="#ffb703" /><circle cx="31" cy="21" r="2.2" fill={FUR} /><circle cx="45" cy="21" r="2.2" fill={FUR} /></g>}
      <path d="M36 29 h4 l-2 3 Z" fill="#ff8b8b" />
      <path d="M34 45 a8 8 0 1 0 9 9 a7 7 0 0 1 -9 -9 Z" fill="#f7f1e6" />
    </g>
  );
}

function Ana({ happy = false, ...props }) {
  return (
    <g {...props}>
      <path d="M4 40 C-2 8 14 -2 32 -2 C50 -2 66 8 60 40 L60 62 L4 62 Z" fill="#7a3f22" />
      <path d="M8 110 C8 78 18 66 32 66 C46 66 56 78 56 110 Z" fill="#ff7a1f" />
      <rect x="26" y="54" width="12" height="16" rx="5" fill="#e0a57c" />
      <circle cx="32" cy="36" r="23" fill="#f2bd94" />
      <path d="M9 34 C10 14 22 10 32 10 C44 10 54 16 55 34 C44 32 36 26 32 18 C28 26 20 32 9 34 Z" fill="#7a3f22" />
      <circle cx="24" cy="39" r="2.8" fill={FUR} /><circle cx="40" cy="39" r="2.8" fill={FUR} />
      {happy ? <path d="M24 46 q8 10 16 0 Z" fill="#b8402f" /> : <circle cx="32" cy="49" r="3.4" fill="#b8402f" />}
      <circle cx="17" cy="45" r="3.6" fill="#ff8b8b" opacity=".6" /><circle cx="47" cy="45" r="3.6" fill="#ff8b8b" opacity=".6" />
    </g>
  );
}

function Bed(props) {
  return (
    <g {...props}>
      <path d="M0 6 a8 8 0 0 1 16 0 V78 H0 Z M150 34 a8 8 0 0 1 16 0 V78 h-16 Z" fill="#8a4b24" />
      <rect x="8" y="46" width="150" height="24" rx="6" fill="#ff7a1f" />
      <path d="M52 40 H152 a6 6 0 0 1 6 6 V58 H52 Z" fill="#ffb703" />
      <rect x="16" y="30" width="42" height="18" rx="9" fill="#f7f1e6" />
    </g>
  );
}

function Frame({ wall, floor, children }) {
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
      {/* La pared y el piso siguen por fuera del dibujo, para llenar cualquier forma de página. */}
      <rect x="-400" y="-400" width="1120" height="600" fill={wall} />
      <rect x="-400" y="160" width="1120" height="400" fill={floor} />
      {children}
    </svg>
  );
}

function Night() {
  return (
    <Frame wall="#22415f" floor="#183049">
      <rect x="36" y="22" width="76" height="66" rx="8" fill="#0b1828" stroke="#f7f1e6" strokeWidth="5" />
      <path d="M82 36 a18 18 0 1 0 14 28 a15 15 0 0 1 -14 -28 Z" fill="#ffb703" />
      <g fill="#f7f1e6" className="st-twinkle"><circle cx="54" cy="38" r="2.4" /><circle cx="48" cy="70" r="2" /><circle cx="100" cy="40" r="2" /></g>
      <Bed transform="translate(118 98)" />
      <g className="st-breathe"><Moon asleep transform="translate(202 78)" /></g>
      <g fill="#f7f1e6" fontWeight="700" fontFamily="inherit"><text x="262" y="78" fontSize="18" className="st-z">z</text><text x="274" y="60" fontSize="24" className="st-z" style={{ animationDelay: '.5s' }}>z</text></g>
    </Frame>
  );
}

function Morning() {
  return (
    <Frame wall="#ffdf94" floor="#e9b65a">
      <rect x="214" y="20" width="80" height="66" rx="8" fill="#6cc6ff" stroke="#f7f1e6" strokeWidth="5" />
      <circle cx="254" cy="54" r="16" fill="#ff7a1f" className="st-breathe" />
      <Bed transform="translate(134 98)" />
      <Ana transform="translate(48 66)" />
      <g className="st-breathe"><path d="M108 28 h42 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-22 l-14 12 2 -12 h-8 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10 Z" fill="#f7f1e6" /><text x="129" y="60" textAnchor="middle" fontSize="28" fontWeight="700" fill="#102033">?</text></g>
    </Frame>
  );
}

function Family() {
  return (
    <Frame wall="#6cc6ff" floor="#45dba0">
      <Ana happy transform="translate(40 66)" />
      <Moon transform="translate(126 82) scale(1.35)" />
      {[218, 250, 282].map((x, i) => <g key={x} className="st-kitten" style={{ animationDelay: `${i * 0.2}s` }}><Moon transform={`translate(${x} 142) scale(.52)`} /></g>)}
      <g fill="#ff5a3c">{[[120, 48], [214, 40], [256, 88]].map(([x, y], i) => <path key={x} d={`M${x} ${y} c-10 -14 -26 0 0 18 c26 -18 10 -32 0 -18 Z`} className="st-heart" style={{ animationDelay: `${i * 0.35}s` }} />)}</g>
    </Frame>
  );
}

export function Scene({ name }) {
  if (name === 'night') return <Night />;
  if (name === 'morning') return <Morning />;
  return <Family />;
}

export function CoverArt() {
  return (
    <svg viewBox="0 0 130 120" aria-hidden="true" className="h-full w-auto overflow-visible">
      <circle cx="68" cy="56" r="52" fill="#f7f1e6" />
      <Moon transform="translate(26 24) scale(1.35)" />
    </svg>
  );
}

/** Ana asomada a la ventana: llena la pared cuando la página es alta. */
export function Wall({ happy }) {
  return (
    <svg viewBox="0 0 150 100" aria-hidden="true" className="h-full w-auto">
      <rect x="4" y="4" width="142" height="92" rx="10" fill="#6cc6ff" stroke="#f7f1e6" strokeWidth="7" />
      <circle cx="118" cy="32" r="13" fill="#ff7a1f" />
      <svg x="7.5" y="7.5" width="135" height="85"><Ana happy={happy} transform="translate(26 16) scale(.95)" /></svg>
    </svg>
  );
}

const PLACES = {
  sofa: <><path d="M12 34 a12 12 0 0 1 12 -12 h52 a12 12 0 0 1 12 12 v24 h-76 Z" fill="#6cc6ff" /><rect x="2" y="42" width="18" height="38" rx="9" fill="#2f7fb4" /><rect x="80" y="42" width="18" height="38" rx="9" fill="#2f7fb4" /><rect x="16" y="56" width="68" height="20" rx="5" fill="#4aa9e6" /><path d="M14 80 v10 M86 80 v10" stroke="#8a4b24" strokeWidth="6" strokeLinecap="round" /></>,
  door: <><rect x="20" y="0" width="60" height="92" rx="5" fill="#8a4b24" /><rect x="27" y="7" width="46" height="85" rx="3" fill="#b4672f" /><rect x="34" y="15" width="32" height="28" rx="3" fill="#8a4b24" /><rect x="34" y="51" width="32" height="30" rx="3" fill="#8a4b24" /><circle cx="68" cy="48" r="4" fill="#ffb703" /></>,
  box: <><path d="M14 48 H86 V92 H14 Z" fill="#d99a52" /><path d="M14 48 L4 34 L40 38 L50 48 Z M86 48 L96 34 L60 38 L50 48 Z" fill="#b97a37" /><path d="M43 48 h14 v18 h-14 Z" fill="#f0c98c" /></>,
};

/** Un lugar donde buscar a Moon. */
export function Place({ name, found }) {
  return (
    <svg viewBox="0 0 100 94" aria-hidden="true" className="w-full overflow-visible">
      {found ? <g className="st-jump"><Moon transform="translate(14 -22)" /></g> : null}
      {PLACES[name]}
    </svg>
  );
}
