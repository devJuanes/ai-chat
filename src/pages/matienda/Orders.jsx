import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Ban, Check, Mail, MapPin, MessageCircle, MessagesSquare, Package, PackageCheck, Phone, SlidersHorizontal, TicketPercent, Truck, X } from 'lucide-react';
import { TIENDA_ORDERS } from '../../lib/matiendaPaths';
import { ONLINE_METHODS, ORDER_STATUS, PAYMENT_STATUS, PAY_METHODS, money, orderMessage, orderPath, showCode, toCents, whatsappUrl } from '../../core/matienda';
import { prettyPhone } from '../../core/countries';
import Conversation, { ChatDock, ChatHead } from './Conversation';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction } from './toast';
import { Avatar, Button, Card, Confirm, Count, Empty, FilterFoot, IconButton, Modal, MoneyField, Notice, PageTitle, Photo, Quick, SearchField, Select, Skeleton, Tabs, Tag, Tile, Toggle } from './ui';
import { when } from './api';

const kindName = (order) => (order.kind === 'cotizacion' ? 'Cotización' : 'Pedido');

const ACTION = { confirmado: 'Confirmar', preparando: 'Empezar a preparar', enviado: 'Marcar enviado', entregado: 'Marcar entregado' };
const SHORT = { confirmado: 'Confirmar', preparando: 'Preparar', enviado: 'Enviar', entregado: 'Entregar' };
const NEXT_ICON = { confirmado: Check, preparando: Package, enviado: Truck, entregado: PackageCheck };

const DATES = [['', 'Cualquier fecha'], ['hoy', 'Hoy'], ['7', 'Últimos 7 días'], ['30', 'Últimos 30 días'], ['mes', 'Este mes']];
const KINDS = { pedido: 'Solo pedidos', cotizacion: 'Solo cotizaciones' };
/** Los filtros de esta tienda: solo lo que ofrece o ya tiene. Los que no dejan elegir nada no salen. */
function filtersOf(has, params) {
  const pick = (key, list) => list.concat(params.get(key) && !list.some(([id]) => id === params.get(key)) ? [[params.get(key), ALL[key]?.(params.get(key)) || params.get(key)]] : []);
  const kinds = pick('kind', has.kinds.map((id) => [id, KINDS[id]]));
  const pays = pick('pay', has.pays.map((id) => [id, PAYMENT_STATUS[id]]));
  const methods = pick('method', has.methods.map(({ id, off }) => [id, `${PAY_METHODS[id].name}${off ? ' (desactivada)' : ''}`]));
  const paid = pick('with', (has.paid || []).map((id) => [id, ONLINE_METHODS[id]]));
  return {
    ...(kinds.length > 1 || params.get('kind') ? { kind: ['Tipo', [['', 'Pedidos y cotizaciones'], ...kinds]] } : null),
    date: ['Fecha', DATES],
    ...(pays.length > 1 || params.get('pay') ? { pay: ['Estado del pago', [['', 'Cualquier pago'], ...pays]] } : null),
    ...(methods.length > 1 || params.get('method') ? { method: ['Forma de pago', [['', 'Todas las formas'], ...methods]] } : null),
    ...(paid.length ? { with: ['Pagó en línea con', [['', 'Cualquier medio'], ...paid]] } : null),
    sort: ['Ordenar por', SORTS],
  };
}
const ALL = { kind: (id) => KINDS[id], pay: (id) => PAYMENT_STATUS[id], method: (id) => PAY_METHODS[id]?.name, with: (id) => ONLINE_METHODS[id] };
/** "Pago en línea con Nequi", "Contra entrega". */
const payName = (order) => [PAY_METHODS[order.payment_method]?.name || (order.paid_with ? 'Pago en línea' : ''), ONLINE_METHODS[order.paid_with]].filter(Boolean).join(' con ');
const SORTS = [['', 'Más recientes'], ['viejos', 'Más antiguos'], ['valor', 'Mayor valor']];
/** Desde qué momento cuenta la fecha elegida, con la hora de quien mira. */
function sinceOf(id) {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  if (id === '7' || id === '30') day.setDate(day.getDate() - Number(id) + 1);
  else if (id === 'mes') day.setDate(1);
  else if (id !== 'hoy') return '';
  return day.toISOString();
}

const flat = (value) => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Marca en el texto lo que se buscó. */
function Hit({ text, q }) {
  const at = q ? flat(text).indexOf(flat(q)) : -1;
  if (at < 0 || flat(text).length !== text.length) return text;
  return <>{text.slice(0, at)}<mark className="rounded-[4px] bg-[#ffe0cc] text-inherit">{text.slice(at, at + q.length)}</mark>{text.slice(at + q.length)}</>;
}
/** Por qué salió este pedido, cuando lo buscado no está a la vista. */
function whyOf(row, q) {
  if (!q || flat(row.customer_name).includes(flat(q))) return '';
  if (/^#?\s*\d+$/.test(q) && String(row.number).startsWith(q.replace(/\D/g, ''))) return '';
  const digits = q.replace(/\D/g, '');
  if (/^[\d\s()+.-]+$/.test(q) && digits.length > 2 && row.customer_phone.includes(digits)) return prettyPhone(row.customer_phone);
  if (flat(row.customer_email).includes(flat(q))) return row.customer_email;
  if (row.found) return row.found;
  if (flat(row.city).includes(flat(q))) return row.city;
  return row.code ? `Código ${showCode(row.code)}` : '';
}

export default function Orders() {
  const { call, can } = useStore();
  const [run] = useAction();
  const [params, setParams] = useSearchParams();
  const [more, setMore] = useState(false);
  const ask = new URLSearchParams(params);
  const from = sinceOf(params.get('date'));
  ask.delete('date');
  if (from) ask.set('since', from);
  const { data, error, loading, change } = useLoad(`/orders?${ask}`, ['pedidos', 'mensajes']);
  const set = (changes) => setParams((old) => { const next = new URLSearchParams(old); if (!changes.page) next.delete('page'); for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  // El siguiente paso se da desde aquí. Una cotización sin precio se abre para responderla.
  const forward = (row, status) => {
    const patch = (old) => ({ ...old, items: old.items.map((item) => (item.id === row.id ? { ...item, status } : item)) });
    run(() => change(patch, () => call(`/orders/${row.id}/status`, { method: 'POST', body: { status } }), row.id), { done: `${kindName(row)} #${row.number}: ${ORDER_STATUS[status].name.toLowerCase()}` });
  };
  const q = params.get('q') || '';
  const filters = filtersOf(data?.filters || { kinds: [], pays: [], methods: [] }, params);
  const active = Object.keys(filters).filter((key) => key !== 'sort' && params.get(key));
  if (params.get('unread')) active.push('unread');
  const labelOf = (key) => (key === 'unread' ? 'Mensajes sin leer' : filters[key][1].find(([id]) => id === params.get(key))?.[1] || '');
  const clear = () => set({ ...Object.fromEntries(['kind', 'date', 'pay', 'method', 'with', 'sort'].map((key) => [key, ''])), unread: '' });
  const total = data ? Object.values(data.counts).reduce((sum, n) => sum + n, 0) : undefined;

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageTitle title="Pedidos" text="Lo que te compran y las cotizaciones que te piden." />
      <div className="mb-3 flex gap-2">
        <SearchField label="Buscar pedidos" placeholder="Cliente, código o teléfono" value={q} busy={loading} onSearch={(value) => set({ q: value })} className="flex-1" />
        {['date', 'pay'].filter((key) => filters[key]).map((key) => <Select key={key} hideLabel className="w-48 max-lg:hidden" label={filters[key][0]} value={params.get(key) || ''} onChange={(event) => set({ [key]: event.target.value })} options={filters[key][1]} />)}
        <div className="relative shrink-0"><Button short variant="dark" iconEnd={SlidersHorizontal} onClick={() => setMore(true)}>Filtros</Button>{active.length ? <Count n={active.length} className="absolute -right-1 -top-1" /> : null}</div>
      </div>
      {active.length ? (
        <ul aria-label="Filtros puestos" className="m-0 mb-3 flex list-none flex-wrap gap-2 p-0">
          {active.map((key) => <li key={key} className="ti-pop-in"><button type="button" aria-label={`Quitar filtro: ${labelOf(key)}`} onClick={() => set({ [key]: '' })} className="ti-press flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#ffe6d5] pl-3.5 pr-2.5 text-[14px] font-semibold text-[#8f3000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink">{labelOf(key)}<X size={16} aria-hidden="true" /></button></li>)}
          {active.length > 1 ? <li><button type="button" onClick={clear} className="min-h-10 cursor-pointer rounded-full px-2.5 text-[14px] font-semibold text-ti-dim hover:text-ti-ink focus-visible:outline-2 focus-visible:outline-ti-ink">Quitar todos</button></li> : null}
        </ul>
      ) : null}
      <Card>
        <div className="border-b border-ti-line px-2"><Tabs label="Estado" value={params.get('status') || ''} onChange={(value) => set({ status: value })} items={[['', 'Todos', total], ...Object.entries(ORDER_STATUS).map(([id, item]) => [id, item.name, data?.counts[id] || 0])]} /></div>
        {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
        {!data && !error ? <Skeleton count={6} /> : null}
        {data && !data.items.length ? (
          total ? <Empty art="bag" title={q ? 'Está en otro estado' : 'No hay pedidos en este estado'} text={q || active.length ? `Hay ${total} en los demás estados.` : ''}><Button onClick={() => set({ status: '' })}>Ver todos</Button></Empty>
            : q || active.length ? <Empty art="bag" title={q ? 'No encontramos ese pedido' : 'Ningún pedido con esos filtros'} text={q ? 'Prueba con otro nombre, código, teléfono o producto.' : ''}>{active.length ? <Button onClick={clear}>Quitar filtros</Button> : null}</Empty>
              : <Empty art="bag" title="Aquí llegan tus pedidos" text="Comparte tu enlace y te avisamos aquí y por correo apenas alguien pida." />
        ) : null}
        <ul className={`m-0 list-none p-0 transition-opacity ${loading ? 'opacity-55' : ''}`}>
          {data?.items.map((row) => {
            const why = whyOf(row, q);
            const next = can('pedidos') && !(row.kind === 'cotizacion' && row.status === 'nuevo') ? ORDER_STATUS[row.status].next.find((id) => id !== 'cancelado') : '';
            return (
              <li key={row.id} className="flex items-center border-t border-ti-line transition-colors first:border-0 hover:bg-ti-soft">
                <Link to={`${TIENDA_ORDERS}/${row.id}`} className="grid min-w-0 flex-1 grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 text-ti-ink no-underline md:grid-cols-[auto_1.5fr_0.8fr_1fr_110px] md:gap-x-4">
                  <span className="max-md:row-span-2"><Avatar name={row.customer_name} /></span>
                  <span className="min-w-0 max-md:row-span-2"><span className="flex items-center gap-2 text-[16px] font-semibold"><span className="truncate"><Hit text={row.customer_name} q={q} /></span>{row.unread ? <span title="Mensajes sin leer" className="shrink-0"><Count n={row.unread} /><span className="sr-only">sin leer</span></span> : null}</span><span className="block truncate text-[14px] text-ti-dim"><span className={row.kind === 'pedido' ? 'max-md:sr-only' : ''}>{kindName(row)} </span>#{row.number}, {row.units} {row.units === 1 ? 'unidad' : 'unidades'}<span className="max-md:hidden">, {when(row.created_at)}</span></span><span className="block truncate text-[14px] text-ti-dim md:hidden">{when(row.created_at)}<span>{row.kind === 'pedido' ? `, ${PAYMENT_STATUS[row.payment_status].toLowerCase()}` : row.city ? `, ${row.city}` : ''}</span></span>{why ? <span className="mt-0.5 block truncate text-[14px] font-medium text-ti-ink"><Hit text={why} q={q} /></span> : null}</span>
                  <span className="justify-self-end max-md:order-last md:justify-self-start"><Tag tone={ORDER_STATUS[row.status].tone}>{ORDER_STATUS[row.status].name}</Tag></span>
                  <span className="text-[14px] text-ti-dim max-md:hidden">{row.kind === 'pedido' ? <>{ONLINE_METHODS[row.paid_with] || PAY_METHODS[row.payment_method]?.name}<br />{PAYMENT_STATUS[row.payment_status]}</> : row.city}</span>
                  <b className="text-right text-[17px] tabular-nums">{money(row.total, row.currency)}</b>
                </Link>
                <span className="hidden w-[150px] shrink-0 pr-4 lg:block">{next ? <Button icon={NEXT_ICON[next]} aria-label={`${ACTION[next]} el ${kindName(row).toLowerCase()} #${row.number}`} className="w-full !px-2" onClick={() => forward(row, next)}>{SHORT[next]}</Button> : null}</span>
              </li>
            );
          })}
        </ul>
        {data && (data.page > 1 || data.more) ? <div className="flex items-center justify-center gap-3 border-t border-ti-line p-3"><Button size="sm" disabled={data.page < 2} onClick={() => set({ page: String(data.page - 1) })}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {data.page}</span><Button size="sm" disabled={!data.more} onClick={() => set({ page: String(data.page + 1) })}>Siguiente</Button></div> : null}
      </Card>
      <Presence>{more ? (
        <Modal title="Filtros" onClose={() => setMore(false)} footer={<FilterFoot n={total} one="pedido" many="pedidos" dirty={active.length > 0 || Boolean(params.get('sort'))} onClear={clear} onClose={() => setMore(false)} />}>
          <div className="flex flex-col gap-4">
            {Object.entries(filters).map(([key, [label, options]]) => <Select key={key} tall label={label} value={params.get(key) || ''} onChange={(event) => set({ [key]: event.target.value })} options={options} />)}
            <Toggle label="Solo con mensajes sin leer" checked={params.get('unread') === '1'} onChange={(on) => set({ unread: on ? '1' : '' })} />
          </div>
        </Modal>
      ) : null}</Presence>
    </div>
  );
}

const PATH = ['nuevo', 'confirmado', 'preparando', 'enviado', 'entregado'];
/** Avance del pedido. En celular solo se lee el nombre del paso actual. */
function Track({ status }) {
  const at = PATH.indexOf(status);
  return (
    <ol aria-label="Avance del pedido" className="m-0 grid min-w-0 flex-1 list-none grid-cols-5 gap-1.5 p-0">
      {PATH.map((id, index) => (
        <li key={id} aria-current={index === at ? 'step' : undefined} className="min-w-0">
          <span className={`block h-2 rounded-full transition-colors duration-500 ${index <= at ? 'bg-[#1fae54]' : 'bg-[#e6e6eb]'}`} />
          <span className={`mt-2 flex items-center gap-1 whitespace-nowrap text-[14px] ${index === at ? 'font-bold' : 'text-ti-dim max-sm:sr-only'}`}>{index < at ? <Check size={14} strokeWidth={3} aria-hidden="true" className="shrink-0 text-ti-ok" /> : null}{ORDER_STATUS[id].name}</span>
        </li>
      ))}
    </ol>
  );
}

const Row = ({ icon, tone, label, children }) => <li className="flex items-center gap-3 border-t border-ti-line py-3 first:border-0"><Tile icon={icon} tone={tone} size="sm" /><span className="min-w-0"><span className="block text-[14px] leading-tight text-ti-dim">{label}</span><span className="block break-words text-[16px] font-semibold leading-snug">{children}</span></span></li>;

export function OrderPage() {
  const { orderId } = useParams();
  const { store, call, can } = useStore();
  const { data: order, error, setData, change } = useLoad(`/orders/${orderId}`, ['pedidos', 'mensajes']);
  const [run, busy] = useAction();
  const [cancelling, setCancelling] = useState(false);
  const [prices, setPrices] = useState({});
  const [shipping, setShipping] = useState(null);
  const [tab, setTab] = useState('productos');
  const [params, setParams] = useSearchParams();
  if (!order) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;

  const act = (path, body, options) => run(async () => {
    let next;
    const send = async () => { next = await call(`/orders/${orderId}/${path}`, { method: 'POST', body }); };
    // El estado y el pago se ven al tocar; los precios de una cotización esperan la respuesta.
    if (path === 'quote') await send(); else await change((old) => ({ ...old, ...body }), send, path);
    if (next) setData(next);
    return next;
  }, options);
  const status = ORDER_STATUS[order.status];
  const manage = can('pedidos');
  const talk = can('mensajes');
  const next = status.next.filter((id) => id !== 'cancelado');
  const quoting = manage && order.kind === 'cotizacion' && order.status === 'nuevo';
  // Mientras se ajustan los precios, el total cambia a la vista.
  const typed = (value, saved) => (value === undefined || value === null ? saved : toCents(value, order.currency) ?? 0);
  const total = quoting ? order.items.reduce((sum, item) => sum + typed(prices[item.id], item.price) * item.quantity, typed(shipping, order.shipping)) : order.total;
  const greeting = orderMessage(`Hola, ${order.customer_name.split(' ')[0]}. Te escribo de ${store.name} por ${order.kind === 'cotizacion' ? 'tu cotización' : 'tu pedido'}:`, order, order.currency || store.currency, `${window.location.origin}${orderPath(store.slug, order.token)}`);
  const whatsapp = whatsappUrl(order.customer_phone, greeting);
  const setChat = (open) => setParams((old) => { const now = new URLSearchParams(old); if (open) now.set('chat', '1'); else now.delete('chat'); return now; }, { replace: true });
  const payable = order.kind === 'pedido' || order.status !== 'nuevo';
  const paid = <Tag tone={{ pagado: 'green', rechazado: 'red' }[order.payment_status] || 'orange'}>{PAYMENT_STATUS[order.payment_status]}</Tag>;

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="mb-4 flex items-center gap-2">
        {manage ? <Link to={TIENDA_ORDERS} aria-label="Volver a pedidos" className="ti-press grid size-11 shrink-0 place-items-center rounded-full bg-white text-ti-ink shadow-[0_1px_4px_rgb(23_23_27/0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><ArrowLeft size={20} aria-hidden="true" /></Link> : null}
        <div className="min-w-0 flex-1 pl-1"><h1 className="m-0 truncate text-[25px] font-bold leading-tight tracking-[-0.03em] md:text-[32px]">{kindName(order)} #{order.number}</h1><p className="m-0 truncate text-[15px] text-ti-dim">{showCode(order.code)}, {order.customer_name}, {when(order.created_at)}</p></div>
        <Tag tone={status.tone} className="!px-3 !py-1.5 !text-[15px]">{status.name}</Tag>
      </div>
      <div className={talk ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]' : ''}>
        <div className="flex min-w-0 flex-col gap-3 md:gap-4">
          <div className="grid grid-cols-2 gap-2.5 lg:hidden">
            {talk ? <Quick icon={MessagesSquare} tone="orange" count={order.unread} onClick={() => setChat(true)}>Mensajes</Quick> : null}
            <Quick icon={MessageCircle} tone="green" href={whatsapp}>WhatsApp</Quick>
          </div>
          {order.status === 'cancelado' ? null : (
            <Card className="flex flex-col gap-4 p-4 md:p-5">
              <div className="flex"><Track status={order.status} /></div>
              {manage && status.next.length ? (
                <div className="grid grid-cols-2 gap-2.5">
                  {next.slice(0, 1).map((id) => <Button key={id} icon={NEXT_ICON[id]} variant={quoting ? 'plain' : 'primary'} busy={busy === id} disabled={Boolean(busy)} className="min-h-12 !px-2 leading-tight" onClick={() => act('status', { status: id }, { key: id, done: 'Listo. Le avisamos al cliente.' })}>{ACTION[id]}</Button>)}
                  {next.slice(1).map((id) => <Button key={id} icon={NEXT_ICON[id]} busy={busy === id} disabled={Boolean(busy)} className="min-h-12 !px-2 leading-tight" onClick={() => act('status', { status: id }, { key: id, done: 'Listo. Le avisamos al cliente.' })}>{ACTION[id]}</Button>)}
                  <Button icon={Ban} variant="danger" className={`min-h-12 !px-2 leading-tight ${next.length % 2 ? '' : 'col-span-2'}`} onClick={() => setCancelling(true)}>Cancelar</Button>
                </div>
              ) : null}
            </Card>
          )}
          <Card className="overflow-hidden">
            <div className="border-b border-ti-line px-1.5 [&_button]:flex-1 [&_button]:whitespace-nowrap max-sm:[&_button]:!px-1.5"><Tabs label="Ver del pedido" value={tab} onChange={setTab} items={[['productos', 'Productos', order.items.length], ['cliente', 'Cliente'], ...(payable ? [['pago', 'Pago']] : [])]} /></div>
            <div key={tab} className="ti-rise px-4 py-3 md:px-5 md:py-4">
              {tab === 'productos' ? <>
                <ul className="m-0 list-none p-0">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 border-t border-ti-line py-3 first:border-0 first:pt-1">
                      <Photo src={item.image} name={item.name} className="size-15 shrink-0 rounded-[14px] bg-ti-soft" />
                      <span className="min-w-0 flex-1 basis-36"><span className="block text-[16px] font-semibold leading-snug">{item.name}</span><span className="block text-[14px] text-ti-dim">{[item.variant, `${item.quantity} ${item.quantity === 1 ? 'unidad' : 'unidades'}`].filter(Boolean).join(', ')}</span></span>
                      {quoting ? <MoneyField sign={false} currency={order.currency} className="w-32" aria-label={`Precio por unidad de ${item.name}`} value={prices[item.id] ?? String(item.price / 100)} onChange={(event) => setPrices({ ...prices, [item.id]: event.target.value })} /> : <b className="text-[16px] tabular-nums">{money(item.price * item.quantity, order.currency)}</b>}
                    </li>
                  ))}
                </ul>
                <dl className="m-0 border-t border-ti-line pt-3 text-[16px]">
                  {order.discount ? <div className="flex items-center justify-between py-1"><dt className="flex items-center gap-1.5 text-ti-dim"><TicketPercent size={16} aria-hidden="true" />Cupón {order.coupon}</dt><dd className="m-0 font-semibold text-ti-ok">−{money(order.discount, order.currency)}</dd></div> : null}
                  <div className="flex items-center justify-between py-1"><dt className="text-ti-dim">Envío</dt><dd className="m-0">{quoting ? <MoneyField sign={false} currency={order.currency} className="w-32" aria-label="Valor del envío" value={shipping ?? String(order.shipping / 100)} onChange={(event) => setShipping(event.target.value)} /> : order.delivery === 'recoger' ? 'Recoge en la tienda' : money(order.shipping, order.currency)}</dd></div>
                  <div className="flex items-center justify-between gap-2 py-1 text-[20px] font-bold"><dt>Total</dt><dd className="m-0 flex items-center gap-2 tabular-nums">{payable ? paid : null}{money(total, order.currency)}</dd></div>
                </dl>
                {quoting ? <div className="mt-3 rounded-[16px] bg-ti-tint p-4"><p className="m-0 mb-3 text-[15px]">Ajusta el precio por unidad y el envío. Al cliente le llega un correo con el total.</p><Button variant="primary" className="w-full" busy={busy === 'quote'} onClick={async () => { if (await act('quote', { prices, shipping: shipping ?? undefined }, { key: 'quote', done: 'Cotización enviada' })) { setPrices({}); setShipping(null); } }}>Enviar cotización</Button></div> : null}
              </> : null}
              {tab === 'cliente' ? <>
                <p className="m-0 flex items-center gap-3 pb-2 text-[18px] font-bold"><Avatar name={order.customer_name} /><span className="min-w-0 flex-1">{order.customer_name}</span><Button href={whatsapp} target="_blank" rel="noreferrer" icon={MessageCircle} size="sm" className="max-lg:hidden">WhatsApp</Button></p>
                <ul className="m-0 list-none p-0">
                  <Row icon={Phone} tone="green" label="Celular"><a href={`tel:+${order.customer_phone}`} className="text-ti-ink">{prettyPhone(order.customer_phone)}</a></Row>
                  <Row icon={Mail} tone="blue" label="Correo"><a href={`mailto:${order.customer_email}`} className="break-all text-ti-ink">{order.customer_email}</a></Row>
                  <Row icon={order.delivery === 'recoger' ? PackageCheck : MapPin} tone="pink" label="Entrega">{order.delivery === 'recoger' ? 'Recoge en la tienda' : [order.address, order.city].filter(Boolean).join(', ')}</Row>
                </ul>
                {order.notes ? <p className="m-0 mt-2 whitespace-pre-line rounded-[14px] bg-ti-tint p-3.5 text-[16px]"><b className="block text-[14px]">Nota del cliente</b>{order.notes}</p> : null}
              </> : null}
              {tab === 'pago' ? <>
                <div className="flex items-center justify-between gap-3 pb-4"><span><span className="block text-[14px] text-ti-dim">{payName(order) || 'Sin forma de pago'}</span><b className="text-[26px] tracking-[-0.02em]">{money(order.total, order.currency)}</b></span>{paid}</div>
                {manage ? <Select label="Estado del pago" tall value={order.payment_status} onChange={(event) => act('payment', { payment_status: event.target.value }, { key: 'payment', done: 'Pago actualizado' })} options={Object.entries(PAYMENT_STATUS)} /> : null}
                {order.payment_ref && order.payment_ref !== 'cotizada' ? <p className="m-0 mt-3 break-all text-[14px] text-ti-dim">Referencia: {order.payment_ref}</p> : null}
              </> : null}
            </div>
          </Card>
        </div>
        {talk ? (
          <ChatDock open={params.get('chat') === '1'} onClose={() => setChat(false)} className="sticky top-[84px] h-[calc(100dvh-196px)] max-xl:h-[calc(100dvh-270px)]" head={(close) => <ChatHead name={order.customer_name} text={`${kindName(order)} #${order.number}`} back={close}>{close ? <IconButton label="Abrir en WhatsApp" icon={MessageCircle} onClick={() => window.open(whatsapp, '_blank', 'noopener')} /> : null}</ChatHead>}>
            <Conversation order={order} canReply onMessages={(messages) => setData((old) => ({ ...old, messages }))} />
          </ChatDock>
        ) : null}
      </div>
      <Presence>{cancelling ? <Confirm title="Cancelar pedido" text={order.stock_taken ? 'Las unidades vuelven a tu inventario y le avisamos al cliente. No se puede deshacer.' : 'Le avisamos al cliente. No se puede deshacer.'} action="Cancelar pedido" busy={busy === 'cancelado'} onClose={() => setCancelling(false)} onConfirm={async () => { if (await act('status', { status: 'cancelado' }, { key: 'cancelado', done: 'Pedido cancelado' })) setCancelling(false); }} /> : null}</Presence>
    </div>
  );
}
