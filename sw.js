// The service worker does two jobs:
//  1. Runs the Browse proxy (Scramjet, from github.com/MercuryWorkshop/scramjet) inside the visitor's own
//     browser. Pages are fetched through ScrollHub's server, so the proxy never uses lsite plus's Render.
//  2. Lets lsite plus install as an app. It always asks the network first, so updates show up right away;
//     the saved copy of the main pages is only used when the network is down.
importScripts('scram/scramjet.all.js');
var ScramjetServiceWorker = $scramjetLoadWorker().ScramjetServiceWorker;
// Made the first time a Browse page needs it. (Scramjet reads its saved settings as soon as it's made,
// and reading them before the Browse page has set them up leaves them empty and broken.)
var scramjet = null;

var CACHE = 'lsite-plus-v4';
var SHELL = ['./', 'index.html', 'menu.css', 'menu.js', 'games.js', 'cloak.js', 'popups.js', 'popup.js', 'links.html', 'links.js', 'about.html', 'images/logo.svg', 'images/app/icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /^lsite-plus-v\d+$/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});

function shell(r) {
  var u = new URL(r.url);
  var file = u.pathname.split('/').pop() || 'index.html';
  var keep = SHELL.indexOf(file) >= 0;
  return fetch(r).then(function (res) {
    if (keep && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()); }); });
}

self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (u.origin !== location.origin) return; // games and other sites go straight to the network
  // Only Browse pages go to Scramjet. (Touching its saved settings any earlier would create them
  // empty and break it, so it waits until the Browse page has set it up.)
  var scope = new URL(self.registration.scope).pathname;
  var mine = u.pathname.indexOf(scope + 'scramjet/') === 0 || u.pathname === scope + 'scram/scramjet.wasm.wasm';
  if (!mine) { if (r.method === 'GET') e.respondWith(shell(r)); return; }
  e.respondWith((async function () {
    try {
      if (!scramjet) scramjet = new ScramjetServiceWorker();
      await scramjet.loadConfig();
      if (scramjet.config && scramjet.route(e)) return await scramjet.fetch(e); // a page opened through Browse
    } catch (err) {}
    if (r.method !== 'GET') return fetch(r);
    return shell(r);
  })());
});
