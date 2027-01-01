/* SOS: Label the Urge + The 90-Second Dopamine Repair + the Urge Wave. Flow state survives a trip to the block game. */
var SOS = window.SOS = {};
SOS.fresh = function(){ var f = UI.flow; if (!f.t0 || Date.now() - f.t0 > 30 * 6e4) UI.flow = {s:'label', t0:Date.now(), reps:0, s0:7}; };
SOS.mmss = function(sec){ sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + S.pad(sec % 60); };
SOS.letter = function(){ return S.d.letter ? '<div class="card tight stack-s" style="border-color:rgba(94,234,212,.3)"><span class="label">From calm you</span><p style="color:var(--fg);white-space:pre-wrap">' + UI.esc(S.d.letter) + '</p></div>' : ''; };
SOS.label = function(){
  var f = UI.flow; f.onPick = function(){ UI.capture(); UI.keepY = true; UI.refresh(); };
  var say = f.feel ? '<div class="card glow stack"><span class="label">Say it out loud</span><p class="say">"I\'m feeling <em>' + UI.esc(f.feel) + '</em>, and my brain wants a quick escape."</p>' +
    '<div class="stack-s"><div class="row between"><span class="small">How strong is it right now?</span><b class="num" id="s0v">' + f.s0 + '</b></div><input type="range" min="0" max="10" value="' + f.s0 + '" data-f="s0" data-out="s0v" aria-label="Urge strength 0 to 10"></div></div>' : '';
  return '<div class="stack-l">' + UI.top('SOS', '#/today', UI.why(['labeling', 'act'], 'Why')) +
    '<div class="stack-s"><span class="label">Step 1 · Label the Urge</span><h1>What are you feeling?</h1><p>Tap the closest one. No wrong answers.</p></div>' +
    UI.chips('feel', D.feelings) + say + (f.feel ? SOS.letter() : '') +
    '<button class="btn primary block lg" data-a="sosNext" data-to="move" data-need="feel"' + (f.feel ? '' : ' disabled') + '>Said it. Next</button>' +
    '<div class="steps"><i class="on"></i><i></i><i></i><i></i></div></div>';
};
SOS.move = function(){
  var f = UI.flow; if (!f.m0) f.m0 = Date.now();
  return {html:'<div class="stack-l center">' + UI.top('SOS', '#/today', UI.why(['exercise', 'urgesurf'], 'Why')) +
    '<div class="stack-s"><span class="label">Step 2 · The 90-Second Dopamine Repair</span><h1>Drop and do pushups.</h1><p>90 seconds is your commitment. The wave might last longer. That\'s normal.</p></div>' +
    '<div class="timer" id="mt">1:30</div>' +
    '<button class="btn block" style="min-height:120px;border-radius:26px;font-size:20px" data-a="rep" aria-label="Count a rep"><span><span class="num mid" id="rc">' + f.reps + '</span><br><span class="small faint">tap per rep</span></span></button>' +
    '<p class="small faint">"Every urge I ride out weakens the habit loop."</p>' +
    '<button class="btn block lg" id="mnext" data-a="sosNext" data-to="wave">Next: ride the wave</button>' +
    '<div class="steps"><i class="on"></i><i class="on"></i><i></i><i></i></div></div>',
    mount:function(){
      UI.awake();
      var tick = function(){ var left = 90 - (Date.now() - f.m0) / 1000, el = document.getElementById('mt'); if (!el) return;
        el.textContent = SOS.mmss(Math.ceil(left));
        if (left <= 0 && !f.mdone) { f.mdone = true; UI.vibe([80, 60, 80]); UI.chime(); }
        if (f.mdone) { el.textContent = 'Done'; document.getElementById('mnext').classList.add('primary'); } };
      tick(); UI.every(tick, 250);
    }};
};
UI.act('rep', function(){ UI.flow.reps++; var el = document.getElementById('rc'); if (el) el.textContent = UI.flow.reps; UI.vibe(15); });
UI.act('sosNext', function(el){ UI.capture(); UI.flow.s = el.dataset.to; UI.render(); });
/* Urge Wave: swells that rise, crest and fall, each one a little lower. No countdown, only elapsed time. */
SOS.drawWave = function(cv, t0){
  UI.awake();
  var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H;
  var size = function(){ W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); window.addEventListener('resize', size); UI.timers.push(function(){ window.removeEventListener('resize', size); });
  var layers = [['rgba(99,102,241,.35)', 1.0, 0.9, 0], ['rgba(124,58,237,.45)', 0.8, 1.3, 1.7], ['rgba(45,212,191,.55)', 0.62, 1.7, 3.1]];
  var frame = function(){
    var t = (Date.now() - t0) / 1000, sw = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / 90 - Math.PI / 2), A = 0.3 + 0.7 * Math.exp(-t / 300) * sw;
    ctx.clearRect(0, 0, W, H); var y0 = H * 0.62, amp = H * 0.28 * A, sy = 0;
    layers.forEach(function(L, li){
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 6) { var p = x / W, crest = Math.exp(-Math.pow((p - 0.42) * 2.4, 2));
        var y = y0 + li * 12 - amp * L[1] * crest - Math.sin(p * 9 + t * L[2] + L[3]) * (6 + 10 * A);
        ctx.lineTo(x, y); if (li === 2 && Math.abs(p - 0.42) < 0.01) sy = y; }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = L[0]; ctx.fill();
    });
    ctx.beginPath(); ctx.arc(W * 0.42, sy - 9, 7, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.shadowColor = '#A5B4FC'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0;
    var el = document.getElementById('wt'); if (el) el.textContent = SOS.mmss(t);
  };
  if (UI.reduced()) { frame(); UI.every(frame, 1000); } else UI.loop(frame);
};
SOS.wave = function(){
  var f = UI.flow, opts = [['Change rooms', 'Walk out. New room, new brain state.'], ['Go where people are', 'Urges hate an audience.'], ['Cold water on your face', 'Triggers the dive reflex and slows your heart.']];
  return {html:'<div class="stack">' + UI.top('SOS', '#/today', UI.why(['urgesurf', 'cold', 'tetris'], 'Why')) +
    '<div class="stack-s center"><span class="label">Step 3 · Ride the wave</span><h1>Ride it out.</h1><p>Urges rise, crest, and fall. You don\'t have to do anything except not obey it.</p></div>' +
    '<div class="wave-box"><canvas id="wave" aria-label="Animated wave"></canvas><div style="position:absolute;top:10px;left:0;right:0" class="center"><span class="label">Riding for</span><div class="timer" id="wt" style="font-size:44px">0:00</div></div></div>' +
    '<div class="card stack-s"><span class="label">Still strong?</span>' + opts.map(function(o){ return '<div class="row"><span class="dot on"></span><div><b>' + o[0] + '</b><div class="small faint">' + o[1] + '</div></div></div>'; }).join('') +
    '<a class="btn block" href="#/game" style="margin-top:6px">Play Block Drop (3 min cap) ' + UI.xpTag('game') + '</a></div>' +
    '<button class="btn primary block lg" data-a="sosNext" data-to="log">It passed. Log it</button>' +
    '<div class="steps"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div></div>',
    mount:function(){ SOS.drawWave(document.getElementById('wave'), f.t0); }};
};
SOS.log = function(){
  var f = UI.flow; if (f.s1 == null) f.s1 = Math.max(0, (+f.s0 || 5) - 3);
  return '<div class="stack-l">' + UI.top('SOS', '#/today') +
    '<div class="stack-s"><span class="label">Step 4 · Log it</span><h1>Quick data.</h1><p>Two taps. This is how Aura finds your patterns.</p></div>' +
    '<div class="card stack-s"><div class="row between"><span>How strong is it now?</span><b class="num" id="s1v">' + f.s1 + '</b></div><input type="range" min="0" max="10" value="' + f.s1 + '" data-f="s1" data-out="s1v" aria-label="Urge strength now"><div class="small faint">You started at ' + f.s0 + '.</div></div>' +
    '<div class="stack-s"><span class="label">Where are you?</span>' + UI.chips('place', D.places) + '</div>' +
    '<button class="btn primary block lg" data-a="sosSave">Done ' + UI.xpTag('urge') + '</button></div>';
};
SOS.pattern = function(){
  if (S.d.urges.length < 5) return ''; var w = S.riskWindow(), p = S.topPlace(), fe = S.topTrigger(), plan = S.suggestPlan();
  return '<div class="card stack-s" style="text-align:left"><span class="label">' + UI.icon('radar') + ' Pattern found</span><p style="color:var(--fg)">Most of your urges hit ' + (w ? 'between ' + w.label : 'at random times') + (p ? ', ' + UI.esc(p.toLowerCase()) : '') + (fe ? ', feeling ' + UI.esc(fe) : '') + '.</p>' +
    '<button class="btn sm block" data-a="savePlan" data-text="' + UI.esc(plan) + '">Make it my plan: ' + UI.esc(plan) + '</button></div>';
};
SOS.fin = function(){
  var ws = S.waveStats(), f = UI.flow;
  var proof = ws ? '<p class="small">Wave Proof: across ' + ws.n + ' urge' + (ws.n > 1 ? 's' : '') + ', strength dropped ' + ws.drop + ' points on average. Longest ride: ' + SOS.mmss(ws.longest) + '.</p>' : '';
  return UI.done({t:'Urge surfed. That\'s a rep.', s:'You felt it, named it, and rode it out' + (f.reps ? ' with ' + f.reps + ' pushups' : '') + '.', xp:D.xp.urge, extra:proof + SOS.pattern(), c1:'#A78BFA', c2:'#6366F1'});
};
UI.act('sosSave', function(){
  UI.capture(); var f = UI.flow, dur = Math.round((Date.now() - f.t0) / 1000);
  S.d.urges.push({t:Date.now(), feel:f.feel, place:f.place || null, s:+f.s0, e:+f.s1, dur:dur, reps:f.reps}); S.earn('urge', f.feel);
  f.fin = true; f.s = 'fin'; UI.chime(true); UI.vibe([40, 40, 120]); UI.render();
});
UI.act('savePlan', function(el){ S.d.plans.push({t:Date.now(), text:el.dataset.text}); S.save(); UI.toast('Plan saved'); el.disabled = true; el.textContent = 'Saved as your plan'; });
UI.route('sos', function(){
  SOS.fresh(); var s = UI.flow.s;
  if (s === 'move') return SOS.move(); if (s === 'wave') return SOS.wave(); if (s === 'log') return SOS.log(); if (s === 'fin') return {html:SOS.fin(), sos:false};
  return SOS.label();
});
