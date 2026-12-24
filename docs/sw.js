/* Gipfelquiz service worker: the app opens fast and also works without internet on the TV.
   Pages: network first (so updates arrive), falling back to the cache after a short wait.
   Pictures, fonts, icons: cache first (their file names change with their content). */
const CACHE = "gipfelquiz-6f18ffebfb61";
const CORE = ["./", "index.html", "manifest.webmanifest", "fonts/fonts.css", "fonts/bricolage-grotesque-latin-ext.woff2", "fonts/bricolage-grotesque-latin.woff2", "fonts/lexend-latin-ext.woff2", "fonts/lexend-latin.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("gipfelquiz-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function fromCache(req) { return caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")); }
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isPage = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
  if (isPage) {
    e.respondWith(new Promise((resolve) => {
      let done = false;
      const fallback = setTimeout(() => { fromCache(req).then((hit) => { if (hit && !done) { done = true; resolve(hit); } }); }, 4000);
      fetch(req).then((res) => {
        clearTimeout(fallback);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("index.html", copy)); }
        if (!done) { done = true; resolve(res); }
      }).catch(() => {
        clearTimeout(fallback);
        fromCache(req).then((hit) => { if (!done) { done = true; resolve(hit || Response.error()); } });
      });
    }));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && (url.pathname.includes("/img/") || url.pathname.includes("/fonts/") || url.pathname.includes("/icons/"))) {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  })));
});
