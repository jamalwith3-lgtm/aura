/* Learning views, loaded only when needed (#/review, #/boss/N, #/exam, #/progress).
   Review cards on a Leitner schedule, weekly quizzes, the final exam with a printable certificate, and the progress page.
   Rewards are for learning and discipline only: trades, trade counts and profits never earn anything. */
(function () {
  'use strict';
  var App = window.App, L = App.lib, P = App.pages;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = L.esc, icon = L.icon, head = L.head, empty = L.empty, num = L.num;
  App.loadCSS('css/learn.css');
  var BOX_DAYS = [1, 2, 4, 8, 16], NEW_PER_DAY = 10, PASS_BOSS = 8, PASS_EXAM = 0.8, EXAM_DRAW = 20;
  function S() { return App.store; }
  function addDays(ds, k) { return new Date(Date.parse(ds + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10); }
  function fmtDate(ds) { var t = Date.parse(ds + 'T12:00:00Z'); return isNaN(t) ? ds : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function reward(before, parts) {
    var sb = L.syncBadges(), x = L.xpInfo();
    if (sb.fresh.length) parts.push(L.badgeMsg(sb.fresh));
    if (x.level > before.level) parts.push('Level ' + x.level + ' reached');
    App.save(); L.celebrate(parts.join(' \u00B7 '));
  }

  /* ---- cards: window.CARDS (content/cards.js), or cards made from the glossary until it exists ---- */
  function withCards(cb) {
    if (Array.isArray(window.CARDS) || App.cardsTried) return cb();
    App.loadScript('content/cards.js', function () { App.cardsTried = true; cb(); });
  }
  function cardsList() {
    var C = Array.isArray(window.CARDS) ? window.CARDS.filter(function (c) { return c && c.id != null && c.front && c.back; }) : [];
    if (C.length) return { cards: C, src: 'course' };
    var G = Array.isArray(window.GLOSSARY) ? window.GLOSSARY : [];
    return { cards: G.filter(function (g) { return g && g.term && g.meaning; }).map(function (g) { return { id: 'g:' + g.term, front: 'What does \u201C' + g.term + '\u201D mean?', back: g.meaning, week: null, source: 'Glossary' }; }), src: 'glossary' };
  }
  function cstate() { var s = S(); if (!s.cards || typeof s.cards !== 'object' || Array.isArray(s.cards)) s.cards = {}; return s.cards; }
  function queue(C) {
    var st = cstate(), t = L.today(), due = [], fresh = [], intro = 0, cw = ((L.pickNext(L.course(), L.courseDay()) || {}).week) || 1;
    C.forEach(function (c) { var x = st[c.id]; if (x && x.first === t) intro++; if (!x) fresh.push(c); else if (!x.due || x.due <= t) due.push(c); });
    due.sort(function (a, b) { return (st[a.id].due || '') < (st[b.id].due || '') ? -1 : (st[a.id].due || '') > (st[b.id].due || '') ? 1 : 0; });
    fresh.sort(function (a, b) { var wa = +a.week || 99, wb = +b.week || 99; wa = wa <= cw ? wa : 50 + wa; wb = wb <= cw ? wb : 50 + wb; return wa - wb; });
    return due.concat(fresh.slice(0, Math.max(0, NEW_PER_DAY - intro)));
  }
  function nextDue(C) { var st = cstate(), t = L.today(), n = ''; C.forEach(function (c) { var x = st[c.id]; if (x && x.due > t && (!n || x.due < n)) n = x.due; }); return n; }
  function grade(c, knew) {
    var st = cstate(), t = L.today(), x = st[c.id] || { box: 1, first: t, seen: 0, right: 0 }, before = L.xpInfo(), r = L.rw();
    x.seen = (+x.seen || 0) + 1;
    if (knew) { x.right = (+x.right || 0) + 1; x.box = Math.min(5, (+x.box || 1) + 1); } else x.box = 1;
    x.due = addDays(t, BOX_DAYS[x.box - 1]); x.last = t; st[c.id] = x;
    var had = +(r.cards[t] || 0); r.cards[t] = had + 1;
    App.save();
    if (had + 1 === 5) reward(before, ['+' + L.XP.cards + ' XP', '5 cards reviewed today', 'daily quest done']);
    else App.say(knew ? 'Moved to box ' + x.box + '. Back in ' + BOX_DAYS[x.box - 1] + ' day' + (x.box > 1 ? 's' : '') + '.' : 'Back to box 1. You will see it again tomorrow.');
  }
  function boxCounts(C) { var st = cstate(), b = [0, 0, 0, 0, 0], fresh = 0; C.forEach(function (c) { var x = st[c.id]; if (x) b[Math.max(1, Math.min(5, +x.box || 1)) - 1]++; else fresh++; }); return { boxes: b, fresh: fresh }; }

  P.review = function (el) {
    el.innerHTML = head('Review cards') + '<div class="empty loading" role="status">Loading\u2026</div>';
    withCards(function () {
      if (!el.isConnected || !$('.loading', el)) return;
      var CL = cardsList(), C = CL.cards, Q = queue(C), i = 0, shown = false, t = L.today();
      var draw = function () {
        var r = L.rw(), today = +(r.cards[t] || 0), bc = boxCounts(C), max = Math.max.apply(null, bc.boxes.concat([1])), c = Q[i];
        el.innerHTML = head('Review cards', 'Short cards on a spaced schedule. A card you know moves up one box and comes back later; a card you miss goes back to box 1.') +
          '<div class="cols2 fit"><section class="panel cardbox" aria-labelledby="cardH"><div class="shead"><h2 id="cardH">' + icon('check') + ' ' + (c ? 'Card <span class="num">' + (i + 1) + '</span> of <span class="num">' + Q.length + '</span>' : 'All done for now') + '</h2><span class="small muted"><span class="num">' + today + '</span> reviewed today</span></div>' +
          (c ? '<div class="flash' + (shown ? ' shown' : '') + '"><p class="front">' + esc(c.front) + '</p>' + (shown ? '<p class="back" id="cardBack" tabindex="-1">' + esc(c.back) + '</p>' + (c.source ? '<p class="small muted">Source: ' + esc(c.source) + '</p>' : '') : '') + '</div>' +
            '<div class="row">' + (shown ? '<button class="btn primary" id="cKnew" type="button">I knew it</button><button class="btn" id="cNot" type="button">Not yet</button>' : '<button class="btn primary" id="cShow" type="button">Show answer</button>') + '</div>'
            : '<p>' + (C.length ? 'No cards are due. ' + (nextDue(C) ? 'The next card is due on ' + esc(fmtDate(nextDue(C))) + '.' : '') : 'No cards in this build yet.') + '</p>' + (today >= 5 ? '<p class="small up">' + icon('check') + ' Daily quest done: 5 cards today.</p>' : '')) +
          '<p class="small muted">' + (CL.src === 'course' ? 'Cards from the course lessons.' : 'Cards made from the glossary until the course cards are ready.') + ' Reviewing 5 cards on a day earns +' + L.XP.cards + ' XP once that day.</p></section>' +
          '<section class="panel" aria-labelledby="boxH"><h2 id="boxH">' + icon('course') + ' Boxes</h2><ol class="plain boxes">' + bc.boxes.map(function (n, k) {
            return '<li><span class="bl">Box <span class="num">' + (k + 1) + '</span> <span class="small muted">every ' + BOX_DAYS[k] + ' day' + (k ? 's' : '') + '</span></span><span class="bbar" aria-hidden="true"><span style="width:' + Math.round(n / max * 100) + '%"></span></span><span class="num">' + n + '</span></li>';
          }).join('') + '</ol><p class="small muted"><span class="num">' + bc.fresh + '</span> new cards not seen yet. Up to <span class="num">' + NEW_PER_DAY + '</span> new cards a day, so reviews stay short.</p></section></div>';
        var sh = $('#cShow', el); if (sh) sh.onclick = function () { shown = true; draw(); var b = $('#cardBack', el); if (b) b.focus(); };
        var kn = $('#cKnew', el), nt = $('#cNot', el);
        var go = function (k) { grade(c, k); i++; shown = false; draw(); var f = $('#cShow', el) || $('#cardH', el); if (f) f.focus(); };
        if (kn) kn.onclick = function () { go(true); };
        if (nt) nt.onclick = function () { go(false); };
      };
      draw();
    });
  };

  /* ---- quizzes drawn from the day quizzes ---- */
  function pool(days) {
    var out = []; days.forEach(function (d) { (d.quiz || []).forEach(function (q, i) { if (q && q.q && Array.isArray(q.options) && q.options.length > 1 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length) out.push({ day: d.day, week: d.week, qi: i, q: q }); }); });
    return out;
  }
  function quizHTML(items, pre) {
    return items.map(function (it, k) {
      return '<fieldset class="quiz bq" data-i="' + k + '"><legend><span class="num">' + (k + 1) + '</span>. ' + esc(it.q.q) + ' <span class="small muted">(Day ' + it.day + ')</span></legend>' + it.q.options.map(function (o, oi) {
        return '<label class="opt"><input type="radio" name="' + pre + k + '" value="' + oi + '"> ' + esc(o) + '</label>';
      }).join('') + '<p class="fb" aria-live="polite"></p></fieldset>';
    }).join('');
  }
  function score(el, items, kind) {
    var ok = 0;
    items.forEach(function (it, k) {
      var fs = $('fieldset[data-i="' + k + '"]', el), ch = $('input:checked', fs), fb = $('.fb', fs), a = ch ? +ch.value : null, right = a === it.q.answer;
      if (right) ok++;
      fb.className = 'fb ' + (right ? 'up' : 'down');
      fb.innerHTML = (right ? '<strong>Correct.</strong> ' : '<strong>' + (a == null ? 'Not answered.' : 'Not quite.') + '</strong> The answer is: ' + esc(it.q.options[it.q.answer]) + '. ') + esc(it.q.explain || '');
      if (a != null) L.logAnswer(it.day, it.qi, a, it.q, kind);
    });
    return ok;
  }

  P.boss = function (el, args) {
    var c = L.course(), n = parseInt(args[0], 10), w = c.weeks.filter(function (x) { return x.n === n; })[0];
    if (!w) { el.innerHTML = head('Weekly quiz') + empty('There is no Week ' + (isNaN(n) ? '' : n) + ' in this build.') + weekLinks(c); return; }
    var r = L.rw(), rec = r.boss[n] && typeof r.boss[n] === 'object' ? r.boss[n] : (r.boss[n] = {}), days = c.days.filter(function (d) { return d.week === n; });
    if (!rec.seed) { rec.seed = (Date.now() % 1e9) + n; App.save(); }
    var items = L.shuffled(pool(days), rec.seed).slice(0, 10);
    if (!items.length) { el.innerHTML = head('Week ' + n + ' quiz') + empty('The Week ' + n + ' lessons have no quiz questions in this build.') + weekLinks(c); return; }
    el.innerHTML = head('Week ' + n + ' quiz: ' + w.title, '<span class="num">' + items.length + '</span> questions drawn from the Week ' + n + ' day quizzes. Pass mark: <span class="num">' + Math.min(PASS_BOSS, items.length) + '</span> correct. The first pass earns +' + L.XP.boss + ' XP.') +
      (rec.best != null ? '<p class="small">Best so far: <span class="num">' + rec.best + '</span> of <span class="num">' + items.length + '</span>' + (rec.passed ? ' \u00B7 <span class="chip up">' + icon('check') + ' Passed</span>' : '') + '</p>' : '') +
      '<form id="bossForm" class="panel bossq">' + quizHTML(items, 'b') + '<div class="row"><button class="btn primary" type="submit">Check answers</button><button class="btn" type="button" id="bossNew">New questions</button></div><p class="small muted" id="bossOut" role="status"></p></form>' + weekLinks(c);
    $('#bossForm').onsubmit = function (e) {
      e.preventDefault(); var before = L.xpInfo(), ok = score(el, items, 'boss'), need = Math.min(PASS_BOSS, items.length), first = !rec.passed;
      rec.best = Math.max(+rec.best || 0, ok); rec.at = L.today();
      if (ok >= need && first) { rec.passed = true; rec.passedAt = L.today(); }
      App.save();
      $('#bossOut').innerHTML = 'You got <span class="num">' + ok + '</span> of <span class="num">' + items.length + '</span>. ' + (ok >= need ? 'Passed.' : 'The pass mark is ' + need + '. Review the days you missed and try new questions.');
      if (ok >= need && first) reward(before, ['+' + L.XP.boss + ' XP', 'Week ' + n + ' quiz passed']);
    };
    $('#bossNew').onclick = function () { rec.seed = (Date.now() % 1e9) + n + 1; App.save(); App.route(); };
  };
  function weekLinks(c) {
    var r = L.rw();
    return '<section class="panel"><h2>' + icon('course') + ' All weekly quizzes</h2><ul class="plain wlinks">' + c.weeks.map(function (w) {
      var b = r.boss[w.n] || {};
      return '<li class="wc' + L.wcol(w.n) + '"><a href="#/boss/' + w.n + '">Week <span class="num">' + w.n + '</span>: ' + esc(w.title) + '</a> <span class="small muted">' + (b.passed ? 'passed' : b.best != null ? 'best ' + b.best + ' of 10' : 'not tried') + '</span></li>';
    }).join('') + '</ul><p class="small"><a href="#/exam">Final exam</a></p></section>';
  }

  /* ---- final exam: the Day 60 quiz plus 20 questions spread across the weeks ---- */
  function examItems(c, seed) {
    var last = c.days.filter(function (d) { return d.day === 60; })[0] || c.days[c.days.length - 1], fixed = last ? pool([last]) : [];
    var rest = pool(c.days.filter(function (d) { return d !== last; })), byW = {};
    L.shuffled(rest, seed).forEach(function (it) { (byW[it.week] = byW[it.week] || []).push(it); });
    var ws = Object.keys(byW).sort(function (a, b) { return a - b; }), out = [], k = 0;
    while (out.length < EXAM_DRAW && ws.some(function (w) { return byW[w].length; })) { var w = ws[k++ % ws.length]; if (byW[w].length) out.push(byW[w].shift()); }
    return fixed.concat(L.shuffled(out, seed + 3));
  }
  P.exam = function (el) {
    var c = L.course(), r = L.rw(), rec = r.exam;
    if (!rec.seed) { rec.seed = (Date.now() % 1e9) + 60; App.save(); }
    var items = examItems(c, rec.seed), need = Math.ceil(items.length * PASS_EXAM);
    if (!items.length) { el.innerHTML = head('Final exam') + empty('No quiz questions in this build.'); return; }
    el.innerHTML = head('Final exam', 'The Day 60 quiz plus <span class="num">' + EXAM_DRAW + '</span> questions from all weeks: <span class="num">' + items.length + '</span> in total. Pass mark: <span class="num">' + need + '</span> correct (80%). The first pass earns +' + L.XP.exam + ' XP and a printable certificate.') +
      (rec.best != null ? '<p class="small">Best so far: <span class="num">' + rec.best + '</span> of <span class="num">' + (rec.of || items.length) + '</span>' + (rec.passed ? ' \u00B7 <span class="chip up">' + icon('check') + ' Passed</span>' : '') + '</p>' : '') +
      '<div id="certBox">' + (rec.passed ? cert(rec) : '') + '</div>' +
      '<form id="examForm" class="panel bossq">' + quizHTML(items, 'x') + '<div class="row"><button class="btn primary" type="submit">Check answers</button><button class="btn" type="button" id="examNew">New questions</button></div><p class="small muted" id="examOut" role="status"></p></form>';
    bindCert(el);
    $('#examForm').onsubmit = function (e) {
      e.preventDefault(); var before = L.xpInfo(), ok = score(el, items, 'exam'), first = !rec.passed;
      rec.best = Math.max(+rec.best || 0, ok); rec.of = items.length; rec.at = L.today();
      if (ok >= need && first) { rec.passed = true; rec.passedAt = L.today(); rec.score = ok; }
      App.save();
      $('#examOut').innerHTML = 'You got <span class="num">' + ok + '</span> of <span class="num">' + items.length + '</span>. ' + (ok >= need ? 'Passed.' : 'The pass mark is ' + need + '. Use the weekly quizzes and review cards, then try new questions.');
      if (ok >= need) { $('#certBox').innerHTML = cert(rec); bindCert(el); }
      if (ok >= need && first) reward(before, ['+' + L.XP.exam + ' XP', 'Final exam passed']);
    };
    $('#examNew').onclick = function () { rec.seed = (Date.now() % 1e9) + 61; App.save(); App.route(); };
  };
  function cert(rec) {
    return '<section class="panel certwrap" aria-labelledby="certH"><h2 id="certH">' + icon('medal') + ' Your certificate</h2><div class="row"><label>Name on the certificate <input type="text" id="certName" maxlength="60" autocomplete="name" value="' + esc(rec.name || '') + '"></label><button class="btn primary" type="button" id="certPrint">Print certificate</button></div>' +
      '<div class="cert" id="cert"><p class="c1">Trading Academy</p><p class="c2">Certificate of completion</p><p>This certifies that</p><p class="cname" id="certShow">' + esc(rec.name || 'Your name') + '</p><p>passed the Trading Academy final exam with <span class="num">' + (rec.score != null ? rec.score : rec.best) + '</span> of <span class="num">' + (rec.of || '') + '</span> correct on ' + esc(fmtDate(rec.passedAt || rec.at || L.today())) + '.</p>' +
      '<p class="cnote">Education only. This is not a skill or licence claim and does not qualify anyone to give financial advice or manage money.</p></div></section>';
  }
  function bindCert(el) {
    var inp = $('#certName', el); if (!inp) return;
    inp.oninput = function () { var rec = L.rw().exam; rec.name = inp.value.slice(0, 60); App.save(); $('#certShow', el).textContent = rec.name || 'Your name'; };
    $('#certPrint', el).onclick = function () { window.print(); };
  }

  /* ---- progress ---- */
  function mastery(c) {
    var st = cstate(), cards = cardsList().cards, q = S().quiz || {};
    return c.weeks.map(function (w) {
      var tot = 0, ok = 0;
      c.days.filter(function (d) { return d.week === w.n; }).forEach(function (d) { (d.quiz || []).forEach(function (x, i) { tot++; if ((q[d.day] || {})[i] === x.answer) ok++; }); });
      var qz = tot ? ok / tot : 0, wc = cards.filter(function (k) { return +k.week === w.n; });
      var cs = wc.length ? wc.reduce(function (a, k) { var x = st[k.id]; return a + (x ? (Math.max(1, Math.min(5, +x.box || 1)) - 1) / 4 : 0); }, 0) / wc.length : null;
      var m = cs == null ? qz : 0.6 * qz + 0.4 * cs;
      return { n: w.n, title: w.title, pct: Math.round(m * 100), quiz: Math.round(qz * 100), qn: tot, cards: cs == null ? null : Math.round(cs * 100), cn: wc.length };
    });
  }
  function weeksBack(k) { var out = [], wk = L.weekKey(L.today()); for (var i = k - 1; i >= 0; i--) out.push(addDays(wk, -7 * i)); return out; }
  function xpByWeek(keys) {
    var s = S(), r = L.rw(), X = L.XP, m = {}, add = function (ds, v) { var k = ds && L.weekKey(ds); if (k) m[k] = (m[k] || 0) + v; };
    Object.keys(s.progress || {}).forEach(function (k) { var p = s.progress[k]; if (p && p.done) add(p.at, X.day); });
    Object.keys(r.aced).forEach(function (k) { add(r.aced[k], X.quiz); });
    Object.keys(r.jdays).forEach(function (k) { add(k, X.journal); });
    Object.keys(r.cards).forEach(function (k) { if (+r.cards[k] >= 5) add(k, X.cards); });
    Object.keys(r.boss).forEach(function (k) { var b = r.boss[k]; if (b && b.passed) add(b.passedAt || b.at, X.boss); });
    if (r.exam.passed) add(r.exam.passedAt || r.exam.at, X.exam);
    Object.keys(r.reviews).forEach(function (k) { var v = r.reviews[k]; add((v && v.at) || k, X.review); });
    return keys.map(function (k) { return m[k] || 0; });
  }
  function minsByWeek(keys) { var M = S().mins || {}, m = {}; Object.keys(M).forEach(function (d) { var k = L.weekKey(d); if (k) m[k] = (m[k] || 0) + (+M[d] || 0); }); return keys.map(function (k) { return m[k] || 0; }); }
  function bars(keys, vals, unit, label) {
    var max = Math.max.apply(null, vals.concat([1]));
    return '<ol class="plain wbars" aria-label="' + esc(label) + '">' + keys.map(function (k, i) {
      return '<li><span class="wl small">' + esc(fmtDate(k).replace(/ \d{4}$/, '')) + '</span><span class="bbar" aria-hidden="true"><span style="width:' + Math.round(vals[i] / max * 100) + '%"></span></span><span class="num small">' + num(vals[i], 0) + ' ' + unit + '</span></li>';
    }).join('') + '</ol>';
  }
  P.progress = function (el) {
    el.innerHTML = head('Progress') + '<div class="empty loading" role="status">Loading\u2026</div>';
    withCards(function () { if (el.isConnected && $('.loading', el)) drawProgress(el); });
  };
  function drawProgress(el) {
    var c = L.course(), x = L.xpInfo(), si = L.streakInfo(), best = L.bestStreak(), sb = L.syncBadges(), r = L.rw(), wk = L.weekKey(L.today()), keys = weeksBack(8);
    if (sb.fresh.length) App.save();
    var xpw = xpByWeek(keys), mnw = minsByWeek(keys), M = mastery(c), nx = L.pickNext(c, L.courseDay()), rv = r.reviews[wk] || null;
    var done = c.days.filter(function (d) { return L.isDone(d.day); }).length, lv = x.level;
    el.innerHTML = head('Progress', esc(L.REWARD_NOTE)) +
      '<div class="dash pgk"><section class="panel kcard"><span class="label">Level</span><span class="kval num">' + lv + '</span><span class="small muted"><span class="num">' + num(x.xp, 0) + '</span> XP \u00B7 next at <span class="num">' + num(x.next, 0) + '</span></span></section>' +
      '<section class="panel kcard"><span class="label">Days done</span><span class="kval num">' + done + ' <span class="kof">of ' + (c.days.length || 60) + '</span></span><span class="small muted">lessons marked done</span></section>' +
      '<section class="panel kcard"><span class="label">Best streak</span><span class="kval num">' + best + ' <span class="kof">day' + (best === 1 ? '' : 's') + '</span></span><span class="small muted">now: <span class="num">' + si.days + '</span></span></section>' +
      '<section class="panel kcard"><span class="label">Streak freezes</span><span class="kval num">' + si.left + ' <span class="kof">left</span></span><span class="small muted">earned <span class="num">' + si.earned + '</span>, used <span class="num">' + si.used + '</span> in this streak</span></section></div>' +
      '<p class="small muted">You earn one streak freeze for each calendar week (Monday to Sunday) with 5 or more days that had a lesson marked done. A freeze covers one missed day.</p>' +
      '<div class="cols2"><section class="panel"><h2>' + icon('medal') + ' XP per week</h2>' + bars(keys, xpw, 'XP', 'XP earned in each of the last 8 weeks') + '</section>' +
      '<section class="panel"><h2>' + icon('clock') + ' Study minutes per week</h2>' + bars(keys, mnw, 'min', 'Minutes on the session timer in each of the last 8 weeks') + '<p class="small muted">From the timer in Today\u2019s session. Minutes earn no XP.</p></section></div>' +
      '<section class="panel"><div class="shead"><h2>' + icon('map') + ' Mastery by topic</h2><span class="small muted">Quiz answers' + (M.some(function (m) { return m.cn; }) ? ' (60%) and review cards (40%)' : '') + '</span></div><ul class="plain mastery">' + M.map(function (m) {
        var b = r.boss[m.n] || {};
        return '<li class="mt wc' + L.wcol(m.n) + '"><span class="mtop"><span class="wnum num">' + m.n + '</span><strong>' + esc(m.title) + '</strong></span><span class="bar" role="progressbar" aria-label="Week ' + m.n + ' mastery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + m.pct + '"><span style="width:' + m.pct + '%"></span></span>' +
          '<span class="small"><span class="num">' + m.pct + '%</span> mastery \u00B7 quiz <span class="num">' + m.quiz + '%</span> of ' + m.qn + (m.cards != null ? ' \u00B7 cards <span class="num">' + m.cards + '%</span>' : '') + '</span><a class="small" href="#/boss/' + m.n + '">Week ' + m.n + ' quiz' + (b.passed ? ' (passed)' : '') + '</a></li>';
      }).join('') + '</ul><p class="small muted">Mastery counts every question in the week\u2019s day quizzes that you last answered correctly. <a href="#/exam">Final exam</a>' + (r.exam.passed ? ' (passed)' : '') + '.</p></section>' +
      '<div class="cols2 fit">' + L.questsPanel(c, nx) +
      '<section class="panel" id="jreview" aria-labelledby="jrH"><h2 id="jrH">' + icon('journal') + ' Weekly journal review</h2><form id="jrForm" class="stack">' +
      [['What did I learn this week?', 'jr0'], ['Which rule did I follow or break, and why?', 'jr1'], ['What will I do differently next week?', 'jr2']].map(function (f, i) { return '<label for="' + f[1] + '">' + esc(f[0]) + '</label><textarea id="' + f[1] + '" rows="2" maxlength="600">' + esc(rv && rv.a ? rv.a[i] || '' : '') + '</textarea>'; }).join('') +
      '<button class="btn primary" type="submit">' + (rv ? 'Update review' : 'Save review') + '</button></form><p class="small muted">' + (rv ? 'Saved for this week on ' + esc(fmtDate(rv.at)) + '.' : 'One review a week earns +' + L.XP.review + ' XP. Stays in this browser.') + '</p></section></div>' +
      '<section class="panel"><h2>' + icon('tag') + ' Unlocks</h2><ul class="plain unlocks">' +
      [[2, 'Harder quiz mode', 'Answer options in a shuffled order. Turn it on in Settings.'], [3, 'Teach-it-back box', 'A box on each lesson page to explain the idea in your own words.']].map(function (u) {
        var on = lv >= u[0]; return '<li class="' + (on ? 'on' : '') + '"><strong>Level <span class="num">' + u[0] + '</span>: ' + esc(u[1]) + '</strong> <span class="chip' + (on ? ' up' : '') + '">' + (on ? 'Unlocked' : 'Locked') + '</span><br><span class="small muted">' + esc(u[2]) + '</span></li>';
      }).join('') + '</ul></section>' +
      '<section class="panel"><div class="shead"><h2>' + icon('medal') + ' Badges</h2><a class="small" href="#/rewards">Rewards page</a></div><ul class="medals">' + sb.all.map(function (b) { return '<li>' + L.medal(b) + '<span class="small">' + esc(b.name) + '</span></li>'; }).join('') + '</ul></section>';
    $('#jrForm', el).onsubmit = function (e) {
      e.preventDefault(); var before = L.xpInfo(), first = !r.reviews[wk], a = [0, 1, 2].map(function (i) { return $('#jr' + i, el).value.trim().slice(0, 600); });
      if (!a.some(Boolean)) { App.say('Write at least one answer first.'); return; }
      r.reviews[wk] = { at: L.today(), a: a }; App.save();
      if (first) { reward(before, ['+' + L.XP.review + ' XP', 'Weekly journal review saved']); drawProgress(el); } else App.say('Review updated.');
    };
  }

  /* the Rewards page (moved from js/app.js in run 7 so the first view stays small) */
  (function () {
    var xpInfo = L.xpInfo, syncBadges = L.syncBadges, save = App.save, levelRing = L.levelRing, xpBar = L.xpBar, medal = L.medal, REWARD_NOTE = L.REWARD_NOTE;

    P.rewards = function (el) {
      var x = xpInfo(), s = syncBadges(), on = s.all.filter(function (b) { return b.on; }).length; if (s.fresh.length) save();
      var row = function (a, b, c2) { return '<tr><td>' + a + '</td><td class="r num">' + b + '</td><td class="r num">' + num(c2, 0) + '</td></tr>'; };
      el.innerHTML = head('Rewards', esc(REWARD_NOTE)) +
        '<div class="cols2 fit"><section class="panel"><h2>' + icon('medal') + ' Level and XP</h2><div class="rw">' + levelRing(x) + '<div class="rwinfo"><p class="xpline"><span class="xpv num">' + num(x.xp, 0) + ' XP</span> <span class="small muted">Level <span class="num">' + x.level + '</span> \u00B7 next level at <span class="num">' + num(x.next, 0) + '</span> XP</span></p>' + xpBar(x) + '<p class="small muted">A new level every <span class="num">500</span> XP.</p></div></div>' +
        '<table class="tbl"><caption class="sr">Where your XP comes from</caption><thead><tr><th scope="col">Earned for</th><th scope="col" class="r">XP each</th><th scope="col" class="r">Your XP</th></tr></thead><tbody>' +
        row('A day marked done', '+100', x.parts.day) + row('The first time a day\u2019s quiz is all correct', '+50', x.parts.quiz) + row('The first journal entry of a calendar day', '+20', x.parts.journal) + row('A day with 5 or more review cards', '+10', x.parts.cards) + row('A weekly quiz passed (8 of 10), first time', '+100', x.parts.boss) + row('The final exam passed (80%), first time', '+300', x.parts.exam) + row('A weekly journal review', '+30', x.parts.review) + '</tbody></table></section>' +
        '<section class="panel prose"><h2>' + icon('about') + ' What earns nothing</h2><p>Trades, the number of trades, profits and simulator results earn no XP and no badges. Regulators have criticised game-like features in trading apps (for example the US SEC\u2019s 2021 request for comment on digital engagement practices), and Barber and Odean (2000, Journal of Finance) found that the households that traded most earned the lowest net returns.</p><p>Undoing a day removes its <span class="num">100</span> XP. Quiz and journal XP count once per day. Everything stays in this browser; Settings can export it.</p></section></div>' +
        '<section class="panel"><div class="shead"><h2>' + icon('medal') + ' Badges</h2><span class="small muted"><span class="num">' + on + '</span> of <span class="num">' + s.all.length + '</span> earned</span></div><ul class="bgrid">' + s.all.map(function (b) {
          return '<li class="bcard' + (b.on ? ' on' : '') + '">' + medal(b, true) + '<span class="bt"><strong>' + esc(b.name) + '</strong><span class="small muted">' + esc(b.on ? 'Earned ' + b.at : b.need) + '</span><span class="small num">' + b.have + ' of ' + b.of + '</span></span></li>';
        }).join('') + '</ul></section>';
    };

  })();
  App.learn = { BOX_DAYS: BOX_DAYS, grade: grade, queue: queue, cardsList: cardsList, mastery: mastery, examItems: examItems, pool: pool };
})();
