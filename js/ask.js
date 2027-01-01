/* Ask Aura: a built-in coach. Matches what you type to answers in D.ask. Runs on the phone; nothing is sent or saved. */
var AK = window.AK = {msgs:[]};
AK.r13 = function(s){ return s.replace(/[a-z]/g, function(c){ return String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97); }); };
AK.SYN = {u:'you', ur:'your', rn:'right now', gf:'girlfriend', wanna:'want to', gonna:'going to', idk:'dont know', bc:'because', cuz:'because', insta:'instagram', twt:'twitter', pls:'please', ppl:'people', tmrw:'tomorrow'};
AK.tok = function(s){
  return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, ' ').trim().split(/\s+/)
    .map(function(w){ return AK.SYN[w] || w; }).join(' ').split(' ').filter(Boolean);
};
AK.one = function(a, b){ /* true if a and b differ by one edit or one swapped pair */
  if (Math.abs(a.length - b.length) > 1) return false; var i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
};
AK.same = function(a, b){ if (a === b || (b.length >= 4 && a.indexOf(b) === 0 && a.length - b.length <= 4) || (b.length >= 4 && a.length >= 4 && AK.one(a, b))) return true;
  if (b.length < 5 || a.length <= b.length || a.length - b.length > 4) return false; /* a typo plus an ending, like "relasped" */
  return AK.one(a.slice(0, b.length), b) || AK.one(a.slice(0, b.length + 1), b) || AK.one(a.slice(0, b.length - 1), b); };
AK.STOP = {i:1, a:1, the:1, to:1, is:1, it:1, do:1, does:1, my:1, me:1, if:1, what:1, how:1, and:1, of:1, on:1, in:1, at:1, for:1, you:1, your:1, am:1, are:1, be:1, with:1, that:1, this:1, so:1, just:1, like:1, when:1, why:1, can:1, should:1, about:1, im:1};
AK.TOOLS = [
  ['sos', 'SOS', ['sos', 'wave button'], 'SOS is for any urge. Pick what\'s happening, name the feeling, pick a move that fits your energy, then ride the wave.', '#/sos'],
  ['cloud', 'Cloud Watching', ['cloud watching', 'meditation', 'meditate'], 'Sit on the floor, back straight, and watch thoughts drift by like clouds. Label them and rest in the tiny pause at the bottom of each breath.', '#/calm/cloud'],
  ['ground', 'the 5-4-3-2-1 Grounding', ['5 4 3 2 1', 'grounding', 'panic attack', 'panic'], 'For panic in public: name 5 things you see, 4 you feel, 3 you hear, 2 you smell, and take 1 deep breath.', '#/calm/ground'],
  ['sigh', 'Cyclic Sighing', ['cyclic sighing', 'breathing', 'breathe'], 'Two breaths in through the nose, one long breath out through the mouth, for 5 minutes. It beat meditation for mood in a Stanford study.', '#/calm/sigh'],
  ['seneca', 'the Seneca Rule', ['seneca', 'seneca rule', 'pardon'], 'After a slip, say out loud: "I pardon you this time, but we keep moving forward." Then you\'re done with the guilt.', '#/reset/tire'],
  ['ford', 'F.O.R.D.', ['ford', 'f o r d'], 'When your mind goes blank, ask about Family or Friends, Occupation (school), Recreation, or Dreams. Let them do 80% of the talking.', '#/social/ford'],
  ['two', 'the Rule of Two', ['rule of two', 'walk away', 'walkaway'], 'Ask one question. One-word answer? Make one observation. Still nothing? "Alright, good seeing you," and walk away. No interviews.', '#/social/walk'],
  ['min', 'the 1-Minute Minimum', ['1 minute minimum', 'one minute minimum', 'minimum'], 'On dead days: sit on the floor for 60 seconds and take 5 breaths. It counts as a full practice day.', '#/minimum'],
  ['lowbat', 'Low Battery Mode', ['low battery', 'low battery mode', 'dead day'], 'A mode for rough days. Everything shrinks to one job, the 1-Minute Minimum. It switches off by itself tomorrow.', '#/low/on'],
  ['fouram', '4 AM Mode', ['4 am mode', '4am mode', 'night mode'], 'Between 11 PM and 5 AM, Aura opens on a calm screen: breathe to sleep, put the phone out of reach, or open SOS.', '#/night'],
  ['review', 'the Evening Review', ['evening review', 'review', 'three questions'], 'At 9 PM: what did I do wrong, what did I do right, what did I leave undone. Then pardon yourself and sleep.', '#/review'],
  ['tire', 'a flat tire', ['flat tire', 'log a slip', 'patch'], 'Aura\'s word for a slip. Patch the one tire and keep driving: nothing you built gets erased.', '#/reset/tire'],
  ['missions', 'a social mission', ['missions', 'mission', 'ladder'], 'A small social rep. Predict how bad it will go, do it, then log what actually happened. Awkward reps earn double.', '#/social'],
  ['crush', 'the Crush Check', ['crush check'], 'Tap what actually happened with her, and get an honest read: friendly, maybe, or real signals, plus a respectful next step.', '#/unlearn/crush'],
  ['cup', 'the Attention Cup', ['attention cup', 'cup'], 'Log who gave you good attention today. The more different people fill your cup, the less one girl feels like everything.', '#/unlearn/cup'],
  ['win', 'Log a Win', ['log a win', 'wins'], 'After you go out, tap what you actually did: went out, danced, eye contact. +5 XP each.', '#/social/win'],
  ['lock', 'the phone lockdown', ['lockdown', 'lock down', 'screen time', 'block sites', 'blocker'], 'One-time phone settings that make the trap harder to reach: block adult sites, hide sensitive media, Downtime at night, app limits.', '#/reset/shield'],
  ['letter', 'the Cold-State Letter', ['cold state letter', 'letter'], 'A message you write while calm. Aura shows it during SOS and at 4 AM, when your brain forgets why this matters.', '#/letter'],
  ['wrapped', 'Aura Wrapped', ['wrapped', 'monthly recap'], 'Your month in story-style slides. Screenshot-safe mode hides anything private.', '#/wrapped']
];
AK.auto = function(){ var out = [], cap = function(x){ return x.charAt(0).toUpperCase() + x.slice(1); };
  AK.TOOLS.forEach(function(t){ out.push({id:'tool-' + t[0], t:'tools', q:'What is ' + t[1] + '?', k:t[2], a:[t[3]], go:[t[4], 'Open ' + cap(t[1].replace(/^(the|a) /, ''))]}); });
  Object.keys(D.cards).forEach(function(k){ var c = D.cards[k], n = c.t.split(' (')[0]; out.push({id:'card-' + k, t:'tools', q:'What is ' + n + '?', k:[n.toLowerCase(), c.t.toLowerCase()], a:c.b, go:['#/social/card/' + k, 'Open ' + n], why:c.why}); });
  D.explain.concat(D.attach).forEach(function(x){ out.push({id:'ex-' + x.id, t:'tools', q:x.t, k:[x.t.toLowerCase(), x.s.toLowerCase()], a:x.b, go:['#/unlearn', 'Open Unlearn'], why:x.why}); });
  Object.keys(D.reset).forEach(function(k){ var x = D.reset[k]; out.push({id:'rs-' + k, t:'tools', q:'What is ' + x.t + '?', k:[x.t.toLowerCase(), x.s.toLowerCase()], a:x.b, go:['#/reset', 'Open Reset'], why:x.why}); });
  return out;
};
AK.all = function(){ if (!AK.list) AK.list = D.ask.concat(AK.auto()); return AK.list; };
AK.prep = function(){ if (AK.kb) return AK.kb;
  AK.kb = AK.all().map(function(e){ return {e:e, ks:e.k.map(function(k){ return AK.tok(k.charAt(0) === '~' ? AK.r13(k.slice(1)) : k); }),
    qs:AK.tok(e.q).filter(function(w){ return !AK.STOP[w]; })}; });
  return AK.kb;
};
AK.score = function(x, words){
  var sc = 0;
  x.ks.forEach(function(p){ for (var i = 0; i + p.length <= words.length; i++) { var ok = true;
    for (var j = 0; j < p.length && ok; j++) ok = AK.same(words[i + j], p[j]);
    if (ok) { sc += p.length * 3; break; } } });
  x.qs.forEach(function(w){ if (words.some(function(v){ return AK.same(v, w); })) sc += 0.6; });
  return sc;
};
/* Returns the best answer, or null. Safety comes first: crisis words always win. */
AK.find = function(text){
  var words = AK.tok(text), kb = AK.prep(), best = null, bestSc = 0, crisis = kb.filter(function(x){ return x.e.id === 'crisis'; })[0];
  if (!words.length) return null;
  if (crisis && AK.score(crisis, words) >= 3) return crisis.e;
  var second = null, secSc = 0;
  kb.forEach(function(x){ if (x.e.id === 'crisis') return; var s = AK.score(x, words); if (s > bestSc) { second = best; secSc = bestSc; bestSc = s; best = x.e; } else if (s > secSc) { secSc = s; second = x.e; } });
  AK.alt = bestSc >= 3 && second && secSc >= Math.max(3, bestSc * 0.6) && second.t ? second.id : null;
  return bestSc >= 3 ? best : null;
};
AK.byId = function(id){ return AK.all().filter(function(e){ return e.id === id; })[0]; };
AK.near = function(text){ /* 3 suggestions for a question with no match: overlap first, then popular */
  var words = AK.tok(text), out = AK.prep().filter(function(x){ return x.e.t; }).map(function(x){ return {e:x.e, s:x.qs.filter(function(w){ return words.some(function(v){ return AK.same(v, w); }); }).length}; })
    .sort(function(a, b){ return b.s - a.s; }).filter(function(x){ return x.s > 0; }).map(function(x){ return x.e.id; });
  D.askStart.forEach(function(id){ if (out.indexOf(id) < 0) out.push(id); });
  return out.slice(0, 3);
};
AK.chips = function(ids){ return '<div class="qchips">' + ids.map(function(id){ var e = AK.byId(id); return e ? '<button class="qchip" data-a="askQ" data-v="' + id + '">' + UI.esc(e.q) + '</button>' : ''; }).join('') + '</div>'; };
AK.bubble = function(m, last){
  var nw = last ? ' new' : '';
  if (m.me) return '<div class="msg me' + nw + '">' + UI.esc(m.text) + '</div>';
  if (m.typing) return '<div class="msg ai typing" aria-label="Aura is typing"><i></i><i></i><i></i></div>';
  var e = m.id ? AK.byId(m.id) : null;
  if (!e) return '<div class="msg ai' + nw + '"><p>I don\'t have a solid answer for that one yet. Try one of these, or ask it a different way.</p>' + AK.chips(m.near || D.askStart.slice(0, 3)) + '</div>';
  var act = function(g, cls){ return g ? '<a class="btn sm' + (cls ? ' ' + cls : '') + '" href="' + g[0] + '">' + UI.esc(g[1]) + '</a>' : ''; };
  var tc = (D.askTopics.filter(function(t){ return t[0] === e.t; })[0] || [0, 0, '#A855F7'])[2];
  return '<div class="msg ai' + nw + (e.id === 'crisis' ? ' alert' : '') + '" style="--tc:' + tc + '">' + e.a.map(function(p){ return '<p>' + UI.esc(p) + '</p>'; }).join('') +
    (e.go || e.why ? '<div class="acts">' + act(e.go, 'primary') + act(e.go2) + (e.why ? UI.why(e.why, 'Why') : '') + '</div>' : '') +
    (m.alt && last ? '<div class="stack-s" style="margin-top:12px"><span class="label">Or did you mean</span>' + AK.chips([m.alt]) + '</div>' : '') +
    (e.f && last ? '<div class="stack-s" style="margin-top:12px"><span class="label">Ask next</span>' + AK.chips(e.f) + '</div>' : '') + '</div>';
};
UI.route('ask', function(){
  var tp = AK.tp || 'start', ms = AK.msgs, list = tp === 'start' ? D.askStart : AK.all().filter(function(e){ return e.t === tp; }).map(function(e){ return e.id; });
  return {keepScroll:true, html:'<div class="stack">' + UI.top('Ask Aura', '#/today', ms.length ? '<button class="why" data-a="askClear">Clear</button>' : '') +
    '<div class="row" style="gap:12px">' + D.tile('spark', '#A855F7', 'lg') + '<div><h2>Ask me anything.</h2><p class="small">Urges, slips, girls, your ex, your head. Answers written for you, and nothing you type leaves this phone.</p></div></div>' +
    '<div class="pills">' + D.askTopics.map(function(t){ return '<button class="pill topic' + (t[0] === tp ? ' on' : '') + '" style="--tc:' + t[2] + '" data-a="askTopic" data-v="' + t[0] + '"><i></i>' + t[1] + '</button>'; }).join('') + '</div>' +
    AK.chips(list) + '<div class="chat" id="chat" aria-live="polite">' + ms.map(function(m, i){ return AK.bubble(m, i === ms.length - 1); }).join('') + '</div>' +
    '<div class="composer"><input type="text" id="askIn" placeholder="Ask anything…" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Ask Aura"><button class="send" data-a="askSend" aria-label="Send">' + UI.icon('right') + '</button></div></div>',
    mount:function(){ var i = document.getElementById('askIn'), vv = window.visualViewport, root = document.documentElement;
      var fit = function(){ var kb = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0; root.style.setProperty('--kb', kb + 'px'); };
      i.addEventListener('focus', function(){ document.body.classList.add('kb'); fit(); if (vv) vv.addEventListener('resize', fit); });
      i.addEventListener('blur', function(){ document.body.classList.remove('kb'); root.style.setProperty('--kb', '0px'); if (vv) vv.removeEventListener('resize', fit); });
      UI.timers.push(function(){ document.body.classList.remove('kb'); root.style.setProperty('--kb', '0px'); if (vv) vv.removeEventListener('resize', fit); });
      i.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); AK.send(i.value); } });
      if (AK.scroll) { AK.scroll = false; var c = document.getElementById('chat'); if (c && c.lastElementChild) c.lastElementChild.scrollIntoView({block:'nearest', behavior:UI.reduced() ? 'auto' : 'smooth'}); } }};
});
AK.send = function(text, id){
  text = String(text || '').trim().slice(0, 200); if (!text) return;
  var e = id ? AK.byId(id) : AK.find(text); AK.msgs.push({me:true, text:text}, {typing:true}); while (AK.msgs.length > 30) AK.msgs.shift();
  AK.scroll = true; UI.keepY = true; UI.refresh();
  setTimeout(function(){ AK.msgs.pop(); AK.msgs.push(e ? {id:e.id, alt:id ? null : AK.alt} : {id:null, near:AK.near(text)}); AK.scroll = true; if (UI.path() === 'ask') { UI.keepY = true; UI.refresh(); } }, UI.reduced() ? 60 : 550);
};
UI.act('askSend', function(){ var i = document.getElementById('askIn'); AK.send(i && i.value); });
UI.act('askQ', function(el){ var e = AK.byId(el.dataset.v); if (e) AK.send(e.q, e.id); });
UI.act('askTopic', function(el){ AK.tp = el.dataset.v; UI.keepY = true; UI.refresh(); });
UI.act('askClear', function(){ AK.msgs = []; UI.render(); });
