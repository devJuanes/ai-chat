import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ClipboardCheck, Download, Ellipsis, History, MapPin, Plus, SlidersHorizontal, Truck, Upload } from 'lucide-react';
import { TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { money, stockState } from '../../core/matienda';
import { Units } from './fields';
import { ImportInventory } from './ImportInventory';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction } from './toast';
import { Button, Card, Count, Empty, FilterFoot, IconButton, Menu, MenuItem, Modal, Notice, PageTitle, Photo, SearchField, Select, Skeleton, Tag } from './ui';

const nameOf = (item) => [item.color, item.size].filter(Boolean).join(', ');
const units = (n) => `${n.toLocaleString('es-CO')} ${n === 1 ? 'unidad' : 'unidades'}`;
const flat = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Un renglón por cada cosa que se cuenta: el producto, o cada una de sus opciones. */
const rowsOf = (item) => (item.variants.length ? item.variants.map((variant) => ({ id: variant.id, name: nameOf(variant), hex: variant.color_hex, stock: variant.stock, price: variant.price ?? item.price })) : [{ id: '', name: '', stock: item.stock, price: item.price }]);

// Estados de un producto: nombre corto para filtrar, texto en la lista y color.
const STATES = [['hay', 'Bien', 'En stock', '#1fae54', 'green'], ['bajo', 'Pocas', 'Quedan pocas', '#f5a800', 'yellow'], ['agotado', 'Agotados', 'Agotado', '#e02c3b', 'red']];
const SORTS = [['', 'Primero lo que falta'], ['nombre', 'Por nombre'], ['mas', 'Más unidades primero'], ['valor', 'Más valor primero']];
const HOUR = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
const DATE = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
const worth = (item) => rowsOf(item).reduce((sum, row) => sum + row.stock * row.price, 0);
const matches = (item, q) => flat([item.name, item.sku, item.barcode, item.place, item.supplier].join(' ')).includes(flat(q.trim()));

/** Qué se ve y en qué orden. `short` marca lo que toca reponer. */
function arrange(items, { q, state, supplier, place, sort }) {
  const rows = items.filter((item) => (!state || stockState(item) === state) && (!supplier || item.supplier === supplier) && (!place || item.place === place) && matches(item, q))
    .map((item) => ({ id: item.id, short: stockState(item) !== 'hay', item }));
  const level = { agotado: 0, bajo: 1, hay: 2 };
  const by = { '': (a, b) => level[stockState(a)] - level[stockState(b)], mas: (a, b) => b.stock - a.stock, valor: (a, b) => worth(b) - worth(a) }[sort];
  if (by) rows.sort((a, b) => by(a.item, b.item));
  return rows.map(({ id, short }) => ({ id, short }));
}

/** Cómo está el inventario de un vistazo. Cada estado también filtra la lista. */
function Health({ items, state, onState }) {
  const { store } = useStore();
  const lines = items.flatMap((item) => rowsOf(item).map((row) => ({ stock: row.stock, price: row.price, cost: item.cost })));
  const total = lines.reduce((sum, row) => sum + row.stock, 0);
  const costed = lines.filter((row) => row.cost && row.stock);
  const gain = costed.reduce((sum, row) => sum + row.stock * (row.price - row.cost), 0);
  const cash = (value) => money(value, store.currency);
  const money3 = [
    ['Te costó', costed.length ? cash(costed.reduce((sum, row) => sum + row.stock * row.cost, 0)) : 'Falta el costo', ''],
    ['Si vendes todo', cash(lines.reduce((sum, row) => sum + row.stock * row.price, 0)), ''],
    ['Ganarías', costed.length ? cash(gain) : 'Falta el costo', 'max-lg:hidden'],
  ];
  const priced = items.filter((item) => item.cost).length;
  const partial = priced && priced < items.length ? `Solo ${priced} de ${items.length} con costo` : '';
  const counts = STATES.map(([id]) => items.filter((item) => stockState(item) === id).length);
  return (
    <Card className="mb-3 p-4 md:mb-4 md:p-5 lg:flex lg:items-center lg:gap-8">
      <div className="min-w-0 lg:flex-1">
        <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-[15px] text-ti-dim"><b className="text-[28px] leading-none tracking-[-0.03em] text-ti-ink tabular-nums">{units(total)}</b>en {items.length} {items.length === 1 ? 'producto' : 'productos'}</p>
        <div aria-hidden="true" className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full">{STATES.map(([id, , , color], index) => (counts[index] ? <span key={id} style={{ flexGrow: counts[index], background: color }} className={`min-w-1.5 basis-0 transition-[flex-grow,opacity] duration-500 ${state && state !== id ? 'opacity-25' : ''}`} /> : null))}</div>
        <div role="group" aria-label="Ver por estado" className="mt-3 grid grid-cols-3 gap-2">
          {STATES.map(([id, name, , color], index) => (
            <button key={id} type="button" aria-pressed={state === id} onClick={() => onState(state === id ? '' : id)} className={`ti-press flex min-h-12 min-w-0 cursor-pointer items-center gap-2 rounded-[14px] border px-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink max-[359px]:px-2 ${state === id ? 'border-ti-ink bg-white' : 'border-transparent bg-ti-soft hover:bg-[#efeff3]'}`}>
              <span aria-hidden="true" style={{ background: color }} className="size-2.5 shrink-0 rounded-full max-[359px]:hidden" />
              <span className="min-w-0 sm:flex sm:items-baseline sm:gap-2"><b className="block text-[17px] leading-tight tabular-nums">{counts[index]}</b><span className="block text-[13px] leading-tight text-ti-dim sm:text-[14px]">{name}</span></span>
            </button>
          ))}
        </div>
      </div>
      <dl className="m-0 mt-3.5 grid grid-cols-2 gap-3 border-t border-ti-line pt-3.5 lg:mt-0 lg:flex-1 lg:grid-cols-3 lg:gap-5 lg:border-l lg:border-t-0 lg:py-3 lg:pl-8">
        {money3.map(([name, value, look]) => <div key={name} className={`min-w-0 ${look}`}><dt className="text-[14px] text-ti-dim">{name}</dt><dd className={`m-0 mt-0.5 font-bold tracking-[-0.02em] tabular-nums ${value === 'Falta el costo' ? 'text-[15px] text-ti-dim' : 'text-[17px] max-[359px]:text-[15px] xl:text-[19px]'}`}>{value}</dd>{partial && name !== 'Si vendes todo' ? <dd className="m-0 mt-0.5 text-[13px] leading-snug text-ti-dim">{partial}</dd> : null}</div>)}
      </dl>
    </Card>
  );
}

/** Conteo físico: se escribe cuánto hay de verdad y al final se corrige todo junto. */
function CountAll({ items, onClose, onDone }) {
  const { call } = useStore();
  const [run, busy] = useAction();
  const [counts, setCounts] = useState({});
  const [q, setQ] = useState('');
  const rows = items.flatMap((item) => rowsOf(item).map((row) => ({ ...row, key: `${item.id}|${row.id}`, product: item })));
  const diff = rows.filter((row) => counts[row.key] !== undefined && counts[row.key] !== '' && Number(counts[row.key]) !== row.stock);
  const shown = rows.filter((row) => matches(row.product, q));
  const save = async () => {
    const ok = await run(async () => { for (const row of diff) await call(`/products/${row.product.id}/stock`, { method: 'POST', body: { variant_id: row.id, count: Number(counts[row.key]) } }); }, { done: 'Conteo guardado' });
    onDone();
    if (ok) onClose();
  };
  return (
    <Modal wide title="Conteo físico" onClose={onClose} footer={<div className="flex items-center justify-between gap-3"><span className="text-[15px] text-ti-dim">{diff.length ? `${diff.length} con diferencia` : 'Sin diferencias'}</span><Button variant="primary" busy={Boolean(busy)} disabled={!diff.length} onClick={save}>Corregir existencias</Button></div>}>
      <p className="m-0 mb-3 text-[15px] leading-snug text-ti-dim">Cuenta lo que tienes y escríbelo. Cada corrección queda anotada con tu nombre.</p>
      {items.length > 6 ? <SearchField label="Buscar qué contar" placeholder="Nombre o código" value={q} onSearch={setQ} className="mb-2" /> : null}
      {!shown.length ? <p className="m-0 py-6 text-center text-[15px] text-ti-dim">Nada con ese nombre o código.</p> : null}
      <ul className="m-0 list-none p-0">{shown.map((row) => {
        const typed = counts[row.key];
        const delta = typed === undefined || typed === '' ? 0 : Number(typed) - row.stock;
        return <li key={row.key} className="flex items-center gap-3 border-t border-ti-line py-2.5 first:border-0"><Photo src={row.product.image} name={row.product.name} fit="cover" className="size-11 shrink-0 rounded-[12px]" /><span className="min-w-0 flex-1"><b className="block truncate text-[16px]">{row.product.name}</b><span className="block truncate text-[14px] text-ti-dim">{[row.name, `en sistema ${row.stock}`].filter(Boolean).join(', ')}</span></span>{delta ? <Tag tone={delta > 0 ? 'green' : 'red'}>{delta > 0 ? '+' : ''}{delta}</Tag> : null}<input inputMode="numeric" aria-label={`Unidades contadas de ${row.product.name} ${row.name}`} value={typed ?? ''} placeholder={String(row.stock)} onChange={(event) => setCounts((old) => ({ ...old, [row.key]: event.target.value.replace(/\D/g, '').slice(0, 6) }))} className="h-11 w-20 shrink-0 rounded-[12px] border border-ti-line text-center text-[17px] font-bold focus:border-ti-accent focus:outline-none" /></li>;
      })}</ul>
    </Modal>
  );
}

/** Lo que entró y salió, por día, con quién lo hizo. */
function Moves({ onClose }) {
  const { data, error } = useLoad('/moves', ['productos', 'pedidos']);
  const days = Object.entries(Object.groupBy ? Object.groupBy(data?.items || [], (row) => new Date(row.created_at).toDateString()) : { '': data?.items || [] });
  const today = new Date();
  const dayName = (key) => { const ago = Math.round((new Date(today.toDateString()) - new Date(key)) / 86400000); return ago === 0 ? 'Hoy' : ago === 1 ? 'Ayer' : DATE.format(new Date(key)); };
  return (
    <Modal wide title="Movimientos" onClose={onClose}>
      {!data ? (error ? <Notice>{error}</Notice> : <Skeleton count={5} />) : !data.items.length ? <Empty art="box" title="Todavía no hay movimientos" text="Cada entrada, salida o venta queda aquí con la hora y quién la hizo." /> : days.map(([key, rows]) => (
        <section key={key} className="mb-4 last:mb-0">
          {key ? <h3 className="m-0 mb-1 text-[14px] font-semibold text-ti-dim first-letter:uppercase">{dayName(key)}</h3> : null}
          <ul className="m-0 list-none p-0">{rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 border-t border-ti-line py-3 first:border-0">
              <b className={`w-14 shrink-0 rounded-[10px] py-1.5 text-center tabular-nums ${row.delta > 0 ? 'bg-ti-ok-tint text-ti-ok' : 'bg-ti-bad-tint text-ti-bad'}`}>{row.delta > 0 ? '+' : ''}{row.delta}</b>
              <span className="min-w-0 flex-1"><b className="line-clamp-2 text-[16px] leading-snug">{row.label}</b><span className="block text-[14px] leading-snug text-ti-dim">{[row.reason, row.user_name].filter(Boolean).join(', ')}</span></span>
              <span className="shrink-0 text-[14px] text-ti-dim">{HOUR.format(new Date(row.created_at))}</span>
            </li>
          ))}</ul>
        </section>
      ))}
    </Modal>
  );
}

const GRID = 'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-3.5 md:px-5 lg:grid-cols-[auto_minmax(0,1fr)_170px_140px_130px_132px] lg:gap-x-4';
const SMALL = 'max-sm:[&_button]:!h-11 max-sm:[&_button]:!w-9 max-sm:[&_input]:!w-9';

/** Un producto en una sola fila. Sus opciones se abren debajo. */
function Row({ item, count, placed }) {
  const { store, can } = useStore();
  const [open, setOpen] = useState(false);
  const [state, , text, , tone] = STATES.find(([id]) => id === stockState(item));
  const many = item.variants.length;
  const gone = many ? item.variants.filter((one) => !one.stock).length : 0;
  const note = [many ? `${many} ${many === 1 ? 'opción' : 'opciones'}` : '', gone && item.stock ? `${gone} ${gone === 1 ? 'agotada' : 'agotadas'}` : ''].filter(Boolean).join(', ');
  return (
    <li className="border-t border-ti-line first:border-0">
      <div className={`${GRID} min-h-19 py-2.5`}>
        <Photo src={item.image} name={item.name} fit="cover" className="size-13 shrink-0 rounded-[14px] max-[359px]:size-10" />
        <div className="min-w-0">
          <Link to={can('productos') ? `${TIENDA_PRODUCTS}/${item.id}` : `${TIENDA_PRODUCTS}?ver=${item.id}`} className="line-clamp-2 text-[16px] font-semibold leading-snug text-ti-ink no-underline hover:underline max-sm:text-[15px]">{item.name}</Link>
          <p className="m-0 mt-0.5 truncate text-[14px] leading-snug text-ti-dim">{state === 'hay' ? null : <b className={`mr-1.5 font-semibold lg:hidden ${state === 'agotado' ? 'text-ti-bad' : 'text-[#8a5a00]'}`}>{text}</b>}<span className={state === 'hay' ? '' : 'max-sm:hidden'}>{note || item.sku || item.place}</span></p>
        </div>
        <div className="min-w-0 text-[14px] leading-snug text-ti-dim max-lg:hidden">{placed ? null : <span className="text-[15px] tabular-nums">{money(item.price, store.currency)}</span>}{item.supplier ? <span className="flex items-center gap-1.5"><Truck size={14} aria-hidden="true" className="shrink-0" /><span className="truncate">{item.supplier}</span></span> : null}{item.place ? <span className="flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" className="shrink-0" /><span className="truncate">{item.place}</span></span> : null}</div>
        <b className="text-[15px] font-semibold tabular-nums max-lg:hidden">{money(worth(item), store.currency)}</b>
        <span className="max-lg:hidden"><Tag tone={tone}>{text}</Tag></span>
        {many ? (
          <button type="button" aria-expanded={open} aria-label={`${open ? 'Ocultar' : 'Ver'} las opciones de ${item.name}`} onClick={() => setOpen(!open)} className="ti-press flex h-11 min-w-[110px] cursor-pointer items-center justify-center gap-1.5 justify-self-end rounded-[13px] bg-ti-soft px-3 text-[17px] font-bold tabular-nums hover:bg-[#efeff3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink sm:min-w-[130px]">{item.stock}<ChevronDown size={18} aria-hidden="true" className={`text-ti-dim transition-transform duration-300 ${open ? 'rotate-180' : ''}`} /></button>
        ) : <Units label={`Unidades de ${item.name}`} value={item.stock} onCommit={count(item, { id: '' })} className={`justify-self-end ${SMALL}`} />}
      </div>
      {many && open ? (
        <ul className="ti-rise m-0 grid list-none gap-2 px-3.5 pb-3.5 pt-0.5 sm:grid-cols-2 md:px-5 lg:grid-cols-3">
          {rowsOf(item).map((row) => <li key={row.id} className={`flex items-center gap-2 rounded-[15px] py-1.5 pl-3 pr-1.5 ${row.stock ? 'bg-ti-soft' : 'bg-ti-bad-tint'}`}>{row.hex ? <span aria-hidden="true" style={{ background: row.hex }} className="h-7 w-2 shrink-0 rounded-full border border-black/12" /> : null}<span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{row.name}</span><Units label={`Unidades de ${item.name} ${row.name}`} value={row.stock} onCommit={count(item, row)} className={SMALL} /></li>)}
        </ul>
      ) : null}
    </li>
  );
}

export default function Inventory() {
  const { store, call, can } = useStore();
  const { data, error, reload, change } = useLoad('/inventory', ['productos', 'pedidos']);
  const [run, busy] = useAction();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState('');
  const [view, setView] = useState({ key: '', rows: [] });
  const download = () => run(async () => (await import('./inventoryFile')).downloadInventory(items, store), { key: 'file' });
  const get = (key) => params.get(key) || '';
  const set = (changes) => setParams((old) => { for (const [key, value] of Object.entries(changes)) if (value) old.set(key, value); else old.delete(key); return old; }, { replace: true });
  const items = (data?.items || []).filter((item) => item.track_stock);
  const filters = { q: get('q'), state: get('estado'), supplier: get('proveedor'), place: get('lugar'), sort: get('orden') };
  // El orden se arma al filtrar, no al cambiar unidades: así la fila que se está tocando no salta ni desaparece.
  const key = data ? JSON.stringify([filters, items.map((item) => item.id)]) : '';
  if (view.key !== key) setView({ key, rows: arrange(items, filters) });
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const byId = new Map(items.map((item) => [item.id, item]));
  const shown = view.rows.filter((row) => byId.has(row.id));
  const missing = shown.filter((row) => row.short);
  const groups = !filters.sort && !filters.state && missing.length && missing.length < shown.length ? [['Por reponer', missing], ['Con unidades', shown.filter((row) => !row.short)]] : [['', shown]];
  const names = (field) => [...new Set(items.map((item) => item[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b)).map((name) => [name, name]);
  const suppliers = names('supplier');
  const places = names('place');
  const placed = suppliers.length + places.length > 0;
  const active = [filters.supplier, filters.place].filter(Boolean).length;
  const clear = () => set({ q: '', estado: '', proveedor: '', lugar: '', orden: '' });
  const count = (item, row) => (value) => {
    const put = (old) => {
      const variants = old.variants.map((one) => (one.id === row.id ? { ...one, stock: value } : one));
      return { ...old, variants, stock: variants.length ? variants.reduce((sum, one) => sum + one.stock, 0) : value };
    };
    const patch = (old) => ({ ...old, items: old.items.map((one) => (one.id === item.id ? put(one) : one)) });
    run(() => change(patch, () => call(`/products/${item.id}/stock`, { method: 'POST', body: { variant_id: row.id, count: value, reason: 'Ajuste rápido' } }), item.id + row.id, 500));
  };

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageTitle title="Inventario" text="Lo que tienes, lo que vale y lo que toca reponer.">
        <Button icon={History} className="max-md:hidden" onClick={() => setOpen('moves')}>Movimientos</Button>
        <Button icon={Download} className="max-lg:hidden" disabled={!items.length} busy={busy === 'file'} onClick={download}>Descargar</Button>
        <Button icon={Upload} className="max-md:hidden" onClick={() => setOpen('import')}>Subir Excel</Button>
        <Button icon={ClipboardCheck} className="max-md:hidden" disabled={!items.length} onClick={() => setOpen('count')}>Contar</Button>
        <div className="lg:hidden"><Menu title="Inventario" className="w-72" trigger={(props) => <IconButton {...props} label="Más opciones" icon={Ellipsis} className="border border-ti-line bg-ti-card" />}>
          <div className="md:hidden">
            <MenuItem icon={Upload} tone="orange" onClick={() => setOpen('import')}>Subir desde Excel</MenuItem>
            {items.length ? <MenuItem icon={ClipboardCheck} tone="green" onClick={() => setOpen('count')}>Contar lo que hay</MenuItem> : null}
            <MenuItem icon={History} tone="violet" onClick={() => setOpen('moves')}>Movimientos</MenuItem>
          </div>
          {items.length ? <MenuItem icon={Download} tone="blue" onClick={download}>Descargar en Excel</MenuItem> : null}
        </Menu></div>
        {can('productos') ? <Button short to={`${TIENDA_PRODUCTS}/nuevo`} variant="primary" iconEnd={Plus}>Nuevo producto</Button> : null}
      </PageTitle>
      {!items.length ? (
        <Card><Empty art="box" title="Aún no llevas inventario" text="Sube tu lista desde Excel, o crea los productos uno por uno."><Button icon={Upload} onClick={() => setOpen('import')}>Subir desde Excel</Button>{can('productos') ? <Button to={`${TIENDA_PRODUCTS}/nuevo`} variant="primary" iconEnd={Plus}>Nuevo producto</Button> : null}</Empty></Card>
      ) : (
        <>
          <Health items={items} state={filters.state} onState={(id) => set({ estado: id })} />
          <div className="sticky top-[70px] z-20 -mx-4 mb-1 flex gap-2 bg-ti-canvas/90 px-4 py-2 backdrop-blur-xl md:mx-0 md:px-0">
            <SearchField label="Buscar en el inventario" placeholder="Nombre, código o lugar" value={filters.q} onSearch={(value) => set({ q: value })} className="flex-1" />
            {suppliers.length ? <Select hideLabel className="w-48 max-lg:hidden" label="Proveedor" value={filters.supplier} onChange={(event) => set({ proveedor: event.target.value })} options={[['', 'Proveedores'], ...suppliers]} /> : null}
            <Select hideLabel className="w-56 max-lg:hidden" label="Orden" value={filters.sort} onChange={(event) => set({ orden: event.target.value })} options={SORTS} />
            <div className={`relative shrink-0 ${places.length ? '' : 'lg:hidden'}`}><Button short variant="dark" iconEnd={SlidersHorizontal} onClick={() => setOpen('filters')}>Filtros</Button>{active ? <Count n={active} className="absolute -right-1 -top-1" /> : null}</div>
          </div>
          <Card className="overflow-hidden">
            {!shown.length ? <Empty art="box" title="Nada con esa búsqueda" text={filters.state ? 'No hay productos así en este estado.' : 'Prueba con otro nombre o código.'}><Button onClick={clear}>Ver todo</Button></Empty> : (
              <>
                <div aria-hidden="true" className={`${GRID} border-b border-ti-line py-2.5 text-[14px] font-semibold text-ti-dim max-lg:hidden`}><span className="w-13" /><span>Producto</span><span>{placed ? 'Proveedor y lugar' : 'Precio'}</span><span>Valor total</span><span>Estado</span><span className="text-center">Unidades</span></div>
                {groups.map(([name, rows]) => (
                  <section key={name}>
                    {name ? <h2 className="m-0 flex items-center gap-2 border-t border-ti-line bg-ti-soft px-3.5 py-2 text-[14px] font-semibold text-ti-dim [section:first-of-type>&]:border-t-0 md:px-5">{name}<span className="font-medium tabular-nums">{rows.length}</span></h2> : null}
                    <ul className="m-0 list-none p-0">{rows.map((row) => <Row key={row.id} item={byId.get(row.id)} count={count} placed={placed} />)}</ul>
                  </section>
                ))}
              </>
            )}
          </Card>
        </>
      )}
      <Presence>{open === 'import' ? <ImportInventory items={items} all={data.items} onClose={() => setOpen('')} onDone={reload} /> : open === 'count' ? <CountAll items={items} onClose={() => setOpen('')} onDone={reload} /> : open === 'moves' ? <Moves onClose={() => setOpen('')} /> : open === 'filters' ? (
        <Modal title="Filtros" onClose={() => setOpen('')} footer={<FilterFoot n={shown.length} one="producto" many="productos" dirty={active > 0 || Boolean(filters.sort)} onClear={() => set({ proveedor: '', lugar: '', orden: '' })} onClose={() => setOpen('')} />}>
          <div className="flex flex-col gap-4">
            <Select tall label="Orden" value={filters.sort} onChange={(event) => set({ orden: event.target.value })} options={SORTS} />
            {suppliers.length ? <Select tall label="Proveedor" value={filters.supplier} onChange={(event) => set({ proveedor: event.target.value })} options={[['', 'Todos los proveedores'], ...suppliers]} /> : null}
            {places.length ? <Select tall label="Dónde está guardado" value={filters.place} onChange={(event) => set({ lugar: event.target.value })} options={[['', 'Todos los lugares'], ...places]} /> : null}
          </div>
        </Modal>
      ) : null}</Presence>
    </div>
  );
}
