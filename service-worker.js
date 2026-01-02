const CACHE_NAME = "nautic-cache-v10";

// Explicit list of required app shell files
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",

  // Icons
  "./icons/icon-192.png",
  "./icons/icon-512.png",

  // Core JS
  "./js/utils.js",
  "./js/view_mainmenu.js",

  // Tools
  "./js/view_360calc.js",
  "./js/view_coursecalc.js",
  "./js/view_timecalc.js",
  "./js/view_dst.js",
  "./js/view_rule3.js",
  "./js/view_timeinterpolation.js",
  "./js/view_tideinterpolation.js",
  "./js/view_tidalladder.js",
  "./js/view_streamrate.js",
  "./js/view_rule12.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ALWAYS return cached app shell instantly.
// If fetch fails → return cached version.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Always serve the cached index offline (prevents "full page visible" bug)
  if (url.pathname === "/" || url.pathname.endsWith("index.html")) {
    event.respondWith(
      caches.match("./index.html").then((cached) => cached || fetch(req))
    );
    return;
  }

  // Serve CSS/JS from cache instantly to avoid "unstyled app" startup
  if (req.destination === "script" || req.destination === "style") {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
    return;
  }

  // Other GET requests → cache-first
  if (req.method === "GET") {
    event.respondWith(
      caches.match(req).then((cached) => {
        return (
          cached ||
          fetch(req).then((resp) => {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
            return resp;
          })
        );
      })
    );
  }
});
