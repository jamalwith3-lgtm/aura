/* Low Battery Mode, the 1-Minute Minimum, 4 AM Mode, and the Evening Review. */
var Modes = window.Modes = {};
Modes.low = function(){
  var done = S.doneToday(['min1']), stop = S.d.stop && S.d.stop.day === S.today() ? S.d.stop.time : '';
  var c = function(t, s){ return '<div class="card stack-s"><h3>' + t + '</h3>' + (s ? '<p class="small">' + s + '</p>' : '') + '</div>'; };
  return {theme:'low', nav:false, html:'<div class="stack"><div class="top" style="align-items:flex-start"><div><span class="label">' + UI.icon('battery') + ' Low Battery Mode</span><h1 style="margin-top:4px">One job today.</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    '<a class="card hero glow stack-s" href="#/minimum" style="display:block;color:inherit;text-decoration:none"><span class="label">The 1-Minute Minimum</span><h2>' + (done ? 'Done. Today counts.' : 'Sit on the floor for 60 seconds.') + '</h2><p class="small">' + (done ? 'That was a full practice day. Everything else is optional.' : 'Five slow breaths. That counts as a full practice day.') + '</p>' + (done ? '' : '<span class="btn primary block" style="margin-top:8px">Start 60 seconds ' + UI.xpTag('min1') + '</span>') + '</a>' +
    c('Rest is allowed.', 'Your brain is doing repair work. Low effort is the plan today, not a failure of it.') +
    '<div class="card stack-s"><h3>Gaming is allowed today. Pick a stop time.</h3><div class="row"><input type="time" id="stopT" value="' + stop + '" aria-label="Stop time"><button class="btn sm" data-a="stopSave">Set</button></div>' + (stop ? '<p class="small">Stop at ' + Modes.t12(stop) + '. Then phone out of reach.</p>' : '') + '</div>' +
    c('TikTok stays closed.', 'The endless scroll is the same search-for-novelty loop. Games with a stop time, yes. Feeds, no.') +
    '<button class="btn ghost block" data-a="lowOff">Back to the full app</button><p class="small faint center">Low Battery Mode switches off by itself tomorrow.</p></div>'};
};
Modes.t12 = function(t){ var p = t.split(':'); return S.hr(+p[0]).replace(' ', ':' + p[1] + ' '); };
UI.act('stopSave', function(){ var v = UI.val('stopT'); if (!v) { UI.toast('Pick a time first'); return; } S.d.stop = {day:S.today(), time:v}; S.save(); UI.toast('Stop time set: ' + Modes.t12(v)); UI.keepY = true; UI.refresh(); });
UI.route('low/on', function(){ S.d.low = S.today(); S.save(); history.replaceState(null, '', '#/today'); return Modes.low(); });
UI.route('minimum', function(){
  var f = UI.flow, low = S.isLow();
  if (f.fin) return {theme:low ? 'low' : 'calm', html:UI.done({t:'That\'s a full practice day.', s:'Action creates motivation, not the other way around. The habit is still alive.', xp:f.xp, c1:low ? '#FCD34D' : '#5EEAD4', c2:low ? '#B45309' : '#6366F1'})};
  if (!f.run) return {theme:low ? 'low' : 'calm', nav:false, html:'<div class="stack-l">' + UI.top('The 1-Minute Minimum', '#/today', UI.why(['habit66', 'selfcomp'], 'Why')) +
    '<div class="full center stack-l" style="min-height:60vh"><span class="label">Behavioral Activation</span><h1>Sit on the floor.</h1><p>60 seconds. Five slow breaths. That\'s it.</p><button class="btn primary block lg" data-a="minGo">I\'m on the floor ' + UI.xpTag('min1') + '</button></div></div>'};
  return {theme:low ? 'low' : 'calm', nav:false, html:'<div class="stack-l center">' + UI.top('The 1-Minute Minimum', '#/today') +
    '<span class="timer" id="mt" style="font-size:34px">1:00</span><div class="breath" id="br" style="margin:16px auto"><div class="ring"></div><div class="core"></div><b id="bt">Breathe in</b></div><p class="label" id="bn">Breath 1 of 5</p></div>',
    mount:function(){ var n = 0; Calm.breathe([['Breathe in', 5, 1], ['Breathe out', 7, 0.55, 25]], document.querySelector('#br .ring'), document.getElementById('bt'));
      UI.every(function(){ n++; var el = document.getElementById('bn'); if (el && n < 5) el.textContent = 'Breath ' + (n + 1) + ' of 5'; }, 12000);
      Calm.countdown('mt', 60, function(){ var xp = S.doneToday(['min1']) ? 0 : S.earn('min1', S.isLow() ? 'low' : undefined); if (!xp) S.d.log.push({t:Date.now(), k:'min1', xp:0}), S.save(); UI.chime(true); UI.step({fin:true, xp:xp}); }); }};
});
UI.act('minGo', function(){ UI.ctx(); UI.step({run:true}); });
UI.route('night', function(){
  var out = S.d.phoneOut === S.today();
  return {theme:'night', nav:false, html:'<div class="stack-l"><div class="top"><span class="label">' + UI.icon('moon') + ' 4 AM Mode</span>' + UI.why(['sleep', 'teensleep'], 'Why') + '</div>' +
    '<div class="stack"><h1>This is 4 AM brain.</h1><p style="font-size:17px">After a night without sleep, the brain\'s alarm system reacts about 60% more strongly to bad stuff. Don\'t trust big conclusions right now.</p></div>' + SOS.letter() +
    '<div class="stack-s"><a class="btn primary block lg" href="#/calm/sigh/night" style="background:linear-gradient(135deg,#1E3A8A,#312E81)">' + UI.icon('moon') + ' Breathe to sleep</a>' +
    '<button class="btn block lg" data-a="phoneOut"' + (out ? ' disabled' : '') + '>' + (out ? 'Phone is out of reach' : 'Phone out of reach') + '</button>' +
    '<a class="btn ghost block small" href="#/reset/shield">Phone stays in your room? Lock it down</a>' +
    '<a class="btn block lg" href="#/sos">' + UI.icon('wave') + ' SOS</a></div>' +
    '<button class="btn ghost block small" data-a="nightOk">Continue to app</button></div>'};
});
UI.act('nightOk', function(){ UI.needNight = false; UI.go('#/today'); });
Modes.tally = function(){ var d = S.today(), wins = (S.d.wins[d] || []).length + PG.on(S.d.missions, d);
  var c = function(n, l, col){ return '<div style="--c:' + col + '"><b>' + n + '</b><span>' + l + '</span></div>'; };
  return '<div class="card stack-s"><span class="label">Today\'s tally</span><div class="tally">' + c(RW.dayDone(d) + '/4', 'Rings', '#5EEAD4') + c('+' + PG.xpOn(d), 'XP', '#FDE68A') +
    c(PG.on(S.d.urges, d), 'Urges surfed', '#A78BFA') + c(wins, 'Real-life reps', '#60A5FA') + '</div></div>'; };
Modes.Q = [['w', 'What did I do wrong?'], ['r', 'What did I do right?'], ['u', 'What did I leave undone?']];
UI.route('review', function(){
  var f = UI.flow, today = S.today(), prev = S.d.reviews[today] || {};
  if (f.fin) return {theme:'unlearn', sos:false, html:'<div class="full center stack-l">' + (f.xp ? UI.burstOrb('#A5B4FC', '#6366F1', '110px') : '') + '<span class="label">The Seneca Rule</span><p class="say" style="font-size:22px">"I pardon you this time, but we keep moving forward."</p><p>Mistakes forgiven. Immediately, like the rule says. Now sleep.</p>' +
    (f.xp ? RW.block(S.recent()) : '') + '<a class="btn primary block lg" href="#/today">Done for today</a></div>'};
  var past = Object.keys(S.d.reviews).filter(function(k){ return k !== today; }).sort().reverse().slice(0, 7);
  return '<div class="stack-l">' + UI.top('The Evening Review', '#/today', UI.why(['selfcomp', 'writing'], 'Why')) +
    '<div class="stack-s"><span class="label">9:00 PM · Three questions</span><h1>Review the day. Then let it go.</h1><p class="small">These three questions come from the Pythagorean Golden Verses, which Epictetus quotes in Discourses 3.10. Seneca did the same review every night (On Anger 3.36).</p></div>' + Modes.tally() +
    Modes.Q.map(function(q){ return '<div class="stack-s"><label class="label" for="q' + q[0] + '">' + q[1] + '</label><textarea id="q' + q[0] + '" data-f="' + q[0] + '">' + UI.esc(f[q[0]] != null ? f[q[0]] : (prev[q[0]] || '')) + '</textarea></div>'; }).join('') +
    '<div class="stack-s"><label class="label" for="qt">Tomorrow\'s one thing</label><input type="text" id="qt" data-f="tm" value="' + UI.esc(f.tm != null ? f.tm : (prev.tm || '')) + '" autocomplete="off"></div>' +
    '<label class="check"><input type="checkbox" data-f="ph" ' + ((f.ph != null ? f.ph : S.d.phoneOut === today) ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--accent)"> Phone out of reach tonight</label>' +
    '<button class="btn primary block lg" data-a="pardon">Pardon ' + (S.doneToday(['review']) ? '' : UI.xpTag('review')) + '</button>' +
    (past.length ? '<div class="card"><span class="label">Private journal</span>' + past.map(function(k){ var r = S.d.reviews[k];
      return '<details class="item" style="display:block"><summary style="cursor:pointer;min-height:36px">' + S.fromKey(k).toLocaleDateString('en', {weekday:'short', month:'short', day:'numeric'}) + '</summary><div class="small stack-s" style="padding:6px 0">' +
        Modes.Q.map(function(q){ return r[q[0]] ? '<p><b>' + q[1] + '</b> ' + UI.esc(r[q[0]]) + '</p>' : ''; }).join('') + (r.tm ? '<p><b>Tomorrow:</b> ' + UI.esc(r.tm) + '</p>' : '') + '</div></details>'; }).join('') + '</div>' : '') + '</div>';
});
UI.act('pardon', function(){
  UI.capture(); var f = UI.flow, today = S.today();
  S.d.reviews[today] = {w:f.w || '', r:f.r || '', u:f.u || '', tm:f.tm || '', ph:!!f.ph, t:Date.now()}; if (f.ph) S.d.phoneOut = today;
  var xp = S.doneToday(['review']) ? 0 : S.earn('review'); if (!xp) S.save(); UI.chime(true); UI.step({fin:true, xp:xp});
});
