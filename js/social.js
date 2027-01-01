/* Social: Phase 2, School & Social Mastery. */
var Soc = window.Soc = {};
Soc.chart = function(){
  var ms = S.missionStats(); if (!ms) return '<div class="card stack-s"><span class="label">Prediction vs. Reality</span><h3>No data yet.</h3><p class="small">Every mission starts with a prediction. After a few, this chart shows how often your brain\'s worst case actually happened.</p></div>';
  var list = S.d.missions.slice(-8), W = 320, rowH = 26, H = list.length * rowH + 34, x = function(v){ return 16 + v / 100 * (W - 32); }, rows = '';
  list.forEach(function(m, i){ var y = 22 + i * rowH;
    rows += '<line x1="' + x(m.pred) + '" y1="' + y + '" x2="' + x(m.actual) + '" y2="' + y + '" stroke="rgba(255,255,255,.25)" stroke-width="2"/>' +
      '<circle cx="' + x(m.pred) + '" cy="' + y + '" r="6" fill="#F9A8D4" opacity=".55"/><circle cx="' + x(m.actual) + '" cy="' + y + '" r="6" fill="#5EEAD4"/>'; });
  var axis = '<line x1="16" y1="' + (H - 8) + '" x2="' + (W - 16) + '" y2="' + (H - 8) + '" stroke="rgba(255,255,255,.12)"/><text x="16" y="' + (H + 6) + '" fill="rgba(255,255,255,.4)" font-size="10">0 fine</text><text x="' + (W - 16) + '" y="' + (H + 6) + '" fill="rgba(255,255,255,.4)" font-size="10" text-anchor="end">100 disaster</text>';
  return '<div class="card stack chart"><div class="row between"><span class="label">Prediction vs. Reality</span>' + UI.why(['exposure', 'liking', 'spotlight'], 'Why') + '</div>' +
    '<div class="grid2"><div class="stat"><span class="num" style="color:#F9A8D4">' + ms.pred + '</span><span class="label">Your brain predicted</span></div><div class="stat"><span class="num" style="color:#5EEAD4">' + ms.actual + '</span><span class="label">Reality</span></div></div>' +
    '<h3>The thing you feared happened ' + ms.yes + ' of ' + ms.n + ' time' + (ms.n > 1 ? 's' : '') + (ms.partly ? ' (partly ' + ms.partly + ')' : '') + '.</h3>' +
    '<svg class="plot" viewBox="0 0 ' + W + ' ' + (H + 10) + '" role="img" aria-label="Predicted versus actual badness for recent missions">' + rows + axis + '</svg>' +
    '<div class="legend"><span><i style="background:#F9A8D4;opacity:.6;border-radius:50%"></i>Predicted</span><span><i style="background:#5EEAD4;border-radius:50%"></i>What happened</span></div></div>';
};
Soc.ladder = function(){ var names = ['Warm-up', 'Easy', 'Medium', 'Heavy'];
  return '<div class="ladder">' + [1, 2, 3, 4].map(function(lv){ var ids = D.missions.map(function(m, i){ return m.lv === lv ? i : -1; }).filter(function(i){ return i > -1; }), done = ids.filter(function(i){ return Soc.count(i) > 0; }).length;
    return '<div class="rung' + (done === ids.length ? ' complete' : '') + '"><div class="bar"><i style="width:' + Math.round(done / ids.length * 100) + '%"></i></div><span>' + names[lv - 1] + ' ' + done + '/' + ids.length + '</span></div>'; }).join('') + '</div>'; };
Soc.count = function(i){ return S.d.missions.filter(function(m){ return m.id === i; }).length; };
UI.route('social', function(){
  var lvName = ['', 'Warm-up', 'Easy reps', 'Medium reps', 'Heavy reps'], ladder = '', mrow = function(m, i){ var n = Soc.count(i);
    return '<a class="item" href="#/social/mission/' + i + '" style="color:inherit;text-decoration:none"><span class="box' + (n ? ' on' : '') + '">' + (n ? UI.icon('check') : '') + '</span><div class="t"><b>' + UI.esc(m.t) + '</b><span>' + (n ? n + '× done · ' : '') + '+20 XP, awkward = +40</span></div><span class="chev">' + UI.icon('right') + '</span></a>';
  };
  if (UI.flow.all) [1, 2, 3, 4].forEach(function(lv){ ladder += '<div class="label" style="margin:12px 0 2px">' + lvName[lv] + '</div>' + D.missions.map(function(m, i){ return m.lv === lv ? mrow(m, i) : ''; }).join(''); });
  else ladder = D.missions.map(function(m, i){ return i; }).sort(function(x, y){ return Soc.count(x) - Soc.count(y) || D.missions[x].lv - D.missions[y].lv || x - y; }).slice(0, 3).map(function(i){ return mrow(D.missions[i], i); }).join('');
  ladder += '<button class="btn ghost block sm" data-a="misAll">' + (UI.flow.all ? 'Show less' : 'See all ' + D.missions.length + ' missions') + '</button>';
  var q = function(id, ic){ var c = D.cards[id]; return '<a class="card tap tight stack-s" href="#/social/card/' + id + '" style="display:block;color:inherit;text-decoration:none"><b style="font-size:14.5px;line-height:1.3;display:block">' + c.t + '</b><span class="small faint">' + c.a + '</span></a>'; };
  return '<div class="stack"><div class="top" style="align-items:flex-start"><div><span class="label">Phase 2 · External Aura</span><h1 style="margin-top:4px">School & Social Mastery</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    '<a class="card tap glow row" href="#/social/win" style="color:inherit;text-decoration:none;gap:12px">' + D.tile('spark', '#F472B6', 'lg') + '<div class="grow"><div class="row between"><h3>Log a Win</h3><span class="xp">+5 each</span></div><p class="small" style="margin-top:2px">Went out, danced, made eye contact? Count the reps that happened on their own.' + (WN.today().length ? ' · ' + WN.today().length + ' today' : '') + '</p></div></a>' +
    Soc.chart() +
    '<div class="grid2"><a class="card tap stack-s" href="#/social/ford" style="display:block;color:inherit;text-decoration:none">' + D.tile('social', '#818CF8') + '<span class="label">Mind blank?</span><h3>The F.O.R.D. Cheat Code</h3></a><a class="card tap stack-s" href="#/social/walk" style="display:block;color:inherit;text-decoration:none">' + D.tile('right', '#93C5FD') + '<span class="label">Dry answers?</span><h3>The Walk-Away</h3></a></div>' +
    '<div class="card"><div class="row between"><span class="label">Missions · The ladder</span>' + UI.why(['exposure', 'shameattack', 'strangers'], 'Why') + '</div><p class="small" style="margin-top:4px">Predict, go, log. Awkward reps earn double.</p>' + Soc.ladder() + ladder + '</div>' +
    '<a class="card tap row" href="#/social/card/loud" style="color:inherit;text-decoration:none;gap:12px">' + D.tile('calm', '#818CF8', 'lg') + '<div class="grow"><h3>Loud Head</h3><p class="small" style="margin-top:2px">Your head won\'t stop narrating? Flip the spotlight outward.</p></div>' + UI.icon('right') + '</a>' +
    '<div class="label">Quick cards</div><div class="grid2">' + ['slower', 'amor', 'three', 'mirror', 'madface', 'ego'].map(function(id){ return q(id); }).join('') + '</div>' +
    '<a class="card tap row" href="#/social/replies" style="color:inherit;text-decoration:none">' + UI.icon('copy') + '<div class="grow"><b>No-guilt replies</b><div class="small faint">Late to reply? Copy one and send it.</div></div>' + UI.icon('right') + '</a></div>';
});
UI.route('social/mission/:i', function(p){
  var i = +p.i, m = D.missions[i], f = UI.flow, s = f.s || 'predict'; if (!m) return UI.match(['social']).fn({});
  var head = UI.top('Mission', '#/social', UI.why(['exposure', 'selftalk'], 'Why')) + '<div class="card tight"><span class="label">Rung ' + m.lv + '</span><h3 style="margin-top:4px">' + UI.esc(m.t) + '</h3></div>';
  var dots = function(n){ return '<div class="steps">' + [1, 2, 3, 4].map(function(k){ return '<i class="' + (k <= n ? 'on' : '') + '"></i>'; }).join('') + '</div>'; };
  if (f.pred == null) f.pred = 60;
  if (s === 'predict') return '<div class="stack-l">' + head + '<div class="stack-s"><span class="label">1 · Predict</span><h2>What do you think will happen?</h2></div>' +
    '<textarea data-f="fear" placeholder="e.g. they\'ll look at me weird and I\'ll freeze">' + UI.esc(f.fear || '') + '</textarea>' +
    '<div class="card stack-s"><div class="row between"><span>How bad, 0 to 100?</span><b class="num" id="pv">' + f.pred + '</b></div><input type="range" min="0" max="100" step="5" value="' + f.pred + '" data-f="pred" data-out="pv" aria-label="Predicted badness"><div class="row between small faint"><span>Fine</span><span>Disaster</span></div></div>' +
    '<button class="btn primary block lg" data-a="misStep" data-to="pep">Locked in</button>' + dots(1) + '</div>';
  if (s === 'pep') return '<div class="stack-l">' + head + '<div class="card hero glow stack center"><span class="label">2 · Pep talk</span><p class="say">"' + UI.name() + ', you\'re just gathering data."</p><p class="small">Not performing. Not being funny. One data point, then you leave if you want.</p></div>' +
    '<button class="btn primary block lg" data-a="misStep" data-to="go">Ready</button>' + dots(2) + '</div>';
  if (s === 'go') return {html:'<div class="stack-l center">' + head + '<span class="label">3 · The 3-Second Rule</span><div class="num" id="cd" style="font-size:120px;line-height:1">3</div>' +
    '<p id="cdt">Move before your brain builds the list of reasons not to.</p><button class="btn primary block lg" data-a="misStep" data-to="log" id="did" hidden>I did it. Log it</button><a class="btn ghost block" href="#/social">Not now</a>' + dots(3) + '</div>',
    mount:function(){ var n = 3, el = document.getElementById('cd'); UI.vibe(30); UI.every(function(){ n--; if (!el) return; if (n > 0) { el.textContent = n; UI.vibe(30); } else if (n === 0) { el.textContent = 'GO'; UI.vibe([60, 40, 60]); UI.chime(); document.getElementById('cdt').textContent = 'Go do it now. Come back after.'; document.getElementById('did').hidden = false; } }, 1000); }};
  if (s === 'log') { if (f.actual == null) f.actual = 20; if (f.lk == null) f.lk = 50; f.onPick = function(){};
    return '<div class="stack-l">' + head + '<div class="stack-s"><span class="label">4 · Log the data</span><h2>What actually happened?</h2></div>' +
      '<textarea data-f="what" placeholder="Just the facts">' + UI.esc(f.what || '') + '</textarea>' +
      '<div class="stack-s"><span class="label">Did what you feared happen?</span>' + UI.chips('hap', ['no', 'partly', 'yes'], ['No', 'Partly', 'Yes']) + '</div>' +
      '<div class="card stack-s"><div class="row between"><span>How bad was it really?</span><b class="num" id="av">' + f.actual + '</b></div><input type="range" min="0" max="100" step="5" value="' + f.actual + '" data-f="actual" data-out="av" aria-label="Actual badness"><div class="small faint">You predicted ' + f.pred + '.</div></div>' +
      '<div class="card stack-s"><div class="row between"><span>Liking Gap Check: how much did they like talking to you?</span><b class="num" id="lv">' + f.lk + '</b></div><input type="range" min="0" max="100" step="5" value="' + f.lk + '" data-f="lk" data-out="lv" aria-label="Guess how much they liked it"></div>' +
      '<div class="stack-s"><span class="label">Was it awkward?</span>' + UI.chips('awk', ['yes', 'no'], ['Yes, it was awkward', 'Not really']) + '</div>' +
      '<button class="btn primary block lg" data-a="misSave" data-i="' + i + '" data-need="hap"' + (f.hap ? '' : ' disabled') + '>Save the rep</button>' + dots(4) + '</div>'; }
  var awk = f.awk === 'yes', diff = f.pred - f.actual;
  return {sos:false, html:UI.done({t:awk ? 'Good. I needed that heavy weight practice.' : 'Rep logged.', s:(awk ? 'Awkward reps count double. That\'s Amor Fati. ' : '') + 'You predicted ' + f.pred + '. Reality: ' + f.actual + (diff > 0 ? '. Your brain overestimated by ' + diff + ' points.' : '.'),
    xp:D.xp[awk ? 'missionAwk' : 'mission'], to:'#/social', btn:'Back to Social', c1:'#93C5FD', c2:'#8B5CF6',
    extra:'<div class="card tight small" style="text-align:left">Liking Gap: you guessed ' + f.lk + '. In studies, people consistently guess lower than the other person\'s real rating. The true number is probably higher.</div>'})};
});
UI.act('misStep', function(el){ UI.capture(); UI.flow.pred = +UI.flow.pred; UI.step({s:el.dataset.to}); });
UI.act('misSave', function(el){
  UI.capture(); var f = UI.flow, awk = f.awk === 'yes';
  S.d.missions.push({t:Date.now(), id:+el.dataset.i, pred:+f.pred, actual:+f.actual, hap:f.hap, awk:awk, lk:+f.lk, fear:f.fear || '', what:f.what || ''});
  S.earn(awk ? 'missionAwk' : 'mission'); UI.chime(true); UI.vibe([40, 40, 120]); UI.step({s:'fin'});
});
Soc.fc = function(c, back){
  if (back) return '<div class="fc back" aria-hidden="true"></div>';
  return '<div class="fc' + (back ? ' back' : '') + '"' + (back ? ' aria-hidden="true"' : ' id="fc"') + '><div class="row between"><span class="letter">' + c.k + '</span><span class="tag">' + (c.pretzel ? 'Pretzel Mode' : c.n) + '</span></div>' +
    '<p class="say" style="font-size:22px">' + (c.k === 'P' ? '' : '"') + UI.esc(c.o) + (c.k === 'P' ? '' : '"') + '</p><div class="stack-s"><span class="label">Then follow up</span>' + c.f.map(function(x){ return '<div class="row"><span class="dot on"></span><span>"' + UI.esc(x) + '"</span></div>'; }).join('') + '</div>' +
    '<p class="small faint" style="margin-top:auto">Let them do 80% of the talking.</p></div>';
};
UI.route('social/ford', function(){
  var f = UI.flow, k = f.k || 0, n = D.ford.length, done = S.doneToday(['ford']);
  return {html:'<div class="stack">' + UI.top('The F.O.R.D. Cheat Code', '#/social', UI.why(['questions', 'selfdisclose'], 'Why')) +
    '<p>Mind went blank? Ask about <b>F</b>amily/Friends, <b>O</b>ccupation (school), <b>R</b>ecreation, or <b>D</b>reams. Swipe for more.</p>' +
    '<div class="deck" id="deck">' + Soc.fc(D.ford[(k + 1) % n], true) + Soc.fc(D.ford[k]) + '</div>' +
    '<div class="row between"><button class="icon-btn" data-a="fordGo" data-d="-1" aria-label="Previous card">' + UI.icon('back') + '</button><span class="small faint num">' + (k + 1) + ' / ' + n + '</span><button class="icon-btn" data-a="fordGo" data-d="1" aria-label="Next card">' + UI.icon('right') + '</button></div>' +
    '<div class="card tight stack-s"><span class="label">Follow-ups that work anywhere</span>' + D.followups.map(function(x){ return '<div>"' + UI.esc(x) + '"</div>'; }).join('') + '</div>' +
    '<button class="btn block" data-a="logCard" data-k="ford"' + (done ? ' disabled' : '') + '>' + (done ? 'Logged today' : 'Used it today ' + UI.xpTag('ford')) + '</button></div>',
    mount:function(){ var el = document.getElementById('fc'), sx = null, dx = 0;
      el.addEventListener('pointerdown', function(e){ sx = e.clientX; el.style.transition = 'none'; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', function(e){ if (sx == null) return; dx = e.clientX - sx; el.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 25 + 'deg)'; });
      var up = function(){ if (sx == null) return; sx = null; el.style.transition = ''; if (Math.abs(dx) > 70) Soc.ford(dx < 0 ? 1 : -1); else el.style.transform = ''; dx = 0; };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }};
});
Soc.ford = function(d){ var n = D.ford.length; UI.flow.k = ((UI.flow.k || 0) + d + n) % n; UI.vibe(10); UI.render(); };
UI.act('fordGo', function(el){ Soc.ford(+el.dataset.d); });
UI.act('logCard', function(el){ var k = el.dataset.k; if (S.doneToday([k])) return; var xp = S.earn(k); UI.chime(); UI.pop(el, xp); RW.toastNew(S.recent()); el.disabled = true; el.textContent = 'Done today'; });
Soc.W = {start:['Ask one question.', 'Anything real. F.O.R.D. if your mind is blank.', [['Real answer', 'open'], ['One-word answer', 'dry']]],
  dry:['Make one observation.', 'About the place, the moment, or what\'s in front of them. Pretzel Mode.', [['They open up', 'open'], ['Still nothing', 'out']]],
  open:['Nice. Follow up.', 'Ask a follow-up and let them do 80% of the talking.', [['Done', 'end']]],
  out:['"Alright, good seeing you."', 'And walk away. Energy protected. That\'s not rejection. It\'s data: they weren\'t in the mood.', [['Done', 'end']]]};
UI.route('social/walk', function(){
  var f = UI.flow, path = f.path || ['start'], last = path[path.length - 1];
  if (last === 'end') return {html:UI.done({t:'No interviews.', s:'You gave it two honest shots and kept your energy. That\'s the whole rule.', xp:f.xpGot || 0, to:'#/social', btn:'Back to Social', c1:'#93C5FD', c2:'#8B5CF6'})};
  return '<div class="stack">' + UI.top('The Walk-Away', '#/social', UI.why(['questions', 'safety'], 'Why')) + '<div class="stack-s"><span class="label">The Rule of Two</span><h2>No interviews.</h2><p>Tap what actually happens.</p></div>' +
    path.map(function(id, i){ var n = Soc.W[id], cur = i === path.length - 1;
      return (i ? '<div class="flow-line"></div>' : '') + '<div class="flow-node stack-s"' + (cur ? ' style="border-color:var(--accent)"' : '') + '><h3>' + n[0] + '</h3><p class="small">' + n[1] + '</p>' +
        (cur ? '<div class="grid2" style="margin-top:8px">' + n[2].map(function(o){ return '<button class="btn sm" data-a="walk" data-v="' + o[1] + '">' + o[0] + '</button>'; }).join('') + '</div>' : '') + '</div>'; }).join('') +
    (path.length > 1 ? '<button class="btn ghost block" data-a="walkReset">Start over</button>' : '') + '</div>';
});
UI.act('walk', function(el){ var f = UI.flow; f.path = (f.path || ['start']).concat(el.dataset.v); if (el.dataset.v === 'end' && !S.doneToday(['walk'])) { f.xpGot = S.earn('walk'); UI.chime(); } UI.keepY = true; UI.refresh(); });
UI.act('walkReset', function(){ UI.flow.path = ['start']; UI.render(); });
UI.route('social/card/:id', function(p){
  var c = D.cards[p.id]; if (!c) return UI.match(['social']).fn({}); var f = UI.flow, done = S.doneToday([c.xp]);
  if (c.chips) f.onPick = function(){ UI.keepY = true; UI.refresh(); };
  var ego = c.chips ? UI.chips('shield', c.chips) + (f.shield ? '<div class="card tight glow"><p style="color:var(--fg)">Protecting yourself from ' + UI.esc(f.shield) + '. That\'s the shield. Put it down for one sentence and gather data instead.</p></div>' : '') : '';
  return '<div class="stack-l">' + UI.top('Quick card', '#/social', UI.why(c.why, 'Why')) +
    '<div class="stack-s"><div class="row between wrap"><span class="label">' + UI.esc(c.a) + '</span>' + UI.evTag(c.ev) + '</div><h1>' + UI.esc(c.t) + '</h1></div>' +
    '<div class="card hero stack">' + c.b.map(function(x, i){ return i === 0 ? '<p class="say" style="font-size:21px">' + UI.esc(x) + '</p>' : '<p>' + UI.esc(x) + '</p>'; }).join('') + '</div>' + ego +
    '<button class="btn primary block lg" data-a="logCard" data-k="' + c.xp + '"' + (done || (c.chips && !f.shield) ? ' disabled' : '') + (c.chips ? ' data-need="shield"' : '') + '>' + (done ? 'Logged today' : UI.esc(c.btn) + ' ' + UI.xpTag(c.xp)) + '</button></div>';
});
UI.route('social/replies', function(){
  return '<div class="stack">' + UI.top('No-guilt replies', '#/social', UI.why(['fawning'], 'Why')) +
    '<div class="card stack-s"><span class="label">The Texting Paradox</span><p>Replying to her instantly was a survival move. Friends don\'t need bomb defusal. A late, short reply is still a reply, and nobody is keeping score.</p></div>' +
    D.replies.map(function(r){ return '<button class="card tap row" style="width:100%;text-align:left" data-a="copy" data-text="' + UI.esc(r) + '"><span class="grow" style="color:var(--fg)">' + UI.esc(r) + '</span>' + UI.icon('copy') + '</button>'; }).join('') +
    '<p class="small faint center">Tap to copy. Then paste and send.</p></div>';
});
UI.act('misAll', function(){ UI.flow.all = !UI.flow.all; UI.keepY = true; UI.refresh(); });
