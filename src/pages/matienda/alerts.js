/** Avisos del sistema para el panel: permiso, registro del navegador y mostrar uno. */
const FILE = '/matienda-sw.js';
const SCOPE = '/matienda';

export const alertsSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
/** no | preguntar | bloqueado | listo */
export function alertsState() {
  if (!alertsSupported()) return 'no';
  return { default: 'preguntar', denied: 'bloqueado', granted: 'listo' }[Notification.permission];
}
const bytes = (value) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=')), (letter) => letter.charCodeAt(0));

export const registerAlerts = () => (alertsSupported() ? navigator.serviceWorker.register(FILE, { scope: SCOPE }).catch(() => null) : Promise.resolve(null));

/** Une este navegador a la cuenta. `ask` pide el permiso; sin él solo renueva si ya lo dio. */
export async function connectAlerts(call, ask) {
  if (!alertsSupported()) return 'no';
  if (ask && Notification.permission === 'default') await Notification.requestPermission();
  if (Notification.permission !== 'granted') return alertsState();
  const registration = await registerAlerts();
  if (!registration) return 'listo';
  await ready(registration);
  const { key } = await call('/api/matienda/push');
  const want = bytes(key);
  let subscription = await registration.pushManager.getSubscription();
  const old = subscription?.options?.applicationServerKey;
  if (old && String(new Uint8Array(old)) !== String(want)) { await subscription.unsubscribe(); subscription = null; }
  subscription ||= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
  await call('/api/matienda/push', { method: 'POST', body: { subscription } });
  return 'listo';
}
const ready = (registration) => new Promise((done) => {
  const worker = registration.active || registration.waiting || registration.installing;
  if (!worker || worker.state === 'activated') { done(); return; }
  worker.addEventListener('statechange', () => { if (worker.state === 'activated') done(); });
  setTimeout(done, 4000);
});

export async function disconnectAlerts(call) {
  const registration = alertsSupported() && await navigator.serviceWorker.getRegistration(SCOPE);
  const subscription = await registration?.pushManager?.getSubscription();
  if (subscription) { await call('/api/matienda/push/off', { method: 'POST', body: { endpoint: subscription.endpoint } }).catch(() => {}); await subscription.unsubscribe().catch(() => {}); }
}

/** Respaldo si el aviso del navegador no llega. Lleva la misma marca, así que nunca sale doble. */
export async function showAlert(note, storeId) {
  if (!alertsSupported() || Notification.permission !== 'granted') return;
  const registration = await navigator.serviceWorker.getRegistration(SCOPE);
  await registration?.showNotification(note.title, { body: note.body, tag: note.id, icon: '/matienda-icon.png', badge: '/matienda-icon.png', data: { url: `${note.link}${note.link.includes('?') ? '&' : '?'}tienda=${storeId}&aviso=${note.id}` } }).catch(() => {});
}
