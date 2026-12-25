import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Banknote, ChevronRight, Clock, CreditCard, KeyRound, Landmark, LockKeyhole, ShieldCheck, Smartphone } from 'lucide-react';
import { BANKS, BREB_KEYS, ONLINE_METHODS, PAYOUT_KINDS, PAYOUT_STATUS, feeOf, rateText } from '../../core/matienda';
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
/** Para los totales: sin centavos, que ahí solo estorban. El detalle de cada movimiento sí los muestra. */
const round = (value) => cash(Math.round(value / 100) * 100);
const OTHER = 'otro';
const METHOD_COLOR = { card: '#2b7bff', nequi: '#8650ff', bancolombia_transfer: '#f5a800', pse: '#1fae54' };
const KIND_ICON = { breb: KeyRound, ahorros: Landmark };

/** Cuentas en renglones, como un extracto. El último es el resultado. */
const Lines = ({ rows }) => <dl className="m-0 rounded-[18px] bg-ti-soft px-4 py-1.5">{rows.map(([name, value], index) => <div key={name} className={`flex items-baseline justify-between gap-3 py-2 ${index === rows.length - 1 ? 'border-t border-ti-line text-[18px] font-bold' : 'text-[16px]'}`}><dt className={index === rows.length - 1 ? '' : 'text-ti-dim'}>{name}</dt><dd className="m-0 whitespace-nowrap tabular-nums">{value}</dd></div>)}</dl>;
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
  const rate = data.fees.payout;
  const fee = feeOf(cents, rate);
  const send = async (event) => {
    event.preventDefault();
    if (!cents || over) return;
    if (await run(() => call('/wallet/payouts', { method: 'POST', body: { amount, fee } }).catch((err) => { setError(err.message); throw err; }), { done: 'Retiro pedido', quiet: true })) { onDone(); onClose(); }
  };
  return (
    <Modal title="Retirar" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="retiro" variant="primary" busy={Boolean(busy)} disabled={!cents || over}>{cents && !over ? `Retirar ${cash(cents)}` : 'Retirar'}</Button></div>}>
      <form id="retiro" noValidate onSubmit={send} className="flex flex-col gap-4">
        <MoneyField label="Cuánto quieres retirar" currency="COP" value={amount} onChange={(event) => { setError(''); setAmount(event.target.value); }} placeholder="0" error={over ? `Tienes ${cash(data.available)} disponibles.` : undefined} />
        {cents !== data.available ? <Button size="sm" className="self-start" onClick={() => setAmount(String(data.available / 100))}>Retirar todo: {cash(data.available)}</Button> : null}
        <div className="flex items-center gap-3 rounded-[16px] bg-ti-soft p-3"><Tile icon={Landmark} tone="blue" /><span className="min-w-0 flex-1 leading-snug"><span className="block text-[14px] text-ti-dim">Llega a</span><b className="block text-[16px]">{data.account.label}</b></span><Button size="sm" onClick={onAccount}>Cambiar</Button></div>
        {cents && !over ? <Lines rows={[...(rate ? [['Retiras', cash(cents)], [`Comisión por retiro (${rateText(rate)})`, `−${cash(fee)}`]] : []), ['Queda en tu billetera', cash(data.available - cents)], ['Te llega', cash(cents - fee)]]} /> : null}
        <p className="m-0 text-[14px] leading-snug text-ti-dim">Te hacemos la transferencia y te avisamos por correo cuando salga. Puedes tener un retiro en camino a la vez.</p>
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
  const [form, setForm] = useState(() => ({ kind: 'nequi', key: 'celular', bank: '', number: '', holder: '', document: '', ...account, ...(PAYOUT_KINDS[account?.kind]?.old ? { kind: 'ahorros' } : {}) }));
  const [free, setFree] = useState(() => Boolean(account?.bank && !BANKS.includes(account.bank)));
  const set = (key) => (value) => { setError(''); setForm((old) => ({ ...old, [key]: value?.target ? value.target.value : value })); };
  // Otro medio u otra llave es otro número: el anterior no sirve.
  const swap = (change) => { setError(''); setForm((old) => ({ ...old, ...change, number: '' })); };
  const type = PAYOUT_KINDS[form.kind];
  const breb = form.kind === 'breb';
  const key = BREB_KEYS[form.key];
  const save = async (event) => {
    event.preventDefault();
    const next = await run(() => call('/wallet/account', { method: 'PUT', body: form }).catch((err) => { setError(err.message); throw err; }), { done: 'Cuenta guardada', quiet: true });
    if (next) onSaved(next);
  };
  return (
    <Modal title="Cuenta para tus retiros" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="cuenta" variant="primary" busy={Boolean(busy)}>Guardar cuenta</Button></div>}>
      <form id="cuenta" noValidate onSubmit={save} className="flex flex-col gap-4">
        <div role="group" aria-label="A dónde te enviamos el dinero" className="grid grid-cols-2 gap-2">
          {Object.entries(PAYOUT_KINDS).filter(([, item]) => !item.old).map(([id, item]) => { const Icon = KIND_ICON[id] || Smartphone; return <button key={id} type="button" aria-pressed={form.kind === id} onClick={() => { if (form.kind !== id) swap({ kind: id }); }} className={`ti-press flex min-h-14 cursor-pointer items-center gap-2.5 rounded-[14px] border-2 px-3 text-left text-[15px] font-semibold leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${form.kind === id ? 'border-ti-accent bg-ti-tint' : 'border-ti-line bg-white'}`}><Icon size={20} aria-hidden="true" className="shrink-0" />{item.name}</button>; })}
        </div>
        {type.bank ? <Select label="Banco" search tall value={free ? OTHER : form.bank} onChange={(event) => { const { value } = event.target; setFree(value === OTHER); set('bank')(value === OTHER ? '' : value); }} options={[['', 'Elige tu banco'], ...BANKS.map((name) => [name, name]), [OTHER, 'Otro banco']]} /> : null}
        {type.bank && free ? <Field label="Nombre del banco" value={form.bank} onChange={set('bank')} maxLength={60} /> : null}
        {breb ? <div className="grid gap-4 sm:grid-cols-2"><Select label="Tipo de llave" value={form.key} onChange={(event) => swap({ key: event.target.value })} options={Object.entries(BREB_KEYS).map(([id, item]) => [id, item.name])} />
          <Field label="Tu llave" value={form.number} onChange={set('number')} maxLength={80} placeholder={key.hint} inputMode={form.key === 'correo' ? 'email' : form.key === 'alfanumerica' ? 'text' : 'numeric'} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" /></div>
          : <Field label={type.bank ? 'Número de la cuenta' : `Celular de ${type.name}`} inputMode="numeric" autoComplete="off" value={form.number} onChange={(event) => set('number')(event.target.value.replace(/\D/g, '').slice(0, type.bank ? 20 : 10))} placeholder={type.bank ? 'Sin puntos ni guiones' : '3001234567'} />}
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Nombre del titular" value={form.holder} onChange={set('holder')} maxLength={80} placeholder="Como sale en la cuenta" />{breb && form.key === 'documento' ? null : <Field label="Documento del titular" value={form.document} onChange={set('document')} maxLength={20} placeholder="Cédula o NIT" autoComplete="off" />}</div>
        <p className="m-0 flex gap-2 text-[14px] leading-snug text-ti-dim"><LockKeyhole size={17} aria-hidden="true" className="mt-0.5 shrink-0" />Se guarda cifrada. Te avisamos por correo cada vez que cambie.</p>
        <div {...ERROR}>{error ? <Notice>{error}</Notice> : null}</div>
      </form>
    </Modal>
  );
}

/** Lo que dice cada movimiento, igual en la tabla y en su detalle. */
function read(row) {
  const out = row.type === 'retiro';
  const back = row.status === 'devuelto';
  const off = back || row.status === 'rechazado';
  const gate = out || row.net === null ? 0 : row.amount - row.net;
  return {
    out, back, off, gate, fees: gate + row.fee,
    title: out ? 'Retiro' : `Pedido #${row.order_number}`,
    who: [row.name, ONLINE_METHODS[row.method]].filter(Boolean).join(', '),
    total: out ? row.amount - row.fee : (row.net ?? row.amount) - (row.net === null ? 0 : row.fee),
    tag: out ? [TONE[row.status], PAYOUT_STATUS[row.status]] : back ? ['gray', 'Devuelto'] : row.net === null ? ['yellow', 'Por entrar'] : ['green', 'Recibido'],
  };
}

const COLUMNS = 'md:grid-cols-[minmax(0,1.7fr)_110px_110px_110px_116px] lg:grid-cols-[minmax(0,1.7fr)_150px_130px_130px_150px_120px]';
const NUMBER = 'whitespace-nowrap text-right tabular-nums';

/** Movimientos en tabla. En celular cada fila se resume en dos renglones; al tocarla sale la cuenta completa. */
function Movements({ rows, type, onOpen }) {
  const heads = ['Movimiento', 'Fecha', type === 'retiros' ? 'Retiraste' : 'Valor', 'Comisión', type === 'retiros' ? 'Te llega' : type === 'ventas' ? 'Te queda' : 'Total', 'Estado'];
  return (
    <div role="table" aria-label="Movimientos">
      <div role="row" className={`hidden gap-x-4 border-b border-ti-line bg-ti-soft px-5 py-2.5 text-[14px] font-semibold text-ti-dim md:grid ${COLUMNS}`}>{heads.map((name, index) => <span role="columnheader" key={name} className={index === 1 ? 'max-lg:hidden' : index > 1 ? 'text-right' : ''}>{name}</span>)}</div>
      {rows.map((row) => {
        const item = read(row);
        const date = `${dayOf(row.at)}, ${clock(row.at)}`;
        const sign = item.off || type === 'retiros' ? '' : item.out ? '−' : '+';
        return (
          <div role="row" key={row.id} className="relative border-t border-ti-line first:border-0 hover:bg-ti-soft md:[&:nth-child(2)]:border-0">
            <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3 text-[15px] md:gap-x-4 md:px-5 md:py-2.5 ${COLUMNS}`}>
              <span role="cell" className="flex min-w-0 items-center gap-3"><Tile icon={item.out ? ArrowUpRight : CreditCard} tone={item.out ? 'blue' : item.back ? 'gray' : 'green'} /><span className="min-w-0 leading-snug"><button type="button" onClick={() => onOpen(row)} className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[16px] font-bold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ti-ink">{item.title}</button><span className="block truncate text-[14px] text-ti-dim">{item.who}</span><span className="block truncate text-[14px] text-ti-dim lg:hidden">{date}</span></span></span>
              <span role="cell" className="whitespace-nowrap max-lg:hidden">{date}</span>
              <span role="cell" className={`${NUMBER} max-md:hidden`}>{round(row.amount)}</span>
              <span role="cell" className={`${NUMBER} text-ti-dim max-md:hidden`}>{item.fees ? `−${round(item.fees)}` : row.net === null ? 'Por llegar' : cash(0)}</span>
              <span className="text-right md:contents"><b role="cell" className={`block text-[16px] ${NUMBER} ${item.off ? 'text-ti-dim line-through' : item.out ? '' : 'text-ti-ok'}`}>{sign}{round(item.total)}</b><span role="cell" className="mt-0.5 block text-right md:mt-0"><Tag tone={item.tag[0]}>{item.tag[1]}</Tag></span></span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** El comprobante de un movimiento: de dónde sale cada peso. */
function Detail({ row, onClose }) {
  const { can } = useStore();
  const item = read(row);
  const lines = item.out
    ? [['Retiraste', cash(row.amount)], ...(row.fee ? [[`Comisión por retiro (${rateText(row.fee_rate)})`, `−${cash(row.fee)}`]] : []), [row.status === 'pagado' ? 'Te enviamos' : row.status === 'rechazado' ? 'Iba a llegarte' : 'Te llega', cash(item.total)]]
    : [['Pagó el cliente', cash(row.amount)], ['Comisión de la pasarela', row.net === null ? 'Por llegar' : `−${cash(item.gate)}`], ...(row.fee ? [[`Comisión de MaTienda (${rateText(row.fee_rate)})`, `−${cash(row.fee)}`]] : []), ...(row.net === null ? [] : [[item.back ? 'Se devolvió' : 'Entró a tu billetera', cash(item.total)]])];
  const facts = [['Fecha', `${dayOf(row.at)}, ${clock(row.at)}`], item.out ? ['Cuenta', row.name] : ['Cliente', row.name], ...(ONLINE_METHODS[row.method] ? [['Pagó con', ONLINE_METHODS[row.method]]] : []), ...(row.note ? [[row.status === 'pagado' ? 'Comprobante' : 'Motivo', row.note]] : [])].filter(([, value]) => value);
  return (
    <Modal title={item.title} onClose={onClose} footer={<div className="flex justify-end gap-2">{!item.out && can('pedidos') ? <Button to={`${TIENDA_ORDERS}/${row.order_id}`}>Ver pedido</Button> : null}<Button variant="dark" onClick={onClose}>Listo</Button></div>}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3"><b className="text-[32px] leading-none tracking-[-0.03em] tabular-nums">{cash(row.net === null ? row.amount : item.total)}</b><Tag tone={item.tag[0]}>{item.tag[1]}</Tag></div>
        <Lines rows={lines} />
        <dl className="m-0 divide-y divide-ti-line">{facts.map(([name, value]) => <div key={name} className="flex justify-between gap-4 py-2.5 text-[16px]"><dt className="shrink-0 text-ti-dim">{name}</dt><dd className="m-0 min-w-0 text-right font-semibold [overflow-wrap:anywhere]">{value}</dd></div>)}</dl>
      </div>
    </Modal>
  );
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
  const [seen, setSeen] = useState(null);
  const get = (key) => params.get(key) || '';
  const set = (key, value) => setParams((old) => { const next = new URLSearchParams(old); if (key !== 'page') next.delete('page'); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const { account, sums, waiting, owner } = data;
  const page = data.page;
  const stats = [['Vendiste en línea', sums.gross, `${sums.sales} ${sums.sales === 1 ? 'pago' : 'pagos'}`], ['Comisión', sums.fee + sums.ours, sums.ours ? `${round(sums.ours)} de MaTienda` : 'La cobra la pasarela'], ['Entró a tu billetera', sums.net, sums.coming ? `Faltan ${round(sums.coming)} por entrar` : 'Después de la comisión'], ['Te pagaron directo', data.direct, 'Contra entrega o acordado']];
  const blocked = !data.available || waiting;

  return (
    <div className="mx-auto max-w-[1160px]">
      <PageTitle title="Billetera" text="Lo que te pagan en línea y lo que puedes retirar.">{data.admin ? <Button to={TIENDA_PAYOUTS} icon={ShieldCheck}>Retiros por pagar</Button> : null}</PageTitle>
      <div className="flex flex-col gap-3 md:gap-4">
        <Hint data={data} />
        <div className={data.methods.length ? 'grid gap-3 md:gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]' : ''}>
          <section aria-label="Saldo" className="ti-rise flex flex-col justify-between overflow-hidden rounded-[24px] bg-ti-ink text-white">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 p-5 sm:p-6">
              <div className="min-w-0"><p className="m-0 text-[16px] text-white/75">Disponible para retirar</p><p className="m-0 mt-1.5 text-[clamp(36px,10vw,50px)] font-bold leading-none tracking-[-0.035em] tabular-nums">{cash(data.available)}</p></div>
              {owner ? <Button variant="primary" icon={Banknote} disabled={Boolean(blocked)} className="min-h-12 !px-7 !text-[17px] disabled:!bg-white/15 disabled:!text-white/60 disabled:!shadow-none max-sm:w-full" onClick={() => setOpen(account.label ? 'retiro' : 'cuenta')}>Retirar</Button> : <p className="m-0 text-[15px] text-white/75">Solo el dueño puede retirar.</p>}
              {data.balance < 0 ? <p className="m-0 w-full text-[15px] leading-snug">Se devolvió un pago que ya habías retirado. Tus próximas ventas cubren {cash(-data.balance)}.</p> : null}
              {data.coming ? <p className="m-0 w-full text-[15px] leading-snug text-white/75">{cash(data.coming)} más por entrar, apenas la pasarela confirme su comisión.</p> : null}
            </div>
            <div className="divide-y divide-white/12 bg-white/[0.07] px-5 sm:px-6">
              {waiting ? <div className="flex min-h-15 items-center gap-3 py-2.5"><Clock size={21} aria-hidden="true" className="shrink-0 text-[#ffc85c]" /><span className="min-w-0 flex-1 text-[15px] leading-snug"><b className="block">{cash(waiting.amount - waiting.fee)} en camino</b><span className="text-white/75">A {waiting.account_label}. Lo pediste {dayOf(waiting.created_at).toLowerCase()}.</span></span></div> : null}
              <div className="flex min-h-15 items-center gap-3 py-2.5"><Landmark size={21} aria-hidden="true" className="shrink-0 text-white/75" /><span className="min-w-0 flex-1 text-[15px] leading-snug">{account.label ? <><span className="text-white/75">Tus retiros llegan a </span><b className="[overflow-wrap:anywhere]">{account.label}</b></> : owner ? 'Pon la cuenta a la que te enviamos el dinero. Solo se hace una vez.' : 'El dueño todavía no pone su cuenta.'}</span>{owner ? <button type="button" onClick={() => setOpen('cuenta')} className="ti-press min-h-11 shrink-0 cursor-pointer rounded-[12px] border-0 bg-white/15 px-4 text-[15px] font-semibold text-white hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{account.label ? 'Cambiar' : 'Poner'}</button> : null}</div>
            </div>
          </section>
          {data.methods.length ? <Card className={`ti-rise p-4 transition-opacity sm:p-5 ${loading ? 'opacity-55' : ''}`}>
            <h2 className="m-0 text-[18px] font-semibold">Con qué te pagan</h2>
            <ul className="m-0 mt-3 flex list-none flex-col gap-3.5 p-0">{data.methods.map((row) => <li key={row.method}><span className="flex items-baseline justify-between gap-3 text-[15px]"><span className="min-w-0 truncate"><b>{ONLINE_METHODS[row.method] || 'Otro medio'}</b> <span className="text-ti-dim">{row.n} {row.n === 1 ? 'pago' : 'pagos'}</span></span><span className="whitespace-nowrap font-semibold tabular-nums">{round(row.total)}</span></span><span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-ti-canvas"><span style={{ width: `${Math.max(2, (row.total / sums.gross) * 100)}%`, background: METHOD_COLOR[row.method] || '#8b8b96' }} className="block h-full rounded-full" /></span></li>)}</ul>
          </Card> : null}
        </div>
        <div className="[&_button]:whitespace-nowrap max-[359px]:[&_button]:!px-1 md:max-w-[460px]"><Tabs segment label="Periodo" value={get('days')} onChange={(value) => set('days', value)} items={RANGES} /></div>
        <dl className={`m-0 grid grid-cols-2 gap-3 transition-opacity md:gap-4 lg:grid-cols-4 ${loading ? 'opacity-55' : ''}`}>
          {stats.map(([name, value, text]) => <Card key={name} className="min-w-0 p-3.5 sm:p-4"><dt className="text-[14px] font-semibold leading-snug">{name}</dt><dd className="m-0 mt-1 whitespace-nowrap text-[clamp(17px,5vw,24px)] font-bold leading-tight tracking-[-0.02em] tabular-nums">{round(value)}</dd><dd className="m-0 text-[13px] leading-snug text-ti-dim">{text}</dd></Card>)}
        </dl>
        <Card className="overflow-hidden">
          <div className="border-b border-ti-line px-2"><Tabs label="Movimientos" value={get('type')} onChange={(value) => set('type', value)} items={[['', 'Todo'], ['ventas', 'Ventas'], ['retiros', 'Retiros']]} /></div>
          {data.items.length ? <div className={`transition-opacity ${loading ? 'opacity-55' : ''}`}><Movements rows={data.items} type={get('type')} onOpen={setSeen} /></div>
            : <Empty art="phone" title={get('type') === 'retiros' ? 'Sin retiros' : get('days') ? 'Nada en estos días' : 'Tu primer pago aparece aquí'} text={get('type') === 'retiros' || get('days') ? '' : 'Cuando un cliente pague en línea, ves cuánto entró y de qué pedido.'}>{get('type') || get('days') ? null : <Button to={TIENDA_SHARE} iconEnd={ChevronRight}>Compartir mi tienda</Button>}</Empty>}
          {page > 1 || data.more ? <nav aria-label="Páginas" className="flex items-center justify-between gap-3 border-t border-ti-line p-3"><Button size="sm" disabled={page < 2 || loading} onClick={() => set('page', page > 2 ? String(page - 1) : '')}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {page}</span><Button size="sm" disabled={!data.more || loading} onClick={() => set('page', String(page + 1))}>Siguiente</Button></nav> : null}
        </Card>
      </div>
      <Presence>{seen ? <Detail row={seen} onClose={() => setSeen(null)} /> : null}</Presence>
      <Presence>{open === 'retiro' ? <PayoutForm data={data} onClose={() => setOpen('')} onAccount={() => setOpen('cuenta')} onDone={reload} /> : null}</Presence>
      <Presence>{open === 'cuenta' ? <AccountForm account={account.data} onClose={() => setOpen('')} onSaved={() => { reload(); setOpen(''); }} /> : null}</Presence>
    </div>
  );
}
