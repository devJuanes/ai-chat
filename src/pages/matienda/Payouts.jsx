import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, Percent, TriangleAlert } from 'lucide-react';
import { BREB_KEYS, PAYOUT_KINDS, PAYOUT_STATUS, rateText } from '../../core/matienda';
import { cashOf } from '../../core/profits';
import { api } from '../../lib/api';
import { TIENDA_WALLET } from '../../lib/matiendaPaths';
import { copyText, when } from './api';
import { Presence } from './stage';
import { useStore } from './store';
import { useAction, useToast } from './toast';
import { Avatar, Button, Card, Empty, Field, IconButton, Modal, Notice, Skeleton, Tabs, Tag } from './ui';

const cash = (value) => cashOf(value, 'COP');
const BASE = '/api/matienda/admin/payouts';

/** Se cierra a mano porque Landa Pay no envía dinero: primero se transfiere, después se marca aquí. */
function CloseForm({ row, status, onClose, onDone }) {
  const { token } = useStore();
  const [run, busy] = useAction();
  const [note, setNote] = useState('');
  const paid = status === 'pagado';
  const send = async (event) => {
    event.preventDefault();
    if (await run(() => api(`${BASE}/${row.id}`, { method: 'POST', token, body: { status, note } }), { done: paid ? 'Marcado como pagado' : 'Retiro rechazado' })) { onDone(); onClose(); }
  };
  return (
    <Modal title={paid ? '¿Ya hiciste la transferencia?' : 'Rechazar retiro'} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="cerrar" variant={paid ? 'primary' : 'danger'} busy={Boolean(busy)} disabled={!paid && note.trim().length < 4}>{paid ? 'Sí, ya la hice' : 'Rechazar'}</Button></div>}>
      <form id="cerrar" onSubmit={send} className="flex flex-col gap-4">
        <p className="m-0 text-[16px] leading-snug text-ti-dim">{paid ? <>Confirma solo si ya enviaste <b className="text-ti-ink">{cash(row.amount - row.fee)}</b> a {row.account_label}. MaTienda no mueve el dinero: le avisa a {row.store_name} que ya salió.</> : <>El dinero vuelve al saldo de {row.store_name}, y le llega el motivo por correo.</>}</p>
        <Field label={paid ? 'Número de comprobante' : 'Motivo'} hint={paid ? 'Opcional. La tienda lo ve.' : undefined} value={note} onChange={(event) => setNote(event.target.value)} maxLength={160} placeholder={paid ? 'Ej: M123456' : 'Ej: el número de cuenta no existe'} autoComplete="off" />
      </form>
    </Modal>
  );
}

/** Renglones de la cuenta, con botón para copiar lo que se pega en el banco. */
const accountRows = ({ account }) => [
  [account.bank || PAYOUT_KINDS[account.kind]?.name || 'Cuenta', account.number, true],
  ...(account.bank ? [['Tipo', PAYOUT_KINDS[account.kind]?.name]] : account.kind === 'breb' ? [['Tipo de llave', BREB_KEYS[account.key]?.name]] : []),
  ['Titular', account.holder], ['Documento', account.document, true],
];

/** Todo lo que hace falta para pagar un retiro. */
function PayoutDetail({ row, onClose, onClosing }) {
  const toast = useToast();
  const copy = async (value) => toast(await copyText(value) ? 'Copiado' : 'No se pudo copiar');
  const waiting = row.status === 'pendiente';
  const total = row.amount - row.fee;
  const sums = [['Pidió retirar', cash(row.amount)], ...(row.fee ? [[`Tu comisión (${rateText(row.fee_rate)})`, `−${cash(row.fee)}`]] : [])];
  return (
    <Modal title={`Retiro de ${row.store_name}`} onClose={onClose} footer={waiting ? <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end"><Button onClick={() => onClosing('rechazado')}>Rechazar</Button><Button variant="primary" onClick={() => onClosing('pagado')}>Ya lo pagué</Button></div> : <div className="flex justify-end"><Button variant="dark" onClick={onClose}>Listo</Button></div>}>
      <div className="flex flex-col gap-4">
        {row.short && waiting ? <p className="m-0 flex gap-2 rounded-[12px] bg-ti-bad-tint px-3 py-2.5 text-[15px] leading-snug text-ti-bad"><TriangleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />Le devolvieron un pago después de pedirlo y su saldo ya no alcanza. Revísalo antes de pagar.</p> : null}
        <div className="rounded-[18px] bg-ti-soft px-4 py-2">
          {row.fee ? sums.map(([name, value]) => <p key={name} className="m-0 flex justify-between gap-3 py-1.5 text-[16px]"><span className="text-ti-dim">{name}</span><span className="whitespace-nowrap tabular-nums">{value}</span></p>) : null}
          <div className="flex items-center gap-2 py-1"><span className="flex-1 text-[16px] font-semibold">{waiting ? 'Transfiere' : row.status === 'pagado' ? 'Se transfirió' : 'No se transfirió'}</span><b className="whitespace-nowrap text-[24px] tracking-[-0.02em] tabular-nums">{cash(total)}</b>{waiting ? <IconButton label="Copiar el valor" icon={Copy} size={17} className="-mr-2" onClick={() => copy(String(total / 100))} /> : null}</div>
        </div>
        <dl className="m-0 divide-y divide-ti-line">{accountRows(row).map(([name, value, copies]) => <div key={name} className="flex min-h-12 items-center gap-2"><dt className="shrink-0 text-[15px] text-ti-dim">{name}</dt><dd className="m-0 min-w-0 flex-1 text-right text-[16px] font-semibold [overflow-wrap:anywhere]">{value || 'Sin dato'}</dd>{copies && value ? <IconButton label={`Copiar ${name}`} icon={Copy} size={17} className="-mr-2" onClick={() => copy(value)} /> : null}</div>)}</dl>
        <p className="m-0 text-[15px] leading-snug text-ti-dim [overflow-wrap:anywhere]">Lo pidió {row.person} ({row.person_email}), {when(row.created_at)}.{row.note ? ` ${row.status === 'pagado' ? 'Comprobante' : 'Motivo'}: ${row.note}` : ''}</p>
      </div>
    </Modal>
  );
}

const typed = (value) => (value ? String(value).replace('.', ',') : '');
/** Comisiones de MaTienda y a quién se le avisa. Se confirma a mano: cambia lo que reciben todas las tiendas. */
function FeesForm({ data, onClose, onDone }) {
  const { token } = useStore();
  const [run, busy] = useAction();
  const [error, setError] = useState('');
  const [form, setForm] = useState({ sale: typed(data.fees.sale), payout: typed(data.fees.payout), email: data.email || '' });
  const set = (key) => (event) => { const { value } = event.target; setError(''); setForm((old) => ({ ...old, [key]: value })); };
  const send = async (event) => {
    event.preventDefault();
    if (await run(() => api('/api/matienda/admin/fees', { method: 'PUT', token, body: form }).catch((err) => { setError(err.message); throw err; }), { done: 'Guardado', quiet: true })) { onDone(); onClose(); }
  };
  return (
    <Modal title="Comisiones de MaTienda" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="comisiones" variant="primary" busy={Boolean(busy)}>Guardar</Button></div>}>
      <form id="comisiones" noValidate onSubmit={send} className="flex flex-col gap-4">
        <p className="m-0 text-[16px] leading-snug text-ti-dim">Se descuentan solas en todas las tiendas, desde el próximo movimiento. Vacío o 0 es sin comisión, y la tienda no ve nada.</p>
        <div className="grid grid-cols-2 gap-3"><Field label="Por venta (%)" value={form.sale} onChange={set('sale')} inputMode="decimal" placeholder="0" maxLength={5} autoComplete="off" /><Field label="Por retiro (%)" value={form.payout} onChange={set('payout')} inputMode="decimal" placeholder="0" maxLength={5} autoComplete="off" /></div>
        <Field label="Correo para avisarte de los retiros" type="email" value={form.email} onChange={set('email')} maxLength={120} autoComplete="email" />
        <div aria-live="polite">{error ? <Notice>{error}</Notice> : null}</div>
      </form>
    </Modal>
  );
}

const COLUMNS = 'md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_130px_120px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.3fr)_150px_150px_120px]';
function PayoutTable({ rows, done, onOpen }) {
  return (
    <div role="table" aria-label="Retiros">
      <div role="row" className={`hidden gap-x-4 border-b border-ti-line bg-ti-soft px-5 py-2.5 text-[14px] font-semibold text-ti-dim md:grid ${COLUMNS}`}>{['Tienda', 'Cuenta', done ? 'Cerrado' : 'Lo pidió', done ? 'Valor' : 'Transferir', 'Estado'].map((name, index) => <span role="columnheader" key={name} className={index === 2 ? 'max-lg:hidden' : index > 2 ? 'text-right' : ''}>{name}</span>)}</div>
      {rows.map((row) => (
        <div role="row" key={row.id} className="relative border-t border-ti-line first:border-0 hover:bg-ti-soft md:[&:nth-child(2)]:border-0">
          <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3 text-[15px] md:gap-x-4 md:px-5 ${COLUMNS}`}>
            <span role="cell" className="flex min-w-0 items-center gap-3"><Avatar name={row.store_name} size="size-10 text-[16px]" /><span className="min-w-0 leading-snug"><button type="button" onClick={() => onOpen(row)} className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[16px] font-bold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ti-ink">{row.store_name}</button><span className="block truncate text-[14px] text-ti-dim md:hidden">{row.account_label}</span><span className="block truncate text-[14px] text-ti-dim lg:hidden">{when(row.done_at || row.created_at)}</span></span></span>
            <span role="cell" className="min-w-0 leading-snug max-md:hidden"><span className="block truncate">{row.account_label}</span><span className="block truncate text-[14px] text-ti-dim">{row.account.holder}</span></span>
            <span role="cell" className="max-lg:hidden">{when(row.done_at || row.created_at)}</span>
            <span className="text-right md:contents"><b role="cell" className={`block whitespace-nowrap text-right text-[17px] tabular-nums ${row.status === 'rechazado' ? 'text-ti-dim line-through' : ''}`}>{cash(row.amount - row.fee)}</b><span role="cell" className="mt-0.5 block text-right md:mt-0">{row.short && !done ? <Tag tone="red">Revisar</Tag> : <Tag tone={{ pendiente: 'yellow', pagado: 'green', rechazado: 'red' }[row.status]}>{done ? PAYOUT_STATUS[row.status] : 'Por pagar'}</Tag>}</span></span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Retiros de todas las tiendas. Solo la ve la administración de MaTienda. */
export default function Payouts() {
  const { token, ticks } = useStore();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') || '';
  const page = Number(params.get('page')) || 1;
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState({ data: null, error: '' });
  // step: '' el detalle, o 'pagado' / 'rechazado' al cerrarlo.
  const [open, setOpen] = useState({ row: null, step: '' });
  const [fees, setFees] = useState(false);
  const shut = () => setOpen({ row: null, step: '' });
  useEffect(() => {
    let on = true;
    api(`${BASE}?view=${view}&page=${page}`, { token }).then((data) => { if (on) setState({ data, error: '' }); }, (err) => { if (on) setState({ data: null, error: err.message }); });
    return () => { on = false; };
  }, [page, ticks.billetera, token, turn, view]);
  const { data, error } = state;
  const go = (next) => setParams({ ...(view ? { view } : {}), ...(next > 1 ? { page: String(next) } : {}) }, { replace: true });

  return (
    <div className="mx-auto max-w-[1160px]">
      <div className="mb-4 flex items-center gap-3 md:mb-5">
        <Button to={TIENDA_WALLET} aria-label="Volver a Billetera" className="size-11 shrink-0 !rounded-full !p-0" icon={ArrowLeft} />
        <div className="min-w-0 flex-1"><h1 className="m-0 text-[28px] font-bold leading-tight tracking-[-0.03em] md:text-[34px]">Retiros</h1><p className="m-0 text-[15px] leading-snug text-ti-dim">{data ? data.waiting.n ? `${cash(data.waiting.total)} por pagar a las tiendas` : 'No le debes a ninguna tienda' : 'De todas las tiendas'}</p></div>
        {data ? <Button icon={Percent} className="shrink-0" onClick={() => setFees(true)}>Comisiones</Button> : null}
      </div>
      {data && !data.live ? <div className="mb-3"><Notice tone="warn">Modo de prueba: no transfieras nada. Estos retiros salen de pagos de mentiras.</Notice></div> : null}
      {error ? <Notice>{error}</Notice> : (
        <>
          <div className="mb-3 md:max-w-[340px]"><Tabs segment label="Retiros" value={view} onChange={(value) => setParams(value ? { view: value } : {}, { replace: true })} items={[['', 'Por pagar'], ['listos', 'Cerrados']]} /></div>
          {!data ? <Skeleton /> : data.items.length ? (
            <Card className="overflow-hidden"><PayoutTable rows={data.items} done={Boolean(view)} onOpen={(row) => setOpen({ row, step: '' })} /></Card>
          ) : <Card><Empty art="bag" title={view ? 'Sin retiros cerrados' : 'Todo al día'} text={view ? '' : 'Cuando una tienda pida un retiro, aparece aquí con los datos de su cuenta.'} /></Card>}
          {data && (page > 1 || data.more) ? <nav aria-label="Páginas" className="mt-3 flex items-center justify-between gap-3"><Button size="sm" disabled={page < 2} onClick={() => go(page - 1)}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {page}</span><Button size="sm" disabled={!data.more} onClick={() => go(page + 1)}>Siguiente</Button></nav> : null}
        </>
      )}
      <Presence>{open.row && !open.step ? <PayoutDetail row={open.row} onClose={shut} onClosing={(step) => setOpen((old) => ({ ...old, step }))} /> : null}</Presence>
      <Presence>{open.step ? <CloseForm row={open.row} status={open.step} onClose={shut} onDone={() => setTurn((value) => value + 1)} /> : null}</Presence>
      <Presence>{fees ? <FeesForm data={data} onClose={() => setFees(false)} onDone={() => setTurn((value) => value + 1)} /> : null}</Presence>
    </div>
  );
}
