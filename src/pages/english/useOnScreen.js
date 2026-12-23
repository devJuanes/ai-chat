import { useEffect, useState } from 'react';

/** true mientras el elemento se ve; siempre false si la persona pidió menos movimiento. */
export function useOnScreen(ref) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const watcher = new IntersectionObserver((entries) => setVisible(entries.at(-1).isIntersecting), { threshold: 0.2 });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [ref]);
  return visible;
}
