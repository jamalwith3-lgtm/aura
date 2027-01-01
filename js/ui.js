/* UI core: icons, router, delegated actions, sheets, sound, haptics. */
var UI = window.UI = {routes:[], acts:{}, timers:[], flow:{}, unlocked:false};
var IC = {
  today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  calm:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  social:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  unlearn:'<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22M17.5 15H9"/>',
  reset:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  wave:'<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h10"/>', back:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>', check:'<path d="M20 6 9 17l-5-5"/>', moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  battery:'<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 11v2M6 10v4"/>',
  book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  life:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  rot:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>', drop:'<path d="M12 3v13M6 10l6 6 6-6M5 21h14"/>',
  del:'<path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6M12 9l6 6"/>',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  cup:'<path d="M5.1 4.1A1 1 0 0 1 6.1 3h11.8a1 1 0 0 1 1 1.1l-1.7 16.1a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8z"/><path d="M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/>'
};
UI.icon = function(n){ return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };
UI.esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
UI.name = function(){ return UI.esc(S.d.name || 'Bro'); };
UI.toast = function(msg){ var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 2700); };
UI.vibe = function(p){ try { var ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
UI.reduced = function(){ return S.d.settings.reduced || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
UI.ctx = function(){ if (!S.d.settings.sound) return null; var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  if (!UI.ac) UI.ac = new C(); if (UI.ac.state === 'suspended') UI.ac.resume(); return UI.ac; };
UI.chime = function(big){ var c = UI.ctx(); if (!c) return; var t = c.currentTime;
  [523.25, 659.25, big ? 783.99 : 0].forEach(function(f, i){ if (!f) return; var o = c.createOscillator(), g = c.createGain(), s = t + i * 0.09;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.1, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 1.4); o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + 1.5); }); };
UI.noise = function(on){
  if (UI.nz) { try { UI.nz.stop(); } catch (e) {} UI.nz = null; } if (!on) return; var c = UI.ctx(); if (!c) return;
  var len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), last = 0;
  for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  var src = c.createBufferSource(), g = c.createGain(); src.buffer = buf; src.loop = true; g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 2); src.connect(g); g.connect(c.destination); src.start(); UI.nz = src;
};
/* Timers are cleared on every screen change so nothing keeps running in the background. */
UI.every = function(fn, ms){ var id = setInterval(fn, ms); UI.timers.push(function(){ clearInterval(id); }); return id; };
UI.after = function(fn, ms){ var id = setTimeout(fn, ms); UI.timers.push(function(){ clearTimeout(id); }); return id; };
UI.loop = function(fn){ var on = true, f = function(ts){ if (!on) return; fn(ts); requestAnimationFrame(f); }; requestAnimationFrame(f); UI.timers.push(function(){ on = false; }); };
/* Keep the screen on during timers. Released when the screen changes. */
UI.awake = function(){ if (!('wakeLock' in navigator)) return; var lock = null, on = true;
  navigator.wakeLock.request('screen').then(function(l){ if (on) lock = l; else l.release().catch(function(){}); }).catch(function(){});
  UI.timers.push(function(){ on = false; if (lock) lock.release().catch(function(){}); lock = null; }); };
UI.clearTimers = function(){ UI.timers.forEach(function(f){ f(); }); UI.timers = []; UI.noise(false); };
UI.route = function(pattern, fn){ UI.routes.push({p:pattern.split('/'), fn:fn}); };
UI.act = function(name, fn){ UI.acts[name] = fn; };
UI.match = function(parts){
  for (var i = 0; i < UI.routes.length; i++) { var r = UI.routes[i], prm = {}, ok = r.p.length === parts.length;
    for (var j = 0; ok && j < r.p.length; j++) { if (r.p[j][0] === ':') prm[r.p[j].slice(1)] = decodeURIComponent(parts[j]); else if (r.p[j] !== parts[j]) ok = false; }
    if (ok) return {fn:r.fn, prm:prm}; }
  return null;
};
UI.path = function(){ return location.hash.replace(/^#\/?/, '') || 'today'; };
UI.go = function(h){ if (location.hash === h) UI.render(); else location.hash = h; };
UI.themeFor = {today:'today', calm:'calm', social:'social', unlearn:'unlearn', reset:'reset', sos:'reset', game:'reset', review:'unlearn', why:'today', wrapped:'today', settings:'today', heavy:'night', minimum:'calm', letter:'calm', night:'night'};
UI.tabs = [['today','Today'],['calm','Calm'],['social','Social'],['unlearn','Unlearn'],['reset','Reset']];
UI.render = function(){
  UI.clearTimers(); UI.closeSheet();
  var path = UI.path(), parts = path.split('/'), gate = UI.gate && UI.gate(parts);
  if (gate) parts = gate.split('/');
  var m = UI.match(parts) || UI.match(['today']), out = m.fn(m.prm) || '';
  if (typeof out === 'string') out = {html:out};
  var low = S.isLow(), theme = out.theme || (low && ['today','minimum','sos','game'].indexOf(parts[0]) > -1 ? 'low' : UI.themeFor[parts[0]] || 'today');
  document.body.dataset.theme = theme; document.body.classList.toggle('reduced', !!S.d.settings.reduced);
  var showNav = out.nav !== false && !low, showSos = out.sos !== false, tab = parts[0];
  var sosBtn = showSos ? '<button class="sos' + (showNav ? '' : ' solo') + '" data-go="#/sos" aria-label="SOS: ride out an urge">' + UI.icon('wave') + '</button>' : '';
  var nav = showNav ? '<nav class="nav" aria-label="Main">' + UI.tabs.map(function(t){ return '<a href="#/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + UI.icon(t[0]) + t[1] + '</a>'; }).join('') + sosBtn + '</nav>' : '';
  var sos = showNav ? '' : sosBtn;
  var app = document.getElementById('app'); app.className = showNav ? '' : 'bare';
  /* Native-style motion: slide in going deeper, slide back going up, fade between tabs, stay still on same-screen updates. */
  var key = parts.join('/'), last = UI.lastKey || '', anim = UI.nextAnim;
  var depth = function(k){ var p = k.split('/'); return p.length + (UI.tabs.some(function(t){ return t[0] === p[0]; }) ? 0 : 1); };
  if (!anim) { var d0 = depth(last), d1 = depth(key); anim = key === last ? 'still' : !last ? 'fade' : d1 > d0 ? 'push' : d1 < d0 ? 'back' : 'fade'; }
  UI.nextAnim = null; UI.lastKey = key;
  app.innerHTML = (out.bg || '') + '<div class="screen ' + anim + (out.cls ? ' ' + out.cls : '') + '">' + out.html + '</div>' + nav + sos;
  if (!out.keepScroll) window.scrollTo(0, 0);
  if (out.mount) out.mount(app);
  if (UI.fx) UI.fx(app);
};
UI.refresh = function(){ var y = window.scrollY; UI.render(); if (UI.keepY) window.scrollTo(0, y); UI.keepY = false; };
UI.step = function(patch){ Object.assign(UI.flow, patch); UI.nextAnim = 'push'; UI.render(); };
UI.top = function(title, back, extra){ return '<div class="top"><button class="icon-btn" data-a="back" data-to="' + (back || '#/today') + '" aria-label="Back">' + UI.icon('back') + '</button><div class="grow center"><span class="label">' + title + '</span></div>' + (extra || '<span style="width:44px"></span>') + '</div>'; };
UI.evTag = function(e){ var c = {strong:'ev-strong', some:'ev-some', philo:'ev-philo', street:'ev-street', data:'ev-some', concept:'ev-philo'}[e] || ''; return '<span class="tag ' + c + '">' + R.evName[e] + '</span>'; };
UI.why = function(ids, label){ return '<button class="why" data-a="why" data-ids="' + ids.join(',') + '">' + UI.icon('book') + (label || 'Why it works') + '</button>'; };
UI.xpTag = function(k){ return '<span class="xp">+' + D.xp[k] + ' XP</span>'; };
UI.sheet = function(html){ var o = document.getElementById('overlay'); o.innerHTML = '<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>'; };
UI.closeSheet = function(){ var o = document.getElementById('overlay'); if (o) o.innerHTML = ''; };
UI.card = function(c){ return '<div class="card tight stack-s"><div class="row between wrap"><h3>' + UI.esc(c.t) + '</h3>' + UI.evTag(c.e) + '</div><p class="small">' + UI.esc(c.b) + '</p><a class="small" href="' + R.url(c) + '" target="_blank" rel="noopener noreferrer">' + UI.esc(c.c) + ' ↗</a></div>'; };
UI.copy = function(text){ var done = function(){ UI.toast('Copied'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function(){ UI.copyOld(text); done(); }); else { UI.copyOld(text); done(); } };
UI.copyOld = function(text){ var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); };
UI.download = function(name, text, type){ var a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], {type:type || 'application/octet-stream'}));
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1500); };
UI.val = function(id){ var el = document.getElementById(id); return el ? el.value.trim() : ''; };
UI.burstOrb = function(c1, c2, size){ return '<div class="orb-wrap" style="width:' + (size || '132px') + '"><canvas class="burst" data-c="' + c1 + ',' + c2 + ',#FDE68A,#ffffff" aria-hidden="true"></canvas><div class="orb pop-in" style="--o1:' + c1 + ';--o2:' + c2 + ';--bright:1"></div></div>'; };
UI.done = function(o){ /* Shared finish screen: celebrates, then sends him back to real life. */
  var r = o.xp ? S.recent() : null, c1 = o.c1 || '#5EEAD4', c2 = o.c2 || '#6366F1';
  return '<div class="full center stack-l">' + (o.xp ? UI.burstOrb(c1, c2) : '<div class="orb-wrap" style="width:132px"><div class="orb" style="--o1:' + c1 + ';--o2:' + c2 + ';--bright:1"></div></div>') +
    '<h1>' + o.t + '</h1>' + (o.s ? '<p>' + o.s + '</p>' : '') + (r ? RW.block(r) : o.xp ? '<div><span class="xp" style="font-size:15px">+' + o.xp + ' XP</span></div>' : '') +
    (o.extra || '') + '<div class="stack-s"><a class="btn primary block lg" href="' + (o.to || '#/today') + '">' + (o.btn || 'Back to real life') + '</a></div></div>'; };
/* Inputs marked data-f are copied into UI.flow before any re-render, so typing never gets lost. */
UI.capture = function(){ document.querySelectorAll('[data-f]').forEach(function(i){ UI.flow[i.dataset.f] = i.type === 'checkbox' ? i.checked : i.value; }); };
UI.needs = function(){ document.querySelectorAll('[data-need]').forEach(function(b){ b.disabled = !UI.flow[b.dataset.need]; }); };
UI.chips = function(key, list, labels){ return '<div class="chips">' + list.map(function(v, i){ return '<button class="chip' + (UI.flow[key] === v ? ' on' : '') + '" data-a="pick" data-k="' + key + '" data-v="' + UI.esc(v) + '">' + UI.esc(labels ? labels[i] : v) + '</button>'; }).join('') + '</div>'; };
document.addEventListener('click', function(e){
  var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); UI.capture(); UI.go(g.dataset.go); return; }
  var el = e.target.closest('[data-a]'); if (!el) return;
  var fn = UI.acts[el.dataset.a]; if (fn) { e.preventDefault(); fn(el, e); }
});
UI.act('back', function(el){ UI.go(el.dataset.to || '#/today'); });
UI.act('closeSheet', function(){ UI.closeSheet(); });
UI.act('pick', function(el){
  UI.flow[el.dataset.k] = el.dataset.v;
  el.parentNode.querySelectorAll('.chip').forEach(function(c){ c.classList.toggle('on', c === el); c.setAttribute('aria-pressed', c === el); });
  UI.needs(); if (UI.flow.onPick) UI.flow.onPick(el.dataset.k, el.dataset.v);
});
UI.act('why', function(el){
  var cards = el.dataset.ids.split(',').map(function(id){ return R.byId[id]; }).filter(Boolean);
  UI.sheet('<div class="stack"><span class="label">Why it works</span>' + cards.map(UI.card).join('') + '<a class="btn ghost block" href="#/why">Full research library</a></div>');
});
UI.act('copy', function(el){ UI.copy(el.dataset.text); });
UI.act('menu', function(){
  var items = [['#/progress','radar','Progress','Everything you track, in one place'], ['#/ask','spark','Ask Aura','Questions, answered privately'], ['#/profile','user','Profile','Stats, badges, everything'], ['#/review','moon','The Evening Review','9:00 PM'], ['#/low/on','battery','Low Battery Mode','Dead day? Shrink everything to 60 seconds'],
    ['#/night','moon','4 AM Mode','Late-night screen'], ['#/letter','pen','Cold-State Letter','A message from calm you'], ['#/reminders','bell','Reminders','8 AM and 9 PM, discreet'],
    ['#/badges','spark','Badges','What you\'ve earned'], ['#/why','book','Why It Works','The research library'], ['#/wrapped','spark','Aura Wrapped','Your month in slides'],
    ['#/heavy','life','If It Gets Heavy',''], ['#/settings','sliders','Settings','Name, PIN, backup']];
  UI.sheet('<div>' + items.map(function(i){ return '<a class="item" href="' + i[0] + '" style="color:inherit;text-decoration:none">' + UI.icon(i[1]) + '<div class="t"><b>' + i[2] + '</b>' + (i[3] ? '<span>' + i[3] + '</span>' : '') + '</div><span class="chev">' + UI.icon('right') + '</span></a>'; }).join('') + '</div>');
});
document.addEventListener('input', function(e){ var o = e.target.dataset && e.target.dataset.out; if (o) { var el = document.getElementById(o); if (el) el.textContent = e.target.value; } });
