/* Block Drop: a falling-block puzzle with a hard 3-minute cap. Visual puzzles compete with craving imagery for working memory. */
var Game = window.Game = {};
Game.P = [[[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]]];
Game.C = ['#5EEAD4', '#A5B4FC', '#C4B5FD', '#93C5FD', '#FCD34D', '#F9A8D4', '#7DD3FC'];
Game.COLS = 10; Game.ROWS = 18; Game.CAP = 180;
Game.rot = function(m){ return m[0].map(function(_, i){ return m.map(function(r){ return r[i]; }).reverse(); }); };
Game.hit = function(g, m, x, y){
  for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c]) {
    var X = x + c, Y = y + r; if (X < 0 || X >= Game.COLS || Y >= Game.ROWS || (Y >= 0 && g[Y][X])) return true; }
  return false;
};
Game.spawn = function(st){ var i = Math.floor(Math.random() * 7); st.p = {m:Game.P[i], c:i + 1, x:3, y:-1};
  if (Game.hit(st.g, st.p.m, st.p.x, st.p.y)) { st.g = Game.empty(); UI.toast('Board cleared. Keep going.'); } };
Game.empty = function(){ var g = []; for (var r = 0; r < Game.ROWS; r++) g.push(new Array(Game.COLS).fill(0)); return g; };
Game.lock = function(st){
  var p = st.p; p.m.forEach(function(row, r){ row.forEach(function(v, c){ if (v && p.y + r >= 0) st.g[p.y + r][p.x + c] = p.c; }); });
  var kept = st.g.filter(function(row){ return row.some(function(v){ return !v; }); }), n = Game.ROWS - kept.length;
  while (kept.length < Game.ROWS) kept.unshift(new Array(Game.COLS).fill(0));
  st.g = kept; if (n) { st.lines += n; UI.vibe(25); } Game.spawn(st);
};
Game.key = function(k){
  var st = Game.st; if (!st || st.over) return; var p = st.p;
  if (k === 'L' && !Game.hit(st.g, p.m, p.x - 1, p.y)) p.x--;
  if (k === 'R' && !Game.hit(st.g, p.m, p.x + 1, p.y)) p.x++;
  if (k === 'U') { var m = Game.rot(p.m); [0, -1, 1, -2, 2].some(function(dx){ if (!Game.hit(st.g, m, p.x + dx, p.y)) { p.m = m; p.x += dx; return true; } }); }
  if (k === 'S' && !Game.hit(st.g, p.m, p.x, p.y + 1)) p.y++;
  if (k === 'D') { while (!Game.hit(st.g, p.m, p.x, p.y + 1)) p.y++; Game.lock(st); }
  Game.draw();
};
Game.draw = function(){
  var st = Game.st, cv = document.getElementById('gc'); if (!st || !cv) return; var ctx = cv.getContext('2d'), s = cv.width / Game.COLS;
  ctx.clearRect(0, 0, cv.width, cv.height);
  var cell = function(x, y, col, a){ if (y < 0) return; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3, s * 0.22); else ctx.rect(x * s + 1.5, y * s + 1.5, s - 3, s - 3); ctx.fill(); ctx.globalAlpha = 1; };
  st.g.forEach(function(row, y){ row.forEach(function(v, x){ if (v) cell(x, y, Game.C[v - 1], 0.9); }); });
  var p = st.p, gy = p.y; while (!Game.hit(st.g, p.m, p.x, gy + 1)) gy++;
  p.m.forEach(function(row, r){ row.forEach(function(v, c){ if (v) { cell(p.x + c, gy + r, Game.C[p.c - 1], 0.18); cell(p.x + c, p.y + r, Game.C[p.c - 1], 1); } }); });
  var l = document.getElementById('gl'); if (l) l.textContent = st.lines;
};
Game.start = function(){
  UI.awake();
  var cv = document.getElementById('gc'), w = Math.min(240, Math.floor(window.innerWidth * 0.62 / Game.COLS) * Game.COLS);
  cv.width = w; cv.height = w / Game.COLS * Game.ROWS; cv.style.width = w + 'px';
  var st = Game.st = {g:Game.empty(), lines:0, t0:Date.now(), acc:0, last:Date.now(), over:false}; Game.spawn(st); Game.draw();
  UI.every(function(){
    var now = Date.now(), left = Game.CAP - (now - st.t0) / 1000, el = document.getElementById('gt'); if (!el) return;
    el.textContent = SOS.mmss(Math.ceil(left));
    if (left <= 0) { st.over = true; Game.end(); return; }
    st.acc += now - st.last; st.last = now; var speed = Math.max(220, 700 - st.lines * 25);
    if (st.acc >= speed) { st.acc = 0; if (Game.hit(st.g, st.p.m, st.p.x, st.p.y + 1)) Game.lock(st); else st.p.y++; Game.draw(); }
  }, 50);
  var keys = {ArrowLeft:'L', ArrowRight:'R', ArrowUp:'U', ArrowDown:'S', ' ':'D'}, kd = function(e){ if (keys[e.key]) { e.preventDefault(); Game.key(keys[e.key]); } };
  window.addEventListener('keydown', kd); UI.timers.push(function(){ window.removeEventListener('keydown', kd); Game.st = null; });
  var sx, sy; cv.addEventListener('pointerdown', function(e){ sx = e.clientX; sy = e.clientY; });
  cv.addEventListener('pointerup', function(e){ var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) Game.key('U'); else if (Math.abs(dx) > Math.abs(dy)) Game.key(dx > 0 ? 'R' : 'L'); else if (dy > 0) Game.key('D'); });
};
Game.end = function(){
  var box = document.getElementById('gend'); if (box) box.hidden = false; UI.chime();
  if (!UI.flow.gameXp) { UI.flow.gameXp = true; S.earn('game'); }
};
UI.act('gk', function(el){ Game.key(el.dataset.k); });
UI.act('gameBack', function(){ var st = Game.st; if (st && !UI.flow.gameXp && Date.now() - st.t0 > 6e4) { UI.flow.gameXp = true; S.earn('game'); } if (UI.flow.t0) UI.flow.s = 'wave'; UI.go(UI.flow.t0 ? '#/sos' : '#/reset'); });
UI.route('game', function(){
  return {nav:false, html:'<div class="stack">' + '<div class="top"><button class="icon-btn" data-a="gameBack" aria-label="Back">' + UI.icon('back') + '</button><span class="label">Block Drop</span>' + UI.why(['tetris'], 'Why') + '</div>' +
    '<div class="row between"><span class="label">Time left <b class="num" id="gt" style="font-size:15px;color:var(--fg)">3:00</b></span><span class="label">Lines <b class="num" id="gl" style="font-size:15px;color:var(--fg)">0</b></span></div>' +
    '<canvas id="gc" class="game" aria-label="Falling block puzzle"></canvas>' +
    '<div class="pad"><button data-a="gk" data-k="L" aria-label="Left">' + UI.icon('back') + '</button><button data-a="gk" data-k="U" aria-label="Rotate">' + UI.icon('rot') + '</button><button data-a="gk" data-k="R" aria-label="Right">' + UI.icon('right') + '</button><button data-a="gk" data-k="D" aria-label="Drop">' + UI.icon('drop') + '</button></div>' +
    '<div id="gend" class="card glow center stack-s" hidden><h3>Time. 3 minutes is enough.</h3><p class="small">Games are a tool here, not a hiding place.</p><button class="btn primary block" data-a="gameBack">Back to the wave</button></div>' +
    '<p class="small faint center">Tap the board to rotate, swipe to move or drop. Keeping your eyes busy takes the edge off a craving.</p></div>', mount:Game.start};
});
