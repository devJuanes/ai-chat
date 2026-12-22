import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Gauge, Languages, Volume2, X } from 'lucide-react';
import { STORIES, storyById, storyWords } from '../../core/englishStories';
import { LEVEL_IDS } from '../../core/englishRoute';
import { isEnglish } from '../../core/englishCurriculum';
import { ENGLISH_HISTORIAS } from '../../lib/englishPaths';
import { Celebration, Stars } from './Celebration';
import { ChoiceStep } from './EnglishLesson';
import { englishApi } from './englishApi';
import { playTap } from './sounds';
import { speakEnglish, stopSpeaking } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Notice, PageHead, SpeakButton, Spinner } from './ui';

const COVER = { sun: 'bg-en-sun', brand: 'bg-en-brand', ok: 'bg-en-ok', sky: 'bg-en-sky' };

function Cover({ story, stars }) {
  return (
    <Link to={`${ENGLISH_HISTORIAS}/${story.id}`} className="group block text-en-text no-underline outline-none">
      <span className={`relative flex aspect-[3/4] flex-col overflow-hidden rounded-l-md rounded-r-2xl p-4 pl-7 text-en-ink shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition-transform group-hover:-translate-y-1.5 group-focus-visible:ring-4 group-focus-visible:ring-en-text ${COVER[story.color]}`}>
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-3.5 bg-en-ink/20" />
        <span lang="en" className="font-serif text-[clamp(20px,5.500vw,26px)] font-bold leading-[1.1]">{story.title}</span>
        <span aria-hidden="true" className="m-auto text-[clamp(64px,18vw,92px)] leading-none">{story.cover}</span>
        <span className="text-sm font-bold">{story.level}</span>
      </span>
      <span className="mt-3 block font-bold leading-tight">{story.titleEs}</span>
      <span className="mt-1 block text-[15px] text-en-soft">{stars ? <Stars value={stars} size={18} /> : `${story.pages.length} páginas`}</span>
    </Link>
  );
}

export function EnglishStories() {
  const { data, error } = useEnglishProgress();
  const [picked, setPicked] = useState('');
  if (!data) return error ? null : <Spinner label="Cargando historias" />;
  const level = picked || (STORIES.some((story) => story.level === data.level) ? data.level : 'A1');
  return (
    <>
      <PageHead title="Mini historias">Toca las palabras resaltadas para ver qué significan. Al final hay tres preguntas.</PageHead>
      <div role="group" aria-label="Nivel" className="mb-6 flex gap-2">
        {LEVEL_IDS.map((id) => (
          <button key={id} type="button" aria-pressed={level === id} onClick={() => setPicked(id)} className={`h-11 rounded-2xl px-5 font-bold outline-none focus-visible:ring-3 focus-visible:ring-en-text ${level === id ? 'bg-en-sun text-en-ink' : 'bg-en-surface text-en-soft hover:bg-en-raised'}`}>{id}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {STORIES.filter((story) => story.level === level).map((story) => <Cover key={story.id} story={story} stars={data.stories?.[story.id] || 0} />)}
      </div>
    </>
  );
}

export function EnglishStory() {
  const { storyId } = useParams();
  const story = storyById(storyId);
  if (!story) return <div className="m-auto text-center"><h1 className="text-2xl font-bold">Esta historia no existe</h1><Button to={ENGLISH_HISTORIAS} variant="primary" className="mt-5">Ver las historias</Button></div>;
  return <Reader key={story.id} story={story} />;
}

function Reader({ story }) {
  const { token, setData } = useEnglishProgress();
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState(1);
  const [spanish, setSpanish] = useState(false);
  const [word, setWord] = useState(null);
  const [right, setRight] = useState(0);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pages = story.pages.length;
  const steps = pages + story.quiz.length;
  const current = story.pages[page];
  const quiz = story.quiz[page - pages];
  const words = useMemo(() => storyWords(story), [story]);

  const go = useCallback((to) => {
    if (to < 0 || to > pages) return;
    playTap();
    setTurn(to > page ? 1 : -1);
    setWord(null);
    setPage(to);
  }, [page, pages]);

  useEffect(() => stopSpeaking, [page]);
  useEffect(() => {
    const onKey = (event) => {
      if (page >= pages) return;
      if (event.key === 'ArrowRight') go(page + 1);
      if (event.key === 'ArrowLeft') go(page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, page, pages]);

  const answer = async (points) => {
    const total = right + points;
    if (page + 1 < steps) {
      setRight(total);
      setPage(page + 1);
      return;
    }
    setBusy(true);
    setError('');
    const stars = total === story.quiz.length ? 3 : total === story.quiz.length - 1 ? 2 : 1;
    try {
      const json = await englishApi(token, '/extra', { method: 'POST', body: { kind: 'story', id: story.id, stars } });
      setData(json);
      setSaved({ stars, total, earned: json.earned });
      setPage(steps);
    } catch (err) {
      setError(`${err.message} Toca "Ver resultado" para guardar otra vez.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col pb-4">
      <div className="mb-4 flex items-center gap-3">
        <Button to={ENGLISH_HISTORIAS} variant="ghost" className="-ml-2 !w-11 !px-0" aria-label="Cerrar el libro"><X size={26} aria-hidden="true" /></Button>
        <Bar value={(page / steps) * 100} label="Avance de la historia" className="flex-1" />
      </div>
      <h1 className="sr-only">{story.title}</h1>
      {current ? (
        <>
          <article key={page} className="en-page my-auto grid overflow-hidden rounded-3xl bg-[#fffaf0] text-en-ink shadow-[0_18px_50px_rgba(0,0,0,0.45)] md:min-h-[480px] md:grid-cols-2" style={{ '--en-turn': `${turn * 55}deg`, transformOrigin: turn > 0 ? 'left center' : 'right center' }}>
            <div className={`relative grid min-h-44 place-items-center p-6 ${COVER[story.color]} md:min-h-0`}>
              <span aria-hidden="true" className="flex max-w-xs flex-wrap items-center justify-center gap-3 text-[clamp(56px,15vw,104px)] leading-none">{current.art}</span>
              <span aria-hidden="true" className="absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-en-ink/25 to-transparent max-md:hidden" />
            </div>
            <div className="relative flex flex-col p-6 sm:p-9">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-en-ink/12 to-transparent max-md:hidden" />
              {page === 0 ? <p lang="en" className="mb-4 font-serif text-3xl font-bold leading-tight">{story.title}</p> : null}
              <p lang="en" className="font-serif text-[21px] leading-[1.65] sm:text-[23px]">
                {current.parts.map((part, index) => (part.es ? (
                  <button key={index} type="button" aria-expanded={word === part} onClick={() => { setWord(word === part ? null : part); speakEnglish(part.text); }} className="rounded-md bg-en-sun/45 px-1 font-bold underline decoration-en-brand decoration-2 underline-offset-4 outline-none hover:bg-en-sun/75 focus-visible:ring-3 focus-visible:ring-en-brand">{part.text}</button>
                ) : <span key={index}>{part.text}</span>))}
              </p>
              {word ? <p role="status" className="en-rise mt-4 w-fit rounded-xl bg-en-ink px-4 py-2 text-en-text"><b lang="en">{word.text}</b>: {word.es}</p> : null}
              {spanish ? <p className="en-rise mt-4 border-l-4 border-en-sun pl-4 leading-relaxed text-en-ink/80">{current.es}</p> : null}
              <span className="mt-auto pt-6 text-center font-serif text-sm text-en-ink/60">{page + 1}</span>
            </div>
          </article>
          <div className="mt-5 grid grid-cols-[auto_1fr_1fr_1fr_auto] gap-2 sm:gap-3">
            <Button size="lg" className="!px-4" aria-label="Página anterior" disabled={!page} onClick={() => go(page - 1)}><ArrowLeft size={22} aria-hidden="true" /></Button>
            <Button size="lg" className="!px-2" icon={Volume2} aria-label="Escuchar la página" onClick={() => speakEnglish(current.en, { role: 'story' })}><span className="max-sm:hidden">Escuchar</span></Button>
            <Button size="lg" className="!px-2" icon={Gauge} aria-label="Escuchar despacio" onClick={() => speakEnglish(current.en, { role: 'story', slow: true })}><span className="max-sm:hidden">Despacio</span></Button>
            <Button size="lg" className="!px-2" icon={Languages} aria-label="Ver en español" aria-pressed={spanish} onClick={() => setSpanish(!spanish)}><span className="max-sm:hidden">{spanish ? 'Ocultar' : 'Español'}</span></Button>
            <Button size="lg" variant="primary" className="!px-4" aria-label={page + 1 === pages ? 'Ir a las preguntas' : 'Página siguiente'} onClick={() => go(page + 1)}><ArrowRight size={22} aria-hidden="true" /></Button>
          </div>
        </>
      ) : null}
      {quiz ? <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col"><ChoiceStep key={page} title={quiz.q} spoken={isEnglish(quiz.answer) ? quiz.answer : ''} options={quiz.options} answer={quiz.answer} busy={busy} last={page + 1 === steps} onNext={answer} /></div> : null}
      {error ? <Notice>{error}</Notice> : null}
      {saved ? (
        <Celebration stars={saved.stars} title="¡Terminaste el libro!" message={`Respondiste bien ${saved.total} de ${story.quiz.length} y sumaste ${saved.earned} puntos.`}>
          <section className="mx-auto mt-6 max-w-2xl rounded-3xl bg-en-surface p-5 text-left">
            <h3 className="font-bold">Palabras del libro</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">{words.map((item, index) => <li key={index} className="flex items-center gap-3"><SpeakButton text={item.text} /><span><b lang="en" className="block">{item.text}</b><span className="text-en-soft">{item.es}</span></span></li>)}</ul>
          </section>
          <div className="mx-auto mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
            <Button to={ENGLISH_HISTORIAS} variant="primary" size="lg" icon={BookOpen}>Otra historia</Button>
            <Button size="lg" onClick={() => { setSaved(null); setRight(0); setTurn(-1); setPage(0); }}>Leerla otra vez</Button>
          </div>
        </Celebration>
      ) : null}
    </div>
  );
}
