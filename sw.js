// İngilizce Bulmaca: çevrimdışı çalışma için önbellek.
// Sayfa önce internetten alınır (güncellemeler hemen gelir), internet yoksa önbellekten açılır.
const CACHE = 'bulmaca-v5';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png',
  './snd-az-hL.mp3','./snd-az-hH.mp3','./snd-az-p1.mp3','./snd-az-p2.mp3','./snd-az-p3.mp3','./snd-az-p4.mp3','./snd-az-p5.mp3','./snd-az-p6.mp3','./snd-az-a1.mp3','./snd-az-a2.mp3','./snd-az-a3.mp3','./snd-tr-hL.mp3','./snd-tr-hH.mp3','./snd-tr-p1.mp3','./snd-tr-p2.mp3','./snd-tr-p3.mp3','./snd-tr-p4.mp3','./snd-tr-p5.mp3','./snd-tr-p6.mp3','./snd-tr-a1.mp3','./snd-tr-a2.mp3','./snd-tr-a3.mp3','./snd-ru-hL.mp3','./snd-ru-hH.mp3','./snd-ru-p1.mp3','./snd-ru-p2.mp3','./snd-ru-p3.mp3','./snd-ru-p4.mp3','./snd-ru-p5.mp3','./snd-ru-p6.mp3','./snd-ru-a1.mp3','./snd-ru-a2.mp3','./snd-ru-a3.mp3','./snd-de-hL.mp3','./snd-de-hH.mp3','./snd-de-p1.mp3','./snd-de-p2.mp3','./snd-de-p3.mp3','./snd-de-p4.mp3','./snd-de-p5.mp3','./snd-de-p6.mp3','./snd-de-a1.mp3','./snd-de-a2.mp3','./snd-de-a3.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Yazı tipleri: önbellekte varsa onu kullan, yoksa indir ve sakla.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      })))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Kendi dosyalarımız: önce internet (tarayıcının eski kopyası atlanır), olmazsa önbellek.
  e.respondWith(
    fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
      return res;
    }).catch(() =>
      caches.match(req, {ignoreSearch: true}).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
    )
  );
});
