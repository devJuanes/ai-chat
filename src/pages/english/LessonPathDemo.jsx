import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lock, Star } from 'lucide-react';
import { useOnScreen } from './useOnScreen';

// Lecciones reales de A1, con las estrellas que gana cada una en la muestra.
const LESSONS = [
  ['Saludos', 3], ['Países y origen', 2], ['Números y edad', 3], ['Familia', 3], ['Profesiones', 2],
  ['Colores y objetos', 3], ['Rutina diaria', 3], ['La hora y los días', 2], ['Mi casa', 3], ['En la ciudad', 3],
];
const STEP = 84;
const ZIGZAG = [0, 34, 52, 26];

/** Ruta de muestra: la lección actual se completa, gana estrellas y el camino sube. */
export function LessonPathDemo() {
  const box = useRef(null);
  const visible = useOnScreen(box);
  const [{ current, done }, setState] = useState({ current: 3, done: false });

  useEffect(() => {
    if (!visible) return undefined;
    const timer = setTimeout(() => setState((s) => (s.done ? { current: s.current + 1, done: false } : { ...s, done: true })), done ? 1500 : 1700);
    return () => clearTimeout(timer);
  }, [visible, current, done]);

  const first = Math.max(0, current - 4);
  return (
    <div ref={box} aria-hidden="true" className="@container relative h-84 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_80%,transparent)] md:h-auto md:min-h-84 md:flex-1">
      <div className="absolute inset-x-0 top-1/2 mx-auto [--zig:0.3] @min-[270px]:w-66 @min-[270px]:[--zig:1]">
        {Array.from({ length: current + 5 - first }, (_, i) => first + i).map((n) => {
          const [name, stars] = LESSONS[n % LESSONS.length];
          const passed = n < current || (n === current && done);
          const now = n === current && !done;
          return (
            <div key={n} className="absolute left-0 top-0 flex items-center gap-3 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: `translate(calc(6px + ${ZIGZAG[n % 4]}px * var(--zig)), ${(n - current) * STEP - 30}px)` }}>
              <span className="relative grid size-14 shrink-0 place-items-center">
                {now ? <span className="en-path-ring absolute -inset-1.5 rounded-full border-4 border-en-brand" /> : null}
                <span className={`grid size-full place-items-center rounded-full shadow-[0_5px_0_rgb(0_0_0/.3)] transition-colors duration-300 ${passed ? 'bg-en-ok text-en-ink' : now ? 'bg-en-brand text-en-ink' : 'bg-en-raised text-en-soft'}`}>
                  {passed ? <Check size={26} strokeWidth={3} /> : now ? <ArrowRight size={26} strokeWidth={3} /> : <Lock size={20} />}
                </span>
              </span>
              <span className="grid gap-1">
                <span className={`hidden whitespace-nowrap font-bold leading-tight transition-colors @min-[220px]:block ${passed || now ? 'text-en-text' : 'text-en-soft'}`}>{name}</span>
                <span className="flex">
                  {[1, 2, 3].map((s) => {
                    const won = passed && s <= stars;
                    return <Star key={s} size={18} className={won ? `fill-en-sun text-en-sun ${n === current ? 'en-path-star' : ''}` : 'text-en-line'} style={won ? { animationDelay: `${s * 0.16}s` } : undefined} />;
                  })}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
