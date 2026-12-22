import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { shuffle } from '../../core/englishRoute';
import { playBad, playOk, playTap } from './sounds';
import { speakEnglish } from './speech';
import { Option } from './ui';

const other = (side) => (side === 'en' ? 'es' : 'en');

/**
 * Tablero de parejas: se tocan dos fichas o se arrastra una línea entre ellas.
 * La línea queda verde al acertar y roja un momento al fallar.
 */
export function PairsBoard({ pairs, onSolved, onDone }) {
  const [right] = useState(() => {
    // Evita que una pareja quede ya alineada en todas las filas.
    const mixed = shuffle(pairs);
    return mixed.every((pair, index) => pair.en === pairs[index].en) ? [...mixed.slice(1), mixed[0]] : mixed;
  });
  const [solved, setSolved] = useState([]);
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [drag, setDrag] = useState(null);
  const [lines, setLines] = useState([]);
  const board = useRef(null);
  const failed = useRef(new Set());
  const dragged = useRef(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const anchor = useCallback((side, en) => {
    const box = board.current.getBoundingClientRect();
    const chip = [...board.current.querySelectorAll(`[data-side="${side}"]`)].find((node) => node.dataset.pair === en).getBoundingClientRect();
    return [(side === 'en' ? chip.right : chip.left) - box.left, chip.top + chip.height / 2 - box.top];
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const next = solved.map((en) => ({ key: en, from: anchor('en', en), to: anchor('es', en), tone: 'ok' }));
      if (wrong) next.push({ key: 'wrong', from: anchor('en', wrong.en), to: anchor('es', wrong.es), tone: 'bad' });
      setLines(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board.current);
    return () => observer.disconnect();
  }, [solved, wrong, anchor]);

  const join = (a, b) => {
    const ends = { [a.side]: a.pair, [b.side]: b.pair };
    setPicked(null);
    if (ends.en !== ends.es) {
      failed.current.add(ends.en).add(ends.es);
      playBad();
      setWrong(ends);
      timer.current = window.setTimeout(() => setWrong(null), 650);
      return;
    }
    playOk();
    const next = [...solved, ends.en];
    setSolved(next);
    onSolved?.(ends.en);
    if (next.length === pairs.length) timer.current = window.setTimeout(() => onDone([...failed.current]), 750);
  };

  const tap = (side, pair) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (wrong || solved.includes(pair)) return;
    if (side === 'en') speakEnglish(pair);
    else playTap();
    if (picked && picked.side !== side) join(picked, { side, pair });
    else setPicked({ side, pair });
  };

  const dragEvents = (side, pair) => ({
    onPointerDown: (event) => {
      dragged.current = false;
      if (wrong || solved.includes(pair) || event.button > 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag({ side, pair, x: event.clientX, y: event.clientY, live: false });
    },
    onPointerMove: (event) => {
      if (!drag) return;
      const live = drag.live || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 12;
      if (!live) return;
      const box = board.current.getBoundingClientRect();
      setDrag({ ...drag, live, from: anchor(side, pair), to: [event.clientX - box.left, event.clientY - box.top] });
    },
    onPointerUp: (event) => {
      if (drag?.live) {
        dragged.current = true;
        // El clic que sigue al arrastre se ignora; si no llega, se limpia solo.
        window.setTimeout(() => { dragged.current = false; }, 0);
        const chip = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pair]');
        if (chip && chip.dataset.side === other(side) && !solved.includes(chip.dataset.pair)) {
          join({ side, pair }, { side: chip.dataset.side, pair: chip.dataset.pair });
        }
      }
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
  });

  const curve = ([x0, y0], [x1, y1]) => {
    const bend = (x1 - x0) / 2;
    return `M ${x0} ${y0} C ${x0 + bend} ${y0}, ${x1 - bend} ${y1}, ${x1} ${y1}`;
  };
  const column = (side, list) => (
    <div className="grid min-w-0 content-start gap-3">
      {list.map((pair) => {
        const done = solved.includes(pair.en);
        const bad = wrong?.[side] === pair.en;
        return (
          <Option
            key={pair.en}
            data-side={side}
            data-pair={pair.en}
            lang={side === 'en' ? 'en' : undefined}
            aria-disabled={done}
            state={done ? 'ok' : bad ? 'bad' : (picked?.side === side && picked.pair === pair.en) || (drag?.live && drag.side === side && drag.pair === pair.en) ? 'picked' : 'idle'}
            icon={false}
            className={`min-h-16 touch-none select-none max-sm:px-3 ${bad ? 'en-shake' : ''}`}
            onClick={() => tap(side, pair.en)}
            {...dragEvents(side, pair.en)}
          >{pair[side]}</Option>
        );
      })}
    </div>
  );

  return (
    <div ref={board} className="relative grid grid-cols-2 gap-12 sm:gap-24">
      {column('en', pairs)}
      {column('es', right)}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round">
        {lines.map((line) => (
          <g key={line.key} className={line.tone === 'ok' ? 'text-en-ok' : 'text-en-bad'}>
            <path d={curve(line.from, line.to)} pathLength="1" stroke="currentColor" strokeWidth="6" className="en-draw" />
            {[line.from, line.to].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="7" fill="currentColor" className="en-pop" style={{ transformOrigin: `${x}px ${y}px` }} />)}
          </g>
        ))}
        {drag?.live && drag.to ? <path d={curve(drag.from, drag.to)} stroke="var(--color-en-sun)" strokeWidth="6" strokeDasharray="2 12" /> : null}
      </svg>
    </div>
  );
}
