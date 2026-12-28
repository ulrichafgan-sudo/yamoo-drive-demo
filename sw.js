// Modèle du service worker : vite.config.ts remplit la liste des fichiers et la version.
const VERSION = "yamoo-b430d9c00063"
const FILES = ["./","./manifest.webmanifest","./icon.svg","./img/voiture-bleue.webp","./img/roue-bleue.webp","./img/voiture-blanche.webp","./img/roue-blanche.webp","./img/route.webp","./assets/index-BeQO8JU5.js","./assets/Panel-Bz2s80W0.js","./assets/index-B6hmtNYO.css","./assets/mona-sans-latin-wdth-normal-DK-4eQ1f.woff2"]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('yamoo-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    // La page : le réseau d'abord pour avoir la dernière version, la copie gardée si la connexion manque.
    event.respondWith(fetch(request).then((res) => keep('./', res)).catch(() => caches.match('./', { cacheName: VERSION, ignoreVary: true })))
    return
  }
  // ignoreVary : une police demandée autrement reste la même police.
  // Le reste ne change pas de contenu : la copie gardée d'abord, pour économiser les données.
  event.respondWith(caches.match(request, { cacheName: VERSION, ignoreSearch: true, ignoreVary: true }).then((hit) => hit ?? fetch(request).then((res) => keep(request, res))))
})

async function keep(key, res) {
  if (res.ok && res.type === 'basic') {
    const copy = res.clone()
    const cache = await caches.open(VERSION)
    await cache.put(key, copy).catch(() => undefined)
  }
  return res
}
