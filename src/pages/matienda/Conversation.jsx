import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, CheckCheck, Clock3, ImagePlus, Send, X } from 'lucide-react';
import { useStore } from './store';
import { useWide } from './motion';
import { uploadImage, clock, dayName } from './api';
import { Avatar, IconButton, Notice } from './ui';

const NEAR = 5 * 60 * 1000;
const joined = (a, b) => a && b && a.author === b.author && a.author !== 'sistema' && new Date(b.created_at) - new Date(a.created_at) < NEAR && dayName(a.created_at) === dayName(b.created_at);

function Bubble({ item, own, shop, first, last }) {
  const Tick = item.sending ? Clock3 : item.read ? CheckCheck : Check;
  const mine = shop ? 'bg-[var(--shop)] text-[var(--shop-ink)]' : 'bg-ti-ink text-white';
  return (
    <div className={`${item.sending ? 'ti-bubble' : ''} max-w-[84%] overflow-hidden rounded-[20px] text-[16px] leading-snug shadow-[0_1px_1.5px_rgb(23_23_27/0.13)] ${first ? 'mt-2' : 'mt-[3px]'} ${own ? `self-end ${mine} ${last ? 'rounded-br-[6px]' : ''}` : `self-start bg-white text-ti-ink ${last ? 'rounded-bl-[6px]' : ''}`}`}>
      {item.image ? <a href={item.image} target="_blank" rel="noreferrer" className="block bg-white"><img src={item.image} alt="Foto enviada. Ábrela para verla grande" className="mx-auto block max-h-72 max-w-full object-contain" /></a> : null}
      <p className="m-0 flow-root whitespace-pre-wrap break-words px-3.5 pb-2 pt-2">
        {item.body}
        <span className={`float-right ml-3 mt-1.5 inline-flex translate-y-0.5 items-center gap-1 text-[12px] leading-none ${own ? '' : 'text-ti-dim'}`}>{clock(item.created_at)}{own ? <Tick size={15} strokeWidth={2.4} aria-label={item.sending ? 'Enviando' : item.read ? 'Leído' : 'Enviado'} className={item.read ? '' : 'opacity-75'} /> : null}</span>
      </p>
    </div>
  );
}

/**
 * Chat de un pedido, estilo WhatsApp. `mine` dice de qué lado está quien mira: 'tienda' o 'cliente'.
 * onSend({ body, image }), onPhoto(archivo) devuelve la dirección, onRead y onTyping avisan al otro lado.
 */
export function Thread({ messages, mine, onSend, onPhoto, onRead, onTyping, typing, quick = [], empty, shop }) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState([]);
  const [error, setError] = useState('');
  const list = useRef(null);
  const box = useRef(null);
  const pin = useRef(true);
  const told = useRef(0);
  const other = mine === 'tienda' ? 'cliente' : 'tienda';
  const all = [...messages, ...sending];
  const pending = messages.filter((item) => item.author === other && !item.read).length;

  // Sigue abajo mientras se esté leyendo lo último; si subieron a leer algo viejo, no los mueve.
  useLayoutEffect(() => {
    const el = list.current;
    if (el && pin.current) el.scrollTop = el.scrollHeight;
  }, [all.length, typing]);
  useEffect(() => {
    const watch = new ResizeObserver(() => { if (pin.current && list.current) list.current.scrollTop = list.current.scrollHeight; });
    watch.observe(list.current);
    return () => watch.disconnect();
  }, []);

  const read = useRef(onRead);
  useEffect(() => { read.current = onRead; });
  useEffect(() => {
    if (!pending) return undefined;
    const see = () => { if (!document.hidden) read.current?.(); };
    see();
    document.addEventListener('visibilitychange', see);
    return () => document.removeEventListener('visibilitychange', see);
  }, [pending]);

  async function send(message) {
    const id = `${Date.now()}-${Math.random()}`;
    pin.current = true;
    setError('');
    setSending((old) => [...old, { ...message, id, author: mine, sending: true, created_at: new Date().toISOString() }]);
    try {
      await onSend(message);
    } catch (err) {
      setError(err.message);
      if (message.body) setBody((old) => old || message.body);
    } finally {
      setSending((old) => old.filter((item) => item.id !== id));
    }
  }
  function submit(event) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    setBody('');
    told.current = 0;
    box.current?.focus();
    send({ body: text });
  }
  async function photo(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setError('');
    try { await send({ body: '', image: await onPhoto(file) }); } catch (err) { setError(err.message); }
  }
  function type(event) {
    setBody(event.target.value);
    if (event.target.value && Date.now() - told.current > 2500) { told.current = Date.now(); onTyping?.(); }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={list} role="log" aria-label="Mensajes" tabIndex={0} onScroll={(event) => { const el = event.currentTarget; pin.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }} onLoadCapture={() => { if (pin.current) list.current.scrollTop = list.current.scrollHeight; }} className="ti-chat flex min-h-0 flex-1 flex-col overflow-y-auto [&>*]:shrink-0 overscroll-contain px-3.5 pb-3 pt-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">
        <span className="mt-auto" />
        {all.map((item, index) => {
          const before = all[index - 1];
          const newDay = !before || dayName(before.created_at) !== dayName(item.created_at);
          return (
            <Fragment key={item.id}>
              {newDay ? <p className="m-0 my-2 self-center rounded-full bg-white/85 px-3 py-1 text-[13px] font-semibold text-ti-dim shadow-[0_1px_1px_rgb(23_23_27/0.08)] first-letter:uppercase">{dayName(item.created_at)}</p> : null}
              {item.author === 'sistema'
                ? <p className="m-0 my-1.5 max-w-[88%] self-center rounded-[12px] bg-ti-tint px-3 py-1.5 text-center text-[14px] leading-snug text-[#7a3210]">{item.body} <span className="whitespace-nowrap text-[12px]">{clock(item.created_at)}</span></p>
                : <Bubble item={item} own={item.author === mine} shop={shop} first={!joined(before, item)} last={!joined(item, all[index + 1])} />}
            </Fragment>
          );
        })}
        {all.length ? null : <p className="m-0 mb-auto max-w-[30ch] self-center rounded-[16px] bg-white/85 px-4 py-3 text-center text-[15px] text-ti-dim">{empty || 'Todavía no hay mensajes.'}</p>}
        {typing ? <span role="status" className="ti-bubble ti-dots mt-2 flex w-fit items-center gap-1 self-start rounded-[20px] rounded-bl-[6px] bg-white px-4 py-3.5 text-ti-dim"><span className="sr-only">Escribiendo</span><i /><i /><i /></span> : null}
      </div>
      {error ? <div className="p-2"><Notice>{error}</Notice></div> : null}
      {onSend ? (
        <form onSubmit={submit} className="shrink-0 border-t border-ti-line bg-white pb-[env(safe-area-inset-bottom)]">
          {quick.length && !body ? <div className="flex gap-2 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none]">{quick.map((text) => <button key={text} type="button" onClick={() => { setBody(text); box.current?.focus(); }} className="ti-press min-h-9 shrink-0 cursor-pointer rounded-full border border-ti-line bg-ti-soft px-3.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-ti-ink">{text}</button>)}</div> : null}
          <div className="flex items-end gap-1.5 p-2.5">
            {onPhoto ? <label title="Enviar una foto" className="ti-press grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ti-dim focus-within:outline-2 focus-within:outline-ti-ink hover:bg-black/5"><ImagePlus size={22} aria-hidden="true" /><span className="sr-only">Enviar una foto</span><input type="file" accept="image/*" className="sr-only" onChange={photo} /></label> : null}
            <textarea ref={box} aria-label="Escribe un mensaje" rows={1} value={body} onChange={type} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} maxLength={1000} placeholder="Escribe un mensaje" className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-[22px] border border-transparent bg-[#f0f0f3] px-4 py-2.5 text-[16px] leading-snug focus:border-ti-ink focus:outline-none" />
            <button type="submit" aria-label="Enviar" disabled={!body.trim()} className={`ti-press grid size-11 shrink-0 cursor-pointer place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${shop ? 'bg-[var(--shop)] text-[var(--shop-ink)]' : 'bg-ti-accent text-white'}`}><Send size={19} aria-hidden="true" /></button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

/** Con quién se habla. `back` es el botón de volver o cerrar. */
export function ChatHead({ name, text, photo, back, children }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 border-b border-ti-line bg-white px-2.5 py-2">
      {back}
      {photo ? <img src={photo} alt="" className="size-10 shrink-0 rounded-full object-cover" /> : <Avatar name={name} size="size-10 text-[16px]" />}
      <span className="min-w-0 flex-1"><b className="block truncate text-[17px] leading-tight">{name}</b><span className="block truncate text-[14px] text-ti-dim">{text}</span></span>
      {children}
    </div>
  );
}

/** El chat a la vista: al lado en computador; en celular, una pantalla completa que sube al tocar Mensajes. */
export function ChatDock({ open, onClose, className, head, children }) {
  const wide = useWide();
  const ref = useRef(null);
  const full = open && !wide;
  useEffect(() => {
    const dialog = ref.current;
    if (!full || !dialog) return undefined;
    dialog.showModal();
    return () => dialog.close();
  }, [full]);
  if (wide) return <section aria-label="Mensajes" className={`flex min-h-[420px] flex-col overflow-hidden rounded-[24px] border border-ti-line bg-white shadow-[0_10px_34px_rgb(23_23_27/0.07)] ${className}`}>{head(null)}<div className="min-h-0 flex-1">{children}</div></section>;
  return full ? (
    <dialog ref={ref} aria-label="Mensajes" onCancel={(event) => { event.preventDefault(); onClose(); }} className="ti-chat-full m-0 flex h-dvh max-h-none w-full max-w-none flex-col border-0 bg-white p-0 font-ti text-ti-ink">
      {head(<IconButton label="Cerrar mensajes" icon={X} onClick={onClose} />)}<div className="min-h-0 flex-1">{children}</div>
    </dialog>
  ) : null;
}

export const BackTo = ({ onClick }) => <IconButton label="Volver a los mensajes" icon={ArrowLeft} className="md:!hidden" onClick={onClick} />;

const QUICK = ['Hola, ¿en qué te ayudo?', 'Ya lo estamos preparando.', '¿Me confirmas tu dirección?', 'Gracias por tu compra.'];

/** El chat desde el panel de la tienda. */
export default function Conversation({ order, canReply, onMessages }) {
  const { call, token, store, hear } = useStore();
  const [typing, setTyping] = useState(false);
  const last = order.messages.at(-1)?.id;
  useEffect(() => {
    let timer = 0;
    const stop = hear((event) => {
      if (event.type !== 'escribe' || event.id !== order.id) return;
      setTyping(true);
      clearTimeout(timer);
      timer = setTimeout(() => setTyping(false), 4000);
    });
    return () => { stop(); clearTimeout(timer); };
  }, [hear, order.id, last]);
  const quiet = useCallback((path) => { call(`/orders/${order.id}/${path}`, { method: 'POST' }).catch(() => {}); }, [call, order.id]);
  const send = async (message) => { const next = await call(`/orders/${order.id}/messages`, { method: 'POST', body: message }); setTyping(false); onMessages(next.messages); };
  return (
    <Thread
      key={order.id} mine="tienda" messages={order.messages} typing={typing} quick={canReply ? QUICK : []} empty="Escríbele al cliente. Le llega aquí y a su correo."
      onSend={canReply ? send : null} onPhoto={canReply ? (file) => uploadImage(token, store.id, file) : null} onRead={canReply ? () => quiet('read') : null} onTyping={() => quiet('typing')}
    />
  );
}
