const CACHE_NAME = "seniorfuchs-pwa-v3";
const APP_SHELL = [
  "/seniorfuchs/app/",
  "/seniorfuchs/app/index.html",
  "/seniorfuchs/app/app.css",
  "/seniorfuchs/app/app.js",
  "/seniorfuchs/app/i18n.js",
  "/seniorfuchs/app/manifest.webmanifest",
  "/seniorfuchs/app/icon-192.png",
  "/seniorfuchs/app/icon-512.png",
  "/seniorfuchs/app/apple-touch-icon-180.png",
  "/assets/seniorfuchs.svg",
  "/assets/fuchs-farbwelt.js",
  "/theme-boot.js",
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

  // HTML / JS / CSS: Netzwerk zuerst, bei Offline-Zustand Cache-Fallback
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/seniorfuchs/app/index.html"))),
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    type: "info",
    title: "SeniorFuchs",
    body: "Bitte kurz öffnen, um den aktuellen Status zu sehen.",
    isCritical: false,
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        payload = { ...payload, ...parsed };
      }
    }
  } catch {
    try {
      const txt = event.data?.text();
      if (txt) payload.body = txt;
    } catch {
      // Fallback bleibt stehen – iOS verlangt IMMER showNotification()!
    }
  }

  const isCritical = Boolean(payload.isCritical);
  const tag = isCritical
    ? `seniorfuchs-alarm-${payload.reminderNumber || 0}`
    : `seniorfuchs-${payload.type || "info"}`;

  const showPromise = self.registration.showNotification(payload.title || "SeniorFuchs", {
    body: payload.body || "",
    icon: "/seniorfuchs/app/icon-192.png",
    badge: "/seniorfuchs/app/icon-192.png",
    tag,
    renotify: true,
    requireInteraction: isCritical,
    vibrate: isCritical ? [400, 200, 400, 200, 600] : [180],
    data: { url: "/seniorfuchs/app/" },
  });

  const broadcastPromise = self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((clients) => {
      for (const client of clients) {
        client.postMessage({ kind: "seniorfuchs-push", payload });
      }
    });

  event.waitUntil(Promise.all([showPromise, broadcastPromise]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = "/seniorfuchs/app/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes("/seniorfuchs/app/") && "focus" in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
