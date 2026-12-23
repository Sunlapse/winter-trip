// Offline cache: app shell is cache-first; trip data is network-first with cache fallback.
const CACHE = 'jt-v24';
const QR = ["./qr/bus-resort-liner-26X12200271.png", "./qr/ctrip-hakodate-hokuto.png", "./qr/ctrip-hokuto-sendai.png", "./qr/ctrip-karuizawa-tokyo.png", "./qr/ctrip-kutchan-oshamambe.png", "./qr/ctrip-omiya-karuizawa.png", "./qr/ctrip-oshamambe-hakodate.png", "./qr/ctrip-sendai-omiya.png", "./qr/fav-checkin.png", "./qr/e-40ea877eca82-1.png", "./qr/e-40ea877eca82-2.png", "./qr/e-40ea877eca82-3.png", "./qr/mm559-bp-dustin.png", "./qr/mm559-bp-nini.png", "./qr/mm559-bp-siyu.png", "./qr/rhythm-rx3298269.png", "./qr/skyliner-jan1.png", "./qr/zg001-bp-dustin.png", "./qr/zg001-bp-nini.png", "./qr/zg001-bp-siyu.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './trip.json']).then(() => Promise.all(QR.map((u) => c.add(u).catch(() => null))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('trip.json') || e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request.mode === 'navigate' ? './' : './trip.json', copy));
      return r;
    }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : './trip.json', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  })));
});
