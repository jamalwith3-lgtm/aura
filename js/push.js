/* Reminders: real push notifications with neutral text. The signing keys are made on this phone. */
var P = window.P = {installEvt:null};
P.ios = function(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
P.standalone = function(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
P.can = function(){ return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!(window.crypto && crypto.subtle); };
P.b64u = function(buf){ var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
P.repo = function(){ var m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i), seg = location.pathname.split('/').filter(Boolean)[0]; return m && seg ? {o:m[1], r:seg} : null; };
P.secretUrl = function(){ var r = P.repo(); return r ? 'https://github.com/' + r.o + '/' + r.r + '/settings/secrets/actions/new' : ''; };
P.enable = function(){
  return Notification.requestPermission().then(function(perm){
    if (perm !== 'granted') throw new Error('blocked');
    return Promise.all([navigator.serviceWorker.ready, crypto.subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign', 'verify'])]);
  }).then(function(r){
    return Promise.all([r[0], crypto.subtle.exportKey('raw', r[1].publicKey), crypto.subtle.exportKey('jwk', r[1].privateKey), r[0].pushManager.getSubscription()]);
  }).then(function(r){
    var reg = r[0], raw = r[1], jwk = r[2], old = r[3];
    return (old ? old.unsubscribe() : Promise.resolve()).then(function(){ return reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:new Uint8Array(raw)}); })
      .then(function(sub){ S.d.push = {pub:P.b64u(raw), priv:jwk.d, sub:sub.toJSON(), t:Date.now()}; S.save(); });
  });
};
P.code = function(){ var p = S.d.push; return p ? btoa(JSON.stringify({v:1, pub:p.pub, priv:p.priv, sub:p.sub})) : ''; };
P.preview = function(){ return navigator.serviceWorker.ready.then(function(reg){ return reg.showNotification('Aura', {body:'Daily check', icon:'icons/icon-192.png', badge:'icons/badge-72.png', tag:'aura-preview', data:{url:'./#/checkin'}}); }); };
P.off = function(){ return navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(s){ return s && s.unsubscribe(); }).catch(function(){}).then(function(){ S.d.push = null; S.save(); }); };
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); P.installEvt = e; if (S.d && UI.path() === 'today') { UI.keepY = true; UI.refresh(); } });
UI.route('reminders', function(){
  var on = !!S.d.push, perm = window.Notification ? Notification.permission : 'default', url = P.secretUrl(), body;
  var head = UI.top('Reminders', '#/today') + '<div class="stack-s"><h1>Reminders at 8 AM and 9 PM.</h1><p>They only say "Daily check" or "Evening review," so nobody can tell what they\'re for.</p></div>';
  if (!P.can() || (P.ios() && !P.standalone())) body = '<div class="card stack-s"><h3>' + (P.ios() ? 'Add Aura to your Home Screen first' : 'This browser can\'t do reminders') + '</h3><p class="small">' +
    (P.ios() ? 'On iPhone, reminders only work in the Home Screen app. Tap Share, then Add to Home Screen. Open Aura from there and come back here.' : 'Try Chrome on Android or Safari on iPhone, or use calendar reminders below.') + '</p></div>';
  else if (perm === 'denied') body = '<div class="card stack-s"><h3>Notifications are blocked</h3><p class="small">Allow notifications for Aura in your phone\'s settings, then come back here.</p></div>';
  else if (!on) body = '<button class="btn primary block lg" data-a="pushOn">' + UI.icon('bell') + ' Turn on reminders</button>';
  else body = '<div class="card stack"><span class="label">Last step · one time only</span><div class="steps-list stack">' +
    '<div><div class="grow stack-s"><b>Copy your setup code</b><div class="code-box">' + UI.esc(P.code().slice(0, 90)) + '…</div><button class="btn sm block" data-a="pushCopy">' + UI.icon('copy') + ' Copy code</button></div></div>' +
    '<div><div class="grow stack-s"><b>Save it on GitHub</b><p class="small">Name it <b>AURA_PUSH</b>, paste the code, then tap <b>Add secret</b>. Don\'t paste it anywhere else.</p>' + (url ? '<a class="btn sm block" href="' + url + '" target="_blank" rel="noopener noreferrer">Open GitHub</a>' : '') + '</div></div>' +
    '<div><div class="grow"><b>Done</b><p class="small">The next reminder comes at 8 AM or 9 PM.</p></div></div></div></div>' +
    '<div class="grid2"><button class="btn sm" data-a="pushTest">Preview one</button><button class="btn sm ghost" data-a="pushOff">Turn off</button></div>';
  return '<div class="stack">' + head + body +
    '<div class="card tight stack-s"><span class="label">Hide them on the lock screen</span><p class="small">iPhone: Settings &gt; Notifications &gt; Aura &gt; Show Previews &gt; When Unlocked. Android: Settings &gt; Notifications &gt; hide sensitive content.</p></div>' +
    '<div class="card tight row"><div class="grow small">Rather use your calendar?</div><button class="btn sm" data-a="icsGet">Add to calendar</button></div></div>';
});
UI.act('pushOn', function(el){ el.disabled = true; el.textContent = 'Setting up…';
  P.enable().then(function(){ UI.toast('Reminders on. One last step.'); UI.render(); }, function(e){ UI.toast(e && e.message === 'blocked' ? 'Notifications were blocked' : 'This browser couldn\'t set up reminders'); UI.render(); }); });
UI.act('pushCopy', function(){ UI.copy(P.code()); });
UI.act('pushTest', function(){ P.preview().then(function(){ UI.toast('Preview sent'); }, function(){ UI.toast('Couldn\'t show a preview'); }); });
UI.act('pushOff', function(){ P.off().then(function(){ UI.toast('Off. Delete the AURA_PUSH secret on GitHub too.'); UI.render(); }); });
UI.act('install', function(){ var e = P.installEvt; if (!e) return; e.prompt(); (e.userChoice || Promise.resolve()).then(function(){ P.installEvt = null; UI.keepY = true; UI.refresh(); }); });
