import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ArrowRight, Check, ChevronDown, ClipboardCheck, Download, MessageCircle, Phone, SendHorizontal, Shuffle, Smartphone, Trash2, Volume2,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { LESSONS, lessonById, lessonPhrase } from '../../core/englishCurriculum';
import { buildRoute } from '../../core/englishRoute';
import { COURSES, STUDY_BRAND } from '../../core/courses';
import { ENGLISH_CHAT, ENGLISH_LLAMADA, ENGLISH_NIVEL, LORI_LIVE_ENABLED } from '../../lib/englishPaths';
import { englishApi, similarSpeech } from './englishApi';
import { FeatureSoonModal } from './FeatureSoonModal';
import { InstallPwaModal } from './InstallPwaModal';
import { Lori } from './Lori';
import { playOk, setSounds, soundsOn } from './sounds';
import { hasEnglishVoice, speakEnglish } from './speech';
import EnglishDashboard from './EnglishDashboard';
import { useEnglishProgress } from './useEnglishProgress';
import { useEnglishPwa } from './useEnglishPwa';
import { useMic } from './useMic';
import { Beta, Button, MicButton, Modal, Notice, PageHead, Panel, Soon, Spinner } from './ui';

export { EnglishLesson } from './EnglishLesson';
export { EnglishPath } from './EnglishPath';
export { EnglishPlacement } from './EnglishPlacement';
export { EnglishReview } from './EnglishPractice';

function DashboardSkeleton() {
  const block = 'animate-pulse rounded-3xl bg-en-surface';
  return (
    <div role="status" aria-label="Cargando tu avance" className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-3"><div className={`${block} h-72 lg:col-span-2`} /><div className={`${block} h-72`} /></div>
      <div className={`${block} h-40`} />
      <div className={`${block} h-40`} />
    </div>
  );
}

export function EnglishHome() {
  const auth = useAuth();
  const { data, error, reload } = useEnglishProgress();
  const name = String(auth.user?.name || '').trim().split(/\s+/)[0];
  if (!data) return error ? null : <DashboardSkeleton />;
  return <EnglishDashboard data={data} error={error} reload={reload} name={name} />;
}

export const EnglishProgress = EnglishHome;

const plain = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function EnglishSpeak() {
  const { data, error } = useEnglishProgress();
  if (!data) return error ? null : <Spinner />;
  return <SpeakCard data={data} />;
}

function SpeakCard({ data }) {
  const [lessonId, setLessonId] = useState(() => (buildRoute(data).current || LESSONS[0]).id);
  const [heard, setHeard] = useState('');
  const [soonFeature, setSoonFeature] = useState(null);
  const mic = useMic();
  const { listening } = mic;
  const [error, setError] = useState('');
  const lesson = lessonById(lessonId);
  const target = lessonPhrase(lesson);
  const heardWords = new Set(heard.split(/\s+/).map(plain));
  const good = heard && similarSpeech(heard, target);

  const run = async () => {
    setHeard('');
    setError('');
    try {
      const text = await mic.listen();
      if (text === null) return;
      setHeard(text);
      if (!text) setError('No alcancé a oír nada. Intenta otra vez.');
    } catch (err) {
      setError(err.message);
    }
  };
  const another = () => {
    // Solo frases de lecciones que ya puedes abrir.
    const { status } = buildRoute(data);
    const list = LESSONS.filter((item) => status[item.id] !== 'locked');
    setLessonId(list[(list.findIndex((item) => item.id === lessonId) + 1) % list.length].id);
    setHeard('');
    setError('');
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Hablar" />
      <div className="mb-5 grid gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-4">
        {LORI_LIVE_ENABLED ? (
          <>
            <section className="flex flex-col rounded-3xl bg-en-sun p-4 text-en-ink sm:p-6">
              <div className="flex items-start justify-between"><Lori mood="wave" size={92} /><Beta /></div>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em]">Llama a Lori</h2>
              <p className="mb-5 mt-1 font-medium">Hablas, ella espera a que termines y te responde con su voz.</p>
              <Button to={ENGLISH_LLAMADA} variant="dark" size="lg" icon={Phone} className="mt-auto w-full">Elegir llamada</Button>
            </section>
            <section className="flex flex-col rounded-3xl bg-en-sky p-4 text-en-ink sm:p-6">
              <div className="flex items-start justify-between"><span aria-hidden="true" className="grid size-[92px] place-items-center rounded-[28px] rounded-bl-md bg-en-ink text-en-sky"><MessageCircle size={46} /></span><Beta /></div>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em]">Chatea con Lori</h2>
              <p className="mb-5 mt-1 font-medium">Escribe o manda notas de voz en inglés. Te corrige en cada mensaje.</p>
              <Button to={ENGLISH_CHAT} variant="dark" size="lg" icon={MessageCircle} className="mt-auto w-full">Abrir el chat</Button>
            </section>
          </>
        ) : (
          <>
            <section className="flex flex-col rounded-3xl bg-en-sun p-4 text-en-ink sm:p-6">
              <div className="flex items-start justify-between"><Lori mood="wave" size={92} /><Soon className="!bg-en-ink" /></div>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em]">Llama a Lori</h2>
              <p className="mb-5 mt-1 font-medium">Hablas, ella espera a que termines y te responde con su voz.</p>
              <Button variant="dark" size="lg" icon={Phone} className="mt-auto w-full" onClick={() => setSoonFeature('call')}>Próximamente</Button>
            </section>
            <section className="flex flex-col rounded-3xl bg-en-sky p-4 text-en-ink sm:p-6">
              <div className="flex items-start justify-between"><span aria-hidden="true" className="grid size-[92px] place-items-center rounded-[28px] rounded-bl-md bg-en-ink text-en-sky"><MessageCircle size={46} /></span><Soon className="!bg-en-ink" /></div>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em]">Chatea con Lori</h2>
              <p className="mb-5 mt-1 font-medium">Escribe o manda notas de voz en inglés. Te corrige en cada mensaje.</p>
              <Button variant="dark" size="lg" icon={MessageCircle} className="mt-auto w-full" onClick={() => setSoonFeature('chat')}>Próximamente</Button>
            </section>
          </>
        )}
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Repite una frase</h2><Button icon={Shuffle} disabled={listening} onClick={another}>Otra frase</Button></div>
      <Panel className="p-4 sm:p-10">
        <p className="text-en-soft">{lesson.title}, {lesson.level}</p>
        <p lang="en" className="mt-3 text-[30px] font-bold leading-[1.2] tracking-[-0.02em] sm:text-[42px]">
          {target.split(' ').map((word, index) => (
            <span key={`${word}-${index}`} className={!heard ? '' : heardWords.has(plain(word)) ? 'text-en-ok' : 'text-en-bad underline decoration-2 underline-offset-8'}>{word} </span>
          ))}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-10 sm:gap-5">
          <MicButton mic={mic} onStart={run} icon={32} />
          <div className="min-w-0 flex-1 basis-52" role="status">
            <b className="block text-lg font-bold">{listening ? 'Te escucho…' : heard ? (good ? 'Se entiende bien' : 'Casi. Dila más despacio') : 'Toca y habla'}</b>
            <span className="text-en-soft">{listening ? <span lang="en">{mic.live || '…'}</span> : heard ? <>Entendí: <span lang="en">{heard}</span></> : 'Habla con calma: espero a que termines.'}</span>
          </div>
          <Button size="lg" icon={Volume2} disabled={listening} onClick={() => speakEnglish(target)}>Oír la frase</Button>
        </div>
        {error ? <div className="mt-6"><Notice>{error}</Notice></div> : null}
      </Panel>
      {soonFeature ? <FeatureSoonModal feature={soonFeature} onClose={() => setSoonFeature(null)} /> : null}
    </div>
  );
}

const STARTERS = [
  ['Corrige una frase', 'I have 25 years'],
  ['Explica una regla', '¿Cuándo uso "since" y cuándo "for"?'],
  ['Practica una situación', 'Practiquemos cómo pedir en un restaurante'],
];

export function EnglishTutor() {
  const auth = useAuth();
  const token = auth.getToken();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [log, setLog] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    if (log.length) endRef.current?.scrollIntoView({ block: 'end' });
  }, [log, busy]);

  const ask = async (value) => {
    const message = value.trim();
    if (!message || busy) return;
    const history = log;
    setBusy(true);
    setError('');
    setText('');
    setLog([...history, { role: 'user', content: message }]);
    try {
      const json = await englishApi(token, '/tutor', { method: 'POST', body: { message, history } });
      setLog([...history, { role: 'user', content: message }, { role: 'assistant', content: json.reply }]);
    } catch (err) {
      setLog(history);
      setText(message);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Tutor">Escribe en inglés y te corrige, o pregunta en español.</PageHead>
      <Panel className="flex min-h-[min(560px,65dvh)] flex-col">
        <div aria-live="polite" className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
          {log.length ? log.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 ${
                item.role === 'user' ? 'self-end bg-en-sun text-en-ink' : 'self-start bg-en-raised'
              }`}
            >{item.role === 'user' ? item.content : <ReactMarkdown>{item.content}</ReactMarkdown>}</div>
          )) : (
            <div className="my-auto">
              <h2 className="text-xl font-bold">Prueba con una de estas</h2>
              <div className="mt-4 grid gap-2.5">
                {STARTERS.map(([label, value]) => (
                  <button key={label} type="button" onClick={() => ask(value)} className="flex items-center justify-between gap-4 rounded-xl border border-en-line px-4 py-3 text-left outline-none transition-colors hover:border-en-soft hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-sun">
                    <span><b className="block font-bold">{label}</b><span className="text-en-soft">{value}</span></span>
                    <ArrowRight size={18} className="shrink-0 text-en-soft" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
          {busy ? <p className="self-start rounded-2xl bg-en-raised px-4 py-3 text-en-soft">Escribiendo…</p> : null}
          <div ref={endRef} />
        </div>
        <form
          onSubmit={(event) => { event.preventDefault(); ask(text); }}
          className="sticky bottom-0 rounded-b-2xl border-t border-en-line bg-en-surface p-3 sm:p-4"
        >
          {error ? <div className="mb-3"><Notice>{error}</Notice></div> : null}
          <div className="flex items-end gap-2.5">
            <textarea
              rows={1}
              aria-label="Mensaje para el tutor"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  ask(text);
                }
              }}
              placeholder="Escribe tu frase o tu duda"
              className="field-sizing-content max-h-40 min-h-12 flex-1 rounded-xl border border-en-line bg-en-surface px-4 py-[11px] placeholder:text-en-soft focus:border-en-sun focus:ring-1 focus:ring-en-sun"
            />
            <Button type="submit" variant="primary" size="lg" className="!w-12 !px-0" disabled={busy || !text.trim()} aria-label="Enviar"><SendHorizontal size={20} aria-hidden="true" /></Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}

export function EnglishSettings() {
  const { data, token, reload, setData } = useEnglishProgress();
  const [notice, setNotice] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sounds, setSoundsOn] = useState(soundsOn);
  const [installModal, setInstallModal] = useState(false);
  const pwa = useEnglishPwa();

  const run = async (job, message) => {
    setBusy(true);
    setNotice(null);
    try {
      await job();
      setNotice({ tone: 'ok', text: message });
    } catch (err) {
      setConfirming(false);
      setNotice({ tone: 'bad', text: err.message });
    } finally {
      setBusy(false);
    }
  };
  const exportData = async () => {
    const json = await englishApi(token, '/export');
    const url = URL.createObjectURL(new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'matuenglish-mis-datos.json';
    link.click();
    URL.revokeObjectURL(url);
  };
  const deleteData = async () => {
    await englishApi(token, '/delete', { method: 'POST' });
    setConfirming(false);
    await reload();
  };
  const onboarding = data?.onboarding || {};
  const facts = [
    ['Vas en', data?.level],
    ['Tu prueba dio', data?.placed ? data.testLevel : ''],
    ['Tu ruta empieza en', data?.startLevel],
    ['Uso principal', onboarding.purpose],
    ['Quieres mejorar', onboarding.goals?.join(', ')],
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Ajustes" />
      <div className="grid gap-3.5 sm:gap-5">
        {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
        <Panel className="p-4 sm:p-6">
          <h2 className="text-lg font-bold">Tu aprendizaje</h2>
          <dl className="mt-3">
            {facts.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-en-line py-3">
                <dt className="text-en-soft">{label}</dt><dd className="font-medium">{value || 'Sin definir'}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button to={ENGLISH_NIVEL} icon={ClipboardCheck}>{data?.placed ? 'Repetir la prueba' : 'Hacer la prueba de nivel'}</Button>
            {data?.placed && data.testLevel !== 'A1' ? (
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  const level = data.startLevel === 'A1' ? data.testLevel : 'A1';
                  run(async () => setData(await englishApi(token, '/start', { method: 'POST', body: { level } })), `Tu ruta ahora empieza en ${level}.`);
                }}
              >{data.startLevel === 'A1' ? `Empezar mi ruta en ${data.testLevel}` : 'Volver a empezar en A1'}</Button>
            ) : null}
          </div>
        </Panel>
        <Panel className="p-4 sm:p-6">
          <h2 className="text-lg font-bold">Sonido y voz</h2>
          <label className="mt-4 flex cursor-pointer items-center justify-between gap-4">
            <span>Efectos y música al acertar y terminar</span>
            <input type="checkbox" checked={sounds} onChange={(event) => { setSounds(event.target.checked); setSoundsOn(event.target.checked); if (event.target.checked) playOk(); }} className="size-6 shrink-0 accent-en-sun" />
          </label>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-en-line pt-4">
            <span className="max-w-md text-en-soft">{hasEnglishVoice() ? 'Si la voz de tu equipo suena robótica, Edge y Chrome traen voces en inglés más naturales.' : 'Tu equipo no tiene voz en inglés. Instálala en los ajustes de idioma, o usa Edge o Chrome.'}</span>
            <Button icon={Volume2} onClick={() => speakEnglish('Hi! I’m Lori. Let’s learn English together.')}>Probar la voz</Button>
          </div>
        </Panel>
        <Panel className="p-4 sm:p-6">
          <h2 className="text-lg font-bold">App en tu celular</h2>
          <p className="mt-1 text-en-soft">Instala MatuEnglish como aplicación para abrir más rápido desde tu inicio y mantener tu sesión guardada.</p>
          <div className="mt-4">
            {pwa.installed ? (
              <span className="inline-flex items-center gap-2 rounded-xl bg-en-ok-tint px-3.5 py-2 text-sm font-bold text-en-ok">
                <Check size={18} aria-hidden="true" /> Ya estás usando la app instalada
              </span>
            ) : (
              <Button variant="primary" icon={Smartphone} onClick={() => setInstallModal(true)}>Instalar MatuEnglish</Button>
            )}
          </div>
        </Panel>
        <Panel className="p-4 sm:p-6">
          <h2 className="text-lg font-bold">Tus datos</h2>
          <p className="mt-1 text-en-soft">Tu progreso es tuyo. Puedes descargarlo o borrarlo cuando quieras (Ley 1581 de 2012).</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button icon={Download} disabled={busy} onClick={() => run(exportData, 'Descargamos tus datos.')}>Descargar mis datos</Button>
            <Button variant="ghost" icon={Trash2} className="!text-en-bad" disabled={busy} onClick={() => setConfirming(true)}>Borrar mi progreso</Button>
          </div>
        </Panel>
      </div>
      {confirming ? (
        <Modal title="¿Borrar todo tu progreso?" onClose={() => setConfirming(false)}>
          <p className="text-en-soft">Se eliminan lecciones, racha, puntos y logros. No se puede deshacer.</p>
          <div className="mt-6 grid gap-3">
            <Button variant="danger" size="lg" icon={Trash2} disabled={busy} onClick={() => run(deleteData, 'Borramos tu progreso.')}>Sí, borrar todo</Button>
            <Button size="lg" disabled={busy} onClick={() => setConfirming(false)}>Cancelar</Button>
          </div>
        </Modal>
      ) : null}
      {installModal ? <InstallPwaModal isIos={pwa.isIos} onInstall={pwa.install} onClose={() => setInstallModal(false)} /> : null}
    </div>
  );
}

const HELP = [
  ['¿Por dónde empiezo?', 'Entra a Estudiar y abre la primera lección. Si ya sabes algo de inglés, haz la prueba de nivel.'],
  ['¿Cómo se abren los niveles?', 'En orden: cierras A1 y se abre A2. Si la prueba te dio un nivel más alto, puedes empezar ahí desde Ajustes y dejar los anteriores como opcionales.'],
  ['¿Cómo gano las tres estrellas?', 'Termina la lección sin errores en los ejercicios ni en el quiz. Con pocos errores ganas dos y al cerrarla, una. Puedes repetirla y siempre se guarda tu mejor resultado. Hablar no resta.'],
  ['¿Cómo funciona la racha?', 'Sumas un día con cualquier actividad: una lección, una ronda, una historia, un juego de niños, una llamada o un mensaje en el chat. Si pasa un día completo sin practicar, vuelve a empezar.'],
  ['El micrófono no funciona', 'Usa Chrome y permite el micrófono. Si el navegador no reconoce voz, igual puedes oír la frase y repetirla.'],
  ['¿Qué significa Beta en la llamada y el chat?', 'Que todavía los estamos mejorando. Cuando la inteligencia artificial no está disponible, Lori sigue una conversación guiada y corrige los errores más comunes.'],
  ['¿Cómo cambio mi avatar, mi nombre o mi meta?', 'Toca tu avatar arriba a la izquierda y entra a Ver mi perfil.'],
  ['¿El tutor reemplaza a un profesor?', 'No. Corrige frases y explica reglas. Para un certificado oficial necesitas una institución.'],
];

export function EnglishHelp() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Ayuda" />
      <Panel className="divide-y divide-en-line">
        {HELP.map(([question, answer], index) => (
          <details key={question} open={index === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-[17px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-en-sun sm:px-6 [&::-webkit-details-marker]:hidden">
              {question}<ChevronDown size={20} className="shrink-0 text-en-soft transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="max-w-[62ch] px-5 pb-5 text-en-soft sm:px-6">{answer}</p>
          </details>
        ))}
      </Panel>
    </div>
  );
}

export function EnglishAbout() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={`Acerca de ${STUDY_BRAND}`} />
      <Panel className="grid gap-4 p-5 text-lg leading-relaxed sm:p-8">
        <p>{STUDY_BRAND} es la app de Matubyte para aprender inglés, hecha para quienes hablan español.</p>
        <p>Usa la misma cuenta de Matu AI, MaGrook y MatuTrade. El tratamiento de datos sigue la Ley 1581 de 2012.</p>
        <p>No promete fluidez en 30 días: el avance depende de practicar.</p>
      </Panel>
    </div>
  );
}

export function EnglishCourses() {
  const { data } = useEnglishProgress();
  const unlocked = Boolean(data?.referral?.verified);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Cursos">Una sola cuenta para todo lo que quieras aprender.</PageHead>
      {!unlocked ? <p className="mb-4 text-en-soft">Invita a 7 amigos que se registren y desbloqueas los otros cursos. Ábrelo desde el menú, en Compartir con amigos.</p> : null}
      <ul className="grid gap-4">
        {COURSES.map((course) => {
          const open = course.status === 'active' || unlocked;
          return (
            <li key={course.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 ${course.status === 'active' ? 'bg-en-sun text-en-ink' : 'bg-en-surface'}`}>
              <span className="min-w-0 flex-1 basis-60"><b className="block text-2xl font-bold">{course.title}</b><span className={course.status === 'active' ? 'font-medium' : 'text-en-soft'}>{course.text}</span></span>
              {course.status === 'active' ? <Button to={course.path} variant="dark" size="lg" iconEnd={ArrowRight}>Seguir</Button> : open ? <span className="font-bold text-en-ok">Desbloqueado · pronto</span> : <span className="font-bold text-en-soft">Bloqueado</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
