// Lets lsite plus install as an app. Always asks the network first, so updates show up right away;
// the saved copy of the main pages is only used when the network is down.
var CACHE = 'lsite-plus-v1';
var SHELL = ['./', 'index.html', 'menu.css', 'menu.js', 'games.js', 'cloak.js', 'popups.js', 'popup.js', 'links.html', 'links.js', 'about.html', 'images/logo.svg', 'images/app/icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // games, proxies and other sites go straight to the network
  var file = u.pathname.split('/').pop() || 'index.html';
  var keep = SHELL.indexOf(file) >= 0;
  e.respondWith(fetch(r).then(function (res) {
    if (keep && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()); }); }));
});
