import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../../lib/workspace';
import { STARTERS } from './starters';
import { magrookChatPath } from '../../lib/magrookPaths';

const MORE = [
  { t: 'NBA', q: 'Pronóstico corto de este juego NBA: pick, porcentaje y qué no se puede afirmar. ' },
  { t: 'Fútbol', q: 'Lee este partido de fútbol. Local, visitante, xG si aplica y el pick: ' },
  { t: 'Riesgo', q: 'Dónde se rompe este pick si sale mal. El partido es: ' },
  { t: 'Cuota', q: 'Con esta cuota, ¿hay valor esperado o es ruido?: ' },
];

export default function MagrookExplore() {
  const navigate = useNavigate();
  const ws = useWorkspace();

  const go = (text) => {
    ws.setModelId('magrook');
    navigate(magrookChatPath('new'), { state: { draft: text } });
  };

  return (
    <div className="mg-page">
      <p className="mg-hello">Explorar</p>
      <h1 className="mg-title">Empieza por un partido.</h1>
      <p className="mg-empty">Eliges el gesto. MaGrook abre el hilo con el pick, el porcentaje y el riesgo.</p>
      <div className="mg-starters mg-section" style={{ maxWidth: 920 }}>
        {[...STARTERS, ...MORE].map((item) => (
          <button key={item.t} type="button" className="mg-card" onClick={() => go(item.q)}>
            <small>{item.t}</small>
            <p>{item.q.trim()}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
