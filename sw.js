// Parça Envanter – servis çalışanı
// Uygulamanın telefona "yüklenebilmesi" ve internet yokken de açılabilmesi için.
// Her zaman önce internetten güncel sürümü dener; yalnızca bağlantı yoksa kayıtlı kopyayı açar.
// Stok verisi (Google Apps Script istekleri) buradan geçmez, önbelleğe alınmaz.
const CACHE = 'parca-envanter-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // dosyalar tek tek önbelleğe alınır: biri alınamazsa kurulum yine de tamamlanır
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
