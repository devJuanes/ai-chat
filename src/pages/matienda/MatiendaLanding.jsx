import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Pause, Play, Plus } from 'lucide-react';
import SeoHead, { buildBreadcrumbLd, buildFaqLd, buildOrganizationLd, graphLd } from '../../components/seo/SeoHead';
import { useAuth } from '../../lib/auth';
import { TIENDA_HELP, TIENDA_PANEL, TIENDA_REGISTER } from '../../lib/matiendaPaths';
import { SITE } from '../../lib/site';
import LiveStore from './LiveStore';
import { COLORS, readDraft, saveDraft } from './draftStore';
import Demo from './landing/Demo';
import Gallery from './landing/Gallery';
import Loop from './landing/Loop';
import PublicPage from './landing/PublicPage';
import Tools from './landing/Tools';
import Ways from './landing/Ways';
import { BUTTER, DARK, GLASS, RING, SAMPLE, TITLE, WRAP } from './landing/look';
import { useProgress, useWide } from './motion';
import { paintQr } from './qr';

const FAQ = [
  { q: '¿Cuánto cuesta?', a: 'Crear tu tienda, subir productos y recibir pedidos es gratis. Si cobras en línea, cada pago tiene un costo que ves en tu panel antes de activarlo.' },
  { q: '¿Tengo que vender en línea?', a: 'No. Puedes dejar solo el catálogo para que te escriban, recibir cotizaciones, vender con carrito o usarla solo para tu inventario. Lo cambias cuando quieras.' },
  { q: '¿Cómo me llegan los pedidos?', a: 'Te suena un aviso en el panel y te llega un correo. Tu cliente también recibe el resumen y un enlace para ver cómo va y escribirte.' },
  { q: '¿Cómo recibo mi dinero?', a: 'Lo que te pagan en línea queda en tu Billetera y pides el retiro a Nequi, Daviplata, Bre-B o tu cuenta de ahorros. Lo que cobras contra entrega te llega directo.' },
  { q: '¿Mis clientes necesitan una cuenta?', a: 'No. Abren tu enlace o escanean tu QR, eligen y piden con su nombre, WhatsApp y correo.' },
];

function Hero({ start, inside }) {
  const wide = useWide(768);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const Icon = paused ? Play : Pause;
  return (
    <section className="ti-plum relative isolate -mt-[72px] flex h-dvh min-h-[600px] flex-col justify-end overflow-hidden text-white">
      <div className="absolute inset-0 -z-20"><Loop key={wide ? 'a' : 'b'} name={wide ? 'hero' : 'hero-m'} paused={paused} eager /></div><div aria-hidden="true" className="ti-veil absolute inset-0 -z-10" />
      <div className={`${WRAP} flex items-end justify-between gap-8 pb-9 md:pb-14`}>
        <div>
          <h1 className="m-0 max-w-[11ch] text-[54px] font-normal leading-[0.98] tracking-[-0.045em] text-balance max-[359px]:text-[46px] md:text-[88px] xl:text-[104px]">Lo que haces merece su tienda</h1>
          <p className="m-0 mt-5 max-w-[36ch] text-balance text-[19px] font-medium leading-snug md:text-[22px]">Sube tus productos, comparte un enlace y recibe pedidos y pagos. Crearla es gratis.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link to={start} className={BUTTER}>{inside ? 'Ir a mi tienda' : 'Crear mi tienda'}</Link><a href="#prueba" className={`${GLASS} max-md:!hidden`}>Haz una compra de prueba</a></div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-4 max-md:absolute max-md:right-5 max-md:top-[84px]"><button type="button" aria-label={paused ? 'Reproducir el video' : 'Pausar el video'} onClick={() => setPaused(!paused)} className={`ti-press grid size-12 cursor-pointer place-items-center rounded-full border-0 bg-white/20 text-white backdrop-blur-md hover:bg-white/35 ${RING}`}><Icon size={19} fill="currentColor" aria-hidden="true" /></button></div>
      </div>
    </section>
  );
}

const SAID = 'Haces algo que la gente quiere. Pero te piden fotos por chat, preguntan el precio, y mientras respondes se van. Con MaTienda lo ven todo, eligen y pagan. Tú solo alistas el pedido.'.split(' ');
/** Las palabras se encienden a medida que se baja. */
function Said() {
  const ref = useProgress();
  return (
    <section ref={ref} className="ti-plum relative h-[175vh] text-white">
      <div className="sticky top-0 flex h-dvh items-center"><p style={{ '--n': SAID.length + 6 }} className={`${WRAP} m-0 !max-w-[1180px] text-[33px] leading-[1.16] tracking-[-0.03em] sm:text-[44px] lg:text-[62px]`}><span className="sr-only">{SAID.join(' ')}</span><span aria-hidden="true">{SAID.map((word, index) => <span key={index} style={{ '--i': index }} className={`ti-word ${index > 19 ? 'text-[#ffd97a]' : ''}`}>{word} </span>)}</span></p></div>
    </section>
  );
}

function TryIt({ start, inside }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(readDraft);
  const set = (part) => setDraft((old) => { const next = { ...old, ...part }; saveDraft(next); return next; });
  return (
    <section id="tuya" className="ti-plum scroll-mt-0 overflow-hidden pt-24 text-white md:pt-28">
      <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16`}>
        <div className="min-w-0 lg:pb-24">
          <h2 className={TITLE}>Ponle tu nombre y mírala</h2>
          <form className="mt-8 max-w-[520px]" onSubmit={(event) => { event.preventDefault(); navigate(start); }}>
            <label htmlFor="nombre-prueba" className="mb-2.5 block text-[18px] font-semibold">¿Cómo se llama tu negocio?</label>
            <input id="nombre-prueba" value={draft.name} onChange={(event) => set({ name: event.target.value })} maxLength={26} placeholder={SAMPLE} autoComplete="off" className="h-16 w-full min-w-0 rounded-[20px] border-2 border-transparent bg-white px-5 text-[20px] font-semibold text-[#1b0d1e] placeholder:font-medium placeholder:text-[#6b5a6d] focus:border-[#ffd97a] focus:outline-none" />
            <div role="group" aria-label="Color de la tienda" className="mt-5 flex items-center gap-1.5">
              <span className="mr-2 whitespace-nowrap text-[18px] font-semibold max-[359px]:sr-only">Tu color</span>
              {COLORS.map(([hex, label]) => <button key={hex} type="button" aria-label={label} aria-pressed={draft.color === hex} onClick={() => set({ color: hex })} className={`ti-press grid size-11 cursor-pointer place-items-center rounded-full border-0 p-0 ${draft.color === hex ? 'bg-white' : 'bg-white/25'} ${RING}`}><span style={{ background: hex }} className="grid size-8 place-items-center rounded-full text-white">{draft.color === hex ? <Check size={17} strokeWidth={3.5} aria-hidden="true" /> : null}</span></button>)}
            </div>
            <button type="submit" className={`${BUTTER} mt-7`}>{inside ? 'Ir a mi tienda' : 'Crear esta tienda'}<ArrowRight size={19} aria-hidden="true" /></button>
          </form>
        </div>
        <LiveStore name={draft.name.trim() || SAMPLE} color={draft.color} className="w-full self-end !rounded-b-none" />
      </div>
    </section>
  );
}

const STEPS = [['Crea tu cuenta', 'Con tu correo y una contraseña.'], ['Sube tus productos', 'Uno por uno o todos desde un Excel.'], ['Comparte tu enlace o tu QR', 'En tus estados, tu local y tus empaques.']];
function Steps({ start, inside }) {
  const ref = useRef(null);
  const store = useMemo(() => ({ name: SAMPLE, color: '#9b2f5b', logo: '', tagline: 'Flores, tortas y detalles' }), []);
  useEffect(() => { paintQr(ref.current, { store, url: `${SITE.url}/matienda`, poster: true }); }, [store]);
  return (
    <section className="bg-[#fbf5ee] py-20 md:py-28"><div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-24`}>
      <div className="flex justify-center rounded-[30px] bg-[#ffd97a] px-6 pt-10 max-lg:order-2 md:pt-14"><div className="h-[400px] w-full max-w-[300px] overflow-hidden rounded-t-[16px] shadow-[0_18px_50px_rgb(58_26_61/0.3)]"><canvas ref={ref} role="img" aria-label="Cartel de muestra con el QR de una tienda" className="block w-full" /></div></div>
      <div>
        <h2 className={TITLE}>Ábrela hoy</h2>
        <ol className="m-0 mt-8 flex list-none flex-col p-0 md:mt-10">{STEPS.map(([title, text], index) => <li key={title} className="flex gap-5 border-b border-[#1b0d1e]/15 py-5 md:gap-7"><span aria-hidden="true" className="pt-1.5 text-[17px] font-semibold tabular-nums text-[#9b2f5b]">{index + 1}</span><span><b className="block text-[24px] font-medium leading-tight tracking-[-0.025em] md:text-[31px]">{title}</b><span className="mt-1 block text-[17px] text-[#6b5a6d]">{text}</span></span></li>)}</ol>
        <Link to={start} className={`${DARK} mt-9`}>{inside ? 'Ir a mi tienda' : 'Crear mi tienda'}</Link>
      </div>
    </div></section>
  );
}

export default function MatiendaLanding() {
  const inside = Boolean(useAuth().user);
  const start = inside ? TIENDA_PANEL : TIENDA_REGISTER;
  const ld = useMemo(() => graphLd(buildOrganizationLd(), buildFaqLd(FAQ, '/matienda#preguntas'), buildBreadcrumbLd([{ name: 'Matubyte', path: '/' }, { name: 'MaTienda', path: '/matienda' }])), []);
  return (
    <PublicPage over className="bg-[#1b0d1e]" links={[['#prueba', 'Pruébala'], ['#panel', 'El panel'], ['#formas', 'Formas de vender'], ['#preguntas', 'Preguntas']]}>
      <SeoHead path="/matienda" jsonLd={ld} />
      <Hero start={start} inside={inside} />
      <Said />
      <Gallery />
      <Demo />
      <Tools />
      <Ways />
      <Steps start={start} inside={inside} />
      <TryIt start={start} inside={inside} />
      <section id="preguntas" className="scroll-mt-10 bg-[#fbf5ee] py-20 md:py-28"><div className={`${WRAP} grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16`}>
        <div><h2 className={TITLE}>Lo que más preguntan</h2><p className="m-0 mt-4 text-[18px] text-[#6b5a6d]">¿Te quedó otra duda? <Link to={TIENDA_HELP} className="font-semibold text-[#1b0d1e] underline underline-offset-4">Ve al centro de ayuda</Link>.</p></div>
        <div className="border-t border-[#1b0d1e]/15">{FAQ.map((item) => <details key={item.q} className="group border-b border-[#1b0d1e]/15"><summary className={`flex min-h-18 cursor-pointer list-none items-center justify-between gap-4 rounded-[8px] text-[19px] font-medium md:text-[21px] [&::-webkit-details-marker]:hidden ${RING}`}>{item.q}<Plus size={22} aria-hidden="true" className="shrink-0 transition-transform duration-300 group-open:rotate-45" /></summary><p className="m-0 max-w-[62ch] pb-6 text-[17px] leading-relaxed text-[#6b5a6d]">{item.a}</p></details>)}</div>
      </div></section>
      <section className="ti-plum relative isolate grid min-h-[78dvh] place-items-center overflow-hidden text-center text-white"><div className="absolute inset-0 -z-20"><Loop name="flores" /></div><div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#1b0d1e]/60" /><div className="px-5 py-20"><h2 className="m-0 mx-auto max-w-[14ch] text-[46px] font-normal leading-[1] tracking-[-0.04em] text-balance md:text-[84px]">Tu primera venta empieza aquí</h2><Link to={start} className={`${BUTTER} mt-9`}>{inside ? 'Ir a mi tienda' : 'Crear mi tienda gratis'}</Link></div></section>
    </PublicPage>
  );
}
