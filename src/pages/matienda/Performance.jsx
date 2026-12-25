import { Eye, ShoppingBag, Star, TrendingUp } from 'lucide-react';
import { money } from '../../core/matienda';
import { useLoad, useStore } from './store';
import { Card, Tile } from './ui';

const Row = ({ icon, tone, name, children }) => <div className="flex items-center gap-3 border-t border-ti-line py-2.5 first:border-0"><Tile icon={icon} tone={tone} size="sm" /><dt className="flex-1 text-[15px] text-ti-dim">{name}</dt><dd className="m-0 text-[16px] font-bold tabular-nums">{children}</dd></div>;

/** Cómo le va a un producto: lo que ha dejado, lo vendido y lo que opinan. */
export default function Performance({ product, cost }) {
  const { store, can } = useStore();
  const sees = can('pedidos') && can('inventario');
  const { data } = useLoad(sees ? `/products/${product.id}/profit` : null, ['pedidos', 'productos']);
  const knows = Boolean(data?.costed);
  const loss = data?.profit < 0;
  return (
    <Card className="p-4 md:p-6">
      <h2 className="m-0 text-[18px] font-bold leading-snug tracking-[-0.01em]">Cómo le va</h2>
      <div className={sees ? 'mt-3 grid gap-2 md:grid-cols-2 md:gap-6' : 'mt-3'}>
      {sees ? (
        <div className={`flex flex-col justify-center rounded-[16px] p-4 ${!knows ? 'bg-ti-soft' : loss ? 'bg-ti-bad-tint' : 'bg-ti-ok-tint'}`}>
          <span className="flex items-center gap-1.5 text-[14px] font-semibold text-ti-dim"><TrendingUp size={16} aria-hidden="true" />{loss ? 'Has perdido' : 'Has ganado'}</span>
          <b className={`mt-0.5 block leading-tight tracking-[-0.03em] tabular-nums [overflow-wrap:anywhere] ${knows ? `text-[26px] ${loss ? 'text-ti-bad' : 'text-ti-ok'}` : 'text-[19px]'}`}>{!data ? 'Calculando' : knows ? money(Math.abs(data.profit), store.currency) : data.units ? 'Falta el costo' : 'Sin ventas aún'}</b>
          <span className="block text-[14px] leading-snug text-ti-dim">{!data ? '' : knows ? `${data.margin}% de lo que vendiste` : cost ? 'Aparece con la primera venta.' : 'Escríbelo en Datos para ver tu ganancia.'}</span>
        </div>
      ) : null}
      <dl className="m-0">
        {data ? <Row icon={ShoppingBag} tone="orange" name="Ventas">{money(data.sales, store.currency)}</Row> : null}
        <Row icon={ShoppingBag} tone="violet" name="Unidades vendidas">{data ? data.units : product.sold}</Row>
        <Row icon={Eye} tone="blue" name="Vistas">{product.views}</Row>
        <Row icon={Star} tone="yellow" name="Calificación">{product.rating_count ? `${product.rating_avg.toFixed(1)} (${product.rating_count})` : 'Sin reseñas'}</Row>
      </dl>
      </div>
    </Card>
  );
}
