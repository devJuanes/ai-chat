import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Receipt, ShoppingBag, TrendingUp } from 'lucide-react';
import { cashOf } from '../../core/profits';
import { Button, Card, Tile } from './ui';

const at = (day) => new Date(`${day}T12:00:00Z`);
const format = (options) => new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', ...options });
const DAY = format({ weekday: 'short', day: 'numeric', month: 'short' });
const SHORT = format({ day: 'numeric', month: 'short' });
const MONTH = format({ month: 'long', year: 'numeric' });
const MONTH_SHORT = format({ month: 'short', year: '2-digit' });
const nameOf = (bar, by) => (by === 'dia' ? DAY.format(at(bar.from)) : by === 'mes' ? MONTH.format(at(bar.from)) : bar.from === bar.to ? SHORT.format(at(bar.to)) : `${SHORT.format(at(bar.from))} a ${SHORT.format(at(bar.to))}`);
const tickOf = (bar, by) => (by === 'mes' ? MONTH_SHORT : SHORT).format(at(bar.from));
const COMPACT = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 });

const METRICS = {
  profit: { name: 'Ganancia', icon: TrendingUp, tone: 'green', color: '#1fae54', none: 'Aún no hay ganancias', hint: 'Aparecen al vender productos que tengan costo.' },
  sales: { name: 'Vendiste', icon: ShoppingBag, tone: 'orange', color: '#ff6a13', none: 'Sin ventas en este periodo', hint: 'Cuando vendas, aquí ves cuánto entra.' },
  cost: { name: 'Te costó', icon: Receipt, tone: 'blue', color: '#2b7bff', none: 'Sin costos todavía', hint: 'Sale del costo de lo que ya vendiste.' },
};
const LOSS = '#e02c3b';

/** Cambio frente al periodo anterior. Sin nada con qué comparar, no se inventa un porcentaje. */
function Trend({ now, before, days }) {
  if (!before || before <= 0) return null;
  const change = Math.round(((now - before) / before) * 100);
  const Icon = change < 0 ? ArrowDownRight : ArrowUpRight;
  return <span className="mt-1.5 flex items-center gap-0.5 text-[14px] text-ti-dim">{change ? <Icon size={16} aria-hidden="true" /> : null}<b className="font-semibold text-ti-ink">{change ? `${change > 0 ? '+' : '−'}${Math.abs(change).toLocaleString('es-CO')} %` : 'Igual'}</b><span className="truncate">&nbsp;que los {days} días anteriores</span></span>;
}

/** Cómo se movió el dinero. Las cifras son pestañas: al tocar una, el gráfico muestra esa. */
export function Movement({ data, currency, note, className }) {
  const { bars, by, total, before, days } = data;
  const [picked, setPicked] = useState('');
  const [over, setOver] = useState(null);
  const [table, setTable] = useState(false);
  const key = picked || (total.costed || !total.sales ? 'profit' : 'sales');
  const metric = METRICS[key];
  const cash = (value) => cashOf(value, currency);
  const up = Math.max(0, ...bars.map((bar) => bar[key]));
  const down = Math.max(0, ...bars.map((bar) => -bar[key]));
  const all = up + down || 1;
  const shown = over === null ? null : bars[over];
  const ticks = [bars[0], bars[Math.floor(bars.length / 2)], bars.at(-1)];
  const none = !up && !down;
  return (
    <Card aria-label="Cómo se movió tu dinero" className={`ti-rise overflow-hidden ${className}`}>
      <div role="group" aria-label="Qué ver en el gráfico" className="grid grid-cols-2 border-b border-ti-line sm:grid-cols-[1.25fr_1fr_1fr]">
        {Object.entries(METRICS).map(([id, { name, icon, tone, color }], index) => {
          const loss = id === 'profit' && total.profit < 0;
          const value = id === 'profit' && !total.costed ? (total.sales ? 'Falta el costo' : cash(0)) : cash(Math.abs(total[id]));
          return (
            <button key={id} type="button" aria-pressed={key === id} onClick={() => { setPicked(id); setOver(null); }} className={`relative flex min-w-0 cursor-pointer flex-col items-stretch justify-start border-ti-line px-4 pb-4 pt-3.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink sm:px-5 ${index ? 'max-sm:border-t sm:border-l' : 'max-sm:col-span-2'} ${index === 2 ? 'max-sm:border-l' : ''} ${key === id ? '' : 'bg-ti-soft hover:bg-ti-card'}`}>
              <span className="flex items-center gap-2.5"><Tile icon={icon} tone={loss ? 'red' : tone} size="sm" /><span className={`truncate leading-8 text-[15px] font-semibold ${key === id ? '' : 'text-ti-dim'}`}>{loss ? 'Perdiste' : name}</span></span>
              <span className={`mt-2 block font-bold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere] ${index ? 'text-[19px] sm:text-[22px]' : 'text-[30px]'} ${loss ? 'text-ti-bad' : ''}`}>{value}</span>
              {index ? null : <Trend now={total.profit} before={before?.profit} days={days} />}
              <span aria-hidden="true" style={{ background: loss ? LOSS : color }} className={`absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-300 ${key === id ? '' : 'scale-x-0'}`} />
            </button>
          );
        })}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <p className="m-0 min-w-0 text-[16px] leading-snug text-ti-dim" aria-live="polite">{shown ? <><span className="inline-block first-letter:uppercase">{nameOf(shown, by)}</span>: <b className="whitespace-nowrap text-ti-ink">{key === 'profit' && shown.sales && !shown.costed ? 'falta el costo' : cash(shown[key])}</b></> : { dia: 'Día por día', semana: 'Semana por semana', mes: 'Mes por mes' }[by]}</p>
          <Button size="sm" className="shrink-0" onClick={() => setTable(!table)}>{table ? 'Ver gráfico' : 'Ver tabla'}</Button>
        </div>
        {table ? (
          <div className="mt-3 max-h-80 overflow-auto"><table className="w-full border-collapse text-[15px]">
            <thead><tr className="text-ti-dim"><th className="py-1.5 text-left font-medium">Fecha</th>{Object.entries(METRICS).map(([id, { name }]) => <th key={id} className="py-1.5 pl-3 text-right font-medium">{name}</th>)}</tr></thead>
            <tbody>{bars.toReversed().map((bar) => <tr key={bar.from} className="border-t border-ti-line"><td className="py-2 first-letter:uppercase">{nameOf(bar, by)}</td>{Object.keys(METRICS).map((id) => <td key={id} className="whitespace-nowrap py-2 pl-3 text-right tabular-nums">{cash(bar[id])}</td>)}</tr>)}</tbody>
          </table></div>
        ) : (
          <div className="relative mt-3" onPointerLeave={() => setOver(null)}>
            <div className="relative flex h-44 items-stretch sm:h-52">
              {up ? <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-ti-line"><span className="absolute left-0 top-0.5 text-[13px] text-ti-dim">$ {COMPACT.format(up / 100)}</span></span> : null}
              <span aria-hidden="true" style={{ top: none ? '100%' : `${(up / all) * 100}%` }} className="absolute inset-x-0 border-t border-[#b9b9c2]" />
              {bars.map((bar, index) => {
                const value = bar[key];
                return (
                  <button key={bar.from} type="button" aria-label={`${nameOf(bar, by)}: ${cash(value)}`} onPointerEnter={() => setOver(index)} onFocus={() => setOver(index)} onBlur={() => setOver(null)} onClick={() => setOver(index)} className="relative min-w-0 flex-1 cursor-default rounded-md hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ti-ink">
                    {value ? <span key={key} style={{ height: `${Math.max(1.5, (Math.abs(value) / all) * (up ? 88 : 96))}%`, [value > 0 ? 'bottom' : 'top']: `${((value > 0 ? down : up) / all) * 100}%`, background: value < 0 ? LOSS : metric.color, '--i': Math.min(index, 14) }} className={`ti-bar absolute left-1/2 -ml-[min(29%,12px)] w-[58%] max-w-6 transition-opacity duration-200 ${value > 0 ? 'rounded-t-[4px]' : 'rounded-b-[4px]'} ${over !== null && over !== index ? 'opacity-45' : ''}`} /> : null}
                  </button>
                );
              })}
            </div>
            {none ? <div className="pointer-events-none absolute inset-x-0 top-0 grid h-44 place-items-center text-center sm:h-52"><div className="max-w-[34ch] px-3"><p className="m-0 text-[17px] font-semibold">{metric.none}</p><p className="m-0 mt-1 text-[15px] leading-snug text-ti-dim">{metric.hint}</p></div></div> : null}
            <div className="mt-2 flex justify-between text-[13px] text-ti-dim">{ticks.map((bar, index) => <span key={index}>{index === 2 ? (by === 'mes' ? 'Este mes' : by === 'semana' ? 'Esta semana' : 'Hoy') : tickOf(bar, by)}</span>)}</div>
          </div>
        )}
        {note ? <p className="m-0 mt-4 rounded-[14px] bg-[#fff0c7] px-3.5 py-2.5 text-[14px] leading-snug text-[#5c3d00]">{note}</p> : null}
      </div>
    </Card>
  );
}

/** De lo que cobras, cuánto se va en costo y cuánto te queda. */
export function Margin({ total, currency, className, children }) {
  const kept = Math.max(0, Math.min(100, total.margin));
  const loss = total.profit < 0;
  const ROUND = 2 * Math.PI * 54;
  // Un aire de 2 px entre los dos tramos del anillo.
  const gap = kept > 0 && kept < 100 ? 4 : 0;
  const part = (share, from, color) => (share > 0 ? <circle cx="70" cy="70" r="54" fill="none" stroke={color} strokeWidth="18" strokeDasharray={`${Math.max(1, (share / 100) * ROUND - gap)} ${ROUND}`} strokeDashoffset={-(from / 100) * ROUND} transform="rotate(-90 70 70)" /> : null);
  const line = (color, name, value) => <div className="flex items-center gap-2.5 py-2"><span aria-hidden="true" style={{ background: color }} className="size-3 shrink-0 rounded-[4px]" /><dt className="min-w-0 flex-1 text-[15px] text-ti-dim">{name}</dt><dd className="m-0 text-[16px] font-bold tabular-nums">{cashOf(value, currency)}</dd></div>;
  return (
    <Card className={`ti-rise flex flex-col p-4 sm:p-5 ${className}`}>
      <h2 className="m-0 text-[18px] font-bold tracking-[-0.01em]">Tu margen</h2>
      {total.costed ? (
        <div className="flex flex-1 flex-col justify-center gap-4 max-lg:sm:flex-row max-lg:sm:items-center max-lg:sm:gap-8">
          <div className="relative mx-auto mt-3 size-44 shrink-0 max-lg:sm:mx-0">
            <svg viewBox="0 0 140 140" role="img" aria-label={loss ? 'Vendiste por debajo del costo' : `Te queda el ${total.margin} % de lo que vendes`} className="size-full">{loss ? part(100, 0, LOSS) : <>{part(kept, 0, '#1fae54')}{part(100 - kept, kept, '#2b7bff')}</>}</svg>
            <div className="absolute inset-0 grid place-content-center text-center"><b className={`text-[34px] leading-none tracking-[-0.04em] ${loss ? 'text-ti-bad' : ''}`}>{total.margin}%</b><span className="mt-1 text-[14px] text-ti-dim">{loss ? 'en contra' : 'te queda'}</span></div>
          </div>
          <div className="min-w-0 sm:flex-1 lg:flex-none">
            <dl className="m-0 divide-y divide-ti-line">{line('#2b7bff', 'Se va en el costo', total.cost)}{line(loss ? LOSS : '#1fae54', loss ? 'Perdiste' : 'Te queda', Math.abs(total.profit))}</dl>
            <p className="m-0 mt-2 text-[14px] leading-snug text-ti-dim">{loss ? 'Lo que vendiste te costó más de lo que cobraste.' : `De cada $\u00a0100 que vendes, te quedan $\u00a0${total.margin}.`}</p>
          </div>
        </div>
      ) : children}
    </Card>
  );
}
