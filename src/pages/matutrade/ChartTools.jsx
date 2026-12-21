import { useEffect, useMemo, useRef, useState } from 'react';
import { calcLot } from '../../core/lot.js';

function money(value) {
  return value == null ? '—' : Number(value).toFixed(2);
}

export function PositionOverlay({ chart, position, decimals, profile, instrument, maxLossUsd, onChange }) {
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
      riskUsd: maxLossUsd,
      entry: position.entry,
      stopLoss: position.sl,
      takeProfit: position.tp,
      instrument,
    });
  }, [position, profile, instrument, maxLossUsd]);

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
        {maxLossUsd && calc?.lossUsd && Number(calc.lossUsd) > Number(maxLossUsd) ? <span>Con el lote mínimo el stop supera tu pérdida máxima de {money(maxLossUsd)} USD.</span> : null}
        <span>Plan manual. No abre la orden.</span>
      </div>
    </div>
  );
}

export function DrawingLayer({ chart, drawings, tool, pending, onPlace }) {
  const [tick, setTick] = useState(0);
  const [cursor, setCursor] = useState(null);
  const placeRef = useRef(onPlace);
  const toolRef = useRef(tool);
  const pendingRef = useRef(pending);
  placeRef.current = onPlace;
  toolRef.current = tool;
  pendingRef.current = pending;

  useEffect(() => {
    if (!chart.current) return undefined;
    const bump = () => setTick((n) => n + 1);
    return chart.current.onRange?.(bump);
  }, [chart, drawings]);

  useEffect(() => {
    const stage = document.querySelector('.tc-stage');
    if (!stage) return undefined;
    stage.classList.toggle('is-drawing', Boolean(tool));
    if (!tool) {
      setCursor(null);
      return () => stage.classList.remove('is-drawing');
    }
    const start = { current: null };
    const local = (event) => {
      const box = stage.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const readPoint = (x, y) => {
      const price = chart.current?.yToPrice?.(y);
      const ts = chart.current?.xToTime?.(x);
      if (!(price > 0)) return null;
      return { price, ts };
    };
    const down = (event) => {
      if (event.button !== 0 || event.target.closest?.('button, a, input, label')) return;
      start.current = { ...local(event), pointerId: event.pointerId };
    };
    const move = (event) => {
      if (toolRef.current !== 'trend' || !pendingRef.current) return;
      const point = local(event);
      setCursor(readPoint(point.x, point.y));
    };
    const up = (event) => {
      const from = start.current;
      start.current = null;
      if (!from || event.pointerId !== from.pointerId || event.button !== 0) return;
      const point = local(event);
      if (Math.hypot(point.x - from.x, point.y - from.y) > 6) return;
      const placed = readPoint(point.x, point.y);
      if (!placed) return;
      if (toolRef.current !== 'hline' && !placed.ts) return;
      placeRef.current?.({ price: placed.price, ts: placed.ts || 0 });
    };
    const cancel = () => { start.current = null; };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', cancel);
    return () => {
      stage.classList.remove('is-drawing');
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', cancel);
    };
  }, [chart, tool]);

  const point = (item) => {
    const x = chart.current?.timeToX?.(item.ts);
    const y = chart.current?.priceToY?.(item.price);
    if (x == null || y == null) return null;
    return { x, y };
  };

  const preview = pending && cursor ? { a: point(pending), b: point(cursor) } : null;

  return (
    <svg className="tc-draw">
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
      {preview?.a && preview?.b ? <line className="is-preview" x1={preview.a.x} y1={preview.a.y} x2={preview.b.x} y2={preview.b.y} /> : null}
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
