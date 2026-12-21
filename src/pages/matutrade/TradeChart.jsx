import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  createChart,
  CandlestickSeries,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts';
import { EMA_LINES } from './chartConfig';
import { TF_SECONDS } from './liveFeed';


/** Lee los tokens del tema (terminal.css) para pintar el canvas con los mismos colores. */
function readPalette(el) {
  const css = getComputedStyle(el);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    surface: v('--mt-bg', '#131722'),
    text: v('--mt-muted', '#8a93a3'),
    border: v('--mt-border', '#252b36'),
    faint: v('--mt-faint', '#5b6575'),
    grid: v('--mt-grid', 'rgba(255,255,255,0.04)'),
    bull: v('--mt-bull', '#16c784'),
    bear: v('--mt-bear', '#ea3943'),
  };
}

function themeOptions(p) {
  return {
    layout: {
      background: { color: p.surface },
      textColor: p.text,
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      fontSize: 11,
      attributionLogo: true,
    },
    grid: { vertLines: { color: p.grid }, horzLines: { color: p.grid } },
    rightPriceScale: { borderColor: p.border, scaleMargins: { top: 0.08, bottom: 0.12 } },
    timeScale: { borderColor: p.border, timeVisible: true, secondsVisible: false, rightOffset: 6 },
    crosshair: {
      mode: CrosshairMode.Normal,
      vertLine: { color: p.faint, labelBackgroundColor: p.border },
      horzLine: { color: p.faint, labelBackgroundColor: p.border },
    },
  };
}

function candleColors(p) {
  return { upColor: p.bull, downColor: p.bear, wickUpColor: p.bull, wickDownColor: p.bear };
}

function hexAlpha(color, alpha) {
  const m = /^#([0-9a-f]{6})$/i.exec(color);
  if (!m) return color;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

const toTime = (ts) => Math.floor(ts / 1000);

function lineData(candles, values) {
  if (!values) return [];
  const out = [];
  for (let i = 0; i < candles.length; i += 1) {
    if (values[i] != null && Number.isFinite(values[i])) out.push({ time: toTime(candles[i].ts), value: values[i] });
  }
  return out;
}

/**
 * Gráfico de velas persistente: se crea una vez y solo cambian los datos.
 * Así no parpadea ni pierde el zoom al cambiar de símbolo o temporalidad.
 */
const TradeChart = forwardRef(function TradeChart(
  { data, decimals = 5, visible, showVolume = true, showRsi = false, showAtr = false, onHover, live = null, lines = null, paintSemaphore = false, zone = null },
  ref,
) {
  const host = useRef(null);
  const api = useRef(null);
  const lastKey = useRef('');
  const setVolume = useRef(null);
  const lastBar = useRef(null);
  const priceLines = useRef([]);
  const box = useRef(null);
  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;

  useImperativeHandle(ref, () => ({
    fit: () => {
      api.current?.chart.timeScale().fitContent();
      api.current?.chart.priceScale('right').applyOptions({ autoScale: true });
    },
    toPresent: () => api.current?.chart.timeScale().scrollToRealTime(),
    snapshot: () => api.current?.chart.takeScreenshot(),
    priceToY: (price) => api.current?.candles.priceToCoordinate(Number(price)) ?? null,
    yToPrice: (y) => api.current?.candles.coordinateToPrice(y) ?? null,
    timeToX: (ts) => api.current?.chart.timeScale().timeToCoordinate(Math.floor(Number(ts) / 1000)) ?? null,
    xToTime: (x) => {
      const scale = api.current?.chart.timeScale();
      const time = scale?.coordinateToTime(x);
      if (typeof time === 'number') return time * 1000;
      if (time && typeof time === 'object' && time.year) return Date.UTC(time.year, time.month - 1, time.day);
      const bars = api.current?.bars || [];
      const logical = scale?.coordinateToLogical(x);
      if (logical == null || !bars.length) return null;
      const index = Math.max(0, Math.min(bars.length - 1, Math.round(logical)));
      return bars[index]?.ts ?? null;
    },
    onRange: (cb) => {
      const scale = api.current?.chart.timeScale();
      if (!scale) return () => {};
      scale.subscribeVisibleLogicalRangeChange(cb);
      return () => scale.unsubscribeVisibleLogicalRangeChange(cb);
    },
  }));

  // Crear el gráfico una sola vez.
  useEffect(() => {
    const palette = readPalette(host.current);
    const chart = createChart(host.current, { ...themeOptions(palette), autoSize: true });
    const candles = chart.addSeries(CandlestickSeries, { ...candleColors(palette), borderVisible: false });
    const emas = Object.fromEntries(EMA_LINES.map((line) => [line.key, chart.addSeries(LineSeries, {
      color: line.color,
      lineWidth: 1,
      lastValueVisible: false,
      priceLineVisible: false,
      crosshairMarkerVisible: false,
    })]));
    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: 'vol',
      lastValueVisible: false,
      priceLineVisible: false,
      priceFormat: { type: 'volume' },
    });
    chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 }, visible: false });
    api.current = { chart, candles, emas, volume, rsi: null, atr: null, palette };

    // Cambiar de tema sin recrear el gráfico.
    const app = host.current.closest('.mt-app');
    const observer = app ? new MutationObserver(() => {
      const next = readPalette(host.current);
      api.current.palette = next;
      chart.applyOptions(themeOptions(next));
      candles.applyOptions(candleColors(next));
      setVolume.current?.();
    }) : null;
    observer?.observe(app, { attributes: true, attributeFilter: ['data-theme'] });

    chart.subscribeCrosshairMove((param) => {
      const bar = param?.time ? param.seriesData.get(candles) : null;
      onHoverRef.current?.(bar || null);
    });

    return () => {
      observer?.disconnect();
      chart.remove();
      api.current = null;
    };
  }, []);

  // Formato de precio según el instrumento (EURUSD 5, JPY 3, oro 2…).
  useEffect(() => {
    if (!api.current) return;
    const priceFormat = { type: 'price', precision: decimals, minMove: 1 / 10 ** decimals };
    api.current.candles.applyOptions({ priceFormat });
    Object.values(api.current.emas).forEach((series) => series.applyOptions({ priceFormat }));
  }, [decimals]);

  // Datos.
  useEffect(() => {
    const ref2 = api.current;
    if (!ref2 || !data?.candles?.length) return;
    const { candles } = data;
    ref2.bars = candles;
    ref2.candles.setData(candles.map((c, i) => {
      const bar = { time: toTime(c.ts), open: c.open, high: c.high, low: c.low, close: c.close };
      if (!paintSemaphore) return bar;
      const state = data.barLights?.[i] || 'gold';
      const color = state === 'green' ? ref2.palette.bull : state === 'red' ? ref2.palette.bear : '#c99400';
      return { ...bar, color, wickColor: color, borderColor: color };
    }));
    EMA_LINES.forEach((line) => ref2.emas[line.key].setData(lineData(candles, data[line.key])));

    const hasVolume = candles.some((c) => Number(c.volume) > 0);
    setVolume.current = () => {
      const p = api.current?.palette;
      if (!p) return;
      ref2.volume.setData(hasVolume ? candles.map((c) => ({
        time: toTime(c.ts),
        value: Number(c.volume) || 0,
        color: hexAlpha(c.close >= c.open ? p.bull : p.bear, 0.3),
      })) : []);
    };
    setVolume.current();

    const tail = candles.at(-1);
    lastBar.current = { time: toTime(tail.ts), open: tail.open, high: tail.high, low: tail.low, close: tail.close, volume: Number(tail.volume) || 0, key: `${data.symbol}|${data.timeframe}` };

    // Solo reencuadrar al cambiar de símbolo o temporalidad, no en cada refresco.
    const key = `${data.symbol}|${data.timeframe}`;
    if (key !== lastKey.current) {
      lastKey.current = key;
      const total = candles.length;
      ref2.chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, total - 120), to: total + 6 });
      ref2.chart.priceScale('right').applyOptions({ autoScale: true });
    }
  }, [data, paintSemaphore]);

  // Precio en vivo: mueve la última vela o abre una nueva al cambiar de periodo.
  useEffect(() => {
    const ref2 = api.current;
    const bar = lastBar.current;
    if (!ref2 || !bar || !live || !(live.close > 0)) return;
    if (bar.key !== `${data?.symbol}|${data?.timeframe}`) return;
    const step = TF_SECONDS[data?.timeframe] || 3600;
    let next;
    if (live.full) {
      const time = toTime(live.ts);
      if (time < bar.time) return;
      next = { time, open: live.open, high: live.high, low: live.low, close: live.close, volume: live.volume || 0 };
    } else {
      const now = toTime(live.ts);
      if (now < bar.time + step) {
        next = { ...bar, high: Math.max(bar.high, live.close), low: Math.min(bar.low, live.close), close: live.close };
      } else {
        const time = bar.time + Math.floor((now - bar.time) / step) * step;
        next = { time, open: bar.close, high: Math.max(bar.close, live.close), low: Math.min(bar.close, live.close), close: live.close, volume: 0 };
      }
    }
    ref2.candles.update({ time: next.time, open: next.open, high: next.high, low: next.low, close: next.close });
    const p = ref2.palette;
    if (next.volume > 0 && ref2.volume.data().length) {
      ref2.volume.update({ time: next.time, value: next.volume, color: hexAlpha(next.close >= next.open ? p.bull : p.bear, 0.3) });
    }
    lastBar.current = { ...next, key: bar.key };
  }, [live, data]);

  // Niveles: entrada, stop, objetivo y alertas como líneas de precio.
  useEffect(() => {
    const ref2 = api.current;
    if (!ref2) return;
    priceLines.current.forEach((line) => ref2.candles.removePriceLine(line));
    priceLines.current = (lines || []).filter((line) => Number(line.price) > 0).map((line) => ref2.candles.createPriceLine({
      price: Number(line.price),
      color: line.color,
      lineWidth: line.width || 1,
      lineStyle: line.dashed ? 2 : 0,
      axisLabelVisible: true,
      title: line.title || '',
    }));
  }, [lines]);

  // Visibilidad de EMAs y volumen.
  useEffect(() => {
    if (!api.current) return;
    EMA_LINES.forEach((line) => api.current.emas[line.key].applyOptions({ visible: visible?.[line.key] !== false }));
    api.current.volume.applyOptions({ visible: showVolume });
  }, [visible, showVolume]);

  // Paneles RSI y ATR. Se recrean juntos para no mezclar el índice del panel.
  useEffect(() => {
    const ref2 = api.current;
    if (!ref2) return;
    const drop = (key) => {
      if (!ref2[key]) return;
      ref2.chart.removeSeries(ref2[key]);
      ref2[key] = null;
    };
    drop('rsi');
    drop('atr');
    while (ref2.chart.panes().length > 1) ref2.chart.removePane(ref2.chart.panes().length - 1);
    let pane = 1;
    if (showRsi) {
      ref2.rsi = ref2.chart.addSeries(LineSeries, {
        color: '#a78bfa',
        lineWidth: 1,
        priceLineVisible: false,
        priceFormat: { type: 'price', precision: 1, minMove: 0.1 },
      }, pane);
      ref2.rsi.createPriceLine({ price: 70, color: ref2.palette.faint, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      ref2.rsi.createPriceLine({ price: 30, color: ref2.palette.faint, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      if (data?.candles?.length) ref2.rsi.setData(lineData(data.candles, data.rsi));
      pane += 1;
    }
    if (showAtr) {
      ref2.atr = ref2.chart.addSeries(LineSeries, {
        color: '#f0b90b',
        lineWidth: 1,
        priceLineVisible: false,
        priceFormat: { type: 'price', precision: decimals, minMove: 1 / 10 ** decimals },
      }, pane);
      if (data?.candles?.length) ref2.atr.setData(lineData(data.candles, data.atr));
    }
    const applyHeights = () => {
      const panes = ref2.chart.panes();
      if (panes.length < 2) return;
      const rsiH = showRsi ? 110 : 0;
      const atrH = showAtr ? 90 : 0;
      const hostH = host.current?.clientHeight || 640;
      panes[0]?.setStretchFactor(Math.max(220, hostH - rsiH - atrH - 36));
      let index = 1;
      if (showRsi) panes[index++]?.setStretchFactor(110);
      if (showAtr) panes[index]?.setStretchFactor(90);
    };
    applyHeights();
    const frame = requestAnimationFrame(applyHeights);
    return () => cancelAnimationFrame(frame);
  }, [showRsi, showAtr, data, decimals]);

  // Herramienta de posición: zona verde (objetivo) y roja (stop) desde la vela de la señal.
  useEffect(() => {
    const ref2 = api.current;
    const el = box.current;
    if (!ref2 || !el) return undefined;
    if (!zone || !data?.candles?.length) {
      el.style.display = 'none';
      ref2.chart.timeScale().applyOptions({ rightOffset: 6 });
      return undefined;
    }
    // Dejar espacio a la derecha para ver la caja completa.
    ref2.chart.timeScale().applyOptions({ rightOffset: (zone.bars || 28) + 4 });
    const candles = data.candles;
    const start = toTime(zone.ts || candles.at(-1).ts);
    let index = candles.findIndex((c) => toTime(c.ts) >= start);
    if (index < 0) index = candles.length - 1;
    const bars = zone.bars || 28;
    const parts = {
      profit: el.querySelector('.tc-zone-profit'),
      loss: el.querySelector('.tc-zone-loss'),
      entry: el.querySelector('.tc-zone-entry'),
    };
    let frame = 0;
    let lastKey = '';
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const ts = ref2.chart.timeScale();
      const x1 = ts.logicalToCoordinate(index);
      const x2 = ts.logicalToCoordinate(index + bars);
      const yE = ref2.candles.priceToCoordinate(zone.entry);
      const yT = ref2.candles.priceToCoordinate((zone.takeProfit ?? zone.tp));
      const yS = ref2.candles.priceToCoordinate((zone.stopLoss ?? zone.sl));
      const width = ts.width();
      const height = ref2.chart.panes()[0]?.getHeight() || host.current.clientHeight;
      const key = [x1, x2, yE, yT, yS, width, height].map((v) => Math.round(v ?? -1)).join(',');
      if (key === lastKey) return;
      lastKey = key;
      if ([x1, x2, yE, yT, yS].some((v) => v == null)) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
      const left = Math.min(x1, x2);
      const w = Math.max(24, Math.abs(x2 - x1));
      const place = (node, a, b) => {
        node.style.left = `${left}px`;
        node.style.width = `${w}px`;
        node.style.top = `${Math.min(a, b)}px`;
        node.style.height = `${Math.max(1, Math.abs(b - a))}px`;
      };
      place(parts.profit, yE, yT);
      place(parts.loss, yE, yS);
      parts.entry.style.left = `${left}px`;
      parts.entry.style.width = `${w}px`;
      parts.entry.style.top = `${yE}px`;
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [zone, data]);

  const buy = zone?.direction !== 'sell';
  return (
    <>
      <div className="tc-canvas" ref={host} />
      <div className="tc-zone" ref={box} style={{ display: 'none' }} aria-hidden={!zone}>
        <div className="tc-zone-profit"><span className={buy ? 'is-top' : 'is-bottom'}>{zone?.labels?.profit}</span></div>
        <div className="tc-zone-loss"><span className={buy ? 'is-bottom' : 'is-top'}>{zone?.labels?.loss}</span></div>
        <div className={`tc-zone-entry ${buy ? 'is-buy' : 'is-sell'}`}><span>{zone?.labels?.entry}</span></div>
      </div>
    </>
  );
});

export default TradeChart;

