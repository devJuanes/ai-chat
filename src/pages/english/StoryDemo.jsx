import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Languages, Pointer, RotateCcw, Volume2 } from 'lucide-react';
import { Lori } from './Lori';
import { playBad, playOk, playWin } from './sounds';
import { speakEnglish } from './speech';
import { CoverArt, Place, Scene, Wall } from './StoryArt';
import { Button } from './ui';

// Versión corta de «The Lost Cat», de las mini historias de la app. [palabra=significado]
const PAGES = [
  { art: 'night', en: 'Ana has a small black [cat=gato]. Its name is Moon. It [sleeps=duerme] on her bed.', es: 'Ana tiene un gato negro y pequeño. Se llama Moon. Duerme en su cama.' },
  { art: 'morning', en: 'One morning, Ana [wakes up=se despierta]. Moon is not on the [bed=cama]!', es: 'Una mañana, Ana se despierta. ¡Moon no está en la cama!' },
  { art: 'search', en: 'Ana [looks for=busca a] Moon. [Where=dónde] is the cat?', es: 'Ana busca a Moon. ¿Dónde está el gato?' },
  { art: 'family', en: 'Moon is a [mother=mamá]! Now Ana has four cats. She is very [happy=feliz].', es: '¡Moon es mamá! Ahora Ana tiene cuatro gatos. Está muy feliz.' },
];
const SEARCH = PAGES.findIndex((page) => page.art === 'search') + 1;
const END = PAGES.length + 1;
const PLACES = {
  sofa: { label: 'Buscar debajo del sofá', en: 'No! Moon is not [under=debajo de] the sofa.', es: '¡No! Moon no está debajo del sofá.' },
  door: { label: 'Buscar detrás de la puerta', en: 'No! Moon is not [behind=detrás de] the door.', es: '¡No! Moon no está detrás de la puerta.' },
  box: { label: 'Buscar en la caja', en: 'Yes! Moon is [in=en, dentro de] the box!', es: '¡Sí! ¡Moon está en la caja!', found: true },
};

/** Separa el texto en palabras y guarda dónde empieza cada una, para iluminarlas al leer. */
function split(text) {
  const words = [];
  let at = 0;
  for (const [piece] of text.matchAll(/\[[^\]]+\]|[^\s[]+|\s+/g)) {
    const key = /^\[(.+)=(.+)\]$/.exec(piece);
    const word = key ? key[1] : piece;
    words.push({ text: word, es: key?.[2], from: at, to: at + word.length });
    at += word.length;
  }
  return { words, plain: words.map((word) => word.text).join('') };
}

/** Mini libro que se lee ahí mismo: se voltean páginas y se ayuda a buscar al gato. */
export function StoryDemo() {
  const [page, setPage] = useState(0);
  const [back, setBack] = useState(false);
  const [place, setPlace] = useState('');
  const [spanish, setSpanish] = useState(false);
  const [word, setWord] = useState(null);
  const [lit, setLit] = useState(-1);
  const reading = useRef({ id: 0, timer: 0 });

  useEffect(() => {
    const current = reading.current;
    return () => { current.id += 1; clearTimeout(current.timer); };
  }, []);

  const story = page > 0 && page < END ? PAGES[page - 1] : null;
  const shown = page === SEARCH && place ? PLACES[place] : story;
  const found = Boolean(PLACES[place]?.found);
  const { words } = split(shown?.en || '');

  function quiet() {
    reading.current.id += 1;
    clearTimeout(reading.current.timer);
    setLit(-1);
  }

  /** Lee e ilumina cada palabra. Si la voz no avisa por dónde va, se calcula por el largo. */
  function read(text) {
    quiet();
    const mine = reading.current.id;
    const { words: list, plain } = split(text);
    const steps = list.filter((item) => item.text.trim() && /\w/.test(item.text));
    const guess = (index) => {
      if (reading.current.id !== mine || !steps[index]) return;
      setLit(steps[index].from);
      reading.current.timer = setTimeout(() => guess(index + 1), 150 + steps[index].text.length * 52);
    };
    reading.current.timer = setTimeout(() => guess(0), 180);
    speakEnglish(plain, { onWord: (at) => { if (reading.current.id !== mine) return; clearTimeout(reading.current.timer); setLit(at); } })
      .then(() => { if (reading.current.id === mine) quiet(); });
  }

  function go(next) {
    setBack(next < page);
    setPage(next);
    setSpanish(false);
    setWord(null);
    if (next === 0 || next === 1) setPlace('');
    if (next === END) { quiet(); playWin(); } else if (next > 0) read(next === SEARCH && place ? PLACES[place].en : PAGES[next - 1].en);
    else quiet();
  }

  function search(name) {
    if (found) return;
    setPlace(name);
    setSpanish(false);
    setWord(null);
    if (PLACES[name].found) playOk(); else playBad();
    read(PLACES[name].en);
  }

  const tool = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-2xl border-0 bg-en-ink text-en-sun outline-none hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-brand';
  const waiting = page === SEARCH && !found;
  // Avanzar nunca se bloquea: si no buscaron al gato, el cuento lo encuentra primero.
  const forward = () => (waiting ? search('box') : go(page + 1));
  return (
    <div className="@container">
      <div className="relative h-88 @min-[380px]:h-64" style={{ perspective: '1400px' }}>
        <div key={page} className="en-page absolute inset-0 origin-left overflow-hidden rounded-2xl rounded-l-md bg-en-text text-en-ink" style={{ '--en-turn': back ? '-50deg' : '50deg' }}>
          {page === 0 ? (
            <div className="flex size-full flex-col items-center justify-center gap-5 border-l-10 border-en-brand-edge bg-en-brand p-5 text-center @min-[380px]:flex-row @min-[380px]:gap-8 @min-[380px]:text-left">
              <div className="st-cover h-36 shrink-0 @min-[380px]:h-44"><CoverArt /></div>
              <div>
                <p lang="en" className="text-balance text-[32px] font-bold leading-none tracking-[-0.04em]">The Lost Cat</p>
                <p className="mb-4 mt-2 font-medium">Ayuda a Ana a encontrarlo</p>
                <Button variant="dark" icon={BookOpen} onClick={() => go(1)}>Abrir el libro</Button>
              </div>
            </div>
          ) : null}
          {story ? (
            <div className="grid size-full grid-rows-[9.5rem_1fr] @min-[380px]:grid-cols-2 @min-[380px]:grid-rows-1">
              <div className="relative overflow-hidden">
                {story.art === 'search' ? (
                  <div className="absolute inset-0 grid grid-cols-3 items-end gap-2 bg-[linear-gradient(#ffdf94_78%,#e9b65a_78%)] px-3 pb-4">
                    <div className="absolute inset-x-0 top-6 hidden h-24 justify-center @min-[380px]:flex"><Wall happy={found} /></div>
                    {Object.entries(PLACES).map(([name, { label }]) => (
                      <button key={name} type="button" aria-label={label} aria-disabled={found} onClick={() => search(name)} className={`cursor-pointer rounded-xl border-0 bg-transparent p-1 outline-none transition-opacity focus-visible:ring-3 focus-visible:ring-en-ink ${place === name && !found ? 'en-pair-bad' : ''} ${found && name !== 'box' ? 'opacity-55' : ''}`}>
                        <span className={`block ${waiting && !place ? 'st-look' : ''}`}><Place name={name} found={found && name === 'box'} /></span>
                      </button>
                    ))}
                    {waiting && !place ? <span aria-hidden="true" className="st-hand pointer-events-none absolute bottom-0 left-0 w-1/3"><Pointer size={38} className="mx-auto fill-en-text text-en-ink" /></span> : null}
                  </div>
                ) : <Scene name={story.art} />}
              </div>
              <div className="flex min-h-0 flex-col justify-between gap-2 p-4 @min-[380px]:border-l-2 @min-[380px]:border-[#dccfb6] @min-[440px]:p-5">
                {spanish ? <p className="text-[17px] leading-[1.45] @min-[300px]:text-[19px] @min-[380px]:text-[17px] @min-[440px]:text-[19px]">{shown.es}</p> : (
                  <p lang="en" className="text-[17px] leading-[1.45] @min-[300px]:text-[19px] @min-[380px]:text-[17px] @min-[440px]:text-[19px]">
                    {words.map((item, index) => {
                      // El punto que sigue a una palabra amarilla se queda pegado a ella.
                      const tail = /^[^\w\s]/.test(words[index + 1]?.text || '') ? words[index + 1].text : '';
                      if (index && words[index - 1].es && /^[^\w\s]/.test(item.text)) return null;
                      const on = lit >= item.from && lit < item.to;
                      if (!item.es) return <span key={item.from} className={`rounded-md ${on ? 'bg-en-sky' : ''}`}>{item.text}</span>;
                      return <span key={item.from} className="whitespace-nowrap"><button type="button" onClick={() => { quiet(); setWord(item); speakEnglish(item.text); }} className={`inline cursor-pointer rounded-md border-0 px-1 font-[inherit] text-[1em] font-bold leading-[1.3] text-en-ink outline-none focus-visible:ring-3 focus-visible:ring-en-ink ${on ? 'bg-en-sky' : 'bg-en-sun'}`}>{item.text}</button>{tail}</span>;
                    })}
                  </p>
                )}
                {waiting ? <p className="flex items-center gap-2 text-[15px] font-bold leading-tight"><Pointer size={22} aria-hidden="true" className="shrink-0 text-en-brand-edge" />{place ? 'Prueba en otro lugar' : 'Toca el sofá, la puerta o la caja'}</p> : null}
                <div className="flex items-center gap-2">
                  <button type="button" className={tool} aria-label="Escuchar la página" title="Escuchar" onClick={() => { setSpanish(false); read(shown.en); }}><Volume2 size={21} aria-hidden="true" /></button>
                  <button type="button" className={tool} aria-pressed={spanish} aria-label={spanish ? 'Ver en inglés' : 'Ver en español'} title={spanish ? 'Ver en inglés' : 'Ver en español'} onClick={() => setSpanish(!spanish)}><Languages size={21} aria-hidden="true" /></button>
                  <p role="status" className="min-w-0 flex-1 text-[14px] leading-tight">
                    {word ? <><b lang="en">{word.text}</b><br />{word.es}</> : waiting ? null : 'Toca una palabra amarilla'}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
          {page === END ? (
            <div className="flex size-full flex-col items-center justify-center gap-4 bg-en-ok p-5 text-center @min-[380px]:flex-row @min-[380px]:gap-7 @min-[380px]:text-left">
              <Lori mood="cheer" size={120} />
              <div>
                <p className="text-balance text-2xl font-bold leading-tight tracking-[-0.03em]">¡Leíste un cuento en inglés!</p>
                <p className="mb-4 mt-1.5 font-medium">En la app hay doce.</p>
                <Button variant="dark" icon={RotateCcw} onClick={() => go(0)}>Leer otra vez</Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Button size="md" className="w-12 !px-0" aria-label="Página anterior" disabled={page === 0} onClick={() => go(page - 1)}><ArrowLeft size={20} aria-hidden="true" /></Button>
        <span role="img" aria-label={`Página ${page + 1} de ${END + 1}`} className="flex gap-2">
          {Array.from({ length: END + 1 }, (_, n) => <span key={n} className={`h-2.5 rounded-full transition-all duration-300 ${n === page ? 'w-6 bg-en-sun' : `w-2.5 ${n < page ? 'bg-en-sun' : 'bg-en-line'}`}`} />)}
        </span>
        <Button size="md" variant={page === END ? 'outline' : 'primary'} className="w-12 !px-0" aria-label="Página siguiente" disabled={page === END} onClick={forward}><ArrowRight size={20} aria-hidden="true" className={found && page === SEARCH ? 'st-next' : ''} /></Button>
      </div>
    </div>
  );
}
