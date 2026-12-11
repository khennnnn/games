(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     ĐUA XE 3D TURBO / NEON KART 3D (OUTRUN PSEUDO-3D · 3 VÒNG · AI · 2P · ONLINE)
     Peer-independent local 60fps physics + smooth opponent LERP = ZERO Guest lag!
     ========================================================================= */
  DuoArena.createNeonKartGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var W = 1040, H = 600;
    var SEG_LEN = 120;
    var TRACK_SEGS = 260;
    var TRACK_LEN = TRACK_SEGS * SEG_LEN;
    var TOTAL_LAPS = 3;
    var DRAW_DIST = 68;
    var CAM_H = 720;
    var CAM_D = 0.84;

    var aiLevel = 'medium';
    var winner = 0, countdown = 3.0, animT = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {};

    // 3 Distinct Arcade 3D Circuits (Neon City, Sunset Coast, Midnight Snow Pass)
    var TRACKS = [
      {
        name: 'Thành Phố Neon',
        sky: ['#090b1a', '#3b0764', '#be185d', '#f97316'],
        sun: ['#fef08a', '#f43f5e'], mtn: '#1e1b4b',
        grass: ['#0f172a', '#1e1b4b'], road: ['#1e293b', '#172033'], rumble: ['#f97316', '#f8fafc'],
        gen: function (i) {
          var c = 0;
          if (i > 24 && i < 68) c = 2.3;
          else if (i > 84 && i < 130) c = -2.7;
          else if (i > 148 && i < 190) c = 3.0;
          else if (i > 205 && i < 244) c = -2.1;
          return { curve: c, y: Math.sin(i * 0.08) * 480 + Math.cos(i * 0.04) * 280 };
        }
      },
      {
        name: 'Hoàng Hôn Ven Biển',
        sky: ['#0c4a6e', '#0369a1', '#fb923c', '#fde047'],
        sun: ['#fef9c3', '#fb923c'], mtn: '#0f766e',
        grass: ['#d97706', '#b45309'], road: ['#334155', '#1e293b'], rumble: ['#ef4444', '#ffffff'],
        gen: function (i) {
          var c = 0;
          if (i > 18 && i < 55) c = -3.1;
          else if (i > 70 && i < 115) c = 2.6;
          else if (i > 135 && i < 185) c = -2.4;
          else if (i > 200 && i < 240) c = 3.2;
          return { curve: c, y: Math.sin(i * 0.05) * 320 + Math.sin(i * 0.12) * 180 };
        }
      },
      {
        name: 'Đèo Tuyết Đêm',
        sky: ['#020617', '#0f172a', '#1e3a8a', '#38bdf8'],
        sun: ['#e0f2fe', '#7dd3fc'], mtn: '#1e293b',
        grass: ['#cbd5e1', '#94a3b8'], road: ['#334155', '#475569'], rumble: ['#38bdf8', '#f8fafc'],
        gen: function (i) {
          var c = 0;
          if (i > 20 && i < 62) c = 3.4;
          else if (i > 76 && i < 120) c = -3.4;
          else if (i > 138 && i < 176) c = 2.9;
          else if (i > 192 && i < 245) c = -3.1;
          return { curve: c, y: Math.cos(i * 0.07) * 620 + Math.sin(i * 0.14) * 220 };
        }
      }
    ];
    var trackIdx = 0;
    var segments = [];
    var minimapPts = [];

    function buildTrack(idx) {
      trackIdx = ((idx || 0) % TRACKS.length + TRACKS.length) % TRACKS.length;
      var tr = TRACKS[trackIdx];
      segments = [];
      minimapPts = [];
      var mx = 0, my = 0, ma = 0;
      for (var i = 0; i < TRACK_SEGS; i++) {
        var g = tr.gen(i);
        var boost = (i % 32 === 16) ? ((i % 2 === 0) ? -0.42 : 0.42) : null;
        var hazard = (i > 18 && i % 43 === 21) ? ((i % 3 === 0) ? 0 : ((i % 2 === 0) ? 0.5 : -0.5)) : null;
        segments.push({ idx: i, curve: g.curve, y: g.y, boost: boost, hazard: hazard });
        ma += g.curve * 0.015;
        mx += Math.cos(ma); my += Math.sin(ma);
        minimapPts.push({ x: mx, y: my });
      }
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var k = 0; k < minimapPts.length; k++) {
        if (minimapPts[k].x < minX) minX = minimapPts[k].x;
        if (minimapPts[k].x > maxX) maxX = minimapPts[k].x;
        if (minimapPts[k].y < minY) minY = minimapPts[k].y;
        if (minimapPts[k].y > maxY) maxY = minimapPts[k].y;
      }
      var span = Math.max(1, maxX - minX, maxY - minY);
      var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      for (var m = 0; m < minimapPts.length; m++) {
        minimapPts[m].x = (minimapPts[m].x - cx) / span;
        minimapPts[m].y = (minimapPts[m].y - cy) / span;
      }
    }
    buildTrack(0);

    function makeCar(id, col, accent, laneX) {
      return {
        id: id, col: col, accent: accent,
        x: laneX, z: 0, tx: laneX, tz: 0,
        spd: 0, maxSpd: 5300, steer: 0,
        lap: 1, totalZ: 0,
        nitro: 100, boostT: 0, spinT: 0, driftCharge: 0, drifting: 0,
        finished: false, finishT: 0
      };
    }

    var p1 = makeCar(1, '#f97316', '#fde047', -0.42);
    var p2 = makeCar(2, '#38bdf8', '#a855f7', 0.42);

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.65)">🏎️ ' + P.name(mode, 1, 'Cam') + ': <strong id="nk-l1">Vòng 1/3</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.65)">🏎️ ' + P.name(mode, 2, 'Xanh') + ': <strong id="nk-l2">Vòng 1/3</strong></span>' +
            '<span class="pill-stat">⚡ <strong id="nk-spd">0 km/h</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="nk-track-btn">🛣️ 1/3</button>' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-nkai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-nkai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-nkai="hard">Khó</button>'
              : mode === 'local'
                ? '<span class="status-banner">P1: WASD + Space (Nitro) · P2: Mũi tên + Enter (Nitro)</span>'
                : '<span class="status-banner">W/↑ Ga · A/D Lái · Space/Shift Bật Nitro ⚡</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="nk-wrap">' +
          '<canvas id="nk-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="nk-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-nkk="l">◀ Trái</button>' +
          '<button type="button" class="btn-sm btn-go" data-nkk="u">▲ Ga</button>' +
          '<button type="button" class="btn-sm" data-nkk="d">▼ Phanh</button>' +
          '<button type="button" class="btn-sm" data-nkk="r">▶ Phải</button>' +
          '<button type="button" class="btn-sm active" data-nkk="n">🔥 Nitro (Space)</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#nk-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#nk-overlay');
    var l1El = container.querySelector('#nk-l1');
    var l2El = container.querySelector('#nk-l2');
    var spdEl = container.querySelector('#nk-spd');
    var lastSpdDisp = -1, lastL1 = 0, lastL2 = 0;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#nk-wrap'), W, H, { hasControls: true, maxScale: 1.38, is3D: true });
    }

    function restart(broadcast) {
      winner = 0; countdown = 2.6;
      p1 = makeCar(1, '#f97316', '#fde047', -0.42);
      p2 = makeCar(2, '#38bdf8', '#a855f7', 0.42);
      lastL1 = 0; lastL2 = 0; lastSpdDisp = -1;
      l1El.textContent = 'Vòng 1/' + TOTAL_LAPS;
      l2El.textContent = 'Vòng 1/' + TOTAL_LAPS;
      spdEl.textContent = '0 km/h';
      overlay.classList.add('hidden');
      var tb = container.querySelector('#nk-track-btn'); if (tb) tb.textContent = '🛣️ ' + (trackIdx + 1) + '/' + TRACKS.length;
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'nk_restart', tr: trackIdx });
    }

    function finishRace(w) {
      if (winner) return;
      winner = w;
      DuoArena.SFX.win();
      var title = P.win(mode, w, isGuest ? 2 : 1, w === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>🏆 ' + title + '</h3>' +
        '<p>Hoàn thành chặng đua 3 vòng siêu tốc!</p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="nk-rematch">🏁 Đua lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#nk-rematch').onclick = function () { restart(true); };
    }

    function stepCar(car, accel, brake, left, right, nitroBtn, dt) {
      if (car.finished) { car.spd *= Math.pow(0.2, dt); return; }
      if (car.spinT > 0) {
        car.spinT = Math.max(0, car.spinT - dt);
        car.spd = Math.max(1100, car.spd * (1 - 2.4 * dt));
      } else {
        var boosting = false;
        if (nitroBtn && car.nitro > 8 && car.spd > 1200) {
          boosting = true;
          car.nitro = Math.max(0, car.nitro - 36 * dt);
          car.boostT = Math.max(car.boostT, 0.14);
        } else {
          car.nitro = Math.min(100, car.nitro + 14 * dt);
        }
        var topSpd = car.boostT > 0 ? car.maxSpd * 1.34 : car.maxSpd;
        if (accel) car.spd += (boosting ? 4400 : 2700) * dt;
        else if (brake) car.spd -= 4200 * dt;
        else car.spd -= 1150 * dt;

        if (Math.abs(car.x) > 1.05) {
          car.spd = Math.min(car.spd, car.maxSpd * 0.62);
        }
        car.spd = Math.max(0, Math.min(topSpd, car.spd));
      }
      if (car.boostT > 0) car.boostT = Math.max(0, car.boostT - dt);

      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var seg = segments[segIdx];
      var spdPct = car.spd / car.maxSpd;
      var steerDir = (right ? 1 : 0) - (left ? 1 : 0);
      if (brake && steerDir !== 0 && spdPct > 0.55 && car.spinT <= 0) {
        car.drifting = steerDir;
        car.driftCharge = Math.min(2.0, (car.driftCharge || 0) + dt * 1.45);
        car.spd = Math.max(car.spd, car.maxSpd * 0.72);
      } else {
        if ((car.driftCharge || 0) >= 0.75) {
          var tier2 = car.driftCharge >= 1.55;
          car.boostT = Math.max(car.boostT, tier2 ? 1.35 : 0.75);
          car.nitro = Math.min(100, car.nitro + (tier2 ? 28 : 14));
          car.spd = Math.max(car.spd, car.maxSpd * (tier2 ? 1.30 : 1.18));
          DuoArena.SFX.gem();
        }
        car.driftCharge = 0;
        car.drifting = 0;
      }
      var turnRate = car.drifting ? 2.45 : 1.95;
      car.steer += (steerDir - car.steer) * Math.min(1, dt * 13);
      car.x += steerDir * turnRate * spdPct * dt;
      car.x -= seg.curve * 0.27 * spdPct * spdPct * dt;
      car.x = Math.max(-1.6, Math.min(1.6, car.x));

      if (seg.boost !== null && Math.abs(car.x - seg.boost) < 0.34 && car.boostT < 0.4) {
        car.boostT = 1.2;
        car.nitro = Math.min(100, car.nitro + 24);
        car.spd = Math.max(car.spd, car.maxSpd * 1.24);
        DuoArena.SFX.gem();
      }
      if (seg.hazard !== null && Math.abs(car.x - seg.hazard) < 0.24 && car.spinT <= 0 && car.boostT <= 0) {
        car.spinT = 0.65;
        DuoArena.SFX.hit();
      }

      var dz = car.spd * dt;
      car.z += dz;
      car.totalZ += dz;
      if (car.z >= TRACK_LEN) {
        car.z -= TRACK_LEN;
        car.lap++;
        if (car.lap > TOTAL_LAPS) {
          car.lap = TOTAL_LAPS;
          car.finished = true;
          if (!winner) {
            if (mode === 'online') DuoArena.Net.send({ type: 'nk_win', w: car.id });
            finishRace(car.id);
          }
        } else {
          DuoArena.SFX.portal();
        }
      }
    }

    function stepAI(car, dt) {
      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var nextSeg = segments[(segIdx + 5) % TRACK_SEGS];
      var targetX = 0;
      if (nextSeg.boost !== null) targetX = nextSeg.boost;
      else if (nextSeg.hazard !== null) targetX = nextSeg.hazard > 0 ? -0.55 : 0.55;
      else targetX = -nextSeg.curve * 0.12;
      var l = car.x > targetX + 0.08;
      var r = car.x < targetX - 0.08;
      var pace = aiLevel === 'hard' ? 1.0 : (aiLevel === 'medium' ? 0.90 : 0.78);
      car.maxSpd = 5200 * pace;
      var useN = car.nitro > 68 && Math.abs(nextSeg.curve) < 1.2;
      stepCar(car, true, false, l, r, useN, dt);
    }

    function step(dt) {
      animT += dt;
      if (winner) return;
      if (countdown > 0) {
        var prevC = Math.ceil(countdown);
        countdown = Math.max(0, countdown - dt);
        if (Math.ceil(countdown) !== prevC) DuoArena.SFX.click();
        return;
      }

      if (mode === 'online') {
        // Peer-independent 60fps local physics for BOTH Host and Guest (ZERO input lag!)
        var me = isGuest ? p2 : p1;
        var opp = isGuest ? p1 : p2;
        var u = !!(keys['KeyW'] || keys['ArrowUp']);
        var d = !!(keys['KeyS'] || keys['ArrowDown']);
        var l = !!(keys['KeyA'] || keys['ArrowLeft']);
        var r = !!(keys['KeyD'] || keys['ArrowRight']);
        var n = !!(keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight'] || keys['Enter']);
        stepCar(me, u, d, l, r, n, dt);

        opp.x = DuoArena.smooth(opp.x, opp.tx, dt, 22);
        var predZ = (opp.z + (opp.spd || 0) * dt) % TRACK_LEN;
        var dzOpp = opp.tz - predZ;
        if (dzOpp < -TRACK_LEN * 0.5) dzOpp += TRACK_LEN;
        if (dzOpp > TRACK_LEN * 0.5) dzOpp -= TRACK_LEN;
        opp.z = (predZ + dzOpp * (1 - Math.exp(-16 * dt)) + TRACK_LEN) % TRACK_LEN;
        opp.totalZ = (opp.lap - 1) * TRACK_LEN + opp.z;

        netAccum += dt;
        var nkRate = DuoArena.Net.isP2P() ? 0.032 : 0.05;
        if (netAccum >= nkRate) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'nk_st',
            x: Math.round(me.x * 100),
            z: Math.round(me.z),
            lp: me.lap,
            b: me.boostT > 0 ? 1 : 0,
            s: Math.round(me.spd)
          });
        }
      } else if (mode === 'local') {
        stepCar(p1, !!keys['KeyW'], !!keys['KeyS'], !!keys['KeyA'], !!keys['KeyD'], !!(keys['Space'] || keys['ShiftLeft']), dt);
        stepCar(p2, !!keys['ArrowUp'], !!keys['ArrowDown'], !!keys['ArrowLeft'], !!keys['ArrowRight'], !!(keys['Enter'] || keys['ShiftRight']), dt);
      } else {
        var u1 = !!(keys['KeyW'] || keys['ArrowUp']);
        var d1 = !!(keys['KeyS'] || keys['ArrowDown']);
        var l1 = !!(keys['KeyA'] || keys['ArrowLeft']);
        var r1 = !!(keys['KeyD'] || keys['ArrowRight']);
        var n1 = !!(keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight']);
        stepCar(p1, u1, d1, l1, r1, n1, dt);
        stepAI(p2, dt);
      }

      var myCar = isGuest ? p2 : p1;
      var kmh = Math.round(myCar.spd * 0.052);
      if (kmh !== lastSpdDisp) { lastSpdDisp = kmh; spdEl.textContent = kmh + ' km/h'; }
      if (p1.lap !== lastL1) { lastL1 = p1.lap; l1El.textContent = 'Vòng ' + p1.lap + '/' + TOTAL_LAPS; }
      if (p2.lap !== lastL2) { lastL2 = p2.lap; l2El.textContent = 'Vòng ' + p2.lap + '/' + TOTAL_LAPS; }
    }

    function drawKartSprite(cx, cy, scale, col, accent, steer, boosting, spinning) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      if (spinning) ctx.rotate(animT * 18);
      else ctx.rotate(steer * 0.14);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(0, 14, 46, 12, 0, 0, Math.PI * 2); ctx.fill();

      // Rear wide slick tires
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(-44, -8, 16, 24, 5); ctx.roundRect(28, -8, 16, 24, 5); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(-41, -4, 4, 16); ctx.fillRect(37, -4, 4, 16);

      // Rear wing spoiler
      ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-36, -24, 72, 10, 4); ctx.fill(); ctx.stroke();

      // Aerodynamic kart chassis
      var cg = ctx.createLinearGradient(0, -18, 0, 16);
      cg.addColorStop(0, accent); cg.addColorStop(0.45, col); cg.addColorStop(1, '#1e293b');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-30, 12); ctx.lineTo(-24, -14); ctx.lineTo(24, -14); ctx.lineTo(30, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Driver helmet
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, -24, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0, -24, 12, Math.PI, 0); ctx.fill();

      // Twin exhaust pipes + blazing Nitro flames!
      ctx.fillStyle = '#475569';
      ctx.fillRect(-16, 6, 8, 8); ctx.fillRect(8, 6, 8, 8);
      if (boosting) {
        var fl = 14 + Math.sin(animT * 50) * 8;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(-12, 14 + fl); ctx.lineTo(-8, 14); ctx.fill();
        ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(12, 14 + fl); ctx.lineTo(16, 14); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(-12, 14 + fl * 0.6); ctx.lineTo(-10, 14); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, 14); ctx.lineTo(12, 14 + fl * 0.6); ctx.lineTo(14, 14); ctx.fill();
      }
      ctx.restore();
    }

    function renderViewport(vx, vw, car, rival) {
      ctx.save();
      ctx.beginPath(); ctx.rect(vx, 0, vw, H); ctx.clip();

      var horizonY = H * 0.44;
      var trTheme = TRACKS[trackIdx] || TRACKS[0];
      var sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, trTheme.sky[0]);
      sky.addColorStop(0.55, trTheme.sky[1]);
      sky.addColorStop(0.85, trTheme.sky[2]);
      sky.addColorStop(1, trTheme.sky[3]);
      ctx.fillStyle = sky; ctx.fillRect(vx, 0, vw, horizonY);

      var sunX = vx + vw * 0.5 - car.x * 28;
      var sunG = ctx.createLinearGradient(0, horizonY - 90, 0, horizonY);
      sunG.addColorStop(0, trTheme.sun[0]); sunG.addColorStop(1, trTheme.sun[1]);
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(sunX, horizonY - 12, 62, Math.PI, 0); ctx.fill();

      ctx.fillStyle = trTheme.mtn;
      ctx.beginPath();
      ctx.moveTo(vx, horizonY);
      for (var mx = 0; mx <= vw + 80; mx += 70) {
        var mh = 22 + Math.abs(Math.sin((mx + car.z * 0.015) * 0.02)) * 46;
        ctx.lineTo(vx + mx, horizonY - mh);
      }
      ctx.lineTo(vx + vw, horizonY); ctx.closePath(); ctx.fill();

      // Ground base
      ctx.fillStyle = '#111827';
      ctx.fillRect(vx, horizonY, vw, H - horizonY);

      var baseIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var basePct = (car.z % SEG_LEN) / SEG_LEN;
      var baseY = segments[baseIdx].y;
      var camX = car.x * 950;
      var camY = baseY + CAM_H;

      var dx = 0, xOff = 0;
      var pts = [];
      for (var n = 0; n < DRAW_DIST; n++) {
        var s = segments[(baseIdx + n) % TRACK_SEGS];
        var dz = (n + 1 - basePct) * SEG_LEN;
        if (dz <= 10) dz = 10;
        var scale = CAM_D / (dz / 420);
        var sx = vx + vw * 0.5 + (xOff - camX) * scale * (vw / 640);
        var sy = horizonY + (camY - s.y) * scale * 0.45;
        var rw = 1020 * scale * (vw / 640);
        pts.push({ sx: sx, sy: sy, rw: rw, scale: scale, seg: s });
        dx += s.curve * 16;
        xOff += dx;
      }

      // Draw road segments back-to-front
      var maxY = H;
      for (var k = pts.length - 1; k > 0; k--) {
        var pFar = pts[k], pNear = pts[k - 1];
        if (pNear.sy <= horizonY) continue;
        var y1 = Math.max(horizonY, pFar.sy);
        var y2 = Math.min(maxY, pNear.sy);
        if (y2 <= y1) continue;
        var alt = Math.floor(pFar.seg.idx / 2) % 2 === 0;
        var isStart = pFar.seg.idx < 2;

        // Grass/Neon desert shoulder
        ctx.fillStyle = alt ? '#172038' : '#11182b';
        ctx.fillRect(vx, y1, vw, y2 - y1 + 1);

        // Red/White racing curbs
        ctx.fillStyle = alt ? '#ef4444' : '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw * 1.15, pFar.sy);
        ctx.lineTo(pFar.sx + pFar.rw * 1.15, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw * 1.15, pNear.sy);
        ctx.lineTo(pNear.sx - pNear.rw * 1.15, pNear.sy);
        ctx.closePath(); ctx.fill();

        // Asphalt road
        ctx.fillStyle = isStart ? '#f8fafc' : (alt ? '#334155' : '#293548');
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw, pFar.sy);
        ctx.lineTo(pFar.sx + pFar.rw, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw, pNear.sy);
        ctx.lineTo(pNear.sx - pNear.rw, pNear.sy);
        ctx.closePath(); ctx.fill();

        // Center dashed lane markings
        if (alt && !isStart) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
          ctx.beginPath();
          ctx.moveTo(pFar.sx - pFar.rw * 0.03, pFar.sy);
          ctx.lineTo(pFar.sx + pFar.rw * 0.03, pFar.sy);
          ctx.lineTo(pNear.sx + pNear.rw * 0.03, pNear.sy);
          ctx.lineTo(pNear.sx - pNear.rw * 0.03, pNear.sy);
          ctx.closePath(); ctx.fill();
        }

        // Boost Pad on asphalt!
        if (pFar.seg.boost !== null) {
          var bx1 = pFar.sx + pFar.seg.boost * pFar.rw;
          var bx2 = pNear.sx + pFar.seg.boost * pNear.rw;
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath();
          ctx.moveTo(bx1 - pFar.rw * 0.16, pFar.sy); ctx.lineTo(bx1 + pFar.rw * 0.16, pFar.sy);
          ctx.lineTo(bx2 + pNear.rw * 0.16, pNear.sy); ctx.lineTo(bx2 - pNear.rw * 0.16, pNear.sy);
          ctx.closePath(); ctx.fill();
        }

        // Banana / Oil Hazard!
        if (pFar.seg.hazard !== null) {
          var hx = pFar.sx + pFar.seg.hazard * pFar.rw;
          var hr = Math.max(4, pFar.rw * 0.09);
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(hx, pFar.sy - hr * 0.4, hr, 0, Math.PI * 2); ctx.fill();
        }

        // Roadside Neon Pylons every 6 segments
        if (pFar.seg.idx % 6 === 0) {
          var ph = pFar.rw * 0.52;
          var pw = Math.max(2, pFar.rw * 0.05);
          ctx.fillStyle = pFar.seg.idx % 12 === 0 ? '#38bdf8' : '#ec4899';
          ctx.fillRect(pFar.sx - pFar.rw * 1.32, pFar.sy - ph, pw, ph);
          ctx.fillRect(pFar.sx + pFar.rw * 1.32 - pw, pFar.sy - ph, pw, ph);
        }

        // Check if rival car is at this segment!
        var rIdx = Math.floor(rival.z / SEG_LEN) % TRACK_SEGS;
        if (rIdx === pFar.seg.idx && k > 1) {
          var rx = pFar.sx + rival.x * pFar.rw;
          var rSc = Math.max(0.18, Math.min(1.6, pFar.rw / 155));
          drawKartSprite(rx, pFar.sy - 6 * rSc, rSc, rival.col, rival.accent, rival.steer, rival.boostT > 0, rival.spinT > 0);
        }
      }

      // Draw Player's own Kart in 3D foreground!
      var kartScale = mode === 'local' ? 0.92 : 1.22;
      drawKartSprite(vx + vw * 0.5, H - 72 + Math.sin(animT * 32) * (car.spd > 800 ? 1.8 : 0), kartScale, car.col, car.accent, car.steer, car.boostT > 0, car.spinT > 0);

      // Nitro Gauge & Position HUD inside viewport
      var pos = car.totalZ >= rival.totalZ ? '#1' : '#2';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath(); ctx.roundRect(vx + 14, 14, 148, 52, 12); ctx.fill();
      ctx.strokeStyle = car.col; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = pos === '#1' ? '#fde047' : '#cbd5e1';
      ctx.font = '900 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(pos, vx + 26, 44);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
      ctx.fillText('NITRO', vx + 64, 30);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(vx + 64, 36, 86, 10);
      ctx.fillStyle = car.boostT > 0 ? '#38bdf8' : '#f59e0b';
      ctx.fillRect(vx + 64, 36, 86 * (car.nitro / 100), 10);

      if ((car.driftCharge || 0) > 0.25) {
        var sparkCol = car.driftCharge >= 1.55 ? '#f97316' : (car.driftCharge >= 0.75 ? '#38bdf8' : '#e2e8f0');
        ctx.fillStyle = sparkCol;
        var kx = vx + vw * 0.5, ky = H - 56;
        for (var sp = 0; sp < 5; sp++) {
          var sx = kx + (car.drifting > 0 ? -34 : 34) + (Math.random() - 0.5) * 18;
          var sy = ky + (Math.random() - 0.5) * 12;
          ctx.beginPath(); ctx.arc(sx, sy, 3 + Math.random() * 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (vw >= 420 && minimapPts.length > 0) {
        var mmX = vx + vw - 70, mmY = 58, mmR = 36;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath(); ctx.roundRect(vx + vw - 118, 12, 104, 96, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(226,232,240,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath();
        for (var mi = 0; mi < minimapPts.length; mi += 4) {
          var px = mmX + minimapPts[mi].x * mmR * 1.4;
          var py = mmY + minimapPts[mi].y * mmR * 1.4;
          if (mi === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        var iMe = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
        var iRiv = Math.floor(rival.z / SEG_LEN) % TRACK_SEGS;
        var ptR = minimapPts[iRiv] || { x: 0, y: 0 };
        var ptM = minimapPts[iMe] || { x: 0, y: 0 };
        ctx.fillStyle = rival.col;
        ctx.beginPath(); ctx.arc(mmX + ptR.x * mmR * 1.4, mmY + ptR.y * mmR * 1.4, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = car.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(mmX + ptM.x * mmR * 1.4, mmY + ptM.y * mmR * 1.4, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd5e1'; ctx.font = '700 9px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(trTheme.name, vx + vw - 66, 102);
      }

      ctx.restore();
    }

    function draw() {
      if (mode === 'local') {
        renderViewport(0, W / 2 - 2, p1, p2);
        renderViewport(W / 2 + 2, W / 2 - 2, p2, p1);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(W / 2 - 2, 0, 4, H);
      } else {
        var me = isGuest ? p2 : p1;
        var opp = isGuest ? p1 : p2;
        renderViewport(0, W, me, opp);
      }

      if (countdown > 0 && !winner) {
        var num = Math.ceil(countdown);
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = num === 1 ? '#22c55e' : '#fde047';
        ctx.font = '900 92px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(num), W / 2, H / 2);
      }
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      draw();
    }

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
    }
    function onKeyUp(e) { keys[e.code] = false; }

    container.querySelectorAll('[data-nkk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', n: 'Space' };
      var code = kmap[btn.dataset.nkk];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });

    container.querySelectorAll('[data-nkai]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); aiLevel = b.dataset.nkai;
        container.querySelectorAll('[data-nkai]').forEach(function (x) { x.classList.toggle('active', x === b); });
      };
    });

    var trackBtn = container.querySelector('#nk-track-btn');
    if (trackBtn) {
      trackBtn.onclick = function () {
        trackBtn.blur();
        if (isGuest) { DuoArena.toast('Chủ phòng chọn đường đua.'); return; }
        buildTrack(trackIdx + 1);
        DuoArena.SFX.click();
        DuoArena.toast('🛣️ ' + TRACKS[trackIdx].name);
        restart(true);
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'nk_restart') { if (typeof msg.tr === 'number') buildTrack(msg.tr); restart(false); }
        else if (msg.type === 'nk_win' && !winner) finishRace(msg.w);
        else if (msg.type === 'nk_st') {
          var opp = isGuest ? p1 : p2;
          opp.tx = (msg.x || 0) / 100;
          opp.tz = msg.z || 0;
          opp.lap = msg.lp || 1;
          opp.boostT = msg.b ? 0.2 : 0;
          opp.spd = msg.s || 0;
        }
      });
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', resize);
    resize();
    restart(false);
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
