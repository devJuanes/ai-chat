import { useEffect, useRef, useState } from 'react';
import { Lori } from './Lori';
import { useOnScreen } from './useOnScreen';

const HEIGHT = 380;
const STEP = 120; // cuánto hay que deslizar para pasar de una opción a otra
const ANGLE = 41; // grados entre opciones sobre el borde de la rueda
const RADIUS = 184;
const CENTER = -48; // el centro queda por fuera de la pantalla: solo se ve media rueda

/** Lugar de una opción según qué tan lejos está de la activa. */
function spot(distance) {
  const angle = (distance * ANGLE * Math.PI) / 180;
  const away = Math.min(1, Math.abs(distance));
  return {
    transform: `translate(${CENTER + Math.cos(angle) * RADIUS - 28}px, ${HEIGHT / 2 + Math.sin(angle) * RADIUS - 28}px) scale(${1.1 - away * 0.22})`,
    opacity: Math.max(0, Math.min(1, 1.75 - Math.abs(distance))),
  };
}

/** Media rueda pegada al borde izquierdo: al deslizar sobre ella, las opciones ruedan por el borde. */
export function LessonWheel({ steps, open, onOpen }) {
  const scroller = useRef(null);
  const rim = useRef(null);
  const nodes = useRef(new Map());
  const visible = useOnScreen(scroller);
  const [moved, setMoved] = useState(false);
  const active = steps.findIndex((step) => step.id === open);
  // Antes de la primera y después de la última se repiten opciones, para que la rueda se vea llena.
  const slots = Array.from({ length: steps.length + 4 }, (_, i) => i - 2);

  function place(position) {
    nodes.current.forEach((node, slot) => Object.assign(node.style, spot(slot - position)));
    if (rim.current) rim.current.style.transform = `rotate(${-position * ANGLE}deg)`;
  }

  // Al aparecer se mueve un poco sola, para mostrar que gira.
  useEffect(() => {
    if (!visible || moved) return undefined;
    let frame = 0;
    const start = performance.now() + 500;
    const swing = (now) => {
      const time = Math.max(0, now - start) % 3200;
      place(time < 1100 ? Math.sin((time / 1100) * Math.PI) * 0.34 : 0);
      frame = requestAnimationFrame(swing);
    };
    frame = requestAnimationFrame(swing);
    return () => cancelAnimationFrame(frame);
  }, [visible, moved]);

  function scrolled(event) {
    const position = event.currentTarget.scrollTop / STEP;
    if (position > 0.02) setMoved(true);
    place(position);
    const next = steps[Math.max(0, Math.min(steps.length - 1, Math.round(position)))];
    if (next.id !== open) onOpen(next.id);
  }

  function turnTo(index) {
    setMoved(true);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.current.scrollTo({ top: index * STEP, behavior: calm ? 'auto' : 'smooth' });
  }

  return (
    <div ref={scroller} onScroll={scrolled} className="en-wheel relative snap-y snap-mandatory overflow-y-auto overflow-x-hidden" style={{ height: HEIGHT }}>
      <div className="sticky top-0 overflow-hidden" style={{ height: HEIGHT }}>
        <svg aria-hidden="true" width="260" height={HEIGHT} className="pointer-events-none absolute inset-0 overflow-visible">
          <circle cx={CENTER} cy={HEIGHT / 2} r={RADIUS} fill="var(--color-en-surface)" />
          <g ref={rim} style={{ transformOrigin: `${CENTER}px ${HEIGHT / 2}px` }}>
            <circle cx={CENTER} cy={HEIGHT / 2} r={RADIUS} fill="none" stroke="var(--color-en-line)" strokeWidth="5" />
            <circle cx={CENTER} cy={HEIGHT / 2} r={RADIUS - 46} fill="none" stroke="var(--color-en-line)" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 24" />
          </g>
        </svg>
        <div className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2"><Lori mood={['happy', 'think', 'talk', 'cheer'][active]} size={72} /></div>
        {slots.map((slot) => {
          const index = (slot + steps.length) % steps.length;
          const { icon: Icon, name, text, short } = steps[index];
          const real = slot >= 0 && slot < steps.length;
          const on = slot === active;
          const Tag = real ? 'button' : 'div';
          return (
            <Tag
              key={slot}
              ref={(node) => { if (node) nodes.current.set(slot, node); else nodes.current.delete(slot); }}
              {...(real ? { type: 'button', 'aria-pressed': on, onClick: () => turnTo(slot) } : { 'aria-hidden': true })}
              style={spot(slot)}
              className={`group absolute left-0 top-0 flex h-14 origin-[28px_50%] items-center gap-3.5 border-0 bg-transparent p-0 text-left font-[inherit] text-en-text outline-none ${real ? 'cursor-pointer' : 'pointer-events-none'}`}
            >
              <span className={`grid size-14 shrink-0 place-items-center rounded-full ring-6 ring-en-bg transition-colors duration-200 group-focus-visible:ring-en-text ${on ? 'bg-en-sun text-en-ink' : 'bg-en-raised text-en-sun'}`}><Icon size={25} aria-hidden="true" /></span>
              <span className="w-[min(calc(100vw-202px),190px)] md:w-[170px]">
                <span className={`block text-[19px] font-bold leading-tight transition-colors ${on ? 'text-en-sun' : ''}`}>{name}</span>
                <span className={`absolute mt-0.5 block w-[inherit] text-[14px] leading-snug text-en-soft transition-opacity duration-200 ${on ? '' : 'opacity-0'}`}>{short || text}</span>
              </span>
            </Tag>
          );
        })}
      </div>
      <div aria-hidden="true" style={{ height: STEP * (steps.length - 1) }} />
      {steps.map((step, index) => <span key={step.id} aria-hidden="true" className="absolute left-0 h-px w-px snap-start" style={{ top: index * STEP }} />)}
    </div>
  );
}
