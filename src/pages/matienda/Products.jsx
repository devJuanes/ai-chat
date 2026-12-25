import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Check, Copy, Ellipsis, ExternalLink, Eye, EyeOff, LayoutGrid, ListChecks, Pencil, Plus, Rows3, Search, SlidersHorizontal, Tag as TagIcon, Tags, Trash2, X } from 'lucide-react';
import { TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { GENDERS, badgeOf, PRODUCT_STATUS, discount, money, productPath, stockState } from '../../core/matienda';
import ProductDetails from './ProductDetails';
import Categories from './Categories';
import { copyText } from './api';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Confirm, Count, Empty, FilterFoot, IconButton, Menu, MenuItem, MenuLine, Modal, Notice, PageTitle, Photo, Select, Skeleton, Tabs, Tag, Toggle } from './ui';

const SORTS = [['nuevos', 'Más nuevos'], ['nombre', 'Nombre'], ['precio', 'Menor precio'], ['precio-mayor', 'Mayor precio'], ['stock', 'Menos existencias'], ['vendidos', 'Más vendidos'], ['vistos', 'Más vistos']];
const FILTERS = ['q', 'status', 'category', 'gender', 'brand', 'stock', 'sort', 'offer', 'page'];

export function StockNote({ product }) {
  const state = stockState(product);
  if (state === 'libre') return <span className="text-ti-dim">Sin control</span>;
  const [name, tone] = { hay: ['En stock', 'text-ti-ok'], bajo: ['Stock bajo', 'text-ti-bad'], agotado: ['Agotado', 'text-ti-bad'] }[state];
  return <span className="text-ti-dim">{name} <b className={tone}>({product.stock})</b></span>;
}

/** Casilla para elegir. Va por encima del enlace de la tarjeta. */
function PickBox({ on, label, onChange, className }) {
  return (
    <label className={`relative z-10 -m-2 grid size-11 shrink-0 cursor-pointer place-items-center ${className || ''}`}>
      <input type="checkbox" checked={on} onChange={onChange} aria-label={label} className="peer sr-only" />
      <span aria-hidden="true" className={`grid size-6 place-items-center rounded-[8px] border-2 transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ti-ink ${on ? 'border-ti-accent bg-ti-accent text-white' : 'border-[#c4c4cc] bg-white'}`}>{on ? <Check size={16} strokeWidth={3.4} /> : null}</span>
    </label>
  );
}

function Options({ product, onStatus, onDelete, className }) {
  const { store, can } = useStore();
  const toast = useToast();
  const live = product.status === 'activo';
  const url = productPath(store.slug, product);
  return (
    <Menu title={product.name} className="w-60" trigger={(props) => <IconButton {...props} label={`Opciones de ${product.name}`} icon={Ellipsis} size={18} className={`relative z-10 ${className || ''}`} />}>
      {can('productos') ? <MenuItem icon={Pencil} tone="orange" to={`${TIENDA_PRODUCTS}/${product.id}`}>Editar</MenuItem> : null}
      {live && store.published ? <MenuItem icon={ExternalLink} tone="blue" href={url}>Ver en la tienda</MenuItem> : null}
      {live ? <MenuItem icon={Copy} tone="violet" onClick={async () => toast(await copyText(window.location.origin + url) ? 'Enlace copiado' : 'No se pudo copiar')}>Copiar enlace</MenuItem> : null}
      {can('productos') || can('borrar') ? <MenuLine /> : null}
      {can('productos') ? <MenuItem icon={live ? EyeOff : Eye} tone={live ? 'gray' : 'green'} onClick={() => onStatus(product)}>{live ? 'Ocultar de la tienda' : 'Publicar'}</MenuItem> : null}
      {can('borrar') ? <MenuItem icon={Trash2} danger onClick={() => onDelete(product)}>Eliminar</MenuItem> : null}
    </Menu>
  );
}

/** Mientras se eligen varios, tocar el producto lo marca en vez de abrirlo. */
const pickOnClick = (picking, toggle) => (picking ? (event) => { event.preventDefault(); toggle(); } : undefined);

function ProductCard({ product, open, to, index, picking, on, toggle, onStatus, onDelete }) {
  const { store } = useStore();
  const badge = badgeOf(product.badge);
  const off = discount(product.price, product.compare_price);
  return (
    <article style={{ '--i': index }} className={`ti-rise ti-lift relative flex min-w-0 flex-col rounded-[20px] border bg-ti-soft p-3 ${open || on ? 'border-ti-accent shadow-[0_0_0_3px_rgb(245_90_10/0.16)]' : 'border-ti-line'}`}>
      <div className="flex min-h-9 items-start justify-between">
        <span className="flex min-w-0 flex-wrap gap-1 pt-1 max-md:-ml-1 max-md:[&>*]:max-w-full max-md:[&>*]:truncate max-md:[&>*]:!px-1.5 max-md:[&>*]:!text-[12px]">
          {product.status === 'activo' ? null : <Tag>{PRODUCT_STATUS[product.status]}</Tag>}
          {badge ? <Tag tone={badge.tone}>{badge.name}</Tag> : null}
          {off ? <Tag tone="red">-{off}%</Tag> : null}
        </span>
        {picking ? <PickBox on={on} label={`Elegir ${product.name}`} onChange={toggle} /> : <Options product={product} onStatus={onStatus} onDelete={onDelete} className="-mr-2.5 -mt-2" />}
      </div>
      <Photo src={product.images[0]} name={product.name} className="mb-2 aspect-[1.15] w-full rounded-[12px]" />
      <Link to={to} onClick={pickOnClick(picking, toggle)} aria-current={open ? 'true' : undefined} className="line-clamp-2 text-[16px] font-semibold leading-snug text-ti-ink no-underline after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ti-ink">{product.name}</Link>
      {product.sku ? <span className="mt-1 flex items-center gap-1 truncate text-[14px] text-ti-dim"><TagIcon size={14} aria-hidden="true" className="shrink-0" />{product.sku}</span> : null}
      <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2 text-[14px]"><b className="text-[17px]">{money(product.price, store.currency)}</b><StockNote product={product} /></span>
    </article>
  );
}

const COLUMNS = 'md:grid-cols-[auto_minmax(0,2.2fr)_minmax(0,1fr)_130px_120px_110px_auto]';
const NARROW = 'md:grid-cols-[auto_minmax(0,1fr)_120px_120px_auto]';

/** La misma información en un renglón: para revisar muchos de una vez. */
function ProductRow({ product, open, to, category, side, picking, on, toggle, canPick, onStatus, onDelete }) {
  const { store, can } = useStore();
  const live = product.status === 'activo';
  const wide = side ? 'hidden' : 'max-md:hidden';
  return (
    <li className={`relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-ti-line px-3 py-2.5 transition-colors first:border-0 md:gap-x-4 md:px-4 ${side ? NARROW : COLUMNS} ${on || open ? 'bg-ti-tint' : 'hover:bg-ti-soft'}`}>
      <span className="flex items-center gap-2 md:gap-3">{canPick ? <PickBox on={on} label={`Elegir ${product.name}`} onChange={toggle} className={picking ? '' : 'max-md:hidden'} /> : null}<Photo src={product.images[0]} name={product.name} className="size-14 shrink-0 rounded-[12px] bg-ti-soft" /></span>
      <span className="min-w-0"><Link to={to} onClick={pickOnClick(picking, toggle)} aria-current={open ? 'true' : undefined} className="line-clamp-2 text-[16px] font-semibold leading-snug text-ti-ink no-underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ti-ink">{product.name}</Link><span className="block truncate text-[14px] text-ti-dim max-md:hidden">{product.sku}</span><span className="flex flex-wrap items-baseline gap-x-2 text-[14px] md:hidden"><b className="text-[15px]">{money(product.price, store.currency)}</b><StockNote product={product} /></span></span>
      <span className={`truncate text-[15px] text-ti-dim ${wide}`}>{category || 'Sin categoría'}</span>
      <span className="max-md:hidden"><b className="block text-[16px] tabular-nums">{money(product.price, store.currency)}</b>{product.compare_price ? <s className="text-[14px] text-ti-dim">{money(product.compare_price, store.currency)}</s> : null}</span>
      <span className="text-[14px] max-md:hidden"><StockNote product={product} /></span>
      <span className={wide}>{can('productos') ? <label className="relative z-10 flex min-h-11 w-fit cursor-pointer items-center gap-2 text-[14px] text-ti-dim"><input type="checkbox" role="switch" checked={live} onChange={() => onStatus(product)} aria-label={`${product.name} en la tienda`} className="peer sr-only" /><span aria-hidden="true" className="relative h-6 w-10 shrink-0 rounded-full bg-[#d3d3da] transition-colors duration-300 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_4px_rgb(0_0_0/0.22)] after:transition-transform after:duration-300 peer-checked:bg-[#1fae54] peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ti-ink" /><span aria-hidden="true">{live ? 'Visible' : product.status === 'archivado' ? 'Archivado' : 'Oculto'}</span></label> : <Tag tone={live ? 'green' : undefined}>{PRODUCT_STATUS[product.status]}</Tag>}</span>
      <Options product={product} onStatus={onStatus} onDelete={onDelete} />
    </li>
  );
}

const VIEW = 'matienda_vista_productos';
const many = (n) => `${n} ${n === 1 ? 'producto' : 'productos'}`;

export default function Products() {
  const { can, call } = useStore();
  const toast = useToast();
  const [run, busy] = useAction();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState(() => (localStorage.getItem(VIEW) === 'lista' ? 'lista' : 'tarjetas'));
  const [choosing, setChoosing] = useState(false);
  // Elegidos: una lista de ids, o "todos los que cumplen los filtros".
  const [picked, setPicked] = useState([]);
  const [everything, setEverything] = useState(false);
  const [moving, setMoving] = useState(false);
  const [gone, setGone] = useState(null);
  const [more, setMore] = useState(false);
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState(params.get('q') || '');
  const query = new URLSearchParams([...params].filter(([key]) => FILTERS.includes(key))).toString();
  const { data, error, loading, reload, setData, change } = useLoad(`/products?${query}`, ['productos', 'pedidos', 'resenas']);
  const meta = useLoad('/product-meta');
  const viewing = params.get('ver');

  const set = (changes) => setParams((old) => {
    const next = new URLSearchParams(old);
    if (!('page' in changes) && !('ver' in changes)) next.delete('page');
    for (const [key, value] of Object.entries(changes)) if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: !('ver' in changes) });
  // Lo elegido vale para la lista que se está viendo: con otros filtros se empieza de nuevo.
  const scope = new URLSearchParams([...params].filter(([key]) => FILTERS.includes(key) && key !== 'page' && key !== 'sort')).toString();
  const [scoped, setScoped] = useState(scope);
  if (scoped !== scope) { setScoped(scope); setPicked([]); setEverything(false); }
  const pathTo = (id) => { const next = new URLSearchParams(params); next.set('ver', id); return `?${next}`; };

  useEffect(() => {
    if (q === (params.get('q') || '')) return undefined;
    const timer = setTimeout(() => set({ q: q.trim() }), 350);
    return () => clearTimeout(timer);
  });

  const filter = (key, label, options, icon) => <Select icon={icon} label={label} hideLabel value={params.get(key) || ''} onChange={(event) => set({ [key]: event.target.value })} options={options} />;
  const sorter = filter('sort', 'Ordenar', SORTS.map(([id, name]) => [id === 'nuevos' ? '' : id, name]), ArrowUpDown);
  const used = (key, list) => ([id]) => !list || list.includes(id) || params.get(key) === id;
  const pickers = [
    ['status', 'Estado', [['', 'Todos los estados'], ...Object.entries(PRODUCT_STATUS).filter(used('status', meta.data?.statuses))]],
    ['category', 'Categoría', [['', 'Categorías'], ...(meta.data?.categories || []).map((item) => [item.id, item.name]), ['ninguna', 'Sin categoría']]],
    ['gender', 'Género', [['', 'Géneros'], ...Object.entries(GENDERS).filter(([id]) => id).filter(used('gender', meta.data?.genders))]],
    ['brand', 'Marca', [['', 'Marcas'], ...(meta.data?.brands || []).map((name) => [name, name])]],
    // Solo salen los que sirven en esta tienda: con una sola opción no hay nada que filtrar.
  ].filter(([key, , options]) => !meta.data || params.get(key) || options.length > 2);
  const found = data ? data.counts[params.get('stock') || 'todos'] : 0;
  const chosen = everything ? found : picked.length;
  const canPick = can('productos') || can('borrar');
  const picking = canPick && (choosing || chosen > 0);
  const here = data?.items.map((item) => item.id) || [];
  const allHere = everything || (here.length > 0 && here.every((id) => picked.includes(id)));
  const stopPicking = () => { setChoosing(false); setPicked([]); setEverything(false); };
  const toggle = (id) => {
    if (everything) { setEverything(false); setPicked(here.filter((other) => other !== id)); } else setPicked((old) => (old.includes(id) ? old.filter((other) => other !== id) : [...old, id]));
  };
  const toggleHere = () => { if (allHere) { setEverything(false); setPicked((old) => (everything ? [] : old.filter((id) => !here.includes(id)))); } else setPicked((old) => [...new Set([...old, ...here])]); };
  const bulk = async (action, done, more = {}) => {
    const who = everything ? { filter: Object.fromEntries(new URLSearchParams(scope)), expect: found } : { ids: picked };
    const result = await run(() => call('/products/bulk', { method: 'POST', body: { action, ...who, ...more } }), { key: action });
    if (!result) return;
    toast(done(many(result.done)));
    if (action === 'borrar') set({ page: '', ...(everything || picked.includes(viewing) ? { ver: '' } : null) });
    stopPicking(); setGone(null); setMoving(false); reload(); meta.reload();
  };
  const toStatus = (product) => {
    const live = product.status === 'activo';
    const status = live ? 'borrador' : 'activo';
    const patch = (old) => ({ ...old, items: old.items.map((item) => (item.id === product.id ? { ...item, status } : item)) });
    run(() => change(patch, async () => { await call(`/products/${product.id}/status`, { method: 'PATCH', body: { status } }); toast(live ? 'Ya no se ve en tu tienda' : 'Ya se ve en tu tienda'); }, product.id));
  };
  const removeOne = async () => {
    if (!await run(() => call(`/products/${gone.id}`, { method: 'DELETE' }), { key: 'borrar', done: 'Producto eliminado' })) return;
    if (viewing === gone.id) set({ ver: '' });
    setGone(null); reload(); meta.reload();
  };
  const show = (next) => { setView(next); localStorage.setItem(VIEW, next); };
  const names = new Map((meta.data?.categories || []).map((item) => [item.id, item.name]));
  const clear = () => { setQ(''); setParams({}); setMore(false); };
  const active = ['status', 'category', 'gender', 'brand', 'offer'].filter((key) => params.get(key)).length;
  const filtered = FILTERS.some((key) => key !== 'sort' && key !== 'page' && params.get(key));
  const changed = () => { reload(); meta.reload(); };
  // Lo que se edita al lado se ve de una vez en su tarjeta.
  const edited = (next) => { setData((old) => old && { ...old, items: old.items.map((item) => (item.id === next.id ? { ...item, ...next } : item)) }); meta.reload(); };

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageTitle title="Productos" text="Tu inventario, tus precios y lo que ve la gente en tu catálogo.">
        {canPick && data?.items.length ? <Button icon={ListChecks} aria-pressed={picking} className="max-md:hidden" onClick={() => (picking ? stopPicking() : setChoosing(true))}>{picking ? 'Terminar' : 'Elegir varios'}</Button> : null}
        {can('productos') ? <Button icon={Tags} className="max-md:hidden" onClick={() => setEditing(true)}>Categorías</Button> : null}
        <div className="md:hidden"><Menu title="Productos" trigger={(props) => <IconButton {...props} label="Más opciones" icon={Ellipsis} className="border border-ti-line bg-ti-card" />}>
          <MenuItem icon={view === 'lista' ? LayoutGrid : Rows3} tone="blue" onClick={() => show(view === 'lista' ? 'tarjetas' : 'lista')}>{view === 'lista' ? 'Ver como tarjetas' : 'Ver como lista'}</MenuItem>
          {canPick ? <MenuItem icon={ListChecks} tone="violet" onClick={() => setChoosing(true)}>Elegir varios</MenuItem> : null}
          {can('productos') ? <MenuItem icon={Tags} tone="orange" onClick={() => setEditing(true)}>Categorías</MenuItem> : null}
        </Menu></div>
        {can('productos') ? <Button to={`${TIENDA_PRODUCTS}/nuevo`} short variant="primary" iconEnd={Plus}>Nuevo producto</Button> : null}
      </PageTitle>
      <div className={`grid items-start transition-[grid-template-columns,gap] duration-500 [transition-timing-function:var(--ti-ease)] ${viewing ? 'gap-4 xl:grid-cols-[minmax(0,1fr)_390px]' : 'gap-0 xl:grid-cols-[minmax(0,1fr)_0px]'}`}>
        <div className="min-w-0">
          <div className="mb-3 flex gap-2">
            <div className="hidden min-w-0 flex-1 auto-cols-fr grid-flow-col gap-2 md:grid">{pickers.map(([key, label, options]) => <div key={key}>{filter(key, label, options)}</div>)}</div>
            <SearchBox value={q} onChange={setQ} className="flex-1 md:hidden" />
            <div className="md:hidden">{sorter}</div>
            <div className="relative shrink-0"><Button short variant="dark" iconEnd={SlidersHorizontal} onClick={() => setMore(true)}>{viewing ? 'Filtros' : 'Más filtros'}{active ? <span className="ti-pop-in ml-2 inline-grid size-6 place-items-center rounded-full bg-ti-accent text-[13px]">{active}</span> : null}</Button>{active ? <span aria-hidden="true" className="md:hidden"><Count n={active} className="absolute -right-1 -top-1" /></span> : null}</div>
          </div>
          <Card>
            {picking ? (
              <PickBar n={chosen} found={found} more={!everything && allHere && found > chosen} all={allHere} onAll={toggleHere} onEverything={() => { setEverything(true); setPicked([]); }} onClose={stopPicking} busy={busy}
                onShow={() => bulk('activo', (what) => `${what} en tu tienda`)} onHide={() => bulk('borrador', (what) => `${what} fuera de tu tienda`)} onMove={() => setMoving(true)} onDelete={() => setGone('varios')} />
            ) : (
            <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-ti-line px-2">
              <Tabs label="Existencias" value={params.get('stock') || ''} onChange={(value) => set({ stock: value })} items={[['', 'Todos', data?.counts.todos], ['hay', 'En stock', data?.counts.hay], ['bajo', 'Stock bajo', data?.counts.bajo], ['agotado', 'Agotados', data?.counts.agotado]]} />
              <div className="hidden gap-2 py-2 md:flex"><SearchBox value={q} onChange={setQ} className="w-52" /><div className="w-44">{sorter}</div>
                <div role="group" aria-label="Cómo ver los productos" className="flex shrink-0 rounded-[13px] bg-[#e6e6eb] p-1">{[['tarjetas', 'Ver como tarjetas', LayoutGrid], ['lista', 'Ver como lista', Rows3]].map(([id, name, Icon]) => <button key={id} type="button" aria-label={name} title={name} aria-pressed={view === id} onClick={() => show(id)} className={`grid size-9 cursor-pointer place-items-center rounded-[10px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ti-ink ${view === id ? 'bg-white shadow-[0_2px_8px_rgb(23_23_27/0.14)]' : 'text-ti-dim hover:text-ti-ink'}`}><Icon size={18} aria-hidden="true" /></button>)}</div>
              </div>
            </div>
            )}
            {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
            {!data && !error ? <Skeleton kind="cards" count={8} /> : null}
            {data && !data.items.length ? (
              filtered ? <Empty title="No hay productos con esos filtros" text="Prueba con otra búsqueda o quita los filtros."><Button onClick={clear}>Quitar filtros</Button></Empty>
                : <Empty title="Sube tu primer producto" text="Una foto, un nombre y un precio. Con eso ya aparece en tu catálogo.">{can('productos') ? <Button to={`${TIENDA_PRODUCTS}/nuevo`} variant="primary" iconEnd={Plus}>Nuevo producto</Button> : null}</Empty>
            ) : null}
            {data?.items.length ? (view === 'lista' ? (
              <ul className={`m-0 list-none p-0 transition-opacity ${loading ? 'opacity-55' : ''}`}>
                {data.items.map((item) => <ProductRow key={item.id} product={item} open={item.id === viewing} to={pathTo(item.id)} category={names.get(item.category_id)} side={Boolean(viewing)} picking={picking} canPick={canPick} on={everything || picked.includes(item.id)} toggle={() => toggle(item.id)} onStatus={toStatus} onDelete={setGone} />)}
              </ul>
            ) : (
              <div className={`grid grid-cols-2 gap-2.5 p-2.5 transition-opacity md:gap-3 md:p-3 md:grid-cols-3 lg:grid-cols-4 ${viewing ? 'xl:grid-cols-3' : 'xl:grid-cols-5'} ${loading ? 'opacity-55' : ''}`}>
                {data.items.map((item, index) => <ProductCard key={item.id} index={index} product={item} open={item.id === viewing} to={pathTo(item.id)} picking={picking} on={everything || picked.includes(item.id)} toggle={() => toggle(item.id)} onStatus={toStatus} onDelete={setGone} />)}
              </div>
            )
            ) : null}
            {data && (data.page > 1 || data.more) ? (
              <div className="flex items-center justify-center gap-3 border-t border-ti-line p-3">
                <Button size="sm" disabled={data.page < 2} onClick={() => set({ page: String(data.page - 1) })}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {data.page}</span><Button size="sm" disabled={!data.more} onClick={() => set({ page: String(data.page + 1) })}>Siguiente</Button>
              </div>
            ) : null}
          </Card>
        </div>
        {viewing ? <ProductDetails key={viewing} id={viewing} onClose={() => set({ ver: '' })} onChange={edited} /> : null}
      </div>
      <Presence>{editing ? <Categories list={meta.data?.categories || []} onChange={changed} onClose={() => setEditing(false)} /> : null}</Presence>
      <Presence>{moving ? <MoveTo list={meta.data?.categories || []} n={chosen} busy={busy === 'categoria'} onMove={(id, name) => bulk('categoria', (what) => `${what} en ${name}`, { category_id: id })} onClose={() => setMoving(false)} /> : null}</Presence>
      <Presence>{gone ? <Confirm title={gone === 'varios' ? `Eliminar ${many(chosen)}` : 'Eliminar producto'} text={`${gone === 'varios' ? (chosen === 1 ? 'El producto elegido se borra' : `Los ${chosen} productos elegidos se borran`) : `${gone.name} se borra`} para siempre, con sus reseñas. Esto no se puede deshacer. Si solo quieres que no se vea, usa Ocultar.`} action={gone === 'varios' ? `Eliminar ${chosen}` : 'Eliminar'} busy={busy === 'borrar'} onConfirm={() => (gone === 'varios' ? bulk('borrar', (what) => `${what} menos en tu catálogo`) : removeOne())} onClose={() => setGone(null)} /> : null}</Presence>
      <Presence>{more ? (
        <Modal title="Filtros" onClose={() => setMore(false)} footer={<FilterFoot n={data?.counts.todos} one="producto" many="productos" dirty={active > 0} onClear={clear} onClose={() => setMore(false)} />}>
          <div className="flex flex-col gap-4">
            {pickers.map(([key, label, options]) => <Select key={key} tall label={label} value={params.get(key) || ''} onChange={(event) => set({ [key]: event.target.value })} options={[['', key === 'category' || key === 'brand' ? 'Todas' : 'Todos'], ...options.slice(1)]} />)}
            <Toggle label="Solo con descuento" checked={params.get('offer') === '1'} onChange={(on) => set({ offer: on ? '1' : '' })} />
          </div>
        </Modal>
      ) : null}</Presence>
    </div>
  );
}

/** Reemplaza las pestañas mientras se eligen productos. Se queda a la vista al bajar. */
function PickBar({ n, found, more, all, onAll, onEverything, onClose, onShow, onHide, onMove, onDelete, busy }) {
  const { can } = useStore();
  const off = !n || Boolean(busy);
  return (
    <div className="ti-pop-in sticky top-[70px] z-20 rounded-t-[inherit] border-b border-ti-line bg-ti-tint">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 md:px-4">
        <PickBox on={all} label="Elegir los que se ven" onChange={onAll} className="!m-0 -ml-2" />
        <b aria-live="polite" className="mr-auto whitespace-nowrap text-[16px]">{n ? `${n} ${n === 1 ? 'elegido' : 'elegidos'}` : 'Toca los que quieras'}</b>
        <div className="flex gap-2 max-md:order-last max-md:w-full max-md:[&>*]:min-w-0 max-md:[&>*]:flex-1 max-md:[&>*]:flex-col max-md:[&>*]:!gap-1 max-md:[&>*]:!px-1 max-md:[&>*]:!py-2 max-md:[&>*]:!text-[13px]">
          {can('productos') ? <><Button icon={Eye} disabled={off} onClick={onShow}>Publicar</Button><Button icon={EyeOff} disabled={off} onClick={onHide}>Ocultar</Button><Button icon={Tags} disabled={off} onClick={onMove}>Categoría</Button></> : null}
          {can('borrar') ? <Button variant="danger" icon={Trash2} disabled={off} onClick={onDelete}>Eliminar</Button> : null}
        </div>
        <IconButton label="Dejar de elegir" icon={X} onClick={onClose} />
      </div>
      {more ? <button type="button" onClick={onEverything} className="block min-h-11 w-full cursor-pointer border-t border-ti-line bg-white px-4 text-center text-[15px] font-semibold text-ti-hot hover:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">Elegir los {found} productos<span className="max-md:hidden">, no solo los de esta página</span></button> : null}
    </div>
  );
}

function MoveTo({ list, n, busy, onMove, onClose }) {
  const [id, setId] = useState(null);
  const options = [...list.map((item) => [item.id, item.name]), ['', 'Sin categoría']];
  return (
    <Modal title="Cambiar categoría" onClose={onClose} footer={<div className="flex gap-3"><Button size="lg" className="flex-1" onClick={onClose}>Cancelar</Button><Button variant="primary" size="lg" className="flex-1" disabled={id === null} busy={busy} onClick={() => onMove(id, options.find(([key]) => key === id)[1])}>Cambiar</Button></div>}>
      <p className="m-0 mb-3 text-[16px] text-ti-dim">¿A dónde pasan {n === 1 ? 'el producto elegido' : `los ${n} productos elegidos`}?</p>
      <div className="flex flex-wrap gap-2">{options.map(([key, name]) => <button key={key || 'sin'} type="button" aria-pressed={id === key} onClick={() => setId(key)} className={`ti-press min-h-11 cursor-pointer rounded-full border px-4 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${id === key ? 'border-ti-accent bg-ti-tint text-ti-hot' : 'border-ti-line bg-white hover:bg-ti-soft'}`}>{name}</button>)}</div>
    </Modal>
  );
}

function SearchBox({ value, onChange, className }) {
  return <label className={`relative min-w-0 ${className}`}><span className="sr-only">Buscar productos</span><Search size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ti-dim" /><input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Buscar" className="h-11 w-full rounded-[13px] border border-ti-line bg-white pl-10 pr-3 text-[16px] transition-shadow focus:border-ti-accent focus:shadow-[0_0_0_4px_rgb(245_90_10/0.14)] focus:outline-none" /></label>;
}
