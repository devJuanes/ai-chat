import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { AtSign, ChevronRight, Flame, MapPin, Sparkles, Star, Zap } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { categorySeo, shopSeo } from '../../../core/matiendaSeo';
import { PAY_METHODS, categoryOf, categoryPath, discount, money, productPath, stockState, storePath, whatsappUrl } from '../../../core/matienda';
import { Avatar, Button, Empty, Modal, Photo, Stars } from '../ui';
import { useWide } from '../motion';
import { when } from '../api';
import { Presence } from '../stage';
import { Carousel } from './Banners';
import WhatsApp from './WhatsApp';
import { Countdown, MiniTile, ProductTile, Rail } from './Shelf';
import { findProducts, many, offersOf, priceFrom, slidesOf, topOf, useShop } from './shop';

const SORTS = [['', 'Más nuevos'], ['vendidos', 'Más vendidos'], ['notas', 'Mejor calificados'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']];
const TINTS = ['#fbe9df', '#e6edfa', '#fae6ed', '#e1f3e8', '#fbf0d2', '#ece7f9', '#dff2f4', '#f8ebda'];
const PAGE = 30;

/** Caja al lado del carrusel, en computador: tres productos con su precio. */
function SideBox({ title, to, icon: Icon, products, store, className }) {
  return (
    <section className={`flex min-h-0 flex-1 flex-col rounded-[22px] p-3 ${className}`}>
      <Link to={to} className="flex min-h-8 items-center gap-1.5 rounded-[8px] px-1 text-[18px] font-extrabold tracking-[-0.02em] text-current no-underline focus-visible:outline-2 focus-visible:outline-current"><Icon size={19} fill="currentColor" aria-hidden="true" />{title}<ChevronRight size={18} strokeWidth={2.6} aria-hidden="true" className="ml-auto" /></Link>
      <ul className="m-0 mt-2 grid min-h-0 flex-1 list-none grid-cols-3 gap-2 p-0">
        {products.slice(0, 3).map((item) => { const { price } = priceFrom(item); const off = price === item.price ? discount(price, item.compare_price) : 0; return <li key={item.id} className="min-h-0"><Link to={productPath(store.slug, item)} aria-label={item.name} className="group flex h-full flex-col overflow-hidden rounded-[14px] bg-white text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-ti-ink"><span className="relative block min-h-0 flex-1 overflow-hidden"><Photo src={item.images[0]} name={item.name} fit="cover" className="absolute inset-0 size-full transition-[scale] duration-500 group-hover:scale-106" />{off ? <b className="absolute left-0 top-0 rounded-br-[10px] bg-[#bf3550] px-1.5 text-[13px] text-white">-{off}%</b> : null}</span><b className={`truncate px-1 py-1.5 text-center text-[13.5px] font-extrabold tracking-[-0.03em] ${off ? 'text-[#bf3550]' : ''}`}>{price === null ? 'Ver' : money(price, store.currency)}</b></Link></li>; })}
      </ul>
    </section>
  );
}

const mapOf = (store) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`;

/** Quién vende: logo, nombre, calificación y cómo escribir. Al tocarlo se ve todo sobre la tienda. */
function StoreBar({ store, products, reviews }) {
  const [open, setOpen] = useState(false);
  const chat = store.whatsapp ? whatsappUrl(store.whatsapp, `Hola ${store.name}, vi tu catálogo y quiero hacer una pregunta.`) : '';
  const sold = products.reduce((sum, item) => sum + item.sold, 0);
  const round = 'ti-press inline-grid size-11 shrink-0 place-items-center rounded-full bg-[#f1f1f4] no-underline hover:bg-[#e6e6eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';
  return (
    <section className="relative flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-[0_0_0_1px_rgb(23_23_27/0.05)] md:gap-4 md:p-4">
      {store.logo ? <Photo src={store.logo} fit="cover" className="size-14 shrink-0 rounded-[16px] border border-ti-line md:size-16" /> : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-[16px] bg-[var(--shop)] text-[26px] font-extrabold text-[var(--shop-ink)] md:size-16">{store.name[0].toUpperCase()}</span>}
      <div className="min-w-0 flex-1">
        <h1 className="m-0"><button type="button" onClick={() => setOpen(true)} className="flex max-w-full cursor-pointer items-center gap-1 rounded-[8px] border-0 bg-transparent p-0 text-left text-ti-ink after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ti-ink"><span className="line-clamp-2 text-[20px] font-extrabold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere] md:text-[25px]">{store.name}</span><ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" className="shrink-0 text-ti-dim" /></button></h1>
        {store.tagline ? <p className="m-0 truncate text-[14px] text-ti-dim md:text-[16px]">{store.tagline}</p> : null}
        <p className="m-0 mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[14px] text-ti-dim">
          {store.rating_count ? <span className="inline-flex items-center gap-1"><Star size={14} aria-hidden="true" className="fill-[#f0a000] text-[#f0a000]" /><b className="text-ti-ink">{store.rating_avg.toLocaleString('es-CO', { maximumFractionDigits: 1 })}</b>({store.rating_count})</span> : null}
          {products.length ? <span><b className="text-ti-ink">{products.length}</b> {products.length === 1 ? 'producto' : 'productos'}</span> : null}
          {sold ? <span><b className="text-ti-ink">{many(sold)}</b> {sold === 1 ? 'vendido' : 'vendidos'}</span> : null}
        </p>
      </div>
      <div className="relative z-10 flex shrink-0 gap-2">
        {store.address ? <a href={mapOf(store)} target="_blank" rel="noreferrer" aria-label="Cómo llegar" title="Cómo llegar" className={`${round} max-md:hidden`}><MapPin size={20} aria-hidden="true" /></a> : null}
        {store.instagram ? <a href={`https://instagram.com/${store.instagram}`} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram" className={`${round} max-sm:hidden`}><AtSign size={20} aria-hidden="true" /></a> : null}
        {chat ? <a href={chat} target="_blank" rel="noreferrer" className="ti-press inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0f7a3d] px-4 text-[15px] font-bold text-white no-underline hover:bg-[#0b6a34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink max-sm:w-11 max-sm:justify-center max-sm:px-0"><WhatsApp size={20} /><span className="max-sm:sr-only">WhatsApp</span></a> : null}
      </div>
      <Presence>{open ? <StoreSheet store={store} reviews={reviews} chat={chat} onClose={() => setOpen(false)} /> : null}</Presence>
    </section>
  );
}

/** Categorías en círculos, con la foto de su producto más pedido. */
function Circles({ store, products, categories }) {
  const shown = categories.map((item) => { const mine = products.filter((row) => row.category_id === item.id); return { ...item, photo: (mine.filter((row) => row.images[0]).toSorted((a, b) => b.sold - a.sold)[0] || mine[0]) }; });
  return (
    <Rail label="Categorías" gap="gap-1 md:gap-4" className="py-1 md:[justify-content:safe_center]">
      {shown.map((item, index) => <li key={item.id} className="w-[84px] shrink-0 snap-start md:w-[116px]"><Link to={categoryPath(store.slug, item)} className="ti-press group flex flex-col items-center gap-1.5 rounded-[16px] text-center text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-ti-ink"><span style={{ background: TINTS[index % TINTS.length] }} className="grid size-[70px] place-items-center overflow-hidden rounded-full md:size-[100px]"><Photo src={item.photo?.images[0]} name={item.photo?.name} fit="cover" className="size-full transition-[scale] duration-500 group-hover:scale-110 motion-reduce:scale-100" /></span><span className="line-clamp-2 text-[13.5px] font-semibold leading-[1.15] md:text-[15px]">{item.name}</span></Link></li>)}
    </Rail>
  );
}

const More = ({ to, children = 'Ver todo' }) => <Link to={to} className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-[8px] text-[15px] font-bold text-current no-underline hover:underline focus-visible:outline-2 focus-visible:outline-current">{children}<ChevronRight size={17} strokeWidth={2.6} aria-hidden="true" /></Link>;
const Title = ({ children }) => <h2 className="m-0 flex items-center gap-2 text-[21px] font-extrabold tracking-[-0.03em] md:text-[26px]">{children}</h2>;

function Offers({ store, products }) {
  return (
    <section className="rounded-[20px] bg-linear-to-r from-[#b93452] to-[#cc5040] px-3 pb-3 text-white md:rounded-[24px] md:px-5 md:pb-5">
      <div className="flex min-h-14 flex-wrap items-center gap-x-4 py-1"><Title><Zap size={23} fill="#ffdf85" aria-hidden="true" className="text-[#ffdf85]" />Ofertas</Title>{store.offers_end ? <Countdown until={store.offers_end} /> : null}<More to="?ver=ofertas"><span>Ver<span className="max-sm:hidden"> todas</span></span></More></div>
      <Rail label="Ofertas">{products.slice(0, 14).map((item) => <MiniTile key={item.id} product={item} store={store} bar />)}</Rail>
    </section>
  );
}

/** Una caja por categoría, con cuatro productos. Solo en tiendas surtidas. */
function Corners({ store, products, categories }) {
  const boxes = categories.map((item) => ({ ...item, items: products.filter((row) => row.category_id === item.id && row.images[0] && stockState(row) !== 'agotado').slice(0, 4) })).filter((item) => item.items.length === 4).slice(0, 3);
  if (boxes.length < 3) return null;
  return (
    <ul className="-mx-3 my-0 flex snap-x list-none gap-2.5 overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:px-0">
      {boxes.map((box, index) => <li key={box.id} style={{ background: TINTS[(index * 3 + 1) % TINTS.length] }} className="w-[78vw] max-w-[330px] shrink-0 snap-center rounded-[22px] p-3 text-ti-ink md:w-auto md:max-w-none md:p-4"><div className="flex items-center"><Title>{box.name}</Title><More to={categoryPath(store.slug, box)} /></div><div className="mt-1 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">{box.items.map((item) => <Link key={item.id} to={productPath(store.slug, item)} aria-label={item.name} className="group overflow-hidden rounded-[14px] bg-white text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-ti-ink"><span className="block overflow-hidden"><Photo src={item.images[0]} fit="cover" className="aspect-square w-full transition-[scale] duration-500 group-hover:scale-106" /></span><b className="block truncate px-1.5 py-1.5 text-center text-[14px] font-extrabold tracking-[-0.03em]">{item.price === null ? 'Ver' : money(priceFrom(item).price, store.currency)}</b></Link>)}</div></li>)}
    </ul>
  );
}

/** Los productos, que van apareciendo al bajar. */
function Grid({ list, store, alone }) {
  const [limit, setLimit] = useState(PAGE);
  const end = useRef(null);
  const more = list.length > limit;
  useEffect(() => {
    if (!more) return undefined;
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setLimit((value) => value + PAGE); }, { root: end.current.closest('.overflow-y-auto'), rootMargin: '700px 0px' });
    watch.observe(end.current);
    return () => watch.disconnect();
  }, [limit, more]);
  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4 xl:grid-cols-5">{list.slice(0, limit).map((item, index) => <ProductTile key={item.id} index={index} product={item} store={store} alone={alone} />)}</div>
      {more ? <div ref={end} className="grid place-items-center pt-6"><Button onClick={() => setLimit(limit + PAGE)}>Ver más productos</Button></div> : null}
    </>
  );
}

/** Todo sobre la tienda: quiénes son, cómo escribirles, cómo se paga y qué opinan sus clientes. */
function StoreSheet({ store, reviews, chat, onClose }) {
  const row = 'flex min-h-13 items-center gap-3 rounded-[14px] px-1 text-[16px] font-semibold text-ti-ink no-underline hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-ti-ink';
  const spot = 'grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#f1f1f4]';
  const title = 'm-0 text-[19px] font-bold tracking-[-0.02em]';
  return (
    <Modal title={store.name} onClose={onClose}>
      <div className="flex flex-col gap-6">
        {store.about || store.tagline ? <p className="m-0 max-w-[60ch] whitespace-pre-line text-[16px] leading-relaxed">{store.about || store.tagline}</p> : null}
        {chat || store.instagram || store.address ? <ul className="m-0 list-none p-0">
          {chat ? <li><a href={chat} target="_blank" rel="noreferrer" className={row}><span className={spot}><WhatsApp size={20} className="text-[#12803f]" /></span>WhatsApp</a></li> : null}
          {store.instagram ? <li><a href={`https://instagram.com/${store.instagram}`} target="_blank" rel="noreferrer" className={row}><span className={spot}><AtSign size={20} aria-hidden="true" /></span>Instagram</a></li> : null}
          {store.address ? <li><a href={mapOf(store)} target="_blank" rel="noreferrer" className={row}><span className={spot}><MapPin size={20} aria-hidden="true" /></span><span className="min-w-0">Cómo llegar<span className="block truncate text-[14px] font-normal text-ti-dim">{store.address}</span></span></a></li> : null}
        </ul> : null}
        {store.methods.length ? <section><h3 className={title}>Formas de pago</h3><ul className="m-0 mt-2.5 flex list-none flex-wrap gap-2 p-0">{store.methods.map((item) => <li key={item.id} className="rounded-[10px] bg-[#f1f1f4] px-3 py-1.5 text-[15px] font-semibold">{PAY_METHODS[item.id].name}</li>)}</ul></section> : null}
        {store.reviews_on ? <section>
          <h3 className={title}>Opiniones</h3>
          {store.rating_count ? <div className="mt-2.5 flex items-center gap-4 rounded-[18px] bg-[#f4f4f6] p-4"><b className="text-[40px] font-extrabold leading-none tracking-[-0.04em]">{store.rating_avg.toLocaleString('es-CO', { maximumFractionDigits: 1 })}</b><span><Stars value={store.rating_avg} size={20} /><span className="block text-[15px] text-ti-dim">{store.rating_count} {store.rating_count === 1 ? 'opinión' : 'opiniones'}</span></span></div> : <p className="m-0 mt-1.5 text-ti-dim">Todavía no hay. Al recibir tu pedido puedes dejar la primera.</p>}
          {reviews.length ? <ul className="m-0 list-none p-0">{reviews.map((item) => <li key={item.id} className="flex gap-3 border-t border-ti-line py-4 first:border-0"><Avatar name={item.name} /><div className="min-w-0"><b className="block truncate leading-tight">{item.name}</b><span className="flex items-center gap-2 text-[14px] text-ti-dim"><Stars value={item.rating} size={14} />{when(item.created_at)}</span>{item.comment ? <p className="m-0 mt-1 whitespace-pre-line">{item.comment}</p> : null}</div></li>)}</ul> : null}
        </section> : null}
      </div>
    </Modal>
  );
}

export default function ShopHome() {
  const { store, products, categories, reviews } = useShop();
  const [params, setParams] = useSearchParams();
  const wide = useWide(1100);
  const q = params.get('q') || ''; const only = params.get('ver') || ''; const sort = params.get('orden') || '';
  const { categoryLink } = useParams();
  const current = categoryLink ? categoryOf(categories, categoryLink) : null;
  const category = current?.id || '';
  const seo = useMemo(() => (current ? categorySeo(store, current, products.filter((item) => item.category_id === current.id)) : shopSeo(store, categories)), [categories, current, products, store]);
  const setSort = (value) => setParams((old) => { const next = new URLSearchParams(old); if (value) next.set('orden', value); else next.delete('orden'); return next; }, { replace: true });
  const offers = useMemo(() => offersOf(products), [products]);
  const top = useMemo(() => topOf(products), [products]);
  const fresh = useMemo(() => products.filter((item) => stockState(item) !== 'agotado'), [products]);
  const slides = useMemo(() => slidesOf(store, products), [products, store]);

  const shown = useMemo(() => {
    const base = only === 'ofertas' ? offers : only === 'vendidos' ? top : products;
    const list = findProducts(base, categories, q).filter((item) => !category || item.category_id === category);
    const cost = (item) => priceFrom(item).price;
    const by = { vendidos: (a, b) => b.sold - a.sold, notas: (a, b) => b.rating_avg - a.rating_avg || b.rating_count - a.rating_count, menor: (a, b) => cost(a) - cost(b), mayor: (a, b) => cost(b) - cost(a) }[sort];
    const sorted = by ? list.toSorted(by) : list;
    // Lo agotado va de último.
    return sorted.toSorted((a, b) => (stockState(a) === 'agotado') - (stockState(b) === 'agotado'));
  }, [categories, category, offers, only, products, q, sort, top]);

  const filtered = Boolean(q || category || only);
  const title = q ? `Resultados para “${q}”` : category ? current.name : only === 'ofertas' ? 'Ofertas' : only === 'vendidos' ? 'Los más vendidos' : only === 'nuevos' ? 'Recién llegados' : 'Todo el catálogo';
  const boxes = [offers.length > 2 ? { title: 'Ofertas', to: '?ver=ofertas', icon: Zap, products: offers, className: 'bg-[#fbe7e6] text-[#a82b45]' } : null, top.length > 2 ? { title: 'Más vendidos', to: '?ver=vendidos', icon: Flame, products: top, className: 'bg-[#fbefcf] text-[#5f4512]' } : null, { title: 'Recién llegados', to: '?ver=nuevos', icon: Sparkles, products: fresh, className: 'bg-[#e6edfa] text-[#284a86]' }].filter((box) => box && box.products.length > 2).slice(0, 2);
  const sorts = SORTS.filter(([id]) => (store.show_prices || !['menor', 'mayor'].includes(id)) && !(only === 'vendidos' && id === 'vendidos') && !(id === 'vendidos' && !top.length) && !(id === 'notas' && !products.some((item) => item.rating_count)));

  // Los enlaces viejos (?categoria=) y los banners pasan a la página de la categoría. Una que ya no existe vuelve al inicio.
  const old = params.get('categoria');
  if (old || (categoryLink && !current)) { const found = old && categoryOf(categories, old); return <Navigate replace to={found ? categoryPath(store.slug, found) : storePath(store.slug)} />; }

  return (
    <main className="bg-[#f4f4f6]">
      <SeoHead path={current ? categoryPath(store.slug, current) : storePath(store.slug)} {...seo} />
      {filtered ? null : (
        <div className="relative">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[62%] max-h-72 bg-linear-to-b from-[var(--shop)] to-transparent opacity-90" />
          <div className={`relative mx-auto grid max-w-[1440px] gap-4 px-3 pt-3 md:px-8 md:pt-5 ${wide && boxes.length > 1 ? 'grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_400px]' : ''}`}>
            <Carousel slides={slides} slug={store.slug} products={products} currency={store.currency} className={wide && boxes.length < 2 ? 'mx-auto w-full max-w-[1100px]' : 'w-full'} />
            {wide && boxes.length > 1 ? <div className="flex min-h-0 flex-col gap-3">{boxes.map((box) => <SideBox key={box.title} store={store} {...box} />)}</div> : null}
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3.5 px-3 pb-12 pt-3 md:gap-6 md:px-8 md:pb-16 md:pt-5">
        {filtered ? null : <StoreBar store={store} products={products} reviews={reviews} />}
        {products.length ? (
          <>
            {filtered ? null : <>
              {categories.length > 3 ? <Circles store={store} products={products} categories={categories} /> : null}
              {offers.length > (wide ? 5 : 2) ? <Offers store={store} products={offers} /> : null}
              {top.length > 5 ? <section><div className="flex min-h-12 items-center"><Title><Flame size={24} fill="#f0a35e" aria-hidden="true" className="text-[#d9703a]" />Lo más vendido</Title><More to="?ver=vendidos" /></div><Rail label="Lo más vendido">{top.slice(0, 12).map((item, index) => <MiniTile key={item.id} product={item} store={store} rank={index + 1} />)}</Rail></section> : null}
              <Corners store={store} products={products} categories={categories} />
            </>}
            <section>
              <div className="mb-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 md:mb-4"><h2 className={`m-0 font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere] ${filtered ? 'text-[25px] md:text-[32px]' : 'text-[21px] md:text-[26px]'}`}>{title}{filtered ? <span className="ml-2 text-[16px] font-semibold tracking-normal text-ti-dim">{shown.length} {shown.length === 1 ? 'producto' : 'productos'}</span> : null}</h2>{only === 'ofertas' && store.offers_end ? <Countdown until={store.offers_end} /> : null}
                {products.length > 3 && shown.length > 1 ? <div role="group" aria-label="Ordenar" className="-mx-3 flex max-w-[100vw] gap-2 overflow-x-auto px-3 py-1 [scrollbar-width:none] md:mx-0 md:ml-auto md:px-0">{sorts.map(([id, name]) => <button key={id} type="button" aria-pressed={sort === id} onClick={() => setSort(id)} className={`ti-press min-h-10 shrink-0 cursor-pointer rounded-full border px-4 text-[14.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink ${sort === id ? 'border-ti-ink bg-ti-ink text-white' : 'border-ti-line bg-white text-ti-ink hover:border-[#bdbdc6]'}`}>{name}</button>)}</div> : null}
              </div>
              {shown.length ? <Grid key={`${q}|${category}|${only}|${sort}`} list={shown} store={store} alone={products.length === 1} />
                : <div className="rounded-[22px] bg-white"><Empty title="No encontramos eso" text="Prueba con otra palabra o mira todo el catálogo."><Button variant="dark" to={storePath(store.slug)}>Ver todo</Button></Empty></div>}
              {q && !shown.length && top.length > 3 ? <div className="mt-6"><Title>Lo que otros piden</Title><Rail label="Lo que otros piden" className="mt-3">{top.slice(0, 10).map((item) => <MiniTile key={item.id} product={item} store={store} />)}</Rail></div> : null}
            </section>
          </>
        ) : <div className="rounded-[22px] bg-white"><Empty title="Pronto habrá productos" text="Esta tienda está subiendo su catálogo. Vuelve en unos días." /></div>}
      </div>
    </main>
  );
}
