import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, LogOut, Plus, X } from 'lucide-react';
import { api } from '../../lib/api';
import { TIENDA_PANEL, TIENDA_PRODUCTS } from '../../lib/matiendaPaths';
import { cleanWhatsapp, currencyOf, inkOn, slugify, storePath } from '../../core/matienda';
import { copyText, uploadImage } from './api';
import Brand from './Brand';
import { readDraft } from './draftStore';
import Garment from './Garment';
import StorePhone from './StorePhone';
import PhoneField from './PhoneField';
import { ColorPick, CurrencySelect, ModePick } from './pickers';
import { Pager } from './stage';
import { TRADES } from './trades';
import { useToast } from './toast';
import { Button, Field, Notice, PhotoInput } from './ui';

const STEPS = [
  ['¿Cómo se llama tu tienda?', 'Es lo primero que ven tus clientes.'],
  ['¿Qué vendes?', 'Te dejamos unas categorías listas para empezar.'],
  ['¿Para qué la vas a usar?', 'Lo puedes cambiar cualquier día.'],
  ['Dale tu estilo', 'Tu color y tu logo salen en la tienda y al compartir el enlace.'],
  ['¿Dónde te escriben?', 'Tus clientes te contactan a este WhatsApp.'],
];
const PIECES = ['#ff6a13', '#2b7bff', '#1fae54', '#ff3d7f', '#8650ff', '#ffb400'];
const CONFETTI = Array.from({ length: 44 }, (_, n) => ({ left: `${(n * 37) % 100}%`, width: 8 + (n % 3) * 3, height: 12 + (n % 4) * 3, background: PIECES[n % 6], borderRadius: n % 3 ? 3 : 99, '--d': `${(n * 53) % 700}ms`, '--r': `${300 + ((n * 97) % 500)}deg` }));

/** Crear una tienda en cinco pasos cortos, con la tienda cambiando al lado. */
export default function CreateStore({ token, onDone, onClose, onSignOut }) {
  const toast = useToast();
  const [at, setAt] = useState(0);
  const [form, setForm] = useState(() => ({ tagline: '', trade: '', mode: 'venta', whatsapp: '', currency: 'COP', ...readDraft() }));
  const [logo, setLogo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState(null);
  const root = useRef(null);
  const set = (key) => (value) => { setError(''); setForm((old) => ({ ...old, [key]: value?.target ? value.target.value : value })); };
  const ready = form.name.trim().length > 1;
  const last = at === STEPS.length - 1;

  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url); }, [logo]);
  // Al llegar a un paso, el cursor queda en su primer campo de texto (sin abrir el teclado del celular).
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined;
    const timer = setTimeout(() => (root.current?.querySelector(`[data-step="${at}"] input[type=tel]`) || root.current?.querySelector(`[data-step="${at}"] input:not([type=radio],[type=file],[type=color],[type=search])`))?.focus({ preventScroll: true }), 420);
    return () => clearTimeout(timer);
  }, [at]);

  async function next(event) {
    event.preventDefault();
    if (busy) return;
    if (at === 0 && !ready) { setError('Escribe el nombre de tu tienda.'); return; }
    if (!last) { setError(''); setAt(at + 1); return; }
    if (form.whatsapp.trim() && !cleanWhatsapp(form.whatsapp)) { setError('Revisa el código del país y el número.'); return; }
    setBusy(true);
    setError('');
    let store;
    try {
      store = await api('/api/matienda/stores', { token, method: 'POST', body: form });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    // La tienda ya existe: si el logo o una categoría falla, se arregla después desde el panel.
    const base = `/api/matienda/stores/${store.id}`;
    try {
      for (const name of TRADES[form.trade]?.categories || []) await api(`${base}/categories`, { token, method: 'POST', body: { name } });
      if (logo) store = await api(base, { token, method: 'PATCH', body: { logo: await uploadImage(token, store.id, logo.file) } });
    } catch (err) {
      toast(err.message, 'bad');
    }
    setMade(store);
  }

  const ink = inkOn(form.color);
  const phone = <StorePhone {...form} trade={form.trade || 'ropa'} logo={logo?.url} />;
  const shell = 'fixed inset-0 z-40 overflow-y-auto bg-white font-ti text-[16px] text-ti-ink';

  if (made) {
    const link = window.location.origin + storePath(made.slug);
    return (
      <div className={shell} style={{ background: form.color, color: ink }}>
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">{CONFETTI.map((piece, n) => <span key={n} style={piece} className="ti-confetti absolute top-0 outline-1 outline-white/40" />)}</div>
        <div className="mx-auto flex min-h-full max-w-[980px] flex-col items-center justify-center gap-12 px-6 py-12 lg:flex-row lg:gap-20">
          <div className="hidden lg:block"><div className="ti-pop-in -rotate-3">{phone}</div></div>
          <div className="ti-rise max-w-[440px]" style={{ '--i': 6 }}>
            <h1 className="m-0 text-[46px] font-bold leading-[1] tracking-[-0.04em] [overflow-wrap:anywhere] md:text-[60px]">{made.name} {made.inventory_only ? 'ya está lista' : 'ya está abierta'}</h1>
            <p className="m-0 mt-4 text-[19px] leading-snug">{made.inventory_only ? 'Sube tu primer producto y empieza a llevar tus existencias.' : 'Este es tu enlace. Sube tu primer producto y empieza a compartirlo.'}</p>
{made.inventory_only ? null : <button type="button" onClick={async () => toast(await copyText(link) ? 'Enlace copiado' : 'No se pudo copiar')} className="ti-press mt-6 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] bg-white px-4 py-3.5 text-left text-[17px] font-semibold text-ti-ink"><span className="truncate">{link.replace(/^https?:\/\//, '')}</span><Copy size={19} aria-label="Copiar" className="shrink-0" /></button>}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row"><Button variant="dark" size="lg" icon={Plus} className="flex-1" onClick={() => onDone(made, `${TIENDA_PRODUCTS}/nuevo`)}>Subir un producto</Button><Button size="lg" className="flex-1 !border-transparent" onClick={() => onDone(made, TIENDA_PANEL)}>Ir al panel</Button></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Crear tu tienda" className={shell}>
      <div className="grid min-h-full lg:grid-cols-[1.12fr_1fr]">
        <form onSubmit={next} noValidate className="flex min-h-dvh min-w-0 flex-col px-5 md:px-12">
          <div className="flex h-[76px] shrink-0 items-center justify-between gap-4">
            <Brand />
            {onClose ? <Button variant="ghost" size="sm" icon={X} onClick={onClose}>Cerrar</Button> : <Button variant="ghost" size="sm" icon={LogOut} onClick={onSignOut}>Salir</Button>}
          </div>
          <div className="mx-auto flex w-full max-w-[560px] min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-4">
              <ol aria-label="Pasos" className="m-0 flex flex-1 list-none gap-1.5 p-0">{STEPS.map(([title], index) => <li key={title} className="flex-1"><button type="button" aria-label={`Paso ${index + 1}: ${title}`} aria-current={index === at ? 'step' : undefined} disabled={index > at && !ready} onClick={() => { setError(''); setAt(index); }} className="block w-full cursor-pointer py-3 disabled:cursor-not-allowed"><span className="block h-[7px] overflow-hidden rounded-full bg-[#e6e6eb]"><span className={`block h-full origin-left rounded-full bg-ti-accent transition-transform duration-500 [transition-timing-function:var(--ti-ease)] ${index <= at ? 'scale-x-100' : 'scale-x-0'}`} /></span></button></li>)}</ol>
              <span className="text-[15px] font-semibold tabular-nums text-ti-dim">{at + 1} de {STEPS.length}</span>
            </div>
            {/* En celular la vista previa es esta tarjeta */}
            <div aria-hidden="true" style={{ background: form.color, color: ink }} className="mt-4 flex items-center gap-3 rounded-[20px] p-3.5 transition-colors duration-500 lg:hidden [@media(max-height:780px)]:hidden">
              {logo ? <img src={logo.url} alt="" className="size-12 shrink-0 rounded-[14px] bg-white object-cover" /> : <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-white text-[22px] font-bold text-ti-ink">{(form.name.trim() || 'T')[0].toUpperCase()}</span>}
              <span className="min-w-0 flex-1"><span className="block truncate text-[19px] font-bold leading-tight tracking-[-0.02em]">{form.name.trim() || 'Tu tienda'}</span><span className="block truncate text-[14px] font-medium">/t/{slugify(form.name) || 'tu-tienda'}</span></span>
              <Garment kind={TRADES[form.trade]?.art || 'bag'} className="size-12" />
            </div>
            <div className="flex flex-1 flex-col justify-start pb-6 pt-8 lg:justify-center lg:pt-4 [@media(max-height:780px)]:pb-2 [@media(max-height:780px)]:pt-4">
              <Pager at={at}>
                {STEPS.map(([title, text], index) => (
                  <div key={title} data-step={index} className="px-1 pb-1">
                    <h1 className="m-0 text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-balance md:text-[44px] [@media(max-height:780px)]:text-[30px]">{title}</h1>
                    <p className="m-0 mb-7 mt-2.5 text-[18px] text-ti-dim [@media(max-height:780px)]:mb-4 [@media(max-height:780px)]:mt-1.5 [@media(max-height:780px)]:text-[16px]">{text}</p>
                    {index === 0 ? (
                      <div className="flex flex-col gap-5">
                        <div><Field aria-label="Nombre de la tienda" value={form.name} onChange={set('name')} placeholder="Moda Luna" maxLength={60} autoComplete="organization" className="[&_input]:!h-16 [&_input]:!rounded-[18px] [&_input]:!px-5 [&_input]:!text-[24px] [&_input]:font-semibold" /><p className="m-0 mt-2.5 truncate px-1 text-[15px] text-ti-dim">Tu enlace: {window.location.host}/t/<b className="text-ti-ink">{slugify(form.name) || 'tu-tienda'}</b></p></div>
                        <Field label="Una frase corta" value={form.tagline} onChange={set('tagline')} placeholder="Opcional. Ej: ropa cómoda hecha en Cali" maxLength={80} className="[&_input]:!h-12" />
                      </div>
                    ) : null}
                    {index === 1 ? (
                      <div role="radiogroup" aria-label="Qué vendes" className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
                        {Object.entries(TRADES).map(([id, trade]) => <label key={id} style={{ background: trade.tint }} className={`ti-press relative flex cursor-pointer flex-col items-center gap-2 rounded-[22px] px-1 pb-3 pt-3.5 outline-[3px] outline-offset-2 has-focus-visible:outline-ti-ink ${form.trade === id ? 'outline-ti-accent' : 'outline-transparent'}`}><input type="radio" name="trade" className="sr-only" checked={form.trade === id} onChange={() => set('trade')(id)} /><Garment kind={trade.art} className={`size-14 transition-transform duration-500 [transition-timing-function:var(--ti-ease)] md:size-[72px] ${form.trade === id ? '-translate-y-0.5 scale-110' : ''}`} /><span className="text-[15px] font-bold sm:text-[16px]">{trade.name}</span></label>)}
                      </div>
                    ) : null}
                    {index === 2 ? <ModePick value={form.mode} onChange={set('mode')} /> : null}
                    {index === 3 ? (
                      <div className="flex flex-col gap-7">
                        <ColorPick value={form.color} onChange={set('color')} label="Color" />
                        <div><p className="m-0 mb-2.5 text-[15px] font-semibold">Tu logo</p><div className="flex items-center gap-4">{logo ? <img src={logo.url} alt="Tu logo" className="ti-pop-in size-24 shrink-0 rounded-[24px] border border-ti-line object-cover" /> : <span aria-hidden="true" style={{ background: form.color, color: ink }} className="grid size-24 shrink-0 place-items-center rounded-[24px] text-[44px] font-bold transition-colors duration-500">{(form.name.trim()[0] || 'T').toUpperCase()}</span>}<PhotoInput label={logo ? 'Cambiar logo' : 'Subir logo'} onFiles={([file]) => { if (file.type.startsWith('image/')) setLogo({ file, url: URL.createObjectURL(file) }); else setError('Ese archivo no es una imagen.'); }} className="h-24 flex-1 !rounded-[24px]" /></div>{logo ? null : <p className="m-0 mt-2.5 text-[15px] text-ti-dim">Si todavía no tienes, usamos tu inicial. Lo cambias cuando quieras.</p>}</div>
                      </div>
                    ) : null}
                    {index === 4 ? (
                      <div className="flex flex-col gap-5">
                        <PhoneField big value={form.whatsapp} onChange={set('whatsapp')} onCountry={(iso) => { if (currencyOf(iso)) set('currency')(currencyOf(iso)); }} />
                        <CurrencySelect tall value={form.currency} onChange={set('currency')} />
                      </div>
                    ) : null}
                  </div>
                ))}
              </Pager>
            </div>
          </div>
          <div className="sticky bottom-0 z-10 -mx-5 shrink-0 bg-white/85 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl md:-mx-12 md:px-12 lg:pb-8">
            <div className="mx-auto max-w-[560px]">
              {error ? <div className="mb-3"><Notice>{error}</Notice></div> : null}
              <div className="flex gap-3">
                {at ? <Button size="lg" aria-label="Atrás" icon={ArrowLeft} disabled={busy} className="!rounded-[16px] !px-5" onClick={() => { setError(''); setAt(at - 1); }}><span className="max-sm:sr-only">Atrás</span></Button> : null}
                <Button type="submit" variant="primary" size="lg" busy={busy} iconEnd={last ? undefined : ArrowRight} className="min-h-14 flex-1 !rounded-[16px]">{last ? 'Abrir mi tienda' : 'Continuar'}</Button>
              </div>
            </div>
          </div>
        </form>
        <div style={{ background: `color-mix(in oklab, ${form.color} 88%, white)` }} className="sticky top-0 hidden h-dvh place-items-center overflow-hidden transition-colors duration-700 lg:grid">
          <span style={{ background: form.color }} className="absolute size-[620px] rounded-full transition-colors duration-700" />
          <div className="ti-float relative [@media(max-height:760px)]:scale-[0.84]">{phone}</div>
        </div>
      </div>
    </div>
  );
}
