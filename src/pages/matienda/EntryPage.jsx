import { Link } from 'react-router-dom';
import { TIENDA_LANDING } from '../../lib/matiendaPaths';
import Brand from './Brand';
import Garment from './Garment';
import { TRADES } from './trades';
import './matienda.css';

const SHELF = ['ropa', 'calzado', 'accesorios', 'comida', 'belleza', 'tecnologia', 'hogar', 'otro', 'ropa'];

/** Marco de entrar, registrarse y aceptar invitaciones. */
export default function EntryPage({ title, text, children }) {
  return (
    <div className="h-dvh overflow-y-auto bg-white font-ti text-[16px] text-ti-ink">
      <div className="grid min-h-full lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col px-5 py-6 md:px-10">
          <Link to={TIENDA_LANDING} className="self-start text-ti-ink no-underline"><Brand /></Link>
          <main className="ti-rise mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
            <h1 className="m-0 text-[40px] font-bold leading-[1.05] tracking-[-0.035em]">{title}</h1>
            {text ? <p className="m-0 mt-2 text-[17px] text-ti-dim">{text}</p> : null}
            <div className="mt-7">{children}</div>
          </main>
        </div>
        <div aria-hidden="true" className="m-3 hidden place-items-center overflow-hidden rounded-[32px] bg-ti-accent lg:grid">
          <div className="grid w-[118%] -rotate-6 grid-cols-3 gap-5">
            {SHELF.map((id, index) => <span key={index} style={{ background: TRADES[id].tint, '--i': index }} className="ti-rise grid aspect-square place-items-center rounded-[34px]"><Garment kind={index === 8 ? 'tee' : TRADES[id].art} className="ti-float w-3/5" /></span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
