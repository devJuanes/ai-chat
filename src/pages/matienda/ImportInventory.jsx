import { useState } from 'react';
import { ArrowRight, Download, FileSpreadsheet, LoaderCircle, PackagePlus, PencilLine, TriangleAlert } from 'lucide-react';
import { money } from '../../core/matienda';
import { planSheet } from '../../core/inventorySheet';
import { useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Modal, Notice, Photo, Tag, Tile, Toggle } from './ui';

const plural = (n, one, many) => `${n.toLocaleString('es-CO')} ${n === 1 ? one : many}`;

function Drop({ busy, onFile }) {
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => { event.preventDefault(); setOver(false); if (event.dataTransfer.files[0]) onFile(event.dataTransfer.files[0]); }}
      className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[18px] border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:border-ti-ink ${over ? 'border-ti-accent bg-ti-tint' : 'border-[#d3d3da] bg-ti-soft hover:border-ti-ink'}`}
    >
      {busy ? <LoaderCircle size={30} className="mb-1 animate-spin" aria-hidden="true" /> : <FileSpreadsheet size={30} strokeWidth={1.8} className="mb-1 text-[#1a8f47]" aria-hidden="true" />}
      <b className="text-[17px]">{busy ? 'Leyendo…' : 'Elegir el archivo'}</b>
      <span className="text-[14px] leading-snug text-ti-dim"><span className="max-md:hidden">O arrástralo aquí. </span>Excel (.xlsx) o CSV</span>
      <input type="file" accept=".xlsx,.csv" disabled={busy} className="sr-only" onChange={(event) => { const [file] = event.target.files; event.target.value = ''; if (file) onFile(file); }} />
    </label>
  );
}

function Group({ icon, tone, title, text, count, children }) {
  return (
    <section className="mt-5 first:mt-0">
      <h3 className="m-0 flex items-center gap-2.5 text-[17px] font-bold"><Tile icon={icon} tone={tone} size="sm" />{title}<span className="font-medium text-ti-dim tabular-nums">{count}</span></h3>
      {text ? <p className="m-0 mt-1.5 text-[14px] leading-snug text-ti-dim">{text}</p> : null}
      <ul className="m-0 mt-1.5 list-none p-0">{children}</ul>
    </section>
  );
}
const LINE = 'flex items-center gap-3 border-t border-ti-line py-2.5 first:border-0';

/** Subir inventario desde Excel: se elige el archivo, se ve qué va a cambiar y solo entonces se guarda. */
export function ImportInventory({ items, all, onClose, onDone }) {
  const { store, call, can } = useStore();
  const toast = useToast();
  const [run, busy] = useAction();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [publish, setPublish] = useState(false);
  const cash = (value) => money(value, store.currency);
  const get = () => run(async () => (await import('./inventoryFile')).downloadInventory(items, store), { key: 'get' });
  const read = async (file) => {
    setError('');
    const rows = await run(async () => (await import('./inventoryFile')).readFile(file).catch((err) => { setError(err.message); return false; }), { key: 'read' });
    if (!rows) return;
    const next = planSheet(rows, all, store.currency);
    if (next.error) { setError(next.error); return; }
    setPlan({ ...next, file: file.name });
  };
  const mine = can('productos');
  const created = plan && mine ? plan.created : [];
  const n = plan ? plan.changes.length + created.length : 0;
  const save = async () => {
    const result = await run(() => call('/inventory/import', { method: 'POST', body: { changes: plan.changes.map(({ id, variant_id: variantId, delta, fields }) => ({ id, variant_id: variantId, delta, fields })), created, publish } }), { key: 'save' });
    if (!result) return;
    onDone();
    toast(result.skipped.length ? `Guardado. Quedaron sin cambiar: ${result.skipped.slice(0, 3).join(', ')}${result.skipped.length > 3 ? ' y otros' : ''}.` : [result.updated ? plural(result.updated, 'producto actualizado', 'productos actualizados') : '', result.created ? plural(result.created, 'producto creado', 'productos creados') : ''].filter(Boolean).join(' y '), result.skipped.length ? 'bad' : undefined);
    onClose();
  };

  if (!plan) {
    return (
      <Modal title="Subir inventario" onClose={onClose}>
        <ol className="m-0 grid list-none gap-3 p-0">
          <li className="flex items-center gap-3 rounded-[18px] bg-ti-soft p-3.5 max-[359px]:flex-col max-[359px]:items-stretch">
            <span className="min-w-0 flex-1"><b className="block text-[16px]">{items.length ? '1. Descarga tu Excel' : '1. Descarga la plantilla'}</b><span className="mt-0.5 block text-[14px] leading-snug text-ti-dim">{items.length ? 'Escribe en "Entran" lo que llegó, corrige lo que quieras y agrega productos al final.' : 'Escribe un producto en cada fila: nombre, unidades y precio.'}</span></span>
            <Button icon={Download} busy={busy === 'get'} onClick={get} className="shrink-0">Descargar</Button>
          </li>
          <li><b className="mb-2 ml-3.5 block text-[16px]">2. Súbelo cuando esté listo</b><Drop busy={busy === 'read'} onFile={read} /></li>
        </ol>
        {error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}
        <p className="m-0 mt-3 text-[14px] leading-snug text-ti-dim">También sirve un Excel tuyo si tiene un encabezado con Producto y Unidades. Antes de guardar te mostramos qué va a cambiar.</p>
      </Modal>
    );
  }
  return (
    <Modal wide title="Revisa los cambios" onClose={onClose} footer={(
      <div className="flex gap-2 md:justify-end">
        <Button disabled={busy === 'save'} className="whitespace-nowrap max-md:flex-1 max-[359px]:!px-2" onClick={() => setPlan(null)}>Otro archivo</Button>
        <Button variant="primary" busy={busy === 'save'} disabled={!n} className="whitespace-nowrap max-md:flex-1 max-[359px]:!px-2" onClick={save}>{n ? `Guardar ${plural(n, 'cambio', 'cambios')}` : 'Sin cambios'}</Button>
      </div>
    )}>
      <p className="m-0 mb-4 truncate text-[14px] text-ti-dim">{plan.file}{plan.same ? `, ${plural(plan.same, 'fila queda igual', 'filas quedan iguales')}` : ''}</p>
      {!n && !plan.problems.length ? <Notice tone="info">Este archivo tiene lo mismo que ya está en tu inventario.</Notice> : null}
      {plan.problems.length ? (
        <Group icon={TriangleAlert} tone="red" title="Por corregir" count={plan.problems.length} text="Estas filas no se guardan. Puedes seguir con las demás, o corregirlas en el archivo y subirlo otra vez.">
          {plan.problems.map((item) => <li key={item.row} className={`${LINE} !items-start`}><span className="w-14 shrink-0 text-[14px] text-ti-dim">Fila {item.row}</span><span className="min-w-0 flex-1"><b className="block text-[15px] leading-snug">{item.name}</b><span className="block text-[14px] leading-snug text-ti-bad">{item.text}</span></span></li>)}
        </Group>
      ) : null}
      {plan.changes.length ? (
        <Group icon={PencilLine} tone="orange" title="Cambian" count={plan.changes.length}>
          {plan.changes.map((item) => (
            <li key={item.id + item.variant_id} className={LINE}>
              <Photo src={item.image} name={item.name} fit="cover" className="size-11 shrink-0 rounded-[12px]" />
              <span className="min-w-0 flex-1"><b className="line-clamp-2 text-[15px] leading-snug">{item.name}</b>{item.notes.length ? <span className="block text-[14px] leading-snug text-ti-dim">{item.notes.join(', ')}</span> : null}</span>
              {item.delta ? <span className="flex shrink-0 items-center gap-1.5 text-[15px] tabular-nums"><Tag tone={item.delta > 0 ? 'green' : 'red'}>{item.delta > 0 ? '+' : ''}{item.delta.toLocaleString('es-CO')}</Tag><span className="flex items-center gap-1 max-sm:hidden"><span className="text-ti-dim">{item.from}</span><ArrowRight size={14} aria-label="pasa a" className="text-ti-dim" /></span><b className="min-w-7 text-right">{(item.from + item.delta).toLocaleString('es-CO')}</b></span> : null}
            </li>
          ))}
        </Group>
      ) : null}
      {plan.created.length && !mine ? <div className="mt-4"><Notice>{`El archivo trae ${plural(plan.created.length, 'producto nuevo', 'productos nuevos')}. Para crearlos necesitas el permiso de Productos.`}</Notice></div> : null}
      {created.length ? (
        <Group icon={PackagePlus} tone="green" title="Nuevos" count={created.length}>
          <li className="rounded-[16px] bg-ti-soft px-3.5"><Toggle label="Publicarlos de una vez" text="Si no, quedan en borrador para que les pongas la foto. Los que no tienen precio siempre quedan en borrador." checked={publish} onChange={setPublish} /></li>
          {created.map((item) => (
            <li key={item.name} className={`${LINE} [&:nth-child(2)]:border-0`}>
              <Photo name={item.name} className="size-11 shrink-0 rounded-[12px] bg-ti-soft" />
              <span className="min-w-0 flex-1"><b className="line-clamp-2 text-[15px] leading-snug">{item.name}</b><span className="block text-[14px] leading-snug text-ti-dim">{[item.price ? cash(item.price) : 'Sin precio', item.variants.length ? item.variants.map((one) => [one.color, one.size].filter(Boolean).join(' ')).join(', ') : ''].filter(Boolean).join(', ')}</span></span>
              <span className="shrink-0 text-[15px] tabular-nums"><b>{(item.variants.length ? item.variants.reduce((sum, one) => sum + one.stock, 0) : item.stock).toLocaleString('es-CO')}</b> <span className="text-ti-dim">und.</span></span>
            </li>
          ))}
        </Group>
      ) : null}
    </Modal>
  );
}
