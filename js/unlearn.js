/* Unlearn: Module 1, the ex. */
var Un = window.Un = {};
UI.route('unlearn', function(){
  var f = UI.flow;
  var acc = function(list){ return list.map(function(x){ var open = f.open === x.id;
    return '<div class="card' + (open ? ' glow' : '') + '"><button class="row between" style="width:100%;background:none;border:0;padding:0;text-align:left;cursor:pointer;min-height:44px" data-a="unOpen" data-v="' + x.id + '"><div><span class="label">' + x.s + '</span><h3 style="margin-top:2px">' + x.t + '</h3></div>' + UI.icon(open ? 'x' : 'right') + '</button>' +
      (open ? '<div class="stack-s" style="margin-top:10px">' + x.b.map(function(p){ return '<p>' + UI.esc(p) + '</p>'; }).join('') + '<div>' + UI.why(x.why) + '</div></div>' : '') + '</div>'; }).join(''); };
  var wk = AT.week().length, cc = S.d.crush.length;
  var attach = '<div class="label" style="margin-top:8px">Getting attached fast</div>' +
    '<a class="card tap row" href="#/unlearn/crush" style="color:inherit;text-decoration:none;gap:12px">' + D.tile('heart', '#F472B6', 'lg') + '<div class="grow"><div class="row between"><h3>Crush Check</h3>' + UI.xpTag('crush') + '</div><p class="small" style="margin-top:2px">She was nice to you. What does it actually mean?' + (cc ? ' · ' + cc + ' done' : '') + '</p></div></a>' +
    '<a class="card tap row" href="#/unlearn/cup" style="color:inherit;text-decoration:none;gap:12px">' + AT.cupSvg(AT.week(), 'hub', 36) + '<div class="grow"><div class="row between"><h3>Attention Cup</h3>' + UI.xpTag('cup') + '</div><p class="small" style="margin-top:2px">' + wk + ' of ' + D.sources.length + ' sources this week. More sources, calmer head.</p></div></a>' +
    '<div class="label" style="margin-top:4px">Why it hits so hard</div>' + acc(D.attach);
  return {keepScroll:!!f.keep, html:'<div class="stack"><div class="top" style="align-items:flex-start"><div><span class="label">Module 1 · The ex and getting attached</span><h1 style="margin-top:4px">Unlearn</h1></div><button class="icon-btn" data-a="menu" aria-label="Menu">' + UI.icon('menu') + '</button></div>' +
    '<a class="btn primary block lg" href="#/unlearn/missing">Missing her right now</a>' +
    '<div class="grid2"><a class="card tap stack-s" href="#/unlearn/burn" style="display:block;color:inherit;text-decoration:none">' + D.tile('flame', '#FB923C', 'lg') + '<h3>Release the Ex\'s Shame</h3><span class="small faint">Type it. Burn it.</span></a>' +
    '<a class="card tap stack-s" href="#/unlearn/who" style="display:block;color:inherit;text-decoration:none">' + D.tile('spark', '#C4B5FD', 'lg') + '<h3>Who am I now?</h3><span class="small faint">' + S.d.identity.length + (S.d.identity.length === 1 ? ' thing that\'s only yours' : ' things that are only yours') + '</span></a></div>' +
    attach + '<div class="label" style="margin-top:8px">What actually happened with her</div>' + acc(D.explain) +
    '<div class="card tight small">' + UI.esc(R.byId.lonely.b) + ' (' + UI.esc(R.byId.lonely.c) + ')</div></div>'};
});
UI.act('unOpen', function(el){ UI.flow.open = UI.flow.open === el.dataset.v ? null : el.dataset.v; UI.flow.keep = true; UI.keepY = true; UI.refresh(); });
Un.summer = function(){ var m = new Date().getMonth(); return m >= 4 && m <= 8; };
UI.route('unlearn/missing', function(){
  var f = UI.flow, s = f.s || 'hurt', h = f.h || S.d.hurts.slice();
  if (s === 'hurt') return '<div class="stack-l">' + UI.top('Missing her', '#/unlearn', UI.why(['reappraise', 'rejection'], 'Why')) +
    '<div class="stack-s"><span class="label">Step 1 · The real picture</span><h1>Name 3 real things she did that hurt you.</h1><p>Not to stay angry. Your brain is replaying the highlight reel. This adds the rest of the footage.</p></div>' +
    [0, 1, 2].map(function(i){ return '<input type="text" data-f="h' + i + '" value="' + UI.esc(f['h' + i] != null ? f['h' + i] : (h[i] || '')) + '" placeholder="' + (i + 1) + '." aria-label="Thing ' + (i + 1) + '" autocomplete="off">'; }).join('') +
    '<label class="check"><input type="checkbox" data-f="keep" ' + (f.keep !== false && (f.keep || S.d.hurts.length) ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--accent)"> Keep this list for next time (stays on this phone)</label>' +
    '<button class="btn primary block lg" data-a="missNext">Next</button><div class="steps"><i class="on"></i><i></i></div></div>';
  if (s === 'fin') return {sos:false, html:UI.done({t:'Handled.', s:'You saw the full picture, then gave your brain something better to do. That\'s how the pull loses its grip.', xp:D.xp.missing, to:f.d === 'Block Drop' ? '#/game' : '#/unlearn', btn:f.d === 'Block Drop' ? 'Play Block Drop' : 'Done', c1:'#A5B4FC', c2:'#0EA5E9'})};
  var ds = ['Fortnite with a stop time', Un.summer() ? 'A mall walk or the gym' : 'A walk outside', 'A shower', 'Music, loud', 'Text a friend', 'Block Drop'];
  return '<div class="stack-l">' + UI.top('Missing her', '#/unlearn') + '<div class="stack-s"><span class="label">Step 2 · Lift your mood</span><h1>Now pick a distraction.</h1><p>Step 1 loosens the pull but can feel heavy. A distraction lifts your mood back up. That\'s why there are two steps.</p></div>' +
    UI.chips('d', ds) + '<button class="btn primary block lg" data-a="missDone" data-need="d"' + (f.d ? '' : ' disabled') + '>Go do it ' + UI.xpTag('missing') + '</button>' +
    '<div class="steps"><i class="on"></i><i class="on"></i></div></div>';
});
UI.act('missNext', function(){ UI.capture(); var f = UI.flow, list = [f.h0, f.h1, f.h2].map(function(x){ return (x || '').trim(); }).filter(Boolean);
  if (!list.length) { UI.toast('Write at least one'); return; } S.d.hurts = f.keep ? list : []; S.save(); UI.step({s:'pick'}); });
UI.act('missDone', function(){ S.earn('missing', UI.flow.d); UI.chime(true); UI.step({s:'fin'}); });
UI.route('unlearn/burn', function(){
  var f = UI.flow, line = 'Her cheating was about her brokenness. I refuse to carry her shame.';
  if (f.burnt) return {html:'<div class="stack-l">' + UI.top('Release the Ex\'s Shame', '#/unlearn') + '<div class="full center stack-l" style="min-height:60vh">' + (f.xp ? UI.burstOrb('#FDBA74', '#F97316', '110px') : '') + '<span class="label">Say it out loud</span><p class="say">"' + line + '"</p>' +
    (f.xp ? RW.block(S.recent()) : '') + '<a class="btn primary block lg" href="#/today">Back to real life</a></div></div>'};
  return {html:'<div class="stack-l">' + UI.top('Release the Ex\'s Shame', '#/unlearn', UI.why(['writing', 'shame'], 'Why')) +
    '<div class="stack-s"><span class="label">Daily · The Burn</span><h1>What are you still carrying?</h1><p>Type it out. Then hold the button and watch it go. Nothing is saved unless you choose.</p></div>' +
    '<div id="burnArea"><textarea id="burnText" placeholder="Whatever she made you believe about yourself...">' + UI.esc(f.txt || '') + '</textarea></div>' +
    '<label class="check"><input type="checkbox" id="burnKeep" style="width:22px;height:22px;accent-color:var(--accent)"> Keep a copy in my private journal</label>' +
    '<button class="btn block lg hold" id="holdBtn" style="touch-action:none"><span>' + UI.icon('flame') + ' Hold to burn</span></button></div>',
    mount:function(){
      var b = document.getElementById('holdBtn'), t0 = 0, timer = null;
      var stop = function(){ clearInterval(timer); timer = null; b.style.setProperty('--p', '0%'); };
      b.addEventListener('pointerdown', function(e){ var tx = document.getElementById('burnText').value.trim(); if (!tx) { UI.toast('Type something first'); return; }
        e.preventDefault(); t0 = Date.now(); clearInterval(timer); timer = setInterval(function(){ var p = Math.min(1, (Date.now() - t0) / 1500); b.style.setProperty('--p', p * 100 + '%');
          if (p >= 1) { stop(); Un.burn(tx, document.getElementById('burnKeep').checked); } }, 30); UI.timers.push(stop); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(ev){ b.addEventListener(ev, function(){ if (timer) stop(); }); });
    }};
});
Un.burn = function(text, keep){
  if (keep) { S.d.journal.push({t:Date.now(), k:'burn', text:text}); S.save(); }
  var area = document.getElementById('burnArea'), box = document.createElement('div'); box.className = 'burn-box'; UI.vibe([20, 30, 20, 30, 60]);
  var chars = Array.from(text), step = Math.min(14, 1400 / Math.max(1, chars.length)), i = 0;
  text.split(/(\s+)/).forEach(function(tok){ if (!tok) return;
    if (/^\s+$/.test(tok)) { if (tok.indexOf('\n') > -1) box.appendChild(document.createElement('br')); else box.appendChild(document.createTextNode(' ')); i += tok.length; return; }
    var w = document.createElement('span'); w.className = 'w';
    Array.from(tok).forEach(function(ch){ var s = document.createElement('span'); s.className = 'c'; s.textContent = ch;
      s.style.setProperty('--dx', (Math.random() * 80 - 40).toFixed(0) + 'px'); s.style.setProperty('--rot', (Math.random() * 90 - 45).toFixed(0) + 'deg'); s.style.animationDelay = (i++ * step) + 'ms'; w.appendChild(s); });
    box.appendChild(w); });
  area.innerHTML = ''; area.appendChild(box); document.getElementById('holdBtn').disabled = true;
  requestAnimationFrame(function(){ box.querySelectorAll('span.c').forEach(function(s){ s.classList.add('go'); }); });
  for (var k = 0; k < 26; k++) { var sp = document.createElement('i'); sp.className = 'spark'; sp.style.left = (Math.random() * 100) + '%'; sp.style.top = (40 + Math.random() * 50) + '%';
    sp.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); sp.style.animationDelay = (Math.random() * 1600) + 'ms'; box.appendChild(sp); }
  var xp = S.doneToday(['burn']) ? 0 : S.earn('burn');
  UI.after(function(){ UI.chime(); UI.step({burnt:true, xp:xp}); }, Math.min(3400, chars.length * step + 1900));
};
UI.route('unlearn/who', function(){
  var f = UI.flow; if (!f.kind) f.kind = 'interest'; var kinds = [['interest', 'Interests'], ['value', 'Values'], ['goal', 'Goals']];
  return '<div class="stack">' + UI.top('Who am I now?', '#/unlearn', UI.why(['identity'], 'Why')) +
    '<div class="stack-s"><h1>Things that are only yours.</h1><p>Interests, values, goals. Stuff that was never about her. Add one whenever you notice it.</p></div>' +
    '<div class="card stack-s">' + UI.chips('kind', kinds.map(function(k){ return k[0]; }), kinds.map(function(k){ return k[1]; })) +
    '<div class="row"><input type="text" id="idText" placeholder="e.g. getting better at chess" autocomplete="off"><button class="icon-btn" data-a="idAdd" aria-label="Add">' + UI.icon('plus') + '</button></div></div>' +
    kinds.map(function(k){ var items = S.d.identity.filter(function(x){ return x.kind === k[0]; }); if (!items.length) return '';
      return '<div class="card"><span class="label">' + k[1] + '</span>' + items.map(function(x){ return '<div class="item" style="cursor:default"><div class="t"><b>' + UI.esc(x.text) + '</b></div><button class="icon-btn" data-a="idDel" data-t="' + x.t + '" aria-label="Remove">' + UI.icon('x') + '</button></div>'; }).join('') + '</div>'; }).join('') + '</div>';
});
UI.act('idAdd', function(){ var t = UI.val('idText'); if (!t) return; S.d.identity.push({t:Date.now(), kind:UI.flow.kind || 'interest', text:t.slice(0, 120)});
  var got = S.doneToday(['identity']) ? 0 : S.earn('identity'); if (!got) { S.save(); RW.check(); } UI.keepY = true; UI.refresh(); if (got) { UI.toast('+' + got + ' XP'); RW.toastNew(S.recent()); } });
UI.act('idDel', function(el){ S.d.identity = S.d.identity.filter(function(x){ return String(x.t) !== el.dataset.t; }); S.save(); UI.keepY = true; UI.refresh(); });
