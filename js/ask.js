/* Ask Aura: a built-in coach. Matches what you type to answers in D.ask. Runs on the phone; nothing is sent or saved. */
var AK = window.AK = {msgs:[]};
AK.r13 = function(s){ return s.replace(/[a-z]/g, function(c){ return String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97); }); };
AK.SYN = {u:'you', ur:'your', rn:'right now', gf:'girlfriend', wanna:'want to', gonna:'going to', idk:'dont know', bc:'because', cuz:'because', insta:'instagram', twt:'twitter', pls:'please', ppl:'people', tmrw:'tomorrow'};
AK.tok = function(s){
  return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, ' ').trim().split(/\s+/)
    .map(function(w){ return AK.SYN[w] || w; }).join(' ').split(' ').filter(Boolean);
};
AK.same = function(a, b){ return a === b || (b.length >= 4 && a.indexOf(b) === 0 && a.length - b.length <= 4); };
AK.STOP = {i:1, a:1, the:1, to:1, is:1, it:1, do:1, does:1, my:1, me:1, if:1, what:1, how:1, and:1, of:1, on:1, in:1, at:1, for:1, you:1, your:1, am:1, are:1, be:1, with:1, that:1, this:1, so:1, just:1, like:1, when:1, why:1, can:1, should:1, about:1, im:1};
AK.prep = function(){ if (AK.kb) return AK.kb;
  AK.kb = D.ask.map(function(e){ return {e:e, ks:e.k.map(function(k){ return AK.tok(k.charAt(0) === '~' ? AK.r13(k.slice(1)) : k); }),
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
  kb.forEach(function(x){ if (x.e.id === 'crisis') return; var s = AK.score(x, words); if (s > bestSc) { bestSc = s; best = x.e; } });
  return bestSc >= 3 ? best : null;
};
AK.byId = function(id){ return D.ask.filter(function(e){ return e.id === id; })[0]; };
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
  return '<div class="msg ai' + nw + (e.id === 'crisis' ? ' alert' : '') + '">' + e.a.map(function(p){ return '<p>' + UI.esc(p) + '</p>'; }).join('') +
    (e.go || e.why ? '<div class="acts">' + act(e.go, 'primary') + act(e.go2) + (e.why ? UI.why(e.why, 'Why') : '') + '</div>' : '') +
    (e.f && last ? '<div class="stack-s" style="margin-top:12px"><span class="label">Ask next</span>' + AK.chips(e.f) + '</div>' : '') + '</div>';
};
UI.route('ask', function(){
  var tp = AK.tp || 'start', ms = AK.msgs, list = tp === 'start' ? D.askStart : D.ask.filter(function(e){ return e.t === tp; }).map(function(e){ return e.id; });
  return {keepScroll:true, html:'<div class="stack">' + UI.top('Ask Aura', '#/today', ms.length ? '<button class="why" data-a="askClear">Clear</button>' : '') +
    '<div class="row" style="gap:12px">' + D.tile('spark', '#A855F7', 'lg') + '<div><h2>Ask me anything.</h2><p class="small">Urges, slips, girls, your ex, your head. Answers written for you, and nothing you type leaves this phone.</p></div></div>' +
    '<div class="pills">' + D.askTopics.map(function(t){ return '<button class="pill' + (t[0] === tp ? ' on' : '') + '" data-a="askTopic" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    AK.chips(list) + '<div class="chat" id="chat" aria-live="polite">' + ms.map(function(m, i){ return AK.bubble(m, i === ms.length - 1); }).join('') + '</div>' +
    '<div class="composer"><input type="text" id="askIn" placeholder="Ask anything…" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Ask Aura"><button class="send" data-a="askSend" aria-label="Send">' + UI.icon('right') + '</button></div></div>',
    mount:function(){ var i = document.getElementById('askIn'); i.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); AK.send(i.value); } });
      if (AK.scroll) { AK.scroll = false; var c = document.getElementById('chat'); if (c && c.lastElementChild) c.lastElementChild.scrollIntoView({block:'nearest', behavior:UI.reduced() ? 'auto' : 'smooth'}); } }};
});
AK.send = function(text, id){
  text = String(text || '').trim().slice(0, 200); if (!text) return;
  var e = id ? AK.byId(id) : AK.find(text); AK.msgs.push({me:true, text:text}, {typing:true}); while (AK.msgs.length > 30) AK.msgs.shift();
  AK.scroll = true; UI.keepY = true; UI.refresh();
  setTimeout(function(){ AK.msgs.pop(); AK.msgs.push(e ? {id:e.id} : {id:null, near:AK.near(text)}); AK.scroll = true; if (UI.path() === 'ask') { UI.keepY = true; UI.refresh(); } }, UI.reduced() ? 60 : 550);
};
UI.act('askSend', function(){ var i = document.getElementById('askIn'); AK.send(i && i.value); });
UI.act('askQ', function(el){ var e = AK.byId(el.dataset.v); if (e) AK.send(e.q, e.id); });
UI.act('askTopic', function(el){ AK.tp = el.dataset.v; UI.keepY = true; UI.refresh(); });
UI.act('askClear', function(){ AK.msgs = []; UI.render(); });
