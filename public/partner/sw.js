// Shows notifications for the partner app. Nothing is stored or cached.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* shown with the default text */ }
  e.waitUntil(self.registration.showNotification(d.title || 'MoveX', { body: d.body || '', icon: '/favicon-192x192.png', badge: '/favicon-96x96.png', vibrate: [300, 120, 300], requireInteraction: true }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const open = all.find((c) => c.url.includes('/partner/'));
    return open ? open.focus() : self.clients.openWindow('/partner/');
  }));
});
