import { useEffect, useState } from 'react';
import { ExternalLink, Eye, FileText, History, Layers, ListChecks, Package, Pencil, ShoppingBag, Star, Tag as TagIcon, Truck, X } from 'lucide-react';
import { TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { BADGES, GENDERS, PRODUCT_STATUS, badgeOf, kindOf, money, productPath } from '../../core/matienda';
import { badgeId, missing, toBody, toDraft } from './productDraft';
import { useAutosave, useLoad, useStore } from './store';
import { useAction } from './toast';
import { Button, Combo, Field, Fold, IconButton, MoneyField, Notice, Photo, Saved, Select, Skeleton, Tag, Tile } from './ui';
import { when } from './api';
import { StockNote } from './Products';

const Stat = ({ icon, tone, value, label }) => <div className="flex items-center gap-2.5"><Tile icon={icon} tone={tone} /><span><b className="block text-[16px] leading-tight">{value}</b><span className="text-[14px] text-ti-dim">{label}</span></span></div>;
const Fact = ({ name, children }) => (children ? <div className="flex justify-between gap-4 border-t border-ti-line py-2 first:border-0"><dt className="text-ti-dim">{name}</dt><dd className="m-0 text-right font-semibold">{children}</dd></div> : null);

function StockForm({ product, onDone }) {
  const { call } = useStore();
  const [run, busy] = useAction();
  const [variant, setVariant] = useState('');
  const [units, setUnits] = useState('');
  const [reason, setReason] = useState('');
  const move = async (sign) => {
    const next = await run(() => call(`/products/${product.id}/stock`, { method: 'POST', body: { variant_id: variant, delta: sign * Number(units), reason } }), { key: String(sign), done: 'Inventario actualizado' });
    if (next) { setUnits(''); setReason(''); onDone(next); }
  };
  const ready = Number(units) > 0 && (!product.variants.length || variant);
  return (
    <div className="flex flex-col gap-3">
      {product.variants.length ? <Select label="¿Cuál?" value={variant} onChange={(event) => setVariant(event.target.value)} options={[['', 'Elige una'], ...product.variants.map((item) => [item.id, `${[item.color, item.size].filter(Boolean).join(', ')} (${item.stock})`])]} /> : null}
      <div className="grid grid-cols-[100px_1fr] gap-2"><Field label="Unidades" type="number" min="1" inputMode="numeric" value={units} onChange={(event) => setUnits(event.target.value)} /><Field label="Motivo" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ej: compra al proveedor" maxLength={120} /></div>
      <div className="grid grid-cols-2 gap-2"><Button disabled={!ready || busy} busy={busy === '1'} onClick={() => move(1)}>Entran</Button><Button disabled={!ready || busy} busy={busy === '-1'} onClick={() => move(-1)}>Salen</Button></div>
    </div>
  );
}

function Moves({ id, stock }) {
  const { data, reload } = useLoad(`/moves?product=${id}`, ['productos']);
  useEffect(() => { reload(); }, [reload, stock]);
  if (!data?.items.length) return <p className="m-0 text-ti-dim">Todavía no hay movimientos.</p>;
  return <ul className="m-0 max-h-72 list-none overflow-y-auto p-0">{data.items.map((row) => <li key={row.id} className="flex gap-3 border-t border-ti-line py-2 first:border-0"><b className={`w-10 shrink-0 tabular-nums ${row.delta > 0 ? 'text-ti-ok' : 'text-ti-bad'}`}>{row.delta > 0 ? '+' : ''}{row.delta}</b><span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{row.reason}</span><span className="block text-[14px] text-ti-dim">{[row.label.match(/\(([^)]+)\)$/)?.[1], row.user_name].filter(Boolean).join(', ')}</span></span><span className="shrink-0 text-[14px] text-ti-dim">{when(row.created_at)}</span></li>)}</ul>;
}

export default function ProductDetails({ id, onClose, onChange }) {
  const { store, call, can } = useStore();
  const { data: product, error, setData } = useLoad(`/products/${id}`, ['productos', 'pedidos', 'resenas']);
  const meta = useLoad('/product-meta');
  const [at, setAt] = useState(0);
  const [edit, setEdit] = useState({});
  const owns = can('productos');
  const draft = product ? { ...toDraft(product), ...edit } : null;
  const [state, put, problem] = useAutosave(async (changes) => {
    const next = { ...draft, ...changes };
    const why = missing(next);
    if (why) throw Object.assign(new Error(why), { status: 400 });
    const fresh = await call(`/products/${id}`, { method: 'PUT', body: toBody(next) });
    setData(fresh);
    setEdit((old) => Object.fromEntries(Object.entries(old).filter(([key, value]) => value !== next[key])));
    onChange(fresh);
  });
  const change = (key, now) => (value) => { const text = value?.target ? value.target.value : value; setEdit((old) => ({ ...old, [key]: text })); put({ [key]: text }, now); };
  const bind = (key, now) => ({ value: draft[key], onChange: change(key, now) });
  const saved = (key) => (meta.data?.saved?.[key] || []).map(([name]) => name);
  const kind = kindOf(product?.kind || '');
  const badge = badgeOf(product?.badge);

  return (
    <aside aria-label="Detalles del producto" className="ti-panel fixed inset-0 z-40 flex flex-col bg-ti-card md:left-auto md:w-[420px] md:rounded-l-[28px] md:shadow-[0_0_70px_rgb(20_20_26/0.28)] xl:sticky xl:inset-auto xl:top-[84px] xl:z-0 xl:max-h-[calc(100dvh-200px)] xl:w-[390px] xl:rounded-[24px] xl:border xl:border-ti-line xl:shadow-[0_18px_50px_rgb(23_23_27/0.08)]">
      <div className="flex shrink-0 items-center justify-between py-2 pl-5 pr-2"><h2 className="m-0 min-w-0 flex-1 truncate text-[20px] font-bold tracking-[-0.02em]">Detalles</h2><Saved state={state} error={problem} className="mr-1 max-w-[62%] truncate" /><IconButton label="Cerrar" icon={X} onClick={onClose} /></div>
      {!product ? <div className="p-4">{error ? <Notice>{error}</Notice> : <Skeleton count={4} />}</div> : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            <div className="rounded-[20px] border border-ti-line bg-ti-soft p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h3 className="m-0 text-[18px] font-semibold leading-snug">{product.name}</h3>{product.sku ? <p className="m-0 mt-0.5 flex items-center gap-1 text-[14px] text-ti-dim"><TagIcon size={14} aria-hidden="true" />{product.sku}</p> : null}</div>
                <span className="shrink-0 text-[14px]"><StockNote product={product} /></span>
              </div>
              <Photo src={product.images[at]} alt={product.name} className="my-3 h-56 w-full rounded-[14px]" />{badge ? <span className="mb-3 block"><Tag tone={badge.tone}>{badge.name}</Tag></span> : null}
              {product.images.length > 1 ? <div className="flex gap-2 overflow-x-auto">{product.images.map((src, index) => <button key={src} type="button" aria-label={`Ver foto ${index + 1}`} aria-pressed={index === at} onClick={() => setAt(index)} className={`size-14 shrink-0 cursor-pointer rounded-[12px] border-2 bg-white p-1 ${index === at ? 'border-ti-accent' : 'border-ti-line'}`}><Photo src={src} name={product.name} className="size-full" /></button>)}</div> : null}
            </div>
            <div className="flex flex-wrap justify-between gap-3 border-b border-ti-line py-4">
              <Stat tone="yellow" icon={Star} value={product.rating_count ? product.rating_avg.toLocaleString('es-CO', { maximumFractionDigits: 1 }) : 'Sin notas'} label={product.rating_count === 1 ? '1 reseña' : `${product.rating_count} reseñas`} />
              <Stat tone="blue" icon={Eye} value={product.views.toLocaleString('es-CO')} label="Vistas" />
              <Stat tone="green" icon={ShoppingBag} value={product.sold.toLocaleString('es-CO')} label="Vendidos" />
            </div>
            <Fold open icon={FileText} tone="orange" title="Descripción" text="Nombre, precio y texto">
              {owns ? (
                <div className="flex flex-col gap-3">
                  <Field label="Nombre" maxLength={120} {...bind('name')} />
                  <div className="grid grid-cols-2 gap-2"><MoneyField sign={false} currency={store.currency} label="Precio normal" {...bind('normal')} /><MoneyField sign={false} currency={store.currency} label="Con descuento" placeholder="Opcional" {...bind('sale')} /></div>
                  <Field area label="Descripción" maxLength={4000} {...bind('description')} />
                </div>
              ) : <><p className="m-0"><b className="text-[20px]">{money(product.price, store.currency)}</b>{product.compare_price ? <s className="ml-2 text-ti-dim">{money(product.compare_price, store.currency)}</s> : null}</p>{product.description ? <p className="m-0 mt-2 whitespace-pre-line">{product.description}</p> : null}</>}
            </Fold>
            {can('inventario') && product.track_stock ? <Fold open={!owns} icon={Package} tone="blue" title="Inventario" text="Anota lo que entra y lo que sale"><StockForm product={product} onDone={(next) => { setData(next); onChange(); }} /></Fold> : null}
            {product.variants.length ? <Fold icon={Layers} tone="pink" title="Opciones" text={`${product.variants.length} ${product.variants.length === 1 ? 'opción' : 'opciones'}`}><ul className="m-0 list-none p-0">{product.variants.map((item) => <li key={item.id} className="flex items-center gap-2.5 border-t border-ti-line py-2 first:border-0">{item.color_hex ? <span aria-hidden="true" style={{ background: item.color_hex }} className="size-5 rounded-full border border-black/15" /> : null}<span className="flex-1 font-semibold">{[item.color, item.size].filter(Boolean).join(', ')}</span><span className="text-ti-dim">{item.price === null ? '' : money(item.price, store.currency)}</span><b className={`w-10 text-right tabular-nums ${item.stock ? '' : 'text-ti-bad'}`}>{item.stock}</b></li>)}</ul></Fold> : null}
            {can('inventario') && (product.cost || product.supplier || product.place || product.barcode) ? <Fold icon={Truck} tone="violet" title="Inventario avanzado" text="Costo, proveedor y ubicación"><dl className="m-0"><Fact name="Te cuesta">{product.cost ? money(product.cost, store.currency) : ''}</Fact><Fact name="Ganas por unidad">{product.cost ? money(product.price - product.cost, store.currency) : ''}</Fact><Fact name="Proveedor">{product.supplier}</Fact><Fact name="Está en">{product.place}</Fact><Fact name="Código de barras">{product.barcode}</Fact></dl></Fold> : null}
            {product.specs?.length || product.materials || product.care ? <Fold icon={ListChecks} tone="violet" title="Características" text="Lo que se ve en la página del producto"><dl className="m-0">{product.specs.map(([name, value]) => <Fact key={name} name={name}>{value}</Fact>)}<Fact name="Materiales">{product.materials}</Fact><Fact name="Cuidado">{product.care}</Fact></dl></Fold> : null}
            <Fold icon={TagIcon} tone="green" title="Catálogo" text="Estado, categoría, marca y etiqueta">
              {owns ? (
                <div className="flex flex-col gap-3">
                  <Select label="Estado" options={Object.entries(PRODUCT_STATUS)} {...bind('status', true)} />
                  <Select label="Categoría" options={[['', 'Sin categoría'], ...(meta.data?.categories || []).map((item) => [item.id, item.name])]} {...bind('category_id', true)} />
                  <Combo label="Marca" value={draft.brand} options={[...saved('marca'), ...(meta.data?.brands || [])]} onChange={change('brand', true)} />
                  <Combo label="Etiqueta sobre la foto" value={badgeOf(draft.badge)?.name || ''} options={[...Object.values(BADGES).map((item) => item.name), ...saved('etiqueta').map((name) => badgeOf(name).name)]} onChange={(name) => change('badge', true)(badgeId(name).slice(0, 24))} />
                  {kind.gender || product.gender ? <Select label="Para quién" options={Object.entries(GENDERS)} {...bind('gender', true)} /> : null}
                </div>
              ) : <dl className="m-0"><Fact name="Categoría">{meta.data?.categories.find((item) => item.id === product.category_id)?.name || 'Sin categoría'}</Fact><Fact name="Marca">{product.brand}</Fact><Fact name="Género">{product.gender ? GENDERS[product.gender] : ''}</Fact></dl>}
            </Fold>
            {can('inventario') ? <Fold icon={History} tone="ink" title="Movimientos" text="Quién cambió las existencias"><Moves id={id} stock={product.stock} /></Fold> : null}
          </div>
          <div className="flex shrink-0 gap-2 border-t border-ti-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {product.status === 'activo' && store.published && !store.inventory_only ? <Button href={productPath(store.slug, product)} target="_blank" rel="noreferrer" size="lg" icon={ExternalLink} className="flex-1 whitespace-nowrap !px-3">Ver en la tienda</Button> : null}
            {owns ? <Button to={`${TIENDA_PRODUCTS}/${id}`} size="lg" variant="primary" icon={Pencil} className="flex-1 whitespace-nowrap !px-3">Editar todo</Button> : null}
          </div>
        </>
      )}
    </aside>
  );
}
