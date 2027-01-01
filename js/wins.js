/* Log a Win: real-life reps, logged after a night out or a school day. +5 XP each, once per win per day. */
var WN = window.WN = {};
WN.today = function(){ return S.d.wins[S.today()] || []; };
WN.total = function(){ return Object.keys(S.d.wins).reduce(function(n, k){ return n + S.d.wins[k].length; }, 0); };
WN.chip = function(w, on, done){
  return '<button class="win' + (on ? ' on' : '') + (done ? ' done' : '') + '" style="--wc:' + w.c + '" data-a="winTog" data-v="' + w.id + '" aria-pressed="' + on + '"' + (done ? ' disabled' : '') + '>' +
    '<span class="win-ic">' + UI.icon(done ? 'check' : w.ic) + '</span><span>' + UI.esc(w.t) + '</span></button>';
};
UI.route('social/win', function(){
  var f = UI.flow, had = WN.today(); if (!f.pick) f.pick = [];
  if (f.fin) { var all = WN.today();
    return {sos:false, html:'<div class="stack">' + UI.top('Log a Win', '#/social') + '<div class="center stack">' + UI.burstOrb('#F472B6', '#60A5FA', '110px') +
      '<span class="label">Today\'s reel</span><h1><span class="num">' + all.length + '</span> real-life win' + (all.length === 1 ? '' : 's') + '</h1>' +
      '<p>Your brain will replay the awkward 5 seconds. This is the rest of the footage.</p></div>' +
      '<div class="wins">' + all.map(function(id){ return WN.chip(D.winById[id], true, true); }).join('') + '</div>' +
      (f.xp ? RW.block(S.recent()) : '') + '<a class="btn primary block lg" href="#/today">Back to real life</a></div>'}; }
  var n = f.pick.length;
  return '<div class="stack">' + UI.top('Log a Win', '#/social', UI.why(['postevent', 'exposure'], 'Why')) +
    '<div class="stack-s"><span class="label">After you go out</span><h1>What did you actually do?</h1><p>Tap everything that happened today, even the small stuff. ' + D.xp.win + ' XP each.</p></div>' +
    '<div class="wins">' + D.wins.map(function(w){ var done = had.indexOf(w.id) > -1; return WN.chip(w, done || f.pick.indexOf(w.id) > -1, done); }).join('') + '</div>' +
    '<button class="btn primary block lg" data-a="winSave" id="winSave"' + (n ? '' : ' disabled') + '>' + (n ? 'Log ' + n + ' win' + (n === 1 ? '' : 's') + ' · +' + n * D.xp.win + ' XP' : 'Tap what happened') + '</button></div>';
});
UI.act('winTog', function(el){
  var f = UI.flow, v = el.dataset.v, i = f.pick.indexOf(v); if (i > -1) f.pick.splice(i, 1); else f.pick.push(v);
  el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', i < 0); UI.vibe(10);
  var b = document.getElementById('winSave'), n = f.pick.length; b.disabled = !n;
  b.textContent = n ? 'Log ' + n + ' win' + (n === 1 ? '' : 's') + ' · +' + n * D.xp.win + ' XP' : 'Tap what happened';
});
UI.act('winSave', function(){
  var f = UI.flow, day = S.today(), had = WN.today(), add = f.pick.filter(function(id){ return D.winById[id] && had.indexOf(id) < 0; });
  if (!add.length) return; S.d.wins[day] = had.concat(add); var start = S.d.xp;
  add.slice(0, -1).forEach(function(id){ S.d.log.push({t:Date.now(), k:'win', xp:D.xp.win, n:id}); S.d.xp += D.xp.win; });
  S.earn('win', add[add.length - 1]); var up = S.level(S.d.xp).n;
  S.last.xp = add.length * D.xp.win; S.last.before = start; S.last.up = up !== S.level(start).n ? up : null;
  UI.chime(true); UI.step({fin:true, xp:S.last.xp});
});
