const cachePrefix = "lsite-plus-wordle-";
const cacheName = `${cachePrefix}1.5.3-2`;
const appShell = [
  "./index.html",
  "./index-v1.5.3.css",
  "./index-v1.5.3.js",
  "./global.css",
  "./manifest.json",
  "./img/logo_32x32.png",
  "./img/logo_192x192.png",
  "./img/logo_512x512.png",
];
const scope = self.registration.scope;
const indexURL = new URL("./index.html", scope).href;
const appShellURLs = new Set(appShell.map(path => new URL(path, scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(appShell)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)),
  )));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return await cache.match(indexURL) ?? Response.error();
    }));
    return;
  }

  if (appShellURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => {
      return await cache.match(request) ?? fetch(request);
    }));
  }
});
