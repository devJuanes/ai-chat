import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, ShoppingBag, UserPlus, UserRound, UsersRound, Wallet } from 'lucide-react';
import { TIENDA_ORDERS, TIENDA_SHARE } from '../../lib/matiendaPaths';
import { money, whatsappUrl } from '../../core/matienda';
import { prettyPhone } from '../../core/countries';
import { useLoad, useStore } from './store';
import { Avatar, Button, Card, Empty, Notice, PageTitle, SearchField, Select, Skeleton, Tabs, Tag, Tile } from './ui';
import WhatsApp from './shop/WhatsApp';
import { when } from './api';

const SORTS = [['', 'Más recientes'], ['compras', 'Los que más compran'], ['pedidos', 'Más pedidos'], ['nombre', 'Nombre']];
const phoneOf = (value) => String(value || '').replace(/\D/g, '');

function Total({ icon, tone, label, value, note }) {
  return <Card className="flex items-center gap-3 p-4 max-sm:flex-col max-sm:items-start max-sm:gap-2"><Tile icon={icon} tone={tone} /><span className="min-w-0"><span className="block text-[14px] text-ti-dim">{label}</span><b className="block text-[20px] leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">{value}</b><span className="block text-[14px] text-ti-dim">{note}</span></span></Card>;
}

/** Quién compra. Sale de los pedidos: nadie tiene que registrarse. */
export default function Customers() {
  const { store } = useStore();
  const [params, setParams] = useSearchParams();
  const { data, error, loading } = useLoad(`/customers?${params}`, ['pedidos']);
  const set = (changes) => setParams((old) => { const next = new URLSearchParams(old); if (!changes.page) next.delete('page'); for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const { totals } = data;

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageTitle title="Clientes" text="Quién te compra, cuánto lleva y cómo escribirle." />
      {!totals.todos ? <Card><Empty art="bag" title="Aquí verás a tus clientes" text="Cada persona que te pide algo queda guardada con sus datos y lo que ha comprado."><Button to={TIENDA_SHARE} variant="primary">Compartir mi tienda</Button></Empty></Card> : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-4">
            <Total icon={UserRound} tone="blue" label="Clientes" value={totals.todos} note={`${totals.buyers} con compras`} />
            <Total icon={UserPlus} tone="green" label="Nuevos" value={totals.nuevos} note="En los últimos 30 días" />
            <Total icon={UsersRound} tone="violet" label="Volvieron a comprar" value={totals.vuelven} note={totals.buyers ? `${Math.round((totals.vuelven / totals.buyers) * 100)}% de los que compran` : ''} />
            <Total icon={Wallet} tone="orange" label="Compra promedio" value={money(totals.buyers ? Math.round(totals.spent / totals.buyers / 100) * 100 : 0, store.currency)} note="Por cliente" />
          </div>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-ti-line px-2">
              <Tabs label="Clientes" value={params.get('ver') || ''} onChange={(value) => set({ ver: value })} items={[['', 'Todos', totals.todos], ['nuevos', 'Nuevos', totals.nuevos], ['vuelven', 'Volvieron', totals.vuelven]]} />
              <div className="flex gap-2 py-2 max-md:w-full"><SearchField label="Buscar clientes" placeholder="Nombre, celular o ciudad" value={params.get('q') || ''} busy={loading} onSearch={(value) => set({ q: value })} className="flex-1 md:w-64" /><Select icon={ArrowUpDown} hideLabel className="md:w-52" label="Ordenar" value={params.get('sort') || ''} onChange={(event) => set({ sort: event.target.value })} options={SORTS} /></div>
            </div>
            {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
            {data.items.length ? (
              <ul className={`m-0 list-none p-0 transition-opacity ${loading ? 'opacity-55' : ''}`}>
                {data.items.map((row) => (
                  <li key={row.id} className="flex items-center gap-2 border-t border-ti-line pr-3 transition-colors first:border-0 hover:bg-ti-soft md:pr-4">
                    <Link to={`${TIENDA_ORDERS}?q=${encodeURIComponent(row.email || row.phone)}`} aria-label={`Ver los pedidos de ${row.name}`} className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-3.5 pl-4 text-ti-ink no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink md:grid-cols-[auto_minmax(0,1.5fr)_minmax(0,1fr)_110px_130px] md:gap-x-4">
                      <Avatar name={row.name} />
                      <span className="min-w-0"><span className="flex items-center gap-2"><b className="truncate text-[16px]">{row.name}</b>{row.sales > 1 ? <Tag tone="violet" className="max-sm:hidden">Volvió</Tag> : null}</span><span className="block truncate text-[14px] text-ti-dim">{prettyPhone(row.phone) || row.email}</span><span className="block truncate text-[14px] text-ti-dim md:hidden">{[row.city, when(row.last_at)].filter(Boolean).join(', ')}</span></span>
                      <span className="min-w-0 text-[14px] text-ti-dim max-md:hidden"><span className="block truncate">{row.email}</span><span className="block truncate">{row.city}</span></span>
                      <span className="text-[14px] text-ti-dim max-md:hidden">Último<b className="block text-[15px] font-semibold text-ti-ink">{when(row.last_at)}</b></span>
                      <span className="text-right"><b className="block text-[17px] tabular-nums">{money(row.spent, store.currency)}</b><span className="inline-flex items-center gap-1 text-[14px] text-ti-dim"><ShoppingBag size={14} aria-hidden="true" />{row.orders} {row.orders === 1 ? 'pedido' : 'pedidos'}</span></span>
                    </Link>
                    {phoneOf(row.phone) ? <a href={whatsappUrl(phoneOf(row.phone), `Hola, ${row.name.split(' ')[0]}. Te escribo de ${store.name}.`)} target="_blank" rel="noreferrer" aria-label={`Escribirle a ${row.name} por WhatsApp`} title="WhatsApp" className="ti-press grid size-11 shrink-0 place-items-center rounded-[13px] bg-ti-ok-tint text-[#0f7a3d] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><WhatsApp size={22} /></a> : null}
                  </li>
                ))}
              </ul>
            ) : <Empty art="bag" title={params.get('q') ? 'No encontramos a esa persona' : 'Nadie en esta lista por ahora'} text={params.get('q') ? 'Prueba con otro nombre, celular o ciudad.' : ''} />}
            {data.page > 1 || data.more ? <div className="flex items-center justify-center gap-3 border-t border-ti-line p-3"><Button size="sm" disabled={data.page < 2} onClick={() => set({ page: String(data.page - 1) })}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {data.page}</span><Button size="sm" disabled={!data.more} onClick={() => set({ page: String(data.page + 1) })}>Siguiente</Button></div> : null}
          </Card>
        </>
      )}
    </div>
  );
}
