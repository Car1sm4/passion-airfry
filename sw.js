const CACHE_NAME = "passion-airfry-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icona.png",
  "./icona.svg"
];

const NOTIFICATION_PRESETS = {
  shake: {
    title: "Scuoti il cestello",
    body: "Sei a metà cottura: agita il cestello per una doratura uniforme.",
    vibrate: [200, 100, 200],
    requireInteraction: true
  },
  done: {
    title: "Cottura completata",
    body: "La tua friggitrice ad aria ha finito il timer.",
    vibrate: [350, 150, 350, 150, 350],
    requireInteraction: true
  },
  recipe: {
    title: "Nuova ricetta condivisa",
    body: "È stata aggiunta o aggiornata una ricetta nella stanza.",
    vibrate: [120, 80, 120],
    requireInteraction: false
  },
  test: {
    title: "Passion AirFry",
    body: "Notifiche di sistema attive su questo dispositivo.",
    vibrate: [150, 80, 150],
    requireInteraction: false
  }
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener("push", (event) => {
  let incoming = {};
  if (event.data) {
    try {
      incoming = event.data.json() || {};
    } catch (_) {
      incoming = { body: event.data.text() || "" };
    }
  }

  const kind = incoming.type || "test";
  const preset = NOTIFICATION_PRESETS[kind] || NOTIFICATION_PRESETS.test;

  const title = incoming.title || preset.title;
  const body = incoming.body || preset.body;
  const tag = incoming.tag || `airfry-${kind}`;
  const url = incoming.url || "./index.html";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      renotify: true,
      silent: false,
      icon: "./icona.png",
      badge: "./icona.png",
      vibrate: Array.isArray(incoming.vibrate) ? incoming.vibrate : preset.vibrate,
      requireInteraction:
        typeof incoming.requireInteraction === "boolean"
          ? incoming.requireInteraction
          : preset.requireInteraction,
      data: { url, type: kind }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "./index.html";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
