const CACHE_NAME = "hifznexa-runtime-v1";
self.addEventListener("install", event => { self.skipWaiting(); });
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("hifznexa-runtime-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") {
      event.respondWith((async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
          return response;
        } catch {
          const cached = await caches.match(request);
          return cached || await caches.match(new URL("./", self.registration.scope).toString()) || new Response("<!doctype html><html><head><meta name=viewport content=\\"width=device-width,initial-scale=1\\"><title>HifzNexa offline</title></head><body><h1>HifzNexa</h1><p>You are offline. Open a page you have visited before or reconnect to the internet.</p></body></html>", {headers: {"Content-Type": "text/html; charset=utf-8"}});
        }
      })());
    }
    return;
  }
  if (url.hostname === "api.alquran.cloud") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const network = fetch(request).then(response => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => null);
      return cached || await network || new Response(JSON.stringify({code: 503, status: "OFFLINE", data: null}), {
        status: 503, headers: {"Content-Type": "application/json"}
      });
    })());
  }
});
