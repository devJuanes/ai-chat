import { Link } from 'react-router-dom';
import { TIENDA_HELP, TIENDA_LANDING, TIENDA_PRIVACY, TIENDA_TERMS } from '../../lib/matiendaPaths';
import Brand from './Brand';
import Loop from './landing/Loop';
import { useWide } from './motion';
import './matienda.css';

/** Marco de entrar, registrarse y aceptar invitaciones: una tarjeta blanca sobre el video de MaTienda. `wide` la hace más ancha que alta en computador. */
export default function EntryPage({ title, text, wide, children }) {
  const big = useWide(768);
  return (
    <div className="ti-plum relative isolate h-dvh overflow-hidden font-ti text-[16px] text-ti-ink">
      <div className="absolute inset-0 -z-20"><Loop key={big ? 'a' : 'b'} name={big ? 'hero' : 'hero-m'} /></div>
      <div aria-hidden="true" className="ti-entry-veil absolute inset-0 -z-10" />
      <div className="flex h-full flex-col overflow-y-auto overflow-x-clip">
        <Link to={TIENDA_LANDING} className="mx-5 my-3.5 self-start rounded-[12px] no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white md:mx-9 md:my-5"><Brand light /></Link>
        <main className="flex flex-1 items-center justify-center px-4 md:pb-4">
          <div key={title} className={`ti-rise w-full rounded-[26px] bg-white px-5 py-5 shadow-[0_40px_90px_rgb(12_4_14/0.5)] sm:px-9 sm:py-8 ${wide ? 'max-w-[460px] lg:max-w-[820px]' : 'max-w-[460px]'}`}>
            <h1 className="m-0 text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[34px]">{title}</h1>
            {text ? <p className="m-0 mt-1.5 text-[16px] leading-snug text-ti-dim sm:text-[17px]">{text}</p> : null}
            <div className="mt-4 sm:mt-6">{children}</div>
          </div>
        </main>
        <nav aria-label="Ayuda" className="flex flex-wrap justify-center gap-x-6 px-4 py-1 md:pb-3 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:text-[15px] [&_a]:font-medium [&_a]:text-white [&_a]:no-underline hover:[&_a]:underline"><Link to={TIENDA_HELP}>¿Necesitas ayuda?</Link><Link to={TIENDA_TERMS}>Términos</Link><Link to={TIENDA_PRIVACY}>Privacidad</Link></nav>
      </div>
    </div>
  );
}
