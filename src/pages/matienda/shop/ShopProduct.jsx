import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, CreditCard, FileText, Layers, ListChecks, Share2, ShoppingCart, Sparkles, Star, Store as StoreIcon, Truck, Zap } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { productSeo } from '../../../core/matiendaSeo';
import { MAX_UNITS, PAY_METHODS, askMessage, badgeOf, discount, money, productPath, sizeName, stockState, storePath, whatsappUrl } from '../../../core/matienda';
import { copyText, shopApi, when } from '../api';
import { useToast } from '../toast';
import { Presence } from '../stage';
import { Avatar, Button, Empty, Modal, Photo, Stars, Tag } from '../ui';
import ReviewForm from './ReviewForm';
import WhatsApp from './WhatsApp';
import { AddToCart } from './ShopLayout';
import { Countdown, Price, ProductTile } from './Shelf';
import { many, myOrders, shipsFree, useShop, variantName } from './shop';

export default function ShopProduct() {
  const { productId } = useParams();
  const { store, products } = useShop();
  const { search, hash } = useLocation();
  const product = products.find((item) => item.link === productId || item.id === productId);
  if (!product) return <main className="py-10"><SeoHead path={storePath(store.slug)} site={store.name} title="Producto no disponible" noindex /><Empty title="Este producto ya no está disponible"><Button to={storePath(store.slug)} variant="dark">Ver el catálogo</Button></Empty></main>;
  // Un enlace viejo, con el id, pasa al que lleva el nombre.
  if (product.link && product.link !== productId) return <Navigate replace to={`${productPath(store.slug, product)}${search}${hash}`} />;
  return <Product key={product.id} product={product} />;
}

function Product({ product }) {
  const { store, products, categories, count, openCart } = useShop();
  const toast = useToast();
  const [params] = useSearchParams();
  const base = `/stores/${store.slug}/products/${product.id}`;
  const { variants } = product;
  const alive = (item) => !product.track_stock || item.stock > 0;
  const [chosen, setChosen] = useState(() => { const first = variants.find(alive) || variants[0]; return { color: first?.color || '', size: first?.size || '' }; });
  const [photo, setPhoto] = useState(() => variants.find(alive)?.image || product.images[0]);
  const [more, setMore] = useState(null);
  // Solo califica quien ya lo recibió: el servidor lo confirma con los pedidos de este navegador o el del enlace.
  const [mine, setMine] = useState({ order: '', rating: 0 });
  const [writing, setWriting] = useState(false);
  const from = params.get('pedido') || '';
  useEffect(() => { let live = true; shopApi(base).then((data) => { if (live) setMore(data); }, () => {}); return () => { live = false; }; }, [base]);
  useEffect(() => {
    const tokens = [...new Set([from, ...myOrders(store.slug)].filter(Boolean))];
    if (!tokens.length || !store.reviews_on) return undefined;
    let live = true;
    shopApi(`${base}/mine`, { method: 'POST', body: { tokens } }).then((data) => { if (live) { setMine(data); if (from && data.order && !data.rating) setWriting(true); } }, () => {});
    return () => { live = false; };
  }, [base, from, store.reviews_on, store.slug]);

  const variant = variants.find((item) => item.color === chosen.color && item.size === chosen.size) || null;
  const colors = [...new Map(variants.filter((item) => item.color).map((item) => [item.color, item])).values()];
  const sizes = [...new Set(variants.map((item) => item.size).filter(Boolean))];
  const stock = variants.length ? variant?.stock ?? 0 : product.stock;
  const limit = product.track_stock ? Math.min(stock, MAX_UNITS) : MAX_UNITS;
  const out = limit < 1;
  const price = variant?.price ?? product.price;
  const url = window.location.origin + productPath(store.slug, product);
  const ask = store.whatsapp ? whatsappUrl(store.whatsapp, askMessage(store, product, { variant: variantName(variant), price, url })) : '';
  // Primero los de la misma categoría; si faltan, lo más pedido.
  const others = products.filter((item) => item.id !== product.id && stockState(item) !== 'agotado');
  const near = (item) => (product.category_id && item.category_id === product.category_id ? 1 : 0);
  const related = others.toSorted((a, b) => near(b) - near(a) || b.sold - a.sold).slice(0, 10);
  const category = categories.find((item) => item.id === product.category_id);
  const before = variant?.price ? 0 : product.compare_price;
  const off = price === null ? 0 : discount(price, before);
  const free = shipsFree(store, price);
  const ways = [
    store.mode === 'venta' && store.delivery_on ? [Truck, free ? 'Envío gratis' : store.shipping_fee ? `Envío a domicilio por ${money(store.shipping_fee, store.currency)}` : 'Envío a domicilio', free ? '' : store.free_shipping_from ? `Gratis en compras desde ${money(store.free_shipping_from, store.currency)}` : store.shipping_fee ? '' : 'La tienda te confirma el valor'] : null,
    store.pickup_on && store.address ? [StoreIcon, 'Recoge en la tienda', store.address] : null,
    store.methods.length ? [CreditCard, 'Paga como prefieras', store.methods.map((item) => PAY_METHODS[item.id].name).join(', ')] : null,
  ].filter(Boolean);
  const badge = badgeOf(product.badge);
  const seo = useMemo(() => productSeo(store, product, category?.name, more?.description), [category?.name, more?.description, product, store]);

  const buy = store.mode === 'cotizacion' ? 'Agregar a mi cotización' : 'Agregar al carrito';
  const materials = String(more?.materials || '').split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
  const head = 'm-0 flex items-center gap-2.5 text-[18px] font-bold';
  const sign = (Icon) => <Icon size={20} aria-hidden="true" className="shrink-0 text-ti-dim" />;
  const wa = 'ti-press grid shrink-0 cursor-pointer place-items-center rounded-[16px] bg-[#0f7a3d] text-white no-underline hover:bg-[#0b6a34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';
  const card = 'rounded-[22px] bg-[#f4f4f6] p-5';

  const pickColor = (item) => {
    const same = variants.find((row) => row.color === item.color && row.size === chosen.size && alive(row)) || variants.find((row) => row.color === item.color && alive(row)) || item;
    setChosen({ color: same.color, size: same.size });
    if (same.image) setPhoto(same.image);
  };
  const share = async () => {
    if (navigator.share) {
      const text = `*${product.name}*${price === null ? '' : `\n${money(price, store.currency)}`}\n${store.name}`;
      // Con foto adjunta, si el teléfono lo permite: así llega aunque la app no arme la vista del enlace.
      const file = seo.image && window.matchMedia('(pointer: coarse)').matches ? await fetch(seo.image, { signal: AbortSignal.timeout(2500) }).then((res) => (res.ok ? res.blob() : null)).then((blob) => (blob ? new File([blob], `${product.link || 'producto'}.jpg`, { type: 'image/jpeg' }) : null)).catch(() => null) : null;
      const withPhoto = file && { files: [file], text: `${text}\n${url}` };
      try { await navigator.share(withPhoto && navigator.canShare?.(withPhoto) ? withPhoto : { title: product.name, text, url }); return; } catch (err) { if (err.name === 'AbortError') return; }
    }
    toast(await copyText(url) ? 'Enlace copiado' : 'No se pudo copiar');
  };
  const pill = (on) => `flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] border px-3.5 text-[16px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:text-[#9b9892] disabled:line-through ${on ? 'border-ti-ink outline-1 outline-ti-ink' : 'border-ti-line hover:border-ti-dim'}`;

  return (
    <main className="bg-[#f4f4f6]"><div className="mx-auto max-w-[1440px] md:px-8 md:pb-16 md:pt-4">
      <SeoHead path={productPath(store.slug, product)} {...seo} />
      <div className="flex min-h-13 items-center gap-2 bg-white px-1.5 md:mb-3 md:min-h-11 md:bg-transparent md:px-0">
        <Link to={category ? `${storePath(store.slug)}?categoria=${category.id}` : storePath(store.slug)} className="ti-press inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-[13px] px-2.5 text-[16px] font-semibold text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-ti-ink md:hidden"><ArrowLeft size={20} aria-hidden="true" className="shrink-0" /><span className="truncate">{category?.name || 'Catálogo'}</span></Link>
        <nav aria-label="Dónde estás" className="flex min-w-0 items-center gap-1.5 text-[14px] text-ti-dim max-md:hidden"><Link to={storePath(store.slug)} className="py-1.5 text-ti-dim hover:text-ti-ink">Inicio</Link>{category ? <><ChevronRight size={14} aria-hidden="true" className="shrink-0" /><Link to={`${storePath(store.slug)}?categoria=${category.id}`} className="shrink-0 py-1.5 text-ti-dim hover:text-ti-ink">{category.name}</Link></> : null}<ChevronRight size={14} aria-hidden="true" className="shrink-0" /><span className="truncate text-ti-ink">{product.name}</span></nav>
        <button type="button" onClick={share} className="ti-press ml-auto inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] border-0 bg-transparent px-3 text-[15px] font-semibold text-ti-ink hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-ti-ink"><Share2 size={18} aria-hidden="true" />Compartir</button>
      </div>
      <div className="grid gap-4 bg-white md:grid-cols-[1.1fr_1fr] md:gap-10 md:rounded-[26px] md:p-6">
        <div className="min-w-0 md:sticky md:top-[146px] md:self-start">
          <div>
            <Photo key={photo} src={photo} alt={product.name} className="ti-fade-in aspect-square w-full bg-[#f8f8fa] md:max-h-[calc(100dvh-290px)] md:min-h-80 md:rounded-[22px]" />
          </div>
          {product.images.length > 1 ? <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] max-md:px-4">{product.images.map((src, index) => <button key={src} type="button" aria-label={`Ver foto ${index + 1}`} aria-pressed={src === photo} onClick={() => setPhoto(src)} className={`size-[72px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] border-2 bg-[#f4f4f3] p-0 ${src === photo ? 'border-ti-ink' : 'border-transparent'}`}><Photo src={src} fit="cover" className="size-full" /></button>)}</div> : null}
        </div>
        <div className="min-w-0 max-md:px-4 max-md:pb-6">
          {off ? <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 bg-linear-to-r from-[#b93452] to-[#cc5040] px-4 py-2.5 text-white max-md:-mx-4 max-md:-mt-4 md:rounded-[16px]"><b className="flex items-center gap-1.5 text-[18px] font-extrabold tracking-[-0.02em]"><Zap size={19} fill="#ffdf85" aria-hidden="true" className="text-[#ffdf85]" /><span className="max-sm:sr-only">Oferta</span></b><span className="text-[15px] font-semibold">Ahorras {money(before - price, store.currency)}</span>{store.offers_end ? <span className="ml-auto"><Countdown until={store.offers_end} /></span> : null}</div> : null}
          <div className="flex flex-wrap gap-1.5">{badge ? <Tag tone={badge.tone}>{badge.name}</Tag> : null}{product.brand ? <Tag>{product.brand}</Tag> : null}</div>
          <h1 className="m-0 mt-2 text-balance text-[24px] font-bold leading-[1.15] tracking-[-0.025em] md:text-[34px]">{product.name}</h1>
          {product.rating_count || product.sold ? <p className="m-0 mt-2 flex flex-wrap items-center gap-x-3 text-[15px] text-ti-dim">{product.rating_count ? <a href="#resenas" className="inline-flex items-center gap-1.5 text-ti-dim"><Stars value={product.rating_avg} size={17} />{product.rating_count} {product.rating_count === 1 ? 'reseña' : 'reseñas'}</a> : null}{product.sold ? <span><b className="text-ti-ink">{many(product.sold)}</b> {product.sold === 1 ? 'vendido' : 'vendidos'}</span> : null}</p> : null}
          <div className="mt-3"><Price size="lg" price={price} before={before} currency={store.currency} /></div>
          {colors.length ? <fieldset className="m-0 mt-6 border-0 p-0"><legend className="mb-2 p-0 font-semibold">Color: <span className="font-medium text-ti-dim">{chosen.color}</span></legend><div className="flex flex-wrap gap-2">{colors.map((item) => <button key={item.color} type="button" aria-pressed={chosen.color === item.color} onClick={() => pickColor(item)} className={pill(chosen.color === item.color)}>{item.color_hex ? <span aria-hidden="true" style={{ background: item.color_hex }} className="size-5 rounded-full border border-black/15" /> : null}{item.color}</button>)}</div></fieldset> : null}
          {sizes.length ? <fieldset className="m-0 mt-5 border-0 p-0"><legend className="mb-2 p-0 font-semibold">{sizeName(product)}: <span className="font-medium text-ti-dim">{chosen.size}</span></legend><div className="flex flex-wrap gap-2">{sizes.map((size) => { const row = variants.find((item) => item.size === size && item.color === chosen.color); return <button key={size} type="button" disabled={!row || !alive(row)} aria-pressed={chosen.size === size} onClick={() => { setChosen({ ...chosen, size }); if (row.image) setPhoto(row.image); }} className={pill(chosen.size === size)}>{size}</button>; })}</div></fieldset> : null}
          <p className="m-0 mt-5 text-[15px] font-semibold">{out ? <span className="text-ti-bad">Agotado</span> : product.track_stock && store.show_stock ? <span className={stock <= product.low_stock ? 'text-ti-bad' : 'text-ti-ok'}>{stock === 1 ? 'Queda 1 unidad' : `Quedan ${stock} unidades`}</span> : <span className="text-ti-ok">Disponible</span>}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {store.mode !== 'catalogo' ? <div className="flex basis-full flex-wrap gap-2.5 max-md:hidden"><AddToCart product={product} variant={variant} limit={limit} label={out ? 'Agotado' : buy} className="min-w-56 flex-1" />{ask ? <a href={ask} target="_blank" rel="noreferrer" aria-label="Preguntar por WhatsApp" title="Preguntar por WhatsApp" className={`${wa} size-13`}><WhatsApp size={25} /></a> : null}{count ? <Button size="lg" icon={ShoppingCart} onClick={openCart} className="ti-pop-in !min-h-13 basis-full whitespace-nowrap">Ver carrito</Button> : null}</div> : null}
            {ask && store.mode === 'catalogo' ? <Button href={ask} target="_blank" rel="noreferrer" icon={WhatsApp} size="lg" className="!bg-[#0f7a3d] !text-white max-md:!hidden">WhatsApp</Button> : null}
          </div>
          {ways.length ? <ul className="m-0 mt-5 list-none divide-y divide-ti-line rounded-[18px] border border-ti-line px-4 py-0">{ways.map(([Icon, name, text]) => <li key={name} className="flex items-center gap-3 py-3"><Icon size={22} aria-hidden="true" className="shrink-0 text-ti-dim" /><span className="min-w-0"><b className="block text-[15.5px] leading-snug">{name}</b>{text ? <span className="block text-[14px] leading-snug text-ti-dim">{text}</span> : null}</span></li>)}</ul> : null}
          {more ? (
            <div className="ti-rise mt-5 flex flex-col gap-3">
              {more.description ? <section className={card}><h2 className={head}>{sign(FileText)}Descripción</h2><p className="m-0 mt-3 max-w-[65ch] whitespace-pre-line text-[17px] leading-relaxed">{more.description}</p></section> : null}
              {more.specs?.length ? <section className={card}><h2 className={head}>{sign(ListChecks)}Características</h2><dl className="m-0 mt-2">{more.specs.map(([name, value]) => <div key={name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-3 border-t border-black/8 py-2.5 first:border-0"><dt className="text-ti-dim">{name}</dt><dd className="m-0 break-words font-semibold">{value}</dd></div>)}</dl></section> : null}
              {materials.length ? <section className={card}><h2 className={head}>{sign(Layers)}Materiales</h2><ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">{materials.map((item) => <li key={item} className="rounded-full bg-white px-3.5 py-1.5 font-semibold">{item}</li>)}</ul></section> : null}
              {more.care ? <section className={card}><h2 className={head}>{sign(Sparkles)}Cuidado</h2><p className="m-0 mt-3 max-w-[65ch] whitespace-pre-line text-[17px] leading-relaxed">{more.care}</p></section> : null}
            </div>
          ) : null}
        </div>
      </div>
      {store.reviews_on && more ? (
        <section id="resenas" className="mt-3 scroll-mt-32 bg-white p-4 py-6 md:mt-6 md:rounded-[26px] md:p-7">
          <h2 className="m-0 text-[26px] font-bold tracking-[-0.025em]">Reseñas de este producto</h2>
          {mine.order ? <button type="button" onClick={() => setWriting(true)} className="ti-press mt-4 flex w-full cursor-pointer items-center gap-3 rounded-[18px] border-0 bg-[#f4f4f6] p-4 text-left text-ti-ink focus-visible:outline-2 focus-visible:outline-ti-ink md:w-fit"><span className="min-w-0 flex-1"><b className="block text-[16px]">{mine.rating ? 'Tu calificación' : 'Ya lo recibiste, ¿qué tal?'}</b><span className="text-[14px] text-ti-dim">{mine.rating ? 'Toca para cambiarla' : 'Califícalo con un toque'}</span></span><Stars value={mine.rating} size={24} /></button> : null}
          {more.reviews.length ? <ul className="m-0 mt-4 list-none p-0">{more.reviews.map((row) => <li key={row.id} className="flex gap-3 border-t border-ti-line py-4 first:border-0 first:pt-0"><Avatar name={row.name} /><div className="min-w-0"><p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1"><Stars value={row.rating} /><b>{row.name}</b>{row.verified ? <Tag tone="green">Compra verificada</Tag> : null}<span className="text-[14px] text-ti-dim">{when(row.created_at)}</span></p>{row.comment ? <p className="m-0 mt-1.5 max-w-[65ch] whitespace-pre-line text-[17px]">{row.comment}</p> : null}</div></li>)}</ul> : <div className="mt-4 flex items-center gap-3 text-ti-dim"><Star size={22} aria-hidden="true" className="shrink-0" /><p className="m-0">Todavía no tiene reseñas.</p></div>}
          {mine.order ? null : <p className="m-0 mt-3 text-[15px] text-ti-dim">Solo opina quien ya recibió el producto.</p>}
          <Presence>{writing ? <Modal title={product.name} onClose={() => setWriting(false)}><ReviewForm path={`${base}/reviews`} order={mine.order} rating={mine.rating} title="¿Qué te pareció?" onRate={(rating, data) => { setMine((old) => ({ ...old, rating })); setMore((old) => ({ ...old, reviews: data.reviews })); }} onDone={() => { setWriting(false); toast('Gracias por tu reseña'); }} /></Modal> : null}</Presence>
        </section>
      ) : null}
      {related.length ? <section className="mt-7 px-3 md:mt-10 md:px-0"><h2 className="m-0 mb-3 text-[22px] font-extrabold tracking-[-0.03em] md:mb-4 md:text-[28px]">También te puede gustar</h2><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4 xl:grid-cols-5">{related.map((item, index) => <ProductTile key={item.id} index={index} product={item} store={store} />)}</div></section> : null}
      {/* En celular el botón acompaña toda la página. */}
      {store.mode !== 'catalogo' || ask ? (
        <div className="sticky bottom-0 z-20 mt-8 flex items-center gap-3 border-t border-ti-line bg-white/92 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
          {price === null || store.mode === 'catalogo' ? null : <span className="shrink-0"><span className="block text-[13px] text-ti-dim">Precio</span><b className="block whitespace-nowrap text-[20px] leading-tight tracking-[-0.02em]">{money(price, store.currency)}</b></span>}
          {store.mode === 'catalogo' ? <Button href={ask} target="_blank" rel="noreferrer" icon={WhatsApp} size="lg" className="flex-1 !bg-[#0f7a3d] !text-white">WhatsApp</Button> : <>{ask ? <a href={ask} target="_blank" rel="noreferrer" aria-label="Preguntar por WhatsApp" className={`${wa} size-13`}><WhatsApp size={25} /></a> : null}<AddToCart product={product} variant={variant} limit={limit} label={out ? 'Agotado' : 'Agregar'} className="min-w-0 flex-1" /></>}
        </div>
      ) : null}
    </div></main>
  );
}
