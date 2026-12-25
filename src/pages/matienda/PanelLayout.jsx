import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, BellRing, Boxes, Check, ChevronDown, CreditCard, Ellipsis, ExternalLink, House, LifeBuoy, LogOut, MessageSquare, PackageOpen, Plus, QrCode, Settings, Shirt, ShoppingBag, Star, TicketPercent, TrendingUp, UserRound, Users, Wallet, X } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import * as paths from '../../lib/matiendaPaths';
import { inkOn, storePath } from '../../core/matienda';
import CreateStore from './CreateStore';
import Brand from './Brand';
import { alertsState, connectAlerts, disconnectAlerts, registerAlerts, showAlert } from './alerts';
import { openStream, shareStream } from './live';
import { useSlider } from './motion';
import { StoreContext } from './store';
import { Avatar, Button, Count, IconButton, Menu, MenuItem, MenuLine, Notice, Photo, Skeleton, Tile, Toasts } from './ui';
import { when } from './api';

const LAST = 'matienda_store';
// Respaldo por si la conexión en vivo se cae: lo normal es enterarse al instante.
const EVERY = 60000;

/**
 * shop: no aplica en tiendas de solo inventario. more: en computador va dentro de "Más".
 * thumb: está en la barra de abajo del celular; lo demás se abre con "Más".
 */
const NAV = [
  { to: paths.TIENDA_PANEL, name: 'Resumen', icon: House, shop: true, thumb: 1 },
  { to: paths.TIENDA_ORDERS, name: 'Pedidos', icon: ShoppingBag, need: 'pedidos', count: 'orders', shop: true, thumb: 2, tone: 'orange' },
  { to: paths.TIENDA_PRODUCTS, name: 'Productos', icon: Shirt, thumb: 3 },
  { to: paths.TIENDA_STOCK, name: 'Inventario', icon: Boxes, need: 'inventario', tone: 'blue', text: 'Existencias y movimientos' },
  { to: paths.TIENDA_CUSTOMERS, name: 'Clientes', icon: UserRound, need: 'pedidos', shop: true, tone: 'green', text: 'Quién te compra' },
  { to: paths.TIENDA_MESSAGES, name: 'Mensajes', icon: MessageSquare, need: 'mensajes', count: 'messages', shop: true, thumb: 4, bar: false },
  { to: paths.TIENDA_PROFITS, name: 'Ganancias', icon: TrendingUp, need: 'pedidos', also: 'inventario', shop: true, more: true, tone: 'green', text: 'Cuánto te queda por producto' },
  { to: paths.TIENDA_WALLET, name: 'Billetera', icon: Wallet, need: 'billetera', shop: true, bar: false, tone: 'violet', text: 'Pagos en línea y retiros' },
  { to: paths.TIENDA_REVIEWS, name: 'Reseñas', icon: Star, need: 'resenas', shop: true, more: true, tone: 'yellow', text: 'Lo que opinan de ti' },
  { to: paths.TIENDA_COUPONS, name: 'Cupones', icon: TicketPercent, need: 'tienda', shop: true, more: true, tone: 'pink', text: 'Descuentos con código' },
  { to: paths.TIENDA_SHARE, name: 'Compartir y QR', icon: QrCode, shop: true, more: true, tone: 'violet', text: 'Tu enlace y tu cartel' },
  { to: paths.TIENDA_TEAM, name: 'Equipo', icon: Users, need: 'equipo', more: true, tone: 'teal', text: 'Personas y permisos' },
  { to: paths.TIENDA_SUPPORT, name: 'Ayuda', icon: LifeBuoy, count: 'help', more: true, tone: 'pink', text: 'Respuestas y tus casos' },
  { to: paths.TIENDA_SETTINGS, name: 'Mi tienda', icon: Settings, need: ['tienda', 'pagos'], tone: 'ink', text: 'Marca, ventas y pagos' },
];

/** Ícono y color de cada tipo de aviso. */
const KINDS = { pedido: [ShoppingBag, 'orange'], cotizacion: [ShoppingBag, 'violet'], mensaje: [MessageSquare, 'blue'], resena: [Star, 'yellow'], pago: [CreditCard, 'green'], retiro: [Wallet, 'violet'], stock: [PackageOpen, 'red'], equipo: [Users, 'teal'] };
const KINDS_FOR = (kind) => KINDS[kind] || [Bell, 'ink'];

/** Pide el permiso para avisar con el navegador minimizado. */
function AlertsCard({ state, onTurnOn }) {
  if (state !== 'preguntar' && state !== 'bloqueado') return null;
  return (
    <div className="mb-2 flex items-center gap-3 rounded-[16px] bg-ti-tint p-3">
      <Tile icon={BellRing} tone="orange" />
      <p className="m-0 min-w-0 flex-1 text-[15px] leading-snug">{state === 'preguntar' ? <><b className="block">Entérate al instante</b>Te avisamos aunque el navegador esté minimizado.</> : <><b className="block">Los avisos están bloqueados</b>Actívalos en el candado que está junto a la dirección.</>}</p>
      {state === 'preguntar' ? <button type="button" onClick={(event) => { event.stopPropagation(); onTurnOn(); }} className="ti-press min-h-10 shrink-0 cursor-pointer rounded-[12px] bg-ti-ink px-3.5 text-[15px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2">Activar</button> : null}
    </div>
  );
}

/** Aviso que baja desde arriba mientras se usa el panel. Al tocarlo lleva a lo que pasó. */
function Banner({ note, onClose, onOpen }) {
  const [icon, tone] = KINDS_FOR(note.kind);
  return (
    <div className="ti-banner fixed inset-x-3 top-3 z-50 mx-auto flex max-w-[430px] items-center rounded-[24px] bg-white/92 shadow-[0_18px_54px_rgb(20_20_26/0.28),0_0_0_1px_rgb(23_23_27/0.06)] backdrop-blur-xl md:left-auto md:right-6 md:mx-0">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[24px] p-3 text-left focus-visible:outline-2 focus-visible:outline-ti-ink">
        <Tile icon={icon} tone={tone} /><span className="min-w-0 flex-1"><b className="block truncate text-[16px] leading-snug">{note.title}</b><span className="line-clamp-2 text-[15px] leading-snug text-ti-dim">{note.body}</span></span>
      </button>
      <IconButton label="Cerrar aviso" icon={X} size={17} className="mr-1.5 !size-10 !rounded-full" onClick={onClose} />
    </div>
  );
}

function Bells({ pulse, onRead, alerts, onAlerts }) {
  return (
    <Menu className="w-[min(390px,calc(100vw-24px))]" trigger={(props) => <IconButton {...props} label={pulse.unread ? `Notificaciones, ${pulse.unread} sin leer` : 'Notificaciones'} icon={Bell} dot={pulse.unread} className="border border-ti-line bg-ti-card" />}>
      <div className="flex min-h-11 items-center justify-between gap-3 pl-2.5"><p className="m-0 text-[20px] font-bold tracking-[-0.02em]">Notificaciones</p>{pulse.unread > 1 ? <button type="button" onClick={() => onRead({ all: true })} className="min-h-11 cursor-pointer whitespace-nowrap rounded-[12px] border-0 bg-transparent px-2.5 text-[15px] font-semibold text-ti-hot hover:bg-black/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">Marcar todas como leídas</button> : null}</div>
      <AlertsCard state={alerts} onTurnOn={onAlerts} />
      {pulse.items.length ? pulse.items.map((item) => {
        const [icon, tone] = KINDS_FOR(item.kind);
        return (
          <Link key={item.id} to={item.link} onClick={() => { if (item.unread) onRead({ id: item.id }); }} className={`mb-0.5 flex items-start gap-3 rounded-[14px] px-2.5 py-2.5 text-ti-ink no-underline transition-colors ${item.unread ? 'bg-ti-blue-tint/60 hover:bg-ti-blue-tint' : 'hover:bg-black/5'}`}>
            <Tile icon={icon} tone={tone} />
            <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className={`truncate text-[16px] leading-snug ${item.unread ? 'font-bold' : 'font-medium'}`}>{item.title}</span>{item.unread ? <span className="size-2.5 shrink-0 rounded-full bg-[#2b7bff]"><span className="sr-only">Sin leer</span></span> : null}</span><span className="line-clamp-2 text-[15px] leading-snug text-ti-dim">{item.body}</span></span>
            <span className="shrink-0 pt-0.5 text-[13px] text-ti-dim">{when(item.created_at)}</span>
          </Link>
        );
      }) : <p className="m-0 px-2.5 pb-4 text-[16px] leading-snug text-ti-dim">Aquí verás tus pedidos, mensajes y reseñas nuevas.</p>}
    </Menu>
  );
}

const THUMB = 'ti-tab relative flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-1 text-[12px] font-semibold no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink';

/** Acceso directo de arriba: solo el ícono, negro cuando estás ahí. */
const TopIcon = ({ to, icon: Icon, name, count, className }) => <NavLink to={to} aria-label={count ? `${name}, ${count} sin leer` : name} title={name} className={({ isActive }) => `ti-press relative size-11 shrink-0 place-items-center rounded-[13px] border no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${className} ${isActive ? 'border-ti-ink bg-ti-ink text-white' : 'border-ti-line bg-ti-card text-ti-ink hover:bg-ti-soft'}`}><Icon size={19} aria-hidden="true" />{count ? <Count n={count} className="absolute -right-1 -top-1" /> : null}</NavLink>;

/** Una sección dentro de "Más", con lo que se hace ahí. */
const SectionItem = ({ item, on, n }) => <MenuItem icon={item.icon} tone={item.tone} to={item.to} aria-current={on ? 'page' : undefined}><span className="min-w-0 flex-1 py-1"><span className="block leading-snug">{item.name}</span><span className="block text-[14px] font-normal leading-snug text-ti-dim">{item.text}</span></span>{n ? <Count n={n} /> : null}{on ? <Check size={19} strokeWidth={2.6} aria-hidden="true" className="text-ti-hot" /> : null}</MenuItem>;

export default function PanelLayout() {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const token = auth.getToken();
  const [stores, setStores] = useState(null);
  const [error, setError] = useState('');
  const [turn, setTurn] = useState(0);
  const [currentId, setCurrentId] = useState(() => localStorage.getItem(LAST) || '');
  const [creating, setCreating] = useState(false);
  const [pulse, setPulse] = useState({ items: [], unread: 0, orders: 0, messages: 0 });
  const main = useRef(null);
  const [ears] = useState(() => new EventTarget());
  const [ticks, setTicks] = useState({});
  const [banner, setBanner] = useState(null);
  const [alerts, setAlerts] = useState(alertsState);

  useEffect(() => {
    if (!token) return undefined;
    let live = true;
    let again = 0;
    api('/api/matienda/stores', { token }).then((json) => { if (live) { setStores(json.stores); setError(''); } }, (err) => {
      if (!live) return;
      setError(err.message);
      // Si el servidor se está reiniciando, vuelve a intentar solo.
      if (!err.status || err.status >= 502) again = setTimeout(() => setTurn((value) => value + 1), 2500);
    });
    return () => { live = false; clearTimeout(again); };
  }, [token, turn]);

  // El correo de un pedido abre su tienda: ?tienda=…
  const asked = params.get('tienda');
  // Llegó tocando un aviso del navegador: ese queda leído.
  const opened = params.get('aviso');
  const store = useMemo(() => stores?.find((item) => item.id === asked) || stores?.find((item) => item.id === currentId) || stores?.[0] || null, [asked, currentId, stores]);
  const storeId = store?.id;
  const call = useCallback((path, options) => api(`/api/matienda/stores/${storeId}${path}`, { token, ...options }), [storeId, token]);
  const refresh = useCallback(async () => {
    if (!storeId) return;
    const next = await call('/pulse').catch(() => null);
    if (next) setPulse({ ...next, storeId });
  }, [call, storeId]);
  /** Marca una notificación, o todas. En pantalla cambia al tocar; el servidor lo confirma después. */
  const read = useCallback((what) => {
    setPulse((old) => { const items = old.items.map((item) => (what.all || item.id === what.id ? { ...item, unread: false } : item)); return { ...old, items, unread: items.filter((item) => item.unread).length }; });
    call('/seen', { method: 'POST', body: what }).then(refresh, refresh);
  }, [call, refresh]);
  useEffect(() => {
    if (!storeId) return;
    localStorage.setItem(LAST, storeId);
    if (asked || opened) queueMicrotask(() => {
      setCurrentId(storeId);
      if (opened) read({ id: opened });
      setParams((old) => { old.delete('tienda'); old.delete('aviso'); return old; }, { replace: true });
    });
  }, [asked, opened, read, setParams, storeId]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, EVERY);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [refresh]);

  // Todo lo que cambia en la tienda llega por aquí, uno por uno y con la pestaña en cualquier estado.
  useEffect(() => {
    if (!storeId || !token) return undefined;
    let first = true;
    let timer = 0;
    const news = new Set();
    const apply = () => { const types = [...news]; news.clear(); timer = 0; setTicks((old) => ({ ...old, ...Object.fromEntries(types.map((type) => [type, (old[type] || 0) + 1])) })); refresh(); };
    const stop = shareStream(`matienda-${storeId}`, (send) => openStream(`/api/matienda/stores/${storeId}/live`, token, send), (event, leader) => {
      if (event.type === 'listo') { if (first) { first = false; return; } news.add('todo'); } else if (event.type === 'aviso') {
        if (leader) new Audio('/notification.mp3').play().catch(() => {});
        if (document.hidden) { if (leader) showAlert(event.note, storeId); } else setBanner(event.note);
      } else if (event.type !== 'escribe') news.add(event.type);
      ears.dispatchEvent(new CustomEvent('cambio', { detail: event }));
      // Lo que llega junto se recarga una sola vez.
      if (event.type !== 'escribe') timer ||= setTimeout(apply, 90);
    });
    return () => { clearTimeout(timer); stop(); };
  }, [ears, refresh, storeId, token]);
  useEffect(() => {
    if (!ticks.tienda && !ticks.todo) return;
    api('/api/matienda/stores', { token }).then((json) => setStores(json.stores), () => {});
  }, [ticks.tienda, ticks.todo, token]);

  useEffect(() => {
    if (!banner) return undefined;
    const timer = setTimeout(() => setBanner(null), 6000);
    return () => clearTimeout(timer);
  }, [banner]);

  const withToken = useCallback((path, options) => api(path, { token, ...options }), [token]);
  useEffect(() => {
    if (!token) return undefined;
    registerAlerts().then(() => connectAlerts(withToken, false)).catch(() => {});
    // Al tocar un aviso del sistema, la pestaña abierta va directo a ese pedido o mensaje.
    const go = (event) => { if (event.data?.type === 'matienda-ir' && String(event.data.url).startsWith('/matienda/')) navigate(event.data.url); };
    navigator.serviceWorker?.addEventListener('message', go);
    return () => navigator.serviceWorker?.removeEventListener('message', go);
  }, [navigate, token, withToken]);
  const turnOn = useCallback(() => connectAlerts(withToken, true).then(setAlerts, () => setAlerts(alertsState())), [withToken]);
  const hear = useCallback((ear) => { const listen = (event) => ear(event.detail); ears.addEventListener('cambio', listen); return () => ears.removeEventListener('cambio', listen); }, [ears]);

  useEffect(() => { main.current?.scrollTo(0, 0); }, [location.pathname]);

  const pick = useCallback((id, to = paths.TIENDA_PANEL) => { setPulse({ items: [], unread: 0, orders: 0, messages: 0 }); setCurrentId(id); navigate(to); }, [navigate]);
  const value = useMemo(() => store && {
    store, stores, pulse, call, refresh, pick, token, ticks, hear, alerts, turnOn,
    can: (id) => [id].flat().some((one) => store.permissions.includes(one)),
    setStore: (next) => setStores((list) => list.map((item) => (item.id === next.id ? next : item))),
    dropStore: (id) => { setStores((list) => list.filter((item) => item.id !== id)); navigate(paths.TIENDA_PANEL); },
  }, [alerts, call, hear, navigate, pick, pulse, refresh, store, stores, ticks, token, turnOn]);

  const section = location.pathname.startsWith(paths.TIENDA_CASES) ? paths.TIENDA_SUPPORT : NAV.find((item) => location.pathname.startsWith(item.to))?.to || '';
  const bar = useSlider(`${section}|${storeId}|${pulse.orders}|${store?.mode}`);
  const signOut = async () => { await Promise.race([disconnectAlerts(withToken).catch(() => {}), new Promise((done) => { setTimeout(done, 1500); })]); auth.signOut({ redirectTo: paths.TIENDA_LANDING }); };
  const waiting = pulse.unread + pulse.messages;

  if (!auth.user || !token) return <Navigate to={paths.TIENDA_LOGIN} replace state={{ from: location.pathname + location.search }} />;

  const added = (next, to) => { setStores((list) => [...(list || []), next]); setCreating(false); pick(next.id, to); };
  const seo = <SeoHead path={location.pathname} title={waiting ? `(${waiting}) Panel` : 'Panel'} noindex />;
  if (creating || (stores && !store)) return <Toasts>{seo}<CreateStore token={token} onDone={added} onClose={store ? () => setCreating(false) : undefined} onSignOut={signOut} /></Toasts>;

  const bare = store?.mode === 'inventario';
  const nav = value ? NAV.filter((item) => (!item.need || value.can(item.need)) && (!item.also || value.can(item.also)) && !(bare && item.shop)) : [];
  // Con pocas secciones caben todas: no hace falta "Más".
  const top = nav.filter((item) => item.bar !== false && (bare || !item.more));
  const rest = bare ? [] : nav.filter((item) => item.more);
  const thumbs = (bare ? nav : nav.filter((item) => item.thumb).sort((a, b) => a.thumb - b.thumb)).slice(0, 4);
  const under = nav.filter((item) => !thumbs.includes(item));
  // Crear o editar un producto y leer un chat ocupan toda la pantalla del celular.
  // Crear y editar un producto traen su propia barra: en celular reemplaza a la del panel.
  const solo = /^\/matienda\/productos\/[^/]+/.test(location.pathname);
  const focus = /^\/matienda\/(?:productos|mensajes|soporte|casos)\/[^/]+/.test(location.pathname);
  const count = (item) => (item.count === 'help' ? (pulse.help || 0) + (pulse.cases || 0) : item.count ? pulse[item.count] : 0);
  const last = top.find((item) => item.to === paths.TIENDA_SETTINGS);
  const link = (item) => <NavLink key={item.to} to={item.to} data-on={section === item.to} className={`relative flex min-h-10 items-center gap-2 rounded-[12px] px-3 2xl:px-4 text-[15px] font-semibold no-underline transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${section === item.to ? 'text-white' : 'text-ti-ink hover:text-ti-hot'}`}><item.icon size={18} aria-hidden="true" />{item.name}{count(item) ? <Count n={count(item)} /> : null}</NavLink>;
  return (
    <Toasts>
      <StoreContext value={value}>
        {seo}
        <div ref={main} className="h-dvh overflow-y-auto bg-ti-canvas font-ti text-[16px] text-ti-ink">
          <header className={`ti-glass sticky top-0 z-30 flex h-[70px] items-center justify-between gap-3 px-4 md:px-6 ${solo ? 'max-md:hidden' : ''}`}>
            <div className="flex min-w-0 flex-1 items-center"><Link to={paths.TIENDA_PANEL} aria-label="MaTienda, ir al resumen" className="shrink-0 rounded-[12px] text-ti-ink no-underline xl:max-[1439px]:[&_svg+*]:hidden"><Brand compact="sm" /></Link></div>
            <nav ref={bar} aria-label="Secciones" className="relative hidden items-center rounded-[16px] border border-ti-line bg-white p-1 xl:flex">
              {section ? <span aria-hidden="true" className="ti-slider inset-y-1 rounded-[12px] bg-ti-ink" /> : null}
              {top.filter((item) => item !== last).map(link)}
              {rest.length ? (
                <Menu align="start" className="w-[300px]" trigger={(props, open) => {
                  const here = rest.find((item) => item.to === section);
                  return <button type="button" {...props} data-on={Boolean(here)} className={`relative flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[12px] px-3 text-[15px] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink 2xl:px-4 ${here ? 'text-white' : 'text-ti-ink hover:text-ti-hot'}`}>{here ? <here.icon size={18} aria-hidden="true" /> : null}{here ? here.name : 'Más'}<ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} /></button>;
                }}>{rest.map((item) => <SectionItem key={item.to} item={item} n={count(item)} on={item.to === section} />)}</Menu>
              ) : null}
              {last ? link(last) : null}
            </nav>
            <div className="flex flex-1 items-center justify-end gap-2">
              {value ? (
                <>
                  {value.can('mensajes') && !bare ? <TopIcon to={paths.TIENDA_MESSAGES} icon={MessageSquare} name="Mensajes" count={pulse.messages} className="hidden xl:grid" /> : null}
                  {value.can('billetera') && !bare ? <TopIcon to={paths.TIENDA_WALLET} icon={Wallet} name="Billetera" className="grid" /> : null}
                  <Bells pulse={pulse} alerts={alerts} onAlerts={turnOn} onRead={read} />
                </>
              ) : null}
              <Menu className="w-[310px]" trigger={(props, open) => (
                <button type="button" {...props} aria-label="Tu tienda y tu cuenta" className="ti-press flex h-11 max-w-56 cursor-pointer items-center gap-2 rounded-[13px] border border-ti-line bg-ti-card pl-1.5 pr-2.5 hover:bg-ti-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink">
                  <StoreLogo store={store} name={auth.user.name} />
                  <span className="hidden truncate text-[15px] font-semibold sm:block">{store?.name || auth.user.name}</span>
                  <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                </button>
              )}>
                {(stores || []).map((item) => <MenuItem key={item.id} onClick={() => { if (item.id !== storeId) pick(item.id); }}><StoreLogo store={item} /><span className="min-w-0 flex-1 truncate">{item.name}</span>{item.id === storeId ? <Check size={19} strokeWidth={2.6} aria-label="Abierta" className="text-ti-hot" /> : null}</MenuItem>)}
                {store ? (
                  <>
                    <MenuItem icon={Plus} tone="green" onClick={() => setCreating(true)}>Crear otra tienda</MenuItem>
                    <MenuLine />
                    {bare ? null : <><MenuItem icon={ExternalLink} tone="blue" href={storePath(store.slug)}>Ver mi tienda</MenuItem>
                    <MenuItem icon={QrCode} tone="violet" to={paths.TIENDA_SHARE}>Compartir y QR</MenuItem></>}
                    <MenuLine />
                  </>
                ) : null}
                <div className="flex items-center gap-3 px-2.5 py-2"><Avatar name={auth.user.name} size="size-9 text-[15px]" /><span className="min-w-0"><span className="block truncate text-[15px] font-semibold">{auth.user.name}</span><span className="block truncate text-[14px] text-ti-dim">{auth.user.email}</span></span></div>
                <MenuItem icon={LogOut} danger onClick={signOut}>Salir</MenuItem>
              </Menu>
            </div>
          </header>
          <main className={`px-4 pt-4 md:px-6 xl:pb-10 ${focus ? 'max-md:p-0 md:pb-10' : 'pb-[calc(84px+env(safe-area-inset-bottom))]'}`}>
            {!stores ? (error ? <div className="mx-auto max-w-md pt-16"><Notice>{error}</Notice><Button className="mt-3" onClick={() => setTurn((n) => n + 1)}>Reintentar</Button></div> : <div className="mx-auto max-w-[1240px]"><Skeleton kind="page" /></div>) : <div key={`${store.id}${location.pathname.split('/').slice(0, 3).join('/')}`} className="ti-rise"><Outlet key={store.id} /></div>}
          </main>
          {nav.length ? (
            <nav aria-label="Secciones" className={`fixed inset-x-0 bottom-0 z-30 border-t border-ti-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl xl:hidden ${focus ? 'max-md:hidden' : ''}`}>
              <div className="mx-auto grid max-w-[640px] auto-cols-fr grid-flow-col">
                {thumbs.map((item) => (
                  <NavLink key={item.to} to={item.to} className={({ isActive }) => `${THUMB} ${isActive ? 'text-ti-hot' : 'text-ti-dim'}`}>
                    <item.icon size={23} aria-hidden="true" /><span className="max-w-full truncate leading-none">{item.name}</span>
                    {count(item) ? <Count n={count(item)} className="absolute left-1/2 top-1 ml-1.5" /> : null}
                  </NavLink>
                ))}
                {under.length ? (
                  <Menu title="Más" className="w-[340px]" trigger={(props) => <button type="button" {...props} className={`${THUMB} cursor-pointer ${under.some((item) => item.to === section) ? 'text-ti-hot' : 'text-ti-dim'}`}><Ellipsis size={23} aria-hidden="true" /><span className="leading-none">Más</span></button>}>
                    {under.map((item) => <SectionItem key={item.to} item={item} n={count(item)} on={item.to === section} />)}
                    {bare ? null : <><MenuLine /><MenuItem icon={ExternalLink} tone="blue" href={storePath(store.slug)}>Ver mi tienda</MenuItem></>}
                  </Menu>
                ) : null}
              </div>
            </nav>
          ) : null}
          {banner ? <Banner key={banner.id} note={banner} onClose={() => setBanner(null)} onOpen={() => { read({ id: banner.id }); navigate(banner.link); setBanner(null); }} /> : null}
        </div>
      </StoreContext>
    </Toasts>
  );
}

function StoreLogo({ store, name }) {
  if (store?.logo) return <Photo src={store.logo} fit="cover" className="size-8 shrink-0 rounded-[10px]" />;
  return <span aria-hidden="true" style={store ? { background: store.color, color: inkOn(store.color) } : undefined} className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-ti-ink text-[15px] font-bold text-white">{(store?.name || name || 'M')[0].toUpperCase()}</span>;
}
