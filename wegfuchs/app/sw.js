const CACHE_NAME = "wegfuchs-pwa-v7";
const APP_SHELL = [
  "/wegfuchs/app/",
  "/wegfuchs/app/index.html",
  "/wegfuchs/app/app.css",
  "/wegfuchs/app/app.js",
  "/wegfuchs/app/manifest.webmanifest",
  "/wegfuchs/app/icon-192.png",
  "/wegfuchs/app/icon-512.png",
  "/wegfuchs/app/apple-touch-icon-180.png",
  "/assets/wegfuchs.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/wegfuchs/app/index.html"))),
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    type: "info",
    title: "WegFuchs",
    body: "Bitte kurz öffnen, um den aktuellen Status zu sehen.",
    isCritical: false,
    mapUrl: null,
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") payload = { ...payload, ...parsed };
    }
  } catch {
    try {
      const txt = event.data?.text();
      if (txt) payload.body = txt;
    } catch {}
  }

  const isCritical = Boolean(payload.isCritical);
  const tag = isCritical ? `wegfuchs-alarm-${payload.reminderNumber || 0}` : `wegfuchs-${payload.type || "info"}`;

  const showPromise = self.registration.showNotification(payload.title || "WegFuchs", {
    body: payload.body || "",
    icon: "/wegfuchs/app/icon-192.png",
    badge: "/wegfuchs/app/icon-192.png",
    tag,
    renotify: true,
    requireInteraction: isCritical,
    vibrate: isCritical ? [400, 200, 400, 200, 600] : [180],
    data: { url: "/wegfuchs/app/", mapUrl: payload.mapUrl || null },
  });

  const broadcastPromise = self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((clients) => {
      for (const client of clients) client.postMessage({ kind: "wegfuchs-push", payload });
    });

  event.waitUntil(Promise.all([showPromise, broadcastPromise]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = "/wegfuchs/app/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes("/wegfuchs/app/") && "focus" in client) return client.focus();
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
