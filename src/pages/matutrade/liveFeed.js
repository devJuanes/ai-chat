import { useEffect, useState } from 'react';
import { specOf } from '../../core/instruments.js';
import { desk } from './deskApi';

/** Segundos por vela de cada temporalidad. */
export const TF_SECONDS = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400, '1w': 604800 };

function binanceSymbol(symbol) {
  const spec = specOf(symbol);
  if (spec?.assetClass !== 'crypto') return null;
  return /USD$/.test(symbol) ? `${symbol}T`.toLowerCase() : null;
}

/**
 * Precio en vivo del instrumento.
 * Cripto: stream de velas de Binance (la vela entera, tick a tick).
 * Resto: precio actual cada 4 s desde el servidor.
 * Devuelve { key, ts, close, open?, high?, low?, volume?, full } o null.
 */
export function useLiveFeed(symbol, timeframe, token) {
  const [tick, setTick] = useState(null);
  const key = `${symbol}:${timeframe}`;

  useEffect(() => {
    let stop = false;
    let socket = null;
    let timer = null;
    let retry = null;
    const stream = binanceSymbol(symbol);

    const poll = () => {
      if (document.hidden) return;
      desk(token, `/desk/live?symbol=${encodeURIComponent(symbol)}`)
        .then((json) => {
          if (stop || !(Number(json?.price) > 0)) return;
          setTick({ key, ts: Number(json.ts) || Date.now(), close: Number(json.price), full: false });
        })
        .catch(() => {});
    };

    const connect = () => {
      socket = new WebSocket(`wss://stream.binance.com:9443/ws/${stream}@kline_${timeframe}`);
      socket.onmessage = (event) => {
        const k = JSON.parse(event.data)?.k;
        if (!k || stop) return;
        setTick({ key, ts: k.t, open: +k.o, high: +k.h, low: +k.l, close: +k.c, volume: +k.v, full: true });
      };
      socket.onclose = () => { if (!stop) retry = setTimeout(connect, 3000); };
      socket.onerror = () => socket?.close();
    };

    if (stream) connect();
    else {
      poll();
      timer = setInterval(poll, 4000);
    }
    return () => {
      stop = true;
      clearInterval(timer);
      clearTimeout(retry);
      if (socket) { socket.onclose = null; socket.close(); }
    };
  }, [symbol, timeframe, token, key]);

  return tick?.key === key ? tick : null;
}
