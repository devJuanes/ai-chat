import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Captions, Check, Keyboard, Lightbulb, MicOff, Phone, PhoneOff, RotateCcw, SendHorizontal, Volume2, X } from 'lucide-react';
import { CALL_SCENES } from '../../core/englishCall';
import { loriScript } from '../../core/loriTalk';
import { ENGLISH_HABLAR, ENGLISH_HOY, LORI_LIVE_ENABLED } from '../../lib/englishPaths';
import { Celebration } from './Celebration';
import { englishApi } from './englishApi';
import { FeatureVoteBox } from './FeatureSoonModal';
import { Lori } from './Lori';
import { canListen, speakEnglish, stopSpeaking } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { useMic } from './useMic';
import { Beta, Button, MicButton, Notice, Soon, SpeakButton } from './ui';

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const lori = { role: 'lori' };
const ROUND = '!size-13 !rounded-full !px-0';

export function EnglishCall() {
  if (!LORI_LIVE_ENABLED) {
    return (
      <div className="mx-auto my-auto flex w-full max-w-md flex-col items-center py-10 text-center">
        <Lori mood="wave" size={140} />
        <Soon className="mt-5" />
        <h1 className="mt-3 text-[30px] font-bold leading-tight tracking-[-0.02em]">Llama a Lori</h1>
        <p className="mt-2 text-en-soft">Estamos trabajando en esto para la próxima versión. Muy pronto podrás llamar a Lori para practicar en inglés y recibir correcciones.</p>
        <FeatureVoteBox feature="call" />
        <Button to={ENGLISH_HOY} variant="primary" size="lg" className="mt-6 w-full">Volver al inicio</Button>
      </div>
    );
  }
  return <EnglishCallLive />;
}

function EnglishCallLive() {
  const navigate = useNavigate();
  const [scene, setScene] = useState(null);
  const [report, setReport] = useState(null);
  if (report) return <Report report={report} onAgain={() => { setReport(null); setScene(null); }} />;
  if (scene) return <Live scene={scene} onEnd={setReport} />;
  return (
    <div className="flex flex-1 flex-col pb-8">
      <Button variant="ghost" className="-ml-2 !w-11 self-start !px-0" aria-label="Volver" onClick={() => navigate(ENGLISH_HABLAR)}><X size={26} aria-hidden="true" /></Button>
      <div className="mb-6 text-center">
        <Lori mood="wave" size={140} className="mx-auto" />
        <h1 className="mt-4 text-[30px] font-bold leading-tight tracking-[-0.02em]">Llama a Lori<Beta className="!bg-en-raised ml-3 align-middle" /></h1>
        <p className="mx-auto mt-2 max-w-md text-en-soft">Habla con calma: Lori espera a que termines y te responde con su voz. Si dices algo mal, te corrige.</p>
      </div>
      <ul className="grid gap-3">
        {CALL_SCENES.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setScene(item)} className="flex w-full items-center gap-4 rounded-3xl bg-en-surface p-4 text-left outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text">
              <span className="grid size-13 shrink-0 place-items-center rounded-full bg-en-ok text-en-ink"><Phone size={24} aria-hidden="true" /></span>
              <span className="flex-1"><b className="block text-lg">{item.title}</b><span className="text-en-soft">{item.text}</span></span>
              <b className="rounded-lg bg-en-raised px-2.5 py-1 text-sm">{item.level}</b>
            </button>
          </li>
        ))}
      </ul>
      {canListen() ? null : <div className="mt-5"><Notice>Este navegador no reconoce voz. Puedes escribir tus respuestas, o abrir la app en Chrome o Safari para hablar.</Notice></div>}
    </div>
  );
}

function Live({ scene, onEnd }) {
  const { token, setData } = useEnglishProgress();
  const [log, setLog] = useState([{ role: 'assistant', content: scene.open, es: scene.openEs }]);
  const [state, setState] = useState('talking');
  const [seconds, setSeconds] = useState(0);
  const [captions, setCaptions] = useState(false);
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(!canListen());
  const [muted, setMuted] = useState(false);
  const [hint, setHint] = useState(loriScript(scene.id)[0].hint);
  const [showHint, setShowHint] = useState(false);
  const [error, setError] = useState('');
  const mic = useMic();
  const alive = useRef(true);
  const starter = useRef(null);
  const stopMic = mic.stop;
  const turns = log.filter((item) => item.role === 'user').length;
  const spoken = [...log].reverse().find((item) => item.role === 'assistant');
  const said = [...log].reverse().find((item) => item.role === 'user');

  useEffect(() => {
    alive.current = true;
    const started = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => {
      alive.current = false;
      window.clearInterval(timer);
      stopSpeaking();
    };
  }, []);

  const send = async (text) => {
    const history = log.map(({ role, content }) => ({ role, content }));
    setLog((prev) => [...prev, { role: 'user', content: text }]);
    setState('thinking');
    setShowHint(false);
    setError('');
    try {
      const json = await englishApi(token, '/call', { method: 'POST', timeout: 60000, body: { scene: scene.id, said: text, history } });
      if (!alive.current) return;
      setLog((prev) => [...prev.slice(0, -1), { role: 'user', content: text, fix: json.fix }, { role: 'assistant', content: json.reply, es: json.replyEs }]);
      setHint(json.hint || '');
      setState('talking');
      if (json.fix) await speakEnglish(`You can say: ${json.fix.right}`, lori);
      if (alive.current) await speakEnglish(json.reply, lori);
      if (alive.current) starter.current?.();
    } catch (err) {
      if (!alive.current) return;
      setLog((prev) => prev.slice(0, -1));
      setTyped(text);
      setTyping(true);
      setError(err.message);
      setState('idle');
    }
  };

  const listen = async () => {
    if (!canListen()) {
      setState('idle');
      return;
    }
    setError('');
    setState('listening');
    try {
      // Si la persona se queda pensando, el micrófono sigue abierto; no hay que volver a tocar nada.
      const text = await mic.listen({ wait: 25000, silence: 1900 });
      if (text === null || !alive.current) return;
      if (text) send(text);
      else setState('idle');
    } catch (err) {
      if (!alive.current) return;
      setError(err.message);
      setState('idle');
    }
  };
  // Silenciado o escribiendo, Lori no abre el micrófono sola.
  useEffect(() => { starter.current = () => (muted || typing ? setState('idle') : listen()); });

  // Lori saluda primero y luego escucha.
  useEffect(() => {
    let on = true;
    speakEnglish(scene.open, lori).then(() => { if (on && alive.current) starter.current?.(); });
    return () => { on = false; };
  }, [scene]);

  const hang = useCallback(async () => {
    stopMic();
    stopSpeaking();
    const report = { scene, turns, seconds, fixes: log.filter((item) => item.fix).map((item) => item.fix), earned: 0, error: '' };
    alive.current = false;
    if (turns >= 2) {
      try {
        const json = await englishApi(token, '/call/end', { method: 'POST', body: { scene: scene.id, turns } });
        setData(json);
        report.earned = json.earned;
      } catch (err) {
        report.error = err.message;
      }
    }
    onEnd(report);
  }, [log, onEnd, scene, seconds, setData, stopMic, token, turns]);

  const label = { talking: 'Lori habla…', listening: mic.live ? 'Te escucho… sigue hablando' : 'Tu turno: habla', thinking: 'Lori está pensando…', idle: typing ? 'Escribe tu respuesta' : muted ? 'Micrófono en silencio' : 'Toca el micrófono y habla' }[state];
  return (
    <div className="flex flex-1 flex-col pb-[max(16px,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3"><h1 className="flex-1 font-bold">{scene.title}</h1>{canListen() ? <Button size="sm" variant="ghost" icon={MicOff} aria-pressed={muted} onClick={() => { setMuted(!muted); if (!muted) { mic.stop(); if (state === 'listening') setState('idle'); } else if (state === 'idle') listen(); }}>{muted ? 'Activar' : 'Silenciar'}</Button> : null}<span role="timer" className="rounded-full bg-en-surface px-3 py-1 font-bold tabular-nums">{clock(seconds)}</span></div>
      <div className="relative mx-auto my-4 grid size-36 shrink-0 place-items-center sm:my-5 sm:size-52">
        <span aria-hidden="true" className={`absolute inset-0 rounded-full ${state === 'listening' ? 'animate-ping bg-en-bad/25' : state === 'talking' ? 'animate-pulse bg-en-sun/25' : 'bg-en-surface'}`} />
        <span aria-hidden="true" className="absolute inset-3 rounded-full bg-en-surface" />
        <Lori mood={state === 'talking' ? 'talk' : state === 'idle' ? 'happy' : 'think'} size={140} className="relative max-sm:h-auto max-sm:w-24" />
      </div>
      <p role="status" className="text-center font-bold text-en-sun">{label}</p>
      <div className="mt-4 grid gap-3" aria-live="polite">
        {mic.listening && mic.live ? <p lang="en" className="max-w-[88%] justify-self-end rounded-3xl rounded-br-md border-2 border-dashed border-en-sky px-4 py-3 text-lg font-medium">{mic.live}</p> : said ? <p lang="en" className="max-w-[88%] justify-self-end rounded-3xl rounded-br-md bg-en-sky px-4 py-3 text-lg font-medium text-en-ink">{said.content}</p> : null}
        {said?.fix && !mic.live ? (
          <div className="en-rise rounded-3xl border-2 border-en-ok bg-en-ok-tint p-4">
            <b>Se dice así</b>
            <p lang="en" className="mt-2 flex items-start gap-2 text-en-bad"><X size={20} className="mt-0.5 shrink-0" aria-label="Mal" />{said.fix.wrong}</p>
            <p lang="en" className="mt-1 flex items-start gap-2 text-lg font-bold text-en-ok"><Check size={22} className="mt-0.5 shrink-0" aria-label="Bien" />{said.fix.right}</p>
            {said.fix.why ? <p className="mt-2 text-en-soft">{said.fix.why}</p> : null}
          </div>
        ) : null}
        {state !== 'thinking' ? (
          <div className="max-w-[88%] justify-self-start rounded-3xl rounded-bl-md bg-en-raised px-4 py-3">
            <p lang="en" className="text-lg font-medium leading-snug">{spoken.content}</p>
            {captions && spoken.es ? <p className="mt-1 text-en-soft">{spoken.es}</p> : null}
          </div>
        ) : null}
      </div>
      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
      <div className="mt-auto pt-5">
        {showHint && hint ? <p className="en-rise mb-3 rounded-2xl bg-en-surface px-4 py-3"><span className="block text-[15px] text-en-soft">Puedes decir algo así:</span><b lang="en">{hint}</b></p> : null}
        {typing ? (
          <form className="flex gap-2.5" onSubmit={(event) => { event.preventDefault(); const text = typed.trim(); if (!text || state === 'thinking') return; mic.stop(); stopSpeaking(); setTyped(''); send(text); }}>
            <input aria-label="Escribir en vez de hablar" autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Escribe en inglés" className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-en-line bg-en-surface px-4 placeholder:text-en-soft focus:border-en-sun" />
            <Button type="submit" size="lg" className="!h-12 !px-4" disabled={!typed.trim() || state === 'thinking'} aria-label="Enviar"><SendHorizontal size={20} aria-hidden="true" /></Button>
          </form>
        ) : null}
      </div>
      <div className="sticky bottom-0 mt-2 flex items-center justify-center gap-3 bg-en-bg py-3 sm:gap-5">
        <Button className={ROUND} aria-pressed={captions} aria-label="Ver en español" title="Ver en español" onClick={() => setCaptions(!captions)}><Captions size={24} aria-hidden="true" className={captions ? 'text-en-sun' : ''} /></Button>
        <Button className={ROUND} aria-pressed={showHint} aria-label="Dame una idea" title="Dame una idea" disabled={!hint} onClick={() => setShowHint(!showHint)}><Lightbulb size={24} aria-hidden="true" className={showHint ? 'text-en-sun' : ''} /></Button>
        {canListen() ? <MicButton mic={mic} disabled={state === 'thinking'} onStart={() => { setMuted(false); setTyping(false); listen(); }} size="size-18" icon={30} /> : null}
        {canListen() ? <Button className={ROUND} aria-pressed={typing} aria-label="Escribir" title="Escribir" onClick={() => { if (!typing) { mic.stop(); if (state === 'listening') setState('idle'); } setTyping(!typing); }}><Keyboard size={24} aria-hidden="true" className={typing ? 'text-en-sun' : ''} /></Button> : null}
        <Button variant="danger" className={ROUND} aria-label="Colgar" title="Colgar" onClick={hang}><PhoneOff size={26} aria-hidden="true" /></Button>
      </div>
    </div>
  );
}

function Report({ report, onAgain }) {
  const { turns, seconds, fixes, earned, error } = report;
  const stars = turns < 2 ? 0 : turns >= 8 ? 3 : turns >= 4 ? 2 : 1;
  return (
    <Celebration
      stars={stars}
      title={stars ? '¡Buena conversación!' : 'Llamada muy corta'}
      message={stars ? `Hablaste ${turns} veces en ${clock(seconds)}${earned ? ` y sumaste ${earned} puntos` : ''}.` : 'Responde al menos dos veces para sumar puntos. Lori te espera.'}
    >
      {error ? <div className="mt-5"><Notice>{error}</Notice></div> : null}
      {stars ? (
        <section className="mt-6 rounded-3xl bg-en-surface p-5 text-left">
          <h3 className="font-bold">{fixes.length ? 'Para mejorar' : 'Lori no tuvo que corregirte'}</h3>
          {fixes.length ? <ul className="mt-4 grid gap-4">{fixes.map((fix, index) => <li key={index} className="flex gap-3.5"><SpeakButton text={fix.right} /><span><s lang="en" className="text-en-soft">{fix.wrong}</s><b lang="en" className="block text-lg text-en-ok">{fix.right}</b><span className="text-en-soft">{fix.why}</span></span></li>)}</ul> : <p className="mt-1 text-en-soft">Prueba una situación más difícil.</p>}
        </section>
      ) : null}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button variant="primary" size="lg" icon={RotateCcw} onClick={onAgain}>Otra llamada</Button>
        <Button to={ENGLISH_HABLAR} size="lg" icon={Volume2}>Repetir frases</Button>
      </div>
    </Celebration>
  );
}
