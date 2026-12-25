import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, ChevronRight, Copy, Ellipsis, Mail, Package, Pencil, Send, ShoppingBag, Trash2, UserPlus, UsersRound, X } from 'lucide-react';
import { ALL_PERMISSIONS, PERMISSIONS, ROLES } from '../../core/matienda';
import { TIENDA_ACTIVITY } from '../../lib/matiendaPaths';
import { ActivityRow } from './Activity';
import { copyText, when } from './api';
import { Presence } from './stage';
import { useLoad, useStore } from './store';
import { useAction, useToast } from './toast';
import { Avatar, Button, Card, Confirm, Empty, Field, IconButton, Menu, MenuItem, MenuLine, Modal, Notice, PageTitle, Quick, Skeleton, Tag, Tile } from './ui';

const DAY = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long' });

/** Lo que puede hacer, en etiquetas cortas. */
const Chips = ({ list }) => (list.length === ALL_PERMISSIONS.length ? <Tag tone="green">Todos los permisos</Tag> : list.map((id) => <Tag key={id}>{PERMISSIONS[id].name}</Tag>));

function PersonForm({ person, start, onClose, onSaved }) {
  const { call, can } = useStore();
  const [run, busy] = useAction();
  const [email, setEmail] = useState(start?.email || '');
  const [role, setRole] = useState((person || start)?.role_name || '');
  const [list, setList] = useState((person || start)?.permissions || []);
  const [invited, setInvited] = useState(null);
  const toast = useToast();
  const toggle = (id) => setList((old) => (old.includes(id) ? old.filter((item) => item !== id) : [...old, id]));

  async function save(event) {
    event.preventDefault();
    const body = { email, role_name: role, permissions: list };
    const next = await run(() => call(person ? `/members/${person.id}` : '/invites', { method: person ? 'PATCH' : 'POST', body }), { done: person ? 'Permisos actualizados' : '' });
    if (!next) return;
    onSaved(next);
    if (person) onClose();
    else setInvited(next);
  }

  if (invited) {
    const link = window.location.origin + invited.path;
    return (
      <Modal title="Invitación lista" onClose={onClose} footer={<Button variant="dark" className="w-full" onClick={onClose}>Listo</Button>}>
        <Notice tone={invited.sent ? 'ok' : 'warn'}>{invited.sent ? `Enviamos la invitación a ${email.trim()}.` : 'La invitación quedó creada, pero el correo no salió. Mándale tú el enlace.'}</Notice>
        <p className="m-0 mb-2 mt-4 text-[16px]">También puedes mandarle este enlace por WhatsApp. Solo sirve con ese correo y dura 7 días.</p>
        <div className="flex gap-2"><input readOnly aria-label="Enlace de invitación" value={link} onFocus={(event) => event.target.select()} className="h-11 min-w-0 flex-1 rounded-[12px] border border-ti-line bg-ti-soft px-3 text-[15px]" /><Button icon={Copy} onClick={async () => toast(await copyText(link) ? 'Enlace copiado' : 'No se pudo copiar', 'ok')}>Copiar</Button></div>
      </Modal>
    );
  }
  return (
    <Modal wide title={person ? `Permisos de ${person.name || person.email}` : 'Invitar a tu equipo'} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Cancelar</Button><Button type="submit" form="persona" variant="primary" busy={Boolean(busy)} disabled={!list.length}>{person ? 'Guardar' : 'Enviar invitación'}</Button></div>}>
      <form id="persona" onSubmit={save} className="flex flex-col gap-5">
        {person ? null : <Field label="Correo de la persona" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ana@correo.com" hint="Entra con este correo. Si no tiene cuenta, la crea gratis." required />}
        <div>
          <p className="m-0 mb-2 text-[15px] font-semibold">Empieza con un rol</p>
          <div className="flex flex-wrap gap-2">{Object.values(ROLES).filter((item) => item.permissions.every(can)).map((item) => <Button key={item.name} size="sm" variant={role === item.name ? 'dark' : 'plain'} aria-pressed={role === item.name} onClick={() => { setRole(item.name); setList(item.permissions); }}>{item.name}</Button>)}</div>
        </div>
        <Field label="Nombre del rol" value={role} onChange={(event) => setRole(event.target.value)} placeholder="Ej: Fotografía" maxLength={40} />
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 p-0 text-[15px] font-semibold">Qué puede hacer</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(PERMISSIONS).map(([id, item]) => (
              <label key={id} className={`ti-press flex items-start gap-3 rounded-[16px] border-2 p-3 ${can(id) ? 'cursor-pointer' : 'opacity-50'} ${list.includes(id) ? 'border-ti-accent bg-ti-tint' : 'border-ti-line'}`}>
                <input type="checkbox" checked={list.includes(id)} disabled={!can(id)} onChange={() => toggle(id)} className="mt-0.5 size-5 shrink-0 accent-ti-accent" />
                <span><span className="block text-[16px] font-semibold leading-snug">{item.name}</span><span className="block text-[14px] leading-snug text-ti-dim">{item.text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

/** Lo último que hizo el equipo. El historial completo tiene su propia vista. */
function Latest() {
  const { data, error } = useLoad('/activity?limit=5', ['equipo']);
  return (
    <Card className="ti-rise overflow-hidden">
      <h2 className="m-0 px-4 pb-2 pt-4 text-[19px] font-bold tracking-[-0.02em] md:px-5">Últimos cambios</h2>
      {!data ? (error ? <div className="p-4"><Notice>{error}</Notice></div> : <Skeleton count={5} />) : !data.items.length ? <Empty art="box" title="Sin actividad todavía" text="Cada cambio de productos, pedidos o ajustes queda aquí con la persona y la hora." /> : (
        <>
          <ul className="m-0 list-none px-1 pb-1 md:px-2">{data.items.map((row) => <ActivityRow key={row.id} row={row} />)}</ul>
          {data.more ? <Link to={TIENDA_ACTIVITY} className="flex min-h-13 items-center justify-center gap-1.5 border-t border-ti-line text-[15px] font-semibold text-ti-ink no-underline transition-colors hover:bg-ti-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">Ver toda la actividad<ChevronRight size={18} aria-hidden="true" /></Link> : null}
        </>
      )}
    </Card>
  );
}

export default function Team() {
  const { call } = useStore();
  const { data, error, setData } = useLoad('/team', ['equipo']);
  const [run, busy] = useAction();
  const [form, setForm] = useState(null);
  const [leaving, setLeaving] = useState(null);
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const drop = async (path, done) => { const next = await run(() => call(path, { method: 'DELETE' }), { done }); if (next) { setData(next); setLeaving(null); } };
  const again = async (row) => { const next = await run(() => call('/invites', { method: 'POST', body: { email: row.email, role_name: row.role_name, permissions: row.permissions } }), { key: row.id, done: `Enviamos otra invitación a ${row.email}` }); if (next) setData(next); };

  return (
    <div className="mx-auto max-w-[1160px]">
      <PageTitle title="Equipo" text="Quién te ayuda, qué puede hacer y qué ha hecho."><Button short variant="primary" icon={UserPlus} onClick={() => setForm({})}>Invitar</Button></PageTitle>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          {data.members.map((row, index) => (
            <Card key={row.id} style={{ '--i': index }} className="ti-rise p-4">
              <div className="flex items-start gap-3">
                <span className="relative shrink-0"><Avatar name={row.name || row.email} size="size-13 text-[19px]" />{row.online ? <span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-[3px] border-white bg-[#1fae54]" /> : null}</span>
                <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-x-2 text-[17px] font-bold leading-snug">{row.name || row.email}{row.owner || row.role_name ? <Tag tone={row.owner ? 'orange' : 'blue'}>{row.owner ? 'Dueño' : row.role_name}</Tag> : null}</span><span className="block truncate text-[14px] text-ti-dim">{row.email}</span><span className="block text-[14px] text-ti-dim">{row.online ? <b className="text-ti-ok">En línea</b> : row.last_seen ? `Visto ${when(row.last_seen)}` : 'Sin entrar'}, {row.week === 1 ? '1 acción' : `${row.week} acciones`} esta semana</span></span>
                {row.owner ? null : <Menu title={row.name || row.email} className="w-56" trigger={(props) => <IconButton {...props} label={`Opciones de ${row.name || row.email}`} icon={Ellipsis} className="-mr-1.5 -mt-1.5" />}><MenuItem icon={Pencil} tone="orange" onClick={() => setForm(row)}>Cambiar permisos</MenuItem><MenuLine /><MenuItem icon={Trash2} danger onClick={() => setLeaving(row)}>Quitar del equipo</MenuItem></Menu>}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5"><Chips list={row.permissions} /></div>
            </Card>
          ))}
          {data.invites.length ? <h2 className="m-0 mt-2 px-1 text-[17px] font-bold">Invitaciones por aceptar</h2> : null}
          {data.invites.map((row) => (
            <div key={row.id} className="rounded-[20px] border-2 border-dashed border-[#d3d3da] p-4">
              <div className="flex items-center gap-3"><Tile icon={Mail} tone={row.expired ? 'gray' : 'orange'} /><span className="min-w-0 flex-1"><b className="block truncate text-[16px]">{row.email}</b><span className="block text-[14px] text-ti-dim">{row.expired ? 'La invitación venció' : `Vence el ${DAY.format(new Date(row.expires_at))}`}</span></span></div>
              <div className="mt-3 flex flex-wrap gap-1.5"><Chips list={row.permissions} /></div>
              <div className="mt-3 grid grid-cols-2 gap-2"><Button size="sm" icon={Send} busy={busy === row.id} disabled={Boolean(busy)} onClick={() => again(row)}>Reenviar</Button><Button size="sm" icon={X} disabled={Boolean(busy)} onClick={() => drop(`/invites/${row.id}`, 'Invitación cancelada')}>Cancelar</Button></div>
            </div>
          ))}
          {data.members.length === 1 && !data.invites.length ? (
            <Card className="p-5"><h2 className="m-0 text-[19px] font-bold tracking-[-0.02em]">Suma a alguien</h2><p className="m-0 mt-1 text-[15px] text-ti-dim">Elige para qué lo necesitas. Le llega un correo y solo puede entrar con ese correo.</p><div className="mt-4 grid grid-cols-2 gap-2">{[['catalogo', 'Subir productos', Package, 'orange'], ['bodega', 'Manejar bodega', Boxes, 'blue'], ['ventas', 'Atender pedidos', ShoppingBag, 'green'], ['admin', 'Administrar todo', UsersRound, 'violet']].map(([id, name, icon, tone]) => <Quick key={id} icon={icon} tone={tone} onClick={() => setForm({ start: { role_name: ROLES[id].name, permissions: ROLES[id].permissions } })}>{name}</Quick>)}</div></Card>
          ) : null}
        </div>
        <Latest />
      </div>
      <Presence>{form ? <PersonForm person={form.id ? form : null} start={form.start} onSaved={setData} onClose={() => setForm(null)} /> : null}</Presence>
      <Presence>{leaving ? <Confirm title="Quitar del equipo" text={`${leaving.name || leaving.email} deja de ver esta tienda de inmediato. Lo que hizo sigue en la actividad.`} action="Quitar" busy={Boolean(busy)} onClose={() => setLeaving(null)} onConfirm={() => drop(`/members/${leaving.id}`, 'Ya no está en tu equipo')} /> : null}</Presence>
    </div>
  );
}
