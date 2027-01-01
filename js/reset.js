/* Reset: the habit. Totals and longest run only. A slip never zeroes anything. */
var Rs = window.Rs = {};
Rs.patchIcon = '<svg class="pt" viewBox="0 0 12 12" aria-label="patched"><rect x="1.5" y="3.5" width="9" height="5" rx="2" fill="#9CA3AF" transform="rotate(-30 6 6)"/><path d="M4.5 5.2l3 1.6M4.5 6.8l3-1.6" stroke="#4B5563" stroke-width=".9" transform="rotate(-30 6 6)"/></svg>';
Rs.heat = function(ym){
  var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
  var pm = S.practiceMap(), sm = S.slipMap(), today = S.today(), cells = 'MTWTFSS'.split('').map(function(d){ return '<span class="dow">' + d + '</span>'; }).join('');
  for (var b = 0; b < off; b++) cells += '<span></span>';
  for (var d = 1; d <= days; d++) { var k = ym + '-' + S.pad(d), inR = k >= S.d.start && k <= today, n = pm[k] || 0, cls = 'd';
    if (!inR) cls += ' out'; else { if (n) cls += n >= 4 ? ' p3' : n >= 2 ? ' p2' : ' p1'; if (!sm[k]) cls += ' free'; }
    if (k === today) cls += ' today';
    cells += '<span class="' + cls + '" title="' + k + '">' + d + (inR && sm[k] ? Rs.patchIcon : '') + '</span>'; }
  return '<div class="heat">' + cells + '</div>';
};
Rs.stats = function(){
  var mf = S.monthFree(), w = S.riskWindow(), tr = S.topTrigger(), ws = S.waveStats();
  var st = function(n, l, sm){ return '<div class="stat"><span class="num"' + (sm ? ' style="font-size:19px;line-height:1.35"' : '') + '>' + n + '</span><span class="label">' + l + '</span></div>'; };
  var bit = function(l, v){ return '<div><span class="label">' + l + '</span><div style="font-weight:650">' + v + '</div></div>'; };
  return '<div class="grid3">' + st(mf.free + '<span class="faint" style="font-size:14px">/' + mf.total + '</span>', 'Free this month') + st(S.longestRun(), 'Longest run') + st(S.d.urges.length, 'Urges surfed') + '</div>' +
    '<div class="card tight row between wrap" style="gap:10px">' + bit('Riskiest', w ? UI.esc(w.label.replace(' and ', '–')) : 'Need data') + bit('Trigger', tr ? UI.esc(tr) : 'Need data') + bit('Avg drop', ws ? ws.drop + ' pts' : '–') + '</div>';
};
Rs.info = function(id){ var c = D.reset[id], open = UI.flow.open === id;
  return '<div class="card' + (open ? ' glow' : '') + '"><button class="row between" style="width:100%;background:none;border:0;padding:0;text-align:left;cursor:pointer;min-height:44px" data-a="rsOpen" data-v="' + id + '"><div><span class="label">' + c.s + '</span><h3 style="margin-top:2px">' + c.t + '</h3></div>' + UI.icon(open ? 'x' : 'right') + '</button>' +
    (open ? '<div class="stack-s" style="margin-top:10px">' + c.b.map(function(p){ return '<p>' + UI.esc(p) + '</p>'; }).join('') + '<div>' + UI.why(c.why) + '</div></div>' : '') + '</div>'; };
UI.act('rsOpen', function(el){ UI.flow.open = UI.flow.open === el.dataset.v ? null : el.dataset.v; UI.keepY = true; UI.refresh(); });
UI.act('rsMonth', function(el){ var ym = UI.flow.ym || S.today().slice(0, 7), d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + (+el.dataset.d), 1), nym = S.dayKey(d).slice(0, 7);
  if (nym > S.today().slice(0, 7) || nym < S.d.start.slice(0, 7)) return; UI.flow.ym = nym; UI.keepY = true; UI.refresh(); });
UI.route('reset', function(){
  var f = UI.flow, ym = f.ym || S.today().slice(0, 7), label = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1).toLocaleString('en', {month:'long', year:'numeric'});
  var plans = S.d.plans.slice(-3).reverse();
  return {keepScroll:true, html:'<div class="stack"><div class="top" style="align-items:flex-start"><div><span class="label">The habit · Phases 3 & 4</span><h1 style="margin-top:4px">Reset</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    Rs.stats() + Rs.shieldCard() +
    '<div class="card stack"><div class="row between"><button class="icon-btn" data-a="rsMonth" data-d="-1" aria-label="Previous month">' + UI.icon('back') + '</button><span class="label">' + label + '</span><button class="icon-btn" data-a="rsMonth" data-d="1" aria-label="Next month">' + UI.icon('right') + '</button></div>' + Rs.heat(ym) +
    '<div class="legend"><span><i style="background:rgba(45,212,191,.55)"></i>Practice day</span><span><i style="border:1.5px solid rgba(167,139,250,.8)"></i>Habit-free</span><span>' + Rs.patchIcon.replace('class="pt"', 'width="14" height="14"') + 'Patched</span></div></div>' +
    '<a class="btn block lg" href="#/reset/tire" style="border-color:rgba(167,139,250,.4)">Flat tire? Log a slip</a>' +
    (S.d.urges.length >= 5 ? SOS.pattern() : '') +
    (plans.length ? '<div class="card stack-s"><span class="label">My if-then plans</span>' + plans.map(function(p){ return '<div class="row"><span class="dot on"></span><span>' + UI.esc(p.text) + '</span></div>'; }).join('') + '</div>' : '') +
    Rs.info('triage') + Rs.info('ave') + Rs.info('long') + Rs.info('stim') + '</div>'};
});
Rs.tire = '<svg class="tire" id="tire" viewBox="0 0 150 150" aria-hidden="true"><g class="spin-g"><circle cx="75" cy="75" r="62" fill="none" stroke="#3A3A4C" stroke-width="22"/><circle cx="75" cy="75" r="62" fill="none" stroke="#55556B" stroke-width="22" stroke-dasharray="6 8"/>' +
  '<circle cx="75" cy="75" r="36" fill="#232330" stroke="#6B6B85" stroke-width="3"/><circle cx="75" cy="75" r="9" fill="#8A8AA3"/>' + [0, 72, 144, 216, 288].map(function(a){ return '<line x1="75" y1="75" x2="75" y2="45" stroke="#6B6B85" stroke-width="4" transform="rotate(' + a + ' 75 75)"/>'; }).join('') +
  '<g class="patch"><rect x="58" y="3" width="34" height="18" rx="5" fill="#A78BFA"/><path d="M64 8l4 8M70 8l4 8M76 8l4 8M82 8l4 8" stroke="#4C1D95" stroke-width="1.6"/></g></g></svg><div class="road"></div>';
UI.route('reset/tire', function(){
  if (UI.prefill) { Object.assign(UI.flow, UI.prefill); UI.prefill = null; }
  var f = UI.flow, s = f.s || 'patch', h = S.hour();
  if (!f.when) f.when = h < 5 ? 'Late night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 22 ? 'Evening' : 'Late night';
  if (!f.day) f.day = 'today';
  if (s === 'patch') return {html:'<div class="stack-l">' + UI.top('Flat tire', '#/reset', UI.why(['ave', 'selfcomp'], 'Why')) +
    '<div class="tire-stage">' + Rs.tire + '</div><div class="stack center"><span class="label">The Seneca Rule</span><p class="say">"I pardon you this time, but we keep moving forward."</p><p>Say it out loud. Then you\'re done with the guilt.</p></div>' +
    '<button class="btn primary block lg" data-a="tireStep" data-to="data">Said it</button></div>', mount:function(){ UI.vibe([30, 60, 30]); }};
  if (s === 'data') { f.onPick = function(){};
    return '<div class="stack-l">' + UI.top('Flat tire', '#/reset') + '<div class="stack-s"><span class="label">Three quick taps</span><h2>Data, not a verdict.</h2></div>' +
      '<div class="stack-s"><span class="label">Which day</span>' + UI.chips('day', ['today', 'yesterday'], ['Today', 'Yesterday']) + '</div>' +
      '<div class="stack-s"><span class="label">When</span>' + UI.chips('when', D.whens) + '</div>' +
      '<div class="stack-s"><span class="label">Where</span>' + UI.chips('where', D.places) + '</div>' +
      '<div class="stack-s"><span class="label">What were you feeling?</span>' + UI.chips('felt', D.halt) + '</div>' +
      '<button class="btn primary block lg" data-a="tireStep" data-to="plan" data-need="felt"' + (f.felt ? '' : ' disabled') + '>Next</button></div>'; }
  if (s === 'plan') { var sug = f.plan != null ? f.plan : (f.when === 'Late night' || f.where === 'In bed' ? D.planFor.late : D.planFor[f.felt] || D.planFor.Other);
    return '<div class="stack-l">' + UI.top('Flat tire', '#/reset', UI.why(['ifthen'], 'Why')) + '<div class="stack-s"><span class="label">One if-then plan</span><h2>Next time, what\'s the move?</h2><p>Edit it so it sounds like you.</p></div>' +
      '<textarea data-f="plan">' + UI.esc(sug) + '</textarea><button class="btn primary block lg" data-a="tireSave">Save plan ' + UI.xpTag('plan') + '</button></div>'; }
  return {sos:false, html:UI.done({t:'Patched. Keep driving.', s:'One tire, patched. The other three are fine. Nothing you built got erased.', xp:f.xp, to:'#/today', c1:'#C4B5FD', c2:'#7C3AED',
    extra:'<div>' + UI.why(['ave', 'selfcomp', 'shame'], 'Why a slip isn\'t a reset') + '</div>'})};
});
UI.act('tireStep', function(el){ UI.capture(); UI.step({s:el.dataset.to}); });
UI.act('tireSave', function(){
  UI.capture(); var f = UI.flow, plan = (f.plan || '').trim(), day = f.day === 'yesterday' ? S.addDays(S.today(), -1) : S.today();
  if (day < S.d.start) S.d.start = day; S.d.slips.push({t:Date.now(), day:day, when:f.when, where:f.where || null, felt:f.felt}); if (plan) S.d.plans.push({t:Date.now(), text:plan});
  f.xp = plan ? S.earn('plan') : (S.save(), 0); UI.step({s:'fin'});
});
/* Phone lockdown: make the trap harder to reach. */
Rs.plat = function(){ return UI.flow.plat || (window.P && P.ios() ? 'ios' : 'android'); };
Rs.shieldList = function(){ return D.shield[Rs.plat()]; };
Rs.shieldDone = function(){ return Rs.shieldList().filter(function(x){ return S.d.shield && S.d.shield[x.id]; }).length; };
Rs.shieldCard = function(){ var n = Rs.shieldDone(), m = Rs.shieldList().length;
  return '<a class="card tap row' + (n < m ? ' glow' : '') + '" href="#/reset/shield" style="color:inherit;text-decoration:none;gap:12px">' + D.tile('check', '#FB923C', 'lg') +
    '<div class="grow"><div class="row between"><h3>Lock down your phone</h3><span class="small faint">' + n + '/' + m + '</span></div><p class="small" style="margin-top:2px">Phone stays in your room? Make the trap harder to reach.</p></div></a>'; };
UI.route('reset/shield', function(){
  var pl = Rs.plat(), list = D.shield[pl], n = Rs.shieldDone();
  return {keepScroll:true, html:'<div class="stack">' + UI.top('Lock down your phone', '#/reset', UI.why(['situation'], 'Why')) +
    '<div class="stack-s"><h1>Make the trap harder to reach.</h1><p>Willpower at 1 AM loses. Setup wins. Do these once, +' + D.xp.shield + ' XP each.</p></div>' +
    '<div class="seg"><button class="' + (pl === 'ios' ? 'on' : '') + '" data-a="plat" data-v="ios">iPhone</button><button class="' + (pl === 'android' ? 'on' : '') + '" data-a="plat" data-v="android">Android</button></div>' +
    '<div class="card tight"><div class="row between"><span class="label">' + n + ' of ' + list.length + ' done</span>' + UI.evTag('street') + '</div><div class="bar" style="margin-top:8px"><i style="width:' + Math.round(n / list.length * 100) + '%"></i></div></div>' +
    list.map(function(x, i){ var on = !!S.d.shield[x.id];
      return '<div class="card stack-s"' + (on ? ' style="border-color:rgba(94,234,212,.4)"' : '') + '><div class="row" style="gap:12px"><span class="box' + (on ? ' on' : '') + '" style="font-size:12px;font-weight:800">' + (on ? UI.icon('check') : (i + 1)) + '</span><h3 class="grow">' + UI.esc(x.t) + '</h3>' + (on ? '<span class="small" style="color:#5EEAD4;font-weight:700">Done</span>' : '<span class="xp">+' + D.xp.shield + '</span>') + '</div>' +
        '<p class="small">' + UI.esc(x.h) + '</p>' + (on ? '' : '<button class="btn sm block" data-a="shield" data-v="' + x.id + '">' + UI.icon('check') + ' I did it</button>') + '</div>'; }).join('') +
    '<p class="small faint center">Menus move around between phone models. If a step looks different, search Settings for its last words.</p></div>'};
});
UI.act('plat', function(el){ UI.flow.plat = el.dataset.v; UI.render(); });
UI.act('shield', function(el){ var id = el.dataset.v; if (S.d.shield[id]) return; S.d.shield[id] = Date.now();
  var xp = S.earn('shield', id); UI.chime(); UI.toast('+' + xp + ' XP'); RW.toastNew(S.recent()); UI.render(); });
