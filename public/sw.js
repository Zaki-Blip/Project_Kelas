/* global self, caches, fetch, Response, URL */

const CACHE_NAME = "karyakelas-static-v2";
const ICON_VERSION = "2";
const STATIC_ASSETS = [
  "/offline.html",
  "/icon.svg?v=2",
  `/icons/icon-192.png?v=${ICON_VERSION}`,
  `/icons/icon-512.png?v=${ICON_VERSION}`,
  `/icons/icon-maskable-192.png?v=${ICON_VERSION}`,
  `/icons/icon-maskable-512.png?v=${ICON_VERSION}`,
  `/icons/apple-touch-icon.png?v=${ICON_VERSION}`,
  `/icons/icon-32.png?v=${ICON_VERSION}`,
  `/favicon.ico?v=${ICON_VERSION}`,
];

const MEDIA_PATH = /\.(?:mp4|webm|m4v|mov|mp3|m4a|wav|ogg)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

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

async function cacheFirst(request) {
  const cached = await caches.match(request);

  if (cached) {
    return cached;
  }

  const response = await fetch(request);

  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }

  return response;
}

async function navigationWithOfflineFallback(request) {
  try {
    return await fetch(request);
  } catch {
    const offline = await caches.match("/offline.html");

    return (
      offline ||
      new Response("Offline", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

function isMediaRequest(request, url) {
  return (
    request.destination === "video" ||
    request.destination === "audio" ||
    MEDIA_PATH.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  // Video/audio range requests must always go to the network. Caching a
  // partial 206 response would break seeking and waste storage.
  if (request.headers.has("range") || isMediaRequest(request, url)) {
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/seed/") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/favicon.ico";

  if (isStaticAsset) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(navigationWithOfflineFallback(request));
  }
});
