const CACHE_NAME = "begleitfuchs-pwa-v9";
const APP_SHELL = [
  "/begleitfuchs/app/",
  "/begleitfuchs/app/index.html",
  "/begleitfuchs/app/app.css",
  "/begleitfuchs/app/app.js",
  "/begleitfuchs/app/manifest.webmanifest",
  "/begleitfuchs/app/icon-192.png",
  "/begleitfuchs/app/icon-512.png",
  "/begleitfuchs/app/apple-touch-icon-180.png",
  "/begleitfuchs/app/badge-96.png",
  "/assets/begleitfuchs.svg",
  "/assets/fuchs-farbwelt.js",
  "/theme-boot.js",
  "/assets/fonts/Nunito-400.woff2",
  "/assets/fonts/Nunito-600.woff2",
  "/assets/fonts/Nunito-700.woff2",
  "/assets/fonts/Nunito-800.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_SHELL.map((url) =>
            fetch(new Request(url, { cache: "reload" }))
              .then((resp) => (resp.ok ? cache.put(url, resp) : undefined))
              .catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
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

  // Einladungs-Links (?code=...) sofort aus App-Shell-Cache bedienen, ohne den Cache mit Einmal-URLs zu füllen
  const cacheKey = url.search ? url.pathname : req;
  const networkPromise = fetch(req)
    .then(async (resp) => {
      if (resp && resp.ok && !url.search) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(req, resp.clone());
      }
      return resp;
    })
    .catch(() => null);

  event.waitUntil(networkPromise);
  event.respondWith(
    caches
      .match(cacheKey)
      .then((cached) => cached || networkPromise.then((fresh) => fresh || caches.match("/begleitfuchs/app/index.html"))),
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    type: "info",
    title: "BegleitFuchs",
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
  const tag = isCritical ? `begleitfuchs-alarm-${payload.reminderNumber || 0}` : `begleitfuchs-${payload.type || "info"}`;

  // Bei „Ich kümmere mich“ (ack) oder Entwarnung (all_clear) offene Alarm-Benachrichtigungen sauber schließen
  const closeOldAlarmsPromise =
    payload.type === "ack" || payload.type === "all_clear"
      ? self.registration
          .getNotifications()
          .then((list) => {
            for (const n of list) {
              if (n.tag && n.tag.startsWith("begleitfuchs-alarm")) n.close();
            }
          })
          .catch(() => {})
      : Promise.resolve();

  const showPromise = closeOldAlarmsPromise.then(() =>
    self.registration.showNotification(payload.title || "BegleitFuchs", {
      body: payload.body || "",
      icon: "/begleitfuchs/app/icon-192.png",
      badge: "/begleitfuchs/app/badge-96.png",
      tag,
      renotify: true,
      requireInteraction: isCritical,
      vibrate: isCritical ? [400, 200, 400, 200, 600] : [180],
      data: { url: "/begleitfuchs/app/", mapUrl: payload.mapUrl || null, travelerDeviceId: payload.travelerDeviceId || null },
    }),
  );

  const broadcastPromise = self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((clients) => {
      for (const client of clients) client.postMessage({ kind: "wegfuchs-push", payload });
    });

  event.waitUntil(Promise.all([showPromise, broadcastPromise]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = "/begleitfuchs/app/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes("/begleitfuchs/app/") && "focus" in client) return client.focus();
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
