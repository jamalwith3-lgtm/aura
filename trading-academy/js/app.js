/* Trading Academy engine: store, router, pages. Classic script; works from file://. */
(function () {
  'use strict';
  var App = window.App = window.App || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* {{KEY.name}} placeholders: content/key_numbers.js sets window.KEY; a missing field renders as "unknown" */
  function fillKeys(s, html) {
    s = String(s == null ? '' : s);
    if (s.indexOf('{{') < 0) return s;
    var K = window.KEY || {};
    return s.replace(/\{\{\s*KEY\.([A-Za-z0-9_]+)\s*\}\}/g, function (m, k) { var v = K[k]; v = v == null || typeof v === 'object' ? 'unknown' : String(v); return html ? v.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }) : v; });
  }
  function esc(s) { return fillKeys(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  App.$ = $; App.$$ = $$; App.esc = esc;

  /* ---- icons (one set: 24 viewBox, stroke 1.75, currentColor) ---- */
  var ICONS = {
    medal: '<circle cx="12" cy="15" r="6"/><path d="M8 2l3 7M16 2l-3 7M8 2h8"/>',
    today: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    course: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
    sim: '<path d="M7 4v16M17 4v16"/><rect x="5" y="8" width="4" height="7"/><rect x="15" y="6" width="4" height="9"/>',
    guide: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    library: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    tools: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
    journal: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    glossary: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4v16M17 4v16"/>', step: '<path d="M5 4l10 8-10 8zM19 4v16"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', check: '<path d="M5 12l5 5 9-10"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 9M4 4v5h5"/>', shuffle: '<path d="M4 7h4l8 10h4M4 17h4l2.5-3M13.5 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', flag: '<path d="M5 21V4h12l-2 4 2 4H5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    research: '<path d="M4 20h16M6 16l4-5 3 3 5-7"/><circle cx="18" cy="7" r="1"/>', more: '<circle cx="5" cy="12" r="1.25"/><circle cx="12" cy="12" r="1.25"/><circle cx="19" cy="12" r="1.25"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.25"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
  };
  function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[n] || '') + '</svg>'; }
  App.icon = icon;

  /* ---- formatting ---- */
  function num(v, d) { return v == null || isNaN(v) ? 'unknown' : Number(v).toLocaleString('en-US', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d }); }
  function money(v, d) { return v == null || isNaN(v) ? 'unknown' : (v < 0 ? '\u2212$' : '$') + num(Math.abs(v), d); }
  function smoney(v, d) { return v == null || isNaN(v) ? 'unknown' : (v > 0 ? '+$' : v < 0 ? '\u2212$' : '$') + num(Math.abs(v), d); }
  function pct(v, d) { return v == null || isNaN(v) || !isFinite(v) ? 'unknown' : num(v * 100, d == null ? 1 : d) + '%'; }
  function spct(v, d) { return v == null || isNaN(v) ? 'unknown' : (v > 0 ? '+' : v < 0 ? '\u2212' : '') + num(Math.abs(v) * 100, d == null ? 1 : d) + '%'; }
  function cls(v) { return v > 0 ? 'up' : v < 0 ? 'down' : ''; }
  function arrow(v) { return v > 0 ? '<span aria-hidden="true">\u25B2 </span>' : v < 0 ? '<span aria-hidden="true">\u25BC </span>' : ''; }
  function signed(v, txt) { return '<span class="num ' + cls(v) + '">' + arrow(v) + txt + '</span>'; }
  App.fmt = { num: num, money: money, smoney: smoney, pct: pct, spct: spct, cls: cls, arrow: arrow, signed: signed };

  /* ---- store (localStorage) ---- */
  var KEY = 'tradingAcademy.v1';
  function defaults() { return { settings: { theme: 'system', startDate: '', capital: 10000, sim: {}, session: 30, sound: false, hardQuiz: false }, progress: {}, quiz: {}, activity: [], journal: [], rewards: { aced: {}, jdays: {}, badges: {}, cards: {}, boss: {}, exam: {}, reviews: {} }, cards: {}, sess: {}, mins: {}, teach: {}, lastQuiz: [], timer: null }; }
  function load() {
    var d = defaults();
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') { for (var k in d) if (s[k] != null) d[k] = s[k]; d.settings = Object.assign(defaults().settings, s.settings || {}); } } catch (e) { /* private mode or blocked */ }
    return d;
  }
  var store = App.store = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { say('Could not save to this browser (storage blocked or full).'); } }
  App.save = save;
  function say(msg, cls) { var l = $('#live'); if (!l) return; l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 30); var t = $('#toast'); if (t) { t.textContent = msg; t.className = cls || ''; t.hidden = false; clearTimeout(say.tm); say.tm = setTimeout(function () { t.hidden = true; }, 3500); } }
  App.say = say;
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  App.download = download;
  function readFile(input, cb) { var f = input.files && input.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { cb(String(r.result)); input.value = ''; }; r.readAsText(f); }
  App.readFile = readFile;
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dayDiff(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000); }

  /* ---- theme ---- */
  function applyTheme() {
    var t = store.settings.theme, dark = t === 'dark' || (t === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var b = $('#themeBtn'); if (b) { b.innerHTML = icon(dark ? 'sun' : 'moon'); b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); }
    if (App.onTheme) App.onTheme();
  }
  App.applyTheme = applyTheme;

  /* ---- safe HTML for content strings ---- */
  function safeHTML(html) {
    var t = document.createElement('template'); t.innerHTML = fillKeys(html || '', true);
    $$('script,style,iframe,object,embed,link,meta,form', t.content).forEach(function (n) { n.remove(); });
    $$('*', t.content).forEach(function (n) {
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var nm = a.name.toLowerCase();
        if (nm.indexOf('on') === 0 || nm === 'style' || ((nm === 'href' || nm === 'src') && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name);
      });
      if (n.tagName === 'A' && /^https?:/i.test(n.getAttribute('href') || '')) { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer'); }
    });
    /* content tables scroll sideways inside a .tablewrap on phones (markScrollers makes the wrapper focusable when it scrolls) */
    $$('table', t.content).forEach(function (tb) {
      var p = tb.parentNode; if (!p || (p.classList && p.classList.contains('tablewrap'))) return;
      var w = document.createElement('div'); w.className = 'tablewrap'; p.insertBefore(w, tb); w.appendChild(tb);
    });
    return t.innerHTML;
  }
  App.safeHTML = safeHTML; App.fillKeys = fillKeys;

  /* ---- lazy script loader (works from file://) ---- */
  var loading = {};
  App.loadScript = function (src, cb) {
    if (loading[src] === true) return cb(null);
    if (loading[src]) return loading[src].push(cb);
    loading[src] = [cb];
    var s = document.createElement('script'); s.src = src;
    s.onload = function () { var q = loading[src]; loading[src] = true; q.forEach(function (f) { f(null); }); };
    s.onerror = function () { var q = loading[src]; delete loading[src]; s.remove(); q.forEach(function (f) { f(new Error('Could not load ' + src)); }); };
    document.head.appendChild(s);
  };

  /* ---- video segments ("mm:ss" or "h:mm:ss" from the ledgers; null or "unknown" when not recorded) ---- */
  function secs(t) {
    var m = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(String(t == null ? '' : t).trim());
    if (!m) return null;
    return m[3] != null ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2]);
  }
  function hms(x) { var h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), s2 = x % 60, p = function (n) { return String(n).padStart(2, '0'); }; return h ? h + ':' + p(m) + ':' + p(s2) : m + ':' + p(s2); }
  function segment(v) {
    var a = secs(v.start), b = secs(v.end);
    if (a == null && b == null) return '';
    if (a == null) return 'Watch 0:00-' + hms(b);
    return 'Watch ' + hms(a) + (b != null && b > a ? '-' + hms(b) : ' to the end');
  }
  App.secs = secs; App.segment = segment;
  function ytId(v) { return String((v && v.youtubeId) || '').replace(/[^A-Za-z0-9_-]/g, ''); }
  function thumb(id, size) { return 'https://i.ytimg.com/vi/' + id + '/' + (size || 'mqdefault') + '.jpg'; }
  App.ytId = ytId; App.thumb = thumb;

  /* ---- video (thumbnail first, nocookie iframe on click, with start/end when known) ---- */
  function video(v, compact) {
    var id = ytId(v);
    if (!id) return '';
    var a = secs(v.start), b = secs(v.end), seg = segment(v), mins = v.minutes ? Math.round(v.minutes) : 0;
    var meta = [v.channel || v.speaker, mins ? mins + ' min' : ''].filter(Boolean).join(' \u00B7 ');
    return '<figure class="video' + (compact ? ' compact' : '') + '"><div class="vbox"><button type="button" class="vthumb" data-yt="' + id + '"' + (a != null ? ' data-start="' + a + '"' : '') + (b != null && (a == null || b > a) ? ' data-end="' + b + '"' : '') +
      ' data-title="' + esc(v.title) + '" aria-label="Play video: ' + esc(v.title) + (seg ? ', ' + esc(seg) : '') + (mins ? ', ' + mins + ' min' : '') + '">' +
      '<img src="' + thumb(id, 'hqdefault') + '" alt="" loading="lazy" width="480" height="360"><span class="vplay">' + icon('play') + '</span>' + (mins ? '<span class="vlen num">' + mins + ' min</span>' : '') + '</button></div>' +
      '<figcaption><strong class="vt">' + esc(v.title) + '</strong>' + (meta ? '<span class="small muted">' + esc(meta) + '</span>' : '') +
      (seg ? '<span class="seg num">' + icon('clock') + ' ' + esc(seg) + '</span>' : '') + (v.why ? '<span class="small">' + esc(v.why) + '</span>' : '') + '</figcaption></figure>';
  }
  App.video = video;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.vthumb'); if (!b) return;
    var f = document.createElement('iframe'), s = b.getAttribute('data-start'), en = b.getAttribute('data-end');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0' + (s ? '&start=' + s : '') + (en ? '&end=' + en : '');
    f.title = b.getAttribute('data-title') || 'Video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.setAttribute('allowfullscreen', ''); f.referrerPolicy = 'strict-origin-when-cross-origin';
    b.parentNode.replaceChild(f, b); f.focus();
  });

  /* thumbnails that no longer exist (404 from i.ytimg.com) become the neutral placeholder */
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG' || !t.closest) return;
    var box = t.closest('.lthumb'); if (box) { box.remove(); return; }
    var vb = t.closest('.vthumb'); if (vb) { var f = document.createElement('span'); f.className = 'vfallback'; f.textContent = vb.getAttribute('data-title') || 'Video'; vb.classList.add('noimg'); vb.replaceChild(f, t); }
  }, true);

  /* ---- visuals: empty slots in the page, filled from js/visuals.js (lazy). Unknown ids render nothing and log nothing. ---- */
  function visualSlots(ids) {
    return (Array.isArray(ids) ? ids : []).filter(function (x) { return /^[a-z0-9-]{1,40}$/.test(x); }).map(function (id) {
      return '<figure class="panel vis" data-vis="' + id + '" hidden><figcaption><h2 class="vtitle"></h2><p class="small muted vcap"></p></figcaption><div class="vbody"></div><details class="vsrc"><summary></summary></details></figure>';
    }).join('');
  }
  function renderVisuals(root, extra) {
    var figs = $$('figure[data-vis]', root); if (!figs.length) return;
    App.loadScript('js/visuals.js', function (err) {
      var drawn = [];
      figs.forEach(function (f) {
        if (!f.isConnected) return;
        var V = !err && window.VISUALS ? window.VISUALS[f.getAttribute('data-vis')] : null;
        if (!V || typeof V.render !== 'function') { f.remove(); return; }
        var draw = function () {
          var body = $('.vbody', f); body.innerHTML = '';
          V.render(body, Object.assign({ theme: document.documentElement.getAttribute('data-theme'), capital: store.settings.capital, width: body.clientWidth, App: App }, extra || {}));
        };
        try {
          $('.vtitle', f).textContent = V.title || ''; $('.vcap', f).textContent = V.caption || ''; var vs = $('.vsrc', f); if (V.source) { $('summary', vs).innerHTML = '<b>Source:</b> ' + esc(V.source); $('summary', vs).title = 'Source: ' + V.source; } else vs.remove();
          f.hidden = false; draw(); drawn.push(draw);
        } catch (e2) { f.remove(); }
      });
      if (drawn.length && root.isConnected) App.onTheme = function () { drawn.forEach(function (d) { try { d(); } catch (e3) { /* keep the page */ } }); };
    });
  }
  App.visualSlots = visualSlots; App.renderVisuals = renderVisuals;

  /* ---- key-number callouts: value, label (what, period, basis), source ---- */
  function callouts(arr) {
    arr = (Array.isArray(arr) ? arr : []).filter(function (c) { return c && c.value != null && String(c.value) !== ''; });
    if (!arr.length) return '';
    return '<div class="callouts" role="list" aria-label="Key numbers">' + arr.map(function (c) {
      var v = String(c.value), sg = /^[\u2212-]\s*\d/.test(v) ? -1 : /^\+\s*\d/.test(v) ? 1 : 0;
      return '<div class="callout" role="listitem"><span class="cval num ' + cls(sg) + '">' + (sg ? '<svg class="tri" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (sg > 0 ? 'M12 5l8 14H4z' : 'M12 19L4 5h16z') + '"/></svg>' : '') + esc(v) + '</span><span class="clabel">' + esc(c.label || '') + '</span>' + (c.source ? '<span class="csrc" title="' + esc(c.source) + '">' + esc(c.source) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  App.callouts = callouts;

  function empty(msg) { return '<div class="empty" role="status">' + esc(msg) + '</div>'; }
  App.empty = empty;
  function head(title, sub) { return '<header class="phead"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</header>'; }
  App.head = head;

  /* ---- lazy content (classic script tags, so it works from file://) ---- */
  var CONTENT = { course_index: 'content/course_index.js', guide: 'content/guide.js', library: 'content/library.js', glossary: 'content/glossary.js', market: 'content/market.js', strategies: 'content/strategies.js', research: 'content/research.js', changelog: 'content/changelog.js' };
  function contentFile(k) { var w = /^course_w(\d+)$/.exec(k); return w ? 'content/course_w' + w[1] + '.js' : CONTENT[k]; }
  App.need = function (keys, cb) {
    var left = keys.length, errs = [];
    if (!left) return cb(null);
    keys.forEach(function (k) {
      var f = contentFile(k);
      if (!f) { errs.push('unknown content ' + k); if (!--left) cb(errs); return; }
      App.loadScript(f, function (err) { if (err) errs.push(err.message); if (!--left) cb(errs.length ? errs : null); });
    });
  };

  /* ---- content accessors ---- */
  var STUB = 'Content loading in this build.';
  function course() {
    var c = window.COURSE, ix = window.COURSE_INDEX || {}, W = window.COURSE_WEEKS || {};
    if (c && Array.isArray(c.days)) return { weeks: Array.isArray(c.weeks) ? c.weeks : [], days: c.days.slice().sort(function (a, b) { return a.day - b.day; }), status: c.status || STUB };
    var full = {};
    Object.keys(W).forEach(function (w) { (W[w] || []).forEach(function (d) { full[d.day] = d; }); });
    var days = (Array.isArray(ix.days) ? ix.days : []).map(function (d) { return full[d.day] ? Object.assign({}, d, full[d.day]) : d; }).sort(function (a, b) { return a.day - b.day; });
    return { weeks: Array.isArray(ix.weeks) ? ix.weeks : [], days: days, status: ix.status || STUB };
  }
  function weekOfDay(n) { var ix = window.COURSE_INDEX || {}, d = (ix.days || []).filter(function (x) { return x.day === n; })[0]; return d ? d.week : null; }
  function isDone(n) { return !!(store.progress[n] && store.progress[n].done); }
  function streakInfo() {
    var set = {}; (store.activity || []).forEach(function (d) { set[d] = 1; });
    var d = new Date(), s = 0, key = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    if (!set[key(d)]) d.setDate(d.getDate() - 1);
    var used = 0, earned = freezesEarned();
    for (var g = 0; g < 5000; g++) {
      if (set[key(d)]) { s++; d.setDate(d.getDate() - 1); continue; }
      var y = new Date(d.getTime()); y.setDate(y.getDate() - 1);
      if (used < earned && set[key(y)]) { used++; d = y; continue; }
      break;
    }
    return { days: s, used: used, earned: earned, left: Math.max(0, earned - used) };
  }
  function streak() { return streakInfo().days; }
  function weekKey(ds) { var t = Date.parse(ds + 'T12:00:00Z'); if (isNaN(t)) return ''; var dow = (new Date(t).getUTCDay() + 6) % 7; return new Date(t - dow * 864e5).toISOString().slice(0, 10); }
  /* one streak freeze per calendar week (Monday to Sunday) with 5 or more days that had a lesson marked done; each freeze covers one missed day */
  function freezesEarned() {
    var seen = {}, wk = {};
    (store.activity || []).forEach(function (x) { if (!/^\d{4}-\d\d-\d\d$/.test(x) || seen[x]) return; seen[x] = 1; var k = weekKey(x); wk[k] = (wk[k] || 0) + 1; });
    return Object.keys(wk).filter(function (k) { return wk[k] >= 5; }).length;
  }
  function markDone(n, done) {
    if (done) { store.progress[n] = { done: true, at: today() }; if (store.activity.indexOf(today()) < 0) store.activity.push(today()); }
    else delete store.progress[n];
    save();
  }

  /* ---- rewards for learning only: XP, levels, badges. Never for trades, trade counts or profits. ---- */
  var XP = { day: 100, quiz: 50, journal: 20, cards: 10, boss: 100, exam: 300, review: 30 }, LEVEL_XP = 500;
  var REWARD_NOTE = 'Rewards are for learning and discipline, never for trades or profits.';
  function wcol(n) { n = parseInt(n, 10); return n > 0 ? ((n - 1) % 9) + 1 : 1; }
  function rw() {
    var r = store.rewards && typeof store.rewards === 'object' && !Array.isArray(store.rewards) ? store.rewards : (store.rewards = {});
    ['aced', 'jdays', 'badges', 'cards', 'boss', 'exam', 'reviews'].forEach(function (k) { if (!r[k] || typeof r[k] !== 'object' || Array.isArray(r[k])) r[k] = {}; });
    return r;
  }
  function bestStreak() {
    var ds = (store.activity || []).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x); }).sort(), best = 0, run = 0, prev = '';
    ds.forEach(function (x) { if (x === prev) return; run = prev && dayDiff(prev, x) === 1 ? run + 1 : 1; if (run > best) best = run; prev = x; });
    return best;
  }
  function doneCount() { return Object.keys(store.progress || {}).filter(function (k) { return store.progress[k] && store.progress[k].done; }).length; }
  function xpInfo() {
    var r = rw(), p = { day: doneCount() * XP.day, quiz: Object.keys(r.aced).length * XP.quiz, journal: Object.keys(r.jdays).length * XP.journal,
      cards: Object.keys(r.cards).filter(function (k) { return +r.cards[k] >= 5; }).length * XP.cards, boss: Object.keys(r.boss).filter(function (k) { return r.boss[k] && r.boss[k].passed; }).length * XP.boss,
      exam: r.exam.passed ? XP.exam : 0, review: Object.keys(r.reviews).length * XP.review };
    var xp = p.day + p.quiz + p.journal + p.cards + p.boss + p.exam + p.review, lv = Math.floor(xp / LEVEL_XP) + 1;
    return { xp: xp, parts: p, level: lv, base: (lv - 1) * LEVEL_XP, next: lv * LEVEL_XP, frac: (xp - (lv - 1) * LEVEL_XP) / LEVEL_XP };
  }
  function badgeDefs() {
    var c = course(), r = rw(), done = doneCount(), best = bestStreak(), aced = Object.keys(r.aced).length;
    var jn = (Object.keys(r.jdays).length || (store.journal || []).length) ? 1 : 0, total = c.days.length || 60;
    var B = [{ id: 'first', name: 'First lesson', need: 'Mark your first day done.', glyph: '1', have: Math.min(done, 1), of: 1 }];
    c.weeks.forEach(function (w) {
      var ds = c.days.filter(function (d) { return d.week === w.n; });
      B.push({ id: 'week' + w.n, week: w.n, name: 'Week ' + w.n + ' complete', need: 'Mark all ' + ds.length + ' days of Week ' + w.n + (w.title ? ' (' + w.title + ')' : '') + ' done.', glyph: 'W' + w.n, have: ds.filter(function (d) { return isDone(d.day); }).length, of: ds.length || 1 });
    });
    B.push({ id: 'streak7', name: '7-day streak', need: 'Mark a lesson done on 7 days in a row.', glyph: '7', have: Math.min(best, 7), of: 7 });
    B.push({ id: 'streak30', name: '30-day streak', need: 'Mark a lesson done on 30 days in a row.', glyph: '30', have: Math.min(best, 30), of: 30 });
    B.push({ id: 'quiz10', name: '10 perfect quizzes', need: 'Get every question right in 10 different day quizzes.', glyph: '10', have: Math.min(aced, 10), of: 10 });
    B.push({ id: 'journal1', name: 'First journal entry', need: 'Write your first journal entry.', glyph: 'J', have: jn, of: 1 });
    B.push({ id: 'course', name: 'Course complete', need: 'Mark all ' + total + ' days done.', glyph: String(total), have: Math.min(done, total), of: total });
    return B;
  }
  function syncBadges() {
    var r = rw(), B = badgeDefs(), fresh = [];
    B.forEach(function (b) {
      b.on = b.have >= b.of;
      if (b.on && !r.badges[b.id]) { r.badges[b.id] = today(); fresh.push(b); } else if (!b.on && r.badges[b.id]) delete r.badges[b.id];
      b.at = r.badges[b.id] || '';
    });
    return { all: B, fresh: fresh };
  }
  function nextBadge(B) { return B.filter(function (b) { return !b.on; }).sort(function (a, b) { return b.have / b.of - a.have / a.of; })[0] || null; }
  function medal(b, big) {
    var s = big ? 48 : 36;
    return '<svg class="medal' + (b.on ? '' : ' off') + (b.week ? ' wc' + wcol(b.week) : '') + '" viewBox="0 0 40 48" width="' + s + '" height="' + Math.round(s * 1.2) + '" role="img" aria-label="' + esc(b.name + (b.on ? ' badge, earned' + (b.at ? ' ' + b.at : '') : ' badge, not earned yet')) + '">' +
      '<path class="rib" d="M8 1h8l6 18h-8zM24 1h8l-6 18h-8z"/><circle class="disc" cx="20" cy="30" r="16"/><circle class="disc2" cx="20" cy="30" r="12"/><text class="glyph" x="20" y="34.5">' + esc(b.glyph) + '</text></svg>';
  }
  function levelRing(x) {
    var c = 2 * Math.PI * 40, f = Math.max(0, Math.min(1, x.frac));
    return '<svg class="lvring" viewBox="0 0 96 96" role="img" aria-label="Level ' + x.level + ': ' + (x.xp - x.base) + ' of ' + LEVEL_XP + ' XP toward level ' + (x.level + 1) + '"><circle class="lv-bg" cx="48" cy="48" r="40"/>' +
      (f > 0 ? '<circle class="lv-fg" cx="48" cy="48" r="40" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 48 48)"/>' : '') +
      '<text x="48" y="42" class="lv-t">Level</text><text x="48" y="66" class="lv-n">' + x.level + '</text></svg>';
  }
  function xpBar(x) { return '<span class="xpbar" role="progressbar" aria-label="XP toward level ' + (x.level + 1) + '" aria-valuemin="' + x.base + '" aria-valuemax="' + x.next + '" aria-valuenow="' + x.xp + '"><span style="width:' + Math.round(x.frac * 100) + '%"></span></span>'; }
  function burst() {
    $$('.burst').forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    var b = document.createElement('div'), h = '', N = 20; b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < N; i++) { var a = i / N * 2 * Math.PI, r = 60 + (i % 4) * 22; h += '<i class="bs s' + (i % 3) + (i % 4 === 0 ? ' gold' : ' wc' + (i % 9 + 1)) + '" style="--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r) + 'px;--r:' + (i * 47 % 360) + 'deg"></i>'; }
    b.innerHTML = h; document.body.appendChild(b); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1300);
    return true;
  }
  /* optional sound (Settings, off by default): two soft notes */
  function chime() {
    if (!store.settings.sound) return;
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var a = chime.ctx || (chime.ctx = new A()), t = a.currentTime;
      [660, 880].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(), t0 = t + i * 0.13; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.3); });
    } catch (e) { /* sound is optional */ }
  }
  function celebrate(msg) { var moved = burst(); chime(); say(msg, 'reward'); return moved; }
  function badgeMsg(fresh) { return fresh.map(function (b) { return b.name + ' badge earned'; }).join(' \u00B7 '); }
  function rewardsPanel() {
    var x = xpInfo(), s = syncBadges(), nb = nextBadge(s.all);
    var recent = s.all.filter(function (b) { return b.on; }).sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; }).slice(0, 4);
    if (s.fresh.length) save();
    return '<section class="panel rwpanel" aria-labelledby="rwH"><div class="shead"><h2 id="rwH">' + icon('medal') + ' Rewards</h2><a class="small" href="#/rewards">All badges</a></div>' +
      '<div class="rw">' + levelRing(x) + '<div class="rwinfo"><p class="xpline"><span class="xpv num">' + num(x.xp, 0) + ' XP</span> <span class="small muted">Level <span class="num">' + x.level + '</span> \u00B7 next level at <span class="num">' + num(x.next, 0) + '</span> XP</span></p>' + xpBar(x) +
      (nb ? '<div class="nextb">' + medal(nb) + '<p class="small">Next badge: <strong>' + esc(nb.name) + '</strong>, <span class="num">' + nb.have + '</span> of <span class="num">' + nb.of + '</span>.<br><span class="muted">' + esc(nb.need) + '</span></p></div>' : '<p class="small">Every badge earned.</p>') + '</div></div>' +
      (recent.length ? '<div class="recent"><span class="label">Recent badges</span><ul class="medals">' + recent.map(function (b) { return '<li>' + medal(b) + '<span class="small">' + esc(b.name) + '</span></li>'; }).join('') + '</ul></div>' : '') +
      '<p class="small muted rwnote">' + esc(REWARD_NOTE) + '</p></section>';
  }
  App.rewards = { XP: XP, LEVEL_XP: LEVEL_XP, info: xpInfo, badges: function () { return syncBadges().all; }, burst: burst, celebrate: celebrate, note: REWARD_NOTE };

  /* ---- pages ---- */
  var P = App.pages = {};
  var PAGES = {
    today: { t: 'Today', i: 'today', d: 'Next lesson, progress, streak and a study calendar file.' },
    course: { t: 'Course', i: 'course', d: 'One-hour daily lessons in nine weeks: markets, risk, the plan, practice.' },
    guide: { t: 'Guide', i: 'guide', d: 'The plan explained, strategy results and the market map.' },
    glossary: { t: 'Glossary', i: 'glossary', d: 'Plain-English meanings of the terms used on the site.' },
    sim: { t: 'Simulator', i: 'sim', d: 'Paper-trade historical bars with fees and slippage, or replay the plan.' },
    tools: { t: 'Tools', i: 'tools', d: 'Position size, fees by venue, drawdown, compounding, risk of ruin.' },
    journal: { t: 'Journal', i: 'journal', d: 'Log trades, see P&L and R multiples, export CSV. Stays in this browser.' },
    library: { t: 'Library', i: 'library', d: 'Videos and talks with own-words summaries and the part worth watching.' },
    research: { t: 'Research', i: 'research', d: 'Findings behind the course: backtests, base rates, sources.' },
    settings: { t: 'Settings', i: 'settings', d: 'Theme, start date, capital tier, study time, install as an app, export and reset.' },
    about: { t: 'About', i: 'about', d: 'Education-only notice, data sources, licences and privacy.' },
    review: { t: 'Review cards', i: 'check', d: 'Short question cards on a spaced schedule: 1, 2, 4, 8 and 16 days.' },
    progress: { t: 'Progress', i: 'medal', d: 'XP and minutes per week, mastery by topic, quests, badges and best streak.' },
    boss: { t: 'Weekly quiz', i: 'check', d: 'Ten questions drawn from one week of lessons.' },
    exam: { t: 'Final exam', i: 'check', d: 'The Day 60 quiz plus 20 questions from all weeks, with a printable certificate.' },
    rewards: { t: 'Rewards', i: 'medal', d: 'XP, levels and badges for lessons, quizzes and journaling. Never for trades or profits.' },
    'new': { t: 'What\u2019s new', i: 'tag', d: 'Changes to the site, newest first.' },
    sitemap: { t: 'Site map', i: 'map', d: 'Every page and section on one screen.' }
  };
  var GROUPS = [
    { id: 'learn', label: 'Learn', icon: 'course', home: 'today', items: ['today', 'course', 'review', 'progress', 'guide', 'glossary'] },
    { id: 'practice', label: 'Practice', icon: 'sim', home: 'sim', items: ['sim', 'tools', 'journal'] },
    { id: 'library', label: 'Library', icon: 'library', home: 'library', items: ['library'] },
    { id: 'research', label: 'Research', icon: 'research', home: 'research', items: ['research'] },
    { id: 'more', label: 'More', icon: 'more', home: 'sitemap', items: ['rewards', 'settings', 'about', 'new', 'sitemap'] }
  ];
  App.PAGES = PAGES; App.GROUPS = GROUPS;

  function courseDay() { var sd = store.settings.startDate; return sd ? dayDiff(sd, today()) + 1 : 0; }
  function dateOf(sd, n) { return sd ? new Date(Date.parse(sd + 'T12:00:00Z') + (n - 1) * 864e5).toISOString().slice(0, 10) : ''; }
  function ring(done, total) {
    var c = 2 * Math.PI * 52, f = total ? Math.min(1, done / total) : 0;
    return '<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="' + done + ' of ' + total + ' days done"><circle class="ring-bg" cx="60" cy="60" r="52"/>' +
      (f > 0 ? '<circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 60 60)"/>' : '') +
      '<text x="60" y="62" class="ring-n">' + done + '</text><text x="60" y="82" class="ring-t">of ' + total + '</text></svg>';
  }
  function ringSm(done, total) {
    var c = 2 * Math.PI * 22, f = total ? Math.min(1, done / total) : 0;
    return '<svg class="ring sm" viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle class="ring-bg" cx="28" cy="28" r="22"/>' +
      (f > 0 ? '<circle class="ring-fg" cx="28" cy="28" r="22" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 28 28)"/>' : '') + '</svg>';
  }
  function dayState(d, n) { return isDone(d.day) ? 'done' : n && d.day < n ? 'missed' : 'next'; }
  var STATE = { done: 'done', missed: 'not done yet', next: 'upcoming' };
  function calendar(c, n) {
    var weeks = {}, sd = store.settings.startDate;
    c.days.forEach(function (d) { (weeks[d.week] = weeks[d.week] || []).push(d); });
    return '<div class="cal" role="list" aria-label="Course calendar, ' + c.days.length + ' days">' + Object.keys(weeks).sort(function (a, b) { return a - b; }).map(function (w) {
      return '<div class="calrow" role="listitem"><span class="calw num" aria-hidden="true">W' + esc(w) + '</span><div class="calcells">' + weeks[w].map(function (d) {
        var st = dayState(d, n), lab = 'Day ' + d.day + ': ' + d.title + (sd ? ', ' + dateOf(sd, d.day) : '') + ', ' + (d.day === n ? 'today, ' : '') + STATE[st];
        return '<a class="cell ' + st + (d.day === n ? ' is-today' : '') + '" href="#/course/' + d.day + '" title="' + esc(lab) + '" aria-label="' + esc(lab) + '"><span class="num">' + d.day + '</span></a>';
      }).join('') + '</div></div>';
    }).join('') + '</div><div class="calkey small muted" aria-hidden="true"><span><i class="cell done"></i>Done</span><span><i class="cell next is-today"></i>Today</span><span><i class="cell missed"></i>Behind</span><span><i class="cell next"></i>Upcoming</span></div>';
  }
  function lessonCard(d, n) {
    var st = isDone(d.day) ? 'Done' : d.day === n ? 'Today' : n && d.day < n ? 'Behind' : 'Upcoming';
    return '<a class="lcard' + (d.day === n ? ' cur' : '') + '" href="#/course/' + d.day + '"' + (d.day === n ? ' aria-current="date"' : '') + '><span class="lbody"><span class="row tight"><span class="chip num">Day ' + d.day + '</span><span class="chip' + (st === 'Done' ? ' up' : st === 'Today' ? ' acc' : '') + '">' + (st === 'Done' ? icon('check') + ' ' : '') + st + '</span></span>' +
      '<strong>' + esc(d.title) + '</strong>' + (d.minutes ? '<span class="small muted num">' + d.minutes + ' min</span>' : '') + (d.visTitle ? '<span class="lvis">' + esc(d.visTitle) + '</span>' : '') + '</span></a>';
  }
  function mapCards(hl) {
    var h = hl === 2 ? 'h2' : 'h3';
    return '<div class="mapgrid">' + GROUPS.map(function (g) {
      return '<section class="panel mapcard"><' + h + ' class="mh">' + icon(g.icon) + ' ' + esc(g.label) + '</' + h + '><ul class="plain">' + g.items.map(function (r) {
        return '<li><a href="#/' + r + '">' + esc(PAGES[r].t) + '</a><span class="small muted">' + esc(PAGES[r].d) + '</span></li>';
      }).join('') + '</ul></section>';
    }).join('') + '</div>';
  }
  App.mapCards = mapCards;
  function weekBars(c) {
    return '<ul class="plain wbars">' + c.weeks.map(function (w) {
      var ds = c.days.filter(function (d) { return d.week === w.n; }), dn = ds.filter(function (d) { return isDone(d.day); }).length, first = ds[0];
      return '<li class="wrow"><a href="#/course/' + (first ? first.day : '') + '" class="nowrap">Week <span class="num">' + w.n + '</span></a><span class="wbar" role="progressbar" aria-label="Week ' + w.n + ' lessons done" aria-valuemin="0" aria-valuemax="' + ds.length + '" aria-valuenow="' + dn + '"><span style="width:' + (ds.length ? Math.round(dn / ds.length * 100) : 0) + '%"></span></span><span class="num small r">' + dn + '/' + ds.length + '</span></li>';
    }).join('') + '</ul>';
  }

  function weekTiles(c, cur) {
    return '<ul class="wtiles">' + c.weeks.map(function (w) {
      var ds = c.days.filter(function (d) { return d.week === w.n; }), dn = ds.filter(function (d) { return isDone(d.day); }).length, first = ds[0], full = ds.length && dn === ds.length, isCur = ds.some(function (d) { return d.day === cur; });
      return '<li><a class="wtile wc' + wcol(w.n) + (full ? ' full' : '') + (isCur ? ' cur' : '') + '" href="#/course/' + (first ? first.day : '') + '"' + (isCur ? ' aria-current="step"' : '') + '><span class="wtop"><span class="wn num">W' + esc(w.n) + '</span>' + (full ? '<span class="wok">' + icon('medal') + ' Badge</span>' : isCur ? '<span class="wok cur">This week</span>' : '') + '</span><span class="wt">' + esc(w.title || '') + '</span>' +
        '<span class="wbar" role="progressbar" aria-label="Week ' + w.n + ' lessons done" aria-valuemin="0" aria-valuemax="' + ds.length + '" aria-valuenow="' + dn + '"><span style="width:' + (ds.length ? Math.round(dn / ds.length * 100) : 0) + '%"></span></span><span class="num small muted">' + dn + ' of ' + ds.length + ' days</span></a></li>';
    }).join('') + '</ul>';
  }

  /* ---- .ics: 60 daily study events in Asia/Dubai time (UTC+4 all year, no daylight saving) ---- */
  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function icsFold(l) { var out = [l.slice(0, 73)]; l = l.slice(73); while (l.length) { out.push(' ' + l.slice(0, 72)); l = l.slice(72); } return out.join('\r\n'); }
  function buildICS(sd, hhmm, days, len) {
    var p2 = function (x) { return String(x).padStart(2, '0'); }, m = /^(\d{2}):(\d{2})$/.exec(hhmm || '') || [0, '16', '00'];
    var h = +m[1], mi = +m[2], stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z'), base = Date.parse(sd + 'T00:00:00Z');
    var f = function (t) { return t.getUTCFullYear() + p2(t.getUTCMonth() + 1) + p2(t.getUTCDate()) + 'T' + p2(t.getUTCHours()) + p2(t.getUTCMinutes()) + '00'; };
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Trading Academy//Study plan//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Trading Academy', 'X-WR-TIMEZONE:Asia/Dubai',
      'BEGIN:VTIMEZONE', 'TZID:Asia/Dubai', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0400', 'TZOFFSETTO:+0400', 'TZNAME:+04', 'END:STANDARD', 'END:VTIMEZONE'];
    for (var i = 0; i < 60; i++) {
      var d = days[i] || { day: i + 1 }, mins = Math.max(15, Math.min(180, +len || +d.minutes || 60));
      var t0 = new Date(base + i * 864e5 + (h * 60 + mi) * 6e4), t1 = new Date(t0.getTime() + mins * 6e4);
      L.push('BEGIN:VEVENT', 'UID:trading-academy-' + sd + '-day' + (i + 1) + '@trading-academy.local', 'DTSTAMP:' + stamp, 'DTSTART;TZID=Asia/Dubai:' + f(t0), 'DTEND;TZID=Asia/Dubai:' + f(t1),
        'SUMMARY:' + icsText('Trading Academy, Day ' + (i + 1) + (d.title ? ': ' + d.title : '')), 'DESCRIPTION:' + icsText('About ' + mins + ' minutes. Open the course and go to Day ' + (i + 1) + '. Education only.'), 'TRANSP:OPAQUE', 'END:VEVENT');
    }
    L.push('END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }
  App.buildICS = buildICS;
  function timeOptions(cur) {
    var o = [], hit = false;
    for (var m = 0; m < 1440; m += 30) { var t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); if (t === cur) hit = true; o.push(t); }
    if (!hit && /^\d{2}:\d{2}$/.test(cur)) { o.push(cur); o.sort(); }
    return o.map(function (t) { return '<option' + (t === cur ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  }
  function icsPanel() {
    return '<section class="panel"><div class="shead"><h2>' + icon('clock') + ' Study calendar</h2></div><p class="small muted">Download 60 daily study events, one per lesson, for your calendar app. Each event lasts <span class="num">' + sessLen() + '</span> minutes, your session length (change it in <a href="#/settings">Settings</a>). Times are Dubai time (Asia/Dubai, UTC+4). The US cash session opens 17:30 Dubai time in US summer and 18:30 in US winter.</p>' +
      '<form class="row" id="icsForm"><label>Daily study time (Dubai, UTC+4) <select id="icsTime">' + timeOptions(store.settings.studyTime || '16:00') + '</select></label><button class="btn" type="submit">' + icon('download') + ' Download .ics</button></form>' +
      '<p class="small muted">Events start on your start date (' + esc(store.settings.startDate || 'not set: today is used') + ').</p></section>';
  }
  function bindIcs(c) {
    var fm = $('#icsForm'); if (!fm) return;
    fm.onsubmit = function (e) {
      e.preventDefault(); var t = $('#icsTime').value || '16:00'; store.settings.studyTime = t; save();
      download('trading-academy-study-plan.ics', buildICS(store.settings.startDate || today(), t, c.days, sessLen()), 'text/calendar');
      say('Calendar file with 60 study events of ' + sessLen() + ' minutes downloaded.');
    };
  }

  /* ---- daily session (30, 45 or 60 minutes), core and deeper parts of a day ---- */
  function pickNext(c, n) {
    var lesson = c.days.filter(function (d) { return d.day === n; })[0], behind = c.days.filter(function (d) { return d.day < n && !isDone(d.day); })[0];
    return behind || (lesson && !isDone(lesson.day) ? lesson : null) || c.days.filter(function (d) { return !isDone(d.day) && d.day > Math.max(n, 0); })[0] || null;
  }
  function sessLen() { var m = +store.settings.session; return m === 45 || m === 60 ? m : 30; }
  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffled(arr, seed) { var r = rng(seed), a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  /* fallback split: the first half of the paragraphs is the core; never end the core on a heading or cut a list off its intro */
  function splitReading(html) {
    var t = document.createElement('template'); t.innerHTML = String(html || '');
    var kids = Array.prototype.slice.call(t.content.childNodes).filter(function (x) { return x.nodeType === 1 || (x.nodeType === 3 && x.textContent.trim()); });
    var isP = function (x) { return x.nodeType === 1 && x.tagName === 'P'; }, paras = kids.filter(isP).length;
    if (paras < 2) return [String(html || ''), ''];
    var want = Math.ceil(paras / 2), seen = 0, cut = kids.length;
    for (var i = 0; i < kids.length; i++) { if (isP(kids[i])) seen++; if (seen >= want) { cut = i + 1; break; } }
    while (cut < kids.length && kids[cut].nodeType === 1 && /^(UL|OL|TABLE)$/.test(kids[cut].tagName)) cut++;
    while (cut > 1 && kids[cut - 1].nodeType === 1 && /^H[1-6]$/.test(kids[cut - 1].tagName)) cut--;
    var out = function (arr) { return arr.map(function (x) { return x.nodeType === 1 ? x.outerHTML : esc(x.textContent); }).join(''); };
    return [out(kids.slice(0, cut)), out(kids.slice(cut))];
  }
  function coreOf(d) {
    var vids = (Array.isArray(d.videos) ? d.videos : []).filter(function (v) { return v && ytId(v); });
    var cvo = d.coreVideo && typeof d.coreVideo === 'object' ? d.coreVideo : null, cvId = String(cvo ? cvo.youtubeId || '' : d.coreVideo || '').replace(/[^A-Za-z0-9_-]/g, '');
    var cv = (cvId && vids.filter(function (v) { return ytId(v) === cvId; })[0]) || vids[0] || null;
    if (cv && cvo && ytId(cvo) === ytId(cv)) cv = Object.assign({}, cv, cvo);
    var qn = Array.isArray(d.quiz) ? d.quiz.length : 0, cq = [], rest = [];
    (Array.isArray(d.coreQuiz) ? d.coreQuiz : []).forEach(function (i) { i = +i; if (Number.isInteger(i) && i >= 0 && i < qn && cq.indexOf(i) < 0 && cq.length < 3) cq.push(i); });
    if (!cq.length) for (var i = 0; i < Math.min(3, qn); i++) cq.push(i);
    for (var j = 0; j < qn; j++) if (cq.indexOf(j) < 0) rest.push(j);
    var split = d.readingCore || d.readingDeeper ? [d.readingCore || '', d.readingDeeper || ''] : splitReading(d.reading || '');
    return { video: cv, others: vids.filter(function (v) { return !cv || ytId(v) !== ytId(cv); }), quiz: cq, rest: rest, core: split[0], deeper: split[1] };
  }
  App.coreOf = coreOf; App.splitReading = splitReading;
  function logAnswer(day, qi, chosen, q, kind) {
    var L = Array.isArray(store.lastQuiz) ? store.lastQuiz : (store.lastQuiz = []);
    for (var i = L.length - 1; i >= 0; i--) if (L[i].day === day && L[i].qi === qi) L.splice(i, 1);
    L.push({ day: day, qi: qi, q: String(q.q || '').slice(0, 300), chosen: chosen, answer: q.answer, chosenText: String((q.options || [])[chosen] || '').slice(0, 200), answerText: String((q.options || [])[q.answer] || '').slice(0, 200), correct: chosen === q.answer, kind: kind || 'day', at: today() });
    if (L.length > 20) L.splice(0, L.length - 20);
  }
  function sessItems(d) {
    var co = coreOf(d), len = sessLen(), s = (store.sess && store.sess[d.day]) || {}, qa = store.quiz[d.day] || {}, ct = +(rw().cards[today()] || 0);
    var answered = function (ix) { return ix.length > 0 && ix.every(function (i) { return qa[i] != null; }); }, href = '#/course/' + d.day, seg = co.video ? segment(co.video) : '';
    var items = [
      { k: 'read', core: true, t: 'Core reading', sub: 'Day ' + d.day + ', the Core part', href: href, manual: true },
      co.video ? { k: 'video', core: true, t: 'Core video', sub: (co.video.title || '') + (seg ? ' \u00B7 ' + seg : ''), href: href, manual: true } : null,
      co.quiz.length ? { k: 'quiz', core: true, t: co.quiz.length + ' core quiz question' + (co.quiz.length === 1 ? '' : 's'), sub: 'Ticks itself when answered', href: href, on: answered(co.quiz) } : null,
      { k: 'cards', core: true, t: '5 review cards', sub: Math.min(ct, 5) + ' of 5 today \u00B7 ticks itself', href: '#/review', on: ct >= 5 }
    ];
    if (len >= 45 && d.practice && d.practice.text) items.push({ k: 'practice', t: 'Practice task', sub: d.practice.text, href: href, manual: true, m: 45 });
    if (len >= 60) {
      if (co.deeper) items.push({ k: 'deeper', t: 'Deeper reading', sub: 'The Go deeper part of Day ' + d.day, href: href, manual: true, m: 60 });
      if (co.others.length) items.push({ k: 'videos', t: 'Other videos (' + co.others.length + ')', href: href, manual: true, m: 60 });
      if (co.rest.length) items.push({ k: 'quizAll', t: 'The rest of the quiz (' + co.rest.length + ')', sub: 'Ticks itself when answered', href: href, on: answered(co.rest), m: 60 });
    }
    items = items.filter(Boolean);
    items.forEach(function (it) { if (it.manual) it.on = !!s[it.k]; });
    return items;
  }
  function tElapsed(t) { return Math.min(4 * 3600, (+t.acc || 0) + (t.on ? Math.max(0, (Date.now() - t.on) / 1000) : 0)); }
  function creditMins(t) {
    var m = Math.floor(tElapsed(t) / 60), add = m - (+t.cr || 0);
    if (add > 0 && t.date) { if (!store.mins || typeof store.mins !== 'object') store.mins = {}; store.mins[t.date] = Math.min(600, (+store.mins[t.date] || 0) + add); t.cr = m; }
  }
  function tmr() {
    var t = store.timer;
    if (!t || typeof t !== 'object' || t.date !== today()) { if (t && typeof t === 'object' && t.date) creditMins(t); t = store.timer = { date: today(), on: 0, acc: 0, cr: 0 }; }
    return t;
  }
  function sessionPanel(d) {
    if (!d) return '';
    var len = sessLen(), items = sessItems(d), core = items.filter(function (i) { return i.core; }), coreDone = core.every(function (i) { return i.on; });
    return '<section class="panel sess" aria-labelledby="sessH"><div class="shead"><h2 id="sessH">' + icon('clock') + ' Today\u2019s session \u00B7 <span class="num">' + len + '</span> min</h2><a class="small" href="#/settings">Change length</a></div><div class="sessgrid">' +
      '<div class="timer" role="group" aria-label="Session timer"><span class="tmout num" id="tmOut">0:00</span><span class="small muted">of <span class="num">' + len + ':00</span></span><div class="row"><button class="btn primary" id="tmBtn" type="button" aria-pressed="false">Start</button><button class="btn" id="tmReset" type="button">Reset</button></div>' +
      '<p class="small muted">The timer keeps counting while you open the lesson. Minutes earn no XP.</p></div>' +
      '<ol class="plain checklist">' + items.map(function (it) {
        var id = 'si_' + it.k;
        return '<li class="' + (it.on ? 'on' : '') + (it.core ? ' core' : ' extra') + '"><input type="checkbox" id="' + id + '" data-k="' + it.k + '"' + (it.on ? ' checked' : '') + (it.manual ? '' : ' disabled') + '><label for="' + id + '"><span class="ct">' + esc(it.t) + (it.m ? ' <span class="chip">' + it.m + ' min</span>' : '') + '</span>' + (it.sub ? '<span class="small muted cs">' + esc(it.sub) + '</span>' : '') + '</label><a class="small" href="' + esc(it.href) + '">Open<span class="sr">: ' + esc(it.t) + '</span></a></li>';
      }).join('') + '</ol></div><p class="small ' + (isDone(d.day) ? 'up' : 'muted') + '" id="sessNote">' + (isDone(d.day) ? 'Day ' + d.day + ' is done.' : coreDone ? 'Core finished.' : 'Finishing the core (the first ' + core.length + ' items) marks Day ' + d.day + ' done.') + '</p></section>';
  }
  function checkCore(d) {
    if (!d || isDone(d.day)) return false;
    var core = sessItems(d).filter(function (i) { return i.core; });
    if (!core.length || !core.every(function (i) { return i.on; })) return false;
    var before = xpInfo(); markDone(d.day, true); var sb = syncBadges(); save();
    var x = xpInfo(), parts = ['+' + XP.day + ' XP', 'Day ' + d.day + ' core finished and marked done'];
    if (sb.fresh.length) parts.push(badgeMsg(sb.fresh)); if (x.level > before.level) parts.push('Level ' + x.level + ' reached');
    App.route(); celebrate(parts.join(' \u00B7 ')); return true;
  }
  function bindSession(el, d) {
    if (!d || !$('#tmBtn', el)) return;
    $$('.checklist input[data-k]', el).forEach(function (cb) {
      cb.onchange = function () {
        if (!store.sess || typeof store.sess !== 'object') store.sess = {};
        var s = store.sess[d.day] = store.sess[d.day] || {}, k = cb.getAttribute('data-k');
        if (cb.checked) s[k] = today(); else delete s[k];
        save(); cb.closest('li').classList.toggle('on', cb.checked); checkCore(d);
      };
    });
    var t = tmr(), out = $('#tmOut', el), btn = $('#tmBtn', el), len = sessLen();
    var paint = function () {
      var e = Math.floor(tElapsed(t)); out.textContent = Math.floor(e / 60) + ':' + String(e % 60).padStart(2, '0');
      btn.textContent = t.on ? 'Pause' : e ? 'Resume' : 'Start'; btn.setAttribute('aria-pressed', String(!!t.on));
      if (t.on && e >= len * 60 && t.said !== len) { t.said = len; save(); say(len + ' minutes done. A good place to stop or take a short break.'); }
    };
    btn.onclick = function () { if (t.on) { t.acc = tElapsed(t); t.on = 0; creditMins(t); } else t.on = Date.now(); save(); paint(); say(t.on ? 'Timer started.' : 'Timer paused.'); };
    $('#tmReset', el).onclick = function () { creditMins(t); t.acc = 0; t.on = 0; t.cr = 0; t.said = 0; save(); paint(); say('Timer reset.'); };
    paint();
    var iv = setInterval(function () { if (!out.isConnected) { clearInterval(iv); return; } paint(); if (t.on && Math.floor(tElapsed(t) / 60) > (+t.cr || 0)) { creditMins(t); save(); } }, 500);
    App.onLeave(function () { clearInterval(iv); if (t.on) { creditMins(t); save(); } });
    checkCore(d);
  }
  function questList(c, d) {
    var r = rw(), t = today(), wk = weekKey(t), p = store.progress || {}, ct = +(r.cards[t] || 0);
    var doneToday = Object.keys(p).some(function (k) { return p[k] && p[k].done && p[k].at === t; });
    var cw = d ? d.week : c.days.length ? c.days[c.days.length - 1].week : 1, wds = c.days.filter(function (x) { return x.week === cw; }), wdn = wds.filter(function (x) { return isDone(x.day); }).length;
    return [
      { id: 'core', g: 'Today', t: 'Finish the core of a lesson', on: doneToday, href: d ? '#/course/' + d.day : '#/course', sub: doneToday ? 'Done' : 'Reading, video part, 3 questions, 5 cards' },
      { id: 'cards', g: 'Today', t: 'Review 5 cards', on: ct >= 5, href: '#/review', sub: Math.min(ct, 5) + ' of 5' },
      { id: 'week', g: 'This week', t: 'Finish Week ' + cw, on: wds.length > 0 && wdn === wds.length, href: '#/course', sub: wdn + ' of ' + wds.length + ' days' },
      { id: 'review', g: 'This week', t: 'Write a journal review', on: !!r.reviews[wk], href: '#/progress', sub: r.reviews[wk] ? 'Done' : 'Three short questions about your week' }
    ];
  }
  function questsPanel(c, d) {
    return '<section class="panel quests" aria-labelledby="qstH"><div class="shead"><h2 id="qstH">' + icon('flag') + ' Quests</h2><a class="small" href="#/progress">Progress</a></div><ul class="plain qlist">' + questList(c, d).map(function (q) {
      return '<li class="' + (q.on ? 'on' : '') + '" data-quest="' + q.id + '"><span class="qmark" aria-hidden="true">' + (q.on ? icon('check') : '') + '</span><span class="qtx"><span class="label">' + esc(q.g) + '</span> <a href="' + q.href + '">' + esc(q.t) + '</a> <span class="small muted">' + esc(q.sub) + '</span><span class="sr">, ' + (q.on ? 'done' : 'not done yet') + '</span></span></li>';
    }).join('') + '</ul><p class="small muted">Quests are learning habits. Trades and profits never count.</p></section>';
  }
  function pathsPanel() {
    return '<section class="panel paths" aria-labelledby="pthH"><div class="shead"><h2 id="pthH">' + icon('guide') + ' Start here at 15</h2></div><ul class="plain plinks">' +
      [['your-path-at-15', 'Your path at 15', 'What makes sense at your age, step by step.'], ['aed-1000-plan', 'Your AED 1,000 plan', 'Starting small with about AED 1,000 (about $272).'], ['staying-safe', 'Staying safe', 'Scams, risky products and red flags to avoid.']]
        .map(function (x) { return '<li><a href="#/guide/' + x[0] + '">' + esc(x[1]) + '</a><span class="small muted">' + esc(x[2]) + '</span></li>'; }).join('') + '</ul></section>';
  }
  function afterPaint(f) {
    var go = function () { (window.requestAnimationFrame || setTimeout)(function () { setTimeout(f, 30); }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  /* Non-critical work (the Today preview needs js/visuals.js, about 118 KB with its CSS): start it after the page is idle,
     i.e. 2.5 s after the load event with no user input, or at once on the first scroll, tap, click or key press.
     This keeps Today's first load (everything requested before idle) under the 250 KB budget. */
  function afterIdle(f) {
    var done = false, evs = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'], t = null;
    var run = function () { if (done) return; done = true; if (t) clearTimeout(t); evs.forEach(function (e) { window.removeEventListener(e, run, true); }); afterPaint(f); };
    evs.forEach(function (e) { window.addEventListener(e, run, { capture: true, passive: true, once: true }); });
    var arm = function () { t = setTimeout(function () { (window.requestIdleCallback || setTimeout)(run, { timeout: 1500 }); }, 2500); };
    if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm, { once: true });
  }
  App.afterIdle = afterIdle;

  P.today = function (el) {
    var c = course(), sd = store.settings.startDate, n = courseDay(), total = c.days.length;
    var done = c.days.filter(function (d) { return isDone(d.day); }).length, sk = streak();
    var lesson = c.days.filter(function (d) { return d.day === n; })[0], behind = c.days.filter(function (d) { return d.day < n && !isDone(d.day); })[0];
    var nextDay = behind || (lesson && !isDone(lesson.day) ? lesson : null) || c.days.filter(function (d) { return !isDone(d.day) && d.day > Math.max(n, 0); })[0];
    var dstr = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var sub = esc(dstr) + (sd && total ? (n >= 1 && n <= total ? ' \u00B7 course day <span class="num">' + n + '</span> of <span class="num">' + total + '</span>' : n < 1 ? ' \u00B7 course starts ' + esc(sd) : ' \u00B7 course period over') : '');
    var hero;
    if (!sd) hero = '<section class="panel hero"><span class="label">Start here</span><h2>Set your start date</h2><p>The course gives one lesson per day, counted from your start date.</p>' +
      '<form id="sdForm" class="row"><label>Start date <input type="date" id="sdIn" value="' + today() + '" required></label><button class="btn primary" type="submit">Save start date</button><a class="btn" id="day1Btn" href="#/course/1">' + icon('play') + ' Open Day 1 now</a></form><p class="small muted">Saving makes today Day 1. You can change it later in <a href="#/settings">Settings</a>.</p></section>';
    else if (!total) hero = '<section class="panel hero">' + empty('Course lessons: ' + c.status) + '</section>';
    else {
      var why = behind ? 'Catch up first: the earliest lesson not marked done.' : lesson && !isDone(lesson.day) ? 'Today\u2019s lesson.' : lesson ? 'Today is done. Start the next lesson early or practise in the simulator.' : n > total ? 'The 60 days are over. Review any day from the course map.' : 'Your course starts on ' + sd + '.';
      var pv = nextDay && Array.isArray(nextDay.visuals) ? nextDay.visuals.filter(function (v) { return /^[a-z0-9-]{1,40}$/.test(v); })[0] : '';
      hero = '<section class="panel hero' + (nextDay ? ' wc' + wcol(nextDay.week) : '') + (pv ? ' has-prev' : '') + '"><div class="htext"><span class="label">Next step' + (nextDay && nextDay.week ? ' \u00B7 Week <span class="num">' + esc(nextDay.week) + '</span>' : '') + '</span>' + (nextDay ? '<h2>Day <span class="num">' + nextDay.day + '</span>: ' + esc(nextDay.title) + '</h2><p>' + esc(nextDay.goal || '') + '</p><p class="small muted">' + esc(why) + (nextDay.minutes ? ' About ' + nextDay.minutes + ' min.' : '') + '</p>' +
        '<div class="row"><a class="btn primary" id="nextBtn" href="#/course/' + nextDay.day + '">' + icon('play') + ' Open Day ' + nextDay.day + '</a><a class="btn" href="#/course">' + icon('course') + ' Course map</a></div>' :
        '<h2>All lessons done</h2><p>' + esc(why) + '</p><a class="btn primary" href="#/sim">' + icon('sim') + ' Open the simulator</a>') + '</div>' + (pv ? '<div class="hprev" aria-label="Preview: the first visual of Day ' + nextDay.day + '" role="group">' + visualSlots([pv]) + '</div>' : '') + '</section>';
    }
    var html = head('Today', sub) + '<div class="dash">' + hero +
      '<section class="panel kcard"><span class="label">Progress</span><div class="kline"><span class="kval num">' + done + ' <span class="kof">of ' + (total || 60) + '</span></span>' + ringSm(done, total || 60) + '</div><span class="small muted">days marked done</span></section>' +
      '<section class="panel kcard"><span class="label">Streak</span><span class="kval num">' + sk + ' <span class="kof">day' + (sk === 1 ? '' : 's') + '</span></span><span class="small muted">in a row with a lesson done</span></section>' +
      '<section class="panel kcard"><span class="label">Course day</span><span class="kval num">' + (sd && n >= 1 ? Math.min(n, total || n) : '\u2013') + ' <span class="kof">of ' + (total || 60) + '</span></span><span class="small muted">' + (sd ? 'counted from ' + esc(sd) : 'set a start date first') + '</span></section></div>' + (sd && total ? sessionPanel(nextDay) : '') + '<div class="cols2 fit">' + questsPanel(c, nextDay) + pathsPanel() + '</div>' + rewardsPanel();
    if (total) {
      var wk = (lesson || nextDay || c.days[c.days.length - 1]).week, wi = c.weeks.filter(function (w) { return w.n === wk; })[0] || {};
      html += '<section class="panel"><div class="shead"><h2>' + icon('course') + '<span>This week: Week <span class="num">' + esc(wk) + '</span>' + (wi.title ? ', ' + esc(wi.title) : '') + '</span></h2><a class="small" href="#/course">All weeks</a></div><div class="lcards">' +
        c.days.filter(function (d) { return d.week === wk; }).map(function (d) { return lessonCard(d, n); }).join('') + '</div></section>' +
        '<div class="cols2 fit"><section class="panel"><div class="shead"><h2>' + icon('today') + ' 60-day calendar</h2><span class="small muted">Select a day to open it</span></div>' + calendar(c, n) + '</section>' +
        '<div>' + icsPanel() + '<section class="panel"><div class="shead"><h2>' + icon('check') + ' Progress by week</h2></div>' + weekTiles(c, n) + '</section></div></div>';
    }
    html += '<section class="panel"><div class="shead"><h2>' + icon('guide') + ' Quick answers</h2></div><ul class="plain qlinks">' +
      [['guide/prop-firms', 'Prop firms: published pass and payout rates'], ['guide/the-plan', 'Your plan: the exact monthly rules'], ['guide/costs-and-venues', 'Costs and fees by venue'], ['guide/start-checklist', 'Start checklist before real money']]
        .map(function (x) { return '<li><a href="#/' + x[0] + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul></section>';
    html += '<section class="sec"><div class="shead"><h2>' + icon('map') + ' Site map</h2><a class="small" href="#/sitemap">Full site map</a></div>' + mapCards() + '</section>';
    el.innerHTML = html;
    if ($('#sdForm')) $('#sdForm').onsubmit = function (e) { e.preventDefault(); store.settings.startDate = $('#sdIn').value; save(); App.route(); };
    bindIcs(c);
    bindSession(el, nextDay);
    /* the hero preview needs js/visuals.js (about 118 KB with its CSS): load it after idle, not during the first load */
    afterIdle(function () { var hp = $('.hprev', el); if (hp && hp.isConnected) renderVisuals(hp, { day: nextDay ? nextDay.day : 1, preview: true }); });
  };

  /* P.rewards lives in js/learn.js (loaded on demand) */

  P.course = function (el, args) {
    var c = course();
    if (!c.days.length) { el.innerHTML = head('Course') + empty('Course lessons: ' + c.status); return; }
    var n = parseInt(args[0], 10), cur = courseDay();
    if (!n) {
      var weeks = c.weeks.length ? c.weeks : [{ n: 1, title: 'All lessons', summary: '' }], dAll = c.days.filter(function (d) { return isDone(d.day); }).length;
      el.innerHTML = head('Course', '<span class="num">' + c.days.length + '</span> lessons in <span class="num">' + weeks.length + '</span> weeks, about an hour each. Done: <span class="num">' + dAll + '</span> of <span class="num">' + c.days.length + '</span>.') +
        weekTiles(c, cur) + '<div class="weekmap">' + weeks.map(function (w) {
          var ds = c.days.filter(function (d) { return c.weeks.length ? d.week === w.n : true; }), dn = ds.filter(function (d) { return isDone(d.day); }).length;
          var isCur = ds.some(function (d) { return d.day === cur; });
          return '<section class="panel week wc' + wcol(w.n) + (isCur ? ' current' : '') + '" aria-labelledby="wk' + w.n + '"><div class="shead"><h2 id="wk' + w.n + '"><span class="wnum num">' + esc(w.n) + '</span>' + esc(w.title) + '</h2><span class="num small">' + dn + '/' + ds.length + '</span></div>' +
            '<span class="bar" role="progressbar" aria-label="Week ' + w.n + ' lessons done" aria-valuemin="0" aria-valuemax="' + ds.length + '" aria-valuenow="' + dn + '"><span style="width:' + (ds.length ? Math.round(dn / ds.length * 100) : 0) + '%"></span></span>' +
            (w.summary ? '<p class="small muted">' + esc(w.summary) + '</p>' : '') +
            '<div class="lcards">' + ds.map(function (d) { return lessonCard(d, cur); }).join('') + '</div>' + (c.weeks.length ? '<p class="small wquiz"><a href="#/boss/' + w.n + '">' + icon('check') + ' Week ' + esc(w.n) + ' quiz: 10 questions</a></p>' : '') + '</section>';
        }).join('') + '</div><p class="small"><a href="#/exam">' + icon('medal') + ' Final exam and certificate</a> · <a href="#/review">Review cards</a> · <a href="#/progress">Progress and mastery</a></p>';
      return;
    }
    var d = c.days.filter(function (x) { return x.day === n; })[0];
    if (!d) { el.innerHTML = head('Course') + empty('There is no Day ' + n + ' in this build.') + '<p><a href="#/course">Back to the course</a></p>'; return; }
    var idx = c.days.indexOf(d), prev = c.days[idx - 1], next = c.days[idx + 1], wk = c.weeks.filter(function (w) { return w.n === d.week; })[0] || {};
    var co = coreOf(d), lvl = xpInfo().level, hard = !!store.settings.hardQuiz && lvl >= 2, saved = store.quiz[n] || {};
    var qHTML = function (ix) {
      return ix.map(function (qi) {
        var q = d.quiz[qi] || {}, ord = (q.options || []).map(function (o, oi) { return oi; }); if (hard) ord = shuffled(ord, n * 100 + qi + 7);
        return '<fieldset class="quiz" data-q="' + qi + '"><legend>' + (qi + 1) + '. ' + esc(q.q) + '</legend>' + ord.map(function (oi) {
          return '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"' + (saved[qi] === oi ? ' checked' : '') + '> ' + esc(q.options[oi]) + '</label>';
        }).join('') + '<p class="fb" aria-live="polite"></p></fieldset>';
      }).join('');
    };
    var rep = reportHref('course'), hardChip = hard ? ' <span class="chip">Harder mode</span>' : '';
    var finish = '<section class="panel finish"><h3>Finish</h3><p class="small muted">Finishing the core is enough to mark the day done.</p><button class="btn ' + (isDone(n) ? '' : 'primary') + ' wide" id="doneBtn" type="button" aria-pressed="' + isDone(n) + '">' + icon('check') + (isDone(n) ? ' Done (undo)' : ' Mark day done') + '</button>' +
      (rep ? '<p class="small"><a href="' + esc(rep) + '" target="_blank" rel="noopener noreferrer">' + icon('flag') + ' Report a mistake on this page<span class="sr"> (opens in a new tab)</span></a></p>' : '') + '</section>';
    var prac = d.practice && d.practice.text ? '<section class="panel"><h3>' + icon(d.practice.type === 'sim' ? 'sim' : d.practice.type === 'journal' ? 'journal' : 'tools') + ' Practice <span class="chip">45 min</span></h3><p>' + esc(d.practice.text) + '</p>' +
      (d.practice.link && /^#\//.test(d.practice.link) ? '<a class="btn" href="' + esc(d.practice.link) + '">Open ' + esc(d.practice.type === 'sim' ? 'simulator' : d.practice.type === 'calc' ? 'tools' : d.practice.type === 'journal' ? 'journal' : 'practice') + '</a>' : '') + '</section>' : '';
    var teach = lvl >= 3 ? '<section class="panel teach"><h3>' + icon('journal') + ' Teach it back</h3><label for="teachIn">Explain today\u2019s main idea in two or three sentences, as if to a friend.</label><textarea id="teachIn" rows="4" maxlength="1200">' + esc((store.teach || {})[n] || '') + '</textarea><p class="small muted">Saved in this browser only. It earns no XP; explaining an idea helps you remember it.</p></section>' :
      '<section class="panel locked"><h3>' + icon('journal') + ' Teach it back</h3><p class="small muted">A box to explain the lesson in your own words. Unlocks at Level <span class="num">3</span> (you are Level <span class="num">' + lvl + '</span>).</p></section>';
    var srcs = d.sources && d.sources.length ? '<section class="panel small srcs"><h3>Sources</h3><ul>' + d.sources.map(function (x) { return '<li>' + safeHTML(x) + '</li>'; }).join('') + '</ul></section>' : '';
    var deepMin = Math.max(15, (+d.minutes || 60) - 30);
    var corePart = '<section class="part core" id="core" aria-labelledby="coreH"><div class="parthead"><h2 id="coreH">Core <span class="pmin">(about <span class="num">30</span> min)</span></h2><span class="small muted">Read the core, watch the core part of the video, answer <span class="num">' + co.quiz.length + '</span> questions.</span></div>' +
      '<div class="daygrid"><div class="dmain">' + visualSlots(d.visuals) + callouts(d.callouts) + (co.core ? '<section class="panel prose"><h3>' + icon('guide') + ' Read</h3>' + safeHTML(co.core) + '</section>' : empty('No reading for this day in this build.')) + '</div>' +
      '<aside class="dside" aria-label="Core video, quiz and finish">' + (co.video ? '<section class="panel"><h3>' + icon('library') + ' Watch</h3><div class="vstack">' + video(co.video, true) + '</div></section>' : '') +
      (co.quiz.length ? '<section class="panel"><h3>' + icon('check') + ' Quiz' + hardChip + '</h3>' + qHTML(co.quiz) + '</section>' : '') + finish + '</aside></div></section>';
    var hasDeep = co.deeper || co.others.length || co.rest.length || prac;
    var deepPart = '<section class="part deeper" id="deeper" aria-labelledby="deepH"><div class="parthead"><h2 id="deepH">Go deeper <span class="pmin">(about <span class="num">' + deepMin + '</span> min more)</span></h2><span class="small muted">For 45- and 60-minute sessions: practice, more reading, other videos and the rest of the quiz.</span></div>' +
      '<div class="daygrid"><div class="dmain">' + (co.deeper ? '<section class="panel prose"><h3>' + icon('guide') + ' Read more</h3>' + safeHTML(co.deeper) + '</section>' : hasDeep ? '' : '<p class="small muted">Nothing extra for this day.</p>') + teach + srcs + '</div>' +
      '<aside class="dside" aria-label="Practice, more videos and more questions">' + prac + (co.others.length ? '<section class="panel"><h3>' + icon('library') + ' More videos <span class="chip">60 min</span></h3><div class="vstack">' + co.others.map(function (v) { return video(v, true); }).join('') + '</div></section>' : '') +
      (co.rest.length ? '<section class="panel"><h3>' + icon('check') + ' More questions <span class="chip">60 min</span>' + hardChip + '</h3>' + qHTML(co.rest) + '</section>' : '') + '</aside></div></section>';
    el.innerHTML = '<div class="dayband wc' + wcol(d.week) + '"><span class="wlab">Week <span class="num">' + esc(d.week) + '</span>' + (wk.title ? ' \u00B7 ' + esc(wk.title) : '') + '</span><span class="wlab2 small num">Day ' + d.day + ' of ' + c.days.length + '</span></div><nav class="crumbs" aria-label="Breadcrumb"><a href="#/course">Course</a> / Week ' + esc(d.week) + (wk.title ? ': ' + esc(wk.title) : '') + ' / Day ' + d.day + '</nav>' +
      head('Day ' + d.day + ': ' + d.title, esc(d.goal || '') + (d.minutes ? ' \u00B7 about <span class="num">' + d.minutes + '</span> min in full' : '') + (isDone(n) ? ' \u00B7 <span class="chip up">' + icon('check') + ' Done</span>' : '')) +
      '<p class="small muted partnav"><a href="#core" data-jump="core">Core (about 30 min)</a> \u00B7 <a href="#deeper" data-jump="deeper">Go deeper</a> \u00B7 Your session: <span class="num">' + sessLen() + '</span> min</p>' + corePart + deepPart +
      '<nav class="pager" aria-label="Lessons">' + (prev ? '<a class="btn" href="#/course/' + prev.day + '">' + icon('left') + ' Day ' + prev.day + '</a>' : '<span></span>') + '<a class="btn" href="#/course">' + icon('course') + ' Course map</a>' + (next ? '<a class="btn" href="#/course/' + next.day + '">Day ' + next.day + ' ' + icon('right') + '</a>' : '<span></span>') + '</nav>';
    $$('a[data-jump]', el).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('data-jump')); if (t) { t.scrollIntoView({ block: 'start' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }; });
    var ti = $('#teachIn', el); if (ti) ti.oninput = function () { clearTimeout(ti.tm); ti.tm = setTimeout(function () { if (!store.teach || typeof store.teach !== 'object') store.teach = {}; store.teach[n] = ti.value.slice(0, 1200); save(); }, 400); };
    function feedback(fs) {
      var qi = +fs.getAttribute('data-q'), q = d.quiz[qi], ch = $('input:checked', fs), fb = $('.fb', fs);
      if (!ch) return; var a = +ch.value, ok = a === q.answer;
      fb.className = 'fb ' + (ok ? 'up' : 'down');
      fb.innerHTML = (ok ? '<strong>Correct.</strong> ' : '<strong>Not quite.</strong> The answer is: ' + esc(q.options[q.answer]) + '. ') + esc(q.explain || '');
    }
    $$('.quiz', el).forEach(function (fs) {
      feedback(fs);
      fs.addEventListener('change', function () { var qi = +fs.getAttribute('data-q'); store.quiz[n] = store.quiz[n] || {}; store.quiz[n][qi] = +$('input:checked', fs).value; logAnswer(n, qi, store.quiz[n][qi], d.quiz[qi]); save(); feedback(fs);
        var sv = store.quiz[n], r = rw();
        if (!r.aced[n] && d.quiz.every(function (q, i) { return sv[i] === q.answer; })) {
          var before = xpInfo(); r.aced[n] = today(); var sb = syncBadges(); save(); var x = xpInfo(), left = 10 - Object.keys(r.aced).length, parts = ['+' + XP.quiz + ' XP', 'Day ' + n + ' quiz all correct'];
          if (sb.fresh.length) parts.push(badgeMsg(sb.fresh)); else if (left > 0) parts.push(left + ' perfect quiz' + (left === 1 ? '' : 'zes') + ' to the 10-quiz badge');
          if (x.level > before.level) parts.push('Level ' + x.level + ' reached');
          celebrate(parts.join(' \u00B7 '));
        }
      });
    });
    $('#doneBtn').onclick = function () {
      var was = isDone(n), before = xpInfo(); markDone(n, !was); var sb = syncBadges(); save();
      if (was) { say('Day ' + n + ' marked not done.'); App.route(); return; }
      var x = xpInfo(), wb = sb.all.filter(function (b) { return b.id === 'week' + d.week; })[0], parts = ['+' + XP.day + ' XP', 'Day ' + n + ' done'];
      if (sb.fresh.length) parts.push(badgeMsg(sb.fresh)); else if (wb && !wb.on) { var left = wb.of - wb.have; parts.push(left + ' day' + (left === 1 ? '' : 's') + ' to the Week ' + d.week + ' badge'); }
      if (x.level > before.level) parts.push('Level ' + x.level + ' reached');
      App.route(); celebrate(parts.join(' \u00B7 '));
    };
    renderVisuals(el, { day: n });
  };

  function genericTable(arr) {
    if (!arr || !arr.length) return '';
    if (typeof arr[0] !== 'object') return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    var cols = Object.keys(arr[0]);
    return '<div class="tablewrap"><table class="dense"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      arr.map(function (r) { return '<tr>' + cols.map(function (c) { var v = r[c]; return '<td' + (typeof v === 'number' ? ' class="num r"' : '') + '>' + esc(v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  App.genericTable = genericTable;

  /* strategy pick: by_tier as a table, other fields as headed text (never raw JSON) */
  function prettyKey(k) { var m = { by_tier: 'By account size', why: 'Why', what_would_change_it: 'What would change it' }; if (m[k]) return m[k]; k = String(k).replace(/_/g, ' '); return k.charAt(0).toUpperCase() + k.slice(1); }
  function plainText(v) { if (v == null) return ''; if (Array.isArray(v)) return v.map(plainText).join('; '); if (typeof v === 'object') return Object.keys(v).map(function (k) { return prettyKey(k) + ': ' + plainText(v[k]); }).join('; '); return String(v); }
  function valueHTML(v) {
    if (Array.isArray(v)) return '<ul>' + v.map(function (x) { return '<li>' + esc(plainText(x)) + '</li>'; }).join('') + '</ul>';
    if (v && typeof v === 'object') return '<div class="tablewrap"><table class="dense kvt"><tbody>' + Object.keys(v).map(function (k) { return '<tr><th scope="row">' + esc(prettyKey(k)) + '</th><td>' + esc(plainText(v[k])) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    return '<p>' + esc(plainText(v)) + '</p>';
  }
  function pickHTML(pick) {
    if (!pick || typeof pick !== 'object') return '';
    var html = '<h3>Which one to run</h3>', bt = pick.by_tier;
    if (bt && typeof bt === 'object' && !Array.isArray(bt)) {
      var tiers = Object.keys(bt), split = tiers.every(function (k) { return typeof bt[k] === 'string' && /^\s*Pick:/.test(bt[k]); });
      html += '<div class="tablewrap"><table class="dense pick"><thead><tr><th scope="col">Account</th><th scope="col">Pick</th>' + (split ? '<th scope="col">Backup and notes</th>' : '') + '</tr></thead><tbody>' +
        tiers.map(function (k) {
          var s = plainText(bt[k]), a = s, b = '';
          if (split) { s = s.replace(/^\s*Pick:\s*/, ''); var i = s.search(/\sBackup:/); a = i >= 0 ? s.slice(0, i) : s; b = i >= 0 ? s.slice(i + 1).replace(/^Backup:\s*/, '') : ''; }
          var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
          return '<tr><th scope="row" class="num nowrap">' + esc(k) + '</th><td>' + esc(cap(a)) + '</td>' + (split ? '<td>' + esc(cap(b)) + '</td>' : '') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    Object.keys(pick).forEach(function (k) { if (k !== 'by_tier') html += '<h3>' + esc(prettyKey(k)) + '</h3>' + valueHTML(pick[k]); });
    return html;
  }
  App.pickHTML = pickHTML;

  P.guide = function (el, args) {
    var g = window.GUIDE || {}, secs = Array.isArray(g.sections) ? g.sections.slice() : [];
    var M = window.MARKET || {}, ST = window.STRATEGIES || {};
    secs.push({ id: 'strategies', title: 'Strategy results table', builtin: 'strategies' });
    secs.push({ id: 'market', title: 'Market snapshot table', builtin: 'market' });
    var id = args[0] || (secs[0] && secs[0].id), s = secs.filter(function (x) { return x.id === id; })[0] || secs[0];
    var narrow = window.matchMedia && matchMedia('(max-width: 960px)').matches;
    var nav = '<nav class="side" aria-label="Guide sections"><details class="sidenav"' + (narrow ? '' : ' open') + '><summary><span class="label">Section ' + (secs.indexOf(s) + 1) + ' of ' + secs.length + '</span> ' + esc(s.title) + '</summary><ol>' + secs.map(function (x) { return '<li><a href="#/guide/' + encodeURIComponent(x.id) + '"' + (x === s ? ' aria-current="page"' : '') + '>' + esc(x.title) + '</a></li>'; }).join('') + '</ol></details>' +
      (g.sections && g.sections.length ? '' : '<p class="small muted">Guide text: ' + esc(g.status || STUB) + '</p>') + '</nav>';
    var body;
    if (s.builtin === 'strategies') {
      var rows = Array.isArray(ST.rows) ? ST.rows : [];
      body = '<h2>Strategy results</h2>' + (ST.asof ? '<p class="small muted">As of ' + esc(ST.asof) + '. Each row says gross or net, backtest or live, period and costs.</p>' : '') +
        (rows.length ? '<div class="tablewrap"><table class="dense"><thead><tr><th scope="col">Strategy</th><th scope="col">Market</th><th scope="col">Period</th><th scope="col">Basis</th><th scope="col" class="r">CAGR</th><th scope="col" class="r">Sharpe</th><th scope="col" class="r">Worst drop</th><th scope="col">Verdict</th><th scope="col">Source</th></tr></thead><tbody>' +
          rows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.market) + '</td><td>' + esc(r.period) + '</td><td>' + esc(r.label) + '</td><td class="num r">' + esc(r.cagr) + '</td><td class="num r">' + esc(r.sharpe) + '</td><td class="num r">' + esc(r.maxdd) + '</td><td>' + esc(r.verdict) + '</td><td class="small">' + esc(r.source) + '</td></tr>'; }).join('') + '</tbody></table></div>' : empty('Strategy results: ' + (ST.status || STUB))) +
        pickHTML(ST.pick);
    } else if (s.builtin === 'market') {
      var snap = Array.isArray(M.snapshot) ? M.snapshot : [], map = Array.isArray(M.map) ? M.map : [];
      body = '<h2>Market map</h2>' + (M.asof ? '<p class="small muted">As of ' + esc(M.asof) + '.</p>' : '') +
        (snap.length || map.length ? (snap.length ? '<h3>Snapshot</h3>' + genericTable(snap) : '') + (map.length ? '<h3>Map</h3>' + genericTable(map) : '') + (M.notes ? '<div class="prose">' + safeHTML(M.notes) + '</div>' : '') : empty('Market map: ' + (M.status || STUB)));
    } else {
      body = '<h2>' + esc(s.title) + '</h2>' + visualSlots(s.visuals) + callouts(s.callouts) + '<div class="prose">' + safeHTML(s.html) + '</div>' + (s.sources && s.sources.length ? '<h3>Sources</h3><ul class="small">' + s.sources.map(function (x) { return '<li>' + safeHTML(x) + '</li>'; }).join('') + '</ul>' : '');
    }
    el.innerHTML = head('Guide', 'The plan explained step by step, strategy results and the market map. Every return says gross or net, backtest or live, period and costs.') + '<div class="split">' + nav + '<article class="panel reader">' + body + '</article></div>';
    renderVisuals(el, { section: s.id });
  };

  P.library = function (el, args) {
    var L = Array.isArray(window.LIBRARY) ? window.LIBRARY : [];
    if (!L.length) { el.innerHTML = head('Library') + empty('Library: ' + STUB); return; }
    var uniq = function (f) { var o = {}; L.forEach(function (x) { if (x[f]) o[x[f]] = (o[x[f]] || 0) + 1; }); return o; };
    var sel = function (id, label, o) { return '<label>' + label + ' <select id="' + id + '"><option value="">All</option>' + Object.keys(o).sort().map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></label>'; };
    var T = uniq('topic'), st = { topic: '', shown: 48 }, lastBtn = null;
    var TK = Object.keys(T).sort(function (a, b) { var oa = /^other$/i.test(a), ob = /^other$/i.test(b); return oa !== ob ? (oa ? 1 : -1) : T[b] - T[a] || a.localeCompare(b); });
    el.innerHTML = head('Library', '<span class="num">' + L.length + '</span> videos and talks from the research ledgers, each with a short summary in our own words. Tier A = regulator or peer-reviewed, B = practitioner or firm, C = interviews and vendor tests, D = social media.') +
      '<div class="panel filters" role="search"><label class="grow"><span class="lbl">' + icon('search') + ' Search the library</span><input type="search" id="lq" placeholder="Title, speaker or summary"></label>' +
      sel('ltier', 'Tier', uniq('tier')) + '<label>Length <select id="ll"><option value="">All</option><option value="a">Under 15 min</option><option value="b">15-45 min</option><option value="c">45-90 min</option><option value="d">Over 90 min</option><option value="u">Unknown</option></select></label>' +
      '<label>Read depth <select id="ld"><option value="">All</option><option value="full">Full transcript read</option><option value="partial">Partly read</option><option value="none">Not recorded</option></select></label>' + (Object.keys(uniq('verdict')).length ? sel('lv', 'Verdict', uniq('verdict')) : '') +
      '<label class="topicsel">Topic <select id="ltopic"><option value="">All (' + L.length + ')</option>' + TK.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + ' (' + T[t] + ')</option>'; }).join('') + '</select></label></div>' +
      '<div class="chips" role="group" aria-label="Topic"><button type="button" class="tchip" data-t="" aria-pressed="true">All <span class="num">' + L.length + '</span></button>' +
      TK.map(function (t) { return '<button type="button" class="tchip wc' + (TK.indexOf(t) % 9 + 1) + '" data-t="' + esc(t) + '" aria-pressed="false">' + esc(t) + ' <span class="num">' + T[t] + '</span></button>'; }).join('') + '</div>' +
      '<p id="lcount" class="small muted" aria-live="polite"></p><div id="lres"></div><dialog id="ldlg" class="drawer" aria-labelledby="ldT"></dialog>';
    function len(m) { return m == null ? 'u' : m < 15 ? 'a' : m < 45 ? 'b' : m <= 90 ? 'c' : 'd'; }
    function depth(x) { var d = String(x.readDepth || '').toLowerCase(); return d === 'full' ? 'full' : d === 'partial' ? 'partial' : 'none'; }
    function host(u) { var m = /^https?:\/\/(?:www\.)?([^\/?#]+)/i.exec(u || ''); return m ? m[1] : ''; }
    function card(x) {
      var id = ytId(x), seg = segment(x);
      var meta = ['Tier ' + (x.tier || 'unknown'), x.topic, depth(x) !== 'none' ? 'Read: ' + depth(x) : '', x.minutes ? x.minutes + ' min' : '', id ? '' : host(x.link)].filter(Boolean).join(' \u00B7 ');
      return '<li><button type="button" class="vcard" data-id="' + esc(x.id) + '">' + (id ? '<span class="lthumb yt"><img src="' + thumb(id) + '" alt="" loading="lazy" width="120" height="68"></span>' : '') +
        '<span class="lbody"><strong class="vt">' + esc(x.title) + '</strong><span class="small muted">' + esc(x.speaker || 'unknown') + '</span>' + (x.topic ? '<span class="topic wc' + (TK.indexOf(x.topic) % 9 + 1) + '">' + esc(x.topic) + '</span>' : '') + '<span class="lmeta">' + esc(meta) + '</span>' +
        '<span class="lfoot' + (seg ? ' num' : '') + '">' + esc(seg || (id ? 'Watch and read the summary' : 'Read the summary')) + ' \u203A</span></span></button></li>';
    }
    function open(x) {
      var dl = $('#ldlg'), seg = segment(x), link = /^https?:\/\//.test(x.link || '') ? x.link : '';
      dl.innerHTML = '<div class="dhead"><h2 id="ldT">' + esc(x.title) + '</h2><button type="button" class="btn icon" id="ldX" aria-label="Close">' + icon('close') + '</button></div>' +
        (ytId(x) ? video({ youtubeId: x.youtubeId, title: x.title, speaker: x.speaker, minutes: x.minutes, start: x.start, end: x.end }) : '') +
        '<dl class="kv small"><dt>Speaker</dt><dd>' + esc(x.speaker || 'unknown') + '</dd><dt>Topic</dt><dd>' + esc(x.topic) + '</dd><dt>Tier</dt><dd>' + esc(x.tier) + '</dd>' + (x.verdict ? '<dt>Verdict</dt><dd>' + esc(x.verdict) + '</dd>' : '') +
        '<dt>Length</dt><dd class="num">' + (x.minutes ? x.minutes + ' min' : 'unknown') + '</dd><dt>Read depth</dt><dd>' + esc({ full: 'Full transcript read', partial: 'Partly read', none: 'Not recorded' }[depth(x)]) + '</dd>' +
        '<dt>Part to watch</dt><dd class="num">' + esc(seg || 'unknown (no timestamps recorded)') + '</dd></dl><h3>Summary in our words</h3><p>' + esc(x.summary) + '</p>' +
        (link ? '<p><a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + icon('ext') + ' Open the original<span class="sr"> (opens in a new tab)</span></a></p>' : '');
      if (dl.showModal) { if (!dl.open) dl.showModal(); } else dl.setAttribute('open', '');
      history.replaceState(null, '', '#/library/' + encodeURIComponent(x.id));
      $('#ldX').onclick = function () { if (dl.close) dl.close(); else { dl.removeAttribute('open'); history.replaceState(null, '', '#/library'); } };
    }
    var dlg = $('#ldlg');
    dlg.addEventListener('close', function () { history.replaceState(null, '', '#/library'); if (lastBtn && lastBtn.isConnected) lastBtn.focus(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg && dlg.close) dlg.close(); });
    function run() {
      var q = $('#lq').value.trim().toLowerCase(), ti = $('#ltier').value, v = $('#lv') ? $('#lv').value : '', l = $('#ll').value, dp = $('#ld').value;
      var r = L.filter(function (x) {
        return (!st.topic || x.topic === st.topic) && (!ti || x.tier === ti) && (!v || x.verdict === v) && (!l || len(x.minutes) === l) && (!dp || depth(x) === dp) &&
          (!q || ((x.title || '') + ' ' + (x.speaker || '') + ' ' + (x.summary || '')).toLowerCase().indexOf(q) >= 0);
      });
      $('#lcount').textContent = r.length + ' of ' + L.length + ' items';
      $('#lres').innerHTML = r.length ? '<ul class="vgrid2">' + r.slice(0, st.shown).map(card).join('') + '</ul>' + (r.length > st.shown ? '<p class="center"><button type="button" class="btn" id="lmore">Show ' + Math.min(48, r.length - st.shown) + ' more</button></p>' : '') : empty('No items match these filters.');
      $$('.vcard', el).forEach(function (b) { b.onclick = function () { lastBtn = b; var x = L.filter(function (y) { return y.id === b.getAttribute('data-id'); })[0]; if (x) open(x); }; });
      if ($('#lmore')) $('#lmore').onclick = function () { st.shown += 48; run(); };
    }
    $$('#lq,#ltier,#lv,#ll,#ld').forEach(function (n) { n.addEventListener('input', function () { st.shown = 48; run(); }); });
    function setTopic(t) { st.topic = t; st.shown = 48; $$('.tchip', el).forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-t') === t)); }); $('#ltopic').value = t; run(); }
    $$('.tchip', el).forEach(function (b) { b.onclick = function () { setTopic(b.getAttribute('data-t')); }; });
    $('#ltopic').addEventListener('change', function () { setTopic($('#ltopic').value); });
    run();
    if (args[0]) { var x = L.filter(function (y) { return y.id === args[0]; })[0]; if (x) open(x); }
  };

  P.glossary = function (el, args) {
    var G = Array.isArray(window.GLOSSARY) ? window.GLOSSARY : [];
    el.innerHTML = head('Glossary', '<span class="num">' + G.length + '</span> terms used on this site.') + '<form class="panel filters" role="search" onsubmit="return false"><label class="grow"><span class="lbl">' + icon('search') + ' Search terms</span> <input type="search" id="gq"></label></form><p id="gcount" class="small muted" aria-live="polite"></p><dl id="gl" class="gloss panel"></dl>';
    function run() {
      var q = $('#gq').value.trim().toLowerCase(), r = G.filter(function (g) { return !q || (g.term + ' ' + g.meaning).toLowerCase().indexOf(q) >= 0; });
      $('#gcount').textContent = r.length + ' of ' + G.length + ' terms';
      $('#gl').innerHTML = r.length ? r.map(function (g) { return '<dt>' + esc(g.term) + '</dt><dd>' + esc(g.meaning) + '</dd>'; }).join('') : '<dt>No match</dt><dd>Try a shorter word.</dd>';
    }
    if (args[0]) $('#gq').value = args[0];
    $('#gq').addEventListener('input', run); run();
  };

  function sectionPage(el, args, opt) {
    var R = opt.data || {}, secs = Array.isArray(R.sections) ? R.sections : [];
    if (!secs.length) { el.innerHTML = head(opt.title, opt.sub) + empty(opt.emptyMsg); return; }
    var s = secs.filter(function (x) { return x.id === args[0]; })[0] || secs[0], narrow = window.matchMedia && matchMedia('(max-width: 960px)').matches;
    var nav = '<nav class="side" aria-label="' + esc(opt.title) + ' sections"><details class="sidenav"' + (narrow ? '' : ' open') + '><summary><span class="label">Section ' + (secs.indexOf(s) + 1) + ' of ' + secs.length + '</span> ' + esc(s.title) + '</summary><ol>' +
      secs.map(function (x) { return '<li><a href="#/' + opt.route + '/' + encodeURIComponent(x.id) + '"' + (x === s ? ' aria-current="page"' : '') + '>' + esc(x.title) + '</a></li>'; }).join('') + '</ol></details></nav>';
    el.innerHTML = head(opt.title, opt.sub) + '<div class="split">' + nav + '<article class="reader"><h2 class="atitle">' + esc(s.title) + '</h2>' + (s.visuals && s.visuals.length ? '<div class="visgrid">' + visualSlots(s.visuals) + '</div>' : '') + callouts(s.callouts) +
      '<section class="panel prose">' + safeHTML(s.html) + '</section>' + (s.sources && s.sources.length ? '<section class="panel small srcs"><h2>Sources</h2><ul>' + s.sources.map(function (x) { return '<li>' + safeHTML(x) + '</li>'; }).join('') + '</ul></section>' : '') + '</article></div>';
    renderVisuals(el, { section: s.id });
  }
  P.research = function (el, args) {
    sectionPage(el, args, { data: window.RESEARCH, route: 'research', title: 'Research', sub: 'Findings behind the course, with sources. Every return says gross or net, backtest or live, period and costs.', emptyMsg: 'Research pages will appear here. They come from content/research.js, built from the research files.' });
  };
  P['new'] = function (el) {
    var C = Array.isArray(window.CHANGELOG) ? window.CHANGELOG.slice() : [];
    C.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    el.innerHTML = head('What\u2019s new', 'Changes to this site, newest first.') + (C.length ? '<ol class="timeline">' + C.map(function (e) {
      return '<li class="panel"><time class="num" datetime="' + esc(e.date) + '">' + esc(e.date) + '</time><ul>' + (e.items || []).map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></li>';
    }).join('') + '</ol>' : empty('Changes will be listed here. They come from content/changelog.js.'));
  };
  P.sitemap = function (el) {
    var c = course(), g = window.GUIDE || {}, R = window.RESEARCH || {};
    var list = function (arr) { return arr.length ? '<ol class="plain links">' + arr.join('') + '</ol>' : '<p class="small muted">None in this build.</p>'; };
    el.innerHTML = head('Site map', 'Every page and section. Press <kbd>/</kbd> on any page to search.') + mapCards(2) +
      '<div class="cols3"><section class="panel"><h2>' + icon('course') + ' Course weeks</h2>' + list(c.weeks.map(function (w) { var f = c.days.filter(function (d) { return d.week === w.n; })[0]; return '<li><a href="#/course/' + (f ? f.day : '') + '">Week <span class="num">' + w.n + '</span>: ' + esc(w.title) + '</a></li>'; })) + '</section>' +
      '<section class="panel"><h2>' + icon('guide') + ' Guide sections</h2>' + list((g.sections || []).map(function (s) { return '<li><a href="#/guide/' + encodeURIComponent(s.id) + '">' + esc(s.title) + '</a></li>'; }).concat(['<li><a href="#/guide/strategies">Strategy results table</a></li>', '<li><a href="#/guide/market">Market snapshot table</a></li>'])) + '</section>' +
      '<section class="panel"><h2>' + icon('research') + ' Research</h2>' + list((R.sections || []).map(function (s) { return '<li><a href="#/research/' + encodeURIComponent(s.id) + '">' + esc(s.title) + '</a></li>'; })) + '</section></div>';
  };

  /* ---- tools ---- */
  P.tools = function (el) {
    var E = window.SimEngine, F = E.FEES, cap = store.settings.capital || 10000;
    var fopts = Object.keys(F).map(function (k) { return '<option value="' + k + '">' + esc(F[k].label) + '</option>'; }).join('');
    function inp(id, label, val, step) { return '<label>' + label + ' <input type="number" id="' + id + '" value="' + val + '" step="' + (step || 'any') + '" inputmode="decimal"></label>'; }
    el.innerHTML = head('Tools', 'Calculators. They show arithmetic, not advice. Fees are the listed per-side rates; exchange, regulatory and FX costs are not included.') +
      '<div class="grid2">' +
      '<section class="panel" id="t1"><h2>Position size</h2><div class="form">' + inp('ps_eq', 'Equity ($)', cap) + inp('ps_r', 'Risk per trade (% of equity)', 1, 0.1) + inp('ps_en', 'Entry price', 100) + inp('ps_st', 'Stop price', 95) + inp('ps_lot', 'Lot step (1 = whole shares)', 1) + '</div><div class="out" id="ps_out" aria-live="polite"></div></section>' +
      '<section class="panel" id="t2"><h2>Fee by venue</h2><div class="form"><label>Venue <select id="fe_v">' + fopts + '</select></label>' + inp('fe_q', 'Quantity (shares, coins or contracts)', 10) + inp('fe_p', 'Price', 500) +
      '<label>Order <select id="fe_l"><option value="taker">Taker (market, stop)</option><option value="maker">Maker (resting limit)</option></select></label>' + inp('fe_ct', 'Custom fee (% per side)', 0.1, 0.01) + '</div><div class="out" id="fe_out" aria-live="polite"></div></section>' +
      '<section class="panel" id="t3"><h2>Drawdown and recovery</h2><div class="form">' + inp('dd_v', 'Drop from peak (%)', 34) + '</div><div class="out" id="dd_out" aria-live="polite"></div></section>' +
      '<section class="panel" id="t4"><h2>Compounding</h2><div class="form">' + inp('cp_s', 'Start ($)', cap) + inp('cp_r', 'Yearly return (%)', 10, 0.5) + inp('cp_y', 'Years', 10, 1) + inp('cp_m', 'Added each month ($)', 0) + '</div><div class="out" id="cp_out" aria-live="polite"></div></section>' +
      '<section class="panel" id="t5"><h2>Risk of ruin</h2><div class="form">' + inp('rr_w', 'Win rate (%)', 45) + inp('rr_p', 'Average win / average loss', 1.5, 0.1) + inp('rr_r', 'Risk per trade (% of equity)', 2, 0.25) + inp('rr_d', 'Ruin = drop of (%)', 50) + inp('rr_n', 'Trades', 200, 10) + '</div><div class="out" id="rr_out" aria-live="polite"></div></section>' +
      '</div>';
    var v = function (id) { return parseFloat($('#' + id).value); };
    function calc() {
      var eq = v('ps_eq'), r = v('ps_r'), en = v('ps_en'), st = v('ps_st'), lot = v('ps_lot') || 1;
      var q = E.sizeByRisk(eq, r, en, st, lot, 1e9), q1 = E.sizeByRisk(eq, r, en, st, lot, 1);
      $('#ps_out').innerHTML = q > 0 ? '<table class="dense kvt"><tr><th scope="row">Quantity</th><td class="num r">' + num(q, lot < 1 ? 4 : 0) + '</td></tr><tr><th scope="row">Money at risk</th><td class="num r">' + money(q * Math.abs(en - st)) + '</td></tr><tr><th scope="row">Position value</th><td class="num r">' + money(q * en) + ' (' + pct(q * en / eq) + ' of equity)</td></tr><tr><th scope="row">Stop distance</th><td class="num r">' + pct(Math.abs(en - st) / en, 2) + '</td></tr>' +
        (q1 < q ? '<tr><th scope="row">Without leverage</th><td class="num r">' + num(q1, lot < 1 ? 4 : 0) + ' (capped at 100% of equity)</td></tr>' : '') + '</table>' : '<p class="muted">Enter equity, risk above 0 and a stop different from the entry.</p>';
      var fk = $('#fe_v').value, fee = Object.assign({}, F[fk]); if (fk === 'custom') { fee.taker = fee.maker = v('fe_ct') / 100; }
      var fq = v('fe_q'), fp = v('fe_p'), liq = $('#fe_l').value, one = E.feeFor(fee, fq, fp, liq);
      $('#fe_out').innerHTML = '<table class="dense kvt"><tr><th scope="row">Fee per side</th><td class="num r">' + money(one) + '</td></tr><tr><th scope="row">Round trip (in and out)</th><td class="num r">' + money(2 * one) + '</td></tr><tr><th scope="row">Round trip as % of trade value</th><td class="num r">' + pct(2 * one / (fq * fp), 3) + '</td></tr></table>' +
        '<table class="dense"><caption class="small muted">Same trade at each venue (' + liq + ')</caption><thead><tr><th scope="col">Venue</th><th scope="col" class="r">Per side</th></tr></thead><tbody>' + Object.keys(F).filter(function (k) { return k !== 'custom'; }).map(function (k) { return '<tr><td>' + esc(F[k].label) + '</td><td class="num r">' + money(E.feeFor(F[k], fq, fp, liq)) + '</td></tr>'; }).join('') + '</tbody></table>';
      var dd = v('dd_v');
      $('#dd_out').innerHTML = '<p>A drop of <strong class="num">' + num(dd, 1) + '%</strong> needs a gain of <strong class="num">' + (dd >= 100 ? 'infinite (account wiped out)' : num(E.recovery(dd), 1) + '%') + '</strong> to get back to the peak.</p><table class="dense"><thead><tr><th scope="col" class="r">Drop</th><th scope="col" class="r">Gain needed</th></tr></thead><tbody>' + [10, 20, 30, 40, 50, 75, 90].map(function (x) { return '<tr><td class="num r">\u2212' + x + '%</td><td class="num r">+' + num(E.recovery(x), 1) + '%</td></tr>'; }).join('') + '</tbody></table>';
      var c = E.compound(v('cp_s'), v('cp_r'), v('cp_y'), v('cp_m'));
      $('#cp_out').innerHTML = '<p>Ending balance <strong class="num">' + money(c.final, 0) + '</strong> from <span class="num">' + money(c.added, 0) + '</span> put in. Illustration with a steady return; real returns vary and can be negative.</p><div class="tablewrap short"><table class="dense"><thead><tr><th scope="col" class="r">Year</th><th scope="col" class="r">Balance</th><th scope="col" class="r">Put in</th></tr></thead><tbody>' + c.rows.map(function (r) { return '<tr><td class="num r">' + r.year + '</td><td class="num r">' + money(r.balance, 0) + '</td><td class="num r">' + money(r.added, 0) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var rr = E.riskOfRuin(v('rr_w'), v('rr_p'), v('rr_r'), v('rr_d'), Math.min(5000, v('rr_n') | 0), 4000, 42);
      $('#rr_out').innerHTML = '<table class="dense kvt"><tr><th scope="row">Chance of a ' + num(v('rr_d'), 0) + '% drop within ' + (v('rr_n') | 0) + ' trades</th><td class="num r">' + pct(rr.ruin, 1) + '</td></tr><tr><th scope="row">Median ending equity (start = 1)</th><td class="num r">' + num(rr.median, 2) + '</td></tr><tr><th scope="row">Expected result per trade</th><td class="num r ' + cls(rr.edgeR) + '">' + arrow(rr.edgeR) + num(rr.edgeR, 2) + ' R</td></tr></table><p class="small muted">Monte Carlo, 4,000 simulated sequences, fixed seed. Assumes every trade is independent with the same odds, which real trading does not guarantee.</p>';
    }
    $$('#main input, #main select').forEach(function (n) { n.addEventListener('input', calc); });
    calc();
  };

  /* ---- journal ---- */
  var JF = [['date', 'Date', 'date'], ['market', 'Market', 'text'], ['side', 'Side', 'select'], ['qty', 'Quantity', 'number'], ['entry', 'Entry', 'number'], ['exit', 'Exit', 'number'], ['stop', 'Stop', 'number'], ['fees', 'Fees ($)', 'number'], ['setup', 'Setup', 'text'], ['notes', 'Notes', 'textarea']];
  function jpnl(t) { var q = +t.qty, en = +t.entry, ex = +t.exit; if (!(q > 0) || !(en > 0) || !(ex > 0)) return null; return (ex - en) * q * (t.side === 'short' ? -1 : 1) - (+t.fees || 0); }
  function jR(t) { var p = jpnl(t), risk = Math.abs(+t.entry - +t.stop) * +t.qty; return p != null && +t.stop > 0 && risk > 0 ? p / risk : null; }
  function csvCell(v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c !== ''; }); });
  }
  App.parseCSV = parseCSV;
  P.journal = function (el, args) {
    var J = store.journal, editId = args[0] || null, cur = J.filter(function (t) { return t.id === editId; })[0] || { date: today(), side: 'long' };
    var form = JF.map(function (f) {
      var val = esc(cur[f[0]] == null ? '' : cur[f[0]]);
      if (f[2] === 'select') return '<label>' + f[1] + ' <select id="j_' + f[0] + '"><option value="long"' + (cur.side !== 'short' ? ' selected' : '') + '>Long</option><option value="short"' + (cur.side === 'short' ? ' selected' : '') + '>Short</option></select></label>';
      if (f[2] === 'textarea') return '<label class="wide">' + f[1] + ' <textarea id="j_' + f[0] + '" rows="2">' + val + '</textarea></label>';
      return '<label>' + f[1] + ' <input id="j_' + f[0] + '" type="' + f[2] + '"' + (f[2] === 'number' ? ' step="any" inputmode="decimal"' : '') + ' value="' + val + '"' + (f[0] === 'date' || f[0] === 'market' ? ' required' : '') + '></label>';
    }).join('');
    var tot = J.reduce(function (a, t) { var p = jpnl(t); return a + (p || 0); }, 0);
    el.innerHTML = head('Journal', 'Saved in this browser only. Export a CSV to keep a copy.') +
      '<div class="row jtools"><button class="btn" id="jexp" type="button">' + icon('download') + ' Export CSV (' + J.length + ' entr' + (J.length === 1 ? 'y' : 'ies') + ')</button><label class="btn">' + icon('upload') + ' Import CSV<input type="file" id="jimp" accept=".csv,text/csv" class="sr"></label></div>' +
      '<form id="jform" class="panel"><h2>' + (editId ? 'Edit entry' : 'Add entry') + '</h2><div class="form">' + form + '</div><div class="row"><button class="btn primary" type="submit">' + (editId ? 'Save changes' : 'Add entry') + '</button>' + (editId ? '<a class="btn" href="#/journal">Cancel</a>' : '') + '</div></form>' +
      '<section class="panel"><div class="row between"><h2>Entries <span class="muted small">' + J.length + ' \u00B7 net P&amp;L ' + signed(tot, smoney(tot)) + '</span></h2></div>' +
      (J.length ? '<div class="tablewrap"><table class="dense"><thead><tr><th scope="col">Date</th><th scope="col">Market</th><th scope="col">Side</th><th scope="col" class="r">Qty</th><th scope="col" class="r">Entry</th><th scope="col" class="r">Exit</th><th scope="col" class="r">P&amp;L</th><th scope="col" class="r">R</th><th scope="col">Setup</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' +
        J.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).map(function (t) {
          var p = jpnl(t), r = jR(t);
          return '<tr><td class="num">' + esc(t.date) + '</td><td>' + esc(t.market) + '</td><td>' + esc(t.side) + '</td><td class="num r">' + esc(t.qty) + '</td><td class="num r">' + esc(t.entry) + '</td><td class="num r">' + esc(t.exit) + '</td><td class="r">' + (p == null ? '<span class="muted">open</span>' : signed(p, smoney(p))) + '</td><td class="r">' + (r == null ? '' : signed(r, num(r, 2))) + '</td><td>' + esc(t.setup) + '</td>' +
            '<td class="nowrap"><a class="btn icon" href="#/journal/' + esc(t.id) + '" aria-label="Edit entry ' + esc(t.date + ' ' + t.market) + '">' + icon('edit') + '</a> <button class="btn icon" type="button" data-del="' + esc(t.id) + '" aria-label="Delete entry ' + esc(t.date + ' ' + t.market) + '">' + icon('trash') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' : empty('No entries yet. Add your first trade above, real or paper.')) + '</section>';
    $('#jform').onsubmit = function (e) {
      e.preventDefault();
      var t = { id: editId || ('j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)) };
      JF.forEach(function (f) { t[f[0]] = $('#j_' + f[0]).value; });
      if (editId) store.journal = J.map(function (x) { return x.id === editId ? t : x; }); else store.journal.push(t);
      var jx = !editId && !rw().jdays[today()], jm = 'Entry added.';
      if (jx) { rw().jdays[today()] = 1; var sj = syncBadges(); jm = 'Entry added. +' + XP.journal + ' XP \u00B7 first journal entry today' + (sj.fresh.length ? ' \u00B7 ' + badgeMsg(sj.fresh) : ''); }
      save(); say(editId ? 'Entry saved.' : jm, jx ? 'reward' : ''); location.hash = '#/journal'; if (!editId) App.route();
    };
    $$('[data-del]', el).forEach(function (b) { b.onclick = function () { if (!confirm('Delete this journal entry?')) return; store.journal = store.journal.filter(function (x) { return x.id !== b.getAttribute('data-del'); }); save(); say('Entry deleted.'); App.route(); }; });
    $('#jexp').onclick = function () {
      var cols = ['id'].concat(JF.map(function (f) { return f[0]; })).concat(['pnl', 'r']);
      var lines = [cols.join(',')].concat(store.journal.map(function (t) { var p = jpnl(t), r = jR(t); return cols.map(function (c) { return csvCell(c === 'pnl' ? (p == null ? '' : p.toFixed(2)) : c === 'r' ? (r == null ? '' : r.toFixed(2)) : t[c]); }).join(','); }));
      download('journal-' + today() + '.csv', lines.join('\n'), 'text/csv');
    };
    $('#jimp').onchange = function () {
      readFile(this, function (txt) {
        var rows = parseCSV(txt); if (rows.length < 2) return say('No rows found in that CSV.');
        var hd = rows[0].map(function (h) { return h.trim().toLowerCase(); }), added = 0, ids = {};
        store.journal.forEach(function (t) { ids[t.id] = 1; });
        rows.slice(1).forEach(function (r) {
          var t = {}; JF.forEach(function (f) { var k = hd.indexOf(f[0]); t[f[0]] = k >= 0 ? r[k] : ''; });
          var k = hd.indexOf('id'); t.id = k >= 0 && r[k] ? r[k] : 'j' + Date.now().toString(36) + added;
          if (t.side !== 'short') t.side = 'long';
          if (!ids[t.id]) { store.journal.push(t); ids[t.id] = 1; added++; }
        });
        save(); say(added + ' entries imported.'); App.route();
      });
    };
  };

  /* ---- settings ---- */
  P.settings = function (el) {
    var s = store.settings;
    el.innerHTML = head('Settings') +
      '<section class="panel"><h2>Theme</h2><fieldset class="row"><legend class="sr">Theme</legend>' + ['system', 'light', 'dark'].map(function (t) { return '<label class="opt"><input type="radio" name="theme" value="' + t + '"' + (s.theme === t ? ' checked' : '') + '> ' + (t === 'system' ? 'Match device' : t[0].toUpperCase() + t.slice(1)) + '</label>'; }).join('') + '</fieldset></section>' +
      '<section class="panel"><h2>Course start date</h2><form id="sform" class="row"><label>Start date <input type="date" id="s_sd" value="' + esc(s.startDate) + '"></label><button class="btn primary" type="submit">Save</button></form><p class="small muted">Day 1 is the start date. The Today page counts from it.</p></section>' +
      '<section class="panel"><h2>Daily session length</h2><fieldset class="row"><legend class="sr">Session length</legend>' + [30, 45, 60].map(function (m) { return '<label class="opt"><input type="radio" name="sess" value="' + m + '"' + (sessLen() === m ? ' checked' : '') + '> <span class="num">' + m + '</span> min</label>'; }).join('') + '</fieldset>' +
      '<p class="small muted">30 min: the core reading, the core part of the video, 3 core quiz questions and 5 review cards. 45 min adds the practice task. 60 min adds the deeper reading, the other videos and the rest of the quiz. Finishing the core marks the day done. The calendar file uses this length.</p></section>' +
      icsPanel() +
      '<section class="panel"><h2>Rewards options</h2><div class="stack"><label class="opt"><input type="checkbox" id="s_sound"' + (s.sound ? ' checked' : '') + '> Sound when a day is done or a badge is earned (off by default)</label>' +
      '<label class="opt"><input type="checkbox" id="s_hard"' + (s.hardQuiz ? ' checked' : '') + (xpInfo().level < 2 ? ' disabled' : '') + '> Harder quiz mode: answer options in a shuffled order' + (xpInfo().level < 2 ? ' (unlocks at Level 2)' : '') + '</label></div><p class="small muted">Animations follow your device’s reduced-motion setting.</p></section>' +
      '<section class="panel"><h2>Capital tier</h2><label>Default equity for the simulator and tools <select id="s_cap">' + [2000, 10000, 50000].map(function (c) { return '<option value="' + c + '"' + (+s.capital === c ? ' selected' : '') + '>' + money(c, 0) + '</option>'; }).join('') + '</select></label></section>' +
      '<section class="panel"><h2>Install as an app</h2><p>When the site is served over https, you can install it and use it offline after the first visit. Chrome or Edge on a computer: the install icon at the right of the address bar, or menu, then Install. Android Chrome: menu, then Add to Home screen. iPhone Safari: Share, then Add to Home Screen. Opened from your own disk (file://), it runs without installing.</p></section>' +
      '<section class="panel"><h2>Your data</h2><p>Progress, quiz answers, journal and settings live in this browser (localStorage). Nothing is sent anywhere.</p><div class="row">' +
      '<button class="btn" id="s_exp" type="button">' + icon('download') + ' Export all (JSON)</button><label class="btn">' + icon('upload') + ' Import JSON<input type="file" id="s_imp" accept=".json,application/json" class="sr"></label>' +
      '<button class="btn danger" id="s_reset" type="button">' + icon('trash') + ' Reset everything</button></div></section>';
    $$('input[name=theme]', el).forEach(function (r) { r.onchange = function () { s.theme = r.value; save(); applyTheme(); }; });
    $('#sform').onsubmit = function (e) { e.preventDefault(); s.startDate = $('#s_sd').value; save(); say('Start date saved.'); };
    bindIcs(course());
    $$('input[name=sess]', el).forEach(function (r) { r.onchange = function () { s.session = +r.value; save(); say('Session length: ' + r.value + ' minutes.'); }; });
    $('#s_sound').onchange = function () { s.sound = this.checked; save(); say(this.checked ? 'Sound on.' : 'Sound off.'); };
    $('#s_hard').onchange = function () { s.hardQuiz = this.checked; save(); say(this.checked ? 'Harder quiz mode on.' : 'Harder quiz mode off.'); };
    $('#s_cap').onchange = function () { s.capital = +this.value; save(); say('Capital tier saved.'); };
    $('#s_exp').onclick = function () { download('trading-academy-' + today() + '.json', JSON.stringify(store, null, 1), 'application/json'); };
    $('#s_imp').onchange = function () {
      readFile(this, function (txt) {
        try { var d = JSON.parse(txt); if (!d || typeof d !== 'object' || !d.settings) throw new Error('bad'); var def = defaults(); for (var k in def) store[k] = d[k] != null ? d[k] : def[k]; store.settings = Object.assign(def.settings, d.settings); save(); applyTheme(); say('Data imported.'); App.route(); }
        catch (e) { say('That file is not a valid export from this site.'); }
      });
    };
    $('#s_reset').onclick = function () { if (!confirm('Delete all progress, quiz answers, journal entries and settings in this browser?')) return; var d = defaults(); for (var k in d) store[k] = d[k]; save(); applyTheme(); say('Everything reset.'); App.route(); };
  };

  P.about = function (el) {
    var M = Array.isArray(window.DATA_MANIFEST) ? window.DATA_MANIFEST : [];
    el.innerHTML = head('About') + '<section class="panel prose"><h2>Education only</h2><p>This site teaches how markets, costs and risk work. It is not investment advice and makes no buy or sell calls. Nothing here is a recommendation to trade any product.</p>' +
      '<p>Every return on the site is labelled gross or net, backtest or live, with its period and costs. Backtests and paper trades are not live results; real fills, costs and your own behaviour will differ. Losses can exceed what a backtest shows.</p>' +
      '<p>Simulator results are paper trades on historical bars. Market orders fill at the next bar\'s open plus the slippage you set; limits and stops fill at their price or at the open if the price gaps past them.</p></section>' +
      '<section class="panel"><h2>Data sources and licences</h2>' + (M.length ? '<div class="tablewrap"><table class="dense"><thead><tr><th scope="col">Dataset</th><th scope="col">Period</th><th scope="col">Source</th><th scope="col">Licence</th></tr></thead><tbody>' + M.map(function (m) { return '<tr><td>' + esc(m.label) + '</td><td class="num">' + esc(m.start) + ' to ' + esc(m.end) + '</td><td>' + esc(m.source) + '</td><td>' + esc(m.license) + '</td></tr>'; }).join('') + '<tr><td>Plan replay (monthly)</td><td class="num">2011-08 to 2025-12</td><td>Own backtest (quant/report/report.md), net of modelled costs</td><td>Own work</td></tr></tbody></table></div>' : empty('No datasets in this build.')) +
      (M.some(function (m) { return /binance/i.test(m.source || ''); }) ? '<p><strong>Credit:</strong> Bitcoin and Ether price data from Binance Vision (<a href="https://data.binance.vision/" target="_blank" rel="noopener noreferrer">data.binance.vision</a>), used under the <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a> licence: attribution, non-commercial use only, share-alike. Changes made: candles converted to the simulator file format, prices and volumes rounded, duplicate and empty rows removed.</p>' : '') +
      '<p class="small muted">Videos play from youtube-nocookie.com only after you click a thumbnail; thumbnails load from i.ytimg.com. Video summaries are short notes in our own words; no transcripts are published.</p></section>' +
      '<section class="panel prose"><h2>Privacy</h2><p>No accounts, no tracking, no cookies set by this site. Your progress and journal stay in this browser until you export or reset them.</p></section>';
  };

  /* ---- report a mistake (only when content/config.js sets an https issues URL) ---- */
  function issuesUrl() { var u = (window.SITE_CONFIG || {}).issuesUrl; return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u.replace(/\/+$/, '') : ''; }
  function reportHref(name) {
    var u = issuesUrl(); if (!u) return '';
    return u + '/new?title=' + encodeURIComponent('Trading Academy: mistake on ' + (PAGES[name] ? PAGES[name].t : name) + ' (' + location.hash + ')') + '&body=' + encodeURIComponent('Page: ' + location.hash + '\n\nWhat is wrong, and a source that shows it:\n');
  }
  function updateReport(name) {
    var s = $('#report'); if (!s) return; var h = reportHref(name);
    s.hidden = !h; s.innerHTML = h ? '<a href="' + esc(h) + '" target="_blank" rel="noopener noreferrer">' + icon('flag') + ' Report a mistake<span class="sr"> (opens in a new tab)</span></a>' : '';
  }

  /* ---- router ---- */
  var cleanups = [];
  App.onLeave = function (f) { cleanups.push(f); };
  var ALLW = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (w) { return 'course_w' + w; });
  var NEEDS = { rewards: ['course_index'], journal: ['course_index'], today: ['course_index'], course: ['course_index'], guide: ['guide', 'market', 'strategies'], library: ['library'], glossary: ['glossary'], research: ['research'], 'new': ['changelog'], sitemap: ['course_index', 'guide', 'research'], settings: ['course_index'], review: ['course_index', 'glossary'], progress: ['course_index'].concat(ALLW), exam: ['course_index'].concat(ALLW), boss: ['course_index'] };
  /* simulator code loads only when a page needs it, in order */
  var SCRIPTS = { sim: ['js/engine.js', 'js/chart.js', 'js/sim.js'], tools: ['js/engine.js'], review: ['js/learn.js'], rewards: ['js/learn.js'], progress: ['js/learn.js'], boss: ['js/learn.js'], exam: ['js/learn.js'] };
  function loadSeq(list, cb) { var i = 0; (function nx(err) { if (err) return cb([err.message]); if (i >= list.length) return cb(null); App.loadScript(list[i++], nx); })(); }
  App.loadSeq = loadSeq;
  function loadFor(name, args, cb) {
    loadSeq(SCRIPTS[name] || [], function (e1) {
      if (e1) return cb(e1);
      App.need(NEEDS[name] || [], function (errs) {
        if (errs) return cb(errs);
        var n = parseInt(args[0], 10);
        if (name === 'boss') return App.need(n >= 1 && n <= 9 && !window.COURSE ? ['course_w' + n] : [], cb);
        if (name === 'today') { var c = course(), last = c.days.length ? c.days[c.days.length - 1].day : 1, nx = pickNext(c, courseDay()); n = nx ? nx.day : Math.max(1, Math.min(courseDay() || 1, last)); }
        else if (name !== 'course' || !n) return cb(null);
        var w = weekOfDay(n);
        App.need(w != null && !window.COURSE ? ['course_w' + w] : [], cb);
      });
    });
  }
  function groupOf(r) { for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].items.indexOf(r) >= 0) return GROUPS[i]; return GROUPS[0]; }
  function setNav(name) {
    $$('#nav a').forEach(function (a) { if (a.getAttribute('data-r') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var g = groupOf(name), sn = $('#subnav');
    $$('#tabbar a').forEach(function (a) { if (a.getAttribute('data-g') === g.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (sn) { sn.hidden = g.items.length < 2; sn.innerHTML = g.items.length < 2 ? '' : g.items.map(function (r) { return '<a href="#/' + r + '" data-r="' + r + '"' + (r === name ? ' aria-current="page"' : '') + '>' + esc(PAGES[r].t) + '</a>'; }).join(''); }
  }
  var first = true, seq = 0;
  App.route = function () {
    var parts = location.hash.replace(/^#\/?/, '').split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }), name = parts[0] || 'today', args = parts.slice(1);
    if (!PAGES[name]) name = 'today';
    while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* ignore */ } }
    App.onTheme = null;
    var main = $('#main'), my = ++seq, focus = !first, done = false, T = PAGES[name].t;
    first = false;
    setNav(name); updateReport(name);
    document.title = T + ' \u00B7 Trading Academy';
    loadFor(name, args, function (errs) {
      done = true;
      if (my !== seq) return;
      main.removeAttribute('aria-busy');
      if (errs || !P[name]) main.innerHTML = head(T) + empty('This page failed to load: ' + (errs ? errs.join('; ') : 'page code missing') + '. Keep the js and content folders next to index.html.');
      else {
        try { P[name](main, args); } catch (err) { main.innerHTML = head(T) + empty('This page failed to load: ' + err.message); if (window.console) console.error(err); }
      }
      if (focus) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    });
    if (!done) { main.setAttribute('aria-busy', 'true'); main.innerHTML = head(T) + '<div class="empty loading" role="status">Loading\u2026</div>'; }
  };

  /* tables that scroll (sideways on phones, or a short table) get a tab stop, role region and a name, so keyboard users
     can scroll them (axe scrollable-region-focusable). Re-checked after any change in #main and on resize. */
  var scrQueued = false;
  function markScrollers() {
    scrQueued = false;
    var used = {};
    $$('.tablewrap').forEach(function (w) {
      var sc = w.scrollWidth > w.clientWidth + 1 || w.scrollHeight > w.clientHeight + 1, had = w.hasAttribute('data-scr');
      if (!sc) { if (had) { ['tabindex', 'role', 'aria-label', 'data-scr'].forEach(function (k) { w.removeAttribute(k); }); } return; }
      if (had) { used[w.getAttribute('aria-label')] = 1; return; }
      var box = w.closest('section, figure, details, .panel'), hd = box && box.querySelector('caption, h2, h3, summary');
      var base = ((hd && hd.textContent) || 'Table').replace(/\s+/g, ' ').trim().slice(0, 70) + ' (table, scrolls)', lab = base, k = 2;
      while (used[lab]) lab = base + ' ' + k++;
      used[lab] = 1;
      w.setAttribute('tabindex', '0'); w.setAttribute('role', 'region'); w.setAttribute('aria-label', lab); w.setAttribute('data-scr', '');
    });
  }
  function queueScrollers() { if (!scrQueued) { scrQueued = true; (window.requestAnimationFrame || setTimeout)(markScrollers); } }
  App.markScrollers = markScrollers;

  /* ---- helper hook: js/helper.js and css/helper.css load on first use ---- */
  App.loadCSS = function (href) { if ($('link[data-lazy="' + href + '"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.setAttribute('data-lazy', href); document.head.appendChild(l); };
  function helperCtx() {
    var parts = location.hash.replace(/^#\/?/, '').split('/'), name = parts[0] || 'today', day = null;
    if (name === 'course' || name === 'boss') day = name === 'course' ? parseInt(parts[1], 10) || null : null;
    else if (name === 'today') { var nx = pickNext(course(), courseDay()); day = nx ? nx.day : null; }
    return { route: location.hash.replace(/^#\/?/, '') || 'today', page: name, day: day, settings: store.settings, progress: store.progress, lastQuizAnswers: (Array.isArray(store.lastQuiz) ? store.lastQuiz : []).slice(-10) };
  }
  App.helperCtx = helperCtx;
  App.openHelper = function () {
    App.loadScript('js/helper.js', function (err) {
      if (err || !window.Helper || typeof window.Helper.open !== 'function') { say('Helper not available yet. The course, guide and glossary have the same answers.'); return; }
      App.loadCSS('css/helper.css');
      try { window.Helper.open(helperCtx()); } catch (e) { say('Helper not available yet.'); if (window.console) console.error(e); }
    });
  };
  App.lib = { esc: esc, icon: icon, head: head, empty: empty, course: course, isDone: isDone, markDone: markDone, today: today, dayDiff: dayDiff, weekKey: weekKey, rw: rw, xpInfo: xpInfo, syncBadges: syncBadges, badgeMsg: badgeMsg, medal: medal, wcol: wcol, celebrate: celebrate,
    safeHTML: safeHTML, fillKeys: fillKeys, streakInfo: streakInfo, bestStreak: bestStreak, shuffled: shuffled, logAnswer: logAnswer, questList: questList, questsPanel: questsPanel, pickNext: pickNext, courseDay: courseDay, sessLen: sessLen, XP: XP, LEVEL_XP: LEVEL_XP, num: num, xpBar: xpBar, levelRing: levelRing, REWARD_NOTE: REWARD_NOTE };

  function boot() {
    $('#nav').innerHTML = GROUPS.map(function (g) {
      return '<div class="ngroup">' + (g.items.length > 1 ? '<p class="nlabel">' + esc(g.label) + '</p>' : '') + g.items.map(function (r) { return '<a href="#/' + r + '" data-r="' + r + '">' + icon(PAGES[r].i) + '<span>' + esc(PAGES[r].t) + '</span></a>'; }).join('') + '</div>';
    }).join('');
    $('#tabbar').innerHTML = GROUPS.map(function (g) { return '<a href="#/' + g.home + '" data-g="' + g.id + '">' + icon(g.icon) + '<span>' + esc(g.label) + '</span></a>'; }).join('');
    var qi = $('#search .qicon'); if (qi) qi.innerHTML = icon('search');
    var hb = $('#helpBtn'); if (hb) hb.onclick = App.openHelper;
    document.addEventListener('keydown', function (e) {
      if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tg = t && t.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (t && t.isContentEditable)) return;
      e.preventDefault(); App.openHelper();
    });
    $('#themeBtn').onclick = function () { store.settings.theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
    if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', applyTheme); }
    applyTheme();
    /* offline cache: only on http(s), never on file:// */
    if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache is optional */ }); });
    window.addEventListener('hashchange', App.route);
    if (window.MutationObserver) new MutationObserver(queueScrollers).observe($('#main'), { childList: true, subtree: true });
    window.addEventListener('resize', queueScrollers);
    document.addEventListener('toggle', queueScrollers, true);
    App.route();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
