import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Banknote, Camera, ChevronRight, Copy, CreditCard, ExternalLink, GalleryHorizontalEnd, ImagePlus, LoaderCircle, MessageCircle, Palette, Pencil, Phone, ReceiptText, Search, ShoppingBag, Smartphone, Store, TicketPercent, Trash2, Truck, Wallet } from 'lucide-react';
import { KINDS, ONLINE_FEE, ONLINE_METHODS, PAY_METHODS, USES, feeOf, inkOn, money, onlineFee, rateText, storePath } from '../../core/matienda';
import { autoSeo, shopSeo } from '../../core/matiendaSeo';
import { prettyPhone } from '../../core/countries';
import { TIENDA_COUPONS, TIENDA_SETTINGS, TIENDA_WALLET } from '../../lib/matiendaPaths';
import { LivePhone } from './StorePhone';
import { ChatPreview, SearchPreview } from './SharePreview';
import PhoneField from './PhoneField';
import BannerStudio from './BannerStudio';
import { ColorPick, CurrencySelect, ModePick } from './pickers';
import { Presence } from './stage';
import { copyText, uploadImage } from './api';
import { useLoad, useAutosave, useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Field, IconButton, Modal, MoneyField, Notice, PageTitle, Photo, Saved, Select, Tabs, Tag, Tile, Toggle } from './ui';

const KEYS = ['name', 'slug', 'tagline', 'about', 'logo', 'cover', 'color', 'email', 'whatsapp', 'instagram', 'address', 'currency', 'mode', 'show_prices', 'show_stock', 'reviews_on', 'published', 'delivery_on', 'pickup_on', 'shipping_fee', 'free_shipping_from', 'shipping_free', 'trade', 'banners', 'perks', 'offers_end', 'seo_title', 'seo_text'];
const Block = ({ title, text, className = '', children }) => <Card className={`p-4 sm:p-5 ${className}`}><h2 className="m-0 text-[19px] font-semibold tracking-[-0.01em]">{title}</h2>{text ? <p className="m-0 mt-0.5 text-[15px] leading-snug text-ti-dim">{text}</p> : null}<div className="mt-4 flex flex-col gap-4">{children}</div></Card>;

const PARTS = [
  ['marca', 'Marca', Palette, 'pink', 'tienda'],
  ['portada', 'Banners', GalleryHorizontalEnd, 'red', 'tienda'],
  ['compartir', 'Google y WhatsApp', Search, 'blue', 'tienda'],
  ['ventas', 'Ventas', ShoppingBag, 'orange', 'tienda'],
  ['contacto', 'Contacto', Phone, 'green', 'tienda'],
  ['entregas', 'Entregas', Truck, 'yellow', 'tienda'],
  ['pagos', 'Pagos', CreditCard, 'violet', 'pagos'],
];
/** Cómo está cada sección hoy, para saberlo sin entrar. */
function summary(id, form, store) {
  if (id === 'marca') return 'Logo, portada y color';
  if (id === 'portada') return form.banners.length ? `${form.banners.length} ${form.banners.length === 1 ? 'banner' : 'banners'}` : 'Se arman solos';
  if (id === 'compartir') return !form.logo ? 'Falta tu logo' : form.seo_title || form.seo_text ? 'Con tu texto' : 'Texto automático';
  if (id === 'ventas') return form.published || form.mode === 'inventario' ? USES[form.mode].name : 'Tienda cerrada';
  if (id === 'contacto') return prettyPhone(form.whatsapp) || 'Sin WhatsApp';
  if (id === 'entregas') return form.delivery_on && form.pickup_on ? 'Domicilio y recoger' : form.pickup_on ? 'Solo recoger' : 'Solo domicilio';
  const on = Object.keys(PAY_METHODS).filter((key) => store.pay_methods[key]?.on && (key !== 'landapay' || (store.online_ready && store.currency === 'COP')));
  return on.length === 1 ? PAY_METHODS[on[0]].name : on.length ? `${on.length} activas` : 'Ninguna activa';
}
const TRADE_OPTIONS = [['', 'De todo un poco'], ...Object.entries(KINDS).filter(([id]) => id !== 'otro').map(([id, item]) => [id, item.name])];
const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
const toForm = (store) => ({ ...Object.fromEntries(KEYS.map((key) => [key, store[key]])), whatsapp: store.whatsapp ? `+${store.whatsapp}` : '', offers_end: store.offers_end ? DAY.format(new Date(store.offers_end)) : '', shipping_fee: store.shipping_fee ? String(store.shipping_fee / 100) : '', free_shipping_from: store.free_shipping_from ? String(store.free_shipping_from / 100) : '' });

/** Botón que abre las fotos del equipo. */
function PickPhoto({ label, busy, onFiles, icon: Icon, children }) {
  return (
    <label className="ti-press inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[13px] border border-ti-line bg-white px-3 text-[15px] font-semibold hover:bg-ti-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ti-ink">
      {busy ? <LoaderCircle size={18} className="shrink-0 animate-spin" aria-hidden="true" /> : <Icon size={18} className="shrink-0" aria-hidden="true" />}<span aria-hidden="true">{children}</span><span className="sr-only">{label}</span>
      <input type="file" accept="image/*" disabled={busy} className="sr-only" onChange={(event) => { if (event.target.files.length) onFiles([...event.target.files]); event.target.value = ''; }} />
    </label>
  );
}

/** Logo y portada juntos, como un perfil. Los botones van debajo para no tapar las fotos. */
function Profile({ form, set, upload, busy }) {
  return (
    <div>
      {form.cover ? <Photo src={form.cover} alt="Portada" fit="cover" className="aspect-[12/5] w-full rounded-[18px] border border-ti-line" /> : <div aria-hidden="true" style={{ background: `linear-gradient(120deg, ${form.color}, color-mix(in oklab, ${form.color} 62%, white))` }} className="aspect-[12/5] w-full rounded-[18px] transition-colors duration-500" />}
      <div className="mt-3 flex items-center gap-3.5">
        {form.logo ? <Photo src={form.logo} alt="Logo" fit="cover" className="size-16 shrink-0 rounded-[18px] border border-ti-line" /> : <span aria-hidden="true" style={{ background: form.color, color: inkOn(form.color) }} className="grid size-16 shrink-0 place-items-center rounded-[18px] text-[28px] font-bold transition-colors duration-500">{(form.name.trim()[0] || '?').toUpperCase()}</span>}
        <div className="min-w-0 leading-snug"><b className="block truncate text-[18px] tracking-[-0.01em]">{form.name.trim() || 'Tu tienda'}</b>{form.tagline.trim() ? <span className="block truncate text-[14px] text-ti-dim">{form.tagline}</span> : null}</div>
      </div>
      <div className="mt-3.5 flex gap-2 [&>label]:flex-1">
        <PickPhoto icon={form.logo ? Camera : ImagePlus} busy={busy === 'logo'} onFiles={upload('logo')} label={form.logo ? 'Cambiar logo' : 'Subir logo'}>Logo</PickPhoto>
        <PickPhoto icon={form.cover ? Camera : ImagePlus} busy={busy === 'cover'} onFiles={upload('cover')} label={form.cover ? 'Cambiar portada' : 'Subir portada'}>Portada</PickPhoto>
        {form.cover ? <IconButton label="Quitar portada" icon={Trash2} className="border border-ti-line bg-white" onClick={() => set('cover', true)('')} /> : null}
      </div>
      <p className="m-0 mt-2.5 text-[14px] leading-snug text-ti-dim">La portada se ve completa si es ancha, como de 1600 × 670.</p>
    </div>
  );
}

/** Cambiar el enlace rompe lo que ya se compartió: por eso este sí pide confirmar. */
function SlugField() {
  const { store, setStore, call } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState(store.slug);
  const [error, setError] = useState('');
  const [run, busy] = useAction();
  const link = window.location.origin + storePath(store.slug);
  const save = async (event) => {
    event.preventDefault();
    const next = await run(() => call('', { method: 'PATCH', body: { slug } }).catch((err) => { setError(err.message); throw err; }), { done: 'Tu enlace cambió' });
    if (next) { setStore(next); setOpen(false); }
  };
  return (
    <div>
      <p className="m-0 mb-1.5 text-[15px] font-semibold">Enlace de tu tienda</p>
      <div className="flex items-center gap-1 rounded-[16px] bg-ti-soft p-1.5 pl-4"><span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{link.replace(/^https?:\/\//, '')}</span><IconButton label="Copiar enlace" icon={Copy} onClick={async () => toast(await copyText(link) ? 'Enlace copiado' : 'No se pudo copiar')} /><IconButton label="Cambiar enlace" icon={Pencil} onClick={() => { setSlug(store.slug); setError(''); setOpen(true); }} /></div>
      <Presence>{open ? (
        <Modal title="Cambiar tu enlace" onClose={() => setOpen(false)} footer={<div className="flex justify-end gap-2"><Button onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" form="enlace" variant="primary" busy={Boolean(busy)} disabled={slug === store.slug}>Cambiar enlace</Button></div>}>
          <form id="enlace" onSubmit={save} className="flex flex-col gap-4"><Field label="Nuevo enlace" prefix="/t/" value={slug} error={error} onChange={(event) => { setError(''); setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')); }} maxLength={40} autoComplete="off" /><Notice tone="warn">Los enlaces y los QR que ya compartiste dejan de abrir.</Notice></form>
        </Modal>
      ) : null}</Presence>
    </div>
  );
}

const TWO = 'grid grid-cols-1 items-start gap-4 xl:grid-cols-2';

/** Domicilio y recoger, cada uno con lo suyo adentro. */
function Delivery({ form, set }) {
  // Al elegir "Valor fijo" todavía no hay número: por eso se recuerda aquí.
  const [fixed, setFixed] = useState(false);
  const fee = form.shipping_free ? 'gratis' : fixed || form.shipping_fee ? 'fijo' : 'confirmo';
  const pick = (id) => {
    setFixed(id === 'fijo');
    if (id === 'confirmo') { set('shipping_fee')(''); set('free_shipping_from')(''); }
    set('shipping_free', true)(id === 'gratis');
  };
  const one = 'Deja activa al menos una forma de entrega.';
  return (
    <div className={TWO}>
      <Card className="p-4 sm:p-5">
        <div className="flex items-start gap-3"><Tile icon={Truck} tone="blue" /><div className="min-w-0 flex-1 [&>label]:py-0"><Toggle label="Envío a domicilio" text={form.pickup_on ? 'Le llevas el pedido a tu cliente.' : one} checked={form.delivery_on} disabled={!form.pickup_on} onChange={set('delivery_on', true)} /></div></div>
        {form.delivery_on ? (
          <div className="ti-rise mt-4 border-t border-ti-line pt-4">
            <p className="m-0 mb-2 text-[15px] font-semibold">Cómo cobras el envío</p>
            <div className="[&_button]:whitespace-nowrap [&_button]:!px-0.5 max-[359px]:[&_button]:!text-[13px]"><Tabs segment label="Cómo cobras el envío" value={fee} onChange={pick} items={[['confirmo', 'Lo confirmo'], ['fijo', 'Valor fijo'], ['gratis', 'Gratis']]} /></div>
            {fee === 'fijo' ? <div className="ti-rise mt-4 grid grid-cols-2 gap-3"><MoneyField label="Valor del envío" currency={form.currency} value={form.shipping_fee} onChange={set('shipping_fee')} placeholder="0" /><MoneyField label="Gratis desde" currency={form.currency} value={form.free_shipping_from} onChange={set('free_shipping_from')} placeholder="Opcional" /></div> : null}
            <p className="m-0 mt-2.5 text-[14px] leading-snug text-ti-dim">{{ confirmo: 'El cliente ve que tú le confirmas el valor después de pedir.', fijo: 'Se suma al total. "Gratis desde" lo quita en compras de ese valor o más.', gratis: 'Tu tienda anuncia envío gratis en todos los pedidos. Tú lo pagas.' }[fee]}</p>
          </div>
        ) : null}
      </Card>
      <Card className="p-4 sm:p-5">
        <div className="flex items-start gap-3"><Tile icon={Store} tone="green" /><div className="min-w-0 flex-1 [&>label]:py-0"><Toggle label="Recoger en la tienda" text={form.delivery_on ? 'Tu cliente pasa por el pedido.' : one} checked={form.pickup_on} disabled={!form.delivery_on} onChange={set('pickup_on', true)} /></div></div>
        {form.pickup_on ? <div className="ti-rise mt-4 border-t border-ti-line pt-4"><Field label="Dónde lo recogen" value={form.address} onChange={set('address')} placeholder="Ej: Calle 5 # 38-20, Cali" maxLength={160} hint="Es la misma dirección de Contacto." /></div> : null}
      </Card>
    </div>
  );
}

/** Cómo sale la tienda en Google y al compartir el enlace. Los textos se escriben solos; aquí se pueden cambiar. */
function Reach({ form, set, upload, busy }) {
  const { store } = useStore();
  const { data } = useLoad('/seo');
  const now = { ...store, name: form.name.trim() || store.name, color: form.color, logo: form.logo, seo_title: form.seo_title.trim(), seo_text: form.seo_text.trim() };
  const auto = autoSeo(now, data?.categories || []);
  const seo = { ...shopSeo(now, data?.categories || []), image: shopSeo(store).image };
  const url = window.location.origin + storePath(store.slug);
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <div className="flex min-w-0 flex-col gap-4">
        {form.logo ? null : (
          <Card className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
            <span aria-hidden="true" style={{ background: form.color, color: inkOn(form.color) }} className="grid size-16 shrink-0 place-items-center rounded-[18px] text-[28px] font-bold">{(form.name.trim()[0] || '?').toUpperCase()}</span>
            <div className="min-w-0 flex-1 basis-48 leading-snug"><h2 className="m-0 text-[17px] font-semibold">Sube tu logo</h2><p className="m-0 text-[15px] text-ti-dim">Mientras tanto sale tu inicial al compartir.</p></div>
            <PickPhoto icon={ImagePlus} busy={busy === 'logo'} onFiles={upload('logo')} label="Subir logo">Subir logo</PickPhoto>
          </Card>
        )}
        <Block title="Texto de tu tienda" text="Se escribe solo con tu nombre y tus categorías. Cámbialo si quieres decirlo a tu manera.">
          <Field label="Título" value={form.seo_title} onChange={set('seo_title')} placeholder={auto.title} maxLength={70} />
          <Field area label="Descripción" value={form.seo_text} onChange={set('seo_text')} placeholder={auto.description} maxLength={170} rows={4} />
          <Select tall label="Qué vendes" value={form.trade} onChange={set('trade', true)} options={TRADE_OPTIONS} />
          {form.seo_title || form.seo_text ? <Button className="self-start" onClick={() => { set('seo_title', true)(''); set('seo_text', true)(''); }}>Volver al automático</Button> : null}
        </Block>
        <p className="m-0 px-1 text-[15px] leading-snug text-ti-dim">Cada categoría y cada producto también tiene su propia página para Google. Aparecer puede tardar días o semanas, y Google decide qué muestra.</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Block title="Al compartir por WhatsApp"><ChatPreview store={now} seo={seo} url={url} /></Block>
        <Block title="En Google"><SearchPreview store={now} seo={seo} url={url} /></Block>
      </div>
    </div>
  );
}

/** Marca, ventas, contacto y entregas. Todo se guarda solo. */
function PagePart({ part, form, set, upload, busy }) {
  if (part === 'marca') return (
    <Card className="grid grid-cols-1 gap-x-7 gap-y-5 p-4 sm:p-5 xl:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-5"><Profile form={form} set={set} upload={upload} busy={busy} /><ColorPick value={form.color} onChange={set('color')} /></div>
      <div className="flex min-w-0 flex-col gap-4 xl:[&_textarea]:!min-h-60">
        <Field label="Nombre" value={form.name} onChange={set('name')} maxLength={60} required />
        <Field label="Frase corta" value={form.tagline} onChange={set('tagline')} placeholder="Ej: Ropa cómoda hecha en Cali" maxLength={120} />
        <Field area label="Sobre tu tienda" value={form.about} onChange={set('about')} placeholder="Qué vendes, desde cuándo y qué te hace diferente." maxLength={1500} />
      </div>
    </Card>
  );
  if (part === 'compartir') return <Reach form={form} set={set} upload={upload} busy={busy} />;
  if (part === 'portada') return <BannerStudio form={form} set={set} />;
  if (part === 'ventas') return (
    <div className="flex flex-col gap-4">
      <Block title="Para qué la usas"><ModePick compact value={form.mode} onChange={set('mode', true)} /></Block>
      <div className={TWO}>
        {form.mode === 'inventario' ? null : <Card className="px-4 py-2 sm:px-5"><h2 className="sr-only">Qué ve tu cliente</h2><div className="divide-y divide-ti-line">
          <Toggle label="Tienda abierta" text={form.published ? 'La gente puede entrar a tu enlace.' : 'Cerrada: nadie puede entrar a tu enlace.'} checked={form.published} onChange={set('published', true)} />
          {form.mode === 'venta' ? null : <Toggle label="Mostrar precios" text={'Si lo apagas, sale "Consultar precio".'} checked={form.show_prices} onChange={set('show_prices', true)} />}
          <Toggle label="Mostrar cuántas unidades quedan" checked={form.show_stock} onChange={set('show_stock', true)} />
          <Toggle label="Recibir reseñas" text="La gente califica tus productos y tu tienda." checked={form.reviews_on} onChange={set('reviews_on', true)} />
        </div></Card>}
        <Card className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-1"><CurrencySelect tall value={form.currency} onChange={set('currency', true)} /><Select tall label="Qué vendes" value={form.trade} onChange={set('trade', true)} options={TRADE_OPTIONS} /></Card>
      </div>
    </div>
  );
  if (part === 'contacto') return (
    <div className="flex flex-col gap-4">
      {form.mode === 'inventario' ? null : <Card className="p-4 sm:p-5"><SlugField /></Card>}
      <Block title="Cómo te contactan">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-5">
          <PhoneField value={form.whatsapp} onChange={set('whatsapp')} />
          <Field label="Correo para avisos" type="email" value={form.email} onChange={set('email')} hint="Aquí llegan los pedidos y los mensajes." />
          <Field label="Instagram" prefix="@" value={form.instagram} onChange={set('instagram')} placeholder="mitienda" />
          <Field label="Dirección" value={form.address} onChange={set('address')} placeholder="Si tienes local" maxLength={160} />
        </div>
      </Block>
    </div>
  );
  return <Delivery form={form} set={set} />;
}

const PAY_LOOK = { contraentrega: [Banknote, 'green'], acordar: [MessageCircle, 'violet'] };
const PERCENT = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 2 });

/** Lo que descuenta la pasarela, con una cuenta que la persona puede cambiar. */
function CostsModal({ onClose }) {
  const [price, setPrice] = useState('50000');
  // Comisión de MaTienda: solo se menciona si hay.
  const own = useLoad('/fees').data?.sale || 0;
  const cents = Math.round(Number(price || 0) * 100);
  const fee = onlineFee(cents) + feeOf(cents, own);
  const rows = [['Porcentaje de la venta', PERCENT.format(ONLINE_FEE.rate)], ['Valor fijo por venta', money(ONLINE_FEE.fixed, 'COP')], ['IVA sobre la comisión', PERCENT.format(ONLINE_FEE.tax)], ...(own ? [['Comisión de MaTienda por venta', rateText(own)]] : [])];
  return (
    <Modal title="Costos del pago en línea" onClose={onClose} footer={<div className="flex justify-end"><Button variant="dark" onClick={onClose}>Entendido</Button></div>}>
      <p className="m-0 text-[16px] leading-snug">La pasarela de pagos cobra una comisión por cada venta aprobada. Se descuenta sola y el resto entra a tu Billetera. No hay mensualidad.</p>
      <dl className="m-0 mt-4 divide-y divide-ti-line">{rows.map(([name, value]) => <div key={name} className="flex items-center justify-between gap-3 py-2.5"><dt className="text-[16px]">{name}</dt><dd className="m-0 whitespace-nowrap text-[17px] font-bold tabular-nums">{value}</dd></div>)}</dl>
      <div className="mt-3 rounded-[18px] bg-ti-soft p-4">
        <MoneyField label="Si vendes por" currency="COP" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0" />
        <div aria-live="polite" className="mt-3">{cents < 200000 ? <p className="m-0 text-[15px] text-ti-dim">El pago en línea recibe desde {money(200000, 'COP')}.</p> : <dl className="m-0"><div className="flex justify-between gap-3 py-0.5 text-[16px]"><dt className="text-ti-dim">Comisión aproximada</dt><dd className="m-0 whitespace-nowrap tabular-nums">−{money(fee, 'COP')}</dd></div><div className="flex justify-between gap-3 py-0.5 text-[19px] font-bold"><dt>Te quedan</dt><dd className="m-0 whitespace-nowrap tabular-nums text-ti-ok">{money(cents - fee, 'COP')}</dd></div></dl>}</div>
      </div>
      <p className="m-0 mt-3 text-[14px] leading-snug text-ti-dim">La pasarela puede cambiar su tarifa. La comisión exacta de cada venta sale en tu Billetera.</p>
    </Modal>
  );
}

function PayPart({ put }) {
  const { store, can } = useStore();
  const [methods, setMethods] = useState(store.pay_methods);
  const [costs, setCosts] = useState(false);
  const setMethod = (id, change, now) => { const next = { ...methods, [id]: { ...methods[id], ...change } }; setMethods(next); put({ pay_methods: next }, now); };
  const cop = store.currency === 'COP';
  const able = store.online_ready && cop;
  return (
    <div className="ti-rise flex flex-col gap-4">
      {store.mode !== 'venta' ? <Notice tone="warn">Tu tienda no está en modo Venta en línea. Las formas de pago se ven cuando lo actives.</Notice> : null}
      <div className={TWO}>
      <Block title="Pago en línea" text="El cliente paga primero. El pedido te llega cuando el pago queda aprobado.">
        <div className="[&>label]:py-0"><Toggle label="Cobrar en línea" text={able ? 'Para domicilio y para recoger en la tienda.' : cop ? 'Todavía no está disponible. Te sale aquí apenas lo esté.' : 'Solo funciona en pesos colombianos.'} checked={able && methods.landapay.on} disabled={!able} onChange={(on) => setMethod('landapay', { on }, true)} /></div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{Object.values(ONLINE_METHODS).map((name) => <li key={name} className="rounded-[10px] bg-ti-soft px-3 py-1.5 text-[15px] font-semibold">{name}</li>)}</ul>
        <div className="divide-y divide-ti-line border-t border-ti-line">
          <button type="button" onClick={() => setCosts(true)} className={PAY_ROW}><Tile icon={ReceiptText} tone="blue" /><span className="min-w-0 flex-1 leading-snug"><b className="block text-[16px]">Costos y comisión</b><span className="block text-[14px] text-ti-dim">Cuánto se descuenta de cada venta</span></span><ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ti-dim" /></button>
          {can('billetera') ? <Link to={TIENDA_WALLET} className={PAY_ROW}><Tile icon={Wallet} tone="violet" /><span className="min-w-0 flex-1 leading-snug"><b className="block text-[16px]">Mi billetera</b><span className="block text-[14px] text-ti-dim">Ahí queda tu dinero para retirarlo</span></span><ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ti-dim" /></Link> : null}
        </div>
      </Block>
      <Block title="Pago con la tienda" text="El pedido te llega sin pagar y tú lo coordinas con el cliente.">
        <div className="divide-y divide-ti-line">
          {Object.entries(PAY_METHODS).filter(([id]) => id !== 'landapay').map(([id, method]) => (
            <div key={id} className="py-1.5"><div className="flex items-center gap-3"><Tile icon={PAY_LOOK[id][0]} tone={PAY_LOOK[id][1]} /><div className="min-w-0 flex-1 [&>label]:items-center [&>label]:py-2"><Toggle label={method.name} text={method.text} checked={methods[id].on} onChange={(on) => setMethod(id, { on }, true)} /></div></div>{methods[id].on ? <Field area aria-label={`Instrucciones para ${method.name}`} value={methods[id].text} onChange={(event) => setMethod(id, { text: event.target.value })} placeholder={method.hint} maxLength={300} className="ti-rise mb-2 mt-1 [&_textarea]:!min-h-16" /> : null}</div>
          ))}
        </div>
      </Block>
      </div>
      <Presence>{costs ? <CostsModal onClose={() => setCosts(false)} /> : null}</Presence>
    </div>
  );
}
const PAY_ROW = 'flex min-h-16 w-full cursor-pointer items-center gap-3 border-x-0 bg-transparent px-0 py-2.5 text-left text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-ti-ink';

function DeletePart({ className = '' }) {
  const { store, call, dropStore } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [run, busy] = useAction();
  const remove = async () => { if (await run(() => call('/delete', { method: 'POST', body: { name } }), { done: 'Tienda eliminada' })) dropStore(store.id); };
  return (
    <Card className={`flex items-center justify-between gap-3 p-4 sm:px-5 ${className}`}>
      <div className="min-w-0 flex-1"><h2 className="m-0 text-[16px] font-semibold">Eliminar tienda</h2><p className="m-0 text-[14px] leading-snug text-ti-dim">Borra productos, pedidos, mensajes y equipo. No se puede deshacer.</p></div>
      <Button size="sm" variant="danger" onClick={() => setOpen(true)}>Eliminar</Button>
      <Presence>{open ? <Modal title="Eliminar tienda" onClose={() => setOpen(false)} footer={<div className="flex justify-end gap-2"><Button onClick={() => setOpen(false)}>Cancelar</Button><Button variant="danger" busy={Boolean(busy)} disabled={name.trim() !== store.name} onClick={remove}>Eliminar para siempre</Button></div>}><p className="m-0 mb-4 text-[16px]">Para confirmar, escribe <b>{store.name}</b>.</p><Field label="Nombre de la tienda" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" /></Modal> : null}</Presence>
    </Card>
  );
}

const ROW = 'flex min-h-16 w-full cursor-pointer items-center gap-3 bg-transparent px-3.5 py-2.5 text-left transition-colors active:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink lg:min-h-14 lg:rounded-[14px] lg:px-2.5 lg:py-1.5';
const RowText = ({ name, text }) => <><span className="min-w-0 flex-1 leading-snug"><span className="block text-[16px] font-semibold">{name}</span><span className="block truncate text-[14px] text-ti-dim">{text}</span></span><ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#a9a9b3] lg:hidden" /></>;

export default function StoreSettings() {
  const { store, setStore, call, can, token } = useStore();
  const [params, setParams] = useSearchParams();
  const [run, busy] = useAction();
  const [form, setForm] = useState(() => toForm(store));
  const [turn, setTurn] = useState(0);
  const [preview, setPreview] = useState(false);
  const top = useRef(null);
  const asked = params.get('parte');
  useEffect(() => { top.current?.closest('.overflow-y-auto')?.scrollTo(0, 0); }, [asked]);
  const sent = (next) => { setStore(next); setTurn((value) => value + 1); };
  const [pageState, putPage, pageError] = useAutosave((changes) => call('', { method: 'PATCH', body: changes }).then(sent), 700);
  const [payState, putPay, payError] = useAutosave((changes) => call('/payments', { method: 'PATCH', body: changes }).then(sent), 900);
  const set = (key, now) => (value) => { const next = value?.target ? value.target.value : value; setForm((old) => ({ ...old, [key]: next })); putPage({ [key]: next }, now); };
  const upload = (key) => ([file]) => run(async () => set(key, true)(await uploadImage(token, store.id, file)), { key });
  const bare = form.mode === 'inventario';
  const parts = PARTS.filter(([id, , , , need]) => can(need) && !(bare && ['entregas', 'pagos', 'portada', 'compartir'].includes(id)));
  if (!parts.length) return <Notice>No tienes permiso para cambiar la tienda.</Notice>;
  const part = parts.some(([id]) => id === params.get('parte')) ? params.get('parte') : parts[0][0];
  const paying = part === 'pagos';
  const inside = parts.some(([id]) => id === params.get('parte'));
  const [, partName] = parts.find(([id]) => id === part);
  // En celular cada sección es una pantalla: se vuelve con la flecha o con el botón del teléfono.
  const go = (id) => setParams({ parte: id }, { replace: window.matchMedia('(min-width: 1024px)').matches });
  const saved = <Saved state={paying ? payState : pageState} error={paying ? payError : pageError} className="max-w-[46vw] truncate" />;
  return (
    <div ref={top} className="mx-auto max-w-[1240px]">
      <div className={inside ? 'max-lg:hidden' : ''}><PageTitle title="Mi tienda" text="Cada cambio se guarda solo."><span className="max-lg:hidden">{saved}</span>{bare ? null : <>{store.published ? <Button className="max-lg:!hidden" icon={Smartphone} onClick={() => setPreview(true)}>Vista previa</Button> : null}<Button href={storePath(store.slug)} target="_blank" rel="noreferrer" short icon={ExternalLink}>Ver mi tienda</Button></>}</PageTitle></div>
      {inside ? <div className="mb-4 flex min-h-11 items-center gap-3 lg:hidden"><Button to={TIENDA_SETTINGS} replace aria-label="Volver a Mi tienda" className="size-11 shrink-0 !rounded-full !p-0" icon={ArrowLeft} /><h1 className="m-0 min-w-0 flex-1 truncate text-[28px] font-bold leading-tight tracking-[-0.03em]">{partName}</h1>{saved}</div> : null}
      {!bare && !store.published && part !== 'ventas' ? <div className="mb-4"><Notice tone="warn">Tu tienda está cerrada. Ábrela en Ventas para que la gente pueda entrar.</Notice></div> : null}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-5">
        <div className={`flex min-w-0 flex-col gap-3 lg:sticky lg:top-[90px] ${inside ? 'max-lg:hidden' : ''}`}>
          <Card className="flex items-center gap-3.5 p-3.5 lg:hidden">
            {store.logo ? <Photo src={store.logo} alt="" fit="cover" className="size-16 shrink-0 rounded-[18px] border border-ti-line" /> : <span aria-hidden="true" style={{ background: store.color, color: inkOn(store.color) }} className="grid size-16 shrink-0 place-items-center rounded-[18px] text-[28px] font-bold">{store.name[0].toUpperCase()}</span>}
            <span className="min-w-0 flex-1 leading-snug"><b className="block truncate text-[18px]">{store.name}</b>{store.tagline ? <span className="block truncate text-[14px] text-ti-dim">{store.tagline}</span> : null}{bare ? null : <Tag tone={store.published ? 'green' : 'red'} className="mt-1">{store.published ? 'Abierta' : 'Cerrada'}</Tag>}</span>
          </Card>
          <nav aria-label="Ajustes" className="divide-y divide-ti-line overflow-hidden rounded-[20px] border border-ti-line/80 bg-white lg:flex lg:flex-col lg:gap-0.5 lg:divide-y-0 lg:p-2">
            {parts.map(([id, name, icon, tone]) => <button key={id} type="button" aria-current={part === id ? 'true' : undefined} onClick={() => go(id)} className={`${ROW} ${part === id ? 'lg:bg-[#ebebef]' : 'lg:hover:bg-ti-soft'}`}><Tile icon={icon} tone={tone} /><RowText name={name} text={summary(id, form, store)} /></button>)}
            {bare || !can('tienda') ? null : <Link to={TIENDA_COUPONS} className={`${ROW} text-ti-ink no-underline lg:hover:bg-ti-soft`}><Tile icon={TicketPercent} tone="yellow" /><RowText name="Cupones" text="Descuentos" /></Link>}
          </nav>
          {store.owner ? <DeletePart className="lg:hidden" /> : null}
        </div>
        <div className={`min-w-0 ${inside ? '' : 'max-lg:hidden'}`}>
          {can('tienda') && !paying ? <div key={part} className="ti-rise"><PagePart part={part} form={form} set={set} upload={upload} busy={busy} /></div> : null}
          {can('pagos') && !bare ? <div hidden={!paying}><PayPart put={putPay} /></div> : null}
          {store.owner && part === 'marca' ? <DeletePart className="mt-4 max-lg:hidden" /> : null}
        </div>
      </div>
      <Presence>{preview ? <Modal title="Así la ve tu cliente" onClose={() => setPreview(false)}><LivePhone src={`${storePath(store.slug)}?vista=1`} mark={turn} size={290} className="mx-auto my-2 [@media(max-height:860px)]:[zoom:0.86] [@media(max-height:720px)]:[zoom:0.74]" /></Modal> : null}</Presence>
    </div>
  );
}
