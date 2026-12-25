import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, TicketPercent, X } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { PAY_METHODS, couponCode, couponValue, freeShipping, money, orderPath, shippingFor, storePath } from '../../../core/matienda';
import { splitPhone } from '../../../core/countries';
import { shopApi } from '../api';
import PhoneField from '../PhoneField';
import { Button, Empty, Field, IconButton, Modal, Notice, Photo } from '../ui';
import { Presence } from '../stage';
import { dropForm, keepForm, keepOrder, readForm, useShop, variantName } from './shop';

function Choice({ legend, name, value, onChange, options }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 p-0 text-[19px] font-semibold">{legend}</legend>
      <div className="flex flex-col gap-2">{options.map(([id, title, text]) => <label key={id} className={`flex cursor-pointer items-start gap-3 ti-press rounded-[16px] border-2 p-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${value === id ? 'border-[var(--shop)] bg-ti-soft' : 'border-ti-line'}`}><input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} className="mt-1 size-[18px] accent-[var(--shop-text)]" /><span className="min-w-0"><span className="block font-semibold leading-snug">{title}</span>{text ? <span className="block text-[15px] leading-snug text-ti-dim">{text}</span> : null}</span></label>)}</div>
    </fieldset>
  );
}

/** Escribir y aplicar un cupón. El servidor lo revisa otra vez al hacer el pedido. */
function Coupon({ store, items, form, value, onChange }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function apply() {
    if (!code || busy) return;
    setBusy(true);
    setError('');
    try { onChange(await shopApi(`/stores/${store.slug}/coupon`, { method: 'POST', body: { code, items, email: form.email, phone: form.phone } })); setCode(''); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  if (value) return <p className="ti-pop-in m-0 mb-3 flex items-center gap-2.5 rounded-[14px] bg-ti-ok-tint py-1 pl-3.5 pr-1 font-semibold text-ti-ok"><TicketPercent size={19} aria-hidden="true" /><span className="min-w-0 flex-1 truncate">{value.code} aplicado</span><IconButton label="Quitar cupón" icon={X} size={17} onClick={() => onChange(null)} /></p>;
  return (
    <div className="mb-3">
      <div className="flex gap-2"><label className="relative min-w-0 flex-1"><span className="sr-only">Cupón</span><TicketPercent size={18} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ti-dim" /><input value={code} onChange={(event) => { setCode(couponCode(event.target.value)); setError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); apply(); } }} placeholder="¿Tienes un cupón?" autoComplete="off" className="h-11 w-full rounded-[13px] border border-ti-line bg-white pl-10 pr-3 text-[16px] focus:border-ti-ink focus:outline-none" /></label><Button busy={busy} disabled={!code} onClick={apply}>Aplicar</Button></div>
      {error ? <p role="alert" className="m-0 mt-1.5 text-[14px] text-ti-bad">{error}</p> : null}
    </div>
  );
}

/** El pago no pasó. No hay pedido ni cobro: se intenta otra vez o se cambia la forma de pago. */
function PayFailed({ pay, home, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const rejected = pay.state === 'rechazado';
  async function again() {
    setBusy(true);
    setError('');
    try { window.location.assign((await shopApi(`/checkouts/${pay.token}/pay`, { method: 'POST' })).url); } catch (err) {
      setBusy(false);
      if (err.code === 'paid') window.location.assign(`${home}/pago/${pay.token}`);
      else setError(err.message);
    }
  }
  return (
    <Modal title={rejected ? 'Pago rechazado' : 'No terminaste el pago'} onClose={onClose} footer={<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button onClick={onClose}>Revisar mi pedido</Button><Button variant="shop" icon={CreditCard} busy={busy} onClick={again}>Intentar otra vez</Button></div>}>
      <p className="m-0 text-[17px] leading-snug">{rejected ? 'Tu pago no fue aprobado, así que el pedido no se hizo.' : 'El pedido se hace cuando el pago queda aprobado.'}</p>
      {rejected && pay.reason ? <p className="m-0 mt-3 rounded-[14px] bg-ti-soft p-3.5 text-[16px] leading-snug"><span className="block text-[14px] text-ti-dim">Motivo</span>{pay.reason}</p> : null}
      <p className="m-0 mt-3 text-[15px] leading-snug text-ti-dim">Guardamos tus productos y tus datos. Puedes intentar de nuevo o pagar con otro medio.</p>
      <div aria-live="polite">{error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}</div>
    </Modal>
  );
}

export default function ShopCheckout() {
  const { store, lines, subtotal, clear, reload } = useShop();
  const navigate = useNavigate();
  const quote = store.mode === 'cotizacion';
  // Si vuelve de pagar, encuentra todo como lo dejó.
  const [old] = useState(() => readForm(store.slug));
  const { state: from } = useLocation();
  const [failed, setFailed] = useState(from?.pay || null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', address: '', notes: '', ...old.form, website: '' });
  const [delivery, setDelivery] = useState((old.delivery === 'recoger' ? store.pickup_on : store.delivery_on) ? old.delivery || 'envio' : store.delivery_on ? 'envio' : 'recoger');
  const [method, setMethod] = useState(store.methods.some((item) => item.id === old.method) ? old.method : store.methods[0]?.id || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const shipping = subtotal === null ? 0 : shippingFor(store, subtotal, delivery);
  const [coupon, setCoupon] = useState(old.coupon || null);
  const off = subtotal === null || quote ? 0 : couponValue(coupon, subtotal, shipping);
  const total = subtotal === null ? null : subtotal - off + shipping;
  const items = lines.map((line) => ({ product_id: line.product.id, variant_id: line.variant?.id, quantity: line.quantity }));
  const home = storePath(store.slug);
  const online = !quote && method === 'landapay' && total !== 0;
  const action = quote ? 'Pedir cotización' : online ? 'Ir a pagar' : 'Hacer pedido';
  // Con el botón de atrás el navegador muestra la página tal como estaba: el botón no puede quedar cargando.
  useEffect(() => {
    const wake = (event) => { if (event.persisted) setBusy(false); };
    window.addEventListener('pageshow', wake);
    return () => window.removeEventListener('pageshow', wake);
  }, []);
  const closeFailed = () => { setFailed(null); navigate('.', { replace: true, state: null }); };
  const notice = <Presence>{failed ? <PayFailed pay={failed} home={home} onClose={closeFailed} /> : null}</Presence>;

  if (!busy && !lines.length) return <main className="py-10"><SeoHead path={`${home}/pedir`} site={store.name} title="Tu pedido" noindex />{notice}<Empty art="bag" title="Tu lista está vacía" text="Agrega productos para hacer tu pedido."><Button to={home} variant="dark">Ver el catálogo</Button></Empty></main>;

  async function send(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const order = await shopApi(`/stores/${store.slug}/orders`, { method: 'POST', body: { ...form, delivery, payment_method: method, total: quote ? undefined : total, coupon: coupon?.code, items } });
      // En línea todavía no hay pedido: el carrito se queda hasta que el pago se apruebe.
      if (order.url) {
        keepForm(store.slug, { form, delivery, method, coupon });
        window.location.assign(order.url);
        return;
      }
      keepOrder(store.slug, order.token);
      dropForm(store.slug);
      clear();
      navigate(orderPath(store.slug, order.token), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      if (err.code === 'coupon') setCoupon(null);
      if (['price', 'cart', 'stock'].includes(err.code)) reload();
    }
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 pt-3 md:px-6 md:pb-16">
      <SeoHead path={`${home}/pedir`} site={store.name} title={quote ? 'Pedir cotización' : 'Hacer pedido'} noindex />
      {notice}
      <Button to={home} variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3">Seguir mirando</Button>
      <h1 className="m-0 mb-5 mt-1 text-[32px] font-bold leading-tight tracking-[-0.03em]">{quote ? 'Pide tu cotización' : 'Haz tu pedido'}</h1>
      <form onSubmit={send} className="grid items-start gap-8 md:grid-cols-[1.3fr_1fr] lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-4">
            <h2 className="m-0 text-[19px] font-semibold">Tus datos</h2>
            <Field label="Nombre completo" value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} required />
            <div className="grid gap-4 lg:grid-cols-2"><PhoneField value={form.phone} onChange={set('phone')} home={splitPhone(store.whatsapp).iso || 'CO'} required /><Field label="Correo" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="ana@correo.com" hint="Ahí te llega el resumen." required /></div>
            <div aria-hidden="true" className="absolute -left-[9999px]"><label>No llenar<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label></div>
          </section>
          {store.delivery_on && store.pickup_on ? <Choice legend="Entrega" name="entrega" value={delivery} onChange={setDelivery} options={[['envio', 'Envío a domicilio', store.shipping_fee ? `${money(store.shipping_fee, store.currency)}${store.free_shipping_from ? `, gratis desde ${money(store.free_shipping_from, store.currency)}` : ''}` : store.shipping_free ? 'Gratis' : store.free_shipping_from ? `Gratis desde ${money(store.free_shipping_from, store.currency)}. Por menos, la tienda te confirma el valor` : 'La tienda te confirma el valor'], ['recoger', 'Recoger en la tienda', store.address]]} /> : null}
          {delivery === 'envio' ? <div className="grid gap-4 sm:grid-cols-[1fr_1.6fr]"><Field label="Ciudad" value={form.city} onChange={set('city')} autoComplete="address-level2" maxLength={80} required /><Field label="Dirección" value={form.address} onChange={set('address')} autoComplete="street-address" placeholder="Calle, número, barrio, apto" maxLength={200} required /></div> : null}
          {!quote && store.methods.length ? <Choice legend="Forma de pago" name="pago" value={method} onChange={setMethod} options={store.methods.map((item) => [item.id, PAY_METHODS[item.id].name, item.text || PAY_METHODS[item.id].text])} /> : null}
          <Field area label="Nota para la tienda" value={form.notes} onChange={set('notes')} placeholder="Opcional" maxLength={600} />
        </div>
        <section aria-label="Resumen" className="rounded-[24px] border border-ti-line bg-ti-soft p-5 md:sticky md:top-[146px]">
          <h2 className="m-0 text-[19px] font-semibold">Resumen</h2>
          <ul className="m-0 mt-2 list-none p-0">{lines.map((line) => <li key={line.key} className="flex items-center gap-3 border-t border-ti-line py-3 first:border-0"><Photo src={line.image} name={line.product.name} className="size-14 shrink-0 rounded-[12px] bg-white" /><span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{line.product.name}</span><span className="block text-[14px] text-ti-dim">{[variantName(line.variant), `${line.quantity} ${line.quantity === 1 ? 'unidad' : 'unidades'}`].filter(Boolean).join(', ')}</span></span><b>{line.price === null ? '' : money(line.price * line.quantity, store.currency)}</b></li>)}</ul>
          {store.coupons ? <div className="border-t border-ti-line pt-4"><Coupon store={store} items={items} form={form} value={coupon} onChange={setCoupon} /></div> : null}
          <dl className="m-0 border-t border-ti-line pt-3">
            {total === null ? <p className="m-0 text-ti-dim">La tienda te confirma los precios.</p> : (
              <>{off ? <div className="flex justify-between py-0.5"><dt className="text-ti-dim">Descuento</dt><dd className="m-0 font-semibold text-ti-ok">−{money(off, store.currency)}</dd></div> : null}{delivery === 'envio' ? <div className="flex justify-between py-0.5"><dt className="text-ti-dim">Envío</dt><dd className="m-0">{shipping ? money(shipping, store.currency) : freeShipping(store, subtotal) ? 'Gratis' : 'Por confirmar'}</dd></div> : null}<div className="flex justify-between py-1 text-[21px] font-semibold"><dt>{quote ? 'Total estimado' : 'Total'}</dt><dd className="m-0">{money(total, store.currency)}</dd></div></>
            )}
          </dl>
          {error ? <div className="mt-3 max-md:hidden"><Notice>{error}</Notice></div> : null}
          <Button type="submit" variant="shop" size="lg" busy={busy} className="mt-4 w-full max-md:!hidden">{action}</Button>
          {online ? <p className="m-0 mt-3 text-[15px] leading-snug">Tu pedido queda confirmado cuando el pago sea aprobado.</p> : null}
          <p className="m-0 mt-3 text-[14px] leading-snug text-ti-dim">{store.name} recibe estos datos para atender tu {quote ? 'cotización' : 'pedido'}.</p>
        </section>
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-ti-line bg-white/92 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
          {error ? <div className="mb-3"><Notice>{error}</Notice></div> : null}
          <div className="flex items-center gap-4">
            {total === null ? null : <span className="shrink-0"><span className="block text-[13px] text-ti-dim">{quote ? 'Total estimado' : 'Total'}</span><b className="block whitespace-nowrap text-[20px] leading-tight tracking-[-0.02em]">{money(total, store.currency)}</b></span>}
            <Button type="submit" variant="shop" size="lg" busy={busy} className="flex-1 !px-3">{action}</Button>
          </div>
        </div>
      </form>
    </main>
  );
}
