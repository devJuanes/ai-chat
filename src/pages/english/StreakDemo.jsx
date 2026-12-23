import { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { useOnScreen } from './useOnScreen';

const WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const STEP_MS = 750;
const FULL_MS = 2600;
const EMPTY_MS = 900;

/** La semana se enciende día por día y vuelve a empezar. Sin movimiento, queda completa. */
export function StreakDemo({ className }) {
  const ref = useRef(null);
  const live = useOnScreen(ref);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [lit, setLit] = useState(0);
  const days = still ? WEEK.length : lit;

  useEffect(() => {
    if (!live) return undefined;
    const wait = lit === WEEK.length ? FULL_MS : lit === 0 ? EMPTY_MS : STEP_MS;
    const timer = setTimeout(() => setLit(lit === WEEK.length ? 0 : lit + 1), wait);
    return () => clearTimeout(timer);
  }, [live, lit]);

  return (
    <article ref={ref} className={`bg-en-brand text-en-ink ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="m-0 text-2xl font-bold">Tu racha</h3>
          <p className="mt-2 text-[17px] leading-snug">Practica cada día y mantén el fuego encendido.</p>
        </div>
        <p aria-hidden="true" className="flex shrink-0 items-center gap-1 rounded-2xl bg-en-ink px-3 py-2 text-2xl font-bold tabular-nums text-en-sun">
          <Flame size={26} className={days ? 'fill-en-brand text-en-sun' : 'text-en-line'} />
          <span key={days} className="en-pop inline-block min-w-[1ch] text-center">{days}</span>
        </p>
      </div>
      <div className="mt-7 grid grid-cols-7 gap-1.5 text-center font-bold sm:gap-2" aria-hidden="true">
        {WEEK.map((day, index) => {
          const on = index < days;
          return (
            <span key={day} className="grid justify-items-center gap-1.5">
              <span className={`relative grid aspect-square w-full max-w-14 place-items-center rounded-xl transition-colors duration-300 sm:rounded-2xl ${on ? 'bg-en-ink' : 'bg-en-ink/20'}`}>
                {on ? (
                  <span className="en-ignite grid size-[78%] place-items-center">
                    <span className="en-flame grid size-full place-items-center" style={{ animationDelay: `${index * -130}ms` }}>
                      <Flame className="col-start-1 row-start-1 size-full fill-en-brand text-en-brand" strokeWidth={1.5} />
                      <Flame className="col-start-1 row-start-1 mt-[34%] size-[52%] fill-en-sun text-en-sun" strokeWidth={1.5} />
                    </span>
                  </span>
                ) : null}
              </span>
              {day}
            </span>
          );
        })}
      </div>
    </article>
  );
}
