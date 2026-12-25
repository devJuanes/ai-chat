import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronRight, Copy, Eye, ExternalLink, MessageSquare, Package, Plus, QrCode, ShoppingBag, Wallet } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { TIENDA_MESSAGES, TIENDA_ORDERS, TIENDA_PRODUCTS, TIENDA_SETTINGS, TIENDA_SHARE, TIENDA_STOCK } from '../../lib/matiendaPaths';
import { ORDER_STATUS, inkOn, money, storePath, whatsappUrl } from '../../core/matienda';
import { useLoad, useStore } from './store';
import { useToast } from './toast';
import { Avatar, Button, Card, Notice, PageTitle, Photo, Skeleton, Stars, Tag, Tile } from './ui';
import { copyText, when } from './api';

const LONG = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dateOf = (day) => new Date(`${day}T12:00:00Z`);
const plural = (n, one, many) => `${n.toLocaleString('es-CO')} ${n === 1 ? one : many}`;
const linkOf = (store) => window.location.origin + storePath(store.slug);
const H2 = 'm-0 text-[19px] font-semibold tracking-[-0.01em]';

/** Tarjeta con el color de la tienda: su enlace siempre a la mano. */
function StoreCard({ store, className }) {
  const toast = useToast();
  const link = linkOf(store);
  const round = 'ti-press inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[15px] bg-white text-[16px] font-semibold text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current';
  return (
    <section aria-label="Tu enlace" style={{ background: store.color, color: inkOn(store.color) }} className={`ti-rise relative overflow-hidden rounded-[24px] p-5 ${className}`}>
      <span aria-hidden="true" className="absolute -right-14 -top-24 size-60 rounded-full bg-white/12" /><span aria-hidden="true" className="absolute -bottom-32 right-20 size-56 rounded-full bg-white/10" />
      <div className="relative flex items-center gap-3.5">
        {store.logo ? <Photo src={store.logo} fit="cover" className="size-14 shrink-0 rounded-[17px] bg-white" /> : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-[17px] bg-white text-[26px] font-bold text-ti-ink">{store.name[0].toUpperCase()}</span>}
        <div className="min-w-0 flex-1"><p className="m-0 truncate text-[21px] font-bold leading-tight tracking-[-0.02em]">{store.name}</p><p className="m-0 mt-0.5 truncate text-[15px] font-medium">{link.replace(/^https?:\/\//, '')}</p></div>
      </div>
      <div className="relative mt-4 flex gap-2">
        <button type="button" onClick={async () => toast(await copyText(link) ? 'Enlace copiado' : 'No se pudo copiar')} className={`${round} min-w-0 flex-1 px-3`}><Copy size={18} aria-hidden="true" className="max-[359px]:hidden" /><span className="whitespace-nowrap">Copiar enlace</span></button>
        <Link to={TIENDA_SHARE} aria-label="Ver el QR" title="Ver el QR" className={`${round} w-12 shrink-0`}><QrCode size={20} aria-hidden="true" /></Link>
        <a href={storePath(store.slug)} target="_blank" rel="noreferrer" aria-label="Ver mi tienda" title="Ver mi tienda" className={`${round} w-12 shrink-0`}><ExternalLink size={20} aria-hidden="true" /></a>
      </div>
    </section>
  );
}

const METRICS = {
  visits: { name: 'Visitas', icon: Eye, tone: 'blue', bar: '#2b7bff', none: 'Aún no hay visitas', hint: 'Comparte tu enlace y mira aquí cuánta gente entra.' },
  total: { name: 'Ventas', icon: Wallet, tone: 'green', bar: '#1fae54', none: 'Aún no hay ventas', hint: 'Cuando vendas, aquí ves cuánto entra cada día.' },
  orders: { name: 'Pedidos', icon: ShoppingBag, tone: 'orange', bar: '#ff6a13', none: 'Aún no hay pedidos', hint: 'Los pedidos y cotizaciones de tus clientes se cuentan aquí.' },
};

/** Cambio frente a los 14 días anteriores. Sin nada con qué comparar, no se inventa un porcentaje. */
function Trend({ now, before, today }) {
  if (!before) return <span className="block truncate text-[13px] text-ti-dim">{today} hoy</span>;
  const change = Math.round(((now - before) / before) * 100);
  const Icon = change < 0 ? ArrowDownRight : ArrowUpRight;
  return <span className={`flex items-center gap-0.5 whitespace-nowrap text-[13px] font-semibold ${change > 0 ? 'text-ti-ok' : change < 0 ? 'text-ti-bad' : 'text-ti-dim'}`}>{change ? <Icon size={15} aria-hidden="true" /> : null}{change ? `${change > 0 ? '+' : '−'}${Math.abs(change).toLocaleString('es-CO')} %` : 'Igual'}<span className="sr-only"> frente a los 14 días anteriores</span></span>;
}

/** Las cifras son pestañas: al tocar una, el gráfico de abajo muestra esa. */
function Activity({ data, currency, className }) {
  const { days, now, before } = data;
  const keys = Object.keys(METRICS).filter((key) => key in now);
  const [key, setKey] = useState(now.total ? 'total' : 'visits');
  const [at, setAt] = useState(null);
  const [table, setTable] = useState(false);
  const metric = METRICS[key];
  const top = Math.max(...days.map((day) => day[key]), 1);
  const say = (id, value) => (id === 'total' ? money(value, currency) : id === 'visits' ? plural(value, 'visita', 'visitas') : plural(value, 'pedido', 'pedidos'));
  const shown = days[at ?? days.length - 1];
  return (
    <Card aria-label="Tu actividad" className={`ti-rise overflow-hidden ${className}`}>
      <div role="group" aria-label="Qué ver en el gráfico" className="flex border-b border-ti-line">
        {keys.map((id) => {
          const { name, icon, tone, bar } = METRICS[id];
          const value = id === 'total' ? money(now[id], currency) : now[id].toLocaleString('es-CO');
          return (
            <button key={id} type="button" aria-pressed={key === id} onClick={() => { setKey(id); setAt(null); }} className={`relative flex min-w-0 cursor-pointer flex-col items-stretch justify-start border-l border-ti-line px-3 pb-4 pt-3.5 text-left transition-colors duration-200 first:border-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink sm:px-5 sm:pt-4 ${id === 'total' ? 'flex-[1.35]' : 'flex-1'} ${key === id ? '' : 'bg-ti-soft hover:bg-ti-card'}`}>
              <span className="flex items-center gap-2.5"><span className="max-sm:hidden"><Tile icon={icon} tone={tone} size="sm" /></span><span className={`truncate text-[15px] font-semibold sm:text-[16px] ${key === id ? '' : 'text-ti-dim'}`}>{name}</span></span>
              <span className={`mb-1.5 mt-2 block truncate font-bold leading-none tracking-[-0.03em] sm:mt-3 ${value.length > 10 ? 'text-[17px] sm:text-[26px]' : value.length > 7 ? 'text-[20px] sm:text-[32px]' : 'text-[25px] sm:text-[32px]'}`}>{value}</span>
              <Trend now={now[id]} before={before[id]} today={id === 'total' ? money(days.at(-1).total, currency) : days.at(-1)[id].toLocaleString('es-CO')} />
              <span aria-hidden="true" style={{ background: bar }} className={`absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-300 ${key === id ? '' : 'scale-x-0'}`} />
            </button>
          );
        })}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <p className="m-0 text-[16px] text-ti-dim" aria-live="polite">{at === null ? 'Hoy' : LONG.format(dateOf(shown.day))}: <b className="text-ti-ink">{say(key, shown[key])}</b></p>
          <Button size="sm" onClick={() => setTable((value) => !value)}>{table ? 'Ver gráfico' : 'Ver tabla'}</Button>
        </div>
        {table ? (
          <table className="mt-3 w-full border-collapse text-[15px]">
            <thead><tr className="text-left text-ti-dim"><th className="py-1.5 font-medium">Día</th>{keys.map((id) => <th key={id} className="py-1.5 text-right font-medium">{METRICS[id].name}</th>)}</tr></thead>
            <tbody>{days.toReversed().map((day) => <tr key={day.day} className="border-t border-ti-line"><td className="py-1.5">{LONG.format(dateOf(day.day))}</td>{keys.map((id) => <td key={id} className="py-1.5 text-right tabular-nums">{id === 'total' ? money(day[id], currency) : day[id].toLocaleString('es-CO')}</td>)}</tr>)}</tbody>
          </table>
        ) : (
          <div className="relative mt-3" onPointerLeave={() => setAt(null)}>
            <div className="relative flex h-44 items-stretch border-b border-[#cfcdc8] sm:h-56">
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-ti-line" />
              {days.map((day, index) => (
                <button key={day.day} type="button" aria-label={`${LONG.format(dateOf(day.day))}: ${say(key, day[key])}`} onPointerEnter={() => setAt(index)} onFocus={() => setAt(index)} onBlur={() => setAt(null)} onClick={() => setAt(index)} className="relative flex min-w-0 flex-1 cursor-default items-end justify-center rounded-t-md hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">
                  <span key={key} style={{ height: day[key] ? `${Math.max(4, (day[key] / top) * 100)}%` : '4px', background: day[key] ? metric.bar : '#dcdce2', '--i': index }} className={`ti-bar w-[58%] max-w-7 rounded-t-[4px] transition-opacity duration-200 ${at !== null && at !== index ? 'opacity-45' : ''}`} />
                </button>
              ))}
            </div>
            {now[key] ? null : (
              <div className="pointer-events-none absolute inset-x-0 top-0 grid h-40 place-items-center text-center sm:h-52"><div className="ti-rise max-w-[34ch] bg-ti-card px-3 py-2"><p className="m-0 text-[17px] font-semibold">{metric.none}</p><p className="m-0 mt-1 text-[15px] leading-snug text-ti-dim">{metric.hint}</p></div></div>
            )}
            <div className="mt-2 flex justify-between text-[13px] text-ti-dim"><span>{SHORT.format(dateOf(days[0].day))}</span><span>{SHORT.format(dateOf(days[7].day))}</span><span>Hoy</span></div>
          </div>
        )}
      </div>
    </Card>
  );
}

/** Lo que espera una respuesta. En cero también se muestra: así se sabe que todo está al día. */
function Todo({ rows, className }) {
  const left = rows.filter((row) => row.n).length;
  return (
    <Card className={`ti-rise flex flex-col p-5 pb-2.5 ${className}`}>
      <div className="flex items-center justify-between gap-3"><h2 className={H2}>Por atender</h2>{left ? null : <Tag tone="green"><Check size={14} strokeWidth={3} aria-hidden="true" />Al día</Tag>}</div>
      <ul className="m-0 mt-1.5 flex flex-1 list-none flex-col p-0">
        {rows.map((row) => (
          <li key={row.name} className="flex-1 border-t border-ti-line first:border-0"><Link to={row.to} className="flex h-full min-h-14 items-center gap-3 py-2 text-ti-ink no-underline hover:text-ti-hot">
            <Tile icon={row.icon} tone={row.tone} size="sm" />
            <span className={`min-w-0 flex-1 text-[16px] ${row.n ? 'font-semibold' : 'text-ti-dim'}`}>{row.name}</span>
            <span className={`text-[17px] font-bold tabular-nums ${row.n ? '' : 'text-ti-dim'}`}>{row.n}</span><ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ti-dim" />
          </Link></li>
        ))}
      </ul>
    </Card>
  );
}

function Recent({ rows, store, className }) {
  const first = <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-[#ffe6d5] text-[#ad3a00]"><ShoppingBag size={26} /></span>;
  return (
    <Card className={`ti-rise p-5 ${className}`}>
      <div className="flex min-h-10 items-center justify-between"><h2 className={H2}>Pedidos recientes</h2>{rows.length ? <Button to={TIENDA_ORDERS} size="sm" variant="ghost" className="shrink-0 whitespace-nowrap max-sm:!px-1" iconEnd={ArrowRight}>Ver todos</Button> : null}</div>
      {rows.length ? (
        <ul className="m-0 mt-2 list-none p-0">
          <li aria-hidden="true" className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_110px_110px] gap-3 rounded-[10px] bg-ti-soft px-3 py-2 text-[14px] font-semibold text-ti-dim sm:grid"><span>Cliente</span><span>Estado</span><span>Llegó</span><span className="text-right">Total</span></li>
          {rows.map((row, index) => (
            <li key={row.id} className={`ti-rise border-t border-ti-line first:border-0 sm:[&:nth-child(2)]:border-0 ${index > 2 ? 'max-sm:hidden' : ''}`}><Link to={`${TIENDA_ORDERS}/${row.id}`} className="grid min-h-15 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[12px] py-2 text-ti-ink no-underline transition-colors hover:bg-ti-soft sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_110px_110px] sm:px-3">
              <span className="flex min-w-0 items-center gap-3"><Avatar name={row.customer_name} size="size-10 text-[16px]" /><span className="min-w-0"><b className="block truncate text-[16px] leading-tight">{row.customer_name}</b><span className="block truncate text-[14px] text-ti-dim">#{row.number}<span className="sm:hidden">, {when(row.created_at)}</span></span></span></span>
              <span className="max-sm:hidden"><Tag tone={ORDER_STATUS[row.status].tone}>{ORDER_STATUS[row.status].name}</Tag></span>
              <span className="text-[15px] text-ti-dim max-sm:hidden">{when(row.created_at)}</span>
              <span className="text-right text-[16px] font-bold tabular-nums">{money(row.total, row.currency)}<Tag tone={ORDER_STATUS[row.status].tone} className="!flex w-fit ml-auto mt-0.5 sm:!hidden">{ORDER_STATUS[row.status].name}</Tag></span>
            </Link></li>
          ))}
        </ul>
      ) : store.mode === 'catalogo' ? (
        <div className="mt-2 flex flex-wrap items-center gap-4">{first}
          <div className="min-w-0 flex-1 basis-60"><p className="m-0 text-[16px] font-semibold">Tu tienda es solo catálogo</p><p className="m-0 mt-0.5 text-[15px] leading-snug text-ti-dim">La gente te escribe por WhatsApp. Si quieres recibir pedidos aquí, cambia la forma de vender.</p></div>
          <Button to={`${TIENDA_SETTINGS}?parte=ventas`}>Cambiar cómo vendo</Button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-4">{first}
          <div className="min-w-0 flex-1 basis-60"><p className="m-0 text-[16px] font-semibold">Aquí llega tu primer pedido</p><p className="m-0 mt-0.5 text-[15px] leading-snug text-ti-dim">Te avisamos en el panel y por correo. Para empezar, manda tu enlace a tus clientes.</p></div>
          <Button href={whatsappUrl('', `Mira el catálogo de ${store.name}: ${linkOf(store)}`)} target="_blank" rel="noreferrer" variant="primary">Enviar por WhatsApp</Button>
        </div>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const auth = useAuth();
  const { store, can, pulse } = useStore();
  const { data, error } = useLoad(store.mode === 'inventario' ? '' : '/overview', ['pedidos', 'productos', 'visitas', 'resenas']);
  if (store.mode === 'inventario') return <Navigate to={can('inventario') ? TIENDA_STOCK : TIENDA_PRODUCTS} replace />;
  if (!data) return error ? <Notice>{error}</Notice> : <Skeleton kind="page" />;
  const { products } = data;
  const steps = [
    ['Sube tu primer producto', products.total > 0, `${TIENDA_PRODUCTS}/nuevo`, 'productos'],
    ['Ponle logo y descripción', Boolean(store.logo && (store.about || store.tagline)), TIENDA_SETTINGS, 'tienda'],
    ['Comparte tu enlace o tu QR', data.now.visits + data.before.visits > 0, TIENDA_SHARE, ''],
  ].filter(([, , , need]) => !need || can(need));
  const ready = steps.filter(([, done]) => done).length;
  const todo = [
    can('pedidos') && { name: 'Pedidos por confirmar', n: pulse.orders, to: TIENDA_ORDERS, icon: ShoppingBag, tone: 'orange' },
    can('mensajes') && { name: 'Mensajes sin leer', n: pulse.messages, to: TIENDA_MESSAGES, icon: MessageSquare, tone: 'violet' },
    { name: 'Productos por reponer', n: products.out + products.low, to: `${TIENDA_PRODUCTS}${products.low ? '?stock=bajo' : products.out ? '?stock=agotado' : ''}`, icon: Package, tone: 'pink' },
  ].filter(Boolean);

  // Con pocos pedidos la lista es baja: va a lo ancho y el gráfico acompaña a tu tienda.
  const full = (data.recent?.length || 0) > 3;
  const beside = full && data.top.length > 3;
  const activity = <Activity data={data} currency={store.currency} className={`max-lg:order-4 ${full && !beside ? 'lg:col-span-2' : ''}`} />;

  return (
    <div className="mx-auto max-w-[1240px]">
      <PageTitle keep title={`Hola, ${String(auth.user?.name || '').split(' ')[0]}`} text="Así va tu tienda en los últimos 14 días.">
        {can('productos') ? <Button to={`${TIENDA_PRODUCTS}/nuevo`} short variant="primary" iconEnd={Plus}>Nuevo producto</Button> : null}
      </PageTitle>

      {ready < steps.length && steps.length > 1 ? (
        <Card className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4">
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex items-baseline justify-between gap-4"><h2 className={H2}>Deja tu tienda lista</h2><span className="text-[15px] font-semibold text-ti-dim">{ready} de {steps.length}</span></div>
            <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-[#ebebef]"><span style={{ width: `${(ready / steps.length) * 100}%` }} className="block h-full rounded-full bg-[#1fae54] transition-[width] duration-700" /></div>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 max-md:w-full">
            {steps.filter(([, done]) => !done).map(([name, , to]) => <li key={name} className="max-md:w-full"><Button to={to} iconEnd={ArrowRight} className="max-md:w-full max-md:justify-between">{name}</Button></li>)}
          </ul>
        </Card>
      ) : null}

      {/* Por filas de la misma altura, para que ningún lado quede vacío. En celular cada tarjeta toma su orden. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px]">
        {data.recent ? <Recent rows={data.recent.slice(0, 5)} store={store} className={`max-lg:order-2 ${full ? '' : 'lg:col-span-2'}`} /> : null}
        {full ? null : activity}
        <div className="contents min-w-0 flex-col gap-4 lg:flex">
          <StoreCard store={store} className="max-lg:order-1" />
          <Todo rows={todo} className="max-lg:order-3 lg:flex-1" />
        </div>
        {full ? activity : null}
        {data.top.length ? (
          <Card className={`flex flex-col p-5 pb-2.5 max-lg:order-6 ${beside ? '' : 'lg:col-span-2'}`}>
            <div className="flex min-h-9 items-center justify-between gap-3"><h2 className={H2}>Lo que más se mueve</h2><span className="shrink-0 text-[14px] text-ti-dim max-[359px]:hidden">{plural(products.active, 'publicado', 'publicados')}</span></div>
            <MiniList wide={!beside && data.top.length > 2} rows={data.top} side={(row) => <span className="shrink-0 text-right text-[14px] leading-snug text-ti-dim"><b className="block text-[15px] text-ti-ink">{plural(row.sold, 'vendido', 'vendidos')}</b>{plural(row.views, 'vista', 'vistas')}</span>} />
          </Card>
        ) : null}
        {data.low.length ? <Card className="p-5 pb-2.5 max-lg:order-5 lg:col-span-2"><div className="flex min-h-9 items-center justify-between gap-3"><h2 className={H2}>Por reponer</h2><Button to={todo.at(-1).to} size="sm" variant="ghost" iconEnd={ArrowRight} className="shrink-0 max-sm:!px-1">Ver todos</Button></div><MiniList wide={data.low.length > 2} rows={data.low} side={(row) => <Tag tone="red">{row.stock ? `Quedan ${row.stock}` : 'Agotado'}</Tag>} /></Card> : null}
      </div>
    </div>
  );
}

/** `wide`: en computador va en varias columnas, para tarjetas de todo el ancho. */
function MiniList({ rows, side, wide }) {
  return (
    <ul className={`m-0 mt-2 list-none p-0 ${wide ? 'lg:grid lg:grid-flow-col lg:auto-cols-fr lg:gap-3 lg:pb-2.5' : 'flex flex-1 flex-col'}`}>
      {rows.map((row) => (
        <li key={row.id} className={`border-t border-ti-line first:border-0 ${wide ? 'lg:rounded-[16px] lg:!border-0 lg:bg-ti-soft lg:px-3 lg:hover:bg-ti-tint' : 'flex-1'}`}><Link to={`${TIENDA_PRODUCTS}?ver=${row.id}`} className={`flex h-full items-center ${wide ? 'lg:flex-col lg:items-start lg:gap-2 lg:[&>:last-child]:mt-auto lg:[&>:last-child]:text-left' : ''} gap-3 py-2.5 text-ti-ink no-underline`}>
          <Photo src={row.image} name={row.name} className="size-12 shrink-0 rounded-lg bg-ti-soft" />
          <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[15px] font-semibold leading-snug">{row.name}</span>{row.rating_count ? <Stars value={row.rating_avg} size={14} /> : null}</span>
          {side(row)}
        </Link></li>
      ))}
    </ul>
  );
}
