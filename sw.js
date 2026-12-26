// Giữ giao diện app trên máy để mở ngay cả khi mạng yếu. Không giữ số liệu và không đụng tới yêu cầu gửi Google.
// Mỗi lần mở app, file mới trên GitHub được tải ngầm và dùng từ lần mở sau.
const KHO = 'so-thu-chi', DS = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(k => k.addAll(DS.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), goc = new URL('./', self.location);
  if (e.request.method !== 'GET' || u.origin !== goc.origin || !u.pathname.startsWith(goc.pathname)) return;
  const trang = e.request.mode === 'navigate', khoa = trang ? goc.href : u.origin + u.pathname;
  if (!trang && !DS.some(d => new URL(d, goc).href === khoa)) return;
  const moi = fetch(khoa, { cache: 'no-cache' }).then(async r => { if (r.ok && !r.redirected) await (await caches.open(KHO)).put(khoa, r.clone()); return r; });
  e.waitUntil(moi.catch(() => {}));
  e.respondWith(caches.open(KHO).then(k => k.match(khoa)).then(c => c || moi));
});
