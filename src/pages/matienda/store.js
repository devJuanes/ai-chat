import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Tienda abierta en el panel: { store, stores, pulse, can(permiso), call(ruta, opciones), setStore, refresh, pick, ticks, hear } */
export const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

/** Fila de cambios: van al servidor en orden, y si algo se tocó varias veces seguidas solo viaja lo último. */
function createLine() {
  const latest = new Map();
  let last = Promise.resolve();
  return (key, work, pause = 0) => {
    const mine = {};
    latest.set(key, mine);
    const current = () => latest.get(key) === mine;
    const turn = last.then(async () => {
      // La pausa espera a que dejen de tocar: cinco toques en + se guardan una sola vez.
      if (pause && current()) await new Promise((done) => { setTimeout(done, pause); });
      if (!current()) return false;
      await work();
      return true;
    });
    last = turn.catch(() => {});
    return turn;
  };
}

/**
 * Carga datos y permite recargarlos. Si la ruta cambia, se descarta la respuesta vieja.
 * `topics` son los cambios en vivo que la recargan sola: ['pedidos', 'mensajes'].
 * `change(patch, work, key)` muestra el cambio de una vez y lo guarda detrás. Si falla, la pantalla vuelve
 * a como estaba y el error sale por quien llama. `patch` pone valores fijos: se puede aplicar dos veces.
 */
export function useLoad(path, topics = []) {
  const { call, ticks } = useStore();
  const [state, setState] = useState({ path: null, data: null, error: '' });
  const [turn, setTurn] = useState(0);
  const [waiting, setWaiting] = useState([]);
  const [line] = useState(createLine);
  const live = topics.reduce((sum, topic) => sum + (ticks[topic] || 0), ticks.todo || 0);
  useEffect(() => {
    if (!path) return undefined;
    let on = true;
    call(path).then((data) => { if (on) setState({ path, data, error: '' }); }, (err) => { if (on) setState((old) => ({ path, data: old.path === path ? old.data : null, error: err.message })); });
    return () => { on = false; };
  }, [call, live, path, turn]);
  const reload = useCallback(() => setTurn((value) => value + 1), []);
  const setData = useCallback((data) => setState((old) => ({ ...old, data: typeof data === 'function' ? data(old.data) : data })), []);
  const change = useCallback(async (patch, work, key = 'x', pause = 0) => {
    const job = { patch };
    setWaiting((list) => [...list, job]);
    try {
      if (await line(key, work, pause)) setData((old) => old && patch(old));
    } finally {
      setWaiting((list) => list.filter((item) => item !== job));
    }
  }, [line, setData]);
  // Si cierran la pestaña con algo sin guardar, el navegador pregunta.
  const unsaved = waiting.length > 0;
  useEffect(() => {
    if (!unsaved) return undefined;
    const stop = (event) => event.preventDefault();
    window.addEventListener('beforeunload', stop);
    return () => window.removeEventListener('beforeunload', stop);
  }, [unsaved]);
  const data = useMemo(() => state.data && waiting.reduce((now, job) => job.patch(now), state.data), [state.data, waiting]);
  return { data, error: state.path === path ? state.error : '', loading: state.path !== path, reload, setData, change };
}

/** Cola de guardado: junta lo que cambia, manda una cosa a la vez y avisa cómo va. */
function createSaver(show) {
  const at = { changes: null, lost: null, timer: 0, busy: false, send: null };
  async function flush() {
    clearTimeout(at.timer);
    if (at.busy) return;
    at.busy = true;
    while (at.changes) {
      const { changes } = at;
      at.changes = null;
      show({ is: 'guardando', error: '' });
      const error = await at.send(changes).then(() => '', (err) => { if (!err.status) at.lost = { ...at.lost, ...changes }; return err.message || 'No se pudo guardar.'; });
      if (!at.changes) show({ is: error ? 'error' : 'listo', error });
    }
    at.busy = false;
  }
  return {
    flush,
    use: (send) => { at.send = send; },
    pending: () => Boolean(at.changes) || at.busy,
    put: (changes, now, wait) => {
      at.changes = { ...at.lost, ...at.changes, ...changes };
      at.lost = null;
      clearTimeout(at.timer);
      if (now) flush(); else at.timer = setTimeout(flush, wait);
    },
  };
}
/**
 * Guarda solo. `put(cambios)` los manda cuando se deja de escribir, o ya mismo con `now`.
 * Devuelve [estado, put, error]: estado es '', 'guardando', 'listo' o 'error'.
 */
export function useAutosave(send, wait = 800) {
  const [state, setState] = useState({ is: '', error: '' });
  const [saver] = useState(() => createSaver(setState));
  useEffect(() => { saver.use(send); });
  useEffect(() => {
    const stop = (event) => { if (saver.pending()) { saver.flush(); event.preventDefault(); } };
    window.addEventListener('beforeunload', stop);
    // Al salir de la pantalla no se pierde lo último que se escribió.
    return () => { window.removeEventListener('beforeunload', stop); saver.flush(); };
  }, [saver]);
  const put = useCallback((changes, now) => saver.put(changes, now, wait), [saver, wait]);
  return [state.is, put, state.error];
}
