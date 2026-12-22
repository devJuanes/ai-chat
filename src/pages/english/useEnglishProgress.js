import { useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../../lib/auth';
import { englishApi } from './englishApi';

let snapshot = { token: null, data: null, error: '' };
let pending = null;
const listeners = new Set();
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
const getSnapshot = () => snapshot;
function publish(next) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

async function load(token, force = false) {
  if (!token) return null;
  if (!force && snapshot.token === token && snapshot.data) return snapshot.data;
  if (!pending || pending.token !== token) pending = { token, promise: englishApi(token, '/progress', { timeout: 15000 }) };
  const request = pending;
  try {
    const data = await request.promise;
    if (pending === request) publish({ token, data, error: '' });
    return data;
  } catch (err) {
    if (pending === request) publish({ token, data: snapshot.token === token ? snapshot.data : null, error: err.message });
    throw err;
  } finally {
    if (pending === request) pending = null;
  }
}

export function useEnglishProgress() {
  const { getToken } = useAuth();
  const token = getToken();
  const state = useSyncExternalStore(subscribe, getSnapshot);
  useEffect(() => { if (token) load(token).catch(() => {}); }, [token]);
  return {
    token,
    data: state.token === token ? state.data : null,
    error: state.token === token ? state.error : '',
    reload: () => load(token, true),
    setData: (data) => publish({ token, data, error: '' }),
  };
}
