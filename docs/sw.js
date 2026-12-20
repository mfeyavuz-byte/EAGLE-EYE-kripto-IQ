// EAGLE EYE: kriptoIQ SW — v1 (kripto ayrı bot, default crypto sayfası)
const CACHE = 'kriptoiq-v13';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Yalnız kendi dosyalarımız önbelleğe girer; fiyat, liste, haber (başka adres) her zaman ağdan
  if (u.origin !== self.location.origin) return;
  // HTML/manifest/sw: NETWORK-FIRST → her zaman güncel sürüm
  if (e.request.mode === 'navigate' || u.pathname === '/' ||
      /\.(html|mjs|css)$/.test(u.pathname) || u.pathname.endsWith('olcum.json') || u.pathname.endsWith('/') || u.pathname.endsWith('manifest.json') || u.pathname.endsWith('sw.js')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(r => {   // tarayıcı ön belleği eski sürümle karışmasın
        if (r.ok) { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)).catch(()=>{}); }
        return r;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  // PNG, ikonlar: CACHE-FIRST
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).then(r => {
      if (r.ok && e.request.method === 'GET') {
        const c = r.clone();
        caches.open(CACHE).then(cc => cc.put(e.request, c)).catch(()=>{});
      }
      return r;
    }))
  );
});

// Bildirime dokununca ilgili coin sayfasını aç
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const h = e.notification.data || '';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(L => L.length ? L[0].focus().then(c => c.navigate('./' + h)) : self.clients.openWindow('./' + h)));
});
