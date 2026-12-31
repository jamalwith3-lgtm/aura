/* Calm: Phase 1, The Monk Practice. */
var Calm = window.Calm = {};
UI.route('calm', function(){
  var c = function(go, title, sub, xp, why){ return '<a class="card tap stack-s" href="' + go + '" style="display:block;color:inherit;text-decoration:none"><div class="row between"><h3>' + title + '</h3>' + xp + '</div><p class="small">' + sub + '</p></a>'; };
  return '<div class="stack"><div class="top" style="align-items:flex-start"><div><span class="label">Phase 1 · Internal Anchor</span><h1 style="margin-top:4px">The Monk Practice</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    c('#/calm/cloud', '10-Minute Cloud Watching', 'Sit on the floor, back straight. Watch thoughts drift by like clouds and rest in the Empty Space at the bottom of each exhale. 1, 5 or 10 minutes.', '<span class="xp">+10 to +30 XP</span>') +
    c('#/calm/ground', 'The 5-4-3-2-1 Grounding', 'Panic in public? Five senses, one tap per step, dim screen nobody will notice.', UI.xpTag('ground')) +
    c('#/calm/sigh', 'Cyclic Sighing', 'Two inhales through the nose, one long exhale through the mouth. 5 minutes. The strongest breathing result in the research bank.', UI.xpTag('sigh')) +
    '<div class="row wrap" style="gap:8px">' + UI.why(['cloudsci', 'sigh', 'ground54321']) + '</div></div>';
});
/* Breath engine: phases = [[label, seconds, scale]]. Calls onPhase for haptics and text. */
Calm.breathe = function(phases, el, txt, cls){
  var i = -1, next = function(){ i = (i + 1) % phases.length; var p = phases[i];
    el.style.setProperty('--d', p[1] + 's'); el.style.setProperty('--s', p[2]);
    txt.textContent = p[0]; txt.classList.toggle('empty-space', p[0] === cls); UI.vibe(p[3] || 12); UI.after(next, p[1] * 1000); };
  next();
};
Calm.countdown = function(id, secs, onEnd){
  var t0 = Date.now(), el = document.getElementById(id), done = false;
  UI.every(function(){ var left = secs - (Date.now() - t0) / 1000; if (el) el.textContent = SOS.mmss(Math.ceil(left)); if (left <= 0 && !done) { done = true; onEnd(); } }, 250);
};
Calm.sky = function(){
  var stars = ''; for (var i = 0; i < 40; i++) stars += '<i class="star" style="top:' + (Math.random() * 55).toFixed(1) + '%;left:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 5).toFixed(1) + 's"></i>';
  return '<div class="sky" id="sky">' + stars + '</div>';
};
Calm.ambient = function(){
  var sky = document.getElementById('sky'), make = function(delay){
    var c = document.createElement('div'), w = 140 + Math.random() * 220, dur = 45 + Math.random() * 35; c.className = 'cloud';
    c.style.cssText = 'top:' + (8 + Math.random() * 70) + '%;width:' + w + 'px;height:' + (w * 0.32) + 'px;animation-duration:' + dur + 's;animation-delay:' + (delay || 0) + 's';
    sky.appendChild(c); setTimeout(function(){ c.remove(); }, (dur + Math.max(0, delay || 0)) * 1000); };
  for (var k = 0; k < 5; k++) make(-Math.random() * 40); UI.every(function(){ make(0); }, 9000);
};
UI.act('thought', function(el){
  var sky = document.getElementById('sky'); if (!sky) return; var c = document.createElement('div'); c.className = 'cloud word';
  c.style.cssText = 'top:' + (12 + Math.random() * 40) + '%;font-size:' + (18 + Math.random() * 8) + 'px'; c.textContent = el.dataset.v;
  sky.appendChild(c); setTimeout(function(){ c.remove(); }, 16500); UI.flow.labels = (UI.flow.labels || 0) + 1; UI.vibe(10);
});
UI.route('calm/cloud', function(){
  var f = UI.flow;
  if (f.fin) return {html:UI.done({t:'Session done.', s:f.len + ' minute' + (f.len > 1 ? 's' : '') + ' of watching clouds' + (f.labels ? ', ' + f.labels + ' thought' + (f.labels > 1 ? 's' : '') + ' labeled and let go' : '') + '. The Empty Space is always there at the bottom of the breath.', xp:D.xp['cloud' + f.len]}), theme:'calm'};
  if (!f.run) return '<div class="stack-l">' + UI.top('Cloud Watching', '#/calm', UI.why(['cloudsci', 'labeling'], 'Why')) +
    '<div class="stack-s"><span class="label">Memory Anchor: the floor</span><h1>Sit on the floor. Back straight.</h1><p>Don\'t force an empty mind. Thoughts will come. Watch them float by like clouds and label them: "worrying," "remembering." Then come back to the Empty Space, the tiny pause at the very bottom of the exhale.</p></div>' +
    '<div class="grid3">' + [1, 5, 10].map(function(n){ return '<button class="btn' + (n === 10 ? ' primary' : '') + '" style="flex-direction:column;min-height:84px" data-a="cloudGo" data-v="' + n + '"><span class="num mid">' + n + '</span><span class="small">min · +' + D.xp['cloud' + n] + ' XP</span></button>'; }).join('') + '</div>' +
    '<p class="small faint">Tip: turn on sound in Settings for soft brown noise.</p></div>';
  return {nav:false, bg:Calm.sky(), theme:'calm', html:'<div class="full stack-l center" style="min-height:calc(100vh - 60px)">' +
    '<div class="row between"><button class="btn ghost sm" data-a="cloudEnd">End</button><span class="timer" id="ct" style="font-size:22px">' + f.len + ':00</span><span style="width:60px"></span></div>' +
    '<div class="breath" id="br"><div class="ring"></div><div class="core"></div><b id="bt">Breathe in</b></div>' +
    '<div class="stack-s"><span class="label" style="color:rgba(255,255,255,.6)">A thought showed up? Label it</span><div class="chips" style="justify-content:center">' +
    D.thoughts.map(function(t){ return '<button class="chip" data-a="thought" data-v="' + t + '">' + t + '</button>'; }).join('') + '</div></div></div>',
    mount:function(){ Calm.ambient(); UI.noise(true);
      Calm.breathe([['Breathe in', 4, 1], ['Breathe out', 6, 0.55], ['Empty Space', 2, 0.55, 25]], document.querySelector('#br .ring'), document.getElementById('bt'), 'Empty Space');
      Calm.countdown('ct', f.len * 60, function(){ S.earn('cloud' + f.len); UI.chime(true); UI.step({fin:true}); }); }};
});
UI.act('cloudGo', function(el){ UI.ctx(); UI.step({run:true, len:+el.dataset.v}); });
UI.act('cloudEnd', function(){ var f = UI.flow; UI.flow = {}; if (f.len) UI.toast('Ended early. Still counts as showing up.'); UI.go('#/calm'); });
Calm.G = [['5', 'things you can see'], ['4', 'things you can feel'], ['3', 'things you can hear'], ['2', 'things you can smell'], ['1', 'deep breath']];
UI.route('calm/ground', function(){
  var f = UI.flow, i = f.i || 0;
  if (i >= Calm.G.length) return {theme:'night', html:UI.done({t:'Back in your body.', s:'The wave passes faster when your senses are online.', xp:D.xp.ground, to:'#/calm', btn:'Done'})};
  var g = Calm.G[i];
  return {theme:'night', nav:false, html:'<div class="stack">' + UI.top('Grounding', '#/calm', UI.why(['ground54321'], 'Why')) +
    '<button data-a="groundNext" class="card" style="width:100%;min-height:calc(100vh - 210px);flex-direction:column;justify-content:center;align-items:center;gap:14px;background:rgba(0,0,0,.35)">' +
    '<span class="num" style="font-size:140px;line-height:1;color:#93A5CF">' + g[0] + '</span><span class="say" style="color:#93A5CF">' + g[1] + '</span>' +
    '<span class="small faint">Name them in your head. Tap anywhere when done.</span></button>' +
    '<div class="steps">' + Calm.G.map(function(_, k){ return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div></div>'};
});
UI.act('groundNext', function(){ var f = UI.flow; f.i = (f.i || 0) + 1; UI.vibe(15); if (f.i >= Calm.G.length) { S.earn('ground'); UI.chime(); } UI.render(); });
UI.route('calm/sigh', function(){ return Calm.sigh(false); });
UI.route('calm/sigh/night', function(){ return Calm.sigh(true); });
Calm.sigh = function(night){
  var f = UI.flow, back = night ? '#/night' : '#/calm';
  if (f.fin) return {theme:night ? 'night' : 'calm', html:UI.done({t:night ? 'Now sleep.' : 'Five minutes. Done.', s:night ? 'Phone outside the room. Big conclusions can wait until morning.' : 'Long exhales slow your heart. You just proved it.', xp:D.xp.sigh, to:night ? '#/night' : '#/calm', btn:night ? 'Done' : 'Back'})};
  return {theme:night ? 'night' : 'calm', nav:false, html:'<div class="stack-l center">' + UI.top('Cyclic Sighing', back, UI.why(['sigh'], 'Why')) +
    '<div class="stack-s"><span class="timer" id="st" style="font-size:34px">5:00</span><p class="small">Two inhales through the nose, one long exhale through the mouth.</p></div>' +
    '<div class="breath" id="br" style="margin:20px auto"><div class="ring"></div><div class="core"></div><b id="bt">Inhale</b></div>' +
    '<p class="small faint">Follow the ring. It\'s slow on purpose.</p></div>',
    mount:function(){ UI.noise(true);
      Calm.breathe([['Inhale', 2, 0.85], ['One more sip', 1, 1], ['Long exhale', 6, 0.5, 25], ['Rest', 1, 0.5]], document.querySelector('#br .ring'), document.getElementById('bt'));
      Calm.countdown('st', 300, function(){ S.earn('sigh'); UI.chime(true); UI.step({fin:true}); }); }};
};
