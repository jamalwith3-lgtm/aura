/* All data lives in localStorage under one versioned key. Nothing leaves the device. */
var S = window.S = {};
S.KEY = 'aura:v1';
S.pad = function(n){ return (n < 10 ? '0' : '') + n; };
S.dayKey = function(d){ d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + S.pad(d.getMonth() + 1) + '-' + S.pad(d.getDate()); };
S.fromKey = function(k){ var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
S.addDays = function(k, n){ var d = S.fromKey(k); d.setDate(d.getDate() + n); return S.dayKey(d); };
S.today = function(){ return S.dayKey(); };
S.hour = function(){ return new Date().getHours(); };
S.isNight = function(){ var h = S.hour(); return h >= 23 || h < 5; };
S.blank = function(){ return {v:1, created:Date.now(), start:S.dayKey(), name:'', pin:null, onboarded:false,
  settings:{sound:false, reduced:false}, xp:0, log:[], urges:[], slips:[], missions:[], reviews:{}, energy:{},
  low:null, stop:null, plans:[], hurts:[], identity:[], letter:'', journal:[], phoneOut:null, seen:{}, push:null, badges:{}, crush:[], cup:{}, wins:{}, shield:{}, lastBackup:null}; };
S.load = function(){
  try { var raw = localStorage.getItem(S.KEY); S.d = raw ? S.merge(JSON.parse(raw)) : S.blank(); }
  catch (e) { S.d = S.blank(); }
};
S.merge = function(o){ var b = S.blank(); Object.keys(b).forEach(function(k){ if (o[k] !== undefined) b[k] = o[k]; });
  b.settings = Object.assign(S.blank().settings, o.settings || {}); return b; };
S.save = function(){ try { localStorage.setItem(S.KEY, JSON.stringify(S.d)); } catch (e) { UI.toast("Couldn't save. Is storage full?"); } };
S.valid = function(o){ return o && o.v === 1 && Array.isArray(o.log) && typeof o.xp === 'number'; };
S.wipe = function(){ try { localStorage.removeItem(S.KEY); } catch (e) {} S.d = S.blank(); };
/* PIN is a privacy screen, not encryption. */
S.hash = function(pin){ var h = 2166136261, s = 'aura-pin:' + pin; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
S.level = function(xp){
  var L = D.levels, i = 0; while (i < L.length - 1 && xp >= L[i + 1].xp) i++;
  var cur = L[i], nxt = L[i + 1], tier = 0;
  if (!nxt) { tier = Math.floor((xp - cur.xp) / 1500); var base = cur.xp + tier * 1500; return {i:i, n:cur.n + (tier ? ' ' + 'I II III IV V VI VII VIII IX X'.split(' ')[Math.min(tier, 9)] : ''), o1:cur.o1, o2:cur.o2, next:base + 1500, prog:(xp - base) / 1500}; }
  return {i:i, n:cur.n, o1:cur.o1, o2:cur.o2, next:nxt.xp, prog:(xp - cur.xp) / (nxt.xp - cur.xp)};
};
/* Every reward is fixed and shown up front. S.last feeds the finish screen: XP, full-day bonus, new badges, level-up. */
S.earn = function(k, note){
  var xp = D.xp[k] || 0, before = S.d.xp, lv0 = S.level(before).n;
  S.d.log.push({t:Date.now(), k:k, xp:xp, n:note || undefined}); S.d.xp += xp;
  var ex = window.RW ? RW.after(k) : {bonus:0, badges:[]}; S.save();
  var lv1 = S.level(S.d.xp).n;
  S.last = {t:Date.now(), k:k, xp:xp, before:before, bonus:ex.bonus, badges:ex.badges, up:lv1 !== lv0 ? lv1 : null};
  return xp;
};
S.recent = function(){ return S.last && Date.now() - S.last.t < 20000 ? S.last : null; };
S.doneOn = function(day, keys){ return S.d.log.some(function(e){ return keys.indexOf(e.k) > -1 && S.dayKey(e.t) === day; }); };
S.doneToday = function(keys){ return S.doneOn(S.today(), keys); };
S.countSince = function(keys, days){ var from = S.fromKey(S.addDays(S.today(), -(days - 1))).getTime();
  return S.d.log.filter(function(e){ return keys.indexOf(e.k) > -1 && e.t >= from; }).length; };
S.isLow = function(){ return S.d.low === S.today(); };
S.practiceMap = function(){ var m = {}; S.d.log.forEach(function(e){ if (e.k !== 'plan' && e.k !== 'day') { var k = S.dayKey(e.t); m[k] = (m[k] || 0) + 1; } }); return m; };
S.slipMap = function(){ var m = {}; S.d.slips.forEach(function(s){ var k = s.day || S.dayKey(s.t); m[k] = (m[k] || 0) + 1; }); return m; };
S.last7 = function(){ var m = S.practiceMap(), n = 0, out = []; for (var i = 6; i >= 0; i--) { var k = S.addDays(S.today(), -i); out.push(!!m[k]); if (m[k]) n++; } return {n:n, days:out}; };
/* Orb brightness follows the last 7 days. A flat tire dims it a little until the next practice. Never below 0.35. */
S.bright = function(){
  var b = 0.55 + 0.45 * (S.last7().n / 7), lastSlip = 0, lastPrac = 0;
  S.d.slips.forEach(function(s){ lastSlip = Math.max(lastSlip, s.t); });
  S.d.log.forEach(function(e){ if (e.k !== 'plan' && e.k !== 'day') lastPrac = Math.max(lastPrac, e.t); });
  if (lastSlip && lastSlip > lastPrac) b -= 0.1;
  return Math.max(0.45, Math.min(1, b));
};
S.daysBetween = function(a, b){ return Math.round((S.fromKey(b) - S.fromKey(a)) / 864e5); };
S.monthFree = function(ym){
  ym = ym || S.today().slice(0, 7); var slips = S.slipMap(), start = ym + '-01', end = S.today().slice(0, 7) === ym ? S.today() : S.addDays(S.dayKey(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0)), 0);
  if (S.d.start > start) start = S.d.start; var free = 0, total = 0;
  for (var k = start; k <= end; k = S.addDays(k, 1)) { total++; if (!slips[k]) free++; }
  return {free:free, total:Math.max(total, 0)};
};
S.longestRun = function(from, to){
  from = from || S.d.start; to = to || S.today(); var slips = S.slipMap(), best = 0, cur = 0;
  if (from < S.d.start) from = S.d.start;
  for (var k = from; k <= to; k = S.addDays(k, 1)) { if (slips[k]) cur = 0; else { cur++; best = Math.max(best, cur); } }
  return best;
};
S.whenHour = {Morning:9, Afternoon:15, Evening:20, 'Late night':1};
S.eventHours = function(){ return S.d.urges.map(function(u){ return new Date(u.t).getHours(); })
  .concat(S.d.slips.map(function(s){ return s.when ? S.whenHour[s.when] : new Date(s.t).getHours(); })); };
S.hr = function(h){ h = (h + 24) % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };
S.riskWindow = function(){
  var hs = S.eventHours(); if (hs.length < 3) return null; var best = -1, bestN = 0, bestS = 0;
  for (var h = 0; h < 24; h++) { var n = hs.filter(function(x){ return ((x - h + 24) % 24) < 3; }).length, st = hs.filter(function(x){ return x === h; }).length;
    if (n > bestN || (n === bestN && st > bestS)) { bestN = n; best = h; bestS = st; } }
  return {start:best, label:S.hr(best) + ' and ' + S.hr(best + 3), n:bestN, of:hs.length, late:[22, 23, 0, 1, 2, 3, 4].indexOf(best) > -1};
};
S.top = function(arr){ var c = {}, best = null; arr.forEach(function(x){ if (x) { c[x] = (c[x] || 0) + 1; if (!best || c[x] > c[best]) best = x; } }); return best; };
S.topTrigger = function(){ return S.top(S.d.urges.map(function(u){ return u.feel; }).concat(S.d.slips.map(function(s){ return (s.felt || '').toLowerCase(); }))); };
S.topPlace = function(){ return S.top(S.d.urges.map(function(u){ return u.place; }).concat(S.d.slips.map(function(s){ return s.where; }))); };
S.topApp = function(){ return S.top(S.d.urges.map(function(u){ return u.app && u.app !== 'Nothing' ? u.app : null; })); };
S.suggestPlan = function(){
  var w = S.riskWindow(), f = S.topTrigger(), map = {lonely:'Lonely', bored:'Bored', stressed:'Stressed', tired:'Tired', angry:'Angry', hungry:'Hungry'};
  if (w && w.late) return D.planFor.late; if (S.topApp()) return D.planFor.feed; return D.planFor[map[f] || 'Other'];
};
S.missionStats = function(list){
  list = list || S.d.missions; var n = list.length; if (!n) return null; var p = 0, a = 0, yes = 0, partly = 0, awk = 0;
  list.forEach(function(m){ p += m.pred; a += m.actual; if (m.hap === 'yes') yes++; if (m.hap === 'partly') partly++; if (m.awk) awk++; });
  return {n:n, pred:Math.round(p / n), actual:Math.round(a / n), yes:yes, partly:partly, awk:awk};
};
S.waveStats = function(){
  var u = S.d.urges.filter(function(x){ return x.s != null && x.e != null; }); if (!u.length) return null; var drop = 0, longest = 0;
  u.forEach(function(x){ drop += x.s - x.e; longest = Math.max(longest, x.dur || 0); });
  return {n:u.length, drop:Math.round(drop / u.length * 10) / 10, longest:longest};
};
S.inMonth = function(t, ym){ return S.dayKey(t).slice(0, 7) === ym; };
S.monthStats = function(ym){
  var logs = S.d.log.filter(function(e){ return S.inMonth(e.t, ym) && e.k !== 'plan'; }), days = {}, xp = 0;
  logs.forEach(function(e){ days[S.dayKey(e.t)] = 1; xp += e.xp; });
  var mis = S.d.missions.filter(function(m){ return S.inMonth(m.t, ym); });
  var last = S.today().slice(0, 7) === ym ? S.today() : S.dayKey(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0));
  return {urges:S.d.urges.filter(function(u){ return S.inMonth(u.t, ym); }).length, reps:mis.length, awk:mis.filter(function(m){ return m.awk; }).length,
    ms:S.missionStats(mis), run:S.longestRun(ym + '-01', last), tool:S.top(logs.filter(function(e){ return e.k !== 'day'; }).map(function(e){ return D.toolNames[e.k]; })),
    days:Object.keys(days).length, xp:xp, free:S.monthFree(ym), any:logs.length > 0};
};
