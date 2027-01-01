/* Today: small orb + battery, one "Next up", the daily list, the 4 phases (collapsed). */
var Today = window.Today = {};
/* 4 rings around the orb, one per phase. A ring fills when that phase's daily item is done. */
Today.R = [88, 76, 64, 52];
Today.PH = ['Monk', 'Social', 'Recovery', 'Review'];
Today.rings = function(){
  var lv = S.level(S.d.xp), out = '';
  RW.daily().forEach(function(it, i){ var r = Today.R[i], C = (2 * Math.PI * r).toFixed(1), col = (D.look[it.id] || [0, '#5EEAD4'])[1], on = S.doneToday(it.done);
    out += '<circle cx="100" cy="100" r="' + r + '" stroke="' + col + '" class="rt"/><circle cx="100" cy="100" r="' + r + '" stroke="' + col + '" class="sw" style="stroke-dasharray:' + (C * 0.14).toFixed(1) + ' ' + C + ';--n:-' + C + ';color:' + col + ';animation-delay:' + (i * 0.1).toFixed(2) + 's"/>' + (on ? '<circle cx="100" cy="100" r="' + r + '" stroke="' + col + '" class="rf' + (Today.just(it.done) ? ' just' : '') + '" style="--c:' + C + ';color:' + col + ';animation-delay:' + (0.15 + i * 0.12).toFixed(2) + 's"/>' : ''); });
  return '<div class="rings"><svg viewBox="0 0 200 200" aria-hidden="true">' + out + '</svg><div class="orb" style="--o1:' + lv.o1 + ';--o2:' + lv.o2 + ';--bright:' + S.bright().toFixed(2) + '"></div></div>';
};
Today.legend = function(){
  return '<div class="ring-legend">' + RW.daily().map(function(it, i){ var on = S.doneToday(it.done), col = (D.look[it.id] || [0, '#5EEAD4'])[1];
    return '<span class="' + (on ? 'on' : '') + '" style="--rc:' + col + '"><i></i>' + Today.PH[i] + '</span>'; }).join('') + '</div>';
};
/* Last 7 days as XP bars. */
Today.week = function(){
  var xp = {}, max = 30, out = ''; S.d.log.forEach(function(e){ var k = S.dayKey(e.t); xp[k] = (xp[k] || 0) + (e.xp || 0); });
  for (var i = 6; i >= 0; i--) { var k = S.addDays(S.today(), -i); max = Math.max(max, xp[k] || 0); }
  for (var j = 6; j >= 0; j--) { var d = S.addDays(S.today(), -j), v = xp[d] || 0, h = v ? Math.max(14, Math.round(v / max * 100)) : 8;
    out += '<div class="' + (j === 0 ? 'today' : '') + '" title="' + v + ' XP"><i class="' + (v ? 'on' : '') + '" style="height:' + h + '%"></i><span>' + 'SMTWTFS'[S.fromKey(d).getDay()] + '</span></div>'; }
  return '<div class="week" aria-label="XP over the last 7 days">' + out + '</div>';
};
Today.greet = function(){ var h = S.hour(); return (h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening') + ', ' + UI.name(); };
Today.quote = function(){ var d = new Date(), start = new Date(d.getFullYear(), 0, 0), doy = Math.floor((d - start) / 864e5); return D.quotes[doy % D.quotes.length]; };
Today.batt = function(){ return '<div class="batt">' + [1, 2, 3, 4, 5].map(function(n){ return '<button data-a="energy" data-v="' + n + '" aria-label="Energy ' + n + ' of 5">' + n + '</button>'; }).join('') + '</div>'; };
Today.hero = function(){
  var lv = S.level(S.d.xp), asked = S.d.energy[S.today()], done = RW.dayDone(), all = RW.daily().length, nextName = (D.levels[lv.i + 1] || {}).n;
  return '<div class="card hero">' + '<a href="#/progress" class="rings-link" aria-label="Your progress">' + Today.rings() + '</a>' +
    '<div class="center" style="margin-top:8px"><span class="label"><span class="lvl" style="--o1:' + lv.o1 + ';--o2:' + lv.o2 + '">' + (lv.i + 1) + '</span>Level ' + (lv.i + 1) + ' · ' + done + ' of ' + all + ' rings today</span><h2 style="margin-top:2px">' + lv.n + '</h2></div>' + Today.legend() +
    '<div class="bar xpbar" style="margin-top:12px"><i style="width:' + Math.round(lv.prog * 100) + '%"></i></div><div class="row between small faint" style="margin-top:4px"><b class="num" style="color:var(--fg)">' + S.d.xp + ' XP</b><span>' + (nextName ? (lv.next - S.d.xp) + ' to Level ' + (lv.i + 2) : 'Max level') + '</span></div>' +
    '<div style="margin-top:12px">' + Today.week() + '</div>' + '<a class="hero-link" href="#/progress">See your progress ›</a>' +
    (asked ? '' : '<div class="stack-s" style="margin-top:12px"><div class="row between"><span class="label">Battery today</span><span class="small faint">1 dead · 5 full</span></div>' + Today.batt() + '</div>') + '</div>';
};
Today.offer = function(){
  if (!UI.flow.offerLow) return '';
  return '<div class="card glow stack-s"><h3>Low battery day?</h3><p class="small">Low Battery Mode shrinks today to one job: 60 seconds on the floor. That still counts as a full day.</p><div class="grid2"><button class="btn primary sm" data-a="lowOn">Turn it on</button><button class="btn sm" data-a="lowNo">I\'m good</button></div></div>';
};
Today.mission = function(){ var c = D.missions.map(function(m, i){ return Soc.count(i); }), min = Math.min.apply(null, c); return c.indexOf(min); };
Today.next = function(){
  var h = S.hour(), today = S.today();
  if (h >= 21) return !S.d.reviews[today] && !S.doneToday(['review']) ? {t:'The Evening Review', s:'Three questions. Pardon yourself. Sleep.', go:'#/review', d:'2 min', xp:'review'} : {t:'All done today.', s:'Phone out of reach. Sleep.'};
  if (!S.doneToday(['cloud1', 'cloud5', 'cloud10'])) return {t:'Cloud Watching', s:'Sit on the floor and let thoughts drift by.', go:'#/calm/cloud', d:'1 to 10 min', xp:'cloud1'};
  if (!S.d.missions.some(function(m){ return S.dayKey(m.t) === today; })) { var i = Today.mission(); return {t:'One social rep', s:D.missions[i].t, go:'#/social/mission/' + i, d:'2 min', xp:'mission'}; }
  if (!S.doneToday(['burn'])) return {t:'Release the Ex\'s Shame', s:'Type what you\'re carrying. Burn it.', go:'#/unlearn/burn', d:'1 min', xp:'burn'};
  if (h < 21) return {t:'You\'re done for now.', s:'The Evening Review opens at 9 PM. Go live your life.'};
  return {t:'All done today.', s:'Phone out of reach. Sleep.'};
};
Today.nextLook = {review:['moon', '#D97706', '#7C3AED'], cloud1:['calm', '#0D9488', '#0284C7'], mission:['social', '#2563EB', '#7C3AED'], burn:['flame', '#EA580C', '#DB2777']};
Today.nextCard = function(){
  var n = Today.next(), lk = Today.nextLook[n.xp] || ['check', '#0F766E', '#334155'];
  return '<div class="card next-hero" style="--n1:' + lk[1] + ';--n2:' + lk[2] + '"><div class="row between"><span class="label">Next up' + (n.d ? ' · ' + n.d : '') + '</span>' + (n.xp ? UI.xpTag(n.xp) : '') + '</div>' +
    '<div class="next" style="margin-top:10px">' + D.tile(lk[0], '#ffffff', 'lg') + '<div class="t"><h3>' + UI.esc(n.t) + '</h3><p class="small clamp2" style="margin-top:2px">' + UI.esc(n.s) + '</p></div>' + (n.go ? '<a class="btn light sm" href="' + n.go + '">Start</a>' : '') + '</div></div>';
};
Today.just = function(keys){ var r = S.recent(); return !!(r && keys.indexOf(r.k) > -1); };
Today.row = function(it){
  var daily = it.f === 'd', done = daily && S.doneToday(it.done), wk = S.countSince(it.done, 7), lk = D.look[it.id] || ['spark', '#93C5FD', 5];
  var right = done ? '<span class="small" style="color:#5EEAD4;font-weight:700">Done</span>' : '<span class="xp">+' + lk[2] + '</span>';
  return '<a class="item' + (done ? ' is-done' : '') + '" href="' + it.go + '" style="color:inherit;text-decoration:none">' + D.tile(done ? 'check' : lk[0], lk[1], done ? 'done' + (Today.just(it.done) ? ' just' : '') : '') +
    '<div class="t"><b>' + it.t + '</b><span>' + it.a + (wk && !daily ? ' · ' + wk + '× this week' : '') + '</span></div>' + right + '</a>';
};
Today.daily = function(){
  var items = RW.daily(), n = RW.dayDone(), full = n === items.length;
  return '<div class="card list-card"' + (full ? ' style="border-color:rgba(94,234,212,.45)"' : '') + '><div class="row between" style="padding-top:8px"><span class="label">Daily · ' + n + ' of ' + items.length + '</span>' +
    (full ? '<span class="rw-chip" style="color:#5EEAD4;background:rgba(94,234,212,.12);border-color:rgba(94,234,212,.35)">Full day +' + D.xp.day + ' ✓</span>' : '<span class="rw-chip">All 4 = +' + D.xp.day + ' XP</span>') + '</div>' +
    items.map(Today.row).join('') + '</div>';
};
Today.badge = function(){
  var nx = RW.next(), got = Object.keys(S.d.badges || {}).length; if (!nx) return '';
  var v = Math.min(nx.b.g, nx.b.v());
  return '<a class="card tight row" href="#/badges" style="color:inherit;text-decoration:none"><span class="bdg" style="--bc:' + nx.b.c + ';padding:0;border:0;background:none"><span class="medal" style="width:38px;height:38px">' + UI.icon(nx.b.ic) + '</span></span>' +
    '<div class="grow stack-s"><div class="row between"><b style="font-size:14px">Next badge: ' + UI.esc(nx.b.n) + '</b><span class="small faint">' + v + '/' + nx.b.g + '</span></div><div class="bar" style="height:5px"><i style="width:' + Math.round(nx.p * 100) + '%"></i></div><span class="small faint">' + UI.esc(nx.b.d) + ' · ' + got + ' of ' + RW.B.length + ' earned</span></div></a>';
};
Today.phases = function(){
  var open = UI.flow.ph;
  return '<div class="card list-card"><div style="padding-top:8px"><span class="label">All 4 phases</span></div>' + D.phases.map(function(p, i){
    var parts = p.n.split(': '), on = open === i, used = p.items.filter(function(it){ return S.countSince(it.done, 7); }).length;
    return '<button class="item row-btn" data-a="phase" data-v="' + i + '" aria-expanded="' + on + '"><div class="t"><b>' + parts[1] + '</b><span>' + parts[0] + ' · ' + used + ' of ' + p.items.length + ' used this week</span></div><span class="chev">' + UI.icon(on ? 'x' : 'right') + '</span></button>' +
      (on ? '<div style="padding-left:8px">' + p.items.map(Today.row).join('') + '</div>' : '');
  }).join('') + '</div>';
};
Today.pills = function(){
  var p = '<button class="pill" data-a="lowOn">' + UI.icon('battery') + 'Low battery</button><a class="pill" href="#/letter">' + UI.icon('pen') + 'Letter</a>';
  return '<div class="pills">' + p + '<a class="pill" href="#/why">' + UI.icon('book') + 'Why it works</a></div>';
};
Today.install = function(){
  if (S.d.seen.a2hs || !window.P || P.standalone()) return '';
  var body = P.ios() ? 'In Safari tap <b>•••</b>, then <b>Share</b>, then <b>Add to Home Screen</b>, with Open as Web App on. It keeps your data safe and lets reminders work.' : (P.installEvt ? 'Install it like an app. Works offline.' : '');
  if (!body) return '';
  return '<div class="card tight row">' + UI.icon('plus') + '<div class="grow small"><b style="color:var(--fg)">Add Aura to your Home Screen</b><br>' + body + '</div>' +
    (P.installEvt ? '<button class="btn sm primary" data-a="install">Install</button>' : '') + '<button class="icon-btn" data-a="seen" data-k="a2hs" aria-label="Dismiss">' + UI.icon('x') + '</button></div>';
};
Today.radar = function(){
  var w = S.riskWindow(); if (!w) return ''; var h = S.hour(), until = (w.start - h + 24) % 24;
  if (!(until <= 3 || ((h - w.start + 24) % 24) < 3)) return '';
  var plan = S.d.plans.length ? S.d.plans[S.d.plans.length - 1].text : S.suggestPlan();
  return '<div class="card stack-s" style="border-color:rgba(167,139,250,.35)"><div class="row between"><span class="label">' + UI.icon('radar') + ' Risk Radar</span>' + UI.why(['ifthen', 'ave'], 'Why') + '</div>' +
    '<h3>Your riskiest window is between ' + w.label + '.</h3><p class="small">Your plan: ' + UI.esc(plan) + (Rs.shieldDone() < 4 ? ' <a href="#/reset/shield">Lock down your phone</a>' : '') + '</p><div class="grid2"><button class="btn sm" data-a="phoneOut">Phone out of reach</button><a class="btn sm" href="#/sos">Open SOS</a></div></div>';
};
Today.wrappedCard = function(){
  var d = new Date(); if (d.getDate() > 3) return ''; var p = new Date(d.getFullYear(), d.getMonth() - 1, 1), ym = S.dayKey(p).slice(0, 7);
  if (!S.monthStats(ym).any) return '';
  return '<a class="card tap row" href="#/wrapped/' + ym + '" style="color:inherit;text-decoration:none">' + UI.icon('spark') + '<div class="grow"><b>Your ' + p.toLocaleString('en', {month:'long'}) + ' Wrapped is ready</b></div>' + UI.icon('right') + '</a>';
};
Today.avatar = function(){ var lv = S.level(S.d.xp), n = (S.d.name || 'A').trim().charAt(0).toUpperCase() || 'A';
  return '<a class="avatar" href="#/profile" aria-label="Your profile" style="--o1:' + lv.o1 + ';--o2:' + lv.o2 + '">' + UI.esc(n) + '</a>'; };
Today.remind = function(){ var ps = window.P ? P.status() : 'off'; if (ps === 'on') return '';
  var t = {off:['Turn on reminders', '8 AM and 9 PM. They only say "Daily check".'], half:['Reminders: 1 step left', 'Finish setup so they actually arrive.'], stale:['Fix reminders', 'Your phone dropped the connection. 1 minute to fix.']}[ps];
  return '<a class="card tight row" href="#/reminders" style="gap:12px;color:inherit;text-decoration:none' + (ps === 'stale' ? ';border-color:rgba(251,146,60,.5)' : '') + '">' + D.tile('bell', ps === 'stale' ? '#FB923C' : '#FBBF24') +
    '<div class="grow"><b>' + t[0] + '</b><div class="small faint">' + t[1] + '</div></div>' + UI.icon('right') + '</a>'; };
Today.win = function(){ var n = window.WN ? WN.today().length : 0;
  return '<a class="card tight row" href="#/social/win" style="gap:12px;color:inherit;text-decoration:none">' + D.tile('spark', '#F472B6') +
    '<div class="grow"><b>Went out? Log a win</b><div class="small faint">+' + D.xp.win + ' XP for each real-life rep' + (n ? ' · ' + n + ' today' : '') + '</div></div>' + UI.icon('right') + '</a>'; };
Today.askEx = ['What happens if I slip?', 'How do I start talking to a girl?', 'Why do I get attached so fast?', 'What happens if I stop?', 'My head won\'t stop talking'];
Today.ask = function(){ var d = new Date(), ex = Today.askEx[(d.getDate() + d.getHours()) % Today.askEx.length];
  return '<a class="askbar" href="#/ask">' + D.tile('spark', '#A855F7') + '<span class="grow"><b>Ask Aura</b><span class="small faint">"' + UI.esc(ex) + '"</span></span>' + UI.icon('right') + '</a>'; };
Today.duo = function(){ var n = window.WN ? WN.today().length : 0, nx = RW.next();
  var win = '<a class="card tap tight stack-s" href="#/social/win" style="display:block;color:inherit;text-decoration:none">' + D.tile('spark', '#F472B6') + '<b style="display:block;font-size:14px">Log a win</b><span class="small faint">' + (n ? n + ' today · ' : '') + '+5 XP each</span></a>';
  var bd = nx ? '<a class="card tap tight stack-s" href="#/badges" style="display:block;color:inherit;text-decoration:none"><span class="medal-sm" style="--bc:' + nx.b.c + '">' + UI.icon(nx.b.ic) + '</span><b style="display:block;font-size:14px">Next badge: ' + UI.esc(nx.b.n) + '</b><div class="bar" style="height:5px"><i style="width:' + Math.round(nx.p * 100) + '%"></i></div></a>' : '';
  return '<div class="grid2">' + win + bd + '</div>'; };
Today.view = function(){
  var q = Today.quote(), date = new Date().toLocaleDateString('en', {weekday:'long', month:'short', day:'numeric'}), late = S.hour() >= 21, nx = Today.nextCard();
  return '<div class="top" style="align-items:flex-start"><div><span class="label">' + date + '</span><h1 style="margin-top:2px">' + Today.greet() + '</h1></div>' + Today.avatar() + '</div>' +
    '<div class="stack">' + Today.install() + (late ? nx : '') + Today.hero() + Today.offer() + (late ? '' : nx) + Today.ask() + Today.radar() + Today.wrappedCard() +
    Today.daily() + Today.remind() + Today.duo() + Today.pills() + Today.phases() +
    '<p class="small faint center" style="padding:2px 10px">"' + UI.esc(q[0]) + '" · ' + UI.esc(q[1]) + '</p></div>';
};
UI.route('today', function(){ return S.isLow() ? Modes.low() : Today.view(); });
/* Opened from the 8 AM reminder: Today with a small check-in popup. */
Today.popup = function(){
  var e = S.d.energy[S.today()], n = Today.next();
  UI.sheet('<div class="stack"><span class="label">Daily check</span><h2>' + Today.greet() + '.</h2>' + (e ? '' : '<p class="small">How\'s your battery?</p>' + Today.batt()) +
    '<div class="card tight"><span class="label">Next up</span><div style="margin-top:4px"><b>' + UI.esc(n.t) + '</b></div></div>' +
    (n.go ? '<a class="btn primary block" href="' + n.go + '">Start</a>' : '') + '<button class="btn ghost block" data-a="closeSheet">Later</button></div>');
};
UI.route('checkin', function(){
  history.replaceState(null, '', '#/today'); if (S.isLow()) return Modes.low();
  return {html:Today.view(), mount:function(){ Today.popup(); }};
});
UI.act('phase', function(el){ var v = +el.dataset.v; UI.flow.ph = UI.flow.ph === v ? null : v; UI.keepY = true; UI.refresh(); });
UI.act('seen', function(el){ S.d.seen[el.dataset.k] = Date.now(); S.save(); UI.keepY = true; UI.refresh(); });
UI.act('energy', function(el){
  var n = +el.dataset.v; S.d.energy[S.today()] = n; S.save(); UI.closeSheet();
  if (n <= 2) UI.flow.offerLow = true; else UI.toast(n >= 4 ? 'Good. Use it.' : 'Noted. Steady day.');
  UI.keepY = true; UI.refresh();
});
UI.act('lowOn', function(){ S.d.low = S.today(); S.save(); UI.flow = {}; UI.go('#/today'); });
UI.act('lowOff', function(){ S.d.low = null; S.save(); UI.flow = {}; UI.go('#/today'); });
UI.act('lowNo', function(){ UI.flow.offerLow = false; UI.keepY = true; UI.refresh(); });
UI.act('phoneOut', function(){ S.d.phoneOut = S.today(); S.save(); UI.toast('Good. Out of arm\'s reach: outside the room or across it.'); UI.vibe(30); });
