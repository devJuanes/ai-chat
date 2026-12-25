import { useEffect, useRef } from 'react';
import { apiUrl } from '../../lib/apiBase';

const WAITS = [1000, 2000, 5000, 10000, 20000];
const SILENCE = 70000;

/**
 * Escucha los cambios que manda el servidor y se reconecta sola. No usa temporizadores para enterarse,
 * por eso también funciona con la pestaña atrás o el navegador minimizado. Devuelve cómo cerrarla.
 */
export function openStream(path, token, onEvent) {
  let stopped = false;
  let tries = 0;
  let control;
  let timer;
  let silence;
  async function connect() {
    if (stopped) return;
    clearTimeout(timer);
    control = new AbortController();
    const mine = control;
    const listen = () => { clearTimeout(silence); silence = setTimeout(() => mine.abort(), SILENCE); };
    try {
      listen();
      const res = await fetch(apiUrl(path), { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: mine.signal, cache: 'no-store' });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      tries = 0;
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        listen();
        const lines = (rest + value).split('\n');
        rest = lines.pop();
        for (const line of lines) if (line.startsWith('data:') && !stopped) onEvent(JSON.parse(line.slice(5)));
      }
    } catch { /* se corta al reiniciar el servidor o al perder internet: se vuelve a intentar */ }
    clearTimeout(silence);
    if (stopped) return;
    timer = setTimeout(connect, WAITS[Math.min(tries, WAITS.length - 1)]);
    tries += 1;
  }
  const now = () => { if (!stopped) { tries = 0; clearTimeout(timer); control?.abort(); clearTimeout(timer); timer = setTimeout(connect, 50); } };
  window.addEventListener('online', now);
  connect();
  return () => { stopped = true; window.removeEventListener('online', now); clearTimeout(timer); clearTimeout(silence); control?.abort(); };
}

/**
 * Varias pestañas del panel comparten una sola conexión: una escucha y les cuenta a las demás.
 * onEvent recibe el cambio y si esta pestaña es la que escucha.
 */
export function shareStream(name, open, onEvent) {
  if (!navigator.locks || !window.BroadcastChannel) return open((event) => onEvent(event, true));
  const channel = new BroadcastChannel(name);
  const control = new AbortController();
  let release = () => {};
  let stop = () => {};
  channel.onmessage = (event) => onEvent(event.data, false);
  navigator.locks.request(name, { signal: control.signal }, () => new Promise((done) => {
    if (control.signal.aborted) { done(); return; }
    release = done;
    stop = open((event) => { channel.postMessage(event); onEvent(event, true); });
  })).catch(() => {});
  return () => { control.abort(); stop(); release(); channel.close(); };
}

/** Pedido del cliente en vivo. Con la página oculta se desconecta; al volver, se pone al día. */
export function useOrderLive(token, onEvent) {
  const latest = useRef(onEvent);
  useEffect(() => { latest.current = onEvent; });
  useEffect(() => {
    let stop = null;
    let first = true;
    const start = () => {
      if (document.hidden || stop) return;
      stop = openStream(`/api/matienda/public/orders/${token}/live`, '', (event) => {
        if (event.type === 'listo' && first) { first = false; return; }
        latest.current(event);
      });
    };
    const change = () => { if (document.hidden) { stop?.(); stop = null; } else start(); };
    start();
    document.addEventListener('visibilitychange', change);
    return () => { document.removeEventListener('visibilitychange', change); stop?.(); };
  }, [token]);
}
