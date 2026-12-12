/* The build prepends the exact public paths and version. Never cache arbitrary requests. */
const prefix = "monuments-tour-";
const current = prefix + atlas.version;
const allowed = new Set(atlas.paths);

self.addEventListener("install", event => {
  event.waitUntil(installTour());
});

async function installTour() {
  const cache = await caches.open(current);
  const requests = atlas.paths.map(path => new Request(path, { credentials: "omit", cache: "reload" }));
  await cache.addAll(requests);
  await self.skipWaiting();
}

self.addEventListener("activate", event => {
  event.waitUntil(activateTour());
});

async function activateTour() {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current).map(key => caches.delete(key)));
  await self.clients.claim();
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !allowed.has(url.pathname)) return;
  if (url.pathname === "/" && request.mode !== "navigate") return;
  if (url.pathname !== "/" && url.search && !url.pathname.startsWith("/_next/static/")) return;
  event.respondWith(serve(request, url.pathname));
});

async function serve(request, path) {
  const cache = await caches.open(current);
  if (path.startsWith("/_next/static/")) return (await cache.match(path)) || fetch(request);
  try {
    const response = await fetch(request);
    if (path.startsWith("/world/") && response.ok && !response.redirected) {
      await cache.put(path, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const saved = await cache.match(path);
    if (saved) return saved;
    throw error;
  }
}
