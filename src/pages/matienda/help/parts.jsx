import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { TICKET_TOPICS, emailOk } from '../../../core/matienda';
import { api } from '../../../lib/api';
import { SITE } from '../../../lib/site';
import { useWide } from '../motion';
import { Button, Field, IconButton, Notice, Select } from '../ui';
import WhatsApp from '../shop/WhatsApp';

export const GuideSearch = ({ q, setQ, className = '' }) => (
  <label className={`relative block ${className}`}><span className="sr-only">Buscar en la ayuda</span><Search size={21} aria-hidden="true" className="absolute left-5 top-1/2 -translate-y-1/2 text-ti-dim" /><input type="search" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Escribe tu duda: retiro, Excel, foto" className="h-15 w-full rounded-[20px] border-2 border-ti-line bg-white pl-13 pr-4 text-[17px] font-medium text-ti-ink placeholder:text-ti-dim focus:border-ti-ink focus:outline-none" /></label>
);
/** Respuestas por páginas: siete en computador y cinco en celular. Al buscar algo distinto vuelve a la primera. */
export function GuideList({ found, q }) {
  const size = useWide() ? 7 : 5;
  const [turn, setTurn] = useState({ q, page: 1 });
  if (!found.length) return <p role="status" className="m-0 rounded-[18px] bg-ti-soft px-5 py-6 text-[17px] leading-snug">No tenemos una respuesta para «{q.trim()}». Escríbenos y te ayudamos.</p>;
  const pages = Math.ceil(found.length / size);
  const page = turn.q === q ? Math.min(turn.page, pages) : 1;
  const go = (next) => setTurn({ q, page: next });
  return (
    <div>
      <div key={`${q}|${page}`} className="ti-fade-in">
        {found.slice((page - 1) * size, page * size).map((item) => (
          <details key={item.q} name="ayuda" className="group border-b border-ti-line last:border-0">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-[10px] py-3 text-[17px] font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-ti-ink [&::-webkit-details-marker]:hidden">{item.q}<Plus size={20} aria-hidden="true" className="shrink-0 text-ti-dim transition-transform duration-300 group-open:rotate-45" /></summary>
            <p className="m-0 max-w-[64ch] pb-5 text-[16px] leading-relaxed text-ti-dim">{item.a}</p>
          </details>
        ))}
      </div>
      {pages > 1 ? (
        <nav aria-label="Páginas de preguntas" className="flex items-center justify-between gap-2 border-t border-ti-line py-3">
          <IconButton label="Preguntas anteriores" icon={ChevronLeft} disabled={page < 2} onClick={() => go(page - 1)} />
          <div className="flex gap-1.5">{Array.from({ length: pages }, (_, index) => index + 1).map((n) => <button key={n} type="button" aria-label={`Página ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => go(n)} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 text-[16px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${n === page ? 'bg-[#1b0d1e] text-white' : 'bg-transparent text-ti-ink hover:bg-ti-soft'}`}>{n}</button>)}</div>
          <IconButton label="Más preguntas" icon={ChevronRight} disabled={page >= pages} onClick={() => go(page + 1)} />
        </nav>
      ) : null}
    </div>
  );
}

const WHATSAPP = `${SITE.whatsappUrl}?text=${encodeURIComponent('Hola, necesito ayuda con MaTienda.')}`;
const MAIL = `mailto:${SITE.supportEmail}?subject=${encodeURIComponent('Ayuda con MaTienda')}`;
/** Logos oficiales de WhatsApp y Gmail. */
const WhatsAppMark = ({ size = 36 }) => <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-[#25d366] text-white"><WhatsApp size={size * 0.61} /></span>;
const GmailMark = ({ size = 36 }) => (
  <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center"><svg viewBox="52 42 88 66" width={size * 0.92} height={size * 0.69} aria-hidden="true">
    <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.320 2.690 6 6 6" /><path fill="#34a853" d="M120 108h14c3.320 0 6-2.690 6-6V59l-20 15" /><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.420-8.470-11.650-14.400-7.200" /><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" /><path fill="#c5221f" d="M52 51v8l20 15V48l-5.600-4.200c-5.940-4.450-14.400-.22-14.400 7.200" />
  </svg></span>
);
/** Íconos a color de contacto y de soporte, del mismo tamaño que los logos. */
function ChatMark({ size = 36 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0" aria-hidden="true">
      <path fill="#ffb938" d="M20 5h16a9 9 0 0 1 9 9v9a9 9 0 0 1-3 6.700V36a1.500 1.500 0 0 1-2.500 1.100L33.500 32H20a9 9 0 0 1-9-9v-9a9 9 0 0 1 9-9z" />
      <path fill="#7a4df0" d="M12 14h18a9 9 0 0 1 9 9v7a9 9 0 0 1-9 9H18.500l-7 5.700A1.500 1.500 0 0 1 9 43.500v-5A9 9 0 0 1 3 30v-7a9 9 0 0 1 9-9z" />
      <g fill="#fff"><circle cx="13" cy="26.500" r="2.500" /><circle cx="21" cy="26.500" r="2.500" /><circle cx="29" cy="26.500" r="2.500" /></g>
    </svg>
  );
}
function BuoyMark({ size = 36 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r="14.500" fill="none" stroke="#ffd9d4" strokeWidth="13" />
      <circle cx="24" cy="24" r="14.500" fill="none" stroke="#f2413b" strokeWidth="13" strokeDasharray="11.388 11.388" strokeDashoffset="5.694" />
      <circle cx="24" cy="24" r="8" fill="#fff" /><circle cx="24" cy="24" r="8" fill="none" stroke="#c92a2a" strokeOpacity=".25" strokeWidth="1.500" />
    </svg>
  );
}
const WAY = 'ti-press flex min-h-18 items-center gap-3.5 rounded-[18px] border border-ti-line bg-white px-4 text-ti-ink no-underline hover:border-ti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';
/** WhatsApp y correo de MaTienda. */
export function ContactWays({ className = '' }) {
  return (
    <div className={`grid gap-3 ${className}`}>
      <a href={WHATSAPP} target="_blank" rel="noreferrer" className={WAY}><WhatsAppMark /><span className="min-w-0 leading-tight"><b className="block text-[17px]">WhatsApp</b><span className="text-[15px] text-ti-dim">{SITE.whatsappDisplay}</span></span></a>
      <a href={MAIL} className={WAY}><GmailMark /><span className="min-w-0 leading-tight"><b className="block text-[17px]">Correo</b><span className="block text-[15px] text-ti-dim [overflow-wrap:anywhere]">{SITE.supportEmail}</span></span></a>
    </div>
  );
}

const TAB = 'ti-press flex min-h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 border-0 bg-transparent text-[14px] font-semibold text-ti-ink no-underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ti-ink';
/** Barra de abajo en celular: las tres formas de pedir ayuda. */
export function HelpBar({ onNew }) {
  return (
    <nav aria-label="Pedir ayuda" className="fixed inset-x-0 bottom-0 z-40 border-t border-ti-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"><div className="mx-auto flex max-w-[620px] py-1">
      <button type="button" onClick={onNew} className={TAB}><ChatMark />Escríbenos</button>
      <a href={WHATSAPP} target="_blank" rel="noreferrer" className={TAB}><WhatsAppMark />WhatsApp</a>
      <a href={MAIL} className={TAB}><GmailMark />Correo</a>
    </div></nav>
  );
}

const TOPICS = [['', 'Elige un tema'], ...Object.entries(TICKET_TOPICS).filter(([id]) => id !== 'contacto')];
/** Formulario de contacto (nombre, correo y mensaje) o de soporte (también tema y resumen). Con `token` no pide nombre ni correo. */
function TicketForm({ contact, token, store, onDone }) {
  const [form, setForm] = useState({ name: '', email: '', topic: '', subject: '', message: '', website: '' });
  const [miss, setMiss] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => { const { value } = event.target; setForm((old) => ({ ...old, [key]: value })); setMiss((old) => ({ ...old, [key]: '' })); };
  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const box = event.currentTarget;
    const needs = {
      ...(token ? {} : { name: form.name.trim() ? '' : 'Escribe tu nombre.', email: emailOk(form.email.trim()) ? '' : 'Escribe un correo válido: ahí te respondemos.' }),
      ...(contact ? {} : { topic: form.topic ? '' : 'Elige un tema.', subject: form.subject.trim().length > 3 ? '' : 'Escribe en pocas palabras qué necesitas.' }),
      message: form.message.trim().length > 9 ? '' : 'Cuéntanos un poco más.',
    };
    setMiss(needs);
    const first = Object.keys(needs).find((key) => needs[key]);
    if (first) { box.querySelector(`[name="${first}"]`)?.focus(); return; }
    setBusy(true);
    setError('');
    const body = { ...form, store, ...(contact ? { topic: 'contacto', subject: 'Mensaje de contacto' } : {}) };
    try { onDone(await api(token ? '/api/matienda/tickets' : '/api/matienda/public/tickets', { method: 'POST', token, body })); } catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-4">
      {token ? null : <div className="grid gap-4 sm:grid-cols-2"><Field label="Tu nombre" name="name" value={form.name} onChange={set('name')} error={miss.name} maxLength={80} autoComplete="name" /><Field label="Tu correo" name="email" type="email" value={form.email} onChange={set('email')} error={miss.email} maxLength={120} autoComplete="email" /></div>}
      {contact ? null : <>
        <div><Select label="¿Sobre qué es?" options={TOPICS} value={form.topic} onChange={set('topic')} />{miss.topic ? <p role="alert" className="m-0 mt-1.5 text-[15px] font-semibold text-ti-bad">{miss.topic}</p> : null}</div>
        <Field label="¿Qué necesitas?" name="subject" value={form.subject} onChange={set('subject')} error={miss.subject} maxLength={100} placeholder="No puedo subir una foto" />
      </>}
      <Field area label={contact ? 'Tu mensaje' : 'Cuéntanos qué pasó'} name="message" value={form.message} onChange={set('message')} error={miss.message} maxLength={2000} rows={contact ? 6 : 4} />
      <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px" />
      <div aria-live="polite">{error ? <Notice>{error}</Notice> : null}</div>
      <Button type="submit" variant="dark" size="lg" busy={busy}>Enviar</Button>
    </form>
  );
}

const KINDS = {
  contacto: ['Contacto', 'Una pregunta o una propuesta', ChatMark],
  soporte: ['Soporte', 'Algo no funciona o necesitas ayuda', BuoyMark],
};
const CHOICE = 'ti-press flex min-w-0 cursor-pointer flex-col items-start gap-3 rounded-[22px] border-2 border-ti-line bg-white p-4 text-left text-ti-ink no-underline hover:border-ti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink sm:p-5';
const Choice = ({ name, text, children }) => <>{children}<span className="min-w-0 max-w-full leading-tight"><b className="block text-[18px] tracking-[-0.01em]">{name}</b><span className="mt-1 block text-[15px] leading-snug text-ti-dim [overflow-wrap:anywhere]">{text}</span></span></>;
/** Primero pregunta si es contacto o soporte y después abre el formulario. `ways` agrega WhatsApp y correo. */
export function WriteUs({ ways, ...form }) {
  const [kind, setKind] = useState('');
  const top = useRef(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) top.current?.focus({ preventScroll: true }); }, [kind]);
  const pick = (next) => { moved.current = true; setKind(next); };
  if (!kind) {
    return (
      <div key="elegir" className="ti-fade-in">
        <p ref={top} tabIndex={-1} className="m-0 mb-4 text-[17px] text-ti-dim outline-none">Elige cómo prefieres hacerlo.</p>
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {Object.entries(KINDS).map(([id, [name, text, Icon]]) => <button key={id} type="button" onClick={() => pick(id)} className={CHOICE}><Choice name={name} text={text}><Icon size={52} /></Choice></button>)}
          {ways ? <><a href={WHATSAPP} target="_blank" rel="noreferrer" className={CHOICE}><Choice name="WhatsApp" text={SITE.whatsappDisplay}><WhatsAppMark size={52} /></Choice></a><a href={MAIL} className={CHOICE}><Choice name="Correo" text={SITE.supportEmail}><GmailMark size={52} /></Choice></a></> : null}
        </div>
      </div>
    );
  }
  const [name, text, Icon] = KINDS[kind];
  return (
    <div key={kind} className="ti-fade-in">
      <div className="mb-5 flex items-center gap-3">
        <IconButton label="Elegir otra opción" icon={ChevronLeft} className="-ml-2" onClick={() => pick('')} />
        <Icon size={44} />
        <p ref={top} tabIndex={-1} className="m-0 min-w-0 leading-tight outline-none"><b className="block text-[19px]">{name}</b><span className="text-[15px] text-ti-dim">{text}</span></p>
      </div>
      <TicketForm contact={kind === 'contacto'} {...form} />
    </div>
  );
}
