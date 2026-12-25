import { useEffect, useRef, useState } from 'react';
import { Copy, Download, ExternalLink, FileText, LayoutGrid, Mail, Printer, QrCode, RectangleVertical, Send, Share2, Smartphone, Square } from 'lucide-react';
import { storePath } from '../../core/matienda';
import { shopSeo } from '../../core/matiendaSeo';
import { copyText } from './api';
import { paintQr, printPdf } from './qr';
import WhatsApp from './shop/WhatsApp';
import { useStore } from './store';
import { useAction, useToast } from './toast';
import { Button, Card, Field, Menu, MenuItem, Notice, PageTitle } from './ui';

const KINDS = [['cartel', 'Cartel', 'Para tu local', RectangleVertical], ['historia', 'Historia', 'Para tus estados', Smartphone], ['post', 'Publicación', 'Para tus redes', Square], ['qr', 'Solo el QR', 'Para tus diseños', QrCode]];
const THEMES = [['color', 'Tu color'], ['oscuro', 'Oscuro'], ['claro', 'Claro']];
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink';
const H2 = 'm-0 text-[19px] font-semibold tracking-[-0.01em]';

const Glyph = ({ d }) => <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const FACEBOOK = 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z';
const EQUIS = 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z';

function save(blob, name) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Lo que la persona escribió se recuerda en este equipo, por tienda. */
function useDraft(id, first) {
  const key = `matienda_compartir_${id}`;
  const [draft, setDraft] = useState(() => { try { return { ...first, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return first; } });
  const change = (part) => setDraft((old) => { const next = { ...old, ...part }; try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Sin espacio: solo no se recuerda. */ } return next; });
  return [draft, change];
}

function Channel({ name, color, onClick, href, children }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag {...(href ? { href, target: '_blank', rel: 'noreferrer' } : { type: 'button', onClick })} className={`ti-press flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-[14px] py-2 text-ti-ink no-underline hover:bg-ti-soft ${FOCUS}`}>
      <span aria-hidden="true" style={{ background: color }} className="grid size-12 place-items-center rounded-full text-white">{children}</span>
      <span className="max-w-full truncate text-[14px] font-medium">{name}</span>
    </Tag>
  );
}

/** Así le llega el enlace al cliente: la misma tarjeta que arma WhatsApp. */
function Preview({ store, url, text }) {
  const [broken, setBroken] = useState(false);
  const seo = shopSeo(store, []);
  return (
    <div aria-label="Así se ve en WhatsApp" role="group" className="rounded-[18px] bg-[#efe7de] p-3.5 sm:p-4">
      <div className="ml-auto max-w-[360px] rounded-[14px] rounded-tr-[4px] bg-[#d9fdd3] p-1.5 text-[#111b21] shadow-[0_1px_1px_rgb(0_0_0/0.12)]">
        <div className="overflow-hidden rounded-[10px] bg-[#cbf3c5]">
          {broken ? <span aria-hidden="true" style={{ background: store.color }} className="block h-20" /> : <img src={`/api/matienda/og/${store.slug}.jpg`} alt="" onError={() => setBroken(true)} className="block aspect-[1200/630] w-full object-cover" />}
          <div className="px-3 py-2"><b className="line-clamp-1 text-[15px] leading-snug">{seo.title}</b><span className="line-clamp-2 text-[14px] leading-snug text-[#54656f]">{seo.description}</span></div>
        </div>
        <p className="m-0 whitespace-pre-line px-1.5 pb-1 pt-1.5 text-[15px] leading-snug [overflow-wrap:anywhere]">{text ? `${text}\n` : ''}<span className="text-[#027eb5]">{url}</span></p>
      </div>
    </div>
  );
}

function LinkCard({ store, url, text, onText, className }) {
  const toast = useToast();
  const [encodedUrl, encodedText] = [encodeURIComponent(url), encodeURIComponent(text)];
  const both = encodeURIComponent([text, url].filter(Boolean).join('\n'));
  return (
    <Card className={`ti-rise p-4 sm:p-5 ${className}`}>
      <h2 className={H2}>Tu enlace</h2>
      <div className="mt-3 flex items-center gap-2 rounded-[16px] border border-ti-line bg-ti-soft p-1.5 pl-4">
        <span className="min-w-0 flex-1 truncate text-[16px] font-semibold" title={url}>{url.replace(/^https?:\/\//, '')}</span>
        <Button variant="primary" icon={Copy} aria-label="Copiar enlace" className="shrink-0" onClick={async () => toast(await copyText(url) ? 'Enlace copiado' : 'No se pudo copiar')}>Copiar</Button>
      </div>
      <div className={`mt-3 grid gap-1 ${navigator.share ? 'grid-cols-3 min-[480px]:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6' : 'grid-cols-5'}`}>
        <Channel name="WhatsApp" color="#1faa53" href={`https://wa.me/?text=${both}`}><WhatsApp size={24} /></Channel>
        <Channel name="Facebook" color="#1877f2" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}><Glyph d={FACEBOOK} /></Channel>
        <Channel name="Telegram" color="#229ed9" href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}><Send size={21} /></Channel>
        <Channel name="X" color="#17171b" href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedText}`}><Glyph d={EQUIS} /></Channel>
        <Channel name="Correo" color="#f55a0a" href={`mailto:?subject=${encodeURIComponent(store.name)}&body=${both}`}><Mail size={21} /></Channel>
        {navigator.share ? <Channel name="Más" color="#77778a" onClick={() => navigator.share({ title: store.name, text, url }).catch(() => {})}><Share2 size={21} /></Channel> : null}
      </div>
      <Field label="Tu mensaje" value={text} maxLength={160} onChange={(event) => onText(event.target.value)} className="mb-3 mt-4" />
      <Preview key={store.slug} store={store} url={url} text={text} />
    </Card>
  );
}

function QrCard({ store, url, draft, change, className }) {
  const canvas = useRef(null);
  const toast = useToast();
  const [run, busy] = useAction();
  const { kind, theme, line } = draft;
  const options = { store, url, theme, text: line.trim() || 'Escanea y mira el catálogo' };
  const { text } = options;
  useEffect(() => { paintQr(canvas.current, { store, url, kind, theme, text }); }, [store, url, kind, theme, text]);
  const file = () => new Promise((resolve, reject) => { canvas.current.toBlob((blob) => (blob ? resolve(new File([blob], `${store.slug}-${kind}.png`, { type: 'image/png' })) : reject(new Error('No se pudo crear la imagen.'))), 'image/png'); });
  const download = () => run(async () => { const image = await file(); save(image, image.name); }, { key: 'png' });
  const print = (labels) => run(async () => save(await printPdf(options, labels), `${store.slug}-${labels ? 'etiquetas' : 'cartel'}.pdf`), { key: 'pdf' });
  const share = async () => {
    try {
      const files = [await file()];
      if (navigator.canShare?.({ files })) await navigator.share({ files }); else await download();
    } catch (err) { if (err.name !== 'AbortError') toast('No se pudo compartir. Descárgala e inténtalo de nuevo.', 'bad'); }
  };
  const plain = kind === 'qr';
  const pick = (on) => `ti-press cursor-pointer border transition-colors ${FOCUS} ${on ? 'border-ti-ink bg-white' : 'border-transparent bg-ti-soft hover:bg-[#efeff3]'}`;
  return (
    <Card className={`ti-rise p-4 sm:p-5 ${className}`}>
      <h2 className={H2}>Tu QR</h2>
      <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid h-[380px] place-items-center rounded-[18px] bg-ti-soft p-4 sm:h-auto sm:min-h-[400px]">
          <canvas ref={canvas} role="img" aria-label={`Código QR de ${store.name}`} className="block h-auto max-h-[348px] w-auto max-w-full rounded-[16px] shadow-[0_10px_30px_rgb(23_23_27/0.14)] sm:max-h-[400px]" />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div role="group" aria-label="Formato" className="grid grid-cols-2 gap-2">
            {KINDS.map(([id, name, note, Icon]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => change({ kind: id })} className={`flex min-h-15 min-w-0 items-center gap-2.5 rounded-[15px] px-3 py-2 text-left max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-1 lg:max-xl:flex-col lg:max-xl:items-start lg:max-xl:gap-1 ${pick(kind === id)}`}><Icon size={20} aria-hidden="true" className={`shrink-0 ${kind === id ? 'text-ti-accent' : 'text-ti-dim'}`} /><span className="min-w-0"><b className="block text-[15px] leading-tight">{name}</b><span className="mt-0.5 block text-[13px] leading-tight text-ti-dim">{note}</span></span></button>)}
          </div>
          {plain ? <p className="m-0 text-[15px] leading-snug text-ti-dim">El código con fondo blanco, para ponerlo en tus propios diseños, tarjetas o bolsas.</p> : (
            <>
              <div><p className="m-0 mb-1.5 text-[15px] font-semibold">Fondo</p><div role="group" aria-label="Fondo" className="grid grid-cols-3 gap-2">{THEMES.map(([id, name]) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => change({ theme: id })} className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-[13px] px-1 py-2 text-[14px] font-semibold ${pick(theme === id)}`}><span aria-hidden="true" style={{ background: { color: store.color, oscuro: '#17171b', claro: '#ffffff' }[id] }} className="size-6 rounded-full border border-black/12" /><span className="whitespace-nowrap">{name}</span></button>)}</div></div>
              <Field label="Frase" value={line} maxLength={40} placeholder="Escanea y mira el catálogo" onChange={(event) => change({ line: event.target.value })} />
            </>
          )}
          <div className="mt-auto flex flex-col gap-2">
            <Button variant="primary" icon={Download} busy={busy === 'png'} onClick={download}>Descargar imagen</Button>
            <div className="flex gap-2">
              <Menu title="Para imprimir" className="w-72" trigger={(props) => <Button {...props} icon={Printer} busy={busy === 'pdf'} className="min-w-0 flex-1">Imprimir</Button>}>
                <MenuItem icon={FileText} tone="orange" onClick={() => print(false)}>Cartel tamaño carta</MenuItem>
                <MenuItem icon={LayoutGrid} tone="violet" onClick={() => print(true)}>12 etiquetas por hoja</MenuItem>
              </Menu>
              {navigator.canShare ? <Button icon={Share2} className="min-w-0 flex-1" onClick={share}>Compartir</Button> : null}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Share() {
  const { store } = useStore();
  return <Desk key={store.id} store={store} />;
}

function Desk({ store }) {
  const [draft, change] = useDraft(store.id, { kind: 'cartel', theme: 'color', line: 'Escanea y mira el catálogo', text: `Mira el catálogo de ${store.name}` });
  const url = window.location.origin + storePath(store.slug);
  const local = /^(localhost|127\.|\[::1\])/.test(window.location.hostname);
  return (
    <div className="mx-auto max-w-[1240px]">
      <PageTitle title="Comparte tu tienda" text="Un enlace y un QR que siempre muestran tu catálogo al día.">
        <Button short href={storePath(store.slug)} target="_blank" rel="noreferrer" icon={ExternalLink}>Ver mi tienda</Button>
      </PageTitle>
      {store.published ? null : <div className="mb-4"><Notice>Tu tienda está cerrada. Ábrela en Mi tienda para que la gente pueda entrar.</Notice></div>}
      {local ? <div className="mb-4"><Notice tone="info">Este enlace solo abre en este computador. No imprimas el QR hasta que MaTienda esté en tu servidor.</Notice></div> : null}
      <div className="grid grid-cols-1 items-stretch gap-3 md:gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <LinkCard store={store} url={url} text={draft.text} onText={(text) => change({ text })} />
        <QrCard store={store} url={url} draft={draft} change={change} />
      </div>
    </div>
  );
}
