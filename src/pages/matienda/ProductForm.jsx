import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Archive, ArrowLeft, ArrowRight, Barcode, BookOpen, Camera, Check, ChevronDown, Copy, Ellipsis, ExternalLink, Eye, FilePen, Footprints, Gem, ImagePlus, Lamp, ListChecks, LoaderCircle, MapPin, Package, Palette, Shirt, Shapes, SlidersHorizontal, Smartphone, Sparkles, Star, Tag as TagIcon, Trash2, Truck, Type, UtensilsCrossed } from 'lucide-react';
import { TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { BADGES, GENDERS, KINDS, PRODUCT_STATUS, badgeOf, discount, guessKind, kindOf, money, productPath, sizeName, skuFrom, toCents } from '../../core/matienda';
import { copyText, uploadImage } from './api';
import { ColorBox, Specs, TagInput, Units } from './fields';
import { useSlider } from './motion';
import { badgeId, missing, toBody, toDraft } from './productDraft';
import Performance from './Performance';
import { Pager, Presence } from './stage';
import { useAutosave, useLoad, useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Combo, Confirm, Field, Fold, IconButton, Menu, MenuItem, MenuLine, MoneyField, Notice, Photo, Select, Skeleton, Tabs, Tile, Toggle } from './ui';

const MAX_IMAGES = 8;
const BLANK = { name: '', sku: '', sku_auto: true, kind: '', size_name: '', description: '', materials: '', care: '', brand: '', gender: '', badge: '', category_id: '', normal: '', sale: '', cost: '', supplier: '', place: '', barcode: '', specs: [], status: 'activo', track_stock: true, stock: '', low_stock: '5', images: [], variants: [] };
const ICONS = { ropa: Shirt, calzado: Footprints, accesorios: Gem, tecnologia: Smartphone, comida: UtensilsCrossed, belleza: Sparkles, hogar: Lamp, libros: BookOpen, otro: Package };
const STEPS = [['Fotos', Camera], ['Datos', Type], ['Opciones', Palette], ['Inventario', Package], ['Detalles', ListChecks]];
const list = (text) => String(text || '').split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
const TONES = { ropa: 'blue', calzado: 'green', accesorios: 'yellow', tecnologia: 'violet', comida: 'orange', belleza: 'pink', hogar: 'teal', libros: 'blue', otro: 'gray' };
const STATES = [['activo', Eye, 'green', '#1fae54', 'Lo ven y lo pueden pedir'], ['borrador', FilePen, 'yellow', '#e59a00', 'Solo lo ve tu equipo'], ['archivado', Archive, 'gray', '#8c8c95', 'Fuera de tu catálogo']];
const FOTO = 'ti-press flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] bg-[#f3f3f6] text-[13px] font-semibold hover:bg-[#ebebef] disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink sm:min-h-11 sm:flex-row sm:gap-2 sm:text-[14px]';

/** Un bloque de cada paso, con su título. */
const Part = ({ title, text, className = '', children }) => <Card className={`p-4 md:p-6 ${className}`}>{title ? <div className="mb-4"><h2 className="m-0 text-[18px] font-bold leading-snug tracking-[-0.01em]">{title}</h2>{text ? <p className="m-0 mt-0.5 text-[15px] leading-snug text-ti-dim">{text}</p> : null}</div> : null}{children}</Card>;
const PARTS = 'flex flex-col gap-3 md:gap-4';
// En computador cada paso va a lo ancho, en dos columnas, para que quepa sin bajar.
const WIDE = `${PARTS} lg:grid lg:grid-cols-2`;
const TALL = 'lg:h-[clamp(240px,calc(100dvh-404px),480px)]';

/** Pasos del formulario. La marca se desliza al paso abierto. */
function StepBar({ at, onPick }) {
  const ref = useSlider(at);
  return (
    <div ref={ref} role="group" aria-label="Partes del producto" className="relative grid grid-cols-5 gap-0.5 rounded-[18px] border border-ti-line bg-white p-1.5 sm:gap-1">
      <span aria-hidden="true" className="ti-slider inset-y-1.5 rounded-[13px] bg-ti-ink" />
      {STEPS.map(([name, Icon], index) => <button key={name} type="button" aria-pressed={at === index} data-on={at === index} onClick={() => onPick(index)} className={`relative flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap rounded-[13px] text-[12px] max-[359px]:text-[11px] sm:min-h-11 sm:flex-row sm:gap-2 sm:text-[15px] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-ti-ink ${at === index ? 'text-white' : 'text-ti-dim hover:text-ti-ink'}`}><Icon size={19} aria-hidden="true" />{name}</button>)}
    </div>
  );
}

/** Todas las combinaciones, conservando lo que ya se escribió en cada una. */
function combine(colors, sizes, old) {
  const rows = [];
  for (const color of colors.length ? colors : [{ name: '', hex: '' }]) {
    for (const size of sizes.length ? sizes : ['']) {
      if (!color.name && !size) continue;
      const same = old.find((item) => item.color === color.name && item.size === size);
      rows.push({ stock: '', price: '', image: '', ...same, color: color.name, color_hex: color.hex, size });
    }
  }
  return rows;
}

/** Fotos: una en grande con sus acciones y las ocho casillas al lado. Con el mouse también se arrastran. */
function Photos({ images, busy, onFiles, onChange }) {
  const [over, setOver] = useState(false);
  const [moving, setMoving] = useState(-1);
  const [open, setOpen] = useState(0);
  const move = (from, to) => { const next = [...images]; next.splice(to, 0, ...next.splice(from, 1)); onChange(next); };
  const drop = {
    onDragOver: (event) => { event.preventDefault(); if (moving < 0) setOver(true); }, onDragLeave: () => setOver(false),
    onDrop: (event) => { event.preventDefault(); setOver(false); if (moving < 0) onFiles([...event.dataTransfer.files]); },
  };
  const input = <input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(event) => { onFiles([...event.target.files]); event.target.value = ''; }} />;
  if (!images.length) {
    return (
      <label {...drop} className={`ti-press relative flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed px-5 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ti-ink md:min-h-72 lg:min-h-0 ${TALL} ${over ? 'border-ti-accent bg-[#ffe0cb]' : 'border-[#ffc49e] bg-[#fff3eb]'}`}>
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-[20px] bg-ti-accent text-white shadow-[0_12px_26px_rgb(245_90_10/0.32)]">{busy ? <LoaderCircle size={30} className="animate-spin" /> : <ImagePlus size={30} />}</span>
        <b className="text-[19px] tracking-[-0.02em]">{busy ? 'Subiendo tus fotos' : 'Sube las fotos'}</b>
        <span className="max-w-[32ch] text-[15px] leading-snug text-[#7a3210]">Elige hasta {MAX_IMAGES}<span className="max-md:hidden"> o arrástralas aquí</span>. La primera es la portada.</span>{input}
      </label>
    );
  }
  const at = Math.min(open, images.length - 1);
  const src = images[at];
  const shift = (to) => { move(at, to); setOpen(to); };
  return (
    <div {...drop} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_240px] md:gap-5 lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_1fr] lg:gap-y-3">
      <div className="min-w-0 lg:contents">
        <div className={`relative aspect-square overflow-hidden rounded-[20px] bg-[#f3f3f6] lg:row-span-2 lg:aspect-auto ${TALL}`}>
          <img key={src} src={src} alt={`Foto ${at + 1} en grande`} className="ti-fade-in absolute inset-0 size-full object-contain" />
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[13px] font-semibold">{at ? `${at + 1} de ${images.length}` : <><Star size={13} aria-hidden="true" className="fill-[#f5a800] text-[#f5a800]" />Portada</>}</span>
        </div>
        <div className={`mt-2.5 gap-2 lg:col-start-2 lg:row-start-2 lg:mt-0 lg:self-start ${images.length > 1 ? 'grid grid-cols-4' : 'flex'}`}>
          {images.length > 1 ? (
            <>
              <button type="button" className={FOTO} disabled={!at} onClick={() => shift(0)}><Star size={17} aria-hidden="true" />Portada</button>
              <button type="button" className={FOTO} disabled={!at} onClick={() => shift(at - 1)}><ArrowLeft size={17} aria-hidden="true" />Antes</button>
              <button type="button" className={FOTO} disabled={at === images.length - 1} onClick={() => shift(at + 1)}><ArrowRight size={17} aria-hidden="true" />Después</button>
            </>
          ) : null}
          <button type="button" className={`${FOTO} text-ti-bad ${images.length > 1 ? '' : 'ml-auto !min-h-11 !flex-row !gap-2 px-4'}`} aria-label={`Quitar foto ${at + 1}`} onClick={() => { onChange(images.filter((item) => item !== src)); setOpen(Math.max(0, at - 1)); }}><Trash2 size={17} aria-hidden="true" />Quitar</button>
        </div>
      </div>
      <div className="grid grid-cols-4 content-start gap-2 md:grid-cols-2 lg:col-start-2 lg:row-start-1 lg:grid-cols-4">
        {images.map((item, index) => (
          <button
            key={item} type="button" aria-label={`Ver foto ${index + 1}`} aria-pressed={index === at} onClick={() => setOpen(index)}
            draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; setMoving(index); }} onDragEnd={() => setMoving(-1)}
            onDrop={(event) => { if (moving < 0) return; event.preventDefault(); event.stopPropagation(); if (moving !== index) { move(moving, index); setOpen(index); } setMoving(-1); }}
            className={`ti-press relative aspect-square cursor-pointer overflow-hidden rounded-[14px] bg-[#f3f3f6] transition-[box-shadow,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${index === at ? 'shadow-[0_0_0_2px_#fff,0_0_0_4px_var(--color-ti-accent)]' : ''} ${moving === index ? 'opacity-40' : ''}`}
          ><Photo src={item} alt={`Foto ${index + 1}`} fit="cover" className="size-full" /></button>
        ))}
        {images.length < MAX_IMAGES ? <label className={`ti-press flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-dashed text-[13px] font-semibold text-[#ad3a00] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${over ? 'border-ti-accent bg-[#ffe0cb]' : 'border-[#ffc49e] bg-[#fff3eb]'}`}>{busy ? <LoaderCircle size={22} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={22} aria-hidden="true" />}{busy ? 'Subiendo' : 'Agregar'}{input}</label> : null}
        {Array.from({ length: Math.max(0, MAX_IMAGES - images.length - 1) }, (_, n) => <span key={n} aria-hidden="true" className={`aspect-square rounded-[14px] bg-[#f5f5f8] ${images.length + 1 + n < Math.ceil((images.length + 1) / 4) * 4 ? '' : 'max-md:hidden'}`} />)}
      </div>
    </div>
  );
}

/** El tipo en un renglón: casi siempre se reconoce por el nombre y no hay que tocarlo. */
function KindPicker({ value, guessed, onPick }) {
  return (
    <Menu title="¿Qué tipo de producto es?" className="w-72" trigger={(props, open) => (
      <button type="button" {...props} aria-label={value ? `Tipo de producto: ${KINDS[value].name}. Cambiar` : 'Elegir el tipo de producto'} className={`ti-press flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-[16px] border px-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${open ? 'border-ti-accent' : 'border-ti-line hover:border-[#cfcfd6]'}`}>
        <Tile icon={ICONS[value] || Shapes} tone={TONES[value] || 'gray'} />
        <span className="min-w-0 flex-1"><b className="block text-[16px] leading-snug">{value ? KINDS[value].name : 'Elige el tipo de producto'}</b><span className="block text-[14px] leading-snug text-ti-dim">{guessed ? 'Según el nombre' : value ? 'Tipo de producto' : 'Así te pedimos solo lo que le sirve'}</span></span>
        <span className="text-[14px] font-semibold text-ti-hot max-[359px]:sr-only">{value ? 'Cambiar' : 'Elegir'}</span><ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-ti-dim transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
    )}>
      {Object.entries(KINDS).map(([id, item]) => <MenuItem key={id} icon={ICONS[id]} tone={TONES[id]} aria-current={id === value ? 'true' : undefined} onClick={() => onPick(id)}><span className="flex-1">{item.name}</span>{id === value ? <Check size={19} strokeWidth={2.6} aria-hidden="true" className="text-ti-hot" /> : null}</MenuItem>)}
    </Menu>
  );
}

export default function ProductForm() {
  const { productId } = useParams();
  const { store } = useStore();
  const { data, error, reload, change } = useLoad(productId ? `/products/${productId}` : null, ['productos', 'pedidos']);
  const meta = useLoad('/product-meta');
  if ((productId && !data) || (!meta.data && !meta.error)) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" className="max-md:p-4" />;
  const start = data ? toDraft(data) : { ...BLANK, kind: KINDS[store.trade] && store.trade !== 'otro' ? store.trade : '' };
  return <Form key={data?.id || 'nuevo'} start={start} live={data} meta={meta.data || { categories: [], brands: [], saved: {}, next: 1 }} onMeta={meta.setData} reload={reload} onLive={change} />;
}

function Form({ start, live, meta, onMeta, reload, onLive }) {
  const { store, call, can, token } = useStore();
  const navigate = useNavigate();
  const [run, busy] = useAction();
  const [push] = useAction();
  const [counted, setCounted] = useState('');
  const [form, setForm] = useState(start);
  const toast = useToast();
  const [picked, setPicked] = useState(Boolean(start.id));
  const [several, setSeveral] = useState(false);
  const [error, setError] = useState('');
  const turns = useRef(0);
  const [deleting, setDeleting] = useState(false);
  const [params] = useSearchParams();
  const [at, setAt] = useState(params.get('paso') === 'datos' ? 1 : 0);
  const editing = Boolean(start.id);
  const last = at === STEPS.length - 1;
  const lack = missing(form);
  const [saving, put, problem] = useAutosave((changes) => { const next = { ...form, ...changes }; const why = missing(next); return why ? Promise.reject(Object.assign(new Error(why), { status: 400 })) : call(`/products/${start.id}`, { method: 'PUT', body: toBody(next) }).then(reload); });
  // Las unidades se guardan aparte de lo demás; arriba se avisa por las dos.
  const state = saving === 'error' ? saving : [saving, counted].includes('guardando') ? 'guardando' : counted === 'fallo' ? '' : saving || counted;
  const change = (changes, now) => { setError(''); if (counted === 'fallo') setCounted(''); setForm((old) => ({ ...old, ...changes })); if (editing) put(changes, now); };
  const set = (key, now) => (value) => change({ [key]: value?.target ? value.target.value : value }, now);
  const go = (step) => { setError(''); setAt(step); document.querySelector('main')?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' }); };

  const kind = kindOf(form.kind);
  const saved = meta.saved || {};
  const before = (key) => (saved[key] || []).map(([name]) => name);
  const colors = [...new Map(form.variants.filter((item) => item.color).map((item) => [item.color, { name: item.color, hex: item.color_hex }])).values()];
  const sizes = [...new Set(form.variants.map((item) => item.size).filter(Boolean))];
  const label = sizeName(form);
  // En ropa y calzado casi siempre hay tallas; en lo demás se pregunta primero.
  const options = several || form.variants.length > 0 || Boolean(kind.gender && kind.packs?.length && form.kind !== 'accesorios');
  const guessed = !picked && Boolean(form.kind) && guessKind(form.name) === form.kind;
  const build = (nextColors, nextSizes) => change({ variants: combine(nextColors, nextSizes, form.variants) }, true);
  const setVariant = (index, changes, now) => change({ variants: form.variants.map((item, n) => (n === index ? { ...item, ...changes } : item)) }, now);
  const usedSizes = [...(saved.talla || []).filter(([, of]) => !of || of === form.kind).map(([name]) => name), ...(kind.packs || []).flat()];
  const normal = toCents(form.normal, store.currency) || 0;
  const sale = toCents(form.sale, store.currency) || 0;
  const cost = toCents(form.cost, store.currency) || 0;
  const off = sale && sale < normal ? discount(sale, normal) : 0;
  const pays = sale && sale < normal ? sale : normal;
  const link = editing ? productPath(store.slug, live) : '';
  const category = meta.categories.find((item) => item.id === form.category_id)?.name || '';

  // Avisa antes de cerrar la pestaña con un producto a medio crear.
  const typed = !editing && Boolean(form.name || form.images.length);
  useEffect(() => {
    if (!typed) return undefined;
    const stop = (event) => event.preventDefault();
    window.addEventListener('beforeunload', stop);
    return () => window.removeEventListener('beforeunload', stop);
  }, [typed]);

  const upload = (files) => run(async () => {
    const added = [];
    for (const file of files.slice(0, MAX_IMAGES - form.images.length)) {
      added.push(await uploadImage(token, store.id, file));
      setForm((old) => ({ ...old, images: [...form.images, ...added] }));
    }
    if (editing && added.length) put({ images: [...form.images, ...added] }, true);
  }, { key: 'foto' });
  const pickCategory = async (name) => {
    if (!name) { change({ category_id: '' }, true); return; }
    let row = meta.categories.find((item) => item.name === name);
    if (!row) {
      row = await run(() => call('/categories', { method: 'POST', body: { name } }), { key: 'categoria', done: 'Categoría creada' });
      if (!row) return;
      onMeta((old) => ({ ...old, categories: [...old.categories, { ...row, products: 0 }] }));
    }
    change({ category_id: row.id, ...(form.kind ? null : { kind: guessKind(name) }) }, true);
  };
  /** Con el producto ya creado, cambiar unidades es un conteo: queda anotado quién lo hizo. */
  const count = (variantId) => async (units) => {
    const patch = (old) => {
      const variants = old.variants.map((item) => (item.id === variantId ? { ...item, stock: units } : item));
      return { ...old, variants, stock: variants.length ? variants.reduce((sum, item) => sum + item.stock, 0) : units };
    };
    const turn = (turns.current += 1);
    setCounted('guardando');
    // Se ve al tocar y se guarda detrás: se puede seguir tocando. Si falla, vuelve al número de antes y avisa.
    const done = await push(() => onLive(patch, () => call(`/products/${start.id}/stock`, { method: 'POST', body: { variant_id: variantId, count: units, reason: 'Ajuste rápido' } }), `unidades${variantId}`, 500).then(() => true));
    if (turn === turns.current) setCounted(done ? 'listo' : 'fallo');
  };
  const liveOf = (item) => live?.variants.find((row) => row.color === item.color && row.size === item.size);

  async function save(event) {
    event?.preventDefault();
    if (event && !last) { if (at === 1 && lack) setError(lack); else go(at + 1); return; }
    if (lack) { go(1); setError(lack); return; }
    // Al editar ya quedó guardado: solo se vuelve al detalle.
    if (editing) { navigate(`${TIENDA_PRODUCTS}?ver=${start.id}`); return; }
    const made = await run(() => call('/products', { method: 'POST', body: toBody(form) }).catch((err) => { setError(err.message); throw err; }), { key: 'guardar', done: 'Producto creado' });
    if (made) navigate(`${TIENDA_PRODUCTS}?ver=${made.id}`);
  }
  async function remove() {
    if (await run(() => call(`/products/${start.id}`, { method: 'DELETE' }), { key: 'borrar', done: 'Producto eliminado' })) navigate(TIENDA_PRODUCTS);
  }

  const more = editing ? (
    <>
      {form.status === 'activo' && store.published ? <MenuItem icon={ExternalLink} tone="blue" href={link}>Ver en la tienda</MenuItem> : null}
      <MenuItem icon={Copy} tone="violet" onClick={async () => toast(await copyText(window.location.origin + link) ? 'Enlace copiado' : 'No se pudo copiar')}>Copiar enlace</MenuItem>
      {can('borrar') ? <><MenuLine /><MenuItem icon={Trash2} danger onClick={() => setDeleting(true)}>Eliminar producto</MenuItem></> : null}
    </>
  ) : null;

  // En computador van arriba, siempre a la vista; en celular y tablet, abajo.
  const actions = (size) => (
    <>
      {at ? <Button size={size} icon={ArrowLeft} aria-label="Atrás" className="!px-4" onClick={() => go(at - 1)}><span className="max-sm:sr-only">Atrás</span></Button> : null}
      {size ? <span className="flex-1 max-md:hidden" /> : null}
      {!last && (editing || !lack) ? <Button size={size} busy={busy === 'guardar'} disabled={Boolean(busy)} className="max-md:flex-1" onClick={() => save()}>{editing ? 'Listo' : 'Crear ya'}</Button> : null}
      {last ? <Button type="submit" variant="primary" size={size} className="max-md:flex-1" busy={busy === 'guardar'} disabled={Boolean(busy)}>{editing ? 'Listo' : 'Crear producto'}</Button> : <Button type="submit" variant="primary" size={size} className="max-md:flex-1" iconEnd={ArrowRight}>Continuar</Button>}
    </>
  );

  return (
    <form onSubmit={save} noValidate className="mx-auto max-w-[820px] lg:max-w-[1120px] max-md:px-4 max-md:pb-28">
      <header className="flex items-center gap-3 max-md:sticky max-md:top-0 max-md:z-20 max-md:-mx-4 max-md:h-17 max-md:bg-ti-canvas/85 max-md:px-4 max-md:backdrop-blur-xl md:mb-5 lg:sticky lg:top-[70px] lg:z-20 lg:-mt-2 lg:mb-2 lg:bg-ti-canvas/90 lg:py-2 lg:backdrop-blur-xl">
        <Button to={editing ? `${TIENDA_PRODUCTS}?ver=${start.id}` : TIENDA_PRODUCTS} aria-label="Volver a productos" className="size-11 shrink-0 !rounded-full !p-0" icon={ArrowLeft} />
        <div className="min-w-0 flex-1">
          <h1 className="m-0 truncate text-[19px] font-bold leading-tight tracking-[-0.02em] max-[359px]:text-[16px] md:text-[28px]">{editing ? 'Editar producto' : 'Nuevo producto'}</h1>
          <p className="m-0 mt-0.5 h-5 truncate text-[14px] leading-5 text-ti-dim md:text-[15px]">{!editing ? `Paso ${at + 1} de ${STEPS.length}` : state === 'listo' ? <span role="status" className="flex items-center gap-1 font-semibold text-ti-ok"><Check size={15} strokeWidth={3} aria-hidden="true" />Guardado</span> : state && state !== 'error' ? <span role="status">Guardando</span> : form.name}</p>
        </div>
        {editing ? (
          <div className="flex shrink-0 items-center gap-2">
            <Menu title="¿Se ve en tu tienda?" align="end" className="w-80" trigger={(props, open) => <button type="button" {...props} aria-label={`Estado: ${PRODUCT_STATUS[form.status]}. Cambiar`} className="ti-press flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-ti-line bg-ti-card px-3.5 text-[15px] max-[359px]:px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><span aria-hidden="true" style={{ background: STATES.find(([id]) => id === form.status)?.[3] }} className="size-2.5 rounded-full" />{PRODUCT_STATUS[form.status]}<ChevronDown size={16} aria-hidden="true" className={`text-ti-dim transition-transform duration-300 max-[359px]:hidden ${open ? 'rotate-180' : ''}`} /></button>}>
              {STATES.map(([id, icon, tone, , text]) => <MenuItem key={id} icon={icon} tone={tone} aria-current={id === form.status ? 'true' : undefined} onClick={() => change({ status: id }, true)}><span className="min-w-0 flex-1 whitespace-nowrap py-1"><span className="block leading-snug">{PRODUCT_STATUS[id]}</span><span className="block text-[14px] font-normal leading-snug text-ti-dim">{text}</span></span>{id === form.status ? <Check size={19} strokeWidth={2.6} aria-hidden="true" className="text-ti-hot" /> : null}</MenuItem>)}
              <div className="md:hidden"><MenuLine />{more}</div>
            </Menu>
            <div className="max-md:hidden"><Menu title={start.name} align="end" className="w-60" trigger={(props) => <IconButton {...props} label="Más opciones" icon={Ellipsis} className="shrink-0 !rounded-full border border-ti-line bg-ti-card" />}>
              {more}
            </Menu></div>
          </div>
        ) : null}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">{actions()}</div>
      </header>
        {editing && state === 'error' ? <div className="mb-3"><Notice>{problem}</Notice></div> : null}
        {error ? <div className="ti-toast mb-3 hidden lg:block"><Notice>{error}</Notice></div> : null}
        <StepBar at={at} onPick={go} />
        <Pager at={at} className="mt-3 md:mt-4">
          <Part title="Fotos" text={form.images.length ? `Llevas ${form.images.length} de ${MAX_IMAGES}` : 'Con buena luz y fondo claro se venden más.'}><Photos images={form.images} busy={busy === 'foto'} onFiles={upload} onChange={set('images', true)} /></Part>
          <div className={WIDE}>
            <Part>
              <div className="flex flex-col gap-4">
                <Field label="Nombre del producto" value={form.name} onChange={(event) => { const name = event.target.value; const guess = picked ? '' : guessKind(name); change(guess ? { name, kind: guess } : { name }); }} placeholder="Ej: Soporte de madera para reloj" hint="Di qué es y qué lo hace distinto." maxLength={120} required className="[&_input]:!h-12 [&_input]:text-[18px] [&_input]:font-semibold" />
                <KindPicker value={form.kind} guessed={guessed} onPick={(id) => { setPicked(true); change({ kind: id }, true); }} />
              </div>
            </Part>
            <Part title="Precio">
              <div className="grid grid-cols-2 gap-3 max-[359px]:grid-cols-1 sm:gap-4">
                <MoneyField label="Normal" aria-label="Precio normal" currency={store.currency} value={form.normal} onChange={set('normal')} placeholder="45.900" required />
                <MoneyField label="Con descuento" aria-label="Precio con descuento" currency={store.currency} value={form.sale} onChange={set('sale')} placeholder="Opcional" />
              </div>
              {form.sale && normal && sale >= normal ? <p role="alert" className="m-0 mt-2.5 text-[15px] font-semibold text-ti-bad">El precio con descuento debe ser menor que el normal.</p>
                : off ? <p className="ti-rise m-0 mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[14px] bg-ti-ok-tint px-3.5 py-2.5 text-[15px] text-[#0f7a3d]"><b>{off}% de descuento.</b>Tu cliente ahorra {money(normal - sale, store.currency)}</p>
                  : <p className="m-0 mt-2.5 text-[14px] text-ti-dim">Si pones los dos, el normal sale tachado y se ve cuánto se ahorra.</p>}
            </Part>
            <Part className="lg:col-start-2" title="Costo y ganancia" text="Solo lo ve tu equipo. Tus clientes nunca ven este dato.">
              <div className="grid grid-cols-2 items-end gap-3 max-[359px]:grid-cols-1 sm:gap-4">
                <MoneyField label="Lo compraste en" currency={store.currency} value={form.cost} onChange={set('cost')} placeholder="Opcional" />
                <div><span className="mb-1.5 block text-[15px] font-semibold">Lo vendes en</span><b className="flex h-11 items-center text-[20px] tabular-nums">{pays ? money(pays, store.currency) : 'Falta el precio'}</b></div>
              </div>
              {cost && pays ? (
                <div className="ti-rise mt-4">
                  <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-[#ebebef]"><span style={{ width: `${Math.min(100, (cost / pays) * 100)}%` }} className={`transition-[width] duration-500 ${pays > cost ? 'bg-[#b9b9c3]' : 'bg-ti-bad'}`} />{pays > cost ? <span className="flex-1 bg-[#1fae54]" /> : null}</div>
                  <p className="m-0 mt-2.5 text-[16px]">{pays > cost ? <>Ganas <b className="text-ti-ok">{money(pays - cost, store.currency)}</b> por unidad, el <b>{Math.round(((pays - cost) / pays) * 100)}%</b> del precio.</> : pays === cost ? 'No ganas nada: lo vendes en lo mismo que te costó.' : <>Pierdes <b className="text-ti-bad">{money(cost - pays, store.currency)}</b> en cada venta. Revisa el precio.</>}</p>
                </div>
              ) : <p className="m-0 mt-2.5 text-[14px] text-ti-dim">Con el costo te decimos cuánto ganas en cada venta.</p>}
            </Part>
            {editing ? <div className="lg:col-span-2 lg:row-start-3"><Performance product={live} cost={cost} /></div> : null}
            <Part className="lg:col-start-1 lg:row-start-2"><Field area label="Descripción" value={form.description} onChange={set('description')} placeholder="Cuenta para qué sirve, cómo es y qué trae." maxLength={4000} className="[&_textarea]:min-h-32" /></Part>
          </div>
          <div className={PARTS}>
            {form.variants.length || (options && !several) ? null : <Card className="px-4 py-1.5 md:px-6"><Toggle label="Viene en varias opciones" text={kind.color ? `Por ejemplo, en varios colores o en distinta ${kind.size.toLowerCase()}.` : `Por ejemplo, en distinto ${kind.size.toLowerCase()}.`} checked={several} onChange={setSeveral} /></Card>}
            {options ? <Card className="ti-rise flex flex-col gap-6 p-4 md:p-6 lg:grid lg:grid-cols-2">
            {kind.color || colors.length ? <ColorBox colors={colors} saved={saved.color} onChange={(next) => build(next, sizes)} /> : null}
            <div className={kind.color || colors.length ? '' : 'lg:col-span-2'}>
              <div className="mb-2 flex items-center gap-2"><input aria-label="Cómo se llama esta opción" value={form.size_name} onChange={set('size_name')} placeholder={kind.size} maxLength={24} className="h-10 w-36 rounded-[10px] border border-dashed border-[#c9c9d1] bg-transparent px-2.5 text-[15px] font-semibold placeholder:text-ti-ink focus:border-solid focus:border-ti-accent focus:outline-none" /><span className="text-[14px] text-ti-dim">Edita el nombre</span></div>
              <TagInput name={label} items={sizes} options={usedSizes} onChange={(next) => build(colors, next)} placeholder={`Escribe y presiona Enter. Ej: ${(kind.packs?.[0] || ['Opción A', 'Opción B']).slice(0, 3).join(', ')}`} max={20} limit={30} />
              {!sizes.length && kind.packs?.[0]?.length > 1 ? <div className="mt-2 flex flex-wrap gap-2">{kind.packs.filter((pack) => pack.length > 1).map((pack) => <Button key={pack[0]} size="sm" onClick={() => build(colors, pack)}>Todas de {pack[0]} a {pack.at(-1)}</Button>)}</div> : null}
            </div>
            {form.variants.length ? (
              <div className="lg:col-span-2">
                <div className="mb-1 flex items-center justify-between gap-3"><p className="m-0 text-[15px] font-semibold">{form.variants.length} {form.variants.length === 1 ? 'opción' : 'opciones'}</p>{!editing && form.track_stock ? <label className="flex items-center gap-2 text-[14px] text-ti-dim">A todas<input inputMode="numeric" placeholder="0" onChange={(event) => change({ variants: form.variants.map((item) => ({ ...item, stock: event.target.value.replace(/\D/g, '').slice(0, 6) })) })} className="h-10 w-16 rounded-[11px] border border-ti-line bg-white text-center text-[16px] font-semibold text-ti-ink focus:border-ti-accent focus:outline-none" /></label> : null}</div>
                <ul className="m-0 list-none p-0">
                  {form.variants.map((item, index) => {
                    const now = liveOf(item);
                    return (
                      <li key={`${item.color}|${item.size}`} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-ti-line py-2.5">
                        <span className="flex min-w-32 flex-1 items-center gap-2.5 text-[16px] font-semibold">{item.color ? <span aria-hidden="true" style={{ background: item.color_hex }} className="h-9 w-3 shrink-0 rounded-full border border-black/12" /> : null}{[item.color, item.size].filter(Boolean).join(', ')}</span>
                        {!form.track_stock ? null : editing ? <Units label={`Unidades de ${[item.color, item.size].filter(Boolean).join(', ')}`} value={now?.stock ?? 0} disabled={!now || !can('inventario')} onCommit={count(now?.id)} /> : <Units label={`Unidades de ${[item.color, item.size].filter(Boolean).join(', ')}`} value={item.stock} onChange={(stock) => setVariant(index, { stock })} />}
                        <MoneyField sign={false} className="w-32" aria-label={`Precio de ${[item.color, item.size].filter(Boolean).join(', ')}`} currency={store.currency} value={item.price} onChange={(event) => setVariant(index, { price: event.target.value })} placeholder="Mismo precio" />
                        {form.images.length > 1 && item.color ? <Select hideLabel className="w-32" label={`Foto de ${item.color}`} value={item.image} onChange={(event) => change({ variants: form.variants.map((row) => (row.color === item.color ? { ...row, image: event.target.value } : row)) }, true)} options={[['', 'Portada'], ...form.images.map((src, n) => [src, `Foto ${n + 1}`])]} /> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
            </Card> : null}
          </div>
          <Card className="flex flex-col gap-4 p-4 md:p-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8">
            <div className="flex flex-col gap-4">
            <Toggle label="Llevar la cuenta de las unidades" text="Al vender se descuentan solas y no se vende lo que no hay." checked={form.track_stock} onChange={set('track_stock', true)} />
            {form.track_stock ? (
              <div className="grid gap-4 rounded-[20px] bg-ti-soft p-4 sm:grid-cols-2">
                <div><p className="m-0 mb-1.5 text-[15px] font-semibold">Unidades que tienes</p>{form.variants.length ? <p className="m-0 flex min-h-11 items-center gap-2 text-[15px] text-ti-dim"><b className="text-[24px] text-ti-ink">{editing ? live.stock : form.variants.reduce((sum, item) => sum + Number(item.stock || 0), 0)}</b>sumando tus opciones</p> : editing ? <Units label="Unidades que tienes" value={live.stock} disabled={!can('inventario')} onCommit={count('')} /> : <Units label="Unidades que tienes" value={form.stock} onChange={set('stock')} />}</div>
                <div><p className="m-0 mb-1.5 text-[15px] font-semibold">Avísame cuando queden</p><Units label="Avisar cuando queden" value={form.low_stock} onChange={set('low_stock')} /></div>
              </div>
            ) : null}
            </div>
            <div>
              <Toggle label="Crear el código solo" text={form.sku_auto && !form.sku ? `Quedará como ${skuFrom(form.name || 'Producto nuevo', meta.next)}` : 'Lo armamos con el nombre del producto.'} checked={Boolean(form.sku_auto)} onChange={(on) => change({ sku_auto: on, ...(on ? { sku: '' } : null) }, true)} />
              {form.sku_auto && !form.sku ? null : <Field label="Código (SKU)" value={form.sku} onChange={(event) => change({ sku: event.target.value, sku_auto: false })} placeholder="Ej: CAM-0012" maxLength={40} />}
            </div>
            <div className="lg:col-span-2">
            <Fold icon={SlidersHorizontal} tone="violet" title="Inventario avanzado" text="Proveedor, ubicación y código de barras" open={Boolean(form.supplier || form.place || form.barcode)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Combo label="Proveedor" icon={Truck} value={form.supplier} options={before('proveedor')} onChange={set('supplier', true)} />
                <Combo label="Dónde está guardado" icon={MapPin} value={form.place} options={before('lugar')} onChange={set('place', true)} placeholder="Ej: Bodega, estante 2" />
                <Field label="Código de barras" prefix={<Barcode size={18} aria-hidden="true" />} value={form.barcode} onChange={set('barcode')} placeholder="Escanéalo o escríbelo" maxLength={60} className="sm:col-span-2" onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} />
              </div>
            </Fold>
            </div>
          </Card>
          <div className={`${WIDE} lg:grid-rows-[auto_auto_1fr] lg:items-start`}>
            {editing ? null : <Part className="lg:col-start-2" title="¿Se ve en tu tienda?"><Tabs segment label="Estado" value={form.status} onChange={set('status', true)} items={Object.entries(PRODUCT_STATUS)} /></Part>}
            <Part className="lg:col-start-1 lg:row-span-3 lg:row-start-1" title="Características" text="Llena las que sepas. Las vacías no salen en tu tienda."><Specs items={form.specs} base={kind.specs || []} used={before('dato')} onChange={set('specs')} /></Part>
            <Part className="lg:col-start-2" title="Para encontrarlo fácil" text="Lo que crees aquí queda guardado para el próximo.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Combo label="Categoría" value={category} options={meta.categories.map((item) => item.name)} onChange={pickCategory} disabled={busy === 'categoria'} />
                <Combo label="Marca" value={form.brand} options={[...before('marca'), ...meta.brands]} onChange={set('brand', true)} />
                <Combo label="Etiqueta sobre la foto" icon={TagIcon} value={badgeOf(form.badge)?.name || ''} options={[...Object.values(BADGES).map((item) => item.name), ...before('etiqueta').map((name) => badgeOf(name).name)]} onChange={(name) => change({ badge: badgeId(name).slice(0, 24) }, true)} placeholder="Ej: Nuevo, Hecho a mano" />
                {kind.gender || form.gender ? <Select tall label="Para quién" value={form.gender} onChange={set('gender', true)} options={Object.entries(GENDERS)} /> : null}
              </div>
            </Part>
            {kind.materials || kind.care || form.materials || form.care ? (
              <Part className="lg:col-start-2" title="Materiales y cuidado">
                <div className="flex flex-col gap-4">
                  {kind.materials || form.materials ? <TagInput label="Materiales (opcional)" items={list(form.materials)} options={[...before('material'), ...(kind.materials || [])]} onChange={(next) => change({ materials: next.join(', ') }, true)} placeholder="Ej: Madera" /> : null}
                  {kind.care || form.care ? <Field area label="Cuidado (opcional)" value={form.care} onChange={set('care')} placeholder={kind.care} maxLength={1500} className="[&_textarea]:!min-h-16" /> : null}
                </div>
              </Part>
            ) : null}
          </div>
        </Pager>
        {error ? <div className="ti-toast mt-3 lg:hidden"><Notice>{error}</Notice></div> : null}
        <div className="z-20 lg:hidden max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:border-t max-md:border-ti-line max-md:bg-white max-md:px-4 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-md:pt-3 md:mt-4">
          <div className="flex gap-2.5">
            {actions('lg')}
          </div>
        </div>
      <Presence>{deleting ? <Confirm title="Eliminar producto" text={`${start.name} se borra para siempre, con sus reseñas. Los pedidos viejos lo siguen mostrando. Si solo quieres ocultarlo, cámbialo a Archivado.`} action="Eliminar" busy={busy === 'borrar'} onConfirm={remove} onClose={() => setDeleting(false)} /> : null}</Presence>
    </form>
  );
}
