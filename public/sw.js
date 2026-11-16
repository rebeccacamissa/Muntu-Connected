/* Muntu Connected service worker
 * - Network-first for page navigations with a cached fallback (offline reading
 *   of the directory, outreach board and transport guide).
 * - Stale-while-revalidate for Next.js static assets.
 * - Low Data Mode: image requests are answered with a tiny inline SVG
 *   placeholder instead of hitting the network.
 */
const CACHE = "muntu-core-v1";
const CORE = ["/", "/directory", "/outreach", "/transport"];
let lowData = false;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "low-data") lowData = Boolean(e.data.value);
});

const PLACEHOLDER =
  '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3" viewBox="0 0 4 3"><rect width="4" height="3" fill="#ddd0bc"/></svg>';

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && req.destination !== "image") return;

  if (req.destination === "image" && lowData) {
    e.respondWith(new Response(PLACEHOLDER, { headers: { "Content-Type": "image/svg+xml" } }));
    return;
  }

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !url.pathname.startsWith("/dashboard") && !url.pathname.startsWith("/auth")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/directory"))),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(
      caches.open(CACHE).then((c) =>
        c.match(req).then((hit) => {
          const net = fetch(req).then((res) => {
            if (res.ok) c.put(req, res.clone());
            return res;
          });
          return hit || net;
        }),
      ),
    );
  }
});
