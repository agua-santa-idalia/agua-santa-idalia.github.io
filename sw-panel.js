// Panel Santa Idalia: avisos de pedidos y apertura sin señal
const C = 'si-panel-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['panel.html', 'manifest-panel.json', 'instalar.js']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('si-panel-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil((async () => {
    let icon; try { icon = (await (await caches.match('manifest-panel.json') || await fetch('manifest-panel.json')).json()).icons[0].src; } catch (x) {}
    await self.registration.showNotification(d.t || 'Pedido nuevo', { body: d.b || 'Abre el panel para verlo.', icon, tag: d.c || 'aviso', vibrate: [200, 100, 200], data: { c: d.c || '' } });
    (await self.clients.matchAll({ type: 'window' })).forEach(w => w.postMessage({ nuevo: true }));
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const c = (e.notification.data || {}).c || '';
  e.waitUntil((async () => {
    const w = (await self.clients.matchAll({ type: 'window' })).find(x => new URL(x.url).pathname.endsWith('/panel.html'));
    if (w) { w.postMessage({ pedido: c }); return w.focus(); }
    return self.clients.openWindow('panel.html' + (c ? '#pedido=' + encodeURIComponent(c) : ''));
  })());
});
