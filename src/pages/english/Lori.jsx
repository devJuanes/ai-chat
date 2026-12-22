/**
 * Lori, la mascota: un lorito que habla. Dibujado en SVG para poder animarlo.
 * mood: happy | cheer | sad | think | talk | wave
 */
export function Lori({ mood = 'happy', size = 160, className = '' }) {
  const cheer = mood === 'cheer';
  const sad = mood === 'sad';
  const open = cheer || mood === 'talk' || mood === 'wave';
  // Grados del ala derecha; la izquierda usa el valor contrario.
  const wing = (side) => {
    if (cheer) return side * -118;
    if (mood === 'wave' && side > 0) return -122;
    return sad ? side * 6 : side * -8;
  };
  const look = mood === 'think' ? [4, -6] : sad ? [0, 4] : [0, 0];
  return (
    <svg viewBox="0 0 200 212" width={size} height={size * 1.06} role="img" aria-label="Lori, el lorito de la app" className={`lori lori-${mood} shrink-0 overflow-visible ${className}`}>
      <g className="lori-all">
        <path d="M84 168 L72 206 Q84 212 92 200 L100 210 L108 200 Q116 212 128 206 L116 168 Z" fill="#2f7fb4" />
        <path d="M94 168 L92 200 L100 210 L108 200 L106 168 Z" fill="#6cc6ff" />
        <path d="M96 34 C82 22 78 10 84 2 C96 8 101 20 101 32 Z" fill="#6cc6ff" />
        <path d="M104 34 C122 24 130 14 128 4 C114 6 104 18 101 32 Z" fill="#ffb703" />
        <path d="M100 36 C94 20 98 4 106 -4 C113 8 110 24 104 36 Z" fill="#ff5a3c" />
        <path d="M100 28 C142 28 160 62 160 108 C160 156 136 184 100 184 C64 184 40 156 40 108 C40 62 58 28 100 28 Z" fill="#ff7a1f" />
        <path d="M100 104 C126 104 138 124 136 144 C134 168 118 180 100 180 C82 180 66 168 64 144 C62 124 74 104 100 104 Z" fill="#ffd166" />
        <path d="M80 138 q7 7 14 0 M106 138 q7 7 14 0 M93 154 q7 7 14 0" fill="none" stroke="#f0a92b" strokeWidth="3.5" strokeLinecap="round" />
        <g transform={`rotate(${-wing(1)} 52 104)`}><g className="lori-wing lori-wing-l" style={{ '--flap': '16deg', transformOrigin: '86% 8%' }}>
          <path d="M50 98 C26 104 18 134 26 160 C34 158 38 154 41 149 C44 156 48 158 54 158 C62 140 62 116 58 100 Z" fill="#6cc6ff" />
          <path d="M26 160 C34 158 38 154 41 149 C40 140 36 134 25 138 Z" fill="#2f7fb4" />
        </g></g>
        <g transform={`rotate(${wing(1)} 148 104)`}><g className="lori-wing lori-wing-r" style={{ '--flap': '-16deg', transformOrigin: '14% 8%' }}>
          <path d="M150 98 C174 104 182 134 174 160 C166 158 162 154 159 149 C156 156 152 158 146 158 C138 140 138 116 142 100 Z" fill="#6cc6ff" />
          <path d="M174 160 C166 158 162 154 159 149 C160 140 164 134 175 138 Z" fill="#2f7fb4" />
        </g></g>
        <circle cx="76" cy="78" r="26" fill="#fffaf0" />
        <circle cx="124" cy="78" r="26" fill="#fffaf0" />
        <ellipse cx="55" cy="101" rx="9" ry="6" fill="#ff5a3c" opacity="0.55" />
        <ellipse cx="145" cy="101" rx="9" ry="6" fill="#ff5a3c" opacity="0.55" />
        {cheer ? (
          <path d="M64 82 q12 -16 24 0 M112 82 q12 -16 24 0" fill="none" stroke="#102033" strokeWidth="6.5" strokeLinecap="round" />
        ) : (
          <g className="lori-eyes">
            <g transform={`translate(${look.join(' ')})`}>
              <circle cx="80" cy="80" r="13" fill="#102033" /><circle cx="120" cy="80" r="13" fill="#102033" />
              <circle cx="84.500" cy="75" r="4.500" fill="#fff" /><circle cx="124.500" cy="75" r="4.500" fill="#fff" />
            </g>
          </g>
        )}
        {sad ? <path d="M56 62 L88 54 M144 62 L112 54" stroke="#b54c00" strokeWidth="6" strokeLinecap="round" /> : null}
        {mood === 'think' ? <path d="M60 50 L86 46" stroke="#b54c00" strokeWidth="6" strokeLinecap="round" /> : null}
        {open ? <path className="lori-jaw" d="M88 104 C90 122 110 122 112 104 Z" fill="#8f3a00" /> : null}
        {open ? <ellipse className="lori-jaw" cx="100" cy="113" rx="6" ry="4" fill="#ff8b8b" /> : null}
        <path d="M82 92 C84 78 116 78 118 92 C118 102 108 105 100 117 C92 105 82 102 82 92 Z" fill="#ffb703" />
        <path d="M100 82 C110 82 117 86 118 92 C118 102 108 105 100 117 C104 104 106 94 100 82 Z" fill="#e89b00" />
        <path d="M80 184 v9 m-9 0 h18 M120 184 v9 m-9 0 h18" stroke="#e89b00" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const PAPER = ['#ffb703', '#ff7a1f', '#6cc6ff', '#45dba0', '#ff8b8b', '#f7f1e6'];
const PIECES = Array.from({ length: 46 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: ((index * 53) % 90) / 100,
  time: 2.2 + ((index * 29) % 16) / 10,
  color: PAPER[index % PAPER.length],
  round: index % 3 === 0,
  spin: (index % 2 ? 1 : -1) * (360 + ((index * 71) % 500)),
}));

export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`en-confetti absolute top-0 ${piece.round ? 'size-3 rounded-full' : 'h-4 w-2.5 rounded-sm'}`}
          style={{ left: `${piece.left}%`, background: piece.color, animationDelay: `${piece.delay}s`, animationDuration: `${piece.time}s`, '--en-spin': `${piece.spin}deg`, transform: 'translateY(-12vh)' }}
        />
      ))}
    </div>
  );
}
