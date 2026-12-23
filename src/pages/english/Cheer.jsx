import { Lori } from './Lori';

const CONFETTI = Array.from({ length: 26 }, (_, i) => {
  const angle = (i / 26) * Math.PI * 2;
  const reach = 90 + ((i * 47) % 90);
  return { x: Math.cos(angle) * reach * 1.25, y: Math.sin(angle) * reach - 30, spin: 200 + ((i * 83) % 400), color: ['bg-en-sun', 'bg-en-ok', 'bg-en-sky', 'bg-en-brand', 'bg-en-text'][i % 5], round: i % 3 === 0 };
});

/** Lori celebra con confeti y tapa el juego mientras entra lo siguiente. */
export function Cheer({ text, className }) {
  return (
    <div className={`absolute inset-x-0 z-20 grid place-items-center ${className}`}>
      <div aria-hidden="true" className="absolute left-1/2 top-1/2">
        {CONFETTI.map((piece, index) => <span key={index} className={`en-burst absolute ${piece.color} ${piece.round ? 'size-2.5 rounded-full' : 'h-3.5 w-2 rounded-xs'}`} style={{ '--x': `${piece.x}px`, '--y': `${piece.y}px`, '--spin': `${piece.spin}deg` }} />)}
      </div>
      <div className="flex items-center gap-3">
        <Lori mood="cheer" size={112} className="max-[380px]:w-22" />
        <p lang="en" className="en-pop relative whitespace-nowrap rounded-3xl rounded-bl-md bg-en-text px-5 py-3 text-[26px] font-bold leading-none tracking-[-0.03em] text-en-ink">{text}</p>
      </div>
    </div>
  );
}
