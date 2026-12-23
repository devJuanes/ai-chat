import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, Volume2, X } from 'lucide-react';
import { COUNTABLE, KIDS_GAMES, KIDS_TOPICS, LETTERS, SONGS, kidsActivityById } from '../../core/englishKids';
import { shuffle } from '../../core/englishRoute';
import { ENGLISH_NINOS } from '../../lib/englishPaths';
import { Art } from './Art';
import { preloadArt } from './preloadArt';
import { Celebration, Stars } from './Celebration';
import { Friend } from './Friends';
import { friendName } from './friendsData';
import { KIDS_GAME_VIEWS } from './KidsGames';
import { Lori } from './Lori';
import { playBad, playOk } from './sounds';
import { canListen, speakEnglish } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { useMic } from './useMic';
import { englishApi, similarSpeech } from './englishApi';
import { Bar, Button, MicButton, Notice, Spinner } from './ui';

const TONE = { sun: 'bg-en-sun', brand: 'bg-en-brand', ok: 'bg-en-ok', sky: 'bg-en-sky' };
const kids = { role: 'kids' };
const PRAISE = ['Great!', 'Good job!', 'Yes!', 'Amazing!'];

export function EnglishKids() {
  const { data, error } = useEnglishProgress();
  if (!data) return error ? null : <Spinner label="Cargando juegos" />;
  return (
    <>
      <header className="mb-7 flex items-center gap-4">
        <Lori mood="wave" size={112} />
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">Lori para niños</h1>
          <p className="mt-1.5 max-w-xl text-en-soft">Primero oyen, luego reconocen, después lo dicen. No hace falta saber leer.</p>
        </div>
      </header>
      <ul aria-label="La pandilla" className="mb-7 flex gap-4 overflow-x-auto pb-2">
        {['coco', 'luna', 'max', 'pipo', 'mia', 'teo'].map((id, index) => (
          <li key={id} className="shrink-0 text-center"><button type="button" onClick={() => speakEnglish(`Hi! I am ${friendName(id)}!`, kids)} aria-label={`Saludar a ${friendName(id)}`} className="rounded-3xl outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-90"><Friend id={id} size={76} mood={index % 2 ? 'happy' : 'wave'} /></button><b className="mt-1 block">{friendName(id)}</b></li>
        ))}
      </ul>
      <Cards title="Juega y aprende" list={KIDS_GAMES} done={data.kids} grid="sm:grid-cols-4" />
      <Cards title="Palabras" list={KIDS_TOPICS} done={data.kids} />
      <Album done={data.kids || {}} />
    </>
  );
}

function Cards({ title, list, done, grid = 'sm:grid-cols-3 lg:grid-cols-4' }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <div className={`grid grid-cols-2 gap-3 sm:gap-5 ${grid}`}>
        {list.map((topic) => (
          <Link key={topic.id} to={`${ENGLISH_NINOS}/${topic.id}`} className={`flex min-h-44 flex-col items-center justify-center rounded-[32px] p-4 text-center text-en-ink no-underline outline-none transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-en-text active:scale-95 ${TONE[topic.color]}`}>
            <Art name={topic.cover} className={topic.cover.includes(' ') ? 'text-[40px] sm:text-[52px]' : 'text-[64px] sm:text-[80px]'} />
            <b className="mt-3 text-xl font-bold leading-tight">{topic.title}</b>
            <span className="mt-1.5 min-h-7">{done?.[topic.id] ? <Stars value={done[topic.id]} size={24} /> : <span lang="en" className="font-medium">{topic.en}</span>}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Álbum: cada tema terminado regala sus ocho pegatinas, que se pueden tocar para repasar. */
function Album({ done }) {
  const won = KIDS_TOPICS.filter((topic) => done[topic.id]).flatMap((topic) => topic.items);
  const [last, setLast] = useState(null);
  return (
    <section className="rounded-[32px] bg-en-surface p-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-xl font-bold">Mi álbum</h2><span className="tabular-nums text-en-soft">{won.length} de {KIDS_TOPICS.length * 8} pegatinas</span></div>
      {won.length ? (
        <>
          <p role="status" className="mt-2 min-h-7 text-lg">{last ? <><b lang="en" className="text-en-sun">{last.en}</b> {last.es}</> : 'Toca una pegatina para oírla.'}</p>
          <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2.5">
            {won.map((item) => <button key={`${item.en}-${item.art}`} type="button" aria-label={item.en} onClick={() => { setLast(item); speakEnglish(item.en, kids); }} className={`grid aspect-square place-items-center rounded-2xl text-4xl outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-90 ${last === item ? 'bg-en-sun' : 'bg-en-raised'}`}><Art name={item.art} /></button>)}
          </div>
        </>
      ) : <p className="mt-2 text-en-soft">Termina un tema de palabras y gana sus 8 pegatinas.</p>}
    </section>
  );
}

const GAME_ART = {
  abc: LETTERS.map((item) => item.art),
  count: COUNTABLE.map((item) => item.art),
  says: KIDS_TOPICS.flatMap((topic) => topic.items.map((item) => item.art)),
  songs: SONGS.flatMap((song) => song.lines.map(([art]) => art)),
};

export function EnglishKidsTopic() {
  const { topicId } = useParams();
  const [round, setRound] = useState(0);
  const topic = kidsActivityById(topicId);
  useEffect(() => { preloadArt(topic?.items?.map((item) => item.art) || GAME_ART[topicId] || []); }, [topic, topicId]);
  if (!topic) return <div className="m-auto text-center"><h1 className="text-2xl font-bold">Este juego no existe</h1><Button to={ENGLISH_NINOS} variant="primary" className="mt-5">Ver los juegos</Button></div>;
  return <Play key={`${topicId}-${round}`} topic={topic} onAgain={() => setRound(round + 1)} />;
}

/** Tres momentos: tocar para oír, encontrar lo que suena y memoria de dibujos. */
function Play({ topic, onAgain }) {
  const { token, setData } = useEnglishProgress();
  const [stage, setStage] = useState('explore');
  const [progress, setProgress] = useState(0);
  const missed = useRef(0);
  const [stars, setStars] = useState(0);
  const [error, setError] = useState('');

  const save = async (value) => {
    setError('');
    try {
      setData(await englishApi(token, '/extra', { method: 'POST', body: { kind: 'kids', id: topic.id, stars: value } }));
    } catch (err) {
      setError(err.message);
    }
  };
  const Game = KIDS_GAME_VIEWS[topic.id];
  const finish = (errors = 0) => {
    const total = missed.current + errors;
    const value = total <= 2 ? 3 : total <= 6 ? 2 : 1;
    setStars(value);
    setStage('end');
    setProgress(100);
    save(value);
  };
  const advance = (next, percent) => (errors = 0) => {
    missed.current += errors;
    setProgress(percent);
    setStage(next);
  };

  return (
    <div className="flex flex-1 flex-col pb-6">
      <div className="mb-5 flex items-center gap-3">
        <Button to={ENGLISH_NINOS} variant="ghost" className="-ml-2 !size-14 !px-0" aria-label="Salir del juego"><X size={32} aria-hidden="true" /></Button>
        <Bar value={progress} label="Avance del juego" className="!h-5 flex-1" />
      </div>
      <h1 className="sr-only">{topic.title}</h1>
      {Game && stage !== 'end' ? <Game onStep={setProgress} onDone={finish} /> : null}
      {!Game && stage === 'explore' ? <Explore topic={topic} onNext={advance('find', 20)} /> : null}
      {!Game && stage === 'find' ? <Find topic={topic} onStep={(done) => setProgress(20 + done * 3)} onDone={advance('phrases', 45)} /> : null}
      {!Game && stage === 'phrases' ? <Phrases topic={topic} onStep={(done) => setProgress(45 + done * 5)} onDone={advance('say', 65)} /> : null}
      {!Game && stage === 'say' ? <Say topic={topic} onStep={(done) => setProgress(65 + done * 4)} onDone={advance('memory', 80)} /> : null}
      {!Game && stage === 'memory' ? <Memory topic={topic} onStep={(done) => setProgress(80 + done * 5)} onDone={() => finish()} /> : null}
      {stage === 'end' ? (
        <Celebration stars={stars} title="¡Lo lograste!" message={topic.items ? `Ya conoces ${topic.items.length} palabras y ganaste sus pegatinas.` : 'Vuelve a jugar cuando quieras.'}>
          <div className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2.5">
            {(topic.items || []).map((item) => <button key={item.en} type="button" aria-label={item.en} onClick={() => speakEnglish(item.en, kids)} className="grid size-16 place-items-center rounded-2xl bg-en-raised text-4xl outline-none focus-visible:ring-4 focus-visible:ring-en-text"><Art name={item.art} /></button>)}
          </div>
          {error ? <div className="mx-auto mt-5 max-w-xl"><Notice action={<Button size="sm" onClick={() => save(stars)}>Guardar otra vez</Button>}>{error}</Notice></div> : null}
          <div className="mx-auto mt-7 grid max-w-xl gap-3 sm:grid-cols-2">
            <Button to={ENGLISH_NINOS} variant="primary" size="lg">Otro juego</Button>
            <Button size="lg" icon={RotateCcw} onClick={onAgain}>Jugar otra vez</Button>
          </div>
        </Celebration>
      ) : null}
    </div>
  );
}

function Explore({ topic, onNext }) {
  const [seen, setSeen] = useState([]);
  const [active, setActive] = useState(null);
  const all = seen.length === topic.items.length;
  const tap = (item) => {
    setActive(item);
    if (!seen.includes(item.en)) setSeen([...seen, item.en]);
    speakEnglish(`${item.en}! ${item.say}`, kids);
  };
  return (
    <>
      <div className="sticky top-0 z-10 -mx-2 mb-4 flex min-h-32 items-center gap-3 rounded-b-3xl bg-en-bg px-2 py-2 sm:gap-4">
        <Lori mood={active ? 'talk' : 'wave'} size={80} />
        <p role="status" className="flex-1 rounded-3xl rounded-bl-md bg-en-text px-4 py-3 text-en-ink">
          {active ? <><span className="flex flex-wrap items-baseline gap-x-2.5"><b lang="en" className="text-[28px] font-bold leading-tight">{active.en}</b><span className="text-lg">{active.es}</span></span><b lang="en" className="mt-1 block leading-snug">{active.say}</b><span className="block text-[15px] leading-snug">{active.sayEs}</span></> : <b className="text-2xl">¡Toca los dibujos!</b>}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {topic.items.map((item) => (
          <button key={item.en} type="button" onClick={() => tap(item)} aria-label={item.en} className={`relative grid aspect-square scroll-mt-40 place-items-center rounded-[32px] text-[clamp(64px,19vw,96px)] leading-none outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-90 ${active === item ? 'bg-en-sun' : seen.includes(item.en) ? 'bg-en-raised' : 'bg-en-surface'}`}>
            <span aria-hidden="true" key={active === item ? 'on' : 'off'} className={active === item ? 'en-pop' : ''}><Art name={item.art} /></span>
            {seen.includes(item.en) ? <span aria-hidden="true" className={`absolute bottom-2.5 text-lg font-bold leading-none ${active === item ? 'text-en-ink' : 'text-en-sun'}`} lang="en">{item.en}</span> : null}
          </button>
        ))}
      </div>
      <Button variant={all ? 'ok' : 'primary'} size="lg" iconEnd={ArrowRight} className="mt-6 !h-16 w-full text-xl" onClick={() => onNext()}>¡A jugar!</Button>
    </>
  );
}

function Find({ topic, onStep, onDone }) {
  const [rounds] = useState(() => shuffle(topic.items).map((item, index) => ({
    item,
    // Empieza con dos dibujos y termina con cuatro.
    options: shuffle([item, ...shuffle(topic.items.filter((other) => other !== item)).slice(0, index < 2 ? 1 : 3)]),
  })));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);
  const errors = useRef(0);
  const timer = useRef(0);
  const { item, options } = rounds[index];
  useEffect(() => { speakEnglish(`Where is the ${item.en}?`, kids); }, [item]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const tap = (option) => {
    if (solved || wrong.includes(option.en)) return;
    if (option !== item) {
      errors.current += 1;
      playBad();
      setWrong([...wrong, option.en]);
      timer.current = window.setTimeout(() => speakEnglish(item.en, kids), 450);
      return;
    }
    playOk();
    setSolved(true);
    speakEnglish(`${PRAISE[index % PRAISE.length]} ${item.en}!`, kids);
    timer.current = window.setTimeout(() => {
      onStep(index + 1);
      if (index + 1 === rounds.length) {
        onDone(errors.current);
        return;
      }
      setSolved(false);
      setWrong([]);
      setIndex(index + 1);
    }, 1700);
  };
  return (
    <>
      <div className="mb-6 flex items-center justify-center gap-5">
        <Friend id="coco" mood={solved ? 'cheer' : 'happy'} size={96} />
        <button type="button" onClick={() => speakEnglish(item.en, kids)} aria-label="Escuchar otra vez" className="grid size-24 place-items-center rounded-[32px] bg-en-sun text-en-ink shadow-[0_8px_0_var(--color-en-sun-edge)] outline-none focus-visible:ring-4 focus-visible:ring-en-text active:translate-y-2 active:shadow-none"><Volume2 size={46} aria-hidden="true" /></button>
      </div>
      <p className="mb-5 text-center text-xl font-bold">{solved ? <span lang="en" className="text-en-ok">{item.en}</span> : 'Toca lo que oyes'}</p>
      <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-4">
        {options.map((option) => (
          <button
            key={option.en}
            type="button"
            onClick={() => tap(option)}
            aria-label={option.es}
            className={`grid aspect-square place-items-center rounded-[36px] text-[clamp(72px,24vw,130px)] leading-none outline-none transition-transform focus-visible:ring-4 focus-visible:ring-en-text active:scale-95 ${solved && option === item ? 'bg-en-ok' : wrong.includes(option.en) ? 'en-shake bg-en-bad-tint opacity-40' : 'bg-en-surface hover:bg-en-raised'}`}
          ><span aria-hidden="true" className={solved && option === item ? 'en-pop' : ''}><Art name={option.art} /></span></button>
        ))}
      </div>
    </>
  );
}

/** Oye una frase completa y busca de quién habla. */
function Phrases({ topic, onStep, onDone }) {
  const [rounds] = useState(() => shuffle(topic.items).slice(0, 4).map((item) => ({ item, options: shuffle([item, ...shuffle(topic.items.filter((other) => other !== item)).slice(0, 2)]) })));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);
  const errors = useRef(0);
  const { item, options } = rounds[index];
  useEffect(() => { speakEnglish(item.say, kids); }, [item]);
  const tap = (option) => {
    if (solved || wrong.includes(option.en)) return;
    if (option !== item) {
      errors.current += 1;
      playBad();
      setWrong([...wrong, option.en]);
      return;
    }
    playOk();
    setSolved(true);
    speakEnglish(item.say, kids);
  };
  const next = () => {
    onStep(index + 1);
    if (index + 1 === rounds.length) { onDone(errors.current); return; }
    setSolved(false);
    setWrong([]);
    setIndex(index + 1);
  };
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <Friend id="max" mood={solved ? 'cheer' : 'talk'} size={96} />
        <button type="button" onClick={() => speakEnglish(item.say, kids)} aria-label="Escuchar la frase otra vez" className="flex min-h-24 flex-1 items-center gap-3 rounded-3xl rounded-bl-md bg-en-text p-4 text-left text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-sun">
          <Volume2 size={34} className="shrink-0" aria-hidden="true" />
          {solved ? <span><b lang="en" className="block text-2xl leading-tight">{item.say}</b><span>{item.sayEs}</span></span> : <b className="text-xl">¿De qué habla Max?</b>}
        </button>
      </div>
      <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-4">
        {options.map((option) => (
          <button key={option.en} type="button" onClick={() => tap(option)} aria-label={option.es} className={`grid aspect-square place-items-center rounded-[28px] text-[clamp(52px,17vw,110px)] leading-none outline-none focus-visible:ring-4 focus-visible:ring-en-text active:scale-95 ${solved && option === item ? 'bg-en-ok' : wrong.includes(option.en) ? 'en-shake bg-en-bad-tint opacity-40' : 'bg-en-surface hover:bg-en-raised'}`}><span aria-hidden="true"><Art name={option.art} /></span></button>
        ))}
      </div>
      {solved ? <Button variant="ok" size="lg" iconEnd={ArrowRight} className="en-rise mt-7 !h-16 w-full text-xl" onClick={next}>Seguir</Button> : null}
    </>
  );
}

const DIGITS = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8' };
const said = (heard, word) => similarSpeech(heard, word) || new RegExp(`\\b(${DIGITS[word] || word.slice(0, 4)})`, 'i').test(heard);

/** Decirlo en voz alta. Dos intentos bastan: aquí nadie pierde por la pronunciación. */
function Say({ topic, onStep, onDone }) {
  const [items] = useState(() => shuffle(topic.items).slice(0, 3));
  const [index, setIndex] = useState(0);
  const [tries, setTries] = useState(0);
  const [good, setGood] = useState(false);
  const [message, setMessage] = useState('');
  const mic = useMic();
  const item = items[index];
  useEffect(() => { speakEnglish(`Say: ${item.en}!`, kids); }, [item]);
  const talk = async () => {
    setMessage('');
    try {
      const heard = await mic.listen({ silence: 1200, wait: 7000 });
      if (heard === null) return;
      setTries(tries + 1);
      if (heard && said(heard, item.en)) {
        setGood(true);
        playOk();
        speakEnglish(PRAISE[index % PRAISE.length], kids);
      } else {
        setMessage(heard ? '¡Casi! Óyela y dilo otra vez.' : 'No te oí. ¡Dilo más fuerte!');
        speakEnglish(item.en, { ...kids, slow: true });
      }
    } catch (err) {
      setTries(2);
      setMessage(err.message);
    }
  };
  const next = () => {
    mic.stop();
    onStep(index + 1);
    if (index + 1 === items.length) { onDone(); return; }
    setGood(false);
    setTries(0);
    setMessage('');
    setIndex(index + 1);
  };
  const free = good || tries >= 2 || !canListen();
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <div className="flex items-end justify-center gap-4"><Friend id="luna" mood={good ? 'cheer' : mic.listening ? 'happy' : 'talk'} size={104} /><span key={item.en} aria-hidden="true" className="en-pop text-[110px] leading-none"><Art name={item.art} /></span></div>
      <button type="button" onClick={() => speakEnglish(item.en, { ...kids, slow: true })} className="mx-auto mt-5 flex items-center gap-3 rounded-3xl bg-en-text px-6 py-3 text-en-ink outline-none focus-visible:ring-4 focus-visible:ring-en-sun"><Volume2 size={30} aria-hidden="true" /><b lang="en" className="text-4xl">{item.en}</b></button>
      <p role="status" className="mt-4 min-h-14 text-xl font-bold">{good ? <span className="text-en-ok">¡Muy bien dicho!</span> : mic.listening ? 'Te escucho…' : message || (canListen() ? 'Toca el micrófono y dilo' : 'Dilo en voz alta')}</p>
      {canListen() && !good ? <MicButton mic={mic} onStart={talk} size="mx-auto size-28" icon={50} /> : null}
      {free ? <Button variant="ok" size="lg" iconEnd={ArrowRight} className="en-rise mt-7 !h-16 w-full text-xl" onClick={next}>Seguir</Button> : <Button variant="ghost" className="mt-5" onClick={next}>Saltar</Button>}
    </div>
  );
}

function Memory({ topic, onStep, onDone }) {
  const [cards] = useState(() => shuffle(shuffle(topic.items).slice(0, 4).flatMap((item) => [item, item])));
  const [open, setOpen] = useState([]);
  const [solved, setSolved] = useState([]);
  const timer = useRef(0);
  useEffect(() => {
    speakEnglish('Find the pairs!', kids);
    return () => window.clearTimeout(timer.current);
  }, []);
  const flip = (index) => {
    if (open.length === 2 || open.includes(index) || solved.includes(cards[index].en)) return;
    speakEnglish(cards[index].en, kids);
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;
    if (cards[next[0]] !== cards[next[1]]) {
      timer.current = window.setTimeout(() => setOpen([]), 1000);
      return;
    }
    playOk();
    const all = [...solved, cards[index].en];
    setSolved(all);
    setOpen([]);
    onStep(all.length);
    if (all.length === cards.length / 2) timer.current = window.setTimeout(onDone, 1300);
  };
  return (
    <>
      <div className="mb-4 flex items-center justify-center gap-3"><Friend id="pipo" mood={open.length ? 'happy' : 'wave'} size={72} /><p className="text-xl font-bold">Encuentra las parejas</p></div>
      <div className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {cards.map((item, index) => {
          const done = solved.includes(item.en);
          const shown = done || open.includes(index);
          return (
            <button key={index} type="button" onClick={() => flip(index)} aria-label={shown ? item.en : `Carta ${index + 1}, tapada`} className={`grid aspect-[4/3] place-items-center rounded-3xl text-[clamp(48px,15vw,84px)] sm:aspect-square leading-none outline-none focus-visible:ring-4 focus-visible:ring-en-text active:scale-95 ${done ? 'bg-en-ok' : shown ? 'bg-en-text' : 'bg-en-sky shadow-[0_6px_0_var(--color-en-sky-edge)]'}`}>
              <span aria-hidden="true" key={shown ? 'on' : 'off'} className={shown ? 'en-pop' : 'font-bold text-en-ink'}>{shown ? <Art name={item.art} /> : '?'}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
