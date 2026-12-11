(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. RẮN SĂN MỒI ĐẤU TRƯỜNG / BATTLE SNAKE NEON (60s / CHẠM 15 ĐIỂM · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createSnakeGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 32, ROWS = 20, CELL = 32;
    var W = COLS * CELL, H = ROWS * CELL;
    var WIN_SCORE = 15, MATCH_SEC = 90;
    var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // 0:R, 1:D, 2:L, 3:U

    var s1 = 0, s2 = 0, timeLeft = MATCH_SEC, lastSecShown = MATCH_SEC, winner = 0;
    var sn1 = null, sn2 = null;
    var foods = [];
    var particles = [];
    var guestDir = -1;
    var destroyed = false, rafId = 0, lastT = 0, stepAcc = 0, netAcc = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="sn-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="sn-s2">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat">⏱ <strong id="sn-time">' + MATCH_SEC + 's</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local' ? 'Người chơi 1: WASD · Người chơi 2: Mũi tên · 🍎+1 · 💎+3' : 'Lái: WASD / Mũi tên · 🍎+1 · 💎+3') +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="sn-wrap">' +
          '<canvas id="sn-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="sn-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls">' +
          '<div class="touch-dpad">' +
            '<span></span><button type="button" class="touch-btn fire" data-sndir="3" data-snwho="1">▲</button><span></span>' +
            '<button type="button" class="touch-btn fire" data-sndir="2" data-snwho="1">◀</button>' +
            '<button type="button" class="touch-btn fire" data-sndir="1" data-snwho="1">▼</button>' +
            '<button type="button" class="touch-btn fire" data-sndir="0" data-snwho="1">▶</button>' +
          '</div>' +
          (mode === 'local'
            ? '<div class="touch-dpad">' +
                '<span></span><button type="button" class="touch-btn water" data-sndir="3" data-snwho="2">▲</button><span></span>' +
                '<button type="button" class="touch-btn water" data-sndir="2" data-snwho="2">◀</button>' +
                '<button type="button" class="touch-btn water" data-sndir="1" data-snwho="2">▼</button>' +
                '<button type="button" class="touch-btn water" data-sndir="0" data-snwho="2">▶</button>' +
              '</div>'
            : '<span class="pill-stat">Ăn 🍎 +1 · 💎 +3</span>') +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#sn-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#sn-overlay');
    var s1El = container.querySelector('#sn-s1');
    var s2El = container.querySelector('#sn-s2');
    var timeEl = container.querySelector('#sn-time');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#sn-wrap'), W, H, { hasControls: true, maxScale: 1.32, mobileReserve: 255 });
    }

    function burst(cx, cy, col, n) {
      for (var i = 0; i < (n || 16); i++) {
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 210;
        particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, max: 0.4, col: col, r: 3 + Math.random() * 3 });
      }
    }

    function makeSnake(id) {
      if (id === 1) {
        return { id: 1, body: [[6, 10], [5, 10], [4, 10], [3, 10]], dir: 0, nextDir: 0, grow: 0, respawn: 0 };
      }
      return { id: 2, body: [[COLS - 7, 10], [COLS - 6, 10], [COLS - 5, 10], [COLS - 4, 10]], dir: 2, nextDir: 2, grow: 0, respawn: 0 };
    }

    function cellOccupied(x, y) {
      var i;
      for (i = 0; i < sn1.body.length; i++) if (sn1.body[i][0] === x && sn1.body[i][1] === y) return true;
      for (i = 0; i < sn2.body.length; i++) if (sn2.body[i][0] === x && sn2.body[i][1] === y) return true;
      for (i = 0; i < foods.length; i++) if (foods[i].x === x && foods[i].y === y) return true;
      return false;
    }

    function spawnFood(isGem) {
      for (var tries = 0; tries < 120; tries++) {
        var fx = 1 + Math.floor(Math.random() * (COLS - 2));
        var fy = 1 + Math.floor(Math.random() * (ROWS - 2));
        if (!cellOccupied(fx, fy)) {
          foods.push({ x: fx, y: fy, kind: isGem ? 2 : 1 });
          return;
        }
      }
    }

    function ensureFoods() {
      var hasGem = foods.some(function (f) { return f.kind === 2; });
      while (foods.length < 3) {
        spawnFood(!hasGem && Math.random() < 0.25);
        hasGem = foods.some(function (f) { return f.kind === 2; });
      }
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số chung cuộc: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="sn-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#sn-rematch').onclick = function () { restart(true); };
    }

    function restart(broadcast) {
      s1 = 0; s2 = 0; timeLeft = MATCH_SEC; winner = 0;
      stepAcc = 0; guestDir = -1; particles = []; foods = [];
      sn1 = makeSnake(1); sn2 = makeSnake(2);
      if (!isGuest) ensureFoods();
      s1El.textContent = '0'; s2El.textContent = '0'; timeEl.textContent = MATCH_SEC + 's';
      overlay.classList.add('hidden');
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'sn_restart' });
    }

    function isDanger(x, y, selfId) {
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
      var i;
      if (sn1.respawn <= 0) {
        var lim1 = sn1.body.length - (sn1.grow === 0 ? 1 : 0);
        for (i = 0; i < lim1; i++) {
          if (sn1.body[i][0] === x && sn1.body[i][1] === y) return true;
        }
      }
      if (sn2.respawn <= 0) {
        var lim2 = sn2.body.length - (sn2.grow === 0 ? 1 : 0);
        for (i = 0; i < lim2; i++) {
          if (sn2.body[i][0] === x && sn2.body[i][1] === y) return true;
        }
      }
      return false;
    }

    function chooseAIDir() {
      if (sn2.respawn > 0 || foods.length === 0) return;
      var head = sn2.body[0];
      // Pick closest high-value food
      var target = foods[0], bestDist = 9999;
      foods.forEach(function (f) {
        var d = (Math.abs(f.x - head[0]) + Math.abs(f.y - head[1])) - (f.kind === 2 ? 5 : 0);
        if (d < bestDist) { bestDist = d; target = f; }
      });

      var cands = [sn2.dir, (sn2.dir + 1) % 4, (sn2.dir + 3) % 4];
      var bestD = sn2.dir, bestSc = -99999;
      for (var i = 0; i < cands.length; i++) {
        var d = cands[i];
        var nx = head[0] + DIRS[d][0], ny = head[1] + DIRS[d][1];
        if (isDanger(nx, ny, 2)) continue;
        // Count free escape neighbors around (nx, ny)
        var escapes = 0;
        for (var k = 0; k < 4; k++) {
          if (!isDanger(nx + DIRS[k][0], ny + DIRS[k][1], 2)) escapes++;
        }
        var dist = Math.abs(target.x - nx) + Math.abs(target.y - ny);
        var sc = escapes * 14 - dist * 3 + Math.random() * 1.4;
        if (sc > bestSc) { bestSc = sc; bestD = d; }
      }
      sn2.nextDir = bestD;
    }

    function killSnake(sn) {
      var head = sn.body[0];
      burst(head[0] * CELL + CELL / 2, head[1] * CELL + CELL / 2, sn.id === 1 ? '#fb923c' : '#38bdf8', 24);
      DuoArena.SFX.explode();
      if (sn.id === 1) { s1 = Math.max(0, s1 - 1); s1El.textContent = String(s1); }
      else { s2 = Math.max(0, s2 - 1); s2El.textContent = String(s2); }
      var fresh = makeSnake(sn.id);
      var other = sn.id === 1 ? sn2 : sn1;
      var rowsTry = [10, 4, 15, 2, 17];
      for (var ri = 0; ri < rowsTry.length; ri++) {
        var ry = rowsTry[ri];
        var cand = fresh.body.map(function (seg) { return [seg[0], ry]; });
        var clash = other.body.some(function (ob) {
          return cand.some(function (cb) { return Math.abs(ob[0] - cb[0]) <= 1 && Math.abs(ob[1] - cb[1]) <= 1; });
        });
        if (!clash) { fresh.body = cand; break; }
      }
      sn.body = fresh.body; sn.dir = fresh.dir; sn.nextDir = fresh.nextDir; sn.grow = 0; sn.respawn = 1.1;
    }

    function stepGrid() {
      if (mode === 'ai') chooseAIDir();
      else if (isHost && guestDir >= 0 && (guestDir + 2) % 4 !== sn2.dir) {
        sn2.nextDir = guestDir;
      }

      var snakes = [sn1, sn2];
      var nextHeads = [null, null];

      for (var i = 0; i < 2; i++) {
        var sn = snakes[i];
        if (sn.respawn > 0) continue;
        if ((sn.nextDir + 2) % 4 !== sn.dir) sn.dir = sn.nextDir;
        nextHeads[i] = [sn.body[0][0] + DIRS[sn.dir][0], sn.body[0][1] + DIRS[sn.dir][1]];
      }

      // Check head-on collision
      if (nextHeads[0] && nextHeads[1] && nextHeads[0][0] === nextHeads[1][0] && nextHeads[0][1] === nextHeads[1][1]) {
        killSnake(sn1); killSnake(sn2);
        return;
      }

      var died = [false, false];
      for (var j = 0; j < 2; j++) {
        var nh = nextHeads[j];
        if (!nh) continue;
        if (isDanger(nh[0], nh[1], snakes[j].id)) died[j] = true;
      }

      for (var k = 0; k < 2; k++) {
        if (died[k]) { killSnake(snakes[k]); continue; }
        var sk = snakes[k], head = nextHeads[k];
        if (!head) continue;
        sk.body.unshift(head);

        var ateIdx = -1;
        for (var fi = 0; fi < foods.length; fi++) {
          if (foods[fi].x === head[0] && foods[fi].y === head[1]) { ateIdx = fi; break; }
        }
        if (ateIdx >= 0) {
          var fd = foods.splice(ateIdx, 1)[0];
          var pts = fd.kind === 2 ? 3 : 1;
          sk.grow += fd.kind === 2 ? 2 : 1;
          if (sk.id === 1) { s1 += pts; s1El.textContent = String(s1); }
          else { s2 += pts; s2El.textContent = String(s2); }
          DuoArena.SFX.gem();
          burst(head[0] * CELL + CELL / 2, head[1] * CELL + CELL / 2, fd.kind === 2 ? '#38bdf8' : '#fde047', 14);
          ensureFoods();
        }
        if (sk.grow > 0) sk.grow--;
        else sk.body.pop();
      }

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        var w = s1 >= WIN_SCORE && s2 >= WIN_SCORE ? (s1 > s2 ? 1 : (s2 > s1 ? 2 : 3)) : (s1 >= WIN_SCORE ? 1 : 2);
        showWin(w);
      }
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.92; pt.vy *= 0.92; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendSn) stepPhysics.sendSn = DuoArena.createInputSender('sn_in', 160);
        if (guestDir >= 0) stepPhysics.sendSn({ dir: guestDir });
        return;
      }

      if (winner) return;

      timeLeft = Math.max(0, timeLeft - dt);
      var curSec = Math.ceil(timeLeft);
      if (curSec !== lastSecShown) { lastSecShown = curSec; timeEl.textContent = curSec + 's'; }
      if (timeLeft <= 0) {
        showWin(s1 > s2 ? 1 : (s2 > s1 ? 2 : 3));
        if (isHost) sendState();
        return;
      }

      if (sn1.respawn > 0) sn1.respawn = Math.max(0, sn1.respawn - dt);
      if (sn2.respawn > 0) sn2.respawn = Math.max(0, sn2.respawn - dt);

      stepAcc += dt;
      if (stepAcc >= 0.115) {
        stepAcc -= 0.115;
        stepGrid();
        if (isHost) sendState();
      }
    }

    function sendState() {
      DuoArena.Net.send({
        type: 'sn_st',
        s1: s1, s2: s2, t: Math.ceil(timeLeft), win: winner,
        b1: sn1.body, r1: sn1.respawn > 0 ? 1 : 0, d1: sn1.dir,
        b2: sn2.body, r2: sn2.respawn > 0 ? 1 : 0, d2: sn2.dir,
        fd: foods
      });
    }

    var _snOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var snBgCache = _snOff.canvas;
    (function bakeSnBg() {
      var bc = _snOff.ctx;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          bc.fillStyle = (r + c) % 2 === 0 ? '#c3dfc6' : '#b5d6b9';
          bc.fillRect(c * CELL, r * CELL, CELL, CELL);
        }
      }
      bc.strokeStyle = '#1e4d2b'; bc.lineWidth = 7; bc.strokeRect(3.5, 3.5, W - 7, H - 7);
    })();

    function drawSnake(sn, bodyCol, headCol, now) {
      if (!sn || !sn.body || sn.body.length === 0) return;
      if (sn.respawn > 0 && Math.floor(now / 90) % 2 === 0) return;
      ctx.save();
      var h = sn.body[0];
      var hcx = h[0] * CELL + CELL / 2, hcy = h[1] * CELL + CELL / 2;
      var d = DIRS[sn.dir] || [1, 0];
      if (Math.sin(now * 0.012) > 0.25) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        var tx = hcx + d[0] * (CELL * 0.52), ty = hcy + d[1] * (CELL * 0.52);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + d[0] * 7, ty + d[1] * 7);
        ctx.lineTo(tx + d[0] * 10 - d[1] * 3, ty + d[1] * 10 + d[0] * 3);
        ctx.moveTo(tx + d[0] * 7, ty + d[1] * 7);
        ctx.lineTo(tx + d[0] * 10 + d[1] * 3, ty + d[1] * 10 - d[0] * 3);
        ctx.stroke();
      }
      // Smooth continuous rounded spine connecting all body segments!
      if (sn.body.length > 1) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(15,23,42,0.18)'; ctx.lineWidth = CELL - 5;
        ctx.beginPath();
        ctx.moveTo(sn.body[0][0] * CELL + CELL / 2 + 1.5, sn.body[0][1] * CELL + CELL / 2 + 2.5);
        for (var si0 = 1; si0 < sn.body.length; si0++) ctx.lineTo(sn.body[si0][0] * CELL + CELL / 2 + 1.5, sn.body[si0][1] * CELL + CELL / 2 + 2.5);
        ctx.stroke();
        ctx.strokeStyle = bodyCol; ctx.lineWidth = CELL - 7;
        ctx.beginPath();
        ctx.moveTo(sn.body[0][0] * CELL + CELL / 2, sn.body[0][1] * CELL + CELL / 2);
        for (var si1 = 1; si1 < sn.body.length; si1++) ctx.lineTo(sn.body[si1][0] * CELL + CELL / 2, sn.body[si1][1] * CELL + CELL / 2);
        ctx.stroke();
        ctx.restore();
      }
      for (var i = sn.body.length - 1; i >= 0; i--) {
        var seg = sn.body[i];
        var taper = i === sn.body.length - 1 ? 6 : (i === 0 ? 1.5 : 3.2);
        var x = seg[0] * CELL + taper, y = seg[1] * CELL + taper, sz = CELL - taper * 2;
        if (i === 0) {
          DuoArena.drawGlow(ctx, hcx, hcy, bodyCol, 22);
          ctx.fillStyle = headCol;
          ctx.beginPath(); ctx.roundRect(x, y, sz, sz, 9); ctx.fill();
        }
        if (i > 0 && i % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.beginPath(); ctx.arc(seg[0] * CELL + CELL / 2, seg[1] * CELL + CELL / 2, sz * 0.22, 0, Math.PI * 2); ctx.fill();
        }
      }
      var ex = hcx + d[0] * 6, ey = hcy + d[1] * 6;
      var px = -d[1] * 6, py = d[0] * 6;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ex + px, ey + py, 3.8, 0, Math.PI * 2); ctx.arc(ex - px, ey - py, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(ex + px + d[0] * 1.5, ey + py + d[1] * 1.5, 1.9, 0, Math.PI * 2); ctx.arc(ex - px + d[0] * 1.5, ey - py + d[1] * 1.5, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function render(now) {
      ctx.drawImage(snBgCache, 0, 0, W, H);

      foods.forEach(function (f) {
        var cx = f.x * CELL + CELL / 2, cy = f.y * CELL + CELL / 2;
        var pulse = 1 + Math.sin(now * 0.008 + f.x) * 0.12;
        ctx.save();
        ctx.translate(cx, cy); ctx.scale(pulse, pulse);
        if (f.kind === 2) {
          DuoArena.drawGlow(ctx, 0, 0, '#38bdf8', 18);
          ctx.fillStyle = '#2563eb';
          ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(11, 0); ctx.lineTo(0, 12); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#93c5fd';
          ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(6, -2); ctx.lineTo(0, 2); ctx.lineTo(-6, -2); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.8; ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.beginPath(); ctx.ellipse(1, 8, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.arc(-3.5, -3.5, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#78350f'; ctx.fillRect(-1, -13, 2, 5);
          ctx.fillStyle = '#22c55e';
          ctx.beginPath(); ctx.ellipse(4, -11, 4.5, 2.5, -0.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      drawSnake(sn1, '#ea580c', '#fdba74', now);
      drawSnake(sn2, '#0284c7', '#7dd3fc', now);

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function applyTurn(who, d) {
      if (isGuest) {
        if (guestDir !== d) {
          guestDir = d;
          DuoArena.Net.send({ type: 'sn_in', dir: d, force: 1 });
        }
        return;
      }
      var target = who === 2 ? sn2 : sn1;
      if ((d + 2) % 4 !== target.dir) target.nextDir = d;
    }

    var snKeys = {};
    var snKeyCtrl = DuoArena.createKeyInput(snKeys, {
      prevent: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
      onDown: function (code) {
        var p1Map = { KeyD: 0, KeyS: 1, KeyA: 2, KeyW: 3 };
        var p2Map = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 };
        if (isGuest) {
          var gd = p1Map[code] !== undefined ? p1Map[code] : p2Map[code];
          if (gd !== undefined) applyTurn(2, gd);
        } else if (mode === 'local') {
          if (p1Map[code] !== undefined) applyTurn(1, p1Map[code]);
          if (p2Map[code] !== undefined) applyTurn(2, p2Map[code]);
        } else {
          var d = p1Map[code] !== undefined ? p1Map[code] : p2Map[code];
          if (d !== undefined) applyTurn(1, d);
        }
      }
    });

    container.querySelectorAll('[data-sndir]').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        applyTurn(Number(btn.dataset.snwho), Number(btn.dataset.sndir));
      });
    });

    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'sn_in') { guestDir = msg.dir; }
        else if (isGuest && msg.type === 'sn_st') {
          if (msg.s1 !== s1 || msg.s2 !== s2) {
            if (msg.s1 > s1 || msg.s2 > s2) DuoArena.SFX.gem(); else DuoArena.SFX.explode();
            s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2);
          }
          timeEl.textContent = msg.t + 's';
          sn1.body = msg.b1 || sn1.body; sn1.respawn = msg.r1 ? 0.5 : 0; sn1.dir = msg.d1;
          sn2.body = msg.b2 || sn2.body; sn2.respawn = msg.r2 ? 0.5 : 0; sn2.dir = msg.d2;
          foods = msg.fd || [];
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'sn_restart') restart(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      stepPhysics(dt);
      render(now);
      rafId = requestAnimationFrame(loop);
    }

    resize(); restart(false); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        snKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. SÚT LUÂN LƯU NEON / PENALTY SHOOTOUT (5 GÓC · SUDDEN DEATH · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createPenaltyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var ZONES = [
      { id: 0, label: 'Trái cao',   x: 245, y: 122, diveX: 280, diveY: 165, tilt: -0.58 },
      { id: 1, label: 'Giữa cao',   x: 450, y: 112, diveX: 450, diveY: 145, tilt: 0 },
      { id: 2, label: 'Phải cao',   x: 655, y: 122, diveX: 620, diveY: 165, tilt: 0.58 },
      { id: 3, label: 'Trái thấp',  x: 245, y: 238, diveX: 280, diveY: 245, tilt: -0.92 },
      { id: 4, label: 'Phải thấp',  x: 655, y: 238, diveX: 620, diveY: 245, tilt: 0.92 }
    ];

    var W = 900, H = 480;
    var kickNum = 0; // 0..9 standard (5 each), then sudden death
    var shooter = 1; // 1 or 2
    var s1 = 0, s2 = 0, k1 = 0, k2 = 0, winner = 0;
    var phase = 'choose'; // 'choose' | 'local_keeper' | 'anim' | 'over'
    var shootChoice = -1, keepChoice = -1;
    var pendingGuestPick = null;
    var animT = 0, lastOutcome = '';
    var p1History = [];
    var destroyed = false, rafId = 0, lastT = 0, nextTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="pn-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="pn-s2">0</strong></span>' +
            '<span class="pill-stat" id="pn-round">Lượt 1/5</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="pn-status">Chọn góc sút!</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="pn-rematch">Đá lại trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="pn-wrap">' +
          '<canvas id="pn-canvas"></canvas>' +
        '</div>' +
        '<div class="pn-controls" id="pn-controls">' +
          ZONES.map(function (z) {
            return '<button type="button" class="pn-zone-btn" data-pnz="' + z.id + '">' + z.label + '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#pn-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var s1El = container.querySelector('#pn-s1');
    var s2El = container.querySelector('#pn-s2');
    var roundEl = container.querySelector('#pn-round');
    var statusEl = container.querySelector('#pn-status');
    var rematchBtn = container.querySelector('#pn-rematch');
    var zoneBtns = Array.prototype.slice.call(container.querySelectorAll('[data-pnz]'));

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#pn-wrap'), W, H, { hasControls: true, maxScale: 1.25, mobileReserve: 275 });
    }

    function myRoleThisKick() {
      var myNum = isHost ? 1 : 2;
      return myNum === shooter ? 'shoot' : 'keep';
    }

    function pickAIZone(isKeeping) {
      if (isKeeping && p1History.length >= 2 && Math.random() < 0.32) {
        return p1History[p1History.length - 1];
      }
      return Math.floor(Math.random() * ZONES.length);
    }

    function updateUI() {
      s1El.textContent = String(s1);
      s2El.textContent = String(s2);
      var rNum = Math.floor(kickNum / 2) + 1;
      roundEl.textContent = rNum <= 5 ? ('Lượt ' + rNum + '/5') : ('Đá luân lưu #' + rNum);
      rematchBtn.classList.toggle('hidden', !winner);

      var disableBtns = phase === 'anim' || phase === 'over';
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1);
        statusEl.className = 'status-banner win';
      } else if (phase === 'anim') {
        statusEl.textContent = lastOutcome;
        statusEl.className = 'status-banner ' + (lastOutcome.indexOf('VÀO') !== -1 ? 'win' : 'p2');
      } else if (mode === 'ai') {
        statusEl.textContent = shooter === 1 ? '⚽ Lượt bạn SÚT — Chọn 1 trong 5 góc khung thành!' : '🧤 Lượt bạn BẮT — Đoán hướng sút của AI!';
        statusEl.className = 'status-banner ' + (shooter === 1 ? 'p1' : 'p2');
      } else if (mode === 'local') {
        if (phase === 'choose') {
          statusEl.textContent = '⚽ Người chơi ' + shooter + ' chọn góc SÚT bí mật (đối thủ quay đi nhé!)';
          statusEl.className = 'status-banner ' + (shooter === 1 ? 'p1' : 'p2');
        } else {
          var keeper = shooter === 1 ? 2 : 1;
          statusEl.textContent = '🧤 Người chơi ' + keeper + ' chọn hướng ĐỔ NGƯỜI cản phá!';
          statusEl.className = 'status-banner ' + (keeper === 1 ? 'p1' : 'p2');
        }
      } else {
        var r = myRoleThisKick();
        var picked = r === 'shoot' ? shootChoice >= 0 : keepChoice >= 0;
        disableBtns = disableBtns || picked;
        statusEl.textContent = picked
          ? 'Đã chốt hướng! Đang chờ đối thủ...'
          : (r === 'shoot' ? '⚽ Lượt bạn SÚT — Chọn kín góc sút!' : '🧤 Lượt bạn BẮT — Chọn kín hướng cản phá!');
        statusEl.className = 'status-banner ' + (r === 'shoot' ? 'p1' : 'p2');
      }

      zoneBtns.forEach(function (b) { b.disabled = disableBtns; });
    }

    function checkMatchWinner() {
      // Standard 5 kicks each: early mathematical clinch check
      if (k1 <= 5 && k2 <= 5) {
        var rem1 = 5 - k1, rem2 = 5 - k2;
        if (s1 > s2 + rem2) return 1;
        if (s2 > s1 + rem1) return 2;
        if (k1 === 5 && k2 === 5 && s1 !== s2) return s1 > s2 ? 1 : 2;
        return 0;
      }
      // Sudden death: after equal kicks, higher score wins
      if (k1 === k2 && s1 !== s2) return s1 > s2 ? 1 : 2;
      return 0;
    }

    function resolveKick(shZ, kpZ) {
      shootChoice = shZ;
      keepChoice = kpZ;
      phase = 'anim';
      animT = 0;
      var goal = shZ !== kpZ;
      if (shooter === 1) { k1++; if (goal) s1++; }
      else { k2++; if (goal) s2++; }

      lastOutcome = goal ? '⚽ VÀO RỒI! Cú sút quá hiểm!' : '🧤 CẢN PHÁ THÀNH CÔNG!';
      if (goal) DuoArena.SFX.goal(); else DuoArena.SFX.hit();
      updateUI();

      if (nextTimer) clearTimeout(nextTimer);
      nextTimer = setTimeout(function () {
        if (destroyed) return;
        var w = checkMatchWinner();
        if (w) {
          winner = w; phase = 'over'; DuoArena.SFX.win(); updateUI();
        } else {
          kickNum++;
          shooter = shooter === 1 ? 2 : 1;
          shootChoice = -1; keepChoice = -1;
          phase = 'choose';
          if (isHost && pendingGuestPick && pendingGuestPick.k === kickNum) {
            var q = pendingGuestPick;
            pendingGuestPick = null;
            if (q.role === 'shoot') shootChoice = q.z; else keepChoice = q.z;
          }
          updateUI();
        }
      }, 1550);
    }

    function chooseZone(zId) {
      if (phase === 'anim' || phase === 'over') return;
      DuoArena.SFX.click();
      if (mode === 'ai') {
        if (shooter === 1) {
          p1History.push(zId);
          resolveKick(zId, pickAIZone(true));
        } else {
          resolveKick(pickAIZone(false), zId);
        }
      } else if (mode === 'local') {
        if (phase === 'choose') {
          shootChoice = zId;
          phase = 'local_keeper';
          updateUI();
        } else if (phase === 'local_keeper') {
          resolveKick(shootChoice, zId);
        }
      } else {
        var r = myRoleThisKick();
        if (r === 'shoot' && shootChoice < 0) shootChoice = zId;
        else if (r === 'keep' && keepChoice < 0) keepChoice = zId;
        else return;

        if (isGuest) {
          DuoArena.Net.send({ type: 'pn_pick', role: r, z: zId, k: kickNum });
        } else if (shootChoice >= 0 && keepChoice >= 0) {
          DuoArena.Net.send({ type: 'pn_res', sh: shootChoice, kp: keepChoice, k: kickNum });
          resolveKick(shootChoice, keepChoice);
          return;
        }
        updateUI();
      }
    }

    var _pnOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var pnBgCache = _pnOff.canvas;
    (function bakePnBg() {
      var pc = _pnOff.ctx;
      var sky = pc.createLinearGradient(0, 0, 0, 290);
      sky.addColorStop(0, '#132642'); sky.addColorStop(0.58, '#23466e'); sky.addColorStop(1, '#3b6a94');
      pc.fillStyle = sky; pc.fillRect(0, 0, W, 290);
      pc.fillStyle = 'rgba(15, 23, 42, 0.36)'; pc.fillRect(0, 212, W, 78);
      pc.fillStyle = 'rgba(254, 243, 199, 0.14)';
      pc.beginPath(); pc.arc(130, 42, 54, 0, Math.PI * 2); pc.arc(W - 130, 42, 54, 0, Math.PI * 2); pc.fill();
      pc.fillStyle = '#157347'; pc.fillRect(0, 290, W, H - 290);
      pc.fillStyle = '#11603b'; pc.fillRect(0, 326, W, 38); pc.fillRect(0, 402, W, 42);
      pc.strokeStyle = 'rgba(255,255,255,0.68)'; pc.lineWidth = 3;
      pc.beginPath(); pc.moveTo(0, 290); pc.lineTo(W, 290); pc.stroke();
      pc.strokeRect(120, 290, W - 240, 145);
      pc.fillStyle = 'rgba(15, 23, 42, 0.24)'; pc.fillRect(190, 70, 520, 220);
      pc.strokeStyle = 'rgba(226, 232, 240, 0.26)'; pc.lineWidth = 1.5;
      for (var nx = 190; nx <= 710; nx += 26) { pc.beginPath(); pc.moveTo(nx, 70); pc.lineTo(nx, 290); pc.stroke(); }
      for (var ny = 70; ny <= 290; ny += 24) { pc.beginPath(); pc.moveTo(190, ny); pc.lineTo(710, ny); pc.stroke(); }
      pc.strokeStyle = 'rgba(15,23,42,0.35)'; pc.lineWidth = 11;
      pc.beginPath(); pc.moveTo(192, 292); pc.lineTo(192, 72); pc.lineTo(712, 72); pc.lineTo(712, 292); pc.stroke();
      pc.strokeStyle = '#f8fafc'; pc.lineWidth = 8;
      pc.beginPath(); pc.moveTo(190, 290); pc.lineTo(190, 70); pc.lineTo(710, 70); pc.lineTo(710, 290); pc.stroke();
    })();

    function render() {
      ctx.drawImage(pnBgCache, 0, 0, W, H);

      // High-contrast frosted target zone badges (100% readable!)
      if (phase === 'choose' || phase === 'local_keeper') {
        ZONES.forEach(function (z) {
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.roundRect(z.x - 42, z.y - 18, 84, 36, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(z.label, z.x, z.y + 0.5);
          ctx.restore();
        });
      }

      // Goalkeeper with crisp white outline for high visibility
      var ease = phase === 'anim' ? Math.min(1, animT / 0.48) : 0;
      ease = 1 - Math.pow(1 - ease, 3);
      var kpZ = keepChoice >= 0 && phase === 'anim' ? ZONES[keepChoice] : null;
      var kx = kpZ ? (450 + (kpZ.diveX - 450) * ease) : 450;
      var ky = kpZ ? (238 + (kpZ.diveY - 238) * ease) : 238;
      var ktilt = kpZ ? kpZ.tilt * ease : 0;
      var keeperCol = shooter === 1 ? '#0284c7' : '#ea580c';

      ctx.save();
      ctx.translate(kx, ky); ctx.rotate(ktilt);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 34, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = keeperCol; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(-22, -32, 44, 62, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(0, -44, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Gloves
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-34, -18, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(34, -18, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Penalty spot & Ball
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(450, 412, 4, 0, Math.PI * 2); ctx.fill();
      var shZ = shootChoice >= 0 && phase === 'anim' ? ZONES[shootChoice] : null;
      var bx = 450, by = 412, br = 20;
      if (shZ) {
        var t = Math.min(1, animT / 0.45);
        var te = 1 - Math.pow(1 - t, 2);
        bx = 450 + (shZ.x - 450) * te;
        by = 412 + (shZ.y - 412) * te - Math.sin(t * Math.PI) * 58;
        br = 20 - 6 * te;
        if (animT > 0.46 && shootChoice === keepChoice) {
          var bt = Math.min(1, (animT - 0.46) / 0.4);
          bx += (shZ.x < 450 ? -95 : 95) * bt;
          by += 60 * bt;
        }
      }
      ctx.save();
      DuoArena.drawGlow(ctx, bx, by, '#fde047', br + 16);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(bx, by, br * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function restart(broadcast) {
      if (nextTimer) { clearTimeout(nextTimer); nextTimer = null; }
      kickNum = 0; shooter = 1; s1 = 0; s2 = 0; k1 = 0; k2 = 0; winner = 0;
      phase = 'choose'; shootChoice = -1; keepChoice = -1; pendingGuestPick = null; animT = 0; p1History = [];
      updateUI();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'pn_restart' });
    }

    zoneBtns.forEach(function (btn) {
      btn.onclick = function () { btn.blur(); chooseZone(Number(btn.dataset.pnz)); };
    });
    canvas.addEventListener('click', function (e) {
      if (phase !== 'choose' && phase !== 'local_keeper') return;
      var rect = canvas.getBoundingClientRect();
      var cx = ((e.clientX - rect.left) / rect.width) * W;
      var cy = ((e.clientY - rect.top) / rect.height) * H;
      var closest = -1, bestD = 70;
      ZONES.forEach(function (z) {
        var d = Math.hypot(cx - z.x, cy - z.y);
        if (d < bestD) { bestD = d; closest = z.id; }
      });
      if (closest >= 0) chooseZone(closest);
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var pnKeys = {};
    var pnKeyCtrl = DuoArena.createKeyInput(pnKeys, {
      onDown: function (code, e) {
        if (e && e.repeat) return;
        var idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(code);
        if (idx !== -1 && zoneBtns[idx] && !zoneBtns[idx].disabled) chooseZone(idx);
      }
    });
    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'pn_pick') {
          if (typeof msg.k === 'number' && msg.k < kickNum) return;
          if (typeof msg.k === 'number' && msg.k > kickNum) {
            pendingGuestPick = msg;
            return;
          }
          if (phase !== 'choose') return;
          if (msg.role === 'shoot') shootChoice = msg.z;
          else keepChoice = msg.z;
          if (shootChoice >= 0 && keepChoice >= 0) {
            DuoArena.Net.send({ type: 'pn_res', sh: shootChoice, kp: keepChoice, k: kickNum });
            resolveKick(shootChoice, keepChoice);
          }
        } else if (isGuest && msg.type === 'pn_res') {
          resolveKick(msg.sh, msg.kp);
        } else if (msg.type === 'pn_restart') {
          restart(false);
        }
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (phase === 'anim') animT += dt;
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize(); restart(false); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        if (nextTimer) clearTimeout(nextTimer);
        pnKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     3. BAY VƯỢT CỘT SONG ĐẤU / NEON FLAPPY RACE (CHẠM 3 THẮNG · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createFlappyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 980, H = 540, WIN_SCORE = 3, BR = 17, PIPE_W = 68, GAP_H = 152;
    var s1 = 0, s2 = 0, winner = 0, roundWait = 0.75, speed = 210;
    var b1 = null, b2 = null, aiFlapCd = 0, aiWobble = 0;
    var pipes = [], particles = [], spawnDist = 0;
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAcc = 0, flAnimT = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="fl-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="fl-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local' ? 'Người chơi 1: W / Space (Chạm trái) · Người chơi 2: ↑ / Enter (Chạm phải)' : 'Bay lên: Chạm màn hình / Space / W / ↑') +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="fl-wrap">' +
          '<canvas id="fl-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="fl-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#fl-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#fl-overlay');
    var s1El = container.querySelector('#fl-s1');
    var s2El = container.querySelector('#fl-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#fl-wrap'), W, H, { hasControls: false, maxScale: 1.32, mobileReserve: 165 });
    }

    function burst(x, y, col) {
      for (var i = 0; i < 20; i++) {
        var a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 230;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, max: 0.45, col: col, r: 3 + Math.random() * 3 });
      }
    }

    function resetRound() {
      b1 = { x: 205, y: H * 0.44, vy: 0, alive: true };
      b2 = { x: 255, y: H * 0.56, vy: 0, alive: true };
      pipes = [];
      spawnDist = 110;
      speed = 210;
      roundWait = 0.75;
    }

    function restart(broadcast) {
      s1 = 0; s2 = 0; winner = 0; particles = [];
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'fl_restart' });
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số chung cuộc: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="fl-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#fl-rematch').onclick = function () { restart(true); };
    }

    function flap(who, fromNet) {
      if (winner || roundWait > 0) return;
      if (!fromNet && isGuest) {
        if (b2 && b2.alive) { b2.vy = -410; b2.flapLock = 0.16; }
        DuoArena.Perf.vibrate(10);
        DuoArena.Net.send({ type: 'fl_flap', y: b2 ? Math.round(b2.y) : null, force: 1 });
        DuoArena.SFX.jump();
        return;
      }
      var b = who === 2 ? b2 : b1;
      if (!b || !b.alive) return;
      b.vy = -410;
      DuoArena.SFX.jump();
    }

    function hitPipe(b, p) {
      if (b.x + BR - 3 > p.x && b.x - BR + 3 < p.x + PIPE_W) {
        if (b.y - BR + 3 < p.gapY - GAP_H / 2 || b.y + BR - 3 > p.gapY + GAP_H / 2) return true;
      }
      return false;
    }

    function stepAI(dt) {
      if (!b2.alive) return;
      if (aiFlapCd > 0) { aiFlapCd -= dt; return; }
      var nextP = null;
      for (var i = 0; i < pipes.length; i++) {
        if (pipes[i].x + PIPE_W > b2.x - 10) { nextP = pipes[i]; break; }
      }
      var targetY = (nextP ? (nextP.gapY + 14) : (H * 0.5)) + aiWobble;
      if (b2.y > targetY + 16 && b2.vy > -25) {
        b2.vy = -410;
        aiFlapCd = 0.2 + Math.random() * 0.08;
        aiWobble = (Math.random() - 0.5) * 34;
      }
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      if (winner) return;
      flAnimT += dt;
      if (isGuest) {
        if (roundWait > 0) return;
        for (var gpi = pipes.length - 1; gpi >= 0; gpi--) {
          pipes[gpi].x -= speed * dt;
          if (typeof pipes[gpi].tx === 'number') {
            pipes[gpi].x = DuoArena.smooth(pipes[gpi].x, pipes[gpi].tx, dt, 10);
          }
          if (pipes[gpi].x + PIPE_W < -30) pipes.splice(gpi, 1);
        }
        [b1, b2].forEach(function (gb) {
          if (!gb || !gb.alive) return;
          if (gb.flapLock > 0) gb.flapLock = Math.max(0, gb.flapLock - dt);
          gb.vy += 1160 * dt;
          gb.y = Math.max(BR, Math.min(H - BR, gb.y + gb.vy * dt));
          if (!(gb.flapLock > 0) && typeof gb.ty === 'number') {
            if (Math.abs(gb.ty - gb.y) > 105) gb.y = gb.ty;
            else gb.y = DuoArena.smooth(gb.y, gb.ty, dt, 10);
          }
        });
        return;
      }
      if (roundWait > 0) { roundWait -= dt; return; }

      speed = Math.min(330, speed + 4.5 * dt);
      spawnDist -= speed * dt;
      if (spawnDist <= 0) {
        spawnDist = 315;
        var gapY = 120 + Math.random() * (H - 240);
        pipes.push({ x: W + 20, gapY: gapY });
      }

      for (var pi = pipes.length - 1; pi >= 0; pi--) {
        pipes[pi].x -= speed * dt;
        if (pipes[pi].x + PIPE_W < -20) pipes.splice(pi, 1);
      }

      if (mode === 'ai') stepAI(dt);

      [b1, b2].forEach(function (b, idx) {
        if (!b.alive) return;
        b.vy += 1160 * dt;
        b.y += b.vy * dt;
        var dead = b.y < BR + 4 || b.y > H - BR - 4;
        for (var k = 0; k < pipes.length && !dead; k++) {
          if (hitPipe(b, pipes[k])) dead = true;
        }
        if (dead) {
          b.alive = false;
          DuoArena.SFX.explode();
          burst(b.x, Math.max(20, Math.min(H - 20, b.y)), idx === 0 ? '#fb923c' : '#38bdf8');
        }
      });

      var scoredNow = false;
      if (!b1.alive || !b2.alive) {
        scoredNow = true;
        if (!b1.alive && !b2.alive) {
          DuoArena.toast('Cùng va cột — Hòa hiệp!');
          resetRound();
        } else if (!b1.alive) {
          s2++; s2El.textContent = String(s2); DuoArena.SFX.goal();
          if (s2 >= WIN_SCORE) showWin(2); else resetRound();
        } else {
          s1++; s1El.textContent = String(s1); DuoArena.SFX.goal();
          if (s1 >= WIN_SCORE) showWin(1); else resetRound();
        }
      }

      if (isHost) {
        netAcc += dt;
        if (scoredNow || winner || netAcc >= 0.025) {
          netAcc = 0;
          DuoArena.Net.send({
            type: 'fl_st', s1: s1, s2: s2, win: winner, rw: roundWait > 0 ? 1 : 0, spd: Math.round(speed), force: (scoredNow || winner) ? 1 : 0,
            b1: [Math.round(b1.y), Math.round(b1.vy), b1.alive ? 1 : 0],
            b2: [Math.round(b2.y), Math.round(b2.vy), b2.alive ? 1 : 0],
            ps: pipes.map(function (p) { return [Math.round(p.x), Math.round(p.gapY)]; })
          });
        }
      }
    }

    var _flOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var flSkyCache = _flOff.canvas;
    (function bakeFlSky() {
      var fc = _flOff.ctx;
      var bg = fc.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#3877b0'); bg.addColorStop(0.65, '#7cc0e8'); bg.addColorStop(1, '#cdebf8');
      fc.fillStyle = bg; fc.fillRect(0, 0, W, H);
      fc.fillStyle = 'rgba(56, 128, 175, 0.25)';
      for (var bx = 20; bx < W; bx += 68) {
        var bh = 55 + ((bx * 37) % 65);
        fc.fillRect(bx, H - 34 - bh, 46, bh);
      }
      fc.fillStyle = '#86efac';
      fc.beginPath(); fc.moveTo(0, H);
      for (var hx = 0; hx <= W; hx += 120) fc.quadraticCurveTo(hx + 60, H - 72, hx + 120, H - 32);
      fc.lineTo(W, H); fc.closePath(); fc.fill();
      fc.fillStyle = 'rgba(255, 255, 255, 0.82)';
      [[140, 78, 32], [450, 62, 28], [760, 92, 35]].forEach(function (cl) {
        fc.beginPath();
        fc.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2);
        fc.arc(cl[0] + cl[2] * 0.85, cl[1] - 6, cl[2] * 1.15, 0, Math.PI * 2);
        fc.arc(cl[0] + cl[2] * 1.75, cl[1] + 2, cl[2] * 0.85, 0, Math.PI * 2);
        fc.fill();
      });
    })();

    function drawBird(b, col, rim, label) {
      if (!b || !b.alive) return;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.max(-0.5, Math.min(0.65, b.vy / 580)));
      DuoArena.drawGlow(ctx, 0, 0, col, BR + 16);
      ctx.fillStyle = col; ctx.strokeStyle = rim; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, BR + 2, BR, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.ellipse(-2, 5, BR * 0.62, BR * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      var wingY = b.vy < -50 ? -5 : (b.vy > 180 ? 5 : Math.sin(flAnimT * 25) * 4);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(-6, 2 + wingY * 0.4, 9, 5.5, wingY * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(7, -4, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(8.5, -4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(15, -3); ctx.lineTo(25, 2); ctx.lineTo(15, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.beginPath(); ctx.roundRect(b.x - 16, b.y - BR - 22, 32, 16, 8); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, b.x, b.y - BR - 14);
      ctx.restore();
    }

    function render() {
      ctx.drawImage(flSkyCache, 0, 0, W, H);
      // Parallax drifting foreground clouds
      var cDrift = (flAnimT * 22) % (W + 180);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      for (var fci = 0; fci < 3; fci++) {
        var fcx = W + 90 - ((cDrift + fci * 360) % (W + 180));
        var fcy = 72 + fci * 34;
        ctx.beginPath(); ctx.ellipse(fcx, fcy, 44, 15, 0, 0, Math.PI * 2); ctx.ellipse(fcx + 24, fcy - 6, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
      }

      if (mode === 'local') {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
        ctx.setLineDash([]);
      }

      pipes.forEach(function (p) {
        var topH = p.gapY - GAP_H / 2;
        var botY = p.gapY + GAP_H / 2;
        ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2.8;
        ctx.fillRect(p.x, 0, PIPE_W, topH); ctx.strokeRect(p.x, -2, PIPE_W, topH + 2);
        ctx.fillRect(p.x, botY, PIPE_W, H - botY); ctx.strokeRect(p.x, botY, PIPE_W, H - botY + 2);
        ctx.fillStyle = '#86efac';
        ctx.fillRect(p.x + 8, 0, 9, topH); ctx.fillRect(p.x + 8, botY, 9, H - botY);
        ctx.fillStyle = 'rgba(20, 83, 45, 0.25)';
        ctx.fillRect(p.x + PIPE_W - 12, 0, 11, topH); ctx.fillRect(p.x + PIPE_W - 12, botY, 11, H - botY);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath(); ctx.roundRect(p.x - 5, topH - 20, PIPE_W + 10, 20, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(p.x - 5, botY, PIPE_W + 10, 20, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#86efac';
        ctx.fillRect(p.x + 4, topH - 18, 9, 16); ctx.fillRect(p.x + 4, botY + 2, 9, 16);
      });

      var gOff = (flAnimT * 140) % 28;
      ctx.fillStyle = '#d9b978'; ctx.fillRect(0, H - 16, W, 16);
      ctx.fillStyle = '#16a34a'; ctx.fillRect(0, H - 24, W, 9);
      ctx.fillStyle = '#4ade80';
      for (var gx = -gOff; gx < W + 28; gx += 28) {
        ctx.fillRect(gx, H - 23, 14, 5);
      }

      drawBird(b1, '#ea580c', '#ffffff', 'P1');
      drawBird(b2, '#2563eb', '#ffffff', mode === 'ai' ? 'AI' : 'P2');

      if (roundWait > 0 && !winner) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('SẴN SÀNG BAY!', W / 2, H / 2);
      }

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (mode === 'local') {
        var rect = canvas.getBoundingClientRect();
        var x = e.clientX - rect.left;
        flap(x < rect.width / 2 ? 1 : 2, false);
      } else {
        flap(isGuest ? 2 : 1, false);
      }
    });

    var flKeys = {};
    var flKeyCtrl = DuoArena.createKeyInput(flKeys, {
      prevent: ['Space', 'ArrowUp'],
      onDown: function (code, e) {
        if (e && e.repeat) return;
        if (mode === 'local') {
          if (code === 'KeyW' || code === 'Space') flap(1, false);
          if (code === 'ArrowUp' || code === 'Enter') flap(2, false);
        } else {
          if (code === 'KeyW' || code === 'Space' || code === 'ArrowUp' || code === 'Enter') flap(isGuest ? 2 : 1, false);
        }
      }
    });

    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'fl_flap') flap(2, true);
        else if (isGuest && msg.type === 'fl_st') {
          var scored = msg.s1 !== s1 || msg.s2 !== s2;
          if (scored) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal(); }
          roundWait = msg.rw ? 0.3 : 0;
          if (msg.spd) speed = msg.spd;
          if (scored || msg.rw) {
            b1.y = msg.b1[0]; b1.vy = msg.b1[1]; b1.alive = !!msg.b1[2]; b1.ty = msg.b1[0];
            b2.y = msg.b2[0]; b2.vy = msg.b2[1]; b2.alive = !!msg.b2[2]; b2.ty = msg.b2[0];
            pipes = (msg.ps || []).map(function (p) { return { x: p[0], tx: p[0], gapY: p[1] }; });
          } else {
            b1.ty = msg.b1[0]; b1.vy = msg.b1[1]; b1.alive = !!msg.b1[2];
            b2.ty = msg.b2[0]; if (!(b2.flapLock > 0)) b2.vy = msg.b2[1]; b2.alive = !!msg.b2[2];
            var incoming = msg.ps || [];
            pipes = incoming.map(function (p) {
              var match = null;
              for (var k = 0; k < pipes.length; k++) {
                if (pipes[k].gapY === p[1] && Math.abs(pipes[k].x - p[0]) < 85) { match = pipes[k]; break; }
              }
              return match ? { x: match.x, tx: p[0], gapY: p[1] } : { x: p[0], tx: p[0], gapY: p[1] };
            });
          }
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'fl_restart') restart(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now; accum += dt;
      while (accum >= 1 / 60) { stepPhysics(1 / 60); accum -= 1 / 60; }
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize(); restart(false); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        flKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. BỐC ĐÁ CHIẾN THUẬT / NIM NEON (1-3-5-7 · LUẬT THƯỜNG / MISÈRE · AI XOR)
     ========================================================================= */
  DuoArena.createNimGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var INIT_HEAPS = [1, 3, 5, 7];
    var heaps = INIT_HEAPS.slice();
    var misere = false; // false: last stone wins | true: last stone loses
    var firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var hoverRow = -1, hoverTake = 0;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="nm-status">Chọn hàng đá & số viên muốn bốc!</span></div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="nm-rule">Luật: Ăn viên cuối THẮNG</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="nm-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="nim-wrap"><div class="nim-card" id="nm-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#nm-status');
    var boardEl = container.querySelector('#nm-board');
    var ruleBtn = container.querySelector('#nm-rule');
    var rematchBtn = container.querySelector('#nm-rematch');

    function syncRuleUI() {
      ruleBtn.classList.toggle('active', misere);
      ruleBtn.textContent = misere ? 'Luật: Bốc viên cuối THUA' : 'Luật: Ăn viên cuối THẮNG';
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function pickAIMove() {
      var nonEmpty = [];
      for (var i = 0; i < heaps.length; i++) if (heaps[i] > 0) nonEmpty.push(i);
      if (nonEmpty.length === 0) return null;

      // Misere endgame special rule when all remaining heaps except at most one have size 1
      if (misere) {
        var big = nonEmpty.filter(function (i) { return heaps[i] > 1; });
        if (big.length === 1) {
          var ones = nonEmpty.length - 1;
          var targetSize = (ones % 2 === 0) ? 1 : 0;
          return { row: big[0], take: heaps[big[0]] - targetSize };
        }
      }

      var nimSum = heaps.reduce(function (a, b) { return a ^ b; }, 0);
      if (nimSum !== 0 && Math.random() < 0.85) {
        for (var r = 0; r < heaps.length; r++) {
          var wanted = heaps[r] ^ nimSum;
          if (wanted < heaps[r]) return { row: r, take: heaps[r] - wanted };
        }
      }
      var rr = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
      return { row: rr, take: 1 + Math.floor(Math.random() * Math.min(2, heaps[rr])) };
    }

    function takeStones(row, count, fromNet) {
      if (winner || rollingTurn || row < 0 || row >= heaps.length || count < 1 || count > heaps[row]) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      heaps[row] -= count;
      hoverRow = -1; hoverTake = 0;
      DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'nm_take', row: row, count: count });

      var totalLeft = heaps.reduce(function (a, b) { return a + b; }, 0);
      if (totalLeft === 0) {
        winner = misere ? (turn === 1 ? 2 : 1) : turn;
        DuoArena.SFX.win();
      } else {
        turn = turn === 1 ? 2 : 1;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) takeStones(mv.row, mv.take, true);
        }, 420);
      }
    }

    function render() {
      syncRuleUI();
      rematchBtn.classList.toggle('hidden', !winner);
      var ok = canInteract();

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide);
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, null, 'Chạm 1 viên đá để bốc');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var html = '';
      for (var r = 0; r < heaps.length; r++) {
        var n = heaps[r];
        html += '<div class="nim-row">' +
          '<span class="nim-row-lbl">Hàng ' + (r + 1) + ' (' + n + ')</span>' +
          '<div class="nim-stones">';
        for (var i = 0; i < n; i++) {
          var takeCnt = n - i;
          var isHi = ok && hoverRow === r && takeCnt <= hoverTake;
          html += '<button type="button" class="nim-stone' + (isHi ? ' preview' : '') + (turn === 1 ? ' p1' : ' p2') + '" data-nmr="' + r + '" data-nmt="' + takeCnt + '"' + (ok ? '' : ' disabled') + ' title="Bốc ' + takeCnt + ' viên"></button>';
        }
        if (n === 0) html += '<span class="nim-empty">Đã hết đá</span>';
        html += '</div></div>';
      }
      boardEl.innerHTML = html;
    }

    boardEl.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch' || !canInteract()) return;
      var b = e.target.closest('[data-nmr]');
      if (!b) return;
      var r = Number(b.dataset.nmr), t = Number(b.dataset.nmt);
      if (r !== hoverRow || t !== hoverTake) { hoverRow = r; hoverTake = t; render(); }
    });
    boardEl.addEventListener('pointerleave', function () {
      if (hoverRow !== -1) { hoverRow = -1; hoverTake = 0; render(); }
    });
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nmr]');
      if (!b || b.disabled) return;
      takeStones(Number(b.dataset.nmr), Number(b.dataset.nmt), false);
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      heaps = INIT_HEAPS.slice();
      turn = startTurn || firstTurn; winner = 0; hoverRow = -1; hoverTake = 0;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'nm_restart', startTurn: turn, misere: misere });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) takeStones(mv.row, mv.take, true);
        }, 420);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'nm',
      p1Label: DuoArena.Players.name(mode, 1),
      p2Label: DuoArena.Players.name(mode, 2),
      extraPayload: function () { return { misere: misere }; },
      onDone: function (w, msg) {
        if (msg && typeof msg.misere === 'boolean') misere = msg.misere;
        firstTurn = w; rollingTurn = false;
        restart(false, w);
      }
    });

    ruleBtn.onclick = function () {
      ruleBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi luật chơi.'); return; }
      misere = !misere;
      DuoArena.SFX.click();
      if (mode === 'online') DuoArena.Net.send({ type: 'nm_rule', misere: misere });
      render();
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'nm_rule') { misere = !!msg.misere; render(); DuoArena.toast(misere ? 'Đã đổi luật: Bốc viên cuối THUA.' : 'Đã đổi luật: Ăn viên cuối THẮNG.'); }
        else if (msg.type === 'nm_take') takeStones(msg.row, msg.count, true);
        else if (msg.type === 'nm_restart') { if (typeof msg.misere === 'boolean') misere = msg.misere; if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    render();
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     5. RẢI SỎI KALAH / MANCALA (6×2 HỐ · ĂN CHUỖI & CƯỚP HỐ · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createMancalaGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    // 0..5: P1 pits (L->R), 6: P1 Store, 7..12: P2 pits (R->L visually), 13: P2 Store
    var pits = new Array(14).fill(4);
    pits[6] = 0; pits[13] = 0;

    var firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var animating = false, activePit = -1;
    var pendingNetPits = [];
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mc-status">Lượt Cam (Hàng dưới)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Dưới') + ': <strong id="mc-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Trên') + ': <strong id="mc-s2">0</strong></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="mc-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="mc-wrap"><div class="mc-board" id="mc-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#mc-status');
    var boardEl = container.querySelector('#mc-board');
    var s1El = container.querySelector('#mc-s1');
    var s2El = container.querySelector('#mc-s2');
    var rematchBtn = container.querySelector('#mc-rematch');

    function isOwnPit(side, idx) {
      return side === 1 ? (idx >= 0 && idx <= 5) : (idx >= 7 && idx <= 12);
    }

    function simulateSow(arr, side, startPit) {
      var b = arr.slice();
      var hand = b[startPit];
      b[startPit] = 0;
      var pos = startPit;
      var oppStore = side === 1 ? 13 : 6;
      var myStore = side === 1 ? 6 : 13;
      while (hand > 0) {
        pos = (pos + 1) % 14;
        if (pos === oppStore) continue;
        b[pos]++; hand--;
      }
      var extraTurn = pos === myStore;
      var captured = 0;
      if (!extraTurn && isOwnPit(side, pos) && b[pos] === 1) {
        var opp = 12 - pos;
        if (b[opp] > 0) {
          captured = b[opp] + 1;
          b[myStore] += captured;
          b[opp] = 0; b[pos] = 0;
        }
      }
      return { board: b, extraTurn: extraTurn, captured: captured };
    }

    function pickAIMove() {
      var bestPit = -1, bestSc = -9999;
      for (var p = 7; p <= 12; p++) {
        if (pits[p] <= 0) continue;
        var sim = simulateSow(pits, 2, p);
        var sc = (sim.board[13] - pits[13]) * 12 + (sim.extraTurn ? 16 : 0) + sim.captured * 14 + Math.random() * 1.5;
        if (sc > bestSc) { bestSc = sc; bestPit = p; }
      }
      return bestPit;
    }

    function canInteract() {
      return !winner && !animating && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function checkEnd() {
      var sum1 = 0, sum2 = 0;
      for (var i = 0; i < 6; i++) sum1 += pits[i];
      for (var j = 7; j <= 12; j++) sum2 += pits[j];
      if (sum1 === 0 || sum2 === 0) {
        pits[6] += sum1; pits[13] += sum2;
        for (var k = 0; k < 6; k++) pits[k] = 0;
        for (var m = 7; m <= 12; m++) pits[m] = 0;
        winner = pits[6] > pits[13] ? 1 : (pits[13] > pits[6] ? 2 : 3);
        DuoArena.SFX.win();
        return true;
      }
      return false;
    }

    function animateSow(startPit, fromNet) {
      if (winner) return;
      if (fromNet && (animating || rollingTurn)) {
        pendingNetPits.push(startPit);
        return;
      }
      if (animating || !isOwnPit(turn, startPit) || pits[startPit] <= 0) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'mc_sow', pit: startPit });

      animating = true;
      var hand = pits[startPit];
      pits[startPit] = 0;
      var pos = startPit;
      var oppStore = turn === 1 ? 13 : 6;
      var myStore = turn === 1 ? 6 : 13;
      activePit = startPit;
      DuoArena.SFX.click();
      render();

      function stepDrop() {
        if (hand > 0) {
          pos = (pos + 1) % 14;
          if (pos === oppStore) pos = (pos + 1) % 14;
          pits[pos]++; hand--;
          activePit = pos;
          DuoArena.SFX.move();
          render();
          schedule(stepDrop, 150);
          return;
        }
        var extraTurn = pos === myStore;
        if (!extraTurn && isOwnPit(turn, pos) && pits[pos] === 1) {
          var opp = 12 - pos;
          if (pits[opp] > 0) {
            var got = pits[opp] + 1;
            pits[myStore] += got;
            pits[opp] = 0; pits[pos] = 0;
            DuoArena.SFX.gem();
            DuoArena.toast('Cướp sạch hố đối diện +' + got + ' sỏi!');
          }
        } else if (extraTurn) {
          DuoArena.SFX.gem();
          DuoArena.toast('Rơi đúng Kho — Được đi thêm lượt!');
        }

        activePit = -1;
        if (!checkEnd() && !extraTurn) {
          turn = turn === 1 ? 2 : 1;
        }
        animating = false;
        render();

        if (!winner && pendingNetPits.length > 0) {
          var nxt = pendingNetPits.shift();
          schedule(function () { animateSow(nxt, true); }, 60);
          return;
        }
        if (!winner && mode === 'ai' && turn === 2) {
          schedule(function () {
            var mv = pickAIMove();
            if (mv >= 0) animateSow(mv, true);
          }, 420);
        }
      }

      schedule(stepDrop, 160);
    }

    function gemsHTML(cnt) {
      var out = '';
      var show = Math.min(cnt, 12);
      for (var i = 0; i < show; i++) out += '<span class="mc-gem"></span>';
      return out;
    }

    function render() {
      s1El.textContent = String(pits[6]); s2El.textContent = String(pits[13]);
      rematchBtn.classList.toggle('hidden', !winner);
      var ok = canInteract();

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Dưới' : 'Trên', pits[6] + ' - ' + pits[13]);
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else if (animating) {
        statusEl.textContent = 'Đang rải sỏi...'; statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Dưới' : 'Trên', 'Chọn hố rải sỏi');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      function pitHTML(idx, cls, label) {
        var playable = ok && isOwnPit(turn, idx) && pits[idx] > 0;
        return '<button type="button" class="mc-pit ' + (cls || '') + (playable ? ' playable' : '') + (idx === activePit ? ' active-step' : '') + '" data-mcp="' + idx + '"' + (playable ? '' : ' disabled') + '>' +
          '<span class="mc-lbl">' + label + '</span>' +
          '<div class="mc-gems">' + gemsHTML(pits[idx]) + '</div>' +
          '<span class="mc-cnt">' + pits[idx] + '</span>' +
        '</button>';
      }

      boardEl.innerHTML =
        pitHTML(13, 'store-left', mode === 'ai' ? 'Kho AI' : 'Kho Xanh') +
        [12, 11, 10, 9, 8, 7].map(function (idx, n) { return pitHTML(idx, 'p2', 'T' + (n + 1)); }).join('') +
        pitHTML(6, 'store-right', 'Kho Cam') +
        [0, 1, 2, 3, 4, 5].map(function (idx, n) { return pitHTML(idx, 'p1', 'D' + (n + 1)); }).join('');
    }

    boardEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mcp]');
      if (!btn || btn.disabled) return;
      animateSow(Number(btn.dataset.mcp), false);
    });

    function restart(broadcast, startTurn) {
      clearTimers();
      pendingNetPits = [];
      pits = new Array(14).fill(4); pits[6] = 0; pits[13] = 0;
      turn = startTurn || firstTurn; winner = 0; animating = false; activePit = -1;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'mc_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        schedule(function () { var mv = pickAIMove(); if (mv >= 0) animateSow(mv, true); }, 420);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'mc',
      p1Label: DuoArena.Players.name(mode, 1, 'Dưới'),
      p2Label: DuoArena.Players.name(mode, 2, 'Trên'),
      onDone: function (w) {
        var saved = pendingNetPits.slice();
        firstTurn = w; rollingTurn = false;
        restart(false, w);
        if (saved.length > 0) {
          pendingNetPits = saved;
          var q = pendingNetPits.shift();
          schedule(function () { animateSow(q, true); }, 80);
        }
      }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'mc_sow') animateSow(msg.pit, true);
        else if (msg.type === 'mc_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    restart(false);
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { clearTimers(); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     6. TÍNH NHẨM TỐC ĐỘ / MATH SPRINT DUEL (CHẠM 7 · AI 3 CẤP · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createMathDuelGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var WIN_SCORE = 7;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, qId = 0;
    var curQ = null; // { id, expr, ans, opts }
    var lock1 = false, lock2 = false, roundResolved = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeQuestion() {
      qId++;
      var ops = ['+', '-', '×'];
      var op = ops[Math.floor(Math.random() * ops.length)];
      var a, b, ans;
      if (op === '+') {
        a = 6 + Math.floor(Math.random() * 39);
        b = 5 + Math.floor(Math.random() * 35);
        ans = a + b;
      } else if (op === '-') {
        a = 18 + Math.floor(Math.random() * 48);
        b = 4 + Math.floor(Math.random() * (a - 3));
        ans = a - b;
      } else {
        a = 3 + Math.floor(Math.random() * 11);
        b = 3 + Math.floor(Math.random() * 10);
        ans = a * b;
      }
      var opts = [ans];
      var offsets = [-10, -4, -3, -2, -1, 1, 2, 3, 4, 10];
      while (opts.length < 4) {
        var cand = ans + offsets[Math.floor(Math.random() * offsets.length)];
        if (cand >= 0 && opts.indexOf(cand) === -1) opts.push(cand);
      }
      for (var i = opts.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = opts[i]; opts[i] = opts[k]; opts[k] = t;
      }
      return { id: qId, expr: a + ' ' + op + ' ' + b + ' = ?', ans: ans, opts: opts };
    }

    var isSplit = mode === 'local';
    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="mt-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="mt-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-mtai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-mtai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-mtai="hard">Khó</button>'
              : '<span class="status-banner" id="mt-status">Chọn đáp án đúng nhanh nhất!</span>') +
            '<button type="button" class="btn-sm btn-go hidden" id="mt-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-wrap">' +
          '<div class="quiz-prompt-card">' +
            '<span class="quiz-tag" id="mt-tag">CÂU HỎI #1</span>' +
            '<div class="quiz-big" id="mt-expr">...</div>' +
            '<div class="quiz-fb" id="mt-fb">Ai tính nhanh &amp; chuẩn hơn sẽ ghi điểm!</div>' +
          '</div>' +
          '<div class="quiz-pads' + (isSplit ? '' : ' single') + '">' +
            '<div class="quiz-pad p1">' +
              '<div class="quiz-pad-head">' + (isSplit ? '🔥 NGƯỜI CHƠI 1' : (mode === 'online' ? (isHost ? '🔥 BẠN (CHỦ PHÒNG)' : '❄️ BẠN (KHÁCH)') : '🔥 CHỌN ĐÁP ÁN')) + '</div>' +
              '<div class="quiz-opts" id="mt-opts-1"></div>' +
            '</div>' +
            (isSplit
              ? '<div class="quiz-pad p2">' +
                  '<div class="quiz-pad-head">❄️ NGƯỜI CHƠI 2</div>' +
                  '<div class="quiz-opts" id="mt-opts-2"></div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#mt-s1');
    var s2El = container.querySelector('#mt-s2');
    var tagEl = container.querySelector('#mt-tag');
    var exprEl = container.querySelector('#mt-expr');
    var fbEl = container.querySelector('#mt-fb');
    var opts1El = container.querySelector('#mt-opts-1');
    var opts2El = container.querySelector('#mt-opts-2');
    var rematchBtn = container.querySelector('#mt-rematch');

    function renderOptions(el, side, locked) {
      if (!el || !curQ) return;
      el.innerHTML = curQ.opts.map(function (val) {
        return '<button type="button" class="quiz-opt-btn" data-mside="' + side + '" data-mval="' + val + '"' + ((locked || winner || roundResolved) ? ' disabled' : '') + '>' + val + '</button>';
      }).join('');
    }

    function loadQuestion(q, broadcast) {
      clearTimers();
      curQ = q;
      lock1 = false; lock2 = false; roundResolved = false;
      tagEl.textContent = 'CÂU HỎI #' + q.id;
      exprEl.textContent = q.expr;
      fbEl.textContent = 'Chọn đáp án đúng nhanh nhất!';
      fbEl.className = 'quiz-fb';
      renderOptions(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), false);
      if (isSplit) renderOptions(opts2El, 2, false);
      if (broadcast && isHost) DuoArena.Net.send({ type: 'mt_q', q: q });

      if (mode === 'ai') {
        var baseMs = aiLevel === 'easy' ? 2800 : (aiLevel === 'hard' ? 1150 : 1850);
        var delay = baseMs + Math.floor(Math.random() * 900);
        schedule(function () {
          if (!winner && !roundResolved && curQ && curQ.id === q.id) {
            handleAnswer(2, q.ans, q.id, true);
          }
        }, delay);
      }
    }

    function finishPoint(who, ansVal, synced) {
      if (!synced && (winner || roundResolved)) return;
      clearTimers();
      roundResolved = true;
      if (synced) { s1 = synced.s1; s2 = synced.s2; }
      else { if (who === 1) s1++; else s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      fbEl.textContent = DuoArena.Players.name(mode, who) + ' đáp đúng (' + ansVal + ') +1 điểm!';
      fbEl.className = 'quiz-fb ok';
      renderOptions(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), true);
      if (isSplit) renderOptions(opts2El, 2, true);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        DuoArena.SFX.win();
        fbEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
        rematchBtn.classList.remove('hidden');
      } else {
        DuoArena.SFX.gem();
        if (!isGuest) schedule(function () { loadQuestion(makeQuestion(), true); }, 760);
      }
      if (!synced && isHost) DuoArena.Net.send({ type: 'mt_pt', who: who, ans: ansVal, s1: s1, s2: s2 });
    }

    function handleAnswer(side, val, qid, fromNet) {
      if (winner || roundResolved || !curQ || qid !== curQ.id) return;
      if (side === 1 && lock1) return;
      if (side === 2 && lock2) return;

      if (!fromNet && isGuest) {
        if (val === curQ.ans) {
          DuoArena.Net.send({ type: 'mt_ans', val: val, qid: qid });
        } else {
          DuoArena.SFX.die();
          lock2 = true;
          fbEl.textContent = 'Sai rồi! Đợi 0.7s để chọn lại...';
          fbEl.className = 'quiz-fb bad';
          renderOptions(opts1El, 2, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock2 = false; renderOptions(opts1El, 2, false); } }, 700);
        }
        return;
      }

      if (val === curQ.ans) {
        finishPoint(side, val, null);
      } else {
        DuoArena.SFX.die();
        if (side === 1) {
          lock1 = true;
          renderOptions(opts1El, 1, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock1 = false; renderOptions(opts1El, 1, false); } }, 700);
        } else {
          lock2 = true;
          if (isSplit) renderOptions(opts2El, 2, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock2 = false; if (isSplit) renderOptions(opts2El, 2, false); } }, 700);
        }
        fbEl.textContent = (side === 1 ? 'Cam' : 'Xanh') + ' chọn sai — tạm khóa 0.7s!';
        fbEl.className = 'quiz-fb bad';
      }
    }

    container.querySelector('.quiz-pads').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mval]');
      if (!btn || btn.disabled || !curQ) return;
      handleAnswer(Number(btn.dataset.mside), Number(btn.dataset.mval), curQ.id, false);
    });

    container.querySelectorAll('[data-mtai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.mtai;
        container.querySelectorAll('[data-mtai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    function restart(broadcast) {
      clearTimers();
      s1 = 0; s2 = 0; winner = 0; qId = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      if (isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'mt_req_restart' }); DuoArena.toast('Đã gửi yêu cầu đấu lại tới chủ phòng.'); }
        exprEl.textContent = 'Đang chờ câu hỏi...';
        return;
      }
      var q = makeQuestion();
      if (broadcast && isHost) DuoArena.Net.send({ type: 'mt_restart', q: q });
      loadQuestion(q, !broadcast && isHost);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var mtKeys = {};
    var mtKeyCtrl = DuoArena.createKeyInput(mtKeys, {
      onDown: function (code, e) {
        if ((e && e.repeat) || winner || roundResolved || !curQ) return;
        var k1 = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
        if (k1 !== -1 && curQ.opts[k1] !== undefined) { handleAnswer(isSplit ? 1 : (isGuest ? 2 : 1), curQ.opts[k1], curQ.id, false); return; }
        if (isSplit) {
          var k2 = ['Digit7', 'Digit8', 'Digit9', 'Digit0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(code);
          if (k2 !== -1) { var oi = k2 % 4; if (curQ.opts[oi] !== undefined) handleAnswer(2, curQ.opts[oi], curQ.id, false); }
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'mt_sync_req' && curQ) DuoArena.Net.send({ type: 'mt_q', q: curQ });
        else if (isHost && msg.type === 'mt_ans') handleAnswer(2, msg.val, msg.qid, true);
        else if (isHost && msg.type === 'mt_req_restart') restart(true);
        else if (isGuest && msg.type === 'mt_q') loadQuestion(msg.q, false);
        else if (isGuest && msg.type === 'mt_pt') finishPoint(msg.who, msg.ans, { s1: msg.s1, s2: msg.s2 });
        else if (isGuest && msg.type === 'mt_restart') {
          s1 = 0; s2 = 0; winner = 0; s1El.textContent = '0'; s2El.textContent = '0';
          rematchBtn.classList.add('hidden');
          loadQuestion(msg.q, false);
        }
      });
    }

    if (isGuest) {
      exprEl.textContent = 'Đang đồng bộ câu hỏi...';
      DuoArena.Net.send({ type: 'mt_sync_req' });
      schedule(function () { if (!curQ) DuoArena.Net.send({ type: 'mt_sync_req' }); }, 350);
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); mtKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     7. ĐẤU TRÍ MÀU SẮC / STROOP COLOR CLASH (LỪA NÃO · CHẠM 7 · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createColorRushGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLORS = [
      { id: 0, name: 'ĐỎ',    hex: '#f43f5e' },
      { id: 1, name: 'XANH',  hex: '#38bdf8' },
      { id: 2, name: 'LÁ',    hex: '#34d399' },
      { id: 3, name: 'VÀNG',  hex: '#d97706' },
      { id: 4, name: 'TÍM',   hex: '#c084fc' }
    ];

    var WIN_SCORE = 7;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, roundNo = 0;
    var curQ = null; // { id, wordId, inkId, askInk, ansId, choices }
    var lock1 = false, lock2 = false, resolved = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeRound() {
      roundNo++;
      var wordId = Math.floor(Math.random() * COLORS.length);
      var inkId = Math.floor(Math.random() * COLORS.length);
      if (inkId === wordId) inkId = (inkId + 1 + Math.floor(Math.random() * (COLORS.length - 1))) % COLORS.length;
      var askInk = roundNo <= 3 ? true : Math.random() < 0.68;
      var ansId = askInk ? inkId : wordId;
      var choices = [ansId];
      while (choices.length < 4) {
        var c = Math.floor(Math.random() * COLORS.length);
        if (choices.indexOf(c) === -1) choices.push(c);
      }
      for (var i = choices.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = choices[i]; choices[i] = choices[k]; choices[k] = t;
      }
      return { id: roundNo, wordId: wordId, inkId: inkId, askInk: askInk, ansId: ansId, choices: choices };
    }

    var isSplit = mode === 'local';
    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="cl-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="cl-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-clai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-clai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-clai="hard">Khó</button>'
              : '<span class="status-banner">Đọc kỹ đề: Chọn MÀU MỰC hay chọn CHỮ!</span>') +
            '<button type="button" class="btn-sm btn-go hidden" id="cl-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-wrap">' +
          '<div class="quiz-prompt-card">' +
            '<span class="quiz-tag" id="cl-rule">CHỌN MÀU MỰC CỦA CHỮ</span>' +
            '<div class="quiz-big stroop-word" id="cl-word">...</div>' +
            '<div class="quiz-fb" id="cl-fb">Đừng để bị lừa mắt nhé!</div>' +
          '</div>' +
          '<div class="quiz-pads' + (isSplit ? '' : ' single') + '">' +
            '<div class="quiz-pad p1">' +
              '<div class="quiz-pad-head">' + (isSplit ? '🔥 NGƯỜI CHƠI 1' : (mode === 'online' ? (isHost ? '🔥 BẠN (CHỦ PHÒNG)' : '❄️ BẠN (KHÁCH)') : '🎨 CHỌN ĐÁP ÁN')) + '</div>' +
              '<div class="quiz-opts" id="cl-opts-1"></div>' +
            '</div>' +
            (isSplit
              ? '<div class="quiz-pad p2">' +
                  '<div class="quiz-pad-head">❄️ NGƯỜI CHƠI 2</div>' +
                  '<div class="quiz-opts" id="cl-opts-2"></div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#cl-s1');
    var s2El = container.querySelector('#cl-s2');
    var ruleEl = container.querySelector('#cl-rule');
    var wordEl = container.querySelector('#cl-word');
    var fbEl = container.querySelector('#cl-fb');
    var opts1El = container.querySelector('#cl-opts-1');
    var opts2El = container.querySelector('#cl-opts-2');
    var rematchBtn = container.querySelector('#cl-rematch');

    function renderOpts(el, side, locked) {
      if (!el || !curQ) return;
      el.innerHTML = curQ.choices.map(function (cid) {
        var c = COLORS[cid];
        return '<button type="button" class="quiz-opt-btn color-btn" data-cside="' + side + '" data-cid="' + cid + '" style="--swatch:' + c.hex + '"' + ((locked || winner || resolved) ? ' disabled' : '') + '>' +
          '<span class="color-dot" style="background:' + c.hex + '"></span>' + c.name +
        '</button>';
      }).join('');
    }

    function loadRound(q, broadcast) {
      clearTimers();
      curQ = q; lock1 = false; lock2 = false; resolved = false;
      ruleEl.textContent = q.askInk ? '🎨 CHỌN MÀU MỰC CỦA CHỮ' : '🔤 CHỌN NGHĨA CỦA CHỮ';
      ruleEl.className = 'quiz-tag ' + (q.askInk ? 'ink' : 'word');
      wordEl.textContent = COLORS[q.wordId].name;
      wordEl.style.color = COLORS[q.inkId].hex;
      fbEl.textContent = 'Bấm nhanh trước đối thủ!';
      fbEl.className = 'quiz-fb';
      renderOpts(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), false);
      if (isSplit) renderOpts(opts2El, 2, false);
      if (broadcast && isHost) DuoArena.Net.send({ type: 'cl_q', q: q });

      if (mode === 'ai') {
        var base = aiLevel === 'easy' ? 2100 : (aiLevel === 'hard' ? 880 : 1400);
        schedule(function () {
          if (!winner && !resolved && curQ && curQ.id === q.id) handlePick(2, q.ansId, q.id, true);
        }, base + Math.floor(Math.random() * 600));
      }
    }

    function finishPoint(who, synced) {
      if (!synced && (winner || resolved)) return;
      clearTimers();
      resolved = true;
      if (synced) { s1 = synced.s1; s2 = synced.s2; }
      else { if (who === 1) s1++; else s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      fbEl.textContent = DuoArena.Players.name(mode, who) + ' phản xạ chuẩn xác +1!';
      fbEl.className = 'quiz-fb ok';
      renderOpts(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), true);
      if (isSplit) renderOpts(opts2El, 2, true);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        DuoArena.SFX.win();
        fbEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
        rematchBtn.classList.remove('hidden');
      } else {
        DuoArena.SFX.gem();
        if (!isGuest) schedule(function () { loadRound(makeRound(), true); }, 680);
      }
      if (!synced && isHost) DuoArena.Net.send({ type: 'cl_pt', who: who, s1: s1, s2: s2 });
    }

    function handlePick(side, cid, qid, fromNet) {
      if (winner || resolved || !curQ || qid !== curQ.id) return;
      if (side === 1 && lock1) return;
      if (side === 2 && lock2) return;

      if (!fromNet && isGuest) {
        if (cid === curQ.ansId) {
          DuoArena.Net.send({ type: 'cl_ans', cid: cid, qid: qid });
        } else {
          DuoArena.SFX.die();
          lock2 = true;
          fbEl.textContent = 'Bị lừa rồi! Khóa 0.65s...';
          fbEl.className = 'quiz-fb bad';
          renderOpts(opts1El, 2, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock2 = false; renderOpts(opts1El, 2, false); } }, 650);
        }
        return;
      }

      if (cid === curQ.ansId) {
        finishPoint(side, null);
      } else {
        DuoArena.SFX.die();
        if (side === 1) {
          lock1 = true; renderOpts(opts1El, 1, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock1 = false; renderOpts(opts1El, 1, false); } }, 650);
        } else {
          lock2 = true; if (isSplit) renderOpts(opts2El, 2, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock2 = false; if (isSplit) renderOpts(opts2El, 2, false); } }, 650);
        }
        fbEl.textContent = (side === 1 ? 'Cam' : 'Xanh') + ' bị lừa mắt — tạm khóa 0.65s!';
        fbEl.className = 'quiz-fb bad';
      }
    }

    container.querySelector('.quiz-pads').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cid]');
      if (!btn || btn.disabled || !curQ) return;
      handlePick(Number(btn.dataset.cside), Number(btn.dataset.cid), curQ.id, false);
    });

    container.querySelectorAll('[data-clai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.clai;
        container.querySelectorAll('[data-clai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    function restart(broadcast) {
      clearTimers();
      s1 = 0; s2 = 0; winner = 0; roundNo = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      if (isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'cl_req_restart' }); DuoArena.toast('Đã gửi yêu cầu đấu lại tới chủ phòng.'); }
        wordEl.textContent = '...';
        return;
      }
      var q = makeRound();
      if (broadcast && isHost) DuoArena.Net.send({ type: 'cl_restart', q: q });
      loadRound(q, !broadcast && isHost);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var clKeys = {};
    var clKeyCtrl = DuoArena.createKeyInput(clKeys, {
      onDown: function (code, e) {
        if ((e && e.repeat) || winner || resolved || !curQ) return;
        var k1 = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
        if (k1 !== -1 && curQ.choices[k1] !== undefined) { handlePick(isSplit ? 1 : (isGuest ? 2 : 1), curQ.choices[k1], curQ.id, false); return; }
        if (isSplit) {
          var k2 = ['Digit7', 'Digit8', 'Digit9', 'Digit0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(code);
          if (k2 !== -1) { var oi = k2 % 4; if (curQ.choices[oi] !== undefined) handlePick(2, curQ.choices[oi], curQ.id, false); }
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'cl_sync_req' && curQ) DuoArena.Net.send({ type: 'cl_q', q: curQ });
        else if (isHost && msg.type === 'cl_ans') handlePick(2, msg.cid, msg.qid, true);
        else if (isHost && msg.type === 'cl_req_restart') restart(true);
        else if (isGuest && msg.type === 'cl_q') loadRound(msg.q, false);
        else if (isGuest && msg.type === 'cl_pt') finishPoint(msg.who, { s1: msg.s1, s2: msg.s2 });
        else if (isGuest && msg.type === 'cl_restart') {
          s1 = 0; s2 = 0; winner = 0; s1El.textContent = '0'; s2El.textContent = '0';
          rematchBtn.classList.add('hidden');
          loadRound(msg.q, false);
        }
      });
    }

    if (isGuest) {
      wordEl.textContent = '...';
      DuoArena.Net.send({ type: 'cl_sync_req' });
      schedule(function () { if (!curQ) DuoArena.Net.send({ type: 'cl_sync_req' }); }, 350);
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); clKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     8. OẲN TÙ TÌ 5 NGUYÊN TỐ / RPS-5 NEON DUEL (KÉO BÚA BAO + THẰN LẰN + SẤM SÉT)
     ========================================================================= */
  DuoArena.createRpsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    // 0: Búa, 1: Bao, 2: Kéo, 3: Thằn Lằn, 4: Sấm Sét
    var ITEMS = [
      { id: 0, icon: '✊', name: 'Búa',      beats: [2, 3], verbs: { 2: 'đập nát', 3: 'đè bẹp' } },
      { id: 1, icon: '✋', name: 'Bao',      beats: [0, 4], verbs: { 0: 'bọc kín', 4: 'triệt tiêu' } },
      { id: 2, icon: '✌️', name: 'Kéo',      beats: [1, 3], verbs: { 1: 'cắt đứt', 3: 'hạ gục' } },
      { id: 3, icon: '🦎', name: 'Thằn Lằn', beats: [1, 4], verbs: { 1: 'ăn sạch', 4: 'hấp thụ' } },
      { id: 4, icon: '⚡', name: 'Sấm Sét',  beats: [0, 2], verbs: { 0: 'bốc hơi', 2: 'làm chảy' } }
    ];

    var WIN_SCORE = 5;
    var fiveMode = true;
    var s1 = 0, s2 = 0, winner = 0;
    var p1Pick = -1, p2Pick = -1, roundNo = 0, pendingGuestRps = null;
    var phase = 'pick'; // 'pick' | 'local_p2' | 'reveal' | 'over'
    var p1Hist = [];
    var revealTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="rp-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="rp-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm active" id="rp-mode-btn">Chế độ: 5 Nguyên tố</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="rp-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="rps-wrap">' +
          '<div class="rps-arena">' +
            '<div class="rps-slot p1" id="rp-slot1">' +
              '<span class="rps-who">' + (mode === 'online' ? (isHost ? 'BẠN (CHỦ)' : 'CHỦ PHÒNG') : 'NGƯỜI CHƠI 1') + '</span>' +
              '<div class="rps-card-face" id="rp-face1">❓</div>' +
              '<span class="rps-pick-lbl" id="rp-lbl1">Đang chọn...</span>' +
            '</div>' +
            '<div class="rps-vs">' +
              '<div class="rps-vs-badge">VS</div>' +
              '<div class="rps-res-txt" id="rp-res">Chọn chiêu để ra đòn!</div>' +
            '</div>' +
            '<div class="rps-slot p2" id="rp-slot2">' +
              '<span class="rps-who">' + (mode === 'ai' ? 'ĐỐI THỦ AI' : (mode === 'online' ? (isGuest ? 'BẠN (KHÁCH)' : 'KHÁCH') : 'NGƯỜI CHƠI 2')) + '</span>' +
              '<div class="rps-card-face" id="rp-face2">❓</div>' +
              '<span class="rps-pick-lbl" id="rp-lbl2">Đang chọn...</span>' +
            '</div>' +
          '</div>' +
          '<div class="rps-choices" id="rp-choices"></div>' +
          '<div class="rps-hint" id="rp-hint"></div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#rp-s1');
    var s2El = container.querySelector('#rp-s2');
    var modeBtn = container.querySelector('#rp-mode-btn');
    var rematchBtn = container.querySelector('#rp-rematch');
    var slot1 = container.querySelector('#rp-slot1');
    var slot2 = container.querySelector('#rp-slot2');
    var face1 = container.querySelector('#rp-face1');
    var face2 = container.querySelector('#rp-face2');
    var lbl1 = container.querySelector('#rp-lbl1');
    var lbl2 = container.querySelector('#rp-lbl2');
    var resEl = container.querySelector('#rp-res');
    var choicesEl = container.querySelector('#rp-choices');
    var hintEl = container.querySelector('#rp-hint');

    function activeCount() { return fiveMode ? 5 : 3; }

    function aiChoose() {
      var cnt = activeCount();
      if (p1Hist.length >= 2 && Math.random() < 0.42) {
        // Counter player's last pick
        var last = p1Hist[p1Hist.length - 1];
        var counters = [];
        for (var i = 0; i < cnt; i++) {
          if (ITEMS[i].beats.indexOf(last) !== -1) counters.push(i);
        }
        if (counters.length > 0) return counters[Math.floor(Math.random() * counters.length)];
      }
      return Math.floor(Math.random() * cnt);
    }

    function renderChoices() {
      var cnt = activeCount();
      var myPicked = mode === 'online' && ((isHost && p1Pick >= 0) || (isGuest && p2Pick >= 0));
      var dis = phase === 'reveal' || phase === 'over' || myPicked;
      var html = '';
      for (var i = 0; i < cnt; i++) {
        var it = ITEMS[i];
        html += '<button type="button" class="rps-btn" data-rpid="' + it.id + '"' + (dis ? ' disabled' : '') + '>' +
          '<span class="rps-btn-ico">' + it.icon + '</span>' +
          '<strong>' + it.name + '</strong>' +
        '</button>';
      }
      choicesEl.innerHTML = html;
      modeBtn.classList.toggle('active', fiveMode);
      modeBtn.textContent = fiveMode ? 'Chế độ: 5 Nguyên tố' : 'Chế độ: 3 Cổ điển';
      hintEl.textContent = fiveMode
        ? 'Luật 5 nguyên tố: Búa > Kéo/Thằn Lằn · Bao > Búa/Sấm Sét · Kéo > Bao/Thằn Lằn · Thằn Lằn > Bao/Sấm Sét · Sấm Sét > Búa/Kéo'
        : 'Luật cổ điển: Búa > Kéo · Kéo > Bao · Bao > Búa';
    }

    function resetIdleFaces() {
      slot1.className = 'rps-slot p1';
      slot2.className = 'rps-slot p2';
      if (mode === 'local' && phase === 'local_p2') {
        face1.textContent = '🔒'; lbl1.textContent = 'P1 đã chốt kín!';
        face2.textContent = '❓'; lbl2.textContent = 'Lượt P2 chọn chiêu...';
        resEl.textContent = 'Người chơi 2 chọn chiêu!';
      } else if (mode === 'online') {
        face1.textContent = p1Pick >= 0 ? '🔒' : '❓';
        lbl1.textContent = p1Pick >= 0 ? 'Đã sẵn sàng!' : 'Đang chọn...';
        face2.textContent = p2Pick >= 0 ? '🔒' : '❓';
        lbl2.textContent = p2Pick >= 0 ? 'Đã sẵn sàng!' : 'Đang chọn...';
        resEl.textContent = (isHost && p1Pick >= 0) || (isGuest && p2Pick >= 0) ? 'Đã chọn! Đang chờ đối thủ...' : 'Cả 2 chọn kín cùng lúc!';
      } else {
        face1.textContent = '❓'; lbl1.textContent = mode === 'local' ? 'Lượt P1 chọn kín...' : 'Chọn chiêu của bạn';
        face2.textContent = '❓'; lbl2.textContent = mode === 'ai' ? 'AI đang chờ...' : 'Đợi P1 chọn xong';
        resEl.textContent = 'Chọn chiêu để ra đòn!';
      }
    }

    function resolveClash(c1, c2, syncedScores) {
      if (revealTimer) clearTimeout(revealTimer);
      phase = 'reveal';
      p1Pick = c1; p2Pick = c2;
      var it1 = ITEMS[c1], it2 = ITEMS[c2];
      face1.textContent = it1.icon; lbl1.textContent = it1.name;
      face2.textContent = it2.icon; lbl2.textContent = it2.name;

      var roundW = 0;
      if (c1 === c2) {
        resEl.textContent = '🤝 Hòa chiêu! Cùng ra ' + it1.name;
        DuoArena.SFX.move();
      } else if (it1.beats.indexOf(c2) !== -1) {
        roundW = 1;
        resEl.textContent = '🔥 ' + it1.name + ' ' + it1.verbs[c2] + ' ' + it2.name + '!';
        slot1.classList.add('win');
        DuoArena.SFX.gem();
      } else {
        roundW = 2;
        resEl.textContent = '❄️ ' + it2.name + ' ' + it2.verbs[c1] + ' ' + it1.name + '!';
        slot2.classList.add('win');
        DuoArena.SFX.hit();
      }

      if (syncedScores) { s1 = syncedScores.s1; s2 = syncedScores.s2; }
      else { if (roundW === 1) s1++; else if (roundW === 2) s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        phase = 'over';
        rematchBtn.classList.remove('hidden');
        DuoArena.SFX.win();
        resEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
      } else {
        revealTimer = setTimeout(function () {
          roundNo++;
          p1Pick = -1; p2Pick = -1; phase = 'pick';
          if (isHost && pendingGuestRps && pendingGuestRps.r === roundNo) {
            p2Pick = pendingGuestRps.id;
            pendingGuestRps = null;
          }
          resetIdleFaces(); renderChoices();
        }, 1450);
      }
      renderChoices();
    }

    function pickMove(id) {
      if (phase === 'reveal' || phase === 'over') return;
      DuoArena.SFX.click();
      if (mode === 'ai') {
        p1Hist.push(id);
        resolveClash(id, aiChoose(), null);
      } else if (mode === 'local') {
        if (phase === 'pick') {
          p1Pick = id; phase = 'local_p2';
          resetIdleFaces(); renderChoices();
        } else if (phase === 'local_p2') {
          resolveClash(p1Pick, id, null);
        }
      } else {
        if (isHost) {
          if (p1Pick >= 0) return;
          p1Pick = id;
          DuoArena.Net.send({ type: 'rp_locked', who: 1 });
          if (p2Pick >= 0) {
            var nextS1 = s1, nextS2 = s2;
            if (p1Pick !== p2Pick) {
              if (ITEMS[p1Pick].beats.indexOf(p2Pick) !== -1) nextS1++; else nextS2++;
            }
            DuoArena.Net.send({ type: 'rp_res', c1: p1Pick, c2: p2Pick, s1: nextS1, s2: nextS2 });
            resolveClash(p1Pick, p2Pick, { s1: nextS1, s2: nextS2 });
          } else {
            resetIdleFaces(); renderChoices();
          }
        } else {
          if (p2Pick >= 0) return;
          p2Pick = id;
          DuoArena.Net.send({ type: 'rp_pick', id: id, r: roundNo });
          resetIdleFaces(); renderChoices();
        }
      }
    }

    choicesEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-rpid]');
      if (!btn || btn.disabled) return;
      pickMove(Number(btn.dataset.rpid));
    });

    function restart(broadcast) {
      if (revealTimer) { clearTimeout(revealTimer); revealTimer = null; }
      s1 = 0; s2 = 0; winner = 0; roundNo = 0; pendingGuestRps = null; p1Pick = -1; p2Pick = -1; phase = 'pick'; p1Hist = [];
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      resetIdleFaces(); renderChoices();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'rp_restart', fiveMode: fiveMode });
    }

    modeBtn.onclick = function () {
      modeBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi chế độ 3/5 nguyên tố.'); return; }
      fiveMode = !fiveMode;
      DuoArena.SFX.click();
      restart(true);
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'rp_pick') {
          if (typeof msg.r === 'number' && msg.r > roundNo) {
            pendingGuestRps = msg;
            return;
          }
          if (phase !== 'pick') return;
          p2Pick = msg.id;
          if (p1Pick >= 0) {
            var ns1 = s1, ns2 = s2;
            if (p1Pick !== p2Pick) {
              if (ITEMS[p1Pick].beats.indexOf(p2Pick) !== -1) ns1++; else ns2++;
            }
            DuoArena.Net.send({ type: 'rp_res', c1: p1Pick, c2: p2Pick, s1: ns1, s2: ns2 });
            resolveClash(p1Pick, p2Pick, { s1: ns1, s2: ns2 });
          } else {
            resetIdleFaces(); renderChoices();
          }
        } else if (isGuest && msg.type === 'rp_locked') {
          p1Pick = 99; resetIdleFaces();
        } else if (isGuest && msg.type === 'rp_res') {
          resolveClash(msg.c1, msg.c2, { s1: msg.s1, s2: msg.s2 });
        } else if (msg.type === 'rp_restart') {
          if (typeof msg.fiveMode === 'boolean') fiveMode = msg.fiveMode;
          restart(false);
        }
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { if (revealTimer) clearTimeout(revealTimer); }
    };
  };
})();
