(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     ĐUA XE 3D TURBO / NEON KART ARCADE v31 P3
     - Chốt định hướng Kart Racing Arcade: 4 Tay đua (1P+3AI · 2P Local+2AI · 2P Online)
     - 4 Mẫu Xe Kart chỉ số thực (Tốc độ / Tăng tốc / Xử lý / Độ bám) + Tiến trình mở khóa
     - 4 Cung đường đặc trưng (có Đường tắt, Khán đài, Băng trơn, Cầu vồng)
     - 5 Vật phẩm tấn công/phòng thủ (Turbo, Khiên, Bẫy dầu, Tên lửa truy đuổi, Sét)
     - 3 Chế độ: Đua Nhanh · Grand Prix 4 Chặng · Time Trial (Ghost + Best Lap)
     - Rocket Start · Drift 3 cấp Ultra-Turbo · Camera động · Tiếng động cơ theo tốc độ
     ========================================================================= */
  DuoArena.createNeonKartGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var atlas = new Image(), routes = new Image();
    atlas.src = 'assets/karts.webp';
    routes.src = 'assets/routes.webp';
    var W = 1040, H = 600;
    var SEG_LEN = 120;
    var TRACK_SEGS = 280;
    var TRACK_LEN = TRACK_SEGS * SEG_LEN;
    var TOTAL_LAPS = 3;
    var DRAW_DIST = 92;
    var roadProjection = Array.from({ length: DRAW_DIST + 1 }, function () { return {}; });
    var ROAD_W = 1120;
    var CAM_H = 880;
    var CAM_D = 0.86;

    var KARTS = [
      { id: 'blaze', name: 'Blaze Striker', col: '#f97316', accent: '#fde047', driver: 'Tay đua Đỏ',  spd: 5300, accel: 2950, turn: 2.02, grip: 0.90, stats: [85, 86, 85, 86], unlock: null },
      { id: 'volt',  name: 'Volt Drift',    col: '#38bdf8', accent: '#c084fc', driver: 'Bậc thầy Cua',spd: 5150, accel: 3150, turn: 2.28, grip: 0.97, stats: [80, 90, 96, 95], unlock: null },
      { id: 'titan', name: 'Titan Nitro',   col: '#ef4444', accent: '#fef08a', driver: 'Vua Tốc Độ',  spd: 5620, accel: 2800, turn: 1.88, grip: 0.85, stats: [97, 82, 78, 82], unlock: 'Thắng 1 chặng bất kỳ' },
      { id: 'apex',  name: 'Cyber Apex',    col: '#22c55e', accent: '#a855f7', driver: 'Huyền Thoại', spd: 5560, accel: 3250, turn: 2.18, grip: 0.95, stats: [95, 95, 93, 94], unlock: 'Vô địch Grand Prix' }
    ];

    var itemPaths = {
      turbo:new Path2D('M-14 11L-6 -12H2L-6 11ZM-2 11L6 -12H14L6 11Z'),
      shield:new Path2D('M0 -15L13 -10Q13 9 0 15Q-13 9 -13 -10Z'),
      oil:new Path2D('M0 -15Q22 12 0 14Q-22 12 0 -15Z'),
      missile:new Path2D('M0 -15Q7 -11 7 0L13 11L3 7L0 15L-3 7L-13 11L-7 0Q-7 -11 0 -15Z'),
      bolt:new Path2D('M2 -15L-12 3H-3L-6 15L12 -3H3L8 -15Z')
    };
    var ITEMS_META = {
      turbo:   { icon: '⚡', name: 'Nấm Turbo',     col: '#facc15' },
      shield:  { icon: '🛡️', name: 'Khiên 8s',      col: '#38bdf8' },
      oil:     { icon: '🍌', name: 'Thả Bẫy Dầu',   col: '#f59e0b' },
      missile: { icon: '🚀', name: 'Tên Lửa Đuổi',  col: '#ef4444' },
      bolt:    { icon: '⛈️', name: 'Sét Làm Chậm',  col: '#a855f7' }
    };

    var TRACKS = [
      {
        id: 'beach', name: 'Hoàng Hôn Ven Biển', gripMult: 1.0,
        sky: ['#0f4c81', '#2563eb', '#fb923c', '#fde68a'],
        sun: ['#fffbeb', '#f97316'], mtn: '#1e3a5f', mtnHi: '#334155',
        grass: ['#15803d', '#166534'], shoulder: ['#f59e0b', '#fef3c7'],
        road: ['#475569', '#3b485c'], rumble: ['#ef4444', '#ffffff'],
        lane: '#fde047', prop: 'palm', rainbow: false,
        shortcuts: [[32, 52, 1.15], [150, 172, 1.15]],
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
        id: 'neon', name: 'Thành Phố Neon', gripMult: 1.0,
        sky: ['#090d1f', '#2e1065', '#9d174d', '#f97316'],
        sun: ['#fef08a', '#f43f5e'], mtn: '#1e1b4b', mtnHi: '#312e81',
        grass: ['#134e4a', '#0f3d3e'], shoulder: ['#06b6d4', '#ec4899'],
        road: ['#334155', '#293548'], rumble: ['#f97316', '#f8fafc'],
        lane: '#38bdf8', prop: 'pylon', rainbow: false,
        shortcuts: [[82, 108, -1.15]],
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
        id: 'snow', name: 'Đèo Tuyết Rực Rỡ', gripMult: 0.78,
        sky: ['#0c4a6e', '#0284c7', '#7dd3fc', '#e0f2fe'],
        sun: ['#ffffff', '#bae6fd'], mtn: '#475569', mtnHi: '#94a3b8',
        grass: ['#e2e8f0', '#cbd5e1'], shoulder: ['#38bdf8', '#0284c7'],
        road: ['#334155', '#273449'], rumble: ['#0ea5e9', '#ffffff'],
        lane: '#fef08a', prop: 'pine', rainbow: false,
        shortcuts: [[24, 52, 1.12]],
        gen: function (i) {
          var c = 0;
          if (i > 18 && i < 60) c = 3.1;
          else if (i > 76 && i < 124) c = -3.1;
          else if (i > 144 && i < 188) c = 2.8;
          else if (i > 204 && i < 258) c = -2.9;
          return { curve: c, y: Math.cos(i * 0.06) * 360 + Math.sin(i * 0.11) * 130 };
        }
      },
      {
        id: 'rainbow', name: 'Đại Lộ Cầu Vồng', gripMult: 0.94,
        sky: ['#050816', '#1e1b4b', '#4c1d95', '#7e22ce'],
        sun: ['#fef08a', '#ec4899'], mtn: '#1e1b4b', mtnHi: '#4c1d95',
        grass: ['#090d1f', '#0f172a'], shoulder: ['#facc15', '#38bdf8'],
        road: ['#334155', '#1e293b'], rumble: ['#facc15', '#ec4899'],
        lane: '#ffffff', prop: 'star', rainbow: true,
        shortcuts: [[40, 66, -1.15], [160, 188, 1.15]],
        gen: function (i) {
          var c = 0;
          if (i > 24 && i < 72) c = -3.0;
          else if (i > 86 && i < 136) c = 3.2;
          else if (i > 152 && i < 200) c = -2.8;
          else if (i > 214 && i < 262) c = 3.0;
          return { curve: c, y: Math.sin(i * 0.075) * 380 + Math.cos(i * 0.032) * 180 };
        }
      }
    ];

    var extended = true;
    function distanceFactor() { return extended && raceType !== 'quick' ? .4 : 1; }
    function trialKey() { return (extended ? 'tt_long_' : 'tt_') + TRACKS[trackIdx].id; }
    var raceType = 'quick'; // 'quick' | 'gp' | 'timetrial'
    var selectedKartIdx = 0;
    var trackIdx = 0;
    var aiLevel = 'medium';
    var gpStandings = [0, 0, 0, 0];
    var gpStage = 0;
    var inSetup = mode !== 'online';
    var winner = 0, countdown = 3.0, animT = 0, raceClock = 0, finalLapT = 0, shakeMag = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, touchCleanups = [];
    var segments = [], minimapPts = [], cars = [], oilTraps = [], missiles = [];
    var skyClouds = [
      { x: 0.12, y: 0.14, s: 1.0, spd: 0.012 },
      { x: 0.48, y: 0.10, s: 0.8, spd: 0.008 },
      { x: 0.82, y: 0.18, s: 1.15, spd: 0.015 }
    ];

    // Subtle procedural kart engine audio (respects mute/pause/destroy cleanly)
    var engOsc = null, engGain = null;
    function updateEngineSound(spdRatio) {
      if (destroyed || inSetup || winner || (DuoArena.SFX && DuoArena.SFX.isMuted()) || (DuoArena.Pause && DuoArena.Pause.isPaused()) || document.hidden) {
        if (engOsc) stopEngineSound();
        return;
      }
      var ctxA = DuoArena.getAudioContext ? DuoArena.getAudioContext() : null;
      if (!ctxA || ctxA.state !== 'running') return;
      try {
        if (!engOsc) {
          engOsc = ctxA.createOscillator();
          var flt = ctxA.createBiquadFilter();
          engGain = ctxA.createGain();
          engOsc.type = 'sawtooth';
          flt.type = 'lowpass'; flt.frequency.value = 340;
          engGain.gain.value = 0;
          engOsc.connect(flt); flt.connect(engGain); engGain.connect(DuoArena.getAudioMasterBus());
          engOsc.start();
        }
        var vol = 0.05 * (0.35 + spdRatio * 0.65);
        engOsc.frequency.setTargetAtTime(48 + spdRatio * 80 + 28 * ((spdRatio * 4) % 1), ctxA.currentTime, 0.05);
        engGain.gain.setTargetAtTime(vol, ctxA.currentTime, 0.05);
      } catch (e) {}
    }
    function stopEngineSound() {
      if (!engOsc) return;
      var osc = engOsc, gain = engGain;
      engOsc = engGain = null;
      var now = osc.context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, .006);
      osc.onended = function () { osc.disconnect(); gain.disconnect(); };
      osc.stop(now + .035);
    }

    function isKartUnlocked(idx) {
      if (!KARTS[idx].unlock) return true;
      return DuoArena.Progress ? DuoArena.Progress.isUnlocked('neonkart', 'karts', KARTS[idx].id) : false;
    }

    function buildTrack(idx) {
      trackIdx = ((idx || 0) % TRACKS.length + TRACKS.length) % TRACKS.length;
      var tr = TRACKS[trackIdx];
      segments = []; minimapPts = [];
      var mx = 0, my = 0, ma = 0;
      for (var i = 0; i < TRACK_SEGS; i++) {
        var g = tr.gen(i);
        var boost = (i > 12 && i % (tr.rainbow ? 22 : 30) === 15) ? ((i % 2 === 0) ? -0.44 : 0.44) : null;
        var hazard = (i > 22 && i % 46 === 22) ? ((i % 3 === 0) ? 0 : ((i % 2 === 0) ? 0.48 : -0.48)) : null;
        var item = (i > 24 && i % 48 === 24) ? ((i % 2 === 0) ? -0.35 : 0.35) : null;
        var scSide = null;
        if (tr.shortcuts) {
          for (var sc = 0; sc < tr.shortcuts.length; sc++) {
            if (i >= tr.shortcuts[sc][0] && i <= tr.shortcuts[sc][1]) { scSide = tr.shortcuts[sc][2]; break; }
          }
        }
        segments.push({ idx: i, curve: g.curve, y: g.y, boost: boost, hazard: hazard, item: item, itemCd: 0, shortcut: scSide });
        ma += g.curve * 0.014; mx += Math.cos(ma); my += Math.sin(ma);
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

    function makeCar(id, kartDef, laneX, startZ, isBot, label) {
      return {
        id: id, label: label, kartId: kartDef.id, col: kartDef.col, accent: kartDef.accent,
        x: laneX, z: startZ, tx: laneX, tz: startZ,
        spd: 0, maxSpd: kartDef.spd, accel: kartDef.accel, turnRate: kartDef.turn, grip: kartDef.grip,
        steer: 0, wheelSpin: 0, lap: 1, totalZ: startZ, lapStartT: 0, bestLapT: 9999,
        nitro: 100, boostT: 0, spinT: 0, slowT: 0, driftCharge: 0, drifting: 0,
        shieldT: 0, heldItem: null, braking: false, bank: 0, itemMsg: '', itemMsgT: 0,
        isBot: !!isBot, isGhost: false, prevRank: id, finishRank: 0,
        finished: false, finishT: 0
      };
    }

    // Sample at 10 Hz; interpolate in unwrapped track distance across lap boundaries.
    var replay = null, trace = [], nextSample = 0;
    function replayKey() { return 'duoarena_kart_best_' + trialKey(); }
    function buildCars() {
      trace = []; replay = null; nextSample = 0;
      cars = [];
      var k1 = KARTS[selectedKartIdx] || KARTS[0];
      if (mode === 'online') {
        cars.push(makeCar(1, k1, -0.42, 0, false, P.name(mode, 1, 'Cam')));
        cars.push(makeCar(2, KARTS[1], 0.42, 0, false, P.name(mode, 2, 'Xanh')));
        return;
      }
      if (raceType === 'timetrial') {
        cars.push(makeCar(1, k1, 0, 0, false, 'Bạn'));
        // Add transparent Ghost racer targeting saved Best Time or 72s par!
        var gRec = DuoArena.Progress ? DuoArena.Progress.getGame('neonkart') : null;
        var stBest = gRec && gRec.stages && gRec.stages[trialKey()] && gRec.stages[trialKey()].bestTime;
        try {
          var saved = JSON.parse(localStorage.getItem(replayKey()));
          if (saved && stBest && Math.abs(saved.time - stBest) < 0.051 &&
              Array.isArray(saved.path) && saved.path.length >= 4 && saved.path.length % 2 === 0 &&
              saved.path.every(Number.isFinite)) replay = saved;
        } catch (ignore) {}
        var ghostTargetSec = replay ? replay.time : stBest || TRACK_LEN * TOTAL_LAPS / (4100 * distanceFactor());
        var ghostSpd = (TRACK_LEN * TOTAL_LAPS) / ghostTargetSec;
        var gh = makeCar(2, KARTS[3], 0.25, 0, true, (replay ? 'Kỷ lục ' : 'Mốc ') + ghostTargetSec.toFixed(1) + 's');
        gh.isGhost = true; gh.maxSpd = ghostSpd;
        cars.push(gh);
        return;
      }
      // 4-Racer Arcade Kart Grid!
      var p1c = makeCar(1, k1, -0.52, 0, false, mode === 'local' ? 'P1' : 'Bạn');
      cars.push(p1c);
      var usedKarts = [selectedKartIdx];
      for (var i = 1; i < 4; i++) {
        var ki = 0;
        for (var c = 0; c < KARTS.length; c++) { if (usedKarts.indexOf(c) === -1) { ki = c; break; } }
        usedKarts.push(ki);
        var isHumanP2 = (mode === 'local' && i === 1);
        var lane = [-0.52, 0.52, -0.22, 0.22][i];
        var lbl = isHumanP2 ? 'P2' : ('AI ' + KARTS[ki].name.split(' ')[0]);
        cars.push(makeCar(i + 1, KARTS[ki], lane, (i >= 2 ? 120 : 0), !isHumanP2, lbl));
      }
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.65)">🏁 <strong id="nk-pos">#1/4</strong> · <strong id="nk-l1">Vòng 1/3</strong></span>' +
            '<span class="pill-stat">⚡ <strong id="nk-spd">0 km/h</strong> · ⏱ <strong id="nk-time">00:00.0</strong></span>' +
            '<span class="pill-stat" id="nk-item-pill">🎁 <strong id="nk-item">Trống</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode !== 'online' ? '<button type="button" class="btn-sm active" id="nk-setup-btn">Chọn xe</button>' : '') +
            '<button type="button" class="btn-sm" id="nk-track-btn">🛣️ 1/4 · ' + TRACKS[0].name + '</button>' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-nkai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-nkai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-nkai="hard">Khó</button>'
              : mode === 'local'
                ? '<span class="status-banner">P1: WASD+Space(Nitro)+E(Đồ) · P2: Mũi tên+Enter+/(Đồ)</span>'
                : '<span class="status-banner">W/↑ Ga · S/↓ Drift · Space Nitro · E Dùng Vật Phẩm</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="nk-wrap">' +
          '<canvas id="nk-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="nk-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:7px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-nkk="l">◀︎ Trái</button>' +
          '<button type="button" class="btn-sm btn-go" data-nkk="u">▲ Ga</button>' +
          '<button type="button" class="btn-sm" data-nkk="d">▼ Drift</button>' +
          '<button type="button" class="btn-sm" data-nkk="r">▶︎ Phải</button>' +
          '<button type="button" class="btn-sm active" data-nkk="n">Nitro<span> (Space)</span></button>' +
          '<button type="button" class="btn-sm" id="nk-btn-item">Vật phẩm<span> (E)</span></button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#nk-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#nk-overlay');
    var posEl = container.querySelector('#nk-pos');
    var l1El = container.querySelector('#nk-l1');
    var spdEl = container.querySelector('#nk-spd');
    var timeEl = container.querySelector('#nk-time');
    var itemEl = container.querySelector('#nk-item');
    var trackBtn = container.querySelector('#nk-track-btn');
    var setupBtn = container.querySelector('#nk-setup-btn');
    var itemBtn = container.querySelector('#nk-btn-item');
    var lastSpdDisp = -1, lastLapDisp = '', lastPosDisp = '', lastItemDisp = '';

    function resize() {
      if (inSetup) return;
      var wrap = canvas.parentNode;
      DuoArena.fitCanvas(canvas, ctx, wrap, W, H, {
        maxScale: 1.38, is3D: true, fitControls: true
      });
      if (DuoArena.Pause.isPaused()) draw();
    }

    function showSetupOverlay() {
      if (mode === 'online') return;
      inSetup = true;
      canvas.parentNode.classList.add('garage');
      stopEngineSound();
      var html = '<div class="overlay-panel kart-options">' +
        '<h3>ĐUA XE 3D <em>TURBO</em></h3>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
          '<button type="button" class="btn-sm' + (raceType === 'quick' ? ' btn-go' : '') + '" data-nkrt="quick">Đua nhanh</button>' +
          '<button type="button" class="btn-sm' + (raceType === 'gp' ? ' btn-go' : '') + '" data-nkrt="gp">Grand Prix</button>' +
          '<button type="button" class="btn-sm' + (raceType === 'timetrial' ? ' btn-go' : '') + '" data-nkrt="timetrial">Time Trial</button>' +
        '</div>' +
        (raceType === 'quick' ? '' :
          '<div class="distance-picker">Cự ly <button class="btn-sm" data-long="0" aria-pressed="' + !extended + '">Gốc</button>' +
          '<button class="btn-sm" data-long="1" aria-pressed="' + extended + '">Dài × 2,5</button></div>') +
        '<div style="font-size:12px;font-weight:800;color:#7dd3fc;margin-bottom:6px">CHỌN XE</div>' +
        '<div class="kart-list">';
      KARTS.forEach(function (k, idx) {
        var unlocked = isKartUnlocked(idx);
        var act = idx === selectedKartIdx;
        html += '<button type="button" class="fw-lv-btn' + (act ? ' active' : '') + '" data-nkcar="' + idx + '"' + (unlocked ? '' : ' disabled') + ' style="align-items:flex-start;text-align:left;padding:9px;border-color:' + (act ? k.col : '') + ';opacity:' + (unlocked ? '1' : '0.55') + '">' +
          '<span class="kart-preview" aria-hidden="true"></span><strong style="color:' + k.col + '">' + (unlocked ? '' : '🔒 ') + k.name + '</strong>' +
          '<span style="font-size:10.5px;color:#e2e8f0">' + (unlocked ? ('Tốc ' + k.stats[0] + ' · Tăng ' + k.stats[1] + ' · Cua ' + k.stats[2] + ' · Bám ' + k.stats[3]) : ('Mở khóa: ' + k.unlock)) + '</span>' +
        '</button>';
      });
      html += '</div>';
      if (raceType !== 'gp') {
        html += '<div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px">ĐƯỜNG ĐUA</div>' +
          '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:14px">';
        TRACKS.forEach(function (tr, idx) {
          html += '<button type="button" class="fw-lv-btn' + (idx === trackIdx ? ' active' : '') + '" data-nktr="' + idx + '">' +
            '<strong>' + (idx + 1) + '. ' + tr.name + '</strong>' +
            '<span>' + (tr.gripMult < 0.9 ? '❄️ Mặt đường băng trơn' : (tr.rainbow ? '🌈 Cao tốc vũ trụ' : '🛣️ Có làn đường tắt')) + '</span></button>';
        });
        html += '</div>';
      }
      html += '<div class="overlay-actions">' +
        '<button type="button" class="btn-primary" id="nk-go-race">Xuất phát  →</button>' +
        '</div></div>';
      overlay.innerHTML = html;
      overlay.classList.remove('hidden');

      overlay.querySelectorAll('[data-long]').forEach(function (b) {
        b.onclick = function () { extended = b.dataset.long === '1'; DuoArena.SFX.click(); showSetupOverlay(); };
      });
      overlay.querySelectorAll('[data-nkrt]').forEach(function (b) {
        b.onclick = function () { raceType = b.dataset.nkrt; DuoArena.SFX.click(); showSetupOverlay(); };
      });
      overlay.querySelectorAll('[data-nkcar]').forEach(function (b) {
        b.onclick = function () { selectedKartIdx = Number(b.dataset.nkcar); DuoArena.SFX.click(); showSetupOverlay(); };
      });
      overlay.querySelectorAll('[data-nktr]').forEach(function (b) {
        b.onclick = function () { buildTrack(Number(b.dataset.nktr)); DuoArena.SFX.click(); showSetupOverlay(); };
      });
      overlay.querySelector('#nk-go-race').onclick = function () {
        inSetup = false;
        if (raceType === 'gp') { gpStage = 0; gpStandings = [0, 0, 0, 0]; buildTrack(0); }
        DuoArena.SFX.click();
        restart(true);
      };
    }

    var heatId = 0, lastFinishRequest = 0;
    function restart(broadcast) {
      if (broadcast && isGuest) {
        DuoArena.Net.send({type:'nk_again', heat:heatId, force:1});
        return;
      }
      if (broadcast && mode === 'online') heatId++;
      stopEngineSound();
      lastFinishRequest = netAccum = lastT = 0;
      winner = 0; countdown = 3.0; raceClock = 0; finalLapT = 0; shakeMag = 0;
      oilTraps = []; missiles = [];
      segments.forEach(function (seg) { seg.itemCd = 0; });
      buildCars();
      lastLapDisp = ''; lastSpdDisp = -1; lastPosDisp = ''; lastItemDisp = '';
      lastClockTick = 0;
      timeEl.textContent = '00:00.0';
      if (trackBtn) trackBtn.textContent = '🛣️ ' + (trackIdx + 1) + '/' + TRACKS.length + ' · ' + TRACKS[trackIdx].name;
      if (!inSetup) {
        overlay.classList.add('hidden');
        canvas.parentNode.classList.remove('garage');
        resize();
        window.scrollTo(0, 0);
      }
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'nk_restart', tr: trackIdx, heat: heatId, force: 1 });
    }

    function getRankOf(car) {
      var rk = 1;
      for (var i = 0; i < cars.length; i++) {
        if (cars[i] === car || cars[i].isGhost) continue;
        if (cars[i].totalZ > car.totalZ) rk++;
      }
      return rk;
    }

    function useItem(car) {
      if (!car || !car.heldItem || car.finished || countdown > 0) return;
      var it = car.heldItem;
      car.heldItem = null;
      if (it === 'turbo') {
        car.boostT = Math.max(car.boostT, 1.65);
        car.nitro = Math.min(100, car.nitro + 35);
        car.spd = Math.max(car.spd, car.maxSpd * 1.38);
        car.itemMsg = '⚡ NẤM TURBO SIÊU TỐC!'; car.itemMsgT = 1.2;
        DuoArena.SFX.boost();
      } else if (it === 'shield') {
        car.shieldT = 8.0;
        car.itemMsg = '🛡️ KHIÊN NĂNG LƯỢNG (8s)!'; car.itemMsgT = 1.2;
        DuoArena.SFX.gem();
      } else if (it === 'oil') {
        var dropZ = (car.z - SEG_LEN * 2.5 + TRACK_LEN) % TRACK_LEN;
        oilTraps.push({ x: car.x, z: dropZ, owner: car.id, ttl: 14 });
        car.itemMsg = '🍌 ĐÃ THẢ BẪY DẦU PHÍA SAU!'; car.itemMsgT = 1.1;
        DuoArena.SFX.splash();
        if (mode === 'online') DuoArena.Net.send({ type: 'nk_item', heat: heatId, it: 'oil', x: Math.round(car.x * 100), z: Math.round(dropZ), force: 1 });
      } else if (it === 'missile') {
        var target = null, bestDz = 1e9;
        for (var i = 0; i < cars.length; i++) {
          var o = cars[i];
          if (o === car || o.isGhost || o.finished) continue;
          var dz = o.totalZ - car.totalZ;
          if (dz > 50 && dz < bestDz) { bestDz = dz; target = o; }
        }
        var mStartZ = (car.z + 180) % TRACK_LEN;
        missiles.push({ owner: car.id, target: target, x: car.x, z: mStartZ, totalZ: car.totalZ + 180, spd: car.maxSpd * 1.58, life: 4.5 });
        car.itemMsg = '🚀 PHÓNG TÊN LỬA TRUY ĐUỔI!'; car.itemMsgT = 1.2;
        DuoArena.SFX.shoot();
        if (mode === 'online') DuoArena.Net.send({ type: 'nk_item', heat: heatId, it: 'missile', x: Math.round(car.x * 100), z: Math.round(mStartZ), tz: Math.round(car.totalZ + 180), force: 1 });
      } else if (it === 'bolt') {
        var hitAny = false;
        for (var j = 0; j < cars.length; j++) {
          var op = cars[j];
          if (op === car || op.isGhost || op.finished) continue;
          if (op.totalZ >= car.totalZ - 200) {
            if (op.shieldT > 0) { op.shieldT = 0; }
            else { op.slowT = 2.6; op.spd *= 0.58; hitAny = true; }
          }
        }
        shakeMag = Math.max(shakeMag, 9);
        car.itemMsg = hitAny ? '⛈️ SÉT ĐÁNH CHẬM ĐỐI THỦ!' : '⛈️ SÉT GIẬT ĐƯỜNG ĐUA!'; car.itemMsgT = 1.3;
        DuoArena.SFX.explode();
        if (mode === 'online') DuoArena.Net.send({ type: 'nk_item', heat: heatId, it: 'bolt', force: 1 });
      }
    }

    function announceResult(id) {
      DuoArena.Net.send({type:'nk_win', heat:heatId, w:id, force:1});
    }
    function requestFinish() {
      lastFinishRequest = performance.now();
      DuoArena.Net.send({type:'nk_finish', heat:heatId, force:1});
    }
    function finishRace(winningCarId) {
      if (winner) return;
      winner = winningCarId; countdown = 0;
      stopEngineSound();
      var me = isGuest ? cars[1] : cars[0];
      if (mode === 'online') {
        cars[winningCarId - 1].totalZ = TRACK_LEN * TOTAL_LAPS + 1;
        if (winningCarId !== me.id) me.totalZ = Math.min(me.totalZ, TRACK_LEN * TOTAL_LAPS);
      }
      if (mode === 'online' && winningCarId !== me.id) DuoArena.SFX.die();
      else DuoArena.SFX.win();
      var sorted = cars.filter(function (c) { return !c.isGhost; }).sort(function (a, b) { return b.totalZ - a.totalZ; });
      var myRank = sorted.indexOf(me) + 1;
      var gpPts = [10, 6, 4, 2];

      if (raceType === 'timetrial') {
        var prevBest = null;
        if (DuoArena.Progress) {
          var g = DuoArena.Progress.getGame('neonkart');
          var st = g && g.stages && g.stages[trialKey()];
          prevBest = st ? st.bestTime : null;
          var ttStars = raceClock <= 62 ? 3 : (raceClock <= 74 ? 2 : 1);
          DuoArena.Progress.saveStage('neonkart', trialKey(), { cleared: true, stars: ttStars, bestTime: raceClock });
          if (ttStars >= 3) DuoArena.Progress.unlock('neonkart', 'karts', 'titan');
        }
        if (replay) prevBest = replay.time;
        var isNewRec = prevBest === null || raceClock < prevBest;
        if (isNewRec && trace.length && trace.length < 12000) {
          trace.push(Math.round(me.x * 1000), TRACK_LEN * TOTAL_LAPS);
          try { localStorage.setItem(replayKey(), JSON.stringify({time:raceClock, path:trace})); } catch (ignore) {}
        }
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: raceClock <= 62 ? 3 : (raceClock <= 74 ? 2 : 1),
          title: isNewRec ? '🏆 KỶ LỤC TIME TRIAL MỚI!' : '⏱ HOÀN THÀNH TIME TRIAL!',
          subtitle: TRACKS[trackIdx].name + ' · 3 vòng đua tốc độ',
          stats: [
            { label: 'Tổng thời gian', value: raceClock.toFixed(2) + 's' },
            { label: 'Vòng nhanh nhất', value: (me.bestLapT < 900 ? me.bestLapT.toFixed(2) + 's' : '—') },
            { label: 'Kỷ lục cũ', value: prevBest ? (prevBest.toFixed(2) + 's') : 'Mới' }
          ],
          actions: [
            { id: 'nk-rematch', label: '🔄 Chạy lại phá kỷ lục', cls: 'btn-primary' },
            { id: 'nk-back-setup', label: '🏎️ Chọn xe / đường đua', cls: 'btn-secondary' }
          ]
        });
      } else if (raceType === 'gp') {
        sorted.forEach(function (c, i) { gpStandings[c.id - 1] = (gpStandings[c.id - 1] || 0) + (gpPts[i] || 1); });
        var isFinalGp = gpStage >= TRACKS.length - 1;
        var myTotalPts = gpStandings[0] || 0;
        var gpRank = 1;
        for (var gi = 1; gi < cars.length; gi++) if ((gpStandings[gi] || 0) > myTotalPts) gpRank++;
        if (isFinalGp && gpRank === 1 && DuoArena.Progress) {
          DuoArena.Progress.unlock('neonkart', 'karts', 'titan');
          DuoArena.Progress.unlock('neonkart', 'karts', 'apex');
          DuoArena.Progress.awardAchievement('neonkart', 'nk_gp_champ', 'Nhà Vô Địch Grand Prix 4 Chặng');
        }
        var statsGp = sorted.map(function (c, idx) {
          return { label: '#' + (idx + 1) + ' ' + c.label, value: '+' + (gpPts[idx] || 1) + 'đ (Tổng ' + (gpStandings[c.id - 1] || 0) + ')' };
        });
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: isFinalGp ? (gpRank === 1 ? 3 : (gpRank === 2 ? 2 : 1)) : (myRank === 1 ? 3 : (myRank === 2 ? 2 : 1)),
          title: isFinalGp ? (gpRank === 1 ? '🏆 VÔ ĐỊCH GRAND PRIX! (Mở khóa Cyber Apex!)' : ('🏅 KẾT THÚC GRAND PRIX — HẠNG #' + gpRank)) : ('🏁 XONG CHẶNG ' + (gpStage + 1) + '/4 · HẠNG #' + myRank),
          subtitle: TRACKS[trackIdx].name + ' · Thời gian: ' + raceClock.toFixed(1) + 's',
          stats: statsGp,
          actions: [
            ...(!isFinalGp ? [{ id: 'nk-gp-next', label: 'Sang Chặng ' + (gpStage + 2) + ': ' + TRACKS[gpStage + 1].name + ' ▶', cls: 'btn-primary' }] : []),
            { id: 'nk-back-setup', label: isFinalGp ? '🏆 Mở Grand Prix mới' : '🏎️ Về màn chọn xe', cls: isFinalGp ? 'btn-primary' : 'btn-secondary' }
          ]
        });
      } else {
        if (myRank === 1 && DuoArena.Progress) {
          var unlockedNow = DuoArena.Progress.unlock('neonkart', 'karts', 'titan');
          if (unlockedNow) DuoArena.toast('🔓 Đã mở khóa siêu xe Titan Nitro!');
          DuoArena.Progress.recordMatch('neonkart', { won: true, timeSec: raceClock, score: Math.round(1000 - raceClock * 4) });
        } else if (DuoArena.Progress) {
          DuoArena.Progress.recordMatch('neonkart', { lost: true });
        }
        var title = mode === 'online'
          ? P.win(mode, winningCarId, isGuest ? 2 : 1, winningCarId === 1 ? 'Xe Cam' : 'Xe Xanh')
          : (myRank === 1 ? '🏆 VỀ ĐÍCH HẠNG #1!' : ('🏁 VỀ ĐÍCH HẠNG #' + myRank + ' / ' + sorted.length));
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: myRank === 1 ? 3 : (myRank === 2 ? 2 : 1),
          title: title,
          subtitle: TRACKS[trackIdx].name + ' · Hoàn thành ' + TOTAL_LAPS + ' vòng!',
          stats: sorted.map(function (c, i) { return { label: 'Hạng #' + (i + 1), value: c.label }; }),
          actions: [
            { id: 'nk-rematch', label: '🏎️ Đua lại chặng này', cls: 'btn-primary' },
            ...(mode !== 'online' ? [{ id: 'nk-back-setup', label: '⚙️ Đổi xe / chế độ', cls: 'btn-secondary' }] : [])
          ]
        });
      }

      overlay.classList.remove('hidden');
      var rm = overlay.querySelector('#nk-rematch');
      var gpN = overlay.querySelector('#nk-gp-next');
      var bk = overlay.querySelector('#nk-back-setup');
      if (rm) rm.onclick = function () { restart(true); };
      if (gpN) gpN.onclick = function () { gpStage++; buildTrack(gpStage); restart(false); };
      if (bk) bk.onclick = showSetupOverlay;
    }

    function stepCar(car, accel, brake, left, right, nitroBtn, useItemBtn, dt) {
      if (car.finished) { car.spd *= Math.pow(0.2, dt); return; }
      if (car.isGhost) {
        if (replay) {
          var path = replay.path, t = raceClock * 10;
          var n = Math.min(Math.floor(t) * 2, path.length - 4);
          var end = n === path.length - 4 ? replay.time * 10 : n / 2 + 1;
          var f = Math.min(1, (t - n / 2) / Math.max(0.001, end - n / 2));
          var dist = path[n+1] + (path[n+3] - path[n+1]) * f;
          car.x = (path[n] + (path[n+2] - path[n]) * f) / 1000;
          car.spd = (dist - car.totalZ) / dt;
          car.totalZ = dist; car.z = dist % TRACK_LEN;
          car.lap = Math.min(TOTAL_LAPS, 1 + Math.floor(dist / TRACK_LEN));
          car.finished = raceClock >= replay.time;
          return;
        }
        car.spd = car.maxSpd;
        var gSeg = segments[Math.floor(car.z / SEG_LEN) % TRACK_SEGS];
        car.x += (-gSeg.curve * 0.14 - car.x) * Math.min(1, dt * 4);
        var gdz = car.spd * dt; car.z += gdz; car.totalZ += gdz;
        if (car.z >= TRACK_LEN) { car.z -= TRACK_LEN; car.lap++; if (car.lap > TOTAL_LAPS) { car.lap = TOTAL_LAPS; car.finished = true; } }
        return;
      }

      if (useItemBtn && car.heldItem) useItem(car);

      var tr = TRACKS[trackIdx] || TRACKS[0];
      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var seg = segments[segIdx];
      var onShortcut = seg.shortcut !== null && Math.abs(car.x - seg.shortcut) < 0.36;

      if (car.spinT > 0) {
        car.spinT = Math.max(0, car.spinT - dt);
        car.spd = Math.max(1150, car.spd * (1 - 2.3 * dt));
      } else {
        var boosting = false;
        if (!nitroBtn) car.nitroEmpty = false;
        else if (car.nitro <= 8) car.nitroEmpty = true;
        if (nitroBtn && !car.nitroEmpty && car.nitro > 8 && car.spd > 1100) {
          boosting = true;
          car.nitro = Math.max(0, car.nitro - 34 * dt);
          if (car.nitro <= 8) car.nitroEmpty = true;
          car.boostT = Math.max(car.boostT, 0.14);
        } else {
          if (!car.nitroEmpty) car.nitro = Math.min(100, car.nitro + 16 * dt);
        }
        var slowFactor = car.slowT > 0 ? 0.68 : 1.0;
        var topSpd = (car.boostT > 0 ? car.maxSpd * 1.34 : car.maxSpd) * slowFactor;
        if (accel) car.spd += (boosting ? car.accel * 1.55 : car.accel) * dt;
        else if (brake) car.spd -= 3900 * dt;
        else car.spd -= 1100 * dt;

        // Off-road slowdown (exempt when riding a golden Shortcut lane or Boosting!)
        if (Math.abs(car.x) > 1.04 && !onShortcut && car.boostT <= 0) {
          car.spd = Math.min(car.spd, car.maxSpd * 0.66);
        }
        car.spd = Math.max(0, Math.min(topSpd, car.spd));
      }
      if (car.boostT > 0) car.boostT = Math.max(0, car.boostT - dt);
      if (car.shieldT > 0) car.shieldT = Math.max(0, car.shieldT - dt);
      if (car.slowT > 0) car.slowT = Math.max(0, car.slowT - dt);
      if (car.itemMsgT > 0) car.itemMsgT = Math.max(0, car.itemMsgT - dt);
      car.braking = !!brake && !car.drifting;
      car.wheelSpin += (car.spd / 320) * dt;

      var spdPct = car.spd / car.maxSpd;
      var steerDir = (right ? 1 : 0) - (left ? 1 : 0);

      // 3-Stage Arcade Drift Ultra-Turbo
      if (brake && steerDir !== 0 && spdPct > 0.45 && car.spinT <= 0) {
        if (!car.drifting && !car.isBot && raceClock >= (car.skidAfter || 0)) {
          DuoArena.SFX.skid(); car.skidAfter = raceClock + .32;
        }
        car.drifting = steerDir;
        car.driftCharge = Math.min(2.6, (car.driftCharge || 0) + dt * 1.6);
        car.spd = Math.max(car.spd, car.maxSpd * 0.78);
      } else {
        if ((car.driftCharge || 0) >= 0.65) {
          var tier3 = car.driftCharge >= 2.2, tier2 = car.driftCharge >= 1.4;
          car.boostT = Math.max(car.boostT, tier3 ? 1.85 : (tier2 ? 1.35 : 0.8));
          car.nitro = Math.min(100, car.nitro + (tier3 ? 42 : (tier2 ? 28 : 16)));
          car.spd = Math.max(car.spd, car.maxSpd * (tier3 ? 1.40 : (tier2 ? 1.30 : 1.20)));
          if (!car.isBot) {
            if (tier3) { car.itemMsg = 'ULTRA DRIFT TURBO!'; car.itemMsgT = 1.1; DuoArena.SFX.combo(4); }
            DuoArena.SFX.boost();
          }
        }
        car.driftCharge = 0; car.drifting = 0;
      }

      var effGrip = car.grip * tr.gripMult;
      var turnRate = (car.drifting ? car.turnRate * 1.24 : car.turnRate);
      car.steer += (steerDir - car.steer) * Math.min(1, dt * (9 + effGrip * 6));
      var targetBank = steerDir * 0.22 + (car.drifting ? car.drifting * 0.14 : 0) - seg.curve * 0.025 * spdPct;
      car.bank += (targetBank - car.bank) * Math.min(1, dt * 10);
      car.x += car.steer * turnRate * Math.max(0.35, spdPct) * dt;
      car.x -= seg.curve * (0.29 / Math.max(0.7, effGrip)) * spdPct * spdPct * dt;
      car.x = Math.max(-1.45, Math.min(1.45, car.x));

      if (seg.boost !== null && Math.abs(car.x - seg.boost) < 0.34 && car.boostT < 0.45) {
        car.boostT = 1.25; car.nitro = Math.min(100, car.nitro + 24);
        car.spd = Math.max(car.spd, car.maxSpd * 1.3);
        if (!car.isBot) DuoArena.SFX.boost();
      }
      if (!car.heldItem && seg.item !== null && seg.itemCd <= 0 && Math.abs(car.x - seg.item) < 0.32) {
        seg.itemCd = 4.2;
        if (!car.heldItem) {
          var rk = getRankOf(car);
          // Mario-Kart style rubber-band item odds: trailing racers get Turbo/Bolt/Missile, leader gets Shield/Oil!
          var pool = rk === 1 ? ['shield', 'oil', 'turbo'] : (rk >= 3 ? ['turbo', 'bolt', 'missile', 'shield'] : ['missile', 'turbo', 'shield', 'oil']);
          var got = pool[Math.floor(Math.random() * pool.length)];
          car.heldItem = got;
          if (!car.isBot) {
            car.itemMsg = 'NHẶT ' + ITEMS_META[got].name.toUpperCase() + '!';
            car.itemMsgT = 1.3;
            DuoArena.SFX.gem();
          }
        }
      }
      if (seg.idx !== car.blockedHazard) car.blockedHazard = null;
      if (seg.hazard !== null && seg.idx !== car.blockedHazard && Math.abs(car.x - seg.hazard) < 0.22 && car.spinT <= 0 && car.boostT <= 0) {
        car.blockedHazard = seg.idx;
        if (car.shieldT > 0) { car.shieldT = 0; if (!car.isBot) { car.itemMsg = '🛡️ Đỡ vật cản!'; car.itemMsgT = 1.0; DuoArena.SFX.bounce(); } }
        else { car.spinT = 0.6; if (!car.isBot) { shakeMag = Math.max(shakeMag, 8); DuoArena.SFX.hit(); DuoArena.Perf.vibrate(20); } }
      }

      // Oil traps dropped by racers
      for (var oi = oilTraps.length - 1; oi >= 0; oi--) {
        var trap = oilTraps[oi];
        if (trap.owner === car.id && trap.ttl > 12.8) continue;
        var dzT = Math.abs(car.z - trap.z);
        if (dzT < 140 && Math.abs(car.x - trap.x) < 0.25 && car.spinT <= 0) {
          oilTraps.splice(oi, 1);
          if (car.shieldT > 0) { car.shieldT = 0; if (!car.isBot) DuoArena.SFX.bounce(); }
          else { car.spinT = 0.72; if (!car.isBot) { shakeMag = Math.max(shakeMag, 9); car.itemMsg = '🍌 Trượt bẫy dầu!'; car.itemMsgT = 1.1; DuoArena.SFX.hit(); } }
        }
      }

      var dz = car.spd * dt * distanceFactor();
      car.z += dz; car.totalZ += dz;
      if (car.z >= TRACK_LEN) {
        car.z -= TRACK_LEN;
        var lapT = raceClock - car.lapStartT;
        if (lapT > 3 && lapT < car.bestLapT) car.bestLapT = lapT;
        car.lapStartT = raceClock;
        car.lap++;
        if (car.lap > TOTAL_LAPS) {
          car.lap = TOTAL_LAPS;
          car.finished = true;
          car.finishT = raceClock;
          if (!winner && (!car.isBot || mode !== 'online')) {
            if (isGuest) requestFinish();
            else {
              if (mode === 'online') announceResult(car.id);
              finishRace(car.id);
            }
          }
        } else if (!car.isBot) {
          if (car.lap === TOTAL_LAPS) { finalLapT = 2.0; DuoArena.SFX.combo(3); }
          else DuoArena.SFX.portal();
        }
      }
    }

    function stepAI(car, dt) {
      var segIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var look = aiLevel === 'easy' ? 5 : (aiLevel === 'hard' ? 16 : 11);
      var nextSeg = segments[(segIdx + look) % TRACK_SEGS];
      for (var ahead = 1; ahead < look; ahead++) {
        var obstacle = segments[(segIdx + ahead) % TRACK_SEGS];
        if (obstacle.hazard !== null || obstacle.boost !== null ||
            (!car.heldItem && obstacle.item !== null && obstacle.itemCd <= 0)) {
          nextSeg = obstacle; break;
        }
      }
      var targetX = 0;
      if (nextSeg.boost !== null) targetX = nextSeg.boost;
      else if (nextSeg.hazard !== null) targetX = nextSeg.hazard > 0 ? -0.55 : 0.55;
      else if (nextSeg.item !== null && !car.heldItem) targetX = nextSeg.item;
      else if (nextSeg.shortcut !== null && aiLevel === 'hard') targetX = nextSeg.shortcut;
      else targetX = -nextSeg.curve * 0.12 + ((car.id - 2.5) * 0.14);
      if (aiLevel !== 'easy' && nextSeg.hazard === null) {
        for (var other of cars) {
          var gapZ = other.totalZ - car.totalZ;
          if (gapZ > 0 && gapZ < 650 && Math.abs(other.x - targetX) < 0.28) {
            targetX = other.x > 0 ? other.x - 0.48 : other.x + 0.48;
          }
        }
      }
      var l = car.x > targetX + 0.08, r = car.x < targetX - 0.08;
      var basePace = aiLevel === 'hard' ? 1.01 : (aiLevel === 'medium' ? 0.91 : 0.79);
      // Gentle rubber-banding keeps 4-kart pack exciting without feeling unfair
      var human = cars[0];
      var gap = human ? (human.totalZ - car.totalZ) : 0;
      var rb = Math.max(0.92, Math.min(1.08, 1 + gap / 28000));
      var baseKart = KARTS.find(function (k) { return k.id === car.kartId; }) || KARTS[0];
      car.maxSpd = baseKart.spd * basePace * rb;
      if (car.nitro > 68 && Math.abs(nextSeg.curve) < 1.3) car.botBoost = true;
      if (car.nitro < 18 || Math.abs(nextSeg.curve) > 2) car.botBoost = false;
      var useN = !!car.botBoost;
      var fireItem = !!(car.heldItem && Math.random() < dt * 0.65);
      stepCar(car, true, false, l, r, useN, fireItem, dt);
    }

    var lastClockTick = -1;
    function step(dt) {
      animT += dt;
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 26);
      if (finalLapT > 0) finalLapT = Math.max(0, finalLapT - dt);
      for (var ci = 0; ci < skyClouds.length; ci++) skyClouds[ci].x = (skyClouds[ci].x + skyClouds[ci].spd * dt) % 1.25;
      for (var si = 0; si < segments.length; si++) if (segments[si].itemCd > 0) segments[si].itemCd = Math.max(0, segments[si].itemCd - dt);
      for (var oi = oilTraps.length - 1; oi >= 0; oi--) { oilTraps[oi].ttl -= dt; if (oilTraps[oi].ttl <= 0) oilTraps.splice(oi, 1); }

      if (inSetup || winner) { updateEngineSound(0); return; }
      if (countdown > 0) {
        var prevC = Math.ceil(countdown);
        countdown = Math.max(0, countdown - dt);
        var curC = Math.ceil(countdown);
        if (curC !== prevC) {
          if (curC === 0) {
            if (DuoArena.SFX.countdown) DuoArena.SFX.countdown(true); else DuoArena.SFX.boost();
            // Rocket Start! Holding accel right on GO awards a burst boost (supports both P1 & P2 in Local mode)!
            if (mode === 'local') {
              if (cars[0] && keys['KeyW']) {
                cars[0].boostT = 1.25; cars[0].spd = cars[0].maxSpd * 0.72;
                cars[0].itemMsg = 'XUẤT PHÁT HOÀN HẢO'; cars[0].itemMsgT = 1.3; DuoArena.SFX.boost();
              }
              if (cars[1] && !cars[1].isBot && keys['ArrowUp']) {
                cars[1].boostT = 1.25; cars[1].spd = cars[1].maxSpd * 0.72;
                cars[1].itemMsg = 'XUẤT PHÁT HOÀN HẢO'; cars[1].itemMsgT = 1.3; DuoArena.SFX.boost();
              }
            } else {
              var myC = isGuest ? cars[1] : cars[0];
              if (myC && (keys['KeyW'] || keys['ArrowUp'])) {
                myC.boostT = 1.25; myC.spd = myC.maxSpd * 0.72;
                myC.itemMsg = 'XUẤT PHÁT HOÀN HẢO'; myC.itemMsgT = 1.3; DuoArena.SFX.boost();
              }
            }
          } else {
            if (DuoArena.SFX.countdown) DuoArena.SFX.countdown(false); else DuoArena.SFX.tick();
          }
        }
        return;
      }

      if (raceType === 'timetrial' && raceClock >= nextSample && trace.length < 12000) {
        trace.push(Math.round(cars[0].x * 1000), Math.round(cars[0].totalZ));
        nextSample = trace.length / 20;
      }
      raceClock += dt;

      // Update Homing Missiles
      for (var mi = missiles.length - 1; mi >= 0; mi--) {
        var ms = missiles[mi];
        ms.life -= dt;
        var mdz = ms.spd * dt * distanceFactor();
        ms.z = (ms.z + mdz) % TRACK_LEN; ms.totalZ += mdz;
        if (ms.target && !ms.target.finished) {
          ms.x += (ms.target.x - ms.x) * Math.min(1, dt * 6);
          if (Math.abs(ms.totalZ - ms.target.totalZ) < 180 && Math.abs(ms.x - ms.target.x) < 0.34) {
            if (ms.target.shieldT > 0) { ms.target.shieldT = 0; if (!ms.target.isBot) DuoArena.SFX.bounce(); }
            else { ms.target.spinT = 0.85; if (!ms.target.isBot) { shakeMag = Math.max(shakeMag, 12); ms.target.itemMsg = '🚀 TRÚNG TÊN LỬA!'; ms.target.itemMsgT = 1.2; DuoArena.SFX.explode(); } }
            missiles.splice(mi, 1); continue;
          }
        }
        if (ms.life <= 0) missiles.splice(mi, 1);
      }

      if (mode === 'online') {
        var me = isGuest ? cars[1] : cars[0], opp = isGuest ? cars[0] : cars[1];
        var u = !!(keys['KeyW'] || keys['ArrowUp']), d = !!(keys['KeyS'] || keys['ArrowDown']);
        var l = !!(keys['KeyA'] || keys['ArrowLeft']), r = !!(keys['KeyD'] || keys['ArrowRight']);
        var n = !!(keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight'] || keys['Enter']);
        stepCar(me, u, d, l, r, n, false, dt);

        opp.x = DuoArena.smooth(opp.x, opp.tx, dt, 22);
        // Interpolate total distance so crossing the line never adds a phantom lap.
        if (opp.receivedAt) {
          var age = Math.min(.105, (performance.now() - opp.receivedAt) / 1000);
          var target = opp.targetDistance + opp.spd * age;
          var guess = opp.totalZ + (age < .105 ? opp.spd * dt : 0);
          opp.totalZ = Math.abs(guess - target) > TRACK_LEN * .2 ? target : DuoArena.smooth(guess, target, dt, 22);
          opp.z = opp.totalZ % TRACK_LEN;
          opp.lap = Math.min(TOTAL_LAPS, 1 + Math.floor(opp.totalZ / TRACK_LEN));
        }
        if (isGuest && me.finished && performance.now() - lastFinishRequest > 550) requestFinish();

        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.032 : 0.05)) {
          netAccum = 0;
          DuoArena.Net.send({ type: 'nk_st', heat:heatId, tr:trackIdx, x: Math.round(me.x * 100), z: Math.round(me.z), lp: me.lap, b: me.boostT > 0 ? 1 : 0, sh: me.shieldT > 0 ? 1 : 0, sp: me.spinT > 0 ? 1 : 0, sl: me.slowT > 0 ? 1 : 0, s: Math.round(me.spd) });
        }
      } else if (mode === 'local' && raceType !== 'timetrial') {
        stepCar(cars[0], !!keys['KeyW'], !!keys['KeyS'], !!keys['KeyA'], !!keys['KeyD'], !!(keys['Space'] || keys['ShiftLeft']), false, dt);
        if (cars[1] && !cars[1].isBot) stepCar(cars[1], !!keys['ArrowUp'], !!keys['ArrowDown'], !!keys['ArrowLeft'], !!keys['ArrowRight'], !!(keys['Enter'] || keys['ShiftRight']), false, dt);
        for (var bi = 1; bi < cars.length; bi++) if (cars[bi].isBot) stepAI(cars[bi], dt);
      } else {
        var u1 = !!(keys['KeyW'] || keys['ArrowUp']), d1 = !!(keys['KeyS'] || keys['ArrowDown']);
        var l1 = !!(keys['KeyA'] || keys['ArrowLeft']), r1 = !!(keys['KeyD'] || keys['ArrowRight']);
        var n1 = !!(keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight']);
        stepCar(cars[0], u1, d1, l1, r1, n1, false, dt);
        for (var ai = 1; ai < cars.length; ai++) {
          if (cars[ai].isGhost) stepCar(cars[ai], true, false, false, false, false, false, dt);
          else stepAI(cars[ai], dt);
        }
      }

      // Kart-to-kart bump collision physics!
      for (var a = 0; a < cars.length; a++) {
        for (var b = a + 1; b < cars.length; b++) {
          var ca = cars[a], cb = cars[b];
          if (ca.isGhost || cb.isGhost) continue;
          if (Math.abs(ca.totalZ - cb.totalZ) < 110 && Math.abs(ca.x - cb.x) < 0.28) {
            var push = ca.x < cb.x ? -0.06 : 0.06;
            ca.x = Math.max(-1.4, Math.min(1.4, ca.x + push));
            cb.x = Math.max(-1.4, Math.min(1.4, cb.x - push));
            if (!ca.isBot || !cb.isBot) { shakeMag = Math.max(shakeMag, 4); DuoArena.SFX.bounce(); }
          }
        }
      }

      // Overtake notification for player!
      var myCar = isGuest ? cars[1] : cars[0];
      if (myCar) {
        var curRk = getRankOf(myCar);
        if (curRk < myCar.prevRank && raceClock > 2) {
          myCar.itemMsg = '⚡ VƯỢT LÊN HẠNG #' + curRk + '!'; myCar.itemMsgT = 1.0;
          DuoArena.SFX.combo(5 - curRk);
        }
        myCar.prevRank = curRk;


        var kmh = Math.round(myCar.spd * 0.052);
        if (kmh !== lastSpdDisp) { lastSpdDisp = kmh; spdEl.textContent = kmh + ' km/h'; }
        var lpStr = 'Vòng ' + myCar.lap + '/' + TOTAL_LAPS;
        if (lpStr !== lastLapDisp) { lastLapDisp = lpStr; l1El.textContent = lpStr; }
        var totalNonGhost = cars.filter(function (c) { return !c.isGhost; }).length;
        var posStr = '#' + curRk + '/' + totalNonGhost;
        if (posStr !== lastPosDisp) { lastPosDisp = posStr; posEl.textContent = posStr; }
        var itStr = myCar.heldItem ? (ITEMS_META[myCar.heldItem].name) : 'Trống';
        if (itStr !== lastItemDisp) { lastItemDisp = itStr; itemEl.textContent = itStr; }
        var tenths = Math.floor(raceClock * 10);
        if (tenths !== lastClockTick) {
          lastClockTick = tenths;
          var mm = String(Math.floor(tenths / 600)).padStart(2, '0');
          var ss = ((tenths % 600) / 10).toFixed(1).padStart(4, '0');
          timeEl.textContent = mm + ':' + ss;
        }
      }
    }

    function drawKartSprite(cx, cy, scale, col, accent, steer, boosting, spinning, tagText, opts) {
      var ko = opts || {};
      ctx.save();
      if (ko.ghost) ctx.globalAlpha = 0.45;
      ctx.translate(cx, cy); ctx.scale(scale, scale);
      if (spinning) ctx.scale(Math.cos(animT * 18), 1);
      else ctx.rotate((ko.bank || steer * 0.12) * 0.28);
      if (ko.shield) {
        DuoArena.drawGlow(ctx, 0, -4, '#38bdf8', 56);
        ctx.strokeStyle = 'rgba(125,211,252,0.88)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -4, 52, 34, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath(); ctx.ellipse(0, 14, 48, 13, 0, 0, Math.PI * 2); ctx.fill();

      DuoArena.drawGlow(ctx, 0, 12, col, boosting ? 54 : 34);
      if (atlas.naturalWidth) {
        var idx = col === KARTS[1].col ? 1 : col === KARTS[2].col ? 2 : col === KARTS[3].col ? 3 : 0;
        ctx.save();
        ctx.transform(1, 0, -steer * 0.13, 1, 0, 0);
        ctx.drawImage(atlas, (idx % 2) * 352 + 6, (idx >> 1) * 352 + 4, 350, 345, -59, -83, 118, 105);
        ctx.restore();
        if (ko.braking) {
          DuoArena.drawGlow(ctx,-27,-13,'#ff2400',22);
          DuoArena.drawGlow(ctx,27,-13,'#ff2400',22);
        }
      } else {
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-32, 2); ctx.lineTo(-20, -4); ctx.moveTo(32, 2); ctx.lineTo(20, -4); ctx.stroke();
      var treadOff = ((ko.wheelSpin || animT * 12) % 1) * 10;
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-48, -11, 19, 27, 6); ctx.roundRect(29, -11, 19, 27, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-45, -8 + treadOff, 13, 3); ctx.fillRect(32, -8 + treadOff, 13, 3);
      ctx.fillRect(-45, 4 + treadOff * 0.6, 13, 3); ctx.fillRect(32, 4 + treadOff * 0.6, 13, 3);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-24, 9, 48, 7);
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-17, 5, 9, 10, 3); ctx.roundRect(8, 5, 9, 10, 3); ctx.fill(); ctx.stroke();
      if (!drawKartSprite._cg) drawKartSprite._cg = {};
      var cgKey = col + '|' + accent;
      var cg = drawKartSprite._cg[cgKey];
      if (!cg) {
        cg = ctx.createLinearGradient(0, -18, 0, 14);
        cg.addColorStop(0, accent); cg.addColorStop(0.45, col); cg.addColorStop(1, '#0f172a');
        drawKartSprite._cg[cgKey] = cg;
      }
      ctx.fillStyle = cg; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-34, 11); ctx.lineTo(-29, -8); ctx.lineTo(-18, -16); ctx.lineTo(18, -16); ctx.lineTo(29, -8); ctx.lineTo(34, 11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(5, -15); ctx.lineTo(8, 10); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = ko.ghost ? 0.45 : 1;
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-41, -30, 5, 16); ctx.fillRect(36, -30, 5, 16);
      ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-38, -28, 76, 10, 3); ctx.fill(); ctx.stroke();
      if (ko.braking) { DuoArena.drawGlow(ctx, -20, 3, '#ef4444', 20); DuoArena.drawGlow(ctx, 20, 3, '#ef4444', 20); }
      ctx.fillStyle = ko.braking ? '#fef08a' : '#ef4444';
      ctx.fillRect(-26, 1, 11, 5); ctx.fillRect(15, 1, 11, 5);
      var leanX = (steer || 0) * 5;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-16 + leanX * 0.5, -26, 32, 16, [9, 9, 3, 3]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.fillRect(-10 + leanX * 0.5, -25, 20, 14);
      var scarfW = Math.sin(animT * 26) * 4;
      ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4 + leanX * 0.6, -24); ctx.quadraticCurveTo(16 + leanX, -22 + scarfW, 24 + leanX, -15 + scarfW); ctx.stroke();
      if (!drawKartSprite._hg) drawKartSprite._hg = {};
      var helG = drawKartSprite._hg[col];
      if (!helG) {
        helG = ctx.createRadialGradient(-4, -5, 2, 0, 0, 14);
        helG.addColorStop(0, '#ffffff'); helG.addColorStop(0.4, col); helG.addColorStop(1, '#0f172a');
        drawKartSprite._hg[col] = helG;
      }
      ctx.save(); ctx.translate(leanX, -33);
      ctx.fillStyle = helG; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 12.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(-8 + leanX, -37, 16, 5.5, 2.5); ctx.fill();
      }
      if (boosting) {
        var fl = 18 + Math.sin(animT * 55) * 9;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-16, 15); ctx.lineTo(-12, 15 + fl); ctx.lineTo(-8, 15); ctx.fill();
        ctx.beginPath(); ctx.moveTo(8, 15); ctx.lineTo(12, 15 + fl); ctx.lineTo(16, 15); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-14, 15); ctx.lineTo(-12, 15 + fl * 0.62); ctx.lineTo(-10, 15); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, 15); ctx.lineTo(12, 15 + fl * 0.62); ctx.lineTo(14, 15); ctx.fill();
      }
      if (ko.slow) {
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-24, -36); ctx.lineTo(0, -14); ctx.lineTo(18, -32); ctx.stroke();
      }
      ctx.restore();

      if (tagText) {
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.82)';
        ctx.beginPath(); ctx.roundRect(cx - 42, cy - 83 * scale - 22, 84, 18, 9); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 9.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tagText, cx, cy - 83 * scale - 13);
        ctx.restore();
      }
    }

    function drawProp(x, y, rw, propType, side, idx) {
      if (rw < 18) return;
      var h = rw * 0.72;
      if (propType === 'palm') {
        if (!drawProp.palm) {
          var palm = document.createElement('canvas');
          palm.width = 340; palm.height = 340;
          var c = palm.getContext('2d');
          c.translate(170, 336);
          c.fillStyle = '#402438';
          c.beginPath(); c.moveTo(-13,0); c.quadraticCurveTo(-8,-120,27,-226);
          c.lineTo(34,-226); c.quadraticCurveTo(4,-100,13,0); c.fill();
          c.translate(30,-222);
          for (var leaf = 0; leaf < 12; leaf++) {
            c.save(); c.scale(leaf % 2 ? -1 : 1, 1); c.rotate((leaf >> 1) * 0.37 - 1);
            c.fillStyle = ['#193038','#112333','#27443a'][leaf % 3];
            c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(84,-66,138,41);
            for (var j = 13; j > 0; j--) {
              var t = j / 14, top = (t * t * 110 - 70 * t);
              c.lineTo(j * 10,top + 19 * Math.sin(t * Math.PI)); c.lineTo(j * 10 - 6,top - 6);
            }
            c.fill(); c.strokeStyle = '#ffc47885'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(84,-66,138,41); c.stroke();
            c.restore();
          }
          drawProp.palm = palm;
        }
        ctx.save(); ctx.translate(x,y); ctx.scale(-side,1);
        ctx.drawImage(drawProp.palm,-h * .71,-h * 1.42,h * 1.42,h * 1.42); ctx.restore();
      } else if (propType === 'pine') {
        ctx.fillStyle = '#312143'; ctx.fillRect(x - h*.038, y-h*.5,h*.076,h*.5);
        for (var layer=0;layer<5;layer++) {
          var w=h*(.34-layer*.05), py=y-h*(.1+layer*.16);
          ctx.beginPath();ctx.moveTo(x-w,py);ctx.lineTo(x,py-h*.36);ctx.lineTo(x+w,py);
          ctx.quadraticCurveTo(x,py+h*.12,x-w,py);ctx.fillStyle='#13495e';ctx.fill();
          ctx.beginPath();ctx.moveTo(x-w*.9,py-h*.04);ctx.lineTo(x,py-h*.36);ctx.lineTo(x+w*.9,py-h*.04);
          ctx.lineTo(x,py-h*.12);ctx.fillStyle='#d4f7ff';ctx.fill();
        }
      } else if (propType === 'star') {
        var sr = Math.max(4, rw * 0.12);
        ctx.fillStyle = idx % 12 === 0 ? '#facc15' : '#38bdf8';
        if (DuoArena.FX) DuoArena.FX.drawSparkle(ctx, x, y - h * 0.65, sr, idx % 12 === 0 ? '#fde047' : '#e879f9', 0.9);
      } else {
        var pw = Math.max(3, rw * 0.05);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(x - pw * 0.5, y - h, pw, h);
        ctx.fillStyle = idx % 12 === 0 ? '#38bdf8' : '#f472b6';
        ctx.fillRect(x - pw * 0.9, y - h, pw * 1.8, Math.max(4, h * 0.18));
      }
    }

    function drawCurveSign(x, y, rw, dir) {
      if (rw < 22) return;
      var sh = rw * 0.32, sw = rw * 0.29;
      ctx.fillStyle = '#475569'; ctx.fillRect(x - 2, y - sh, 4, sh);
      var bx = x - sw * 0.5, by = y - sh * 1.25;
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.5, rw * 0.014);
      ctx.beginPath(); ctx.roundRect(bx, by, sw, sh * 0.55, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = '800 ' + Math.max(9, Math.round(sh * 0.38)) + 'px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dir > 0 ? '>>>' : '<<<', x, by + sh * 0.28);
    }

    var RAINBOW_COLS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'];

    function renderViewport(vx, vw, car) {
      ctx.save();
      ctx.beginPath(); ctx.rect(vx, 0, vw, H); ctx.clip();
      var _shk = (DuoArena.Settings && DuoArena.Settings.shakeScale) ? DuoArena.Settings.shakeScale() : 1;
      if (shakeMag > 0.2 && _shk > 0) ctx.translate((Math.random() - 0.5) * shakeMag * _shk, (Math.random() - 0.5) * shakeMag * _shk);

      var horizonY = H * 0.40;
      var trTheme = TRACKS[trackIdx] || TRACKS[0];
      // Dynamic FOV speed response!
      var boostFov = car.boostT > 0 ? 0.08 : (car.spd / car.maxSpd) * 0.04;
      var camD = CAM_D - boostFov;

      if (routes.naturalWidth) {
        var row = routes.naturalHeight / 4;
        var width = Math.min(1190, vw * 0.98);
        var pan = (routes.naturalWidth - width) * (0.5 + 0.23 * car.x + 0.08 * Math.sin(2 * Math.PI * car.z / TRACK_LEN));
        ctx.drawImage(routes, pan, row * trackIdx + 4, width, row - 8, vx, 0, vw, horizonY + 2);
      } else {
      if (!renderViewport._sky) renderViewport._sky = {};
      var sky = renderViewport._sky[trackIdx];
      if (!sky) {
        sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, trTheme.sky[0]); sky.addColorStop(0.5, trTheme.sky[1]);
        sky.addColorStop(0.84, trTheme.sky[2]); sky.addColorStop(1, trTheme.sky[3]);
        renderViewport._sky[trackIdx] = sky;
      }
      ctx.fillStyle = sky; ctx.fillRect(vx, 0, vw, horizonY + 4);

      var sunX = vx + vw * 0.5 - car.x * 32;
      DuoArena.drawGlow(ctx, sunX, horizonY - 12, trTheme.sun[1], 110);
      if (!renderViewport._sun) renderViewport._sun = {};
      var sunG = renderViewport._sun[trackIdx];
      if (!sunG) {
        sunG = ctx.createLinearGradient(0, horizonY - 86, 0, horizonY);
        sunG.addColorStop(0, trTheme.sun[0]); sunG.addColorStop(1, trTheme.sun[1]);
        renderViewport._sun[trackIdx] = sunG;
      }
      ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(sunX, horizonY - 10, 56, Math.PI, 0); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (var ci = 0; !DuoArena.Perf.lowFx && ci < skyClouds.length; ci++) {
        var cl = skyClouds[ci];
        var clX = vx + ((cl.x * vw - car.x * 24) % (vw + 120) + (vw + 120)) % (vw + 120) - 60;
        var clY = horizonY * cl.y + 18;
        ctx.beginPath(); ctx.ellipse(clX, clY, 40 * cl.s, 12 * cl.s, 0, 0, Math.PI * 2); ctx.ellipse(clX + 20 * cl.s, clY - 6 * cl.s, 26 * cl.s, 10 * cl.s, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = trTheme.mtnHi;
      ctx.beginPath(); ctx.moveTo(vx, horizonY);
      for (var mx1 = 0; mx1 <= vw + 90; mx1 += 75) ctx.lineTo(vx + mx1, horizonY - (26 + Math.abs(Math.sin((mx1 + car.z * 0.008) * 0.017)) * 42));
      ctx.lineTo(vx + vw, horizonY); ctx.closePath(); ctx.fill();

      ctx.fillStyle = trTheme.mtn;
      ctx.beginPath(); ctx.moveTo(vx, horizonY);
      for (var mx2 = 0; mx2 <= vw + 70; mx2 += 56) ctx.lineTo(vx + mx2, horizonY - (14 + Math.abs(Math.cos((mx2 + car.z * 0.016) * 0.024)) * 28));
      ctx.lineTo(vx + vw, horizonY); ctx.closePath(); ctx.fill();

      }
      ctx.fillStyle = trTheme.grass[1]; ctx.fillRect(vx, horizonY, vw, H - horizonY);

      var baseIdx = Math.floor(car.z / SEG_LEN) % TRACK_SEGS;
      var nextBaseIdx = (baseIdx + 1) % TRACK_SEGS;
      var basePct = (car.z % SEG_LEN) / SEG_LEN;
      var baseSeg = segments[baseIdx];
      var baseY = baseSeg.y + (segments[nextBaseIdx].y - baseSeg.y) * basePct;
      var camX = car.x * ROAD_W;
      var camY = baseY + CAM_H;

      // Anchor the camera behind the kart so lane markings and bumps line up with the wheels.
      var bend = 5.4, viewScaleX = vw / 2000;
      var xOff = 0, dx = -baseSeg.curve * basePct * bend, pts = roadProjection;
      for (var n = 0; n <= DRAW_DIST; n++) {
        var s = segments[(baseIdx + n) % TRACK_SEGS];
        var dz = (n - basePct) * SEG_LEN + camD * 455;
        var scale = camD / (dz / 440);
        var sx = vx + vw * 0.5 + (xOff - camX) * scale * viewScaleX;
        var sy = horizonY + (camY - s.y) * scale * 0.42;
        var rw = ROAD_W * scale * viewScaleX;
        var point = pts[n];
        point.sx = sx; point.sy = Math.round(sy); point.rw = rw;
        point.scale = scale; point.seg = s; point.clipY = H;
        dx += s.curve * bend; xOff += dx;
      }

      // PASS 1: Road Surface, Rainbow Road, Shortcuts & Boost Pads
      var maxY = H;
      for (var k = 0; k < pts.length - 1; k++) {
        var pNear = pts[k], pFar = pts[k + 1];
        pNear.clipY = maxY; pFar.clipY = maxY;
        if (pFar.sy >= maxY) continue;
        var yNear = Math.min(maxY, pNear.sy), yFar = Math.max(horizonY, pFar.sy);
        if (yNear <= yFar) continue;

        var seg = pNear.seg, alt = Math.floor(seg.idx / 2) % 2 === 0, isStart = seg.idx < 2;
        ctx.fillStyle = alt ? trTheme.grass[0] : trTheme.grass[1];
        ctx.fillRect(vx, yFar, vw, yNear - yFar);

        // Shortcut lane off the side of the road!
        if (seg.shortcut !== null) {
          var scF = pFar.sx + seg.shortcut * pFar.rw, scN = pNear.sx + seg.shortcut * pNear.rw;
          ctx.fillStyle = alt ? '#f59e0b' : '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(scF - pFar.rw * 0.24, pFar.sy); ctx.lineTo(scF + pFar.rw * 0.24, pFar.sy);
          ctx.lineTo(scN + pNear.rw * 0.24, pNear.sy); ctx.lineTo(scN - pNear.rw * 0.24, pNear.sy);
          ctx.closePath(); ctx.fill();
        }

        // Rumble border
        ctx.fillStyle = isStart ? '#ffffff' : (alt ? trTheme.rumble[0] : trTheme.rumble[1]);
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw * 1.18, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw * 1.18, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw * 1.18, pNear.sy); ctx.lineTo(pNear.sx - pNear.rw * 1.18, pNear.sy);
        ctx.closePath(); ctx.fill();

        // Main Road (Rainbow stripes on Track 4!)
        if (trTheme.rainbow && !isStart) {
          ctx.fillStyle = RAINBOW_COLS[Math.floor(seg.idx / 3) % RAINBOW_COLS.length];
        } else {
          ctx.fillStyle = alt ? trTheme.road[0] : trTheme.road[1];
        }
        ctx.beginPath();
        ctx.moveTo(pFar.sx - pFar.rw, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw, pFar.sy);
        ctx.lineTo(pNear.sx + pNear.rw, pNear.sy); ctx.lineTo(pNear.sx - pNear.rw, pNear.sy);
        ctx.closePath(); ctx.fill();

        if (isStart) {
          for (var ch = 0; ch < 8; ch++) {
            var f0 = -1 + (2 * ch) / 8, f1 = -1 + (2 * (ch + 1)) / 8;
            ctx.fillStyle = (ch + seg.idx) % 2 === 0 ? '#ffffff' : '#0f172a';
            ctx.beginPath();
            ctx.moveTo(pFar.sx + pFar.rw * f0, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw * f1, pFar.sy);
            ctx.lineTo(pNear.sx + pNear.rw * f1, pNear.sy); ctx.lineTo(pNear.sx + pNear.rw * f0, pNear.sy);
            ctx.closePath(); ctx.fill();
          }
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.beginPath(); ctx.moveTo(pFar.sx - pFar.rw * 0.96, pFar.sy); ctx.lineTo(pFar.sx - pFar.rw * 0.91, pFar.sy); ctx.lineTo(pNear.sx - pNear.rw * 0.91, pNear.sy); ctx.lineTo(pNear.sx - pNear.rw * 0.96, pNear.sy); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(pFar.sx + pFar.rw * 0.91, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw * 0.96, pFar.sy); ctx.lineTo(pNear.sx + pNear.rw * 0.96, pNear.sy); ctx.lineTo(pNear.sx + pNear.rw * 0.91, pNear.sy); ctx.closePath(); ctx.fill();
          if (alt) {
            ctx.fillStyle = trTheme.lane;
            ctx.beginPath(); ctx.moveTo(pFar.sx - pFar.rw * 0.032, pFar.sy); ctx.lineTo(pFar.sx + pFar.rw * 0.032, pFar.sy); ctx.lineTo(pNear.sx + pNear.rw * 0.032, pNear.sy); ctx.lineTo(pNear.sx - pNear.rw * 0.032, pNear.sy); ctx.closePath(); ctx.fill();
          }
        }

        if (seg.boost !== null) {
          var bxF = pFar.sx + seg.boost * pFar.rw, bxN = pNear.sx + seg.boost * pNear.rw;
          ctx.fillStyle = Math.sin(animT * 14) > 0 ? '#22d3ee' : '#06b6d4';
          ctx.beginPath(); ctx.moveTo(bxF - pFar.rw * 0.19, pFar.sy); ctx.lineTo(bxF + pFar.rw * 0.19, pFar.sy); ctx.lineTo(bxN + pNear.rw * 0.19, pNear.sy); ctx.lineTo(bxN - pNear.rw * 0.19, pNear.sy); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.moveTo(bxF, pFar.sy); ctx.lineTo(bxN + pNear.rw * 0.12, pNear.sy); ctx.lineTo(bxN - pNear.rw * 0.12, pNear.sy); ctx.closePath(); ctx.fill();
        }
        maxY = yFar;
      }

      if (!DuoArena.Perf.lowFx) {
        if (!trTheme.haze) {
          var haze = ctx.createLinearGradient(0, horizonY, 0, H);
          haze.addColorStop(0, ['#ffbb83bf','#ff5ed49a','#d7efffc0','#bb88ff99'][trackIdx]);
          haze.addColorStop(0.23, '#aabbff12'); haze.addColorStop(1, '#03031c77');
          trTheme.haze = haze;
        }
        ctx.fillStyle = trTheme.haze; ctx.fillRect(vx, horizonY, vw, H - horizonY);
      }
      // PASS 2: Props, Grandstands, Mystery Boxes, Oil Traps, Missiles & ALL Rival Karts!
      for (var j = pts.length - 2; j >= 1; j--) {
        var pt = pts[j];
        if (pt.sy > pt.clipY + 2 || pt.sy <= horizonY) continue;
        var sg = pt.seg;

        if (sg.idx === 0 && pt.rw > 25) {
          var ah = pt.rw * 0.72, pw = Math.max(4, pt.rw * 0.08);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(pt.sx - pt.rw * 1.18 - pw, pt.sy - ah, pw, ah);
          ctx.fillRect(pt.sx + pt.rw * 1.18, pt.sy - ah, pw, ah);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(pt.sx - pt.rw * 1.18 - pw, pt.sy - ah, pt.rw * 2.36 + pw * 2, Math.max(8, ah * 0.24));
          ctx.fillStyle = '#fde047'; ctx.font = '800 ' + Math.max(8, Math.round(ah * 0.15)) + 'px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('NEON KART · START / FINISH', pt.sx, pt.sy - ah + ah * 0.12);
        }

        // Keep the horizon clear between the starting gantry and the first bend.
        if (sg.idx % (DuoArena.Perf.lowFx ? 12 : 6) === 0) {
          drawProp(pt.sx - pt.rw * 1.48, pt.sy, pt.rw, trTheme.prop, -1, sg.idx);
          drawProp(pt.sx + pt.rw * 1.48, pt.sy, pt.rw, trTheme.prop, 1, sg.idx);
        }
        if (Math.abs(sg.curve) >= 2.0 && sg.idx % 7 === 0) drawCurveSign(pt.sx + (sg.curve > 0 ? -1 : 1) * pt.rw * 1.28, pt.sy, pt.rw, sg.curve);

        if (sg.item !== null && sg.itemCd <= 0 && pt.rw > 22) {
          var ix = pt.sx + sg.item * pt.rw, isz = Math.max(8, pt.rw * 0.14), ibob = Math.sin(animT * 7 + sg.idx) * isz * 0.22;
          ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(ix, pt.sy + 1, isz * 0.7, isz * 0.25, 0, 0, Math.PI * 2); ctx.fill();
          ctx.save();
          ctx.translate(ix,pt.sy-isz*.76+ibob);
          ctx.scale(isz,isz);ctx.rotate(.12*Math.sin(animT*3+sg.idx));
          ctx.lineWidth=.055;ctx.strokeStyle='#fffad5';ctx.fillStyle='#9d5bff';
          ctx.beginPath();ctx.roundRect(-.56,-.53,1.12,1.14,.18);ctx.fill();ctx.stroke();
          ctx.fillStyle='#36dcff';ctx.beginPath();ctx.roundRect(-.52,-.54,1.04,.98,.16);ctx.fill();
          ctx.fillStyle='#fff9';ctx.beginPath();ctx.roundRect(-.43,-.46,.84,.14,.07);ctx.fill();
          ctx.fillStyle='#312071';ctx.font='900 80px sans-serif';ctx.scale(.01,.01);
          ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,1);ctx.restore();
        }

        if (sg.hazard !== null && pt.rw > 24) {
          var hx = pt.sx + sg.hazard * pt.rw, hr = Math.max(5, pt.rw * .12);
          ctx.save();ctx.translate(hx,pt.sy);ctx.scale(hr,hr);
          ctx.fillStyle='#08081999';ctx.beginPath();ctx.ellipse(0,.04,1.2,.28,0,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#5b2333';ctx.beginPath();ctx.roundRect(-1,-.23,2,.3,.08);ctx.fill();
          ctx.fillStyle='#ff5125';ctx.beginPath();ctx.moveTo(-.8,-.16);ctx.lineTo(-.13,-1.86);
          ctx.lineTo(.13,-1.86);ctx.lineTo(.8,-.16);ctx.closePath();ctx.fill();ctx.clip();
          ctx.fillStyle='#fff6cc';ctx.fillRect(-1,-1.43,2,.27);ctx.fillRect(-1,-.78,2,.32);
          ctx.fillStyle='#71203555';ctx.fillRect(.2,-2,.6,2);ctx.restore();
        }

        // Oil traps on this segment
        for (var oi = 0; oi < oilTraps.length; oi++) {
          if (Math.floor(oilTraps[oi].z / SEG_LEN) % TRACK_SEGS === sg.idx && pt.rw > 20) {
            var ox = pt.sx + oilTraps[oi].x * pt.rw, orad = Math.max(6, pt.rw * 0.12);
            ctx.fillStyle = '#1c1917'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(ox, pt.sy, orad, orad * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }

        // Flying Homing Missiles on this segment
        for (var mi = 0; mi < missiles.length; mi++) {
          if (Math.floor(missiles[mi].z / SEG_LEN) % TRACK_SEGS === sg.idx && pt.rw > 18) {
            var mxp = pt.sx + missiles[mi].x * pt.rw, msz = Math.max(7, pt.rw * 0.12);
            DuoArena.drawGlow(ctx, mxp, pt.sy - msz, '#ef4444', msz * 2);
            ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(mxp, pt.sy - msz, msz * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }

        // Draw ALL other racers on this segment!
        for (var ci = 0; ci < cars.length; ci++) {
          var rival = cars[ci];
          if (rival === car) continue;
          if (Math.floor(rival.z / SEG_LEN) % TRACK_SEGS === sg.idx) {
            var frac = (rival.z % SEG_LEN) / SEG_LEN, far = pts[j + 1];
            var rx = pt.sx + (far.sx - pt.sx) * frac + rival.x * (pt.rw + (far.rw - pt.rw) * frac);
            var rSc = Math.max(0.22, Math.min(1.55, pt.rw / (vw < W ? 209 : 340)));
            var distM = Math.max(1, Math.round((j * SEG_LEN) / 30));
            drawKartSprite(rx, pt.sy + (far.sy - pt.sy) * frac - 16 * rSc, rSc, rival.col, rival.accent, rival.steer, rival.boostT > 0, rival.spinT > 0, rival.label + ' ' + distM + 'm', { ghost: rival.isGhost, shield: rival.shieldT > 0, slow: rival.slowT > 0 });
          }
        }
      }

      if (car.boostT > 0 && !DuoArena.Perf.lowFx) {
        ctx.save(); ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)'; ctx.lineWidth = 2.5;
        for (var sl = 0; sl < 12; sl++) {
          var ang = (sl / 12) * Math.PI * 2 + animT * 2;
          ctx.beginPath();
          ctx.moveTo(vx + vw * 0.5 + Math.cos(ang) * Math.min(vw, H) * 0.34, H * 0.52 + Math.sin(ang) * Math.min(vw, H) * 0.34);
          ctx.lineTo(vx + vw * 0.5 + Math.cos(ang) * Math.max(vw, H) * 0.7, H * 0.52 + Math.sin(ang) * Math.max(vw, H) * 0.7);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (car.drifting && car.spd > 1500) {
        var skX = vx + vw * 0.5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(skX - 38, H - 52); ctx.lineTo(skX - 38 - car.drifting * 18, H - 22);
        ctx.moveTo(skX + 38, H - 52); ctx.lineTo(skX + 38 - car.drifting * 18, H - 22); ctx.stroke();
      }

      var kartScale = vw < W ? 0.94 : 1.34;
      drawKartSprite(
        vx + vw * 0.5,
        H - 72 + Math.sin(animT * 32) * (car.spd > 800 ? 1.8 : 0),
        kartScale, car.col, car.accent, car.steer, car.boostT > 0, car.spinT > 0, null,
        { bank: car.bank, braking: car.braking, shield: car.shieldT > 0, slow: car.slowT > 0, wheelSpin: car.wheelSpin }
      );

      if ((car.driftCharge || 0) > 0.2) {
        var sparkCol = car.driftCharge >= 2.2 ? '#c084fc' : (car.driftCharge >= 1.4 ? '#f97316' : (car.driftCharge >= 0.65 ? '#38bdf8' : '#f8fafc'));
        ctx.fillStyle = sparkCol;
        var kx = vx + vw * 0.5, ky = H - 56;
        for (var sp = 0; sp < 8; sp++) {
          ctx.beginPath(); ctx.arc(kx + (car.drifting > 0 ? -42 : 42) + (Math.random() - 0.5) * 24, ky + (Math.random() - 0.5) * 16, 3.2 + Math.random() * 2.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (car.itemMsgT > 0 && car.itemMsg) {
        ctx.save(); ctx.globalAlpha = Math.min(1, car.itemMsgT * 1.5);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.beginPath(); ctx.roundRect(vx + vw * 0.5 - 120, H - 209, 240, 30, 15); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '800 13px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(car.itemMsg, vx + vw * 0.5, H - 194, 220); ctx.restore();
      }

      // Top-Left HUD: Position #1/4, RPM Gauge, Nitro, Lap Progress & Held Item Slot
      var rk = getRankOf(car);
      var totR = cars.filter(function (c) { return !c.isGhost; }).length;
      var kmhV = Math.round(car.spd * 0.052);
      var rpmFrac = Math.min(1, car.spd / (car.maxSpd * 1.35));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)'; ctx.beginPath(); ctx.roundRect(vx + 14, 14, 212, 82, 14); ctx.fill();
      ctx.strokeStyle = car.col; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = rk === 1 ? '#fde047' : '#cbd5e1'; ctx.font = '800 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('#' + rk + '/' + totR, vx + 22, 40);
      var gCx = vx + 44, gCy = 68, gR = 16;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gCx, gCy, gR, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = rpmFrac > 0.82 ? '#ef4444' : (rpmFrac > 0.55 ? '#f59e0b' : '#38bdf8');
      ctx.beginPath(); ctx.arc(gCx, gCy, gR, Math.PI, Math.PI + Math.PI * rpmFrac); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 14px JetBrains Mono, monospace'; ctx.fillText(kmhV + ' km/h', vx + 98, 37);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif'; ctx.fillText('NITRO' + (car.shieldT > 0 ? ' · 🛡️' : ''), vx + 84, 48);
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(vx + 84, 53, 130, 9, 4); ctx.fill();
      ctx.fillStyle = car.boostT > 0 ? '#38bdf8' : '#f59e0b'; ctx.beginPath(); ctx.roundRect(vx + 84, 53, Math.max(4, 130 * (car.nitro / 100)), 9, 4); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(vx + 84, 69, 130, 5);
      ctx.fillStyle = '#22c55e'; ctx.fillRect(vx + 84, 69, 130 * Math.min(1, car.z / TRACK_LEN), 5);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif'; ctx.fillText('Vòng ' + car.lap + '/' + TOTAL_LAPS, vx + 84, 88);

      // Held Item Box beside HUD
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.beginPath(); ctx.roundRect(vx + 234, 14, 54, 54, 12); ctx.fill();
      ctx.strokeStyle = car.heldItem ? ITEMS_META[car.heldItem].col : 'rgba(148,163,184,0.4)'; ctx.lineWidth = 2.2; ctx.stroke();
      if (car.heldItem) {
        ctx.save(); ctx.translate(vx + 261, 38);
        ctx.fillStyle = ITEMS_META[car.heldItem].col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        ctx.fill(itemPaths[car.heldItem]); ctx.stroke(itemPaths[car.heldItem]); ctx.restore();
      }
      else { ctx.fillStyle = '#94a3b8'; ctx.font = '800 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', vx + 261, 38); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#cbd5e1'; ctx.font = '800 9px Plus Jakarta Sans, sans-serif'; ctx.fillText((mode === 'local' && car.id === 2) ? '[/]' : '[E]', vx + 261, 59);

      var aheadSeg = segments[(baseIdx + 14) % TRACK_SEGS];
      if (car.nitroEmpty && !car.isBot) {
        ctx.fillStyle='#fff'; ctx.textAlign='left';ctx.font='800 15px Plus Jakarta Sans';
        ctx.fillText('Nhả Nitro để nạp lại',vx+18,117);
      }
      if (Math.abs(aheadSeg.curve) >= 2.1 && car.spd > 1500) {
        ctx.save(); if (vw < W) ctx.translate(0,105);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.92)'; ctx.beginPath(); ctx.roundRect(vx + vw * 0.5 - 64, 14, 128, 30, 999); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '800 13px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(aheadSeg.curve > 0 ? 'CUA PHẢI >>>' : '<<< CUA TRÁI', vx + vw * 0.5, 29); ctx.restore();
      }

      // Live Minimap showing ALL 4 racers!
      if (vw >= 420 && minimapPts.length > 0) {
        var mmX = vx + vw - 70, mmY = 58, mmR = 36;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.beginPath(); ctx.roundRect(vx + vw - 122, 12, 108, 98, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(226,232,240,0.55)'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (var mi = 0; mi < minimapPts.length; mi += 4) {
          var px = mmX + minimapPts[mi].x * mmR * 1.4, py = mmY + minimapPts[mi].y * mmR * 1.4;
          if (mi === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        for (var rc = 0; rc < cars.length; rc++) {
          var cDot = cars[rc];
          var ptC = minimapPts[Math.floor(cDot.z / SEG_LEN) % TRACK_SEGS] || { x: 0, y: 0 };
          ctx.fillStyle = cDot.col;
          ctx.beginPath(); ctx.arc(mmX + ptC.x * mmR * 1.4, mmY + ptC.y * mmR * 1.4, cDot === car ? 5.5 : 4, 0, Math.PI * 2); ctx.fill();
          if (cDot === car) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
        }
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 9px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(trTheme.name, vx + vw - 68, 102);
      }
      ctx.restore();
    }

    function draw() {
      if (cars.length === 0) return;
      if (mode === 'local' && cars[1] && !cars[1].isGhost) {
        renderViewport(0, W / 2 - 2, cars[0]);
        renderViewport(W / 2 + 2, W / 2 - 2, cars[1]);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(W / 2 - 2, 0, 4, H);
      } else {
        renderViewport(0, W, isGuest ? cars[1] : cars[0]);
      }

      if (countdown > 0 && !winner && !inSetup) {
        var num = Math.ceil(countdown);
        ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = num === 1 ? '#22c55e' : '#fde047';
        ctx.font = '800 96px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(num), W / 2, H / 2);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 15px Plus Jakarta Sans, sans-serif';
        ctx.fillText('💡 Giữ Ga (W/↑) ở giây cuối để kích hoạt ROCKET START!', W / 2, H / 2 + 68);
      }
      if (finalLapT > 0 && !winner) {
        ctx.save(); ctx.globalAlpha = Math.min(1, finalLapT * 1.4);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.88)'; ctx.beginPath(); ctx.roundRect(W / 2 - 150, 92, 300, 48, 14); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 24px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🏁 VÒNG CUỐI CÙNG!', W / 2, 116); ctx.restore();
      }
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; updateEngineSound(0); return; }
      if (inSetup || winner) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      // A kart must not skip a whole pickup segment on a slow frame.
      var slices = Math.max(1, Math.ceil(dt * 75));
      for (var i = 0; i < slices && dt > 0 && !winner; i++) step(dt / slices);
      var player = cars[isGuest ? 1 : 0];
      if (!winner && countdown <= 0) updateEngineSound(Math.min(1, player.spd / (player.maxSpd * 1.25)));
      draw();
    }

    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code, e) {
        if ((e && e.repeat) || inSetup || winner || countdown > 0) return;
        if (code === 'KeyE' || code === 'KeyQ') useItem(isGuest ? cars[1] : cars[0]);
        else if (mode === 'local' && code === 'Slash' && cars[1] && !cars[1].isBot) useItem(cars[1]);
      }
    });

    container.querySelectorAll('[data-nkk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', n: 'Space' };
      var code = kmap[btn.dataset.nkk];
      touchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });
    if (itemBtn) itemBtn.onclick = function () { itemBtn.blur(); useItem(isGuest ? cars[1] : cars[0]); };

    container.querySelectorAll('[data-nkai]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); aiLevel = b.dataset.nkai;
        container.querySelectorAll('[data-nkai]').forEach(function (x) { x.classList.toggle('active', x === b); });
      };
    });

    if (setupBtn) setupBtn.onclick = function () { setupBtn.blur(); DuoArena.SFX.click(); showSetupOverlay(); };

    if (trackBtn) {
      trackBtn.onclick = function () {
        trackBtn.blur();
        if (isGuest) { DuoArena.toast('Chủ phòng chọn đường đua.'); return; }
        buildTrack(trackIdx + 1);
        DuoArena.SFX.click();
        DuoArena.toast('🛣️ ' + TRACKS[trackIdx].name);
        inSetup = false;
        restart(true);
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isGuest && (msg.type === 'nk_restart' || msg.type === 'nk_st') && msg.heat > heatId) {
          heatId = msg.heat;
          if (trackIdx !== msg.tr) buildTrack(msg.tr);
          restart(false);
          if (msg.type === 'nk_st') countdown = 0;
        }
        if (msg.heat !== heatId) return;
        if (!isGuest && msg.type === 'nk_again') restart(true);
        else if (!isGuest && msg.type === 'nk_finish') {
          if (!winner) finishRace(2);
          announceResult(winner);
        }
        else if (isGuest && msg.type === 'nk_win' && !winner && (msg.w === 1 || msg.w === 2)) finishRace(msg.w);
        else if (msg.type === 'nk_item') {
          var myK = isGuest ? cars[1] : cars[0], oppK = isGuest ? cars[0] : cars[1];
          if (msg.it === 'oil') {
            oilTraps.push({ x: (msg.x || 0) / 100, z: msg.z || 0, owner: oppK ? oppK.id : 0, ttl: 14 });
          } else if (msg.it === 'missile' && myK) {
            var mTz = msg.tz || (oppK ? oppK.totalZ + 180 : 180);
            var lockMe = myK.totalZ >= mTz - 220;
            missiles.push({ owner: oppK ? oppK.id : 0, target: lockMe ? myK : null, x: (msg.x || 0) / 100, z: msg.z || 0, totalZ: mTz, spd: myK.maxSpd * 1.58, life: 4.5 });
            if (lockMe) DuoArena.SFX.warning();
          } else if (msg.it === 'bolt' && myK) {
            if (myK.shieldT > 0) { myK.shieldT = 0; myK.itemMsg = '🛡️ Khiên chặn Sét!'; myK.itemMsgT = 1.2; DuoArena.SFX.bounce(); }
            else { myK.slowT = 2.6; myK.spd *= 0.58; shakeMag = Math.max(shakeMag, 9); myK.itemMsg = '⛈️ BỊ SÉT ĐÁNH CHẬM!'; myK.itemMsgT = 1.3; DuoArena.SFX.explode(); }
          }
        } else if (msg.type === 'nk_st') {
          var opp = isGuest ? cars[0] : cars[1];
          if (!opp) return;
          opp.tx = (msg.x || 0) / 100; opp.tz = msg.z || 0;
          opp.targetDistance = ((msg.lp || 1) - 1) * TRACK_LEN + opp.tz;
          opp.receivedAt = performance.now();
          opp.boostT = msg.b ? 0.2 : 0;
          opp.shieldT = msg.sh ? 0.3 : 0; opp.spinT = msg.sp ? 0.25 : 0; opp.slowT = msg.sl ? 0.3 : 0;
          opp.spd = msg.s || 0;
        }
      });
    }

    document.addEventListener('visibilitychange', stopEngineSound);
    window.addEventListener('resize', resize);
    restart(false);
    if (inSetup) showSetupOverlay();
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { inSetup = false; restart(true); },
      destroy: function () {
        destroyed = true;
        stopEngineSound();
        cancelAnimationFrame(rafId);
        touchCleanups.forEach(function (fn) { fn(); });
        keyCtrl.destroy();
        document.removeEventListener('visibilitychange', stopEngineSound);
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
