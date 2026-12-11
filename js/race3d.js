(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     ĐUA XE 3D TURBO / NEON KART 3D (OUTRUN PSEUDO-3D DELUXE · v27.0.0)
     - Crisp 2-Pass OutRun Renderer with True Hill Clipping & Sub-Segment Smoothing
     - High-Contrast 3 Selectable Circuits, Start/Finish Arch, Curve Warning Signs
     - 2-Stage Drift Mini-Turbo, Speed Lines, Rival Distance Tag, Live Minimap
     - Peer-Independent 60fps Online Physics + Unikey/Chat-Safe Keyboard Input
     ========================================================================= */
  DuoArena.createNeonKartGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var W = 1040, H = 600;
    var SEG_LEN = 120;
    var TRACK_SEGS = 280;
    var TRACK_LEN = TRACK_SEGS * SEG_LEN;
    var TOTAL_LAPS = 3;
    var DRAW_DIST = 92;
    var ROAD_W = 1120;
    var CAM_H = 880;
    var CAM_D = 0.86;

    var aiLevel = 'medium';
    var winner = 0, countdown = 2.6, animT = 0, finalLapT = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, touchCleanups = [];
    var skyClouds = [
      { x: 0.12, y: 0.14, s: 1.0, spd: 0.012 },
      { x: 0.48, y: 0.10, s: 0.8, spd: 0.008 },
      { x: 0.82, y: 0.18, s: 1.15, spd: 0.015 }
    ];

    // 3 High-Contrast Arcade 3D Circuits with distinct daylight/sunset/night palettes!
    var TRACKS = [
      {
        name: 'Hoàng Hôn Ven Biển',
        sky: ['#0f4c81', '#2563eb', '#fb923c', '#fde68a'],
        sun: ['#fffbeb', '#f97316'], mtn: '#1e3a5f', mtnHi: '#334155',
        grass: ['#15803d', '#166534'], shoulder: ['#f59e0b', '#fef3c7'],
        road: ['#475569', '#3b485c'], rumble: ['#ef4444', '#ffffff'],
        lane: '#fde047', prop: 'palm',
        gen: function (i) {
          var c = 0;
          if (i > 22 && i < 62) c = 2.2;
          else if (i > 78 && i < 122) c = -2.6;
          else if (i > 142 && i < 186) c = 2.8;
          else if (i > 204 && i < 252) c = -2.2;
          return { curve: c, y: Math.sin(i * 0.055) * 260 + Math.cos(i * 0.028) * 140 };
        }
      },
      {
        name: 'Thành Phố Neon',
        sky: ['#090d1f', '#2e1065', '#9d174d', '#f97316'],
        sun: ['#fef08a', '#f43f5e'], mtn: '#1e1b4b', mtnHi: '#312e81',
        grass: ['#134e4a', '#0f3d3e'], shoulder: ['#06b6d4', '#ec4899'],
        road: ['#334155', '#293548'], rumble: ['#f97316', '#f8fafc'],
        lane: '#38bdf8', prop: 'pylon',
        gen: function (i) {
          var c = 0;
          if (i > 20 && i < 58) c = -2.9;
          else if (i > 74 && i < 118) c = 2.5;
          else if (i > 138 && i < 188) c = -2.7;
          else if (i > 206 && i < 254) c = 3.0;
          return { curve: c, y: Math.sin(i * 0.065) * 320 + Math.cos(i * 0.035) * 160 };
        }
      },
      {
        name: 'Đèo Tuyết Rực Rỡ',
        sky: ['#0c4a6e', '#0284c7', '#7dd3fc', '#e0f2fe'],
        sun: ['#ffffff', '#bae6fd'], mtn: '#475569', mtnHi: '#94a3b8',
        grass: ['#e2e8f0', '#cbd5e1'], shoulder: ['#38bdf8', '#0284c7'],
        road: ['#334155', '#273449'], rumble: ['#0ea5e9', '#ffffff'],
        lane: '#fef08a', prop: 'pine',
        gen: function (i) {
          var c = 0;
          if (i > 18 && i < 60) c = 3.1;
          else if (i > 76 && i < 124) c = -3.1;
          else if (i > 144 && i < 188) c = 2.8;
          else if (i > 204 && i < 258) c = -2.9;
          return { curve: c, y: Math.cos(i * 0.06) * 360 + Math.sin(i * 0.11) * 130 };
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
        var boost = (i > 14 && i % 30 === 15) ? ((i % 2 === 0) ? -0.44 : 0.44) : null;
        var hazard = (i > 22 && i % 44 === 22) ? ((i % 3 === 0) ? 0 : ((i % 2 === 0) ? 0.48 : -0.48)) : null;
        var item = (i > 28 && i % 56 === 28) ? ((i % 2 === 0) ? -0.35 : 0.35) : null;
        segments.push({ idx: i, curve: g.curve, y: g.y, boost: boost, hazard: hazard, item: item, itemCd: 0 });
        ma += g.curve * 0.014;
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
        shieldT: 0, braking: false, bank: 0, itemMsg: '', itemMsgT: 0,
        finished: false, finishT: 0
      };
    }

    var p1 = makeCar(1, '#f97316', '#fde047', -0.42);
    var p2 = makeCar(2, '#38bdf8', '#c084fc', 0.42);

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.65)">🏎️ ' + P.name(mode, 1, 'Cam') + ': <strong id="nk-l1">Vòng 1/3</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.65)">🏎️ ' + P.name(mode, 2, 'Xanh') + ': <strong id="nk-l2">Vòng 1/3</strong></span>' +
            '<span class="pill-stat">⚡ <strong id="nk-spd">0 km/h</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="nk-track-btn">🛣️ 1/3 · ' + TRACKS[0].name + '</button>' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-nkai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-nkai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-nkai="hard">Khó</button>'
              : mode === 'local'
                ? '<span class="status-banner">P1: WASD + Space · P2: Mũi tên + Enter</span>'
                : '<span class="status-banner">W/↑ Ga · S/↓ Drift cua · Space Nitro ⚡</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="nk-wrap">' +
          '<canvas id="nk-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="nk-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-nkk="l">◀ Trái</button>' +
          '<button type="button" class="btn-sm btn-go" data-nkk="u">▲ Ga</button>' +
          '<button type="button" class="btn-sm" data-nkk="d">▼ Phanh / Drift</button>' +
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
    var trackBtn = container.querySelector('#nk-track-btn');
    var lastSpdDisp = -1, lastL1 = 0, lastL2 = 0;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#nk-wrap'), W, H, { hasControls: true, maxScale: 1.38, is3D: true });
    }

    function restart(broadcast) {
      winner = 0; countdown = 2.6;
      p1 = makeCar(1, '#f97316', '#fde047', -0.42);
      p2 = makeCar(2, '#38bdf8', '#c084fc', 0.42);
      lastL1 = 0; lastL2 = 0; lastSpdDisp = -1;
      l1El.textContent = 'Vòng 1/' + TOTAL_LAPS;
      l2El.textContent = 'Vòng 1/' + TOTAL_LAPS;
      spdEl.textContent = '0 km/h';
      if (trackBtn) trackBtn.textContent = '🛣️ ' + (trackIdx + 1) + '/' + TRACKS.length + ' · ' + TRACKS[trackIdx].name;
      overlay.classList.add('hidden');
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'nk_restart', tr: trackIdx });
    }

    function finishRace(w) {
      if (winner) return;
      winner = w;
      DuoArena.SFX.win();
      var title = P.win(mode, w, isGuest ? 2 : 1, w === 1 ? 'Xe Cam' : 'Xe Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3>' +
        '<p>Hoàn thành xuất sắc <strong>' + TOTAL_LAPS + ' vòng</strong> · ' + TRACKS[trackIdx].name + '!</p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="nk-rematch">🏎️ Đua ván mới</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#nk-rematch').onclick = function () { restart(true); };
    }

    function stepCar(car, accel, brake, left, right, nitroBtn, dt) {
      if (car.finished) { car.spd *= Math.pow(0.2, dt); return; }
      if (car.spinT > 0) {
        car.spinT = Math.max(0, car.spinT - dt);
        car.spd = Math.max(1200, car.spd * (1 - 2.2 * dt));
      } else {
        var boosting = false;
        if (nitroBtn && car.nitro > 8 && car.spd > 1100) {
          boosting = true;
          car.nitro = Math.max(0, car.nitro - 34 * dt);
          car.boostT = Math.max(car.boostT, 0.14);
        } else {
          car.nitro = Math.min(100, car.nitro + 15 * dt);
        }
        var topSpd = car.boostT > 0 ? car.maxSpd * 1.34 : car.maxSpd;
        if (accel) car.spd += (boosting ? 4500 : 2850) * dt;
        else if (brake) car.spd -= 3800 * dt;
        else car.spd -= 1100 * dt;

        // Gentle off-road slowdown outside asphalt
        if (Math.abs(car.x) > 1.04) {
          car.spd = Math.min(car.spd, car.maxSpd * 0.68);
        }
        car.spd = Math.max(0, Math.min(topSpd, car.spd));
      }
      if (car.boostT > 0) car.boostT = Math.max(0, car.boostT - dt);
      if (car.shieldT > 0) car.shieldT = Math.max(0, car.shieldT - dt);
      if (car.itemMsgT > 0) car.itemMsgT = Math.max(0, car.itemMsgT - dt);
      car.braking = !!brake && !car.drifting;

      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var seg = segments[segIdx];
      var spdPct = car.spd / car.maxSpd;
      var steerDir = (right ? 1 : 0) - (left ? 1 : 0);

      // 3-Stage Arcade Drift Ultra-Turbo (Blue -> Orange -> Purple ULTRA!)
      if (brake && steerDir !== 0 && spdPct > 0.48 && car.spinT <= 0) {
        car.drifting = steerDir;
        car.driftCharge = Math.min(2.6, (car.driftCharge || 0) + dt * 1.55);
        car.spd = Math.max(car.spd, car.maxSpd * 0.76);
      } else {
        if ((car.driftCharge || 0) >= 0.65) {
          var tier3 = car.driftCharge >= 2.2;
          var tier2 = car.driftCharge >= 1.4;
          car.boostT = Math.max(car.boostT, tier3 ? 1.85 : (tier2 ? 1.35 : 0.8));
          car.nitro = Math.min(100, car.nitro + (tier3 ? 42 : (tier2 ? 28 : 16)));
          car.spd = Math.max(car.spd, car.maxSpd * (tier3 ? 1.40 : (tier2 ? 1.30 : 1.20)));
          if (tier3) { car.itemMsg = '🟣 ULTRA DRIFT TURBO!'; car.itemMsgT = 1.1; DuoArena.SFX.combo(4); }
          DuoArena.SFX.boost();
        }
        car.driftCharge = 0;
        car.drifting = 0;
      }

      var turnRate = car.drifting ? 2.5 : 1.98;
      car.steer += (steerDir - car.steer) * Math.min(1, dt * 13);
      var targetBank = steerDir * 0.22 + (car.drifting ? car.drifting * 0.14 : 0) - seg.curve * 0.025 * spdPct;
      car.bank += (targetBank - car.bank) * Math.min(1, dt * 10);
      car.x += steerDir * turnRate * Math.max(0.35, spdPct) * dt;
      car.x -= seg.curve * 0.25 * spdPct * spdPct * dt;
      car.x = Math.max(-1.45, Math.min(1.45, car.x));

      if (seg.boost !== null && Math.abs(car.x - seg.boost) < 0.34 && car.boostT < 0.45) {
        car.boostT = 1.25;
        car.nitro = Math.min(100, car.nitro + 24);
        car.spd = Math.max(car.spd, car.maxSpd * 1.28);
        DuoArena.SFX.boost();
      }
      if (seg.item !== null && seg.itemCd <= 0 && Math.abs(car.x - seg.item) < 0.30) {
        seg.itemCd = 4.5;
        if (Math.random() < 0.5) {
          car.shieldT = 8.0;
          car.itemMsg = '🛡️ KHIÊN BẢO VỆ (8s)!';
          car.itemMsgT = 1.3;
          DuoArena.SFX.gem();
        } else {
          car.nitro = 100; car.boostT = Math.max(car.boostT, 1.35);
          car.spd = Math.max(car.spd, car.maxSpd * 1.34);
          car.itemMsg = '⚡ FULL NITRO SURGE!';
          car.itemMsgT = 1.3;
          DuoArena.SFX.boost();
        }
      }
      if (seg.hazard !== null && Math.abs(car.x - seg.hazard) < 0.22 && car.spinT <= 0 && car.boostT <= 0) {
        if (car.shieldT > 0) {
          car.shieldT = 0;
          car.itemMsg = '🛡️ Đỡ bẫy thành công!';
          car.itemMsgT = 1.1;
          DuoArena.SFX.bounce();
        } else {
          car.spinT = 0.6;
          DuoArena.SFX.hit();
          DuoArena.Perf.vibrate(20);
        }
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
          if (car.lap === TOTAL_LAPS && (mode === 'local' || car.id === (isGuest ? 2 : 1))) {
            finalLapT = 2.0;
            DuoArena.SFX.combo(3);
          } else {
            DuoArena.SFX.portal();
          }
        }
      }
    }

    function stepAI(car, dt) {
      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var nextSeg = segments[(segIdx + 6) % TRACK_SEGS];
      var targetX = 0;
      if (nextSeg.boost !== null) targetX = nextSeg.boost;
      else if (nextSeg.hazard !== null) targetX = nextSeg.hazard > 0 ? -0.55 : 0.55;
      else targetX = -nextSeg.curve * 0.12;
      var l = car.x > targetX + 0.08;
      var r = car.x < targetX - 0.08;
      var pace = aiLevel === 'hard' ? 1.0 : (aiLevel === 'medium' ? 0.90 : 0.78);
      car.maxSpd = 5300 * pace;
      var useN = car.nitro > 66 && Math.abs(nextSeg.curve) < 1.2;
      stepCar(car, true, false, l, r, useN, dt);
    }

    function step(dt) {
      animT += dt;
      if (finalLapT > 0) finalLapT = Math.max(0, finalLapT - dt);
      for (var ci = 0; ci < skyClouds.length; ci++) {
        skyClouds[ci].x = (skyClouds[ci].x + skyClouds[ci].spd * dt) % 1.25;
      }
      for (var si = 0; si < segments.length; si++) {
        if (segments[si].itemCd > 0) segments[si].itemCd = Math.max(0, segments[si].itemCd - dt);
      }
      if (winner) return;
      if (countdown > 0) {
        var prevC = Math.ceil(countdown);
        countdown = Math.max(0, countdown - dt);
        if (Math.ceil(countdown) !== prevC) { if (Math.ceil(countdown) === 0) DuoArena.SFX.boost(); else DuoArena.SFX.tick(); }
        return;
      }

      if (mode === 'online') {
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

    function drawKartSprite(cx, cy, scale, col, accent, steer, boosting, spinning, tagText, opts) {
      var ko = opts || {};
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      if (spinning) ctx.rotate(animT * 18);
      else ctx.rotate(typeof ko.bank === 'number' ? ko.bank : steer * 0.16);
      if (ko.shield) {
        DuoArena.drawGlow(ctx, 0, -4, '#38bdf8', 56);
        ctx.strokeStyle = 'rgba(125,211,252,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -4, 52, 34, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Ground contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.ellipse(0, 14, 48, 13, 0, 0, Math.PI * 2); ctx.fill();

      // Wide slick rear tires with rim highlights
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(-46, -10, 18, 26, 6); ctx.roundRect(28, -10, 18, 26, 6); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-42, -6, 5, 18); ctx.fillRect(37, -6, 5, 18);

      // Rear spoiler wing with bright outline
      ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-38, -26, 76, 11, 4); ctx.fill(); ctx.stroke();

      // Aerodynamic racing chassis
      var cg = ctx.createLinearGradient(0, -18, 0, 16);
      cg.addColorStop(0, accent); cg.addColorStop(0.45, col); cg.addColorStop(1, '#0f172a');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-32, 12); ctx.lineTo(-24, -15); ctx.lineTo(24, -15); ctx.lineTo(32, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Glowing brake / tail lights (intensify on braking!)
      if (ko.braking) {
        DuoArena.drawGlow(ctx, -20, 4, '#ef4444', 18);
        DuoArena.drawGlow(ctx, 20, 4, '#ef4444', 18);
      }
      ctx.fillStyle = ko.braking ? '#fef08a' : '#ef4444';
      ctx.fillRect(-25, 2, 10, 5); ctx.fillRect(15, 2, 10, 5);

      // Driver helmet + visor
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -25, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0, -25, 12.5, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -27, 14, 4);

      // Twin exhaust pipes + Turbo Nitro flames
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-16, 6, 8, 9); ctx.fillRect(8, 6, 8, 9);
      if (boosting) {
        var fl = 18 + Math.sin(animT * 55) * 9;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-16, 15); ctx.lineTo(-12, 15 + fl); ctx.lineTo(-8, 15); ctx.fill();
        ctx.beginPath(); ctx.moveTo(8, 15); ctx.lineTo(12, 15 + fl); ctx.lineTo(16, 15); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-14, 15); ctx.lineTo(-12, 15 + fl * 0.62); ctx.lineTo(-10, 15); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, 15); ctx.lineTo(12, 15 + fl * 0.62); ctx.lineTo(14, 15); ctx.fill();
      }
      ctx.restore();

      if (tagText) {
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.82)';
        ctx.beginPath(); ctx.roundRect(cx - 34, cy - 42 * scale - 22, 68, 18, 9); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tagText, cx, cy - 42 * scale - 13);
        ctx.restore();
      }
    }

    function drawProp(x, y, rw, propType, side, idx) {
      if (rw < 18) return;
      var h = rw * 0.55;
      if (propType === 'palm') {
        var trunkW = Math.max(3, rw * 0.055);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(x - trunkW * 0.5, y - h, trunkW, h);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(x - h * 0.25, y - h, h * 0.32, h * 0.12, -0.35, 0, Math.PI * 2);
        ctx.ellipse(x + h * 0.25, y - h, h * 0.32, h * 0.12, 0.35, 0, Math.PI * 2);
        ctx.ellipse(x, y - h - h * 0.1, h * 0.28, h * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (propType === 'pine') {
        var w = h * 0.48;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - w * 0.14, y - h * 0.25, w * 0.28, h * 0.25);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w, y - h * 0.2); ctx.lineTo(x + w, y - h * 0.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w * 0.55, y - h * 0.58); ctx.lineTo(x + w * 0.55, y - h * 0.58); ctx.closePath(); ctx.fill();
      } else {
        // Neon city lamp pylon
        var pw = Math.max(3, rw * 0.05);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - pw * 0.5, y - h, pw, h);
        ctx.fillStyle = idx % 12 === 0 ? '#38bdf8' : '#f472b6';
        ctx.fillRect(x - pw * 0.9, y - h, pw * 1.8, Math.max(4, h * 0.18));
      }
    }

    function drawCurveSign(x, y, rw, dir) {
      if (rw < 22) return;
      var sh = rw * 0.36;
      var sw = rw * 0.28;
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 2, y - sh, 4, sh);
      var bx = x - sw * 0.5, by = y - sh * 1.25;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.5, rw * 0.014);
      ctx.beginPath(); ctx.roundRect(bx, by, sw, sh * 0.55, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 ' + Math.max(9, Math.round(sh * 0.38)) + 'px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dir > 0 ? '>>>' : '<<<', x, by + sh * 0.28);
    }

    function renderViewport(vx, vw, car, rival) {
      ctx.save();
      ctx.beginPath(); ctx.rect(vx, 0, vw, H); ctx.clip();

      var horizonY = H * 0.40;
      var trTheme = TRACKS[trackIdx] || TRACKS[0];

      // Vivid Sky Gradient
      var sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, trTheme.sky[0]);
      sky.addColorStop(0.5, trTheme.sky[1]);
      sky.addColorStop(0.84, trTheme.sky[2]);
      sky.addColorStop(1, trTheme.sky[3]);
      ctx.fillStyle = sky; ctx.fillRect(vx, 0, vw, horizonY + 4);

      // Sun / Moon disc with soft halo & drifting parallax clouds
      var sunX = vx + vw * 0.5 - car.x * 32;
      DuoArena.drawGlow(ctx, sunX, horizonY - 12, trTheme.sun[1], 110);
      var sunG = ctx.createLinearGradient(0, horizonY - 86, 0, horizonY);
      sunG.addColorStop(0, trTheme.sun[0]); sunG.addColorStop(1, trTheme.sun[1]);
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(sunX, horizonY - 10, 56, Math.PI, 0); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (var ci = 0; ci < skyClouds.length; ci++) {
        var cl = skyClouds[ci];
        var clX = vx + ((cl.x * vw - car.x * 24) % (vw + 120) + (vw + 120)) % (vw + 120) - 60;
        var clY = horizonY * cl.y + 18;
        ctx.beginPath();
        ctx.ellipse(clX, clY, 40 * cl.s, 12 * cl.s, 0, 0, Math.PI * 2);
        ctx.ellipse(clX + 20 * cl.s, clY - 6 * cl.s, 26 * cl.s, 10 * cl.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Parallax Dual-Layer Mountains
      ctx.fillStyle = trTheme.mtnHi;
      ctx.beginPath(); ctx.moveTo(vx, horizonY);
      for (var mx1 = 0; mx1 <= vw + 90; mx1 += 75) {
        var mh1 = 26 + Math.abs(Math.sin((mx1 + car.z * 0.008) * 0.017)) * 42;
        ctx.lineTo(vx + mx1, horizonY - mh1);
      }
      ctx.lineTo(vx + vw, horizonY); ctx.closePath(); ctx.fill();

      ctx.fillStyle = trTheme.mtn;
      ctx.beginPath(); ctx.moveTo(vx, horizonY);
      for (var mx2 = 0; mx2 <= vw + 70; mx2 += 56) {
        var mh2 = 14 + Math.abs(Math.cos((mx2 + car.z * 0.016) * 0.024)) * 28;
        ctx.lineTo(vx + mx2, horizonY - mh2);
      }
      ctx.lineTo(vx + vw, horizonY); ctx.closePath(); ctx.fill();

      // Ground fallback under horizon
      ctx.fillStyle = trTheme.grass[1];
      ctx.fillRect(vx, horizonY, vw, H - horizonY);

      // Smooth sub-segment interpolated camera (ZERO vertical/horizontal jitter!)
      var baseIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var nextBaseIdx = (baseIdx + 1) % TRACK_SEGS;
      var basePct = (car.z % SEG_LEN) / SEG_LEN;
      var baseSeg = segments[baseIdx];
      var baseY = baseSeg.y + (segments[nextBaseIdx].y - baseSeg.y) * basePct;
      var camX = car.x * ROAD_W;
      var camY = baseY + CAM_H;

      // Project road points Near-to-Far with smooth curve offset
      var xOff = 0;
      var dx = -(baseSeg.curve * basePct) * 14;
      var pts = [];
      var viewScaleX = vw / 640;
      for (var n = 0; n <= DRAW_DIST; n++) {
        var s = segments[(baseIdx + n) % TRACK_SEGS];
        var dz = (n + 1 - basePct) * SEG_LEN;
        if (dz < 45) dz = 45;
        var scale = CAM_D / (dz / 440);
        var sx = vx + vw * 0.5 + (xOff - camX) * scale * viewScaleX;
        var sy = horizonY + (camY - s.y) * scale * 0.42;
        var rw = ROAD_W * scale * viewScaleX;
        pts.push({ sx: sx, sy: sy, rw: rw, scale: scale, seg: s, clipY: H });
        dx += s.curve * 14;
        xOff += dx;
      }

      // PASS 1 (Near-to-Far): True Hill Clipping + Crisp Road Surface Rendering!
      var maxY = H;
      for (var k = 0; k < pts.length - 1; k++) {
        var pNear = pts[k], pFar = pts[k + 1];
        pNear.clipY = maxY;
        pFar.clipY = maxY;
        if (pFar.sy >= maxY) continue; // Occluded behind closer hill!
        var yNear = Math.min(maxY, pNear.sy);
        var yFar = Math.max(horizonY, pFar.sy);
        if (yNear <= yFar) continue;

        var seg = pNear.seg;
        var alt = Math.floor(seg.idx / 2) % 2 === 0;
        var isStart = seg.idx < 2;

        // 1. Vibrant Grass / Sand / Snow ground strip
        ctx.fillStyle = alt ? trTheme.grass[0] : trTheme.grass[1];
        ctx.fillRect(vx, yFar, vw, yNear - yFar + 1.2);

        // 2. Outer safety border / rumble strip (high contrast!)
        ctx.fillStyle = isStart ? '#ffffff' : (alt ? trTheme.rumble[0] : trTheme.rumble[1]);
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw * 1.18, pFar.sy);
        ctx.lineTo(pFar.sx + pFar.rw * 1.18, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw * 1.18, pNear.sy);
        ctx.lineTo(pNear.sx - pNear.rw * 1.18, pNear.sy);
        ctx.closePath(); ctx.fill();

        // 3. Clean High-Contrast Asphalt
        ctx.fillStyle = alt ? trTheme.road[0] : trTheme.road[1];
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw, pFar.sy);
        ctx.lineTo(pFar.sx + pFar.rw, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw, pNear.sy);
        ctx.lineTo(pNear.sx - pNear.rw, pNear.sy);
        ctx.closePath(); ctx.fill();

        // Checkered Start/Finish Line!
        if (isStart) {
          var checks = 8;
          for (var ch = 0; ch < checks; ch++) {
            var f0 = -1 + (2 * ch) / checks;
            var f1 = -1 + (2 * (ch + 1)) / checks;
            ctx.fillStyle = (ch + seg.idx) % 2 === 0 ? '#ffffff' : '#0f172a';
            ctx.beginPath();
            ctx.moveTo(pFar.sx + pFar.rw * f0, pFar.sy);
            ctx.lineTo(pFar.sx + pFar.rw * f1, pFar.sy);
            ctx.lineTo(pNear.sx + pNear.rw * f1, pNear.sy);
            ctx.lineTo(pNear.sx + pNear.rw * f0, pNear.sy);
            ctx.closePath(); ctx.fill();
          }
        } else {
          // Crisp side white guide lines (makes road edges effortless to read!)
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.beginPath();
          ctx.moveTo(pFar.sx - pFar.rw * 0.96, pFar.sy); ctx.lineTo(pFar.sx - pFar.rw * 0.91, pFar.sy);
          ctx.lineTo(pNear.sx - pNear.rw * 0.91, pNear.sy); ctx.lineTo(pNear.sx - pNear.rw * 0.96, pNear.sy);
          ctx.closePath(); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(pFar.sx + pFar.rw * 0.91, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw * 0.96, pFar.sy);
          ctx.lineTo(pNear.sx + pNear.rw * 0.96, pNear.sy); ctx.lineTo(pNear.sx + pNear.rw * 0.91, pNear.sy);
          ctx.closePath(); ctx.fill();

          // Center dashed lane markings
          if (alt) {
            ctx.fillStyle = trTheme.lane;
            ctx.beginPath();
            ctx.moveTo(pFar.sx - pFar.rw * 0.032, pFar.sy);
            ctx.lineTo(pFar.sx + pFar.rw * 0.032, pFar.sy);
            ctx.lineTo(pNear.sx + pNear.rw * 0.032, pNear.sy);
            ctx.lineTo(pNear.sx - pNear.rw * 0.032, pNear.sy);
            ctx.closePath(); ctx.fill();
          }
        }

        // Glowing Boost Pad with animated chevron!
        if (seg.boost !== null) {
          var bxF = pFar.sx + seg.boost * pFar.rw;
          var bxN = pNear.sx + seg.boost * pNear.rw;
          ctx.fillStyle = Math.sin(animT * 14) > 0 ? '#22d3ee' : '#06b6d4';
          ctx.beginPath();
          ctx.moveTo(bxF - pFar.rw * 0.19, pFar.sy); ctx.lineTo(bxF + pFar.rw * 0.19, pFar.sy);
          ctx.lineTo(bxN + pNear.rw * 0.19, pNear.sy); ctx.lineTo(bxN - pNear.rw * 0.19, pNear.sy);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(bxF, pFar.sy);
          ctx.lineTo(bxN + pNear.rw * 0.12, pNear.sy);
          ctx.lineTo(bxN - pNear.rw * 0.12, pNear.sy);
          ctx.closePath(); ctx.fill();
        }

        maxY = yFar;
      }

      // PASS 2 (Far-to-Near): Roadside Scenery, Start Arch, Curve Warning Signs, Hazards & Rival Kart!
      var rIdx = Math.floor(rival.z / SEG_LEN) % TRACK_SEGS;
      for (var j = pts.length - 2; j >= 1; j--) {
        var pt = pts[j];
        if (pt.sy > pt.clipY + 2 || pt.sy <= horizonY) continue;
        var sg = pt.seg;

        // Start/Finish Overhead Gantry Arch
        if (sg.idx === 0 && pt.rw > 25) {
          var ah = pt.rw * 0.72;
          var pw = Math.max(4, pt.rw * 0.08);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(pt.sx - pt.rw * 1.18 - pw, pt.sy - ah, pw, ah);
          ctx.fillRect(pt.sx + pt.rw * 1.18, pt.sy - ah, pw, ah);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(pt.sx - pt.rw * 1.18 - pw, pt.sy - ah, pt.rw * 2.36 + pw * 2, Math.max(8, ah * 0.24));
          ctx.fillStyle = '#fde047';
          ctx.font = '900 ' + Math.max(8, Math.round(ah * 0.16)) + 'px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('CHƠI ĐÊ · START / FINISH', pt.sx, pt.sy - ah + ah * 0.12);
        }

        // Roadside Trees / Neon Pylons
        if (sg.idx % 6 === 0) {
          drawProp(pt.sx - pt.rw * 1.48, pt.sy, pt.rw, trTheme.prop, -1, sg.idx);
          drawProp(pt.sx + pt.rw * 1.48, pt.sy, pt.rw, trTheme.prop, 1, sg.idx);
        }

        // Clear Yellow Curve Chevron Signs on outside of sharp turns!
        if (Math.abs(sg.curve) >= 2.0 && sg.idx % 7 === 0) {
          var signSide = sg.curve > 0 ? -1 : 1; // Outer edge of turn
          drawCurveSign(pt.sx + signSide * pt.rw * 1.28, pt.sy, pt.rw, sg.curve);
        }

        // 3D Trackside Sponsor Billboards
        if (sg.idx > 12 && sg.idx % 36 === 18 && pt.rw > 26) {
          var bSide = (sg.idx % 72 === 18) ? -1 : 1;
          var bbx = pt.sx + bSide * pt.rw * 1.44;
          var bbw = pt.rw * 0.56, bbh = pt.rw * 0.28;
          ctx.fillStyle = '#334155';
          ctx.fillRect(bbx - bbw * 0.35, pt.sy - bbh * 1.25, Math.max(2, pt.rw * 0.03), bbh * 1.25);
          ctx.fillRect(bbx + bbw * 0.32, pt.sy - bbh * 1.25, Math.max(2, pt.rw * 0.03), bbh * 1.25);
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = bSide < 0 ? '#38bdf8' : '#f97316'; ctx.lineWidth = Math.max(1.5, pt.rw * 0.015);
          ctx.beginPath(); ctx.roundRect(bbx - bbw * 0.5, pt.sy - bbh * 1.75, bbw, bbh, 4); ctx.fill(); ctx.stroke();
          if (bbw > 34) {
            ctx.fillStyle = '#fde047'; ctx.font = '900 ' + Math.max(7, Math.round(bbh * 0.42)) + 'px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(bSide < 0 ? 'TURBO 3D' : 'CHƠI ĐÊ', bbx, pt.sy - bbh * 1.25);
          }
        }

        // Floating Golden Mystery Item Box (?)
        if (sg.item !== null && sg.itemCd <= 0 && pt.rw > 22) {
          var ix = pt.sx + sg.item * pt.rw;
          var isz = Math.max(8, pt.rw * 0.14);
          var ibob = Math.sin(animT * 7 + sg.idx) * isz * 0.22;
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.beginPath(); ctx.ellipse(ix, pt.sy + 1, isz * 0.7, isz * 0.25, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, isz * 0.12);
          ctx.beginPath(); ctx.roundRect(ix - isz * 0.55, pt.sy - isz * 1.25 + ibob, isz * 1.1, isz * 1.1, 3); ctx.fill(); ctx.stroke();
          if (isz > 12) {
            ctx.fillStyle = '#78350f'; ctx.font = '900 ' + Math.round(isz * 0.75) + 'px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('?', ix, pt.sy - isz * 0.68 + ibob);
          }
        }

        // High-Contrast Warning Cone / Hazard on road
        if (sg.hazard !== null && pt.rw > 24) {
          var hx = pt.sx + sg.hazard * pt.rw;
          var hr = Math.max(5, pt.rw * 0.105);
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath(); ctx.ellipse(hx, pt.sy + 1, hr * 1.1, hr * 0.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = Math.max(1.5, hr * 0.2);
          ctx.beginPath();
          ctx.moveTo(hx, pt.sy - hr * 1.65);
          ctx.lineTo(hx - hr * 0.95, pt.sy);
          ctx.lineTo(hx + hr * 0.95, pt.sy);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(hx - hr * 0.45, pt.sy - hr * 0.72, hr * 0.9, hr * 0.28);
        }

        // Rival Kart with distance badge!
        if (rIdx === sg.idx) {
          var rx = pt.sx + rival.x * pt.rw;
          var rSc = Math.max(0.22, Math.min(1.55, pt.rw / 155));
          var distM = Math.max(1, Math.round((j * SEG_LEN) / 30));
          drawKartSprite(rx, pt.sy - 6 * rSc, rSc, rival.col, rival.accent, rival.steer, rival.boostT > 0, rival.spinT > 0, 'ĐỐI THỦ ' + distM + 'm');
        }
      }

      // Speed Lines overlay during Turbo Boost!
      if (car.boostT > 0 && !DuoArena.Perf.lowFx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.lineWidth = 2.5;
        for (var sl = 0; sl < 12; sl++) {
          var ang = (sl / 12) * Math.PI * 2 + animT * 2;
          var r0 = Math.min(vw, H) * 0.34;
          var r1 = Math.max(vw, H) * 0.7;
          ctx.beginPath();
          ctx.moveTo(vx + vw * 0.5 + Math.cos(ang) * r0, H * 0.52 + Math.sin(ang) * r0);
          ctx.lineTo(vx + vw * 0.5 + Math.cos(ang) * r1, H * 0.52 + Math.sin(ang) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Asphalt tire skid marks during sharp Drift!
      if (car.drifting && car.spd > 1500) {
        var skX = vx + vw * 0.5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(skX - 38, H - 52); ctx.lineTo(skX - 38 - car.drifting * 18, H - 22);
        ctx.moveTo(skX + 38, H - 52); ctx.lineTo(skX + 38 - car.drifting * 18, H - 22);
        ctx.stroke();
      }

      // Player's own Kart in crisp foreground with dynamic banking & shield!
      var kartScale = mode === 'local' ? 0.94 : 1.24;
      drawKartSprite(
        vx + vw * 0.5,
        H - 72 + Math.sin(animT * 32) * (car.spd > 800 ? 1.8 : 0),
        kartScale, car.col, car.accent, car.steer, car.boostT > 0, car.spinT > 0, null,
        { bank: car.bank, braking: car.braking, shield: car.shieldT > 0 }
      );

      // 3-Stage Drift Mini-Turbo Sparks (Blue -> Orange -> Purple ULTRA!)
      if ((car.driftCharge || 0) > 0.2) {
        var sparkCol = car.driftCharge >= 2.2 ? '#c084fc' : (car.driftCharge >= 1.4 ? '#f97316' : (car.driftCharge >= 0.65 ? '#38bdf8' : '#f8fafc'));
        ctx.fillStyle = sparkCol;
        var kx = vx + vw * 0.5, ky = H - 56;
        for (var sp = 0; sp < 8; sp++) {
          var sxp = kx + (car.drifting > 0 ? -42 : 42) + (Math.random() - 0.5) * 24;
          var syp = ky + (Math.random() - 0.5) * 16;
          ctx.beginPath(); ctx.arc(sxp, syp, 3.2 + Math.random() * 2.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Floating Item / Ultra-Turbo Toast inside Viewport
      if (car.itemMsgT > 0 && car.itemMsg) {
        ctx.save(); ctx.globalAlpha = Math.min(1, car.itemMsgT * 1.5);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath(); ctx.roundRect(vx + vw * 0.5 - 110, H - 156, 220, 30, 15); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '900 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(car.itemMsg, vx + vw * 0.5, H - 141);
        ctx.restore();
      }

      // Sharp Top-Left HUD (Position, Arc RPM Speedometer, Nitro & Lap Progress)
      var pos = car.totalZ >= rival.totalZ ? '#1' : '#2';
      var kmhV = Math.round(car.spd * 0.052);
      var rpmFrac = Math.min(1, car.spd / (car.maxSpd * 1.35));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.beginPath(); ctx.roundRect(vx + 14, 14, 198, 76, 14); ctx.fill();
      ctx.strokeStyle = car.col; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = pos === '#1' ? '#fde047' : '#cbd5e1';
      ctx.font = '900 24px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(pos, vx + 24, 42);
      // Mini Arc RPM Gauge
      var gCx = vx + 42, gCy = 66, gR = 16;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(gCx, gCy, gR, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = rpmFrac > 0.82 ? '#ef4444' : (rpmFrac > 0.55 ? '#f59e0b' : '#38bdf8');
      ctx.beginPath(); ctx.arc(gCx, gCy, gR, Math.PI, Math.PI + Math.PI * rpmFrac); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 14px JetBrains Mono, monospace';
      ctx.fillText(kmhV + ' km/h', vx + 74, 34);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText('NITRO' + (car.shieldT > 0 ? ' · 🛡️' : ''), vx + 74, 48);
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(vx + 74, 52, 124, 9, 4); ctx.fill();
      ctx.fillStyle = car.boostT > 0 ? '#38bdf8' : '#f59e0b';
      ctx.beginPath(); ctx.roundRect(vx + 74, 52, Math.max(4, 124 * (car.nitro / 100)), 9, 4); ctx.fill();
      // Lap progress bar
      var lapFrac = Math.min(1, car.z / TRACK_LEN);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(vx + 74, 68, 124, 5);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(vx + 74, 68, 124 * lapFrac, 5);

      // Upcoming sharp turn warning pill at top-center!
      var aheadSeg = segments[(baseIdx + 14) % TRACK_SEGS];
      if (Math.abs(aheadSeg.curve) >= 2.1 && car.spd > 1500) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.92)';
        ctx.beginPath(); ctx.roundRect(vx + vw * 0.5 - 64, 14, 128, 30, 999); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '900 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(aheadSeg.curve > 0 ? 'CUA PHẢI >>>' : '<<< CUA TRÁI', vx + vw * 0.5, 29);
      }

      // Live Circuit Minimap (Top-Right of viewport)
      if (vw >= 420 && minimapPts.length > 0) {
        var mmX = vx + vw - 70, mmY = 58, mmR = 36;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath(); ctx.roundRect(vx + vw - 122, 12, 108, 98, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(226,232,240,0.55)'; ctx.lineWidth = 3.5;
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
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(trTheme.name, vx + vw - 68, 102);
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
        ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = num === 1 ? '#22c55e' : '#fde047';
        ctx.font = '900 96px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(num), W / 2, H / 2);
      }
      if (finalLapT > 0 && !winner) {
        ctx.save(); ctx.globalAlpha = Math.min(1, finalLapT * 1.4);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.88)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 150, 92, 300, 48, 14); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 24px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🏁 VÒNG CUỐI CÙNG!', W / 2, 116);
        ctx.restore();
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

    var keyCtrl = DuoArena.createKeyInput(keys);

    container.querySelectorAll('[data-nkk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', n: 'Space' };
      var code = kmap[btn.dataset.nkk];
      touchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });

    container.querySelectorAll('[data-nkai]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); aiLevel = b.dataset.nkai;
        container.querySelectorAll('[data-nkai]').forEach(function (x) { x.classList.toggle('active', x === b); });
      };
    });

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

    window.addEventListener('resize', resize);
    resize();
    restart(false);
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        touchCleanups.forEach(function (fn) { fn(); });
        keyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
