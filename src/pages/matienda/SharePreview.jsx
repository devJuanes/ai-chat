import { useState } from 'react';

/** Así llega el enlace por WhatsApp: la misma tarjeta que arma el servidor. */
export function ChatPreview({ store, seo, url, text }) {
  const [broken, setBroken] = useState('');
  return (
    <div aria-label="Así se ve en WhatsApp" role="group" className="rounded-[18px] bg-[#efe7de] p-3.5 sm:p-4">
      <div className="ml-auto max-w-[360px] rounded-[14px] rounded-tr-[4px] bg-[#d9fdd3] p-1.5 text-[#111b21] shadow-[0_1px_1px_rgb(0_0_0/0.12)]">
        <div className="overflow-hidden rounded-[10px] bg-[#cbf3c5]">
          {broken === seo.image ? <span aria-hidden="true" style={{ background: store.color }} className="block aspect-[1200/630]" /> : <img src={seo.image} alt="" onError={() => setBroken(seo.image)} className="block aspect-[1200/630] w-full object-cover" />}
          <div className="px-3 py-2"><b className="line-clamp-2 text-[15px] leading-snug">{seo.title}</b><span className="line-clamp-2 text-[14px] leading-snug text-[#54656f]">{seo.description}</span></div>
        </div>
        <p className="m-0 whitespace-pre-line px-1.5 pb-1 pt-1.5 text-[15px] leading-snug [overflow-wrap:anywhere]">{text ? `${text}\n` : ''}<span className="text-[#027eb5]">{url}</span></p>
      </div>
    </div>
  );
}

/** Así puede salir en los resultados de Google. */
export function SearchPreview({ store, seo, url }) {
  return (
    <div aria-label="Así se puede ver en Google" role="group" className="rounded-[18px] border border-ti-line bg-white p-4">
      <div className="flex items-center gap-2.5">
        {store.logo ? <img src={store.logo} alt="" className="size-8 shrink-0 rounded-full border border-ti-line object-cover" /> : <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-ti-soft text-[15px] font-bold">{store.name[0].toUpperCase()}</span>}
        <span className="min-w-0 leading-tight"><span className="block truncate text-[14px]">{store.name}</span><span className="block truncate text-[13px] text-ti-dim">{url.replace(/^https?:\/\//, '')}</span></span>
      </div>
      <p className="m-0 mt-2 line-clamp-2 text-[19px] leading-snug text-[#1a0dab]">{seo.title}</p>
      <p className="m-0 mt-1 line-clamp-3 text-[14.5px] leading-snug text-[#474747]">{seo.description}</p>
    </div>
  );
}
