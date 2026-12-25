/* Avisos de MaTienda: llegan aunque la pestaña esté atrás, minimizada o cerrada. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const panels = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((client) => new URL(client.url).pathname.startsWith('/matienda'));

self.addEventListener('push', (event) => {
  let note = {};
  try { note = event.data.json(); } catch { /* sin datos */ }
  event.waitUntil((async () => {
    // Con el panel a la vista el aviso ya sale dentro de la página.
    if ((await panels()).some((client) => client.visibilityState === 'visible' && client.focused)) return;
    await self.registration.showNotification(note.title || 'MaTienda', { body: note.body || '', tag: note.id, icon: '/matienda-icon.png', badge: '/matienda-icon.png', data: { url: note.url || '/matienda/panel' } });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/matienda/panel';
  event.waitUntil((async () => {
    const open = (await panels())[0];
    if (!open) return self.clients.openWindow(url);
    open.postMessage({ type: 'matienda-ir', url });
    return open.focus();
  })());
});
