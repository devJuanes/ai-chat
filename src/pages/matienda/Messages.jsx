import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClipboardList, MessageCircle, Search } from 'lucide-react';
import { TIENDA_MESSAGES, TIENDA_ORDERS } from '../../lib/matiendaPaths';
import { ORDER_STATUS, whatsappUrl } from '../../core/matienda';
import Conversation, { BackTo, ChatHead } from './Conversation';
import { useLoad, useStore } from './store';
import { Avatar, Button, Card, Count, Empty, Notice, PageTitle, Skeleton } from './ui';
import { when } from './api';

function Chat({ id }) {
  const { can } = useStore();
  const navigate = useNavigate();
  const { data, error, setData } = useLoad(`/orders/${id}`, ['pedidos', 'mensajes']);
  const back = <BackTo onClick={() => navigate(TIENDA_MESSAGES)} />;
  if (!data) return <><div className="p-2">{back}</div>{error ? <div className="p-4"><Notice>{error}</Notice></div> : <Skeleton />}</>;
  return (
    <>
      <ChatHead back={back} name={data.customer_name} text={`${data.kind === 'cotizacion' ? 'Cotización' : 'Pedido'} #${data.number}, ${ORDER_STATUS[data.status].name.toLowerCase()}`}>
        <Button href={whatsappUrl(data.customer_phone)} target="_blank" rel="noreferrer" size="sm" icon={MessageCircle} short aria-label="Abrir en WhatsApp">WhatsApp</Button>
        {can('pedidos') ? <Button to={`${TIENDA_ORDERS}/${id}`} size="sm" icon={ClipboardList} short>Ver pedido</Button> : null}
      </ChatHead>
      <div className="min-h-0 flex-1"><Conversation order={data} canReply onMessages={(messages) => setData((old) => ({ ...old, messages }))} /></div>
    </>
  );
}

export default function Messages() {
  const { orderId } = useParams();
  const { data, error } = useLoad('/inbox', ['pedidos', 'mensajes']);
  const [q, setQ] = useState('');
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton />;
  const rows = data.items.filter((row) => `${row.customer_name} ${row.number}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className={`mx-auto flex max-w-[1240px] flex-col ${orderId ? 'max-md:fixed max-md:inset-0 max-md:z-40 max-md:h-dvh max-md:bg-white' : 'min-h-[420px]'} h-[calc(100dvh-180px)] md:h-[calc(100dvh-170px)] xl:h-[calc(100dvh-126px)]`}>
      <div className={orderId ? 'max-md:sr-only' : ''}><PageTitle title="Mensajes" text="Las conversaciones con tus clientes, pedido por pedido." /></div>
      {data.items.length || orderId ? (
        <Card className={`grid min-h-0 flex-1 overflow-hidden md:grid-cols-[320px_minmax(0,1fr)] ${orderId ? 'max-md:rounded-none max-md:border-0' : ''}`}>
          <div className={`flex min-h-0 flex-col border-ti-line md:border-r ${orderId ? 'max-md:hidden' : ''}`}>
            <label className="relative m-2.5 block shrink-0"><span className="sr-only">Buscar conversación</span><Search size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ti-dim" /><input type="search" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Nombre o número" className="h-11 w-full rounded-[14px] border-0 bg-[#f0f0f3] pl-10.5 pr-3 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ti-accent)]" /></label>
            <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto px-1.5 pb-1.5">
              {rows.map((row) => (
                <li key={row.id}><Link to={`${TIENDA_MESSAGES}/${row.id}`} aria-current={row.id === orderId ? 'page' : undefined} className={`flex items-center gap-3 rounded-[16px] px-2.5 py-2.5 text-ti-ink no-underline transition-colors ${row.id === orderId ? 'bg-ti-tint' : 'hover:bg-ti-soft'}`}>
                  <Avatar name={row.customer_name} size="size-12 text-[18px]" />
                  <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><b className="truncate text-[16px]">{row.customer_name}</b><span className={`shrink-0 text-[13px] ${row.unread ? 'font-semibold text-ti-hot' : 'text-ti-dim'}`}>{when(row.created_at)}</span></span><span className={`block truncate text-[15px] ${row.unread ? 'font-semibold' : 'text-ti-dim'}`}>{row.author === 'tienda' ? 'Tú: ' : ''}{row.body || 'Foto'}</span></span>
                  {row.unread ? <Count n={row.unread} /> : null}
                </Link></li>
              ))}
              {rows.length ? null : <li className="px-3 py-6 text-center text-ti-dim">No hay conversaciones con ese nombre.</li>}
            </ul>
          </div>
          <div className={`flex min-h-0 min-w-0 flex-col ${orderId ? '' : 'hidden md:flex'}`}>{orderId ? <Chat key={orderId} id={orderId} /> : <Empty art="chat" title="Elige una conversación" />}</div>
        </Card>
      ) : <Card><Empty art="chat" title="Todavía no hay mensajes" text="Cada pedido tiene su chat. Cuando un cliente te escriba, lo respondes desde aquí." /></Card>}
    </div>
  );
}
