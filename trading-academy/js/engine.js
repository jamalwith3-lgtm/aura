/* Simulator and calculator math. Pure functions on plain objects: no DOM, no globals except the export.
   Fill rules: orders placed after bar i is shown are processed on bar i+1 and later (no same-bar look-ahead).
   Market: next bar open +/- slippage, taker fee. Limit: open if it gapped through, else the limit price, maker fee.
   Stop: open if it gapped through, else the stop price, +/- slippage, taker fee.
   Stop-loss / take-profit: checked from the bar after entry; on the entry bar only the stop-loss is checked;
   if both could trigger in one bar the stop-loss is assumed first (conservative). */
(function (root) {
  'use strict';
  /* Fees per side. Sources: quant/notes/K1.md (IBKR and OKX schedules read 30 Dec 2026); SEC Section 31 Fee Rate Advisory
     FY2026 ($20.60 per $1M of sales from 4 Apr 2026); FINRA TAF ($0.000195 per share sold, max $9.79 per trade, from 1 Jan 2026).
     "est" marks parts that could not be confirmed. Quantities for per_contract fees are contracts. */
  var FEES = {
    ibkr_us_etf: { label: 'IBKR US ETF, Tiered ($0.0035/share, min $0.35, plus SEC and FINRA fees on sells)', type: 'per_share', rate: 0.0035, min: 0.35,
      secPerM: 20.60, tafPerShare: 0.000195, tafMax: 9.79,
      note: 'Exchange and clearing pass-throughs are not itemised (unknown, not included). FINRA TAF is an estimate: a FINRA filing sets it to $0.00 from 1 Oct to 31 Dec 2026.' },
    ibkr_lse_etf: { label: 'IBKR LSE ETF, Tiered (0.05%, min $1.70, max $39)', type: 'pct_min', rate: 0.0005, min: 1.70, max: 39, note: 'LSE exchange fees and the spread are unknown and not included.' },
    ibkr_micro: { label: 'IBKR MNQ or MES ($0.25 + $0.353 CME + $0.02 NFA per contract)', type: 'per_contract',
      parts: [['Commission', 0.25], ['CME exchange fee', 0.353], ['NFA fee (estimate)', 0.02]], note: 'The NFA fee was not re-checked on 30 Dec 2026.' },
    ibkr_mbt: { label: 'IBKR MBT ($0.85 + $1.15 CME + $0.02 NFA per contract)', type: 'per_contract',
      parts: [['Commission', 0.85], ['CME exchange fee', 1.15], ['NFA fee (estimate)', 0.02]], note: 'Roll cost and basis are not modelled.' },
    ibkr_met: { label: 'IBKR MET ($0.20 + $0.10 CME + $0.02 NFA per contract)', type: 'per_contract',
      parts: [['Commission', 0.20], ['CME exchange fee', 0.10], ['NFA fee (estimate)', 0.02]], note: 'Roll cost and basis are not modelled.' },
    ibkr_mnq: { label: 'IBKR MNQ ($0.62 per contract, rounded)', type: 'per_contract', rate: 0.62, min: 0, legacy: true },
    okx_me_spot: { label: 'OKX Middle East retail spot (taker 0.60%, maker 0.40%)', type: 'pct_tm', taker: 0.006, maker: 0.004 },
    okx_perp: { label: 'OKX retail perps (taker 0.25%, maker 0.10%)', type: 'pct_tm', taker: 0.0025, maker: 0.001, note: 'Funding payments are not modelled.' },
    custom: { label: 'Custom (% per side)', type: 'pct_tm', taker: 0.001, maker: 0.001 }
  };

  /* Fee for one side, itemised: {total, parts: [{label, amt}]}. side 'sell' adds US regulatory sell fees where the preset has them. */
  function feeBreakdown(fee, qty, price, liq, side) {
    var q = Math.abs(qty), v = q * price, parts = [], c;
    if (!fee || !(q > 0)) return { total: 0, parts: [] };
    switch (fee.type) {
      case 'per_share': parts.push(['Commission', Math.max(fee.min || 0, q * fee.rate)]); break;
      case 'pct_min': c = Math.max(fee.min || 0, v * fee.rate); if (fee.max) c = Math.min(fee.max, c); parts.push(['Commission', c]); break;
      case 'per_contract':
        if (fee.parts) fee.parts.forEach(function (p) { parts.push([p[0], q * p[1]]); });
        else parts.push(['Commission', q * fee.rate]);
        break;
      case 'pct_tm': parts.push([liq === 'maker' ? 'Maker fee' : 'Taker fee', v * (liq === 'maker' ? fee.maker : fee.taker)]); break;
      default: break;
    }
    if (side === 'sell') {
      if (fee.secPerM) parts.push(['SEC fee (sells)', v * fee.secPerM / 1e6]);
      if (fee.tafPerShare) parts.push(['FINRA TAF (sells, estimate)', Math.min(fee.tafMax || Infinity, q * fee.tafPerShare)]);
    }
    var total = 0;
    parts.forEach(function (p) { total += p[1]; });
    return { total: total, parts: parts.map(function (p) { return { label: p[0], amt: p[1] }; }) };
  }

  function feeFor(fee, qty, price, liq, side) { return feeBreakdown(fee, qty, price, liq, side).total; }

  /* Add fee parts b (scaled by k) into a {label: amount} map. */
  function addParts(map, parts, k) {
    (parts || []).forEach(function (p) { map[p.label] = (map[p.label] || 0) + p.amt * (k == null ? 1 : k); });
    return map;
  }

  function slip(price, side, bp) {
    var k = (bp || 0) / 10000;
    return side === 'buy' ? price * (1 + k) : price * (1 - k);
  }

  function roundLot(q, lot) {
    lot = lot || 1;
    return Math.floor(q / lot + 1e-9) * lot;
  }

  /* Quantity so that a move from entry to stop loses riskPct of equity; capped at maxLev x equity notional. */
  function sizeByRisk(equity, riskPct, entry, stop, lot, maxLev) {
    var per = Math.abs(entry - stop);
    if (!(equity > 0) || !(riskPct > 0) || !(per > 0) || !(entry > 0)) return 0;
    var q = (equity * riskPct / 100) / per;
    var cap = (equity * (maxLev || 1)) / entry;
    return roundLot(Math.min(q, cap), lot);
  }

  function newAccount(cash, opts) {
    opts = opts || {};
    return { cash: cash, start: cash, qty: 0, avg: 0, sl: null, tp: null, riskPer: null, entryT: null, entryBar: null,
      entryFees: 0, entryParts: {}, openBar: null, orders: [], trades: [], fills: [], equity: [], nextId: 1,
      opts: { fee: opts.fee || FEES.custom, slipBp: opts.slipBp || 0, lot: opts.lot || 1, ppy: opts.ppy || 252, mult: opts.mult || 1 } };
  }

  function placeOrder(acct, o) {
    var side = o.side, type = o.type || 'market', qty = +o.qty;
    if (side !== 'buy' && side !== 'sell') return { ok: false, error: 'Side must be buy or sell.' };
    if (!(qty > 0)) return { ok: false, error: 'Quantity must be above zero.' };
    if ((type === 'limit' || type === 'stop') && !(+o.price > 0)) return { ok: false, error: 'Enter a price for a ' + type + ' order.' };
    if (['market', 'limit', 'stop'].indexOf(type) < 0) return { ok: false, error: 'Unknown order type.' };
    var ord = { id: acct.nextId++, side: side, type: type, qty: qty, price: type === 'market' ? null : +o.price,
      sl: o.sl > 0 ? +o.sl : null, tp: o.tp > 0 ? +o.tp : null, placedBar: o.bar, reason: o.reason || 'order' };
    acct.orders.push(ord);
    return { ok: true, order: ord };
  }

  function cancelOrder(acct, id) {
    var n = acct.orders.length;
    acct.orders = acct.orders.filter(function (o) { return o.id !== id; });
    return acct.orders.length < n;
  }

  /* Price at which an order fills inside bar b, or null. */
  function tryFill(o, b, bp) {
    if (o.type === 'market') return { price: slip(b.o, o.side, bp), liq: 'taker' };
    if (o.type === 'limit') {
      if (o.side === 'buy') { if (b.o <= o.price) return { price: b.o, liq: 'maker' }; if (b.l <= o.price) return { price: o.price, liq: 'maker' }; }
      else { if (b.o >= o.price) return { price: b.o, liq: 'maker' }; if (b.h >= o.price) return { price: o.price, liq: 'maker' }; }
      return null;
    }
    if (o.type === 'stop') {
      if (o.side === 'buy') { if (b.o >= o.price) return { price: slip(b.o, 'buy', bp), liq: 'taker' }; if (b.h >= o.price) return { price: slip(o.price, 'buy', bp), liq: 'taker' }; }
      else { if (b.o <= o.price) return { price: slip(b.o, 'sell', bp), liq: 'taker' }; if (b.l <= o.price) return { price: slip(o.price, 'sell', bp), liq: 'taker' }; }
    }
    return null;
  }

  /* Apply a fill to the account: opens, adds to, reduces, closes or flips the position. */
  /* qty is in price units (shares, coins, or contracts x multiplier); fees are charged per contract when opts.mult > 1 or < 1. */
  function applyFill(acct, side, qty, price, liq, bar, reason, sl, tp) {
    var mult = acct.opts.mult || 1;
    var bd = feeBreakdown(acct.opts.fee, qty / mult, price * mult, liq, side), fee = bd.total;
    var signed = side === 'buy' ? qty : -qty;
    acct.cash -= signed * price + fee;
    acct.fills.push({ bar: bar.i, t: bar.t, side: side, qty: qty, price: price, fee: fee, parts: bd.parts, liq: liq, reason: reason });
    var cur = acct.qty;
    if (!acct.entryParts) acct.entryParts = {};
    if (cur === 0 || (cur > 0) === (signed > 0)) {
      var nq = Math.abs(cur) + qty;
      acct.avg = (Math.abs(cur) * acct.avg + qty * price) / nq;
      if (cur === 0) { acct.entryT = bar.t; acct.entryBar = bar.i; acct.sl = sl || null; acct.tp = tp || null; acct.entryFees = 0; acct.entryParts = {}; }
      else { if (sl) acct.sl = sl; if (tp) acct.tp = tp; }
      acct.entryFees += fee;
      addParts(acct.entryParts, bd.parts, 1);
      acct.qty = cur + signed;
      acct.riskPer = acct.sl ? Math.abs(acct.avg - acct.sl) : null;
      return;
    }
    var closeQty = Math.min(qty, Math.abs(cur));
    var dir = cur > 0 ? 1 : -1;
    var share = closeQty / Math.abs(cur);
    var entryFee = acct.entryFees * share, exitFee = fee * (closeQty / qty);
    var gross = (price - acct.avg) * closeQty * dir;
    var pnl = gross - entryFee - exitFee;
    var r = acct.riskPer ? pnl / (acct.riskPer * closeQty) : null;
    var fp = {}, ek;
    for (ek in acct.entryParts) fp[ek] = acct.entryParts[ek] * share;
    addParts(fp, bd.parts, closeQty / qty);
    acct.trades.push({ side: dir > 0 ? 'long' : 'short', qty: closeQty, entryT: acct.entryT, entryBar: acct.entryBar, entryPx: acct.avg,
      exitT: bar.t, exitBar: bar.i, exitPx: price, gross: gross, fees: entryFee + exitFee, feeParts: fp, pnl: pnl, R: r, reason: reason });
    acct.entryFees -= entryFee;
    for (ek in acct.entryParts) acct.entryParts[ek] *= (1 - share);
    acct.qty = cur + dir * -closeQty;
    if (Math.abs(acct.qty) < 1e-9 * Math.max(1, Math.abs(cur))) { acct.qty = 0; acct.avg = 0; acct.sl = null; acct.tp = null; acct.riskPer = null; acct.entryFees = 0; acct.entryParts = {}; acct.entryT = null; acct.entryBar = null; }
    var rest = qty - closeQty;
    if (rest > 1e-12) { // flip: the remainder opens a new position; its cash and fee were charged above
      acct.qty = side === 'buy' ? rest : -rest; acct.avg = price; acct.entryT = bar.t; acct.entryBar = bar.i;
      acct.entryFees = fee * (rest / qty); acct.entryParts = addParts({}, bd.parts, rest / qty); acct.sl = sl || null; acct.tp = tp || null;
      acct.riskPer = acct.sl ? Math.abs(price - acct.sl) : null;
    }
  }

  /* Process one new bar {i,t,o,h,l,c}: pending orders, then stop-loss/take-profit, then mark to market. */
  function step(acct, b) {
    var bp = acct.opts.slipBp, keep = [], events = [];
    for (var k = 0; k < acct.orders.length; k++) {
      var o = acct.orders[k];
      if (o.placedBar != null && o.placedBar >= b.i) { keep.push(o); continue; }
      var f = tryFill(o, b, bp);
      if (!f) { keep.push(o); continue; }
      var q = o.qty;
      if (o.reason === 'close') { q = Math.abs(acct.qty); if (q === 0) continue; }
      applyFill(acct, o.side, q, f.price, f.liq, b, o.reason, o.sl, o.tp);
      events.push({ type: 'fill', order: o, price: f.price });
    }
    acct.orders = keep;
    if (acct.qty !== 0) {
      var long = acct.qty > 0, sameBar = acct.entryBar === b.i, exit = null;
      if (acct.sl) {
        if (long && b.o <= acct.sl) exit = { price: slip(b.o, 'sell', bp), liq: 'taker', why: 'stop-loss' };
        else if (long && b.l <= acct.sl) exit = { price: slip(acct.sl, 'sell', bp), liq: 'taker', why: 'stop-loss' };
        else if (!long && b.o >= acct.sl) exit = { price: slip(b.o, 'buy', bp), liq: 'taker', why: 'stop-loss' };
        else if (!long && b.h >= acct.sl) exit = { price: slip(acct.sl, 'buy', bp), liq: 'taker', why: 'stop-loss' };
      }
      if (!exit && acct.tp && !sameBar) {
        if (long && b.o >= acct.tp) exit = { price: b.o, liq: 'maker', why: 'take-profit' };
        else if (long && b.h >= acct.tp) exit = { price: acct.tp, liq: 'maker', why: 'take-profit' };
        else if (!long && b.o <= acct.tp) exit = { price: b.o, liq: 'maker', why: 'take-profit' };
        else if (!long && b.l <= acct.tp) exit = { price: acct.tp, liq: 'maker', why: 'take-profit' };
      }
      if (exit) {
        applyFill(acct, long ? 'sell' : 'buy', Math.abs(acct.qty), exit.price, exit.liq, b, exit.why);
        events.push({ type: exit.why, price: exit.price });
      }
    }
    acct.equity.push({ i: b.i, t: b.t, eq: equityAt(acct, b.c) });
    return events;
  }

  function equityAt(acct, price) { return acct.cash + acct.qty * price; }
  function unrealized(acct, price) { return acct.qty === 0 ? 0 : (price - acct.avg) * acct.qty - acct.entryFees; }

  function maxDrawdown(vals) {
    var peak = -Infinity, dd = 0;
    for (var i = 0; i < vals.length; i++) { var v = vals[i]; if (v > peak) peak = v; if (peak > 0) dd = Math.min(dd, v / peak - 1); }
    return dd;
  }

  function sharpe(vals, ppy) {
    if (vals.length < 3) return null;
    var r = [];
    for (var i = 1; i < vals.length; i++) if (vals[i - 1] > 0) r.push(vals[i] / vals[i - 1] - 1);
    var n = r.length; if (n < 2) return null;
    var m = r.reduce(function (a, b) { return a + b; }, 0) / n;
    var v = r.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (n - 1);
    var sd = Math.sqrt(v);
    return sd > 0 ? m / sd * Math.sqrt(ppy || 252) : null;
  }

  function stats(acct) {
    var t = acct.trades, eq = acct.equity.map(function (e) { return e.eq; });
    var wins = t.filter(function (x) { return x.pnl > 0; }).length;
    var rs = t.filter(function (x) { return x.R != null; }).map(function (x) { return x.R; });
    var last = eq.length ? eq[eq.length - 1] : acct.start;
    return { trades: t.length, wins: wins, winRate: t.length ? wins / t.length : null,
      avgR: rs.length ? rs.reduce(function (a, b) { return a + b; }, 0) / rs.length : null,
      pnl: t.reduce(function (a, x) { return a + x.pnl; }, 0), fees: acct.fills.reduce(function (a, f) { return a + f.fee; }, 0),
      maxDD: maxDrawdown([acct.start].concat(eq)), sharpe: sharpe([acct.start].concat(eq), acct.opts.ppy),
      ret: last / acct.start - 1, equity: last };
  }

  /* ---- calculators ---- */
  function recovery(ddPct) { var d = ddPct / 100; return d >= 1 ? Infinity : (1 / (1 - d) - 1) * 100; }

  function compound(start, ratePct, years, monthlyAdd) {
    var bal = start, rows = [], mr = Math.pow(1 + ratePct / 100, 1 / 12) - 1, added = start;
    for (var m = 1; m <= Math.round(years * 12); m++) {
      bal = bal * (1 + mr) + (monthlyAdd || 0); added += (monthlyAdd || 0);
      if (m % 12 === 0) rows.push({ year: m / 12, balance: bal, added: added });
    }
    return { final: bal, added: added, rows: rows };
  }

  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* Monte Carlo: share of paths whose equity falls ruinPct below start within nTrades, risking riskPct of current equity per trade. */
  function riskOfRuin(winRatePct, payoff, riskPct, ruinPct, nTrades, sims, seed) {
    var rand = rng(seed || 7), ruined = 0, p = winRatePct / 100, f = riskPct / 100, floor = 1 - ruinPct / 100, finals = [];
    for (var s = 0; s < sims; s++) {
      var eq = 1, hit = false;
      for (var k = 0; k < nTrades; k++) {
        eq *= rand() < p ? 1 + f * payoff : 1 - f;
        if (eq <= floor) { hit = true; break; }
      }
      if (hit) ruined++;
      finals.push(eq);
    }
    finals.sort(function (a, b) { return a - b; });
    return { ruin: ruined / sims, median: finals[Math.floor(sims / 2)], edgeR: p * payoff - (1 - p) };
  }

  /* ---- instruments (A17) ----
     Contract specs: CME product pages (B, not re-checked today). Index levels: FRED close 29 Dec 2026 (K1). mult = dollars per
     index point (or coins per contract); tick in price units. Data maps to the nearest dataset in this build; index futures
     use the ETF series scaled to the index level on the K1 date, which is an approximation (the ETF/index ratio drifts). */
  var INSTRUMENTS = {
    units: { label: 'Dataset units (shares or coins)', mult: 1, tick: 0, contracts: false },
    MNQ: { label: 'MNQ Micro E-mini Nasdaq-100 ($2 x index points)', mult: 2, tick: 0.25, contracts: true, fee: 'ibkr_micro', data: ['QQQ_1d'],
      index: { name: 'Nasdaq-100', level: 27755.77, date: '2026-12-29' }, spec: '$2 per Nasdaq-100 point; tick 0.25 point = $0.50' },
    MES: { label: 'MES Micro E-mini S&P 500 ($5 x index points)', mult: 5, tick: 0.25, contracts: true, fee: 'ibkr_micro', data: ['SPY_1d'],
      index: { name: 'S&P 500', level: 7393.40, date: '2026-12-29' }, spec: '$5 per S&P 500 point; tick 0.25 point = $1.25' },
    MBT: { label: 'MBT Micro Bitcoin (0.1 BTC)', mult: 0.1, tick: 5, contracts: true, fee: 'ibkr_mbt', data: ['BTC_1d', 'BTC_1h'], spec: '0.1 BTC; tick $5 per BTC = $0.50' },
    MET: { label: 'MET Micro Ether (0.1 ETH)', mult: 0.1, tick: 0.5, contracts: true, fee: 'ibkr_met', data: ['ETH_1d'], spec: '0.1 ETH; tick $0.50 per ETH = $0.05' }
  };

  function roundTick(p, tick) {
    if (!(tick > 0) || !isFinite(p)) return p;
    var dp = Math.max(0, Math.ceil(-Math.log10(tick)) + 2);
    return +(Math.round(p / tick) * tick).toFixed(dp);
  }

  /* One contract's value against the account. */
  function contractInfo(inst, price, equity) {
    var mult = (inst && inst.mult) || 1, notional = price * mult;
    return { notional: notional, lev: equity > 0 ? notional / equity : Infinity, tooBig: notional > equity };
  }

  /* Index of the last bar on or before a UTC date (YYYY-MM-DD), or -1. */
  function barOnOrBefore(t, ymdStr) {
    var lim = Date.parse(ymdStr + 'T23:59:59Z') / 1000, lo = 0, hi = t.length - 1, ans = -1;
    while (lo <= hi) { var mid = (lo + hi) >> 1; if (t[mid] <= lim) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
    return ans;
  }

  /* Price scale that maps a dataset close on the reference date to the index level. */
  function indexScale(d, index) {
    if (!d || !d.t || !index) return null;
    var i = barOnOrBefore(d.t, index.date);
    if (i < 0 || !(d.c[i] > 0)) return null;
    var lag = (Date.parse(index.date + 'T00:00:00Z') / 1000 - d.t[i]) / 86400;
    if (lag > 7) return null;
    return { k: index.level / d.c[i], i: i, close: d.c[i] };
  }

  function scaleData(d, k) {
    function m(a) { return a.map(function (x) { return Math.round(x * k * 100) / 100; }); }
    return { t: d.t, o: m(d.o), h: m(d.h), l: m(d.l), c: m(d.c), v: d.v };
  }

  /* ---- overlays ---- */
  function sma(c, n) {
    var out = new Array(c.length), s = 0;
    for (var i = 0; i < c.length; i++) { s += c[i]; if (i >= n) s -= c[i - n]; out[i] = i >= n - 1 ? s / n : null; }
    return out;
  }

  /* Return over the past 12 months at each bar (close vs the last close at least 365 days earlier), by timestamp. */
  function ret12m(t, c) {
    var out = new Array(c.length), j = 0, Y = 365 * 86400;
    for (var i = 0; i < c.length; i++) {
      while (j + 1 <= i && t[j + 1] <= t[i] - Y) j++;
      out[i] = t[j] <= t[i] - Y && c[j] > 0 ? c[i] / c[j] - 1 : null;
    }
    return out;
  }

  /* ---- CSV import ----
     Accepts Yahoo (Date,Open,High,Low,Close,Adj Close,Volume), Binance kline files (no header; open time in ms or us),
     TradingView exports (time,open,high,low,close[,Volume]) and generic date/open/high/low/close/volume files.
     Returns {ok, d: {t,o,h,l,c,v}, format, rows, dropped, warnings} or {ok: false, error}. */
  function parseTime(s, dayFirst) {
    s = String(s).trim().replace(/^"|"$/g, '');
    if (/^\d+(\.\d+)?$/.test(s)) { var n = +s; if (n > 1e14) return Math.floor(n / 1e6); if (n > 1e11) return Math.floor(n / 1e3); if (n > 1e8) return Math.floor(n); return null; }
    var m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(s);
    var y, mo, d, hh = 0, mi = 0, ss = 0, tz = null;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; hh = +(m[4] || 0); mi = +(m[5] || 0); ss = +(m[6] || 0); tz = m[7] || null; }
    else {
      m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
      if (!m) return null;
      if (dayFirst) { d = +m[1]; mo = +m[2]; } else { mo = +m[1]; d = +m[2]; }
      y = +m[3]; hh = +(m[4] || 0); mi = +(m[5] || 0); ss = +(m[6] || 0);
    }
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || hh > 23 || mi > 59 || ss > 60) return null;
    var ms = Date.UTC(y, mo - 1, d, hh, mi, ss);
    if (tz && tz !== 'Z') { var sg = tz[0] === '-' ? -1 : 1, z = tz.slice(1).replace(':', ''); ms -= sg * (+z.slice(0, 2) * 60 + +z.slice(2, 4)) * 60000; }
    return Math.floor(ms / 1000);
  }

  function parseCSV(text, opts) {
    opts = opts || {};
    var maxRows = opts.maxRows || 300000;
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'The file is empty.' };
    var lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter(function (l) { return l.trim() !== ''; });
    if (lines.length < 2) return { ok: false, error: 'The file has fewer than 2 lines.' };
    var first = lines[0], delim = [',', ';', '\t'].map(function (c) { return { c: c, n: first.split(c).length }; }).sort(function (a, b) { return b.n - a.n; })[0].c;
    function cells(l) { return l.split(delim).map(function (x) { return x.trim().replace(/^"|"$/g, ''); }); }
    var head = cells(first), lower = head.map(function (h) { return h.toLowerCase(); });
    var hasHeader = lower.some(function (h) { return /[a-z]/.test(h) && !/^\d/.test(h); });
    var col = {}, format;
    if (hasHeader) {
      var find = function (names) { for (var k = 0; k < lower.length; k++) if (names.indexOf(lower[k]) >= 0) return k; return -1; };
      col.t = find(['date', 'time', 'timestamp', 'datetime', 'open time', 'open_time', 'date/time', 'day']);
      col.o = find(['open', 'o']); col.h = find(['high', 'h']); col.l = find(['low', 'l']); col.c = find(['close', 'c', 'price', 'last']);
      col.v = find(['volume', 'vol', 'v', 'volume usdt', 'volume btc']);
      if (col.v < 0) for (var k2 = 0; k2 < lower.length; k2++) if (/^volume/.test(lower[k2])) { col.v = k2; break; }
      if (col.t < 0 || col.o < 0 || col.h < 0 || col.l < 0 || col.c < 0) return { ok: false, error: 'Could not find date/time, open, high, low and close columns in the header: ' + head.slice(0, 8).join(', ') };
      format = lower.indexOf('adj close') >= 0 ? 'Yahoo Finance' : lower[col.t] === 'time' ? 'TradingView' : 'Generic with header';
      lines = lines.slice(1);
    } else {
      if (head.length < 5) return { ok: false, error: 'Without a header the file needs at least 5 columns (time, open, high, low, close).' };
      col = { t: 0, o: 1, h: 2, l: 3, c: 4, v: head.length > 5 ? 5 : -1 };
      format = head.length >= 11 ? 'Binance kline' : 'No header (time, open, high, low, close, volume)';
    }
    var dayFirst = false;
    for (var s = 0; s < Math.min(lines.length, 500); s++) { var mm = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}/.exec(cells(lines[s])[col.t] || ''); if (mm && +mm[1] > 12) { dayFirst = true; break; } }
    var rows = [], bad = 0, warnings = [];
    for (var i = 0; i < lines.length; i++) {
      var x = cells(lines[i]), t = parseTime(x[col.t], dayFirst);
      var o = parseFloat(x[col.o]), h = parseFloat(x[col.h]), l = parseFloat(x[col.l]), c = parseFloat(x[col.c]), v = col.v >= 0 ? parseFloat(x[col.v]) : 0;
      if (t == null || !(o > 0) || !(h > 0) || !(l > 0) || !(c > 0)) { bad++; continue; }
      if (!isFinite(v) || v < 0) v = 0;
      if (h < Math.max(o, c) - 1e-9 || l > Math.min(o, c) + 1e-9 || h < l) { bad++; continue; }
      rows.push([t, o, h, l, c, v]);
    }
    if (!rows.length) return { ok: false, error: 'No valid rows. Check that prices are numbers and dates are like 2024-01-31 or Unix time.' };
    rows.sort(function (a, b) { return a[0] - b[0]; });
    var out = { t: [], o: [], h: [], l: [], c: [], v: [] }, dup = 0;
    for (var r = 0; r < rows.length; r++) {
      if (r && rows[r][0] === rows[r - 1][0]) { dup++; continue; }
      out.t.push(rows[r][0]); out.o.push(rows[r][1]); out.h.push(rows[r][2]); out.l.push(rows[r][3]); out.c.push(rows[r][4]); out.v.push(rows[r][5]);
    }
    if (out.t.length > maxRows) return { ok: false, error: 'Too many rows (' + out.t.length + '). The limit is ' + maxRows + '.' };
    if (bad) warnings.push(bad + ' row(s) skipped: missing values, bad dates, or high/low outside open/close.');
    if (dup) warnings.push(dup + ' duplicate timestamp(s) removed.');
    if (bad > 0.05 * (rows.length + bad)) return { ok: false, error: 'More than 5% of rows are invalid (' + bad + ' of ' + (rows.length + bad) + ').', warnings: warnings };
    if (out.t.length < 60) return { ok: false, error: 'At least 60 valid bars are needed; found ' + out.t.length + '.', warnings: warnings };
    if (!out.v.some(function (z) { return z > 0; })) warnings.push('No volume column or all volumes are zero.');
    var gaps = []; for (var g = 1; g < Math.min(out.t.length, 400); g++) gaps.push(out.t[g] - out.t[g - 1]);
    gaps.sort(function (a, b) { return a - b; });
    var med = gaps[Math.floor(gaps.length / 2)];
    var freq = med >= 86400 * 25 ? '1M' : med >= 86400 * 5 ? '1w' : med >= 86400 * 0.9 ? '1d' : med >= 3600 ? Math.round(med / 3600) + 'h' : Math.max(1, Math.round(med / 60)) + 'm';
    var ppy = freq === '1M' ? 12 : freq === '1w' ? 52 : freq === '1d' ? 252 : Math.round(365 * 86400 / med);
    return { ok: true, d: out, format: format, rows: out.t.length, dropped: bad + dup, warnings: warnings, freq: freq, ppy: ppy, dayFirst: dayFirst };
  }

  /* ---- session save and restore (A15) ---- */
  function packSession(s) {
    return JSON.stringify({ v: 1, key: s.key, inst: s.inst || 'units', i: s.i, base: s.base, acct: s.acct, settings: s.settings || {}, saved: s.saved || null });
  }
  function unpackSession(raw, key, n) {
    var o;
    try { o = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return null; }
    if (!o || o.v !== 1 || !o.acct || (key != null && o.key !== key)) return null;
    if (!(o.i >= 0) || !(o.base >= 0) || o.i < o.base || (n != null && o.i >= n)) return null;
    var a = o.acct;
    if (!isFinite(a.cash) || !isFinite(a.qty) || !isFinite(a.start) || !a.opts || !a.opts.fee) return null;
    if (!Array.isArray(a.orders) || !Array.isArray(a.trades) || !Array.isArray(a.fills) || !Array.isArray(a.equity)) return null;
    if (!a.entryParts) a.entryParts = {};
    return o;
  }

  var api = { FEES: FEES, feeFor: feeFor, feeBreakdown: feeBreakdown, slip: slip, roundLot: roundLot, sizeByRisk: sizeByRisk, newAccount: newAccount,
    placeOrder: placeOrder, cancelOrder: cancelOrder, tryFill: tryFill, applyFill: applyFill, step: step, equityAt: equityAt,
    unrealized: unrealized, maxDrawdown: maxDrawdown, sharpe: sharpe, stats: stats, recovery: recovery, compound: compound,
    riskOfRuin: riskOfRuin, rng: rng, INSTRUMENTS: INSTRUMENTS, roundTick: roundTick, contractInfo: contractInfo,
    barOnOrBefore: barOnOrBefore, indexScale: indexScale, scaleData: scaleData, sma: sma, ret12m: ret12m,
    parseTime: parseTime, parseCSV: parseCSV, packSession: packSession, unpackSession: unpackSession };
  root.SimEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
