import { useEffect, useRef } from 'react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Video corto que se repite sin sonido. Solo corre cuando está a la vista; si la persona pidió menos movimiento, queda la foto. */
export default function Loop({ name, paused = false, eager = false, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    video.muted = true;
    if (paused || still()) { video.pause(); return undefined; }
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) video.play().catch(() => {}); else video.pause(); }, { threshold: 0.15 });
    watch.observe(video);
    return () => watch.disconnect();
  }, [name, paused]);
  return <video ref={ref} key={name} muted loop playsInline preload={eager ? 'auto' : 'none'} poster={`/media/matienda/${name}.webp`} src={`/media/matienda/${name}.mp4`} aria-hidden="true" tabIndex={-1} className={`block size-full object-cover ${className}`} />;
}
