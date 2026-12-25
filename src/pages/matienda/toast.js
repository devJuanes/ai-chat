import { createContext, useCallback, useContext, useState } from 'react';

export const ToastContext = createContext(() => {});
/** toast('Guardado') o toast('No se pudo', 'bad') */
export const useToast = () => useContext(ToastContext);

/** Corre una acción una sola vez a la vez y muestra el error. Devuelve [run, busy]; busy es la clave en curso. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const run = useCallback(async (work, { done, key = 'x', quiet } = {}) => {
    setBusy(key);
    try {
      const result = await work();
      if (done) toast(done);
      return result ?? true;
    } catch (err) {
      // quiet: la ventana ya muestra el error junto al campo.
      if (!quiet) toast(err.message || 'Algo salió mal. Inténtalo de nuevo.', 'bad');
      return null;
    } finally {
      setBusy('');
    }
  }, [toast]);
  return [run, busy];
}
