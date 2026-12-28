/// <reference lib="webworker" />

/**
 * Shodenza Service Worker
 *
 * Provides offline caching for the PWA shell and static assets.
 * Uses a cache-first strategy for static assets and network-first for API calls.
 */

const CACHE_NAME = "shodenza-v1";
const STATIC_ASSETS = [
  "/",
  "/manifest.json",
  "/verify",
  "/ai-quality",
  "/about",
  "/technology",
];

// Install event — pre-cache the app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

// Activate event — clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Fetch event — network-first for API, cache-first for assets
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Skip API routes — always go to network
  if (url.pathname.startsWith("/api/")) return;

  // Skip _next/data (server-side navigation payloads)
  if (url.pathname.startsWith("/_next/data/")) return;

  // For static assets and pages: try cache first, then network
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request)
        .then((response) => {
          // Only cache successful responses
          if (
            !response ||
            response.status !== 200 ||
            response.type !== "basic"
          ) {
            return response;
          }

          // Cache static assets (JS, CSS, images, fonts)
          const shouldCache =
            url.pathname.startsWith("/_next/static/") ||
            url.pathname.match(/\.(js|css|png|jpg|jpeg|svg|webp|avif|woff2?)$/);

          if (shouldCache) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }

          return response;
        })
        .catch(() => {
          // Offline fallback for navigation requests
          if (request.mode === "navigate") {
            return (
              caches.match("/") || new Response("Offline", { status: 503 })
            );
          }
          return new Response("Offline", { status: 503 });
        });
    }),
  );
});
