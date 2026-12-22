import { useEffect } from 'react';
import { Star } from 'lucide-react';
import { Confetti, Lori } from './Lori';
import { playSoft, playStar, playWin } from './sounds';

/** Estrellas ganadas. size en px; `animated` las hace aparecer una por una. */
export function Stars({ value, size = 20, animated = false, className = '' }) {
  return (
    <span role="img" aria-label={`${value} de 3 estrellas`} className={`inline-flex items-end justify-center gap-[0.15em] ${className}`}>
      {[0, 1, 2].map((index) => (
        <Star
          key={index}
          aria-hidden="true"
          size={index === 1 && animated ? size * 1.25 : size}
          strokeWidth={2.25}
          className={`${index < value ? 'fill-en-sun text-en-sun-edge' : 'fill-en-raised text-en-line'} ${animated && index < value ? 'en-pop' : ''}`}
          style={animated ? { animationDelay: `${450 + index * 330}ms` } : undefined}
        />
      ))}
    </span>
  );
}

/** Cierre con Lori, estrellas, música y confeti. Lo usan lecciones, historias y niños. */
export function Celebration({ stars, title, message, children }) {
  const won = stars > 0;
  useEffect(() => {
    if (!won) {
      playSoft();
      return undefined;
    }
    playWin();
    const timers = Array.from({ length: stars }, (_, index) => window.setTimeout(() => playStar(index), 620 + index * 330));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [won, stars]);
  return (
    <div className="m-auto w-full py-6 text-center">
      {won ? <Confetti /> : null}
      <Lori mood={won ? 'cheer' : 'sad'} size={150} className="mx-auto" />
      {won ? <div className="mt-5"><Stars value={stars} size={52} animated /></div> : null}
      <h2 className="mt-4 text-[34px] font-bold leading-tight tracking-[-0.02em] sm:text-4xl">{title}</h2>
      {message ? <p className="mx-auto mt-2 max-w-md text-lg text-en-soft">{message}</p> : null}
      {children}
    </div>
  );
}
