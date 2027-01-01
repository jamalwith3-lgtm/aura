/* Simulator page: bar-by-bar paper trading on historical data, plus Plan mode (monthly plan replay). */
(function () {
  'use strict';
  var App = window.App, E = window.SimEngine, $ = App.$, $$ = App.$$, esc = App.esc, icon = App.icon, F = App.fmt;

  App.pages.sim = function (el, args) {
    var mode = args[0] === 'plan' ? 'plan' : 'bars';
    el.innerHTML = App.head('Simulator', 'Paper trading on historical bars. Results are simulated, net of the fees and slippage you choose; not live results.') +
      '<div class="tabs" role="tablist"><a role="tab" href="#/sim" aria-selected="' + (mode === 'bars') + '">Bar replay</a><a role="tab" href="#/sim/plan" aria-selected="' + (mode === 'plan') + '">Plan mode</a></div><div id="simBody"></div>';
    if (mode === 'plan') planMode($('#simBody')); else barMode($('#simBody'));
  };

  /* ---- browser storage helpers: session in localStorage, user CSV in IndexedDB (localStorage fallback) ---- */
  var SKEY = 'academy.sim.session.v1', CKEY = 'academy.sim.csv.meta.v1', CDATA = 'academy.sim.csv.data.v1';
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* storage blocked */ } }
  function idb(cb) {
    try {
      var r = window.indexedDB.open('academy-sim', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { cb(r.result); }; r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function idbPut(k, v, done) { idb(function (db) { if (!db) return done(false); try { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = function () { done(true); }; tx.onerror = function () { done(false); }; } catch (e) { done(false); } }); }
  function idbGet(k, done) { idb(function (db) { if (!db) return done(null); try { var rq = db.transaction('kv').objectStore('kv').get(k); rq.onsuccess = function () { done(rq.result || null); }; rq.onerror = function () { done(null); }; } catch (e) { done(null); } }); }
  function idbDel(k) { idb(function (db) { if (db) try { db.transaction('kv', 'readwrite').objectStore('kv').delete(k); } catch (e) { /* ignore */ } }); }

  function barMode(root) {
    var INST = E.INSTRUMENTS, CH = window.Charts, P = CH.fmtP;
    var M = (Array.isArray(window.DATA_MANIFEST) ? window.DATA_MANIFEST : []).slice();
    var st = App.store.settings.sim = App.store.settings.sim || {};
    var meta = null; try { meta = JSON.parse(lsGet(CKEY) || 'null'); } catch (e) { meta = null; }
    function userEntry(mt) { return { key: 'USER_CSV', user: true, label: 'Your CSV: ' + mt.name, freq: mt.freq, start: mt.start, end: mt.end, source: 'your own file, ' + mt.format, license: 'your data; it stays in this browser', lot: 0.0001, ppy: mt.ppy || 252 }; }
    if (meta) M.push(userEntry(meta));
    var S = { m: null, d: null, i: 0, base: 0, acct: null, timer: null, inst: 'units', scale: null, ov: null };
    var fopts = Object.keys(E.FEES).filter(function (k) { return !E.FEES[k].legacy; }).map(function (k) { return '<option value="' + k + '">' + esc(E.FEES[k].label) + '</option>'; }).join('');
    var iopts = Object.keys(INST).map(function (k) { return '<option value="' + k + '">' + esc(INST[k].label) + '</option>'; }).join('');
    function aopts() { return M.map(function (m) { return '<option value="' + esc(m.key) + '">' + esc(m.label) + '</option>'; }).join(''); }
    root.innerHTML = '<div class="sim">' +
      '<section class="panel sim-chartp" aria-label="Chart and replay">' +
      '<div class="row between sim-ctl"><div class="row tight" role="group" aria-label="Replay controls">' +
      '<button class="btn" id="sPlay" type="button" aria-label="Play (Space)">' + icon('play') + '<span>Play</span></button><button class="btn" id="sStep" type="button" aria-label="Step one bar (Right arrow)">' + icon('step') + '<span>Step</span></button>' +
      '<label class="sim-speed">Speed <select id="sSpeed"><option value="1000">1 bar/s</option><option value="500">2 bars/s</option><option value="200">5 bars/s</option><option value="100">10 bars/s</option></select></label></div>' +
      '<div class="row tight" role="group" aria-label="Chart view"><button class="btn icon" id="zOut" type="button" aria-label="Zoom out (minus)">' + icon('minus') + '</button><button class="btn icon" id="zIn" type="button" aria-label="Zoom in (plus)">' + icon('plus') + '</button><button class="btn icon" id="pL" type="button" aria-label="Pan left (older bars)">' + icon('left') + '</button><button class="btn icon" id="pR" type="button" aria-label="Pan right (newer bars)">' + icon('right') + '</button><button class="btn icon" id="zR" type="button" aria-label="Reset view">' + icon('reset') + '</button></div></div>' +
      '<fieldset class="row tight small sim-ovl"><legend class="sr-only">Chart overlays</legend>' +
      '<label class="opt"><input type="checkbox" id="vMa50"> MA 50 (solid)</label><label class="opt"><input type="checkbox" id="vMa200"> MA 200 (dashed)</label>' +
      '<label class="opt"><input type="checkbox" id="vR12"> 12-month return shading</label><label class="opt"><input type="checkbox" id="vVol"> Volume</label></fieldset>' +
      '<p class="legend num small sim-legend" id="sLegend"></p>' +
      '<canvas id="cv" class="chart sim-cv" role="img" aria-label="Candlestick chart with volume. Use the buttons or keys to zoom and pan."></canvas>' +
      '<p class="small muted sim-keys">Keys: B buy, S sell, X close, Space play or pause, Right arrow step, + and - zoom. Drag to pan; wheel or pinch to zoom. Market orders fill at the next bar\'s open. Shading: green tint when the close is above its level 12 months earlier, red tint when below.</p></section>' +
      '<details class="panel sim-set" id="sSet"><summary><span class="sim-set-t">Session settings and data</span> <span class="small muted" id="sSum"></span></summary>' +
      '<div class="form tight">' +
      '<label>Dataset <select id="sAsset">' + aopts() + '</select></label>' +
      '<label>Instrument <select id="sInst">' + iopts + '</select></label>' +
      '<label>Starting equity <select id="sEq">' + [2000, 10000, 50000].map(function (c) { return '<option value="' + c + '">' + F.money(c, 0) + '</option>'; }).join('') + '</select></label>' +
      '<label>Fees <select id="sFee">' + fopts + '</select></label>' +
      '<label id="sCustWrap">Custom taker / maker (% per side) <span class="row tight"><input id="sCt" type="number" step="0.01" value="0.10" aria-label="Custom taker fee percent"><input id="sCm" type="number" step="0.01" value="0.10" aria-label="Custom maker fee percent"></span></label>' +
      '<label>Slippage (bp) <input id="sSlip" type="number" step="0.5" min="0" value="2"></label>' +
      '<label class="opt"><input type="checkbox" id="sRand"> Random start</label><label class="opt"><input type="checkbox" id="sHide"> Hide dates</label>' +
      '<button class="btn primary" id="sNew" type="button">' + icon('shuffle') + ' New session</button></div>' +
      '<p class="small muted" id="sInfo"></p><p class="small" id="sInstNote"></p><p class="small muted" id="sFeeNote"></p>' +
      '<h3>Your own data (CSV)</h3><p class="small">Columns: date or timestamp, open, high, low, close, volume. Yahoo Finance, Binance kline and TradingView exports are detected. <strong>Your data stays in your browser:</strong> the file is read on this device and kept in this browser\'s storage; nothing is uploaded.</p>' +
      '<div class="row tight"><label class="btn sim-filebtn">' + icon('upload') + '<span>Choose CSV file</span><input type="file" id="sCsv" accept=".csv,.txt,text/csv" class="sim-file"></label><button class="btn" id="sCsvDel" type="button">' + icon('trash') + '<span>Remove my CSV</span></button></div>' +
      '<p class="small" id="sCsvMsg" role="status"></p></details>' +
      '<aside class="panel sim-ticket" id="oTicket" aria-labelledby="oTitle"><h2 id="oTitle">Order ticket</h2><div class="form one">' +
      '<fieldset class="row tight sim-side"><legend>Side</legend><label class="opt sim-seg buy"><input type="radio" name="oSide" value="buy" checked> Buy</label><label class="opt sim-seg sell"><input type="radio" name="oSide" value="sell"> Sell</label></fieldset>' +
      '<label>Type <select id="oType"><option value="market">Market (next open)</option><option value="limit">Limit</option><option value="stop">Stop</option></select></label>' +
      '<label id="oPriceWrap">Order price <input id="oPrice" type="number" step="any" inputmode="decimal"></label>' +
      '<label>Stop-loss price <input id="oSl" type="number" step="any" inputmode="decimal" aria-describedby="oSlHint"></label>' +
      '<div class="row tight sim-slsug"><button class="btn" id="oSlSug" type="button">Suggest a stop</button><span class="small muted" id="oSlHint">2 x the average bar range (ATR 14) from the entry</span></div>' +
      '<label>Take-profit price <input id="oTp" type="number" step="any" inputmode="decimal"></label>' +
      '<fieldset class="row tight"><legend>Size by</legend><label class="opt"><input type="radio" name="oSz" value="risk" checked> % of equity at risk</label><label class="opt"><input type="radio" name="oSz" value="qty"> <span id="oQtyKind">Quantity</span></label></fieldset>' +
      '<label id="oRiskWrap">Risk (% of equity) <input id="oRisk" type="number" step="0.25" min="0" value="1"></label>' +
      '<label id="oQtyWrap"><span id="oQtyLab">Quantity</span> <input id="oQty" type="number" step="any" min="0" value="1"></label>' +
      '<label>Max exposure <select id="oLev"><option value="1">1x equity</option><option value="2">2x equity</option><option value="5">5x equity</option><option value="30">30x equity</option></select></label></div>' +
      '<div id="oPrev" class="sim-prev" aria-live="polite"></div>' +
      '<div class="row tight"><button class="btn primary sim-send" id="bSend" type="button">Place buy order</button><button class="btn" id="bClose" type="button">Close (X)</button></div>' +
      '<p class="small" id="oMsg" role="status"></p></aside>' +
      '<section class="panel sim-pos"><h2>Positions and orders</h2><div id="pos"></div><h3>Pending orders</h3><div id="ords"></div></section>' +
      '<section class="panel sim-acct"><h2>Account</h2><div id="acct"></div></section>' +
      '<section class="panel sim-eq"><h2>Equity</h2><canvas id="eqcv" class="chart short" role="img" aria-label="Equity curve"></canvas></section>' +
      '<section class="panel sim-log"><h2>Trade log</h2><div id="tlog"></div></section>' +
      '<div class="sim-bar" role="group" aria-label="Quick actions"><button class="btn" id="qPlay" type="button" aria-label="Play">' + icon('play') + '<span>Play</span></button><button class="btn" id="qStep" type="button" aria-label="Step one bar">' + icon('step') + '<span>Step</span></button>' +
      '<button class="btn buy" id="qBuy" type="button">Buy</button><button class="btn sell" id="qSell" type="button">Sell</button><button class="btn" id="qClose" type="button">Close</button><a class="btn" href="#oTicket" id="qTicket">Ticket</a></div>' +
      '</div>';

    var chart = CH.Candle($('#cv'), { onHover: legend, baseIndex: function () { return S.base; } });
    var eqc = CH.Line($('#eqcv'), { empty: 'Equity appears after the first bar you step.', fmt: function (v) { return F.money(v, 0); } });
    App.onTheme = function () { chart.draw(); eqc.draw(); };
    var phone = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
    $('#sSet').open = !phone && st.setOpen === true; // closed by default so the chart comes first; desktop remembers the choice
    $('#sSet').addEventListener('toggle', function () { if (!phone) { st.setOpen = $('#sSet').open; App.save(); } });

    // restore settings
    if (st.key && M.some(function (m) { return m.key === st.key; })) $('#sAsset').value = st.key;
    if (st.inst && INST[st.inst]) $('#sInst').value = st.inst;
    $('#sEq').value = String(st.eq || App.store.settings.capital || 10000);
    if (st.fee && E.FEES[st.fee] && !E.FEES[st.fee].legacy) $('#sFee').value = st.fee;
    if (st.slip != null) $('#sSlip').value = st.slip;
    if (st.ct != null) $('#sCt').value = st.ct; if (st.cm != null) $('#sCm').value = st.cm;
    $('#sSpeed').value = String(st.speed || 500);
    $('#sRand').checked = !!st.rand; $('#sHide').checked = !!st.hide;
    $('#vMa50').checked = st.ma50 !== false; $('#vMa200').checked = st.ma200 !== false; $('#vR12').checked = !!st.r12; $('#vVol').checked = st.vol !== false;

    function feeObj() { var k = $('#sFee').value, f = Object.assign({}, E.FEES[k]); if (k === 'custom') { f.taker = (+$('#sCt').value || 0) / 100; f.maker = (+$('#sCm').value || 0) / 100; } return f; }
    function persist() {
      st.key = $('#sAsset').value; st.inst = $('#sInst').value; st.eq = +$('#sEq').value; st.fee = $('#sFee').value; st.slip = +$('#sSlip').value;
      st.ct = +$('#sCt').value; st.cm = +$('#sCm').value; st.rand = $('#sRand').checked; st.hide = $('#sHide').checked; st.speed = +$('#sSpeed').value;
      st.ma50 = $('#vMa50').checked; st.ma200 = $('#vMa200').checked; st.r12 = $('#vR12').checked; st.vol = $('#vVol').checked; App.save();
    }
    function inst() { return INST[S.inst] || INST.units; }
    function mult() { return inst().mult || 1; }
    function lotUnits() { return inst().contracts ? mult() : ((S.m && S.m.lot) || 1); }
    function qdp() { return inst().contracts ? 0 : lotUnits() < 1 ? 4 : 0; }
    function qtyText(units) { return inst().contracts ? F.num(units / mult(), 0) + (Math.abs(units / mult()) === 1 ? ' contract' : ' contracts') : F.num(units, qdp()); }
    function rt(p) { return p > 0 ? E.roundTick(p, inst().tick) : p; }
    function bar(i) { var d = S.d; return { i: i, t: d.t[i], o: d.o[i], h: d.h[i], l: d.l[i], c: d.c[i] }; }
    function hide() { return $('#sHide').checked; }
    function when(i) { return hide() ? 'bar ' + (i - S.base) : CH.ymd(S.d.t[i]); }
    function vfmt(v) { return !(v > 0) ? '0' : v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : v.toFixed(v < 10 ? 2 : 0); }
    function fee$(x) { return x > 0 && x < 1 ? '$' + x.toFixed(3) : F.money(x); }
    function side() { var r = $('input[name=oSide]:checked'); return r ? r.value : 'buy'; }
    function legend(i) {
      if (!S.d) return; if (i == null) i = S.i; var d = S.d, b = bar(i), ch = i > 0 ? b.c / d.c[i - 1] - 1 : 0, ov = S.ov;
      var s = esc(when(i)) + '  O ' + P(b.o) + '  H ' + P(b.h) + '  L ' + P(b.l) + '  C ' + P(b.c) + '  V ' + vfmt(d.v ? d.v[i] : 0) + '  ' + F.signed(ch, F.spct(ch, 2));
      if (ov) {
        if ($('#vMa50').checked && ov.ma50[i] != null) s += '  MA50 ' + P(ov.ma50[i]);
        if ($('#vMa200').checked && ov.ma200[i] != null) s += '  MA200 ' + P(ov.ma200[i]);
        if (ov.r12[i] != null) s += '  12-month ' + F.signed(ov.r12[i], F.spct(ov.r12[i], 1));
      }
      $('#sLegend').innerHTML = s;
    }
    function overlays() {
      if (!S.ov) return;
      chart.setOverlays({ ma: [$('#vMa50').checked ? { vals: S.ov.ma50, color: '--accent', label: 'MA50' } : null, $('#vMa200').checked ? { vals: S.ov.ma200, color: '--text', dash: true, label: 'MA200' } : null].filter(Boolean),
        trend: $('#vR12').checked ? S.ov.r12 : null, vol: $('#vVol').checked });
    }
    function custVis() { $('#sCustWrap').hidden = $('#sFee').value !== 'custom'; var f = E.FEES[$('#sFee').value]; $('#sFeeNote').textContent = f && f.note ? 'Fee note: ' + f.note : ''; }
    function summary() { $('#sSum').textContent = S.m ? '(' + S.m.label + (S.inst !== 'units' ? ', as ' + S.inst : '') + ', ' + F.money(S.acct ? S.acct.start : +$('#sEq').value, 0) + ')' : ''; }
    function info() {
      var m = S.m, t = inst(), n = $('#sInstNote');
      $('#sInfo').textContent = m.label + ' \u00B7 ' + (hide() ? 'dates hidden' : (m.start || CH.ymd(S.d.t[0])) + ' to ' + (m.end || CH.ymd(S.d.t[S.d.t.length - 1]))) + ' \u00B7 source: ' + m.source + ' (' + m.license + ').';
      S.mapNote = S.inst === 'units' ? '' : S.scale ? 'Prices: ' + m.label + ' x ' + S.scale.k.toFixed(2) + ' to approximate ' + t.index.name + ' points (see Session settings).' : 'Prices: ' + m.label + ' as they are (see Session settings).';
      if (S.inst === 'units') n.textContent = '';
      else if (S.scale) n.textContent = S.inst + ' uses ' + m.label + ' prices x ' + S.scale.k.toFixed(2) + ' (' + t.index.name + ' ' + F.num(t.index.level, 2) + ' / dataset close ' + P(S.scale.close) + ' on ' + t.index.date + ', FRED close per quant/notes/K1.md). This is an approximation: ETF fees and dividends make the ratio drift over time. ' + t.spec + '. Sized in whole contracts.';
      else n.textContent = S.inst + ' uses ' + m.label + ' prices as they are (' + (t.index ? 'no index scaling for this dataset' : 'spot price; futures basis and roll are not modelled') + '). ' + t.spec + '. Sized in whole contracts.';
      summary();
    }
    function loadData(m, cb) {
      if (m.user) {
        idbGet('csv', function (o) {
          if (!o) { try { o = JSON.parse(lsGet(CDATA) || 'null'); } catch (e) { o = null; } }
          cb(o && o.d ? null : 'missing', o && o.d);
        });
        return;
      }
      App.loadScript(m.file, function (err) { cb(err, window.DATA && window.DATA[m.key]); });
    }
    function sessKey() { return S.m.key + '|' + S.inst; }
    function saveNow() {
      if (!S.acct || !S.m) return;
      lsSet(SKEY, E.packSession({ key: sessKey(), inst: S.inst, i: S.i, base: S.base, acct: S.acct, saved: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC' }));
    }
    var saveT = 0;
    function saveSoon() { if (saveT) return; saveT = setTimeout(function () { saveT = 0; saveNow(); }, 700); }

    function start(fresh) {
      stop(); persist(); custVis();
      var key = $('#sAsset').value, m = M.filter(function (x) { return x.key === key; })[0];
      if (!m) { $('#sInfo').textContent = 'No dataset in this build. Load your own CSV file below to start.'; $('#sSet').open = true; return; }
      S.m = m; S.inst = INST[$('#sInst').value] ? $('#sInst').value : 'units';
      $('#sInfo').textContent = 'Loading ' + m.label + ' ...';
      loadData(m, function (err, d) {
        if (err || !d || !d.t || d.t.length < 60) { $('#sInfo').textContent = m.user ? 'Your saved CSV could not be read from this browser. Load the file again.' : 'Could not load ' + m.file + '. Check that the file exists next to index.html.'; return; }
        var t = inst(); S.scale = null;
        if (t.index && t.data && t.data.indexOf(m.key) >= 0) { var sc = E.indexScale(d, t.index); if (sc) { S.scale = sc; d = E.scaleData(d, sc.k); } }
        S.d = d; S.ov = { ma50: E.sma(d.c, 50), ma200: E.sma(d.c, 200), r12: E.ret12m(d.t, d.c) };
        var n = d.t.length, warm = Math.min(150, Math.floor(n / 3));
        var sv = fresh ? null : E.unpackSession(lsGet(SKEY), sessKey(), n), msg = '';
        if (sv) { S.base = sv.base; S.i = sv.i; S.acct = sv.acct; msg = 'Restored your saved session' + (sv.saved ? ' from ' + sv.saved : '') + ' at bar ' + (S.i - S.base) + '. Use New session to start over.'; }
        else {
          S.base = $('#sRand').checked ? warm + Math.floor(Math.random() * Math.max(1, n - warm - 260)) : warm; S.i = S.base;
          S.acct = E.newAccount(+$('#sEq').value, { fee: feeObj(), slipBp: Math.max(0, +$('#sSlip').value || 0), lot: lotUnits(), ppy: m.ppy || 252, mult: mult() });
        }
        chart.setData(d); chart.hideDates(hide()); chart.setEnd(S.i + 1); overlays();
        info(); $('#oMsg').textContent = msg; $('#oMsg').className = 'small'; qtyLabels(); render(); saveNow();
      });
    }
    function newSession() {
      var a = S.acct;
      if (a && (a.trades.length || a.qty || a.orders.length) && window.confirm && !window.confirm('Start a new session? This discards the saved session, its trades and its positions.')) return;
      lsDel(SKEY); start(true);
    }
    function step() {
      if (!S.d) return false;
      if (S.i + 1 >= S.d.t.length) { stop(); App.say('End of data reached.'); return false; }
      S.i++; var ev = E.step(S.acct, bar(S.i));
      ev.forEach(function (e) { if (e.type !== 'fill') App.say(e.type + ' hit at ' + P(e.price)); });
      chart.setEnd(S.i + 1); render(); saveSoon(); return true;
    }
    function playLabel(on) {
      ['#sPlay', '#qPlay'].forEach(function (id) { var b = $(id); if (!b) return; b.innerHTML = icon(on ? 'pause' : 'play') + '<span>' + (on ? 'Pause' : 'Play') + '</span>'; });
      $('#sPlay').setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' (Space)'); $('#qPlay').setAttribute('aria-label', on ? 'Pause' : 'Play');
    }
    function play() { if (S.timer) return stop(); if (!S.d) return; S.timer = setInterval(function () { if (!step()) stop(); }, +$('#sSpeed').value); playLabel(true); }
    function stop() { if (S.timer) clearInterval(S.timer); S.timer = null; if ($('#sPlay')) playLabel(false); }

    function ticket(sd) {
      var a = S.acct; if (!a || !S.d) return null;
      sd = sd || side();
      var t = inst(), mu = mult(), type = $('#oType').value, px = rt(+$('#oPrice').value), sl = rt(+$('#oSl').value) || null, tp = rt(+$('#oTp').value) || null, last = S.d.c[S.i];
      var entry = type === 'market' ? last : px, eq = E.equityAt(a, last), lot = lotUnits(), lev = +$('#oLev').value, qty;
      var one = E.contractInfo(t, entry > 0 ? entry : last, eq);
      var base = { one: one, eq: eq, entry: entry };
      if (type !== 'market' && !(px > 0)) return Object.assign(base, { error: 'Enter an order price for a ' + type + ' order.' });
      if (sl) { if (sd === 'buy' && sl >= entry) return Object.assign(base, { error: 'For a buy, the stop-loss must be below the entry price.' }); if (sd === 'sell' && sl <= entry) return Object.assign(base, { error: 'For a sell, the stop-loss must be above the entry price.' }); }
      if (tp) { if (sd === 'buy' && tp <= entry) return Object.assign(base, { error: 'For a buy, the take-profit must be above the entry price.' }); if (sd === 'sell' && tp >= entry) return Object.assign(base, { error: 'For a sell, the take-profit must be below the entry price.' }); }
      if ($('input[name=oSz]:checked').value === 'risk') {
        if (!sl) return Object.assign(base, { error: 'Sizing by risk needs a stop-loss price. Press \u201cSuggest a stop\u201d, type a price, or size by quantity.' });
        qty = E.sizeByRisk(eq, +$('#oRisk').value, entry, sl, lot, lev);
        if (!(qty > 0)) {
          var oneRisk = lot * Math.abs(entry - sl), budget = eq * (+$('#oRisk').value || 0) / 100;
          return Object.assign(base, { error: oneRisk > budget ? 'Size rounds to zero: one ' + (t.contracts ? 'contract' : 'lot') + ' loses ' + F.money(oneRisk) + ' at this stop, more than your risk budget of ' + F.money(budget) + '. Move the stop closer or skip the trade.' :
            'Size rounds to zero: one ' + (t.contracts ? 'contract' : 'lot') + ' is ' + F.money(lot * entry, 0) + ' notional, more than the ' + lev + 'x max exposure allows (' + F.money(eq * lev, 0) + ').' });
        }
      } else qty = E.roundLot((+$('#oQty').value || 0) * (t.contracts ? mu : 1), lot);
      if (!(qty > 0)) return Object.assign(base, { error: 'Size rounds to zero. Enter a larger quantity.' });
      var liq = type === 'limit' ? 'maker' : 'taker', exitSide = sd === 'buy' ? 'sell' : 'buy';
      var fee = E.feeBreakdown(a.opts.fee, qty / mu, entry * mu, liq, sd), fx = E.feeBreakdown(a.opts.fee, qty / mu, (tp || sl || entry) * mu, 'taker', exitSide);
      return Object.assign(base, { side: sd, type: type, price: px, sl: sl, tp: tp, qty: qty, risk: sl ? qty * Math.abs(entry - sl) : null, notional: qty * entry, lev: eq > 0 ? qty * entry / eq : null, fee: fee, feeExit: fx, reward: tp ? qty * Math.abs(tp - entry) : null });
    }
    function partsText(parts) { return parts.map(function (p) { return esc(p.label) + ' ' + fee$(p.amt); }).join(' + '); }
    function qtyLabels() { var c = inst().contracts; $('#oQtyKind').textContent = c ? 'Contracts' : 'Quantity'; $('#oQtyLab').textContent = c ? 'Contracts (whole)' : 'Quantity (' + (lotUnits() < 1 ? 'fractional allowed' : 'whole units') + ')'; $('#oQty').step = c || lotUnits() >= 1 ? '1' : 'any'; }
    function preview() {
      if (!S.acct) return; var t = ticket(null), sd = side(), it = inst();
      $('#oPriceWrap').hidden = $('#oType').value === 'market';
      var risk = $('input[name=oSz]:checked').value === 'risk'; $('#oRiskWrap').hidden = !risk; $('#oQtyWrap').hidden = risk;
      $('#bSend').textContent = 'Place ' + sd + ' order (' + sd[0].toUpperCase() + ')'; $('#bSend').className = 'btn sim-send ' + (sd === 'buy' ? 'buy' : 'sell');
      var warn = '';
      if (it.contracts && t && t.one) warn = (S.mapNote ? '<p class="small muted">' + esc(S.mapNote) + '</p>' : '') + '<p class="small ' + (t.one.tooBig ? 'warn' : 'muted') + '">One ' + esc(S.inst) + ' contract = ' + F.money(t.one.notional, 0) + ' notional = ' + F.num(t.one.lev, 1) + 'x your ' + F.money(t.eq, 0) + ' account.' + (t.one.tooBig ? ' <strong>Warning: one contract is larger than your whole account.</strong> A 1-point move is ' + F.money(mult(), 2) + '.' : '') + '</p>';
      if (!t) { $('#oPrev').innerHTML = ''; return; }
      if (t.error) { $('#oPrev').innerHTML = warn + '<p class="small muted">' + esc(t.error) + '</p>'; return; }
      $('#oPrev').innerHTML = warn + '<table class="dense kvt sim-kv"><tr><th scope="row">Size</th><td class="num r">' + qtyText(t.qty) + '</td></tr>' +
        '<tr><th scope="row">Notional</th><td class="num r">' + F.money(t.notional, 0) + ' (' + F.num(t.lev, 2) + 'x equity)</td></tr>' +
        '<tr><th scope="row">Risk to stop</th><td class="num r">' + (t.risk != null ? F.money(t.risk) + ' (' + F.pct(t.risk / t.eq, 2) + ')' : 'no stop set') + '</td></tr>' +
        (t.reward != null ? '<tr><th scope="row">Gain at target</th><td class="num r">' + F.money(t.reward) + (t.risk ? ' (' + F.num(t.reward / t.risk, 2) + ' R)' : '') + '</td></tr>' : '') +
        '<tr><th scope="row">Fee, this side</th><td class="num r">' + fee$(t.fee.total) + '</td></tr>' +
        '<tr><th scope="row">Fee, exit side (est.)</th><td class="num r">' + fee$(t.feeExit.total) + '</td></tr></table>' +
        '<p class="small muted">' + partsText(t.fee.parts) + (t.feeExit.parts.length > t.fee.parts.length ? '. Exit adds: ' + partsText(t.feeExit.parts.slice(t.fee.parts.length)) : '') + '.</p>';
    }
    function send(sd) {
      if (!S.acct) return; sd = sd || side(); var t = ticket(sd), msg = $('#oMsg');
      if (!t || t.error) { msg.textContent = t ? t.error : ''; msg.className = 'small down'; return; }
      var r = E.placeOrder(S.acct, { side: sd, type: t.type, qty: t.qty, price: t.price, sl: t.sl, tp: t.tp, bar: S.i });
      msg.className = 'small'; msg.textContent = r.ok ? (sd === 'buy' ? 'Buy ' : 'Sell ') + t.type + ' order for ' + qtyText(t.qty) + ' queued. ' + (t.type === 'market' ? 'It fills at the next bar\'s open: press Step (Right arrow) or Play.' : 'It is checked from the next bar: press Step (Right arrow) or Play.') : r.error;
      render(); saveSoon();
    }
    function closePos() {
      var a = S.acct; if (!a) return;
      if (a.qty === 0) { $('#oMsg').textContent = 'No open position to close.'; return; }
      if (a.orders.some(function (o) { return o.reason === 'close'; })) { $('#oMsg').textContent = 'A close order is already queued.'; return; }
      E.placeOrder(a, { side: a.qty > 0 ? 'sell' : 'buy', type: 'market', qty: Math.abs(a.qty), bar: S.i, reason: 'close' });
      $('#oMsg').textContent = 'Close order queued. It fills at the next bar\'s open: press Step (Right arrow) or Play.'; render(); saveSoon();
    }
    /* when a trade closes, its net P&L shows beside the ticket buttons (the trade log can be far down on a phone) */
    var seenAcct = null, seenTrades = 0;
    function tradeNote(a) {
      if (seenAcct !== a) { seenAcct = a; seenTrades = a.trades.length; return; }
      if (a.trades.length <= seenTrades) { seenTrades = a.trades.length; return; }
      var lt = a.trades[a.trades.length - 1], m = $('#oMsg'); seenTrades = a.trades.length;
      if (!lt || !m) return;
      m.className = 'small'; m.textContent = 'Trade closed' + (lt.reason && lt.reason !== 'close' ? ' (' + lt.reason + ')' : '') + ': net P&L ' + F.smoney(lt.pnl) + (lt.R != null && isFinite(lt.R) ? ', ' + F.num(lt.R, 2) + ' R' : '') + '. Details are in the Trade log.';
    }

    function render() {
      var a = S.acct; if (!a) return; var last = S.d.c[S.i], eq = E.equityAt(a, last), u = E.unrealized(a, last);
      legend(null);
      var lines = [];
      if (a.qty !== 0) { lines.push({ price: a.avg, label: 'entry', color: '--accent' }); if (a.sl) lines.push({ price: a.sl, label: 'stop-loss', color: '--down', dash: true }); if (a.tp) lines.push({ price: a.tp, label: 'take-profit', color: '--up', dash: true }); }
      a.orders.forEach(function (o) { if (o.price) lines.push({ price: o.price, label: o.side + ' ' + o.type, color: '--muted', dash: true }); });
      chart.setLines(lines); chart.setMarkers(a.fills.map(function (f) { // tooltips: what, how much, at what price, fee and why
        var why = { order: '', sl: 'stop-loss hit', tp: 'take-profit hit', liq: 'liquidated', liquidation: 'liquidated', close: 'closed' }[f.reason];
        var tip = [(f.side === 'buy' ? 'Buy ' : 'Sell ') + qtyText(Math.abs(f.qty)) + ' at ' + P(f.price), 'Fee ' + F.money(f.fee || 0, 2) + (why ? ' \u00B7 ' + why : (f.reason && f.reason !== 'order' ? ' \u00B7 ' + f.reason : ''))];
        return { i: f.bar, side: f.side, price: f.price, exit: f.reason !== 'order', tip: tip }; })); chart.draw();
      $('#pos').innerHTML = a.qty === 0 ? '<p class="muted">Flat (no position).</p>' :
        '<table class="dense kvt"><tr><th scope="row">Side</th><td>' + (a.qty > 0 ? 'Long' : 'Short') + '</td></tr><tr><th scope="row">Size</th><td class="num r">' + qtyText(Math.abs(a.qty)) + '</td></tr><tr><th scope="row">Average entry</th><td class="num r">' + P(a.avg) + '</td></tr>' +
        '<tr><th scope="row">Notional now</th><td class="num r">' + F.money(Math.abs(a.qty) * last, 0) + ' (' + F.num(Math.abs(a.qty) * last / eq, 2) + 'x)</td></tr>' +
        '<tr><th scope="row">Stop-loss / take-profit</th><td class="num r">' + (a.sl ? P(a.sl) : 'none') + ' / ' + (a.tp ? P(a.tp) : 'none') + '</td></tr><tr><th scope="row">Open P&amp;L (after entry fee)</th><td class="r">' + F.signed(u, F.smoney(u)) + '</td></tr></table>';
      $('#ords').innerHTML = a.orders.length ? '<ul class="plain">' + a.orders.map(function (o) { return '<li>' + esc(o.side + ' ' + o.type + ' ' + qtyText(o.qty) + (o.price ? ' @ ' + P(o.price) : '') + (o.reason === 'close' ? ' (close)' : '')) + ' <button class="btn small" type="button" data-cancel="' + o.id + '" aria-label="Cancel order ' + o.id + '">Cancel</button></li>'; }).join('') + '</ul>' : '<p class="muted small">None.</p>';
      $$('[data-cancel]', root).forEach(function (b) { b.onclick = function () { E.cancelOrder(a, +b.getAttribute('data-cancel')); render(); saveSoon(); }; });
      var s = E.stats(a);
      $('#acct').innerHTML = '<table class="dense kvt"><tr><th scope="row">Equity</th><td class="num r">' + F.money(eq) + '</td></tr><tr><th scope="row">Return</th><td class="r">' + F.signed(eq / a.start - 1, F.spct(eq / a.start - 1, 2)) + '</td></tr><tr><th scope="row">Cash</th><td class="num r">' + F.money(a.cash) + '</td></tr>' +
        '<tr><th scope="row">Closed trades</th><td class="num r">' + s.trades + '</td></tr><tr><th scope="row">Win rate</th><td class="num r">' + (s.winRate == null ? 'n/a' : F.pct(s.winRate, 0)) + '</td></tr><tr><th scope="row">Average R</th><td class="r">' + (s.avgR == null ? 'n/a' : F.signed(s.avgR, F.num(s.avgR, 2))) + '</td></tr>' +
        '<tr><th scope="row">Net P&amp;L (closed)</th><td class="r">' + F.signed(s.pnl, F.smoney(s.pnl)) + '</td></tr><tr><th scope="row">Fees paid</th><td class="num r">' + F.money(s.fees) + '</td></tr><tr><th scope="row">Max drawdown</th><td class="num r">' + F.pct(s.maxDD, 1) + '</td></tr><tr><th scope="row">Sharpe (per bar, annualised)</th><td class="num r">' + (s.sharpe == null ? 'n/a' : F.num(s.sharpe, 2)) + '</td></tr>' +
        '<tr><th scope="row">Bars played</th><td class="num r">' + (S.i - S.base) + '</td></tr></table>';
      eqc.set(a.equity.map(function (e) { return { t: hide() ? null : e.t, v: e.eq }; }), { base: a.start, hideDates: hide() });
      tradeNote(a);
      $('#tlog').innerHTML = a.trades.length ? '<div class="tablewrap"><table class="dense"><thead><tr><th scope="col">Side</th><th scope="col" class="r">Size</th><th scope="col">Entry</th><th scope="col" class="r">Entry price</th><th scope="col">Exit</th><th scope="col" class="r">Exit price</th><th scope="col">Reason</th><th scope="col" class="r">Fees (both sides)</th><th scope="col" class="r">Net P&amp;L</th><th scope="col" class="r">R</th></tr></thead><tbody>' +
        a.trades.slice().reverse().map(function (t) {
          var fp = t.feeParts ? Object.keys(t.feeParts).map(function (k) { return esc(k) + ' ' + fee$(t.feeParts[k]); }).join('<br>') : '';
          return '<tr><td>' + t.side + '</td><td class="num r">' + qtyText(t.qty) + '</td><td class="num">' + esc(when(t.entryBar)) + '</td><td class="num r">' + P(t.entryPx) + '</td><td class="num">' + esc(when(t.exitBar)) + '</td><td class="num r">' + P(t.exitPx) + '</td><td>' + esc(t.reason) + '</td><td class="num r">' + fee$(t.fees) + (fp ? '<div class="small muted sim-fp">' + fp + '</div>' : '') + '</td><td class="r">' + F.signed(t.pnl, F.smoney(t.pnl)) + '</td><td class="r">' + (t.R == null ? '' : F.signed(t.R, F.num(t.R, 2))) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted small">No closed trades yet.</p>';
      preview();
    }

    /* CSV import */
    function onCsv() {
      var f = this.files && this.files[0], msg = $('#sCsvMsg'); if (!f) return;
      if (f.size > 40 * 1024 * 1024) { msg.className = 'small down'; msg.textContent = 'The file is over 40 MB. Use a shorter period or a lower frequency.'; return; }
      msg.className = 'small'; msg.textContent = 'Reading ' + f.name + ' on this device ...';
      var rd = new FileReader();
      rd.onload = function () {
        var r = E.parseCSV(String(rd.result));
        if (!r.ok) { msg.className = 'small down'; msg.textContent = 'Not loaded: ' + r.error + (r.warnings && r.warnings.length ? ' ' + r.warnings.join(' ') : ''); return; }
        var mt = { name: f.name.slice(0, 60), format: r.format, freq: r.freq, ppy: r.ppy, rows: r.rows, start: CH.ymd(r.d.t[0]), end: CH.ymd(r.d.t[r.rows - 1]) };
        var obj = { meta: mt, d: r.d };
        idbPut('csv', obj, function (ok) {
          var where = ok ? 'IndexedDB' : (lsSet(CDATA, JSON.stringify(obj)) ? 'localStorage' : null);
          if (!where) { msg.className = 'small down'; msg.textContent = 'Parsed ' + r.rows + ' bars, but this browser would not store them. Try a smaller file.'; return; }
          if (ok) lsDel(CDATA);
          mt.where = where; lsSet(CKEY, JSON.stringify(mt)); meta = mt;
          M = M.filter(function (x) { return !x.user; }); M.push(userEntry(mt));
          $('#sAsset').innerHTML = aopts(); $('#sAsset').value = 'USER_CSV'; $('#sInst').value = 'units';
          msg.className = 'small'; msg.textContent = 'Loaded ' + r.rows + ' bars (' + r.format + ', ' + r.freq + ', ' + mt.start + ' to ' + mt.end + '), kept in this browser (' + where + '). ' + (r.warnings.join(' ') || 'No problems found.');
          lsDel(SKEY); start(true);
        });
      };
      rd.onerror = function () { msg.className = 'small down'; msg.textContent = 'The browser could not read the file.'; };
      rd.readAsText(f);
    }
    function delCsv() {
      idbDel('csv'); lsDel(CDATA); lsDel(CKEY); meta = null;
      var wasUser = S.m && S.m.user; M = M.filter(function (x) { return !x.user; }); $('#sAsset').innerHTML = aopts();
      $('#sCsvMsg').className = 'small'; $('#sCsvMsg').textContent = 'Your CSV was removed from this browser.';
      if (wasUser) { lsDel(SKEY); start(true); }
    }
    function instChange() {
      var t = INST[$('#sInst').value];
      if (t && t.data) {
        var hit = t.data.filter(function (k) { return M.some(function (m) { return m.key === k; }); })[0];
        if (hit) $('#sAsset').value = hit;
        else $('#sCsvMsg').textContent = $('#sInst').value + ' maps to ' + t.data.join(' or ') + ', which is not in this build. Your current dataset is used as it is; load a CSV in ' + (t.index ? t.index.name + ' index points' : 'US dollars') + ' for realistic prices.';
        if (t.fee && E.FEES[t.fee]) $('#sFee').value = t.fee;
      }
      start(true);
    }

    $('#sNew').onclick = newSession; $('#sAsset').onchange = function () { start(true); }; $('#sEq').onchange = function () { start(true); }; $('#sInst').onchange = instChange;
    $('#sFee').onchange = function () { custVis(); persist(); if (S.acct) { S.acct.opts.fee = feeObj(); preview(); saveSoon(); } };
    $('#sCt').oninput = $('#sCm').oninput = function () { persist(); if (S.acct) { S.acct.opts.fee = feeObj(); preview(); saveSoon(); } };
    $('#sSlip').oninput = function () { persist(); if (S.acct) { S.acct.opts.slipBp = Math.max(0, +this.value || 0); saveSoon(); } };
    $('#sHide').onchange = function () { persist(); chart.hideDates(hide()); if (S.m && S.d) info(); render(); };
    $('#sRand').onchange = persist;
    $$('#vMa50,#vMa200,#vR12,#vVol', root).forEach(function (n) { n.onchange = function () { persist(); overlays(); chart.draw(); legend(null); }; });
    $('#sCsv').onchange = onCsv; $('#sCsvDel').onclick = delCsv;
    $('#sPlay').onclick = play; $('#qPlay').onclick = play; $('#sStep').onclick = $('#qStep').onclick = function () { stop(); step(); };
    $('#sSpeed').onchange = function () { persist(); if (S.timer) { stop(); play(); } };
    $('#zIn').onclick = function () { chart.zoom(1 / 1.25); }; $('#zOut').onclick = function () { chart.zoom(1.25); };
    $('#pL').onclick = function () { chart.pan(20); }; $('#pR').onclick = function () { chart.pan(-20); }; $('#zR').onclick = function () { chart.reset(); };
    /* one-click stop for beginners: 2 x ATR(14) below a buy entry (above a sell), rounded to the tick */
    function suggestStop() {
      if (!S.d || !S.acct) return; var d = S.d, i = S.i, n = 0, sum = 0, sd = side(), type = $('#oType').value;
      for (var k = Math.max(1, i - 13); k <= i; k++) { sum += Math.max(d.h[k] - d.l[k], Math.abs(d.h[k] - d.c[k - 1]), Math.abs(d.l[k] - d.c[k - 1])); n++; }
      var atr = n ? sum / n : 0, entry = type === 'market' ? d.c[i] : (+$('#oPrice').value || d.c[i]);
      if (!(atr > 0) || !(entry > 0)) { $('#oMsg').textContent = 'Not enough bars yet to suggest a stop. Step a few bars first.'; return; }
      var sl = rt(sd === 'buy' ? entry - 2 * atr : entry + 2 * atr);
      if (!(sl > 0)) return;
      $('#oSl').value = sl; preview();
      $('#oMsg').className = 'small'; $('#oMsg').textContent = 'Stop set at ' + sl + ', 2 x ATR (' + F.num(atr, 2) + ') ' + (sd === 'buy' ? 'below' : 'above') + ' the entry. Change it if you like.';
    }
    $('#oSlSug').onclick = suggestStop;
    $('#bSend').onclick = function () { send(); }; $('#bClose').onclick = closePos; $('#qClose').onclick = closePos;
    function pick(sd) { var r = $('input[name=oSide][value=' + sd + ']'); if (r) r.checked = true; }
    $('#qBuy').onclick = function () { pick('buy'); send('buy'); }; $('#qSell').onclick = function () { pick('sell'); send('sell'); };
    $('#qTicket').onclick = function (e) { e.preventDefault(); var tk = $('#oTicket'); tk.scrollIntoView({ block: 'start' }); var f = $('#oType'); if (f) f.focus({ preventScroll: true }); };
    $$('#oType,#oPrice,#oSl,#oTp,#oRisk,#oQty,#oLev,input[name=oSz],input[name=oSide]', root).forEach(function (n) { n.addEventListener('input', preview); n.addEventListener('change', preview); });
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      var k = e.key;
      if (k === ' ' || k === 'Spacebar') { if (tg === 'BUTTON' || tg === 'A' || tg === 'SUMMARY') return; e.preventDefault(); play(); }
      else if (k === 'ArrowRight') { e.preventDefault(); stop(); step(); }
      else if (k === 'b' || k === 'B') { pick('buy'); send('buy'); } else if (k === 's' || k === 'S') { pick('sell'); send('sell'); } else if (k === 'x' || k === 'X') closePos();
      else if (k === '+' || k === '=') chart.zoom(1 / 1.25); else if (k === '-') chart.zoom(1.25);
    }
    function onHidePage() { saveNow(); }
    document.addEventListener('keydown', onKey); window.addEventListener('pagehide', onHidePage);
    App.onLeave(function () { stop(); saveNow(); if (saveT) clearTimeout(saveT); document.removeEventListener('keydown', onKey); window.removeEventListener('pagehide', onHidePage); chart.destroy(); eqc.destroy(); });
    custVis(); start(false);
  }

  function planMode(root) {
    root.innerHTML = '<p class="muted">Loading plan data ...</p>';
    App.loadScript('data/PLAN_public.js', function (err) {
      var P = window.DATA && window.DATA.PLAN_public;
      if (err || !P || !P.months || !P.months.length) { root.innerHTML = App.empty('Plan data (data/PLAN_public.js) is not in this build.'); return; }
      var ms = P.months, k = 0, timer = null, cap = App.store.settings.capital || 10000;
      root.innerHTML = '<section class="panel"><p class="small">' + esc(P.label) + ' Period ' + esc(P.start) + ' to ' + esc(P.end) + ' (the public build stops at Dec 2025, so no current signal is shown). Rule: each month hold the Nasdaq-100 and Bitcoin only while each is above its price 12 months earlier; weight them by inverse 60-day volatility; the rest sits in T-bills.</p>' +
        '<div class="row between"><div class="row tight" role="group" aria-label="Plan replay controls"><button class="btn" id="pPrev" type="button" aria-label="Previous month">' + icon('left') + '</button><button class="btn" id="pPlay" type="button">' + icon('play') + '<span>Play</span></button><button class="btn" id="pNext" type="button" aria-label="Next month">' + icon('right') + '</button><button class="btn" id="pReset" type="button">' + icon('reset') + '<span>Start</span></button></div>' +
        '<label class="grow">Month <input type="range" id="pRange" min="0" max="' + (ms.length - 1) + '" value="0"></label></div></section>' +
        '<div class="grid3"><section class="panel"><h2 id="pMonth" class="num"></h2><div id="pW"></div></section><section class="panel"><h2>This month</h2><div id="pRet"></div></section><section class="panel"><h2>Since start</h2><div id="pEq"></div></section></div>' +
        '<section class="panel"><h2>Equity (growth of ' + F.money(cap, 0) + ', log scale)</h2><canvas id="pcv" class="chart short" role="img" aria-label="Plan equity curve"></canvas></section>' +
        '<section class="panel"><h2>Last 12 months shown</h2><div id="pTab"></div></section>';
      var lc = window.Charts.Line($('#pcv'), { log: true, fmt: function (v) { return F.money(v, 0); } });
      App.onTheme = function () { lc.draw(); };
      function wbar(label, w) { return '<div class="wrow"><span>' + label + '</span><span class="wbar" aria-hidden="true"><span style="width:' + Math.round((w || 0) * 100) + '%"></span></span><span class="num r">' + F.pct(w || 0, 0) + '</span></div>'; }
      function show() {
        var m = ms[k], peak = 0, dd = 0;
        for (var j = 0; j <= k; j++) { peak = Math.max(peak, ms[j].eq); dd = Math.min(dd, ms[j].eq / peak - 1); }
        var curDD = m.eq / peak - 1, yrs = (k + 1) / 12, cagr = Math.pow(m.eq, 1 / yrs) - 1;
        $('#pRange').value = k; $('#pRange').setAttribute('aria-valuetext', m.m);
        $('#pMonth').textContent = m.m;
        $('#pW').innerHTML = '<p class="small muted">Weights held during the month</p>' + wbar('Nasdaq-100', m.qqq) + wbar('Bitcoin', m.btc) + wbar('T-bills', m.cash);
        $('#pRet').innerHTML = '<p class="big">' + F.signed(m.ret, F.spct(m.ret, 2)) + '</p><p class="small muted">Net monthly return, own backtest.</p>';
        $('#pEq').innerHTML = '<table class="dense kvt"><tr><th scope="row">Equity</th><td class="num r">' + F.money(cap * m.eq, 0) + '</td></tr><tr><th scope="row">' + (yrs < 1 ? 'Return so far (under 1 year, not annualised)' : 'Yearly rate so far') + '</th><td class="r">' + (yrs < 1 ? F.signed(m.eq - 1, F.spct(m.eq - 1, 1)) : F.signed(cagr, F.spct(cagr, 1))) + '</td></tr><tr><th scope="row">Below peak now</th><td class="num r">' + F.pct(curDD, 1) + '</td></tr><tr><th scope="row">Worst drop so far</th><td class="num r">' + F.pct(dd, 1) + '</td></tr></table>';
        lc.set(ms.slice(0, k + 1).map(function (x) { return { t: x.m, v: cap * x.eq }; }), { base: cap });
        $('#pTab').innerHTML = '<div class="tablewrap"><table class="dense"><thead><tr><th scope="col">Month</th><th scope="col" class="r">Nasdaq-100</th><th scope="col" class="r">Bitcoin</th><th scope="col" class="r">T-bills</th><th scope="col" class="r">Return</th><th scope="col" class="r">Equity</th></tr></thead><tbody>' +
          ms.slice(Math.max(0, k - 11), k + 1).reverse().map(function (x) { return '<tr><td class="num">' + x.m + '</td><td class="num r">' + F.pct(x.qqq || 0, 0) + '</td><td class="num r">' + F.pct(x.btc || 0, 0) + '</td><td class="num r">' + F.pct(x.cash || 0, 0) + '</td><td class="r">' + F.signed(x.ret, F.spct(x.ret, 2)) + '</td><td class="num r">' + F.money(cap * x.eq, 0) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }
      function stop() { if (timer) clearInterval(timer); timer = null; $('#pPlay').innerHTML = icon('play') + '<span>Play</span>'; }
      $('#pPrev').onclick = function () { stop(); k = Math.max(0, k - 1); show(); };
      $('#pNext').onclick = function () { stop(); k = Math.min(ms.length - 1, k + 1); show(); };
      $('#pReset').onclick = function () { stop(); k = 0; show(); };
      $('#pRange').oninput = function () { stop(); k = +this.value; show(); };
      $('#pPlay').onclick = function () {
        if (timer) return stop();
        if (k >= ms.length - 1) k = 0;
        timer = setInterval(function () { if (k >= ms.length - 1) return stop(); k++; show(); }, 350);
        $('#pPlay').innerHTML = icon('pause') + '<span>Pause</span>';
      };
      App.onLeave(function () { if (timer) clearInterval(timer); lc.destroy(); });
      show();
    });
  }
})();
