import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, FolderOpen, ImagePlus, LoaderCircle, Package, Paintbrush, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { BANNER_THEMES, MAX_BANNERS, MAX_PERKS, PERK_ICONS, defaultPerks } from '../../core/matienda';
import { Banner } from './shop/Banners';
import { PERK } from './shop/perks';
import { shopColors } from './shop/shop';
import { Presence } from './stage';
import { uploadImage } from './api';
import { useLoad, useStore } from './store';
import { useAction } from './toast';
import { Button, Card, Field, IconButton, Modal, Picker, PhotoInput } from './ui';

const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
const IDEAS = [
  ['Ofertas de la semana', 'Precios rebajados por pocos días', 'Ver ofertas', 'ofertas', 'fuego'],
  ['Lo que todos piden', 'Los favoritos de la tienda', 'Ver los más vendidos', 'vendidos', 'uva'],
  ['Recién llegado', 'Sé la primera persona en tenerlo', 'Lo quiero', '', 'cielo'],
];
const blank = (index, products = []) => { const [title, text, button, link, theme] = IDEAS[index % IDEAS.length]; const product = products.filter((item) => item.images[0])[index]?.id || ''; return { id: '', kind: 'diseno', image: '', title, text, button, link: link || (product ? `prod:${product}` : ''), theme, product }; };

/** Campo que abre una lista con fotos. */
function Choice({ id, label, value, options, search, onPick, hint, icon: Icon }) {
  const now = options.find(([key]) => key === value);
  return (
    <div>
      <span id={`${id}-l`} className="mb-1.5 block text-[15px] font-semibold">{label}</span>
      <button type="button" aria-haspopup="listbox" aria-labelledby={`${id}-l ${id}-v`} popoverTarget={id} className="flex h-12 w-full cursor-pointer items-center gap-2.5 rounded-[12px] border border-ti-line bg-ti-card px-3 text-left text-[16px] font-medium hover:border-[#cfcfd6] focus-visible:outline-2 focus-visible:outline-ti-ink">
        <Icon size={18} aria-hidden="true" className="shrink-0 text-ti-dim" /><span id={`${id}-v`} className="min-w-0 flex-1 truncate">{now?.[1] || options[0][1]}</span><ChevronDown size={17} aria-hidden="true" className="shrink-0 text-ti-dim" />
      </button>
      {hint ? <p className="m-0 mt-1.5 text-[14px] text-ti-dim">{hint}</p> : null}
      <Picker id={id} title={label} options={options} value={value} center search={search} onPick={onPick} />
    </div>
  );
}

function Editor({ start, products, onSave, onClose }) {
  const { store, token } = useStore();
  const [draft, setDraft] = useState(start);
  const [run, busy] = useAction();
  const meta = useLoad('/product-meta');
  const set = (change) => setDraft((old) => ({ ...old, ...change }));
  const photo = draft.kind === 'foto';
  const chosen = products.find((item) => item.id === draft.product);
  const ready = photo ? draft.image : draft.title.trim();
  const upload = ([file]) => run(async () => set({ image: await uploadImage(token, store.id, file) }), { key: 'foto' });
  const links = [
    ['', 'Nada, solo se mira'], ['ofertas', 'Las ofertas'], ['vendidos', 'Los más vendidos'],
    ...(meta.data?.categories || []).map((item) => [`cat:${item.id}`, `Categoría: ${item.name}`]),
    ...products.map((item) => [`prod:${item.id}`, item.name]),
  ];
  return (
    <Modal wide title={start.id ? 'Editar banner' : photo ? 'Banner con tu imagen' : 'Banner con diseño'} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button variant="primary" disabled={!ready || Boolean(busy)} onClick={() => onSave({ ...draft, title: draft.title.trim(), id: draft.id || crypto.randomUUID?.() || String(Date.now()) })}>{start.id ? 'Listo' : 'Agregar a la tienda'}</Button></div>}>
      <div className="flex flex-col gap-4">
        <div style={shopColors(store.color)} className="sticky -top-3 z-10 -mx-1 bg-white px-1 pb-1 pt-1">
          {photo && !draft.image ? <PhotoInput busy={busy === 'foto'} onFiles={upload} label="Subir imagen, ideal de 1600 × 670" className="aspect-[12/5] !rounded-[20px]" /> : <div className="aspect-[12/5] overflow-hidden rounded-[20px]"><Banner still banner={{ ...draft, title: draft.title || (photo ? '' : 'Tu título') }} products={products} currency={store.currency} slug={store.slug} /></div>}
        </div>
        {photo && draft.image ? <label className="ti-press inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-[13px] border border-ti-line px-4 text-[15px] font-semibold has-focus-visible:outline-2 has-focus-visible:outline-ti-ink">{busy === 'foto' ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={18} aria-hidden="true" />}Cambiar imagen<input type="file" accept="image/*" className="sr-only" onChange={(event) => { if (event.target.files.length) upload([...event.target.files]); event.target.value = ''; }} /></label> : null}
        {photo ? null : (
          <fieldset className="m-0 min-w-0 border-0 p-0"><legend className="mb-2 p-0 text-[15px] font-semibold">Color</legend><div className="flex flex-wrap gap-2.5 p-1">{Object.entries(BANNER_THEMES).map(([id, theme]) => <button key={id} type="button" aria-label={theme.name} title={theme.name} aria-pressed={draft.theme === id} onClick={() => set({ theme: id })} style={{ background: `linear-gradient(112deg, ${theme.from}, ${theme.to})`, color: theme.ink }} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 ${draft.theme === id ? 'outline-[3px] outline-offset-2 outline-ti-ink' : 'focus-visible:outline-2 focus-visible:outline-ti-ink'}`}>{draft.theme === id ? <Check size={20} strokeWidth={3} aria-hidden="true" className="ti-pop-in" /> : null}</button>)}</div></fieldset>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={photo ? 'Título (opcional)' : 'Título'} value={draft.title} onChange={(event) => set({ title: event.target.value })} maxLength={60} hint={photo ? 'Déjalo vacío si tu imagen ya trae texto.' : 'Corto se lee mejor.'} />
          <Field label="Frase" value={draft.text} onChange={(event) => set({ text: event.target.value })} maxLength={90} />
          <Field label="Botón" value={draft.button} onChange={(event) => set({ button: event.target.value })} maxLength={24} placeholder="Ej: Ver ofertas" />
          <Choice id="banner-link" label="Al tocarlo abre" icon={FolderOpen} value={draft.link} options={links} search="Buscar categoría o producto" onPick={(link) => set({ link })} />
          {photo ? null : <Choice id="banner-product" label="Producto que se ve" icon={Package} value={draft.product} options={[['', 'Ninguno'], ...products.map((item) => [item.id, item.name])]} search="Buscar producto" onPick={(product) => set({ product, ...(product && (!draft.link || draft.link.startsWith('prod:')) ? { link: `prod:${product}` } : {}) })} hint={chosen && !chosen.images[0] ? 'Ese producto no tiene foto todavía.' : undefined} />}
        </div>
      </div>
    </Modal>
  );
}

/** Franja de arriba: hasta seis avisos cortos con su ícono. Mientras no se toquen, salen de los ajustes de la tienda. */
function PerksCard({ form, set }) {
  const { store } = useStore();
  const [picking, setPicking] = useState(-1);
  const auto = !form.perks;
  const list = form.perks || defaultPerks({ ...store, pickup_on: form.pickup_on, address: form.address, whatsapp: form.whatsapp, mode: form.mode });
  const put = (next, now) => set('perks', now)(next);
  const change = (index, row, now) => put(list.map((item, at) => (at === index ? { ...item, ...row } : item)), now);
  const move = (index, way) => { const next = [...list]; [next[index], next[index + way]] = [next[index + way], next[index]]; put(next, true); };
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="m-0 text-[19px] font-semibold">Avisos de arriba</h2><p className="m-0 mt-0.5 text-[15px] text-ti-dim">{auto ? 'Estos salen de tus ajustes. Cámbialos por lo que tú ofreces.' : 'Pasan en la franja oscura de tu tienda. Pon solo lo que sí ofreces.'}</p></div>{auto ? null : <Button size="sm" icon={RotateCcw} short onClick={() => put(null, true)} className="shrink-0">Automáticos</Button>}</div>
      <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
        {list.map((item, index) => { const Icon = PERK[item.icon]; return (
          <li key={index} className="rounded-[16px] border border-ti-line p-2">
            <div className="flex items-center gap-1.5">
              <button type="button" aria-label={`Cambiar ícono: ${PERK_ICONS[item.icon]}`} aria-expanded={picking === index} onClick={() => setPicking(picking === index ? -1 : index)} className="ti-press grid size-11 shrink-0 cursor-pointer place-items-center rounded-[12px] border-0 bg-[#1d1d23] text-[#a9e5c0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><Icon size={20} aria-hidden="true" /></button>
              <input aria-label={`Aviso ${index + 1}`} value={item.text} onChange={(event) => change(index, { text: event.target.value })} maxLength={60} placeholder="Ej: Despachamos el mismo día" className="h-11 min-w-0 flex-1 rounded-[12px] border border-transparent bg-ti-soft px-3 text-[16px] focus:border-ti-ink focus:outline-none" />
              <span className="flex shrink-0 max-sm:hidden"><IconButton label="Subir aviso" icon={ChevronUp} disabled={!index} onClick={() => move(index, -1)} /><IconButton label="Bajar aviso" icon={ChevronDown} disabled={index === list.length - 1} onClick={() => move(index, 1)} /></span>
              <IconButton label="Quitar aviso" icon={Trash2} onClick={() => { setPicking(-1); put(list.filter((_, at) => at !== index), true); }} />
            </div>
            {picking === index ? <div role="group" aria-label="Ícono" className="ti-rise mt-2 flex flex-wrap gap-1.5">{Object.entries(PERK_ICONS).map(([id, name]) => { const One = PERK[id]; return <button key={id} type="button" aria-label={name} title={name} aria-pressed={item.icon === id} onClick={() => { change(index, { icon: id }, true); setPicking(-1); }} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-[12px] border-0 focus-visible:outline-2 focus-visible:outline-ti-ink ${item.icon === id ? 'bg-[#1d1d23] text-white' : 'bg-[#f1f1f4] text-ti-ink'}`}><One size={19} aria-hidden="true" /></button>; })}</div> : null}
          </li>
        ); })}
      </ul>
      {list.length < MAX_PERKS ? <Button icon={Plus} onClick={() => put([...list, { icon: 'promo', text: '' }])} className="mt-3 w-full sm:w-auto">Agregar aviso</Button> : <p className="m-0 mt-3 text-[14px] text-ti-dim">Llegaste a {MAX_PERKS} avisos.</p>}
    </Card>
  );
}

/** Portada de la tienda: carrusel, franja de arriba y fecha de las ofertas. */
export default function BannerStudio({ form, set }) {
  const { store } = useStore();
  const [open, setOpen] = useState(null);
  const list = form.banners;
  const products = useLoad('/showcase').data?.items || [];
  const put = (next) => set('banners', true)(next);
  const save = (row) => { put(list.some((item) => item.id === row.id) ? list.map((item) => (item.id === row.id ? row : item)) : [...list, row]); setOpen(null); };
  const move = (index, way) => { const next = [...list]; [next[index], next[index + way]] = [next[index + way], next[index]]; put(next); };
  const full = list.length >= MAX_BANNERS;
  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4 sm:p-5">
        <div className="xl:flex xl:items-center xl:justify-between xl:gap-6"><div className="min-w-0"><h2 className="m-0 text-[19px] font-semibold">Carrusel de tu tienda</h2>
        <p className="m-0 mt-0.5 text-[15px] text-ti-dim">{list.length ? 'Van pasando solos, en este orden. Tu portada siempre sale de primera.' : 'Mientras no pongas ninguno, la tienda arma los suyos con tus ofertas y lo que más vendes.'}</p></div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 xl:mt-0 xl:w-[400px] xl:shrink-0">
          <button type="button" disabled={full} onClick={() => setOpen(blank(list.length, products))} className="ti-press flex min-h-14 cursor-pointer items-center justify-center gap-2.5 max-sm:min-h-20 max-sm:flex-col max-sm:gap-1.5 rounded-[16px] border-0 bg-linear-to-r from-[#c8102e] to-[#e8481a] px-3 text-[16px] font-bold leading-tight text-white disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><Paintbrush size={20} aria-hidden="true" className="shrink-0" />Crear con diseño</button>
          <button type="button" disabled={full} onClick={() => setOpen({ ...blank(0), kind: 'foto', title: '', text: '', button: '', link: '' })} className="ti-press flex min-h-14 cursor-pointer items-center justify-center gap-2.5 max-sm:min-h-20 max-sm:flex-col max-sm:gap-1.5 rounded-[16px] border border-ti-line bg-white px-3 text-[16px] font-bold leading-tight text-ti-ink hover:bg-ti-soft disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><ImagePlus size={20} aria-hidden="true" className="shrink-0" />Subir imagen</button>
        </div></div>
        {full ? <p className="m-0 mt-2 text-[14px] text-ti-dim">Llegaste a {MAX_BANNERS} banners. Quita uno para agregar otro.</p> : null}
        {list.length ? (
          <ul style={shopColors(store.color)} className="m-0 mt-4 grid list-none grid-cols-1 gap-x-4 gap-y-3 p-0 sm:grid-cols-2">
            {list.map((item, index) => (
              <li key={item.id} className="ti-rise">
                <button type="button" aria-label={`Editar banner ${index + 1}`} onClick={() => setOpen(item)} className="block aspect-[12/5] w-full cursor-pointer overflow-hidden rounded-[20px] border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ti-ink"><Banner still banner={item} products={products} currency={store.currency} slug={store.slug} /></button>
                <div className="mt-1 flex items-center"><span className="min-w-0 flex-1 truncate px-1 text-[15px] font-semibold text-ti-dim">{index + 1}. {item.title || 'Imagen'}</span><IconButton label="Subir de puesto" icon={ChevronUp} disabled={!index} onClick={() => move(index, -1)} /><IconButton label="Bajar de puesto" icon={ChevronDown} disabled={index === list.length - 1} onClick={() => move(index, 1)} /><IconButton label="Editar" icon={Pencil} onClick={() => setOpen(item)} /><IconButton label="Quitar" icon={Trash2} onClick={() => put(list.filter((row) => row.id !== item.id))} /></div>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <PerksCard form={form} set={set} />
      <Card className="p-4 sm:p-5">
        <h2 className="m-0 text-[19px] font-semibold">Fin de las ofertas</h2>
        <div className="mt-4 grid gap-4">
          <Field label="Ofertas hasta" type="date" min={TODAY.format(new Date())} value={form.offers_end} onChange={(event) => set('offers_end', true)(event.target.value)} hint="Pone un contador en las ofertas. Al terminar se quita el contador, pero los precios los cambias tú." />
        </div>
      </Card>
      </div>
      <Presence>{open ? <Editor start={open} products={products} onSave={save} onClose={() => setOpen(null)} /> : null}</Presence>
    </div>
  );
}
