import { Children, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Leaving } from './motion';

/** Mantiene una ventana en pantalla mientras hace su salida. Dentro va una sola ventana o null. */
export function Presence({ children }) {
  const here = Boolean(children);
  const [kept, setKept] = useState(children);
  if (here && kept !== children) setKept(children);
  useEffect(() => {
    if (here) return undefined;
    const timer = setTimeout(() => setKept(null), 280);
    return () => clearTimeout(timer);
  }, [here]);
  const shown = here ? children : kept;
  return shown ? <Leaving value={!here}>{shown}</Leaving> : null;
}

/** Pasos lado a lado: al cambiar se deslizan y el alto acompaña. Los que no se ven quedan inactivos. */
export function Pager({ at, children, className }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const panel = box.current.firstElementChild.children[at];
    const fit = () => { box.current.style.height = `${panel.offsetHeight}px`; };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(panel);
    const frame = requestAnimationFrame(() => { if (box.current) box.current.dataset.ready = ''; });
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [at]);
  return (
    <div ref={box} className={`ti-pager ${className || ''}`}>
      <div className="ti-track" style={{ transform: `translateX(-${at * 100}%)` }}>
        {Children.map(children, (child, index) => <div inert={index !== at}>{child}</div>)}
      </div>
    </div>
  );
}
