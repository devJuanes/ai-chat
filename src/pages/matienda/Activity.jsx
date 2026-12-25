import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Boxes, CreditCard, MessageSquare, Package, Pencil, ShoppingBag, Star, Store, TicketPercent, UsersRound } from 'lucide-react';
import { TIENDA_TEAM } from '../../lib/matiendaPaths';
import { clock, dayName } from './api';
import { useLoad } from './store';
import { Avatar, Button, Card, Empty, Notice, SearchField, Select, Skeleton, Tabs, Tile } from './ui';

const KINDS = {
  producto: ['Productos', Package, 'orange'], inventario: ['Inventario', Boxes, 'blue'], pedido: ['Pedidos', ShoppingBag, 'green'], pago: ['Pagos', CreditCard, 'violet'], mensaje: ['Mensajes', MessageSquare, 'violet'],
  resena: ['Reseñas', Star, 'yellow'], cupon: ['Cupones', TicketPercent, 'yellow'], tienda: ['Mi tienda', Store, 'pink'], equipo: ['Equipo', UsersRound, 'ink'],
};
const kindOf = (id) => KINDS[id] || ['Otros', Pencil, 'ink'];
const DAYS = [['', 'Toda fecha'], ['1', 'Hoy'], ['7', 'Últimos 7 días'], ['30', 'Últimos 30 días']];
const FOCUS = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink';
const COLUMNS = 'md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.7fr)_128px_110px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_150px_130px]';
const SHORT = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short' });
const recent = (value) => ['Hoy', 'Ayer'].includes(dayName(value));
/** Hoy, Ayer o "mié, 23 dic". */
const dayOf = (value) => (recent(value) ? dayName(value) : SHORT.format(new Date(value)).replace(' de ', ' '));

/** Si el cambio tiene a dónde ir (un producto, un pedido), toda la fila lleva allá. */
const Row = ({ row, className, children }) => (row.link ? <Link to={row.link} className={`${className} hover:bg-ti-soft ${FOCUS}`}>{children}</Link> : <div className={className}>{children}</div>);

/** Fila corta, para la pantalla de Equipo. */
export function ActivityRow({ row }) {
  const [, icon, tone] = kindOf(row.kind);
  return (
    <li><Row row={row} className="flex min-h-14 items-center gap-3 rounded-[16px] px-3 py-2 text-ti-ink no-underline">
      <Tile icon={icon} tone={tone} size="sm" />
      <span className="min-w-0 flex-1 leading-snug"><b className="block truncate text-[16px]">{row.user_name}</b><span className="line-clamp-2 text-[15px] text-ti-dim">{row.body}</span></span>
      <span className="shrink-0 text-right text-[14px] leading-snug text-ti-dim"><span className="block">{dayOf(row.created_at)}</span>{clock(row.created_at)}</span>
    </Row></li>
  );
}

/** Todo lo que ha hecho el equipo, en tabla, con filtros y páginas. */
export default function Activity() {
  const [params, setParams] = useSearchParams();
  const { data, error, loading } = useLoad(`/activity?${params}`, ['equipo']);
  const get = (key) => params.get(key) || '';
  const set = (changes) => setParams((old) => { const next = new URLSearchParams(old); next.delete('page'); for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  const people = data?.people || [];
  const filtered = ['who', 'user', 'kind', 'days', 'q'].some(get);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
  const nameOf = (row) => row.name + (row.id === data.me ? ' (tú)' : '');
  const turn = (page) => { set({ page: page > 1 ? String(page) : '' }); document.getElementById('actividad')?.scrollIntoView({ block: 'nearest' }); };

  return (
    <div id="actividad" className="mx-auto max-w-[1160px] scroll-mt-24">
      <div className="mb-4 flex items-center gap-3 md:mb-5">
        <Button to={TIENDA_TEAM} aria-label="Volver a Equipo" className="size-11 shrink-0 !rounded-full !p-0" icon={ArrowLeft} />
        <div className="min-w-0"><h1 className="m-0 text-[28px] font-bold leading-tight tracking-[-0.03em] max-[359px]:text-[25px] md:text-[34px]">Actividad</h1><p className="m-0 text-[16px] leading-snug text-ti-dim max-md:sr-only">Todo lo que ha hecho tu equipo, con la persona y la hora.</p></div>
      </div>
      <Card>
        <div className="border-b border-ti-line px-2"><Tabs label="De quién" value={get('user') ? '' : get('who')} onChange={(value) => set({ who: value, user: '' })} items={[['', 'Todo el equipo'], ['otros', 'Los demás'], ['yo', 'Solo yo']]} /></div>
        <div className="grid grid-cols-2 gap-2 border-b border-ti-line p-2.5 md:grid-cols-3 md:p-3 lg:flex">
          <SearchField label="Buscar en la actividad" placeholder="Producto, pedido o persona" value={get('q')} busy={loading} onSearch={(value) => set({ q: value })} className="col-span-2 md:col-span-3 lg:flex-1" />
          {people.length > 1 || get('user') ? <Select hideLabel className="max-md:col-span-2 lg:w-52" label="Persona" value={get('user')} onChange={(event) => set({ user: event.target.value, who: '' })} options={[['', 'Cualquier persona'], ...people.map((row) => [row.id, nameOf(row)])]} /> : null}
          <Select hideLabel className="min-w-0 lg:w-40" label="Tipo de cambio" value={get('kind')} onChange={(event) => set({ kind: event.target.value })} options={[['', 'Todo tipo'], ...Object.keys(KINDS).filter((id) => data?.kinds.includes(id) || id === get('kind')).map((id) => [id, KINDS[id][0]])]} />
          <Select hideLabel className="min-w-0 lg:w-44" label="Fecha" value={get('days')} onChange={(event) => set({ days: event.target.value })} options={DAYS} />
        </div>
        {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
        {!data && !error ? <Skeleton count={8} /> : null}
        {data && !data.items.length ? (
          <Empty art="box" title={data.page > 1 ? 'No hay más actividad' : get('who') === 'otros' && people.every((row) => row.id === data.me) ? 'Nadie más ha hecho cambios' : filtered ? 'Nada con esos filtros' : 'Sin actividad todavía'} text={filtered || data.page > 1 ? '' : 'Cada cambio de productos, pedidos o ajustes queda aquí con la persona y la hora.'}>{filtered || data.page > 1 ? <Button onClick={() => set({ who: '', user: '', kind: '', days: '', q: '' })}>Ver toda la actividad</Button> : null}</Empty>
        ) : null}
        {data?.items.length ? (
          <div role="table" aria-label="Actividad del equipo" className={`transition-opacity ${loading ? 'opacity-55' : ''}`}>
            <div role="row" className={`hidden gap-x-4 border-b border-ti-line bg-ti-soft px-5 py-2.5 text-[14px] font-semibold text-ti-dim md:grid ${COLUMNS}`}>{['Persona', 'Qué hizo', 'Tipo', 'Cuándo'].map((name) => <span role="columnheader" key={name} className="last:text-right">{name}</span>)}</div>
            {data.items.map((row) => {
              const [kind, icon, tone] = kindOf(row.kind);
              return (
                <div role="row" key={row.id} className="border-t border-ti-line first:border-0 md:[&:nth-child(2)]:border-0">
                  <Row row={row} className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 px-4 py-3 text-ti-ink no-underline transition-colors md:gap-x-4 md:px-5 md:py-2.5 ${COLUMNS}`}>
                    <span role="cell" className="flex min-w-0 items-center gap-2.5 max-md:hidden"><Avatar name={row.user_name} size="size-9 text-[15px]" /><b className="truncate text-[15px]">{row.user_name}</b></span>
                    <span aria-hidden="true" className="md:hidden"><Tile icon={icon} tone={tone} /></span>
                    <span role="cell" className="min-w-0 text-[16px] leading-snug [overflow-wrap:anywhere]"><span className="font-medium md:line-clamp-2 md:font-normal">{row.body}</span><span className="mt-0.5 block text-[14px] text-ti-dim md:hidden">{row.user_name}, {dayOf(row.created_at).toLowerCase()}, {clock(row.created_at)}</span></span>
                    <span role="cell" className="flex items-center gap-2 text-[15px] max-md:hidden"><Tile icon={icon} tone={tone} size="sm" />{kind}</span>
                    <span role="cell" className="text-right text-[15px] leading-snug max-md:hidden">{dayOf(row.created_at)}<span className="block text-[14px] text-ti-dim">{clock(row.created_at)}</span></span>
                  </Row>
                </div>
              );
            })}
          </div>
        ) : null}
        {data?.items.length ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-ti-line p-3 md:px-5">
            <span className="text-[14px] text-ti-dim max-md:w-full max-md:text-center">{(data.page - 1) * data.size + 1} a {(data.page - 1) * data.size + data.items.length} de {data.total} {data.total === 1 ? 'cambio' : 'cambios'}</span>
            {pages > 1 ? <nav aria-label="Páginas" className="flex items-center gap-3 max-md:w-full max-md:justify-between"><Button size="sm" disabled={data.page < 2 || loading} onClick={() => turn(data.page - 1)}>Anterior</Button><span className="whitespace-nowrap text-[15px] text-ti-dim">Página {data.page} de {pages}</span><Button size="sm" disabled={!data.more || loading} onClick={() => turn(data.page + 1)}>Siguiente</Button></nav> : null}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
