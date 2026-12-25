import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import SeoHead, { buildBreadcrumbLd, buildFaqLd, buildOrganizationLd, graphLd } from '../../components/seo/SeoHead';
import { PERMISSIONS, ROLES, inkOn, money, slugify, storePath } from '../../core/matienda';
import { useAuth } from '../../lib/auth';
import { TIENDA_LOGIN, TIENDA_PANEL, TIENDA_REGISTER } from '../../lib/matiendaPaths';
import { SITE } from '../../lib/site';
import Brand from './Brand';
import Garment from './Garment';
import { paintQr } from './qr';
import { Button, Tag, Tabs } from './ui';

const WRAP = 'mx-auto max-w-[1240px] px-4 md:px-6';
const TITLE = 'm-0 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-balance md:text-[50px]';
const COLORS = [['#cf4500', 'Naranja'], ['#1f4fbf', 'Azul'], ['#0f6f3a', 'Verde'], ['#c2185b', 'Fucsia'], ['#191918', 'Negro']];
const SHELF = [
  { kind: 'tee', name: 'Camiseta oversize', price: 4590000 },
  { kind: 'shoe', name: 'Tenis urbanos', price: 18900000 },
  { kind: 'bag', name: 'Bolso de lona', price: 7200000 },
  { kind: 'hoodie', name: 'Buzo con capota', price: 11900000 },
];
const FAQ = [
  { q: '¿Cuánto cuesta?', a: 'Crear tu tienda, subir productos y recibir pedidos es gratis. Si cobras en línea, la pasarela Landa Pay descuenta su comisión de cada pago.' },
  { q: '¿Tengo que vender en línea?', a: 'No. Puedes dejar solo el catálogo para que te escriban, recibir cotizaciones o vender con carrito y pagos. Lo cambias cuando quieras.' },
  { q: '¿Cómo me llegan los pedidos?', a: 'Te suena un aviso en el panel y te llega un correo. Tu cliente también recibe el resumen y un enlace para ver cómo va y escribirte.' },
  { q: '¿El dinero pasa por MaTienda?', a: 'Solo el de los pagos en línea: queda en tu Billetera y lo retiras cuando quieras. Lo que te paguen por tu Nequi, Daviplata, transferencia o contra entrega te llega directo.' },
  { q: '¿Mis clientes necesitan una cuenta?', a: 'No. Abren tu enlace o escanean tu QR, eligen y piden con su nombre, WhatsApp y correo.' },
];

/** La tienda de muestra que cambia mientras la persona escribe su nombre y elige color. */
function LiveStore({ name, color }) {
  const [cart, setCart] = useState(0);
  return (
    <div className="mx-auto w-full max-w-[350px] rounded-[38px] bg-ti-ink p-2.5" style={{ '--shop': color, '--shop-ink': inkOn(color) }}>
      <div className="overflow-hidden rounded-[29px] bg-white">
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <span className="flex min-w-0 items-center gap-2"><span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[var(--shop)] text-[16px] font-bold text-[var(--shop-ink)]">{name[0].toUpperCase()}</span><span className="truncate text-[17px] font-bold">{name}</span></span>
          <span className="flex h-9 shrink-0 items-center gap-1.5 rounded-[9px] bg-[var(--shop)] px-2.5 text-[15px] font-bold text-[var(--shop-ink)]" aria-live="polite"><ShoppingBag size={16} aria-label="Carrito" />{cart}</span>
        </div>
        <div className="mx-3 rounded-[20px] bg-[var(--shop)] px-4 py-5 text-[26px] font-bold leading-none tracking-[-0.03em] text-[var(--shop-ink)] [overflow-wrap:anywhere]">{name}</div>
        <div className="grid grid-cols-2 gap-3 p-3">
          {SHELF.map((item) => (
            <div key={item.kind} className="min-w-0">
              <div className="relative grid aspect-square place-items-center rounded-[12px] bg-[#f4f4f3]"><Garment kind={item.kind} className="w-3/5" /><button type="button" aria-label={`Agregar ${item.name} a la muestra`} onClick={() => setCart((n) => n + 1)} className="absolute bottom-1.5 right-1.5 grid size-10 cursor-pointer place-items-center rounded-[12px] bg-[var(--shop)] text-[var(--shop-ink)] focus-visible:outline-2 focus-visible:outline-offset-2"><Plus size={19} aria-hidden="true" /></button></div>
              <p className="m-0 mt-1.5 truncate text-[14px] font-semibold">{item.name}</p><p className="m-0 text-[15px] font-bold">{money(item.price)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero({ start, inside }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0][0]);
  const shown = name.trim() || 'Moda Luna';
  return (
    <section className={`${WRAP} grid items-center gap-10 pb-16 pt-8 lg:grid-cols-[1.15fr_1fr] lg:pb-24 lg:pt-12`}>
      <div className="min-w-0">
        <h1 className="m-0 text-[46px] font-semibold leading-[0.98] tracking-[-0.045em] text-balance md:text-[76px]">Tu catálogo, listo para vender</h1>
        <p className="m-0 mt-5 max-w-[44ch] text-[19px] leading-snug text-ti-dim md:text-[21px]">Sube tus productos, comparte un enlace o un QR y recibe pedidos en un solo lugar. Sin carpetas de Drive.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button to={start} variant="primary" size="lg" iconEnd={ArrowRight}>{inside ? 'Ir a mi tienda' : 'Crear mi tienda gratis'}</Button></div>
        <div className="mt-10 max-w-[470px] rounded-[18px] border border-ti-line bg-white p-5">
          <label htmlFor="prueba" className="block text-[17px] font-semibold">Pruébalo con el nombre de tu negocio</label>
          <input id="prueba" value={name} onChange={(event) => setName(event.target.value)} maxLength={26} placeholder="Moda Luna" autoComplete="off" className="mt-2.5 h-12 w-full rounded-[12px] border border-ti-line px-3.5 text-[18px] focus:border-ti-ink focus:outline-none" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="Color" className="flex gap-1.5">{COLORS.map(([hex, label]) => <button key={hex} type="button" aria-label={label} aria-pressed={color === hex} onClick={() => setColor(hex)} style={{ background: hex }} className={`size-10 cursor-pointer rounded-full border-[3px] border-white ${color === hex ? 'outline-[3px] outline-ti-ink' : ''}`} />)}</div>
            <span className="text-[15px] text-ti-dim [overflow-wrap:anywhere]">{SITE.url.replace(/^https?:\/\//, '')}{storePath(slugify(shown) || 'mi-tienda')}</span>
          </div>
        </div>
      </div>
      <LiveStore name={shown} color={color} />
    </section>
  );
}

const WAYS = {
  catalogo: { tab: 'Solo catálogo', title: 'Que miren y te escriban', text: 'Cada producto tiene un botón que abre WhatsApp con el nombre del producto ya escrito.', button: 'Preguntar por WhatsApp', price: 'Consultar precio' },
  cotizacion: { tab: 'Cotizaciones', title: 'Que armen su lista', text: 'Te piden varios productos a la vez. Tú ajustas el precio y el envío, y les llega el total para aceptar.', button: 'Agregar a mi cotización', price: money(11900000) },
  venta: { tab: 'Venta en línea', title: 'Que compren ahí mismo', text: 'Carrito, envío y pago por Nequi, Daviplata, transferencia, contra entrega o en línea con tarjeta y PSE.', button: 'Agregar al carrito', price: money(11900000) },
};
function Ways() {
  const [way, setWay] = useState('venta');
  const now = WAYS[way];
  return (
    <section className="bg-white py-16 md:py-24"><div className={WRAP}>
      <h2 className={`${TITLE} max-w-[18ch]`}>Vende a tu manera</h2>
      <div className="mt-6 border-b border-ti-line"><Tabs label="Formas de vender" value={way} onChange={setWay} items={Object.entries(WAYS).map(([id, item]) => [id, item.tab])} /></div>
      <div className="mt-8 grid items-center gap-8 md:grid-cols-2 md:gap-14">
        <div aria-live="polite"><h3 className="m-0 text-[27px] font-semibold tracking-[-0.02em]">{now.title}</h3><p className="m-0 mt-2.5 max-w-[42ch] text-[19px] leading-relaxed text-ti-dim">{now.text}</p></div>
        <div aria-hidden="true" className="grid min-w-0 grid-cols-[110px_minmax(0,1fr)] items-center gap-4 rounded-[18px] border border-ti-line bg-ti-canvas p-5 sm:grid-cols-[190px_minmax(0,1fr)]">
          <span className="grid aspect-[4/5] place-items-center rounded-[20px] bg-white"><Garment kind="hoodie" className="w-3/4" /></span>
          <span><span className="block text-[20px] font-semibold leading-tight">Buzo con capota</span><span className="mt-1 block text-[20px] font-bold">{now.price}</span><span className="mt-3 flex gap-1.5">{['S', 'M', 'L'].map((size) => <span key={size} className={`grid size-9 place-items-center rounded-lg border bg-white text-[15px] font-semibold ${size === 'M' ? 'border-ti-ink outline-1 outline-ti-ink' : 'border-ti-line'}`}>{size}</span>)}</span><span className="mt-4 block rounded-[12px] bg-ti-accent px-3 py-3 text-center text-[15px] font-semibold leading-tight text-white">{now.button}</span></span>
        </div>
      </div>
    </div></section>
  );
}

function StockDemo() {
  const [stock, setStock] = useState(7);
  const low = stock <= 5;
  return (
    <div className="flex h-full flex-col min-w-0 rounded-[18px] border border-ti-line bg-white p-6">
      <h3 className="m-0 text-[24px] font-semibold tracking-[-0.02em]">El inventario se cuenta solo</h3>
      <p className="m-0 mt-2 text-[17px] leading-snug text-ti-dim">Cada venta descuenta. Cuando queda poco, te avisa. Prueba a vender uno.</p>
      <div className="mt-6 flex flex-1 items-center gap-4 rounded-[20px] bg-ti-soft p-4">
        <Garment kind="pants" className="size-24 shrink-0" />
        <div className="min-w-0"><p className="m-0 text-[17px] font-semibold">Pantalón cargo</p><p aria-live="polite" className="m-0 my-1.5">{stock ? <Tag tone={low ? 'red' : 'green'}>{low ? 'Stock bajo' : 'En stock'} ({stock})</Tag> : <Tag>Agotado</Tag>}</p><div className="mt-2.5 flex flex-wrap gap-2"><Button size="sm" icon={Minus} disabled={!stock} onClick={() => setStock((n) => n - 1)}>Vender</Button><Button size="sm" icon={Plus} onClick={() => setStock((n) => Math.min(99, n + 5))}>Reponer 5</Button></div></div>
      </div>
    </div>
  );
}

function TeamDemo() {
  const [role, setRole] = useState('catalogo');
  return (
    <div className="flex h-full flex-col min-w-0 rounded-[18px] border border-ti-line bg-white p-6">
      <h3 className="m-0 text-[24px] font-semibold tracking-[-0.02em]">Tu equipo, cada quien en lo suyo</h3>
      <p className="m-0 mt-2 text-[17px] leading-snug text-ti-dim">Invita por correo y marca lo que puede hacer cada persona.</p>
      <div className="mt-5 flex flex-wrap gap-2">{Object.entries(ROLES).map(([id, item]) => <Button key={id} size="sm" variant={role === id ? 'dark' : 'plain'} aria-pressed={role === id} onClick={() => setRole(id)}>{item.name}</Button>)}</div>
      <ul className="m-0 mt-4 grid list-none grid-cols-1 min-[420px]:grid-cols-2 gap-x-4 gap-y-2 p-0 text-[16px]">{Object.entries(PERMISSIONS).map(([id, item]) => { const on = ROLES[role].permissions.includes(id); return <li key={id} className={`flex items-center gap-2 ${on ? 'font-semibold' : 'text-ti-dim'}`}><span className={`grid size-5 shrink-0 place-items-center rounded-md ${on ? 'bg-ti-accent text-white' : 'border-2 border-[#c9c7c2]'}`}>{on ? <Check size={14} strokeWidth={3.5} aria-label="Sí" /> : <span className="sr-only">No</span>}</span>{item.name}</li>; })}</ul>
    </div>
  );
}

function QrPoster() {
  const ref = useRef(null);
  const store = useMemo(() => ({ name: 'Moda Luna', color: '#cf4500', logo: '', tagline: 'Ropa cómoda hecha en Cali' }), []);
  useEffect(() => { paintQr(ref.current, { store, url: `${SITE.url}/matienda`, poster: true }); }, [store]);
  return <canvas ref={ref} role="img" aria-label="Cartel de muestra con el QR de una tienda" className="mx-auto block w-full max-w-[330px] rounded-[18px]" />;
}

export default function MatiendaLanding() {
  const auth = useAuth();
  const inside = Boolean(auth.user);
  const start = inside ? TIENDA_PANEL : TIENDA_REGISTER;
  const ld = useMemo(() => graphLd(buildOrganizationLd(), buildFaqLd(FAQ, '/matienda#preguntas'), buildBreadcrumbLd([{ name: 'Matubyte', path: '/' }, { name: 'MaTienda', path: '/matienda' }])), []);
  return (
    <div className="h-dvh overflow-y-auto bg-ti-canvas font-ti text-[16px] text-ti-ink">
      <SeoHead path="/matienda" jsonLd={ld} />
      <header className="sticky top-0 z-30 bg-ti-canvas"><div className={`${WRAP} flex h-[72px] items-center justify-between gap-3`}>
        <Link to="/matienda" className="text-ti-ink no-underline"><Brand /></Link>
        {inside ? <Button to={TIENDA_PANEL} variant="dark">Mi tienda</Button> : <Button to={TIENDA_LOGIN}>Entrar</Button>}
      </div></header>
      <main>
        <Hero start={start} inside={inside} />
        <Ways />
        <section className={`${WRAP} py-16 md:py-24`}>
          <h2 className={`${TITLE} max-w-[20ch]`}>Todo el negocio en un panel</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2"><StockDemo /><TeamDemo /></div>
        </section>
        <section className="bg-ti-ink py-16 text-white md:py-24"><div className={`${WRAP} grid items-center gap-10 md:grid-cols-2`}>
          <div><h2 className={TITLE}>Un QR para tu local, tus bolsas y tus empaques</h2><p className="m-0 mt-4 max-w-[42ch] text-[19px] leading-relaxed text-[#d5d3ce]">Sale con tu logo y tu color, en cartel o solo. Lo imprimes una vez y siempre abre el catálogo del día.</p></div>
          <QrPoster />
        </div></section>
        <section id="preguntas" className={`${WRAP} grid gap-8 py-16 md:grid-cols-[1fr_1.5fr] md:py-24`}>
          <h2 className={TITLE}>Preguntas</h2>
          <div>{FAQ.map((item) => <details key={item.q} className="group border-t border-[#d5d3ce] last:border-b"><summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">{item.q}<Plus size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-45" /></summary><p className="m-0 max-w-[60ch] pb-5 text-[18px] leading-relaxed text-ti-dim">{item.a}</p></details>)}</div>
        </section>
        <section className={`${WRAP} pb-16`}><div className="flex flex-col items-start justify-between gap-6 rounded-[24px] bg-ti-accent p-6 text-white sm:p-8 md:flex-row md:items-center md:p-12"><h2 className={`${TITLE} max-w-[16ch]`}>Abre tu tienda hoy</h2><Button to={start} size="lg" iconEnd={ArrowRight} className="border-0">{inside ? 'Ir a mi tienda' : 'Crear mi tienda gratis'}</Button></div></section>
      </main>
      <footer className="border-t border-ti-line"><div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6 text-[15px] text-ti-dim [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_a]:font-semibold [&_a]:text-ti-ink`}><span>MaTienda es de Matubyte</span><nav aria-label="Matubyte" className="flex flex-wrap gap-x-5"><Link to="/productos">Productos</Link><Link to="/contacto">Contacto</Link><Link to="/privacidad">Privacidad</Link><Link to="/terminos">Términos</Link></nav></div></footer>
    </div>
  );
}
