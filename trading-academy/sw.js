/* Offline cache for the static site. Videos, thumbnails and other sites always go to the network.
   Registered by js/app.js only when the site is served over http(s), never from file://. */
var CACHE = 'ta-2027-01-01a';
var CORE = ['./', 'index.html', 'css/app.css', 'css/sim.css', 'js/app.js', 'js/search.js', 'content/config.js', 'content/key_numbers.js', 'data/manifest.js', 'content/course_index.js', 'js/learn.js', 'css/learn.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
/* The public build (build_public.sh) writes precache.js: every page, script, style and shipped dataset, plus a content hash.
   With it the whole site works offline after the first visit (videos and thumbnails excepted). The dev copy has no list. */
try { importScripts('precache.js'); } catch (err) { /* no precache list: cache the core files, the rest on first use */ }
var PRE = self.PRECACHE || {};
if (PRE.version) CACHE = 'ta-' + PRE.version;
var FILES = CORE.concat(Array.isArray(PRE.files) ? PRE.files : []).filter(function (u, i, a) { return a.indexOf(u) === i; });
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (u) { return c.add(u).catch(function () { /* optional file */ }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('ta-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* Self-heal: another app on this origin can delete this cache (the Aura app at the site root deletes caches it doesn't own
   when it updates). On the next online page load, refill the whole offline copy in the background. */
function refill() {
  return caches.open(CACHE).then(function (c) {
    return c.match('index.html').then(function (h) {
      return h || Promise.all(FILES.map(function (u) { return c.add(u).catch(function () { /* optional file */ }); }));
    });
  });
}
/* Same-origin GET: answer from the cache at once, refresh the cache in the background (stale-while-revalidate). */
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') e.waitUntil(refill().catch(function () { /* offline: try again next time */ }));
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && res.ok && res.type === 'basic') c.put(r, res.clone()); return res; })
        .catch(function () { return hit || (r.mode === 'navigate' ? c.match('index.html') : null) || Response.error(); });
      return hit || net;
    });
  }));
});
