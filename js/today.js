/* Today: the Aura Orb, check-in, checklist by phase, quote. */
var Today = window.Today = {};
Today.orb = function(size){
  var lv = S.level(S.d.xp), l7 = S.last7(), r = 47, C = 2 * Math.PI * r, seg = C / 7, gap = 4, segs = '';
  l7.days.forEach(function(on, i){ segs += '<circle cx="50" cy="50" r="' + r + '" stroke="' + (on ? lv.o1 : 'rgba(255,255,255,.1)') + '" stroke-dasharray="' + (seg - gap) + ' ' + (C - seg + gap) + '" stroke-dashoffset="' + (-(i * seg) + C / 4) + '"' + (on ? ' style="filter:drop-shadow(0 0 3px ' + lv.o1 + ')"' : '') + '/>'; });
  return '<div class="orb-wrap"' + (size ? ' style="width:' + size + '"' : '') + '><svg class="orb-ring" viewBox="0 0 100 100" aria-hidden="true">' + segs + '</svg>' +
    '<div class="orb" style="--o1:' + lv.o1 + ';--o2:' + lv.o2 + ';--bright:' + S.bright().toFixed(2) + '"></div></div>';
};
Today.greet = function(){ var h = S.hour(); return (h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening') + ', ' + UI.name(); };
Today.quote = function(){ var d = new Date(), start = new Date(d.getFullYear(), 0, 0), doy = Math.floor((d - start) / 864e5); return D.quotes[doy % D.quotes.length]; };
Today.hero = function(){
  var lv = S.level(S.d.xp), l7 = S.last7();
  return '<div class="card hero center stack">' + Today.orb() +
    '<div><span class="label">Level ' + (lv.i + 1) + '</span><h2 style="margin-top:2px">' + lv.n + '</h2></div>' +
    '<div class="stack-s"><div class="bar"><i style="width:' + Math.round(lv.prog * 100) + '%"></i></div>' +
    '<div class="row between small faint"><span class="num" style="font-weight:700">' + S.d.xp + ' XP</span><span>' + (lv.next - S.d.xp) + ' to next</span></div></div>' +
    '<p class="small">Glow: ' + l7.n + ' of the last 7 days. The orb follows your practice, not perfection.</p></div>';
};
Today.checkin = function(){
  var e = S.d.energy[S.today()];
  if (UI.flow.offerLow) return '<div class="card glow stack"><span class="label">Low battery day</span><h3>Want Low Battery Mode?</h3><p class="small">Everything shrinks to one job: 60 seconds on the floor. That still counts as a full practice day.</p><div class="grid2"><button class="btn primary" data-a="lowOn">Turn it on</button><button class="btn" data-a="lowNo">I\'m good</button></div></div>';
  if (e) return '';
  return '<div class="card stack"><div class="row between"><span class="label">' + (S.hour() < 12 ? '8 AM check-in' : 'Check-in') + '</span><span class="small faint">Energy</span></div><h3>How\'s your battery today?</h3>' +
    '<div class="row" style="gap:8px">' + [1, 2, 3, 4, 5].map(function(n){ return '<button class="btn grow" style="padding:0" data-a="energy" data-v="' + n + '" aria-label="Energy ' + n + ' of 5">' + n + '</button>'; }).join('') + '</div>' +
    '<div class="row between small faint"><span>Dead</span><span>Full</span></div></div>';
};
Today.evening = function(){
  if (S.hour() < 21 || S.d.reviews[S.today()]) return '';
  return '<a class="card glow tap stack-s" href="#/review" style="display:block;color:inherit;text-decoration:none"><div class="row between"><span class="label">9:00 PM</span>' + UI.xpTag('review') + '</div><h2>The Evening Review</h2><p class="small">Three questions. Then you pardon yourself and sleep.</p></a>';
};
Today.radar = function(){
  var w = S.riskWindow(); if (!w) return ''; var h = S.hour(), until = (w.start - h + 24) % 24;
  if (!(until <= 3 || ((h - w.start + 24) % 24) < 3)) return '';
  var plan = S.d.plans.length ? S.d.plans[S.d.plans.length - 1].text : S.suggestPlan();
  return '<div class="card stack-s" style="border-color:rgba(167,139,250,.35)"><div class="row between"><span class="label">' + UI.icon('radar') + ' Risk Radar</span>' + UI.why(['ifthen', 'ave'], 'Why') + '</div>' +
    '<h3>Your riskiest window is between ' + w.label + '.</h3><p class="small">Your plan: ' + UI.esc(plan) + '</p><div class="grid2"><button class="btn sm" data-a="phoneOut">Phone outside room</button><a class="btn sm" href="#/sos">Open SOS</a></div></div>';
};
Today.wrappedCard = function(){
  var d = new Date(); if (d.getDate() > 3) return ''; var p = new Date(d.getFullYear(), d.getMonth() - 1, 1), ym = S.dayKey(p).slice(0, 7);
  if (!S.monthStats(ym).any) return '';
  return '<a class="card tap row" href="#/wrapped/' + ym + '" style="color:inherit;text-decoration:none">' + UI.icon('spark') + '<div class="grow"><b>Your ' + p.toLocaleString('en', {month:'long'}) + ' Wrapped is ready</b><div class="small faint">Tap through your month</div></div>' + UI.icon('right') + '</a>';
};
Today.list = function(){
  return D.phases.map(function(p){
    var parts = p.n.split(': ');
    return '<div class="card"><div class="stack-s" style="margin-bottom:4px"><span class="label">' + parts[0] + ' · ' + p.s + '</span><h3>' + parts[1] + '</h3></div>' + p.items.map(function(it){
      var daily = it.f === 'd', done = daily && S.doneToday(it.done), wk = S.countSince(it.done, 7);
      var mark = daily ? '<span class="box' + (done ? ' on' : '') + '">' + (done ? UI.icon('check') : '') + '</span>' : '<span class="box" style="border:0"><span class="dot' + (wk ? ' on' : '') + '"></span></span>';
      return '<a class="item" href="' + it.go + '" style="color:inherit;text-decoration:none">' + mark + '<div class="t"><b>' + it.t + '</b><span>' + (daily ? 'Daily' : 'When it happens') + ' · ' + it.a + (wk && !daily ? ' · ' + wk + '× this week' : '') + '</span></div><span class="chev">' + UI.icon('right') + '</span></a>';
    }).join('') + '</div>';
  }).join('');
};
UI.route('today', function(){
  if (S.isLow()) return Modes.low();
  var q = Today.quote(), date = new Date().toLocaleDateString('en', {weekday:'long', month:'short', day:'numeric'});
  return {html:'<div class="top" style="align-items:flex-start"><div><span class="label">' + date + '</span><h1 style="margin-top:4px">' + Today.greet() + '</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    '<div class="stack">' + Today.evening() + Today.hero() + Today.checkin() + Today.radar() + Today.wrappedCard() +
    '<button class="card tap row" data-a="lowOn" style="width:100%;text-align:left">' + UI.icon('battery') + '<div class="grow"><b>Low Battery Mode</b><div class="small faint">Dead day? One job: 60 seconds on the floor.</div></div><span class="chev">' + UI.icon('right') + '</span></button>' +
    Today.list() +
    '<div class="card stack-s"><span class="label">Today\'s line</span><p class="quote">"' + UI.esc(q[0]) + '"</p><p class="small faint">' + UI.esc(q[1]) + '</p></div></div>'};
});
UI.act('energy', function(el){
  var n = +el.dataset.v; S.d.energy[S.today()] = n; S.save();
  if (n <= 2) UI.flow.offerLow = true; else UI.toast(n >= 4 ? 'Good. Use it.' : 'Noted. Steady day.');
  UI.keepY = true; UI.refresh();
});
UI.act('lowOn', function(){ S.d.low = S.today(); S.save(); UI.flow = {}; UI.go('#/today'); });
UI.act('lowOff', function(){ S.d.low = null; S.save(); UI.flow = {}; UI.go('#/today'); });
UI.act('lowNo', function(){ UI.flow.offerLow = false; UI.keepY = true; UI.refresh(); });
UI.act('phoneOut', function(){ S.d.phoneOut = S.today(); S.save(); UI.toast('Good. Plug it in outside your room.'); UI.vibe(30); });
