import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../lib/auth';
import { TIENDA_HELP, TIENDA_LANDING, TIENDA_LOGIN, TIENDA_PANEL, TIENDA_PRIVACY, TIENDA_REGISTER, TIENDA_TERMS } from '../../../lib/matiendaPaths';
import Brand from '../Brand';
import { BUTTER, RING, WRAP } from './look';
import '../matienda.css';

const LINK = `inline-flex min-h-11 items-center rounded-full px-3.5 text-[16px] font-medium text-white no-underline hover:bg-white/15 ${RING}`;

/** Marco de las páginas públicas: barra de arriba, contenido y pie. `over` deja la barra transparente sobre el video. */
export default function PublicPage({ over, links = [], className = 'bg-[#fbf5ee]', children }) {
  const inside = Boolean(useAuth().user);
  const [low, setLow] = useState(false);
  return (
    <div onScroll={(event) => { if (event.target === event.currentTarget) setLow(event.currentTarget.scrollTop > 60); }} className={`h-dvh overflow-y-auto overflow-x-clip scroll-smooth font-ti text-[16px] text-[#1b0d1e] motion-reduce:scroll-auto ${className}`}>
      <header className={`sticky top-0 z-40 text-white transition-colors duration-300 ${over && !low ? 'bg-transparent' : 'bg-[#1b0d1e]'}`}><div className={`${WRAP} flex h-[72px] items-center justify-between gap-3`}>
        <Link to={TIENDA_LANDING} className={`rounded-[12px] no-underline ${RING}`}><Brand compact="sm" light /></Link>
        <nav aria-label="MaTienda" className="flex items-center gap-1 sm:gap-2">
          {links.map(([to, name]) => <a key={to} href={to} className={`${LINK} max-lg:hidden`}>{name}</a>)}
          <Link to={TIENDA_HELP} className={`${LINK} max-sm:hidden`}>Ayuda</Link>
          {inside ? <Link to={TIENDA_PANEL} className={`${BUTTER} !min-h-11 !px-5 !text-[16px]`}>Mi tienda</Link> : <><Link to={TIENDA_LOGIN} className={LINK}>Entrar</Link><Link to={TIENDA_REGISTER} className={`${BUTTER} !min-h-11 !px-5 !text-[16px]`}>Crear gratis</Link></>}
        </nav>
      </div></header>
      <main>{children}</main>
      <footer className="bg-[#1b0d1e] text-white"><div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-9`}>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2"><Brand light /><span className="text-[#d5c3d7]">Un producto de Matubyte</span></span>
        <nav aria-label="Información" className="-mx-3.5 flex flex-wrap"><Link to={TIENDA_HELP} className={LINK}>Ayuda y contacto</Link><Link to={TIENDA_TERMS} className={LINK}>Términos</Link><Link to={TIENDA_PRIVACY} className={LINK}>Privacidad</Link></nav>
      </div></footer>
    </div>
  );
}
