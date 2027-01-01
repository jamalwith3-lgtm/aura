/* Offline support: serve from cache, refresh the cache in the background. Same-origin GET only. Also shows reminders. */
var CACHE = 'aura-v10';
var FILES = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/badge-72.png',
  'js/data.js', 'js/research.js', 'js/store.js', 'js/ui.js', 'js/rewards.js', 'js/today.js', 'js/sos.js', 'js/game.js', 'js/calm.js', 'js/social.js', 'js/unlearn.js', 'js/attach.js', 'js/wins.js', 'js/askdata.js', 'js/ask.js', 'js/progress.js', 'js/reset.js', 'js/modes.js', 'js/extras.js', 'js/push.js', 'js/app.js'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES.map(function(f){ return new Request(f, {cache:'reload'}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  var req = e.request, u = new URL(req.url); if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  var rel = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (rel.indexOf('/') > -1 && !/^(js|icons)\//.test(rel)) return; /* other apps in subfolders (e.g. trading-academy/) handle their own requests */
  /* Network first so updates show right away; cache when offline or the network is slow (2.5 s). */
  var nreq = req.mode === 'navigate' ? new Request(req.url, {cache:'no-cache', credentials:'same-origin'}) : new Request(req, {cache:'no-cache'});
  e.respondWith(caches.open(CACHE).then(function(c){
    var hit = function(){ return c.match(req, {ignoreSearch:true}).then(function(h){ return h || (req.mode === 'navigate' ? c.match('index.html') : undefined); }); };
    var net = fetch(nreq).then(function(res){ if (res && res.ok) c.put(req, res.clone()); return res; });
    var slow = new Promise(function(r){ setTimeout(r, 2500); }).then(hit);
    return Promise.race([net, slow]).then(function(res){ return res || net; }).catch(function(){ return hit().then(function(h){ return h || Response.error(); }); });
  }));
});
/* Reminder text is always neutral. Tapping opens the right screen. */
self.addEventListener('push', function(e){
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Aura', {body:d.body || 'Daily check', icon:'icons/icon-192.png', badge:'icons/badge-72.png', tag:d.tag || 'aura', data:{url:d.url || './#/checkin'}}));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close(); var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    var sc = self.registration.scope;
    for (var i = 0; i < list.length; i++) { var c = list[i], base = c.url.split('#')[0].split('?')[0]; if ((base === sc || base === sc + 'index.html') && 'focus' in c) { if (c.navigate) c.navigate(url).catch(function(){}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
