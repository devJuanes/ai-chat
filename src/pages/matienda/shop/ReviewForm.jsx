import { useState } from 'react';
import { Check, Star } from 'lucide-react';
import { shopApi } from '../api';
import { Button, Field, Notice } from '../ui';

const WORDS = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'];

/** Calificar un producto o la tienda, según `path`. La nota se guarda al tocar la estrella; el comentario es aparte y opcional. */
export default function ReviewForm({ path, order, rating: first = 0, title, onRate, onDone }) {
  const [rating, setRating] = useState(first);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function rate(value) {
    const old = rating;
    setRating(value);
    setError('');
    try { onRate?.(value, await shopApi(path, { method: 'POST', body: { rating: value, order } })); setSaved(true); } catch (err) { setRating(old); setError(err.message); }
  }
  async function send(event) {
    event.preventDefault();
    if (!comment.trim()) { onDone(); return; }
    setBusy(true);
    setError('');
    try { onRate?.(rating, await shopApi(path, { method: 'POST', body: { rating, order, comment } })); onDone(); } catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <form onSubmit={send} className="flex flex-col items-center gap-4 text-center">
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="w-full p-0 text-center text-[18px] font-semibold">{title}</legend>
        <div className="mt-3 flex justify-center">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-pressed={rating === n} aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`} onClick={() => rate(n)} className="ti-press grid size-13 cursor-pointer place-items-center rounded-[14px] border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-ti-ink"><Star key={n <= rating} size={42} strokeWidth={1.6} aria-hidden="true" className={n <= rating ? 'ti-pop-in fill-[#f5b62e] text-[#f5b62e]' : 'fill-[#ececf0] text-[#d2d2da]'} /></button>)}</div>
        <p aria-live="polite" className="m-0 mt-1.5 flex min-h-6 items-center justify-center gap-1.5 text-[16px] font-semibold">{WORDS[rating] || <span className="font-normal text-ti-dim">Toca una estrella</span>}{saved ? <span className="ti-pop-in inline-flex items-center gap-1 text-ti-ok"><Check size={17} strokeWidth={3} aria-hidden="true" />Guardado</span> : null}</p>
      </fieldset>
      {error ? <div className="w-full"><Notice>{error}</Notice></div> : null}
      {rating ? <div className="ti-rise flex w-full flex-col gap-3 text-left"><Field area label="¿Quieres contar algo más?" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Opcional" maxLength={600} /><Button type="submit" variant="dark" size="lg" busy={busy} className="w-full">{comment.trim() ? 'Publicar comentario' : 'Listo'}</Button></div> : null}
    </form>
  );
}
