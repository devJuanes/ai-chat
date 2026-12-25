import { useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from './store';
import { useAction } from './toast';
import { Button, Field, IconButton, Modal } from './ui';

export default function Categories({ list, onChange, onClose }) {
  const { call } = useStore();
  const [run, busy] = useAction();
  const [name, setName] = useState('');
  const [edit, setEdit] = useState(null);

  const add = async (event) => {
    event.preventDefault();
    if (await run(() => call('/categories', { method: 'POST', body: { name } }))) { setName(''); onChange(); }
  };
  const save = async (event) => {
    event.preventDefault();
    if (await run(() => call(`/categories/${edit.id}`, { method: 'PATCH', body: { name: edit.name } }))) { setEdit(null); onChange(); }
  };
  const remove = async (item) => { if (await run(() => call(`/categories/${item.id}`, { method: 'DELETE' }), { done: 'Categoría eliminada. Sus productos siguen en tu tienda.' })) onChange(); };

  return (
    <Modal title="Categorías" onClose={onClose}>
      <form onSubmit={add} className="flex items-end gap-2"><Field className="flex-1" label="Nueva categoría" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ej: Camisetas" maxLength={40} /><Button type="submit" variant="dark" icon={Plus} busy={Boolean(busy)} disabled={name.trim().length < 2}>Agregar</Button></form>
      <ul className="m-0 mt-5 list-none p-0">
        {list.map((item) => (
          <li key={item.id} className="flex min-h-14 items-center gap-1 border-t border-ti-line">
            {edit?.id === item.id ? (
              <form onSubmit={save} className="flex flex-1 items-center gap-1 py-1.5"><Field className="flex-1" aria-label="Nombre de la categoría" value={edit.name} onChange={(event) => setEdit({ ...edit, name: event.target.value })} maxLength={40} autoFocus /><IconButton type="submit" label="Guardar" icon={Check} /></form>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{item.name} <span className="font-medium text-ti-dim">({item.products})</span></span>
                <IconButton label={`Cambiar nombre de ${item.name}`} icon={Pencil} onClick={() => setEdit(item)} /><IconButton label={`Eliminar ${item.name}`} icon={Trash2} onClick={() => remove(item)} />
              </>
            )}
          </li>
        ))}
      </ul>
      {list.length ? null : <p className="m-0 mt-4 text-[15px] text-ti-dim">Las categorías ayudan a la gente a encontrar rápido lo que busca.</p>}
    </Modal>
  );
}
