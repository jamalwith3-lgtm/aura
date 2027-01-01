/* Progress: everything you're tracking, in one visual place. */
var PG = window.PG = {};
PG.mini = function(day, size){ /* 4 rings for one day: full color when that daily item was done */
  var R = [44, 35, 26, 17], out = '';
  RW.daily().forEach(function(it, i){ var col = (D.look[it.id] || [0, '#5EEAD4'])[1], on = S.doneOn(day, it.done);
    out += '<circle cx="50" cy="50" r="' + R[i] + '" fill="none" stroke="' + col + '" stroke-width="7" opacity="' + (on ? 1 : 0.16) + '"' + (on ? ' style="filter:drop-shadow(0 0 3px ' + col + ')"' : '') + '/>'; });
  return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true">' + out + '</svg>';
};
PG.xpOn = function(day){ var xp = 0; S.d.log.forEach(function(e){ if (S.dayKey(e.t) === day) xp += e.xp || 0; }); return xp; };
PG.xpWeek = function(){ var n = 0; for (var i = 0; i < 7; i++) n += PG.xpOn(S.addDays(S.today(), -i)); return n; };
PG.on = function(list, day){ return list.filter(function(x){ return (x.day || S.dayKey(x.t)) === day; }).length; };
PG.week = function(){ var out = '', closed = 0;
  for (var i = 6; i >= 0; i--) { var d = S.addDays(S.today(), -i), n = RW.dayDone(d); closed += n;
    out += '<button class="pday' + (i === 0 ? ' today' : '') + (n === 4 ? ' all4' : '') + '" data-a="dayInfo" data-v="' + d + '" aria-label="' + d + ': ' + n + ' of 4">' + PG.mini(d, 40) + '<span>' + 'SMTWTFS'[S.fromKey(d).getDay()] + '</span></button>'; }
  return {html:'<div class="pweek">' + out + '</div>', closed:closed};
};
PG.tile = function(n, l, c, go){ return '<a class="ptile" href="' + go + '" style="--c:' + c + '"><b>' + n + '</b><span>' + l + '</span></a>'; };
PG.pvr = function(ms){ var bar = function(v, c, l){ return '<div class="pvr"><span>' + l + '</span><div class="bar"><i style="width:' + v + '%;background:' + c + '"></i></div><b>' + v + '</b></div>'; };
  return '<div class="card stack-s"><span class="label">Prediction vs. reality</span>' + bar(ms.pred, '#F9A8D4', 'Predicted') + bar(ms.actual, '#5EEAD4', 'Reality') +
    '<p class="small">The thing you feared happened ' + ms.yes + ' of ' + ms.n + ' time' + (ms.n === 1 ? '' : 's') + '.</p></div>'; };
UI.route('progress', function(){
  var wk = PG.week(), lv = S.level(S.d.xp), mf = S.monthFree(), ms = S.missionStats(), got = RW.B.filter(function(b){ return S.d.badges[b.id]; }).length;
  var wkFrom = S.fromKey(S.addDays(S.today(), -6)).getTime(), urgesWk = S.d.urges.filter(function(u){ return u.t >= wkFrom; }).length;
  var month = new Date().toLocaleString('en', {month:'long'});
  return '<div class="stack">' + UI.top('Progress', '#/today') +
    '<div class="card hero stack"><div class="row between"><span class="label">This week</span><span class="small" style="color:#5EEAD4;font-weight:700">' + wk.closed + ' of 28 rings</span></div>' + wk.html +
      '<p class="small faint center">Tap a day to see what you did.</p></div>' +
    '<div class="card stack-s"><div class="row between"><span class="label">XP, last 7 days</span><b class="num" style="font-size:18px">' + PG.xpWeek() + ' XP</b></div>' + Today.week() +
      '<div class="bar xpbar" style="margin-top:10px"><i style="width:' + Math.round(lv.prog * 100) + '%"></i></div><div class="row between small faint" style="margin-top:4px"><span>Level ' + (lv.i + 1) + ' · ' + lv.n + '</span><span>' + (D.levels[lv.i + 1] ? (lv.next - S.d.xp) + ' to Level ' + (lv.i + 2) : 'Max level') + '</span></div></div>' +
    '<span class="label">The habit</span><div class="grid3">' + PG.tile(mf.free + '<small>/' + mf.total + '</small>', 'Free in ' + month, '#A78BFA', '#/reset') + PG.tile(S.longestRun(), 'Longest run', '#C4B5FD', '#/reset') + PG.tile(urgesWk, 'Urges surfed this week', '#8B5CF6', '#/reset') + '</div>' +
    '<div class="card stack-s"><span class="label">' + month + '</span>' + Rs.heat(S.today().slice(0, 7)) + '</div>' +
    '<span class="label">Social</span><div class="grid3">' + PG.tile(S.d.missions.length, 'Missions done', '#60A5FA', '#/social') + PG.tile(ms ? ms.awk : 0, 'Awkward reps', '#F472B6', '#/social') + PG.tile(WN.total(), 'Wins logged', '#FBBF24', '#/social/win') + '</div>' +
    (ms ? PG.pvr(ms) : '') +
    '<a class="card tap stack-s" href="#/badges" style="display:block;color:inherit;text-decoration:none"><div class="row between"><span class="label">Badges</span><span class="small faint">' + got + ' of ' + RW.B.length + ' ›</span></div><div class="bar"><i style="width:' + Math.round(got / RW.B.length * 100) + '%"></i></div></a></div>';
});
UI.act('dayInfo', function(el){
  var d = el.dataset.v, slip = !!S.slipMap()[d], label = S.fromKey(d).toLocaleDateString('en', {weekday:'long', month:'short', day:'numeric'});
  var rows = RW.daily().map(function(it){ var on = S.doneOn(d, it.done), lk = D.look[it.id] || ['spark', '#93C5FD'];
    return '<div class="item" style="cursor:default">' + D.tile(on ? 'check' : lk[0], lk[1], on ? 'done' : '') + '<div class="t"><b>' + it.t + '</b><span>' + (on ? 'Done' : 'Not done') + '</span></div></div>'; }).join('');
  var st = function(n, l){ return '<div class="stat center"><span class="num">' + n + '</span><span class="label">' + l + '</span></div>'; };
  UI.sheet('<div class="stack"><div class="row" style="gap:12px">' + PG.mini(d, 60) + '<div><span class="label">' + label + '</span><h2>+' + PG.xpOn(d) + ' XP</h2></div></div>' +
    '<div class="card list-card">' + rows + '</div><div class="grid3">' + st(PG.on(S.d.urges, d), 'Urges surfed') + st((S.d.wins[d] || []).length + PG.on(S.d.missions, d), 'Real-life reps') + st(slip ? 'Patched' : 'Free', 'The habit') + '</div>' +
    '<button class="btn block" data-a="closeSheet">Close</button></div>');
});
