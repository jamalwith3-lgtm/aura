/* Trading Academy visuals (owner S4v). window.VISUALS[id] = {title, caption, source, needs, toSVG(ctx), render(el, ctx)}.
   toSVG(ctx) is pure (returns an SVG string, no DOM) so bt/selftest_visuals.js can run it in Node.
   render() adds sliders, toggles and hover readouts. Colours come from css/app.css variables through classes in css/visuals.css.
   Every number comes from the research files named in each source line; teaching numbers are labelled "illustration". */
(function (root) {
  'use strict';
  var doc = root.document || null;
  var BASE = '';
  try { var me = doc && doc.currentScript && doc.currentScript.src; if (me && /js\/visuals\.js/.test(me)) BASE = me.replace(/js\/visuals\.js.*$/, ''); } catch (e0) { BASE = ''; }
  if (doc && doc.head && !doc.querySelector('link[data-vz]')) {
    var lk = doc.createElement('link'); lk.rel = 'stylesheet'; lk.href = BASE + 'css/visuals.css'; lk.setAttribute('data-vz', '1'); doc.head.appendChild(lk);
  }

  /* ---------- small helpers ---------- */
  var MINUS = '\u2212', NDASH = '\u2013';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function num(v, d) { var s = Math.abs(v).toFixed(d == null ? 1 : d); return (v < 0 && +s !== 0 ? MINUS : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sgn(v, d, unit) { var s = num(v, d) + (unit || ''); return (v > 0 && +Math.abs(v).toFixed(d == null ? 1 : d) !== 0 ? '+' : '') + s; }
  function pct(v, d) { return sgn(v * 100, d == null ? 1 : d, '%'); }
  function usd(v) { var a = Math.abs(v), s = a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e4 ? Math.round(a).toLocaleString('en-US') : a >= 100 ? Math.round(a).toLocaleString('en-US') : a.toFixed(2); if (a === 0) return '$0'; return (v < 0 ? MINUS : '') + '$' + s; }
  function cls(v) { return v > 0 ? 'vzup' : v < 0 ? 'vzdn' : ''; }
  function width(ctx) { return Math.round(clamp((ctx && +ctx.width) || 640, 288, 760)); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ymd(t) { var d = new Date(t * 1000); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function ym(t) { var d = new Date(t * 1000); return MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function monthEnd(m) { var p = m.split('-'); return Date.UTC(+p[0], +p[1], 0) / 1000; }
  function cw(t, size, mono) { return String(t).length * (size || 12) * (mono ? 0.62 : 0.56); }
  function wrap(t, px, size) {
    var max = Math.max(8, Math.floor(px / ((size || 12) * 0.56))), out = [], line = '';
    String(t).split(/\s+/).forEach(function (w) { if (!w) return; if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; });
    if (line) out.push(line); return out.length ? out : [''];
  }
  function tx(x, y, t, c, anchor) { return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (c ? ' class="' + c + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(t) + '</text>'; }
  function lines(x, y, arr, c, anchor, lh) { return arr.map(function (t, i) { return tx(x, y + i * (lh || 15), t, c, anchor); }).join(''); }
  function rect(x, y, w, h, c, rx) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0, w)) + '" height="' + r1(Math.max(0, h)) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' class="' + c + '"/>'; }
  function line(x1, y1, x2, y2, c) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" class="' + c + '"/>'; }
  function arrow(x1, y1, x2, y2, c) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 7, p1 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], p2 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)];
    return line(x1, y1, x2 - 3 * Math.cos(a), y2 - 3 * Math.sin(a), c || 'vzarr') + '<path d="M' + r1(x2) + ',' + r1(y2) + 'L' + r1(p1[0]) + ',' + r1(p1[1]) + 'L' + r1(p2[0]) + ',' + r1(p2[1]) + 'Z" class="vzah"/>';
  }
  function svg(W, H, label, body) {
    return '<svg class="vz" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + Math.round(H) + '" width="' + W + '" height="' + Math.round(H) + '" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title>' + body + '</svg>';
  }
  function hoverLayer(T, Bt) { return '<g class="vzhv" visibility="hidden"><line class="vzhl" x1="0" x2="0" y1="' + T + '" y2="' + Bt + '"/><rect class="vzhb" x="0" y="0" width="0" height="0" rx="4"/><text class="vzht num" x="0" y="' + (T + 14) + '"></text></g>'; }
  function niceStep(span, n) { var raw = span / (n || 4), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function minmax(arr) { var a = Infinity, b = -Infinity; for (var i = 0; i < arr.length; i++) { var v = arr[i]; if (v == null || !isFinite(v)) continue; if (v < a) a = v; if (v > b) b = v; } return [a, b]; }

  /* ---------- generic renderer: line chart (time or numeric x), with bands, marks, legend, hover ---------- */
  function lineChart(o) {
    var W = o.W, H = o.H || clamp(Math.round(W * 0.56), 230, 340), L = o.padL || 52, R = 14, B = 24, lgRows = 1;
    if (o.legend) { var lx0 = L; o.legend.forEach(function (lg) { var w0 = cw(lg.t, 12) + 30; if (lx0 + w0 > W - R && lx0 > L) { lx0 = L; lgRows++; } lx0 += w0 + 8; }); }
    var T = o.legend ? 16 + lgRows * 16 : 12; H += o.legend ? (lgRows - 1) * 16 : 0;
    var xs = o.x, n = xs.length, x0 = o.xmin != null ? o.xmin : xs[0], x1 = o.xmax != null ? o.xmax : xs[n - 1];
    var all = [];
    o.series.forEach(function (s) { var mm = minmax(s.y); if (isFinite(mm[0])) { all.push(mm[0], mm[1]); } });
    (o.yinclude || []).forEach(function (v) { all.push(v); });
    (o.ranges || []).forEach(function (rg) { var m1 = minmax(rg.lo), m2 = minmax(rg.hi); if (isFinite(m1[0])) all.push(m1[0]); if (isFinite(m2[1])) all.push(m2[1]); });
    if (o.yclip) all = all.map(function (v) { return clamp(v, o.yclip[0], o.yclip[1]); });
    var mm = minmax(all), tf = o.ylog ? function (v) { return Math.log(v) / Math.LN10; } : function (v) { return v; };
    var a = tf(mm[0]), b = tf(mm[1]); if (!(b > a)) { a -= 1; b += 1; }
    var pd = (b - a) * 0.04; a -= pd; b += pd;
    if (o.ymin0 != null) a = Math.min(a, tf(o.ymin0));
    var X = function (v) { return L + (v - x0) / ((x1 - x0) || 1) * (W - L - R); };
    var Y = function (v) { return T + (b - tf(v)) / (b - a) * (H - T - B); };
    var s = '';
    (o.bands || []).forEach(function (bd) { s += rect(X(bd.x0), T, X(bd.x1) - X(bd.x0), H - T - B, bd.c || 'vzband'); });
    var ticks = [];
    if (o.ylog) {
      var lo = Math.floor(a), hi = Math.ceil(b), cand = [];
      for (var e = lo; e <= hi; e++) [1, 2, 5].forEach(function (m) { cand.push(m * Math.pow(10, e)); });
      ticks = cand.filter(function (v) { var t = tf(v); return t >= a && t <= b; });
      if (ticks.length > 7) ticks = ticks.filter(function (v) { return Math.abs(Math.log(v) / Math.LN10 % 1) < 1e-9 || Math.abs(Math.abs(Math.log(v) / Math.LN10 % 1) - 1) < 1e-9; });
    } else {
      var st = niceStep(b - a, H < 260 ? 3 : 4); for (var v = Math.ceil(a / st) * st; v <= b + 1e-12; v += st) ticks.push(Math.abs(v) < st / 1e6 ? 0 : v);
    }
    ticks.forEach(function (v) { var y = Y(v); s += line(L, y, W - R, y, 'vzgrid') + tx(L - 6, y + 4, (o.yfmt || String)(v), 'vzax num', 'end'); });
    if (o.zero && !o.ylog && a < 0 && b > 0) s += line(L, Y(0), W - R, Y(0), 'vzzero');
    // x ticks
    if (o.xtime) {
      var y0 = new Date(x0 * 1000).getUTCFullYear(), y1 = new Date(x1 * 1000).getUTCFullYear(), span = y1 - y0 + 1;
      var stp = Math.max(1, Math.ceil(span / Math.max(2, Math.floor((W - L - R) / 58))));
      for (var yr = y0; yr <= y1 + 1; yr++) { if (yr % stp) continue; var t = Date.UTC(yr, 0, 1) / 1000; if (t < x0 || t > x1) continue; var xx = X(t); s += line(xx, H - B, xx, H - B + 4, 'vzaxl') + tx(xx, H - B + 16, String(yr), 'vzax num', 'middle'); }
    } else {
      var sx = o.xstep || niceStep(x1 - x0, Math.max(2, Math.floor((W - L - R) / 70)));
      for (var q = Math.ceil(x0 / sx) * sx; q <= x1 + 1e-9; q += sx) { var qx = X(q); s += line(qx, H - B, qx, H - B + 4, 'vzaxl') + tx(qx, H - B + 16, (o.xfmt || String)(q), 'vzax num', 'middle'); }
    }
    s += line(L, H - B, W - R, H - B, 'vzaxl');
    (o.ranges || []).forEach(function (rg) { // filled band between two lines (fan charts, judgment bands)
      var up = '', dn = '';
      for (var i = 0; i < n; i++) { if (rg.hi[i] == null || rg.lo[i] == null) continue; up += (up ? 'L' : 'M') + r1(X(xs[i])) + ',' + r1(Y(rg.hi[i])); }
      for (var j = n - 1; j >= 0; j--) { if (rg.hi[j] == null || rg.lo[j] == null) continue; dn += 'L' + r1(X(xs[j])) + ',' + r1(Y(rg.lo[j])); }
      if (up) s += '<path d="' + up + dn + 'Z" class="' + (rg.c || 'vzband') + '"/>';
    });
    o.series.forEach(function (se) {
      var d = '', pen = false, ys = se.y;
      for (var i = 0; i < n; i++) { var vv = ys[i]; if (o.yclip && vv != null) vv = clamp(vv, o.yclip[0], o.yclip[1]); if (vv == null || !isFinite(vv) || (o.ylog && vv <= 0)) { pen = false; continue; } d += (pen ? 'L' : 'M') + r1(X(xs[i])) + ',' + r1(Y(vv)); pen = true; }
      if (se.area) {
        var base = Y(se.areaBase != null ? se.areaBase : 0), first = -1, last = -1;
        for (var k = 0; k < n; k++) if (ys[k] != null && isFinite(ys[k])) { if (first < 0) first = k; last = k; }
        if (first >= 0) s += '<path d="' + d + 'L' + r1(X(xs[last])) + ',' + r1(base) + 'L' + r1(X(xs[first])) + ',' + r1(base) + 'Z" class="' + se.area + '"/>';
      }
      s += '<path d="' + d + '" class="' + (se.c || 'vzln') + '"/>';
    });
    (o.marks || []).forEach(function (m) {
      var mx = X(m.x), my = Y(m.y); s += '<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="3.5" class="' + (m.c || 'vzdot') + '"/>';
      var anc = mx > W * 0.62 ? 'end' : 'start'; s += tx(mx + (anc === 'end' ? -7 : 7), my + (m.dy || -6), m.t, 'vzlab', anc);
    });
    if (o.legend) {
      var lx = L, ly = 14;
      o.legend.forEach(function (lg) { var w = cw(lg.t, 12) + 30; if (lx + w > W - R && lx > L) { lx = L; ly += 16; } s += (lg.a ? rect(lx + 2, ly - 9, 14, 10, lg.a + ' vzsw', 2) : line(lx, ly - 4, lx + 18, ly - 4, lg.c)) + tx(lx + 23, ly, lg.t, 'vzlg'); lx += w + 8; });
    }
    if (o.ylabel) s += tx(4, T - 2 < 10 ? 10 : T - 2, o.ylabel, 'vzax');
    var hov = o.read ? { W: W, px: xs.map(X), read: o.read } : null;
    if (hov) s += hoverLayer(T, H - B) + rect(L, T, W - L - R, H - T - B, 'vzov');
    return { svg: svg(W, H, o.label, s), hover: hov };
  }

  /* ---------- generic renderer: horizontal bars (labels above when narrow, at the side when wide) ---------- */
  function barChart(o) {
    var W = o.W, side = W >= 560, s = '', y = 8, labW = side ? Math.round((W - 16) * 0.44) : W - 16;
    var bx = side ? 16 + labW : 8, valW = o.valW || 78, bw = W - bx - 8 - valW;
    var max = o.max || Math.max.apply(null, o.rows.filter(function (r) { return !r.head; }).map(function (r) { return Math.abs(r.hi != null ? r.hi : r.v); }));
    o.rows.forEach(function (r) {
      if (r.head) { y += 6; s += lines(8, y + 12, wrap(r.t, W - 16), 'vzh'); y += 15 * wrap(r.t, W - 16).length + 8; return; }
      var lab = wrap(r.t, labW), lh = lab.length * 15, rowH, by;
      if (side) { rowH = Math.max(30, lh + 10); s += lines(8, y + (rowH - lh) / 2 + 11, lab, 'vzlab'); by = y + rowH / 2 - 7; }
      else { s += lines(8, y + 11, lab, 'vzlab'); by = y + lh + 2; rowH = lh + 22; }
      var w = Math.max(1.5, Math.abs(r.v) / max * bw);
      s += rect(bx, by, w, 14, r.c || 'vzbar', 2);
      if (r.hi != null) s += rect(bx + w, by, Math.max(1.5, (Math.abs(r.hi) - Math.abs(r.v)) / max * bw), 14, (r.c || 'vzbar') + ' vzrng', 2);
      var end = bx + Math.max(w, r.hi != null ? Math.abs(r.hi) / max * bw : 0);
      s += tx(end + 6, by + 11.5, r.txt != null ? r.txt : String(r.v), 'vzval num' + (r.vc ? ' ' + r.vc : ''));
      if (r.mark != null) { var mxp = bx + r.mark / max * bw; s += line(mxp, by - 4, mxp, by + 18, 'vzref'); }
      y += rowH;
      if (r.note) { var nl = wrap(r.note, side ? W - bx - 8 : W - 16, 11); s += lines(side ? bx : 8, y + 10, nl, 'vznote', null, 13); y += nl.length * 13 + 8; }
      y += 4;
    });
    if (o.refLine != null) { var rx = bx + o.refLine.v / max * bw; s += line(rx, 4, rx, y, 'vzref') + tx(rx + 4, y + 12, o.refLine.t, 'vznote'); y += 16; }
    if (o.foot) { var fl = wrap(o.foot, W - 16, 11); s += lines(8, y + 12, fl, 'vznote', null, 13); y += fl.length * 13 + 6; }
    return { svg: svg(W, y + 8, o.label, s) };
  }

  /* ---------- generic renderer: flow diagram (rows of boxes, arrows between them) ---------- */
  function flowChart(o) {
    var W = o.W, gap = 12, s = '', y = 8, pos = {}, rowsH = [];
    o.rows.forEach(function (row) {
      var n = row.length, bw = (W - 16 - gap * (n - 1)) / n, hmax = 0;
      row.forEach(function (nd, i) { nd._w = bw; nd._x = 8 + i * (bw + gap); nd._l = wrap(nd.t, bw - 16, 12); nd._s = nd.s ? wrap(nd.s, bw - 16, 11) : []; nd._h = 14 + nd._l.length * 15 + nd._s.length * 13 + (nd._s.length ? 2 : 0); hmax = Math.max(hmax, nd._h); });
      row.forEach(function (nd) { nd._y = y; nd._h = hmax; pos[nd.id] = nd; s += rect(nd._x, y, nd._w, hmax, 'vzbox' + (nd.c ? ' vzbox-' + nd.c : ''), 6) + lines(nd._x + 8, y + 18, nd._l, nd.c === 'k' ? 'vzbt vzstrong' : 'vzbt') + lines(nd._x + 8, y + 20 + nd._l.length * 15, nd._s, 'vznote', null, 13); });
      rowsH.push(hmax); y += hmax + (o.vgap || 30);
    });
    (o.edges || []).forEach(function (e) {
      var A = pos[e[0]], Bn = pos[e[1]]; if (!A || !Bn) return;
      var xa = A._x + A._w / 2, ya = A._y + A._h, xb = Bn._x + Bn._w / 2, yb = Bn._y;
      if (Math.abs(xa - xb) > 2 && yb - ya < 60) { var my = ya + (yb - ya) / 2; s += line(xa, ya, xa, my, 'vzarr') + line(xa, my, xb, my, 'vzarr') + arrow(xb, my, xb, yb); }
      else s += arrow(xa, ya, xb, yb);
      if (e[2]) s += tx(Math.min(xa, xb) + Math.abs(xa - xb) / 2 + 6, ya + (yb - ya) / 2 - 3, e[2], 'vznote');
    });
    var H = y - (o.vgap || 30) + 8;
    if (o.foot) { var fl = wrap(o.foot, W - 16, 11); s += lines(8, H + 10, fl, 'vznote', null, 13); H += fl.length * 13 + 8; }
    return { svg: svg(W, H, o.label, s) };
  }

  /* ---------- generic renderer: table grid (stacks into cards below 480 px) ---------- */
  function gridTable(o) {
    var W = o.W, s = '', y = 8, narrow = W < 480;
    if (!narrow) {
      var xs = [8], tot = 0; o.cols.forEach(function (c) { tot += c.w; });
      o.cols.forEach(function (c, i) { xs.push(xs[i] + (W - 16) * c.w / tot); });
      o.cols.forEach(function (c, i) { s += tx(xs[i] + 6, y + 12, c.t, 'vzh'); }); y += 20; s += line(8, y, W - 8, y, 'vzaxl');
      o.rows.forEach(function (row, ri) {
        var cells = row.map(function (c, i) { return wrap(c, xs[i + 1] - xs[i] - 12, 12); }), h = 10 + 15 * Math.max.apply(null, cells.map(function (c) { return c.length; }));
        if (ri % 2) s += rect(8, y, W - 16, h, 'vzzebra');
        cells.forEach(function (c, i) { s += lines(xs[i] + 6, y + 16, c, i === 0 ? 'vzbt vzstrong' : 'vzbt'); });
        y += h; s += line(8, y, W - 8, y, 'vzgrid');
      });
    } else {
      o.rows.forEach(function (row) {
        s += tx(8, y + 13, row[0], 'vzbt vzstrong'); y += 18;
        row.slice(1).forEach(function (c, i) { var l = wrap(o.cols[i + 1].t + ': ' + c, W - 24, 12); s += lines(16, y + 12, l, 'vzbt'); y += l.length * 15 + 2; });
        y += 6; s += line(8, y, W - 8, y, 'vzgrid'); y += 4;
      });
    }
    if (o.foot) { var fl = wrap(o.foot, W - 16, 11); s += lines(8, y + 14, fl, 'vznote', null, 13); y += fl.length * 13 + 6; }
    return { svg: svg(W, y + 8, o.label, s) };
  }

  /* ---------- data access (lazy script tags; Node tests preload window.DATA) ---------- */
  var FILES = { BTC_1d: 'data/BTC_1d.js', ETH_1d: 'data/ETH_1d.js', PLAN_public: 'data/PLAN_public.js', MARKET: 'content/market.js', SMALL: 'data/SMALL_public.js', KEY: 'content/key_numbers.js' };
  function have(k) { return k === 'MARKET' ? !!root.MARKET : k === 'KEY' ? !!root.KEY : !!(root.DATA && root.DATA[k]); }
  var tried = {}; // optional files ('want') that failed once are not asked for again
  var pending = {};
  function need(k, cb) {
    if (have(k)) return cb(null);
    if (!doc) return cb(new Error('no document'));
    var src = BASE + FILES[k];
    if (pending[src]) return pending[src].push(cb);
    pending[src] = [cb];
    var sc = doc.createElement('script'); sc.src = src; sc.async = true;
    sc.onload = function () { var q = pending[src]; delete pending[src]; q.forEach(function (f) { f(null); }); };
    sc.onerror = function () { var q = pending[src]; delete pending[src]; sc.parentNode && sc.parentNode.removeChild(sc); q.forEach(function (f) { f(new Error('Could not load ' + FILES[k])); }); };
    doc.head.appendChild(sc);
  }
  function D(k) { return root.DATA && root.DATA[k]; }
  function noData(W, what) { return { svg: svg(W, 60, what + ': data not loaded', tx(8, 34, 'The data file for this chart is not loaded yet (' + what + ').', 'vznote')) }; }
  // plan months -> {t: month-end unix, eq: equity (1 = start, end of Jul 2011), m: "YYYY-MM", w: weights}
  function planSeries() {
    var P = D('PLAN_public'); if (!P) return null;
    var out = { t: [monthEnd('2011-07')], eq: [1], m: ['2011-07'], q: [null], b: [null], c: [null], ret: [null] };
    P.months.forEach(function (r) { out.t.push(monthEnd(r.m)); out.eq.push(r.eq); out.m.push(r.m); out.q.push(r.qqq); out.b.push(r.btc); out.c.push(r.cash); out.ret.push(r.ret); });
    return out;
  }
  // last close of each UTC month; the first month also gets the open of its first day as the "month before" value
  function monthly(k) {
    var S = D(k); if (!S) return null; var map = {}, first = null;
    for (var i = 0; i < S.t.length; i++) { var d = new Date(S.t[i] * 1000), key = d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2); map[key] = S.c[i]; if (!first) first = { key: key, open: S.o[i] }; }
    var p = first.key.split('-'), prev = new Date(Date.UTC(+p[0], +p[1] - 2, 1)), pk = prev.getUTCFullYear() + '-' + ('0' + (prev.getUTCMonth() + 1)).slice(-2);
    map[pk] = first.open; return map;
  }
  function drawdown(v) { var pk = -Infinity; return v.map(function (x) { if (x == null) return null; pk = Math.max(pk, x); return x / pk - 1; }); }
  function episodes(t, v) {
    var out = [], pk = v[0], pt = t[0], tr = v[0], tt = t[0], inDD = false;
    for (var i = 1; i < v.length; i++) {
      if (v[i] >= pk) { if (inDD) out.push({ peak: pt, trough: tt, depth: tr / pk - 1, rec: t[i] }); pk = v[i]; pt = t[i]; tr = v[i]; tt = t[i]; inDD = false; }
      else { inDD = true; if (v[i] < tr) { tr = v[i]; tt = t[i]; } }
    }
    if (inDD) out.push({ peak: pt, trough: tt, depth: tr / pk - 1, rec: null });
    return out.sort(function (a, b) { return a.depth - b.depth; });
  }
  function cagr(v0, v1, years) { return Math.pow(v1 / v0, 1 / years) - 1; }

  /* ---------- registry ---------- */
  var V = {};
  function K(k) { var v = root.KEY && root.KEY[k]; return v == null || v === '' ? null : String(v); }
  function fillKeys(s) { return String(s == null ? '' : s).replace(/\{\{\s*KEY\.([A-Za-z0-9_]+)\s*\}\}/g, function (m, k) { var v = K(k); return v == null ? 'unknown' : v; }); }
  function def(id, o) {
    var e = {
      id: id, needs: o.needs || [], want: o.want || [], controls: o.controls || [],
      toSVG: function (ctx) { return fillKeys(o.build(prep(o, ctx)).svg); },
      render: function (el, ctx) { renderInto(el, o, ctx || {}); }
    };
    ['title', 'caption', 'source'].forEach(function (k) { Object.defineProperty(e, k, { enumerable: true, get: function () { var v = o[k]; return fillKeys(typeof v === 'function' ? v() : v); } }); });
    if (o.table) e.toTable = function (ctx) { return fillDeep(o.table(prep(o, ctx))); };
    V[id] = e;
  }
  function fillDeep(v) { if (typeof v === 'string') return fillKeys(v); if (Array.isArray(v)) return v.map(fillDeep); if (v && typeof v === 'object') { var o2 = {}; for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o2[k] = fillDeep(v[k]); return o2; } return v; }
  function tableHTML(t) {
    if (!t || !t.rows) return '';
    return '<div class="vztsc"><table class="vzt"><caption>' + esc(fillKeys(t.cap || 'The numbers behind the chart')) + '</caption><thead><tr>' + t.cols.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return i ? '<td class="num">' + esc(fillKeys(v)) + '</td>' : '<th scope="row">' + esc(fillKeys(v)) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (t.note ? '<p class="small muted vztn">' + esc(fillKeys(t.note)) + '</p>' : '');
  }
  function prep(o, ctx) {
    var c = {}; ctx = ctx || {}; for (var k in ctx) if (Object.prototype.hasOwnProperty.call(ctx, k)) c[k] = ctx[k];
    c.W = width(ctx); c.p = c.p || {};
    (o.controls || []).forEach(function (ct) { if (c.p[ct.k] == null) c.p[ct.k] = typeof ct.v === 'function' ? ct.v(c) : ct.v; });
    return c;
  }
  function controlsHTML(o, c) {
    if (!o.controls || !o.controls.length) return '';
    return '<div class="vzc">' + o.controls.map(function (ct) {
      var v = c.p[ct.k];
      if (ct.type === 'seg') return '<div class="vzseg" role="group" aria-label="' + esc(ct.label) + '"><span class="vzl">' + esc(ct.label) + '</span>' + ct.options.map(function (op) { return '<button type="button" data-k="' + ct.k + '" data-v="' + esc(op[0]) + '" aria-pressed="' + (String(op[0]) === String(v)) + '">' + esc(op[1]) + '</button>'; }).join('') + '</div>';
      return '<label class="vzr"><span class="vzl">' + esc(ct.label) + '</span><input type="range" data-k="' + ct.k + '" min="' + ct.min + '" max="' + ct.max + '" step="' + ct.step + '" value="' + v + '"><output class="num">' + esc(ct.fmt ? ct.fmt(v) : v) + '</output></label>';
    }).join('') + '</div>';
  }
  function renderInto(el, o, ctx) {
    var needs = (o.needs || []).filter(function (k) { return !have(k); }), wants = (o.want || []).filter(function (k) { return !have(k) && !tried[k]; });
    if (needs.length || wants.length) {
      el.innerHTML = '<p class="small muted vzwait">Loading the data for this chart.</p>';
      var left = needs.length + wants.length, bad = [];
      needs.forEach(function (k) { need(k, function (err) { if (err) bad.push(FILES[k]); done(); }); });
      wants.forEach(function (k) { need(k, function (err) { if (err) tried[k] = 1; done(); }); }); // optional: fall back quietly
      function done() { if (--left) return; if (bad.length) el.innerHTML = '<p class="small muted">This chart needs ' + esc(bad.join(', ')) + ', which could not be loaded.</p>'; else renderInto(el, o, ctx); }
      return;
    }
    var c = prep(o, ctx);
    /* captions that depend on which data file loaded (e.g. SMALL_public.js) are refreshed once the data is in */
    if (typeof o.caption === 'function' && el.closest) { var fig = el.closest('figure'), cap = fig && fig.querySelector('.vcap'); if (cap) cap.textContent = fillKeys(o.caption()); }
    el.innerHTML = controlsHTML(o, c) + '<div class="vzs"></div>' + (o.table ? '<div class="vztw"><button type="button" class="vztb" aria-expanded="false">Show the numbers</button><div class="vztbl" hidden></div></div>' : '');
    var box = el.querySelector('.vzs'), tb = el.querySelector('.vztbl'), tbtn = el.querySelector('.vztb');
    function draw() { var m = o.build(c); box.innerHTML = fillKeys(m.svg); if (m.hover) hover(box, m.hover); if (tb && !tb.hidden) tb.innerHTML = tableHTML(o.table(c)); }
    if (tbtn) tbtn.addEventListener('click', function () { var open = tb.hidden; tb.hidden = !open; tbtn.setAttribute('aria-expanded', String(open)); tbtn.textContent = open ? 'Hide the numbers' : 'Show the numbers'; if (open) tb.innerHTML = tableHTML(o.table(c)); });
    Array.prototype.forEach.call(el.querySelectorAll('.vzc input[type=range]'), function (inp) {
      var ct = o.controls.filter(function (x) { return x.k === inp.getAttribute('data-k'); })[0], out = inp.parentNode.querySelector('output');
      inp.setAttribute('aria-valuetext', ct.fmt ? ct.fmt(+inp.value) : inp.value);
      inp.addEventListener('input', function () { c.p[ct.k] = +inp.value; var f = ct.fmt ? ct.fmt(+inp.value) : inp.value; out.textContent = f; inp.setAttribute('aria-valuetext', f); draw(); });
    });
    Array.prototype.forEach.call(el.querySelectorAll('.vzseg button'), function (bt) {
      bt.addEventListener('click', function () {
        var k = bt.getAttribute('data-k'), raw = bt.getAttribute('data-v'); c.p[k] = isNaN(+raw) ? raw : +raw;
        Array.prototype.forEach.call(bt.parentNode.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === bt)); });
        draw();
      });
    });
    draw();
  }
  function hover(box, h) {
    var sv = box.querySelector('svg'), g = sv && sv.querySelector('.vzhv'); if (!g) return;
    var ln = g.querySelector('line'), bg = g.querySelector('rect'), t = g.querySelector('text'), NS = 'http://www.w3.org/2000/svg';
    function at(cx) {
      var r = sv.getBoundingClientRect(); if (!r.width) return;
      var x = (cx - r.left) * h.W / r.width, lo = 0, hi = h.px.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (h.px[mid] < x) lo = mid; else hi = mid; }
      var i = Math.abs(h.px[lo] - x) <= Math.abs(h.px[hi] - x) ? lo : hi, xi = h.px[i], rows = h.read(i); if (!rows) return;
      ln.setAttribute('x1', xi); ln.setAttribute('x2', xi);
      while (t.firstChild) t.removeChild(t.firstChild);
      var right = xi < h.W * 0.55, tx0 = right ? xi + 10 : xi - 10;
      t.setAttribute('text-anchor', right ? 'start' : 'end');
      rows.forEach(function (row, k) { var sp = doc.createElementNS(NS, 'tspan'); sp.setAttribute('x', tx0); sp.setAttribute('dy', k ? 15 : 0); sp.textContent = row; t.appendChild(sp); });
      g.setAttribute('visibility', 'visible');
      try { var bb = t.getBBox(); bg.setAttribute('x', bb.x - 5); bg.setAttribute('y', bb.y - 3); bg.setAttribute('width', bb.width + 10); bg.setAttribute('height', bb.height + 6); } catch (e1) { /* no layout */ }
    }
    sv.addEventListener('pointermove', function (e) { at(e.clientX); });
    sv.addEventListener('pointerdown', function (e) { at(e.clientX); });
    sv.addEventListener('pointerleave', function () { g.setAttribute('visibility', 'hidden'); });
  }

  /* =================== 1. Market mechanics =================== */
  def('order-routing', {
    title: 'Where your order goes',
    caption: 'Broker route for stocks, ETFs and futures (left) versus a crypto exchange that is broker, venue and custodian in one (right).',
    source: 'quant/notes/K1.md (IBKR DIFC branch: IB UK, carried by IB LLC; VARA venues); report.md section 7 (exchange risk, FTX 2022). Settlement: US stocks T+1 since 28 May 2024 (SEC); LSE T+2.',
    build: function (c) {
      var W = c.W, wide = W >= 600;
      var A = [[{ id: 'a1', t: 'You place the order in the broker app', s: 'Market or limit, size, time in force' }],
        [{ id: 'a2', t: 'Broker checks cash and margin, then routes it', s: 'IBKR for a Dubai resident: IB (U.K.) Ltd DIFC Branch; account carried by IB UK and IB LLC' }],
        [{ id: 'a3', t: 'Exchange matching engine', s: 'Pairs it with resting orders in the order book (LSE, Nasdaq, CME)', c: 'k' }],
        [{ id: 'a4', t: 'Clearing house', s: 'Stands between buyer and seller; futures are marked to market daily' }],
        [{ id: 'a5', t: 'Settlement and custody', s: 'US stocks settle T+1, LSE T+2; the broker holds the position for you' }]];
      var Bx = [[{ id: 'b1', t: 'You place the order on the exchange app', s: 'e.g., OKX Middle East or Binance FZE (VARA licences)' }],
        [{ id: 'b2', t: 'The exchange matches it on its own order book', s: 'Same firm is broker, venue and custodian', c: 'k' }],
        [{ id: 'b3', t: 'Your balance changes on the exchange\u2019s books', s: 'Exchange risk: if it fails (FTX, 2022), hedged or not, the coins can be lost' }]];
      var ea = [['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a5']], eb = [['b1', 'b2'], ['b2', 'b3']];
      if (!wide) {
        var fa = flowChart({ W: W, rows: [[{ id: 'h1', t: 'Stocks, ETFs and futures (through a broker)', c: 'm' }]].concat(A), edges: [['h1', 'a1']].concat(ea), vgap: 22, label: 'x' }).svg;
        var fb = flowChart({ W: W, rows: [[{ id: 'h2', t: 'Crypto spot (on a licensed exchange)', c: 'm' }]].concat(Bx), edges: [['h2', 'b1']].concat(eb), vgap: 22, label: 'x' }).svg;
        var ia = fa.replace(/^<svg[^>]*>.*?<\/title>/, '').replace(/<\/svg>$/, ''), ib = fb.replace(/^<svg[^>]*>.*?<\/title>/, '').replace(/<\/svg>$/, '');
        var ha = +/height="(\d+)"/.exec(fa)[1], hb = +/height="(\d+)"/.exec(fb)[1];
        return { svg: svg(W, ha + hb + 8, 'Order route: broker path for stocks, ETFs and futures, and the single-firm path on a crypto exchange', ia + '<g transform="translate(0,' + (ha + 8) + ')">' + ib + '</g>') };
      }
      var lw = Math.round(W * 0.56), rw = W - lw - 8;
      var L1 = flowChart({ W: lw, rows: [[{ id: 'h1', t: 'Stocks, ETFs and futures (through a broker)', c: 'm' }]].concat(A), edges: [['h1', 'a1']].concat(ea), vgap: 22, label: 'x' }).svg;
      var R1 = flowChart({ W: rw, rows: [[{ id: 'h2', t: 'Crypto spot (on a licensed exchange)', c: 'm' }]].concat(Bx), edges: [['h2', 'b1']].concat(eb), vgap: 22, label: 'x' }).svg;
      var h1 = +/height="(\d+)"/.exec(L1)[1], h2 = +/height="(\d+)"/.exec(R1)[1];
      var strip = function (x) { return x.replace(/^<svg[^>]*>.*?<\/title>/, '').replace(/<\/svg>$/, ''); };
      return { svg: svg(W, Math.max(h1, h2), 'Order route: broker path for stocks, ETFs and futures, and the single-firm path on a crypto exchange', strip(L1) + '<g transform="translate(' + (lw + 8) + ',0)">' + strip(R1) + '</g>') };
    }
  });

  var BOOK = { asks: [[100.05, 300], [100.10, 500], [100.15, 400], [100.20, 800], [100.25, 600]], bids: [[99.95, 400], [99.90, 350], [99.85, 700], [99.80, 500], [99.75, 900]] };
  def('order-book', {
    title: 'An order book, and what a market order does to it',
    caption: 'Illustration: made-up prices and sizes. Move the slider to send a market buy; it takes the cheapest offers first, so a big order pays more than the best ask.',
    source: 'Illustration (no real market data). Mechanics as in report.md section 3 (map of methods) and the course order-type lessons.',
    controls: [{ k: 'size', label: 'Market buy size (units)', min: 100, max: 2500, step: 100, v: 600, fmt: function (v) { return v + ' units'; } }],
    build: function (c) {
      var W = c.W, size = c.p.size, left = size, cost = 0, used = [];
      BOOK.asks.forEach(function (a) { var take = Math.min(left, a[1]); used.push(take); cost += take * a[0]; left -= take; });
      var filled = size - left, avg = filled ? cost / filled : 0, mid = (BOOK.asks[0][0] + BOOK.bids[0][0]) / 2;
      var rowH = 24, top = 30, cx = Math.round(W / 2), maxS = 900, bw = W / 2 - 130, s = '';
      s += tx(cx - 8, 18, 'Bids (buyers)', 'vzh', 'end') + tx(cx + 8, 18, 'Asks (sellers)', 'vzh');
      var asks = BOOK.asks.slice().reverse();
      asks.forEach(function (a, i) {
        var y = top + i * rowH, k = BOOK.asks.length - 1 - i, w = a[1] / maxS * bw, u = used[k] / maxS * bw;
        s += rect(cx + 58, y + 4, w, rowH - 8, 'vzbar vzneg', 2) + (u ? rect(cx + 58, y + 4, u, rowH - 8, 'vzbar vzhit', 2) : '');
        s += tx(cx + 52, y + 16, a[0].toFixed(2), 'vzval num vzdn', 'end') + tx(cx + 62 + w, y + 16, a[1] + (used[k] ? ', takes ' + used[k] : ''), 'vznote num');
      });
      var ys = top + asks.length * rowH;
      s += line(16, ys + 2, W - 16, ys + 2, 'vzgrid') + tx(cx, ys + 16, 'Spread 0.10 = best ask 100.05 ' + MINUS + ' best bid 99.95 (mid 100.00)', 'vznote', 'middle') + line(16, ys + 24, W - 16, ys + 24, 'vzgrid');
      BOOK.bids.forEach(function (b, i) {
        var y = ys + 26 + i * rowH, w = b[1] / maxS * bw;
        s += rect(cx - 58 - w, y + 4, w, rowH - 8, 'vzbar vzpos', 2) + tx(cx - 52, y + 16, b[0].toFixed(2), 'vzval num vzup') + tx(cx - 62 - w, y + 16, String(b[1]), 'vznote num', 'end');
      });
      var yb = ys + 26 + BOOK.bids.length * rowH + 10, slip = (avg - mid) / mid * 1e4;
      var msg = filled ? 'Filled ' + filled + ' units, average ' + avg.toFixed(3) + ': ' + slip.toFixed(1) + ' bp above the mid' + (left ? '; ' + left + ' units unfilled (book too thin)' : '') : '';
      var ml = wrap(msg + '. Blue marks the part of each offer your order takes. Illustration.', W - 32, 12);
      s += lines(16, yb + 6, ml, 'vzbt');
      return { svg: svg(W, yb + ml.length * 15 + 10, 'Order book illustration: five ask levels from 100.05, five bid levels from 99.95. ' + msg, s) };
    }
  });

  def('order-types', {
    title: 'Order types on one price line',
    caption: 'Illustration with a last price of 100. Limits wait for a better price; stops wait for a worse one and then become market orders.',
    source: 'Illustration. Standard exchange order definitions; a stop can fill below its level in a gap (report.md glossary, section 2).',
    build: function (c) {
      var W = c.W, H = W < 480 ? 380 : 330, ax = 54, s = '', pr = [107, 93], Y = function (p) { return 16 + (pr[0] - p) / (pr[0] - pr[1]) * (H - 46); };
      var lv = [
        { p: 105, t: 'Sell limit 105: take profit; sells at 105 or higher', c: 'vzup' },
        { p: 103, t: 'Buy stop 103: buys once price rises to 103 (breakout entry)', c: 'vzacc' },
        { p: 100, t: 'Last price 100: a market order fills now, at the best ask (buy) or bid (sell)', c: 'vzstrong' },
        { p: 97, t: 'Buy limit 97: buys at 97 or lower, may never fill', c: 'vzacc' },
        { p: 95, t: 'Sell stop 95: stop-loss; becomes a market order at 95 and can fill lower in a gap', c: 'vzdn' }];
      s += line(ax, 16, ax, H - 30, 'vzaxl');
      for (var p = 94; p <= 106; p += 2) s += line(ax - 4, Y(p), ax, Y(p), 'vzaxl') + tx(ax - 8, Y(p) + 4, String(p), 'vzax num', 'end');
      lv.forEach(function (l) {
        var y = Y(l.p), lb = wrap(l.t, W - ax - 26, 12);
        s += line(ax, y, W - 10, y, l.p === 100 ? 'vzln' : 'vzdash') + '<circle cx="' + ax + '" cy="' + r1(y) + '" r="4" class="vzdot ' + l.c + '"/>';
        s += lines(ax + 12, l.p >= 100 ? y - 6 - (lb.length - 1) * 14 : y + 15, lb, 'vzbt ' + (l.p === 100 ? 'vzstrong' : ''), null, 14);
      });
      s += lines(8, H - 18, wrap('Stop-limit: the stop triggers a limit order, so it may not fill in a fast move. Illustration.', W - 16, 11), 'vznote', null, 13);
      return { svg: svg(W, H, 'Order types around a last price of 100: sell limit 105, buy stop 103, buy limit 97, sell stop 95 (illustration)', s) };
    }
  });

  def('spread-cost', {
    title: 'The spread and fees you pay on every round trip',
    caption: 'Buying at the ask and selling at the bid loses the spread at once; fees are paid on both sides. The bars show the move a trade needs just to break even.',
    source: 'Spread diagram: illustration. Fees per side: quant/notes/K1.md (OKX ME retail spot taker 0.60%, maker 0.40%; OKX ME perps taker 0.25%; Binance FZE/Bybit base 0.10%, Tier D; IBKR MNQ 0.11 bp, 0.20 bp with a tick of slippage).',
    build: function (c) {
      var W = c.W, s = '', y = 8, x0 = 24, x1 = W - 24, X = function (p) { return x0 + (p - 99.9) / 0.2 * (x1 - x0); };
      s += line(x0, y + 40, x1, y + 40, 'vzaxl');
      [[99.95, 'Bid 99.95', 'vzup'], [100, 'Mid 100.00', 'vzmut'], [100.05, 'Ask 100.05', 'vzdn']].forEach(function (q) { s += line(X(q[0]), y + 32, X(q[0]), y + 48, 'vzaxl') + tx(X(q[0]), y + 64, q[1], 'vzval num ' + q[2], 'middle'); });
      s += arrow(X(100.05), y + 22, X(99.95), y + 22) + tx(X(100), y + 14, 'Buy at the ask, sell at the bid: ' + MINUS + '0.10 (10 bp), illustration', 'vznote', 'middle');
      y += 84;
      var rows = [{ t: 'OKX ME spot, taker both sides (0.60% per side)', v: 120, txt: '1.20%' }, { t: 'OKX ME spot, maker both sides (0.40% per side)', v: 80, txt: '0.80%' },
        { t: 'OKX ME perps, taker (0.25% per side), plus funding', v: 50, txt: '0.50%' }, { t: 'Binance FZE or Bybit spot, base tier (0.10%; Tier D, not UAE-specific)', v: 20, txt: '0.20%' },
        { t: 'IBKR micro Nasdaq future MNQ, with a tick of slippage (0.20 bp per side)', v: 0.4, txt: '0.004%' }];
      var b = barChart({ W: W, rows: [{ head: true, t: 'Break-even move per round trip (fees only; add the spread)' }].concat(rows), label: 'x', valW: 64 }).svg;
      var bh = +/height="(\d+)"/.exec(b)[1];
      s += '<g transform="translate(0,' + y + ')">' + b.replace(/^<svg[^>]*>.*?<\/title>/, '').replace(/<\/svg>$/, '') + '</g>';
      return { svg: svg(W, y + bh, 'Spread illustration and break-even move per round trip: OKX ME spot taker 1.20%, maker 0.80%, perps taker 0.50%, Binance FZE or Bybit 0.20%, IBKR MNQ 0.004%', s) };
    }
  });

  /* =================== 2. Risk calculators =================== */
  def('position-sizing', {
    title: 'Position size from risk per trade',
    caption: 'Position = account \u00D7 risk per trade \u00F7 stop distance. A tight stop allows a bigger position for the same loss; above 100% of the account you are using leverage.',
    source: 'Formula (fixed-fractional sizing); your account size from Settings. Contract size: quant/notes/K1.md (one MNQ controls about $55.5k, 29 Dec 2026). Illustration, not advice.',
    controls: [{ k: 'acct', label: 'Account', type: 'seg', options: [[2000, '$2k'], [10000, '$10k'], [50000, '$50k']], v: function (c) { var a = +c.capital || 10000; return a <= 5000 ? 2000 : a <= 25000 ? 10000 : 50000; } },
      { k: 'risk', label: 'Risk per trade', min: 0.25, max: 3, step: 0.25, v: 1, fmt: function (v) { return (+v).toFixed(2) + '%'; } },
      { k: 'stop', label: 'Stop distance', min: 0.5, max: 20, step: 0.5, v: 5, fmt: function (v) { return (+v).toFixed(1) + '%'; } }],
    build: function (c) {
      var W = c.W, A = c.p.acct, rk = c.p.risk / 100, st = c.p.stop / 100, loss = A * rk, pos = loss / st, lev = pos / A;
      var rows = [{ t: 'Account', v: A, txt: usd(A), c: 'vzbar vzmutb' }, { t: 'Position size', v: pos, txt: usd(pos) + ' (' + lev.toFixed(2) + 'x)', c: lev > 1 ? 'vzbar vzneg' : 'vzbar' }, { t: 'Loss if the stop is hit', v: loss, txt: MINUS + usd(loss), c: 'vzbar vzneg', vc: 'vzdn' }];
      var foot = usd(A) + ' \u00D7 ' + c.p.risk.toFixed(2) + '% \u00F7 ' + c.p.stop.toFixed(1) + '% = ' + usd(pos) + '. ' + (lev > 1 ? 'Above 1x: this needs margin or leverage. ' : '') + 'One MNQ future controls about $55.5k (' + (55500 / A).toFixed(1) + 'x this account). Gaps can make the real loss bigger than planned.';
      return barChart({ W: W, rows: rows, max: Math.max(A, pos) * 1.02, foot: foot, refLine: null, label: 'Position size ' + usd(pos) + ' for a ' + usd(A) + ' account, risking ' + c.p.risk + '% with a ' + c.p.stop + '% stop', valW: 120 });
    }
  });

  def('drawdown-recovery', {
    title: 'The gain you need after a loss',
    caption: 'A loss of d needs a gain of 1 \u00F7 (1 \u2212 d) \u2212 1 to get back: \u221250% needs +100%. Drag the slider; the dots mark the plan\u2019s worst drop and Bitcoin\u2019s.',
    source: 'Arithmetic. Plan worst drop \u221234.0% (own backtest, net, Aug 2011-Dec 2026, quant/report/report.md); Bitcoin held all the time \u221277% (Jul 2020-Nov 2026, report.md section 4).',
    controls: [{ k: 'dd', label: 'Loss', min: 5, max: 80, step: 1, v: 34, fmt: function (v) { return MINUS + v + '%'; } }],
    build: function (c) {
      var x = [], y = []; for (var d = 0; d <= 80; d += 1) { x.push(d); y.push((1 / (1 - d / 100) - 1) * 100); }
      var dd = c.p.dd, need = (1 / (1 - dd / 100) - 1) * 100;
      return lineChart({ W: c.W, x: x, series: [{ y: y, c: 'vzln' }], xfmt: function (v) { return v ? MINUS + v + '%' : '0%'; }, yfmt: function (v) { return v ? '+' + Math.round(v) + '%' : '0%'; }, xstep: 20,
        legend: [{ c: 'vzln', t: 'Your setting: ' + MINUS + dd + '% needs +' + need.toFixed(1) + '%' }],
        marks: [{ x: 34, y: 51.5, t: 'Plan \u221234% needs +51.5%', c: 'vzdot vzacc', dy: -10 }, { x: 77, y: (1 / 0.23 - 1) * 100, t: 'BTC \u221277% needs +335%', c: 'vzdot vzdn', dy: 18 }, { x: dd, y: need, t: '', c: 'vzdot vzstrong' }],
        read: function (i) { return [MINUS + x[i] + '% loss', 'needs +' + y[i].toFixed(1) + '%']; }, ylabel: 'Gain needed',
        label: 'Gain needed to recover from a loss: ' + MINUS + dd + '% needs +' + need.toFixed(1) + '%; ' + MINUS + '34% needs +51.5%; ' + MINUS + '77% needs +335%' });
    }
  });

  def('compounding', {
    title: 'Compounding: growth of your account',
    caption: 'Growth at a steady yearly rate. The dashed lines show 10% and 25% a year, the forward range guessed in the report (judgment, not a backtest). Real returns are uneven.',
    source: 'Arithmetic. Forward guess 10-25%/yr net (judgment) and backtest {{KEY.plan_cagr}}/yr (net, Aug 2011-Dec 2026): quant/report/report.md section 1.',
    controls: [{ k: 'acct', label: 'Start', type: 'seg', options: [[2000, '$2k'], [10000, '$10k'], [50000, '$50k']], v: function (c) { var a = +c.capital || 10000; return a <= 5000 ? 2000 : a <= 25000 ? 10000 : 50000; } },
      { k: 'rate', label: 'Return per year', min: 0, max: 40, step: 1, v: 15, fmt: function (v) { return v + '%'; } },
      { k: 'yrs', label: 'Years', min: 1, max: 30, step: 1, v: 15, fmt: function (v) { return v + ' yr'; } }],
    build: function (c) {
      var A = c.p.acct, r = c.p.rate / 100, n = c.p.yrs, x = [], y = [], lo = [], hi = [];
      for (var i = 0; i <= n; i++) { x.push(i); y.push(A * Math.pow(1 + r, i)); lo.push(A * Math.pow(1.10, i)); hi.push(A * Math.pow(1.25, i)); }
      return lineChart({ W: c.W, x: x, series: [{ y: lo, c: 'vzln2' }, { y: hi, c: 'vzln2' }, { y: y, c: 'vzln' }], xfmt: function (v) { return v + 'y'; }, yfmt: usd, padL: 64,
        legend: [{ c: 'vzln', t: c.p.rate + '%/yr: ' + usd(y[n]) }, { c: 'vzln2', t: '10% and 25%/yr' }],
        read: function (i) { return ['Year ' + i, c.p.rate + '%: ' + usd(y[i]), '10%: ' + usd(lo[i]), '25%: ' + usd(hi[i])]; },
        label: usd(A) + ' at ' + c.p.rate + '% a year for ' + n + ' years grows to ' + usd(y[n]) });
    }
  });

  function ruin(p, R, f, seed) {
    var rnd = mulberry(seed), paths = 400, trades = 200, hit = 0, ends = [];
    for (var k = 0; k < paths; k++) { var e = 1, dead = false; for (var t = 0; t < trades; t++) { e *= rnd() < p ? 1 + f * R : 1 - f; if (e <= 0.5) { dead = true; } } if (dead) hit++; ends.push(e); }
    ends.sort(function (a, b) { return a - b; });
    return { p: hit / paths, med: ends[paths >> 1] };
  }
  def('risk-of-ruin', {
    title: 'Risk of ruin: how often an account halves',
    caption: 'Share of 400 simulated accounts that fell below half their start within 200 trades, for each risk per trade. Same win rate and payoff; only the bet size changes.',
    source: 'Own simulation in this page (seeded, 400 paths \u00D7 200 trades, fixed-fractional risk). Illustration: no market data. Base rates of real traders: report.md section 7.',
    controls: [{ k: 'win', label: 'Win rate', min: 30, max: 70, step: 1, v: 45, fmt: function (v) { return v + '%'; } },
      { k: 'pay', label: 'Average win \u00F7 average loss', min: 0.5, max: 3, step: 0.1, v: 1.5, fmt: function (v) { return (+v).toFixed(1) + 'R'; } },
      { k: 'risk', label: 'Your risk per trade', type: 'seg', options: [[1, '1%'], [2, '2%'], [5, '5%'], [10, '10%']], v: 2 }],
    build: function (c) {
      var p = c.p.win / 100, R = c.p.pay, levels = [0.5, 1, 2, 3, 5, 7, 10], rows = [];
      levels.forEach(function (f) { var o = ruin(p, R, f / 100, 7); rows.push({ t: f + '% risk per trade' + (f === c.p.risk ? ' (yours)' : ''), v: Math.max(o.p * 100, 0.01), txt: (o.p * 100).toFixed(1) + '% halved; median end ' + o.med.toFixed(2) + 'x', c: f === c.p.risk ? 'vzbar vzneg' : 'vzbar vzmutb' }); });
      var ev = p * R - (1 - p);
      return barChart({ W: c.W, rows: rows, max: 100, valW: 190, foot: 'Edge per trade before costs: ' + sgn(ev, 2) + 'R (win rate ' + c.p.win + '%, payoff ' + R.toFixed(1) + 'R). Illustration.', label: 'Risk of ruin by risk per trade, win rate ' + c.p.win + '%, payoff ' + R.toFixed(1) + 'R' });
    }
  });

  def('expected-value', {
    title: 'Expected value per trade',
    caption: 'EV = win rate \u00D7 average win \u2212 loss rate \u00D7 average loss \u2212 costs, in units of risk (R). The line shows EV across win rates for your payoff; the dot is your setting.',
    source: 'Arithmetic. Costs as a share of risk are an assumption you set; real fees per side: quant/notes/K1.md. Illustration.',
    controls: [{ k: 'win', label: 'Win rate', min: 20, max: 80, step: 1, v: 40, fmt: function (v) { return v + '%'; } },
      { k: 'pay', label: 'Average win \u00F7 average loss', min: 0.5, max: 4, step: 0.1, v: 2, fmt: function (v) { return (+v).toFixed(1) + 'R'; } },
      { k: 'cost', label: 'Costs per trade', min: 0, max: 0.5, step: 0.05, v: 0.1, fmt: function (v) { return (+v).toFixed(2) + 'R'; } }],
    build: function (c) {
      var R = c.p.pay, k = c.p.cost, x = [], y = [];
      for (var w = 10; w <= 90; w += 1) { x.push(w); y.push(w / 100 * R - (1 - w / 100) - k); }
      var p = c.p.win / 100, ev = p * R - (1 - p) - k, be = (1 + k) / (R + 1) * 100;
      return lineChart({ W: c.W, x: x, series: [{ y: y, c: 'vzln' }], zero: true, xfmt: function (v) { return v + '%'; }, yfmt: function (v) { return sgn(v, 1) + 'R'; }, xstep: 20,
        marks: [{ x: c.p.win, y: ev, t: 'EV ' + sgn(ev, 2) + 'R', c: 'vzdot ' + (ev >= 0 ? 'vzup' : 'vzdn') }, { x: be, y: 0, t: 'break-even ' + be.toFixed(1) + '%', c: 'vzdot', dy: 18 }],
        read: function (i) { return ['Win rate ' + x[i] + '%', 'EV ' + sgn(y[i], 2) + 'R']; }, ylabel: 'EV per trade (R)',
        label: 'Expected value ' + sgn(ev, 2) + 'R per trade at ' + c.p.win + '% wins and ' + R.toFixed(1) + 'R payoff; break-even win rate ' + be.toFixed(1) + '%' });
    }
  });

  /* =================== 3. Evidence about traders and firms =================== */
  def('trader-base-rates', {
    title: 'What happens to most retail traders',
    caption: 'Large studies and regulator data. Different countries, products and methods, so compare the direction, not the exact numbers.',
    source: 'quant/report/report.md section 7: Chague, De-Losso & Giovannetti, Brazil (B, working paper); SEBI Sep 2024, India (A); ESMA 2018 CFD measures (A); Barber, Lee, Liu & Odean 2014, Taiwan (A). Topstep 2025 (B, firm disclosure, academy/research/notes/R1_propfirms.md).',
    build: function (c) {
      return barChart({ W: c.W, max: 100, valW: 70, label: 'Share of retail traders who lost money: Brazil 97%, India 93%, EU CFD accounts 74-89%. Share who came out ahead: Taiwan under 1% predictably profitable, Topstep about 17% ever paid',
        rows: [{ head: true, t: 'Share who lost money' },
          { t: 'Brazil: people who day-traded index futures on 300+ days', v: 97, txt: '97%', c: 'vzbar vzneg', vc: 'vzdn' },
          { t: 'India: retail futures and options traders, FY22-FY24', v: 93, txt: '93%', c: 'vzbar vzneg', vc: 'vzdn' },
          { t: 'EU: retail CFD accounts (range across firms, ESMA 2018)', v: 74, hi: 89, txt: '74-89%', c: 'vzbar vzneg', vc: 'vzdn' },
          { head: true, t: 'Share who came out ahead' },
          { t: 'Taiwan: day traders predictably profitable after fees', v: 1, txt: 'under 1%', c: 'vzbar vzpos', vc: 'vzup' },
          { t: 'Topstep 2025: people who ever received a payout', v: 17, txt: 'about 17%', c: 'vzbar vzpos', vc: 'vzup' }] });
    }
  });

  def('propfirm-funnel', {
    title: 'Prop-firm funnel: from fee to payout',
    caption: 'Published outcomes from two US futures prop firms. Most money flows from fees; few people ever get paid, and fewer reach a live account.',
    source: 'academy/research/notes/R1_propfirms.md: Topstep 2025 disclosure (B; 16.8% of Combines passed, 51.8% of people reached Funded, 33.3% of them paid, 0.71% reached Live) and MyFundedFutures disclaimer (B; 19.97% passed, 39.2% of sim-funded paid, about 7.8% of participants; 4.2% to live, base as published).',
    build: function (c) {
      return barChart({ W: c.W, max: 100, valW: 70, label: 'Topstep 2025: 51.8% of people reached Funded, about 17% were paid, 0.71% reached Live; 16.8% of Combines passed. MyFundedFutures: 19.97% passed, about 7.8% paid',
        rows: [{ head: true, t: 'Topstep, 2025 (share of people)' },
          { t: 'Paid for a Combine (test)', v: 100, txt: '100%', c: 'vzbar vzmutb' },
          { t: 'Reached a Funded (simulated) account', v: 51.8, txt: '51.8%' },
          { t: 'Ever received a payout (51.8% \u00D7 33.3%)', v: 17, txt: 'about 17%', c: 'vzbar vzpos' },
          { t: 'Reached a Live account', v: 0.71, txt: '0.71%', c: 'vzbar vzpos' },
          { t: 'Per attempt: Combines passed', v: 16.8, txt: '16.8%', c: 'vzbar vzmutb', note: 'Pass rate per test bought; people often buy several.' },
          { head: true, t: 'MyFundedFutures (share of participants)' },
          { t: 'Passed the evaluation', v: 19.97, txt: '19.97%' },
          { t: 'Received a payout (39.2% of sim-funded)', v: 7.8, txt: 'about 7.8%', c: 'vzbar vzpos' },
          { t: 'Moved to live (base not stated)', v: 4.2, txt: '4.2%', c: 'vzbar vzmutb' }] });
    }
  });

  /* =================== 4. Costs, rules and contracts (K1) =================== */
  var TIERS = [[2000, '$2k'], [10000, '$10k'], [50000, '$50k']];
  function tierOf(c) { var a = +c.capital || 10000; return a <= 5000 ? 2000 : a <= 25000 ? 10000 : 50000; }
  def('fees-by-venue', {
    title: 'Fees per side by venue, in basis points',
    caption: 'One basis point (bp) is 0.01%. Fees per side of a trade, commission plus exchange fees. Crypto spot at a UAE retail tier costs hundreds of times more than a micro future.',
    source: 'quant/notes/K1.md, fee table (30 Dec 2026): IBKR pricing pages (B), OKX Middle East fee schedule (B), Binance FZE/Bybit base tier (Tier D, not UAE-specific). Spread and slippage not included.',
    controls: [{ k: 'tier', label: 'Account', type: 'seg', options: TIERS, v: tierOf }],
    build: function (c) {
      var t = c.p.tier, q = { 2000: [7.4, '$1.00 min on 2 shares'], 10000: [1.1, '$1.00 min'], 50000: [0.2, '$1.00 min'] }[t], cn = { 2000: [8.5, 85, '$200'], 10000: [5, 17, '$1k'], 50000: [5, 5, '$5k'] }[t];
      var rows = [{ t: 'IBKR MNQ micro Nasdaq-100 future ($0.62)', v: 0.11, txt: '0.11 bp' }, { t: 'IBKR MES micro S&P 500 future ($0.62)', v: 0.17, txt: '0.17 bp' },
        { t: 'IBKR QQQ, Fixed, full position (' + q[1] + ')', v: q[0], txt: q[0] + ' bp' }, { t: 'IBKR MBT micro Bitcoin future ($2.02)', v: 4.2, txt: '4.2 bp' },
        { t: 'IBKR LSE CNDX, Tiered, full position', v: cn[0], txt: cn[0] + ' bp' }, { t: 'IBKR LSE CNDX, Tiered, a ' + cn[2] + ' adjustment', v: cn[1], txt: cn[1] + ' bp' },
        { t: 'Binance FZE or Bybit spot, base tier (Tier D)', v: 10, txt: '10 bp' }, { t: 'OKX ME perps, maker / taker (+ funding)', v: 10, hi: 25, txt: '10 / 25 bp' },
        { t: 'IBKR MET micro Ether future ($0.32 on $156)', v: 20.5, txt: '20.5 bp' }, { t: 'OKX ME spot retail, maker / taker', v: 40, hi: 60, txt: '40 / 60 bp', c: 'vzbar vzneg' }];
      return barChart({ W: c.W, rows: rows, max: 90, valW: 84, foot: 'Account size changes only the minimum-fee rows (QQQ, CNDX). US-listed ETFs such as QQQ are for US persons in this plan; non-US persons use CNDX.', label: 'Fees per side in basis points at the ' + usd(t) + ' tier: MNQ 0.11, MES 0.17, QQQ ' + q[0] + ', MBT 4.2, CNDX ' + cn[0] + ', Binance FZE 10, OKX perps 10 to 25, MET 20.5, OKX spot 40 to 60' });
    }
  });

  var FUT = [{ k: 'MNQ', t: 'MNQ: $2 \u00D7 Nasdaq-100 (27,755.77)', n: 55500 }, { k: 'MES', t: 'MES: $5 \u00D7 S&P 500 (7,393.40)', n: 37000 }, { k: 'MBT', t: 'MBT: 0.1 BTC (BTC $48,455)', n: 4845 }, { k: 'MET', t: 'MET: 0.1 ETH (ETH $1,560)', n: 156 }];
  def('futures-multiplier', {
    title: 'One futures contract versus your account',
    caption: 'Contract value = multiplier \u00D7 index or coin price. One micro Nasdaq-100 contract moves $2 for every index point, and controls far more than a small account.',
    source: 'quant/notes/K1.md, margin and contract size (prices of 29-30 Dec 2026: FRED index closes, OKX tickers). Exposure = notional \u00F7 account.',
    controls: [{ k: 'tier', label: 'Account', type: 'seg', options: TIERS, v: tierOf }],
    build: function (c) {
      var A = c.p.tier, rows = FUT.map(function (f) { var x = f.n / A; return { t: f.t + ' = ' + usd(f.n), v: x, txt: x.toFixed(x < 1 ? 2 : 1) + 'x', c: x > 1 ? 'vzbar vzneg' : 'vzbar', vc: x > 1 ? 'vzdn' : '', mark: 1 }; });
      var mx = Math.max(1.2, rows[0].v * 1.05);
      return barChart({ W: c.W, rows: rows, max: mx, valW: 60, foot: 'Dashed tick: 1x, your whole account. A 1% move in the Nasdaq-100 changes one MNQ by about $555 (1% of $55.5k), ' + (555 / A * 100).toFixed(1) + '% of a ' + usd(A) + ' account.', label: 'One contract as a multiple of a ' + usd(A) + ' account: MNQ ' + rows[0].txt + ', MES ' + rows[1].txt + ', MBT ' + rows[2].txt + ', MET ' + rows[3].txt });
    }
  });

  def('leverage-caps', {
    title: 'Retail leverage caps for a Dubai resident',
    caption: 'The most exposure a regulated broker may give you per dollar of margin. The right column shows the margin needed for $10,000 of exposure.',
    source: 'quant/notes/K1.md: DFSA (DIFC) and FSRA (ADGM) retail CFD caps (A); VARA retail crypto derivatives 5:1, at least 20% initial margin, from 31 Mar 2026 (B); IBKR Reg T 2:1 overnight, 4:1 intraday for day-trading accounts.',
    build: function (c) {
      var m = function (x) { return x + ':1, $' + Math.round(10000 / x).toLocaleString('en-US') + ' margin'; };
      return barChart({ W: c.W, max: 30, valW: 132, label: 'Leverage caps: DFSA and FSRA CFDs 30:1 major FX, 20:1 indices and gold, 10:1 other commodities, 5:1 single stocks, 2:1 crypto; VARA crypto derivatives 5:1; US stock margin 2:1 overnight, 4:1 intraday',
        rows: [{ head: true, t: 'DFSA (DIFC) and FSRA (ADGM): retail CFDs' }, { t: 'Major currency pairs', v: 30, txt: m(30) }, { t: 'Stock indices and gold', v: 20, txt: m(20) }, { t: 'Other commodities', v: 10, txt: m(10) }, { t: 'Single stocks', v: 5, txt: m(5) }, { t: 'Crypto', v: 2, txt: m(2) },
          { head: true, t: 'VARA (Dubai): retail crypto derivatives' }, { t: 'Perps and futures at licensed venues', v: 5, txt: m(5) },
          { head: true, t: 'US stock margin at IBKR (Reg T)' }, { t: 'Overnight', v: 2, txt: m(2) }, { t: 'Intraday, day-trading accounts', v: 4, txt: m(4) }] });
    }
  });

  def('session-clock', {
    title: 'Market hours in Dubai time',
    caption: 'Dubai stays on UTC+4 all year; the US and UK move their clocks, so their sessions shift by an hour. Pick the season; the line marks the current Dubai time.',
    source: 'US cash session 09:30-16:00 New York, LSE 08:00-16:30 London, CME Globex equity futures 17:00-16:00 Chicago (exchange hours), converted to UTC+4. academy/SHARED.md: US session 17:30-00:00 Dubai (US summer), 18:30-01:00 (US winter).',
    controls: [{ k: 'season', label: 'Season', type: 'seg', options: [['summer', 'US and UK summer'], ['winter', 'US and UK winter']], v: function (c) { var d = new Date(c.now || Date.now()), m = d.getUTCMonth(); return m >= 3 && m <= 9 ? 'summer' : 'winter'; } }],
    build: function (c) {
      var W = c.W, su = c.p.season === 'summer', L = W < 480 ? 8 : 150, R = 10, s = '', top = 26, rh = W < 480 ? 46 : 34;
      var X = function (h) { return L + h / 24 * (W - L - R); };
      var rows = [
        { t: 'US stocks (NYSE, Nasdaq)', seg: su ? [[17.5, 24]] : [[18.5, 24], [0, 1]], lab: su ? '17:30-00:00' : '18:30-01:00', c: 'vzbar' },
        { t: 'London Stock Exchange', seg: su ? [[11, 19.5]] : [[12, 20.5]], lab: su ? '11:00-19:30' : '12:00-20:30', c: 'vzbar vzmutb' },
        { t: 'CME equity futures', seg: su ? [[2, 24], [0, 1]] : [[3, 24], [0, 2]], lab: su ? 'break 01:00-02:00' : 'break 02:00-03:00', c: 'vzbar vzmutb' },
        { t: 'Crypto (24/7)', seg: [[0, 24]], lab: 'every day', c: 'vzbar vzmutb' }];
      for (var h = 0; h <= 24; h += (W < 480 ? 6 : 3)) s += line(X(h), top - 6, X(h), top + rows.length * rh, 'vzgrid') + tx(X(h), top - 10, ('0' + h).slice(-2) + ':00', 'vzax num', h === 0 ? 'start' : h === 24 ? 'end' : 'middle');
      rows.forEach(function (r, i) {
        var y = top + i * rh;
        if (W < 480) s += tx(8, y + 12, r.t + ': ' + r.lab, 'vzlab'); else { s += tx(8, y + 21, r.t, 'vzlab'); }
        var by = W < 480 ? y + 18 : y + 8;
        r.seg.forEach(function (g) { s += rect(X(g[0]), by, X(g[1]) - X(g[0]), 18, r.c, 2); });
        if (W >= 480) { var mid = r.seg[0], tw = cw(r.lab, 11, true); var lx = X(mid[0]) + 6; if (lx + tw > W - R) lx = X(mid[0]) - tw - 6; s += tx(lx, by + 13, r.lab, 'vzbl num'); }
      });
      var yb = top + rows.length * rh + 6;
      var now = c.now || (doc ? Date.now() : null);
      if (now) { var d = new Date(now), hh = (d.getUTCHours() + 4 + d.getUTCMinutes() / 60) % 24; s += line(X(hh), top - 4, X(hh), yb - 4, 'vzref') + tx(X(hh), yb + 10, 'now ' + ('0' + Math.floor(hh)).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2), 'vznote num', 'middle'); }
      var fl = wrap('US stocks trade Monday to Friday, so the Friday session ends after midnight on Saturday in Dubai. CME futures close from Friday afternoon to Sunday evening Chicago time. US and UK clocks change on different dates in March and October-November.', W - 16, 11);
      s += lines(8, yb + 28, fl, 'vznote', null, 13);
      return { svg: svg(W, yb + 28 + fl.length * 13, 'Market hours in Dubai time, ' + (su ? 'US summer' : 'US winter') + ': US stocks ' + rows[0].lab + ', London ' + rows[1].lab + ', CME futures ' + rows[2].lab + ', crypto 24/7', s) };
    }
  });

  /* =================== 5. Portfolio ideas =================== */
  def('diversification', {
    title: 'Diversification: more assets, less volatility (up to a point)',
    caption: 'Volatility of an equal-weight portfolio as you add assets. With correlation 0 risk keeps falling; with correlation 0.6 it stalls near the shared part.',
    source: 'Formula: portfolio volatility = \u03C3 \u00D7 square root of (1/N + (1 \u2212 1/N) \u00D7 \u03C1). Illustration: every asset 30% volatility a year, equal weights.',
    build: function (c) {
      var x = [], s0 = [], s3 = [], s6 = [], f = function (n, r) { return 30 * Math.sqrt(1 / n + (1 - 1 / n) * r); };
      for (var n = 1; n <= 20; n++) { x.push(n); s0.push(f(n, 0)); s3.push(f(n, 0.3)); s6.push(f(n, 0.6)); }
      return lineChart({ W: c.W, x: x, series: [{ y: s6, c: 'vzln2' }, { y: s3, c: 'vzln3' }, { y: s0, c: 'vzln' }], yinclude: [0], xfmt: function (v) { return v + (v === 1 ? ' asset' : ''); }, yfmt: function (v) { return Math.round(v) + '%'; }, xstep: 5,
        legend: [{ c: 'vzln', t: 'correlation 0' }, { c: 'vzln3', t: '0.3' }, { c: 'vzln2', t: '0.6' }],
        read: function (i) { return [x[i] + ' assets', '\u03C1 0: ' + s0[i].toFixed(1) + '%', '\u03C1 0.3: ' + s3[i].toFixed(1) + '%', '\u03C1 0.6: ' + s6[i].toFixed(1) + '%']; }, ylabel: 'Volatility a year',
        label: 'Illustration: portfolio volatility falls from 30% with one asset to ' + s0[19].toFixed(1) + '% with 20 uncorrelated assets, ' + s3[19].toFixed(1) + '% at correlation 0.3 and ' + s6[19].toFixed(1) + '% at 0.6' });
    }
  });

  def('inverse-vol-weights', {
    title: 'Inverse-volatility weights in the plan, month by month',
    caption: 'Each asset gets weight 1 \u00F7 its 60-day volatility, scaled to 100%; an asset that fails the trend test hands its share to T-bills. Bitcoin is about 2-3 times as volatile, so it usually gets the smaller share.',
    source: 'data/PLAN_public.js (own backtest weights, net, Aug 2011-Dec 2025; quant/bt/T1_common.py). Equal weights instead: 48.9%/yr, Sharpe 1.20, worst \u221255.6% vs plan {{KEY.plan_cagr}}, {{KEY.plan_sharpe}}, {{KEY.plan_maxdd}} (report.md section 4, Aug 2011-Dec 2026).',
    needs: ['PLAN_public'],
    build: function (c) {
      var P = planSeries(); if (!P) return noData(c.W, 'PLAN_public');
      var t = P.t.slice(1), q = P.q.slice(1), b = P.b.slice(1), n = t.length, top1 = [], top2 = [], ones = [];
      for (var i = 0; i < n; i++) { top1.push(q[i] * 100); top2.push((q[i] + b[i]) * 100); ones.push(100); }
      return lineChart({ W: c.W, x: t, xtime: true, series: [{ y: ones, c: 'vzln0', area: 'vzarea3' }, { y: top2, c: 'vzsep', area: 'vzarea2' }, { y: top1, c: 'vzln', area: 'vzarea' }], yinclude: [0, 100], yfmt: function (v) { return Math.round(v) + '%'; },
        legend: [{ a: 'vzarea', t: 'Nasdaq-100' }, { a: 'vzarea2', t: 'Bitcoin' }, { a: 'vzarea3', t: 'T-bills (the rest)' }],
        read: function (i) { return [ym(t[i]), 'Nasdaq-100 ' + Math.round(q[i] * 100) + '%', 'Bitcoin ' + Math.round(b[i] * 100) + '%', 'T-bills ' + Math.round((1 - q[i] - b[i]) * 100) + '%']; },
        label: 'Plan weights by month from Aug 2011 to Dec 2025 (own backtest). Dec 2025: Nasdaq-100 ' + Math.round(q[n - 1] * 100) + '%, Bitcoin ' + Math.round(b[n - 1] * 100) + '%, T-bills ' + Math.round((1 - q[n - 1] - b[n - 1]) * 100) + '%' });
    }
  });

  def('plan-flowchart', {
    title: 'The plan, step by step, once a month',
    caption: 'The full rule set of the monthly plan. There are no other inputs: no forecasts, no news, no intraday trading.',
    source: 'quant/bt/T1_common.py (rules as coded: trend test is the 12-month return against the T-bill return over the same 12 months) and quant/report/report.md. CNDX for non-US persons, QQQ for US persons.',
    build: function (c) {
      return flowChart({ W: c.W, label: 'Plan flowchart: at month-end compute inverse 60-day volatility weights for Nasdaq-100 and Bitcoin, keep each asset only if its 12-month return beats T-bills, put the rest in T-bills, rebalance and hold for a month',
        rows: [[{ id: 'm', t: 'Last trading day of the month', s: 'Check once; ignore the days in between', c: 'k' }],
          [{ id: 'w', t: 'Raw weights: 1 \u00F7 60-day volatility', s: 'For Nasdaq-100 (CNDX) and Bitcoin, scaled so the two add to 100%' }],
          [{ id: 'n', t: 'Nasdaq-100: 12-month return above T-bills?', s: 'Yes: keep its weight. No: that weight goes to T-bills' }, { id: 'b', t: 'Bitcoin: 12-month return above T-bills?', s: 'Yes: keep its weight. No: that weight goes to T-bills' }],
          [{ id: 'r', t: 'Rebalance to the new weights', s: 'Trade at the next close; skip tiny changes at small sizes (minimum fees)' }],
          [{ id: 'h', t: 'Hold until the next month-end', s: 'Then start again at the top', c: 'k' }]],
        edges: [['m', 'w'], ['w', 'n'], ['w', 'b'], ['n', 'r'], ['b', 'r'], ['r', 'h']],
        foot: 'Backtest (own, net): {{KEY.plan_cagr}}/yr, Sharpe {{KEY.plan_sharpe}}, worst drop {{KEY.plan_maxdd}}, Aug 2011-Dec 2026. Recent period May 2022-Dec 2026: {{KEY.recent_cagr}}/yr, Sharpe {{KEY.recent_sharpe}}. Forward guess (judgment): 10-25%/yr, a \u221240% to \u221250% drop possible.' });
    }
  });

  /* =================== 6. Real data: plan and Bitcoin =================== */
  function planVsBtc() {
    var P = planSeries(), M = monthly('BTC_1d'); if (!P || !M) return null;
    var btc = [], iStart = -1;
    for (var i = 0; i < P.m.length; i++) { var v = M[P.m[i]]; if (v != null && iStart < 0) iStart = i; btc.push(v != null ? v : null); }
    var scale = iStart >= 0 ? P.eq[iStart] / btc[iStart] : 1;
    return { P: P, btc: btc, btcEq: btc.map(function (v) { return v == null ? null : v * scale; }), i0: iStart };
  }
  def('plan-equity', {
    title: 'The plan\u2019s growth since 2011 (own backtest, net)',
    caption: 'Growth of $1 on a log scale, so equal heights mean equal percentage moves. Bitcoin buy-and-hold starts at the plan\u2019s value in Aug 2019, where the public Bitcoin data begins.',
    source: 'data/PLAN_public.js (own backtest, net of modelled costs, monthly, Aug 2011-Dec 2025; quant/report/report.md). Bitcoin: data/BTC_1d.js (Binance Vision BTCUSDT daily, CC BY-NC-SA 4.0), month-end closes. Yearly rates: own calculation from these files.',
    needs: ['PLAN_public', 'BTC_1d'],
    build: function (c) {
      var A = planVsBtc(); if (!A) return noData(c.W, 'PLAN_public, BTC_1d');
      var P = A.P, n = P.t.length, yrs = (n - 1) / 12, pc = cagr(1, P.eq[n - 1], yrs), i0 = A.i0, by = (n - 1 - i0) / 12, bc = cagr(A.btcEq[i0], A.btcEq[n - 1], by), pc2 = cagr(P.eq[i0], P.eq[n - 1], by);
      return lineChart({ W: c.W, x: P.t, xtime: true, ylog: true, series: [{ y: A.btcEq, c: 'vzlnb' }, { y: P.eq, c: 'vzln' }], yfmt: function (v) { return '$' + (v >= 1 ? Math.round(v) : v); },
        legend: [{ c: 'vzln', t: 'Plan: ' + (pc * 100).toFixed(1) + '%/yr Aug 2011-Dec 2025' }, { c: 'vzlnb', t: 'BTC hold: ' + (bc * 100).toFixed(1) + '%/yr from Sep 2019 (plan ' + (pc2 * 100).toFixed(1) + '%)' }],
        read: function (i) { return [ym(P.t[i]), 'Plan $' + P.eq[i].toFixed(2), A.btcEq[i] != null ? 'BTC hold $' + A.btcEq[i].toFixed(2) : 'BTC: no public data']; },
        label: 'Plan growth of $1 from Aug 2011 to $' + P.eq[n - 1].toFixed(2) + ' in Dec 2025, ' + (pc * 100).toFixed(1) + '% a year (own backtest, net). From Sep 2019: plan ' + (pc2 * 100).toFixed(1) + '% a year, Bitcoin buy-and-hold ' + (bc * 100).toFixed(1) + '% a year' });
    }
  });

  def('underwater', {
    title: 'Underwater chart: distance below the last peak',
    caption: 'How far each line sat below its previous high, month by month. Bitcoin alone fell much deeper than the plan, which holds T-bills when the trend test fails.',
    source: 'data/PLAN_public.js (own backtest, net, monthly, Aug 2011-Dec 2025) and data/BTC_1d.js (Binance Vision, month-end closes, Sep 2019-Dec 2025). Month-end values only. The report\u2019s worst plan drop, \u221234.0%, uses daily values to Dec 2026, after this public file ends.',
    needs: ['PLAN_public', 'BTC_1d'],
    build: function (c) {
      var A = planVsBtc(); if (!A) return noData(c.W, 'PLAN_public, BTC_1d');
      var P = A.P, dp = drawdown(P.eq).map(function (v) { return v * 100; }), bt = A.btcEq.map(function (v, i) { return i < A.i0 ? null : v; }), db = drawdown(bt).map(function (v) { return v == null ? null : v * 100; });
      var wp = Math.min.apply(null, dp), wb = Math.min.apply(null, db.filter(function (v) { return v != null; }));
      return lineChart({ W: c.W, x: P.t, xtime: true, series: [{ y: db, c: 'vzlnd', area: 'vzarea4' }, { y: dp, c: 'vzln', area: 'vzarea' }], yinclude: [0], yfmt: function (v) { return Math.round(v) + '%'; },
        legend: [{ c: 'vzln', t: 'Plan, worst ' + num(wp, 1) + '% (month-end)' }, { c: 'vzlnd', t: 'BTC hold, worst ' + num(wb, 1) + '%' }],
        read: function (i) { return [ym(P.t[i]), 'Plan ' + num(dp[i], 1) + '%', db[i] != null ? 'BTC ' + num(db[i], 1) + '%' : 'BTC: no public data']; },
        label: 'Drawdown from the previous peak: plan worst ' + num(wp, 1) + '% on month-end values (Aug 2011-Dec 2025), Bitcoin buy-and-hold worst ' + num(wb, 1) + '% (Sep 2019-Dec 2025)' });
    }
  });

  def('rolling-12m', {
    title: 'Rolling 12-month return',
    caption: 'Return over the 12 months to each month-end. It shows how long the bad stretches lasted, and that good years came in clusters.',
    source: 'data/PLAN_public.js (own backtest, net, Aug 2011-Dec 2025) and data/BTC_1d.js (Binance Vision month-end closes; first full 12 months to Aug 2020). Own calculation.',
    needs: ['PLAN_public', 'BTC_1d'],
    build: function (c) {
      var A = planVsBtc(); if (!A) return noData(c.W, 'PLAN_public, BTC_1d');
      var P = A.P, n = P.t.length, rp = [], rb = [], neg = 0, cnt = 0;
      for (var i = 0; i < n; i++) {
        rp.push(i >= 12 ? (P.eq[i] / P.eq[i - 12] - 1) * 100 : null);
        rb.push(i >= 12 && A.btc[i] != null && A.btc[i - 12] != null ? (A.btc[i] / A.btc[i - 12] - 1) * 100 : null);
        if (rp[i] != null) { cnt++; if (rp[i] < 0) neg++; }
      }
      return lineChart({ W: c.W, x: P.t, xtime: true, series: [{ y: rb, c: 'vzlnb' }, { y: rp, c: 'vzln' }], zero: true, yclip: [-100, 300], yfmt: function (v) { return sgn(v, 0) + '%'; },
        legend: [{ c: 'vzln', t: 'Plan (' + neg + ' of ' + cnt + ' 12-month spans below zero)' }, { c: 'vzlnb', t: 'BTC hold (drawn up to +300%)' }],
        read: function (i) { return [ym(P.t[i]), rp[i] != null ? 'Plan ' + sgn(rp[i], 1) + '%' : 'Plan: under 12 months', rb[i] != null ? 'BTC ' + sgn(rb[i], 1) + '%' : 'BTC: no public data']; },
        label: 'Rolling 12-month return of the plan (own backtest, net, Aug 2012-Dec 2025): ' + neg + ' of ' + cnt + ' spans negative; Bitcoin buy-and-hold from Aug 2020' });
    }
  });

  function btcDaily() { var S = D('BTC_1d'); if (!S) return null; var r = [null], v = [null]; for (var i = 1; i < S.c.length; i++) r.push(Math.log(S.c[i] / S.c[i - 1])); for (var j = 1; j < r.length; j++) { if (j < 30) { v.push(null); continue; } var m = 0, q = 0; for (var k = j - 29; k <= j; k++) { m += r[k]; } m /= 30; for (k = j - 29; k <= j; k++) q += (r[k] - m) * (r[k] - m); v.push(Math.sqrt(q / 29) * Math.sqrt(365) * 100); } return { S: S, r: r, v: v }; }
  def('volatility-clustering', {
    title: 'Volatility clusters: calm and wild spells in Bitcoin',
    caption: 'Top: daily returns. Bottom: 30-day volatility, annualised. Big moves bunch together, which is why the plan sizes by recent volatility.',
    source: 'data/BTC_1d.js (Binance Vision BTCUSDT daily closes, UTC, from Sep 2019, CC BY-NC-SA 4.0). Own calculation: log returns; 30-day standard deviation times the square root of 365.',
    needs: ['BTC_1d'],
    build: function (c) {
      var B = btcDaily(); if (!B) return noData(c.W, 'BTC_1d');
      var W = c.W, H = clamp(Math.round(W * 0.62), 260, 380), L = 52, R = 14, T = 12, mid = Math.round(H * 0.46), Bm = 24, S = B.S, n = S.t.length, s = '';
      var X = function (i) { return L + i / (n - 1) * (W - L - R); }, rmax = 0.2, Yr = function (r) { return T + (rmax - clamp(r, -rmax, rmax)) / (2 * rmax) * (mid - T - 8); };
      var vmax = Math.ceil(minmax(B.v)[1] / 50) * 50, Yv = function (v) { return mid + 22 + (vmax - v) / vmax * (H - Bm - mid - 22); };
      [-0.2, -0.1, 0, 0.1, 0.2].forEach(function (g) { s += line(L, Yr(g), W - R, Yr(g), g ? 'vzgrid' : 'vzzero') + tx(L - 6, Yr(g) + 4, sgn(g * 100, 0) + '%', 'vzax num', 'end'); });
      for (var g2 = 0; g2 <= vmax; g2 += vmax > 150 ? 50 : 25) s += line(L, Yv(g2), W - R, Yv(g2), 'vzgrid') + tx(L - 6, Yv(g2) + 4, g2 + '%', 'vzax num', 'end');
      var cols = Math.floor(W - L - R), up = '', dn = '';
      for (var x = 0; x < cols; x++) { var i0 = Math.floor(x / cols * n), i1 = Math.max(i0 + 1, Math.floor((x + 1) / cols * n)), hi = 0, lo = 0; for (var i = i0; i < i1 && i < n; i++) { var rr = B.r[i]; if (rr == null) continue; if (rr > hi) hi = rr; if (rr < lo) lo = rr; } var px = r1(L + x + 0.5); if (hi > 0) up += 'M' + px + ',' + r1(Yr(0)) + 'V' + r1(Yr(hi)); if (lo < 0) dn += 'M' + px + ',' + r1(Yr(0)) + 'V' + r1(Yr(lo)); }
      s += '<path d="' + up + '" class="vzspk vzsu"/><path d="' + dn + '" class="vzspk vzsd"/>';
      var d = '', pen = false; for (var k = 0; k < n; k++) { if (B.v[k] == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + r1(X(k)) + ',' + r1(Yv(B.v[k])); pen = true; }
      s += '<path d="' + d + '" class="vzln"/>';
      var y0 = new Date(S.t[0] * 1000).getUTCFullYear(), y1 = new Date(S.t[n - 1] * 1000).getUTCFullYear(), stp = W < 480 ? 2 : 1;
      for (var yr = y0 + 1; yr <= y1; yr += stp) { var t = Date.UTC(yr, 0, 1) / 1000, ix = (t - S.t[0]) / (S.t[n - 1] - S.t[0]) * (n - 1); s += tx(X(ix), H - Bm + 16, String(yr), 'vzax num', 'middle') + line(X(ix), H - Bm, X(ix), H - Bm + 4, 'vzaxl'); }
      s += line(L, H - Bm, W - R, H - Bm, 'vzaxl') + tx(L + 4, T + 10, 'Daily return (clipped at \u00B120%)', 'vznote') + tx(L + 4, mid + 34, '30-day volatility, annualised', 'vznote');
      var mm = minmax(B.v), px2 = S.t.map(function (tt, j) { return X(j); });
      s += hoverLayer(T, H - Bm) + rect(L, T, W - L - R, H - T - Bm, 'vzov');
      return { svg: svg(W, H, 'Bitcoin daily returns and 30-day volatility, ' + ym(S.t[0]) + ' to ' + ym(S.t[n - 1]) + ': volatility ranged from ' + mm[0].toFixed(0) + '% to ' + mm[1].toFixed(0) + '% a year', s),
        hover: { W: W, px: px2, read: function (j) { return [ymd(S.t[j]), 'Return ' + (B.r[j] == null ? 'n/a' : sgn(B.r[j] * 100, 1) + '%'), '30-day vol ' + (B.v[j] == null ? 'n/a' : B.v[j].toFixed(0) + '%')]; } } };
    }
  });

  def('trend-filter', {
    title: 'The trend test on Bitcoin',
    caption: 'Bitcoin\u2019s price (log scale). Shaded months are those in which the plan\u2019s backtest held Bitcoin; in the rest its share sat in T-bills.',
    source: 'Price: data/BTC_1d.js (Binance Vision BTCUSDT daily closes, from Sep 2019). Months held: data/PLAN_public.js (own backtest weights to Dec 2025; rule: 12-month return above T-bills, quant/bt/T1_common.py).',
    needs: ['BTC_1d', 'PLAN_public'],
    build: function (c) {
      var S = D('BTC_1d'), P = D('PLAN_public'); if (!S || !P) return noData(c.W, 'BTC_1d, PLAN_public');
      var t0 = S.t[0], t1 = S.t[S.t.length - 1], bands = [], on = 0, tot = 0;
      P.months.forEach(function (m) { var e = monthEnd(m.m), b = Date.UTC(+m.m.slice(0, 4), +m.m.slice(5) - 1, 1) / 1000; if (e < t0) return; tot++; if (m.btc > 0) { on++; bands.push({ x0: Math.max(b, t0), x1: Math.min(e + 86400, t1) }); } });
      var step = Math.max(1, Math.round(S.t.length / 900)), x = [], y = [];
      for (var i = 0; i < S.t.length; i += step) { x.push(S.t[i]); y.push(S.c[i]); }
      if (x[x.length - 1] !== t1) { x.push(t1); y.push(S.c[S.c.length - 1]); }
      return lineChart({ W: c.W, x: x, xtime: true, ylog: true, bands: bands, series: [{ y: y, c: 'vzln' }], yfmt: function (v) { return v >= 1000 ? '$' + v / 1000 + 'k' : '$' + v; },
        legend: [{ c: 'vzln', t: 'BTC/USDT close' }, { a: 'vzband', t: 'held by the plan (' + on + ' of ' + tot + ' months to Dec 2025)' }],
        read: function (i) { return [ymd(x[i]), '$' + Math.round(y[i]).toLocaleString('en-US')]; },
        label: 'Bitcoin price from ' + ym(t0) + ' to ' + ym(t1) + ' with the months the plan held it shaded: ' + on + ' of ' + tot + ' months to Dec 2025' });
    }
  });

  function parsePct(s) { var m = /([+\-\u2212]?\d+(?:\.\d+)?)%/.exec(String(s || '')); return m ? parseFloat(m[1].replace('\u2212', '-')) : null; }
  def('market-sparklines', {
    title: 'Markets at a glance',
    caption: 'Last 12 months, from the site\u2019s market snapshot. Price lines only for Bitcoin and Ether, whose Binance data may be shown publicly; other rows show numbers only.',
    source: 'content/market.js (snapshot as of its asof date; ETF figures from a private Yahoo cache, numbers only). Lines: data/BTC_1d.js and data/ETH_1d.js (Binance Vision, CC BY-NC-SA 4.0), last 365 daily closes.',
    needs: ['MARKET', 'BTC_1d', 'ETH_1d'],
    build: function (c) {
      var M = root.MARKET; if (!M || !M.snapshot) return noData(c.W, 'market.js');
      var W = c.W, narrow = W < 520, s = '', y = 8, rh = 36, cols = narrow ? [8, 96, 160, 0] : [8, 210, 300, 380, 460];
      var hd = narrow ? ['Asset', '12 months', 'From high', ''] : ['Asset', '12 months', 'From high', '60-day vol', 'Last 365 days'];
      if (narrow) cols = [8, 92, 156, 222];
      hd.forEach(function (h, i) { if (h) s += tx(cols[i] + (i && i < hd.length - 1 ? 52 : 0), y + 12, h, 'vzh', i && i < hd.length - 1 ? 'end' : null); });
      if (narrow) s += tx(cols[3], y + 12, '365 days', 'vzh');
      y += 20; s += line(8, y, W - 8, y, 'vzaxl');
      M.snapshot.forEach(function (r) {
        var name = String(r.Asset || '').replace(/\s*\(.*$/, ''), ch = parsePct(r['12-month change']), dd = parsePct(r['From all-time high']), vol = parsePct(r['60-day volatility, annualised']);
        var key = /^Bitcoin/.test(r.Asset) ? 'BTC_1d' : /^Ether/.test(r.Asset) ? 'ETH_1d' : null;
        s += tx(8, y + 22, name, 'vzbt vzstrong');
        s += tx(cols[1] + 52, y + 22, ch == null ? 'n/a' : sgn(ch, 1) + '%', 'vzval num ' + cls(ch || 0), 'end');
        s += tx(cols[2] + 52, y + 22, dd == null ? 'n/a' : sgn(dd, 1) + '%', 'vzval num ' + cls(dd || 0), 'end');
        if (!narrow) s += tx(cols[3] + 52, y + 22, vol == null ? 'n/a' : vol.toFixed(1) + '%', 'vzval num', 'end');
        var sx = narrow ? cols[3] : cols[4], sw = W - 8 - sx, Sd = key && D(key);
        if (Sd && sw > 40) {
          var n = Sd.c.length, a = Math.max(0, n - 365), seg = Sd.c.slice(a), mm = minmax(seg), d = '';
          seg.forEach(function (v, i) { d += (i ? 'L' : 'M') + r1(sx + i / (seg.length - 1) * sw) + ',' + r1(y + 30 - (v - mm[0]) / ((mm[1] - mm[0]) || 1) * 22); });
          var chg = seg[seg.length - 1] / seg[0] - 1;
          s += '<path d="' + d + '" class="vzspark ' + (chg >= 0 ? 'vzsu' : 'vzsd') + '"/>';
        } else if (sw > 40) s += tx(sx, y + 22, narrow ? 'no public line' : 'no public price line', 'vznote');
        y += rh; s += line(8, y, W - 8, y, 'vzgrid');
      });
      var endOf = function (k) { var S0 = D(k); return S0 ? ymd(S0.t[S0.t.length - 1]) : 'unknown'; };
      var fl = wrap('As of ' + (M.asof || 'unknown') + '. Historical description, not advice. Lines end ' + endOf('BTC_1d') + ' (BTC) and ' + endOf('ETH_1d') + ' (ETH), the end of each public file.', W - 16, 11);
      s += lines(8, y + 16, fl, 'vznote', null, 13);
      return { svg: svg(W, y + 16 + fl.length * 13, 'Market snapshot as of ' + (M.asof || 'unknown') + ': 12-month change and distance from the high for ' + M.snapshot.length + ' assets, with price lines for Bitcoin and Ether', s) };
    }
  });

  def('crash-history', {
    title: 'The deepest falls in the public data',
    caption: 'Largest peak-to-trough declines found in the site\u2019s public data files, plus one live fund from the report. Bitcoin\u2019s history here starts in Sep 2019, so older crashes are missing.',
    source: 'Own calculation from data/BTC_1d.js and data/ETH_1d.js (Binance Vision daily closes, from Sep 2019) and data/PLAN_public.js (own backtest, net, month-end, Aug 2011-Dec 2025). SVXY: report.md section 4 (live fund, Feb 2018).',
    needs: ['BTC_1d', 'ETH_1d', 'PLAN_public'],
    build: function (c) {
      var rows = [];
      [['BTC_1d', 'Bitcoin', 2], ['ETH_1d', 'Ether', 1]].forEach(function (z) {
        var S = D(z[0]); if (!S) return;
        episodes(S.t, S.c).slice(0, z[2]).forEach(function (e) { rows.push({ t: z[1] + ': ' + ym(e.peak) + ' peak to ' + ym(e.trough) + (e.rec ? ', back by ' + ym(e.rec) : ', not recovered by the file end'), v: -e.depth * 100, txt: num(e.depth * 100, 1) + '%', c: 'vzbar vzneg', vc: 'vzdn' }); });
      });
      var P = planSeries();
      if (P) episodes(P.t, P.eq).slice(0, 2).forEach(function (e) { rows.push({ t: 'Plan (backtest, month-end): ' + ym(e.peak) + ' to ' + ym(e.trough) + (e.rec ? ', back by ' + ym(e.rec) : ''), v: -e.depth * 100, txt: num(e.depth * 100, 1) + '%', c: 'vzbar vzneg', vc: 'vzdn' }); });
      rows.push({ t: 'Short-VIX fund SVXY, Feb 2018 (live; \u221283% on 6 Feb)', v: 93, txt: MINUS + '93%', c: 'vzbar vzneg', vc: 'vzdn' });
      rows.sort(function (a, b) { return b.v - a.v; });
      return barChart({ W: c.W, rows: rows, max: 100, valW: 62, label: 'Deepest declines: ' + rows.map(function (r) { return r.t.split(':')[0] + ' ' + r.txt; }).join('; ') });
    }
  });

  /* =================== 7. Testing ideas =================== */
  def('in-out-sample', {
    title: 'In-sample and out-of-sample',
    caption: 'Rules chosen on one stretch of data must be judged on data they never saw. The plan\u2019s recent period is only a check, because the plan was designed after seeing it.',
    source: 'quant/report/report.md sections 1 and 4 (own backtests, net): plan full period and recent period; volatility targeting (best of 48 settings) out of sample.',
    build: function (c) {
      var W = c.W, s = '', y = 8, x0 = 8, x1 = W - 8, t0 = 2011 + 7 / 12, t1 = 2027, X = function (t) { return x0 + (t - t0) / (t1 - t0) * (x1 - x0); }, sp = 2022 + 4 / 12;
      s += rect(X(t0), y + 18, X(sp) - X(t0) - 2, 26, 'vzbar vzmutb', 3) + rect(X(sp), y + 18, X(t1) - X(sp), 26, 'vzbar', 3);
      s += tx(X(t0) + 6, y + 35, 'Aug 2011', 'vzbl num') + tx(X(sp) + 6, y + 35, W < 480 ? 'May 22' : 'May 2022', 'vzbl vzblc num') + tx(X(t1) - 6, y + 35, W < 480 ? 'Dec 26' : 'Dec 2026', 'vzbl vzblc num', 'end');
      s += tx(x0, y + 10, 'Data used to build and pick the rules', 'vznote') + tx(x1, y + 60, 'Recent period (a check)', 'vznote', 'end');
      y += 74;
      var blocks = [['Full period, Aug 2011-Dec 2026', '{{KEY.plan_cagr}}/yr, Sharpe {{KEY.plan_sharpe}}, worst {{KEY.plan_maxdd}} (net)'], ['Recent period, May 2022-Dec 2026', '{{KEY.recent_cagr}}/yr, Sharpe {{KEY.recent_sharpe}}: lower, as expected once the easy early Bitcoin years drop out. Not a true out-of-sample test.'],
        ['A real out-of-sample result', 'Volatility targeting: best of 48 settings chosen in sample earned 39.2%/yr, but out of sample its Sharpe was 0.88 against 0.95 for simply holding 1.2x the plan.'], ['The honest test from now on', 'Each new month of live or paper trading is data the plan has never seen. Track it in the journal.']];
      blocks.forEach(function (b, i) { var l = wrap(b[1], W - 32, 12); s += rect(8, y, W - 16, 26 + l.length * 15, 'vzbox' + (i === 3 ? ' vzbox-k' : ''), 6) + tx(16, y + 18, b[0], 'vzbt vzstrong') + lines(16, y + 34, l, 'vzbt'); y += 34 + l.length * 15; });
      return { svg: svg(W, y, 'Timeline: full backtest Aug 2011 to Dec 2026, {{KEY.plan_cagr}} a year, Sharpe {{KEY.plan_sharpe}}; recent period May 2022 to Dec 2026, {{KEY.recent_cagr}} a year, Sharpe {{KEY.recent_sharpe}}', s) };
    }
  });

  def('overfitting', {
    title: 'Overfitting: in-sample results shrink out of sample',
    caption: 'Pairs of results from the report: the version that looked best on the data used to choose it, then the same rule on data it had not seen. Some held up; the best-looking one flipped sign.',
    source: 'quant/report/report.md section 4 (own backtests, net of default costs): BTC volatility breakout (daily), BTC hourly volume spike (2017-2026), SPY RSI(2) dip-buy and SPY turn of the month (1993-2026). About 630 variants tested; all 214 order-flow variants lost money.',
    build: function (c) {
      var pairs = [['BTC volatility breakout', 28.8, -6.5], ['BTC hourly volume spike, hold 24h', 18, 10], ['SPY RSI(2) dip-buy', 46, 23], ['SPY turn of the month', 25.7, 24.4]], rows = [];
      pairs.forEach(function (p) { rows.push({ head: true, t: p[0] }); rows.push({ t: 'In sample', v: p[1], txt: sgn(p[1], 1) + ' bp/trade', c: 'vzbar vzmutb' }); rows.push({ t: 'Out of sample', v: Math.abs(p[2]), txt: sgn(p[2], 1) + ' bp/trade', c: p[2] < 0 ? 'vzbar vzneg' : 'vzbar', vc: p[2] < 0 ? 'vzdn' : '' }); });
      return barChart({ W: c.W, rows: rows, max: 50, valW: 104, foot: 'Bars show size; the sign is in the number. A minus means the rule lost money per trade after costs.', label: 'In-sample versus out-of-sample, basis points per trade: BTC volatility breakout +28.8 then minus 6.5; BTC volume spike +18 then +10; SPY RSI(2) +46 then +23; SPY turn of the month +25.7 then +24.4' });
    }
  });

  def('options-payoff', {
    title: 'Option payoff at expiry',
    caption: 'Profit or loss per share at expiry for one option, strike 100 and premium 4. Illustration. Buyers risk the premium; a put seller can lose almost the full strike.',
    source: 'Illustration (strike 100, premium 4, made-up numbers). Payoff formulas: call max(S \u2212 K, 0), put max(K \u2212 S, 0), minus or plus the premium. Selling volatility: report.md section 4 (put-writing, SVXY).',
    controls: [{ k: 'type', label: 'Position', type: 'seg', options: [['lc', 'Buy a call'], ['lp', 'Buy a put'], ['sp', 'Sell a put']], v: 'lc' }],
    build: function (c) {
      var K = 100, pr = 4, ty = c.p.type, x = [], y = [];
      for (var S = 70; S <= 130; S += 1) { x.push(S); y.push(ty === 'lc' ? Math.max(S - K, 0) - pr : ty === 'lp' ? Math.max(K - S, 0) - pr : pr - Math.max(K - S, 0)); }
      var be = ty === 'lc' ? K + pr : K - pr, name = { lc: 'Long call', lp: 'Long put', sp: 'Short put' }[ty];
      var info = ty === 'lc' ? 'max loss ' + MINUS + pr + ', upside open' : ty === 'lp' ? 'max loss ' + MINUS + pr + ', max gain +' + (K - pr) : 'max gain +' + pr + ', max loss ' + MINUS + (K - pr) + ' if the price goes to 0';
      return lineChart({ W: c.W, x: x, series: [{ y: y, c: 'vzln' }], zero: true, yinclude: [-30, 30], xfmt: function (v) { return String(v); }, yfmt: function (v) { return sgn(v, 0); }, xstep: 10,
        marks: [{ x: be, y: 0, t: 'break-even ' + be, c: 'vzdot', dy: ty === 'lc' ? -8 : 18 }, { x: K, y: ty === 'sp' ? pr : -pr, t: 'strike 100', c: 'vzdot vzacc', dy: ty === 'sp' ? -8 : 18 }],
        legend: [{ c: 'vzln', t: name + ': ' + info }], ylabel: 'P/L per share',
        read: function (i) { return ['Price at expiry ' + x[i], 'P/L ' + sgn(y[i], 0) + ' per share']; },
        label: name + ' payoff at expiry, strike 100, premium 4 (illustration): break-even ' + be + ', ' + info });
    }
  });

  /* =================== 7. A small account in dirhams (run 7, V2): AED 1,000 at 15 =================== */
  var AED_USD = 3.6725; // fixed UAE peg, AED per USD
  function aed(v, d) { var a = Math.abs(v), s = a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : d ? a.toFixed(d) : Math.round(a).toLocaleString('en-US'); return (v < 0 && +s.replace(/[^0-9.]/g, '') !== 0 ? MINUS : '') + 'AED ' + s; }
  function aedAx(v) { var a = Math.abs(v); return (v < 0 ? MINUS : '') + (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(a / 1000) + 'k' : Math.round(a).toLocaleString('en-US')); }
  function keyPct(k, dflt) { var s = K(k); if (s == null) return dflt; var m = /([\-\u2212]?)\s*(\d+(?:\.\d+)?)/.exec(s); return m ? (m[1] ? -1 : 1) * parseFloat(m[2]) : dflt; }
  // AED paths: data/SMALL_public.js (Q1's small-account backtest: broker fees, Bitcoin from 18) when loaded, else data/PLAN_public.js (plan only). Public data ends Dec 2025.
  var VERS = [['band', 'full_band_ibkr', 'Full plan, 10-point band'], ['monthly', 'full_monthly_ibkr', 'Full plan, monthly'], ['ndx', 'ndx_tbill_ibkr', 'Nasdaq-only trend']];
  function aedBase() {
    var S = root.DATA && root.DATA.SMALL;
    if (S && S.months && S.series && S.months.length > 12) {
      var p0 = String(S.months[0]).split('-'), pm = new Date(Date.UTC(+p0[0], +p0[1] - 2, 1)), start = pm.getUTCFullYear() + '-' + ('0' + (pm.getUTCMonth() + 1)).slice(-2);
      var get = function (k) { var x = S.series[k]; return x && x.aed && x.aed.length === S.months.length ? [1000].concat(x.aed.map(Number)) : null; }, VV = {}, nV = 0;
      VERS.forEach(function (z) { var a = get(z[1] + '_0'); if (a) { nV++; VV[z[0]] = { v0: a, v250: get(z[1] + '_250'), label: z[2], full: S.series[z[1] + '_0'].label, trades: (S.series[z[1] + '_0'].trades || []).reduce(function (q, b) { return q + (+b || 0); }, 0) }; } });
      Object.keys(S.series).forEach(function (k) { // optional Nasdaq-100 buy-and-hold run (any key or label with "hold" and Nasdaq/NDX/QQQ/CNDX, no savings)
        var t = k + ' ' + (S.series[k].label || ''); if (VV.hold || !/hold/i.test(t) || !/ndx|nasdaq|qqq|cndx/i.test(t) || /_250$|a month/i.test(t)) return;
        var a = get(k); if (a) VV.hold = { v0: a, v250: get(k.replace(/_0$/, '_250')), label: 'Nasdaq-100 bought and held', full: S.series[k].label };
      });
      if (nV) return { src: 'SMALL', months: [start].concat(S.months), V: VV, dep250: get('deposits_250') };
    }
    var P = D('PLAN_public'); if (!P || !P.months) return null;
    var months = ['2011-07'], r = [];
    P.months.forEach(function (x) { months.push(x.m); r.push(+x.ret || 0); });
    return { src: 'PLAN_public', months: months, V: { plan: { v0: grow(r, 1000, 0).v, v250: null, label: 'Plan', full: 'Plan (own backtest, net of normal-size costs)' } }, dep250: null };
  }
  function ver(B, key) { return B.V[key] || B.V.band || B.V.monthly || B.V.plan || B.V[Object.keys(B.V)[0]]; }
  // value path for a monthly saving s: exact for s = 0 and s = 250 (Q1's runs); other amounts scale the AED 250 run linearly (approximation)
  function pathOf(B, x, s) {
    if (!x) return null;
    if (x.v250) return x.v0.map(function (a, i) { return a + s / 250 * (x.v250[i] - a); });
    var r = []; for (var i = 1; i < x.v0.length; i++) r.push(x.v0[i] / x.v0[i - 1] - 1); return grow(r, 1000, s).v;
  }
  function depOf(B, s) { if (B.dep250) return B.dep250.map(function (d) { return 1000 + s / 250 * (d - 1000); }); return B.months.map(function (m, i) { return 1000 + s * i; }); }
  function retsOf(x) { var r = []; for (var i = 1; i < x.v0.length; i++) r.push(x.v0[i] / x.v0[i - 1] - 1); return r; }
  function srcLine(B) { return B && B.src === 'SMALL' ? 'Data: data/SMALL_public.js (own small-account backtest: broker fees, FX, Bitcoin only from age 18; public data to ' + mlab(B.months[B.months.length - 1]) + ').' : 'Data: data/PLAN_public.js (plan only, normal-size costs, to Dec 2025; data/SMALL_public.js not loaded).'; }
  function srcNow() { return srcLine(aedBase()); }
  function grow(r, start, save) { var v = [start], dep = [start], x = start, d = start; for (var i = 0; i < r.length; i++) { x = x * (1 + (r ? r[i] : 0)) + save; d += save; v.push(x); dep.push(d); } return { v: v, dep: dep }; }
  function mlab(m) { var p = m.split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
  function withNote(res, txt, W) { // add a muted line under a chart (used for the data source)
    var m = /viewBox="0 0 (\d+) (\d+)"/.exec(res.svg); if (!m) return res;
    var H = +m[2], ls = wrap(txt, W - 16, 11), add = ls.length * 13 + 6, H2 = H + add;
    res.svg = res.svg.replace('viewBox="0 0 ' + m[1] + ' ' + H + '" width="' + m[1] + '" height="' + H + '"', 'viewBox="0 0 ' + m[1] + ' ' + H2 + '" width="' + m[1] + '" height="' + H2 + '"').replace(/<\/svg>$/, lines(8, H + 10, ls, 'vznote', null, 13) + '</svg>');
    return res;
  }

  def('aed-growth', {
    title: 'AED 1,000 since 2011, with savings each month',
    caption: function () { var B = aedBase(); return 'What AED 1,000 became in the plan\u2019s backtest (net of modelled costs, monthly), next to ' + (B && B.V.ndx ? 'a Nasdaq-only version and ' : '') + 'cash kept at home (no interest). The slider adds the same saving at the end of every month. Past results, not a promise. ' + srcLine(B); },
    source: 'Own backtest, net of modelled costs (QQQ 3 bp, BTC 10 bp per side), monthly, public data Aug 2011-Dec 2025; headline to Dec 2026: {{KEY.plan_cagr}} a year ({{KEY.period}}). AED at the fixed 3.6725 per USD. Cash line: no interest.',
    needs: ['PLAN_public'], want: ['SMALL'],
    controls: [{ k: 'save', label: 'Saved each month', min: 0, max: 500, step: 25, v: 0, fmt: function (v) { return 'AED ' + v; } },
      { k: 'ver', label: 'Plan version', type: 'seg', options: [['band', '10-point band'], ['monthly', 'Monthly']], v: 'band' },
      { k: 'sc', label: 'Scale', type: 'seg', options: [['lin', 'Normal'], ['log', 'Log']], v: 'lin' }],
    calc: function (c) {
      var B = aedBase(); if (!B) return null;
      var s = +c.p.save || 0, xp = ver(B, c.p.ver), xn = B.V.ndx || null;
      var pl = { v: pathOf(B, xp, s) }, na = xn && xn !== xp ? { v: pathOf(B, xn, s) } : null, ca = { v: depOf(B, s) }, bh = B.V.hold ? { v: pathOf(B, B.V.hold, s) } : null;
      B.lab = { plan: B.src === 'SMALL' ? xp.label : 'Plan', nas: na ? xn.label + ' (T-bill fund when out)' : null, cash: 'Cash (no interest)' };
      return { B: B, s: s, pl: pl, na: na, ca: ca, bh: bh, t: B.months.map(monthEnd), n: B.months.length, approx: B.src === 'SMALL' && s && s !== 250 };
    },
    build: function (c) {
      var A = this.calc(c); if (!A) return noData(c.W, 'PLAN_public');
      var n = A.n - 1, B = A.B, ser = [{ y: A.ca.v, c: 'vzln3' }], lg = [{ c: 'vzln', t: B.lab.plan + ': ' + aed(A.pl.v[n]) }];
      if (A.na) { ser.push({ y: A.na.v, c: 'vzlnq' }); lg.push({ c: 'vzlnq', t: 'Nasdaq-only trend: ' + aed(A.na.v[n]) }); }
      if (A.bh) { ser.push({ y: A.bh.v, c: 'vzlnb' }); lg.push({ c: 'vzlnb', t: 'Nasdaq-100 bought and held: ' + aed(A.bh.v[n]) }); }
      ser.push({ y: A.pl.v, c: 'vzln' }); lg.push({ c: 'vzln3', t: (A.s ? 'Money put in' : B.lab.cash) + ': ' + aed(A.ca.v[n]) });
      var res = lineChart({ W: c.W, x: A.t, xtime: true, ylog: c.p.sc === 'log', series: ser, yfmt: aedAx, padL: 56, legend: lg, ylabel: 'AED',
        read: function (i) { var r = [mlab(B.months[i]), B.lab.plan + ' ' + aed(A.pl.v[i])]; if (A.na) r.push('Nasdaq trend ' + aed(A.na.v[i])); r.push((A.s ? 'Put in ' : 'Cash ') + aed(A.ca.v[i])); return r; },
        label: 'AED 1,000 from ' + mlab(B.months[0]) + ' to ' + mlab(B.months[n]) + (A.s ? ' plus AED ' + A.s + ' a month' : '') + ': ' + B.lab.plan + ' ' + aed(A.pl.v[n]) + (A.na ? ', Nasdaq-only trend ' + aed(A.na.v[n]) : '') + ', money put in ' + aed(A.ca.v[n]) + ' (own backtest, net, past results)' });
      return withNote(res, (A.bh ? '' : 'Nasdaq-100 bought and held is not drawn: the public data has no buy-and-hold run yet (raw Yahoo prices cannot be shared). ') + (A.approx ? 'Savings other than AED 0 or 250 a month scale the AED 250 run (approximation). ' : '') + srcLine(B), c.W);
    },
    table: function (c) {
      var A = this.calc(c); if (!A) return null; var rows = [], B = A.B;
      for (var i = 0; i < A.n; i++) { var m = B.months[i]; if (i && !/-12$/.test(m) && i !== A.n - 1) continue; var r = [mlab(m), aed(A.pl.v[i])]; if (A.na) r.push(aed(A.na.v[i])); if (A.bh) r.push(aed(A.bh.v[i])); r.push(aed(A.ca.v[i])); rows.push(r); }
      return { cap: 'AED 1,000' + (A.s ? ' plus AED ' + A.s + ' a month' : '') + ', value at each year end', cols: ['Month', B.lab.plan].concat(A.na ? [B.lab.nas] : []).concat(A.bh ? ['Nasdaq-100 bought and held'] : []).concat([A.s ? 'Money put in' : B.lab.cash]), rows: rows, note: 'Own backtest, net of modelled costs. ' + srcLine(B) };
    }
  });

  def('aed-underwater', {
    title: 'How far AED 1,000 fell below its last high',
    caption: function () { return 'The plan\u2019s drops in dirhams: how far the account sat below its highest value so far, month by month, for AED 1,000 invested in Aug 2011. Month-end values only; the headline worst drop, {{KEY.plan_maxdd}}, uses daily values to Dec 2026. ' + srcNow(); },
    source: 'Own backtest, net of modelled costs, monthly (data/PLAN_public.js or data/SMALL_public.js, public data to Dec 2025). Headline worst drop {{KEY.plan_maxdd}}: {{KEY.source}}.',
    needs: ['PLAN_public'], want: ['SMALL'],
    controls: [{ k: 'u', label: 'Show', type: 'seg', options: [['aed', 'AED'], ['pct', 'Percent']], v: 'aed' }],
    calc: function (c) {
      var B = aedBase(); if (!B) return null;
      function uw(x) { if (!x) return null; var g = x.v0, pk = -Infinity, a = [], p = [], peak = []; g.forEach(function (v) { pk = Math.max(pk, v); a.push(v - pk); p.push((v / pk - 1) * 100); peak.push(pk); }); return { v: g, a: a, p: p, peak: peak }; }
      var xp = ver(B, 'band'), xn = B.V.ndx && B.V.ndx !== xp ? B.V.ndx : null;
      return { B: B, pl: uw(xp), na: uw(xn), t: B.months.map(monthEnd), lp: B.src === 'SMALL' ? xp.label : 'Plan' };
    },
    build: function (c) {
      var A = this.calc(c); if (!A) return noData(c.W, 'PLAN_public');
      var B = A.B, isA = c.p.u !== 'pct', key = isA ? 'a' : 'p', f = isA ? function (v) { return aed(v); } : function (v) { return num(v, 1) + '%'; };
      var wi = 0; A.pl[key].forEach(function (v, i) { if (v < A.pl[key][wi]) wi = i; });
      var wp = 0; A.pl.p.forEach(function (v) { if (v < wp) wp = v; });
      var ser = [], lg = [{ c: 'vzln', t: (c.W < 480 ? 'Plan' : A.lp) + ', worst ' + f(A.pl[key][wi]) + (c.W < 480 ? '' : ' (' + mlab(B.months[wi]) + ')') }];
      if (A.na) { ser.push({ y: A.na[key], c: 'vzlnq' }); var wn = Math.min.apply(null, A.na[key]); lg.push({ c: 'vzlnq', t: (c.W < 480 ? 'Nasdaq trend' : 'Nasdaq-only trend') + ', worst ' + f(wn) }); }
      ser.push({ y: A.pl[key], c: 'vzln', area: 'vzarea' });
      var res = lineChart({ W: c.W, x: A.t, xtime: true, series: ser, yinclude: [0], yfmt: isA ? aedAx : function (v) { return Math.round(v) + '%'; }, padL: 56, legend: lg, ylabel: isA ? 'AED below the high' : 'Below the high',
        marks: (function () { var mk = [{ x: A.t[wi], y: A.pl[key][wi], t: f(A.pl[key][wi]), c: 'vzdot vzdn', dy: 4 }], wj = 0; A.pl.p.forEach(function (v, i) { if (v < A.pl.p[wj]) wj = i; }); if (wj !== wi) mk.push({ x: A.t[wj], y: A.pl[key][wj], t: num(A.pl.p[wj], 1) + '% (' + mlab(B.months[wj]) + ')', c: 'vzdot vzdn', dy: 4 }); return mk; })(),
        read: function (i) { return [mlab(B.months[i]), 'Value ' + aed(A.pl.v[i]) + ', high ' + aed(A.pl.peak[i]), 'Below the high: ' + aed(A.pl.a[i]) + ' (' + num(A.pl.p[i], 1) + '%)']; },
        label: 'AED 1,000 in the plan from Aug 2011: the deepest month-end fall below the previous high was ' + aed(A.pl.a[wi]) + ' in ' + mlab(B.months[wi]) + '; the worst in percent was ' + num(wp, 1) + '% (own backtest, net, month-end values)' });
      return withNote(res, 'Month-end values, so short dips inside a month do not show. Headline worst drop (daily, to Dec 2026): {{KEY.plan_maxdd}}. ' + srcLine(B), c.W);
    },
    table: function (c) {
      var A = this.calc(c); if (!A) return null; var B = A.B, ep = episodes(A.t, A.pl.v).slice(0, 5);
      var at = function (t) { for (var i = 0; i < A.t.length; i++) if (A.t[i] === t) return i; return -1; };
      return { cap: 'The five deepest falls of AED 1,000 in the plan (month-end values)', cols: ['Fall', 'High', 'Low', 'AED lost from the high', 'Percent', 'Back above the high'],
        rows: ep.map(function (e, k) { var ip = at(e.peak), it = at(e.trough); return [String(k + 1), mlab(B.months[ip]) + ' (' + aed(A.pl.v[ip]) + ')', mlab(B.months[it]) + ' (' + aed(A.pl.v[it]) + ')', aed(A.pl.v[it] - A.pl.v[ip]), num(e.depth * 100, 1) + '%', e.rec ? ym(e.rec) : 'not yet (data ends ' + mlab(B.months[B.months.length - 1]) + ')']; }), note: 'Own backtest, net of modelled costs. ' + srcLine(B) };
    }
  });

  // fee rules per order (USD) from research/notes/R3.md rows 9, 13, 15, 16, 19 (firms' own pages, read 1 Jan 2027)
  var BROKERS = [
    { t: 'IBKR, CNDX on the London Stock Exchange (Tiered)', leg: 'etf', f: function (o) { return Math.max(1.70, 0.0005 * o); }, n: '0.05%, minimum USD 1.70 a trade, plus LSE fees (not included)' },
    { t: 'IBKR, US ETF (Fixed)', leg: 'etf', f: function (o) { return Math.min(1.00, 0.01 * o); }, n: 'USD 0.005 a share, minimum USD 1.00, at most 1% of the trade' },
    { t: 'Sarwa Trade, US ETF', leg: 'etf', f: function (o) { return Math.max(1.00, 0.0025 * o); }, n: 'the greater of USD 1 or 0.25%' },
    { t: 'Baraka, US ETF', leg: 'etf', free: 1, f: function () { return 1.00; }, n: '1 free trade a month, then USD 1' },
    { t: 'eToro, ETF', leg: 'etf', f: function () { return 0; }, n: 'no commission in eToro\u2019s own example; about 0.82% on an AED card deposit (not included)' },
    { t: 'OKX Middle East, Bitcoin (taker)', leg: 'btc', f: function (o) { return 0.006 * o; }, n: '0.60% of the trade (0.40% maker)' }];
  function planTrades(rule) { // trade sizes (share of the account) per month from the plan's month-end target weights; drift between months ignored
    var P = D('PLAN_public'); if (!P || !P.months) return null;
    var out = { etf: [], btc: [], years: P.months.length / 12 }, prev = { qqq: 0, btc: 0 }, last = { qqq: 0, btc: 0 };
    P.months.forEach(function (r, i) {
      [['qqq', 'etf'], ['btc', 'btc']].forEach(function (a) {
        var w = +r[a[0]] || 0, ch = Math.abs(w - prev[a[0]]);
        if (rule === 'm') { if (ch > 0.0005) out[a[1]].push({ i: i, w: ch }); }
        else if (rule === 'q') { if (i % 3 === 0) { var d = Math.abs(w - last[a[0]]); if (d > 0.0005) out[a[1]].push({ i: i, w: d }); last[a[0]] = w; } }
        else if ((w > 0) !== (prev[a[0]] > 0)) out[a[1]].push({ i: i, w: ch });
        prev[a[0]] = w;
      });
    });
    return out;
  }
  def('fee-drag', {
    title: 'What fees take from a small account, in dirhams',
    caption: 'Yearly trading fees for the plan\u2019s orders at each firm, for the account size and trading rule you pick. Small accounts pay the minimum fee on every order, so fewer orders matter more than a low percentage. All of these firms need you to be 18 or older.',
    source: 'Fee rules: research/notes/R3.md rows 9, 13, 15, 16 and 19 (IBKR, Sarwa, Baraka, eToro, OKX Middle East pages, read 1 Jan 2027, tier B). Orders: own arithmetic from the plan\u2019s month-end weights in data/PLAN_public.js (Aug 2011-Dec 2025). AED at 3.6725 per USD. Spreads, FX and exchange fees not included.',
    needs: ['PLAN_public'],
    controls: [{ k: 'rule', label: 'Trade', type: 'seg', options: [['m', 'Every month'], ['q', 'Every 3 months'], ['s', 'Only when the signal changes']], v: 'm' },
      { k: 'acct', label: 'Account', type: 'seg', options: [[1000, 'AED 1,000'], [2500, 'AED 2,500'], [5000, 'AED 5,000'], [10000, 'AED 10,000']], v: 1000 }],
    calc: function (c) {
      var T = planTrades(c.p.rule); if (!T) return null; var A = +c.p.acct || 1000, usdA = A / AED_USD;
      var rows = BROKERS.map(function (b) {
        var tr = T[b.leg], fee = 0, seen = {};
        tr.forEach(function (x) { var o = x.w * usdA, f = b.f(o); if (b.free) { if (!seen[x.i]) { seen[x.i] = 1; f = 0; } } fee += f; });
        var yr = fee / T.years * AED_USD; return { b: b, aed: yr, pct: yr / A * 100, orders: tr.length / T.years };
      });
      return { T: T, A: A, rows: rows };
    },
    build: function (c) {
      var R = this.calc(c); if (!R) return noData(c.W, 'PLAN_public');
      var ruleT = { m: 'every month', q: 'every 3 months', s: 'only when the signal changes' }[c.p.rule], mx = Math.max.apply(null, R.rows.map(function (r) { return r.aed; }));
      var rows = [{ head: true, t: 'Nasdaq-100 ETF orders (about ' + R.rows[0].orders.toFixed(1) + ' a year)' }];
      R.rows.forEach(function (r, i) {
        if (r.b.leg === 'btc') rows.push({ head: true, t: 'Bitcoin orders (about ' + r.orders.toFixed(1) + ' a year)' });
        rows.push({ t: r.b.t, v: r.aed, txt: aed(r.aed, r.aed < 100 ? 1 : 0) + ' (' + r.pct.toFixed(1) + '%)', c: r.pct >= 2 ? 'vzbar vzneg' : 'vzbar', note: r.b.n });
      });
      return barChart({ W: c.W, rows: rows, max: Math.max(1, mx), valW: 120,
        foot: 'Fees a year on an account of ' + aed(R.A) + ', trading ' + ruleT + '. The plan needs both parts: add the Bitcoin row to one ETF row. For comparison, the course\u2019s forward guess is 10-25% a year before fees.',
        label: 'Yearly fees on ' + aed(R.A) + ' trading ' + ruleT + ': ' + R.rows.map(function (r) { return r.b.t + ' ' + aed(r.aed, 1) + ' (' + r.pct.toFixed(1) + '%)'; }).join('; ') });
    },
    table: function (c) {
      var R = this.calc(c); if (!R) return null;
      return { cap: 'Fees a year on ' + aed(R.A) + ' (own arithmetic)', cols: ['Firm and product', 'Orders a year', 'Fees a year', 'Share of the account', 'Fee rule'],
        rows: R.rows.map(function (r) { return [r.b.t, r.orders.toFixed(1), aed(r.aed, 2), r.pct.toFixed(2) + '%', r.b.n]; }), note: 'Order sizes come from the plan\u2019s month-end weights (drift between months ignored). Spreads, FX and exchange fees are not included.' };
    }
  });

  function fanCalc(r, save, months, paths, seed) {
    var rnd = mulberry(seed), n = r.length, qs = [0.05, 0.25, 0.5, 0.75, 0.95], cols = [], below = 0, dep = 1000 + save * months;
    for (var m = 0; m <= months; m++) cols.push(new Array(paths));
    for (var p = 0; p < paths; p++) { var v = 1000; cols[0][p] = v; for (var k = 1; k <= months; k++) { v = v * (1 + r[Math.floor(rnd() * n)]) + save; cols[k][p] = v; } if (v < dep) below++; }
    var out = qs.map(function () { return []; });
    cols.forEach(function (a) { a.sort(function (x, y) { return x - y; }); qs.forEach(function (q, j) { out[j].push(a[Math.min(paths - 1, Math.floor(q * paths))]); }); });
    return { q: out, below: below / paths, dep: dep };
  }
  def('outcome-fan', {
    title: 'AED 1,000 over 5 or 10 years: history replayed, not a forecast',
    caption: function () { return 'We replayed the plan\u2019s own past months (the 10-point band version when data/SMALL_public.js is loaded) in random order 1,000 times. The bands show where the middle half and the middle 90% of replays ended. It reuses one lucky-looking history (the backtest made {{KEY.plan_cagr}} a year), so real results could be much lower: the course\u2019s guess is {{KEY.forward}}. ' + srcNow(); },
    source: 'Bootstrap (months drawn at random with replacement, seed fixed) of the plan\u2019s monthly net returns, own backtest, Aug 2011-Dec 2025 (data/PLAN_public.js or data/SMALL_public.js). Own calculation. Not a forecast.',
    needs: ['PLAN_public'], want: ['SMALL'],
    controls: [{ k: 'save', label: 'Saved each month', min: 0, max: 500, step: 25, v: 0, fmt: function (v) { return 'AED ' + v; } },
      { k: 'yrs', label: 'Years', type: 'seg', options: [[5, '5 years'], [10, '10 years']], v: 10 }],
    calc: function (c) { var B = aedBase(); if (!B) return null; var yrs = +c.p.yrs === 5 ? 5 : 10, s = +c.p.save || 0; return { B: B, yrs: yrs, s: s, F: fanCalc(retsOf(ver(B, 'band')), s, yrs * 12, 1000, 20270101) }; },
    build: function (c) {
      var A = this.calc(c); if (!A) return noData(c.W, 'PLAN_public');
      var Q = A.F.q, N = A.yrs * 12, x = [], dep = [];
      for (var m = 0; m <= N; m++) { x.push(m / 12); dep.push(1000 + A.s * m); }
      var res = lineChart({ W: c.W, x: x, ylog: true, series: [{ y: dep, c: 'vzln3' }, { y: Q[2], c: 'vzln' }], ranges: [{ lo: Q[0], hi: Q[4], c: 'vzfan1' }, { lo: Q[1], hi: Q[3], c: 'vzfan2' }], yfmt: aedAx, padL: 56, xstep: A.yrs === 5 ? 1 : 2, xfmt: function (v) { return v + 'y'; },
        legend: [{ a: 'vzfan1', t: 'Middle 90% of replays' }, { a: 'vzfan2', t: 'Middle half' }, { c: 'vzln', t: 'Middle replay: ' + aed(Q[2][N]) }, { c: 'vzln3', t: 'Money put in: ' + aed(dep[N]) }], ylabel: 'AED, log scale. History replayed, not a forecast',
        read: function (i) { return ['After ' + (i / 12).toFixed(1) + ' years', '90% range ' + aed(Q[0][i]) + NDASH + aed(Q[4][i]), 'Middle ' + aed(Q[2][i]), 'Put in ' + aed(dep[i])]; },
        label: 'History replayed, not a forecast: AED 1,000' + (A.s ? ' plus AED ' + A.s + ' a month' : '') + ' after ' + A.yrs + ' years, middle replay ' + aed(Q[2][N]) + ', middle 90% from ' + aed(Q[0][N]) + ' to ' + aed(Q[4][N]) + '; ' + Math.round(A.F.below * 100) + '% of replays ended below the money put in' });
      return withNote(res, Math.round(A.F.below * 100) + '% of replays ended below the ' + aed(A.F.dep) + ' put in. Replays reuse the backtest\u2019s months, so they cannot show a crash worse than the ones in it. ' + srcLine(A.B), c.W);
    },
    table: function (c) {
      var rows = [], B0 = aedBase(); if (!B0) return null; var s = +c.p.save || 0;
      [5, 10].forEach(function (y) { var F = fanCalc(retsOf(ver(B0, 'band')), s, y * 12, 1000, 20270101), N = y * 12; rows.push([y + ' years', aed(1000 + s * N), aed(F.q[0][N]), aed(F.q[1][N]), aed(F.q[2][N]), aed(F.q[3][N]), aed(F.q[4][N]), Math.round(F.below * 100) + '%']); });
      return { cap: 'AED 1,000' + (s ? ' plus AED ' + s + ' a month' : '') + ': history replayed 1,000 times, not a forecast', cols: ['After', 'Money put in', 'Low (5th of 100)', '25th of 100', 'Middle', '75th of 100', 'High (95th of 100)', 'Ended below money put in'], rows: rows, note: 'Bootstrap of the plan\u2019s monthly net backtest returns. ' + srcLine(B0) };
    }
  });

  def('aed-compounding', {
    title: 'Your own numbers: start amount, savings, return and years',
    caption: 'Steady growth at the yearly return you pick, with savings added every month. The shaded band runs from 10% to 25% a year, the course\u2019s forward guess (judgment, not a backtest). Real years are uneven: some lose money.',
    source: 'Arithmetic (monthly compounding, savings at the end of each month). Forward guess {{KEY.forward}}: quant/report/report.md section 1. Backtest {{KEY.plan_cagr}} a year ({{KEY.period}}, {{KEY.label}}).',
    controls: [{ k: 'a0', label: 'Start', min: 0, max: 10000, step: 100, v: 1000, fmt: function (v) { return 'AED ' + Math.round(v).toLocaleString('en-US'); } },
      { k: 'save', label: 'Saved each month', min: 0, max: 1000, step: 25, v: 100, fmt: function (v) { return 'AED ' + v; } },
      { k: 'rate', label: 'Return per year', min: 0, max: 40, step: 1, v: 15, fmt: function (v) { return v + '%'; } },
      { k: 'yrs', label: 'Years', min: 1, max: 40, step: 1, v: 10, fmt: function (v) { return v + (v === 1 ? ' year' : ' years'); } }],
    calc: function (c) {
      var A0 = +c.p.a0 || 0, s = +c.p.save || 0, n = Math.max(1, +c.p.yrs || 1), f = function (r) { var g = Math.pow(1 + r, 1 / 12) - 1, v = A0, out = [v]; for (var m = 1; m <= n * 12; m++) { v = v * (1 + g) + s; if (m % 12 === 0) out.push(v); } return out; };
      var x = [], dep = []; for (var y = 0; y <= n; y++) { x.push(y); dep.push(A0 + s * 12 * y); }
      return { A0: A0, s: s, n: n, x: x, dep: dep, me: f(c.p.rate / 100), lo: f(0.10), hi: f(0.25) };
    },
    build: function (c) {
      var A = this.calc(c), n = A.n;
      return lineChart({ W: c.W, x: A.x, series: [{ y: A.dep, c: 'vzln3' }, { y: A.lo, c: 'vzln2' }, { y: A.hi, c: 'vzln2' }, { y: A.me, c: 'vzln' }], ranges: [{ lo: A.lo, hi: A.hi, c: 'vzband' }], yinclude: [0], yfmt: aedAx, padL: 56, xfmt: function (v) { return v + 'y'; }, xstep: n <= 10 ? (n <= 5 ? 1 : 2) : n <= 20 ? 5 : 10,
        legend: [{ c: 'vzln', t: c.p.rate + '% a year: ' + aed(A.me[n]) }, { a: 'vzband', t: '10% to 25% a year: ' + aed(A.lo[n]) + NDASH + aed(A.hi[n]) }, { c: 'vzln3', t: 'Money put in: ' + aed(A.dep[n]) }], ylabel: 'AED',
        read: function (i) { return ['Year ' + i, c.p.rate + '%: ' + aed(A.me[i]), '10%' + NDASH + '25%: ' + aed(A.lo[i]) + NDASH + aed(A.hi[i]), 'Put in ' + aed(A.dep[i])]; },
        label: aed(A.A0) + ' plus AED ' + A.s + ' a month at ' + c.p.rate + '% a year for ' + n + ' years grows to ' + aed(A.me[n]) + ' (money put in ' + aed(A.dep[n]) + '); at 10% to 25% a year it would be ' + aed(A.lo[n]) + ' to ' + aed(A.hi[n]) + ' (arithmetic, not a promise)' });
    },
    table: function (c) {
      var A = this.calc(c), rows = [], stp = A.n > 20 ? 5 : A.n > 10 ? 2 : 1;
      for (var y = 1; y <= A.n; y++) if (y % stp === 0 || y === A.n) rows.push(['Year ' + y, aed(A.dep[y]), aed(A.me[y]), aed(A.lo[y]), aed(A.hi[y])]);
      return { cap: aed(A.A0) + ' plus AED ' + A.s + ' a month', cols: ['After', 'Money put in', c.p.rate + '% a year', '10% a year', '25% a year'], rows: rows, note: 'Arithmetic with a steady return. Real returns go up and down.' };
    }
  });

  def('drop-34-aed', {
    title: 'The plan\u2019s worst drop ({{KEY.plan_maxdd}}) in dirhams',
    caption: 'What the backtest\u2019s worst fall would do to your money, and the gain needed to get back. A fall needs a bigger gain to undo it, because the gain starts from a smaller amount. The course\u2019s guess for a future drop: {{KEY.forward_dd}}.',
    source: 'Worst drop {{KEY.plan_maxdd}}: own backtest, net, daily values, {{KEY.period}} ({{KEY.source}}). Gain needed = 1 \u00F7 (1 \u2212 drop) \u2212 1 (arithmetic). Years to recover at 10% and 25% a year: arithmetic. Backtest recovery time: month-end values in data/PLAN_public.js.',
    needs: ['PLAN_public'], want: ['KEY'],
    controls: [{ k: 'a0', label: 'Money before the drop', type: 'seg', options: [[1000, 'AED 1,000'], [2500, 'AED 2,500'], [5000, 'AED 5,000']], v: 1000 }],
    calc: function (c) {
      var A0 = +c.p.a0 || 1000, d = Math.abs(keyPct('plan_maxdd', -34.0)) / 100, fd = keyPct('forward_dd', -40) , rows = [];
      [[d, 'The plan\u2019s worst drop'], [0.40, 'A \u221240% drop'], [0.50, 'A \u221250% drop']].forEach(function (z) { var low = A0 * (1 - z[0]); rows.push({ d: z[0], t: z[1], low: low, lost: A0 - low, need: 1 / (1 - z[0]) - 1, y10: Math.log(1 / (1 - z[0])) / Math.log(1.10), y25: Math.log(1 / (1 - z[0])) / Math.log(1.25) }); });
      var P = planSeries(), rec = null;
      if (P) { var ep = episodes(P.t, P.eq)[0]; if (ep) rec = { depth: ep.depth, months: ep.rec ? Math.round((ep.rec - ep.peak) / (86400 * 30.44)) : null, peak: ep.peak, rec: ep.rec }; }
      return { A0: A0, d: d, rows: rows, rec: rec, fd: fd };
    },
    build: function (c) {
      var R = this.calc(c), r0 = R.rows[0], rows = [];
      rows.push({ head: true, t: 'Your ' + aed(R.A0) + ' and the worst drop in the backtest (' + MINUS + (R.d * 100).toFixed(1) + '%)' });
      rows.push({ t: 'Before the drop', v: R.A0, txt: aed(R.A0), c: 'vzbar' });
      rows.push({ t: 'At the bottom', v: r0.low, txt: aed(r0.low) + ' (' + MINUS + aed(r0.lost).replace(MINUS, '') + ')', c: 'vzbar vzneg' });
      rows.push({ t: 'Gain needed to get back', v: r0.lost, txt: '+' + aed(r0.lost) + ' = +' + (r0.need * 100).toFixed(1) + '%', c: 'vzbar vzpos', note: 'At 10% a year that takes about ' + r0.y10.toFixed(1) + ' years; at 25% a year about ' + r0.y25.toFixed(1) + ' years.' });
      rows.push({ head: true, t: 'If a bigger drop comes ({{KEY.forward_dd}})' });
      R.rows.slice(1).forEach(function (z) { rows.push({ t: z.t + ': bottom ' + aed(z.low), v: z.low, txt: 'needs +' + (z.need * 100).toFixed(1) + '%', c: 'vzbar vzneg', note: 'About ' + z.y10.toFixed(1) + ' years at 10% a year, ' + z.y25.toFixed(1) + ' at 25%.' }); });
      var foot = R.rec ? 'In the backtest (month-end values) the deepest fall was ' + num(R.rec.depth * 100, 1) + '% from ' + ym(R.rec.peak) + (R.rec.rec ? ' and took about ' + R.rec.months + ' months to get back above the old high (' + ym(R.rec.rec) + ').' : '; it had not recovered when the data ends.') : 'Backtest recovery time: unknown (data/PLAN_public.js not loaded).';
      return barChart({ W: c.W, rows: rows, max: R.A0, valW: 150, foot: foot,
        label: aed(R.A0) + ' after the plan\u2019s worst drop of ' + MINUS + (R.d * 100).toFixed(1) + '% becomes ' + aed(r0.low) + '; getting back needs +' + (r0.need * 100).toFixed(1) + '%. A ' + MINUS + '40% drop needs +66.7%, a ' + MINUS + '50% drop needs +100%' });
    },
    table: function (c) {
      var R = this.calc(c);
      return { cap: 'What a drop does to ' + aed(R.A0), cols: ['Drop', 'Bottom', 'Lost', 'Gain needed', 'Years at 10%', 'Years at 25%'],
        rows: R.rows.map(function (z) { return [MINUS + (z.d * 100).toFixed(1) + '%', aed(z.low), aed(z.lost), '+' + (z.need * 100).toFixed(1) + '%', z.y10.toFixed(1), z.y25.toFixed(1)]; }), note: 'Arithmetic. The worst drop comes from the backtest ({{KEY.source}}).' };
    }
  });


  root.VISUALS = V;
  root.VISUALS_LIB = { lineChart: lineChart, barChart: barChart, flowChart: flowChart, gridTable: gridTable, version: '2027-01-01' };
})(typeof window !== 'undefined' ? window : this);
