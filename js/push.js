/* Reminders: real push notifications with neutral text. The signing keys are made on this phone. */
var P = window.P = {installEvt:null};
P.ios = function(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
P.standalone = function(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
P.can = function(){ return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!(window.crypto && crypto.subtle); };
P.b64u = function(buf){ var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
P.repo = function(){ var m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i), seg = location.pathname.split('/').filter(Boolean)[0]; return m && seg ? {o:m[1], r:seg} : null; };
P.secretUrl = function(){ var r = P.repo(); return r ? 'https://github.com/' + r.o + '/' + r.r + '/settings/secrets/actions/new' : ''; };
P.keys = null;
P.prep = function(){ if (P.keys || !P.can()) return; crypto.subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign', 'verify'])
  .then(function(k){ return Promise.all([crypto.subtle.exportKey('raw', k.publicKey), crypto.subtle.exportKey('jwk', k.privateKey)]); })
  .then(function(r){ P.keys = {raw:r[0], d:r[1].d}; }).catch(function(){}); };
P.enable = function(){
  return Notification.requestPermission().then(function(perm){
    if (perm !== 'granted') throw new Error('blocked');
    var keys = P.keys ? Promise.resolve(P.keys) : crypto.subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign', 'verify'])
      .then(function(k){ return Promise.all([crypto.subtle.exportKey('raw', k.publicKey), crypto.subtle.exportKey('jwk', k.privateKey)]); }).then(function(r){ return {raw:r[0], d:r[1].d}; });
    return Promise.all([navigator.serviceWorker.ready, keys]);
  }).then(function(r){ var reg = r[0], k = r[1];
    return reg.pushManager.getSubscription().then(function(old){ return old ? old.unsubscribe() : null; })
      .then(function(){ return reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:new Uint8Array(k.raw)}); })
      .then(function(sub){ S.d.push = {pub:P.b64u(k.raw), priv:k.d, sub:sub.toJSON(), t:Date.now()}; P.keys = null; S.save(); });
  });
};
P.code = function(){ var p = S.d.push; return p ? btoa(JSON.stringify({v:1, pub:p.pub, priv:p.priv, sub:p.sub})) : ''; };
P.preview = function(){ return navigator.serviceWorker.ready.then(function(reg){ return reg.showNotification('Aura', {body:'Daily check', icon:'icons/icon-192.png', badge:'icons/badge-72.png', tag:'aura-preview', data:{url:'./#/checkin'}}); }); };
P.off = function(){ return navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(s){ return s && s.unsubscribe(); }).catch(function(){}).then(function(){ S.d.push = null; S.save(); }); };
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); P.installEvt = e; if (S.d && UI.path() === 'today') { UI.keepY = true; UI.refresh(); } });
P.status = function(){ var p = S.d.push; return !p ? 'off' : p.stale ? 'stale' : p.saved ? 'on' : 'half'; };
P.health = function(){ /* Spots a subscription the phone dropped, so reminders don't fail silently. */
  if (!S.d.push || !P.can()) return;
  navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(sub){
    var bad = !sub || sub.endpoint !== S.d.push.sub.endpoint;
    if (bad !== !!S.d.push.stale) { S.d.push.stale = bad; S.save(); var pa = UI.path(); if (pa === 'today' || pa === 'reminders') { UI.keepY = true; UI.refresh(); } }
  }).catch(function(){});
};
P.mock = function(when, text){ return '<div class="notif"><span class="notif-ic"></span><div class="grow"><div class="row between"><b>Aura</b><span class="small faint">' + when + '</span></div><div class="small" style="color:var(--fg)">' + text + '</div></div></div>'; };
P.runUrl = function(){ var r = P.repo(); return r ? 'https://github.com/' + r.o + '/' + r.r + '/actions/workflows/reminders.yml' : ''; };
UI.route('reminders', function(){
  var st = P.status(), perm = window.Notification ? Notification.permission : 'default', url = P.secretUrl(), body;
  var chip = {off:['Off', 'var(--faint)'], half:['1 step left', '#FBBF24'], on:['On', '#5EEAD4'], stale:['Needs a refresh', '#FB923C']}[st];
  var head = UI.top('Reminders', '#/today', '<span class="tag" style="color:' + chip[1] + ';border-color:' + chip[1] + '">' + chip[0] + '</span>') +
    '<div class="stack-s">' + P.mock('8:00 AM', 'Daily check') + P.mock('9:00 PM', 'Evening review') + '<p class="small faint center">That\'s all they ever say. Tapping one opens the right screen.</p></div>';
  if (!P.can() || (P.ios() && !P.standalone())) body = '<div class="card stack-s"><h3>' + (P.ios() ? 'Add Aura to your Home Screen first' : 'This browser can\'t do reminders') + '</h3><p class="small">' +
    (P.ios() ? 'On iPhone, reminders only work in the Home Screen app. In Safari tap •••, then Share, then Add to Home Screen, and keep Open as Web App on. Open Aura from that icon and come back here.' : 'Try Chrome on Android or Safari on iPhone, or use calendar reminders below.') + '</p></div>';
  else if (perm === 'denied') body = '<div class="card stack-s"><h3>Notifications are blocked</h3><p class="small">Allow notifications for Aura in your phone\'s settings, then come back here.</p></div>';
  else if (st === 'off' || st === 'stale') body = (st === 'stale' ? '<div class="card tight small" style="border-color:rgba(251,146,60,.45)">Your phone dropped the old connection. Turn reminders on again, then replace the AURA_PUSH secret on GitHub with the new code.</div>' : '') +
    '<button class="btn primary block lg" data-a="pushOn">' + UI.icon('bell') + (st === 'stale' ? ' Turn on again' : ' Turn on reminders') + '</button>';
  else body = '<div class="card stack"><div class="steps-list stack">' +
    '<div><div class="grow stack-s"><b>Copy your setup code</b><button class="btn sm block" data-a="pushCopy">' + UI.icon('copy') + ' Copy code</button></div></div>' +
    '<div><div class="grow stack-s"><b>Save it on GitHub as AURA_PUSH</b><p class="small">Paste it as the secret, tap <b>Add secret</b>. ' + (S.d.push.saved ? 'Already saved? Update it.' : 'Don\'t paste it anywhere else.') + '</p>' + (url ? '<a class="btn sm block" href="' + url + '" target="_blank" rel="noopener noreferrer">Open GitHub</a>' : '') + '</div></div>' +
    '<div><div class="grow stack-s"><b>Send yourself a test</b><p class="small">On GitHub tap <b>Run workflow</b>. It should buzz within a minute.</p>' + (P.runUrl() ? '<a class="btn sm block" href="' + P.runUrl() + '" target="_blank" rel="noopener noreferrer">Open Run page</a>' : '') + '</div></div></div>' +
    (st === 'half' ? '<button class="btn primary block" data-a="pushSaved">' + UI.icon('check') + ' It buzzed. I\'m set</button>' : '<p class="small center" style="color:#5EEAD4">You\'re set. Next one at ' + (S.hour() < 8 || S.hour() >= 21 ? '8:00 AM' : '9:00 PM') + '.</p>') + '</div>' +
    '<div class="grid2"><button class="btn sm" data-a="pushTest">Preview on this phone</button><button class="btn sm ghost" data-a="pushOff">Turn off</button></div>';
  return {html:'<div class="stack">' + head + body +
    '<div class="card tight stack-s"><span class="label">Hide even that on the lock screen</span><p class="small">iPhone: Settings &gt; Notifications &gt; Aura &gt; Show Previews &gt; When Unlocked. Android: Settings &gt; Notifications &gt; hide sensitive content.</p></div>' +
    '<div class="card tight row"><div class="grow small">Rather use your calendar?</div><button class="btn sm" data-a="icsGet">Add to calendar</button></div></div>', mount:function(){ P.health(); P.prep(); }};
});
UI.act('pushSaved', function(){ S.d.push.saved = Date.now(); S.save(); UI.chime(true); UI.toast('Reminders on'); UI.render(); });
UI.act('pushOn', function(el){ el.disabled = true; el.textContent = 'Setting up…';
  P.enable().then(function(){ UI.toast('Reminders on. One last step.'); UI.render(); }, function(e){ UI.toast(e && e.message === 'blocked' ? 'Notifications were blocked' : 'This browser couldn\'t set up reminders'); UI.render(); }); });
UI.act('pushCopy', function(){ UI.copy(P.code()); });
UI.act('pushTest', function(){ P.preview().then(function(){ UI.toast('Preview sent'); }, function(){ UI.toast('Couldn\'t show a preview'); }); });
UI.act('pushOff', function(){ P.off().then(function(){ UI.toast('Off. Delete the AURA_PUSH secret on GitHub too.'); UI.render(); }); });
UI.act('install', function(){ var e = P.installEvt; if (!e) return; e.prompt(); (e.userChoice || Promise.resolve()).then(function(){ P.installEvt = null; UI.keepY = true; UI.refresh(); }); });
