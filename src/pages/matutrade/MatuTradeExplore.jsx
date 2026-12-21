import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../../lib/workspace';
import { STARTERS } from './starters';
import { matutradeChatPath } from '../../lib/matutradePaths';

const MORE = [
  { t: 'Cripto', q: 'Lee BTCUSDT: sesgo, porcentaje y qué no se puede afirmar.' },
  { t: 'Divisa', q: 'Lee USDCOP con el precio en vivo. Sesgo, riesgo y qué falta.' },
  { t: 'Acción', q: 'Lee AAPL: el movimiento, el sesgo y dónde se rompe.' },
  { t: 'Libro', q: 'Tengo una práctica abierta. Ayúdame a leer el riesgo, no a darme una orden: ' },
];

export default function MatuTradeExplore() {
  const navigate = useNavigate();
  const ws = useWorkspace();

  const go = (text) => {
    ws.setModelId('matutrade');
    navigate(matutradeChatPath('new'), { state: { draft: text } });
  };

  return (
    <div className="mt-page">
      <p className="mt-hello">Explorar</p>
      <h1 className="mt-title">Empieza por un instrumento.</h1>
      <p className="mt-empty">Eliges el gesto. MatuTrade abre el hilo con el sesgo, el porcentaje y el riesgo.</p>
      <div className="mt-starters mt-section" style={{ maxWidth: 920 }}>
        {[...STARTERS, ...MORE].map((item) => (
          <button key={item.t} type="button" className="mt-card" onClick={() => go(item.q)}>
            <small>{item.t}</small>
            <p>{item.q.trim()}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
