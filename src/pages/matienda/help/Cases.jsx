import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TICKET_STATUS, TICKET_TOPICS } from '../../../core/matienda';
import { api } from '../../../lib/api';
import { TIENDA_CASES, TIENDA_SUPPORT } from '../../../lib/matiendaPaths';
import { upload, when } from '../api';
import { Thread } from '../Conversation';
import { openStream } from '../live';
import { useStore } from '../store';
import { Avatar, Button, Card, Count, Empty, Notice, SearchField, Select, Skeleton, Tabs, Tag } from '../ui';

const BASE = '/api/matienda/admin/tickets';
const STATES = Object.entries(TICKET_STATUS).map(([id, item]) => [id, item.name]);
const QUICK = ['Hola, ya lo estamos revisando.', '¿Nos envías una foto de la pantalla?', 'Ya quedó. ¿Lo pruebas y nos cuentas?'];

function Case({ id, turn, onChange }) {
  const { token } = useStore();
  const [state, setState] = useState({ data: null, error: '' });
  useEffect(() => {
    let on = true;
    api(`${BASE}/${id}`, { token }).then((data) => { if (on) setState({ data, error: '' }); }, (err) => { if (on) setState((old) => ({ ...old, error: err.message })); });
    return () => { on = false; };
  }, [id, token, turn]);
  const back = <Button to={TIENDA_CASES} aria-label="Volver a los casos" icon={ArrowLeft} className="size-11 shrink-0 !rounded-full !p-0 md:!hidden" />;
  const { data, error } = state;
  if (!data) return <><div className="p-2">{back}</div>{error ? <div className="p-4"><Notice>{error}</Notice></div> : <Skeleton />}</>;
  const post = async (path, body) => { setState({ data: await api(`${BASE}/${id}${path}`, { method: 'POST', token, body }), error: '' }); onChange(); };
  const move = (event) => { const status = event.target.value; const old = data; setState({ data: { ...data, status }, error: '' }); post('/status', { status }).catch((err) => setState({ data: old, error: err.message })); };
  const messages = data.messages.map((item) => ({ ...item, author: item.author === 'equipo' ? 'tienda' : item.author }));
  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b border-ti-line bg-white px-3 py-2.5 md:px-4">
        {back}
        <div className="min-w-0 flex-1"><h2 className="m-0 truncate text-[17px] font-bold leading-tight">{data.subject}</h2><p className="m-0 mt-0.5 truncate text-[14px] text-ti-dim">{[data.name, data.store_name, TICKET_TOPICS[data.topic]].filter(Boolean).join(', ')}</p><p className="m-0 truncate text-[14px]"><a href={`mailto:${data.email}`} className="text-ti-blue">{data.email}</a></p></div>
        <Select hideLabel label="Estado del caso" options={STATES} value={data.status} onChange={move} className="w-[158px] shrink-0" />
      </div>
      {error ? <div className="p-2"><Notice>{error}</Notice></div> : null}
      <div className="min-h-0 flex-1"><Thread mine="tienda" messages={messages} quick={QUICK} onSend={(message) => post('/messages', message)} onPhoto={(file) => upload('/api/matienda/admin/images', file, { Authorization: `Bearer ${token}` })} onRead={() => { api(`${BASE}/${id}/read`, { method: 'POST', token }).then(onChange, () => {}); }} /></div>
    </>
  );
}

/** Casos de todas las tiendas. Solo la ve la administración de MaTienda. */
export default function Cases() {
  const { caseId } = useParams();
  const { token, refresh } = useStore();
  const [params, setParams] = useSearchParams();
  const status = params.get('estado') || '';
  const q = params.get('q') || '';
  const page = Number(params.get('page')) || 1;
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState({ data: null, error: '' });
  const again = useCallback(() => { setTurn((n) => n + 1); refresh(); }, [refresh]);
  useEffect(() => openStream(`${BASE}-live`, token, (event) => { if (event.type === 'caso') again(); }), [again, token]);
  useEffect(() => {
    let on = true;
    api(`${BASE}?${new URLSearchParams({ status, q, page })}`, { token }).then((data) => { if (on) setState({ data, error: '' }); }, (err) => { if (on) setState((old) => ({ ...old, error: err.message })); });
    return () => { on = false; };
  }, [page, q, status, token, turn]);
  const { data, error } = state;
  const put = (next) => { const all = { estado: status, q, page: '', ...next }; setParams(Object.fromEntries(Object.entries(all).filter(([, value]) => value)), { replace: true }); };
  const keep = params.toString() ? `?${params}` : '';
  if (error && !data) return <div className="mx-auto max-w-[620px]"><Notice>{error}</Notice><Button to={TIENDA_SUPPORT} className="mt-3">Ir a Ayuda</Button></div>;
  return (
    <div className={`mx-auto flex max-w-[1240px] flex-col ${caseId ? 'max-md:fixed max-md:inset-0 max-md:z-40 max-md:h-dvh max-md:bg-white' : ''} h-[calc(100dvh-180px)] min-h-[440px] md:h-[calc(100dvh-170px)] xl:h-[calc(100dvh-126px)]`}>
      <div className={`mb-3 flex items-center gap-3 ${caseId ? 'max-md:hidden' : ''}`}><Button to={TIENDA_SUPPORT} aria-label="Volver a Ayuda" icon={ArrowLeft} className="size-11 shrink-0 !rounded-full !p-0" /><div><h1 className="m-0 text-[28px] font-bold leading-tight tracking-[-0.03em] md:text-[32px]">Casos</h1></div></div>
      <Card className={`grid min-h-0 flex-1 overflow-hidden md:grid-cols-[340px_minmax(0,1fr)] ${caseId ? 'max-md:rounded-none max-md:border-0' : ''}`}>
        <div className={`flex min-h-0 min-w-0 flex-col border-ti-line md:border-r ${caseId ? 'max-md:hidden' : ''}`}>
          <div className="flex shrink-0 flex-col gap-2.5 border-b border-ti-line p-3"><SearchField label="Buscar un caso" placeholder="Nombre, correo o número" value={q} onSearch={(value) => put({ q: value })} /><Tabs label="Estado" value={status} onChange={(value) => put({ estado: value })} items={[['', 'Todos'], ...Object.entries(TICKET_STATUS).map(([id, item]) => [id, item.name, data?.counts[id] || 0])]} /></div>
          <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-1.5">
            {!data ? <li><Skeleton /></li> : data.items.length ? data.items.map((item) => (
              <li key={item.id}><Link to={`${TIENDA_CASES}/${item.id}${keep}`} aria-current={item.id === caseId ? 'page' : undefined} className={`flex items-center gap-3 rounded-[16px] px-2.5 py-2.5 text-ti-ink no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink ${item.id === caseId ? 'bg-ti-tint' : 'hover:bg-ti-soft'}`}>
                <Avatar name={item.name} />
                <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><b className="truncate text-[16px]">{item.subject}</b><span className="shrink-0 text-[13px] text-ti-dim">{when(item.updated_at)}</span></span><span className="mt-0.5 flex items-center justify-between gap-2"><span className="truncate text-[14px] text-ti-dim">#{item.number} {item.name}</span><Tag tone={TICKET_STATUS[item.status].tone}>{TICKET_STATUS[item.status].name}</Tag></span></span>
                {item.unread ? <Count n={item.unread} /> : null}
              </Link></li>
            )) : <li className="px-4 py-8 text-center text-[16px] text-ti-dim">{q || status ? 'No hay casos así.' : 'Todavía no hay casos.'}</li>}
          </ul>
          {data && (page > 1 || data.more) ? <div className="flex shrink-0 justify-between gap-2 border-t border-ti-line p-2.5"><Button size="sm" disabled={page < 2} onClick={() => put({ page: page > 2 ? String(page - 1) : '' })}>Más nuevos</Button><Button size="sm" disabled={!data.more} onClick={() => put({ page: String(page + 1) })}>Más viejos</Button></div> : null}
        </div>
        <div className={`flex min-h-0 min-w-0 flex-col ${caseId ? '' : 'hidden md:flex'}`}>{caseId ? <Case key={caseId} id={caseId} turn={turn} onChange={again} /> : <Empty art="chat" title="Elige un caso" />}</div>
      </Card>
    </div>
  );
}
