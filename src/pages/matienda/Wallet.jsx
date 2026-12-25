import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Banknote, ChevronRight, Clock, CreditCard, Landmark, LockKeyhole, ShieldCheck, Smartphone } from 'lucide-react';
import { BANKS, ONLINE_METHODS, PAYOUT_KINDS, PAYOUT_STATUS } from '../../core/matienda';
import { cashOf } from '../../core/profits';
import { TIENDA_ORDERS, TIENDA_PAYOUTS, TIENDA_SETTINGS, TIENDA_SHARE } from '../../lib/matiendaPaths';
import { clock, dayName } from './api';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction } from './toast';
import { Button, Card, Empty, Field, Modal, MoneyField, Notice, PageTitle, Select, Skeleton, Tabs, Tag, Tile } from './ui';

const RANGES = [['', 'Todo'], ['7', '7 días'], ['30', '30 días'], ['90', '90 días']];
const SHORT = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const dayOf = (value) => (['Hoy', 'Ayer'].includes(dayName(value)) ? dayName(value) : SHORT.format(new Date(value)).replace(' de ', ' '));
const cash = (value) => cashOf(value, 'COP');
const OTHER = 'otro';
const TONE = { pendiente: 'yellow', pagado: 'green', rechazado: 'red' };
const ERROR = { 'aria-live': 'polite' };

/** Cuánto se saca. Sale todo por defecto: es lo que casi siempre se quiere. */
function PayoutForm({ data, onClose, onAccount, onDone }) {
  const { call } = useStore();
  const [run, busy] = useAction();
  const [amount, setAmount] = useState(String(data.available / 100));
  const [error, setError] = useState('');
  const cents = Number(amount || 0) * 100;
  const over = cents > data.available;
  const send = async (event) => {
    event.preventDefault();
    if (!cents || over) return;
    if (await run(() => call('/wallet/payouts', { method: 'POST', body: { amount } }).catch((err) => { setError(err.message); throw err; }), { done: 'Retiro pedido' })) { onDone(); onClose(); }
  };
  return (
    <Modal title="Retirar" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="retiro" variant="primary" busy={Boolean(busy)} disabled={!cents || over}>{cents && !over ? `Retirar ${cash(cents)}` : 'Retirar'}</Button></div>}>
      <form id="retiro" noValidate onSubmit={send} className="flex flex-col gap-4">
        <MoneyField label="Cuánto quieres retirar" currency="COP" value={amount} onChange={(event) => { setError(''); setAmount(event.target.value); }} placeholder="0" error={over ? `Tienes ${cash(data.available)} disponibles.` : undefined} />
        {cents !== data.available ? <Button size="sm" className="self-start" onClick={() => setAmount(String(data.available / 100))}>Retirar todo: {cash(data.available)}</Button> : null}
        <div className="flex items-center gap-3 rounded-[16px] bg-ti-soft p-3"><Tile icon={Landmark} tone="blue" /><span className="min-w-0 flex-1 leading-snug"><span className="block text-[14px] text-ti-dim">Llega a</span><b className="block text-[16px]">{data.account.label}</b></span><Button size="sm" onClick={onAccount}>Cambiar</Button></div>
        <p className="m-0 text-[14px] leading-snug text-ti-dim">MaTienda te hace la transferencia y te avisa por correo cuando salga. Puedes tener un retiro en camino a la vez.</p>
        <div {...ERROR}>{error ? <Notice>{error}</Notice> : null}</div>
      </form>
    </Modal>
  );
}

/** La cuenta a la que llega el dinero. Se confirma a mano: un número mal guardado manda la plata a otra persona. */
function AccountForm({ account, onClose, onSaved }) {
  const { call } = useStore();
  const [run, busy] = useAction();
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => ({ kind: 'nequi', bank: '', number: '', holder: '', document: '', ...account }));
  const [free, setFree] = useState(() => Boolean(account?.bank && !BANKS.includes(account.bank)));
  const set = (key) => (value) => { setError(''); setForm((old) => ({ ...old, [key]: value?.target ? value.target.value : value })); };
  const type = PAYOUT_KINDS[form.kind];
  const save = async (event) => {
    event.preventDefault();
    const next = await run(() => call('/wallet/account', { method: 'PUT', body: form }).catch((err) => { setError(err.message); throw err; }), { done: 'Cuenta guardada' });
    if (next) onSaved(next);
  };
  return (
    <Modal title="Cuenta para tus retiros" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="cuenta" variant="primary" busy={Boolean(busy)}>Guardar cuenta</Button></div>}>
      <form id="cuenta" noValidate onSubmit={save} className="flex flex-col gap-4">
        <div role="group" aria-label="A dónde te enviamos el dinero" className="grid grid-cols-2 gap-2">
          {Object.entries(PAYOUT_KINDS).map(([id, item]) => <button key={id} type="button" aria-pressed={form.kind === id} onClick={() => set('kind')(id)} className={`ti-press flex min-h-14 cursor-pointer items-center gap-2.5 rounded-[14px] border-2 px-3 text-left text-[15px] font-semibold leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${form.kind === id ? 'border-ti-accent bg-ti-tint' : 'border-ti-line bg-white'}`}>{item.bank ? <Landmark size={20} aria-hidden="true" className="shrink-0" /> : <Smartphone size={20} aria-hidden="true" className="shrink-0" />}{item.name}</button>)}
        </div>
        {type.bank ? <Select label="Banco" search tall value={free ? OTHER : form.bank} onChange={(event) => { const { value } = event.target; setFree(value === OTHER); set('bank')(value === OTHER ? '' : value); }} options={[['', 'Elige tu banco'], ...BANKS.map((name) => [name, name]), [OTHER, 'Otro banco']]} /> : null}
        {type.bank && free ? <Field label="Nombre del banco" value={form.bank} onChange={set('bank')} maxLength={60} /> : null}
        <Field label={type.bank ? 'Número de la cuenta' : `Celular de ${type.name}`} inputMode="numeric" autoComplete="off" value={form.number} onChange={(event) => set('number')(event.target.value.replace(/\D/g, '').slice(0, type.bank ? 20 : 10))} placeholder={type.bank ? 'Sin puntos ni guiones' : '3001234567'} />
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Nombre del titular" value={form.holder} onChange={set('holder')} maxLength={80} placeholder="Como sale en la cuenta" /><Field label="Documento del titular" value={form.document} onChange={set('document')} maxLength={20} placeholder="Cédula o NIT" autoComplete="off" /></div>
        <p className="m-0 flex gap-2 text-[14px] leading-snug text-ti-dim"><LockKeyhole size={17} aria-hidden="true" className="mt-0.5 shrink-0" />Se guarda cifrada. Te avisamos por correo cada vez que cambie.</p>
        <div {...ERROR}>{error ? <Notice>{error}</Notice> : null}</div>
      </form>
    </Modal>
  );
}

const LINE = 'flex min-h-17 items-center gap-3 px-4 py-3 text-ti-ink no-underline sm:px-5';
function Movement({ row }) {
  const { can } = useStore();
  const out = row.type === 'retiro';
  const back = row.status === 'devuelto';
  const inside = (
    <>
      <Tile icon={out ? ArrowUpRight : CreditCard} tone={out ? 'blue' : back ? 'gray' : 'green'} />
      <span className="min-w-0 flex-1 leading-snug">
        <b className="block truncate text-[16px]">{out ? 'Retiro' : `Pedido #${row.order_number}`}</b>
        <span className="block truncate text-[14px] text-ti-dim">{[row.name, ONLINE_METHODS[row.method]].filter(Boolean).join(', ')}</span>
        <span className="block text-[14px] text-ti-dim">{dayOf(row.at)}, {clock(row.at)}</span>
        {out && row.note ? <span className="block text-[14px] text-ti-dim [overflow-wrap:anywhere]">{row.status === 'pagado' ? 'Comprobante' : 'Motivo'}: {row.note}</span> : null}
      </span>
      <span className="shrink-0 text-right leading-snug">
        <b className={`block whitespace-nowrap text-[16px] tabular-nums ${back || row.status === 'rechazado' ? 'text-ti-dim line-through' : out ? '' : 'text-ti-ok'}`}>{out ? '−' : '+'}{cash(row.net ?? row.amount)}</b>
        {out ? <Tag tone={TONE[row.status]}>{PAYOUT_STATUS[row.status]}</Tag> : back ? <Tag>Devuelto</Tag> : <span className="block whitespace-nowrap text-[13px] text-ti-dim">{row.net === null ? 'Falta la comisión' : `de ${cash(row.amount)}`}</span>}
      </span>
    </>
  );
  return <li className="border-t border-ti-line first:border-0">{!out && can('pedidos') ? <Link to={`${TIENDA_ORDERS}/${row.order_id}`} className={`${LINE} transition-colors hover:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink`}>{inside}</Link> : <div className={LINE}>{inside}</div>}</li>;
}

/** Por qué hoy no se puede cobrar en línea, si es el caso. */
function Hint({ data }) {
  const { store, can } = useStore();
  if (!data.ready) return <Notice tone="warn">El pago en línea todavía no está disponible. Apenas lo esté, tus ventas aparecen aquí.</Notice>;
  const text = store.currency !== 'COP' ? 'El pago en línea solo funciona en pesos colombianos.' : store.mode !== 'venta' ? 'Para cobrar en línea, pon tu tienda en modo Venta en línea.' : !store.pay_methods.landapay.on ? 'Tienes apagado el pago en línea, así que no entra dinero nuevo.' : '';
  if (!text) return null;
  const part = store.mode !== 'venta' || store.currency !== 'COP' ? 'ventas' : 'pagos';
  return <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-ti-tint px-4 py-3"><p className="m-0 text-[15px] leading-snug">{text}</p>{can(part === 'pagos' ? 'pagos' : 'tienda') ? <Button size="sm" to={`${TIENDA_SETTINGS}?parte=${part}`}>Cambiarlo</Button> : null}</div>;
}

/** Billetera: lo que entró por el pago en línea y lo que se puede retirar. */
export default function Wallet() {
  const [params, setParams] = useSearchParams();
  const { data, error, loading, reload } = useLoad(`/wallet?${params}`, ['billetera', 'tienda']);
  const [open, setOpen] = useState('');
  const get = (key) => params.get(key) || '';
  const set = (key, value) => setParams((old) => { const next = new URLSearchParams(old); if (key !== 'page') next.delete('page'); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const { account, sums, waiting, owner } = data;
  const page = data.page;
  const stats = [['Vendiste en línea', sums.gross, `${sums.sales} ${sums.sales === 1 ? 'pago' : 'pagos'}`], ['Comisión', sums.fee, 'La cobra la pasarela'], ['Entró a tu billetera', sums.net, 'Después de la comisión'], ['Te pagaron directo', data.direct, 'Contra entrega o acordado']];
  const blocked = !data.available || waiting;

  return (
    <div className="mx-auto max-w-[1160px]">
      <PageTitle title="Billetera" text="Lo que te pagan en línea y lo que puedes retirar.">{data.admin ? <Button to={TIENDA_PAYOUTS} icon={ShieldCheck}>Retiros por pagar</Button> : null}</PageTitle>
      <div className="flex flex-col gap-3 md:gap-4">
        {!data.live && data.ready ? <Notice tone="warn">Modo de prueba: estos pagos no mueven dinero de verdad.</Notice> : null}
        <Hint data={data} />
        <div className="grid gap-3 md:gap-4 lg:grid-cols-3">
          <section aria-label="Saldo" className="ti-rise flex flex-col justify-between gap-5 rounded-[26px] bg-[linear-gradient(135deg,#ff7a1f,#e8306f)] p-5 text-white sm:p-6 lg:col-span-2">
            <div><p className="m-0 text-[16px] font-semibold">Disponible para retirar</p><p className="m-0 mt-1 text-[clamp(34px,9vw,52px)] font-bold leading-none tracking-[-0.035em] tabular-nums">{cash(data.available)}</p>
              {data.balance < 0 ? <p className="m-0 mt-2 text-[15px] leading-snug">Se devolvió un pago que ya habías retirado. Tus próximas ventas cubren {cash(-data.balance)}.</p> : null}
              {data.coming ? <p className="m-0 mt-2 text-[15px] leading-snug">{cash(data.coming)} más por entrar, apenas la pasarela confirme su comisión.</p> : null}</div>
            {owner ? <button type="button" disabled={Boolean(blocked)} onClick={() => setOpen(account.label ? 'retiro' : 'cuenta')} className="ti-press inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[15px] bg-white px-7 text-[17px] font-bold text-ti-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/30 disabled:text-white sm:self-start"><Banknote size={20} aria-hidden="true" />Retirar</button> : <p className="m-0 text-[15px]">Solo el dueño de la tienda puede retirar.</p>}
          </section>
          <Card className="ti-rise flex flex-col justify-center divide-y divide-ti-line px-4 py-1.5 sm:px-5">
            {waiting ? <div className="flex items-center gap-3 py-3.5"><Tile icon={Clock} tone="yellow" /><span className="min-w-0 flex-1 leading-snug"><b className="block text-[16px]">{cash(waiting.amount)} en camino</b><span className="block text-[14px] text-ti-dim">A {waiting.account_label}. Lo pediste {dayOf(waiting.created_at).toLowerCase()}.</span></span></div> : null}
            <div className="flex items-center gap-3 py-3.5"><Tile icon={Landmark} tone="blue" /><span className="min-w-0 flex-1 leading-snug"><b className="block text-[16px]">{account.label ? 'Tus retiros llegan a' : 'Falta tu cuenta'}</b><span className="block text-[14px] text-ti-dim">{account.label || (owner ? 'Dinos a dónde te enviamos el dinero.' : 'El dueño todavía no la pone.')}</span></span>{owner ? <Button size="sm" onClick={() => setOpen('cuenta')}>{account.label ? 'Cambiar' : 'Poner'}</Button> : null}</div>
          </Card>
        </div>
        <div className="[&_button]:whitespace-nowrap max-[359px]:[&_button]:!px-1 md:max-w-[460px]"><Tabs segment label="Periodo" value={get('days')} onChange={(value) => set('days', value)} items={RANGES} /></div>
        <dl className={`m-0 grid grid-cols-2 gap-3 transition-opacity md:gap-4 lg:grid-cols-4 ${loading ? 'opacity-55' : ''}`}>
          {stats.map(([name, value, text]) => <Card key={name} className="min-w-0 p-3.5 sm:p-4"><dt className="text-[14px] font-semibold leading-snug">{name}</dt><dd className="m-0 mt-1 whitespace-nowrap text-[clamp(17px,5vw,24px)] font-bold leading-tight tracking-[-0.02em] tabular-nums">{cash(value)}</dd><dd className="m-0 text-[13px] leading-snug text-ti-dim">{text}</dd></Card>)}
        </dl>
        {data.methods.length ? <Card className={`p-4 transition-opacity sm:p-5 ${loading ? 'opacity-55' : ''}`}>
          <h2 className="m-0 text-[17px] font-semibold">Con qué te pagan</h2>
          <ul className="m-0 mt-2 grid list-none gap-x-8 gap-y-3 p-0 md:grid-cols-2">{data.methods.map((row) => <li key={row.method}><span className="flex items-baseline justify-between gap-3 text-[15px]"><span className="min-w-0 truncate"><b>{ONLINE_METHODS[row.method] || 'Otro medio'}</b> <span className="text-ti-dim">{row.n} {row.n === 1 ? 'pago' : 'pagos'}</span></span><span className="whitespace-nowrap font-semibold tabular-nums">{cash(row.total)}</span></span><span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-ti-soft"><span style={{ width: `${Math.max(2, (row.total / sums.gross) * 100)}%` }} className="block h-full rounded-full bg-ti-accent" /></span></li>)}</ul>
        </Card> : null}
        <Card className="overflow-hidden">
          <div className="border-b border-ti-line px-2"><Tabs label="Movimientos" value={get('type')} onChange={(value) => set('type', value)} items={[['', 'Todo'], ['ventas', 'Ventas'], ['retiros', 'Retiros']]} /></div>
          {data.items.length ? <ul className={`m-0 list-none p-0 transition-opacity ${loading ? 'opacity-55' : ''}`}>{data.items.map((row) => <Movement key={row.id} row={row} />)}</ul>
            : <Empty art="phone" title={get('type') === 'retiros' ? 'Sin retiros' : get('days') ? 'Nada en estos días' : 'Tu primer pago aparece aquí'} text={get('type') === 'retiros' || get('days') ? '' : 'Cuando un cliente pague en línea, ves cuánto entró y de qué pedido.'}>{get('type') || get('days') ? null : <Button to={TIENDA_SHARE} iconEnd={ChevronRight}>Compartir mi tienda</Button>}</Empty>}
          {page > 1 || data.more ? <nav aria-label="Páginas" className="flex items-center justify-between gap-3 border-t border-ti-line p-3"><Button size="sm" disabled={page < 2 || loading} onClick={() => set('page', page > 2 ? String(page - 1) : '')}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {page}</span><Button size="sm" disabled={!data.more || loading} onClick={() => set('page', String(page + 1))}>Siguiente</Button></nav> : null}
        </Card>
      </div>
      <Presence>{open === 'retiro' ? <PayoutForm data={data} onClose={() => setOpen('')} onAccount={() => setOpen('cuenta')} onDone={reload} /> : null}</Presence>
      <Presence>{open === 'cuenta' ? <AccountForm account={account.data} onClose={() => setOpen('')} onSaved={() => { reload(); setOpen(''); }} /> : null}</Presence>
    </div>
  );
}
