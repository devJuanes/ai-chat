import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { orderPath, payPath, storePath } from '../../../core/matienda';
import { shopApi } from '../api';
import { Button } from '../ui';
import { dropForm, keepOrder, useShop } from './shop';

const EVERY = 4000;
/** Aquí vuelve el cliente desde la pasarela. Con el pago aprobado pasa a su pedido; si no, vuelve a la compra con el motivo. */
export default function ShopPay() {
  const { slug, token } = useParams();
  const [params] = useSearchParams();
  const { store, clear } = useShop();
  const navigate = useNavigate();
  const [slow, setSlow] = useState(false);
  const [lost, setLost] = useState('');
  const id = params.get('payment_id');

  useEffect(() => {
    let timer = 0;
    let gone = false;
    let turn = 0;
    const look = async () => {
      turn += 1;
      try {
        const now = await (id ? shopApi(`/checkouts/${token}/verify`, { method: 'POST', body: { id } }) : shopApi(`/checkouts/${token}`));
        if (gone) return;
        if (now.state === 'pagado') {
          keepOrder(slug, token);
          dropForm(slug);
          clear();
          navigate(orderPath(slug, token), { replace: true, state: { paid: true } });
          return;
        }
        if (now.state !== 'proceso') { navigate(`${storePath(slug)}/pedir`, { replace: true, state: { pay: { token, ...now } } }); return; }
      } catch (err) {
        if (gone) return;
        // Sin conexión se sigue intentando; si la compra no existe, se dice.
        if (err.status >= 400 && err.status < 500 && err.status !== 429) { setLost(err.message); return; }
      }
      if (turn > 4) setSlow(true);
      timer = setTimeout(look, turn > 30 ? 15000 : EVERY);
    };
    look();
    return () => { gone = true; clearTimeout(timer); };
  // clear cambia en cada dibujo y no afecta la consulta.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate, slug, token]);

  return (
    <main className="grid min-h-[60vh] place-items-center px-6 py-12 text-center">
      <SeoHead path={payPath(slug, token)} site={store.name} title="Tu pago" noindex />
      <div className="ti-rise max-w-[420px]">
        <span aria-hidden="true" className="relative mx-auto mb-6 grid size-20 place-items-center">{lost ? null : <span className="ti-ping absolute inset-0 rounded-full bg-[var(--shop)]" />}<span className="relative grid size-full place-items-center rounded-full bg-[var(--shop)] text-[var(--shop-ink)]"><ShieldCheck size={36} strokeWidth={1.9} /></span></span>
        <h1 aria-live="polite" className="m-0 text-balance text-[28px] font-bold leading-tight tracking-[-0.03em]">{lost ? 'No encontramos este pago' : slow ? 'Tu banco está confirmando el pago' : 'Estamos confirmando tu pago'}</h1>
        <p className="m-0 mt-2 text-[17px] leading-snug text-ti-dim">{lost || (slow ? 'Puede tardar unos minutos. No pagues otra vez: apenas lo aprueben, tu pedido queda confirmado y te llega al correo.' : 'No cierres esta página.')}</p>
        {lost || slow ? <Button to={storePath(slug)} className="mt-6">Volver a la tienda</Button> : null}
      </div>
    </main>
  );
}
