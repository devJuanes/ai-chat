import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, TriangleAlert } from 'lucide-react';
import { PAYOUT_KINDS, PAYOUT_STATUS } from '../../core/matienda';
import { cashOf } from '../../core/profits';
import { api } from '../../lib/api';
import { TIENDA_WALLET } from '../../lib/matiendaPaths';
import { copyText, when } from './api';
import { Presence } from './stage';
import { useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Empty, Field, IconButton, Modal, Notice, Skeleton, Tabs, Tag } from './ui';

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
        <p className="m-0 text-[16px] leading-snug text-ti-dim">{paid ? <>Confirma solo si ya enviaste <b className="text-ti-ink">{cash(row.amount)}</b> a {row.account_label}. MaTienda no mueve el dinero: le avisa a {row.store_name} que ya salió.</> : <>El dinero vuelve al saldo de {row.store_name}, y le llega el motivo por correo.</>}</p>
        <Field label={paid ? 'Número de comprobante' : 'Motivo'} hint={paid ? 'Opcional. La tienda lo ve.' : undefined} value={note} onChange={(event) => setNote(event.target.value)} maxLength={160} placeholder={paid ? 'Ej: M123456' : 'Ej: el número de cuenta no existe'} autoComplete="off" />
      </form>
    </Modal>
  );
}

/** Retiros de todas las tiendas. Solo la ve la administración de MaTienda. */
export default function Payouts() {
  const { token, ticks } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') || '';
  const page = Number(params.get('page')) || 1;
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState({ data: null, error: '' });
  const [closing, setClosing] = useState(null);
  useEffect(() => {
    let on = true;
    api(`${BASE}?view=${view}&page=${page}`, { token }).then((data) => { if (on) setState({ data, error: '' }); }, (err) => { if (on) setState({ data: null, error: err.message }); });
    return () => { on = false; };
  }, [page, ticks.billetera, token, turn, view]);
  const { data, error } = state;
  const go = (next) => setParams({ ...(view ? { view } : {}), ...(next > 1 ? { page: String(next) } : {}) }, { replace: true });
  const copy = async (value) => toast(await copyText(value) ? 'Copiado' : 'No se pudo copiar');

  return (
    <div className="mx-auto max-w-[1160px]">
      <div className="mb-4 flex items-center gap-3 md:mb-5">
        <Button to={TIENDA_WALLET} aria-label="Volver a Billetera" className="size-11 shrink-0 !rounded-full !p-0" icon={ArrowLeft} />
        <div className="min-w-0"><h1 className="m-0 text-[28px] font-bold leading-tight tracking-[-0.03em] md:text-[34px]">Retiros</h1><p className="m-0 text-[15px] leading-snug text-ti-dim">{data ? data.waiting.n ? `${cash(data.waiting.total)} por pagar a las tiendas` : 'No le debes a ninguna tienda' : 'De todas las tiendas'}</p></div>
      </div>
      {data && !data.live ? <div className="mb-3"><Notice tone="warn">Modo de prueba: no transfieras nada. Estos retiros salen de pagos de mentiras.</Notice></div> : null}
      {error ? <Notice>{error}</Notice> : (
        <>
          <div className="mb-3 md:max-w-[340px]"><Tabs segment label="Retiros" value={view} onChange={(value) => setParams(value ? { view: value } : {}, { replace: true })} items={[['', 'Por pagar'], ['listos', 'Cerrados']]} /></div>
          {!data ? <Skeleton /> : data.items.length ? (
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">{data.items.map((row) => (
              <li key={row.id}><Card className="flex h-full flex-col gap-3 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><b className="block text-[24px] leading-tight tracking-[-0.02em] tabular-nums">{cash(row.amount)}</b><span className="block truncate text-[15px] text-ti-dim">{row.store_name}, {when(row.done_at || row.created_at)}</span></div>{row.status === 'pendiente' ? null : <Tag tone={row.status === 'pagado' ? 'green' : 'red'}>{PAYOUT_STATUS[row.status]}</Tag>}</div>
                {row.short ? <p className="m-0 flex gap-2 rounded-[12px] bg-ti-bad-tint px-3 py-2.5 text-[14px] leading-snug text-ti-bad"><TriangleAlert size={18} aria-hidden="true" className="shrink-0" />Le devolvieron un pago después de pedirlo y su saldo ya no alcanza. Revísalo antes de pagar.</p> : null}
                <dl className="m-0 divide-y divide-ti-line rounded-[16px] bg-ti-soft px-3.5">
                  {[[row.account.bank || PAYOUT_KINDS[row.account.kind]?.name || 'Cuenta', row.account.number, true], ...(row.account.bank ? [['Tipo', PAYOUT_KINDS[row.account.kind]?.name]] : []), ['Titular', row.account.holder], ['Documento', row.account.document, true]].map(([name, value, copies]) => <div key={name} className="flex min-h-11 items-center gap-2"><dt className="shrink-0 text-[14px] text-ti-dim">{name}</dt><dd className="m-0 min-w-0 flex-1 text-right text-[15px] font-semibold [overflow-wrap:anywhere]">{value || 'Sin dato'}</dd>{copies && value ? <IconButton label={`Copiar ${name}`} icon={Copy} size={17} className="-mr-2" onClick={() => copy(value)} /> : null}</div>)}
                </dl>
                {row.note ? <p className="m-0 text-[14px] text-ti-dim [overflow-wrap:anywhere]">{row.status === 'pagado' ? 'Comprobante' : 'Motivo'}: {row.note}</p> : null}
                {row.status === 'pendiente' ? <div className="mt-auto grid grid-cols-2 gap-2"><Button onClick={() => setClosing([row, 'rechazado'])}>Rechazar</Button><Button variant="primary" onClick={() => setClosing([row, 'pagado'])}>Ya lo pagué</Button></div> : null}
              </Card></li>
            ))}</ul>
          ) : <Card><Empty art="bag" title={view ? 'Sin retiros cerrados' : 'Todo al día'} text={view ? '' : 'Cuando una tienda pida un retiro, aparece aquí con los datos de su cuenta.'} /></Card>}
          {data && (page > 1 || data.more) ? <nav aria-label="Páginas" className="mt-3 flex items-center justify-between gap-3"><Button size="sm" disabled={page < 2} onClick={() => go(page - 1)}>Anterior</Button><span className="text-[15px] text-ti-dim">Página {page}</span><Button size="sm" disabled={!data.more} onClick={() => go(page + 1)}>Siguiente</Button></nav> : null}
        </>
      )}
      <Presence>{closing ? <CloseForm row={closing[0]} status={closing[1]} onClose={() => setClosing(null)} onDone={() => setTurn((value) => value + 1)} /> : null}</Presence>
    </div>
  );
}
