// service worker بسيط: بيخزّن صفحات المتجر وأصوله عشان يفتح بسرعة وأوفلاين
const CACHE = 'hesham-store-v5';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/style.css',
  './assets/store.js',
  './assets/pwa.js',
  './assets/versions.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './apps/fajr/',
  './apps/nawader/',
  './apps/focuslock/'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // صفحات: من الشبكة الأول، ولو النت قطع نرجّع المخزّن
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./')))
    );
    return;
  }

  const url = new URL(req.url);
  const refreshable = /\.(js|css|json)$/.test(url.pathname);

  // JS/CSS: نعرض المخزّن فورًا ونحدّثه في الخلفية (عشان التحديثات توصل بسرعة)
  if (refreshable) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // صور وباقي الأصول: من الكاش الأول
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
