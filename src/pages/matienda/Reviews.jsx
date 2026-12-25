import { useState } from 'react';
import { ChevronDown, Eye, EyeOff, Star } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { useLoad, useStore } from './store';
import { useAction, useToast } from './toast';
import { Avatar, Button, Card, Empty, Notice, PageTitle, Photo, Skeleton, Stars, Tabs, Tag } from './ui';
import { groupBy, when } from './api';

const mean = (rows) => rows.reduce((sum, row) => sum + row.rating, 0) / (rows.length || 1);
const short = (value) => value.toLocaleString('es-CO', { maximumFractionDigits: 1 });
const many = (n) => `${n} ${n === 1 ? 'reseña' : 'reseñas'}`;

function Score({ rows, title }) {
  return (
    <Card className="flex items-center gap-6 p-5 lg:sticky lg:top-[90px] lg:flex-col lg:items-stretch lg:gap-5">
      <div className="shrink-0 text-center lg:text-left"><span className="block text-[14px] font-semibold text-ti-dim max-lg:sr-only">{title}</span><b className="block text-[52px] leading-none tracking-[-0.04em]">{short(mean(rows))}</b><Stars value={mean(rows)} size={18} className="mt-2" /><span className="block text-[14px] text-ti-dim">{many(rows.length)}</span></div>
      <ul className="m-0 flex min-w-0 flex-1 list-none flex-col gap-1.5 p-0">
        {[5, 4, 3, 2, 1].map((n) => {
          const some = rows.filter((row) => row.rating === n).length;
          return <li key={n} className="flex items-center gap-2 text-[14px] font-semibold tabular-nums"><span className="flex w-7 items-center gap-1">{n}<Star size={13} aria-label="estrellas" className="fill-[#f0a000] text-[#f0a000]" /></span><span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-[#ebebef]"><span style={{ width: `${(some / rows.length) * 100}%` }} className="block h-full rounded-full bg-[#f0a000] transition-[width] duration-500" /></span><span className="w-6 text-right text-ti-dim">{some}</span></li>;
        })}
      </ul>
    </Card>
  );
}

const Row = ({ row, onToggle }) => (
  <li className="flex items-start gap-3 border-t border-ti-line p-4 first:border-0 md:p-5">
    <Avatar name={row.name} />
    <div className={`min-w-0 flex-1 ${row.hidden ? 'opacity-55' : ''}`}>
      <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5"><b className="text-[16px]">{row.name}</b><span className="text-[14px] text-ti-dim">{when(row.created_at)}</span>{row.verified ? <Tag tone="green">Compra verificada</Tag> : null}{row.hidden ? <Tag>Oculta</Tag> : null}</p>
      <Stars value={row.rating} className="mt-1" />
      {row.comment ? <p className="m-0 mt-1.5 whitespace-pre-line text-[16px] leading-snug [overflow-wrap:anywhere]">{row.comment}</p> : null}
    </div>
    <Button size="sm" short icon={row.hidden ? Eye : EyeOff} onClick={() => onToggle(row)}>{row.hidden ? 'Mostrar' : 'Ocultar'}</Button>
  </li>
);

/** Un producto con sus reseñas. Se abre al tocarlo. */
function Group({ item, start, onToggle }) {
  const [open, setOpen] = useState(start);
  const seen = item.rows.filter((row) => !row.hidden);
  return (
    <Card className="overflow-hidden">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex w-full cursor-pointer items-center gap-3 p-3.5 text-left hover:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">
        <Photo src={item.image} name={item.name} fit="cover" className="size-14 shrink-0 rounded-[14px]" />
        <span className="min-w-0 flex-1"><b className="line-clamp-2 text-[17px] leading-snug">{item.name}</b><span className="flex items-center gap-2 text-[14px] text-ti-dim">{seen.length ? <><Stars value={mean(seen)} size={14} /><b className="text-ti-ink">{short(mean(seen))}</b></> : 'Todas ocultas'}<span>{many(item.rows.length)}</span></span></span>
        <ChevronDown size={19} aria-hidden="true" className={`shrink-0 text-ti-dim transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div inert={!open} data-open={open ? '' : undefined} className="ti-fold"><div><ul className="m-0 list-none border-t border-ti-line p-0">{item.rows.map((row) => <Row key={row.id} row={row} onToggle={onToggle} />)}</ul><div className="border-t border-ti-line p-3"><Button size="sm" to={`${TIENDA_PRODUCTS}?ver=${item.id}`}>Ver producto</Button></div></div></div>
    </Card>
  );
}

export default function Reviews() {
  const { call } = useStore();
  const [params, setParams] = useSearchParams();
  const { data, error, change } = useLoad('/reviews', ['resenas']);
  const [run] = useAction();
  const toast = useToast();
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const own = params.get('ver') === 'tienda';
  const rows = own ? data.store : data.items;
  const seen = rows.filter((row) => !row.hidden);
  const toggle = (row) => {
    const hidden = !row.hidden;
    const key = own ? 'store' : 'items';
    const patch = (old) => ({ ...old, [key]: old[key].map((item) => (item.id === row.id ? { ...item, hidden } : item)) });
    const work = async () => { await call(`/reviews/${row.id}`, { method: 'PATCH', body: { hidden, of: own ? 'tienda' : 'producto' } }); toast(hidden ? 'Reseña oculta' : 'La reseña se ve otra vez'); };
    run(() => change(patch, work, row.id));
  };
  const groups = [...groupBy(data.items, (row) => row.product_id)].map(([id, list]) => ({ id, name: list[0].product, image: list[0].image, rows: list }));
  return (
    <div className="mx-auto max-w-[1160px]">
      <PageTitle title="Reseñas" text="Ocultar una la saca de tu página y de la nota." />
      <div className="mb-4 max-w-[440px]"><Tabs segment label="De qué son" value={own ? 'tienda' : 'productos'} onChange={(id) => setParams(id === 'tienda' ? { ver: 'tienda' } : {}, { replace: true })} items={[['productos', 'De productos', data.items.length], ['tienda', 'De la tienda', data.store.length]]} /></div>
      <div key={own} className={`ti-rise grid items-start gap-4 ${seen.length ? 'lg:grid-cols-[300px_minmax(0,1fr)]' : ''}`}>
        {seen.length ? <Score rows={seen} title={own ? 'Nota de tu tienda' : 'Nota de tus productos'} /> : null}
        {!rows.length ? <Card><Empty art="star" title={own ? 'Nadie ha calificado tu tienda' : 'Todavía no hay reseñas'} text={own ? 'Tus clientes pueden contar cómo fue comprarte al final de tu página.' : 'Quien entra a tu tienda puede calificar cada producto. Si ya le entregaste un pedido, sale como compra verificada.'} /></Card>
          : own ? <Card><ul className="m-0 list-none p-0">{rows.map((row) => <Row key={row.id} row={row} onToggle={toggle} />)}</ul></Card>
            : <div className="flex min-w-0 flex-col gap-3">{groups.map((item, index) => <Group key={item.id} item={item} start={index === 0} onToggle={toggle} />)}</div>}
      </div>
    </div>
  );
}
