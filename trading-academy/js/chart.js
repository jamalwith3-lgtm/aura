/* Lightweight canvas charts: candles (pan, zoom, crosshair, price labels, markers, lines) and a line chart. */
(function () {
  'use strict';
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888'; }
  function fmtP(p) {
    if (p == null || isNaN(p)) return '';
    var a = Math.abs(p);
    return a >= 1000 ? Math.round(p).toLocaleString('en-US') : p.toFixed(a >= 1 ? 2 : 4);
  }
  function ymd(t, short) { var d = new Date(t * 1000).toISOString(); return short ? d.slice(0, 7) : d.slice(0, 10); }
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 600, h = canvas.clientHeight || 300;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }
  function niceTicks(lo, hi, n) {
    var span = hi - lo; if (!(span > 0)) return [lo];
    var step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var out = []; for (var v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(v);
    return out;
  }

  /* Candles with volume pane, overlays (moving averages, 12-month-return shading), crosshair, markers and price lines.
     Pointer events: drag to pan, pinch to zoom (touch), wheel to zoom (mouse). Redraws are coalesced with requestAnimationFrame. */
  function Candle(canvas, opts) {
    opts = opts || {};
    var S = { d: null, end: 0, bars: 120, off: 0, hover: null, markers: [], lines: [], hideDates: false, ma: [], trend: null, vol: true };
    var AX = 68, TX = 22, raf = 0;
    function range() {
      var to = Math.max(1, S.end - S.off), from = Math.max(0, to - S.bars);
      return { from: from, to: to };
    }
    function req() { if (raf) return; raf = (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(function () { raf = 0; draw(); }); }
    function draw() {
      if (!S.d) return;
      var g = setup(canvas), ctx = g.ctx, W = g.w - AX, H = g.h - TX, d = S.d, r = range(), i;
      var C = { bg: css('--panel'), text: css('--muted'), line: css('--line'), up: css('--up'), down: css('--down'), acc: css('--accent'), fg: css('--text') };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, g.w, g.h);
      var hasVol = S.vol && d.v && d.v.length === d.t.length, vmax = 0;
      if (hasVol) for (i = r.from; i < r.to; i++) if (d.v[i] > vmax) vmax = d.v[i];
      if (!(vmax > 0)) hasVol = false;
      var VH = hasVol ? Math.round(H * 0.18) : 0, PH = H - VH;
      var lo = Infinity, hi = -Infinity;
      for (i = r.from; i < r.to; i++) { if (d.l[i] < lo) lo = d.l[i]; if (d.h[i] > hi) hi = d.h[i]; }
      S.lines.forEach(function (ln) { if (ln.price > 0 && ln.price > lo * 0.7 && ln.price < hi * 1.3) { lo = Math.min(lo, ln.price); hi = Math.max(hi, ln.price); } });
      if (!(hi > lo)) { hi = lo + 1; }
      var pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
      var y = function (p) { return 4 + (hi - p) / (hi - lo) * (PH - 8); };
      var cw = W / S.bars, x = function (k) { return (k - r.from + 0.5) * cw; };
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'; ctx.textBaseline = 'middle';
      if (S.trend) { // 12-month-return shading: tint where the trailing 12-month return is above zero (up) or below (down)
        for (i = r.from; i < r.to; i++) {
          var tv = S.trend[i]; if (tv == null) continue;
          ctx.globalAlpha = tv > 0 ? 0.08 : 0.07; ctx.fillStyle = tv > 0 ? C.up : C.down;
          ctx.fillRect(Math.floor(x(i) - cw / 2), 0, Math.ceil(cw) + 1, PH);
        }
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.fillStyle = C.text;
      niceTicks(lo, hi, 6).forEach(function (p) {
        var yy = Math.round(y(p)) + 0.5; if (yy > PH) return; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
        ctx.fillText(fmtP(p), W + 6, yy);
      });
      var every = Math.max(1, Math.round(110 / cw)); ctx.textBaseline = 'top';
      for (i = r.from; i < r.to; i++) {
        if ((i % every) !== 0) continue;
        var xx = Math.round(x(i)) + 0.5; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, H); ctx.stroke();
        var lab = S.hideDates ? 'bar ' + (i - (opts.baseIndex ? opts.baseIndex() : 0)) : ymd(d.t[i], cw * every < 80);
        ctx.fillText(lab, Math.min(Math.max(2, xx - 30), W - 70), H + 5);
      }
      if (hasVol) {
        ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(0, PH + 0.5); ctx.lineTo(W, PH + 0.5); ctx.stroke();
        ctx.globalAlpha = 0.45;
        var vw = Math.max(1, Math.floor(cw * 0.7));
        for (i = r.from; i < r.to; i++) {
          var vh = Math.max(0, (d.v[i] / vmax) * (VH - 4)); if (!vh) continue;
          ctx.fillStyle = d.c[i] >= d.o[i] ? C.up : C.down; ctx.fillRect(Math.round(x(i) - vw / 2), H - vh, vw, vh);
        }
        ctx.globalAlpha = 1; ctx.fillStyle = C.text; ctx.textBaseline = 'top'; ctx.fillText('Vol', 4, PH + 3);
      }
      var bw = Math.max(1, Math.floor(cw * 0.7));
      for (i = r.from; i < r.to; i++) {
        var up = d.c[i] >= d.o[i], cx = Math.round(x(i)) + 0.5, yo = y(d.o[i]), yc = y(d.c[i]);
        ctx.strokeStyle = up ? C.up : C.down; ctx.fillStyle = up ? C.bg : C.down;
        ctx.beginPath(); ctx.moveTo(cx, y(d.h[i])); ctx.lineTo(cx, y(d.l[i])); ctx.stroke();
        var top = Math.min(yo, yc), hh = Math.max(1, Math.abs(yc - yo));
        if (bw <= 2) { ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top + hh); ctx.stroke(); continue; }
        ctx.fillRect(Math.round(cx - bw / 2), top, bw, hh); ctx.strokeRect(Math.round(cx - bw / 2) + 0.5, Math.round(top) + 0.5, bw - 1, Math.max(1, hh - 1));
      }
      S.ma.forEach(function (m) { // moving averages: solid accent for the short one, dashed text colour for the long one
        if (!m.vals) return; ctx.strokeStyle = css(m.color || '--accent'); ctx.lineWidth = 1.5; ctx.setLineDash(m.dash ? [6, 4] : []); ctx.beginPath();
        var pen = false;
        for (var k = r.from; k < r.to; k++) { var v = m.vals[k]; if (v == null) { pen = false; continue; } var yy = y(v); if (pen) ctx.lineTo(x(k), yy); else { ctx.moveTo(x(k), yy); pen = true; } }
        ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
      });
      S.lines.forEach(function (ln) {
        if (!(ln.price > lo && ln.price < hi)) return;
        var yy = Math.round(y(ln.price)) + 0.5; ctx.strokeStyle = ln.color ? css(ln.color) : C.acc; ctx.setLineDash(ln.dash ? [5, 4] : []);
        ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(W, yy - 8, AX, 16); ctx.fillStyle = C.bg; ctx.textBaseline = 'middle';
        ctx.fillText(fmtP(ln.price), W + 4, yy); ctx.fillStyle = ctx.strokeStyle; ctx.fillText(ln.label || '', 6, yy - 9);
      });
      S.markers.forEach(function (m) { // entries and exits: up triangle below the price for buys, down triangle above for sells; exits outlined
        if (m.i < r.from || m.i >= r.to) return;
        var cx = x(m.i), yy = y(m.price), s = 6, buy = m.side === 'buy';
        ctx.fillStyle = buy ? C.up : C.down; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath();
        if (buy) { ctx.moveTo(cx, yy + 2); ctx.lineTo(cx - s, yy + 2 + s * 1.4); ctx.lineTo(cx + s, yy + 2 + s * 1.4); }
        else { ctx.moveTo(cx, yy - 2); ctx.lineTo(cx - s, yy - 2 - s * 1.4); ctx.lineTo(cx + s, yy - 2 - s * 1.4); }
        ctx.closePath();
        if (m.exit) { ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 1; } else ctx.fill();
      });
      var li = Math.min(S.end, d.t.length) - 1; // last-price line: the latest revealed close, coloured by its change
      if (li >= 0 && d.c[li] > lo && d.c[li] < hi) {
        var lc = d.c[li] < d.o[li] ? C.down : C.up, ly = Math.round(y(d.c[li])) + 0.5;
        ctx.strokeStyle = lc; ctx.globalAlpha = 0.9; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = lc; ctx.fillRect(W, ly - 9, AX, 18); ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'; ctx.fillText(fmtP(d.c[li]), W + 4, ly);
        S.lastY = ly;
      } else S.lastY = null;
      if (S.ma.length) { // moving-average legend, top left: swatch, name and value at the hovered (or latest) bar
        var hi0 = S.hover != null ? S.hover.i : li, lx = 6, lyy = 12; ctx.textBaseline = 'middle';
        S.ma.forEach(function (m, k) {
          if (!m.vals) return; var col = css(m.color || '--accent'), v = m.vals[hi0], t = (m.label || 'MA ' + (k + 1)) + ' ' + (v == null ? '\u2013' : fmtP(v)), tw = ctx.measureText(t).width;
          ctx.fillStyle = C.bg; ctx.globalAlpha = 0.85; ctx.fillRect(lx - 3, lyy - 8, tw + 30, 16); ctx.globalAlpha = 1;
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(m.dash ? [4, 3] : []); ctx.beginPath(); ctx.moveTo(lx, lyy); ctx.lineTo(lx + 18, lyy); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
          ctx.fillStyle = C.fg; ctx.fillText(t, lx + 23, lyy); lx += tw + 38;
        });
      }
      if (S.hover != null && S.hover.i >= r.from && S.hover.i < r.to) {
        var hx = Math.round(x(S.hover.i)) + 0.5, hy = Math.round(Math.min(S.hover.y, H)) + 0.5;
        ctx.strokeStyle = C.text; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx, H); if (hy <= PH) { ctx.moveTo(0, hy); ctx.lineTo(W, hy); } ctx.stroke(); ctx.setLineDash([]);
        ctx.textBaseline = 'middle';
        if (hy <= PH) { var hp = hi - (S.hover.y - 4) / (PH - 8) * (hi - lo); ctx.fillStyle = C.fg; ctx.fillRect(W, hy - 8, AX, 16); ctx.fillStyle = C.bg; ctx.fillText(fmtP(hp), W + 4, hy); }
        var dl = S.hideDates ? 'bar ' + (S.hover.i - (opts.baseIndex ? opts.baseIndex() : 0)) : ymd(d.t[S.hover.i]) + (d.t[S.hover.i] % 86400 ? ' ' + new Date(d.t[S.hover.i] * 1000).toISOString().slice(11, 16) : '');
        var dw = ctx.measureText(dl).width + 10, dx0 = Math.min(Math.max(0, hx - dw / 2), W - dw);
        ctx.fillStyle = C.fg; ctx.fillRect(dx0, H + 2, dw, TX - 4); ctx.fillStyle = C.bg; ctx.fillText(dl, dx0 + 5, H + TX / 2);
        var mk = S.markers.filter(function (m) { return Math.abs(m.i - S.hover.i) <= Math.max(0, Math.round(3 / cw)); }); // trade tooltip for markers on (or next to) the hovered bar
        if (mk.length) {
          var tl = []; mk.slice(0, 3).forEach(function (m) { (m.tip && m.tip.length ? m.tip : [(m.side === 'buy' ? 'Buy' : 'Sell') + ' at ' + fmtP(m.price) + (m.exit ? ' (exit)' : '')]).forEach(function (t) { tl.push(String(t)); }); });
          var tw2 = 0; tl.forEach(function (t) { tw2 = Math.max(tw2, ctx.measureText(t).width); }); tw2 += 14;
          var th2 = tl.length * 15 + 8, my0 = y(mk[0].price), tx0 = hx + 12 + tw2 > W ? hx - 12 - tw2 : hx + 12, ty0 = Math.max(2, Math.min(PH - th2 - 2, my0 - th2 / 2));
          ctx.fillStyle = C.bg; ctx.strokeStyle = mk[0].side === 'buy' ? C.up : C.down; ctx.lineWidth = 1.5; ctx.fillRect(tx0, ty0, tw2, th2); ctx.strokeRect(tx0 + 0.5, ty0 + 0.5, tw2 - 1, th2 - 1); ctx.lineWidth = 1;
          ctx.fillStyle = C.fg; ctx.textBaseline = 'middle'; tl.forEach(function (t, k) { ctx.fillText(t, tx0 + 7, ty0 + 11 + k * 15); });
        }
      }
      ctx.strokeStyle = C.line; ctx.strokeRect(0.5, 0.5, W, H);
      S.geom = { from: r.from, cw: cw, W: W, H: H };
    }
    function idxAt(px) { if (!S.geom) return null; var k = Math.floor(px / S.geom.cw) + S.geom.from; return Math.max(0, Math.min(k, range().to - 1)); }
    var ptrs = {}, drag = null, pinch = null;
    function count() { return Object.keys(ptrs).length; }
    function dist() { var k = Object.keys(ptrs); if (k.length < 2) return 0; var a = ptrs[k[0]], b = ptrs[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    function setBars(n, ax) { // ax: x pixel to keep fixed (the bar under the cursor stays under the cursor)
      var nb = Math.max(20, Math.min(600, Math.round(n))); if (nb === S.bars) return;
      if (ax != null && S.geom && S.d && S.off > 0) { // at the live edge the newest bar stays in view; when panned back, zoom around the cursor
        var r0 = range(), k = r0.from + ax / S.geom.cw, cw2 = S.geom.W / nb, from2 = k - ax / cw2, to2 = from2 + nb;
        S.off = Math.max(0, Math.min(S.end - 10, Math.round(S.end - to2)));
      }
      S.bars = nb; req();
    }
    function hoverAt(e) {
      var rc = canvas.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      var i = idxAt(px); S.hover = i == null ? null : { i: i, y: py }; req(); if (opts.onHover) opts.onHover(i);
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* not supported */ }
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (count() === 1) { drag = { x: e.clientX }; if (e.pointerType !== 'mouse') hoverAt(e); }
      else if (count() === 2) { drag = null; var kk = Object.keys(ptrs), rc0 = canvas.getBoundingClientRect(); pinch = { d: dist(), bars: S.bars, ax: (ptrs[kk[0]].x + ptrs[kk[1]].x) / 2 - rc0.left }; }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (ptrs[e.pointerId]) ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch && count() >= 2) { var dd = dist(); if (dd > 10 && pinch.d > 10) setBars(pinch.bars * pinch.d / dd, pinch.ax); return; }
      if (drag && ptrs[e.pointerId]) {
        var cw = S.geom ? S.geom.cw : 5, nb = Math.round((e.clientX - drag.x) / cw);
        if (nb) { api.pan(nb, true); drag.x += nb * cw; }
      }
      if (e.pointerType === 'mouse' || drag) hoverAt(e);
    });
    function up(e) { delete ptrs[e.pointerId]; if (count() < 2) pinch = null; if (!count()) drag = null; }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { S.hover = null; req(); if (opts.onHover) opts.onHover(null); } });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault(); var dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY, rc = canvas.getBoundingClientRect();
      if (Math.abs(e.deltaX) > Math.abs(dy) && S.geom) { wx += e.deltaX; var nbx = Math.trunc(wx / S.geom.cw); if (nbx) { wx -= nbx * S.geom.cw; api.pan(nbx, true); } return; } // trackpad sideways swipe pans
      setBars(S.bars * Math.exp(Math.max(-0.35, Math.min(0.35, dy * 0.0025))), Math.max(0, Math.min(e.clientX - rc.left, S.geom ? S.geom.W : 0)));
    }, { passive: false });
    var wx = 0;
    canvas.addEventListener('dblclick', function () { api.reset(); });
    var ro = window.ResizeObserver ? new ResizeObserver(function () { req(); }) : null; if (ro) ro.observe(canvas);
    var api = {
      setData: function (d) { S.d = d; S.off = 0; S.hover = null; draw(); },
      setEnd: function (n) { S.end = n; if (S.off > n - 5) S.off = Math.max(0, n - 5); req(); },
      setMarkers: function (m) { S.markers = m || []; },
      setLines: function (l) { S.lines = l || []; },
      setOverlays: function (o) { o = o || {}; S.ma = o.ma || []; S.trend = o.trend || null; if (o.vol != null) S.vol = !!o.vol; },
      hideDates: function (b) { S.hideDates = !!b; req(); },
      zoom: function (f) { setBars(S.bars * f); },
      pan: function (n, lazy) { S.off = Math.max(0, Math.min(S.end - 10, S.off + n)); if (lazy) req(); else draw(); },
      reset: function () { S.off = 0; S.bars = 120; draw(); },
      view: function () { var r = range(); return { from: r.from, to: r.to, bars: S.bars, off: S.off }; },
      draw: draw,
      redraw: req,
      destroy: function () { if (ro) ro.disconnect(); }
    };
    return api;
  }

  function Line(canvas, opts) {
    opts = opts || {};
    var S = { s: [], hover: null };
    var AX = 72, TX = 22;
    function draw() {
      var g = setup(canvas), ctx = g.ctx, W = g.w - AX, H = g.h - TX, s = S.s;
      var C = { bg: css('--panel'), text: css('--muted'), line: css('--line'), acc: css('--accent'), fg: css('--text') };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, g.w, g.h);
      /* D1: empty state is a centred muted line, not a frame that stops short of the card edge (read as a placeholder box) */
      if (s.length < 2) { ctx.fillStyle = C.text; ctx.font = '14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(opts.empty || 'No data yet.', g.w / 2, g.h / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; return; }
      ctx.strokeStyle = C.line; ctx.strokeRect(0.5, 0.5, W, H);
      var lo = Infinity, hi = -Infinity; s.forEach(function (p) { if (p.v < lo) lo = p.v; if (p.v > hi) hi = p.v; });
      if (opts.base != null) { lo = Math.min(lo, opts.base); hi = Math.max(hi, opts.base); }
      if (!(hi > lo)) { hi = lo + 1; lo = lo - 1; }
      var pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
      var logY = opts.log && lo > 0;
      var y = function (v) { return logY ? 4 + (Math.log(hi) - Math.log(v)) / (Math.log(hi) - Math.log(lo)) * (H - 8) : 4 + (hi - v) / (hi - lo) * (H - 8); };
      var x = function (k) { return k / (s.length - 1) * (W - 2) + 1; };
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.text;
      var fmt = opts.fmt || fmtP;
      niceTicks(lo, hi, 5).forEach(function (v) { var yy = Math.round(y(v)) + 0.5; if (yy < 2 || yy > H) return; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); ctx.fillText(fmt(v), W + 6, yy); });
      ctx.textBaseline = 'top';
      var every = Math.max(1, Math.ceil(s.length / Math.max(2, W / 110)));
      for (var k = 0; k < s.length; k += every) if (s[k].t != null) ctx.fillText(opts.hideDates ? '#' + k : (typeof s[k].t === 'string' ? s[k].t : ymd(s[k].t, true)), Math.min(x(k), W - 60), H + 5);
      if (opts.base != null) { ctx.strokeStyle = C.text; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(0, y(opts.base)); ctx.lineTo(W, y(opts.base)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = C.acc; ctx.lineWidth = 1.75; ctx.beginPath();
      s.forEach(function (p, k) { if (k) ctx.lineTo(x(k), y(p.v)); else ctx.moveTo(x(k), y(p.v)); }); ctx.stroke(); ctx.lineWidth = 1;
      if (S.hover != null && s[S.hover]) {
        var hx = x(S.hover), hy = y(s[S.hover].v); ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, 7); ctx.fill();
        ctx.fillStyle = C.fg; ctx.fillRect(W, hy - 8, AX, 16); ctx.fillStyle = C.bg; ctx.textBaseline = 'middle'; ctx.fillText(fmt(s[S.hover].v), W + 4, hy);
      }
      S.geomW = W;
    }
    canvas.addEventListener('pointermove', function (e) {
      if (S.s.length < 2) return; var rc = canvas.getBoundingClientRect(), k = Math.round((e.clientX - rc.left) / (S.geomW || rc.width) * (S.s.length - 1));
      S.hover = Math.max(0, Math.min(S.s.length - 1, k)); draw(); if (opts.onHover) opts.onHover(S.s[S.hover]);
    });
    canvas.addEventListener('pointerleave', function () { S.hover = null; draw(); if (opts.onHover) opts.onHover(null); });
    var ro = window.ResizeObserver ? new ResizeObserver(function () { draw(); }) : null; if (ro) ro.observe(canvas);
    return { set: function (s, o) { S.s = s || []; if (o) for (var k in o) opts[k] = o[k]; draw(); }, draw: draw, destroy: function () { if (ro) ro.disconnect(); } };
  }

  window.Charts = { Candle: Candle, Line: Line, fmtP: fmtP, ymd: ymd };
})();
