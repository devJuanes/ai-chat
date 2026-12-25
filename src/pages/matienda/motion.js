import { createContext, useContext, useLayoutEffect, useRef, useSyncExternalStore } from 'react';

/** Dice si la ventana que nos contiene ya va de salida. */
export const Leaving = createContext(false);
export const useLeaving = () => useContext(Leaving);

/** Mide la opción elegida (data-on) y le pasa su lugar a .ti-slider por variables de CSS. */
export function useSlider(active) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const measure = () => {
      const on = box.querySelector('[data-on="true"]');
      box.style.setProperty('--x', `${on?.offsetLeft || 0}px`);
      box.style.setProperty('--w', `${on?.offsetWidth || 0}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    for (const item of box.children) watch.observe(item);
    const frame = requestAnimationFrame(() => { box.dataset.ready = ''; });
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [active]);
  return ref;
}

/** En celular, deslizar hacia abajo desde la parte de arriba cierra la ventana. Mueve el panel que contiene el agarre. */
export function useDragDown(close) {
  const start = useRef(null);
  const end = (event) => {
    if (!start.current) return;
    const { y, panel } = start.current;
    start.current = null;
    const far = event.clientY - y > 90;
    panel.style.transition = '';
    if (far && event.type === 'pointerup') { close(); setTimeout(() => { panel.style.transform = ''; }, 340); } else panel.style.transform = '';
  };
  return {
    onPointerDown: (event) => {
      if (window.innerWidth >= 768 || event.target.closest('button')) return;
      start.current = { y: event.clientY, panel: event.currentTarget.parentElement };
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current.panel.style.transition = 'none';
    },
    onPointerMove: (event) => { if (start.current) start.current.panel.style.transform = `translateY(${Math.max(0, event.clientY - start.current.y)}px)`; },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

/** Dice si la pantalla mide al menos `px` de ancho. */
export function useWide(px = 1024) {
  const query = `(min-width: ${px}px)`;
  return useSyncExternalStore((tell) => { const media = window.matchMedia(query); media.addEventListener('change', tell); return () => media.removeEventListener('change', tell); }, () => window.matchMedia(query).matches);
}
