import { useState } from 'react';
import { Copy, Dices, Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react';
import { COUPON_KINDS, couponCode, inkOn, money } from '../../core/matienda';
import { copyText } from './api';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Confirm, Empty, Field, IconButton, Menu, MenuItem, MenuLine, Modal, MoneyField, Notice, PageTitle, Skeleton, Tabs, Toggle } from './ui';

const DATE = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
const worth = (item, currency) => (item.kind === 'envio' ? 'Envío gratis' : item.kind === 'porcentaje' ? `${item.amount}%` : money(item.amount, currency));
const stateOf = (item) => (!item.active ? 'Pausado' : item.ends_at && new Date(item.ends_at) < new Date() ? 'Vencido' : item.max_uses && item.uses >= item.max_uses ? 'Agotado' : 'Activo');
const random = () => { const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => letters[n % letters.length]).join(''); };

function CouponForm({ coupon, onClose, onSaved }) {
  const { store, call } = useStore();
  const [run, busy] = useAction();
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => (coupon ? { ...coupon, amount: coupon.kind === 'valor' ? String(coupon.amount / 100) : String(coupon.amount || ''), min_total: coupon.min_total ? String(coupon.min_total / 100) : '', max_uses: coupon.max_uses ? String(coupon.max_uses) : '', ends_at: coupon.ends_at ? ISO.format(new Date(coupon.ends_at)) : '' } : { code: '', kind: 'porcentaje', amount: '10', min_total: '', max_uses: '', once: false, ends_at: '', active: true }));
  const set = (key) => (value) => { setError(''); setForm((old) => ({ ...old, [key]: value?.target ? value.target.value : value })); };
  const save = async (event) => {
    event.preventDefault();
    const next = await run(() => call(coupon ? `/coupons/${coupon.id}` : '/coupons', { method: coupon ? 'PUT' : 'POST', body: form }).catch((err) => { setError(err.message); throw err; }), { done: coupon ? 'Cupón actualizado' : 'Cupón creado' });
    if (next) { onSaved(next); onClose(); }
  };
  return (
    <Modal title={coupon ? 'Editar cupón' : 'Nuevo cupón'} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="cupon" variant="primary" busy={Boolean(busy)}>{coupon ? 'Guardar' : 'Crear cupón'}</Button></div>}>
      <form id="cupon" noValidate onSubmit={save} className="flex flex-col gap-5">
        <div className="flex items-end gap-2"><Field className="min-w-0 flex-1 [&_input]:!h-12 [&_input]:font-bold [&_input]:tracking-[0.06em]" label="Código" value={form.code} onChange={(event) => set('code')(couponCode(event.target.value))} placeholder="Ej: NAVIDAD10" maxLength={20} autoComplete="off" /><IconButton label="Crear un código al azar" icon={Dices} className="!size-12 border border-ti-line" onClick={() => set('code')(random())} /></div>
        <div><p className="m-0 mb-1.5 text-[15px] font-semibold">Qué descuenta</p><Tabs segment label="Qué descuenta" value={form.kind} onChange={(kind) => { setError(''); setForm((old) => ({ ...old, kind, amount: '' })); }} items={Object.entries(COUPON_KINDS)} /></div>
        {form.kind === 'porcentaje' ? <Field label="Porcentaje" prefix="%" inputMode="numeric" value={form.amount} onChange={(event) => set('amount')(event.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="10" /> : form.kind === 'valor' ? <MoneyField label="Cuánto descuenta" currency={store.currency} value={form.amount} onChange={set('amount')} placeholder="10.000" /> : null}
        <div className="grid gap-4 sm:grid-cols-2"><MoneyField label="Compra mínima" currency={store.currency} value={form.min_total} onChange={set('min_total')} placeholder="Sin mínimo" /><Field label="Cuántas veces se usa" inputMode="numeric" value={form.max_uses} onChange={(event) => set('max_uses')(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Sin límite" /></div>
        <Field label="Último día" type="date" min={ISO.format(new Date())} value={form.ends_at} onChange={set('ends_at')} hint="Vacío es sin vencimiento." />
        <Toggle label="Una vez por cliente" text="Se reconoce por su correo o su celular." checked={form.once} onChange={set('once')} />
        {error ? <Notice>{error}</Notice> : null}
      </form>
    </Modal>
  );
}

export default function Coupons() {
  const { store, call } = useStore();
  const toast = useToast();
  const { data, error, setData, change } = useLoad('/coupons', ['cupones', 'pedidos']);
  const [run, busy] = useAction();
  const [form, setForm] = useState(null);
  const [gone, setGone] = useState(null);
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const toggle = (item, active) => {
    const patch = (old) => ({ ...old, items: old.items.map((one) => (one.id === item.id ? { ...one, active } : one)) });
    run(() => change(patch, () => call(`/coupons/${item.id}`, { method: 'PATCH', body: { active } }), item.id));
  };
  const remove = async () => { const next = await run(() => call(`/coupons/${gone.id}`, { method: 'DELETE' }), { done: 'Cupón eliminado' }); if (next) { setData(next); setGone(null); } };
  const ink = inkOn(store.color);
  return (
    <div className="mx-auto max-w-[1100px]">
      <PageTitle title="Cupones" text="Descuentos que tus clientes escriben al pagar."><Button short variant="primary" iconEnd={Plus} onClick={() => setForm({})}>Nuevo cupón</Button></PageTitle>
      {store.mode !== 'venta' ? <div className="mb-4"><Notice tone="warn">Los cupones funcionan cuando tu tienda está en Venta en línea. Lo cambias en Mi tienda, en Ventas.</Notice></div> : null}
      {!data.items.length ? <Card><Empty art="bag" title="Crea tu primer cupón" text="Un código como NAVIDAD10 ayuda a que compren hoy. Tú decides cuánto descuenta y hasta cuándo."><Button variant="primary" iconEnd={Plus} onClick={() => setForm({})}>Nuevo cupón</Button></Empty></Card> : (
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {data.items.map((item, index) => {
            const state = stateOf(item);
            const on = state === 'Activo';
            return (
              <li key={item.id} style={{ '--i': index }} className="ti-rise min-w-0">
                <Card className="flex h-full overflow-hidden !p-0">
                  <div style={on ? { background: store.color, color: ink } : undefined} className={`relative grid w-[124px] max-[360px]:w-[88px] shrink-0 place-items-center p-3 text-center ${on ? '' : 'bg-[#e6e6eb] text-ti-dim'}`}><b className={`leading-tight tracking-[-0.03em] [overflow-wrap:anywhere] ${item.kind === 'porcentaje' ? 'text-[34px]' : 'text-[19px]'}`}>{worth(item, store.currency)}</b><span aria-hidden="true" className="absolute -right-2.5 -top-2.5 size-5 rounded-full bg-[#f4f4f7]" /><span aria-hidden="true" className="absolute -bottom-2.5 -right-2.5 size-5 rounded-full bg-[#f4f4f7]" /></div>
                  <div className="min-w-0 flex-1 border-l-2 border-dashed border-ti-line p-3.5 pl-4">
                    <div className="flex items-center gap-1"><button type="button" title="Copiar código" onClick={async () => toast(await copyText(item.code) ? 'Código copiado' : 'No se pudo copiar')} className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[10px] text-left text-[18px] font-bold tracking-[0.04em] focus-visible:outline-2 focus-visible:outline-ti-ink"><span className="truncate">{item.code}</span><Copy size={15} aria-hidden="true" className="shrink-0 text-ti-dim" /></button><Menu title={item.code} className="w-52" trigger={(props) => <IconButton {...props} label={`Opciones de ${item.code}`} icon={Ellipsis} />}><MenuItem icon={Pencil} tone="orange" onClick={() => setForm(item)}>Editar</MenuItem><MenuLine /><MenuItem icon={Trash2} danger onClick={() => setGone(item)}>Eliminar</MenuItem></Menu></div>
                    <p className="m-0 text-[14px] leading-snug text-ti-dim">{[item.min_total ? `Desde ${money(item.min_total, store.currency)}` : 'Sin compra mínima', item.ends_at ? `hasta el ${DATE.format(new Date(item.ends_at))}` : '', item.once ? 'una vez por cliente' : ''].filter(Boolean).join(', ')}</p>
                    <div className="flex flex-wrap items-center justify-between gap-x-2"><span className="text-[14px]"><b>{item.uses}</b>{item.max_uses ? ` de ${item.max_uses}` : ''} {item.uses === 1 && !item.max_uses ? 'uso' : 'usos'}</span><Toggle label={state} checked={item.active} onChange={(active) => toggle(item, active)} /></div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <Presence>{form ? <CouponForm coupon={form.id ? form : null} onSaved={setData} onClose={() => setForm(null)} /> : null}</Presence>
      <Presence>{gone ? <Confirm title="Eliminar cupón" text={`${gone.code} deja de funcionar. Los pedidos que ya lo usaron conservan su descuento.`} action="Eliminar" busy={Boolean(busy)} onConfirm={remove} onClose={() => setGone(null)} /> : null}</Presence>
    </div>
  );
}
