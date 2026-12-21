import { useEffect, useMemo, useRef, useState } from 'react';
import { calcLot } from '../../core/lot.js';

function money(value) {
  return value == null ? '—' : Number(value).toFixed(2);
}

export function PositionOverlay({ chart, position, decimals, profile, instrument, onChange }) {
  const [tick, setTick] = useState(0);
  const drag = useRef('');

  useEffect(() => {
    if (!chart.current || !position) return undefined;
    const bump = () => setTick((n) => n + 1);
    const off = chart.current.onRange?.(bump);
    window.addEventListener('resize', bump);
    return () => {
      off?.();
      window.removeEventListener('resize', bump);
    };
  }, [chart, position]);

  const calc = useMemo(() => {
    if (!position || !instrument) return null;
    return calcLot({
      capital: profile?.capital ?? 1000,
      riskPct: profile?.risk_pct ?? 1,
      entry: position.entry,
      stopLoss: position.sl,
      takeProfit: position.tp,
      instrument,
    });
  }, [position, profile, instrument]);

  if (!position) return null;
  const yOf = (price) => chart.current?.priceToY?.(price);
  const rows = [
    ['tp', position.tp, 'Objetivo', 'is-tp'],
    ['entry', position.entry, position.direction === 'sell' ? 'Venta' : 'Compra', 'is-entry'],
    ['sl', position.sl, 'Stop', 'is-sl'],
  ];

  const move = (event) => {
    if (!drag.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const price = chart.current?.yToPrice?.(event.clientY - box.top);
    if (!(price > 0)) return;
    onChange({ ...position, [drag.current]: Number(price.toFixed(decimals)) });
  };

  return (
    <div
      className="tc-pos"
      onPointerMove={move}
      onPointerUp={() => { drag.current = ''; }}
      onPointerCancel={() => { drag.current = ''; }}
    >
      {rows.map(([key, price, label, cls]) => {
        const y = yOf(price);
        if (y == null || !Number.isFinite(y)) return null;
        return (
          <button
            key={`${key}-${tick}`}
            type="button"
            className={`tc-pos-line ${cls}`}
            style={{ top: y }}
            onPointerDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              drag.current = key;
              event.currentTarget.setPointerCapture?.(event.pointerId);
            }}
          >
            <span>{label} {Number(price).toFixed(decimals)}</span>
          </button>
        );
      })}
      <div className="tc-pos-card">
        <b>{position.direction === 'sell' ? '▼ Posición corta' : '▲ Posición larga'}</b>
        <span>Stop {calc?.pips || '—'} pips</span>
        <span>R:R {calc?.rewardRisk || '—'}</span>
        <span>Lote {calc?.lot || '—'}</span>
        <span>Riesgo {money(calc?.lossUsd)} USD</span>
        {calc?.gainUsd ? <span>Objetivo {money(calc.gainUsd)} USD</span> : null}
        {calc?.error ? <span>{calc.error}</span> : null}
      </div>
    </div>
  );
}

export function DrawingLayer({ chart, drawings, tool, pending, onPlace }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!chart.current) return undefined;
    const bump = () => setTick((n) => n + 1);
    return chart.current.onRange?.(bump);
  }, [chart, drawings]);

  const point = (item) => {
    const x = chart.current?.timeToX?.(item.ts);
    const y = chart.current?.priceToY?.(item.price);
    if (x == null || y == null) return null;
    return { x, y };
  };

  return (
    <svg
      className={`tc-draw ${tool ? 'is-armed' : ''}`}
      onClick={(event) => {
        if (!tool) return;
        const box = event.currentTarget.getBoundingClientRect();
        const price = chart.current?.yToPrice?.(event.clientY - box.top);
        const ts = chart.current?.xToTime?.(event.clientX - box.left);
        if (!(price > 0) || !ts) return;
        onPlace({ price, ts });
      }}
    >
      {drawings.map((item) => {
        if (item.kind === 'hline') {
          const y = chart.current?.priceToY?.(item.price);
          if (y == null) return null;
          return <line key={`${item.id}-${tick}`} x1="0" x2="100%" y1={y} y2={y} />;
        }
        const a = point(item.a || {});
        const b = point(item.b || {});
        if (!a || !b) return null;
        return <line key={`${item.id}-${tick}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      {pending ? (() => {
        const p = point(pending);
        return p ? <circle cx={p.x} cy={p.y} r="4" /> : null;
      })() : null}
    </svg>
  );
}

export function defaultPosition(direction, close, atr, decimals) {
  const span = Number(atr) > 0 ? Number(atr) * 1.5 : Math.abs(close) * 0.002;
  const entry = Number(close);
  const sl = direction === 'sell' ? entry + span : entry - span;
  const tp = direction === 'sell' ? entry - span * 2 : entry + span * 2;
  const fix = (n) => Number(n.toFixed(decimals));
  return { direction, entry: fix(entry), sl: fix(sl), tp: fix(tp) };
}
