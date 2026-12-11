// The staff app's service worker (spec web M6-07 AC-3, Q1 A: hand-written, no package), registered for /admin/.
// It keeps static files only (scripts, styles, fonts, icons): pages and every /api answer carry personal data, so
// they always come from the network. At most 100 files are kept, the oldest go first, so old deploys fall out.
const CACHE = 'turaco-static-v1'
const LIMIT = 100

const isStaticFile = (url) =>
  url.origin === self.location.origin &&
  (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/'))

async function trim(cache) {
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - LIMIT)).map((key) => cache.delete(key)))
}

async function fromCacheFirst(request) {
  const cache = await caches.open(CACHE)
  const kept = await cache.match(request)
  if (kept) return kept
  const response = await fetch(request)
  if (response.ok) {
    await cache.put(request, response.clone())
    await trim(cache)
  }
  return response
}

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))

self.addEventListener('activate', (event) => {
  const clearOld = caches
    .keys()
    .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
  event.waitUntil(clearOld.then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !isStaticFile(new URL(request.url))) return
  event.respondWith(fromCacheFirst(request))
})
