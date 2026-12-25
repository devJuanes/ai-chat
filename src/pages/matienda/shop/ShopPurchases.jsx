import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Hash, Mail, PackageSearch, Search } from 'lucide-react';
import SeoHead from '../../../components/seo/SeoHead';
import { ORDER_STATUS, money, orderPath, purchasesPath, showCode } from '../../../core/matienda';
import { shopApi, when } from '../api';
import { Button, Count, Empty, Field, Notice, Photo, Skeleton, Tabs, Tag } from '../ui';
import { myOrders, useShop } from './shop';

/** Compras sin crear cuenta. Dos vistas: las de este dispositivo, y buscar una (`?buscar=1`). */
export default function ShopPurchases() {
  const { store } = useShop();
  const [params] = useSearchParams();
  const find = params.has('buscar');
  const path = purchasesPath(store.slug);
  return (
    <main className="mx-auto min-h-[70dvh] max-w-[760px] px-4 pb-16 pt-5 md:px-6 md:pt-9">
      <SeoHead path={path} site={store.name} title={find ? 'Buscar una compra' : 'Mis compras'} noindex />
      {find ? <Find key="buscar" store={store} path={path} /> : <Mine key="mias" store={store} path={path} />}
    </main>
  );
}

const TITLE = 'm-0 text-[30px] font-bold leading-tight tracking-[-0.035em] md:text-[40px]';

function Mine({ store, path }) {
  const [items, setItems] = useState(null);
  const base = `/stores/${store.slug}`;
  useEffect(() => {
    let on = true;
    const load = () => { if (!document.hidden) shopApi(`${base}/purchases`, { method: 'POST', body: { tokens: myOrders(store.slug) } }).then((data) => { if (on) setItems(data.items); }, () => { if (on) setItems((old) => old || []); }); };
    load();
    document.addEventListener('visibilitychange', load);
    const timer = setInterval(load, 20000);
    return () => { on = false; clearInterval(timer); document.removeEventListener('visibilitychange', load); };
  }, [base, store.slug]);
  const search = `${path}?buscar=1`;
  return (
    <div className="ti-rise">
      <div className="mb-5 flex items-center justify-between gap-3 md:mb-7"><h1 className={TITLE}>Mis compras</h1>{items?.length ? <Button to={search} icon={Search} className="shrink-0">Buscar otra</Button> : null}</div>
      {!items ? <Skeleton count={3} /> : items.length ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {items.map((row, index) => (
            <li key={row.token} style={{ '--i': index }} className="ti-rise"><Link to={orderPath(store.slug, row.token)} className="ti-lift flex items-center gap-3.5 rounded-[22px] border border-ti-line bg-white p-3.5 text-ti-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ti-ink">
              <Photo src={row.image} name={row.names} className="size-18 shrink-0 rounded-[16px] bg-[#f4f4f6]" />
              <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-x-2 gap-y-1"><Tag tone={ORDER_STATUS[row.status].tone}>{ORDER_STATUS[row.status].name}</Tag>{row.unread ? <span className="flex items-center gap-1.5 text-[14px] font-semibold"><Count n={row.unread} />sin leer</span> : null}</span><b className="mt-1 block truncate text-[17px]">{row.names}</b><span className="block text-[14px] text-ti-dim"><span className="whitespace-nowrap font-semibold tracking-[0.03em]">{showCode(row.code)}</span>, {when(row.created_at)}{row.blind ? '' : <b className="whitespace-nowrap text-ti-ink"> {money(row.total, row.currency)}</b>}</span></span>
              <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-ti-dim" />
            </Link></li>
          ))}
        </ul>
      ) : <Empty art="bag" title="Aquí aparecen tus compras" text="En este dispositivo todavía no hay. Si compraste desde otro, búscala con su código o con tu correo."><Button to={search} variant="shop" size="lg" icon={Search}>Buscar una compra</Button></Empty>}
    </div>
  );
}

function Find({ store, path }) {
  const navigate = useNavigate();
  const [way, setWay] = useState('codigo');
  const [form, setForm] = useState({ code: '', contact: '', email: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const base = `/stores/${store.slug}`;
  const set = (key) => (event) => { const { value } = event.target; setForm((old) => ({ ...old, [key]: key === 'code' ? showCode(value) : value })); };
  async function send(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (way === 'codigo') {
        const { token } = await shopApi(`${base}/find`, { method: 'POST', body: { code: form.code, contact: form.contact } });
        navigate(orderPath(store.slug, token));
      } else { await shopApi(`${base}/recover`, { method: 'POST', body: { email: form.email } }); setSent(true); }
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <div className="ti-rise mx-auto max-w-[480px]">
      <Button to={path} variant="ghost" size="sm" icon={ArrowLeft} className="-ml-3 mb-1 !min-h-11">Mis compras</Button>
      <h1 className={`${TITLE} mb-5`}>Buscar una compra</h1>
      <Tabs segment label="Cómo buscar" value={way} onChange={(value) => { setWay(value); setError(''); }} items={[['codigo', 'Con el código'], ['correo', 'Con mi correo']]} />
      <form key={way} onSubmit={send} className="ti-rise mt-5 flex flex-col gap-4">
        {way === 'codigo' ? <>
          <Field label="Código del pedido" prefix={<Hash size={17} aria-hidden="true" />} value={form.code} onChange={set('code')} placeholder="7K4P-9XQ2" hint="Está en el correo que te llegó." autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
          <Field label="Correo o celular con que compraste" value={form.contact} onChange={set('contact')} autoComplete="email" maxLength={160} required />
        </> : sent ? <Notice tone="ok">Si hay compras con ese correo, ya te enviamos los enlaces. Revisa también el correo no deseado.</Notice> : <Field label="Tu correo" type="email" value={form.email} onChange={set('email')} autoComplete="email" hint="Te mandamos el enlace de cada compra." required />}
        <Notice>{error}</Notice>
        {way === 'correo' && sent ? null : <Button type="submit" variant="shop" size="lg" busy={busy} icon={way === 'codigo' ? PackageSearch : Mail}>{way === 'codigo' ? 'Buscar' : 'Enviarme mis compras'}</Button>}
      </form>
    </div>
  );
}
