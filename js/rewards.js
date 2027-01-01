/* Rewards: fixed badges with visible progress, a full-day bonus, and the celebration on every finish screen. Nothing random. */
var RW = window.RW = {};
RW.cnt = function(keys){ return S.d.log.filter(function(e){ return keys.indexOf(e.k) > -1; }).length; };
RW.days = function(){ var m = {}; S.d.log.forEach(function(e){ if (e.k !== 'plan' && e.k !== 'day') m[S.dayKey(e.t)] = 1; }); return Object.keys(m).length; };
RW.B = [
  {id:'wave1', n:'First Wave', d:'Ride out your first urge', ic:'wave', c:'#A78BFA', g:1, v:function(){ return S.d.urges.length; }},
  {id:'wave10', n:'Wave Rider', d:'Ride out 10 urges', ic:'wave', c:'#8B5CF6', g:10, v:function(){ return S.d.urges.length; }},
  {id:'wave30', n:'Unshakable', d:'Ride out 30 urges', ic:'wave', c:'#7C3AED', g:30, v:function(){ return S.d.urges.length; }},
  {id:'full1', n:'Full Day', d:'Finish all 4 daily items in one day', ic:'check', c:'#5EEAD4', g:1, v:function(){ return RW.cnt(['day']); }},
  {id:'days7', n:'Seven Days', d:'Practice on 7 different days', ic:'today', c:'#2DD4BF', g:7, v:RW.days},
  {id:'days30', n:'Thirty Days', d:'Practice on 30 different days', ic:'today', c:'#14B8A6', g:30, v:RW.days},
  {id:'monk7', n:'Monk Mode', d:'Finish 7 Cloud Watching sessions', ic:'calm', c:'#38BDF8', g:7, v:function(){ return RW.cnt(['cloud1', 'cloud5', 'cloud10']); }},
  {id:'rep5', n:'Data Gatherer', d:'Log 5 social missions', ic:'social', c:'#60A5FA', g:5, v:function(){ return S.d.missions.length; }},
  {id:'awk5', n:'Heavy Reps', d:'Log 5 awkward reps', ic:'flame', c:'#F472B6', g:5, v:function(){ return S.d.missions.filter(function(m){ return m.awk; }).length; }},
  {id:'ladder', n:'Full Ladder', d:'Do a mission on all 4 rungs', ic:'spark', c:'#93C5FD', g:4, v:function(){ var r = {}; S.d.missions.forEach(function(m){ var x = D.missions[m.id]; if (x) r[x.lv] = 1; }); return Object.keys(r).length; }},
  {id:'review7', n:'Night Watch', d:'Do 7 Evening Reviews', ic:'moon', c:'#818CF8', g:7, v:function(){ return Object.keys(S.d.reviews).length; }},
  {id:'burn5', n:'Let It Burn', d:'Release the shame 5 times', ic:'flame', c:'#FB923C', g:5, v:function(){ return RW.cnt(['burn']); }},
  {id:'dead', n:'Dead-Day Hero', d:'Do the 1-Minute Minimum on a Low Battery day', ic:'battery', c:'#FBBF24', g:1, v:function(){ return S.d.log.filter(function(e){ return e.k === 'min1' && e.n === 'low'; }).length; }},
  {id:'letter', n:'Note to Self', d:'Write your Cold-State Letter', ic:'pen', c:'#5EEAD4', g:1, v:function(){ return S.d.letter ? 1 : 0; }},
  {id:'check3', n:'Reality Check', d:'Do 3 Crush Checks', ic:'heart', c:'#F472B6', g:3, v:function(){ return S.d.crush.length; }},
  {id:'cup5', n:'Full Cup', d:'Get good attention from 5 different sources in one week', ic:'cup', c:'#5EEAD4', g:5, v:function(){ return window.AT ? AT.week().length : 0; }},
  {id:'wins10', n:'Out There', d:'Log 10 real-life wins', ic:'spark', c:'#F472B6', g:10, v:function(){ return window.WN ? WN.total() : 0; }},
  {id:'locked', n:'Locked In', d:'Finish 4 phone lockdown steps', ic:'check', c:'#FB923C', g:4, v:function(){ return Object.keys(S.d.shield || {}).length; }},
  {id:'who5', n:'Who I Am', d:'Add 5 things to Who am I now?', ic:'unlearn', c:'#C4B5FD', g:5, v:function(){ return S.d.identity.length; }}
];
RW.byId = {}; RW.B.forEach(function(b){ RW.byId[b.id] = b; });
RW.daily = function(){ var out = []; D.phases.forEach(function(p){ p.items.forEach(function(it){ if (it.f === 'd') out.push(it); }); }); return out; };
RW.dayDone = function(day){ return RW.daily().filter(function(it){ return S.doneOn(day || S.today(), it.done); }).length; };
/* Unlock any badge whose goal is met. Badges are never taken away. */
RW.sweep = function(){
  if (!S.d.badges) S.d.badges = {}; var fresh = [];
  RW.B.forEach(function(b){ if (!S.d.badges[b.id] && b.v() >= b.g) { S.d.badges[b.id] = Date.now(); fresh.push(b.id); } });
  return fresh;
};
/* Runs inside S.earn, after the log entry is added. */
RW.after = function(k){
  var bonus = 0, today = S.today();
  if (k !== 'day' && RW.dayDone(today) === RW.daily().length && !S.doneOn(today, ['day'])) {
    bonus = D.xp.day; S.d.log.push({t:Date.now(), k:'day', xp:bonus}); S.d.xp += bonus;
  }
  return {bonus:bonus, badges:RW.sweep()};
};
RW.next = function(){ /* The closest badge not yet earned, for the Today teaser. */
  var best = null; RW.B.forEach(function(b){ if (S.d.badges && S.d.badges[b.id]) return; var p = Math.min(1, b.v() / b.g); if (!best || p > best.p) best = {b:b, p:p}; });
  return best;
};
/* Celebration block shown on finish screens: XP count-up, level bar moving, today's dots, new badges, level-up. */
RW.block = function(r){
  if (!r) return ''; var lv0 = S.level(r.before), lv = S.level(S.d.xp), to = Math.round(lv.prog * 100), from = lv.n === lv0.n ? Math.round(lv0.prog * 100) : 0;
  var done = RW.dayDone(), all = RW.daily().length, nextName = (D.levels[lv.i + 1] || {}).n;
  var dots = RW.daily().map(function(it){ var on = S.doneToday(it.done); return '<i class="' + (on ? 'on' : '') + '" title="' + UI.esc(it.t) + '"></i>'; }).join('');
  var party = r.up || r.bonus || (r.badges && r.badges.length);
  return '<div class="rw stack"' + (party ? ' data-party="1"' : '') + '>' +
    '<div class="row" style="justify-content:center;gap:8px"><span class="rw-xp">+<span data-count="' + r.xp + '">' + r.xp + '</span> XP</span>' + (r.bonus ? '<span class="rw-chip">+' + r.bonus + ' full day</span>' : '') + '</div>' +
    (r.up ? '<div class="rw-up"><span class="label">Level up</span><b>' + UI.esc(r.up) + '</b></div>' : '') +
    '<div class="stack-s"><div class="bar xpbar"><i data-to="' + to + '" style="width:' + from + '%"></i></div><div class="row between small faint"><span>' + lv.n + '</span><span>' + (nextName ? (lv.next - S.d.xp) + ' XP to Level ' + (lv.i + 2) : 'Max level') + '</span></div></div>' +
    '<div class="row" style="justify-content:center;gap:10px"><span class="daydots">' + dots + '</span><span class="small faint">' + (done === all ? 'Full day done' : done + ' of ' + all + ' daily · all 4 = +' + D.xp.day + ' XP') + '</span></div>' +
    (r.badges && r.badges.length ? '<div class="stack-s"><span class="label">New badge</span><div class="chips" style="justify-content:center">' + r.badges.map(function(id){ var b = RW.byId[id]; return '<a class="badge-chip" href="#/badges" style="--bc:' + b.c + '">' + UI.icon(b.ic) + UI.esc(b.n) + '</a>'; }).join('') + '</div></div>' : '') + '</div>';
};
/* Spark burst on a canvas placed over the orb. */
RW.burst = function(cv, colors){
  if (!cv || UI.reduced()) return; var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr); var ps = [], t0 = performance.now();
  for (var i = 0; i < 46; i++) { var a = Math.random() * Math.PI * 2, s = 1.6 + Math.random() * 3.4; ps.push({x:W / 2, y:H / 2, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 1, r:1.5 + Math.random() * 2.5, c:colors[i % colors.length]}); }
  UI.loop(function(now){ var t = (now - t0) / 1000; if (t > 1.6) { ctx.clearRect(0, 0, W, H); return; } ctx.clearRect(0, 0, W, H);
    ps.forEach(function(p){ p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.985; ctx.globalAlpha = Math.max(0, 1 - t / 1.6); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; });
};
/* After each render: count numbers up, move bars, fire bursts. */
UI.fx = function(root){
  var calm = UI.reduced();
  root.querySelectorAll('[data-count]').forEach(function(el){ var n = +el.dataset.count, t0 = performance.now(); if (calm || !n) { el.textContent = n; return; }
    el.textContent = '0'; UI.loop(function(now){ var p = Math.min(1, (now - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); }); });
  root.querySelectorAll('[data-to]').forEach(function(el){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.style.width = el.dataset.to + '%'; }); }); });
  if (root.querySelector('[data-party]')) setTimeout(RW.confetti, 350);
  root.querySelectorAll('canvas.burst').forEach(function(cv){ RW.burst(cv, (cv.dataset.c || '#5EEAD4,#A78BFA,#FDE68A,#93C5FD').split(',')); UI.vibe([20, 40, 60]); });
};
/* Small reward for one-tap actions: floating +XP from the button. */
UI.pop = function(el, xp){
  if (!el || !xp) return; var r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'xp-float'; f.textContent = '+' + xp + ' XP';
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + window.scrollY) + 'px'; document.body.appendChild(f); setTimeout(function(){ f.remove(); }, 1300); UI.vibe(25);
};
RW.toastNew = function(r){ if (!r) return; var n = (r.badges || []).length;
  if (r.bonus) UI.toast('Full day done: +' + r.bonus + ' XP');
  (r.badges || []).forEach(function(id, i){ setTimeout(function(){ RW.badgeToast(RW.byId[id]); }, 1500 * (i + (r.bonus ? 1 : 0))); });
  if (n || r.bonus || r.up) RW.confetti(); };
RW.badgeToast = function(b){ if (!b) return; var t = document.createElement('div'); t.className = 'toast badge-toast'; t.style.setProperty('--bc', b.c);
  t.innerHTML = '<span class="medal">' + UI.icon(b.ic) + '</span><span><small>Badge unlocked</small>' + UI.esc(b.n) + '</span>';
  document.body.appendChild(t); UI.vibe([20, 40, 80]); UI.chime(true); setTimeout(function(){ t.remove(); }, 3500); };
/* Full-screen confetti for big moments only: level up, full day, new badge. Fixed, never random rewards. */
RW.quiet = function(){ var th = document.body.dataset.theme; return S.isNight() || th === 'night' || th === 'low'; };
RW.confetti = function(){
  if (UI.reduced() || RW.quiet() || document.querySelector('canvas.confetti')) return;
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight;
  cv.className = 'confetti'; cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr); document.body.appendChild(cv);
  var cols = ['#22D3EE', '#A855F7', '#EC4899', '#FDE68A', '#5EEAD4', '#60A5FA', '#FB923C'], ps = [], t0 = performance.now();
  for (var i = 0; i < 130; i++) ps.push({x:W / 2 + (Math.random() - 0.5) * W * 0.3, y:H * 0.35, vx:(Math.random() - 0.5) * 11, vy:-6 - Math.random() * 9, w:5 + Math.random() * 6, h:8 + Math.random() * 8,
    r:Math.random() * 6.3, vr:(Math.random() - 0.5) * 0.35, c:cols[i % cols.length], round:Math.random() < 0.3});
  var step = function(now){ var t = (now - t0) / 1000; if (t > 2.8 || !cv.isConnected) { cv.remove(); return; } ctx.clearRect(0, 0, W, H);
    ps.forEach(function(p){ p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (2.8 - t) / 0.8));
      ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r))); ctx.restore(); });
    requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
RW.check = function(){ if (UI.needNight || RW.quiet()) return; var f = RW.sweep(); if (f.length) { S.save(); RW.toastNew({badges:f}); } };
UI.route('badges', function(){
  RW.check(); var got = RW.B.filter(function(b){ return S.d.badges[b.id]; }).length;
  return '<div class="stack">' + UI.top('Badges', '#/today') +
    '<div class="row between"><div><h1>' + got + ' of ' + RW.B.length + '</h1><p class="small">Earned for showing up. They never get taken away.</p></div></div>' +
    '<div class="bar"><i data-to="' + Math.round(got / RW.B.length * 100) + '" style="width:0%"></i></div>' +
    '<div class="bgrid">' + RW.B.map(function(b){ var on = !!S.d.badges[b.id], v = Math.min(b.g, b.v());
      return '<button class="bdg' + (on ? '' : ' locked') + '" style="--bc:' + b.c + '" data-a="badge" data-v="' + b.id + '"><span class="medal">' + UI.icon(b.ic) + '</span><b>' + UI.esc(b.n) + '</b>' +
        (on ? '<span class="small faint">Earned</span>' : '<span class="bar"><i style="width:' + Math.round(v / b.g * 100) + '%"></i></span><span class="small faint">' + v + ' / ' + b.g + '</span>') + '</button>'; }).join('') + '</div></div>';
});
UI.act('badge', function(el){
  var b = RW.byId[el.dataset.v], on = S.d.badges[b.id], v = Math.min(b.g, b.v());
  UI.sheet('<div class="stack center"><div class="bdg' + (on ? '' : ' locked') + '" style="--bc:' + b.c + ';border:0;background:none;cursor:default"><span class="medal" style="width:72px;height:72px">' + UI.icon(b.ic) + '</span></div>' +
    '<h2>' + UI.esc(b.n) + '</h2><p>' + UI.esc(b.d) + '.</p>' + (on ? '<p class="small faint">Earned ' + new Date(on).toLocaleDateString('en', {month:'short', day:'numeric'}) + '</p>' :
    '<div class="stack-s"><div class="bar"><i style="width:' + Math.round(v / b.g * 100) + '%"></i></div><p class="small faint">' + v + ' of ' + b.g + '</p></div>') + '<button class="btn block" data-a="closeSheet">Close</button></div>');
});
