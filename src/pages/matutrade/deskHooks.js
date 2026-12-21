import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { desk } from './deskApi';

const memory = new Map();
const STORE = 'mt-desk:';

function readCached(path) {
  if (memory.has(path)) return memory.get(path);
  try {
    const raw = sessionStorage.getItem(STORE + path);
    if (raw) {
      const value = JSON.parse(raw);
      memory.set(path, value);
      return value;
    }
  } catch { /* sin almacenamiento */ }
  return undefined;
}

function writeCached(path, value) {
  memory.set(path, value);
  try { sessionStorage.setItem(STORE + path, JSON.stringify(value)); } catch { /* lleno */ }
}

/** Guarda una respuesta ya traída para que las vistas la usen al instante. */
export function primeDesk(path, value) {
  if (value != null) writeCached(path, value);
}

/** Trae datos en segundo plano para que la vista abra al instante. */
export function prefetchDesk(token, paths) {
  paths.forEach((path) => {
    if (readCached(path) !== undefined) return;
    desk(token, path).then((json) => writeCached(path, json)).catch(() => {});
  });
}

/**
 * Carga datos del escritorio. Muestra al instante lo último conocido (caché)
 * y refresca en segundo plano. `loading` solo es true si no hay nada que mostrar.
 */
export function useDeskData(path, { initial = null } = {}) {
  const auth = useAuth();
  const token = auth.getToken();
  const [state, setState] = useState(() => {
    const cached = readCached(path);
    return { path, data: cached ?? initial, loading: cached === undefined, error: '' };
  });
  const seq = useRef(0);
  const reload = useCallback(() => {
    const id = ++seq.current;
    return desk(token, path)
      .then((json) => {
        writeCached(path, json);
        if (id === seq.current) setState({ path, data: json, loading: false, error: '' });
        return json;
      })
      .catch((err) => { if (id === seq.current) setState((prev) => ({ ...prev, path, loading: false, error: err.message || 'No se pudo cargar.' })); });
  }, [token, path]);
  useEffect(() => { reload(); }, [reload]);
  // Si cambia la ruta (otra lección), no mostrar los datos de la anterior.
  const stale = state.path !== path;
  const cached = stale ? readCached(path) : undefined;
  const view = stale ? { data: cached ?? initial, loading: cached === undefined, error: '' } : state;
  return {
    data: view.data,
    loading: view.loading,
    error: view.error,
    reload,
    token,
    setData: (data) => { writeCached(path, data); setState((prev) => ({ ...prev, path, data })); },
  };
}

export function fmtNum(value, decimals = 2) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—';
  return Number(value).toLocaleString('es-CO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
