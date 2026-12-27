import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CheckCheck, Languages, Lightbulb, Phone, SendHorizontal, Trash2, Volume2 } from 'lucide-react';
import { ENGLISH_HOY, ENGLISH_LLAMADA, LORI_LIVE_ENABLED } from '../../lib/englishPaths';
import { englishApi } from './englishApi';
import { FeatureVoteBox } from './FeatureSoonModal';
import { Lori } from './Lori';
import { canListen, speakEnglish, stopSpeaking } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { useMic } from './useMic';
import { Beta, Button, MicButton, Modal, Notice, Soon, Spinner } from './ui';

const lori = { role: 'lori' };
const time = (at) => new Date(at).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
const day = (at) => {
  const date = new Date(at);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86400000);
  return days === 0 ? 'Hoy' : days === 1 ? 'Ayer' : date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
};
// En celular el micrófono no se puede compartir entre grabar y reconocer: allá va solo el texto.
const canRecord = () => Boolean(window.MediaRecorder && navigator.mediaDevices?.getUserMedia) && !/Android|iPhone|iPad/i.test(navigator.userAgent);

/** Graba la nota de voz mientras el navegador la entiende. Devuelve la dirección del audio o ''. */
function recordNote() {
  let recorder = null;
  let cancelled = false;
  const ready = canRecord() ? navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    if (cancelled) { stream.getTracks().forEach((track) => track.stop()); return; }
    recorder = new MediaRecorder(stream);
    recorder.chunks = [];
    recorder.ondataavailable = (event) => recorder.chunks.push(event.data);
    recorder.start();
  }).catch(() => {}) : Promise.resolve();
  return async () => {
    cancelled = true;
    await ready;
    if (!recorder) return '';
    return new Promise((resolve) => {
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((track) => track.stop());
        resolve(URL.createObjectURL(new Blob(recorder.chunks, { type: recorder.mimeType })));
      };
      recorder.stop();
    });
  };
}

function Bubble({ item }) {
  const [open, setOpen] = useState(false);
  const mine = item.role === 'user';
  const play = () => {
    stopSpeaking();
    if (item.audio) new Audio(item.audio).play().catch(() => {});
    else speakEnglish(item.content, mine ? undefined : lori);
  };
  return (
    <li className={`flex flex-col gap-1.5 ${mine ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-[86%] rounded-3xl px-4 py-2.5 sm:max-w-[75%] ${mine ? 'rounded-br-md bg-en-sun text-en-ink' : 'rounded-bl-md bg-en-raised'}`}>
        {item.voice ? <button type="button" onClick={play} className="mb-1.5 flex items-center gap-2.5 rounded-xl font-bold outline-none focus-visible:ring-3 focus-visible:ring-current" aria-label="Reproducir nota de voz"><span className={`grid size-10 place-items-center rounded-full ${mine ? 'bg-en-ink text-en-sun' : 'bg-en-sun text-en-ink'}`}><Volume2 size={19} aria-hidden="true" /></span>Nota de voz</button> : null}
        <p lang="en" className="text-[17px] leading-snug [overflow-wrap:anywhere]">{item.content}</p>
        {open ? <p className="mt-1.5 text-[15px] leading-snug text-en-soft">{item.es}</p> : null}
        <div className={`mt-1 flex items-center gap-1 text-[13px] ${mine ? 'justify-end' : ''}`}>
          {mine ? null : <button type="button" onClick={play} aria-label="Escuchar mensaje" className="-ml-2 grid size-9 place-items-center rounded-xl text-en-sun outline-none hover:bg-en-surface focus-visible:ring-3 focus-visible:ring-en-text"><Volume2 size={18} aria-hidden="true" /></button>}
          {mine || !item.es ? null : <button type="button" onClick={() => setOpen(!open)} aria-pressed={open} aria-label="Ver en español" className="grid size-9 place-items-center rounded-xl text-en-sun outline-none hover:bg-en-surface focus-visible:ring-3 focus-visible:ring-en-text"><Languages size={18} aria-hidden="true" /></button>}
          <span className={mine ? 'opacity-75' : 'text-en-soft'}>{time(item.at)}</span>
          {mine ? (item.pending ? <Check size={16} aria-label="Enviando" /> : <CheckCheck size={16} aria-label="Leído" />) : null}
        </div>
      </div>
      {item.fix ? (
        <div className="en-rise max-w-[86%] rounded-3xl border-2 border-en-ok bg-en-ok-tint px-4 py-3 sm:max-w-[75%]">
          <p className="flex items-center gap-2"><b lang="en" className="flex-1 text-[17px] text-en-ok">{item.fix.right}</b><button type="button" onClick={() => speakEnglish(item.fix.right, lori)} aria-label="Escuchar la corrección" className="grid size-9 shrink-0 place-items-center rounded-xl text-en-ok outline-none focus-visible:ring-3 focus-visible:ring-en-text"><Volume2 size={18} aria-hidden="true" /></button></p>
          <p className="text-[15px] leading-snug">{item.fix.why}</p>
        </div>
      ) : null}
    </li>
  );
}

export function EnglishChat() {
  if (!LORI_LIVE_ENABLED) {
    return (
      <div className="mx-auto my-auto flex w-full max-w-md flex-col items-center py-10 text-center">
        <Lori mood="wave" size={140} />
        <Soon className="mt-5" />
        <h1 className="mt-3 text-[30px] font-bold leading-tight tracking-[-0.02em]">Chatea con Lori</h1>
        <p className="mt-2 text-en-soft">Estamos trabajando en esto para la próxima versión. Muy pronto podrás chatear y mandar notas de voz en inglés con Lori.</p>
        <FeatureVoteBox feature="chat" />
        <Button to={ENGLISH_HOY} variant="primary" size="lg" className="mt-6 w-full">Volver al inicio</Button>
      </div>
    );
  }
  return <EnglishChatLive />;
}

function EnglishChatLive() {
  const { token, setData } = useEnglishProgress();
  const mic = useMic();
  const [log, setLog] = useState(null);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('My day is going well, thank you!');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [clearing, setClearing] = useState(false);
  const [tries, setTries] = useState(0);
  const clips = useRef([]);
  const end = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const kept = clips.current;
    return () => { alive.current = false; stopSpeaking(); kept.forEach((url) => URL.revokeObjectURL(url)); };
  }, []);
  useEffect(() => {
    let on = true;
    englishApi(token, '/chat', { timeout: 15000 }).then((json) => { if (on) setLog(json.messages); }).catch((err) => { if (on) setError(err.message); });
    return () => { on = false; };
  }, [token, tries]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log, busy, mic.live, showHint, error]);

  const send = async (value, { voice = false, audio = '' } = {}) => {
    const said = value.trim();
    if (!said || busy) return;
    const temp = { id: `t-${Date.now()}`, role: 'user', content: said, voice, at: new Date().toISOString(), pending: true, audio };
    if (audio) clips.current.push(audio);
    setLog((prev) => [...prev, temp]);
    setText('');
    setError('');
    setShowHint(false);
    setBusy(true);
    try {
      const json = await englishApi(token, '/chat', { method: 'POST', timeout: 60000, body: { said, voice } });
      if (!alive.current) return;
      const [mine, reply] = json.messages;
      setLog((prev) => [...prev.filter((item) => item.id !== temp.id), { ...mine, audio }, reply]);
      setHint(json.hint || '');
      setData(json.progress);
      if (voice) speakEnglish(reply.content, lori);
    } catch (err) {
      if (!alive.current) return;
      setLog((prev) => prev.filter((item) => item.id !== temp.id));
      setText(said);
      setError(err.message);
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const talk = async () => {
    setError('');
    const stopNote = recordNote();
    try {
      const said = await mic.listen({ silence: 2200 });
      const audio = await stopNote();
      if (said === null || !alive.current) return;
      if (said) send(said, { voice: true, audio });
      else setError('No alcancé a oír nada. Toca el micrófono e intenta otra vez.');
    } catch (err) {
      stopNote();
      if (alive.current) setError(err.message);
    }
  };
  const clear = async () => {
    setClearing(false);
    try {
      setLog((await englishApi(token, '/chat/clear', { method: 'POST' })).messages);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="-mt-4 flex flex-1 flex-col sm:-mt-6">
      <header className="sticky top-0 z-10 -mx-2.5 flex items-center gap-3 bg-en-bg px-2.5 py-3 sm:-mx-6 sm:px-6">
        <Link to={ENGLISH_HOY} aria-label="Salir del chat" className="-ml-2 grid size-11 shrink-0 place-items-center rounded-2xl text-en-soft outline-none hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text"><ArrowLeft size={24} aria-hidden="true" /></Link>
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-en-sky"><Lori mood={busy ? 'think' : 'happy'} size={38} /></span>
        <div className="min-w-0 flex-1"><h1 className="flex items-center gap-2 text-lg font-bold leading-tight">Lori<Beta className="!bg-en-raised" /></h1><p className="text-[15px] text-en-ok">{busy ? 'Escribiendo…' : 'En línea'}</p></div>
        <Button to={ENGLISH_LLAMADA} variant="ghost" className="!w-11 !px-0" aria-label="Llamar a Lori" title="Llamar a Lori"><Phone size={21} aria-hidden="true" /></Button>
        <Button variant="ghost" className="!w-11 !px-0" aria-label="Borrar el chat" title="Borrar el chat" disabled={!log || log.length < 2 || busy} onClick={() => setClearing(true)}><Trash2 size={20} aria-hidden="true" /></Button>
      </header>

      {log ? (
        <ol aria-label="Conversación" aria-live="polite" className="flex flex-1 flex-col justify-end gap-3 py-4">
          {log.map((item, index) => (
            <WithDay key={item.id} label={!index || day(log[index - 1].at) !== day(item.at) ? day(item.at) : ''}><Bubble item={item} /></WithDay>
          ))}
          {busy ? <li aria-label="Lori está escribiendo" className="flex gap-1.5 self-start rounded-3xl rounded-bl-md bg-en-raised px-5 py-4">{[0, 1, 2].map((dot) => <span key={dot} className="size-2.5 animate-bounce rounded-full bg-en-soft" style={{ animationDelay: `${dot * 140}ms` }} />)}</li> : null}
          {mic.listening ? <li lang="en" className="max-w-[86%] self-end rounded-3xl rounded-br-md border-2 border-dashed border-en-sun px-4 py-2.5 text-[17px]">{mic.live || <span lang="es" className="text-en-soft">Te escucho…</span>}</li> : null}
        </ol>
      ) : error ? <div className="m-auto"><Button onClick={() => { setError(''); setTries(tries + 1); }}>Reintentar</Button></div> : <Spinner label="Abriendo el chat" />}

      <div className="sticky bottom-0 bg-en-bg pb-[max(12px,env(safe-area-inset-bottom))] pt-2">
        {error ? <div className="mb-3"><Notice>{error}</Notice></div> : null}
        {showHint && hint ? <button type="button" onClick={() => { setText(hint); setShowHint(false); }} className="en-rise mb-2.5 w-full rounded-2xl bg-en-surface px-4 py-3 text-left outline-none hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text"><span className="block text-[15px] text-en-soft">Puedes responder así. Tócala y cámbiala:</span><b lang="en">{hint}</b></button> : null}
        <form className="flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); send(text); }}>
          {hint ? <Button className="!h-13 !w-12 !px-0" aria-label="Dame una idea" title="Dame una idea" aria-pressed={showHint} onClick={() => setShowHint(!showHint)}><Lightbulb size={21} className="text-en-sun" aria-hidden="true" /></Button> : null}
          <textarea
            rows={1} lang="en" aria-label="Mensaje en inglés" autoComplete="off" disabled={!log} value={text} placeholder="Escribe en inglés"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(text); } }}
            className="field-sizing-content max-h-36 min-h-13 min-w-0 flex-1 resize-none rounded-3xl border-2 border-en-line bg-en-surface px-4 py-3 text-[17px] placeholder:text-en-soft focus:border-en-sun"
          />
          {text.trim() || !canListen()
            ? <Button type="submit" variant="primary" className="!h-13 !w-13 !rounded-full !px-0" disabled={!text.trim() || busy} aria-label="Enviar"><SendHorizontal size={22} aria-hidden="true" /></Button>
            : <MicButton mic={mic} onStart={talk} disabled={busy || !log} size="size-13" icon={23} />}
        </form>
      </div>
      <div ref={end} />
      {clearing ? (
        <Modal title="¿Borrar el chat?" onClose={() => setClearing(false)}>
          <p className="text-en-soft">Se borran todos los mensajes con Lori. Tus puntos y tu racha se quedan.</p>
          <div className="mt-6 grid gap-3"><Button variant="danger" size="lg" icon={Trash2} onClick={clear}>Borrar el chat</Button><Button size="lg" onClick={() => setClearing(false)}>Cancelar</Button></div>
        </Modal>
      ) : null}
    </div>
  );
}

function WithDay({ label, children }) {
  return <>{label ? <li className="self-center rounded-xl bg-en-surface px-3 py-1 text-sm font-bold text-en-soft">{label}</li> : null}{children}</>;
}
