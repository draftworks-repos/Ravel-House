const cacheVersion = new URL(self.location.href).searchParams.get("v") ?? "1";
const cachePrefix = "ravel-assets-v";
const cacheName = cachePrefix + cacheVersion;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName).map((key) => caches.delete(key)));
    } finally {
      await self.clients.claim();
    }
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  const localImage = request.destination === "image"
    && (pathname.startsWith("/new-image/") || pathname.startsWith("/build-sequence/") || pathname.startsWith("/build-sequence-mobile/"));
  const localFont = request.destination === "font" && pathname.startsWith("/_next/static/media/");
  if (origin !== self.location.origin || request.method !== "GET" || (!localImage && !localFont)) return;

  const result = (async () => {
    const cache = await caches.open(cacheName).catch(() => null);
    const cached = await cache?.match(request).catch(() => null);
    if (cached) return { response: cached };

    const response = await fetch(request);
    const write = cache && response.ok ? cache.put(request, response.clone()).catch(() => {}) : undefined;
    return { response, write };
  })();

  event.respondWith(result.then(({ response }) => response));
  event.waitUntil(result.then(({ write }) => write).catch(() => {}));
});
