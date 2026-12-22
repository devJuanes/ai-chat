import { useCallback, useEffect, useRef, useState } from 'react';
import { listenEnglish, stopSpeaking } from './speech';

/**
 * Micrófono de la app. `listen()` devuelve lo que dijo la persona, '' si no habló
 * y null si se canceló. `live` trae las palabras mientras habla.
 */
export function useMic() {
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState('');
  const session = useRef(null);
  useEffect(() => () => { session.current?.stop(); session.current = null; }, []);

  const listen = useCallback(async (options) => {
    session.current?.stop();
    stopSpeaking();
    setLive('');
    setListening(true);
    const mine = listenEnglish({ ...options, onPartial: setLive });
    session.current = mine;
    try {
      const text = await mine.result;
      return session.current === mine ? text : null;
    } finally {
      if (session.current === mine) {
        session.current = null;
        setListening(false);
      }
    }
  }, []);
  const finish = useCallback(() => session.current?.finish(), []);
  const stop = useCallback(() => session.current?.stop(), []);
  return { listening, live, listen, finish, stop };
}
