/**
 * Hadibill.com & Hadibil.com — Offline-First Service Worker (REF-13 PWA)
 * Ecosystem: AtlasVerse Digitalia Group Ltd / SSICORE / CLOUDAEFRE
 */

const CACHE_NAME = "hadibill-alliance-cache-v13";

const CORE_ASSETS = [
  "/",
  "/index.html",
  "/hadibil.html",
  "/esnaf-dogrulama.html",
  "/mahalle-ittifaki-dijital.html",
  "/mahalle-ittifaki-brosur-a4.html",
  "/admin-dashboard.html",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  if (request.url.includes("supabase.co") || request.url.includes("qrserver.com")) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(request).then((cachedResponse) => {
          return cachedResponse || caches.match("/index.html");
        });
      })
  );
});