import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Volume2, X } from 'lucide-react';
import { shuffle } from '../../core/englishRoute';
import { ENGLISH_REPASO } from '../../lib/englishPaths';
import { Celebration } from './Celebration';
import { englishApi } from './englishApi';
import { playBad, playOk } from './sounds';
import { speakEnglish } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Notice, Option, SpeakButton } from './ui';

/* Cada reto se convierte en preguntas iguales: qué se muestra, opciones y explicación. */
const BUILD = {
  ear: (item) => {
    const first = Math.random() < 0.5;
    const word = first ? item.a : item.b;
    return { ask: '¿Cuál oyes?', say: word, answer: word, options: [item.a, item.b], notes: { [item.a]: item.aEs, [item.b]: item.bEs }, why: item.tip, review: [word, first ? item.aEs : item.bEs] };
  },
  verbs: (item, list) => {
    const others = shuffle(list.filter((other) => other.past !== item.past)).slice(0, 1).map((other) => other.past);
    // El error típico: ponerle -ed a un verbo irregular.
    const fake = item.base === 'wake up' ? 'waked up' : `${item.base}${item.base.endsWith('e') ? 'd' : 'ed'}`;
    return { ask: `¿Cómo es “${item.base}” en pasado?`, sub: item.es, answer: item.past, options: shuffle([item.past, fake, ...others]), after: item.ex, why: `${item.base}, ${item.past}: ${item.es}.`, review: [`${item.base} – ${item.past}`, item.es], sayAfter: item.ex };
  },
  errors: (item) => ({ ask: '¿Cuál está bien dicha?', answer: item.right, options: shuffle([item.right, item.wrong]), why: item.why, review: [item.right, item.why], sayAfter: item.right }),
};

export function DrillRound({ drill, onAgain }) {
  const { token, setData } = useEnglishProgress();
  const [cards] = useState(() => shuffle(drill.items).slice(0, drill.round).map((item) => BUILD[drill.id](item, drill.items)));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [missed, setMissed] = useState([]);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState('');
  const next = useRef(null);
  const card = cards[index];
  const right = cards.length - missed.length;
  const stars = !missed.length ? 3 : right / cards.length >= 0.7 ? 2 : 1;
  useEffect(() => { if (card.say) speakEnglish(card.say); }, [card]);
  useEffect(() => { if (picked) next.current?.focus(); }, [picked]);

  const save = useCallback(async () => {
    setError('');
    try {
      setData(await englishApi(token, '/extra', { method: 'POST', body: { kind: 'drill', id: drill.id, stars } }));
    } catch (err) {
      setError(err.message);
    }
  }, [drill.id, setData, stars, token]);

  const choose = (value) => {
    if (picked) return;
    setPicked(value);
    const ok = value === card.answer;
    (ok ? playOk : playBad)();
    if (!ok) setMissed([...missed, card]);
    if (card.sayAfter) window.setTimeout(() => speakEnglish(card.sayAfter), 350);
  };
  const go = () => {
    if (index + 1 === cards.length) { setEnded(true); save(); return; }
    setPicked(null);
    setIndex(index + 1);
  };

  return (
    <div className="mx-auto w-full max-w-xl pb-8">
      <div className="mb-6 flex items-center gap-3">
        <Button to={ENGLISH_REPASO} variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Salir del reto"><X size={24} aria-hidden="true" /></Button>
        <Bar value={((ended ? cards.length : index) / cards.length) * 100} label="Avance del reto" className="flex-1" />
        <span className="w-12 text-right tabular-nums text-en-soft">{ended ? cards.length : index}/{cards.length}</span>
      </div>
      {ended ? (
        <Celebration stars={stars} title={missed.length ? 'Reto terminado' : '¡Reto perfecto!'} message={`Acertaste ${right} de ${cards.length}.`}>
          {missed.length ? <ul className="mt-6 grid gap-3 rounded-3xl bg-en-surface p-5 text-left">{missed.map((item, at) => <li key={at} className="flex items-center gap-3.5"><SpeakButton text={item.sayAfter || item.review[0]} /><span><b lang="en" className="block">{item.review[0]}</b><span className="text-en-soft">{item.review[1]}</span></span></li>)}</ul> : null}
          {error ? <div className="mt-6"><Notice action={<Button size="sm" onClick={save}>Guardar otra vez</Button>}>{error}</Notice></div> : null}
          <div className="mt-8 grid gap-3 sm:grid-cols-2"><Button variant="primary" size="lg" icon={RotateCcw} onClick={onAgain}>Otra ronda</Button><Button to={ENGLISH_REPASO} size="lg">Cambiar de reto</Button></div>
        </Celebration>
      ) : (
        <>
          <h1 className="text-center text-[26px] font-bold leading-snug tracking-[-0.01em]">{card.ask}</h1>
          {card.sub ? <p className="mt-1 text-center text-lg text-en-soft">{card.sub}</p> : null}
          {card.say ? (
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={() => speakEnglish(card.say)} aria-label="Escuchar otra vez" className="grid size-28 place-items-center rounded-[36px] bg-en-sun text-en-ink shadow-[0_8px_0_var(--color-en-sun-edge)] outline-none focus-visible:ring-4 focus-visible:ring-en-text active:translate-y-2 active:shadow-none"><Volume2 size={50} aria-hidden="true" /></button>
              <Button size="lg" className="self-end" onClick={() => speakEnglish(card.say, { slow: true })}>Despacio</Button>
            </div>
          ) : null}
          <div className={`mt-8 grid gap-3 ${card.say ? 'grid-cols-2' : ''}`}>
            {card.options.map((value) => (
              <Option key={value} lang="en" className="text-lg" disabled={Boolean(picked)} state={!picked ? 'idle' : value === card.answer ? 'ok' : value === picked ? 'bad' : 'idle'} onClick={() => choose(value)}><b>{value}</b>{card.notes ? <span lang="es" className="block text-[15px] opacity-80">{card.notes[value]}</span> : null}</Option>
            ))}
          </div>
          <div role="status" className="mt-5 min-h-16">
            {picked ? <div className={`en-rise rounded-2xl p-4 ${picked === card.answer ? 'bg-en-ok-tint' : 'bg-en-bad-tint'}`}><b className={picked === card.answer ? 'text-en-ok' : 'text-en-bad'}>{picked === card.answer ? '¡Bien!' : 'Mira la diferencia'}</b><p>{card.why}</p>{card.after ? <p lang="en" className="mt-1 font-bold">{card.after}</p> : null}</div> : null}
          </div>
          {picked ? <button ref={next} type="button" onClick={go} className="mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-en-sun font-bold text-en-ink shadow-[0_4px_0_var(--color-en-sun-edge)] outline-none hover:bg-[#ffc83d] focus-visible:ring-3 focus-visible:ring-en-text active:translate-y-1 active:shadow-none">{index + 1 === cards.length ? 'Ver resultado' : 'Seguir'}<ArrowRight size={19} aria-hidden="true" /></button> : null}
        </>
      )}
    </div>
  );
}
