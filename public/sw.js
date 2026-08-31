const CACHE = "ifa-para-la-vida-pwa-v6";
const CORE = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/favicon-64.png",
  "/ifa-para-la-vida-logo-colibri-hombro.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/iwori-abogbe.png",
  "/oyeku-bika-lomi.png",
  "/enrique-orozco.jpeg",
  "/curriculum-enrique-orozco.jpeg",
  "/articles/consejo-mayores-yoruba.webp",
  "/books/voces-sagradas.jpg",
  "/books/secretos-de-osun.jpg",
  "/books/256-refranes-tomo-i.jpg",
  "/books/256-refranes-tomo-ii.jpg",
  "/books/ogboni-huellas-historia.jpg",
  "/books/psicohermeneutica-ifa.jpg",
];

const PRIVATE_PATHS = [
  "/api/",
  "/admin/",
  "/biblioteca-premium",
  "/rezos-y-cantos",
  "/leer/",
  "/signin-with-chatgpt",
  "/signout-with-chatgpt",
  "/callback",
];

function isPrivatePath(pathname) {
  return PRIVATE_PATHS.some((path) => pathname.startsWith(path));
}

function isCacheable(response) {
  return response && response.ok && (response.type === "basic" || response.type === "default");
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.allSettled(CORE.map((path) => cache.add(path))),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || isPrivatePath(url.pathname)) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (isCacheable(response)) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)));
          }
          return response;
        })
        .catch(async () => (await caches.match(event.request)) || caches.match("/offline.html")),
    );
    return;
  }

  const staticAsset = ["style", "script", "image", "font", "manifest"].includes(event.request.destination);
  if (!staticAsset) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const refreshed = fetch(event.request)
        .then((response) => {
          if (isCacheable(response)) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)));
          }
          return response;
        })
        .catch(() => cached || new Response("Recurso no disponible sin conexión", {
          status: 504,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }));

      return cached || refreshed;
    }),
  );
});
