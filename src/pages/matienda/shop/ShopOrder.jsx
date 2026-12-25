import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { Ban, CircleCheckBig, ClipboardCheck, Copy, CreditCard, Link as LinkIcon, MapPin, MessagesSquare, Package, PackageCheck, ShoppingBag, Star, TicketPercent, Truck } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { ONLINE_METHODS, ORDER_STATUS, PAYMENT_STATUS, PAY_METHODS, money, orderMessage, orderPath, showCode, storePath, whatsappUrl } from '../../../core/matienda';
import { copyText, shopApi, uploadOrderImage, when } from '../api';
import { ChatDock, ChatHead, Thread } from '../Conversation';
import { useOrderLive } from '../live';
import { Button, Card, Empty, Loading, Modal, Notice, Photo, Quick, Stars, Tabs, Tag, Toasts } from '../ui';
import { useToast } from '../toast';
import { Presence } from '../stage';
import { useWide } from '../motion';
import ReviewForm from './ReviewForm';
import WhatsApp from './WhatsApp';
import { ShopFrame } from './ShopLayout';
import { keepOrder, readLocal, shopColors, writeLocal } from './shop';

const STEPS = [['nuevo', 'Recibido', ShoppingBag], ['confirmado', 'Confirmado', ClipboardCheck], ['preparando', 'Preparando', Package], ['enviado', 'En camino', Truck], ['entregado', 'Entregado', CircleCheckBig]];
const QUICK = ['¿Cuándo llega?', 'Ya hice el pago', 'Quiero cambiar algo'];

export default function ShopOrder() {
  return <Toasts><OrderView /></Toasts>;
}

function OrderView() {
  const { slug, token } = useParams();
  const [params, setParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const { state: from } = useLocation();
  const [note, setNote] = useState(from?.paid ? 'Recibimos tu pago. ¡Gracias!' : '');
  const [busy, setBusy] = useState('');
  const [tab, setTab] = useState('productos');
  const [typing, setTyping] = useState(false);
  // Qué se está calificando: { id: '' } es la tienda; con id, un producto.
  const [rating, setRating] = useState(null);
  const wide = useWide(768);
  const toast = useToast();
  const timer = useRef(0);
  const paid = params.get('payment_id');

  const load = useCallback(() => shopApi(`/orders/${token}`).then((data) => { setOrder(data); setError(''); keepOrder(slug, token); }, (err) => setError(err.message)), [slug, token]);
  // Lo de siempre llega en vivo; esto es un respaldo por si la conexión se cae.
  useEffect(() => { load(); const again = setInterval(() => { if (!document.hidden) load(); }, 45000); return () => { clearInterval(again); clearTimeout(timer.current); }; }, [load]);
  useOrderLive(token, (event) => {
    if (event.type !== 'escribe') { if (event.type === 'mensajes') setTyping(false); load(); return; }
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTyping(false), 4000);
  });
  // Al recibir el pedido se pide la nota una sola vez; después queda el botón en la página.
  const ask = order?.status === 'entregado' && order.store.reviews_on && !order.rated;
  useEffect(() => {
    const key = `matienda_nota_${token}`;
    if (!ask || readLocal(key, false)) return undefined;
    const later = setTimeout(() => { writeLocal(key, true); setRating({ id: '' }); }, 1200);
    return () => clearTimeout(later);
  }, [ask, token]);
  // Landa Pay devuelve aquí con ?payment_id=…: el servidor le pregunta si el pago quedó.
  useEffect(() => {
    if (!paid) return;
    shopApi(`/orders/${token}/verify`, { method: 'POST', body: { id: paid } }).then((data) => { setOrder(data); setNote({ pagado: 'Recibimos tu pago. ¡Gracias!', pendiente: 'Tu pago está en proceso. Esta página se actualiza sola.', rechazado: 'El pago no pasó. Puedes intentarlo otra vez.' }[data.payment_status] || ''); }, (err) => setNote(err.message)).finally(() => setParams((old) => { old.delete('payment_id'); old.delete('payment_link_id'); return old; }, { replace: true }));
  }, [paid, setParams, token]);

  const seo = <SeoHead path={orderPath(slug, token)} site={order?.store.name} title={order?.unread ? `(${order.unread}) Tu pedido` : 'Tu pedido'} noindex />;
  if (!order) return <div className="grid h-dvh place-items-center bg-white font-ti text-ti-ink">{seo}{error ? <Empty art="bag" title="No encontramos tu pedido" text={error}><Button to={storePath(slug)} variant="dark">Ir a la tienda</Button></Empty> : <Loading />}</div>;

  const { store } = order;
  const quote = order.kind === 'cotizacion';
  const at = STEPS.findIndex(([id]) => id === order.status);
  const waiting = quote && order.status === 'nuevo';
  const dead = order.status === 'cancelado';
  const moving = !dead && order.status !== 'entregado';
  const rates = order.status === 'entregado' && store.reviews_on;
  const copyCode = async () => toast(await copyText(showCode(order.code)) ? 'Código copiado' : 'No se pudo copiar');
  const noted = (id) => (value) => setOrder((old) => (id ? { ...old, items: old.items.map((item) => (item.product_id === id ? { ...item, rated: value } : item)) } : { ...old, rated: value }));
  const run = async (key, work) => { setBusy(key); setNote(''); try { await work(); } catch (err) { setNote(err.message); } finally { setBusy(''); } };
  const send = async (message) => { const next = await shopApi(`/orders/${token}/messages`, { method: 'POST', body: message }); setOrder((old) => ({ ...old, messages: next.messages })); };
  const quiet = (path) => { shopApi(`/orders/${token}/${path}`, { method: 'POST' }).catch(() => {}); };
  const accepted = order.messages.some((item) => item.author === 'cliente' && item.body.startsWith('Acepto la cotización'));
  const headline = dead ? 'Pedido cancelado' : order.quoted && waiting ? 'Tu cotización está lista' : waiting ? 'Recibimos tu solicitud' : order.status === 'nuevo' ? 'Recibimos tu pedido' : ORDER_STATUS[order.status].client.replace(/\.$/, '');
  const setChat = (open) => setParams((old) => { const now = new URLSearchParams(old); if (open) now.set('chat', '1'); else now.delete('chat'); return now; }, { replace: true });
  const whatsapp = store.whatsapp ? whatsappUrl(store.whatsapp, orderMessage(`Hola, ${store.name}. Te escribo por ${quote ? 'esta cotización' : 'este pedido'}:`, order, order.currency, window.location.origin + orderPath(slug, token))) : '';
  const payable = !dead && (order.payment_method || order.can_pay);
  const Icon = dead ? Ban : STEPS[at][2];
  const share = async () => toast(await copyText(window.location.origin + orderPath(slug, token)) ? 'Enlace copiado. Guárdalo para volver aquí.' : 'No se pudo copiar');
  const pay = order.can_pay ? <Button variant="shop" size="lg" icon={CreditCard} className="w-full" busy={busy === 'pay'} onClick={() => run('pay', async () => { const { url } = await shopApi(`/orders/${token}/pay`, { method: 'POST' }); window.location.assign(url); })}>Pagar {money(order.total, order.currency)}</Button> : null;

  return (
    <ShopFrame store={store}>
      {seo}
      <main className="min-h-[calc(100dvh-60px)] bg-[#f4f4f6]">
        <section className={`relative overflow-hidden ${dead ? 'bg-ti-ink text-white' : 'bg-linear-to-br from-[var(--shop)] to-[color-mix(in_oklab,var(--shop)_74%,var(--shop-far))] text-[var(--shop-ink)]'}`}>
          <span aria-hidden="true" className="absolute -right-16 -top-32 size-80 rounded-full bg-white/10" /><span aria-hidden="true" className="absolute -bottom-40 right-[28%] size-72 rounded-full bg-white/7 max-md:hidden" />
          <div className="relative mx-auto max-w-[1240px] px-4 pb-6 pt-5 md:px-6 md:pb-9 md:pt-8">
            <div className="flex items-center gap-4 md:gap-6">
              <span aria-hidden="true" className="relative grid size-16 shrink-0 place-items-center md:size-22">{moving ? <span className="ti-ping absolute inset-0 rounded-full bg-white" /> : null}<span key={order.status} className="ti-pop-in relative grid size-full place-items-center rounded-full bg-white text-ti-ink shadow-[0_10px_30px_rgb(10_10_20/0.2)]"><Icon size={wide ? 40 : 30} strokeWidth={1.9} /></span></span>
              <div className="min-w-0"><h1 key={headline} aria-live="polite" className="ti-rise m-0 text-balance text-[25px] font-bold leading-[1.12] tracking-[-0.03em] md:text-[40px]">{headline}</h1>
                <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 text-[15px] font-medium md:text-[17px]"><button type="button" onClick={copyCode} aria-label={`Copiar el código ${showCode(order.code)}`} className="ti-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[9px] border-0 bg-transparent p-0 font-bold tracking-[0.04em] text-current focus-visible:outline-2 focus-visible:outline-current">{showCode(order.code)}<Copy size={15} aria-hidden="true" /></button><span>{when(order.created_at)}</span></p></div>
            </div>
            {dead ? null : (
              <ol aria-label="Avance" className="m-0 mt-5 grid list-none grid-cols-5 gap-1.5 p-0 md:mt-8 md:gap-2.5">
                {STEPS.map(([id, name], index) => <li key={id} aria-current={index === at ? 'step' : undefined} className={`flex min-w-0 flex-col ${index > 2 ? 'max-sm:items-end' : ''}`}><span className="block h-2 w-full overflow-hidden rounded-full bg-black/18"><span style={{ transitionDelay: `${index * 70}ms` }} className={`block h-full origin-left rounded-full bg-white transition-transform duration-700 ${index > at ? 'scale-x-0' : index === at && moving ? 'ti-filling' : ''}`} /></span><span className={`mt-2 block truncate text-[14px] md:text-[15px] ${index === at ? 'font-bold max-sm:w-max max-sm:overflow-visible' : 'max-sm:sr-only'}`}>{name}</span></li>)}
              </ol>
            )}
          </div>
        </section>
        <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-4 md:px-6 md:pt-6">
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
            <div className="flex min-w-0 flex-col gap-3.5 md:gap-4">
              {note ? <Notice tone={note.startsWith('Recibimos') ? 'ok' : 'warn'}>{note}</Notice> : null}
              <div className="grid grid-cols-2 gap-2.5">
                <Quick icon={MessagesSquare} tone="orange" count={order.unread} className="lg:!hidden" onClick={() => setChat(true)}>Mensajes</Quick>
                {whatsapp ? <Quick icon={WhatsApp} tone="green" href={whatsapp}>WhatsApp</Quick> : null}
                <Quick icon={LinkIcon} tone="blue" onClick={share} className={whatsapp ? 'max-lg:col-span-2 max-lg:min-h-12' : ''}>Copiar enlace del pedido</Quick>
              </div>
              {waiting && order.quoted ? (accepted ? <Notice tone="ok">Aceptaste la cotización. La tienda te confirma pronto.</Notice> : <Button variant="shop" size="lg" className="w-full" busy={busy === 'accept'} onClick={() => run('accept', () => send({ body: `Acepto la cotización por ${money(order.total, order.currency)}.` }))}>Aceptar cotización por {money(order.total, order.currency)}</Button>) : null}
              {rates ? <button type="button" onClick={() => setRating({ id: '' })} className="ti-press flex w-full cursor-pointer items-center gap-3 rounded-[20px] border border-ti-line bg-white p-4 text-left text-ti-ink focus-visible:outline-2 focus-visible:outline-ti-ink"><span className="min-w-0 flex-1"><b className="block text-[16px] leading-snug">{order.rated ? `Tu nota para ${store.name}` : `¿Cómo te atendió ${store.name}?`}</b><span className="text-[14px] text-ti-dim">{order.rated ? 'Toca para cambiarla' : 'Califica con un toque'}</span></span><Stars value={order.rated} size={22} className="shrink-0" /></button> : null}
              <Card className="overflow-hidden">
                <div className="border-b border-ti-line px-1.5 [&_button]:flex-1 [&_button]:whitespace-nowrap max-sm:[&_button]:!px-1.5"><Tabs shop label="Ver del pedido" value={tab} onChange={setTab} items={[['productos', 'Productos', order.items.length], ...(payable ? [['pago', 'Pago']] : []), ['entrega', 'Entrega']]} /></div>
                <div key={tab} className="ti-rise px-4 py-3 md:px-5 md:py-4">
                  {tab === 'productos' ? <>
                    <ul className="m-0 list-none p-0">{order.items.map((item) => <li key={item.id} className="flex flex-wrap items-center gap-3 border-t border-ti-line py-3 first:border-0 first:pt-1"><Photo src={item.image} name={item.name} className="size-16 shrink-0 rounded-[16px] bg-ti-soft" /><span className="min-w-0 flex-1 basis-36"><span className="block font-semibold leading-snug">{item.name}</span><span className="block text-[14px] text-ti-dim">{[item.variant, `${item.quantity} ${item.quantity === 1 ? 'unidad' : 'unidades'}`].filter(Boolean).join(', ')}</span>{item.sku ? <span className="block text-[13px] text-ti-dim">Ref. {item.sku}</span> : null}</span>{order.blind ? null : <b className="tabular-nums">{money(item.price * item.quantity, order.currency)}</b>}{rates && item.product_id ? (item.rated ? <button type="button" aria-label={`Cambiar tu nota de ${item.name}`} onClick={() => setRating({ id: item.product_id, name: item.name, value: item.rated })} className="ti-press min-h-9 cursor-pointer rounded-[9px] border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-ti-ink"><Stars value={item.rated} size={18} /></button> : <Button onClick={() => setRating({ id: item.product_id, name: item.name, value: 0 })} size="sm" icon={Star}>Calificar</Button>) : null}</li>)}</ul>
                    {order.blind ? <p className="m-0 border-t border-ti-line pt-3 text-ti-dim">La tienda te confirma el precio aquí y por correo.</p> : (
                      <dl className="m-0 border-t border-ti-line pt-3">
                        {order.discount ? <div className="flex justify-between py-0.5"><dt className="flex items-center gap-1.5 text-ti-dim"><TicketPercent size={16} aria-hidden="true" />Cupón {order.coupon}</dt><dd className="m-0 font-semibold text-ti-ok">−{money(order.discount, order.currency)}</dd></div> : null}
                        <div className="flex justify-between py-0.5"><dt className="text-ti-dim">Envío</dt><dd className="m-0">{order.shipping ? money(order.shipping, order.currency) : order.delivery === 'recoger' ? 'Recoges en la tienda' : order.free_shipping ? 'Gratis' : 'Por confirmar'}</dd></div>
                        <div className="flex justify-between py-1 text-[21px] font-bold"><dt>{waiting && !order.quoted ? 'Total estimado' : 'Total'}</dt><dd className="m-0 tabular-nums">{money(order.total, order.currency)}</dd></div>
                      </dl>
                    )}
                    {pay ? <div className="mt-3">{pay}</div> : null}
                  </> : null}
                  {tab === 'pago' ? <>
                    <div className="flex items-center justify-between gap-3"><span><span className="block text-[14px] text-ti-dim">{[PAY_METHODS[order.payment_method]?.name || 'Pago en línea', ONLINE_METHODS[order.paid_with]].filter(Boolean).join(' con ')}</span><b className="text-[26px] tracking-[-0.02em]">{money(order.total, order.currency)}</b></span><Tag tone={{ pagado: 'green', rechazado: 'red' }[order.payment_status] || 'orange'}>{PAYMENT_STATUS[order.payment_status]}</Tag></div>
                    {order.pay_text && order.payment_status !== 'pagado' ? <><p className="m-0 mt-3 whitespace-pre-line rounded-[16px] bg-ti-soft p-4 text-[17px]">{order.pay_text}</p><p className="m-0 mt-2.5 text-[15px] text-ti-dim">Cuando pagues, manda la foto del comprobante por Mensajes.</p></> : null}
                    {pay ? <div className="mt-4">{pay}</div> : null}
                  </> : null}
                  {tab === 'entrega' ? <div className="flex items-start gap-3 py-1"><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-ti-soft">{order.delivery === 'recoger' ? <PackageCheck size={21} /> : <MapPin size={21} />}</span><p className="m-0 min-w-0"><b className="block">{order.delivery === 'recoger' ? 'Recoges en la tienda' : 'Envío a domicilio'}</b><span className="block break-words text-ti-dim">{order.delivery === 'recoger' ? 'La tienda te avisa cuando esté listo.' : [order.address, order.city].filter(Boolean).join(', ')}</span><span className="mt-2 block break-words text-ti-dim">El resumen llegó a {order.customer_email}.</span>{order.notes ? <span className="mt-2 block whitespace-pre-line">Tu nota: {order.notes}</span> : null}</p></div> : null}
                </div>
              </Card>
            </div>
            <ChatDock open={params.get('chat') === '1'} onClose={() => setChat(false)} className="sticky top-[92px] h-[calc(100dvh-116px)] max-h-[820px]" head={(close) => <ChatHead name={store.name} photo={store.logo} text={typing ? 'Escribiendo…' : 'Te responde aquí y por correo'} back={close} />}>
              <Thread shop mine="cliente" messages={order.messages} typing={typing} quick={QUICK} onSend={send} onPhoto={(file) => uploadOrderImage(token, file)} onRead={() => quiet('read')} onTyping={() => quiet('typing')} empty={`Escríbele a ${store.name} si tienes dudas o quieres cambiar algo.`} />
            </ChatDock>
          </div>
        </div>
      </main>
      <Presence>{rating ? <div style={shopColors(store.color)}><Modal title={rating.id ? rating.name : 'Tu opinión'} onClose={() => setRating(null)}><ReviewForm key={rating.id} path={`/stores/${store.slug}/${rating.id ? `products/${rating.id}/` : ''}reviews`} order={token} rating={rating.id ? rating.value : order.rated} title={rating.id ? '¿Qué te pareció?' : `¿Cómo te atendió ${store.name}?`} onRate={noted(rating.id)} onDone={() => { setRating(null); toast('Gracias por tu opinión'); }} /></Modal></div> : null}</Presence>
    </ShopFrame>
  );
}
