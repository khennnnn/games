(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. KHÚC CÔN CẦU NEON (KHUNG LỚN · AI · 1 MÁY · 2 MÁY ONLINE)
     ========================================================================= */
  DuoArena.createHockeyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 1040, H = 580;
    var GOAL_H = 212;
    var GOAL_TOP = (H - GOAL_H) / 2;
    var GOAL_BOT = GOAL_TOP + GOAL_H;
    var PR = 34, KR = 19, WIN_SCORE = 7;

    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, freezeTimer = 0, goalFlash = 0, goalFlashCol = '#38bdf8';
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0, pendingHitEvt = 0;

    var p1 = { x: 140, y: H / 2, vx: 0, vy: 0, tx: 140, ty: H / 2 };
    var p2 = { x: W - 140, y: H / 2, vx: 0, vy: 0, tx: W - 140, ty: H / 2 };
    var puck = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
    var targetState = null;
    var trail = [], particles = [], rings = [], keys = {};
    var pointers = new Map();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(251,113,133,0.5)">' + DuoArena.Players.name(mode, 1, 'Đỏ') + ': <strong id="hk-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="hk-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-ai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-ai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-ai="hard">Khó</button>'
              : mode === 'online'
                ? '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' +
                    (isHost ? 'Bạn: Bên Trái (Đỏ) · Chuột / WASD' : 'Bạn: Bên Phải (Xanh) · Chuột / Mũi tên') + '</span>'
                : '<span class="status-banner">Chung 1 máy: Kéo 2 bên hoặc WASD vs Mũi tên</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="hk-wrap">' +
          '<canvas id="hk-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="hk-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#hk-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#hk-overlay');
    var s1El = container.querySelector('#hk-s1');
    var s2El = container.querySelector('#hk-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#hk-wrap'), W, H, { hasControls: false, maxScale: 1.45 });
    }

    function burst(x, y, col, n) {
      for (var i = 0; i < (n || 16); i++) {
        var a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 290;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, max: 0.45, col: col, r: 2.5 + Math.random() * 3 });
      }
      rings.push({ x: x, y: y, r: 12, maxR: n > 15 ? 95 : 46, col: col, life: 0.34, max: 0.34 });
    }

    function resetRound(serveTo) {
      p1.x = 140; p1.y = H / 2; p1.vx = 0; p1.vy = 0; p1.tx = 140; p1.ty = H / 2;
      p2.x = W - 140; p2.y = H / 2; p2.vx = 0; p2.vy = 0; p2.tx = W - 140; p2.ty = H / 2;
      puck.x = serveTo === 1 ? W * 0.36 : (serveTo === 2 ? W * 0.64 : W / 2);
      puck.y = H / 2; puck.vx = 0; puck.vy = 0;
      trail = []; freezeTimer = 0.55;
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0; goalFlash = 0; targetState = null; particles = []; rings = [];
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRound(0);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'hk_restart' });
    }

    function clampP1(x, y) {
      return { x: Math.max(PR + 12, Math.min(W / 2 - PR - 4, x)), y: Math.max(PR + 12, Math.min(H - PR - 12, y)) };
    }
    function clampP2(x, y) {
      return { x: Math.max(W / 2 + PR + 4, Math.min(W - PR - 12, x)), y: Math.max(PR + 12, Math.min(H - PR - 12, y)) };
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Đỏ' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số chung cuộc: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="hk-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#hk-rematch').onclick = function () { restartMatch(true); };
    }

    function updateAI(dt) {
      var cfg = aiLevel === 'easy'
        ? { spd: 390, reactX: W * 0.56, jitter: 22 }
        : (aiLevel === 'hard' ? { spd: 800, reactX: W * 0.35, jitter: 4 } : { spd: 590, reactX: W * 0.45, jitter: 10 });
      var targetX = W - 98, targetY = H / 2;
      if (puck.x > cfg.reactX || puck.vx > 30) {
        if (puck.x > W / 2 - 15) {
          targetX = Math.min(W - 60, Math.max(W / 2 + PR + 10, puck.x + 14));
          targetY = puck.y;
          if (puck.x > p2.x + 6) { targetX = W - 56; targetY = puck.y < H / 2 ? puck.y + 76 : puck.y - 76; }
        } else {
          var t = (W - 120 - puck.x) / Math.max(120, puck.vx);
          var predY = puck.y + puck.vy * Math.min(0.65, Math.max(0, t));
          while (predY < 0 || predY > H) { if (predY < 0) predY = -predY; if (predY > H) predY = 2 * H - predY; }
          targetX = W - 120; targetY = predY;
        }
      }
      var dx = targetX - p2.x, dy = targetY - p2.y, d = Math.hypot(dx, dy);
      if (d > cfg.jitter) {
        var step = Math.min(d, cfg.spd * dt);
        p2.tx = p2.x + (dx / d) * step; p2.ty = p2.y + (dy / d) * step;
      }
    }

    function movePaddleToward(p, cl, dt, maxSpd) {
      var c = cl(p.tx, p.ty), ox = p.x, oy = p.y;
      var dx = c.x - p.x, dy = c.y - p.y, dist = Math.hypot(dx, dy), cap = maxSpd * dt;
      if (dist > cap) { p.x += (dx / dist) * cap; p.y += (dy / dist) * cap; }
      else { p.x = c.x; p.y = c.y; }
      p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt;
    }

    function collidePaddle(p) {
      var dx = puck.x - p.x, dy = puck.y - p.y, dist = Math.hypot(dx, dy), minD = PR + KR;
      if (dist < minD && dist > 0.0001) {
        var nx = dx / dist, ny = dy / dist;
        puck.x = p.x + nx * (minD + 0.6); puck.y = p.y + ny * (minD + 0.6);
        var vn = (puck.vx - p.vx) * nx + (puck.vy - p.vy) * ny;
        if (vn < 0) {
          var imp = -1.88 * vn;
          puck.vx += imp * nx + p.vx * 0.35; puck.vy += imp * ny + p.vy * 0.35;
        } else {
          puck.vx += nx * 165 + p.vx * 0.45; puck.vy += ny * 165 + p.vy * 0.45;
        }
        var spd = Math.hypot(puck.vx, puck.vy);
        if (spd > 1220) { puck.vx = (puck.vx / spd) * 1220; puck.vy = (puck.vy / spd) * 1220; }
        return true;
      }
      return false;
    }

    function stepPhysics(dt) {
      if (goalFlash > 0) goalFlash = Math.max(0, goalFlash - dt * 2.4);
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var r = rings.length - 1; r >= 0; r--) {
        rings[r].life -= dt;
        if (rings[r].life <= 0) rings.splice(r, 1);
      }

      var kSpd = 680;
      if (isGuest) {
        var gx = (keys['ArrowRight'] || keys['KeyD'] ? 1 : 0) - (keys['ArrowLeft'] || keys['KeyA'] ? 1 : 0);
        var gy = (keys['ArrowDown'] || keys['KeyS'] ? 1 : 0) - (keys['ArrowUp'] || keys['KeyW'] ? 1 : 0);
        if (gx || gy) { var gcl = clampP2(p2.tx + gx * kSpd * dt, p2.ty + gy * kSpd * dt); p2.tx = gcl.x; p2.ty = gcl.y; }
        movePaddleToward(p2, clampP2, dt, 1400);
        if (targetState) {
          if (typeof targetState.vx === 'number') {
            puck.x += targetState.vx * dt; puck.y += targetState.vy * dt;
            if (puck.y < KR + 10) { puck.y = KR + 10; targetState.vy = Math.abs(targetState.vy); }
            if (puck.y > H - KR - 10) { puck.y = H - KR - 10; targetState.vy = -Math.abs(targetState.vy); }
          }
          if (Math.hypot(targetState.px - puck.x, targetState.py - puck.y) > 150) { puck.x = targetState.px; puck.y = targetState.py; }
          else { puck.x = DuoArena.smooth(puck.x, targetState.px, dt, 24); puck.y = DuoArena.smooth(puck.y, targetState.py, dt, 24); }
          p1.x = DuoArena.smooth(p1.x, targetState.p1x, dt, 24); p1.y = DuoArena.smooth(p1.y, targetState.p1y, dt, 24);
        }
        trail.push({ x: puck.x, y: puck.y });
        if (trail.length > 16) trail.shift();
        var rx = Math.round(p2.tx), ry = Math.round(p2.ty);
        netAccum += dt;
        if ((rx !== stepPhysics.lx || ry !== stepPhysics.ly) && netAccum >= 0.016 || netAccum >= 0.18) {
          netAccum = 0; stepPhysics.lx = rx; stepPhysics.ly = ry;
          DuoArena.Net.send({ type: 'hk_in', x: rx, y: ry });
        }
        return;
      }

      if (winner) return;

      var p1kx = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
      var p1ky = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
      if (p1kx || p1ky) { var c1 = clampP1(p1.tx + p1kx * kSpd * dt, p1.ty + p1ky * kSpd * dt); p1.tx = c1.x; p1.ty = c1.y; }

      if (mode === 'local') {
        var p2kx = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        var p2ky = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        if (p2kx || p2ky) { var c2 = clampP2(p2.tx + p2kx * kSpd * dt, p2.ty + p2ky * kSpd * dt); p2.tx = c2.x; p2.ty = c2.y; }
      } else if (mode === 'ai') { updateAI(dt); }

      movePaddleToward(p1, clampP1, dt, 1420);
      movePaddleToward(p2, clampP2, dt, 1420);

      if (freezeTimer > 0) {
        freezeTimer -= dt;
      } else {
        var sub = 4, sdt = dt / sub, hitEvt = 0;
        for (var st = 0; st < sub; st++) {
          puck.x += puck.vx * sdt; puck.y += puck.vy * sdt;
          puck.vx *= Math.pow(0.992, sdt * 60); puck.vy *= Math.pow(0.992, sdt * 60);
          if (puck.y < KR + 10) { puck.y = KR + 10; puck.vy = Math.abs(puck.vy) * 0.94 + 12; hitEvt = 1; }
          if (puck.y > H - KR - 10) { puck.y = H - KR - 10; puck.vy = -Math.abs(puck.vy) * 0.94 - 12; hitEvt = 1; }
          var inGoalY = puck.y > GOAL_TOP + KR * 0.5 && puck.y < GOAL_BOT - KR * 0.5;
          if (puck.x < KR + 10) {
            if (inGoalY) {
              if (puck.x < -KR) {
                s2++; s2El.textContent = String(s2); DuoArena.SFX.goal();
                goalFlash = 1; goalFlashCol = '#38bdf8'; burst(26, puck.y, '#38bdf8', 30);
                if (s2 >= WIN_SCORE) showWin(2); else resetRound(1);
                hitEvt = 2; break;
              }
            } else { puck.x = KR + 10; puck.vx = Math.abs(puck.vx) * 0.94 + 12; hitEvt = 1; }
          }
          if (puck.x > W - KR - 10) {
            if (inGoalY) {
              if (puck.x > W + KR) {
                s1++; s1El.textContent = String(s1); DuoArena.SFX.goal();
                goalFlash = 1; goalFlashCol = '#fb7185'; burst(W - 26, puck.y, '#fb7185', 30);
                if (s1 >= WIN_SCORE) showWin(1); else resetRound(2);
                hitEvt = 2; break;
              }
            } else { puck.x = W - KR - 10; puck.vx = -Math.abs(puck.vx) * 0.94 - 12; hitEvt = 1; }
          }
          if (collidePaddle(p1)) { hitEvt = 1; burst(puck.x, puck.y, '#fb7185', 10); }
          if (collidePaddle(p2)) { hitEvt = 1; burst(puck.x, puck.y, '#38bdf8', 10); }
        }
        // Prevent puck from ever stalling dead in rink corners!
        if (Math.hypot(puck.vx, puck.vy) < 28 && (puck.x < 75 || puck.x > W - 75) && (puck.y < 75 || puck.y > H - 75)) {
          puck.vx += (W / 2 - puck.x) * 0.45;
          puck.vy += (H / 2 - puck.y) * 0.45;
        }
        if (hitEvt === 1) DuoArena.SFX.puck();
        if (hitEvt > pendingHitEvt) pendingHitEvt = hitEvt;
        if (isHost) {
          netAccum += dt;
          if (netAccum >= 0.018 || pendingHitEvt === 2) {
            var sendHit = pendingHitEvt;
            pendingHitEvt = 0;
            netAccum = 0;
            DuoArena.Net.send({
              type: 'hk_st', px: Math.round(puck.x), py: Math.round(puck.y),
              vx: Math.round(puck.vx), vy: Math.round(puck.vy),
              p1x: Math.round(p1.x), p1y: Math.round(p1.y), p2x: Math.round(p2.x), p2y: Math.round(p2.y),
              s1: s1, s2: s2, win: winner, hit: sendHit, force: (sendHit === 2 || winner) ? 1 : 0
            });
          }
        }
      }
      trail.push({ x: puck.x, y: puck.y });
      if (trail.length > 16) trail.shift();
    }

    var _iceOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var iceCache = _iceOff.canvas;
    (function bakeIce() {
      var ic = _iceOff.ctx;
      var ice = ic.createLinearGradient(0, 0, 0, H);
      ice.addColorStop(0, '#d2e4f0'); ice.addColorStop(0.5, '#e0eef7'); ice.addColorStop(1, '#c4dae9');
      ic.fillStyle = ice; ic.fillRect(0, 0, W, H);
      var sheen = ic.createRadialGradient(W / 2, H * 0.25, 40, W / 2, H / 2, 520);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.34)'); sheen.addColorStop(1, 'rgba(148, 197, 232, 0.12)');
      ic.fillStyle = sheen; ic.fillRect(0, 0, W, H);
      ic.fillStyle = 'rgba(37, 99, 235, 0.22)';
      ic.fillRect(W * 0.31, 10, 8, H - 20); ic.fillRect(W * 0.69 - 8, 10, 8, H - 20);
      ic.fillStyle = 'rgba(225, 29, 72, 0.45)'; ic.fillRect(W / 2 - 3, 10, 6, H - 20);
      ic.strokeStyle = 'rgba(225, 29, 72, 0.45)'; ic.lineWidth = 4;
      ic.beginPath(); ic.arc(W / 2, H / 2, 84, 0, Math.PI * 2); ic.stroke();
      ic.fillStyle = 'rgba(37, 99, 235, 0.25)'; ic.beginPath(); ic.arc(W / 2, H / 2, 12, 0, Math.PI * 2); ic.fill();
      ic.fillStyle = 'rgba(225, 29, 72, 0.1)'; ic.strokeStyle = 'rgba(225, 29, 72, 0.55)'; ic.lineWidth = 3;
      ic.beginPath(); ic.arc(10, H / 2, GOAL_H / 2, -Math.PI / 2, Math.PI / 2); ic.fill(); ic.stroke();
      ic.fillStyle = 'rgba(2, 132, 199, 0.1)'; ic.strokeStyle = 'rgba(2, 132, 199, 0.55)';
      ic.beginPath(); ic.arc(W - 10, H / 2, GOAL_H / 2, Math.PI / 2, Math.PI * 1.5); ic.fill(); ic.stroke();
      ic.lineWidth = 10; ic.strokeStyle = '#1e293b'; ic.beginPath();
      ic.moveTo(10, GOAL_TOP); ic.lineTo(10, 10); ic.lineTo(W - 10, 10); ic.lineTo(W - 10, GOAL_TOP);
      ic.moveTo(10, GOAL_BOT); ic.lineTo(10, H - 10); ic.lineTo(W - 10, H - 10); ic.lineTo(W - 10, GOAL_BOT); ic.stroke();
      ic.lineWidth = 7;
      ic.strokeStyle = '#e11d48'; ic.beginPath(); ic.moveTo(4, GOAL_TOP); ic.lineTo(4, GOAL_BOT); ic.stroke();
      ic.strokeStyle = '#0284c7'; ic.beginPath(); ic.moveTo(W - 4, GOAL_TOP); ic.lineTo(W - 4, GOAL_BOT); ic.stroke();
    })();

    function render() {
      ctx.drawImage(iceCache, 0, 0, W, H);
      if (goalFlash > 0) {
        ctx.save(); ctx.globalAlpha = goalFlash * 0.28; ctx.fillStyle = goalFlashCol;
        ctx.fillRect(0, 0, W, H); ctx.restore();
      }

      ctx.font = '800 96px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(225, 29, 72, 0.14)'; ctx.fillText(String(s1), W * 0.2, H / 2);
      ctx.fillStyle = 'rgba(2, 132, 199, 0.14)'; ctx.fillText(String(s2), W * 0.8, H / 2);

      // Shockwave rings
      rings.forEach(function (rg) {
        var frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.7; ctx.strokeStyle = rg.col; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });

      for (var i = 0; i < trail.length; i++) {
        var frac = (i + 1) / trail.length;
        ctx.fillStyle = 'rgba(245, 158, 11, ' + (frac * 0.3) + ')';
        ctx.beginPath(); ctx.arc(trail[i].x, trail[i].y, KR * frac * 0.9, 0, Math.PI * 2); ctx.fill();
      }

      // Solid black-gold pro hockey puck with crisp contact shadow
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.beginPath(); ctx.arc(puck.x + 2, puck.y + 4, KR + 1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(puck.x, puck.y, KR, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#f59e0b'; ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(puck.x, puck.y, KR * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.restore();

      function drawPaddle(p, col, rim) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.beginPath(); ctx.arc(p.x + 2, p.y + 5, PR + 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(p.x, p.y, PR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = rim; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, PR * 0.76, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, PR * 0.83, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
        ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(p.x, p.y, PR * 0.48, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      }
      drawPaddle(p1, '#e11d48', '#9f1239');
      drawPaddle(p2, '#0284c7', '#075985');

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function toCoords(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
    }
    function assignPointer(e, isDown) {
      var pt = toCoords(e);
      if (mode === 'local') {
        var side = isDown ? (pt.x < W / 2 ? 'left' : 'right') : pointers.get(e.pointerId);
        if (!side) return;
        if (isDown) pointers.set(e.pointerId, side);
        if (side === 'left') { p1.tx = pt.x; p1.ty = pt.y; } else { p2.tx = pt.x; p2.ty = pt.y; }
      } else if (isGuest) { var g = clampP2(pt.x, pt.y); p2.tx = g.x; p2.ty = g.y; }
      else { var l = clampP1(pt.x, pt.y); p1.tx = l.x; p1.ty = l.y; }
    }

    function onPtrDown(e) { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (err) {} assignPointer(e, true); }
    function onPtrMove(e) {
      if (e.pointerType === 'mouse' && mode !== 'local') assignPointer(e, false);
      else if (e.buttons || pointers.has(e.pointerId)) assignPointer(e, false);
    }
    function onPtrUp(e) { pointers.delete(e.pointerId); }
    canvas.addEventListener('pointerdown', onPtrDown);
    canvas.addEventListener('pointermove', onPtrMove);
    canvas.addEventListener('pointerup', onPtrUp);
    canvas.addEventListener('pointercancel', onPtrUp);
    var keyCtrl = DuoArena.createKeyInput(keys, { prevent: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] });
    window.addEventListener('resize', resize);

    container.querySelectorAll('[data-ai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.ai;
        container.querySelectorAll('[data-ai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'hk_in') { var c = clampP2(msg.x, msg.y); p2.tx = c.x; p2.ty = c.y; }
        else if (isGuest && msg.type === 'hk_st') {
          targetState = msg;
          if (msg.s1 !== s1 || msg.s2 !== s2) {
            goalFlash = 1; goalFlashCol = msg.s1 !== s1 ? '#fb7185' : '#38bdf8';
            s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal();
          } else if (msg.hit === 1) DuoArena.SFX.puck();
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'hk_restart') restartMatch(false);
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

    resize(); resetRound(0); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        keyCtrl.destroy(); window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. ĐẤU TĂNG NEON (3 BẢN ĐỒ · ĐẠN NẢY TƯỜNG · POWER-UPS · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createTankGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 1120, H = 640, TANK_R = 22, WIN_SCORE = 5;
    // Clean, geometrically symmetric, zero-overlap obstacle layouts
    var MAPS = [
      {
        name: 'Đấu Trường Trung Tâm',
        walls: [
          [260, 130, 44, 155], [260, 355, 44, 155],
          [816, 130, 44, 155], [816, 355, 44, 155],
          [532, 220, 56, 200],
          [420, 92, 120, 32], [580, 516, 120, 32]
        ]
      },
      {
        name: 'Hành Lang Phản Đạn',
        walls: [
          [220, 250, 165, 36], [735, 354, 165, 36],
          [445, 110, 38, 195], [637, 335, 38, 195],
          [520, 110, 180, 34], [420, 496, 180, 34]
        ]
      },
      {
        name: 'Pháo Đài Song Sinh',
        walls: [
          [230, 145, 130, 34], [230, 461, 130, 34], [230, 185, 34, 90], [230, 365, 34, 90],
          [760, 145, 130, 34], [760, 461, 130, 34], [856, 185, 34, 90], [856, 365, 34, 90],
          [520, 280, 80, 80]
        ]
      }
    ];

    var mapIdx = 0;
    var s1 = 0, s2 = 0, winner = 0, roundDelay = 0;
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0;
    var keys = {}, remoteIn = { f: 0, b: 0, l: 0, r: 0, fire: 0 };
    var bullets = [], particles = [], rings = [], powerups = [];
    var puTimer = 4.2;
    var t1 = null, t2 = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="tk-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="tk-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local'
                ? 'Người chơi 1: WASD + Space · Người chơi 2: Mũi tên + Enter'
                : 'Di chuyển: WASD / Mũi tên · Bắn: Space / Enter') +
            '</span>' +
            '<button type="button" class="btn-sm" id="tk-map-btn">Bản đồ: 1/3</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="tk-wrap">' +
          '<canvas id="tk-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="tk-overlay"></div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls dual-dpad">' +
              '<div class="touch-cluster">' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn fire" data-tkbtn="KeyW">▲</button><span></span>' +
                  '<button type="button" class="touch-btn fire" data-tkbtn="KeyA">◀</button>' +
                  '<button type="button" class="touch-btn fire" data-tkbtn="KeyS">▼</button>' +
                  '<button type="button" class="touch-btn fire" data-tkbtn="KeyD">▶</button>' +
                '</div>' +
                '<button type="button" class="touch-btn fire touch-fire-mini" data-tkbtn="Space">🔥</button>' +
              '</div>' +
              '<div class="touch-cluster">' +
                '<button type="button" class="touch-btn water touch-fire-mini" data-tkbtn="Enter">❄️</button>' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn water" data-tkbtn="ArrowUp">▲</button><span></span>' +
                  '<button type="button" class="touch-btn water" data-tkbtn="ArrowLeft">◀</button>' +
                  '<button type="button" class="touch-btn water" data-tkbtn="ArrowDown">▼</button>' +
                  '<button type="button" class="touch-btn water" data-tkbtn="ArrowRight">▶</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls">' +
              '<div class="touch-dpad">' +
                '<span></span><button type="button" class="touch-btn fire" data-tkbtn="KeyW">▲</button><span></span>' +
                '<button type="button" class="touch-btn fire" data-tkbtn="KeyA">◀</button>' +
                '<button type="button" class="touch-btn fire" data-tkbtn="KeyS">▼</button>' +
                '<button type="button" class="touch-btn fire" data-tkbtn="KeyD">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big" data-tkbtn="Space">🔥 BẮN</button>' +
            '</div>') +
      '</div>';

    var canvas = container.querySelector('#tk-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#tk-overlay');
    var s1El = container.querySelector('#tk-s1');
    var s2El = container.querySelector('#tk-s2');
    var mapBtn = container.querySelector('#tk-map-btn');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#tk-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function makeTank(id, x, y, ang) {
      return { id: id, x: x, y: y, ang: ang, alive: true, cd: 0, shield: false, rapid: 0, turbo: 0, recoil: 0, flash: 0 };
    }

    function burst(x, y, col, n, bigRing) {
      for (var i = 0; i < (n || 20); i++) {
        var a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 270;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.25, max: 0.7, col: col, r: 3 + Math.random() * 4 });
      }
      if (bigRing) rings.push({ x: x, y: y, r: 10, maxR: 110, col: col, life: 0.42, max: 0.42 });
    }

    function circleRectHit(cx, cy, r, w) {
      var nx = Math.max(w[0], Math.min(cx, w[0] + w[2]));
      var ny = Math.max(w[1], Math.min(cy, w[1] + w[3]));
      var dx = cx - nx, dy = cy - ny;
      return dx * dx + dy * dy < r * r;
    }

    function resolveTankWalls(t) {
      var pad = TANK_R + 12;
      if (t.x < pad) t.x = pad; if (t.x > W - pad) t.x = W - pad;
      if (t.y < pad) t.y = pad; if (t.y > H - pad) t.y = H - pad;
      var walls = MAPS[mapIdx].walls;
      for (var i = 0; i < walls.length; i++) {
        var w = walls[i];
        var nx = Math.max(w[0], Math.min(t.x, w[0] + w[2]));
        var ny = Math.max(w[1], Math.min(t.y, w[1] + w[3]));
        var dx = t.x - nx, dy = t.y - ny, d2 = dx * dx + dy * dy;
        if (d2 < TANK_R * TANK_R) {
          var d = Math.sqrt(d2) || 0.001, push = TANK_R - d;
          t.x += (dx / d) * push; t.y += (dy / d) * push;
        }
      }
    }

    function hasLineOfSight(x1, y1, x2, y2) {
      var walls = MAPS[mapIdx].walls;
      for (var s = 1; s < 18; s++) {
        var px = x1 + ((x2 - x1) * s) / 18, py = y1 + ((y2 - y1) * s) / 18;
        for (var i = 0; i < walls.length; i++) {
          var w = walls[i];
          if (px >= w[0] && px <= w[0] + w[2] && py >= w[1] && py <= w[1] + w[3]) return false;
        }
      }
      return true;
    }

    function resetRound() {
      t1 = makeTank(1, 110, H / 2, 0);
      t2 = makeTank(2, W - 110, H / 2, Math.PI);
      bullets = []; powerups = []; particles = []; rings = []; puTimer = 4.0; roundDelay = 0.45;
      mapBtn.textContent = 'Bản đồ: ' + (mapIdx + 1) + '/' + MAPS.length;
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'tk_restart', mapIdx: mapIdx });
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="tk-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#tk-rematch').onclick = function () { restartMatch(true); };
    }

    function fireTank(t) {
      if (!t.alive || t.cd > 0) return;
      var activeCount = bullets.filter(function (b) { return b.owner === t.id; }).length;
      if (activeCount >= (t.rapid > 0 ? 5 : 3)) return;
      t.cd = t.rapid > 0 ? 0.22 : 0.48;
      t.recoil = 7.5; t.flash = 0.08;
      var mx = t.x + Math.cos(t.ang) * (TANK_R + 10);
      var my = t.y + Math.sin(t.ang) * (TANK_R + 10);
      var muzzleBlocked = mx < 16 || mx > W - 16 || my < 16 || my > H - 16 ||
        MAPS[mapIdx].walls.some(function (w) { return circleRectHit(mx, my, 6, w); });
      if (muzzleBlocked) { mx = t.x + Math.cos(t.ang) * (TANK_R * 0.55); my = t.y + Math.sin(t.ang) * (TANK_R * 0.55); }
      bullets.push({ owner: t.id, x: mx, y: my, vx: Math.cos(t.ang) * 475, vy: Math.sin(t.ang) * 475, bounces: 3, age: 0 });
      burst(mx, my, t.id === 1 ? '#fde047' : '#bae6fd', 5, false);
      DuoArena.SFX.shoot();
    }

    function computeAIInput() {
      if (!t2.alive || !t1.alive) return { f: 0, b: 0, l: 0, r: 0, fire: 0 };
      var goalX = t1.x, goalY = t1.y;
      if (powerups.length > 0 && Math.hypot(powerups[0].x - t2.x, powerups[0].y - t2.y) < 230) {
        goalX = powerups[0].x; goalY = powerups[0].y;
      }
      var desired = Math.atan2(goalY - t2.y, goalX - t2.x);
      var diff = Math.atan2(Math.sin(desired - t2.ang), Math.cos(desired - t2.ang));
      var dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);
      var los = hasLineOfSight(t2.x, t2.y, t1.x, t1.y);
      var aheadX = t2.x + Math.cos(t2.ang) * 52, aheadY = t2.y + Math.sin(t2.ang) * 52;
      var blockedAhead = aheadX < 36 || aheadX > W - 36 || aheadY < 36 || aheadY > H - 36 ||
        MAPS[mapIdx].walls.some(function (w) { return circleRectHit(aheadX, aheadY, 20, w); });
      var turnL = diff < -0.1 ? 1 : 0, turnR = diff > 0.1 ? 1 : 0;
      if (blockedAhead) { turnL = 1; turnR = 0; }
      return { f: (!blockedAhead && (dist > 220 || !los)) ? 1 : 0, b: (dist < 140 && los) ? 1 : 0, l: turnL, r: turnR, fire: (los && Math.abs(diff) < 0.24) ? 1 : 0 };
    }

    function readLocalInputs() {
      var i1 = {
        f: (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp'])) ? 1 : 0,
        b: (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown'])) ? 1 : 0,
        l: (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft'])) ? 1 : 0,
        r: (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight'])) ? 1 : 0,
        fire: (keys['Space'] || (mode !== 'local' && keys['Enter'])) ? 1 : 0
      };
      var i2 = mode === 'local'
        ? { f: keys['ArrowUp'] ? 1 : 0, b: keys['ArrowDown'] ? 1 : 0, l: keys['ArrowLeft'] ? 1 : 0, r: keys['ArrowRight'] ? 1 : 0, fire: keys['Enter'] ? 1 : 0 }
        : (mode === 'ai' ? computeAIInput() : remoteIn);
      return { i1: i1, i2: i2 };
    }

    function updateTank(t, inp, dt) {
      if (!t.alive) return;
      if (t.cd > 0) t.cd -= dt;
      if (t.rapid > 0) t.rapid -= dt;
      if (t.turbo > 0) t.turbo -= dt;
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 36);
      if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
      var moveSpd = t.turbo > 0 ? 295 : 210;
      t.ang += ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * 3.2 * dt;
      var mv = (inp.f ? 1 : 0) - (inp.b ? 0.72 : 0);
      t.x += Math.cos(t.ang) * mv * moveSpd * dt;
      t.y += Math.sin(t.ang) * mv * moveSpd * dt;
      resolveTankWalls(t);
      if (inp.fire) fireTank(t);
    }

    function spawnPowerup() {
      var kinds = ['shield', 'rapid', 'turbo'];
      var kind = kinds[Math.floor(Math.random() * kinds.length)];
      var spots = [[W / 2, 110], [W / 2, H - 110], [380, H / 2], [W - 380, H / 2], [W / 2, H / 2]];
      for (var tries = 0; tries < 10; tries++) {
        var sp = spots[Math.floor(Math.random() * spots.length)];
        if (!MAPS[mapIdx].walls.some(function (w) { return circleRectHit(sp[0], sp[1], 24, w); })) {
          powerups.push({ x: sp[0], y: sp[1], kind: kind }); return;
        }
      }
    }

    function stepPhysics(dt) {
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= dt;
        if (pt.life <= 0) particles.splice(p, 1);
      }
      for (var r = rings.length - 1; r >= 0; r--) {
        rings[r].life -= dt;
        if (rings[r].life <= 0) rings.splice(r, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendPose) stepPhysics.sendPose = DuoArena.createPoseSender('tk_in');
        var gi = {
          f: (keys['KeyW'] || keys['ArrowUp']) ? 1 : 0, b: (keys['KeyS'] || keys['ArrowDown']) ? 1 : 0,
          l: (keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0, r: (keys['KeyD'] || keys['ArrowRight']) ? 1 : 0,
          fire: (keys['Space'] || keys['Enter']) ? 1 : 0
        };
        if (t2.alive && !winner) {
          updateTank(t2, { f: gi.f, b: gi.b, l: gi.l, r: gi.r, fire: 0 }, dt);
          if (typeof t2.tx === 'number' && Math.hypot(t2.tx - t2.x, t2.ty - t2.y) > 190) { t2.x = t2.tx; t2.y = t2.ty; }
        }
        var tSig = gi.f + '' + gi.b + '' + gi.l + '' + gi.r + '' + gi.fire + '_' + Math.round(t2.ang * 20);
        stepPhysics.sendPose({
          f: gi.f, b: gi.b, l: gi.l, r: gi.r, fire: gi.fire,
          x: Math.round(t2.x), y: Math.round(t2.y), a: +t2.ang.toFixed(2)
        }, tSig, t2.x, t2.y, !!gi.fire);
        if (typeof t1.tx === 'number') {
          if (Math.hypot(t1.tx - t1.x, t1.ty - t1.y) > 140) { t1.x = t1.tx; t1.y = t1.ty; }
          else { t1.x = DuoArena.smooth(t1.x, t1.tx, dt, 24); t1.y = DuoArena.smooth(t1.y, t1.ty, dt, 24); }
          t1.ang = DuoArena.smoothAngle(t1.ang, t1.tAng, dt, 24);
        }
        for (var gbi = 0; gbi < bullets.length; gbi++) {
          if (typeof bullets[gbi].vx === 'number') {
            bullets[gbi].x += bullets[gbi].vx * dt;
            bullets[gbi].y += bullets[gbi].vy * dt;
          }
        }
        return;
      }

      if (winner) return;
      if (roundDelay > 0) {
        roundDelay -= dt;
        if (roundDelay <= 0 && (!t1.alive || !t2.alive)) { mapIdx = (mapIdx + 1) % MAPS.length; resetRound(); }
        if (isHost) {
          netAccum += dt;
          if (netAccum >= 0.08) {
            netAccum = 0;
            DuoArena.Net.send({
              type: 'tk_st', mapIdx: mapIdx, s1: s1, s2: s2, win: winner, rd: 1,
              t1: [Math.round(t1.x), Math.round(t1.y), +t1.ang.toFixed(2), t1.alive ? 1 : 0, t1.shield ? 1 : 0],
              t2: [Math.round(t2.x), Math.round(t2.y), +t2.ang.toFixed(2), t2.alive ? 1 : 0, t2.shield ? 1 : 0],
              bl: [], pu: powerups
            });
          }
        }
        return;
      }

      var inps = readLocalInputs();
      updateTank(t1, inps.i1, dt);
      updateTank(t2, inps.i2, dt);
      if (isHost && t2.alive && typeof remoteIn.x === 'number') {
        DuoArena.applyClientPos(t2, remoteIn.x, remoteIn.y, dt, 150);
        resolveTankWalls(t2);
        if (typeof remoteIn.a === 'number') t2.ang = DuoArena.smoothAngle(t2.ang, remoteIn.a, dt, 30);
      }
      if (t1.alive && t2.alive) {
        var tdx = t2.x - t1.x, tdy = t2.y - t1.y, td = Math.hypot(tdx, tdy), minTd = TANK_R * 2;
        if (td < minTd && td > 0.001) {
          var ov = (minTd - td) * 0.5;
          t1.x -= (tdx / td) * ov; t1.y -= (tdy / td) * ov;
          t2.x += (tdx / td) * ov; t2.y += (tdy / td) * ov;
          resolveTankWalls(t1); resolveTankWalls(t2);
        }
      }

      puTimer -= dt;
      if (puTimer <= 0 && powerups.length < 2) { spawnPowerup(); puTimer = 7.5; }
      for (var u = powerups.length - 1; u >= 0; u--) {
        var pu = powerups[u], picked = false;
        [t1, t2].forEach(function (tk) {
          if (!picked && tk.alive && Math.hypot(tk.x - pu.x, tk.y - pu.y) < TANK_R + 18) {
            picked = true;
            if (pu.kind === 'shield') tk.shield = true;
            if (pu.kind === 'rapid') tk.rapid = 6.5;
            if (pu.kind === 'turbo') tk.turbo = 6.5;
            DuoArena.SFX.gem(); burst(pu.x, pu.y, '#fde047', 12, false);
          }
        });
        if (picked) powerups.splice(u, 1);
      }

      var walls = MAPS[mapIdx].walls;
      for (var i = bullets.length - 1; i >= 0; i--) {
        var b = bullets[i]; b.age += dt;
        var nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, bounced = false;
        if (nx < 16 || nx > W - 16) { b.vx = -b.vx; bounced = true; nx = Math.max(16, Math.min(W - 16, nx)); }
        if (ny < 16 || ny > H - 16) { b.vy = -b.vy; bounced = true; ny = Math.max(16, Math.min(H - 16, ny)); }
        for (var wi = 0; wi < walls.length; wi++) {
          var w = walls[wi];
          if (nx + 6 > w[0] && nx - 6 < w[0] + w[2] && ny + 6 > w[1] && ny - 6 < w[1] + w[3]) {
            if (b.x + 6 > w[0] && b.x - 6 < w[0] + w[2]) b.vy = -b.vy; else b.vx = -b.vx;
            bounced = true; break;
          }
        }
        if (bounced) {
          b.bounces--;
          if (b.bounces < 0) { burst(b.x, b.y, '#fde047', 6, false); bullets.splice(i, 1); continue; }
          DuoArena.SFX.puck();
        } else { b.x = nx; b.y = ny; }

        var hitTank = false;
        for (var ti = 0; ti < 2; ti++) {
          var tk = ti === 0 ? t1 : t2;
          if (!tk.alive || (b.owner === tk.id && b.age < 0.18)) continue;
          if (Math.hypot(b.x - tk.x, b.y - tk.y) < TANK_R + 5) {
            hitTank = true;
            if (tk.shield) {
              tk.shield = false; DuoArena.SFX.bounce(); burst(tk.x, tk.y, '#38bdf8', 16, true);
            } else {
              tk.alive = false; DuoArena.SFX.explode();
              burst(tk.x, tk.y, tk.id === 1 ? '#f97316' : '#38bdf8', 38, true);
              if (tk.id === 1) { s2++; s2El.textContent = String(s2); if (s2 >= WIN_SCORE) showWin(2); else roundDelay = 1.25; }
              else { s1++; s1El.textContent = String(s1); if (s1 >= WIN_SCORE) showWin(1); else roundDelay = 1.25; }
              if (isHost) netAccum = 1;
            }
            break;
          }
        }
        if (hitTank) bullets.splice(i, 1);
      }

      if (isHost) {
        netAccum += dt;
        if (netAccum >= 0.025 || winner) {
          var forceSend = !!(winner || netAccum >= 1);
          netAccum = 0;
          DuoArena.Net.send({
            type: 'tk_st', mapIdx: mapIdx, s1: s1, s2: s2, win: winner, force: forceSend ? 1 : 0,
            t1: [Math.round(t1.x), Math.round(t1.y), +t1.ang.toFixed(2), t1.alive ? 1 : 0, t1.shield ? 1 : 0],
            t2: [Math.round(t2.x), Math.round(t2.y), +t2.ang.toFixed(2), t2.alive ? 1 : 0, t2.shield ? 1 : 0],
            bl: bullets.map(function (b) { return [Math.round(b.x), Math.round(b.y), b.owner, Math.round(b.vx), Math.round(b.vy)]; }),
            pu: powerups
          });
        }
      }
    }

    function drawTank(t, bodyCol, hiCol) {
      if (!t.alive) return;
      ctx.save(); ctx.translate(t.x, t.y);
      if (t.shield) {
        DuoArena.drawGlow(ctx, 0, 0, '#38bdf8', TANK_R + 18);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, TANK_R + 9, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.rotate(t.ang);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(-22, -21, 44, 9, 3); ctx.roundRect(-22, 12, 44, 9, 3); ctx.fill();
      ctx.fillStyle = bodyCol; ctx.strokeStyle = hiCol; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-19, -15, 38, 30, 6); ctx.fill(); ctx.stroke();
      var rec = t.recoil || 0;
      ctx.fillStyle = hiCol; ctx.beginPath(); ctx.roundRect(4 - rec, -4, 26, 8, 3); ctx.fill();
      if (t.flash > 0) {
        DuoArena.drawGlow(ctx, 32 - rec, 0, '#fef08a', 18);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(32 - rec, 0, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = bodyCol; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    var _tankOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var tankBgCache = _tankOff.canvas;
    (function bakeTankBg() {
      var tc = _tankOff.ctx;
      var sandBg = tc.createLinearGradient(0, 0, W, H);
      sandBg.addColorStop(0, '#e3cfa9'); sandBg.addColorStop(1, '#caa777');
      tc.fillStyle = sandBg; tc.fillRect(0, 0, W, H);
      tc.strokeStyle = 'rgba(139, 90, 43, 0.11)'; tc.lineWidth = 1;
      for (var gx = 40; gx < W; gx += 40) { tc.beginPath(); tc.moveTo(gx, 0); tc.lineTo(gx, H); tc.stroke(); }
      for (var gy = 40; gy < H; gy += 40) { tc.beginPath(); tc.moveTo(0, gy); tc.lineTo(W, gy); tc.stroke(); }
      tc.strokeStyle = '#784421'; tc.lineWidth = 12; tc.strokeRect(6, 6, W - 12, H - 12);
    })();

    function render(now) {
      ctx.drawImage(tankBgCache, 0, 0, W, H);

      MAPS[mapIdx].walls.forEach(function (w) {
        ctx.fillStyle = 'rgba(92, 55, 24, 0.18)';
        ctx.beginPath(); ctx.roundRect(w[0] + 4, w[1] + 5, w[2], w[3], 8); ctx.fill();
        ctx.fillStyle = '#9a6842'; ctx.strokeStyle = '#694122'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(w[0], w[1], w[2], w[3], 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 248, 220, 0.28)'; ctx.fillRect(w[0] + 5, w[1] + 4, w[2] - 10, 5);
      });

      rings.forEach(function (rg) {
        var frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.7; ctx.strokeStyle = rg.col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });

      powerups.forEach(function (pu) {
        var col = pu.kind === 'shield' ? '#38bdf8' : (pu.kind === 'rapid' ? '#f43f5e' : '#facc15');
        var lbl = pu.kind === 'shield' ? 'S' : (pu.kind === 'rapid' ? '⚡' : '»');
        var pulse = 1 + Math.sin(now * 0.008) * 0.1;
        ctx.save(); ctx.translate(pu.x, pu.y); ctx.scale(pulse, pulse);
        DuoArena.drawGlow(ctx, 0, 0, col, 26);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, 0, 1); ctx.restore();
      });

      bullets.forEach(function (b) {
        var col = b.owner === 1 ? '#ea580c' : '#1d4ed8';
        ctx.save(); ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      });

      drawTank(t1, '#ea580c', '#fdba74');
      drawTank(t2, '#0284c7', '#7dd3fc');

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    var keyCtrl = DuoArena.createKeyInput(keys);
    window.addEventListener('resize', resize);

    var tkTouchCleanups = [];
    container.querySelectorAll('[data-tkbtn]').forEach(function (btn) {
      var kc = btn.dataset.tkbtn;
      tkTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[kc] = true; }, function () { keys[kc] = false; }));
    });

    mapBtn.onclick = function () {
      mapBtn.blur();
      if (isGuest) { DuoArena.toast('Chủ phòng là người đổi bản đồ.'); return; }
      mapIdx = (mapIdx + 1) % MAPS.length;
      DuoArena.SFX.click();
      resetRound();
    };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'tk_in') { remoteIn = msg; }
        else if (isGuest && msg.type === 'tk_st') {
          var nextMap = msg.mapIdx || 0;
          if (nextMap !== mapIdx) { mapIdx = nextMap; mapBtn.textContent = 'Bản đồ: ' + (mapIdx + 1) + '/' + MAPS.length; }
          if (msg.s1 !== s1 || msg.s2 !== s2) {
            var hitP = msg.s1 !== s1 ? t2 : t1;
            burst(hitP.x, hitP.y, msg.s1 !== s1 ? '#38bdf8' : '#f97316', 32, true);
            s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.explode();
          }
          t1.tx = msg.t1[0]; t1.ty = msg.t1[1]; t1.tAng = msg.t1[2]; t1.alive = !!msg.t1[3]; t1.shield = !!msg.t1[4];
          t2.tx = msg.t2[0]; t2.ty = msg.t2[1]; t2.tAng = msg.t2[2]; t2.alive = !!msg.t2[3]; t2.shield = !!msg.t2[4];
          if (msg.rd) { t1.x = t1.tx; t1.y = t1.ty; t1.ang = t1.tAng; t2.x = t2.tx; t2.y = t2.ty; t2.ang = t2.tAng; }
          bullets = (msg.bl || []).map(function (b) { return { x: b[0], y: b[1], owner: b[2], vx: b[3] || 0, vy: b[4] || 0 }; });
          powerups = msg.pu || [];
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'tk_restart') { mapIdx = msg.mapIdx || 0; restartMatch(false); }
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now; accum += dt;
      while (accum >= 1 / 60) { stepPhysics(1 / 60); accum -= 1 / 60; }
      render(now);
      rafId = requestAnimationFrame(loop);
    }

    resize(); resetRound(); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        tkTouchCleanups.forEach(function (fn) { fn(); }); keyCtrl.destroy(); window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     3. RẮN ÁNH SÁNG NEON / TRON (AI NÉ TƯỜNG · 1 MÁY · 2 MÁY ONLINE)
     ========================================================================= */
  DuoArena.createTronGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 108, ROWS = 60, CELL = 10;
    var W = COLS * CELL, H = ROWS * CELL;
    var WIN_SCORE = 5;
    var DIRS = [[1,0],[0,1],[-1,0],[0,-1]]; // 0:R, 1:D, 2:L, 3:U

    var grid = new Uint8Array(COLS * ROWS);
    var s1 = 0, s2 = 0, winner = 0;
    var roundState = 'countdown'; // 'countdown' | 'play' | 'between' | 'over'
    var stateTimer = 1.0;
    var p1 = null, p2 = null;
    var particles = [], keys = {};
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0;
    var guestCmd = { dir: -1, boost: false };
    var roundId = 0;
    var sentLen1 = 0, sentLen2 = 0, forceFullTrail = true;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="tr-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="tr-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local'
                ? 'Người chơi 1: WASD + Space (Turbo) · Người chơi 2: Mũi tên + Enter'
                : 'Lái: WASD / Mũi tên · Tăng tốc: Space / Enter') +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="tr-wrap">' +
          '<canvas id="tr-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="tr-overlay"></div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls dual-dpad">' +
              '<div class="touch-cluster">' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn fire" data-trdir="3" data-trwho="1">▲</button><span></span>' +
                  '<button type="button" class="touch-btn fire" data-trdir="2" data-trwho="1">◀</button>' +
                  '<button type="button" class="touch-btn fire" data-trdir="1" data-trwho="1">▼</button>' +
                  '<button type="button" class="touch-btn fire" data-trdir="0" data-trwho="1">▶</button>' +
                '</div>' +
                '<button type="button" class="touch-btn fire touch-fire-mini" data-trboost="Space">⚡</button>' +
              '</div>' +
              '<div class="touch-cluster">' +
                '<button type="button" class="touch-btn water touch-fire-mini" data-trboost="Enter">⚡</button>' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn water" data-trdir="3" data-trwho="2">▲</button><span></span>' +
                  '<button type="button" class="touch-btn water" data-trdir="2" data-trwho="2">◀</button>' +
                  '<button type="button" class="touch-btn water" data-trdir="1" data-trwho="2">▼</button>' +
                  '<button type="button" class="touch-btn water" data-trdir="0" data-trwho="2">▶</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls">' +
              '<div class="touch-dpad">' +
                '<span></span><button type="button" class="touch-btn fire" data-trdir="3" data-trwho="1">▲</button><span></span>' +
                '<button type="button" class="touch-btn fire" data-trdir="2" data-trwho="1">◀</button>' +
                '<button type="button" class="touch-btn fire" data-trdir="1" data-trwho="1">▼</button>' +
                '<button type="button" class="touch-btn fire" data-trdir="0" data-trwho="1">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big cyan" data-trboost="Space">⚡ TURBO</button>' +
            '</div>') +
      '</div>';

    var canvas = container.querySelector('#tr-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#tr-overlay');
    var s1El = container.querySelector('#tr-s1');
    var s2El = container.querySelector('#tr-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#tr-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function burst(cx, cy, col) {
      for (var i = 0; i < 28; i++) {
        var a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 260;
        particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55, max: 0.55, col: col, r: 2.5 + Math.random() * 3.5 });
      }
    }

    function makeCycle(id, x, y, dir) {
      return { id: id, x: x, y: y, dir: dir, nextDir: dir, alive: true, boost: false, energy: 100, stepAcc: 0, trail: [[x, y]] };
    }

    function resetRound() {
      roundId++;
      grid.fill(0);
      particles = [];
      guestCmd = { dir: -1, boost: false };
      p1 = makeCycle(1, 22, Math.floor(ROWS / 2), 0);
      p2 = makeCycle(2, COLS - 23, Math.floor(ROWS / 2), 2);
      grid[p1.y * COLS + p1.x] = 1;
      grid[p2.y * COLS + p2.x] = 2;
      roundState = 'countdown';
      stateTimer = 0.85;
      sentLen1 = 0; sentLen2 = 0; forceFullTrail = true;
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'tr_restart' });
    }

    function showWin(who) {
      winner = who; roundState = 'over';
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="tr-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#tr-rematch').onclick = function () { restartMatch(true); };
    }

    function isFree(x, y) {
      return x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[y * COLS + x] === 0;
    }

    /* Smart survival AI: measures ray distance + open-space flood score */
    function scoreDir(x, y, d) {
      var nx = x + DIRS[d][0], ny = y + DIRS[d][1];
      if (!isFree(nx, ny)) return -1;
      var ray = 0, rx = nx, ry = ny;
      while (ray < 35 && isFree(rx, ry)) { ray++; rx += DIRS[d][0]; ry += DIRS[d][1]; }
      // Check immediate neighbors (avoid tight 1-cell tunnels)
      var openNb = 0;
      for (var k = 0; k < 4; k++) if (isFree(nx + DIRS[k][0], ny + DIRS[k][1])) openNb++;
      return ray * 3 + openNb * 7 + Math.random() * 1.8;
    }

    function chooseAIDir() {
      var cands = [p2.dir, (p2.dir + 1) % 4, (p2.dir + 3) % 4];
      var bestD = p2.dir, bestS = -999;
      for (var i = 0; i < cands.length; i++) {
        var sc = scoreDir(p2.x, p2.y, cands[i]);
        // Slight preference to stay straight when safe so motion looks clean
        if (cands[i] === p2.dir && sc > 18) sc += 5;
        if (sc > bestS) { bestS = sc; bestD = cands[i]; }
      }
      p2.nextDir = bestD;
      p2.boost = p2.energy > 45 && bestS > 45 && Math.hypot(p1.x - p2.x, p1.y - p2.y) < 34;
    }

    function advanceCycle(c) {
      c.dir = c.nextDir;
      var nx = c.x + DIRS[c.dir][0], ny = c.y + DIRS[c.dir][1];
      if (!isFree(nx, ny)) {
        c.alive = false;
        burst(c.x * CELL + 5, c.y * CELL + 5, c.id === 1 ? '#fb923c' : '#38bdf8');
        DuoArena.SFX.explode();
        return;
      }
      c.x = nx; c.y = ny;
      grid[ny * COLS + nx] = c.id;
      c.trail.push([nx, ny]);
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendTr) stepPhysics.sendTr = DuoArena.createInputSender('tr_in', 140);
        stepPhysics.sendTr({ rid: roundId, dir: guestCmd.dir, boost: !!(keys['Space'] || keys['Enter']) });
        return;
      }

      if (roundState === 'over') return;
      if (roundState === 'countdown' || roundState === 'between') {
        stateTimer -= dt;
        if (stateTimer <= 0) {
          if (roundState === 'countdown') roundState = 'play';
          else resetRound();
        }
        if (isHost) {
          netAccum += dt;
          if (forceFullTrail || netAccum >= 0.08) {
            netAccum = 0;
            DuoArena.Net.send({
              type: 'tr_st', rid: roundId, s1: s1, s2: s2, win: winner, rs: roundState,
              force: forceFullTrail ? 1 : 0, full: 1,
              a1: p1.alive ? 1 : 0, a2: p2.alive ? 1 : 0,
              e1: Math.round(p1.energy), e2: Math.round(p2.energy),
              n1: p1.trail.length, n2: p2.trail.length, t1: p1.trail, t2: p2.trail
            });
            forceFullTrail = false;
            sentLen1 = p1.trail.length; sentLen2 = p2.trail.length;
          }
        }
        return;
      }

      // Boosting flags
      p1.boost = !!(keys['Space'] || (mode !== 'local' && keys['Enter'])) && p1.energy > 5;
      if (mode === 'local') p2.boost = !!keys['Enter'] && p2.energy > 5;
      else if (mode === 'online') {
        if (guestCmd.dir >= 0 && (guestCmd.dir + 2) % 4 !== p2.dir) p2.nextDir = guestCmd.dir;
        p2.boost = !!guestCmd.boost && p2.energy > 5;
      }

      [p1, p2].forEach(function (c) {
        if (c.boost) c.energy = Math.max(0, c.energy - 42 * dt);
        else c.energy = Math.min(100, c.energy + 18 * dt);
        var rate = c.boost ? 28 : 17; // cells/sec
        c.stepAcc += rate * dt;
      });

      var roundEndedNow = false;
      while ((p1.stepAcc >= 1 || p2.stepAcc >= 1) && roundState === 'play') {
        var s1Go = p1.stepAcc >= 1, s2Go = p2.stepAcc >= 1;
        if (s1Go && s2Go) {
          p1.stepAcc -= 1; p2.stepAcc -= 1;
          if (mode === 'ai') chooseAIDir();
          p1.dir = p1.nextDir; p2.dir = p2.nextDir;
          var nx1 = p1.x + DIRS[p1.dir][0], ny1 = p1.y + DIRS[p1.dir][1];
          var nx2 = p2.x + DIRS[p2.dir][0], ny2 = p2.y + DIRS[p2.dir][1];
          var headOn = (nx1 === nx2 && ny1 === ny2);
          var ok1 = !headOn && isFree(nx1, ny1);
          var ok2 = !headOn && isFree(nx2, ny2);
          if (!ok1) { p1.alive = false; burst(p1.x * CELL + 5, p1.y * CELL + 5, '#fb923c'); DuoArena.SFX.explode(); }
          else { p1.x = nx1; p1.y = ny1; grid[ny1 * COLS + nx1] = 1; p1.trail.push([nx1, ny1]); }
          if (!ok2) { p2.alive = false; burst(p2.x * CELL + 5, p2.y * CELL + 5, '#38bdf8'); DuoArena.SFX.explode(); }
          else { p2.x = nx2; p2.y = ny2; grid[ny2 * COLS + nx2] = 2; p2.trail.push([nx2, ny2]); }
        } else {
          if (s1Go) { p1.stepAcc -= 1; advanceCycle(p1); }
          if (s2Go) { p2.stepAcc -= 1; if (mode === 'ai') chooseAIDir(); advanceCycle(p2); }
        }
        if (!p1.alive || !p2.alive) {
          roundEndedNow = true;
          if (!p1.alive && !p2.alive) {
            DuoArena.toast('Đâm nhau cùng lúc — Hòa hiệp!');
            roundState = 'between'; stateTimer = 1.1;
          } else if (!p1.alive) {
            s2++; s2El.textContent = String(s2);
            if (s2 >= WIN_SCORE) showWin(2); else { roundState = 'between'; stateTimer = 1.1; }
          } else {
            s1++; s1El.textContent = String(s1);
            if (s1 >= WIN_SCORE) showWin(1); else { roundState = 'between'; stateTimer = 1.1; }
          }
          break;
        }
      }

      if (isHost) {
        netAccum += dt;
        if (roundEndedNow || winner || netAccum >= 0.042) {
          netAccum = 0;
          var sendFull = forceFullTrail || sentLen1 > p1.trail.length || sentLen2 > p2.trail.length;
          var payload = {
            type: 'tr_st', rid: roundId, s1: s1, s2: s2, win: winner, rs: roundState,
            force: (roundEndedNow || winner) ? 1 : 0,
            a1: p1.alive ? 1 : 0, a2: p2.alive ? 1 : 0,
            e1: Math.round(p1.energy), e2: Math.round(p2.energy),
            n1: p1.trail.length, n2: p2.trail.length
          };
          if (sendFull) {
            payload.full = 1;
            payload.t1 = p1.trail;
            payload.t2 = p2.trail;
          } else {
            payload.d1 = p1.trail.slice(sentLen1);
            payload.d2 = p2.trail.slice(sentLen2);
          }
          if (DuoArena.Net.send(payload)) {
            if (sendFull) forceFullTrail = false;
            sentLen1 = p1.trail.length;
            sentLen2 = p2.trail.length;
          }
        }
      }
    }

    function drawTrail(trail, mainCol, glowCol, alive) {
      if (!trail || trail.length === 0) return;
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = glowCol; ctx.lineWidth = 10; ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(trail[0][0] * CELL + 5, trail[0][1] * CELL + 5);
      for (var i = 1; i < trail.length; i++) ctx.lineTo(trail[i][0] * CELL + 5, trail[i][1] * CELL + 5);
      ctx.stroke();

      ctx.globalAlpha = 1; ctx.strokeStyle = mainCol; ctx.lineWidth = 5;
      ctx.stroke();

      if (alive) {
        var head = trail[trail.length - 1];
        DuoArena.drawGlow(ctx, head[0] * CELL + 5, head[1] * CELL + 5, mainCol, 20);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(head[0] * CELL + 5, head[1] * CELL + 5, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    var _tronOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var tronBgCache = _tronOff.canvas;
    (function bakeTronBg() {
      var tc = _tronOff.ctx;
      tc.fillStyle = '#141c2c'; tc.fillRect(0, 0, W, H);
      tc.strokeStyle = 'rgba(148, 163, 184, 0.09)'; tc.lineWidth = 1;
      for (var gx = 30; gx < W; gx += 30) { tc.beginPath(); tc.moveTo(gx, 0); tc.lineTo(gx, H); tc.stroke(); }
      for (var gy = 30; gy < H; gy += 30) { tc.beginPath(); tc.moveTo(0, gy); tc.lineTo(W, gy); tc.stroke(); }
      tc.strokeStyle = '#475569'; tc.lineWidth = 6; tc.strokeRect(3, 3, W - 6, H - 6);
    })();

    function render() {
      ctx.drawImage(tronBgCache, 0, 0, W, H);

      drawTrail(p1.trail, '#f97316', '#fb923c', p1.alive);
      drawTrail(p2.trail, '#38bdf8', '#7dd3fc', p2.alive);

      // Turbo bars at bottom corners
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      ctx.fillRect(18, H - 22, 130, 8); ctx.fillRect(W - 148, H - 22, 130, 8);
      ctx.fillStyle = '#fb923c'; ctx.fillRect(18, H - 22, 1.3 * p1.energy, 8);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(W - 18 - 1.3 * p2.energy, H - 22, 1.3 * p2.energy, 8);

      if (roundState === 'countdown') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
        ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('CHUẨN BỊ!', W / 2, H / 2);
      }

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function setTurn(cycle, newD) {
      if ((newD + 2) % 4 !== cycle.dir) cycle.nextDir = newD;
    }

    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        var p1Map = { KeyD: 0, KeyS: 1, KeyA: 2, KeyW: 3 };
        var p2Map = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 };
        if (isGuest) {
          var gd = p1Map[code] !== undefined ? p1Map[code] : p2Map[code];
          if (gd !== undefined && gd !== guestCmd.dir) {
            guestCmd.dir = gd;
            DuoArena.Net.send({ type: 'tr_in', rid: roundId, dir: gd, boost: !!(keys['Space'] || keys['Enter']), force: 1 });
          }
          return;
        }
        if (mode === 'local') {
          if (p1Map[code] !== undefined) setTurn(p1, p1Map[code]);
          if (p2Map[code] !== undefined) setTurn(p2, p2Map[code]);
        } else {
          var d = p1Map[code] !== undefined ? p1Map[code] : p2Map[code];
          if (d !== undefined) setTurn(p1, d);
        }
      }
    });

    container.querySelectorAll('[data-trdir]').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        var d = Number(btn.dataset.trdir);
        var who = Number(btn.dataset.trwho || 1);
        if (isGuest) { guestCmd.dir = d; DuoArena.Net.send({ type: 'tr_in', dir: d, boost: !!(keys['Space'] || keys['Enter']), force: 1 }); }
        else setTurn(who === 2 ? p2 : p1, d);
      });
    });
    var trTouchCleanups = [];
    container.querySelectorAll('[data-trboost]').forEach(function (b) {
      var kc = b.dataset.trboost;
      trTouchCleanups.push(DuoArena.bindHoldButton(b, function () { keys[kc] = true; }, function () { keys[kc] = false; }));
    });

    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'tr_in') { if (typeof msg.rid !== 'number' || msg.rid === roundId) guestCmd = msg; }
        else if (isHost && msg.type === 'tr_full_req') { forceFullTrail = true; }
        else if (isGuest && msg.type === 'tr_st') {
          if (typeof msg.rid === 'number' && msg.rid !== roundId) {
            roundId = msg.rid;
            guestCmd.dir = -1;
            p1.trail = []; p2.trail = [];
          }
          if (msg.s1 !== s1 || msg.s2 !== s2) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.explode(); }
          if (msg.full || msg.t1) {
            p1.trail = msg.t1 || []; p2.trail = msg.t2 || [];
          } else {
            var d1 = msg.d1 || [], d2 = msg.d2 || [];
            if (p1.trail.length + d1.length === msg.n1 && p2.trail.length + d2.length === msg.n2) {
              for (var k1 = 0; k1 < d1.length; k1++) p1.trail.push(d1[k1]);
              for (var k2 = 0; k2 < d2.length; k2++) p2.trail.push(d2[k2]);
            } else {
              DuoArena.Net.send({ type: 'tr_full_req' });
            }
          }
          p1.alive = !!msg.a1; p2.alive = !!msg.a2;
          p1.energy = msg.e1 || 0; p2.energy = msg.e2 || 0;
          roundState = msg.rs || 'play';
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'tr_restart') restartMatch(false);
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

    resize(); resetRound(); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        trTouchCleanups.forEach(function (fn) { fn(); }); keyCtrl.destroy(); window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. BÓNG CHUYỀN NEON (VẬT LÝ 2D · AI ĐẬP BÓNG · 1 MÁY · 2 MÁY ONLINE)
     ========================================================================= */
  DuoArena.createVolleyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 1080, H = 580, FLOOR = 524, NET_X = W / 2, NET_W = 14, NET_H = 165;
    var PR = 44, BR = 22, WIN_SCORE = 7;

    var s1 = 0, s2 = 0, winner = 0, serveDelay = 0.6, netSway = 0;
    var p1 = { x: 240, y: FLOOR, vx: 0, vy: 0 };
    var p2 = { x: W - 240, y: FLOOR, vx: 0, vy: 0 };
    var ball = { x: 240, y: 240, vx: 0, vy: 0 };
    var trail = [], particles = [], keys = {};
    var remoteIn = { l: 0, r: 0, u: 0 };
    var touch = { l1: 0, r1: 0, u1: 0, l2: 0, r2: 0, u2: 0 };
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="vl-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="vl-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local' ? 'Người chơi 1: A D + W nhảy · Người chơi 2: ← → + ↑ nhảy' : 'Di chuyển: A D / ← → · Nhảy đập bóng: W / ↑ / Space') +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="vl-wrap">' +
          '<canvas id="vl-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="vl-overlay"></div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn fire" data-vk="l1">◀</button>' +
                '<button type="button" class="touch-btn fire" data-vk="u1">▲</button>' +
                '<button type="button" class="touch-btn fire" data-vk="r1">▶</button>' +
              '</div>' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn water" data-vk="l2">◀</button>' +
                '<button type="button" class="touch-btn water" data-vk="u2">▲</button>' +
                '<button type="button" class="touch-btn water" data-vk="r2">▶</button>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls single-player">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn ' + (isGuest ? 'water' : 'fire') + '" data-vk="l1">◀</button>' +
                '<button type="button" class="touch-btn ' + (isGuest ? 'water' : 'fire') + '" data-vk="r1">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big ' + (isGuest ? 'cyan' : '') + '" data-vk="u1">▲ NHẢY</button>' +
            '</div>') +
      '</div>';

    var canvas = container.querySelector('#vl-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#vl-overlay');
    var s1El = container.querySelector('#vl-s1');
    var s2El = container.querySelector('#vl-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#vl-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function burst(x, y, col, n) {
      for (var i = 0; i < (n || 18); i++) {
        var a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 240;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.45, max: 0.45, col: col, r: 2.5 + Math.random() * 3 });
      }
    }

    function resetServe(side) {
      p1.x = 240; p1.y = FLOOR; p1.vx = 0; p1.vy = 0;
      p2.x = W - 240; p2.y = FLOOR; p2.vx = 0; p2.vy = 0;
      ball.x = side === 2 ? W - 240 : 240;
      ball.y = 220; ball.vx = 0; ball.vy = 0;
      trail = []; serveDelay = 0.55;
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetServe(1);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'vl_restart' });
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số chung cuộc: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="vl-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#vl-rematch').onclick = function () { restartMatch(true); };
    }

    function updateStriker(p, inp, minX, maxX, dt) {
      var dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      p.vx = dir * 420;
      if (inp.u && p.y >= FLOOR - 1) { p.vy = -700; DuoArena.SFX.jump(); }
      p.vy += 1780 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > FLOOR) { p.y = FLOOR; p.vy = 0; }
      if (p.x < minX) p.x = minX;
      if (p.x > maxX) p.x = maxX;
    }

    function collideStriker(p, col) {
      var dx = ball.x - p.x, dy = ball.y - p.y;
      var dist = Math.hypot(dx, dy), minD = PR + BR;
      if (dist < minD && dist > 0.001 && dy <= 16) {
        var nx = dx / dist, ny = dy / dist;
        ball.x = p.x + nx * (minD + 1);
        ball.y = p.y + ny * (minD + 1);
        var speed = Math.max(580, Math.min(820, Math.hypot(ball.vx, ball.vy) * 1.05));
        ball.vx = nx * speed + p.vx * 0.42;
        ball.vy = ny * speed + p.vy * 0.35;
        if (ball.vy > -260) ball.vy = -Math.max(460, Math.abs(ball.vy));
        DuoArena.SFX.bounce();
        burst(ball.x, ball.y, col, 8);
      }
    }

    function computeAI() {
      var targetX = W * 0.74;
      var jump = 0;
      if (ball.x > NET_X - 40 || ball.vx > 20) {
        // Predict landing X
        var simX = ball.x, simY = ball.y, svx = ball.vx, svy = ball.vy;
        for (var i = 0; i < 65 && simY < FLOOR - PR; i++) {
          svy += 1180 * (1 / 60);
          simX += svx * (1 / 60); simY += svy * (1 / 60);
          if (simX > W - BR) { simX = W - BR; svx = -svx; }
        }
        if (simX > NET_X + 10) targetX = Math.max(NET_X + PR + 14, Math.min(W - PR - 14, simX + 14));
        if (ball.x > NET_X && Math.abs(ball.x - p2.x) < 75 && ball.y < FLOOR - 45 && ball.y > FLOOR - 185 && ball.vy > -100) {
          jump = 1;
        }
      }
      return { l: p2.x > targetX + 14 ? 1 : 0, r: p2.x < targetX - 14 ? 1 : 0, u: jump };
    }

    function stepPhysics(dt) {
      if (Math.abs(netSway) > 0.1) netSway *= -0.82; else netSway = 0;
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 450 * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendPose) stepPhysics.sendPose = DuoArena.createPoseSender('vl_in');
        var gi = {
          l: (keys['ArrowLeft'] || keys['KeyA'] || touch.l1 || touch.l2) ? 1 : 0,
          r: (keys['ArrowRight'] || keys['KeyD'] || touch.r1 || touch.r2) ? 1 : 0,
          u: (keys['ArrowUp'] || keys['KeyW'] || keys['Space'] || touch.u1 || touch.u2) ? 1 : 0
        };
        if (!winner) {
          updateStriker(p2, gi, NET_X + NET_W / 2 + PR + 4, W - PR - 10, dt);
          var vSig = gi.l + '' + gi.r + '' + gi.u;
          stepPhysics.sendPose({
            l: gi.l, r: gi.r, u: gi.u,
            x: Math.round(p2.x), y: Math.round(p2.y), vy: Math.round(p2.vy)
          }, vSig, p2.x, p2.y);
          if (typeof p1.tx === 'number') {
            p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 22);
            p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 22);
          }
          if (typeof ball.tx === 'number') {
            if (typeof ball.tvx === 'number') {
              ball.tvy += 1180 * dt;
              ball.x += ball.tvx * dt; ball.y += ball.tvy * dt;
              if (ball.x < BR + 8) { ball.x = BR + 8; ball.tvx = Math.abs(ball.tvx) * 0.9; }
              if (ball.x > W - BR - 8) { ball.x = W - BR - 8; ball.tvx = -Math.abs(ball.tvx) * 0.9; }
              if (ball.y > FLOOR - BR) ball.y = FLOOR - BR;
            }
            if (Math.hypot(ball.tx - ball.x, ball.ty - ball.y) > 160) { ball.x = ball.tx; ball.y = ball.ty; }
            else { ball.x = DuoArena.smooth(ball.x, ball.tx, dt, 22); ball.y = DuoArena.smooth(ball.y, ball.ty, dt, 22); }
            trail.push({ x: ball.x, y: ball.y });
            if (trail.length > 12) trail.shift();
          }
        }
        return;
      }

      if (winner) return;
      var scoredNow = false;

      var i1 = {
        l: (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) || touch.l1) ? 1 : 0,
        r: (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) || touch.r1) ? 1 : 0,
        u: (keys['KeyW'] || (mode !== 'local' && (keys['ArrowUp'] || keys['Space'])) || touch.u1) ? 1 : 0
      };
      var i2 = mode === 'local'
        ? { l: (keys['ArrowLeft'] || touch.l2) ? 1 : 0, r: (keys['ArrowRight'] || touch.r2) ? 1 : 0, u: (keys['ArrowUp'] || touch.u2) ? 1 : 0 }
        : (mode === 'ai' ? computeAI() : remoteIn);

      updateStriker(p1, i1, PR + 10, NET_X - NET_W / 2 - PR - 4, dt);
      updateStriker(p2, i2, NET_X + NET_W / 2 + PR + 4, W - PR - 10, dt);

      if (serveDelay > 0) {
        serveDelay -= dt;
      } else {
        ball.vy += 1180 * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        // Side walls & ceiling
        if (ball.x < BR + 8) { ball.x = BR + 8; ball.vx = Math.abs(ball.vx) * 0.9; DuoArena.SFX.puck(); }
        if (ball.x > W - BR - 8) { ball.x = W - BR - 8; ball.vx = -Math.abs(ball.vx) * 0.9; DuoArena.SFX.puck(); }
        if (ball.y < BR + 8) { ball.y = BR + 8; ball.vy = Math.abs(ball.vy) * 0.85; }

        // Net collision
        var netTop = FLOOR - NET_H;
        var nx = Math.max(NET_X - NET_W / 2, Math.min(ball.x, NET_X + NET_W / 2));
        var ny = Math.max(netTop, Math.min(ball.y, FLOOR));
        var ndx = ball.x - nx, ndy = ball.y - ny, nd2 = ndx * ndx + ndy * ndy;
        if (nd2 < BR * BR && nd2 > 0.001) {
          var nd = Math.sqrt(nd2);
          var ux = ndx / nd, uy = ndy / nd;
          ball.x = nx + ux * (BR + 1); ball.y = ny + uy * (BR + 1);
          var dot = ball.vx * ux + ball.vy * uy;
          if (dot < 0) { ball.vx -= 1.85 * dot * ux; ball.vy -= 1.85 * dot * uy; }
          if (uy < -0.6 && Math.abs(ball.vx) < 35) ball.vx += (ball.x < NET_X ? -55 : 55);
          netSway = Math.sign(ball.vx || 1) * 8;
          DuoArena.SFX.puck();
        }

        collideStriker(p1, '#fb923c');
        collideStriker(p2, '#38bdf8');

        // Floor scoring
        if (ball.y > FLOOR - BR) {
          scoredNow = true;
          DuoArena.SFX.goal();
          if (ball.x < NET_X) {
            s2++; s2El.textContent = String(s2); burst(ball.x, FLOOR, '#38bdf8', 26);
            if (s2 >= WIN_SCORE) showWin(2); else resetServe(2);
          } else {
            s1++; s1El.textContent = String(s1); burst(ball.x, FLOOR, '#fb923c', 26);
            if (s1 >= WIN_SCORE) showWin(1); else resetServe(1);
          }
        }
      }

      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 12) trail.shift();

      if (isHost) {
        netAccum += dt;
        if (scoredNow || winner || netAccum >= 0.025) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'vl_st', s1: s1, s2: s2, win: winner, force: (scoredNow || winner) ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y)],
            p2: [Math.round(p2.x), Math.round(p2.y)],
            b: [Math.round(ball.x), Math.round(ball.y), Math.round(ball.vx), Math.round(ball.vy)]
          });
        }
      }
    }

    function drawDome(p, col, rim, faceRight) {
      DuoArena.Sprites.drawVolleyPlayer(ctx, {
        x: p.x, y: p.y, floorY: FLOOR, r: PR, col: col,
        faceRight: faceRight, inAir: p.y < FLOOR - 4, ballX: ball.x, ballY: ball.y
      });
    }

    var _volOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var volBgCache = _volOff.canvas;
    (function bakeVolBg() {
      var vc = _volOff.ctx;
      var bg = vc.createLinearGradient(0, 0, 0, FLOOR);
      bg.addColorStop(0, '#1e2952'); bg.addColorStop(0.52, '#883a5e'); bg.addColorStop(0.84, '#eb7f4e'); bg.addColorStop(1, '#fcd34d');
      vc.fillStyle = bg; vc.fillRect(0, 0, W, H);
      var sun = vc.createRadialGradient(W / 2, FLOOR - 95, 14, W / 2, FLOOR - 95, 145);
      sun.addColorStop(0, 'rgba(254, 249, 195, 0.95)'); sun.addColorStop(0.45, 'rgba(251, 146, 60, 0.35)'); sun.addColorStop(1, 'transparent');
      vc.fillStyle = sun; vc.beginPath(); vc.arc(W / 2, FLOOR - 95, 145, 0, Math.PI * 2); vc.fill();
      vc.fillStyle = '#0e4f70'; vc.fillRect(0, FLOOR - 34, W, 34);
      vc.fillStyle = 'rgba(253, 224, 71, 0.32)'; vc.fillRect(W * 0.34, FLOOR - 26, W * 0.32, 4);
      vc.fillRect(W * 0.4, FLOOR - 15, W * 0.2, 3);
      var sand = vc.createLinearGradient(0, FLOOR, 0, H);
      sand.addColorStop(0, '#f0c27b'); sand.addColorStop(1, '#c88c46');
      vc.fillStyle = sand; vc.fillRect(0, FLOOR, W, H - FLOOR);
      vc.fillStyle = '#fef3c7'; vc.fillRect(0, FLOOR, W, 4);
    })();

    function render() {
      ctx.drawImage(volBgCache, 0, 0, W, H);

      // Score watermark
      ctx.font = '800 92px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'; ctx.fillText(String(s1), W * 0.25, 165);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'; ctx.fillText(String(s2), W * 0.75, 165);

      // Wooden net post with spring bounce sway & crisp white tape
      ctx.save(); ctx.translate(NET_X, FLOOR); ctx.rotate(netSway * 0.006);
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.roundRect(-NET_W / 2, -NET_H, NET_W, NET_H, [6, 6, 0, 0]); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-NET_W / 2 - 2, -NET_H, NET_W + 4, 14);
      ctx.restore();

      // Ball trail & ball
      for (var i = 0; i < trail.length; i++) {
        var frac = (i + 1) / trail.length;
        ctx.fillStyle = 'rgba(253, 224, 71, ' + (frac * 0.26) + ')';
        ctx.beginPath(); ctx.arc(trail[i].x, trail[i].y, BR * frac * 0.88, 0, Math.PI * 2); ctx.fill();
      }
      // Ground shadow under ball so players can read exact landing spot!
      var bShScale = Math.max(0.35, 1 - (FLOOR - ball.y) / 480);
      ctx.fillStyle = 'rgba(15,23,42,' + (0.28 * bShScale).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(ball.x, FLOOR + 2, BR * 1.1 * bShScale, 5.5 * bShScale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.fillStyle = '#fffbeb';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BR * 0.62, -0.8, 0.8); ctx.stroke(); ctx.restore();

      drawDome(p1, '#ea580c', '#fed7aa', true);
      drawDome(p2, '#0284c7', '#bae6fd', false);

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    var keyCtrl = DuoArena.createKeyInput(keys);
    window.addEventListener('resize', resize);

    var vlTouchCleanups = [];
    container.querySelectorAll('[data-vk]').forEach(function (btn) {
      var k = btn.dataset.vk;
      vlTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { touch[k] = 1; }, function () { touch[k] = 0; }));
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'vl_in') { remoteIn = msg; if (serveDelay <= 0 && typeof msg.x === 'number') { p2.x = Math.max(NET_X + NET_W / 2 + PR + 4, Math.min(W - PR - 10, msg.x)); p2.y = Math.max(120, Math.min(FLOOR, msg.y)); if (typeof msg.vy === 'number') p2.vy = Math.max(-900, Math.min(900, msg.vy)); } }
        else if (isGuest && msg.type === 'vl_st') {
          var scored = msg.s1 !== s1 || msg.s2 !== s2;
          if (scored) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal(); }
          p1.tx = msg.p1[0]; p1.ty = msg.p1[1];
          p2.tx = msg.p2[0]; p2.ty = msg.p2[1];
          ball.tx = msg.b[0]; ball.ty = msg.b[1];
          if (msg.b.length >= 4) { ball.tvx = msg.b[2]; ball.tvy = msg.b[3]; }
          if (scored) { p1.x = p1.tx; p1.y = p1.ty; p2.x = p2.tx; p2.y = p2.ty; ball.x = ball.tx; ball.y = ball.ty; }
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'vl_restart') restartMatch(false);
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

    resize(); resetServe(1); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        vlTouchCleanups.forEach(function (fn) { fn(); }); keyCtrl.destroy(); window.removeEventListener('resize', resize);
      }
    };
  };
})();
