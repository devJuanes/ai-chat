import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../../lib/workspace';
import { STARTERS } from './starters';

const MORE = [
  { t: 'Noticia', q: 'Qué se puede afirmar y qué no sobre este tema, sin inventar cifras: ' },
  { t: 'Decisión', q: 'Necesito decidir hoy. Dame el criterio, el riesgo y la recomendación: ' },
  { t: 'Texto', q: 'Reescribe esto para que se entienda a la primera, sin perder el dato duro: ' },
  { t: 'Mapa', q: 'Hazme un mapa mental en viñetas de este tema, del núcleo a los bordes: ' },
];

export default function MagrookExplore() {
  const navigate = useNavigate();
  const ws = useWorkspace();

  const go = (text) => {
    ws.setModelId('magrook');
    navigate('/grok/c/new', { state: { draft: text } });
  };

  return (
    <div className="mg-page">
      <p className="mg-hello">Explorar</p>
      <h1 className="mg-title">Empieza por un ángulo.</h1>
      <p className="mg-empty">Eliges el gesto. MaGrook abre el hilo con esa instrucción.</p>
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
