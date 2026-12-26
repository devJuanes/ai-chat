import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AtSign, ChevronRight, Flame, MapPin, Minus, PackageSearch, Plus, Search, ShoppingCart, Trash2, Zap } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { MAX_UNITS, PAY_METHODS, money, productPath, purchasesPath, storePath, whatsappUrl } from '../../../core/matienda';
import { TIENDA_LANDING } from '../../../lib/matiendaPaths';
import { shopApi } from '../api';
import { Button, Count, Empty, IconButton, Modal, Photo, Skeleton, Toasts } from '../ui';
import { Presence } from '../stage';
import { useSlider } from '../motion';
import WhatsApp from './WhatsApp';
import { PERK } from './perks';
import { ShopContext, cartLines, findProducts, offersOf, perksOf, priceFrom, readLocal, shopColors, topOf, useShop, variantName, writeLocal } from './shop';

/** Franja negra de arriba. En computador se ven hasta cuatro razones; en celular van pasando de a una. */
function Perks({ list }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (list.length < 2) return undefined;
    const timer = setInterval(() => { if (!document.hidden) setAt((value) => value + 1); }, 3800);
    return () => clearInterval(timer);
  }, [list.length]);
  if (!list.length) return null;
  const item = ({ icon, text }) => { const Icon = PERK[icon]; return <><Icon size={16} aria-hidden="true" className="shrink-0 text-[#a9e5c0]" /><span className="truncate">{text}</span></>; };
  return (
    <div className="overflow-hidden bg-[#1d1d23] text-[14px] font-semibold text-white">
      <div key={at} aria-hidden="true" className="ti-perk flex h-9 items-center justify-center gap-2 px-4 md:hidden">{item(list[at % list.length])}</div>
      <ul className="mx-auto my-0 flex h-9 max-w-[1440px] list-none items-center justify-between gap-6 px-8 max-md:sr-only">{list.slice(0, 4).map((row, index) => <li key={index} className="flex min-w-0 items-center gap-2 max-lg:nth-[n+4]:hidden">{item(row)}</li>)}</ul>
    </div>
  );
}

/** La portada o una categoría: las páginas que muestran la lista de productos. */
const inCatalog = (pathname, slug) => { const path = pathname.replace(/\/$/, ''); return path === storePath(slug) || path.startsWith(`${storePath(slug)}/c/`); };

/** Buscador del encabezado. En el catálogo filtra mientras se escribe; en las demás páginas muestra los resultados ahí mismo. */
function SearchBox({ store, products, categories }) {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const home = inCatalog(pathname, store.slug);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const value = home ? params.get('q') || '' : draft;
  const change = (text) => { if (home) setParams((old) => { const next = new URLSearchParams(old); if (text) next.set('q', text); else next.delete('q'); return next; }, { replace: true }); else { setDraft(text); setOpen(true); } };
  const all = `${storePath(store.slug)}?q=${encodeURIComponent(draft.trim())}`;
  const submit = (event) => { event.preventDefault(); if (home) document.activeElement?.blur(); else if (draft.trim()) navigate(all); };
  const found = !home && open && draft.trim() ? findProducts(products, categories, draft) : null;
  const row = 'flex min-h-12 items-center gap-3 rounded-[14px] px-2 text-ti-ink no-underline hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink';
  return (
    <form role="search" onSubmit={submit} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }} className="min-w-0 flex-1 md:relative md:max-w-[680px]">
      <label className="sr-only" htmlFor="buscar">Buscar en {store.name}</label>
      <div className="relative">
        <input id="buscar" type="search" enterKeyHint="search" autoComplete="off" value={value} onFocus={() => setOpen(true)} onChange={(event) => change(event.target.value)} placeholder="Buscar" className="h-11 w-full rounded-full border-2 border-white bg-white pl-4 pr-12 text-[16px] text-ti-ink shadow-[0_2px_10px_rgb(20_20_26/0.12)] placeholder:text-[#6d6d76] focus:border-ti-ink focus:outline-none md:h-12 md:pl-5 [&::-webkit-search-cancel-button]:mr-1" />
        <button type="submit" aria-label="Buscar productos" className="ti-press absolute right-1 top-1 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-ti-ink text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink md:h-10 md:w-13"><Search size={18} strokeWidth={2.4} aria-hidden="true" /></button>
      </div>
      {found ? (
        // Tocar un resultado no le quita el foco a la caja antes de abrirlo.
        <div onMouseDown={(event) => event.preventDefault()} className="ti-rise absolute inset-x-3 top-full z-40 mt-1.5 max-h-[min(70dvh,520px)] overflow-y-auto overscroll-contain rounded-[22px] bg-white p-2 text-ti-ink shadow-[0_18px_50px_rgb(20_20_26/0.28)] md:inset-x-0">
          <p role="status" className="sr-only">{found.length} {found.length === 1 ? 'resultado' : 'resultados'}</p>
          {found.length ? <ul className="m-0 list-none p-0">{found.slice(0, 6).map((item) => <li key={item.id}><Link to={productPath(store.slug, item)} className={`${row} py-1.5`}><Photo src={item.images[0]} name={item.name} fit="cover" className="size-13 shrink-0 rounded-[12px] bg-[#f4f4f6]" /><span className="line-clamp-2 min-w-0 flex-1 text-[15px] font-medium leading-snug">{item.name}</span><b className="whitespace-nowrap text-[15.5px]">{item.price === null ? '' : money(priceFrom(item).price, store.currency)}</b></Link></li>)}</ul> : <p className="m-0 px-3 py-4 text-[16px] text-ti-dim">No encontramos “{draft.trim()}”.</p>}
          <Link to={found.length ? all : storePath(store.slug)} className={`${row} mt-1 justify-center font-bold`}>{found.length ? `Ver ${found.length === 1 ? 'el resultado' : `los ${found.length} resultados`}` : 'Ver todo el catálogo'}<ChevronRight size={17} strokeWidth={2.6} aria-hidden="true" /></Link>
        </div>
      ) : null}
    </form>
  );
}

/** Pestañas del encabezado: ofertas, lo más vendido y las categorías. */
function Tabs({ store, products, categories }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const open = pathname.match(/\/c\/([\w-]+)\/?$/)?.[1];
  const now = open ? `c:${open}` : inCatalog(pathname, store.slug) ? params.get('ver') || '' : null;
  const items = [
    ['', 'Inicio', ''],
    offersOf(products).length ? ['ofertas', 'Ofertas', '?ver=ofertas', Zap] : null,
    topOf(products).length > 3 ? ['vendidos', 'Más vendidos', '?ver=vendidos', Flame] : null,
    ...categories.map((item) => [`c:${item.link}`, item.name, `/c/${item.link}`]),
  ].filter(Boolean);
  const ref = useSlider(`${now}|${items.length}`);
  useEffect(() => { const on = ref.current?.querySelector('[data-on="true"]'); if (on) ref.current.scrollTo({ left: on.offsetLeft - ref.current.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' }); }, [now, ref]);
  if (items.length < 3) return null;
  return (
    <nav aria-label="Categorías" className="border-b border-ti-line bg-white">
      <div ref={ref} className="relative mx-auto flex max-w-[1440px] gap-0.5 overflow-x-auto px-1.5 [scrollbar-width:none] md:px-5">
        {now === null ? null : <span aria-hidden="true" className="ti-slider bottom-0 h-[3px] rounded-full bg-ti-ink" />}
        {items.map(([id, name, search, Icon]) => <Link key={id} to={`${storePath(store.slug)}${search}`} data-on={now === id} aria-current={now === id ? 'page' : undefined} className={`flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-[10px] px-3 text-[15px] no-underline focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ti-ink ${now === id ? 'font-bold' : 'font-semibold hover:bg-black/4'} ${id === 'ofertas' ? 'text-[#bf3550]' : 'text-ti-ink'}`}>{Icon ? <Icon size={16} fill={id === 'ofertas' ? 'currentColor' : 'none'} aria-hidden="true" /> : null}{name}</Link>)}
      </div>
    </nav>
  );
}

const ROUND = 'ti-press inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[15px] font-semibold no-underline focus-visible:outline-2 focus-visible:outline-current max-lg:w-11 max-lg:justify-center max-lg:px-0';

/** Marco de la tienda pública. También lo usa la página del pedido, que abre aunque la tienda esté cerrada: ahí no hay buscador ni pestañas. */
export function ShopFrame({ store, action, children, footer, perks = [], catalog }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const box = useRef(null);
  // Cambiar de página o de filtro empieza desde arriba.
  const place = `${pathname}|${params.get('ver') || ''}|${params.get('q') ? 1 : 0}`;
  useEffect(() => { box.current?.scrollTo(0, 0); }, [place]);
  return (
    <div ref={box} style={shopColors(store.color)} className="h-dvh overflow-y-auto bg-white font-ti text-[16px] text-ti-ink">
      <Perks list={perks} />
      <header className="sticky top-0 z-30 shadow-[0_4px_18px_rgb(20_20_26/0.08)]">
        <div className="bg-[var(--shop)] text-[var(--shop-ink)]">
          <div className="relative mx-auto flex h-15 max-w-[1440px] items-center gap-2 px-3 md:h-[76px] md:gap-5 md:px-8">
            <Link to={storePath(store.slug)} aria-label={`${store.name}, inicio`} className="flex min-w-0 shrink-0 items-center gap-3 rounded-[13px] text-[var(--shop-ink)] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
              {store.logo ? <Photo src={store.logo} fit="cover" className="size-11 shrink-0 rounded-[12px] bg-white md:size-13 md:rounded-[14px]" /> : <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-white text-[22px] font-extrabold text-ti-ink md:size-13 md:text-[26px]">{store.name[0].toUpperCase()}</span>}
              <span className={`truncate text-[21px] font-extrabold tracking-[-0.03em] md:max-w-[230px] md:text-[24px] ${catalog ? 'max-md:hidden' : 'max-w-[52vw]'}`}>{store.name}</span>
            </Link>
            {catalog ? <SearchBox key={pathname} store={store} {...catalog} /> : null}
            <div className="ml-auto flex shrink-0 items-center gap-0.5 md:gap-2">
              <Link to={purchasesPath(store.slug)} title="Mis compras" className={`${ROUND} text-[var(--shop-ink)] hover:bg-current/10`}><PackageSearch size={23} aria-hidden="true" /><span className="max-lg:sr-only">Mis compras</span></Link>
              {action}
            </div>
          </div>
        </div>
        {catalog ? <Tabs store={store} {...catalog} /> : null}
      </header>
      {children}
      {/* En celular no hay pie: la tienda se siente como una app, y sus datos están al tocar el nombre. */}
      <footer className="bg-[#1d1d23] text-white max-md:hidden">
        <div className="mx-auto max-w-[1440px] px-4 py-9 md:px-8 md:py-12">{footer}<p className="m-0 text-[14px] text-white/70">Tienda creada con <Link to={TIENDA_LANDING} className="inline-block py-1 font-semibold text-white">MaTienda</Link>, un producto de <a href="https://matubyte.com" target="_blank" rel="noreferrer" className="inline-block py-1 font-semibold text-white">Matubyte</a></p></div>
      </footer>
    </div>
  );
}

/** Agregar al carrito. Cuando ya está, el mismo botón pasa a − cantidad +. `small` es la versión redonda de las tarjetas. */
export function AddToCart({ product, variant, limit, small, label, className = '' }) {
  const { lines, add, setQuantity } = useShop();
  const key = `${product.id}|${variant?.id || ''}`;
  const now = lines.find((line) => line.key === key)?.quantity || 0;
  const color = 'bg-[var(--shop)] text-[var(--shop-ink)]';
  const ring = 'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current';
  const size = small ? 'h-10 rounded-full' : 'h-13 rounded-[16px]';
  if (!now) {
    return (
      <button type="button" disabled={limit < 1} aria-label={small ? `Agregar ${product.name}` : undefined} title={small ? 'Agregar' : undefined} onClick={() => add(product.id, variant?.id, 1)} className={`ti-press inline-flex cursor-pointer items-center justify-center gap-2.5 text-[17px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${ring} ${color} ${size} ${small ? 'w-11' : 'px-5'} ${className}`}>
        {small ? <ShoppingCart size={18} strokeWidth={2.3} aria-hidden="true" /> : <><ShoppingCart size={20} aria-hidden="true" className="shrink-0" />{label}</>}
      </button>
    );
  }
  const step = `ti-press grid h-full cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-40 ${ring} ${small ? 'w-8 rounded-full' : 'w-14 rounded-[16px]'}`;
  return (
    <div role="group" aria-label={`Cantidad de ${product.name}`} className={`ti-pop-in inline-flex items-center justify-between ${color} ${size} ${className}`}>
      <button type="button" aria-label={now === 1 ? 'Quitar del carrito' : 'Quitar uno'} onClick={() => setQuantity(key, now - 1)} className={step}>{now === 1 ? <Trash2 size={18} aria-hidden="true" /> : <Minus size={18} strokeWidth={2.6} aria-hidden="true" />}</button>
      <span key={now} aria-live="polite" className="ti-pop-in min-w-5 whitespace-nowrap text-center text-[17px] font-bold tabular-nums">{now}{small ? '' : <span className="ml-1.5 text-[15px] font-semibold max-md:sr-only">en el carrito</span>}</span>
      <button type="button" aria-label="Agregar uno" disabled={now >= limit} onClick={() => setQuantity(key, now + 1)} className={step}><Plus size={18} strokeWidth={2.6} aria-hidden="true" /></button>
    </div>
  );
}

export function Quantity({ value, limit, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex h-11 w-fit items-center rounded-[12px] border border-ti-line">
      <IconButton label="Quitar uno" icon={Minus} size={16} disabled={value <= 1} onClick={() => onChange(value - 1)} />
      <span aria-live="polite" className="min-w-7 text-center text-[17px] font-semibold tabular-nums">{value}</span>
      <IconButton label="Agregar uno" icon={Plus} size={16} disabled={value >= limit} onClick={() => onChange(value + 1)} />
    </div>
  );
}

function CartPanel({ onClose }) {
  const { store, lines, subtotal, setQuantity } = useShop();
  const quote = store.mode === 'cotizacion';
  return (
    <Modal side title={quote ? 'Tu cotización' : 'Tu carrito'} onClose={onClose} footer={lines.length ? (
      <><p className="m-0 mb-3 flex justify-between text-[18px] font-semibold"><span>Subtotal</span><span>{subtotal === null ? 'Por confirmar' : money(subtotal, store.currency)}</span></p><Button to={`${storePath(store.slug)}/pedir`} variant="shop" size="lg" className="w-full" onClick={onClose}>{quote ? 'Pedir cotización' : 'Continuar'}</Button></>
    ) : null}>
      {lines.length ? (
        <ul className="m-0 list-none p-0">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-3 border-t border-ti-line py-4 first:border-0 first:pt-0">
              <Photo src={line.image} name={line.product.name} className="size-20 shrink-0 rounded-[12px] bg-ti-soft" />
              <div className="min-w-0 flex-1">
                <p className="m-0 text-[16px] font-semibold leading-snug">{line.product.name}</p>
                {line.variant ? <p className="m-0 text-[14px] text-ti-dim">{variantName(line.variant)}</p> : null}
                <div className="mt-2 flex items-center justify-between gap-2"><Quantity label={`Cantidad de ${line.product.name}`} value={line.quantity} limit={line.limit} onChange={(value) => setQuantity(line.key, value)} /><IconButton label={`Quitar ${line.product.name}`} icon={Trash2} onClick={() => setQuantity(line.key, 0)} /></div>
              </div>
              <b className="text-[16px]">{line.price === null ? '' : money(line.price * line.quantity, store.currency)}</b>
            </li>
          ))}
        </ul>
      ) : <Empty art="bag" title="Todavía no hay nada" text="Agrega lo que te guste y vuelve aquí para pedirlo."><Button to={purchasesPath(store.slug)} onClick={onClose} icon={PackageSearch}>Mis compras</Button></Empty>}
    </Modal>
  );
}

export default function ShopLayout() {
  const { slug } = useParams();
  const [state, setState] = useState({ data: null, error: '' });
  const [turn, setTurn] = useState(0);
  // Precios y existencias al día: al volver a la pestaña y cada minuto mientras se mira.
  useEffect(() => {
    const again = () => { if (!document.hidden) setTurn((value) => value + 1); };
    const timer = setInterval(again, 60000);
    document.addEventListener('visibilitychange', again);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', again); };
  }, []);
  useEffect(() => {
    let live = true;
    const preview = new URLSearchParams(window.location.search).has('vista');
    shopApi(`/stores/${encodeURIComponent(slug)}${preview ? '?vista=1' : ''}`).then((data) => { if (live) setState({ data, error: '' }); }, (err) => { if (live) setState((old) => ({ data: old.data, error: err.message })); });
    return () => { live = false; };
  }, [slug, turn]);
  const reload = useCallback(() => setTurn((value) => value + 1), []);
  if (state.data && state.data.store.slug === slug.toLowerCase()) return <Shop key={slug} data={state.data} reload={reload} />;
  if (state.error) return <div className="grid h-dvh place-items-center bg-white font-ti text-ti-ink"><SeoHead path={storePath(slug)} title="Tienda no disponible" noindex /><Empty art="bag" title="No pudimos abrir esta tienda" text={state.error}><Button variant="dark" onClick={reload}>Reintentar</Button></Empty></div>;
  return <div className="h-dvh overflow-hidden bg-[#f4f4f6]"><div className="h-24 bg-white md:h-[122px]" /><div className="mx-auto max-w-[1440px] px-3 pt-3 md:px-8 md:pt-6"><span className="ti-skel ti-wait mb-5 block aspect-[12/5] max-h-[440px] w-full rounded-[24px]" /><Skeleton kind="cards" count={10} className="-mx-3" /></div></div>;
}

const Part = ({ title, children }) => <div><h2 className="m-0 mb-1.5 text-[16px] font-bold">{title}</h2>{children}</div>;

function Shop({ data, reload }) {
  const { store, products, categories, reviews } = data;
  const key = `matienda_carrito_${store.id}`;
  const [cart, setCart] = useState(() => readLocal(key, []));
  const [open, setOpen] = useState(false);
  useEffect(() => { writeLocal(key, cart); }, [cart, key]);

  const value = useMemo(() => {
    const lines = store.mode === 'catalogo' ? [] : cartLines(cart, products, MAX_UNITS);
    return {
      store, products, categories, reviews, lines, reload,
      openCart: () => setOpen(true),
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.some((line) => line.price === null) ? null : lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
      add: (productId, variantId, quantity) => {
        setCart((old) => {
          const same = (item) => item.product_id === productId && (item.variant_id || '') === (variantId || '');
          return old.some(same) ? old.map((item) => (same(item) ? { ...item, quantity: item.quantity + quantity } : item)) : [...old, { product_id: productId, variant_id: variantId || '', quantity }];
        });
      },
      setQuantity: (line, quantity) => setCart((old) => old.flatMap((item) => (`${item.product_id}|${item.variant_id || ''}` !== line ? [item] : quantity ? [{ ...item, quantity }] : []))),
      clear: () => setCart([]),
    };
  }, [cart, categories, products, reload, reviews, store]);

  const perks = useMemo(() => perksOf(store), [store]);
  const catalog = useMemo(() => ({ products, categories }), [categories, products]);
  const chat = store.whatsapp ? whatsappUrl(store.whatsapp, `Hola ${store.name}, vi tu catálogo y quiero preguntar por un producto.`) : '';
  const name = store.mode === 'cotizacion' ? 'Mi cotización' : 'Carrito';
  const white = 'ti-press relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-4 text-[15px] font-bold text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current max-lg:w-11 max-lg:justify-center max-lg:px-0';
  const action = store.mode === 'catalogo'
    ? (chat ? <a href={chat} target="_blank" rel="noreferrer" className={white}><WhatsApp size={21} className="text-[#12803f]" /><span className="max-lg:sr-only">Escribir</span></a> : null)
    : <button type="button" aria-label={`${name}: ${value.count}`} onClick={() => setOpen(true)} className={white}><ShoppingCart key={value.count} size={21} aria-hidden="true" className={value.count ? 'ti-bump' : ''} /><span className="max-lg:sr-only">{name}</span>{value.count ? <Count n={value.count} className="absolute -right-1 -top-1 border-2 border-white" /> : null}</button>;
  const home = storePath(store.slug);
  const link = 'inline-flex min-h-10 items-center gap-2 text-[15px] font-medium text-white/85 no-underline hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white';
  const footer = (
    <div className="mb-8 grid gap-8 border-b border-white/14 pb-8 md:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
      <Part title={store.name}><p className="m-0 max-w-[52ch] whitespace-pre-line text-[15px] leading-relaxed text-white/75">{store.about || store.tagline || 'Elige lo que te gusta y pídelo en línea.'}</p></Part>
      <Part title="Comprar"><ul className="m-0 list-none p-0">{offersOf(products).length ? <li><Link to={`${home}?ver=ofertas`} className={link}>Ofertas</Link></li> : null}<li><Link to={home} className={link}>Todo el catálogo</Link></li><li><Link to={purchasesPath(store.slug)} className={link}>Rastrear mi compra</Link></li></ul></Part>
      {chat || store.instagram || store.address ? <Part title="Contacto"><ul className="m-0 list-none p-0">
        {chat ? <li><a href={chat} target="_blank" rel="noreferrer" className={link}><WhatsApp size={18} />WhatsApp</a></li> : null}
        {store.instagram ? <li><a href={`https://instagram.com/${store.instagram}`} target="_blank" rel="noreferrer" className={link}><AtSign size={18} aria-hidden="true" />Instagram</a></li> : null}
        {store.address ? <li><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`} target="_blank" rel="noreferrer" className={link}><MapPin size={18} aria-hidden="true" />Cómo llegar</a></li> : null}
      </ul></Part> : null}
      {store.methods.length ? <Part title="Formas de pago"><ul className="m-0 mt-2.5 flex list-none flex-wrap gap-2 p-0">{store.methods.map((item) => <li key={item.id} className="rounded-[9px] bg-white/12 px-3 py-1.5 text-[14px] font-semibold">{PAY_METHODS[item.id].name}</li>)}</ul></Part> : null}
    </div>
  );
  return (
    <Toasts>
      <ShopContext value={value}>
        <ShopFrame store={store} action={action} footer={footer} perks={perks} catalog={catalog}><Outlet /></ShopFrame>
        <Presence>{open ? <div style={shopColors(store.color)}><CartPanel onClose={() => setOpen(false)} /></div> : null}</Presence>
      </ShopContext>
    </Toasts>
  );
}
