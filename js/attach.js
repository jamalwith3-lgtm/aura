/* Getting attached fast: Crush Check and Attention Cup. No names and no notes about her are saved. */
var AT = window.AT = {};
/* Fixed, simple scoring. It's a street rule, not mind reading. */
AT.score = function(f){
  var sig = f.sig || [], strong = sig.filter(function(id){ return D.sigById[id].s === 2; }).length, weak = sig.length - strong;
  var sc = strong * 2 + weak * 0.5 + (f.every === 'no' ? 1 : 0) - (f.every === 'yes' ? 2 : 0);
  return {sc:Math.max(0, sc), strong:strong, lvl:sc >= 6 ? 2 : sc >= 2 ? 1 : 0};
};
AT.toggles = function(key, list){ var on = UI.flow[key] || [];
  return '<div class="chips">' + list.map(function(x){ var o = on.indexOf(x.id) > -1; return '<button class="chip' + (o ? ' on' : '') + '" aria-pressed="' + o + '" data-a="tog" data-k="' + key + '" data-v="' + x.id + '">' + UI.esc(x.t) + '</button>'; }).join('') + '</div>'; };
UI.act('tog', function(el){ var f = UI.flow, k = el.dataset.k, v = el.dataset.v, a = (f[k] || []).slice(), i = a.indexOf(v);
  if (i > -1) a.splice(i, 1); else a.push(v); f[k] = a; var on = i < 0; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); UI.vibe(8); });
AT.dots = function(n){ return '<div class="steps">' + [1, 2, 3].map(function(k){ return '<i class="' + (k <= n ? 'on' : '') + '"></i>'; }).join('') + '</div>'; };
UI.route('unlearn/crush', function(){
  var f = UI.flow, s = f.s || 'facts';
  if (s === 'facts') { f.onPick = function(){};
    return '<div class="stack-l">' + UI.top('Crush Check', '#/unlearn', UI.why(['overperceive', 'flirtdetect'], 'Why')) +
      '<div class="stack-s"><span class="label">Step 1 · Facts only</span><h1>What actually happened?</h1><p>Tap everything that\'s true. No names needed.</p></div>' + AT.toggles('sig', D.signals) +
      '<div class="stack-s"><span class="label">Does she act like this with most people?</span>' + UI.chips('every', ['yes', 'no', 'unsure'], ['Yes', 'No', 'Not sure']) + '</div>' +
      '<button class="btn primary block lg" data-a="crNext" data-to="her">Next</button>' + AT.dots(1) + '</div>'; }
  if (s === 'her') { if (f.pull == null) f.pull = 6;
    return '<div class="stack-l">' + UI.top('Crush Check', '#/unlearn', UI.why(['reciprocal', 'scarcity'], 'Why')) +
      '<div class="stack-s"><span class="label">Step 2 · Her, not the attention</span><h1>Name 3 things you like about her.</h1><p>Not how she treats you. Things about her: what she\'s into, how she thinks, what she\'s like with other people.</p></div>' +
      [0, 1, 2].map(function(i){ return '<input type="text" data-f="l' + i + '" value="' + UI.esc(f['l' + i] || '') + '" placeholder="' + (i + 1) + '." aria-label="Thing ' + (i + 1) + '" autocomplete="off" maxlength="80">'; }).join('') +
      '<p class="small faint">Can\'t fill all 3? That\'s useful data too. Nothing you type here is saved.</p>' +
      '<div class="card stack-s"><div class="row between"><span>How much is she on your mind?</span><b class="num" id="pv">' + f.pull + '</b></div><input type="range" min="0" max="10" value="' + f.pull + '" data-f="pull" data-out="pv" aria-label="How much she is on your mind"><div class="row between small faint"><span>Barely</span><span>All the time</span></div></div>' +
      '<button class="btn primary block lg" data-a="crDone">See the read ' + (S.doneToday(['crush']) ? '' : UI.xpTag('crush')) + '</button>' + AT.dots(2) + '</div>'; }
  return AT.result();
});
UI.act('crNext', function(el){ UI.capture(); var f = UI.flow;
  if (!(f.sig || []).length) { UI.toast('Tap at least one thing that happened'); return; } if (!f.every) { UI.toast('Pick yes, no, or not sure'); return; }
  UI.step({s:el.dataset.to}); });
AT.READ = [
  {t:'Friendly. A good thing, not a promise.', n:'Enjoy it for what it is. Keep talking to lots of people so one person doesn\'t become everything.'},
  {t:'Maybe. Too early to tell.', n:'Keep being friendly and talk a few more times. Notice whether she starts conversations too. A pattern tells you more than one moment.'},
  {t:'Some real signals.', n:'Test it the respectful way with a low-stakes invite, like a group hangout or food after school. Her answer is the data. A no or a dry reply means the Rule of Two: walk away with your head up.'}
];
AT.gauge = function(sc){ var pct = Math.round(Math.min(1, sc / 8) * 100);
  return '<div class="gauge"><div class="gauge-bar"><i style="left:' + pct + '%"></i></div><div class="row between small faint"><span>Friendly</span><span>Maybe</span><span>Real signals</span></div></div>'; };
AT.result = function(){
  var f = UI.flow, r = f.r || AT.score(f), rd = AT.READ[r.lvl], likes = f.likes || 0, pull = +f.pull || 0;
  var her = likes < 3 ? 'You named ' + likes + ' of 3 things about her. Right now it might be the attention you like, not her yet. That\'s The Void: the feeling of being chosen. Normal, and it fades as your cup fills.'
    : 'You named 3 real things about her. That\'s a real start. Keep getting to know her as a person.';
  var head = pull >= 7 ? (r.lvl < 2 ? 'She\'s taking more space in your head than the facts do. When the loop starts, label it "wanting" and let it float by.' : 'Big feelings and some real signals. Go slow. A few weeks of real conversations tell you more than any guess.') : '';
  var col = ['#5EEAD4', '#FBBF24', '#F472B6'][r.lvl];
  return {sos:false, html:'<div class="stack">' + UI.top('Crush Check', '#/unlearn', UI.why(['overperceive', 'flirtdetect', 'uncertainty', 'reciprocal'], 'Why')) +
    '<div class="card hero stack center" style="border-color:' + col + '66"><span class="label">The read</span>' + AT.gauge(r.sc) + '<h2 style="color:' + col + '">' + rd.t + '</h2><p class="small" style="color:var(--fg)">' + rd.n + '</p></div>' +
    '<div class="card tight row" style="gap:12px">' + D.tile('heart', '#F472B6') + '<p class="small grow" style="color:var(--fg)">' + her + '</p></div>' +
    (head ? '<a class="card tight row" href="#/calm/cloud" style="gap:12px;color:inherit;text-decoration:none">' + D.tile('calm', '#38BDF8') + '<p class="small grow" style="color:var(--fg)">' + head + '</p>' + UI.icon('right') + '</a>' : '') +
    '<p class="small faint center">No checklist can read minds. Whatever the read, her no is a full answer and her comfort comes first.</p>' +
    (f.xp ? RW.block(S.recent()) : '') + '<a class="btn primary block lg" href="#/unlearn">Done</a></div>'};
};
UI.act('crDone', function(){
  UI.capture(); var f = UI.flow, r = AT.score(f), likes = [f.l0, f.l1, f.l2].filter(function(x){ return (x || '').trim(); }).length;
  S.d.crush.push({t:Date.now(), n:(f.sig || []).length, strong:r.strong, every:f.every, likes:likes, pull:+f.pull || 0, lvl:r.lvl});
  var xp = S.doneToday(['crush']) ? 0 : S.earn('crush'); if (!xp) { S.save(); RW.check(); }
  ['l0', 'l1', 'l2'].forEach(function(k){ delete f[k]; }); if (xp) UI.chime(true);
  UI.step({s:'fin', r:r, likes:likes, xp:xp});
});
/* Attention Cup: one colored layer per different source of good attention in the last 7 days. */
AT.src = {}; D.sources.forEach(function(x){ AT.src[x.id] = x; });
AT.week = function(){ var seen = {}, list = []; for (var i = 0; i < 7; i++) { (S.d.cup[S.addDays(S.today(), -i)] || []).forEach(function(id){ if (AT.src[id] && !seen[id]) { seen[id] = 1; list.push(id); } }); } return list; };
AT.cupSvg = function(ids, uid, px){
  var top = 16, bot = 140, band = (bot - top - 10) / D.sources.length, layers = '', lvl = bot - ids.length * band;
  ids.forEach(function(id, i){ layers += '<rect x="0" y="' + (bot - (i + 1) * band).toFixed(1) + '" width="120" height="' + (band + 0.8).toFixed(1) + '" fill="' + AT.src[id].c + '" opacity=".88"/>'; });
  var wave = ids.length ? '<path class="cup-wave" d="M0 ' + lvl.toFixed(1) + ' q15 -5 30 0 t30 0 t30 0 t30 0 V' + (lvl + 6).toFixed(1) + ' H0 Z" fill="' + AT.src[ids[ids.length - 1]].c + '"/>' : '';
  var glass = 'M17 14 H103 L94 136 Q93 142 87 142 H33 Q27 142 26 136 Z';
  return '<svg class="cup" viewBox="0 0 120 150" width="' + px + '" height="' + Math.round(px * 1.25) + '" aria-hidden="true"><defs><clipPath id="cup-' + uid + '"><path d="' + glass + '"/></clipPath></defs>' +
    '<g clip-path="url(#cup-' + uid + ')"><rect width="120" height="150" fill="rgba(255,255,255,.05)"/>' + layers + wave + '</g><path d="' + glass + '" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M28 28 L24 120" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-linecap="round"/></svg>';
};
UI.route('unlearn/cup', function(){
  var f = UI.flow, today = S.today(); if (!f.src) f.src = (S.d.cup[today] || []).slice();
  var wk = AT.week(), done = S.doneToday(['cup']);
  var go = [[10, 'Text a friend first'], [11, 'Invite a friend to play'], [7, 'Join a group conversation']].map(function(m){
    return '<a class="item" href="#/social/mission/' + m[0] + '" style="color:inherit;text-decoration:none">' + D.tile('social', '#60A5FA') + '<div class="t"><b>' + m[1] + '</b><span>Social mission</span></div><span class="xp">+20</span></a>'; }).join('');
  return '<div class="stack">' + UI.top('Attention Cup', '#/unlearn', UI.why(['scarcity', 'lonely', 'strangers'], 'Why')) +
    '<div class="card hero row" style="gap:16px">' + AT.cupSvg(wk, 'big', 88) + '<div class="grow stack-s"><span class="label">Last 7 days</span><h2>' + wk.length + ' of ' + D.sources.length + ' sources</h2>' +
    '<p class="small">When one person is your only source of attention, she feels like everything. More sources, calmer head.</p></div></div>' +
    '<div class="stack-s"><span class="label">Who gave you good attention today?</span>' + AT.toggles('src', D.sources) + '</div>' +
    '<button class="btn primary block lg" data-a="cupSave">' + (done ? 'Update today' : 'Fill the cup ' + UI.xpTag('cup')) + '</button>' +
    '<div class="card list-card"><div style="padding-top:8px"><span class="label">Fill it on purpose</span></div>' + go + '</div></div>';
});
UI.act('cupSave', function(el){
  var f = UI.flow, list = (f.src || []).filter(function(id, i, a){ return AT.src[id] && a.indexOf(id) === i; });
  if (!list.length) { UI.toast('Tap at least one'); return; }
  S.d.cup[S.today()] = list; var xp = S.doneToday(['cup']) ? 0 : S.earn('cup'); if (!xp) { S.save(); RW.check(); }
  UI.keepY = true; UI.refresh(); if (xp) { UI.chime(); UI.pop(document.querySelector('[data-a=cupSave]'), xp); RW.toastNew(S.recent()); } else UI.toast('Updated');
});
