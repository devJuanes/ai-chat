import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Inbox, LifeBuoy, Plus } from 'lucide-react';
import { TICKET_STATUS } from '../../../core/matienda';
import { api } from '../../../lib/api';
import { TIENDA_CASES, TIENDA_SUPPORT } from '../../../lib/matiendaPaths';
import { when } from '../api';
import { useStore } from '../store';
import { Button, Card, Count, Modal, Notice, PageTitle, Skeleton, Tag, Tile } from '../ui';
import CaseChat from './CaseChat';
import { useGuides } from './guides';
import { ContactWays, GuideList, GuideSearch, WriteUs } from './parts';

/** Centro de ayuda dentro del panel: casos de esta persona, respuestas y contacto. */
export default function Support() {
  const { token: open } = useParams();
  const { token, store, ticks, pulse } = useStore();
  const navigate = useNavigate();
  const guides = useGuides();
  const [form, setForm] = useState(false);
  const [state, setState] = useState({ data: null, error: '' });
  useEffect(() => {
    let on = true;
    api('/api/matienda/tickets', { token }).then((data) => { if (on) setState({ data, error: '' }); }, (err) => { if (on) setState((old) => ({ ...old, error: err.message })); });
    return () => { on = false; };
  }, [open, ticks.soporte, ticks.todo, token]);
  const { data, error } = state;
  if (open) return <div className="mx-auto h-[calc(100dvh-180px)] max-w-[860px] overflow-hidden rounded-[24px] border border-ti-line bg-white max-md:fixed max-md:inset-0 max-md:z-40 max-md:h-dvh max-md:rounded-none max-md:border-0 xl:h-[calc(100dvh-126px)]"><CaseChat key={open} token={open} back={<Button to={TIENDA_SUPPORT} aria-label="Volver a Ayuda" icon={ArrowLeft} className="size-11 shrink-0 !rounded-full !p-0" />} /></div>;
  return (
    <div className="mx-auto max-w-[1160px]">
      <PageTitle title="Ayuda" text="Encuentra la respuesta o escríbenos." keep><Button variant="primary" icon={Plus} onClick={() => setForm(true)}>Abrir un caso</Button></PageTitle>
      {data?.admin ? <Link to={TIENDA_CASES} className="ti-press mb-4 flex items-center gap-3.5 rounded-[20px] bg-ti-ink p-4 text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><Tile icon={Inbox} tone="violet" /><span className="min-w-0 flex-1 leading-tight"><b className="block text-[17px]">Casos de todas las tiendas</b><span className="text-[15px] text-white/80">{pulse.cases ? `${pulse.cases} por responder` : 'Todo respondido'}</span></span>{pulse.cases ? <Count n={pulse.cases} /> : null}</Link> : null}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-5">
        <div className="grid gap-4">
          <Card className="overflow-hidden">
            <h2 className="m-0 px-5 pb-1 pt-4 text-[20px] font-bold tracking-[-0.02em]">Mis casos</h2>
            {error ? <div className="p-4"><Notice>{error}</Notice></div> : !data ? <Skeleton count={2} /> : data.items.length ? (
              <ul className="m-0 list-none p-2">{data.items.map((item) => <li key={item.token}><Link to={`${TIENDA_SUPPORT}/${item.token}`} className="flex items-center gap-3 rounded-[16px] px-3 py-3 text-ti-ink no-underline hover:bg-ti-soft focus-visible:outline-2 focus-visible:outline-ti-ink"><span className="min-w-0 flex-1"><b className="block truncate text-[16px] leading-snug">{item.subject}</b><span className="text-[14px] text-ti-dim">#{item.number}, {when(item.updated_at)}</span></span>{item.unread ? <Count n={item.unread} /> : null}<Tag tone={TICKET_STATUS[item.status].tone}>{TICKET_STATUS[item.status].mine}</Tag></Link></li>)}</ul>
            ) : <p className="m-0 flex items-center gap-3 px-5 pb-5 pt-2 text-[16px] leading-snug text-ti-dim"><LifeBuoy size={22} aria-hidden="true" className="shrink-0" />Aquí quedan las preguntas que nos hagas y sus respuestas.</p>}
          </Card>
          <ContactWays className="sm:grid-cols-2 lg:grid-cols-1" />
        </div>
        <Card className="p-4 md:p-6"><GuideSearch {...guides} /><div className="mt-2 px-1"><GuideList {...guides} /></div></Card>
      </div>
      {form ? <Modal title="Escríbenos" onClose={() => setForm(false)}><WriteUs token={token} store={store.id} onDone={(ticket) => navigate(`${TIENDA_SUPPORT}/${ticket.token}`)} /></Modal> : null}
    </div>
  );
}
