/* Why It Works, If It Gets Heavy, Cold-State Letter, Aura Wrapped, Settings, onboarding, PIN. */
var X = window.X = {};
UI.route('why', function(){
  return '<div class="stack">' + UI.top('Why It Works', '#/today') + '<div class="stack-s"><h1>The research library.</h1><p>Every tool in Aura and what it\'s built on. Each card has an honest label:</p><div class="chips" style="gap:6px">' +
    ['strong', 'some', 'philo', 'street'].map(UI.evTag).join('') + '</div><p class="small faint">Street rule means useful, but not formally tested. Sources open in your browser.</p></div>' +
    Object.keys(R.groups).map(function(g){ return '<div class="label" style="margin-top:18px">' + R.groups[g] + '</div>' + R.cards.filter(function(c){ return c.m === g; }).map(UI.card).join(''); }).join('') + '</div>';
});
UI.route('heavy', function(){
  var tel = function(n, label, sub){ return '<a class="card tap row" href="tel:' + n.replace(/\s/g, '') + '" style="color:inherit;text-decoration:none"><div class="grow"><b>' + label + '</b><div class="small faint">' + sub + '</div></div><span class="num" style="font-size:20px">' + n + '</span></a>'; };
  return {theme:'night', html:'<div class="stack">' + UI.top('If It Gets Heavy', '#/today') +
    '<p style="font-size:17px;color:var(--fg)">Doing this on your own is your call. If a night ever gets darker than usual, like thoughts of hurting yourself, tell someone that same night.</p>' +
    tel('999', 'UAE emergency: police', 'Any emergency') + tel('998', 'UAE emergency: ambulance', 'Medical emergency') +
    tel('800 4673', 'National Mental Support Line (800 HOPE)', 'UAE Ministry of Health and Prevention') +
    '<button class="card tap row" style="width:100%;text-align:left" data-a="copy" data-text="hey, rough night. can you talk for a bit?"><div class="grow"><b>Text someone you trust</b><div class="small faint">"hey, rough night. can you talk for a bit?"</div></div>' + UI.icon('copy') + '</button></div>'};
});
UI.route('letter', function(){
  var had = !!S.d.letter;
  return '<div class="stack-l">' + UI.top('Cold-State Letter', '#/today', UI.why(['hotcold', 'eft'], 'Why')) +
    '<div class="stack-s"><span class="label">Write it while you\'re calm</span><h1>A message from calm you.</h1><p>When an urge hits, your brain forgets how you feel right now. Aura shows this letter inside SOS and at 4 AM.</p></div>' +
    '<div class="card tight small stack-s"><span class="label">Ideas</span><div>Why does this matter to you?</div><div>How will tomorrow morning feel if you ride it out?</div><div>What would you tell your brother if he were in your spot?</div></div>' +
    '<textarea id="letterT" style="min-height:180px" placeholder="Yo. It\'s me, calm you...">' + UI.esc(S.d.letter) + '</textarea>' +
    '<button class="btn primary block lg" data-a="letterSave">Save letter' + (had || S.d.log.some(function(e){ return e.k === 'letter'; }) ? '' : ' ' + UI.xpTag('letter')) + '</button></div>';
});
UI.act('letterSave', function(){ S.d.letter = UI.val('letterT').slice(0, 1200); var first = !S.d.log.some(function(e){ return e.k === 'letter'; });
  if (S.d.letter && first) { S.earn('letter'); RW.toastNew(S.recent()); } else S.save(); UI.toast(S.d.letter ? 'Saved. It\'ll be there when you need it.' : 'Letter cleared'); UI.go('#/today'); });
X.wrap = function(ym){
  var f = UI.flow; if (f.safe == null) f.safe = true; var st = S.monthStats(ym), i = f.i || 0;
  var mname = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1).toLocaleString('en', {month:'long'});
  var sensitive = ['Missing her, handled', 'Released the shame', 'Urge surfed', 'Block game', 'If-then plan', 'Cold-State Letter', 'Crush Check', 'Attention Cup', 'Phone lockdown'];
  var tool = st.tool && f.safe && sensitive.indexOf(st.tool) > -1 ? null : st.tool;
  var slides = [
    {a:'#5EEAD4', b:'#A78BFA', h:'<span class="label">Aura Wrapped</span><h1 style="font-size:44px">Your ' + mname + '.</h1><p>Tap the right side to go forward.</p>'},
    {a:'#7DD3FC', b:'#6366F1', h:'<span class="label">You showed up</span><span class="num">' + st.days + '</span><h2>day' + (st.days === 1 ? '' : 's') + ' of practice</h2><p>Not perfect days. Days you did something.</p>'},
    !f.safe && {a:'#C4B5FD', b:'#7C3AED', h:'<span class="label">Urges surfed</span><span class="num">' + st.urges + '</span><h2>waves ridden out</h2><p>Every one weakened the habit loop.</p>'},
    {a:'#93C5FD', b:'#8B5CF6', h:'<span class="label">Social reps</span><span class="num">' + st.reps + '</span><h2>' + st.awk + ' of them awkward</h2><p>Awkward reps count double. Heavy weight practice.</p>'},
    st.ms && {a:'#F9A8D4', b:'#5EEAD4', h:'<span class="label">Prediction vs. Reality</span><h2 style="font-size:30px">Your brain predicted <span style="color:#F9A8D4">' + st.ms.pred + '</span>.</h2><h2 style="font-size:30px">Reality: <span style="color:#5EEAD4">' + st.ms.actual + '</span>.</h2><p>The thing you feared happened ' + st.ms.yes + ' of ' + st.ms.n + ' times.</p>'},
    !f.safe && {a:'#A78BFA', b:'#2DD4BF', h:'<span class="label">Longest run</span><span class="num">' + st.run + '</span><h2>days in a row</h2><p>Slips never erased a single one of them.</p>'},
    tool && {a:'#FCD34D', b:'#F97316', h:'<span class="label">Most-used tool</span><h1 style="font-size:40px">' + UI.esc(tool) + '</h1>'},
    {a:'#FDE68A', b:'#A78BFA', h:'<span class="label">XP earned</span><span class="num">' + st.xp + '</span><h2>Level: ' + S.level(S.d.xp).n + '</h2>'},
    {a:'#5EEAD4', b:'#6366F1', h:'<h1 style="font-size:44px">Keep driving.</h1><p>Next month starts with whatever you do today.</p><a class="btn primary lg" href="#/today" style="position:relative;z-index:3;pointer-events:auto;align-self:flex-start">Done</a>'}
  ].filter(Boolean);
  i = Math.min(i, slides.length - 1); f.n = slides.length; var sl = slides[i];
  return {nav:false, sos:false, html:'', bg:'<div class="wrapped" style="--s1:' + sl.a + ';--s2:' + sl.b + '"><div class="glow-bg"></div><div class="bars">' + slides.map(function(_, k){ return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
    '<div class="row between" style="margin-top:12px;position:relative;z-index:3"><button class="chip' + (f.safe ? ' on' : '') + '" data-a="wrapSafe">Screenshot-safe: ' + (f.safe ? 'on' : 'off') + '</button><a class="icon-btn" href="#/today" aria-label="Close">' + UI.icon('x') + '</a></div>' +
    '<div class="tap-zones" style="z-index:2"><button data-a="wrapGo" data-d="-1" aria-label="Previous slide" style="background:none;border:0"></button><button data-a="wrapGo" data-d="1" aria-label="Next slide" style="background:none;border:0"></button></div>' +
    '<div class="slide" style="pointer-events:none" aria-live="polite">' + sl.h + '</div></div>'};
};
UI.route('wrapped', function(){ return X.wrap(S.today().slice(0, 7)); });
UI.route('wrapped/:ym', function(p){ return X.wrap(/^\d{4}-\d{2}$/.test(p.ym) ? p.ym : S.today().slice(0, 7)); });
UI.act('wrapGo', function(el){ var f = UI.flow; f.i = Math.max(0, Math.min((f.n || 1) - 1, (f.i || 0) + (+el.dataset.d))); UI.vibe(8); UI.render(); });
UI.act('wrapSafe', function(){ UI.flow.safe = !UI.flow.safe; UI.flow.i = 0; UI.render(); });
X.ics = function(){
  var d = S.today().replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  var ev = function(id, hh, title){ return ['BEGIN:VEVENT', 'UID:' + id + '-' + d + '@aura.local', 'DTSTAMP:' + stamp, 'DTSTART;TZID=Asia/Dubai:' + d + 'T' + hh + '0000', 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    'SUMMARY:' + title, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aura//Reminders//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VTIMEZONE', 'TZID:Asia/Dubai', 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0400', 'TZOFFSETTO:+0400', 'TZNAME:+04', 'END:STANDARD', 'END:VTIMEZONE'].concat(ev('daily', '08', 'Daily check'), ev('evening', '21', 'Evening review'), ['END:VCALENDAR']).join('\r\n') + '\r\n';
};
UI.route('settings', function(){
  var f = UI.flow, st = S.d.settings, tg = function(k, label, sub){ return '<button class="item" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-a="setToggle" data-k="' + k + '"><div class="t"><b>' + label + '</b><span>' + sub + '</span></div><span class="chip' + (st[k] ? ' on' : '') + '" style="min-height:34px">' + (st[k] ? 'On' : 'Off') + '</span></button>'; };
  var pinIn = function(id, ph){ return '<input type="password" id="' + id + '" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="' + ph + '" autocomplete="off" style="text-align:center;letter-spacing:.4em">'; };
  return '<div class="stack">' + UI.top('Settings', '#/today') +
    '<div class="card stack-s"><span class="label">Your name</span><p class="small">Used for self-talk, like "' + UI.name() + ', you\'re just gathering data."</p><div class="row"><input type="text" id="nm" value="' + UI.esc(S.d.name) + '" maxlength="24" autocomplete="off"><button class="btn sm" data-a="nameSave">Save</button></div></div>' +
    '<div class="card" style="padding-top:6px;padding-bottom:6px">' + tg('sound', 'Sound', 'Soft brown noise during practice, a chime when you finish') + tg('reduced', 'Reduced motion', 'Calmer animations everywhere') + '</div>' +
    '<div class="card stack-s"><span class="label">PIN lock</span><p class="small">' + (S.d.pin ? 'A PIN is set.' : 'Optional.') + ' It\'s a privacy screen, not encryption. If you forget it, the only way back in is deleting your data.</p><div class="grid2">' + pinIn('p1', 'PIN') + pinIn('p2', 'Again') + '</div>' +
    '<div class="grid2"><button class="btn sm" data-a="pinSave">' + (S.d.pin ? 'Change PIN' : 'Set PIN') + '</button>' + (S.d.pin ? '<button class="btn sm ghost" data-a="pinOff">Remove PIN</button>' : '') + '</div></div>' +
    '<a class="card tap row" href="#/reminders" style="color:inherit;text-decoration:none">' + UI.icon('bell') + '<div class="grow"><b>Reminders</b><div class="small faint">' + (S.d.push ? 'On · 8 AM and 9 PM' : 'Off') + '</div></div>' + UI.icon('right') + '</a>' +
    '<div class="card stack-s"><span class="label">Install on your phone</span><p class="small">iPhone: in Safari tap •••, then Share, then Add to Home Screen, with Open as Web App on. Android: open the browser menu, then Install app. It works offline after that.</p></div>' +
    '<div class="card stack-s"><span class="label">Backup</span><p class="small">Everything lives only on this phone. A backup file holds your private notes, so keep it somewhere only you can open.</p><div class="grid2"><button class="btn sm" data-a="expGet">Export</button><label class="btn sm" for="imp">Import</label></div><input type="file" id="imp" accept="application/json,.json" hidden></div>' +
    (f.del ? '<div class="card stack-s" style="border-color:rgba(245,158,11,.45)"><h3>Delete everything?</h3><p class="small">This wipes XP, logs, journal, plans and your letter from this phone. It can\'t be undone. Type DELETE to confirm.</p><input type="text" id="delT" autocomplete="off" placeholder="DELETE"><div class="grid2"><button class="btn sm" data-a="delYes">Delete all data</button><button class="btn sm ghost" data-a="delNo">Cancel</button></div></div>'
      : '<button class="btn ghost block" data-a="delAsk">Delete all data</button>') +
    '<p class="small faint center">Aura is a coach, not therapy or medical care. No accounts, no tracking, no servers.</p></div>';
});
UI.act('nameSave', function(){ S.d.name = UI.val('nm').slice(0, 24); S.save(); UI.toast('Saved'); UI.keepY = true; UI.refresh(); });
UI.act('setToggle', function(el){ var k = el.dataset.k; S.d.settings[k] = !S.d.settings[k]; S.save(); if (k === 'sound' && S.d.settings.sound) UI.chime(); UI.keepY = true; UI.refresh(); });
UI.act('pinSave', function(){ var a = UI.val('p1'), b = UI.val('p2'); if (!/^\d{4}$/.test(a)) { UI.toast('PIN must be 4 digits'); return; } if (a !== b) { UI.toast('PINs don\'t match'); return; }
  S.d.pin = S.hash(a); S.save(); UI.unlocked = true; UI.toast('PIN set'); UI.keepY = true; UI.refresh(); });
UI.act('pinOff', function(){ S.d.pin = null; S.save(); UI.toast('PIN removed'); UI.keepY = true; UI.refresh(); });
UI.act('icsGet', function(){ UI.download('reminders.ics', X.ics(), 'text/calendar'); UI.toast('Open the file to add it to your calendar'); });
UI.act('expGet', function(){ S.d.lastBackup = Date.now(); S.save(); UI.download('aura-backup-' + S.today() + '.json', JSON.stringify(S.d), 'application/json'); });
UI.act('delAsk', function(){ UI.flow.del = true; UI.keepY = true; UI.refresh(); });
UI.act('delNo', function(){ UI.flow.del = false; UI.keepY = true; UI.refresh(); });
UI.act('delYes', function(){ if (UI.val('delT').toUpperCase() !== 'DELETE') { UI.toast('Type DELETE to confirm'); return; } S.wipe(); UI.flow = {}; UI.unlocked = false; UI.toast('All data deleted'); UI.go('#/today'); });
document.addEventListener('change', function(e){
  if (e.target.id !== 'imp' || !e.target.files[0]) return; var file = e.target.files[0], rd = new FileReader();
  rd.onload = function(){ var o = null; try { o = JSON.parse(rd.result); } catch (err) {} e.target.value = '';
    if (!S.valid(o)) { UI.toast('That file isn\'t an Aura backup'); return; }
    UI.sheet('<div class="stack"><h2>Replace everything?</h2><p>This swaps all data on this phone for the backup from ' + UI.esc(S.dayKey(o.created || Date.now())) + ' start date.</p><div class="grid2"><button class="btn primary" data-a="impYes">Replace</button><button class="btn" data-a="closeSheet">Cancel</button></div></div>');
    X.pending = o; };
  rd.readAsText(file);
});
UI.act('impYes', function(){ if (!X.pending) return; S.d = S.merge(X.pending); X.pending = null; S.d.onboarded = true; S.save(); UI.unlocked = true; UI.closeSheet(); UI.toast('Backup restored'); UI.go('#/today'); });
/* First launch: 3 skippable screens. */
UI.route('onboard', function(){
  var f = UI.flow, s = f.ob || 0, skip = '<button class="btn ghost block" data-a="obNext">Skip</button>', dots = '<div class="steps">' + [0, 1, 2].map(function(k){ return '<i class="' + (k <= s ? 'on' : '') + '"></i>'; }).join('') + '</div>';
  var wrap = function(inner){ return {nav:false, sos:s > 0, theme:'today', html:'<div class="full stack-l">' + inner + dots + '</div>'}; };
  if (s === 0) return wrap('<div class="orb-wrap" style="width:180px"><div class="orb" style="--o1:#5EEAD4;--o2:#6366F1;--bright:.95"></div></div><div class="stack-s center"><h1>Aura</h1><p>What should I call you?</p></div>' +
    '<input type="text" id="obName" maxlength="24" placeholder="First name" autocomplete="off" value="' + UI.esc(S.d.name) + '"><p class="small faint center">Used for self-talk. Coaching yourself by name lowers anxiety.</p><button class="btn primary block lg" data-a="obName">Next</button>' + skip);
  if (s === 1) return wrap('<div class="stack"><div class="center"><span class="label">How it works</span><h1 style="margin-top:4px">Small reps. Nothing to lose.</h1></div>' +
    [['wave', '#A78BFA', 'SOS is the wave button', 'One tap from any screen when an urge hits.'], ['spark', '#FDE68A', 'Every rep earns XP', 'XP and badges never go down.'],
     ['reset', '#C4B5FD', 'A slip is a flat tire', 'Patch it and keep driving. Nothing resets.'], ['check', '#5EEAD4', 'It stays on this phone', 'No account. Nobody else sees it.']].map(function(r){
      return '<div class="card tight row" style="gap:12px">' + D.tile(r[0], r[1], 'lg') + '<div><b>' + r[2] + '</b><div class="small faint">' + r[3] + '</div></div></div>'; }).join('') + '</div><button class="btn primary block lg" data-a="obNext">Got it</button>');
  return wrap('<div class="stack center"><span class="label">Optional</span><h1>Lock it?</h1><p>Set a 4-digit PIN so nobody else can open Aura on your phone.</p></div><div class="grid2"><input type="password" id="op1" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="PIN" style="text-align:center;letter-spacing:.4em"><input type="password" id="op2" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Again" style="text-align:center;letter-spacing:.4em"></div>' +
    '<button class="btn primary block lg" data-a="obPin">Set PIN</button><button class="btn ghost block" data-a="obFinish">Skip</button>');
});
UI.act('obName', function(){ S.d.name = UI.val('obName').slice(0, 24); S.save(); UI.flow.ob = 1; UI.render(); });
UI.act('obNext', function(){ UI.flow.ob = (UI.flow.ob || 0) + 1; UI.render(); });
UI.act('obPin', function(){ var a = UI.val('op1'), b = UI.val('op2'); if (!/^\d{4}$/.test(a) || a !== b) { UI.toast(a !== b ? 'PINs don\'t match' : 'PIN must be 4 digits'); return; } S.d.pin = S.hash(a); UI.unlocked = true; X.finishOb(); });
UI.act('obFinish', function(){ X.finishOb(); });
X.finishOb = function(){ S.d.onboarded = true; S.d.start = S.today(); S.save(); UI.flow = {}; UI.needNight = false; UI.go('#/today'); };
UI.route('lock', function(){
  var f = UI.flow; f.pin = f.pin || ''; var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return {nav:false, sos:false, theme:'today', html:'<div class="full stack-l center"><div class="orb-wrap" style="width:120px"><div class="orb" style="--o1:#5EEAD4;--o2:#6366F1;--bright:.9"></div></div><span class="label">Enter PIN</span>' +
    '<div class="pins" id="pins">' + [0, 1, 2, 3].map(function(k){ return '<i class="' + (k < f.pin.length ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
    '<div class="keypad">' + keys.map(function(k){ return k === '' ? '<span></span>' : '<button data-a="key" data-v="' + k + '" aria-label="' + (k === 'del' ? 'Delete' : k) + '">' + (k === 'del' ? UI.icon('del') : k) + '</button>'; }).join('') + '</div>' +
    '<button class="btn ghost" data-a="forgot">Forgot PIN?</button></div>'};
});
X.dots = function(){ var el = document.getElementById('pins'); if (el) el.querySelectorAll('i').forEach(function(d, k){ d.classList.toggle('on', k < UI.flow.pin.length); }); };
UI.act('key', function(el){
  var f = UI.flow, v = el.dataset.v; f.pin = f.pin || ''; if (v === 'del') f.pin = f.pin.slice(0, -1); else if (f.pin.length < 4) f.pin += v; X.dots(); UI.vibe(8);
  if (f.pin.length === 4) { if (S.hash(f.pin) === S.d.pin) { UI.unlocked = true; UI.flow = {}; UI.render(); RW.check(); }
    else { f.pin = ''; var p = document.getElementById('pins'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); UI.vibe([50, 40, 50]); setTimeout(X.dots, 350); } }
});
UI.act('forgot', function(){ UI.sheet('<div class="stack"><h2>Forgot your PIN?</h2><p>There\'s no account, so there\'s nothing to recover it with. The only way in is deleting all data on this phone and starting over.</p><button class="btn block" data-a="forgotWipe">Delete all data and start over</button><button class="btn ghost block" data-a="closeSheet">Cancel</button></div>'); });
UI.act('forgotWipe', function(){ S.wipe(); UI.flow = {}; UI.unlocked = true; UI.closeSheet(); UI.render(); });
/* Profile: the "account" page. Nothing leaves the phone; there's no login on purpose. */
UI.route('profile', function(){
  var lv = S.level(S.d.xp), nm = UI.esc(S.d.name || 'You'), ini = UI.esc((S.d.name || 'A').trim().charAt(0).toUpperCase() || 'A'), got = RW.B.filter(function(b){ return S.d.badges[b.id]; });
  var st = function(n, l){ return '<div class="stat center"><span class="num">' + n + '</span><span class="label">' + l + '</span></div>'; };
  var since = S.fromKey(S.d.start).toLocaleDateString('en', {month:'short', day:'numeric'}), ps = window.P ? P.status() : 'off';
  var row = function(go, ic, col, t, sub){ return '<a class="item" href="' + go + '" style="color:inherit;text-decoration:none">' + D.tile(ic, col) + '<div class="t"><b>' + t + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div><span class="chev">' + UI.icon('right') + '</span></a>'; };
  var nx = RW.next();
  return '<div class="stack">' + UI.top('Profile', '#/today') +
    '<div class="card hero center stack"><div class="avatar" style="width:76px;height:76px;font-size:30px;margin:0 auto;--o1:' + lv.o1 + ';--o2:' + lv.o2 + '">' + ini + '</div>' +
    '<div><h1>' + nm + '</h1><p class="small">Level ' + (lv.i + 1) + ' · ' + lv.n + ' · since ' + since + '</p></div>' +
    '<div><div class="bar xpbar"><i data-to="' + Math.round(lv.prog * 100) + '" style="width:0%"></i></div><div class="row between small faint" style="margin-top:4px"><b class="num" style="color:var(--fg)">' + S.d.xp + ' XP</b><span>' + (D.levels[lv.i + 1] ? (lv.next - S.d.xp) + ' to Level ' + (lv.i + 2) : 'Max level') + '</span></div></div></div>' +
    '<div class="grid3">' + st(RW.days(), 'Days practiced') + st(S.d.urges.length, 'Urges surfed') + st(S.d.missions.length, 'Social reps') +
      st(window.WN ? WN.total() : 0, 'Real-life wins') + st(Object.keys(S.d.reviews).length, 'Reviews') + st(got.length + '<span class="faint" style="font-size:13px">/' + RW.B.length + '</span>', 'Badges') + '</div>' +
    '<a class="card tight" href="#/badges" style="display:block;color:inherit;text-decoration:none"><div class="row between"><span class="label">Badges</span><span class="small faint">See all ›</span></div>' +
      (got.length ? '<div class="row wrap" style="gap:10px;margin-top:10px;padding:2px">' + got.slice(-6).reverse().map(function(b){ return '<span class="bdg" style="--bc:' + b.c + ';padding:0;border:0;background:none"><span class="medal" style="width:40px;height:40px">' + UI.icon(b.ic) + '</span></span>'; }).join('') + '</div>'
        : '<p class="small" style="margin-top:6px">' + (nx ? 'Closest: ' + UI.esc(nx.b.n) + '. ' + UI.esc(nx.b.d) + '.' : '') + '</p>') + '</a>' +
    '<div class="card list-card">' + row('#/progress', 'radar', '#5EEAD4', 'Progress', 'Rings, XP, the habit, missions') + row('#/ask', 'spark', '#A855F7', 'Ask Aura', 'Questions, answered privately') + row('#/reminders', 'bell', ps === 'on' ? '#5EEAD4' : '#FBBF24', 'Reminders', {off:'Off', half:'1 step left', on:'On · 8 AM and 9 PM', stale:'Needs a refresh'}[ps]) +
      row('#/review', 'moon', '#FBBF24', 'The Evening Review', '9:00 PM') + row('#/letter', 'pen', '#5EEAD4', 'Cold-State Letter', S.d.letter ? 'Written' : 'Not written yet') +
      row('#/wrapped', 'spark', '#C4B5FD', 'Aura Wrapped', 'Your month in slides') + row('#/why', 'book', '#93C5FD', 'Why It Works', 'The research library') +
      row('#/low/on', 'battery', '#FBBF24', 'Low Battery Mode', 'Dead day? One job') + row('#/heavy', 'life', '#F9A8D4', 'If It Gets Heavy', '') + row('#/settings', 'sliders', '#A5B4FC', 'Settings', 'Name, PIN, backup') + '</div>' +
    (!S.d.lastBackup || Date.now() - S.d.lastBackup > 30 * 864e5 ? '<a class="card tight row" href="#/settings" style="gap:12px;color:inherit;text-decoration:none;border-color:rgba(251,191,36,.4)">' + D.tile('copy', '#FBBF24') + '<div class="grow"><b>Back up your data</b><div class="small faint">' + (S.d.lastBackup ? 'Last backup ' + Math.floor((Date.now() - S.d.lastBackup) / 864e5) + ' days ago' : 'Never backed up. It only lives on this phone.') + '</div></div>' + UI.icon('right') + '</a>' : '') +
    '<p class="small faint center">No account, no login. Everything stays on this phone.</p></div>';
});
