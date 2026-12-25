// Network first, saved copy when offline
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || !r.url.startsWith(self.location.origin)) return
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open('app').then(c => c.put(r, copy)) }
    return res
  }).catch(() => caches.match(r)))
})
