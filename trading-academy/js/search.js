/* Global search across course, guide, research, library and glossary. Loads content on first use. "/" focuses the box. */
(function () {
  'use strict';
  var App = window.App; if (!App) return;
  var esc = App.esc, $ = App.$, q, res, items = null, waiting = false, waiters = [], active = -1, opts = [];
  var GROUPS = ['Course', 'Guide', 'Research', 'Library', 'Glossary'];
  /* {{KEY.x}} placeholders are filled before indexing, so snippets cut from the middle of a text never show a half placeholder */
  function fk(s) { s = String(s == null ? '' : s); return App.fillKeys ? App.fillKeys(s) : s; }
  function norm(s) { return fk(s).toLowerCase(); }
  function strip(h) { return fk(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim(); }
  function build() {
    var out = [], ix = window.COURSE_INDEX || {}, G = window.GUIDE || {}, R = window.RESEARCH || {}, L = window.LIBRARY, GL = window.GLOSSARY;
    (ix.days || []).forEach(function (d) { out.push({ g: 'Course', t: 'Day ' + d.day + ': ' + d.title, s: d.goal || '', h: '#/course/' + d.day, k: norm(d.title + ' ' + (d.goal || '')), tt: norm(d.title) }); });
    (ix.weeks || []).forEach(function (w) { var f = (ix.days || []).filter(function (d) { return d.week === w.n; })[0]; if (f) out.push({ g: 'Course', t: 'Week ' + w.n + ': ' + w.title, s: w.summary || '', h: '#/course/' + f.day, k: norm(w.title + ' ' + (w.summary || '')), tt: norm(w.title) }); });
    (G.sections || []).forEach(function (s) { var txt = strip(s.html); out.push({ g: 'Guide', t: s.title, s: txt, h: '#/guide/' + encodeURIComponent(s.id), k: norm(s.title + ' ' + txt), tt: norm(s.title) }); });
    (R.sections || []).forEach(function (s) { var txt = strip(s.html); out.push({ g: 'Research', t: s.title, s: txt, h: '#/research/' + encodeURIComponent(s.id), k: norm(s.title + ' ' + txt), tt: norm(s.title) }); });
    (Array.isArray(L) ? L : []).forEach(function (x) { out.push({ g: 'Library', t: x.title, s: [x.speaker, x.topic, x.minutes ? x.minutes + ' min' : ''].filter(Boolean).join(' \u00B7 '), h: '#/library/' + encodeURIComponent(x.id), k: norm(x.title + ' ' + x.speaker + ' ' + x.topic + ' ' + x.summary), tt: norm(x.title) }); });
    (Array.isArray(GL) ? GL : []).forEach(function (x) { out.push({ g: 'Glossary', t: x.term, s: x.meaning, h: '#/glossary/' + encodeURIComponent(x.term), k: norm(x.term + ' ' + x.meaning), tt: norm(x.term) }); });
    return out;
  }
  function ensure(cb) {
    if (items) return cb();
    waiters.push(cb); if (waiting) return; waiting = true;
    App.need(['course_index', 'guide', 'research', 'library', 'glossary'], function () { items = build().map(function (it) { it.t = fk(it.t); it.s = fk(it.s); return it; }); waiting = false; var w = waiters; waiters = []; w.forEach(function (f) { f(); }); });
  }
  function snippet(s, w) {
    var i = norm(s).indexOf(w); if (s.length <= 110) return s;
    var a = Math.max(0, i - 40); return (a ? '\u2026' : '') + s.slice(a, a + 110) + '\u2026';
  }
  function find(text) {
    var words = norm(text).split(/\s+/).filter(Boolean); if (!words.length) return [];
    var scored = [];
    items.forEach(function (it) {
      var sc = 0;
      for (var i = 0; i < words.length; i++) { if (it.k.indexOf(words[i]) < 0) return; sc += it.tt.indexOf(words[i]) >= 0 ? 3 : 1; }
      if (it.tt === norm(text)) sc += 10; else if (it.tt.indexOf(norm(text)) === 0) sc += 4;
      scored.push({ it: it, sc: sc });
    });
    return scored.sort(function (a, b) { return b.sc - a.sc; });
  }
  function close() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); active = -1; }
  function mark(i) {
    opts.forEach(function (o, k) { o.setAttribute('aria-selected', String(k === i)); });
    active = i; if (opts[i]) { q.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block: 'nearest' }); }
  }
  function render() {
    var text = q.value.trim();
    if (!text) return close();
    ensure(function () {
      var hits = find(text), w = norm(text).split(/\s+/)[0], n = 0, html = '';
      GROUPS.forEach(function (g) {
        var gh = hits.filter(function (h) { return h.it.g === g; });
        if (!gh.length) return;
        html += '<div class="qgroup" role="group" aria-label="' + g + '"><p class="qglabel">' + g + ' <span class="num">' + gh.length + '</span></p>' + gh.slice(0, 5).map(function (h) {
          return '<a class="qitem" role="option" id="qo' + (n++) + '" href="' + esc(h.it.h) + '" aria-selected="false"><strong>' + esc(h.it.t) + '</strong>' + (h.it.s ? '<span class="small muted">' + esc(snippet(h.it.s, w)) + '</span>' : '') + '</a>';
        }).join('') + '</div>';
      });
      res.innerHTML = html || '<p class="qnone small muted">No results for \u201C' + esc(text) + '\u201D. Try a shorter word.</p>';
      opts = Array.prototype.slice.call(res.querySelectorAll('.qitem'));
      res.hidden = false; q.setAttribute('aria-expanded', 'true'); mark(opts.length ? 0 : -1);
    });
  }
  function go(a) { if (!a) return; close(); q.blur(); location.hash = a.getAttribute('href'); }
  function init() {
    q = $('#q'); res = $('#qres'); if (!q || !res) return;
    if (window.matchMedia && matchMedia('(max-width: 899px)').matches) q.placeholder = 'Search lessons, videos, terms';
    q.addEventListener('focus', function () { ensure(function () {}); if (q.value.trim()) render(); });
    q.addEventListener('input', render);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (res.hidden) render(); else mark(Math.min(opts.length - 1, active + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(Math.max(0, active - 1)); }
      else if (e.key === 'Enter') { e.preventDefault(); go(opts[active] || opts[0]); }
      else if (e.key === 'Escape') { if (!res.hidden) { e.preventDefault(); close(); } else { q.value = ''; q.blur(); } }
    });
    res.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.qitem'); if (a) { e.preventDefault(); go(a); } });
    document.addEventListener('click', function (e) { if (!res.hidden && !e.target.closest('#search')) close(); });
    document.addEventListener('keydown', function (e) {
      var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); q.focus(); q.select(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); q.focus(); q.select(); }
    });
    window.addEventListener('hashchange', close);
  }
  App.search = { find: function (t, cb) { ensure(function () { cb(find(t)); }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
