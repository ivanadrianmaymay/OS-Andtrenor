/* OS Antrenor: notificările (doar push și tap pe notificare; fără cache, aplicația se încarcă mereu proaspătă) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const jobs = [self.registration.showNotification(d.title || 'OS Antrenor', {
    body: d.body || '', icon: 'icon192.png', badge: 'icon192.png', tag: d.tag || 'osa', renotify: true,
    data: { url: d.url || './?din=notificare' }
  })];
  if (typeof d.badge === 'number' && self.navigator && self.navigator.setAppBadge) jobs.push(self.navigator.setAppBadge(d.badge).catch(() => {}));
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './?din=notificare', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) {
      if (c.url.indexOf(self.registration.scope) === 0) { c.postMessage({ osa: 'notif' }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
