import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { specOf } from '../../core/instruments.js';
import { desk } from './deskApi';

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    osc.onended = () => ctx.close();
  } catch { /* el navegador puede bloquear el audio hasta el primer clic */ }
}

/** Avisa en Windows y con sonido cuando aparece una señal nueva. */
export default function SignalWatch({ token }) {
  const [toast, setToast] = useState(null);
  const seen = useRef('');

  useEffect(() => {
    if (!token) return undefined;
    let stop = false;
    const check = () => {
      if (document.hidden) return;
      desk(token, '/desk/signal').then((json) => {
        if (stop || !json?.signal?.key) return;
        const key = json.signal.key;
        if (!seen.current) {
          seen.current = key;
          return;
        }
        if (seen.current === key) return;
        seen.current = key;
        const side = json.signal.direction === 'buy' ? 'compra' : 'venta';
        const decimals = specOf(json.signal.symbol)?.decimals ?? 5;
        const price = (value) => Number(value).toFixed(decimals);
        const text = `${json.signal.symbol} ${side} · SL ${price(json.signal.stopLoss)} · TP ${price(json.signal.takeProfit)}`;
        setToast(text);
        beep();
        if (window.Notification?.permission === 'granted') {
          new Notification('MatuTrade · nueva señal', { body: text, tag: key });
        }
      }).catch(() => {});
    };
    check();
    const id = setInterval(check, 30_000);
    return () => { stop = true; clearInterval(id); };
  }, [token]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(id);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="sg-toast" role="status">
      <b>Nueva señal</b>
      <span>{toast}</span>
      <Link to="/matutrade/grafico">Ver en el gráfico</Link>
    </div>
  );
}
