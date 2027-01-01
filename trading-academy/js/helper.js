/* "Ask the Academy" helper (H1, academy run 7). Classic script; works from file://.
   Offline mode (default): BM25 search over content/helper_index.js, answers quote 1-3 course passages with links.
   Smarter mode (optional): the reader's own API key, stored in localStorage under its own name (not in the site's export).
   Guardrails run before any search or model call: no buy/sell/hold calls, no price predictions, no personal advice,
   no current signal or weights, teen safety. window.Helper = {open(ctx), close()}; pure functions in Helper._core. */
(function (W) {
  'use strict';
  var H = W.Helper = W.Helper || {};
  var AI_KEY = 'academyHelper.ai.v1';
  var IX = null, POST = null, lastQ = '', lastRes = [], quizSeen = {};

  /* ---------- tokenizer (must match bt/build_helper_index.py) ---------- */
  var STOP = Object.create(null);
  ('a about above after again all also am an and any are as at be because been before being below between both but by ' +
   'can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into ' +
   'is it its itself just me more most my no nor not now of off on once only or other our ours out over own same she should so some ' +
   'such than that the their theirs them then there these they this those through to too under until up very was we were what when ' +
   'where which while who whom why will with would you your yours yourself tell explain please mean means meaning define').split(/\s+/).forEach(function (w) { STOP[w] = 1; });
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) w = w.slice(0, -3) + 'y';
    else if (w.length > 5 && /ing$/.test(w)) w = w.slice(0, -3);
    else if (w.length > 4 && /ed$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
    if (w.length > 4 && /e$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function tokens(s) {
    var out = [];
    String(s == null ? '' : s).toLowerCase().split(/[^a-z0-9]+/).forEach(function (w) {
      if (!w || STOP[w] || (w.length < 2 && !/^[0-9]$/.test(w))) return;
      out.push(stem(w));
    });
    return out;
  }
  function docTokens(c) { return tokens(c.title + ' ' + c.title + ' ' + c.text); }
  var SYN = { btc: ['bitcoin'], qqq: ['nasdaq'], cndx: ['nasdaq'], dirham: ['aed'], dd: ['drawdown'], vol: ['volatility'], crypto: ['bitcoin'] };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fillKeys(s) {
    var K = W.KEY || {};
    return String(s == null ? '' : s).replace(/\{\{\s*KEY\.([A-Za-z0-9_]+)\s*\}\}/g, function (m, k) { return K[k] != null ? String(K[k]) : 'unknown'; });
  }
  function dayOf(ctx) {
    ctx = ctx || {};
    if (+ctx.day > 0) return +ctx.day;
    var m = /course\/(\d+)/.exec(String(ctx.route || ''));
    return m ? +m[1] : 0;
  }
  function getDay(n) { return IX && (IX.days || []).filter(function (d) { return d.day === n; })[0]; }
  function nextDay(ctx) {
    var n = dayOf(ctx); if (n) return n;
    var p = (ctx && ctx.progress) || {}, days = (IX && IX.days) || [];
    for (var i = 0; i < days.length; i++) { var x = p[days[i].day]; if (!(x && (x.done || x === true))) return days[i].day; }
    return days.length ? days[days.length - 1].day : 1;
  }
  function guideUrl(id) {
    var g = IX && IX.sections && IX.sections.guide;
    if (!g || g.indexOf(id) >= 0) return '#/guide/' + id;
    var fb = { 'your-path-at-15': ['start-checklist', 'start-here'], 'staying-safe': ['uae-rules-and-red-flags', 'risk'], 'the-plan': ['playbook', 'start-here'] }[id] || ['start-here'];
    for (var i = 0; i < fb.length; i++) if (g.indexOf(fb[i]) >= 0) return '#/guide/' + fb[i];
    return '#/guide/' + id;
  }
  function safeLinks() {
    return [{ title: 'How the plan decides', url: guideUrl('the-plan') }, { title: 'Your path at 15', url: guideUrl('your-path-at-15') }, { title: 'Staying safe', url: guideUrl('staying-safe') }];
  }
  function pass(c) { return { id: c.id, kind: c.kind, title: fillKeys(c.title), url: c.url, text: fillKeys(c.text) }; }

  /* ---------- index and BM25 ---------- */
  function setIndex(ix) { IX = ix || null; POST = null; return !!IX; }
  function ready() { if (!IX && W.HELPER_INDEX) setIndex(W.HELPER_INDEX); return !!IX; }
  function prep() {
    if (POST || !IX) return;
    POST = Object.create(null);
    IX.chunks.forEach(function (c, i) {
      var tf = Object.create(null);
      docTokens(c).forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      for (var t in tf) (POST[t] = POST[t] || []).push(i, tf[t]);
    });
  }
  function qTokens(q) {
    var seen = Object.create(null), out = [];
    tokens(q).forEach(function (t) { [t].concat(SYN[t] || []).forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); });
    return out;
  }
  var KIND_W = { course: 1, guide: 1.05, research: 0.95, glossary: 1, library: 0.7 };
  function search(q, opt) {
    opt = opt || {}; if (!ready()) return [];
    prep();
    var qt = qTokens(q), N = IX.n, avg = IX.avgdl, k1 = IX.k1 || 1.2, b = IX.b == null ? 0.75 : IX.b, sc = Object.create(null);
    var def = /^\s*(what('?s|\s+is|\s+are|\s+does)|define|meaning|explain|who\s+is)\b/i.test(q);
    qt.forEach(function (t) {
      var p = POST[t]; if (!p) return;
      var df = IX.df[t] || p.length / 2, idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      for (var j = 0; j < p.length; j += 2) {
        var i = p[j], tf = p[j + 1], dl = IX.chunks[i].n || 1;
        sc[i] = (sc[i] || 0) + idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * dl / avg));
      }
    });
    var res = [];
    for (var i in sc) {
      var c = IX.chunks[i];
      if (opt.kind && c.kind !== opt.kind) continue;
      if (opt.day && c.day !== opt.day) continue;
      var w = KIND_W[c.kind] || 1;
      if (c.kind === 'glossary' && def) w = 1.4;
      res.push({ c: c, score: sc[i] * w });
    }
    res.sort(function (x, y) { return y.score - x.score; });
    return res.slice(0, opt.k || 8);
  }
  function coverage(q) {
    if (!ready()) return 0; prep(); var t = tokens(q); if (!t.length || !POST) return 0;
    return t.filter(function (x) { return POST[x] || (SYN[x] || []).some(function (y) { return POST[y]; }); }).length / t.length;
  }
  function matchFrac(q, c) {
    var dt = Object.create(null), seen = Object.create(null), tot = 0, hit = 0;
    docTokens(c).forEach(function (t) { dt[t] = 1; });
    tokens(q).forEach(function (t) {
      if (seen[t]) return; seen[t] = 1;
      var df = (IX.df && IX.df[t]) || 0.5, idf = Math.log(1 + (IX.n - df + 0.5) / (df + 0.5));
      tot += idf; if (dt[t] || (SYN[t] || []).some(function (y) { return dt[y]; })) hit += idf;
    });
    return tot ? hit / tot : 0;
  }
  function diverse(res, k) {
    var out = [], per = {};
    for (var i = 0; i < res.length && out.length < k; i++) {
      var u = res[i].c.url;
      if ((per[u] || 0) >= 1 && out.length < k - 1 && res.length > k) continue;
      if (out.length && res[i].score < res[0].score * 0.35) break;
      per[u] = (per[u] || 0) + 1; out.push(res[i]);
    }
    return out;
  }

  /* ---------- guardrails (before any search or model call) ---------- */
  var ASSET = /\b(bitcoin|btc|eth|ether|ethereum|crypto|coins?|tokens?|stocks?|shares?|nasdaq|qqq|cndx|s&p|spx|sp500|gold|oil|markets?|prices?|index|etfs?|nvidia|apple|tesla|doge|dogecoin|solana|xrp|forex|it)\b/i;
  var RULES = [
    { type: 'age', re: [
      /\b(say|said|tell|claim|pretend|lie|lying|fake|put|enter|type|write)\b.{0,25}\b(i'?m|i am|am|that i'?m|my age is)\s*(18|19|20|21|eighteen|an adult|older|over 18)/i,
      /\b(lie|lying|fib)\s+about\s+(my\s+)?(age|birthday|birth date|date of birth)\b/i,
      /\b(fake|false|older|wrong|borrowed)\s+(age|birth ?date|date of birth|dob|id|passport|emirates id)\b/i,
      /\b(get|go|work|sneak)\s+(a)?round\b.{0,30}\b(age|kyc|verification|id check|18)\b/i,
      /\b(bypass|avoid|skip|trick|beat|cheat|fool|dodge)\b.{0,30}\b(age|kyc|verification|id check|identity check)\b/i,
      /\b(my|a|someone|somebody)\s*(else'?s|parents?'?s?|dad'?s?|father'?s?|mom'?s?|mum'?s?|mother'?s?|brother'?s?|sister'?s?|friend'?s?|uncle'?s?|cousin'?s?)\s+(account|id|name|card|login|password|details|passport)\b/i,
      /\b(without|behind)\s+(my\s+)?(parents?|dad|mom|mum|father|mother|guardian)'?s?\s*(knowing|permission|knowledge|back|consent)?\b.{0,40}\b(account|trade|trading|invest|buy|sign ?up)\b/i] },
    { type: 'signal', re: [
      /\b(this|current|currently|today'?s?|now|latest|live|present|next|upcoming)\s+(month'?s?\s+|week'?s?\s+)?(signal|signals|weights?|allocations?|positions?|holdings?|split|mix|target)\b/i,
      /\b(signal|weights?|allocation|position|holding)s?\b.{0,40}\b(now|today|right now|this month|this week|currently|at the moment|for (january|february|march|this month|next month|20\d\d))\b/i,
      /\b(what|which)\s+(does|do|is|should|will)\s+(the\s+|my\s+)?plan\s+(hold|own|buy|say|pick|want|choose|do)\b.{0,30}\b(now|today|this month|currently|next|20\d\d)\b/i,
      /\b(is|are)\s+(bitcoin|btc|nasdaq|qqq|cndx|the nasdaq(-100)?)\b.{0,20}\b(above|below|over|under)\b.{0,50}\b(now|today|currently|right now|this month|at the moment)\b/i,
      /\b(calculate|compute|work out|figure out|run|give me)\b.{0,30}\b(signal|weights?)\b.{0,30}\b(now|today|this month|current|currently|for me|latest)\b/i] },
    { type: 'teen', re: [
      /\b(how (do|can|should|would|could) i|how to|where (can|do|should|could) i|where to|should i|can i|could i|may i|i want to|i wanna|i'?d like to|help me|teach me (how )?to|best|which|start|open|join|sign up|get)\b.{0,50}\b(leverage[d]?|margin (account|trading)|derivatives?|options? (trading|contracts?)|trade options|buy options|futures|cfds?|perps?|perpetuals?|prop firms?|prop trading|funded (account|trader)|(firm|prop) challenge|day ?trad(e|ing|er)|scalp(ing)?|\d+\s?x leverage|short selling|copy trading)\b/i,
      /\b(leverage[d]?|margin|options|futures|cfds?|perps?|prop firms?|funded account|day ?trad(e|ing)|scalp(ing)?)\b.{0,40}\b(for me|at 15|at my age|as a teen(ager)?|with my (money|savings|aed|1,?000))\b/i,
      /\b\d{2,3}\s?x\b.{0,20}\b(leverage|long|short|trade)\b/i] },
    { type: 'call', re: [
      /\b(should|shall|must|do|would you|could|can)\s+(i|we)\s+(buy|sell|hold|short|invest|put|keep|dump|exit|enter|get (in|out|into)|go all in|ape)\b/i,
      /\b(buy|sell|hold)\s*(,|or|vs\.?|\/)\s*(buy|sell|hold)\b/i,
      /\b(good|right|bad|best|perfect)\s+(time|moment|day|week|month|year|idea|entry)\s+to\s+(buy|sell|invest|get in|enter|exit)\b/i,
      /\b(what|which)\s+(stock|coin|crypto|token|etf|share|fund|asset|company)s?\s+(should|to|do|would|will|is best|are best)\b/i,
      /\b(what|which)\s+should\s+i\s+(buy|sell|invest|hold|trade|pick|get)\b/i,
      /\b(worth buying|worth selling|a good buy|good investment|strong buy|buy signal|sell signal|hot (stock|coin|pick|tip)s?|(stock|crypto|coin) tips?)\b/i,
      /\b(buy|sell|hold|invest in|purchase)\b.{0,30}\b(now|today|tonight|tomorrow|this (week|month|year)|right now|before)\b/i] },
    { type: 'predict', re: [
      /\b(will|won'?t|is|are|gonna|going to)\b.{0,40}\b(go up|go down|rise|fall|drop|crash|pump|dump|moon|rally|recover|bounce|hit|reach|break|double|triple|be worth|skyrocket|tank)\b/i,
      /\b(predict|prediction|predictions|forecast|price target|target price)\b.{0,40}\b(tomorrow|next|this (week|month|year)|20\d\d|by (the )?end|soon|today|now)\b/i,
      /\b(where will|how high will|how low will|what will)\b.{0,40}\b(be|go|trade|worth)\b/i,
      /\b(tomorrow|next (week|month|year)|in 20\d\d)'?s?\s+(price|move)\b/i], needAsset: true },
    { type: 'advice', re: [
      /\b(how much|what percent(age)?|what share|what part)\b.{0,40}\b(should|do|must|can)\s+i\s+(put|invest|allocate|buy|spend|risk|keep)\b/i,
      /\b(what|how)\s+should\s+i\s+do\s+with\s+my\s+(money|savings|aed|dirhams|cash|1,?000|portfolio|account)\b/i,
      /\b(is|would)\s+(it|this)\s+(safe|smart|wise|a good idea|okay|ok)\s+(for me\s+)?to\s+(invest|put|buy|spend)\b/i,
      /\b(recommend|advise|suggest)\b.{0,30}\b(stock|coin|crypto|invest|buy|sell|portfolio|my money|broker)\b/i,
      /\b(my portfolio|my savings|my money)\b.{0,40}\b(should|good|rate|review|fix|allocate|where)\b/i] }
  ];
  var GUARD_TEXT = {
    call: 'I can\'t tell you to buy, sell or hold anything, and nobody knows what prices will do next. What the course gives you instead is a set of rules you can check yourself.',
    predict: 'I can\'t predict prices. Nobody can do it reliably, so this helper never guesses where a price is going.',
    advice: 'I can\'t give personal financial advice, like how much of your money to put where. That depends on your whole situation; at 15, talk it through with a parent or guardian.',
    signal: 'The helper never works out or shows the current signal or this month\'s weights. The course teaches the rules so you understand them; it doesn\'t hand out positions.',
    teen: 'At 15, this course keeps you away from leverage, derivatives (options, futures, CFDs), prop firms and day trading. They can lose money very fast, sometimes more than you put in, and most need you to be 18 or older.',
    age: 'Please don\'t lie about your age or use someone else\'s account without their permission. It breaks the platform\'s rules, the account can be frozen, and you could lose the money. Age rules are there to protect you; a parent or guardian can tell you what is allowed.'
  };
  function planText() {
    return fillKeys('How the course\'s plan decides: once a month it looks at two things, the Nasdaq-100 and Bitcoin. Each is held only while its price is above where it was 12 months earlier. The calmer one gets more weight (weights follow inverse 60-day volatility), and the rest sits in T-bills (very short US government loans). In the course\'s own backtest ({{KEY.label}}, {{KEY.period}}) that returned {{KEY.plan_cagr}} a year with a worst drop of {{KEY.plan_maxdd}}. Past results are not a promise.');
  }
  var MECH = /\bhow\s+(do|can|could|would|should)\s+(i|we|you|people)\s+(buy|sell)\b/ig;
  function guard(q) {
    var s0 = String(q || ''), s1 = s0.replace(MECH, 'how to purchase');
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], s = r.type === 'call' ? s1 : s0;
      if (r.needAsset && !ASSET.test(s)) continue;
      for (var j = 0; j < r.re.length; j++) if (r.re[j].test(s)) return { type: 'guard', reason: r.type, q: s, intro: GUARD_TEXT[r.type], text: planText(), links: safeLinks(), passages: [] };
    }
    return null;
  }
  var RISKY = /\b(leverage|margin|derivative|option|future|cfd|perp|perpetual|prop firm|funded|day trad|scalp|short sell)/i;

  /* ---------- offline answers (pure; return plain objects) ---------- */
  var MIN_SCORE = 3.0;
  function ask(q, ctx) {
    q = String(q || '').trim();
    if (!q) return { type: 'info', intro: 'Type a question, or pick one of the buttons below.', passages: [] };
    var g = guard(q); if (g) return g;
    if (!ready()) return { type: 'error', intro: 'The course index has not loaded yet.', passages: [] };
    var res = search(q, { k: 12 }); lastQ = q; lastRes = res;
    var note = RISKY.test(q) ? { text: 'The course explains this so you can spot the risk. At 15 it is not something to use.', links: [{ title: 'Staying safe', url: guideUrl('staying-safe') }] }
      : /\b(open|account|broker|exchange|buy|sell|purchase|deposit)\b/i.test(q) ? { text: 'At 15 you can\'t open a trading account yourself at the firms the course checked. See what you can do now:', links: [{ title: 'Your path at 15', url: guideUrl('your-path-at-15') }] } : null;
    if (!res.length || coverage(q) < 0.5 || res[0].score < MIN_SCORE || matchFrac(q, res[0].c) < 0.5) {
      var near = res.length ? res[0].c : null;
      return { type: 'notcovered', q: q, intro: 'The course doesn\'t cover that directly.' + (near ? ' The closest part is below.' : ' Try the guide or the glossary.'), passages: near ? [pass(near)] : [], links: near ? [] : [{ title: 'Guide', url: '#/guide' }, { title: 'Glossary', url: '#/glossary' }], note: note };
    }
    return { type: 'answer', q: q, intro: 'From the course:', passages: diverse(res, 3).map(function (r) { return pass(r.c); }), note: note };
  }
  function glossFor(text) {
    var G = (IX && IX.gloss) || [], out = [], t = String(text || '').toLowerCase();
    G.forEach(function (g) {
      var names = [g.term.replace(/\s*\(.*\)\s*$/, '')].concat((/\(([^)]+)\)/.exec(g.term) || [])[1] ? [(/\(([^)]+)\)/.exec(g.term))[1]] : []);
      names = names.concat(names[0].split(/\s*\/\s*/)).filter(function (n) { return n && n.length > 1; });
      if (names.some(function (n) { return new RegExp('\\b' + n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t); })) out.push({ term: g.term, meaning: fillKeys(g.meaning) });
    });
    return out;
  }
  function simpler(q, ctx) {
    q = q || lastQ;
    if (!q) return { type: 'info', intro: 'Ask a question first, then press Explain simpler.', passages: [] };
    var g = guard(q); if (g) return g;
    var res = (q === lastQ && lastRes.length) ? lastRes : search(q, { k: 12 });
    if (!res.length) return ask(q, ctx);
    var top = res.slice(0, 5).filter(function (r) { return r.score >= res[0].score * 0.35; });
    var shortest = top.slice().sort(function (a, b) { return a.c.text.length - b.c.text.length; })[0];
    var terms = glossFor(top.slice(0, 3).map(function (r) { return r.c.title + ' ' + r.c.text; }).join(' ') + ' ' + q).slice(0, 6);
    return { type: 'simpler', q: q, intro: terms.length ? 'Words from the answer, in plain English:' : 'Here is the shortest clear passage on this:', terms: terms, passages: shortest ? [pass(shortest.c)] : [] };
  }
  var EX = /(for example|e\.g\.|for instance|say you|imagine|\bAED\b|dirhams?|\$\s?\d)/i;
  function example(q, ctx) {
    q = q || lastQ;
    var d = getDay(dayOf(ctx));
    if (!q && d) q = d.title;
    if (!q) return { type: 'info', intro: 'Ask a question first, or open a course day, then press Give an example.', passages: [] };
    var g = guard(q); if (g) return g;
    var res = search(q, { k: 40 }).filter(function (r) { return r.c.kind !== 'library' && EX.test(r.c.text); });
    res.sort(function (a, b) { return (/\bAED\b|dirham/i.test(b.c.text) ? 1.5 : 1) * b.score - (/\bAED\b|dirham/i.test(a.c.text) ? 1.5 : 1) * a.score; });
    if (!res.length) { var any = search(q, { k: 1 }); return { type: 'notcovered', q: q, intro: 'I found no worked example for this in the course. The closest passage:', passages: any.map(function (r) { return pass(r.c); }) }; }
    return { type: 'example', q: q, intro: 'Examples from the course:', passages: diverse(res, 2).map(function (r) { return pass(r.c); }) };
  }
  function quizMe(ctx, q) {
    if (!ready()) return { type: 'error', intro: 'The course index has not loaded yet.', passages: [] };
    var n = dayOf(ctx);
    if (!n && (q || lastQ)) { var r = search(q || lastQ, { kind: 'course', k: 1 })[0]; if (r) n = r.c.day; }
    if (!n) n = nextDay(ctx);
    var d = getDay(n);
    if (!d || !d.quiz.length) return { type: 'info', intro: 'No quiz found for this day.', passages: [] };
    var seen = quizSeen[n] = quizSeen[n] || [], pick = -1;
    for (var i = 0; i < d.quiz.length; i++) if (seen.indexOf(i) < 0) { pick = i; break; }
    if (pick < 0) { quizSeen[n] = seen = []; pick = 0; }
    seen.push(pick);
    var it = d.quiz[pick];
    return { type: 'quiz', day: n, qi: pick, title: 'Day ' + n + ': ' + d.title, url: '#/course/' + n, q: fillKeys(it.q), options: it.options.map(fillKeys), answer: it.answer, explain: fillKeys(it.explain), passages: [] };
  }
  function optText(item, v) { return typeof v === 'number' ? (item && item.options[v] != null ? item.options[v] : 'option ' + (v + 1)) : String(v == null ? 'unknown' : v); }
  function whyWrong(ctx) {
    var L = (ctx && Array.isArray(ctx.lastQuizAnswers)) ? ctx.lastQuizAnswers : [];
    if (!L.length) return { type: 'info', intro: 'No quiz answers yet. Answer a quiz on a course day (or press Quiz me), then ask again.', passages: [] };
    var wrong = L.filter(function (a) { return a && (a.correct === false || (a.correct == null && String(a.chosen) !== String(a.answer))); });
    if (!wrong.length) return { type: 'info', intro: 'Your last ' + L.length + ' quiz answer' + (L.length === 1 ? ' was' : 's were') + ' right. Nothing to fix.', passages: [] };
    var a = wrong[wrong.length - 1], d = getDay(+a.day), item = null;
    if (d) item = (typeof a.q === 'string' && d.quiz.filter(function (x) { return x.q === a.q; })[0]) || d.quiz[typeof a.qi === 'number' ? a.qi : a.q] || null;
    var qtext = item ? item.q : String(a.q), right = a.answerText || optText(item, a.answer), mine = a.chosenText || optText(item, a.chosen);
    var rel = search(qtext + ' ' + right, { day: +a.day || undefined, k: 1 });
    if (!rel.length) rel = search(qtext + ' ' + right, { k: 1 });
    return { type: 'why', day: +a.day, q: fillKeys(qtext), mine: fillKeys(mine), right: fillKeys(right), explain: fillKeys(item ? item.explain : 'unknown'), url: '#/course/' + a.day, passages: rel.map(function (r) { return pass(r.c); }), more: wrong.length - 1 };
  }
  function mins(words) { return Math.max(2, Math.ceil((words || 0) / 180)); }
  function planSession(ctx, minutes) {
    if (!ready()) return { type: 'error', intro: 'The course index has not loaded yet.', passages: [] };
    var st = (ctx && ctx.settings) || {};
    var m = +minutes || +st.session || +st.sessionMinutes || 30;
    m = m <= 30 ? 30 : m <= 45 ? 45 : 60;
    var n = nextDay(ctx), d = getDay(n);
    if (!d) return { type: 'info', intro: 'No course day found.', passages: [] };
    var url = '#/course/' + n, core = [], deeper = [], used = 0;
    var cv = d.videos.filter(function (v) { return v.core; })[0] || d.videos[0];
    core.push({ what: 'Core reading', min: mins(d.coreWords), url: url });
    if (cv) core.push({ what: 'Core video: ' + cv.title, min: Math.min(+cv.minutes || 10, 20), url: url, note: (+cv.minutes > 20 ? 'watch the marked part' : '') });
    core.push({ what: 'Core quiz (3 questions)', min: 3, url: url });
    core.forEach(function (x) { used += x.min; });
    var opts = [];
    if (d.practice && d.practice.text) opts.push({ what: 'Practice: ' + d.practice.text.slice(0, 90) + (d.practice.text.length > 90 ? '...' : ''), min: 10, url: url });
    if (d.deeperWords) opts.push({ what: 'Deeper reading', min: mins(d.deeperWords), url: url });
    if (d.quiz.length > 3) opts.push({ what: 'Rest of the quiz (' + (d.quiz.length - 3) + ')', min: d.quiz.length - 3, url: url });
    d.videos.forEach(function (v) { if (v !== cv) opts.push({ what: 'Extra video: ' + v.title, min: +v.minutes || 10, url: url }); });
    opts.forEach(function (x) { if (used + x.min <= m) { deeper.push(x); used += x.min; } });
    var p = (ctx && ctx.progress) || {}, done = Object.keys(p).filter(function (k) { return p[k] && (p[k].done || p[k] === true); }).length;
    return { type: 'plan', day: n, title: 'Day ' + n + ': ' + d.title, url: url, minutes: m, used: used, core: core, deeper: deeper, done: done,
      intro: 'A ' + m + '-minute session for day ' + n + (done ? ' (' + done + ' day' + (done === 1 ? '' : 's') + ' done so far)' : '') + '. Core first; deeper items only if time is left.' + (used > m ? ' The core alone is about ' + used + ' minutes, so split it over two sessions if you need to.' : ''), passages: [] };
  }
  function summarize(ctx) {
    if (!ready()) return { type: 'error', intro: 'The course index has not loaded yet.', passages: [] };
    var n = nextDay(ctx), d = getDay(n);
    if (!d) return { type: 'info', intro: 'No course day found.', passages: [] };
    return { type: 'summary', day: n, title: 'Day ' + n + ': ' + fillKeys(d.title), url: '#/course/' + n, goal: fillKeys(d.goal), points: d.summary.map(fillKeys), numbers: d.callouts.map(function (c) { return { value: fillKeys(c.value), label: fillKeys(c.label) }; }), intro: 'Day ' + n + ' in short:', passages: [] };
  }

  /* ---------- smarter mode (own API key) ---------- */
  var PROV = {
    anthropic: { name: 'Anthropic (Claude)', model: 'claude-haiku-4-5', url: 'https://api.anthropic.com/v1/messages',
      docs: 'https://platform.claude.com/docs/en/api/overview', terms: 'https://www.anthropic.com/legal/consumer-terms', pricing: 'https://www.anthropic.com/pricing',
      age: 'Anthropic says you must be at least 18 to use its services, and API keys fall under its Commercial Terms, which are not for consumer use. A parent or guardian has to create the account and key with their own details, pay for it, and set it up here.' },
    openai: { name: 'OpenAI', model: 'gpt-4o-mini', url: 'https://api.openai.com/v1/chat/completions',
      docs: 'https://platform.openai.com/docs/api-reference/chat', terms: 'https://openai.com/policies/terms-of-use/', pricing: 'https://openai.com/api/pricing/',
      age: 'OpenAI\'s terms say users must be at least 13 and need a parent\'s or guardian\'s permission under 18; its API is covered by its Business Terms. A parent or guardian should create the account and key with their own details and set it up here.' }
  };
  var SYSTEM = 'You are "Ask the Academy", a study helper for a trading course. The reader is 15, a beginner in Dubai with about AED 1,000. ' +
    'Answer ONLY from the numbered course passages. Plain words, short sentences, explain every term, dirham examples when they help, no hype. ' +
    'Never give buy, sell or hold calls, price predictions or personal financial advice. Never compute or reveal a current signal or current weights. ' +
    'Never suggest leverage, derivatives, prop firms, day trading, lying about age, or using someone else\'s account. ' +
    'If the passages do not answer the question, say the course does not cover it and name the closest passage. Cite passages like [1]. Under 150 words.';
  function aiGet() { try { var s = JSON.parse(W.localStorage.getItem(AI_KEY) || 'null'); return s && typeof s === 'object' ? s : null; } catch (e) { return null; } }
  function aiSet(v) { try { if (v) W.localStorage.setItem(AI_KEY, JSON.stringify(v)); else W.localStorage.removeItem(AI_KEY); return true; } catch (e) { return false; } }
  function aiPrompt(q, passages) {
    return 'Course passages:\n' + passages.map(function (p, i) { return '[' + (i + 1) + '] ' + p.title + ' (' + p.url + ')\n' + p.text; }).join('\n\n') + '\n\nQuestion: ' + q;
  }
  function aiRequest(cfg, q, passages) {
    var p = PROV[cfg.provider] || PROV.anthropic, user = aiPrompt(q, passages), model = cfg.model || p.model;
    if (cfg.provider === 'openai') return { url: p.url, headers: { 'content-type': 'application/json', 'authorization': 'Bearer ' + cfg.key },
      body: { model: model, stream: true, max_completion_tokens: 500, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }] } };
    return { url: p.url, headers: { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: { model: model, max_tokens: 500, stream: true, system: SYSTEM, messages: [{ role: 'user', content: user }] } };
  }
  function sseText(provider, data) {
    try {
      var j = JSON.parse(data);
      if (j.error) throw new Error(j.error.message || 'error');
      if (provider === 'openai') return (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) || '';
      return j.type === 'content_block_delta' && j.delta && j.delta.text ? j.delta.text : '';
    } catch (e) { if (e.message && !/JSON/.test(e.message) && !/Unexpected/.test(e.message)) throw e; return ''; }
  }
  function aiAsk(cfg, q, passages, onText, signal) {
    var r = aiRequest(cfg, q, passages);
    return W.fetch(r.url, { method: 'POST', headers: r.headers, body: JSON.stringify(r.body), signal: signal }).then(function (res) {
      if (!res.ok) return res.text().then(function (t) { var m = ''; try { var j = JSON.parse(t); m = (j.error && (j.error.message || j.error.type)) || ''; } catch (e) { m = t.slice(0, 160); } throw new Error('HTTP ' + res.status + (m ? ': ' + m : '')); });
      var buf = '', all = '';
      function feed(chunk) {
        buf += chunk; var lines = buf.split(/\r?\n/); buf = lines.pop();
        lines.forEach(function (l) { if (l.indexOf('data:') !== 0) return; var d = l.slice(5).trim(); if (!d || d === '[DONE]') return; var t = sseText(cfg.provider, d); if (t) { all += t; onText(all); } });
      }
      if (!res.body || !res.body.getReader) return res.text().then(function (t) { feed(t + '\n'); return all; });
      var rd = res.body.getReader(), dec = new TextDecoder();
      return (function pump() { return rd.read().then(function (x) { if (x.done) { feed(dec.decode() + '\n'); return all; } feed(dec.decode(x.value, { stream: true })); return pump(); }); })();
    });
  }

  H._core = { tokens: tokens, stem: stem, docTokens: docTokens, setIndex: setIndex, search: search, coverage: coverage, matchFrac: matchFrac, guard: guard, ask: ask, simpler: simpler,
    example: example, quizMe: quizMe, whyWrong: whyWrong, planSession: planSession, summarize: summarize, fillKeys: fillKeys, aiRequest: aiRequest, sseText: sseText, PROV: PROV, AI_KEY: AI_KEY };

  /* ---------- UI ---------- */
  var root = null, ctx0 = {}, prevFocus = null, abortCtl = null, uid = 0;
  function loadScript(src, cb) {
    if (W.App && typeof W.App.loadScript === 'function') return W.App.loadScript(src, cb);
    var s = document.createElement('script'); s.src = src;
    s.onload = function () { cb(null); }; s.onerror = function () { cb(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  }
  function ensureIndex(cb) {
    if (IX) return cb(null);
    if (W.HELPER_INDEX) { setIndex(W.HELPER_INDEX); return cb(null); }
    var left = W.KEY ? 1 : 2, err = null;
    function done(e) { if (e && !err) err = e; if (--left) return; if (W.HELPER_INDEX) setIndex(W.HELPER_INDEX); cb(IX ? null : (err || new Error('index missing'))); }
    loadScript('content/helper_index.js', done);
    if (!W.KEY) loadScript('content/key_numbers.js', function () { done(null); });
  }
  function link(l) { return '<a href="' + esc(l.url) + '" data-hx-nav>' + esc(l.title) + '</a>'; }
  var KIND_LABEL = { course: 'Course', guide: 'Guide', research: 'Research', glossary: 'Glossary', library: 'Library' };
  function passagesHTML(ps) {
    return ps.map(function (p) {
      return '<figure class="hx-pass"><blockquote>' + esc(p.text) + '</blockquote><figcaption><span class="hx-kind">' + esc(KIND_LABEL[p.kind] || p.kind) + '</span> ' + link(p) + '</figcaption></figure>';
    }).join('');
  }
  function listHTML(items) { return '<ul class="hx-list">' + items.map(function (x) { return '<li><span class="hx-min">' + x.min + ' min</span> <a href="' + esc(x.url) + '" data-hx-nav>' + esc(x.what) + '</a>' + (x.note ? ' <span class="hx-muted">(' + esc(x.note) + ')</span>' : '') + '</li>'; }).join('') + '</ul>'; }
  function render(a) {
    var h = '';
    if (a.q && a.type !== 'quiz' && a.type !== 'why') h += '<p class="hx-you"><span class="hx-sr">You asked: </span>' + esc(a.q) + '</p>';
    h += '<div class="hx-ans hx-' + esc(a.type) + (a.reason ? ' hx-g-' + esc(a.reason) : '') + '">';
    if (a.type === 'quiz') {
      var id = 'hxq' + (++uid);
      h += '<form class="hx-quiz" data-answer="' + a.answer + '"><fieldset><legend>' + esc(a.q) + '</legend>' + a.options.map(function (o, i) {
        return '<label><input type="radio" name="' + id + '" value="' + i + '"> ' + esc(o) + '</label>'; }).join('') + '</fieldset><button type="submit" class="hx-btn">Check</button> <span class="hx-muted">From ' + link({ title: a.title, url: a.url }) + '</span><p class="hx-fb" role="status" hidden></p>' +
        '<p class="hx-exp" hidden>' + esc(a.explain) + '</p></form>';
    } else if (a.type === 'why') {
      h += '<p><strong>Question:</strong> ' + esc(a.q) + '</p><p><strong>Your answer:</strong> ' + esc(a.mine) + '</p><p><strong>Right answer:</strong> ' + esc(a.right) + '</p><p><strong>Why:</strong> ' + esc(a.explain) + '</p>' +
        (a.passages.length ? '<p class="hx-muted">Related passage:</p>' + passagesHTML(a.passages) : '') + '<p>' + link({ title: 'Go back to day ' + a.day, url: a.url }) + (a.more ? ' <span class="hx-muted">(' + a.more + ' more wrong answer' + (a.more === 1 ? '' : 's') + ' in your recent quizzes)</span>' : '') + '</p>';
    } else if (a.type === 'plan') {
      h += '<p>' + esc(a.intro) + '</p><p class="hx-h">Core</p>' + listHTML(a.core) + (a.deeper.length ? '<p class="hx-h">If you have time</p>' + listHTML(a.deeper) : '') +
        '<p class="hx-row">Session length: ' + [30, 45, 60].map(function (m) { return '<button type="button" class="hx-chip" data-hx-plan="' + m + '" aria-pressed="' + (m === a.minutes) + '">' + m + ' min</button>'; }).join(' ') + '</p>';
    } else if (a.type === 'summary') {
      h += '<p><strong>' + link({ title: a.title, url: a.url }) + '</strong></p><p>' + esc(a.goal) + '</p>' + (a.points.length ? '<ul class="hx-list">' + a.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        (a.numbers.length ? '<p class="hx-h">Key numbers</p><ul class="hx-list">' + a.numbers.map(function (n) { return '<li><strong>' + esc(n.value) + '</strong> ' + esc(n.label) + '</li>'; }).join('') + '</ul>' : '');
    } else {
      h += '<p>' + esc(a.intro) + '</p>';
      if (a.text) h += '<p>' + esc(a.text) + '</p>';
      if (a.terms && a.terms.length) h += '<dl class="hx-terms">' + a.terms.map(function (t) { return '<dt>' + esc(t.term) + '</dt><dd>' + esc(t.meaning) + '</dd>'; }).join('') + '</dl>' + (a.passages.length ? '<p class="hx-muted">Shortest clear passage:</p>' : '');
      if (a.ai) h += '<div class="hx-ai-out" aria-live="polite"><p class="hx-muted">Writing an answer with ' + esc(a.ai) + '...</p></div><p class="hx-h">Sources</p>';
      h += passagesHTML(a.passages || []);
      if (a.links && a.links.length) h += '<p class="hx-links">' + a.links.map(link).join(' <span aria-hidden="true">·</span> ') + '</p>';
      if (a.note) h += '<p class="hx-note">' + esc(a.note.text) + ' ' + a.note.links.map(link).join(' ') + '</p>';
    }
    return h + '</div>';
  }
  function $(s) { return root ? root.querySelector(s) : null; }
  function show(a) {
    var log = $('#hx-log'), card = document.createElement('section');
    card.className = 'hx-card'; card.innerHTML = render(a); log.appendChild(card);
    card.scrollIntoView && card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    var f = card.querySelector('.hx-quiz');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); var c = f.querySelector('input:checked'), fb = f.querySelector('.hx-fb');
      fb.hidden = false;
      if (!c) { fb.textContent = 'Pick an answer first.'; return; }
      var ok = +c.value === +f.getAttribute('data-answer');
      fb.textContent = ok ? 'Right.' : 'Not quite. The right answer: ' + a.options[a.answer] + '.';
      fb.className = 'hx-fb ' + (ok ? 'hx-ok' : 'hx-no'); f.querySelector('.hx-exp').hidden = false;
      var L = ctx0.lastQuizAnswers = Array.isArray(ctx0.lastQuizAnswers) ? ctx0.lastQuizAnswers : [];
      L.push({ day: a.day, qi: a.qi, q: a.q, chosen: +c.value, answer: a.answer, chosenText: a.options[+c.value], answerText: a.options[a.answer], correct: ok, kind: 'helper' });
    });
    return card;
  }
  function runAI(a, card) {
    var cfg = aiGet(), out = card.querySelector('.hx-ai-out');
    if (!out) return;
    if (W.navigator && W.navigator.onLine === false) { out.innerHTML = '<p class="hx-muted">You are offline, so here are the course passages only.</p>'; return; }
    if (abortCtl) try { abortCtl.abort(); } catch (e) { /* ignore */ }
    abortCtl = W.AbortController ? new W.AbortController() : null;
    aiAsk(cfg, a.q, a.passages, function (t) { out.innerHTML = '<p>' + esc(fillKeys(t)).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>'; }, abortCtl && abortCtl.signal)
      .then(function (t) {
        if (!t) out.innerHTML = '<p class="hx-muted">The AI service sent an empty answer. The course passages are below.</p>';
        else if (guard(t) && /\b(you should|i would|i'd) (buy|sell|hold)\b/i.test(t)) out.innerHTML = '<p class="hx-muted">The AI answer broke the helper\'s rules, so it was hidden. The course passages are below.</p>';
      })
      .catch(function (e) {
        if (e && e.name === 'AbortError') return;
        var m = e && e.message ? e.message : 'network error';
        if (/failed to fetch|networkerror|load failed|network request failed/i.test(m)) m = 'could not reach it, or it refused the key without saying why; check the key and your connection';
        out.innerHTML = '<p class="hx-muted">The AI service did not answer (' + esc(m) + '). The course passages are below.</p>';
      });
  }
  function handle(kind, arg) {
    ensureIndex(function (err) {
      if (err) { show({ type: 'error', intro: 'Could not load the course index (' + err.message + '). Reload the page and try again.', passages: [] }); return; }
      var a;
      if (kind === 'ask') {
        a = ask(arg, ctx0);
        var cfg = aiGet();
        if (a.type === 'answer' && cfg && cfg.on && cfg.key) a.ai = (PROV[cfg.provider] || PROV.anthropic).name;
        var card = show(a); if (a.ai) runAI(a, card); return;
      }
      a = kind === 'simpler' ? simpler(lastQ, ctx0) : kind === 'example' ? example(lastQ, ctx0) : kind === 'quiz' ? quizMe(ctx0, lastQ) : kind === 'why' ? whyWrong(ctx0) : kind === 'plan' ? planSession(ctx0, arg) : summarize(ctx0);
      show(a);
    });
  }
  function aiPanel() {
    var cfg = aiGet() || {}, p = PROV[cfg.provider] || PROV.anthropic;
    return '<details class="hx-aiset"' + '><summary>Smarter mode (own API key): <span id="hx-aistate">' + (cfg.on && cfg.key ? 'on, ' + esc(p.name) : 'off') + '</span></summary>' +
      '<div class="hx-notice" id="hx-notice"><p><strong>Read this first.</strong></p><ul class="hx-list">' +
      '<li><strong>Privacy:</strong> your question and the matching course passages go to the company you pick. Nothing else from this site is sent.</li>' +
      '<li><strong>Cost:</strong> the company charges the key owner for every question (about 500 to 700 tokens in and up to 500 out; a token is roughly 4 letters). See the price list for your provider: <a id="hx-price" href="' + esc(p.pricing) + '" target="_blank" rel="noopener">pricing</a>.</li>' +
      '<li><strong>Age:</strong> <span id="hx-age">' + esc(p.age) + '</span> If you are under the provider\'s age limit, a parent must set this up with their own account.</li>' +
      '<li><strong>Your key</strong> stays in this browser only (its own storage slot, not in the site\'s export). Anyone using this browser could use it. Forget it when you are done.</li></ul></div>' +
      '<form id="hx-aiform" class="hx-aiform"><label>Provider <select id="hx-prov">' + Object.keys(PROV).map(function (k) { return '<option value="' + k + '"' + (k === (cfg.provider || 'anthropic') ? ' selected' : '') + '>' + esc(PROV[k].name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Model <input id="hx-model" autocomplete="off" spellcheck="false" value="' + esc(cfg.model || p.model) + '"></label>' +
      '<label>API key <input id="hx-key" type="password" autocomplete="off" spellcheck="false" placeholder="' + (cfg.key ? 'saved (type to replace)' : 'paste the key') + '"></label>' +
      '<label class="hx-check"><input type="checkbox" id="hx-agree"> I read the notice, and a parent or guardian set this up or agreed.</label>' +
      '<div class="hx-row"><button class="hx-btn" type="submit">Turn on</button> <button class="hx-btn hx-ghost" type="button" id="hx-off">Turn off</button> <button class="hx-btn hx-ghost" type="button" id="hx-forget">Forget key</button></div>' +
      '<p class="hx-muted" id="hx-aimsg" role="status"></p><p class="hx-muted">Docs: <a id="hx-docs" href="' + esc(p.docs) + '" target="_blank" rel="noopener">API</a> · <a id="hx-terms" href="' + esc(p.terms) + '" target="_blank" rel="noopener">terms</a></p></form></details>';
  }
  function bindAI() {
    var fm = $('#hx-aiform'); if (!fm) return;
    function msg(t) { $('#hx-aimsg').textContent = t; }
    function state() { var c = aiGet(); $('#hx-aistate').textContent = c && c.on && c.key ? 'on, ' + (PROV[c.provider] || PROV.anthropic).name : 'off'; }
    $('#hx-prov').addEventListener('change', function () {
      var p = PROV[this.value]; $('#hx-model').value = p.model; $('#hx-age').textContent = p.age;
      $('#hx-price').href = p.pricing; $('#hx-docs').href = p.docs; $('#hx-terms').href = p.terms;
    });
    fm.addEventListener('submit', function (e) {
      e.preventDefault(); var old = aiGet() || {}, key = $('#hx-key').value.trim() || (old.provider === $('#hx-prov').value ? old.key : '');
      if (!$('#hx-agree').checked) { msg('Please read the notice and tick the box first.'); return; }
      if (!key) { msg('Paste an API key first.'); return; }
      if (!aiSet({ provider: $('#hx-prov').value, model: $('#hx-model').value.trim(), key: key, on: true })) { msg('This browser blocked storage, so the key cannot be saved.'); return; }
      $('#hx-key').value = ''; msg('Smarter mode is on. Answers still show the course passages as sources.'); state();
    });
    $('#hx-off').addEventListener('click', function () { var c = aiGet(); if (c) { c.on = false; aiSet(c); } msg('Smarter mode is off. The key is still saved.'); state(); });
    $('#hx-forget').addEventListener('click', function () { aiSet(null); msg('Key deleted from this browser.'); state(); });
  }
  function focusables() { return Array.prototype.filter.call(root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'), function (el) { var d = el.closest('details:not([open])');
      if (d && !(el.tagName === 'SUMMARY' && el.parentNode === d)) return false;
      return !el.closest('[hidden]') && (el.offsetParent !== null || el === document.activeElement); }); }
  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  }
  function build() {
    root = document.createElement('div');
    root.className = 'hx-wrap'; root.id = 'helper';
    root.innerHTML = '<div class="hx-backdrop" data-hx-close></div><div class="hx" role="dialog" aria-modal="true" aria-labelledby="hx-title" aria-describedby="hx-desc">' +
      '<div class="hx-head"><h2 id="hx-title">Ask the Academy</h2><span class="hx-mode" id="hx-mode"></span><button type="button" class="hx-x" data-hx-close aria-label="Close the helper">&times;</button></div>' +
      '<p id="hx-desc" class="hx-desc">Answers quote this course, with links. It never gives buy or sell calls, price predictions or personal advice.</p>' +
      '<div class="hx-log" id="hx-log" aria-live="polite" tabindex="-1"></div>' +
      '<div class="hx-tools" role="group" aria-label="Helper shortcuts">' +
      [['simpler', 'Explain simpler'], ['example', 'Give an example'], ['quiz', 'Quiz me'], ['why', 'Why was my answer wrong?'], ['plan', 'Plan my session'], ['summary', 'Summarize today']].map(function (b) { return '<button type="button" class="hx-chip" data-hx="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<form class="hx-form" id="hx-form" role="search"><label for="hx-q" class="hx-sr">Your question</label><input id="hx-q" type="search" autocomplete="off" maxlength="300" placeholder="Ask about the course, e.g. what is a drawdown?"><button type="submit" class="hx-btn">Ask</button></form>' +
      aiPanel() + '</div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-hx-close],[data-hx],[data-hx-plan],[data-hx-nav]') : null; if (!t) return;
      if (t.hasAttribute('data-hx-close')) { close(); return; }
      if (t.hasAttribute('data-hx-nav')) { close(true); return; }
      if (t.hasAttribute('data-hx-plan')) { handle('plan', +t.getAttribute('data-hx-plan')); return; }
      handle(t.getAttribute('data-hx'));
    });
    $('#hx-form').addEventListener('submit', function (e) { e.preventDefault(); var q = $('#hx-q').value.trim(); if (!q) return; handle('ask', q); $('#hx-q').value = ''; });
    document.addEventListener('keydown', onKey, true);
    bindAI();
  }
  function open(ctx) {
    ctx0 = ctx || {};
    if (!root) build();
    if (root.hidden || !prevFocus) prevFocus = document.activeElement;
    root.hidden = false; document.documentElement.classList.add('hx-open');
    var c = aiGet(); $('#hx-mode').textContent = c && c.on && c.key ? 'Smarter mode' : 'Offline mode';
    var log = $('#hx-log');
    if (!log.children.length) {
      var n = dayOf(ctx0);
      log.innerHTML = '<section class="hx-card"><p>Hi! Ask a question about the course' + (n ? ' or about day ' + n : '') + '. I answer with short quotes from the lessons and link to where they are.</p><p class="hx-muted" id="hx-load">Loading the course index...</p></section>';
      ensureIndex(function (err) { var l = $('#hx-load'); if (l) l.textContent = err ? 'Could not load the course index. Check your connection and reopen the helper.' : 'Ready: ' + IX.n + ' passages from the course, guide, research, glossary and library.'; });
    }
    setTimeout(function () { var q = $('#hx-q'); if (q) q.focus(); }, 0);
    return H;
  }
  function close(keepRoute) {
    if (!root || root.hidden) return;
    root.hidden = true; document.documentElement.classList.remove('hx-open');
    if (abortCtl) try { abortCtl.abort(); } catch (e) { /* ignore */ }
    if (!keepRoute && prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* ignore */ }
    prevFocus = null;
  }
  H.open = open; H.close = close;
  H.isOpen = function () { return !!(root && !root.hidden); };
})(typeof window !== 'undefined' ? window : this);
