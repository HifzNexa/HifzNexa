const CACHE_NAME = "hifznexa-runtime-v3";
const APP_SHELL = new URL("./", self.registration.scope).toString();

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    self.skipWaiting();
    const previousCaches = await caches.keys();
    const isAppUpdate = previousCaches.some(key => key.startsWith("hifznexa-runtime-") && key !== CACHE_NAME);
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(APP_SHELL, { cache: "reload" });
      if (response.ok) await cache.put(APP_SHELL, response);
    } catch {}
    if (isAppUpdate && self.Notification && Notification.permission === "granted") {
      await self.registration.showNotification("HifzNexa updated", {
        body: "The latest HifzNexa improvements are ready. Tap to open your app.",
        icon: new URL("./icon.svg", self.registration.scope).toString(),
        tag: "hifznexa-app-update",
        data: { url: new URL("./dashboard/", self.registration.scope).toString() }
      });
    }
  })());
});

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
    const isStaticAsset = url.pathname.includes("/_next/static/") ||
      /\.(?:js|css|woff2?|ttf|svg|png|jpg|jpeg|webp|ico)$/i.test(url.pathname);

    if (isStaticAsset) {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch {
          return new Response("", { status: 503, statusText: "Offline asset unavailable" });
        }
      })());
      return;
    }

    if (request.mode === "navigate") {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          const root = await cache.match(APP_SHELL);
          return root || new Response("<!doctype html><html><head><meta name=viewport content=\\"width=device-width,initial-scale=1\\"><title>HifzNexa offline</title></head><body><h1>HifzNexa</h1><p>You are offline. Reconnect to open pages you have not visited yet.</p></body></html>", {
            headers: { "Content-Type": "text/html; charset=utf-8" }
          });
        }
      })());
      return;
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
      return cached || await network || new Response(JSON.stringify({ code: 503, status: "OFFLINE", data: null }), {
        status: 503, headers: { "Content-Type": "application/json" }
      });
    })());
  }
});


self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { body: event.data?.text() || "" }; }
  const title = payload.title || "HifzNexa";
  const options = {
    body: payload.body || "A new update is available in your HifzNexa app.",
    icon: new URL("./icon.svg", self.registration.scope).toString(),
    badge: new URL("./icon.svg", self.registration.scope).toString(),
    tag: payload.tag || "hifznexa-update",
    data: { url: payload.url || "./dashboard/" },
    renotify: true
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./dashboard/", self.registration.scope).toString();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
