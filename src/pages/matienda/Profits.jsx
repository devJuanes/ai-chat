import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, Tags, TrendingDown, TrendingUp, TriangleAlert } from 'lucide-react';
import { TIENDA_PRODUCTS, TIENDA_SHARE } from '../../lib/matiendaPaths';
import { GOOD_MARGIN, LOW_MARGIN, cashOf, priceFor, unitProfit } from '../../core/profits';
import { Margin, Movement } from './ProfitCharts';
import { useLoad, useStore } from './store';
import { Button, Card, Empty, Notice, PageTitle, Photo, Skeleton, Tabs, Tile } from './ui';

const RANGES = [['', 'Todo'], ['7', '7 días'], ['30', '30 días'], ['90', '90 días']];
const plural = (n, one, many) => `${n.toLocaleString('es-CO')} ${n === 1 ? one : many}`;
const PAGE = 8;
const TOP = 5;

// Cada grupo aparece solo si tiene productos.
const GROUPS = [
  ['pierde', 'Pierdes', '#e02c3b', 'Te cuestan más de lo que cobras: con cada venta pierdes plata.', (a, b) => a.unit - b.unit],
  ['nada', 'No ganas', '#77778a', 'Los vendes a lo mismo que te cuestan.', (a, b) => b.price - a.price],
  ['poco', 'Poquito', '#f5a800', `Te dejan menos del ${LOW_MARGIN} % del precio.`, (a, b) => a.margin - b.margin],
  ['bien', 'Bien', '#1fae54', `Te dejan el ${LOW_MARGIN} % del precio o más.`, (a, b) => b.margin - a.margin],
  ['sin', 'Sin costo', '#c3c3cd', 'Mientras no tengan costo, no se les puede registrar ganancia.', (a, b) => b.sales - a.sales],
];
const LINE = 'flex min-h-17 items-center gap-3 px-4 py-3 text-ti-ink no-underline sm:px-5';
const HOVER = 'transition-colors hover:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink';

/** Abre el costo y el precio del producto, si la persona puede cambiarlos. */
function Row({ id, live = true, children }) {
  const { can } = useStore();
  return <li className="border-t border-ti-line first:border-0">{live && can('productos') ? <Link to={`${TIENDA_PRODUCTS}/${id}?paso=datos`} className={`${LINE} ${HOVER}`}>{children}</Link> : <div className={LINE}>{children}</div>}</li>;
}

/** Barras de lado: lo que dejó cada producto en el periodo. */
function Ranking({ icon, tone, title, text, rows, top, className }) {
  const { store } = useStore();
  return (
    <Card className={`ti-rise overflow-hidden ${className}`}>
      <div className="flex items-center gap-3 px-4 pb-2 pt-4 sm:px-5"><Tile icon={icon} tone={tone} /><div className="min-w-0"><h2 className="m-0 text-[18px] font-bold leading-snug tracking-[-0.01em]">{title}</h2><p className="m-0 text-[14px] leading-snug text-ti-dim">{text}</p></div></div>
      <ul className="m-0 list-none p-0">{rows.map((item) => (
        <Row key={item.id} id={item.id} live={item.live}>
          <Photo src={item.image} name={item.name} fit="cover" className="size-12 shrink-0 rounded-[13px]" />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-3"><b className="truncate text-[15px]">{item.name}</b><b className={`shrink-0 text-[16px] tabular-nums ${item.profit < 0 ? 'text-ti-bad' : ''}`}>{cashOf(item.profit, store.currency)}</b></span>
            <span aria-hidden="true" className="my-1.5 block h-2 rounded-r-[4px] bg-[#f0f0f3]">{item.profit ? <span style={{ width: `${Math.max(1.5, (Math.abs(item.profit) / top) * 100)}%`, background: item.profit < 0 ? '#e02c3b' : '#1fae54' }} className="block h-full rounded-r-[4px]" /> : null}</span>
            <span className="flex justify-between gap-3 text-[14px] leading-tight text-ti-dim"><span className="truncate">{plural(item.units, 'vendida', 'vendidas')}</span><span className="shrink-0">{item.margin}% de margen</span></span>
          </span>
        </Row>
      ))}</ul>
    </Card>
  );
}

/** Cuánto deja hoy cada producto publicado, separado en grupos. */
function Health({ rows, group, onGroup, boxRef }) {
  const { store, can } = useStore();
  const [more, setMore] = useState(PAGE);
  const cash = (value) => cashOf(value, store.currency);
  const groups = GROUPS.map((one) => [...one, rows.filter((row) => row.group === one[0]).sort(one[4])]).filter((one) => one[5].length);
  if (!groups.length) return null;
  const [id, , , text, , list] = groups.find((one) => one[0] === group) || groups[0];
  const amount = (row) => {
    if (id === 'sin') return can('productos') ? <span className="inline-flex items-center gap-1 whitespace-nowrap text-[14px] font-semibold text-ti-hot">Poner costo<ArrowRight size={15} aria-hidden="true" /></span> : null;
    return <><b className={`block whitespace-nowrap text-[16px] tabular-nums ${row.unit < 0 ? 'text-ti-bad' : ''}`}>{cash(row.unit)}</b><span className="block whitespace-nowrap text-[14px] text-ti-dim">{Math.round(row.margin)}% de margen</span></>;
  };
  return (
    <section ref={boxRef} aria-label="Cuánto te deja cada producto" className="ti-rise scroll-mt-20">
      <Card className="overflow-hidden">
        <div className="px-4 pb-4 pt-4 sm:px-5 sm:pt-5">
          <h2 className="m-0 text-[18px] font-bold tracking-[-0.01em]">Cuánto te deja cada producto</h2>
          <p className="m-0 mt-0.5 text-[14px] leading-snug text-ti-dim">Por unidad, con el precio y el costo de hoy. Se haya vendido o no.</p>
          <div aria-hidden="true" className="mt-3.5 flex h-2.5 gap-0.5">{groups.map(([key, , color, , , items]) => <span key={key} style={{ flexGrow: items.length, background: color }} className={`min-w-1.5 basis-0 rounded-full transition-opacity duration-300 ${key === id ? '' : 'opacity-35'}`} />)}</div>
          <div role="group" aria-label="Ver por ganancia" className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {groups.map(([key, name, color, , , items]) => (
              <button key={key} type="button" aria-pressed={key === id} onClick={() => { onGroup(key); setMore(PAGE); }} className={`ti-press flex min-h-12 min-w-0 cursor-pointer items-center gap-2 rounded-[14px] border px-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink max-[359px]:px-2.5 sm:max-w-60 sm:flex-1 sm:px-4 ${key === id ? 'border-ti-ink bg-white' : 'border-transparent bg-ti-soft hover:bg-[#efeff3]'}`}>
                <span aria-hidden="true" style={{ background: color }} className="size-2.5 shrink-0 rounded-full" /><b className="text-[17px] tabular-nums">{items.length}</b><span className="min-w-0 truncate text-[14px] leading-tight text-ti-dim max-[359px]:text-[13px]">{name}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="m-0 border-y border-ti-line bg-ti-soft px-4 py-2.5 text-[14px] leading-snug text-ti-dim sm:px-5">{text}</p>
        <ul className="m-0 list-none p-0">{list.slice(0, more).map((row) => (
          <Row key={row.id} id={row.id}>
            <Photo src={row.image} name={row.name} fit="cover" className="size-12 shrink-0 rounded-[13px] max-[359px]:hidden" />
            <span className="min-w-0 flex-1">
              <b className="line-clamp-2 text-[15px] leading-snug">{row.name}</b>
              <span className="block text-[14px] leading-snug text-ti-dim">{row.several ? 'Desde ' : 'Precio '}{cash(row.price)}{row.cost ? `, costo ${cash(row.cost)}` : row.sales ? `, vendiste ${cash(row.sales)}` : ''}</span>
              {['pierde', 'nada', 'poco'].includes(id) ? <span className="mt-0.5 block text-[14px] font-semibold leading-snug text-ti-hot">Véndelo a {cash(priceFor(row.cost, store.currency))} y ganas el {GOOD_MARGIN}&nbsp;%</span> : null}
            </span>
            <span className="shrink-0 text-right">{amount(row)}</span>
          </Row>
        ))}</ul>
        {list.length > more ? <div className="border-t border-ti-line p-3 text-center"><Button onClick={() => setMore(more + 24)}>Ver más ({list.length - more})</Button></div> : null}
      </Card>
    </section>
  );
}

/** Lo que queda de cada venta después del costo, y qué producto lo deja. */
export default function Profits() {
  const { store, can } = useStore();
  const [params, setParams] = useSearchParams();
  const box = useRef(null);
  const days = params.get('dias') || '';
  const { data, error, loading } = useLoad(`/profits?days=${days}`, ['pedidos', 'productos']);
  const set = (key, value) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old; }, { replace: true });
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const { total, items, catalog, missing } = data;
  const cash = (value) => cashOf(value, store.currency);
  const sold = new Map(items.map((item) => [item.id, item]));
  const rows = catalog.map((row) => ({ ...row, ...unitProfit(row.price, row.cost), sales: sold.get(row.id)?.sales || 0 }));
  const known = items.filter((item) => item.costed);
  const best = known.filter((item) => item.profit > 0).slice(0, TOP);
  const least = known.filter((item) => !best.includes(item)).reverse().slice(0, TOP);
  const top = Math.max(1, ...known.map((item) => Math.abs(item.profit)));
  const blind = total.sales - total.costed;
  const losing = rows.filter((row) => row.group === 'pierde').length;
  const flat = rows.filter((row) => row.group === 'nada').length;
  const show = (id) => { set('grupo', id); box.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  const done = catalog.length - missing;

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageTitle title="Ganancias" text="Lo que te queda de cada venta después de lo que te costó." />
      {!catalog.length && !items.length ? <Card><Empty art="bag" title="Aquí verás tus ganancias" text="Publica un producto con su costo y aparecen con tu primera venta.">{can('productos') ? <Button to={`${TIENDA_PRODUCTS}/nuevo`} variant="primary">Nuevo producto</Button> : null}</Empty></Card> : (
        <>
          <div className="mb-3 [&_button]:whitespace-nowrap max-[359px]:[&_button]:!px-1 md:mb-4 md:max-w-[460px]"><Tabs segment label="Periodo" value={days} onChange={(value) => set('dias', value)} items={RANGES} /></div>
          {losing || flat ? (
            <button type="button" onClick={() => show(losing ? 'pierde' : 'nada')} className="ti-press ti-rise mb-3 flex w-full cursor-pointer items-center gap-3 rounded-[20px] bg-ti-bad-tint px-4 py-3.5 text-left text-ti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink md:mb-4">
              <Tile icon={TriangleAlert} tone="red" />
              <span className="min-w-0 flex-1"><b className="block text-[16px] leading-snug">{losing ? `Estás perdiendo plata con ${plural(losing, 'producto', 'productos')}` : `No le ganas nada a ${plural(flat, 'producto', 'productos')}`}</b><span className="block text-[14px] leading-snug text-[#5c2a2f]">{losing && flat ? `Y a ${flat === 1 ? 'otro' : `otros ${flat}`} no le${flat === 1 ? '' : 's'} ganas nada. ` : ''}Mira cuáles son y a cuánto venderlos.</span></span>
              <ChevronRight size={20} aria-hidden="true" className="shrink-0" />
            </button>
          ) : null}
          <div className={`grid gap-3 transition-opacity md:gap-4 lg:grid-cols-3 ${loading ? 'opacity-55' : ''}`}>
            <Movement key={days} data={data} currency={store.currency} className="lg:col-span-2" note={blind > 0 && total.costed ? <><b>{cash(blind)} en ventas no entran en la ganancia</b> porque a esos productos les falta el costo.</> : null} />
            <Margin total={total} currency={store.currency}>
              <div className="flex flex-1 flex-col items-start justify-center gap-3 pt-3">
                <Tile icon={Tags} tone="orange" size="lg" />
                {missing ? (
                  <>
                    <div><p className="m-0 text-[17px] font-semibold leading-snug">Ponle el costo a tus productos</p><p className="m-0 mt-1 text-[15px] leading-snug text-ti-dim">{blind > 0 ? `Vendiste ${cash(blind)}, pero sin el costo no sabemos cuánto ganaste.` : 'Con el costo te decimos cuánto le ganas a cada uno.'}</p></div>
                    <div className="w-full"><div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[#ffe1cd]"><span style={{ width: `${(done / catalog.length) * 100}%` }} className="block h-full rounded-full bg-ti-accent" /></div><p className="m-0 mt-1.5 text-[14px] text-ti-dim">{done} de {catalog.length} con costo</p></div>
                    <Button onClick={() => show('sin')}>Ver cuáles faltan</Button>
                  </>
                ) : <><p className="m-0 text-[15px] leading-snug text-ti-dim">{days ? 'No hubo ventas en estos días. Prueba con un periodo más largo.' : 'Aparece con tu primera venta.'}</p>{days ? null : <Button to={TIENDA_SHARE}>Compartir mi tienda</Button>}</>}
              </div>
            </Margin>
          </div>
          {best.length || least.length ? (
            <div className={`mt-3 grid gap-3 md:mt-4 md:gap-4 ${best.length && least.length ? 'lg:grid-cols-2' : ''} ${loading ? 'opacity-55' : ''}`}>
              {best.length ? <Ranking icon={TrendingUp} tone="green" title="Los que más te dejan" text="Ganancia de lo que vendiste" rows={best} top={top} /> : null}
              {least.length ? <Ranking icon={TrendingDown} tone={least[0].profit < 0 ? 'red' : 'yellow'} title="Los que menos te dejan" text="Se venden, pero casi no aportan" rows={least} top={top} /> : null}
            </div>
          ) : null}
          <div className="mt-3 md:mt-4"><Health rows={rows} group={params.get('grupo')} onGroup={(id) => set('grupo', id)} boxRef={box} /></div>
        </>
      )}
    </div>
  );
}
