const CACHE = 'matutrade-v3';
const OFFLINE = ['/matutrade/ayuda', '/matutrade/academia', '/matutrade/diario'];

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

function offlinePath(pathname) {
  return OFFLINE.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const asset = url.pathname.startsWith('/assets/') || url.pathname.startsWith('/matutrade');
  const api = url.pathname.startsWith('/api/matutrade/desk/journal')
    || url.pathname.startsWith('/api/matutrade/desk/academy')
    || url.pathname.startsWith('/api/matutrade/desk/glossary')
    || url.pathname.startsWith('/api/matutrade/desk/lesson/')
    || url.pathname.startsWith('/api/matutrade/public/glossary');
  const navigate = event.request.mode === 'navigate' && offlinePath(url.pathname);
  if (!navigate && !api && !(asset && url.pathname.startsWith('/assets/'))) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('/matutrade/ayuda')))
  );
});

self.addEventListener('push', (event) => {
  let payload = { title: 'MatuTrade', body: 'Tienes un aviso.' };
  try { payload = event.data ? event.data.json() : payload; } catch { /* texto plano */ }
  event.waitUntil(self.registration.showNotification(payload.title || 'MatuTrade', {
    body: payload.body || '',
    data: { url: payload.url || '/matutrade/alertas' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || '/matutrade/alertas'));
});
