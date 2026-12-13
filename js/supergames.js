(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. ĐÀO VÀNG ĐUA / GOLD MINER v31 P1 (CHIẾN DỊCH 6 MỎ · CỔ ĐIỂN 60s · ĐUA 2P)
     ========================================================================= */
  DuoArena.createGoldMinerGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var W = 1040, H = 620;
    var SURFACE_Y = 142;
    var ROUND_TIME = 60;
    var CAMPAIGN_GOALS = [0, 650, 1650, 3000, 4700, 6800, 9400];
    var RACE_GOALS = [0, 850, 2050, 3550];

    var MINE_THEMES = [
      {
        name: 'Hẻm Núi Hoàng Hôn',
        sky: ['#1e3a8a', '#7c2d12', '#ea580c', '#fbbf24'],
        earth: ['#8b5224', '#6b3b18', '#4a260e', '#2d1507', '#1a0b04'],
        strata: ['rgba(0,0,0,0.16)', 'rgba(255,215,150,0.05)'],
        fleck: 'rgba(253,224,71,0.12)', lantern: '#fde047'
      },
      {
        name: 'Hang Đá Quý Lam Ngọc',
        sky: ['#0f172a', '#1e1b4b', '#312e81', '#0284c7'],
        earth: ['#475569', '#334155', '#1e293b', '#0f172a', '#020617'],
        strata: ['rgba(15,23,42,0.28)', 'rgba(56,189,248,0.06)'],
        fleck: 'rgba(125,211,252,0.15)', lantern: '#38bdf8'
      },
      {
        name: 'Lõi Nham Thạch Vàng Ròng',
        sky: ['#1c0a0a', '#7f1d1d', '#dc2626', '#f97316'],
        earth: ['#572216', '#431407', '#2f0e06', '#1c0804', '#0f0402'],
        strata: ['rgba(0,0,0,0.22)', 'rgba(251,146,60,0.08)'],
        fleck: 'rgba(251,191,36,0.16)', lantern: '#fb923c'
      },
      {
        name: 'Động Băng Tinh Pha Lê',
        sky: ['#082f49', '#0369a1', '#38bdf8', '#e0f2fe'],
        earth: ['#1e3a5f', '#172e4d', '#0f233d', '#0a182b', '#050d18'],
        strata: ['rgba(186,230,253,0.09)', 'rgba(2,132,199,0.14)'],
        fleck: 'rgba(224,242,254,0.2)', lantern: '#bae6fd'
      },
      {
        name: 'Cổ Tự Ngọc Bích',
        sky: ['#052e16', '#065f46', '#059669', '#6ee7b7'],
        earth: ['#365314', '#263c10', '#1a2b0b', '#111d07', '#091004'],
        strata: ['rgba(0,0,0,0.2)', 'rgba(52,211,153,0.07)'],
        fleck: 'rgba(110,231,183,0.15)', lantern: '#34d399'
      },
      {
        name: 'Mỏ Thiên Thạch Vũ Trụ',
        sky: ['#090617', '#2e1065', '#6b21a8', '#ec4899'],
        earth: ['#312e81', '#231f5c', '#181442', '#0f0c2b', '#080618'],
        strata: ['rgba(236,72,153,0.08)', 'rgba(168,85,247,0.1)'],
        fleck: 'rgba(244,114,182,0.18)', lantern: '#e879f9'
      }
    ];

    var subMode = 'race'; // 'race' (2P AI/Local/Online) | 'campaign' (6-mine 1P) | 'classic' (endless 60s 1P)
    var aiLevel = 'medium';
    var round = 1, timeLeft = ROUND_TIME, winner = 0, roundPause = 0;
    var inShop = false, stageSplashT = 1.6, shakeMag = 0, animT = 0, lastStrainSfx = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var items = [], particles = [], rings = [], floats = [], thrownTnts = [];
    var shopOfferIds = ['tnt', 'str', 'dia', 'las', 'clv'];
    var shopSaleId = 'tnt';
    var shopBonusesCache = [];
    var lastRoundStars = 0, roundStartScore = 0;
    var clouds = [
      { x: 120, y: 54, s: 1.0, spd: 8 },
      { x: 460, y: 44, s: 0.78, spd: 5.5 },
      { x: 820, y: 58, s: 1.12, spd: 7 }
    ];

    function isSolo() { return mode !== 'online' && subMode !== 'race'; }
    function totalRoundsForMode() { return subMode === 'campaign' ? 6 : (subMode === 'classic' ? 999 : 3); }
    function goalForRound(r) {
      if (subMode === 'campaign') return CAMPAIGN_GOALS[r] || (9400 + (r - 6) * 2800);
      if (subMode === 'classic') return 600 + (r - 1) * 780 + Math.max(0, r - 2) * (r - 1) * 120;
      return RACE_GOALS[r] || 3550;
    }

    var _gmOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var bgCache = _gmOff.canvas;
    var bgCtx = _gmOff.ctx;

    var mineBgTheme = -1;
    function bakeMineBg(themeIdx) {
      var theme = themeIdx % MINE_THEMES.length;
      if (theme === mineBgTheme) return;
      mineBgTheme = theme;
      var th = MINE_THEMES[theme];
      var sky = bgCtx.createLinearGradient(0, 0, 0, SURFACE_Y);
      sky.addColorStop(0, th.sky[0]); sky.addColorStop(0.45, th.sky[1]);
      sky.addColorStop(0.78, th.sky[2]); sky.addColorStop(1, th.sky[3]);
      bgCtx.fillStyle = sky; bgCtx.fillRect(0, 0, W, SURFACE_Y);

      var sun = bgCtx.createRadialGradient(W * 0.5, SURFACE_Y - 10, 12, W * 0.5, SURFACE_Y - 10, 195);
      sun.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
      sun.addColorStop(0.35, 'rgba(251, 191, 36, 0.35)');
      sun.addColorStop(1, 'rgba(234, 88, 12, 0)');
      bgCtx.fillStyle = sun; bgCtx.fillRect(0, 0, W, SURFACE_Y);
      bgCtx.fillStyle = 'rgba(254, 240, 138, 0.72)';
      bgCtx.beginPath(); bgCtx.arc(W * 0.5, SURFACE_Y - 8, 28, Math.PI, 0); bgCtx.fill();

      // Layered background mountain ridges
      bgCtx.fillStyle = 'rgba(15, 12, 32, 0.32)';
      bgCtx.beginPath(); bgCtx.moveTo(0, SURFACE_Y);
      bgCtx.lineTo(130, 62); bgCtx.lineTo(260, 102); bgCtx.lineTo(420, 56);
      bgCtx.lineTo(590, 96); bgCtx.lineTo(760, 58); bgCtx.lineTo(940, 94); bgCtx.lineTo(W, 68);
      bgCtx.lineTo(W, SURFACE_Y); bgCtx.closePath(); bgCtx.fill();

      bgCtx.fillStyle = 'rgba(24, 15, 38, 0.48)';
      bgCtx.beginPath(); bgCtx.moveTo(0, SURFACE_Y);
      bgCtx.lineTo(75, 86); bgCtx.lineTo(160, 86); bgCtx.lineTo(210, 114);
      bgCtx.lineTo(355, 74); bgCtx.lineTo(435, 74); bgCtx.lineTo(490, 108);
      bgCtx.lineTo(625, 78); bgCtx.lineTo(720, 78); bgCtx.lineTo(780, 108);
      bgCtx.lineTo(905, 68); bgCtx.lineTo(985, 68); bgCtx.lineTo(W, 96);
      bgCtx.lineTo(W, SURFACE_Y); bgCtx.closePath(); bgCtx.fill();

      // Underground 2.5D geological strata
      var earth = bgCtx.createLinearGradient(0, SURFACE_Y, 0, H);
      earth.addColorStop(0, th.earth[0]); earth.addColorStop(0.22, th.earth[1]);
      earth.addColorStop(0.56, th.earth[2]); earth.addColorStop(0.84, th.earth[3]);
      earth.addColorStop(1, th.earth[4]);
      bgCtx.fillStyle = earth; bgCtx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

      var strataY = [SURFACE_Y + 72, SURFACE_Y + 188, SURFACE_Y + 315, SURFACE_Y + 412];
      strataY.forEach(function (sy, idx) {
        bgCtx.fillStyle = th.strata[idx % 2];
        bgCtx.beginPath(); bgCtx.moveTo(0, sy);
        for (var x = 0; x <= W; x += 52) bgCtx.lineTo(x, sy + Math.sin(x * 0.014 + idx * 1.9) * 11);
        bgCtx.lineTo(W, H); bgCtx.lineTo(0, H); bgCtx.closePath(); bgCtx.fill();
      });

      for (var k = 0; k < 220; k++) {
        var px = (k * 97 + 31) % W;
        var py = SURFACE_Y + 16 + ((k * 131 + 17) % (H - SURFACE_Y - 24));
        bgCtx.fillStyle = k % 5 === 0 ? th.fleck : (k % 3 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.22)');
        bgCtx.beginPath();
        bgCtx.ellipse(px, py, 2.5 + (k % 5), 1.8 + (k % 3), (k % 6) * 0.5, 0, Math.PI * 2);
        bgCtx.fill();
      }

      for (var vein = 0; vein < 12; vein++) {
        var vx = 55 + (vein * 173) % (W-110), vy = SURFACE_Y + 35 + (vein * 89) % (H-SURFACE_Y-70);
        bgCtx.strokeStyle = "rgba(255,211,128,.13)"; bgCtx.lineWidth = 3; bgCtx.beginPath(); bgCtx.moveTo(vx,vy); bgCtx.lineTo(vx+22,vy-12); bgCtx.lineTo(vx+40,vy+5); bgCtx.stroke();
      }
      // Wooden mine shaft side pillars & glowing hanging lanterns
      bgCtx.fillStyle = '#3b1604';
      bgCtx.fillRect(0, SURFACE_Y, 18, H - SURFACE_Y);
      bgCtx.fillRect(W - 18, SURFACE_Y, 18, H - SURFACE_Y);
      bgCtx.fillStyle = '#78350f';
      bgCtx.fillRect(4, SURFACE_Y, 6, H - SURFACE_Y);
      bgCtx.fillRect(W - 12, SURFACE_Y, 6, H - SURFACE_Y);
      for (var by = SURFACE_Y + 76; by < H; by += 120) {
        bgCtx.fillStyle = '#451a03';
        bgCtx.fillRect(0, by, 24, 10); bgCtx.fillRect(W - 24, by, 24, 10);
        var lg1 = bgCtx.createRadialGradient(26, by + 16, 2, 26, by + 16, 44);
        lg1.addColorStop(0, th.lantern + '66'); lg1.addColorStop(1, 'rgba(0,0,0,0)');
        bgCtx.fillStyle = lg1; bgCtx.beginPath(); bgCtx.arc(26, by + 16, 44, 0, Math.PI * 2); bgCtx.fill();
        var lg2 = bgCtx.createRadialGradient(W - 26, by + 16, 2, W - 26, by + 16, 44);
        lg2.addColorStop(0, th.lantern + '66'); lg2.addColorStop(1, 'rgba(0,0,0,0)');
        bgCtx.fillStyle = lg2; bgCtx.beginPath(); bgCtx.arc(W - 26, by + 16, 44, 0, Math.PI * 2); bgCtx.fill();
        bgCtx.fillStyle = th.lantern;
        bgCtx.beginPath(); bgCtx.arc(26, by + 16, 4.5, 0, Math.PI * 2); bgCtx.arc(W - 26, by + 16, 4.5, 0, Math.PI * 2); bgCtx.fill();
      }

      // Classic wooden surface beam + iron mine rail
      bgCtx.fillStyle = '#451a03'; bgCtx.fillRect(0, SURFACE_Y - 10, W, 20);
      bgCtx.fillStyle = '#92400e'; bgCtx.fillRect(0, SURFACE_Y - 10, W, 5);
      bgCtx.fillStyle = '#e2e8f0'; bgCtx.fillRect(0, SURFACE_Y - 12, W, 3);
      bgCtx.fillStyle = '#475569'; bgCtx.fillRect(0, SURFACE_Y - 9, W, 2);
      for (var rx = 18; rx < W; rx += 48) {
        bgCtx.fillStyle = '#290f02'; bgCtx.fillRect(rx - 3, SURFACE_Y - 4, 6, 12);
        bgCtx.fillStyle = '#f59e0b';
        bgCtx.beginPath(); bgCtx.arc(rx, SURFACE_Y + 1, 2.2, 0, Math.PI * 2); bgCtx.fill();
      }
    }

    function makeMiner(id, x, col, accent) {
      return {
        id: id, x: x, y: SURFACE_Y - 10, col: col, accent: accent,
        angle: Math.PI / 2, angDir: id === 1 ? 1 : -1, angSpd: 1.22,
        state: 'swing', len: 48, maxLen: 1080,
        grabbed: null, haulCount: 0,
        score: 0, roundScore: 0, dynamite: 2,
        strengthTimer: 0, permStrength: false, clover: false, diamondPolish: false, rockBook: false, laserAim: false, magnet: false, nextExtraTime: 0,
        streak: 0, crankAng: 0, cheerT: 0, missT: 0, sweatT: 0, localDropLock: 0,
        aiCooldown: 0.4
      };
    }

    var p1 = makeMiner(1, W * 0.28, '#f97316', '#fde047');
    var p2 = makeMiner(2, W * 0.72, '#38bdf8', '#7dd3fc');

    container.innerHTML =
      '<div class="game-shell gm-classic-shell">' +
        '<div class="gm-brandbar"><span class="gm-brand-mark">⛏️ GOLD MINER</span><span class="gm-brand-note">WESTERN MINE · CLASSIC EDITION</span><span class="gm-brand-season">ĐÀO VÀNG</span></div>' +
        '<div class="game-subbar gm-subbar">' +
          '<div class="subbar-group gm-score-group">' +
            '<span class="pill-stat gm-score-pill gm-p1-score" style="border-color:rgba(249,115,22,0.65)">🤠 ' + P.name(mode, 1, 'Cam') + ': <strong id="gm-s1">$0</strong> · 🧨<strong id="gm-d1">2</strong></span>' +
            '<span class="pill-stat gm-score-pill gm-p2-score" id="gm-p2-pill" style="border-color:rgba(56,189,248,0.65)">🤠 ' + P.name(mode, 2, 'Xanh') + ': <strong id="gm-s2">$0</strong> · 🧨<strong id="gm-d2">2</strong></span>' +
            '<span class="pill-stat gm-goal-pill" id="gm-goal-pill">Mỏ <strong id="gm-rnd">1/3</strong> · 🎯 <strong id="gm-goal">$850</strong> · ⏱ <strong id="gm-time">60s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm active" data-gmsm="race">🏁 Đua 2P</button>' +
                '<button type="button" class="btn-sm" data-gmsm="campaign">🗺️ Chiến dịch (6 mỏ)</button>' +
                '<button type="button" class="btn-sm" data-gmsm="classic">⏳ Cổ điển 60s</button>'
              : '') +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-gmai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-gmai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-gmai="hard">Khó</button>'
              : mode === 'online'
                ? '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' +
                    (isHost ? 'Bạn: Trái (S/Space thả · W ném mìn)' : 'Bạn: Phải (↓/Space thả · ↑ ném mìn)') + '</span>'
                : '<span class="status-banner" id="gm-local-hint">P1: S/W · P2: ↓/↑</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap gm-cave-frame" id="gm-wrap">' +
          '<canvas id="gm-canvas" aria-label="Màn chơi Đào Vàng"></canvas>' +
          '<div class="canvas-overlay hidden" id="gm-overlay"></div>' +
        '</div>' +
        '<div class="gm-action-dock" id="gm-actions" style="display:flex;justify-content:center;gap:10px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm btn-go gm-action-primary" id="gm-btn-p1-drop" title="Thả móc câu (S hoặc Space)">⛏️ ' + (mode === 'local' ? 'P1 THẢ MÓC · S' : 'THẢ MÓC · SPACE') + '</button>' +
          '<button type="button" class="btn-sm gm-action-tnt" id="gm-btn-p1-tnt" title="Dùng thuốc nổ (W)">🧨 NÉM MÌN · ' + (mode === 'local' ? 'W' : 'W/↑') + '</button>' +
          (mode === 'local'
            ? '<button type="button" class="btn-sm btn-go" id="gm-btn-p2-drop" title="P2 thả móc (mũi tên xuống)">⛏️ P2 THẢ MÓC · ↓</button>' +
              '<button type="button" class="btn-sm gm-action-tnt" id="gm-btn-p2-tnt" title="P2 dùng thuốc nổ (mũi tên lên)">🧨 P2 NÉM MÌN · ↑</button>'
            : '') +
        '</div>' +
        '<div class="gm-footer-tip"><span>↘ Canh góc móc để kéo kho báu về xe</span><span>💎 Kim cương · 🪨 Đá nặng · 🧨 Thuốc nổ</span></div>' +
      '</div>';

    var canvas = container.querySelector('#gm-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#gm-overlay');
    var s1El = container.querySelector('#gm-s1');
    var s2El = container.querySelector('#gm-s2');
    var p2Pill = container.querySelector('#gm-p2-pill');
    var d1El = container.querySelector('#gm-d1');
    var d2El = container.querySelector('#gm-d2');
    var rndEl = container.querySelector('#gm-rnd');
    var goalEl = container.querySelector('#gm-goal');
    var goalPill = container.querySelector('#gm-goal-pill');
    var timeEl = container.querySelector('#gm-time');
    var lastHudSec = -1, lastS1 = -1, lastS2 = -1, lastD1 = -1, lastD2 = -1, lastHitGoal = false;

    function resize() {
      var wrap = container.querySelector('#gm-wrap');
      DuoArena.fitCanvas(canvas, ctx, wrap, W, H, { maxScale: 1.38, fitControls: true });
      var dpr = Math.min(2, canvas.width / W);
      if (Math.round(W * dpr) !== bgCache.width) {
        var layer = DuoArena.createOffscreen(W, H, { alpha: false, dpr: dpr });
        bgCache = layer.canvas;
        bgCtx = layer.ctx;
        mineBgTheme = -1;
        bakeMineBg(round - 1);
      }
      if (DuoArena.Pause.isPaused()) draw();
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.35, max: 1.35 });
    }

    function burst(x, y, col, n, ringR) {
      var count = DuoArena.Perf.lowFx ? Math.min(n || 14, 5) : (n || 14);
      for (var i = 0; i < count; i++) {
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 250;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.3, max: 0.75, col: col, r: 2.5 + Math.random() * 4 });
      }
      if (ringR && !DuoArena.Perf.lowFx) rings.push({ x: x, y: y, r: 10, maxR: ringR, col: col, life: 0.4, max: 0.4 });
    }

    function spawnMine(rnd) {
      items = [];
      var idSeq = 1;
      function place(type, r, val, weight, vx) {
        for (var tries = 0; tries < 95; tries++) {
          var minY = SURFACE_Y + 62 + (weight > 4.5 ? 74 : 0);
          var maxY = H - 34 - r;
          var x = 48 + r + Math.random() * (W - 96 - r * 2);
          var y = minY + Math.random() * Math.max(40, maxY - minY);
          var ok = true;
          for (var j = 0; j < items.length; j++) {
            var o = items[j];
            if (Math.hypot(x - o.x, y - o.y) < r + o.r + 14) { ok = false; break; }
          }
          if (ok) {
            items.push({ id: idSeq++, type: type, x: x, y: y, r: r, val: val, weight: weight, vx: vx || 0, alive: true, grabbedBy: 0, phase: Math.random() * 6.28 });
            return;
          }
        }
      }
      var tier = Math.min(6, rnd);
      var i;
      for (i = 0; i < 3 + Math.min(3, tier); i++) place('gold_big', 33, 500, 6.0, 0);
      for (i = 0; i < 5; i++) place('gold_med', 21, 250, 3.3, 0);
      for (i = 0; i < 6; i++) place('gold_sm', 13, 100, 1.5, 0);
      for (i = 0; i < 2 + Math.min(3, tier); i++) place('diamond', 12, 650, 1.2, 0);
      for (i = 0; i < (tier >= 2 ? 2 : 1); i++) place('chest', 21, 480, 3.8, 0);
      if (tier >= 3) {
        for (i = 0; i < Math.min(2, tier - 2); i++) place('meteor', 26, 900, 7.2, 0);
      }
      for (i = 0; i < 5 + Math.min(4, tier); i++) place('rock', 22 + Math.random() * 8, 25, 7.2, 0);
      for (i = 0; i < 3; i++) place('bag', 18, 0, 2.3, 0);
      for (i = 0; i < 1 + Math.min(3, tier); i++) place('tnt', 20, 5, 2.0, 0);
      for (i = 0; i < Math.min(3, tier); i++) place('mole', 16, 720, 1.4, (i % 2 === 0 ? 1 : -1) * (50 + tier * 9));
      place('skull', 15, 35, 2.2, 0);
      for (i = 0; i < 2; i++) place('bone', 14, 20, 1.8, 0);
    }

    function resetMinerForRound(m) {
      m.angle = Math.PI / 2;
      m.state = 'swing';
      m.len = 48;
      m.grabbed = null;
      m.roundScore = 0;
      m.dynamite = Math.min(6, m.dynamite + 1);
      m.strengthTimer = 0;
      m.streak = 0;
      m.cheerT = 0;
      m.missT = 0;
      m.localDropLock = 0;
    }

    function startRound(rnd) {
      round = rnd;
      roundStartScore = p1.score;
      var bonusTime = p1.nextExtraTime || 0;
      p1.nextExtraTime = 0;
      timeLeft = ROUND_TIME + bonusTime;
      roundPause = 0;
      inShop = false;
      stageSplashT = 1.65;
      thrownTnts = [];
      bakeMineBg(rnd - 1);
      p1.x = isSolo() ? W * 0.5 : W * 0.28;
      p2.x = W * 0.72;
      resetMinerForRound(p1);
      resetMinerForRound(p2);
      if (!isGuest) spawnMine(rnd);
      var totR = totalRoundsForMode();
      rndEl.textContent = totR >= 999 ? String(round) : (round + '/' + totR);
      if (goalEl) goalEl.textContent = '$' + goalForRound(round);
      if (p2Pill) p2Pill.classList.toggle('hidden', isSolo());
      var b2d = container.querySelector('#gm-btn-p2-drop');
      var b2t = container.querySelector('#gm-btn-p2-tnt');
      if (b2d) b2d.classList.toggle('hidden', isSolo());
      if (b2t) b2t.classList.toggle('hidden', isSolo());
      overlay.classList.add('hidden');
      syncHUD(true);
    }

    var SHOP_CATALOG = [
      { id: 'tnt',  icon: '🧨', name: 'Mìn Phá Đá (+2)',      price: 160, desc: 'Ném nổ tan đá tảng tức thì (tối đa 6)' },
      { id: 'str',  icon: '🧪', name: 'Nước Tăng Lực',        price: 300, desc: 'Kéo vàng đại & đá nhanh +65% suốt trận' },
      { id: 'dia',  icon: '💎', name: 'Đánh Bóng Kim Cương',  price: 320, desc: 'Kim cương, Chuột chũi & Thiên thạch +45% tiền' },
      { id: 'las',  icon: '🎯', name: 'Kính Ngắm Laser',      price: 220, desc: 'Hiện đường ngắm & khóa mục tiêu chuẩn xác' },
      { id: 'clv',  icon: '🍀', name: 'Cỏ 4 Lá May Mắn',      price: 190, desc: 'Túi ? luôn mở ra kho báu giá trị cao' },
      { id: 'rck',  icon: '📘', name: 'Sách Sưu Tầm Đá',      price: 140, desc: 'Đá thường bán được giá gấp 4 lần!' },
      { id: 'time', icon: '⏳', name: 'Đồng Hồ Cát (+15s)',   price: 210, desc: 'Cộng thêm +15 giây ở khu mỏ tiếp theo' },
      { id: 'mag',  icon: '🧲', name: 'Nam Châm Vàng',        price: 280, desc: 'Tăng +40% tầm bắt vàng, rương & kim cương' }
    ];

    function itemPriceForRound(it) {
      var mult = (subMode === 'race') ? 1 : (1 + Math.min(0.6, (round - 1) * 0.1));
      var p = Math.round((it.price * mult) / 10) * 10;
      if (it.id === shopSaleId) p = Math.round((p * 0.75) / 10) * 10;
      return Math.max(80, p);
    }

    function rollShopStock() {
      var pool = SHOP_CATALOG.filter(function (c) {
        if (isSolo() || c.id !== 'time') return true;
        return false; // Extra time is solo-only so 2P clock stays fair
      });
      // Always keep TNT available, pick 4 more rotating items
      var rest = pool.filter(function (c) { return c.id !== 'tnt'; });
      for (var i = rest.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp;
      }
      var picked = ['tnt'].concat(rest.slice(0, 4).map(function (c) { return c.id; }));
      shopOfferIds = picked;
      shopSaleId = picked[1 + Math.floor(Math.random() * Math.max(1, picked.length - 1))];
    }

    function awardGoalBonuses() {
      var goal = goalForRound(round);
      var msg = [];
      var list = isSolo() ? [p1] : [p1, p2];
      list.forEach(function (m) {
        if (m.score >= goal) {
          if (!isSolo()) {
            m.score += 250;
            msg.push(P.name(mode, m.id, m.id === 1 ? 'Cam' : 'Xanh') + ' đạt mục tiêu (+$250!)');
          } else {
            msg.push('Đạt mục tiêu Mỏ ' + round + ' ($' + goal + ') · ' + '★'.repeat(lastRoundStars));
          }
        }
      });
      return msg;
    }

    function applyShopBuy(m, id) {
      var item = SHOP_CATALOG.find(function (c) { return c.id === id; });
      if (!item) return false;
      var price = itemPriceForRound(item);
      if (m.score < price) return false;
      var owned = (id === 'str' && m.permStrength) || (id === 'dia' && m.diamondPolish) || (id === 'clv' && m.clover) ||
        (id === 'rck' && m.rockBook) || (id === 'las' && m.laserAim) || (id === 'mag' && m.magnet) ||
        (id === 'time' && m.nextExtraTime > 0) || (id === 'tnt' && m.dynamite >= 6);
      if (owned) return false;
      m.score -= price;
      if (id === 'tnt') m.dynamite = Math.min(6, m.dynamite + 2);
      else if (id === 'str') m.permStrength = true;
      else if (id === 'dia') m.diamondPolish = true;
      else if (id === 'las') m.laserAim = true;
      else if (id === 'clv') m.clover = true;
      else if (id === 'rck') m.rockBook = true;
      else if (id === 'mag') m.magnet = true;
      else if (id === 'time') m.nextExtraTime = 15;
      if (DuoArena.SFX.buy) DuoArena.SFX.buy(); else DuoArena.SFX.gem();
      syncHUD(true);
      return true;
    }

    function renderShopOverlay() {
      var myMiner = isGuest ? p2 : p1;
      var shopQuotes = [
        'Hàng mới về theo từng mỏ — có món đang giảm giá 25% kìa!',
        'Sắp xuống sâu hơn rồi, sắm Nước Tăng Lực hoặc Nam Châm Vàng đi!',
        'Kính Laser & Đánh Bóng Kim Cương giúp hốt bạc cực nhanh!'
      ];
      var quote = shopQuotes[(round - 1) % shopQuotes.length];
      var nextName = MINE_THEMES[round % MINE_THEMES.length].name;
      var html = '<div class="overlay-panel" style="max-width:740px;background:linear-gradient(180deg,#29160a,#1a0d06);border:2px solid #d97706">' +
        '<div style="display:flex;align-items:center;gap:12px;background:rgba(120,53,15,0.45);border:1px solid rgba(251,191,36,0.35);border-radius:14px;padding:10px 14px;margin-bottom:10px;text-align:left">' +
          '<div style="font-size:40px;line-height:1">🧔‍♂️</div>' +
          '<div><div style="font-weight:800;color:#fde047;font-size:15px">TIỆM TẠP HÓA ÔNG CHỦ MỎ — XONG MỎ ' + round + '</div>' +
          '<div style="font-size:12.5px;color:#fed7aa">"' + quote + '"</div></div>' +
        '</div>' +
        (shopBonusesCache.length ? '<div style="font-size:12.5px;color:#34d399;font-weight:800;margin-bottom:6px">🏆 ' + shopBonusesCache.join(' · ') + '</div>' : '') +
        '<p style="margin:0 0 10px">Ngân sách: <strong style="color:#fb923c">' + (isSolo() ? 'Bạn' : P.name(mode, 1, 'Cam')) + ': $' + p1.score + '</strong>' +
        (isSolo() ? (' · Mục tiêu Mỏ ' + (round + 1) + ': <strong style="color:#fde047">$' + goalForRound(round + 1) + '</strong>') : (' · <strong style="color:#38bdf8">' + P.name(mode, 2, 'Xanh') + ': $' + p2.score + '</strong>')) + '</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:9px;text-align:left;margin-bottom:14px">';

      var offerList = SHOP_CATALOG.filter(function (c) { return shopOfferIds.indexOf(c.id) !== -1; });
      offerList.forEach(function (it) {
        var price = itemPriceForRound(it);
        var isSale = it.id === shopSaleId;
        var checkOwned = function (m) {
          return (it.id === 'str' && m.permStrength) || (it.id === 'dia' && m.diamondPolish) || (it.id === 'clv' && m.clover) ||
            (it.id === 'rck' && m.rockBook) || (it.id === 'las' && m.laserAim) || (it.id === 'mag' && m.magnet) ||
            (it.id === 'time' && m.nextExtraTime > 0) || (it.id === 'tnt' && m.dynamite >= 6);
        };
        var ownedM = checkOwned(myMiner);
        var canM = !ownedM && myMiner.score >= price;
        var statusTag = ownedM ? '<span style="color:#34d399;font-size:10.5px;font-weight:800">Đã có</span>'
          : (canM ? '<span style="color:#fde047;font-size:10.5px;font-weight:800">Đủ tiền</span>'
                  : '<span style="color:#f87171;font-size:10.5px;font-weight:800">Thiếu $' + (price - myMiner.score) + '</span>');
        html += '<div style="background:rgba(15,23,42,0.9);border:1.5px solid ' + (isSale ? 'rgba(249,115,22,0.8)' : (canM ? 'rgba(250,204,21,0.55)' : 'rgba(148,163,184,0.2)')) + ';border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:5px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px">' +
            '<span style="font-weight:800;font-size:13px;color:#fef3c7">' + it.icon + ' ' + it.name + '</span>' +
            '<span style="font-weight:800;font-size:12px;color:' + (isSale ? '#fb923c' : '#fde047') + '">' + (isSale ? '🔥' : '') + '$' + price + '</span>' +
          '</div>' +
          '<div style="font-size:11.3px;color:#cbd5e1;flex:1">' + it.desc + '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' + statusTag + (isSale ? '<span style="font-size:10px;background:#ea580c;color:#fff;padding:1px 6px;border-radius:999px;font-weight:800">-25%</span>' : '') + '</div>' +
          '<button type="button" class="btn-sm' + (canM ? ' btn-go' : '') + '" data-gmshop1="' + it.id + '"' + (canM ? '' : ' disabled') + '>' +
          (ownedM ? '✅ Đã trang bị' : ('Mua ngay ($' + price + ')' + (mode === 'local' && !isSolo() ? ' · P1' : ''))) + '</button>' +
          (mode === 'local' && !isSolo()
            ? (function () {
                var o2 = checkOwned(p2), c2 = !o2 && p2.score >= price;
                return '<button type="button" class="btn-sm' + (c2 ? ' active' : '') + '" data-gmshop2="' + it.id + '"' + (c2 ? '' : ' disabled') + '>' +
                  (o2 ? '✅ P2 đã có' : ('P2 Mua $' + price)) + '</button>';
              })()
            : '') +
        '</div>';
      });
      html += '</div><div class="overlay-actions">' +
        (isGuest
          ? '<span style="color:#7dd3fc;font-weight:700;font-size:13px">Bạn có thể mua đồ thoải mái — Chủ phòng sẽ bấm xuống Mỏ ' + (round + 1) + '!</span>'
          : '<button type="button" class="btn-primary" id="gm-next-mine">⛏️ Xuống Mỏ ' + (round + 1) + ': ' + nextName + ' ▶</button>') +
        '</div></div>';
      overlay.innerHTML = html;
      overlay.classList.remove('hidden');

      overlay.querySelectorAll('[data-gmshop1]').forEach(function (b) {
        b.onclick = function () {
          var id = b.dataset.gmshop1;
          if (isGuest) {
            DuoArena.Net.send({ type: 'gm_shop_buy', id: id, force: 1 });
          } else {
            if (applyShopBuy(p1, id)) {
              if (isHost) DuoArena.Net.send({ type: 'gm_shop_sync', s1: p1.score, s2: p2.score, d1: p1.dynamite, d2: p2.dynamite, b1: packBuffs(p1), b2: packBuffs(p2), force: 1 });
              renderShopOverlay();
            }
          }
        };
      });
      overlay.querySelectorAll('[data-gmshop2]').forEach(function (b) {
        b.onclick = function () { if (applyShopBuy(p2, b.dataset.gmshop2)) renderShopOverlay(); };
      });
      var nextBtn = overlay.querySelector('#gm-next-mine');
      if (nextBtn) {
        nextBtn.onclick = function () {
          startRound(round + 1);
          if (isHost) DuoArena.Net.send({ type: 'gm_next', r: round, force: 1 });
        };
      }
    }

    function packBuffs(m) {
      return (m.permStrength ? 1 : 0) | (m.diamondPolish ? 2 : 0) | (m.clover ? 4 : 0) | (m.rockBook ? 8 : 0) | (m.laserAim ? 16 : 0) | (m.magnet ? 32 : 0);
    }
    function applyBuffs(m, mask) {
      m.permStrength = !!(mask & 1); m.diamondPolish = !!(mask & 2);
      m.clover = !!(mask & 4); m.rockBook = !!(mask & 8); m.laserAim = !!(mask & 16); m.magnet = !!(mask & 32);
    }

    function openBetweenRoundShop() {
      rollShopStock();
      shopBonusesCache = awardGoalBonuses();
      syncHUD(true);
      inShop = true;
      DuoArena.SFX.portal();
      if (!isSolo() && mode === 'ai') {
        if (p2.score >= 300 && !p2.permStrength) applyShopBuy(p2, 'str');
        else if (p2.score >= 320 && !p2.diamondPolish) applyShopBuy(p2, 'dia');
        else if (p2.score >= 160 && p2.dynamite < 4) applyShopBuy(p2, 'tnt');
      }
      if (isHost) {
        DuoArena.Net.send({
          type: 'gm_shop_open', r: round, bn: shopBonusesCache, offers: shopOfferIds, sale: shopSaleId,
          s1: p1.score, s2: p2.score, d1: p1.dynamite, d2: p2.dynamite, b1: packBuffs(p1), b2: packBuffs(p2), force: 1
        });
      }
      renderShopOverlay();
    }

    function restartMatch(broadcast) {
      p1 = makeMiner(1, isSolo() ? W * 0.5 : W * 0.28, '#f97316', '#fde047');
      p2 = makeMiner(2, W * 0.72, '#38bdf8', '#7dd3fc');
      p1.dynamite = 1; p2.dynamite = 1;
      winner = 0; inShop = false; shakeMag = 0; particles = []; rings = []; floats = []; thrownTnts = [];
      startRound(1);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'gm_restart', force: 1 });
    }

    function syncHUD(force) {
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (force || sec !== lastHudSec) { if (!force && sec > 0 && sec <= 5) DuoArena.SFX.tick(); lastHudSec = sec; timeEl.textContent = sec + 's'; }
      if (force || p1.score !== lastS1) { lastS1 = p1.score; s1El.textContent = '$' + p1.score; }
      if (force || p2.score !== lastS2) { lastS2 = p2.score; s2El.textContent = '$' + p2.score; }
      if (force || p1.dynamite !== lastD1) { lastD1 = p1.dynamite; d1El.textContent = String(p1.dynamite); }
      if (force || p2.dynamite !== lastD2) { lastD2 = p2.dynamite; d2El.textContent = String(p2.dynamite); }
      if (goalPill) {
        var g = goalForRound(round);
        var hitGoal = isSolo() ? (p1.score >= g) : (p1.score >= g || p2.score >= g);
        if (force || hitGoal !== lastHitGoal) {
          lastHitGoal = hitGoal;
          goalPill.style.borderColor = hitGoal ? 'rgba(34,197,94,0.85)' : '';
        }
      }
    }

    function triggerDrop(m) {
      if (winner || roundPause > 0 || inShop) return;
      if (m.state === 'swing') {
        m.state = 'extend';
        if (DuoArena.SFX.hookLaunch) DuoArena.SFX.hookLaunch();
        else DuoArena.SFX.shoot();
      }
    }

    function triggerDynamite(m) {
      if (winner || roundPause > 0 || inShop) return;
      if (m.state === 'retract' && m.grabbed && m.dynamite > 0) {
        m.dynamite--;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        thrownTnts.push({ sx: m.x, sy: m.y, tx: hx, ty: hy, t: 0, dur: 0.16 });
        var it = m.grabbed;
        it.alive = false; it.grabbedBy = 0; m.grabbed = null;
        shakeMag = Math.max(shakeMag, 11);
        burst(hx, hy, '#fb923c', 28, 86);
        burst(hx, hy, '#fef08a', 14, 52);
        addFloat(hx, hy - 14, '💥 NỔ MÌN!', '#fb923c');
        DuoArena.SFX.explode();
        syncHUD(true);
      }
    }

    function detonateTNT(tntItem) {
      if (!tntItem || !tntItem.alive) return;
      tntItem.alive = false;
      shakeMag = Math.max(shakeMag, 16);
      burst(tntItem.x, tntItem.y, '#ef4444', 38, 132);
      burst(tntItem.x, tntItem.y, '#fde047', 22, 85);
      addFloat(tntItem.x, tntItem.y - 16, '💥 BOOM!', '#ef4444');
      DuoArena.SFX.explode();
      for (var i = 0; i < items.length; i++) {
        var o = items[i];
        if (!o.alive || o === tntItem) continue;
        if (Math.hypot(o.x - tntItem.x, o.y - tntItem.y) < 132) {
          if (o.grabbedBy) {
            if (p1.grabbed === o) p1.grabbed = null;
            if (p2.grabbed === o) p2.grabbed = null;
            o.grabbedBy = 0;
          }
          if (o.type === 'tnt') detonateTNT(o);
          else { o.alive = false; burst(o.x, o.y, '#94a3b8', 10, 0); }
        }
      }
    }

    function updateMiner(m, dt) {
      if (m.strengthTimer > 0) m.strengthTimer = Math.max(0, m.strengthTimer - dt);
      if (m.cheerT > 0) m.cheerT = Math.max(0, m.cheerT - dt);
      if (m.missT > 0) m.missT = Math.max(0, m.missT - dt);
      if (m.state === 'swing') {
        m.angle += m.angDir * m.angSpd * dt;
        if (m.angle > Math.PI - 0.18) { m.angle = Math.PI - 0.18; m.angDir = -1; }
        if (m.angle < 0.18) { m.angle = 0.18; m.angDir = 1; }
      } else if (m.state === 'extend') {
        m.len += 620 * dt;
        m.crankAng += 14 * dt;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        if (hx < 18 || hx > W - 18 || hy > H - 12 || m.len >= m.maxLen) {
          m.state = 'retract';
          m.streak = 0;
          m.missT = 0.45;
          shakeMag = Math.max(shakeMag, 3);
          addFloat(Math.max(54, Math.min(W - 54, hx)), Math.min(H - 28, hy), 'Hụt rồi!', '#94a3b8');
          DuoArena.SFX.miss();
        } else {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (!it.alive || it.grabbedBy) continue;
            var isTreasure = it.type.indexOf('gold') === 0 || it.type === 'diamond' || it.type === 'chest' || it.type === 'meteor';
            var grabPad = (m.magnet && isTreasure) ? 22 : 12;
            if (Math.hypot(hx - it.x, hy - it.y) <= it.r + grabPad) {
              if (it.type === 'tnt') {
                detonateTNT(it);
                m.state = 'retract';
              } else {
                it.grabbedBy = m.id;
                m.grabbed = it;
                m.state = 'retract';
                burst(it.x, it.y, it.type === 'diamond' ? '#38bdf8' : (it.type === 'meteor' ? '#e879f9' : '#fde68a'), 12, 28);
                if (it.type === 'diamond' || it.type === 'mole' || it.type === 'meteor') DuoArena.SFX.gem();
                else if (it.type === 'rock' || it.type === 'bone' || it.type === 'skull') {
                  if (DuoArena.SFX.stoneClink) DuoArena.SFX.stoneClink(); else DuoArena.SFX.hit();
                } else if (DuoArena.SFX.clawHit) DuoArena.SFX.clawHit();
                else DuoArena.SFX.hit();
              }
              break;
            }
          }
        }
      } else if (m.state === 'retract') {
        var spd = 610;
        if (m.grabbed) {
          var boost = (m.strengthTimer > 0 ? 1.85 : 1) * (m.permStrength ? 1.65 : 1);
          spd = Math.max(76, (490 / m.grabbed.weight) * boost);
          if (m.grabbed.weight >= 3.4) {
            m.sweatT += dt;
            if (animT - lastStrainSfx > 0.46) {
              lastStrainSfx = animT;
              if (DuoArena.SFX.heavyPull) DuoArena.SFX.heavyPull();
            }
            if (m.sweatT >= 0.26) {
              m.sweatT = 0;
              particles.push({ x: m.x + (Math.random() - 0.5) * 18, y: SURFACE_Y - 72, vx: (Math.random() - 0.5) * 60, vy: -70 - Math.random() * 40, life: 0.42, max: 0.42, col: '#bae6fd', r: 3 });
              particles.push({ x: m.grabbed.x + (Math.random() - 0.5) * 16, y: m.grabbed.y + 8, vx: (Math.random() - 0.5) * 50, vy: 25, life: 0.35, max: 0.35, col: '#92400e', r: 2.5 });
            }
          }
        }
        m.len -= spd * dt;
        m.crankAng -= (spd / 42) * dt;
        if (m.grabbed) {
          m.grabbed.x = m.x + Math.cos(m.angle) * (m.len + m.grabbed.r * 0.52);
          m.grabbed.y = m.y + Math.sin(m.angle) * (m.len + m.grabbed.r * 0.52);
        }
        if (m.len <= 48) {
          m.len = 48;
          m.state = 'swing';
          if (m.grabbed) {
            var got = m.grabbed;
            got.alive = false; got.grabbedBy = 0; m.grabbed = null;
            var earned = got.val;
            if (got.type === 'bag') {
              var roll = Math.random();
              if (m.clover || roll < 0.44) {
                earned = (m.clover ? 580 : 360) + Math.floor(Math.random() * 440);
                addFloat(m.x, m.y + 24, '🎁 +$' + earned + '!', '#fde047');
              } else if (roll < 0.7) {
                m.strengthTimer = 16; earned = 140;
                addFloat(m.x, m.y + 24, '💪 SIÊU SỨC MẠNH!', '#34d399');
              } else if (roll < 0.88) {
                m.dynamite = Math.min(6, m.dynamite + 1); earned = 150;
                addFloat(m.x, m.y + 24, '🧨 +1 MÌN & +$150!', '#fb923c');
              } else {
                timeLeft += 8; earned = 120;
                addFloat(m.x, m.y + 24, '⏳ +8 GIÂY & +$120!', '#38bdf8');
              }
            } else {
              if ((got.type === 'diamond' || got.type === 'mole' || got.type === 'meteor') && m.diamondPolish) earned = Math.round(earned * 1.45);
              if (got.type === 'rock' && m.rockBook) earned *= 4;
              if (got.type !== 'rock' && got.type !== 'bone' && got.type !== 'skull') {
                m.streak += (got.type === 'chest' ? 2 : 1);
                m.haulCount++;
                var bonus = m.streak >= 3 ? Math.round(earned * 0.2) : 0;
                earned += bonus;
                m.cheerT = 0.75;
                var labelCol = got.type === 'meteor' ? '#e879f9' : (got.type === 'diamond' || got.type === 'mole' ? '#38bdf8' : '#fde047');
                addFloat(m.x, m.y + 24, '+$' + earned + (bonus ? ' 🔥x' + m.streak : ''), labelCol);
              } else {
                m.streak = 0;
                addFloat(m.x, m.y + 24, '+$' + earned, '#cbd5e1');
              }
            }
            m.score += earned;
            m.roundScore += earned;
            burst(m.x, m.y + 18, m.accent, 18, 38);
            if (got.type === 'rock' || got.type === 'bone' || got.type === 'skull') {
              if (DuoArena.SFX.heavyOre) DuoArena.SFX.heavyOre(); else DuoArena.SFX.move();
            } else if (DuoArena.SFX.cashPickup) DuoArena.SFX.cashPickup();
            else DuoArena.SFX.gold();
            syncHUD(true);
          }
        }
      }
    }

    function updateAI(dt) {
      if (isSolo()) return;
      if (p2.state === 'retract' && p2.grabbed && p2.grabbed.type === 'rock' && p2.dynamite > 0 && aiLevel !== 'easy') {
        triggerDynamite(p2);
        return;
      }
      if (p2.state !== 'swing') return;
      p2.aiCooldown -= dt;
      if (p2.aiCooldown > 0) return;

      var tol = aiLevel === 'hard' ? 0.05 : (aiLevel === 'medium' ? 0.088 : 0.14);
      var dx = Math.cos(p2.angle), dy = Math.sin(p2.angle);
      var bestVal = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.alive || it.grabbedBy || it.type === 'rock' || it.type === 'tnt' || it.type === 'bone' || it.type === 'skull') continue;
        var rx = it.x - p2.x, ry = it.y - p2.y;
        var dist = Math.hypot(rx, ry);
        if (dist > p2.maxLen - 10) continue;
        var dot = (rx * dx + ry * dy) / dist;
        if (dot > Math.cos(tol)) {
          var blocked = false;
          for (var j = 0; j < items.length; j++) {
            var o = items[j];
            if (!o.alive || o === it || o.grabbedBy) continue;
            var ox = o.x - p2.x, oy = o.y - p2.y;
            var proj = ox * dx + oy * dy;
            if (proj > 0 && proj < dist) {
              var perp = Math.abs(ox * (-dy) + oy * dx);
              if (perp < o.r + 10) {
                if (o.type === 'rock' || o.type === 'tnt') blocked = true;
                break;
              }
            }
          }
          if (!blocked) {
            var sc = (it.val || 360) / Math.max(1, it.weight);
            if (sc > bestVal) bestVal = sc;
          }
        }
      }
      var threshold = aiLevel === 'hard' ? 62 : (aiLevel === 'medium' ? 44 : 24);
      if (bestVal >= threshold) {
        triggerDrop(p2);
        p2.aiCooldown = aiLevel === 'hard' ? 0.12 : (aiLevel === 'medium' ? 0.25 : 0.45);
      }
    }

    function finishMatch(soloFailed) {
      var stars = 0;
      if (isSolo()) {
        winner = soloFailed ? 2 : 1;
        var goal = goalForRound(round);
        if (!soloFailed) {
          stars = (p1.score >= goal * 1.4 || timeLeft >= 10) ? 3 : (p1.score >= goal * 1.15 ? 2 : 1);
          if (DuoArena.Progress) {
            DuoArena.Progress.saveStage('goldminer', round - 1, { cleared: true, stars: stars, bestScore: p1.score });
            DuoArena.Progress.recordMatch('goldminer', { won: true, score: p1.score });
            if (subMode === 'campaign' && round >= 6) {
              DuoArena.Progress.awardAchievement('goldminer', 'gm_campaign6', 'Vua Đào Vàng Chiến Dịch (6/6 Mỏ)');
            }
          }
          DuoArena.SFX.win();
        } else {
          if (DuoArena.Progress) DuoArena.Progress.recordMatch('goldminer', { lost: true, score: p1.score });
          DuoArena.SFX.die();
        }
        var titleSolo = soloFailed
          ? ('⛏️ CHƯA ĐẠT MỤC TIÊU MỎ ' + round)
          : (subMode === 'campaign' ? '🏆 HOÀN THÀNH CHIẾN DỊCH 6 MỎ!' : '🏆 KỶ LỤC CỔ ĐIỂN!');
        var subSolo = soloFailed
          ? ('Cần đạt $' + goal + ' để đi tiếp (Bạn đạt $' + p1.score + ').')
          : ('Bạn đã chinh phục toàn bộ 6 khu mỏ huyền thoại!');
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: soloFailed ? 0 : stars,
          title: titleSolo,
          subtitle: subSolo,
          stats: [
            { label: 'Tổng tài sản', value: '$' + p1.score },
            { label: 'Mỏ đạt được', value: 'Mỏ ' + round },
            { label: 'Kho báu kéo được', value: String(p1.haulCount) },
            { label: 'Thời gian dư', value: Math.ceil(timeLeft) + 's' }
          ],
          actions: [
            { id: 'gm-rematch', label: '⛏️ Chơi lại từ Mỏ 1', cls: 'btn-primary' },
            ...(soloFailed && subMode === 'campaign' ? [{ id: 'gm-retry-stage', label: '🔄 Thử lại Mỏ ' + round, cls: 'btn-secondary' }] : [])
          ]
        });
        overlay.classList.remove('hidden');
        overlay.querySelector('#gm-rematch').onclick = function () { restartMatch(true); };
        var rSt = overlay.querySelector('#gm-retry-stage');
        if (rSt) rSt.onclick = function () { winner = 0; p1.score = roundStartScore; startRound(round); };
        return;
      }

      if (!isGuest) awardGoalBonuses();
      syncHUD(true);
      winner = p1.score > p2.score ? 1 : (p2.score > p1.score ? 2 : 3);
      var mySide = isGuest ? 2 : 1;
      var myScore = isGuest ? p2.score : p1.score;
      stars = winner === mySide ? (myScore >= 3800 ? 3 : 2) : (winner === 3 ? 2 : 1);
      if (DuoArena.Progress) {
        DuoArena.Progress.recordMatch('goldminer', { won: winner === mySide, draw: winner === 3, lost: winner !== mySide && winner !== 3, score: myScore });
      }
      DuoArena.SFX.win();
      var title = winner === 3 ? '🤝 HÒA NHAU!' : P.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML = DuoArena.UI.renderResultPanel({
        stars: stars,
        title: title,
        subtitle: 'Tổng tài sản sau 3 khu mỏ vàng',
        stats: [
          { label: P.name(mode, 1, 'Cam'), value: '$' + p1.score },
          { label: P.name(mode, 2, 'Xanh'), value: '$' + p2.score },
          { label: 'Kho báu kéo', value: p1.haulCount + ' vs ' + p2.haulCount }
        ],
        actions: [{ id: 'gm-rematch', label: '⛏️ Đào ván mới', cls: 'btn-primary' }]
      });
      if (isHost) {
        DuoArena.Net.send({
          type: 'gm_st', force: 1, r: round, t: 0, w: winner,
          p1: [Math.round(p1.angle * 100), Math.round(p1.len), p1.score, p1.dynamite, (p1.strengthTimer > 0 || p1.permStrength) ? 1 : 0, 0, p1.state, packBuffs(p1)],
          p2: [Math.round(p2.angle * 100), Math.round(p2.len), p2.score, p2.dynamite, (p2.strengthTimer > 0 || p2.permStrength) ? 1 : 0, 0, p2.state, packBuffs(p2)],
          it: []
        });
      }
      overlay.classList.remove('hidden');
      overlay.querySelector('#gm-rematch').onclick = function () { restartMatch(true); };
    }

    function step(dt) {
      animT += dt;
      if (stageSplashT > 0) stageSplashT = Math.max(0, stageSplashT - dt);
      for (var cl = 0; cl < (DuoArena.Perf.lowFx ? 0 : clouds.length); cl++) {
        clouds[cl].x += clouds[cl].spd * dt;
        if (clouds[cl].x > W + 80) clouds[cl].x = -80;
      }
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 28);
      for (var tt = thrownTnts.length - 1; tt >= 0; tt--) {
        thrownTnts[tt].t += dt;
        if (thrownTnts[tt].t >= thrownTnts[tt].dur) thrownTnts.splice(tt, 1);
      }
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 290 * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var r = rings.length - 1; r >= 0; r--) {
        rings[r].life -= dt;
        if (rings[r].life <= 0) rings.splice(r, 1);
      }
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 34 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      if (winner || inShop) return;
      if (isGuest) {
        if (p2.localDropLock > 0) p2.localDropLock = Math.max(0, p2.localDropLock - dt);
        [p1, p2].forEach(function (m) {
          var isLocalExt = (m === p2 && p2.localDropLock > 0 && m.state === 'extend');
          if (m.state === 'swing' && typeof m.tAngle === 'number') {
            var aDiff = m.tAngle - m.angle;
            if (Math.abs(aDiff) > 0.35) m.angle = m.tAngle;
            else m.angle = DuoArena.smooth(m.angle, m.tAngle, dt, 24);
          } else if (!isLocalExt && typeof m.tAngle === 'number') {
            m.angle = DuoArena.smooth(m.angle, m.tAngle, dt, 28);
          }
          var prevL = m.len;
          if (m.state === 'extend') m.len += 620 * dt;
          if (!isLocalExt && typeof m.tLen === 'number') m.len = DuoArena.smooth(m.len, m.tLen, dt, 24);
          m.crankAng += (m.len - prevL) * 0.1;
        });
        for (var gi = 0; gi < items.length; gi++) {
          var git = items[gi];
          if (typeof git.tx === 'number') {
            if (git.type === 'mole' && git.vx) git.x += git.vx * 55 * dt;
            git.x = DuoArena.smooth(git.x, git.tx, dt, 22);
            git.y = DuoArena.smooth(git.y, git.ty, dt, 22);
          }
        }
        return;
      }

      if (roundPause > 0) {
        roundPause -= dt;
        if (roundPause <= 0) {
          if (round < totalRoundsForMode()) startRound(round + 1);
          else finishMatch(false);
        }
        return;
      }

      for (var k = 0; k < items.length; k++) {
        var it = items[k];
        if (it.alive && !it.grabbedBy && it.type === 'mole') {
          it.x += it.vx * dt;
          if (Math.random() < 0.14) {
            particles.push({ x: it.x - Math.sign(it.vx) * 14, y: it.y + 10, vx: -Math.sign(it.vx) * 20, vy: -20, life: 0.3, max: 0.3, col: '#92400e', r: 2.5 });
          }
          if (it.x < 46) { it.x = 46; it.vx = Math.abs(it.vx); }
          if (it.x > W - 46) { it.x = W - 46; it.vx = -Math.abs(it.vx); }
        }
      }

      if (!isSolo() && mode === 'ai') updateAI(dt);
      updateMiner(p1, dt);
      if (!isSolo()) updateMiner(p2, dt);

      timeLeft -= dt;
      var anyValuable = false;
      for (var v = 0; v < items.length; v++) {
        if (items[v].alive && items[v].type !== 'rock' && items[v].type !== 'tnt' && items[v].type !== 'bone' && items[v].type !== 'skull') { anyValuable = true; break; }
      }
      if (timeLeft <= 0 || !anyValuable) {
        timeLeft = Math.max(0, timeLeft);
        if (isSolo()) {
          var gTarget = goalForRound(round);
          if (p1.score < gTarget) {
            finishMatch(true);
            return;
          }
          lastRoundStars = (p1.score >= gTarget * 1.4 || timeLeft >= 10) ? 3 : (p1.score >= gTarget * 1.15 ? 2 : 1);
          if (DuoArena.Progress) {
            DuoArena.Progress.saveStage('goldminer', round - 1, { cleared: true, stars: lastRoundStars, bestScore: p1.score });
          }
          if (DuoArena.SFX.starEarn) DuoArena.SFX.starEarn(lastRoundStars - 1);
          if (round < totalRoundsForMode()) openBetweenRoundShop();
          else finishMatch(false);
        } else {
          if (round < totalRoundsForMode()) openBetweenRoundShop();
          else finishMatch(false);
        }
      }
      syncHUD(false);

      if (isHost) {
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.025 : 0.04)) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'gm_st',
            r: round, t: Math.round(timeLeft * 10) / 10, w: winner,
            p1: [Math.round(p1.angle * 100), Math.round(p1.len), p1.score, p1.dynamite, (p1.strengthTimer > 0 || p1.permStrength) ? 1 : 0, p1.grabbed ? 1 : 0, p1.state, packBuffs(p1)],
            p2: [Math.round(p2.angle * 100), Math.round(p2.len), p2.score, p2.dynamite, (p2.strengthTimer > 0 || p2.permStrength) ? 1 : 0, p2.grabbed ? 1 : 0, p2.state, packBuffs(p2)],
            it: items.filter(function (o) { return o.alive; }).map(function (o) {
              return [o.id, o.type, Math.round(o.x), Math.round(o.y), Math.round(o.r), o.vx > 0 ? 1 : (o.vx < 0 ? -1 : 0)];
            })
          });
        }
      }
    }

    var gmItemGrads = {};
    function getGmGrad(key, fn) {
      if (!gmItemGrads[key]) gmItemGrads[key] = fn();
      return gmItemGrads[key];
    }
    function drawItem(it) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath(); ctx.ellipse(3, it.r * 0.68, it.r * 0.92, it.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();

      if (it.type.indexOf('gold') === 0) {
        var g = getGmGrad('g_' + Math.round(it.r), function () {
          var gr = ctx.createRadialGradient(-it.r * 0.35, -it.r * 0.38, 2, 0, 0, it.r * 1.18);
          gr.addColorStop(0, '#fefce8'); gr.addColorStop(0.32, '#facc15'); gr.addColorStop(0.68, '#d97706'); gr.addColorStop(1, '#713f12'); return gr;
        });
        ctx.fillStyle = g;
        ctx.beginPath();
        for (var a = 0; a < 8; a++) {
          var ang = (a / 8) * Math.PI * 2 + 0.18;
          var rad = it.r * (a % 2 === 0 ? 1.06 : 0.84);
          if (a === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.46, -it.r * 0.14); ctx.lineTo(-it.r * 0.14, -it.r * 0.56);
        ctx.lineTo(it.r * 0.28, -it.r * 0.28); ctx.lineTo(-it.r * 0.06, 0.06 * it.r);
        ctx.closePath(); ctx.fill();
        var glint = Math.max(0, Math.sin(animT * 3.8 + (it.phase || 0)) - 0.55) * 2.2;
        if (!DuoArena.Perf.lowFx && glint > 0.05 && DuoArena.FX) DuoArena.FX.drawSparkle(ctx, -it.r * 0.24, -it.r * 0.3, it.r * 0.36 * glint, '#ffffff', Math.min(1, glint));
      } else if (it.type === 'chest') {
        DuoArena.drawGlow(ctx, 0, 0, '#facc15', it.r * 1.9);
        ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(-it.r * 0.95, -it.r * 0.72, it.r * 1.9, it.r * 1.44, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b45309'; ctx.fillRect(-it.r * 0.95, -it.r * 0.72, it.r * 1.9, it.r * 0.52);
        ctx.fillStyle = '#fde047'; ctx.fillRect(-it.r * 0.95, -2.5, it.r * 1.9, 5);
        ctx.beginPath(); ctx.roundRect(-5, -6, 10, 11, 2); ctx.fill();
      } else if (it.type === 'meteor') {
        DuoArena.drawGlow(ctx, 0, 0, '#e879f9', it.r * 2.1);
        var mg = getGmGrad('m_' + Math.round(it.r), function () {
          var gr = ctx.createRadialGradient(-6, -6, 3, 0, 0, it.r * 1.15);
          gr.addColorStop(0, '#fdf4ff'); gr.addColorStop(0.35, '#e879f9'); gr.addColorStop(0.7, '#7e22ce'); gr.addColorStop(1, '#1e1b4b'); return gr;
        });
        ctx.fillStyle = mg;
        ctx.beginPath();
        for (var mi = 0; mi < 9; mi++) {
          var ma = (mi / 9) * Math.PI * 2 + 0.1;
          var mr = it.r * (mi % 2 === 0 ? 1.08 : 0.78);
          if (mi === 0) ctx.moveTo(Math.cos(ma) * mr, Math.sin(ma) * mr);
          else ctx.lineTo(Math.cos(ma) * mr, Math.sin(ma) * mr);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 2.2; ctx.stroke();
        if (DuoArena.FX) DuoArena.FX.drawSparkle(ctx, -5, -7, 9 + Math.sin(animT * 6) * 3, '#ffffff', 0.9);
      } else if (it.type === 'diamond') {
        DuoArena.drawGlow(ctx, 0, 0, '#38bdf8', it.r * 2.1);
        var dg = getGmGrad('d_' + Math.round(it.r), function () {
          var gr = ctx.createLinearGradient(-it.r, -it.r, it.r, it.r);
          gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.32, '#bae6fd'); gr.addColorStop(0.66, '#0284c7'); gr.addColorStop(1, '#082f49'); return gr;
        });
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.68, -it.r * 0.86); ctx.lineTo(it.r * 0.68, -it.r * 0.86);
        ctx.lineTo(it.r * 1.18, -it.r * 0.14); ctx.lineTo(0, it.r * 1.16); ctx.lineTo(-it.r * 1.18, -it.r * 0.14);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 1.8; ctx.stroke();
        var dGlint = Math.max(0, Math.sin(animT * 5.2 + (it.phase || 0)) - 0.35) * 1.5;
        if (dGlint > 0.05 && DuoArena.FX) DuoArena.FX.drawSparkle(ctx, -it.r * 0.25, -it.r * 0.35, it.r * 0.52 * dGlint, '#ffffff', Math.min(1, dGlint));
      } else if (it.type === 'rock') {
        var rg = getGmGrad('r_' + Math.round(it.r), function () {
          var gr = ctx.createRadialGradient(-it.r * 0.3, -it.r * 0.35, 3, 0, 0, it.r * 1.12);
          gr.addColorStop(0, '#94a3b8'); gr.addColorStop(0.5, '#475569'); gr.addColorStop(1, '#1e293b'); return gr;
        });
        ctx.fillStyle = rg;
        ctx.beginPath();
        for (var k = 0; k < 7; k++) {
          var ka = (k / 7) * Math.PI * 2 + 0.25;
          var kr = it.r * (k % 2 ? 0.85 : 1.04);
          if (k === 0) ctx.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
          else ctx.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-it.r * 0.32, -it.r * 0.18); ctx.lineTo(0, 0.12 * it.r); ctx.lineTo(it.r * 0.32, -it.r * 0.08); ctx.stroke();
      } else if (it.type === 'skull') {
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -2, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(-7, 6, 14, 7); ctx.strokeRect(-7, 6, 14, 7);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(-4.5, -2, 3, 0, Math.PI * 2); ctx.arc(4.5, -2, 3, 0, Math.PI * 2); ctx.fill();
      } else if (it.type === 'bone') {
        ctx.rotate(-0.35);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-13, -4, 26, 8, 3); ctx.fill(); ctx.stroke();
        [[-13,-4],[-13,4],[13,-4],[13,4]].forEach(function (e) {
          ctx.beginPath(); ctx.arc(e[0], e[1], 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      } else if (it.type === 'bag') {
        var pulse = 0.22 + Math.sin(animT * 5 + (it.phase || 0)) * 0.1;
        ctx.fillStyle = 'rgba(250,204,21,' + pulse.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(0, 2, it.r * 1.28, 0, Math.PI * 2); ctx.fill();
        var bgG = getGmGrad('b_' + Math.round(it.r), function () {
          var gr = ctx.createRadialGradient(-5, -4, 2, 0, 4, it.r);
          gr.addColorStop(0, '#f59e0b'); gr.addColorStop(1, '#78350f'); return gr;
        });
        ctx.fillStyle = bgG;
        ctx.beginPath(); ctx.ellipse(0, 5, it.r * 0.94, it.r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(4, -3); ctx.lineTo(-4, -3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '800 17px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 6);
      } else if (it.type === 'tnt') {
        var tg = getGmGrad('t_' + Math.round(it.r), function () {
          var gr = ctx.createLinearGradient(-it.r, 0, it.r, 0);
          gr.addColorStop(0, '#991b1b'); gr.addColorStop(0.5, '#ef4444'); gr.addColorStop(1, '#7f1d1d'); return gr;
        });
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.roundRect(-it.r * 0.85, -it.r * 0.98, it.r * 1.7, it.r * 1.96, 5); ctx.fill();
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.fillRect(-it.r * 0.85, -it.r * 0.72, it.r * 1.7, 4.5);
        ctx.fillRect(-it.r * 0.85, it.r * 0.54, it.r * 1.7, 4.5);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(-it.r * 0.85, -7.5, it.r * 1.7, 15);
        ctx.fillStyle = '#7f1d1d'; ctx.font = '800 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('TNT', 0, 0.5);
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, -it.r * 0.98); ctx.quadraticCurveTo(6, -it.r * 1.44, 12, -it.r * 1.24); ctx.stroke();
        var spk = 3.5 + Math.sin(animT * 30) * 1.5;
        ctx.fillStyle = Math.sin(animT * 26) > 0 ? '#fef08a' : '#f97316';
        ctx.beginPath(); ctx.arc(12, -it.r * 1.24, spk, 0, Math.PI * 2); ctx.fill();
      } else if (it.type === 'mole') {
        var dir = it.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        var bob = Math.sin(animT * 15) * 2.2;
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.ellipse(0, 2 + bob * 0.4, it.r * 1.2, it.r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.arc(-6 + bob, 11, 3.6, 0, Math.PI * 2); ctx.arc(7 - bob, 11, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(it.r * 1.04, 1, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -3, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(7.4, -3, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-2, -19); ctx.lineTo(7, -11); ctx.lineTo(-2, -3); ctx.lineTo(-11, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    function drawMiner(m) {
      ctx.save();
      var straining = m.state === 'retract' && m.grabbed && m.grabbed.weight >= 3.4;
      var strainShake = straining ? Math.sin(animT * 38) * 2.0 : 0;

      for (var d = 0; d < Math.min(6, m.dynamite); d++) {
        var dxT = m.x + 56 + d * 9, dyT = SURFACE_Y - 26;
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 1;
        ctx.fillRect(dxT, dyT, 6, 18); ctx.strokeRect(dxT, dyT, 6, 18);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(dxT, dyT + 7, 6, 4);
        ctx.strokeStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(dxT + 3, dyT); ctx.lineTo(dxT + 5, dyT - 4); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(m.x, SURFACE_Y - 1, 52, 8, 0, 0, Math.PI * 2); ctx.fill();
      var cartG = getGmGrad('cart', function () {
        var gr = ctx.createLinearGradient(0, SURFACE_Y - 52, 0, SURFACE_Y - 2);
        gr.addColorStop(0, '#854d0e'); gr.addColorStop(1, '#3b1604'); return gr;
      });
      ctx.fillStyle = cartG;
      ctx.beginPath(); ctx.roundRect(m.x - 48, SURFACE_Y - 52, 96, 46, 8); ctx.fill();
      ctx.strokeStyle = m.col; ctx.lineWidth = 3; ctx.stroke();

      var goldPiles = Math.min(5, Math.floor(m.score / 280));
      for (var gp = 0; gp < goldPiles; gp++) {
        ctx.fillStyle = gp % 2 === 0 ? '#facc15' : '#eab308';
        ctx.beginPath(); ctx.arc(m.x - 28 + gp * 13, SURFACE_Y - 52, 7.5, Math.PI, 0); ctx.fill();
      }

      [m.x - 28, m.x + 28].forEach(function (wx) {
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(wx, SURFACE_Y - 6, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(wx, SURFACE_Y - 6, 2.5, 0, Math.PI * 2); ctx.fill();
      });

      var mx = m.x + strainShake, my = SURFACE_Y - 68 - (m.cheerT > 0 ? Math.abs(Math.sin(animT * 16)) * 6 : 0);
      DuoArena.Sprites.drawProspector(ctx, {
        id: m.id, mx: mx, my: my, col: m.col, straining: straining,
        crankX: m.x + Math.cos(m.crankAng) * 11, crankY: m.y + Math.sin(m.crankAng) * 11
      });

      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.crankAng);
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f8fafc'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isSolo() ? 'BẠN' : (m.id === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2')), m.x - 26, SURFACE_Y - 25);
      var buffs = '';
      if (m.strengthTimer > 0 || m.permStrength) buffs += '💪';
      if (m.diamondPolish) buffs += '💎';
      if (m.clover) buffs += '🍀';
      if (m.laserAim) buffs += '🎯';
      if (m.magnet) buffs += '🧲';
      if (buffs) { ctx.font = '11px sans-serif'; ctx.fillText(buffs, m.x + 20, SURFACE_Y - 24); }

      if (m.laserAim && m.state === 'swing') {
        var ldx = Math.cos(m.angle), ldy = Math.sin(m.angle);
        var maxRay = 1080;
        if (ldx < -0.001) maxRay = Math.min(maxRay, (18 - m.x) / ldx);
        if (ldx > 0.001) maxRay = Math.min(maxRay, (W - 18 - m.x) / ldx);
        if (ldy > 0.001) maxRay = Math.min(maxRay, (H - 12 - m.y) / ldy);
        var lockItem = null, lockDist = maxRay;
        for (var li = 0; li < items.length; li++) {
          var lit = items[li];
          if (!lit.alive || lit.grabbedBy) continue;
          var rx = lit.x - m.x, ry = lit.y - m.y;
          var pr = rx * ldx + ry * ldy;
          if (pr > 0 && pr < lockDist) {
            var perp = Math.abs(rx * (-ldy) + ry * ldx);
            if (perp <= lit.r + 10) { lockDist = pr; lockItem = lit; }
          }
        }
        ctx.save();
        ctx.strokeStyle = lockItem ? 'rgba(250,204,21,0.75)' : (m.id === 1 ? 'rgba(251,146,60,0.5)' : 'rgba(56,189,248,0.5)');
        ctx.lineWidth = lockItem ? 2.4 : 2; ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + ldx * lockDist, m.y + ldy * lockDist); ctx.stroke();
        ctx.setLineDash([]);
        if (lockItem) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(lockItem.x, lockItem.y, lockItem.r + 6, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }

      var hx = m.x + Math.cos(m.angle) * m.len;
      var hy = m.y + Math.sin(m.angle) * m.len;
      // Elastic rope tension vibration when pulling heavy loot!
      var midX = (m.x + hx) * 0.5, midY = (m.y + hy) * 0.5;
      var vib = straining ? Math.sin(animT * 48) * 3.5 : 0;
      var nx = -Math.sin(m.angle), ny = Math.cos(m.angle);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.quadraticCurveTo(midX + nx * vib, midY + ny * vib, hx, hy); ctx.stroke();
      ctx.strokeStyle = straining ? '#fde68a' : '#e2e8f0'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.quadraticCurveTo(midX + nx * vib, midY + ny * vib, hx, hy); ctx.stroke();
      ctx.setLineDash([]);

      var openAng = m.grabbed ? 0.24 : (m.state === 'extend' ? 0.64 : 0.45);
      ctx.translate(hx, hy); ctx.rotate(m.angle - Math.PI / 2);
      ctx.strokeStyle = m.magnet ? '#fde047' : '#f1f5f9'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.save(); ctx.rotate(openAng); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, 10); ctx.lineTo(-3, 19); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(-openAng); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, 10); ctx.lineTo(3, 19); ctx.stroke(); ctx.restore();
      ctx.fillStyle = m.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -2, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    function drawClassicWoodHud() {
      ctx.save();
      ctx.fillStyle = 'rgba(41, 17, 5, 0.88)';
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, 8, W - 28, 42, 10); ctx.fill(); ctx.stroke();

      var goal = goalForRound(round);
      var sec = Math.ceil(Math.max(0, timeLeft));
      var leadScore = isSolo() ? p1.score : Math.max(p1.score, p2.score);
      var goalPct = Math.min(1, leadScore / Math.max(1, goal));
      var totR = totalRoundsForMode();
      ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fb923c'; ctx.fillText((isSolo() ? 'TIỀN: $' : 'P1: $') + p1.score + (p1.streak >= 2 ? ' 🔥' : ''), 28, 25);
      ctx.fillStyle = goalPct >= 1 ? '#4ade80' : '#fde047';
      ctx.fillText((goalPct >= 1 ? '✅ ĐẠT $' : '🎯 MỤC TIÊU: $') + goal, 178, 25);
      ctx.textAlign = 'center';
      var rTag = totR >= 999 ? ('MỎ ' + round) : ('MỎ ' + round + '/' + totR);
      ctx.fillStyle = '#fed7aa'; ctx.fillText('⛏️ ' + rTag + ' · ' + MINE_THEMES[(round - 1) % MINE_THEMES.length].name.toUpperCase(), W / 2 + 25, 25);
      ctx.textAlign = 'right';
      ctx.fillStyle = sec <= 10 && Math.sin(animT * 14) > 0 ? '#ef4444' : '#4ade80';
      ctx.fillText('⏱ ' + sec + 's', isSolo() ? (W - 28) : (W - 175), 25);
      if (!isSolo()) {
        ctx.fillStyle = '#38bdf8'; ctx.fillText((mode === 'ai' ? 'AI' : 'P2') + ': $' + p2.score + (p2.streak >= 2 ? ' 🔥' : ''), W - 28, 25);
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath(); ctx.roundRect(24, 41, W - 48, 5, 2.5); ctx.fill();
      ctx.fillStyle = goalPct >= 1 ? '#22c55e' : '#facc15';
      ctx.beginPath(); ctx.roundRect(24, 41, Math.max(4, (W - 48) * goalPct), 5, 2.5); ctx.fill();
      ctx.restore();
    }

    function draw() {
      ctx.save();
      var _shk = (DuoArena.Settings && DuoArena.Settings.shakeScale) ? DuoArena.Settings.shakeScale() : 1;
      if (shakeMag > 0.2 && _shk > 0) ctx.translate((Math.random() - 0.5) * shakeMag * _shk, (Math.random() - 0.5) * shakeMag * _shk);
      ctx.drawImage(bgCache, 0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 237, 213, 0.22)';
      for (var cl = 0; !DuoArena.Perf.lowFx && cl < clouds.length; cl++) {
        var c = clouds[cl];
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 34 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + 18 * c.s, c.y - 5 * c.s, 22 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var i = 0; i < items.length; i++) if (items[i].alive) drawItem(items[i]);

      drawMiner(p1);
      if (!isSolo()) drawMiner(p2);

      for (var tt = 0; tt < thrownTnts.length; tt++) {
        var tn = thrownTnts[tt];
        var f = Math.min(1, tn.t / tn.dur);
        var tx = tn.sx + (tn.tx - tn.sx) * f, ty = tn.sy + (tn.ty - tn.sy) * f;
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(f * 10);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-5, -10, 10, 20);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -12, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r], frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.8;
        ctx.strokeStyle = rg.col; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 18px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(fl.text, fl.x + 1.5, fl.y + 1.5);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;

      drawClassicWoodHud();

      if (stageSplashT > 0 && !inShop && !winner) {
        var aSp = Math.min(1, stageSplashT * 2);
        ctx.save(); ctx.globalAlpha = aSp;
        ctx.fillStyle = 'rgba(28, 12, 4, 0.88)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 235, H / 2 - 54, 470, 108, 18); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.font = '800 24px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⛏️ MỎ ' + round + ': ' + MINE_THEMES[(round - 1) % MINE_THEMES.length].name.toUpperCase(), W / 2, H / 2 - 12);
        ctx.fillStyle = '#fed7aa'; ctx.font = '800 17px Plus Jakarta Sans, sans-serif';
        ctx.fillText((isSolo() ? 'MỤC TIÊU QUA MÀN: $' : 'MỤC TIÊU THƯỞNG (+$250): $') + goalForRound(round), W / 2, H / 2 + 24);
        ctx.restore();
      }
      ctx.restore();
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      draw();
    }

    function sendGuestAction(act) {
      if (isGuest) {
        if (act === 'drop' && p2.state === 'swing') {
          p2.state = 'extend';
          p2.localDropLock = 0.22;
          DuoArena.SFX.click();
          DuoArena.Net.send({ type: 'gm_in', act: act, ang: Math.round(p2.angle * 100), force: 1 });
        } else {
          DuoArena.Net.send({ type: 'gm_in', act: act, force: 1 });
        }
      }
    }

    var gmKeys = {};
    var gmKeyCtrl = DuoArena.createKeyInput(gmKeys, {
      prevent: ['Space', 'ArrowDown', 'ArrowUp'],
      onDown: function (code, e) {
        if (destroyed || winner || inShop || (e && e.repeat)) return;
        if (isGuest) {
          if (code === 'Space' || code === 'ArrowDown' || code === 'KeyS') sendGuestAction('drop');
          else if (code === 'ArrowUp' || code === 'KeyW') sendGuestAction('tnt');
          return;
        }
        if (mode === 'local' && !isSolo()) {
          if (code === 'KeyS' || code === 'Space') triggerDrop(p1);
          else if (code === 'KeyW') triggerDynamite(p1);
          else if (code === 'ArrowDown' || code === 'Enter') triggerDrop(p2);
          else if (code === 'ArrowUp') triggerDynamite(p2);
        } else {
          if (code === 'KeyS' || code === 'Space' || code === 'ArrowDown') triggerDrop(p1);
          else if (code === 'KeyW' || code === 'ArrowUp') triggerDynamite(p1);
        }
      }
    });

    canvas.addEventListener('pointerdown', function (e) {
      if (winner || inShop) return;
      var rect = canvas.getBoundingClientRect();
      var cx = (e.clientX - rect.left) * (W / rect.width);
      if (isGuest) { sendGuestAction('drop'); return; }
      if (mode === 'local' && !isSolo()) {
        if (cx < W / 2) triggerDrop(p1); else triggerDrop(p2);
      } else {
        triggerDrop(p1);
      }
    });

    var b1Drop = container.querySelector('#gm-btn-p1-drop');
    var b1Tnt = container.querySelector('#gm-btn-p1-tnt');
    var b2Drop = container.querySelector('#gm-btn-p2-drop');
    var b2Tnt = container.querySelector('#gm-btn-p2-tnt');
    if (b1Drop) b1Drop.onclick = function () { b1Drop.blur(); if (isGuest) sendGuestAction('drop'); else triggerDrop(p1); };
    if (b1Tnt) b1Tnt.onclick = function () { b1Tnt.blur(); if (isGuest) sendGuestAction('tnt'); else triggerDynamite(p1); };
    if (b2Drop) b2Drop.onclick = function () { b2Drop.blur(); triggerDrop(p2); };
    if (b2Tnt) b2Tnt.onclick = function () { b2Tnt.blur(); triggerDynamite(p2); };

    container.querySelectorAll('[data-gmsm]').forEach(function (b) {
      b.onclick = function () {
        b.blur();
        subMode = b.dataset.gmsm;
        container.querySelectorAll('[data-gmsm]').forEach(function (x) { x.classList.toggle('active', x === b); });
        DuoArena.SFX.click();
        restartMatch(false);
      };
    });

    container.querySelectorAll('[data-gmai]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); aiLevel = b.dataset.gmai;
        container.querySelectorAll('[data-gmai]').forEach(function (x) { x.classList.toggle('active', x === b); });
      };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'gm_in') {
          if (msg.act === 'drop') {
            if (p2.state === 'swing' && typeof msg.ang === 'number') {
              p2.angle = Math.max(0.2, Math.min(Math.PI - 0.2, msg.ang / 100));
            }
            triggerDrop(p2);
          } else if (msg.act === 'tnt') triggerDynamite(p2);
        } else if (isHost && msg.type === 'gm_shop_buy' && inShop) {
          if (applyShopBuy(p2, msg.id)) {
            DuoArena.Net.send({ type: 'gm_shop_sync', s1: p1.score, s2: p2.score, d1: p1.dynamite, d2: p2.dynamite, b1: packBuffs(p1), b2: packBuffs(p2), force: 1 });
            renderShopOverlay();
          }
        } else if (isGuest && msg.type === 'gm_shop_open') {
          round = msg.r || round; inShop = true; shopBonusesCache = msg.bn || [];
          if (Array.isArray(msg.offers)) shopOfferIds = msg.offers;
          if (msg.sale) shopSaleId = msg.sale;
          p1.score = msg.s1 || 0; p2.score = msg.s2 || 0;
          p1.dynamite = msg.d1 || 0; p2.dynamite = msg.d2 || 0;
          if (typeof msg.b1 === 'number') applyBuffs(p1, msg.b1);
          if (typeof msg.b2 === 'number') applyBuffs(p2, msg.b2);
          syncHUD(true); renderShopOverlay();
        } else if (isGuest && msg.type === 'gm_shop_sync') {
          p1.score = msg.s1 || 0; p2.score = msg.s2 || 0;
          p1.dynamite = msg.d1 || 0; p2.dynamite = msg.d2 || 0;
          if (typeof msg.b1 === 'number') applyBuffs(p1, msg.b1);
          if (typeof msg.b2 === 'number') applyBuffs(p2, msg.b2);
          syncHUD(true); if (inShop) renderShopOverlay();
        } else if (isGuest && msg.type === 'gm_next') {
          startRound(msg.r || (round + 1));
        } else if (msg.type === 'gm_restart') {
          restartMatch(false);
        } else if (isGuest && msg.type === 'gm_st') {
          if (round !== (msg.r || 1)) {
            round = msg.r || 1;
            inShop = false;
            stageSplashT = 1.6;
            overlay.classList.add('hidden');
            bakeMineBg(round - 1);
            rndEl.textContent = round + '/' + totalRoundsForMode();
            if (goalEl) goalEl.textContent = '$' + goalForRound(round);
          }
          timeLeft = msg.t || 0;
          if (msg.p1) {
            if (msg.p1[2] > p1.score) { burst(p1.x, p1.y + 18, p1.accent, 12, 28); addFloat(p1.x, p1.y + 24, '+$' + (msg.p1[2] - p1.score), '#fde047'); }
            p1.tAngle = msg.p1[0] / 100; p1.tLen = msg.p1[1];
            if (Math.abs(p1.len - p1.tLen) > 120) p1.len = p1.tLen;
            p1.score = msg.p1[2]; p1.dynamite = msg.p1[3]; p1.strengthTimer = msg.p1[4] ? 1 : 0; p1.grabbed = msg.p1[5] ? { weight: 4 } : null; p1.state = msg.p1[6] || 'swing';
            if (typeof msg.p1[7] === 'number') applyBuffs(p1, msg.p1[7]);
          }
          if (msg.p2) {
            if (msg.p2[2] > p2.score) { burst(p2.x, p2.y + 18, p2.accent, 12, 28); addFloat(p2.x, p2.y + 24, '+$' + (msg.p2[2] - p2.score), '#7dd3fc'); }
            p2.tAngle = msg.p2[0] / 100; p2.tLen = msg.p2[1];
            var stIn = msg.p2[6] || 'swing';
            if (!(p2.localDropLock > 0 && stIn === 'swing')) {
              p2.state = stIn;
              if (stIn !== 'swing') p2.localDropLock = 0;
              if (Math.abs(p2.len - p2.tLen) > 120) p2.len = p2.tLen;
            }
            p2.score = msg.p2[2]; p2.dynamite = msg.p2[3]; p2.strengthTimer = msg.p2[4] ? 1 : 0; p2.grabbed = msg.p2[5] ? { weight: 4 } : null;
            if (typeof msg.p2[7] === 'number') applyBuffs(p2, msg.p2[7]);
          }
          if (msg.it) {
            var byId = {};
            for (var oi = 0; oi < items.length; oi++) byId[items[oi].id] = items[oi];
            items = msg.it.map(function (a) {
              var ex = byId[a[0]];
              if (ex) { ex.tx = a[2]; ex.ty = a[3]; ex.vx = a[5]; return ex; }
              return { id: a[0], type: a[1], x: a[2], y: a[3], tx: a[2], ty: a[3], r: a[4], vx: a[5], alive: true, grabbedBy: 0, phase: a[0] };
            });
          }
          syncHUD(false);
          if (msg.w && !winner) finishMatch(false);
        }
      });
    }

    window.addEventListener('resize', resize);
    resize();
    restartMatch(false);
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        gmKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. ĐẶT BOM KINH ĐIỂN / BOMBERMAN v31 P1 (BATTLE BO3 · ADVENTURE 6 MÀN & BOSS · BOM ĐIỀU KHIỂN)
     ========================================================================= */
  DuoArena.createBombermanGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var COLS = 13, ROWS = 11, TILE = 52;
    var W = COLS * TILE, H = ROWS * TILE;
    var bmMode = 'battle'; // 'battle' | 'adventure'
    var mySeat = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;
    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : (mode === 'ai' ? 4 : 2);
    var aiLevel = 'medium';
    var WINS_NEEDED = 2;

    var SKINS = [
      { col: '#f97316', name: 'Cam (Phi công)', hat: 'goggles' },
      { col: '#38bdf8', name: 'Xanh (Băng)',    hat: 'beanie' },
      { col: '#a855f7', name: 'Tím (Pháp sư)',  hat: 'wizard' },
      { col: '#22c55e', name: 'Lá (Ninja)',     hat: 'headband' }
    ];
    var p1SkinIdx = 0;

    var ARENAS = [
      { name: 'Công Viên Xanh',      ice: false, lava: false, flA: '#2e5939', flB: '#274d31', wallTop: '#cbd5e1', wallBot: '#475569', wallSide: '#334155', brickTop: '#d97706', brickBot: '#92400e', brickSide: '#5c2408' },
      { name: 'Đấu Trường Băng',     ice: true,  lava: false, flA: '#1e3a5f', flB: '#172e4d', wallTop: '#bae6fd', wallBot: '#0284c7', wallSide: '#0c4a6e', brickTop: '#60a5fa', brickBot: '#2563eb', brickSide: '#1e3a8a' },
      { name: 'Pháo Đài Nham Thạch', ice: false, lava: true,  flA: '#2c1f26', flB: '#23181e', wallTop: '#94a3b8', wallBot: '#334155', wallSide: '#1e293b', brickTop: '#ea580c', brickBot: '#9a3412', brickSide: '#431407' }
    ];
    ARENAS.push({name:'Vườn Sao', flA:'#3f3b78', flB:'#373364', brickTop:'#e8ac56', brickBot:'#97472a'});
    var arenaIdx = 0;
    var atlas = new Image();
    atlas.src = 'assets/arcade/sprites.webp';
    var loot = {bomb:9, range:13, speed:15, shield:14, kick:12, pierce:11, remote:10};
    var lootNames = {bomb:'+1 CẦU', range:'+1 TẦM', speed:'TĂNG TỐC', shield:'KHIÊN', kick:'ĐÁ CẦU', pierce:'XUYÊN THÙNG', remote:'ĐIỀU KHIỂN · Q'};
    function stamp(id,x,y,w,h) {
      if (!atlas.naturalWidth) return;
      var unit = atlas.naturalWidth / 4;
      ctx.drawImage(atlas,(id%4)*unit+1,Math.floor(id/4)*unit+2,unit-2,unit-4,x-w/2,y-h/2,w,h);
    }
    function icon(id) {
      return '<i class="bm-token" style="background-position:'+((id%4)*100/3)+'% '+(Math.floor(id/4)*100/3)+'%"></i>';
    }
    function perksFor(pl) {
      return icon(9)+pl.maxBombs+' '+icon(13)+pl.range+(pl.remote?icon(10):'')+
        (pl.canKick?icon(12):'')+(pl.pierce?icon(11):'')+(pl.shield?icon(14):'');
    }

    var ADV_STAGES = [
      { name: 'Công Viên Khởi Đầu', arena: 0, par: 55, monsters: [{ t: 'slime', n: 4 }], boss: false },
      { name: 'Rừng Gạch Đỏ',       arena: 0, par: 65, monsters: [{ t: 'slime', n: 3 }, { t: 'ghost', n: 2 }], boss: false },
      { name: 'Sân Băng Trơn',      arena: 1, par: 72, monsters: [{ t: 'slime', n: 3 }, { t: 'ghost', n: 2 }, { t: 'knight', n: 1 }], boss: false },
      { name: 'Hang Băng Giá',      arena: 1, par: 80, monsters: [{ t: 'slime', n: 2 }, { t: 'ghost', n: 3 }, { t: 'knight', n: 3 }], boss: false },
      { name: 'Cửa Ngõ Nham Thạch', arena: 2, par: 85, monsters: [{ t: 'ghost', n: 3 }, { t: 'knight', n: 4 }], boss: false },
      { name: '👑 Trùm Rồng Bom',   arena: 2, par: 95, monsters: [{ t: 'slime', n: 2 }], boss: true }
    ];
    var advStage = 0;
    var advClearedUpgrades = null; // persist upgrades across adventure stages

    var grid = [];
    var players = [], bombs = [], flames = [], powerups = [], particles = [], rings = [], monsters = [], ambientFx = [];
    var exitCell = null, exitRevealed = false, exitUnlocked = false;
    var wins = [0, 0, 0, 0];
    var roundWinner = -1, matchWinner = -1, roundPause = 0, roundId = 0;
    var elapsed = 0, sdStep = 0, sdTimer = 0, shakeMag = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeysMap = {};
    var SPAWNS = [[1, 1], [COLS - 2, ROWS - 2], [COLS - 2, 1], [1, ROWS - 2]];

    for (var ai = 0; ai < 22; ai++) {
      ambientFx.push({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 2.5, sp: 18 + Math.random() * 28, ph: Math.random() * 6.28 });
    }

    var _bmOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var floorCache = _bmOff.canvas;
    var fCtx = _bmOff.ctx;

    function bakeFloor() {
      var a = ARENAS[arenaIdx];
      for (var fr = 0; fr < ROWS; fr++) {
        for (var fc = 0; fc < COLS; fc++) {
          fCtx.fillStyle = (fr + fc) % 2 === 0 ? a.flA : a.flB;
          fCtx.fillRect(fc * TILE, fr * TILE, TILE, TILE);
          var sheen=fCtx.createLinearGradient(0,fr*TILE,0,(fr+1)*TILE);
          sheen.addColorStop(0,'#040e27a8'); sheen.addColorStop(.24,'#0a162633'); sheen.addColorStop(1,'#78ffe61c');
          fCtx.fillStyle=sheen; fCtx.fillRect(fc*TILE,fr*TILE,TILE,TILE);
          fCtx.fillStyle='#e0fff235';
          for(var n=1;n<=4;n++) fCtx.fillRect(fc*TILE+((fc*13+fr*7+n*17)%46),fr*TILE+((fr*19+fc*3+n*27)%48),n,1);
          fCtx.strokeStyle = 'rgba(255,255,255,0.08)';
          fCtx.strokeRect(fc * TILE + 0.5, fr * TILE + 0.5, TILE - 1, TILE - 1);
          if (a.lava && (fr + fc) % 5 === 0 && fr > 0 && fr < ROWS - 1 && fc > 0 && fc < COLS - 1) {
            fCtx.strokeStyle = 'rgba(249,115,22,0.22)';
            fCtx.beginPath(); fCtx.moveTo(fc * TILE + 8, fr * TILE + 12); fCtx.lineTo(fc * TILE + 34, fr * TILE + 38); fCtx.stroke();
          }
        }
      }
    }
    bakeFloor();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group" id="bm-stats"></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm active" data-bmm="battle">Đấu trường</button>' +
                '<button type="button" class="btn-sm" data-bmm="adventure">Phiêu lưu · 6 màn</button>'
              : '') +
            '<button type="button" class="btn-sm" id="bm-arena-btn">' + ARENAS[0].name + '</button>' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" id="bm-skin-btn" title="Đổi màu nhân vật">🎨 Cam</button>' +
                '<button type="button" class="btn-sm' + (numPlayers === 2 ? ' active' : '') + '" data-bmp="2">2P</button>' +
                '<button type="button" class="btn-sm' + (numPlayers === 4 ? ' active' : '') + '" data-bmp="4">4P</button>'
              : '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">Bạn: ' + (['Cam (Trên trái)', 'Xanh (Dưới phải)', 'Tím (Trên phải)', 'Lá (Dưới trái)'][mySeat] || 'Khách') + '</span>') +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-bmai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-bmai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-bmai="hard">Khó</button>'
              : '') +
            '<span class="pill-stat">⏱ <strong id="bm-clock">0s</strong></span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="bm-wrap">' +
          '<canvas id="bm-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="bm-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#bm-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#bm-overlay');
    var statsEl = container.querySelector('#bm-stats');
    var clockEl = container.querySelector('#bm-clock');
    var arenaBtn = container.querySelector('#bm-arena-btn');
    var skinBtn = container.querySelector('#bm-skin-btn');
    var lastClockSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bm-wrap'), W, H, { maxScale: 1.34 });
    }

    function cellAt(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 1;
      return grid[r * COLS + c];
    }
    function setCell(c, r, v) { grid[r * COLS + c] = v; }

    function isSpawnSafe(c, r) {
      var cnt = bmMode === 'adventure' ? (mode === 'local' ? 2 : 1) : 4;
      for (var i = 0; i < cnt; i++) {
        var sc = SPAWNS[i][0], sr = SPAWNS[i][1];
        if (Math.abs(c - sc) + Math.abs(r - sr) <= 1) return true;
      }
      return false;
    }

    function buildMap() {
      grid = new Array(COLS * ROWS).fill(0);
      var brickCells = [];
      var isBossStage = bmMode === 'adventure' && ADV_STAGES[advStage].boss;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var isBorder = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1;
          var isCenterBox = Math.abs(c - 6) <= 2 && Math.abs(r - 5) <= 1;
          var isPillar = r % 2 === 0 && c % 2 === 0;
          if ((arenaIdx === 1 || isBossStage) && isCenterBox) isPillar = false;
          if (arenaIdx === 3) {
            // Open central cross, staggered outer courtyards.
            isPillar = isPillar && c!==6 || (r===3 || r===7) && (c===4 || c===8);
            if (!isBorder && (c===6 || r===5)) continue;
          }
          if (isBorder || isPillar) {
            setCell(c, r, 1);
          } else if (!isSpawnSafe(c, r)) {
            if (isBossStage && isCenterBox) continue; // Keep arena open for Boss
            var chance = isBossStage ? 0.34 : (arenaIdx === 1 ? 0.56 : 0.64);
            if (Math.random() < chance) {
              var kind = Math.random() < 0.16 ? 3 : 2;
              setCell(c, r, kind);
              brickCells.push([c, r]);
            }
          }
        }
      }
      if (!isBossStage && cellAt(6, 5) !== 1) setCell(6, 5, 3);
      exitCell = null; exitRevealed = false; exitUnlocked = false;
      if (bmMode === 'adventure') {
        if (isBossStage) {
          exitCell = { c: 6, r: 5 };
          exitRevealed = true;
        } else if (brickCells.length > 0) {
          var farBricks = brickCells.filter(function (b) { return (b[0] + b[1]) >= 7; });
          var pickB = (farBricks.length ? farBricks : brickCells)[Math.floor(Math.random() * (farBricks.length || brickCells.length))];
          exitCell = { c: pickB[0], r: pickB[1] };
        }
      }
    }

    function spawnAdventureMonsters() {
      monsters = [];
      if (bmMode !== 'adventure') return;
      var stg = ADV_STAGES[advStage];
      var empty = [];
      for (var r = 1; r < ROWS - 1; r++) {
        for (var c = 1; c < COLS - 1; c++) {
          if (cellAt(c, r) === 0 && (c + r) >= 6 && !(c === COLS - 2 && r === ROWS - 2 && mode === 'local')) {
            empty.push([c, r]);
          }
        }
      }
      for (var s = empty.length - 1; s > 0; s--) {
        var j = Math.floor(Math.random() * (s + 1));
        var t = empty[s]; empty[s] = empty[j]; empty[j] = t;
      }
      var eIdx = 0;
      stg.monsters.forEach(function (grp) {
        for (var k = 0; k < grp.n; k++) {
          var cell = empty[eIdx++] || [COLS - 2, 1];
          var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
          var d = dirs[Math.floor(Math.random() * 4)];
          monsters.push({
            kind: grp.t, x: (cell[0] + 0.5) * TILE, y: (cell[1] + 0.5) * TILE,
            dx: d[0], dy: d[1], hp: grp.t === 'knight' ? 2 : 1, maxHp: grp.t === 'knight' ? 2 : 1,
            spd: grp.t === 'knight' ? 112 : (grp.t === 'ghost' ? 92 : 76),
            invuln: 0, aiCd: 0.4, alive: true, bob: Math.random() * 6.28
          });
        }
      });
      if (stg.boss) {
        monsters.push({
          kind: 'boss', x: 6.5 * TILE, y: 5.5 * TILE,
          dx: 1, dy: 0, hp: 6, maxHp: 6, spd: 86,
          invuln: 0, aiCd: 0.5, bombCd: 3.4, alive: true, bob: 0
        });
      }
    }

    function skinOrder() {
      var arr = [];
      for (var i = 0; i < 4; i++) arr.push(SKINS[(p1SkinIdx + i) % 4]);
      return arr;
    }

    function makePlayers() {
      players = [];
      var skins = skinOrder();
      var cnt = bmMode === 'adventure' ? (mode === 'local' ? 2 : 1) : numPlayers;
      for (var i = 0; i < cnt; i++) {
        var sp = SPAWNS[i];
        var isBot = bmMode === 'battle' && ((mode === 'ai' && i > 0) || (mode === 'local' && i >= 2));
        var p = {
          id: i, x: (sp[0] + 0.5) * TILE, y: (sp[1] + 0.5) * TILE,
          vx: 0, vy: 0,
          col: skins[i].col, hat: skins[i].hat, alive: true, isBot: isBot,
          lives: bmMode === 'adventure' ? 3 : 1,
          maxBombs: 1, range: 2, speed: 150, shield: false, canKick: false, pierce: false, remote: false,
          invuln: 0, dirX: 0, dirY: 1, aiCd: 0, walkT: 0, placeAnim: 0
        };
        if (bmMode === 'adventure' && advClearedUpgrades && advClearedUpgrades[i]) {
          var u = advClearedUpgrades[i];
          p.maxBombs = u.maxBombs; p.range = u.range; p.speed = u.speed;
          p.canKick = u.canKick; p.pierce = u.pierce; p.remote = u.remote; p.shield = u.shield;
        }
        players.push(p);
      }
    }

    function renderStats() {
      var html = '';
      if (bmMode === 'adventure') {
        var aliveM = monsters.filter(function (m) { return m.alive; }).length;
        html += '<span class="pill-stat" style="border-color:#f59e0b">🗺️ Màn <strong>' + (advStage + 1) + '/' + ADV_STAGES.length + '</strong> · ' + ADV_STAGES[advStage].name + '</span>';
        html += '<span class="pill-stat" style="border-color:' + (aliveM === 0 ? '#22c55e' : '#ef4444') + '">' + (aliveM === 0 ? '🚪 Cửa mở!' : ('👾 Còn ' + aliveM)) + '</span>';
        players.forEach(function (pl, idx) {
          var perks = perksFor(pl);
          html += '<span class="pill-stat" style="border-color:' + pl.col + '">P' + (idx + 1) + ' ❤️' + pl.lives + ' (' + perks + ')</span>';
        });
      } else {
        for (var i = 0; i < players.length; i++) {
          var pl = players[i];
          var perks = perksFor(pl);
          html += '<span class="pill-stat" style="border-color:' + pl.col + ';opacity:' + (pl.alive ? '1' : '0.42') + '">' +
            (pl.alive ? '● ' : '☠ ') + P.name(mode, i + 1, null, numPlayers) +
            ' <strong>🏆' + (wins[i] || 0) + '</strong> (' + perks + ')</span>';
        }
      }
      statsEl.innerHTML = html;
      resize();
    }

    function startRound() {
      roundId++;
      roundWinner = -1; roundPause = 0; elapsed = 0; sdStep = 0; sdTimer = 0; shakeMag = 0;
      guestKeysMap = {};
      step.lastGSig = '';
      bombs = []; flames = []; powerups = []; particles = []; rings = []; monsters = [];
      if (bmMode === 'adventure') arenaIdx = ADV_STAGES[advStage].arena;
      if (arenaBtn) arenaBtn.textContent = (bmMode === 'adventure' ? '🗺️ Màn ' + (advStage + 1) + '/6' : ('' + ARENAS[arenaIdx].name));
      bakeFloor();
      buildMap();
      makePlayers();
      spawnAdventureMonsters();
      overlay.classList.add('hidden');
      renderStats();
      if (isHost) sendHostState(true);
    }

    function restart(broadcast) {
      if (broadcast && isGuest) { DuoArena.Net.send({type:'bm_restart'}); return; }
      wins = [0, 0, 0, 0];
      matchWinner = -1;
      if (bmMode === 'adventure') advClearedUpgrades = null;
      startRound();
    }

    function placeBomb(pl, customOpts) {
      if (!pl || !pl.alive || roundWinner >= 0 || matchWinner >= 0) return;
      var active = 0, remoteActive = 0;
      for (var i = 0; i < bombs.length; i++) {
        if (bombs[i].owner === pl.id) {
          active++;
          if (bombs[i].remote) remoteActive++;
        }
      }
      if (!customOpts && active >= pl.maxBombs) return;
      var c = customOpts ? customOpts.c : Math.floor(pl.x / TILE);
      var r = customOpts ? customOpts.r : Math.floor(pl.y / TILE);
      for (var j = 0; j < bombs.length; j++) if (Math.round(bombs[j].c) === c && Math.round(bombs[j].r) === r) return;
      var pass = {};
      for (var k = 0; k < players.length; k++) {
        var o = players[k];
        if (o.alive && playerOverlapsTile(o, c, r, 16)) pass[o.id] = true;
      }
      var isRemote = !customOpts && pl.remote && remoteActive < 2;
      bombs.push({
        c: c, r: r, x: (c + 0.5) * TILE, y: (r + 0.5) * TILE, vx: 0, vy: 0,
        owner: customOpts ? -1 : pl.id, range: customOpts ? customOpts.range : pl.range,
        pierce: !customOpts && pl.pierce, remote: isRemote,
        fuse: isRemote ? 5.5 : (customOpts ? customOpts.fuse : 2.5),
        lastTickSec: 3, pass: pass
      });
      if (!customOpts) pl.placeAnim = 0.18;
      DuoArena.SFX.click();
    }

    function detonateRemoteFor(pl) {
      if (!pl || !pl.alive || roundWinner >= 0 || matchWinner >= 0) return;
      for (var i = 0; i < bombs.length; i++) {
        if (bombs[i].owner === pl.id && bombs[i].remote && !bombs[i]._detonated) {
          detonateBomb(bombs[i]);
          return;
        }
      }
    }

    function spawnPowerup(c, r, guaranteed) {
      if (!guaranteed && Math.random() >= 0.44) return;
      var roll = Math.random();
      var pType = roll < 0.21 ? 'bomb'
        : (roll < 0.42 ? 'range'
        : (roll < 0.58 ? 'speed'
        : (roll < 0.70 ? 'kick'
        : (roll < 0.81 ? 'shield'
        : (roll < 0.91 ? 'pierce' : 'remote')))));
      powerups.push({ c: c, r: r, type: pType });
    }

    function detonateBomb(b) {
      if (!b || b._detonated) return;
      b._detonated = true;
      var idx = bombs.indexOf(b);
      if (idx !== -1) bombs.splice(idx, 1);
      var bc = Math.floor(b.x / TILE), br = Math.floor(b.y / TILE);
      shakeMag = Math.max(shakeMag, 8);
      rings.push({ x: (bc + 0.5) * TILE, y: (br + 0.5) * TILE, r: 8, maxR: TILE * 1.6, col: b.pierce ? '#c084fc' : (b.remote ? '#38bdf8' : '#fb923c'), life: 0.3, max: 0.3 });
      DuoArena.SFX.explode();
      var dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
      flames.push({ c: bc, r: br, life: 0.46, max: 0.46, pierce: !!b.pierce, owner: b.owner });
      var chained = [];
      var brokeAnyBrick = false;
      for (var d = 1; d < dirs.length; d++) {
        for (var stp = 1; stp <= b.range; stp++) {
          var nc = bc + dirs[d][0] * stp;
          var nr = br + dirs[d][1] * stp;
          var cell = cellAt(nc, nr);
          if (cell === 1) break;
          flames.push({ c: nc, r: nr, life: 0.46, max: 0.46, pierce: !!b.pierce, owner: b.owner });
          for (var j = 0; j < bombs.length; j++) {
            if (!bombs[j]._detonated && Math.floor(bombs[j].x / TILE) === nc && Math.floor(bombs[j].y / TILE) === nr) {
              chained.push(bombs[j]);
            }
          }
          if (cell === 2 || cell === 3) {
            brokeAnyBrick = true;
            setCell(nc, nr, 0);
            if (exitCell && exitCell.c === nc && exitCell.r === nr) {
              exitRevealed = true;
              particles.push({ x: (nc + 0.5) * TILE, y: (nr + 0.5) * TILE - 12, vx: 0, vy: -32, life: 1.4, max: 1.4, col: '#4ade80', text: '🚪 TÌM THẤY CỬA THOÁT!' });
            } else {
              spawnPowerup(nc, nr, cell === 3);
            }
            for (var p = 0; p < 12; p++) {
              particles.push({
                x: (nc + 0.5) * TILE, y: (nr + 0.5) * TILE,
                vx: (Math.random() - 0.5) * 230, vy: -60 - Math.random() * 140, grav: 480,
                life: 0.48, max: 0.48, col: cell === 3 ? '#fde047' : (p % 2 ? ARENAS[arenaIdx].brickTop : ARENAS[arenaIdx].brickBot), sz: 5 + Math.random() * 4
              });
            }
            if (!b.pierce) break;
          }
        }
      }
      if (brokeAnyBrick && DuoArena.SFX.brickBreak) DuoArena.SFX.brickBreak();
      for (var ch = 0; ch < chained.length; ch++) detonateBomb(chained[ch]);
    }

    function buildDangerMap() {
      var d = new Uint8Array(COLS * ROWS);
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (var i = 0; i < flames.length; i++) d[flames[i].r * COLS + flames[i].c] = 2;
      for (var j = 0; j < bombs.length; j++) {
        var b = bombs[j];
        var bc = Math.floor(b.x / TILE), br = Math.floor(b.y / TILE);
        var urg = b.fuse < 0.85 ? 2 : 1;
        if (bc >= 0 && bc < COLS && br >= 0 && br < ROWS) d[br * COLS + bc] = Math.max(d[br * COLS + bc], urg);
        for (var k = 0; k < 4; k++) {
          for (var s = 1; s <= b.range; s++) {
            var nc = bc + dirs[k][0] * s, nr = br + dirs[k][1] * s;
            var cv = cellAt(nc, nr);
            if (cv === 1) break;
            d[nr * COLS + nc] = Math.max(d[nr * COLS + nc], urg);
            if ((cv === 2 || cv === 3) && !b.pierce) break;
          }
        }
      }
      var changed = true, pass = 0;
      while (changed && pass < 3) {
        changed = false; pass++;
        for (var cbi = 0; cbi < bombs.length; cbi++) {
          var cb = bombs[cbi];
          var cbc = Math.floor(cb.x / TILE), cbr = Math.floor(cb.y / TILE);
          if (d[cbr * COLS + cbc] >= 2) {
            for (var cd = 0; cd < 4; cd++) {
              for (var cs = 1; cs <= cb.range; cs++) {
                var cnc = cbc + dirs[cd][0] * cs, cnr = cbr + dirs[cd][1] * cs;
                var ccv = cellAt(cnc, cnr);
                if (ccv === 1) break;
                if (d[cnr * COLS + cnc] < 2) { d[cnr * COLS + cnc] = 2; changed = true; }
                if ((ccv === 2 || ccv === 3) && !cb.pierce) break;
              }
            }
          }
        }
      }
      return d;
    }

    function bombAtCell(c, r) {
      for (var i = 0; i < bombs.length; i++) {
        if (Math.floor(bombs[i].x / TILE) === c && Math.floor(bombs[i].y / TILE) === r) return bombs[i];
      }
      return null;
    }

    function playerOverlapsTile(pl, c, r, rad) {
      var r0 = rad || 16;
      var x0 = c * TILE, y0 = r * TILE;
      return (pl.x + r0 > x0) && (pl.x - r0 < x0 + TILE) && (pl.y + r0 > y0) && (pl.y - r0 < y0 + TILE);
    }

    function canStand(c, r, plId) {
      if (cellAt(c, r) !== 0) return false;
      var bm = bombAtCell(c, r);
      if (bm && !bm.pass[plId]) return false;
      return true;
    }

    function movePlayer(pl, dx, dy, dt) {
      if (pl.placeAnim > 0) pl.placeAnim = Math.max(0, pl.placeAnim - dt);
      var onIce = ARENAS[arenaIdx].ice;
      if (!dx && !dy) {
        if (onIce && (Math.abs(pl.vx) > 8 || Math.abs(pl.vy) > 8)) {
          pl.vx *= Math.pow(0.04, dt); pl.vy *= Math.pow(0.04, dt);
        } else {
          pl.vx = 0; pl.vy = 0;
          return;
        }
      } else {
        var mag = Math.hypot(dx, dy);
        dx /= mag; dy /= mag;
        pl.dirX = dx; pl.dirY = dy;
        pl.walkT += dt * 12;
        if (onIce) {
          pl.vx += (dx * pl.speed - pl.vx) * Math.min(1, dt * 8.5);
          pl.vy += (dy * pl.speed - pl.vy) * Math.min(1, dt * 8.5);
        } else {
          pl.vx = dx * pl.speed;
          pl.vy = dy * pl.speed;
        }
      }

      var rad = 16;
      var nx = pl.x + pl.vx * dt;
      var ny = pl.y + pl.vy * dt;

      if (pl.canKick && !isGuest && (dx || dy)) {
        var kc = Math.floor((pl.x + pl.dirX * (rad + 8)) / TILE);
        var kr = Math.floor((pl.y + pl.dirY * (rad + 8)) / TILE);
        var kb = bombAtCell(kc, kr);
        if (kb && !kb.pass[pl.id] && kb.vx === 0 && kb.vy === 0) {
          var sdx = Math.abs(pl.dirX) >= Math.abs(pl.dirY) ? Math.sign(pl.dirX) : 0;
          var sdy = Math.abs(pl.dirY) > Math.abs(pl.dirX) ? Math.sign(pl.dirY) : 0;
          if (cellAt(kc + sdx, kr + sdy) === 0 && !bombAtCell(kc + sdx, kr + sdy)) {
            kb.vx = sdx * 340; kb.vy = sdy * 340;
            DuoArena.SFX.bounce();
          }
        }
      }

      function blocked(tx, ty) {
        var pts = [[tx - rad, ty - rad], [tx + rad, ty - rad], [tx - rad, ty + rad], [tx + rad, ty + rad]];
        for (var i = 0; i < 4; i++) {
          var cc = Math.floor(pts[i][0] / TILE), rr = Math.floor(pts[i][1] / TILE);
          if (!canStand(cc, rr, pl.id)) return true;
        }
        return false;
      }
      if (!blocked(nx, pl.y)) pl.x = nx;
      else {
        pl.vx = 0;
        if (Math.abs(pl.dirX) > 0.5 && (dx || dy)) {
          var cy = (Math.floor(pl.y / TILE) + 0.5) * TILE;
          if (Math.abs(pl.y - cy) < 22) pl.y += Math.sign(cy - pl.y) * Math.min(Math.abs(cy - pl.y), pl.speed * dt * 1.15);
        }
      }
      // Keep horizontal corner assistance when Y has no input.
      if (!pl.vy) ny = pl.y;
      if (!blocked(pl.x, ny)) pl.y = ny;
      else {
        pl.vy = 0;
        if (Math.abs(pl.dirY) > 0.5 && (dx || dy)) {
          var cx = (Math.floor(pl.x / TILE) + 0.5) * TILE;
          if (Math.abs(pl.x - cx) < 22) pl.x += Math.sign(cx - pl.x) * Math.min(Math.abs(cx - pl.x), pl.speed * dt * 1.15);
        }
      }

      for (var b = 0; b < bombs.length; b++) {
        if (!bombs[b].pass[pl.id]) continue;
        var bc = Math.floor(bombs[b].x / TILE), br = Math.floor(bombs[b].y / TILE);
        if (!playerOverlapsTile(pl, bc, br, rad)) {
          delete bombs[b].pass[pl.id];
        }
      }
    }

    function updateBot(pl, danger, dt) {
      var pc = Math.floor(pl.x / TILE), pr = Math.floor(pl.y / TILE);
      var inDanger = danger[pr * COLS + pc] > 0;
      var q = [{ c: pc, r: pr, first: null, dist: 0 }];
      var vis = new Uint8Array(COLS * ROWS);
      vis[pr * COLS + pc] = 1;
      var chosen = null;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      var searchDepth = aiLevel === 'hard' ? 10 : (aiLevel === 'medium' ? 8 : 5);

      while (q.length > 0) {
        var cur = q.shift();
        if (cur.dist > searchDepth) break;
        if (inDanger && danger[cur.r * COLS + cur.c] === 0) { chosen = cur.first; break; }
        if (!inDanger && cur.dist > 0 && aiLevel !== 'easy') {
          for (var p = 0; p < powerups.length; p++) {
            if (powerups[p].c === cur.c && powerups[p].r === cur.r) { chosen = cur.first; break; }
          }
          if (chosen) break;
        }
        for (var i = 0; i < 4; i++) {
          var nc = cur.c + dirs[i][0], nr = cur.r + dirs[i][1];
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS || vis[nr * COLS + nc]) continue;
          if (!canStand(nc, nr, pl.id)) continue;
          if (!inDanger && danger[nr * COLS + nc] > 0) continue;
          vis[nr * COLS + nc] = 1;
          q.push({ c: nc, r: nr, first: cur.first || dirs[i], dist: cur.dist + 1 });
        }
      }

      var spdMult = aiLevel === 'hard' ? 1.05 : (aiLevel === 'easy' ? 0.82 : 1.0);
      if (chosen) {
        var tx = (pc + chosen[0] + 0.5) * TILE, ty = (pr + chosen[1] + 0.5) * TILE;
        movePlayer(pl, tx - pl.x, ty - pl.y, dt * spdMult);
      } else if (!inDanger) {
        pl.aiCd -= dt;
        var nearTarget = false;
        for (var d = 0; d < 4; d++) {
          var cv = cellAt(pc + dirs[d][0], pr + dirs[d][1]);
          if (cv === 2 || cv === 3) nearTarget = true;
        }
        for (var e = 0; e < players.length; e++) {
          var op = players[e];
          if (op !== pl && op.alive && Math.hypot(op.x - pl.x, op.y - pl.y) < TILE * (aiLevel === 'hard' ? 3.5 : 2.6)) nearTarget = true;
        }
        function canEscapeBomb() {
          var hyp = new Uint8Array(danger);
          hyp[pr * COLS + pc] = 1;
          for (var hd = 0; hd < 4; hd++) {
            for (var hs = 1; hs <= pl.range; hs++) {
              var hc = pc + dirs[hd][0] * hs, hr = pr + dirs[hd][1] * hs;
              if (cellAt(hc, hr) !== 0) break;
              hyp[hr * COLS + hc] = 1;
            }
          }
          var eq = [[pc, pr, 0]], ev = new Uint8Array(COLS * ROWS);
          ev[pr * COLS + pc] = 1;
          while (eq.length) {
            var ec = eq.shift();
            if (ec[2] > 0 && hyp[ec[1] * COLS + ec[0]] === 0) return true;
            if (ec[2] >= 4) continue;
            for (var ed = 0; ed < 4; ed++) {
              var nc2 = ec[0] + dirs[ed][0], nr2 = ec[1] + dirs[ed][1];
              if (nc2 < 0 || nc2 >= COLS || nr2 < 0 || nr2 >= ROWS || ev[nr2 * COLS + nc2]) continue;
              if (!canStand(nc2, nr2, pl.id) || danger[nr2 * COLS + nc2] >= 2) continue;
              ev[nr2 * COLS + nc2] = 1;
              eq.push([nc2, nr2, ec[2] + 1]);
            }
          }
          return false;
        }
        if (nearTarget && pl.aiCd <= 0 && canEscapeBomb()) {
          placeBomb(pl);
          pl.aiCd = aiLevel === 'hard' ? 1.1 : (aiLevel === 'easy' ? 2.4 : 1.65);
        } else {
          var bestD = null, bestSc = 9999;
          var targetP = players[0] && players[0].alive && players[0] !== pl ? players[0] : null;
          var gx = (aiLevel === 'hard' && targetP) ? targetP.x : W / 2;
          var gy = (aiLevel === 'hard' && targetP) ? targetP.y : H / 2;
          for (var md = 0; md < 4; md++) {
            var mc = pc + dirs[md][0], mr = pr + dirs[md][1];
            if (!canStand(mc, mr, pl.id) || danger[mr * COLS + mc] > 0) continue;
            var distGoal = Math.hypot((mc + 0.5) * TILE - gx, (mr + 0.5) * TILE - gy) + (aiLevel === 'easy' ? Math.random() * 140 : 0);
            if (distGoal < bestSc) { bestSc = distGoal; bestD = dirs[md]; }
          }
          if (bestD) movePlayer(pl, (pc + bestD[0] + 0.5) * TILE - pl.x, (pr + bestD[1] + 0.5) * TILE - pl.y, dt * spdMult);
        }
      }
    }

    function updateMonsters(dt) {
      if (bmMode !== 'adventure') return;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      var aliveBefore = 0, aliveAfter = 0;
      for (var i = 0; i < monsters.length; i++) {
        var m = monsters[i];
        if (!m.alive) continue;
        aliveBefore++;
        m.bob += dt * 7;
        if (m.invuln > 0) m.invuln = Math.max(0, m.invuln - dt);

        var mc = Math.floor(m.x / TILE), mr = Math.floor(m.y / TILE);
        // Check flame damage!
        if (m.invuln <= 0) {
          for (var fl = 0; fl < flames.length; fl++) {
            if (flames[fl].c === mc && flames[fl].r === mr) {
              m.hp--;
              m.invuln = 0.9;
              if (m.hp <= 0) {
                m.alive = false;
                shakeMag = Math.max(shakeMag, m.kind === 'boss' ? 14 : 5);
                DuoArena.SFX.explode();
                particles.push({ x: m.x, y: m.y - 12, vx: 0, vy: -35, life: 1.0, max: 1.0, col: '#fde047', text: m.kind === 'boss' ? '💥 HẠ GỤC TRÙM!' : '💥 +1' });
              } else {
                DuoArena.SFX.hit();
                particles.push({ x: m.x, y: m.y - 16, vx: 0, vy: -32, life: 0.7, max: 0.7, col: '#fb7185', text: 'HP ' + m.hp + '/' + m.maxHp });
              }
              break;
            }
          }
        }
        if (!m.alive) continue;
        aliveAfter++;

        // Boss bomb salvo attack!
        if (m.kind === 'boss') {
          m.bombCd -= dt;
          if (m.bombCd <= 0) {
            m.bombCd = Math.max(2.2, 3.6 - (m.maxHp - m.hp) * 0.25);
            var bossRef = players.find(function (p) { return p.alive; }) || players[0];
            placeBomb(bossRef, { c: mc, r: mr, range: 3, fuse: 2.2 });
            var ad = dirs[Math.floor(Math.random() * 4)];
            if (cellAt(mc + ad[0] * 2, mr + ad[1] * 2) === 0) {
              placeBomb(bossRef, { c: mc + ad[0] * 2, r: mr + ad[1] * 2, range: 2, fuse: 2.5 });
            }
          }
        }

        // Monster movement
        var rad = m.kind === 'boss' ? 20 : 15;
        var nx = m.x + m.dx * m.spd * dt;
        var ny = m.y + m.dy * m.spd * dt;
        var nc = Math.floor((nx + m.dx * rad) / TILE);
        var nr = Math.floor((ny + m.dy * rad) / TILE);
        var hit = cellAt(nc, nr) !== 0 || (m.kind !== 'ghost' && !!bombAtCell(nc, nr));
        m.aiCd -= dt;

        if (hit || m.aiCd <= 0) {
          var cands = [];
          for (var d = 0; d < 4; d++) {
            var tc = mc + dirs[d][0], tr = mr + dirs[d][1];
            if (cellAt(tc, tr) === 0 && (m.kind === 'ghost' || !bombAtCell(tc, tr))) cands.push(dirs[d]);
          }
          if (cands.length > 0) {
            var targetPl = players.find(function (x) { return x.alive; });
            if ((m.kind === 'knight' || m.kind === 'boss') && targetPl && Math.random() < 0.72) {
              cands.sort(function (a, b) {
                var da = Math.hypot((mc + a[0] + 0.5) * TILE - targetPl.x, (mr + a[1] + 0.5) * TILE - targetPl.y);
                var db = Math.hypot((mc + b[0] + 0.5) * TILE - targetPl.x, (mr + b[1] + 0.5) * TILE - targetPl.y);
                return da - db;
              });
              m.dx = cands[0][0]; m.dy = cands[0][1];
            } else {
              var pk = cands[Math.floor(Math.random() * cands.length)];
              m.dx = pk[0]; m.dy = pk[1];
            }
          } else {
            m.dx = -m.dx; m.dy = -m.dy;
          }
          m.aiCd = m.kind === 'knight' ? 0.65 : 1.3;
        } else {
          m.x = nx; m.y = ny;
        }

        // Player contact hazard
        for (var pi = 0; pi < players.length; pi++) {
          var pl = players[pi];
          if (!pl.alive || pl.invuln > 0) continue;
          if (Math.hypot(pl.x - m.x, pl.y - m.y) < (m.kind === 'boss' ? 32 : 24)) {
            damagePlayer(pl);
          }
        }
      }

      if (aliveBefore > 0 && aliveAfter === 0) {
        exitUnlocked = true;
        exitRevealed = true;
        if (DuoArena.SFX.doorOpen) DuoArena.SFX.doorOpen();
        particles.push({ x: W / 2, y: H / 2 - 20, vx: 0, vy: -22, life: 1.8, max: 1.8, col: '#4ade80', text: '🚪 ĐÃ HẠ SẠCH QUÁI — VÀO CỬA THOÁT!' });
        renderStats();
      } else if (aliveAfter !== aliveBefore) {
        renderStats();
      }

      // Check entering unlocked Exit Door
      if (exitUnlocked && exitCell) {
        var ex = (exitCell.c + 0.5) * TILE, ey = (exitCell.r + 0.5) * TILE;
        for (var p2 = 0; p2 < players.length; p2++) {
          if (players[p2].alive && Math.hypot(players[p2].x - ex, players[p2].y - ey) < 26) {
            finishAdventureStage(true);
            return;
          }
        }
      }
    }

    function damagePlayer(pl) {
      if (!pl || !pl.alive || pl.invuln > 0) return;
      if (pl.shield) {
        pl.shield = false; pl.invuln = 1.4; DuoArena.SFX.bounce(); renderStats(); return;
      }
      if (bmMode === 'adventure' && pl.lives > 1) {
        pl.lives--;
        pl.invuln = 2.0;
        var sp = SPAWNS[pl.id];
        pl.x = (sp[0] + 0.5) * TILE; pl.y = (sp[1] + 0.5) * TILE;
        DuoArena.SFX.die();
        particles.push({ x: pl.x, y: pl.y - 20, vx: 0, vy: -30, life: 1.0, max: 1.0, col: '#fb7185', text: '💔 Còn ' + pl.lives + ' mạng!' });
        renderStats();
        return;
      }
      pl.alive = false;
      DuoArena.SFX.die();
      renderStats();
    }

    function finishAdventureStage(wonStage) {
      matchWinner = wonStage ? 1 : 99;
      var stg = ADV_STAGES[advStage];
      if (wonStage) {
        var livesLeft = players[0] ? players[0].lives : 1;
        var stars = (livesLeft >= 3 && elapsed <= stg.par) ? 3 : ((livesLeft >= 2 || elapsed <= stg.par + 15) ? 2 : 1);
        advClearedUpgrades = players.map(function (pl) {
          return { maxBombs: pl.maxBombs, range: pl.range, speed: pl.speed, canKick: pl.canKick, pierce: pl.pierce, remote: pl.remote, shield: pl.shield };
        });
        if (DuoArena.Progress) {
          DuoArena.Progress.saveStage('bomberman', advStage, { cleared: true, stars: stars, bestTime: elapsed });
          if (advStage === ADV_STAGES.length - 1) {
            DuoArena.Progress.awardAchievement('bomberman', 'bm_boss', 'Chinh Phục Trùm Pháo Đài Đặt Bom');
          }
        }
        DuoArena.SFX.win();
        if (DuoArena.SFX.starEarn) DuoArena.SFX.starEarn(stars - 1);
        var isLast = advStage >= ADV_STAGES.length - 1;
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: stars,
          title: isLast ? '🏆 CHIẾN THẮNG CHIẾN DỊCH ĐẶT BOM!' : ('🎉 QUA MÀN ' + (advStage + 1) + ': ' + stg.name),
          subtitle: isLast ? 'Bạn đã tiêu diệt Trùm Rồng Bom và hoàn thành toàn bộ 6 màn!' : 'Vật phẩm nâng cấp sẽ được giữ sang màn tiếp theo!',
          stats: [
            { label: 'Thời gian', value: Math.round(elapsed) + 's' },
            { label: 'Mạng còn lại', value: '❤️ ' + livesLeft + '/3' },
            { label: 'Màn', value: (advStage + 1) + '/' + ADV_STAGES.length }
          ],
          actions: [
            ...(isLast ? [] : [{ id: 'bm-adv-next', label: 'Sang Màn ' + (advStage + 2) + ' ▶', cls: 'btn-primary' }]),
            { id: 'bm-adv-replay', label: '🔄 Chơi lại màn này', cls: 'btn-secondary' },
            { id: 'bm-adv-map', label: '🗺️ Chọn màn', cls: 'btn-secondary' }
          ]
        });
      } else {
        DuoArena.SFX.die();
        overlay.innerHTML = DuoArena.UI.renderResultPanel({
          stars: 0,
          title: '💀 THẤT BẠI Ở MÀN ' + (advStage + 1),
          subtitle: 'Hết mạng sống tại ' + stg.name + '!',
          stats: [
            { label: 'Thời gian trụ', value: Math.round(elapsed) + 's' },
            { label: 'Quái còn lại', value: String(monsters.filter(function (m) { return m.alive; }).length) }
          ],
          actions: [
            { id: 'bm-adv-replay', label: '🔄 Thử lại Màn ' + (advStage + 1), cls: 'btn-primary' },
            { id: 'bm-adv-map', label: '🗺️ Chọn màn', cls: 'btn-secondary' }
          ]
        });
      }
      overlay.classList.remove('hidden');
      var nx = overlay.querySelector('#bm-adv-next');
      var rp = overlay.querySelector('#bm-adv-replay');
      var mp = overlay.querySelector('#bm-adv-map');
      if (nx) nx.onclick = function () { advStage++; matchWinner = -1; startRound(); };
      if (rp) rp.onclick = function () { matchWinner = -1; startRound(); };
      if (mp) mp.onclick = showAdventurePicker;
    }

    function showAdventurePicker() {
      var gData = DuoArena.Progress ? DuoArena.Progress.getGame('bomberman') : { stages: {} };
      var html = '<div class="overlay-panel" style="max-width:620px"><h3>🗺️ Adventure Mode — 6 Màn Chiến Dịch</h3>' +
        '<p>Diệt sạch quái vật, phá gạch tìm 🚪 Cửa Thoát và hạ Trùm ở Màn 6!</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:9px;margin:12px 0 16px">';
      ADV_STAGES.forEach(function (st, idx) {
        var rec = gData.stages && gData.stages[String(idx)];
        var stars = rec ? (rec.stars || 0) : 0;
        html += '<button type="button" class="fw-lv-btn' + (idx === advStage ? ' active' : '') + (rec && rec.cleared ? ' done' : '') + '" data-bmadv="' + idx + '">' +
          '<strong>Màn ' + (idx + 1) + '</strong><span>' + st.name + '</span>' +
          '<span style="color:' + (stars > 0 ? '#facc15' : '#64748b') + '">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span></button>';
      });
      html += '</div><div class="overlay-actions"><button type="button" class="btn-secondary" id="bm-adv-close">Đóng</button></div></div>';
      overlay.innerHTML = html;
      overlay.classList.remove('hidden');
      overlay.querySelectorAll('[data-bmadv]').forEach(function (b) {
        b.onclick = function () { advStage = Number(b.dataset.bmadv); matchWinner = -1; startRound(); };
      });
      overlay.querySelector('#bm-adv-close').onclick = function () { overlay.classList.add('hidden'); };
    }

    function showMatchWinner(w) {
      matchWinner = w;
      DuoArena.SFX.win();
      var myIdx = mode === 'online' ? mySeat : 0;
      if (DuoArena.Progress) {
        DuoArena.Progress.recordMatch('bomberman', { won: w === myIdx, draw: w === 99, lost: w !== myIdx && w !== 99 });
      }
      var title = w === 99 ? '💥 HÒA TRẬN!' : ('🏆 ' + P.name(mode, w + 1, null, numPlayers) + ' VÔ ĐỊCH!');
      var stats = [];
      for (var i = 0; i < players.length; i++) {
        stats.push({ label: P.name(mode, i + 1, null, numPlayers), value: '🏆 ' + (wins[i] || 0) + ' hiệp' });
      }
      overlay.innerHTML = DuoArena.UI.renderResultPanel({
        stars: w === myIdx ? 3 : (w === 99 ? 2 : 1),
        title: title,
        subtitle: 'Kết quả chung cuộc BO3 · ' + ARENAS[arenaIdx].name,
        stats: stats,
        actions: [{ id: 'bm-rematch', label: '💣 Đấu trận mới', cls: 'btn-primary' }]
      });
      overlay.classList.remove('hidden');
      overlay.querySelector('#bm-rematch').onclick = function () { restart(true); };
    }

    function sendHostState(force) {
      if (!isHost) return;
      var gSig = grid.join('');
      step.gTick = (step.gTick || 0) + 1;
      var sendGrid = !!force || (gSig !== step.lastGSig) || (step.gTick % 35 === 0);
      if (sendGrid) step.lastGSig = gSig;
      var pkt = {
        type: 'bm_st', arena: arenaIdx, rd: roundId, rw: roundWinner, e: Math.round(elapsed), w: matchWinner, ws: wins,
        force: force ? 1 : 0,
        pl: players.map(function (x) {
          return [Math.round(x.x), Math.round(x.y), x.alive ? 1 : 0, x.maxBombs, x.range, x.shield ? 1 : 0, x.canKick ? 1 : 0, x.pierce ? 1 : 0, Math.round(x.speed), x.invuln > 0 ? 1 : 0, x.remote ? 1 : 0];
        }),
        bm: bombs.map(function (x) {
          var pm = 0;
          for (var pk = 0; pk < players.length; pk++) if (x.pass[players[pk].id]) pm |= (1 << pk);
          return [Math.round(x.x), Math.round(x.y), Math.round(x.fuse * 10), x.pierce ? 1 : 0, pm, x.remote ? 1 : 0];
        }),
        fl: flames.map(function (x) { return [x.c, x.r, x.pierce ? 1 : 0]; }),
        pu: powerups.map(function (x) { return [x.c, x.r, x.type]; })
      };
      if (sendGrid) pkt.g = grid;
      DuoArena.Net.send(pkt);
    }

    function checkWin() {
      if (roundWinner >= 0 || matchWinner >= 0) return;
      var aliveList = players.filter(function (p) { return p.alive; });
      if (bmMode === 'adventure') {
        if (aliveList.length === 0) finishAdventureStage(false);
        return;
      }
      if (aliveList.length <= 1) {
        roundWinner = aliveList.length === 1 ? aliveList[0].id : 99;
        if (roundWinner < 4) {
          wins[roundWinner] = (wins[roundWinner] || 0) + 1;
          renderStats();
          if (wins[roundWinner] >= WINS_NEEDED) {
            showMatchWinner(roundWinner);
            if (isHost) sendHostState(true);
            return;
          }
        }
        roundPause = 2.0;
        DuoArena.SFX.portal();
        particles.push({
          x: W / 2, y: H / 2, vx: 0, vy: -18, life: 1.8, max: 1.8, col: '#fde047',
          text: roundWinner === 99 ? '💥 HÒA HIỆP — ĐÁNH LẠI!' : ('🏆 ' + P.name(mode, roundWinner + 1, null, numPlayers) + ' THẮNG HIỆP!')
        });
        if (isHost) sendHostState(true);
      }
    }

    function step(dt) {
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 24);
      for (var p = particles.length - 1; p >= 0; p--) {
        var prt = particles[p];
        prt.x += prt.vx * dt; prt.y += prt.vy * dt;
        if (prt.grav) prt.vy += prt.grav * dt;
        prt.life -= dt;
        if (prt.life <= 0) particles.splice(p, 1);
      }
      for (var rg = rings.length - 1; rg >= 0; rg--) {
        rings[rg].life -= dt;
        if (rings[rg].life <= 0) rings.splice(rg, 1);
      }
      for (var af = 0; af < ambientFx.length; af++) {
        var a = ambientFx[af];
        if (ARENAS[arenaIdx].ice) { a.y += a.sp * dt; a.x += Math.sin(elapsed + a.ph) * 12 * dt; if (a.y > H) { a.y = -6; a.x = Math.random() * W; } }
        else if (ARENAS[arenaIdx].lava) { a.y -= a.sp * dt; a.x += Math.cos(elapsed + a.ph) * 10 * dt; if (a.y < -6) { a.y = H + 4; a.x = Math.random() * W; } }
      }
      if (matchWinner >= 0) return;

      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('bm_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        var myPl = players[mySeat];
        if (myPl && myPl.alive) {
          movePlayer(myPl, gr - gl, gd - gu, dt);
          if (typeof myPl.tx === 'number' && Math.hypot(myPl.tx - myPl.x, myPl.ty - myPl.y) > 190) {
            myPl.x = myPl.tx; myPl.y = myPl.ty;
          }
        }
        var bSig = roundId + '_' + gu + '' + gd + '' + gl + '' + gr;
        step.sendPose({
          rd: roundId, u: gu, d: gd, l: gl, r: gr,
          x: myPl ? Math.round(myPl.x) : 0,
          y: myPl ? Math.round(myPl.y) : 0
        }, bSig, myPl ? myPl.x : 0, myPl ? myPl.y : 0);
        for (var gi = 0; gi < players.length; gi++) {
          if (gi === mySeat) continue;
          var gp = players[gi];
          if (gp && typeof gp.tx === 'number') {
            var ox = gp.x, oy = gp.y;
            gp.x = DuoArena.smooth(gp.x, gp.tx, dt, 24);
            gp.y = DuoArena.smooth(gp.y, gp.ty, dt, 24);
            gp.vx=(gp.x-ox)/Math.max(dt,.001);
            gp.vy=(gp.y-oy)/Math.max(dt,.001);
            if (Math.abs(gp.vx)>5) gp.dirX=Math.sign(gp.vx);
            if (Math.hypot(gp.x - ox, gp.y - oy) > 0.4) gp.walkT += dt * 12;
          }
        }
        return;
      }

      if (roundPause > 0) {
        roundPause -= dt;
        if (isHost) {
          netAccum += dt;
          if (netAccum >= 0.08) { netAccum = 0; sendHostState(false); }
        }
        if (roundPause <= 0) startRound();
        return;
      }

      elapsed += dt;
      var sec = Math.floor(elapsed);
      if (sec !== lastClockSec) { lastClockSec = sec; clockEl.textContent = sec + 's'; }

      if (bmMode === 'battle' && elapsed > 80) {
        if (!step.spiral) {
          step.spiral = [];
          var c0 = 1, c1 = COLS - 2, r0 = 1, r1 = ROWS - 2;
          while (c0 <= c1 && r0 <= r1) {
            for (var x = c0; x <= c1; x++) step.spiral.push([x, r0]);
            for (var y = r0 + 1; y <= r1; y++) step.spiral.push([c1, y]);
            if (r0 < r1) for (var x2 = c1 - 1; x2 >= c0; x2--) step.spiral.push([x2, r1]);
            if (c0 < c1) for (var y2 = r1 - 1; y2 > r0; y2--) step.spiral.push([c0, y2]);
            c0++; c1--; r0++; r1--;
          }
        }
        sdTimer += dt;
        if (sdTimer >= 0.6 && sdStep < step.spiral.length - 9) {
          sdTimer = 0;
          var spCell = step.spiral[sdStep++];
          var sc = spCell[0], sr = spCell[1];
          setCell(sc, sr, 1);
          shakeMag = Math.max(shakeMag, 3);
          for (var pi = 0; pi < players.length; pi++) {
            if (players[pi].alive && Math.floor(players[pi].x / TILE) === sc && Math.floor(players[pi].y / TILE) === sr) {
              players[pi].alive = false; DuoArena.SFX.die(); renderStats();
            }
          }
        }
      }

      var p0 = players[0];
      if (p0 && p0.alive) {
        var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
        var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
        movePlayer(p0, dx1, dy1, dt);
      }
      if (mode === 'local' && players[1] && players[1].alive) {
        var dx2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        var dy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        movePlayer(players[1], dx2, dy2, dt);
      } else if (isHost) {
        for (var gsi = 1; gsi < players.length; gsi++) {
          var gpl = players[gsi], gk = guestKeysMap[gsi];
          if (!gpl || !gpl.alive || !gk) continue;
          movePlayer(gpl, (gk.r || 0) - (gk.l || 0), (gk.d || 0) - (gk.u || 0), dt);
          if (gk.rd === roundId && typeof gk.x === 'number' && gpl.alive) {
            var gx = gk.x, gy = gk.y, grd = 16;
            var okBox = canStand(Math.floor((gx - grd) / TILE), Math.floor((gy - grd) / TILE), gpl.id)
              && canStand(Math.floor((gx + grd) / TILE), Math.floor((gy - grd) / TILE), gpl.id)
              && canStand(Math.floor((gx - grd) / TILE), Math.floor((gy + grd) / TILE), gpl.id)
              && canStand(Math.floor((gx + grd) / TILE), Math.floor((gy + grd) / TILE), gpl.id);
            if (okBox) DuoArena.applyClientPos(gpl, gx, gy, dt, 150);
          }
        }
      }

      var danger = players.some(p=>p.alive && p.isBot) ? buildDangerMap() : null;
      for (var bi = 0; bi < players.length; bi++) {
        if (players[bi].alive && players[bi].isBot) updateBot(players[bi], danger, dt);
      }

      for (var b = bombs.length - 1; b >= 0; b--) {
        if (b >= bombs.length) continue;
        var bm = bombs[b];
        if (!bm || bm._detonated) continue;
        if (bm.vx !== 0 || bm.vy !== 0) {
          var nbx = bm.x + bm.vx * dt, nby = bm.y + bm.vy * dt;
          var nc = Math.floor((nbx + Math.sign(bm.vx) * 20) / TILE);
          var nr = Math.floor((nby + Math.sign(bm.vy) * 20) / TILE);
          var hitPl = false;
          for (var hp = 0; hp < players.length; hp++) {
            if (players[hp].alive && Math.hypot(players[hp].x - nbx, players[hp].y - nby) < 28 && !bm.pass[players[hp].id]) { hitPl = true; break; }
          }
          var hitBm = bombAtCell(nc, nr);
          if (cellAt(nc, nr) !== 0 || (hitBm && hitBm !== bm) || hitPl) {
            bm.c = Math.floor(bm.x / TILE); bm.r = Math.floor(bm.y / TILE);
            bm.x = (bm.c + 0.5) * TILE; bm.y = (bm.r + 0.5) * TILE;
            bm.vx = 0; bm.vy = 0;
            for (var kp = 0; kp < players.length; kp++) {
              if (players[kp].alive && playerOverlapsTile(players[kp], bm.c, bm.r, 16)) bm.pass[players[kp].id] = true;
            }
          } else {
            bm.x = nbx; bm.y = nby;
            bm.c = Math.floor(bm.x / TILE); bm.r = Math.floor(bm.y / TILE);
          }
        }
        bm.fuse -= dt;
        var tSec = Math.ceil(bm.fuse);
        if (bm.fuse < 0.75 && tSec !== bm.lastTickSec && tSec > 0) {
          bm.lastTickSec = tSec;
          if (DuoArena.SFX.bombTick) DuoArena.SFX.bombTick();
        }
        if (bm.fuse <= 0) detonateBomb(bm);
      }

      for (var f = flames.length - 1; f >= 0; f--) {
        flames[f].life -= dt;
        if (flames[f].life <= 0) flames.splice(f, 1);
      }

      var changedStats = false;
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        if (!pl.alive) continue;
        if (pl.invuln > 0) pl.invuln = Math.max(0, pl.invuln - dt);
        var pc = Math.floor(pl.x / TILE), pr = Math.floor(pl.y / TILE);
        for (var u = powerups.length - 1; u >= 0; u--) {
          if (powerups[u].c === pc && powerups[u].r === pr) {
            var tp = powerups[u].type;
            var txt = lootNames[tp];
            if (tp === 'bomb') pl.maxBombs = Math.min(6, pl.maxBombs + 1);
            else if (tp === 'range') pl.range = Math.min(6, pl.range + 1);
            else if (tp === 'speed') pl.speed = Math.min(245, pl.speed + 20);
            else if (tp === 'kick') pl.canKick = true;
            else if (tp === 'pierce') pl.pierce = true;
            else if (tp === 'remote') pl.remote = true;
            else if (tp === 'shield') pl.shield = true;
            particles.push({ x: pl.x, y: pl.y - 18, vx: 0, vy: -38, life: 1.1, max: 1.1, col: '#fde047', text: txt });
            powerups.splice(u, 1);
            DuoArena.SFX.gem();
            changedStats = true;
          }
        }
        if (pl.invuln <= 0) {
          for (var fl = 0; fl < flames.length; fl++) {
            if (flames[fl].c === pc && flames[fl].r === pr) {
              damagePlayer(pl);
              changedStats = true;
              break;
            }
          }
        }
      }

      updateMonsters(dt);
      if (changedStats) renderStats();
      checkWin();

      if (isHost) {
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.022 : 0.034)) {
          netAccum = 0;
          sendHostState(false);
        }
      }
    }

    function draw() {
      var now = performance.now();
      var a = ARENAS[arenaIdx];
      ctx.save();
      var _shk = (DuoArena.Settings && DuoArena.Settings.shakeScale) ? DuoArena.Settings.shakeScale() : 1;
      if (shakeMag > 0.2 && _shk > 0) ctx.translate((Math.random() - 0.5) * shakeMag * _shk, (Math.random() - 0.5) * shakeMag * _shk);

      ctx.drawImage(floorCache, 0, 0, W, H);

      // Adventure Exit Door (when revealed)
      if (bmMode === 'adventure' && exitRevealed && exitCell) {
        var ex = exitCell.c * TILE, ey = exitCell.r * TILE;
        ctx.save();
        if (exitUnlocked) DuoArena.drawGlow(ctx, ex + TILE / 2, ey + TILE / 2, '#22c55e', 34);
        ctx.globalAlpha=exitUnlocked?1:.45;
        stamp(11,ex+26,ey+22,52,52);
        ctx.restore();
      }

      // Raised blocks share one decoded atlas with the cast and pickups.
      for (var r=0;r<ROWS;r++) for (var c=0;c<COLS;c++) {
        var cell=cellAt(c,r);
        if (!cell) continue;
        var x=c*TILE+26, y=r*TILE+26;
        var tile=cell===1 ? (arenaIdx===3?4+(c+r)%3:4+arenaIdx) : cell===3?8:7;
        ctx.fillStyle='#06062172';
        ctx.beginPath();ctx.roundRect(x-23,y-17,48,48,8);ctx.fill();
        if (atlas.naturalWidth) stamp(tile,x,y-2,57,54);
        else {ctx.fillStyle=cell===1?'#6dadba':'#cf8838';ctx.fillRect(x-24,y-24,48,48);}
      }
      var puCol = { bomb: '#f97316', range: '#ef4444', speed: '#eab308', shield: '#38bdf8', kick: '#22c55e', pierce: '#a855f7', remote: '#06b6d4' };
      var bobPu = Math.sin(now * 0.007) * 3;
      for (var u = 0; u < powerups.length; u++) {
        var pu = powerups[u];
        var px = (pu.c + 0.5) * TILE, py = (pu.r + 0.5) * TILE + bobPu;
        ctx.save();
        DuoArena.drawGlow(ctx, px, py, puCol[pu.type] || '#fff', 24);
        ctx.fillStyle='#121637cb';ctx.beginPath();ctx.arc(px,py,20,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle=puCol[pu.type];ctx.lineWidth=2;ctx.stroke();
        stamp(loot[pu.type],px,py,34,34);
        ctx.restore();
      }

      // Floor blast-zone telegraph
      for (var bd = 0; bd < bombs.length; bd++) {
        var bdm = bombs[bd];
        if (bdm.fuse < 0.85) {
          var warnA = 0.16 + Math.abs(Math.sin(now * 0.025)) * 0.18;
          ctx.fillStyle = bdm.pierce ? ('rgba(192,132,252,' + warnA + ')') : ('rgba(239,68,68,' + warnA + ')');
          var bdc = Math.floor(bdm.x / TILE), bdr = Math.floor(bdm.y / TILE);
          ctx.fillRect(bdc * TILE + 2, bdr * TILE + 2, TILE - 4, TILE - 4);
          var wDirs = [[1,0],[-1,0],[0,1],[0,-1]];
          var wRng = bdm.range || 2;
          for (var wd = 0; wd < 4; wd++) {
            for (var ws = 1; ws <= wRng; ws++) {
              var wc = bdc + wDirs[wd][0] * ws, wr = bdr + wDirs[wd][1] * ws;
              var wcell = cellAt(wc, wr);
              if (wcell === 1) break;
              ctx.fillRect(wc * TILE + 3, wr * TILE + 3, TILE - 6, TILE - 6);
              if ((wcell === 2 || wcell === 3) && !bdm.pierce) break;
            }
          }
        }
      }

      // Bombs (supports remote cyan antenna beacon!)
      for (var b = 0; b < bombs.length; b++) {
        var bm = bombs[b];
        var spdP = bm.fuse < 0.75 ? 0.032 : 0.014;
        var pulse = 1 + Math.sin(now * spdP) * 0.12;
        if (bm.vx || bm.vy) {
          ctx.save();
          ctx.strokeStyle = 'rgba(224,242,254,0.6)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
          var bnx = Math.sign(bm.vx || 0), bny = Math.sign(bm.vy || 0);
          ctx.beginPath();
          ctx.moveTo(bm.x - bnx * 16 - bny * 6, bm.y - bny * 16 - bnx * 6);
          ctx.lineTo(bm.x - bnx * 32 - bny * 6, bm.y - bny * 32 - bnx * 6);
          ctx.moveTo(bm.x - bnx * 16 + bny * 6, bm.y - bny * 16 + bnx * 6);
          ctx.lineTo(bm.x - bnx * 32 + bny * 6, bm.y - bny * 32 + bnx * 6);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save(); ctx.translate(bm.x, bm.y);
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(0, 14, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.scale(pulse, pulse);
        stamp(bm.remote?10:9,0,0,44,44);
        ctx.strokeStyle=bm.pierce?'#dfacff':'#fff2ae';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.arc(0,0,21,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,bm.fuse/2.4));ctx.stroke();
        ctx.restore();
      }

      // Shockwave rings
      for (var rI = 0; rI < rings.length; rI++) {
        var rg = rings[rI], frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.75;
        ctx.strokeStyle = rg.col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Connected 3-layer Bomberman cross flames
      var flameMap = {};
      for (var fm = 0; fm < flames.length; fm++) flameMap[flames[fm].c + ',' + flames[fm].r] = flames[fm];
      for (var f = 0; f < flames.length; f++) {
        var fl = flames[f], fx = fl.c * TILE, fy = fl.r * TILE;
        var alpha = Math.min(1, (fl.life / (fl.max || 0.46)) * 1.45);
        var hasL = !!flameMap[(fl.c - 1) + ',' + fl.r], hasR = !!flameMap[(fl.c + 1) + ',' + fl.r];
        var hasU = !!flameMap[fl.c + ',' + (fl.r - 1)], hasD = !!flameMap[fl.c + ',' + (fl.r + 1)];
        var padL = hasL ? -4 : 3, padR = hasR ? -4 : 3, padU = hasU ? -4 : 3, padD = hasD ? -4 : 3;
        ctx.save(); ctx.globalAlpha = alpha;
        DuoArena.drawGlow(ctx, fx + TILE / 2, fy + TILE / 2, fl.pierce ? '#a855f7' : '#f97316', TILE * 0.74);
        ctx.fillStyle = fl.pierce ? '#9333ea' : '#e52787';
        ctx.beginPath(); ctx.roundRect(fx + padL, fy + padU, TILE - padL - padR, TILE - padU - padD, 11); ctx.fill();
        ctx.fillStyle = fl.pierce ? '#86edff' : '#ffac54';
        ctx.beginPath(); ctx.roundRect(fx + padL + 6, fy + padU + 6, Math.max(8, TILE - padL - padR - 12), Math.max(8, TILE - padU - padD - 12), 8); ctx.fill();
        ctx.translate(fx+26,fy+26);ctx.rotate(now*.006);
        ctx.fillStyle='#fffdea';
        ctx.beginPath();
        for(var ray=0;ray<8;ray++) {
          var radius=ray%2?6:15+4*alpha;
          ctx.lineTo(Math.cos(ray*Math.PI/4)*radius,Math.sin(ray*Math.PI/4)*radius);
        }
        ctx.fill();
        ctx.restore();
      }

      // Illustrated Adventure Monsters & Winged Dragon Boss (Studio Sprite Engine v33)
      for (var mi = 0; mi < monsters.length; mi++) {
        var m = monsters[mi];
        if (!m.alive) continue;
        if (m.invuln > 0 && Math.floor(now / 70) % 2 === 0) continue;
        DuoArena.Sprites.drawMonster(ctx, { kind: m.kind, x: m.x, y: m.y, bob: m.bob, now: now });
        if (m.maxHp > 1) {
          var bw = m.kind === 'boss' ? 48 : 30;
          var byH = m.y - (m.kind === 'boss' ? 38 : 32);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(m.x - bw / 2, byH, bw, 6);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(m.x - bw / 2 + 1, byH + 1, (bw - 2) * (m.hp / m.maxHp), 4);
        }
      }

      // Full-Body Articulated Bomberman Heroes (Studio Sprite Engine v33)
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        if (!pl.alive) continue;
        if (pl.invuln > 0 && Math.floor(now / 80) % 2 === 0) continue;
        var mvNow = Math.hypot(pl.vx || 0, pl.vy || 0) > 10;
        if (Math.abs(pl.dirX)>.1) pl.face=pl.dirX<0?-1:1;
        var bounce=mvNow?Math.abs(Math.sin(pl.walkT))*4:Math.sin(now*.004+i)*1.2;
        ctx.save();
        ctx.translate(pl.x,pl.y);
        ctx.fillStyle='#0811288a';ctx.beginPath();ctx.ellipse(0,16,19,6,0,0,Math.PI*2);ctx.fill();
        if(pl.shield) {ctx.fillStyle='#48ffe655';ctx.strokeStyle='#a3fffc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-4,26,0,Math.PI*2);ctx.fill();ctx.stroke();}
        ctx.scale(pl.face||1,1);
        ctx.rotate(mvNow?Math.sin(pl.walkT)*.1:0);
        if (atlas.naturalWidth) stamp((p1SkinIdx+i)%4,0,-5-bounce,48,pl.placeAnim>0?43:49);
        else DuoArena.Sprites.drawBomber(ctx,{x:0,y:0,col:pl.col,hat:pl.hat,now:now});
        ctx.restore();
        var pTag = (mode === 'online')
          ? (i === mySeat ? 'BẠN' : (i === 0 ? 'CHỦ' : ('K' + i)))
          : (pl.isBot ? ('BOT ' + i) : ('P' + (i + 1)));
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.beginPath(); ctx.roundRect(pl.x - 18, pl.y - 42, 36, 13, 6); ctx.fill();
        ctx.fillStyle = pl.col; ctx.font = '800 9px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pTag, pl.x, pl.y - 35.5);
        ctx.restore();
      }

      // Arena atmospheric particles (snowflakes in Ice Arena, embers in Lava Arena!)
      if (!DuoArena.Perf.lowFx && (a.ice || a.lava)) {
        ctx.fillStyle = a.ice ? 'rgba(224,242,254,0.55)' : 'rgba(251,146,60,0.48)';
        for (var afi = 0; afi < ambientFx.length; afi++) {
          ctx.beginPath(); ctx.arc(ambientFx[afi].x, ambientFx[afi].y, ambientFx[afi].r, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (bmMode === 'battle' && elapsed > 77 && elapsed < 84) {
        ctx.fillStyle = 'rgba(220,38,38,0.88)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 140, 14, 280, 34, 10); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚠️ BO TƯỜNG TỬ THẦN ĐANG ĐÓNG!', W / 2, 36);
      }

      for (var pt = 0; pt < particles.length; pt++) {
        var prt = particles[pt];
        ctx.globalAlpha = Math.max(0, prt.life / (prt.max || 0.44));
        if (prt.text) {
          ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a'; ctx.fillText(prt.text, prt.x + 1.5, prt.y + 1.5);
          ctx.fillStyle = prt.col; ctx.fillText(prt.text, prt.x, prt.y);
        } else {
          ctx.fillStyle = prt.col;
          ctx.fillRect(prt.x - 3, prt.y - 3, prt.sz || 6, prt.sz || 6);
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      draw();
    }

    var bmKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || matchWinner >= 0 || roundPause > 0) return;
        if (isGuest) {
          var mPl = players[mySeat];
          if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
            DuoArena.Net.send({ type: 'bm_bomb', rd: roundId, x: mPl ? Math.round(mPl.x) : null, y: mPl ? Math.round(mPl.y) : null });
          } else if (code === 'KeyQ' || code === 'ShiftLeft' || code === 'ShiftRight') {
            DuoArena.Net.send({ type: 'bm_det', rd: roundId, force: 1 });
          }
          return;
        }
        if (code === 'Space' || code === 'KeyE') placeBomb(players[0]);
        else if (code === 'KeyQ' || code === 'ShiftLeft') detonateRemoteFor(players[0]);
        else if (mode === 'local' && (code === 'Enter' || code === 'Slash')) placeBomb(players[1]);
        else if (mode === 'local' && code === 'ShiftRight') detonateRemoteFor(players[1]);
        else if (mode !== 'local' && code === 'ShiftRight') detonateRemoteFor(players[0]);
      }
    });


    if (arenaBtn) {
      arenaBtn.onclick = function () {
        arenaBtn.blur();
        if (bmMode === 'adventure') { showAdventurePicker(); return; }
        if (isGuest) { DuoArena.toast('Chủ phòng là người đổi đấu trường.'); return; }
        arenaIdx = (arenaIdx + 1) % ARENAS.length;
        DuoArena.SFX.click();
        restart(true);
      };
    }

    if (skinBtn) {
      skinBtn.onclick = function () {
        skinBtn.blur();
        p1SkinIdx = (p1SkinIdx + 1) % SKINS.length;
        skinBtn.textContent = '🎨 ' + SKINS[p1SkinIdx].name.split(' ')[0];
        DuoArena.SFX.click();
        var skins = skinOrder();
        for (var i = 0; i < players.length; i++) { players[i].col = skins[i].col; players[i].hat = skins[i].hat; }
        renderStats();
      };
    }

    container.querySelectorAll('[data-bmm]').forEach(function (b) {
      b.onclick = function () {
        b.blur();
        bmMode = b.dataset.bmm;
        container.querySelectorAll('[data-bmm]').forEach(function (x) { x.classList.toggle('active', x === b); });
        container.querySelectorAll('[data-bmp]').forEach(function (x) { x.classList.toggle('hidden', bmMode === 'adventure'); });
        container.querySelectorAll('[data-bmai]').forEach(function (x) { x.classList.toggle('hidden', bmMode === 'adventure'); });
        DuoArena.SFX.click();
        advStage = 0;
        restart(false);
      };
    });

    container.querySelectorAll('[data-bmp]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); numPlayers = Number(b.dataset.bmp);
        container.querySelectorAll('[data-bmp]').forEach(function (x) { x.classList.toggle('active', x === b); });
        restart(false);
      };
    });

    container.querySelectorAll('[data-bmai]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); aiLevel = b.dataset.bmai;
        container.querySelectorAll('[data-bmai]').forEach(function (x) { x.classList.toggle('active', x === b); });
        DuoArena.SFX.click();
      };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        var srcSeat = typeof msg._fromSeat === 'number' ? msg._fromSeat : 1;
        if (isHost && msg.type === 'bm_sync') sendHostState(true);
        else if (isHost && msg.type === 'bm_in' && msg.rd === roundId) { guestKeysMap[srcSeat] = msg; }
        else if (isHost && msg.type === 'bm_bomb') {
          if (typeof msg.rd === 'number' && msg.rd !== roundId) return;
          var bp = players[srcSeat];
          if (bp && bp.alive) {
            if (typeof msg.x === 'number' && Math.hypot(msg.x - bp.x, msg.y - bp.y) < 120 && canStand(Math.floor(msg.x / TILE), Math.floor(msg.y / TILE), bp.id)) { bp.x = msg.x; bp.y = msg.y; }
            placeBomb(bp);
          }
        } else if (isHost && msg.type === 'bm_det') {
          if (typeof msg.rd === 'number' && msg.rd !== roundId) return;
          detonateRemoteFor(players[srcSeat]);
        } else if (isHost && msg.type === 'bm_restart') restart(false);
        else if (isGuest && !srcSeat && msg.type === 'bm_st') {
          if (msg.rd < roundId) return;
          var newRound = msg.rd !== roundId;
          if (newRound && !msg.g) {
            if (step.requested !== msg.rd) {
              step.requested=msg.rd;
              DuoArena.Net.send({type:'bm_sync'});
            }
            return;
          }
          if (newRound) {
            matchWinner = -1;
            overlay.classList.add('hidden');
            if (ARENAS[msg.arena]) arenaIdx = msg.arena;
            arenaBtn.textContent = ARENAS[arenaIdx].name;
            roundId = msg.rd; roundWinner = -1;
            bombs = []; flames = []; particles = []; rings = [];
            bakeFloor();
          }
          var nextEl = msg.e || 0;
          if (nextEl !== elapsed) { elapsed = nextEl; clockEl.textContent = elapsed + 's'; }
          if (msg.g) {
            if (!newRound && grid.length === msg.g.length) {
              for (var gi2 = 0; gi2 < grid.length; gi2++) {
                if ((grid[gi2] === 2 || grid[gi2] === 3) && msg.g[gi2] === 0) {
                  var dc = gi2 % COLS, dr = Math.floor(gi2 / COLS);
                  for (var dp = 0; dp < 6; dp++) {
                    particles.push({
                      x: (dc + 0.5) * TILE, y: (dr + 0.5) * TILE,
                      vx: (Math.random() - 0.5) * 200, vy: -50 - Math.random() * 120, grav: 420,
                      life: 0.4, max: 0.4, col: grid[gi2] === 3 ? '#fde047' : '#fb923c', sz: 5
                    });
                  }
                }
              }
            }
            grid = msg.g;
          }
          var statsChanged = false;
          if (msg.ws && JSON.stringify(msg.ws) !== JSON.stringify(wins)) { wins = msg.ws; statsChanged = true; }
          if (typeof msg.rw === 'number' && msg.rw >= 0 && roundWinner < 0 && !newRound) {
            roundWinner = msg.rw;
            DuoArena.SFX.portal();
            particles.push({
              x: W / 2, y: H / 2, vx: 0, vy: -18, life: 1.8, max: 1.8, col: '#fde047',
              text: roundWinner === 99 ? '💥 HÒA HIỆP — ĐÁNH LẠI!' : ('🏆 ' + P.name(mode, roundWinner + 1, null, numPlayers) + ' THẮNG HIỆP!')
            });
          }
          if (msg.pl) {
            for (var i = 0; i < msg.pl.length && i < players.length; i++) {
              var pl = players[i], d = msg.pl[i];
              pl.tx = d[0]; pl.ty = d[1];
              if (newRound || typeof pl.x !== 'number') { pl.x = d[0]; pl.y = d[1]; }
              var na = !!d[2], ns = !!d[5], nk = !!d[6], np = !!d[7], nr = !!d[10];
              var nSpd = d[8] || pl.speed || 150;
              var nInv = d[9] ? 0.5 : 0;
              if (pl.alive && !na) DuoArena.SFX.die();
              if (!newRound && i === mySeat && (d[3] > pl.maxBombs || d[4] > pl.range || nSpd > pl.speed || (!pl.shield && ns) || (!pl.canKick && nk) || (!pl.pierce && np) || (!pl.remote && nr))) {
                DuoArena.SFX.gem();
                particles.push({ x: pl.x, y: pl.y - 20, vx: 0, vy: -36, life: 0.9, max: 0.9, col: '#fde047', text: '+NÂNG CẤP!' });
              }
              if (pl.alive !== na || pl.maxBombs !== d[3] || pl.range !== d[4] || pl.shield !== ns || pl.canKick !== nk || pl.pierce !== np || pl.remote !== nr) statsChanged = true;
              pl.alive = na; pl.maxBombs = d[3]; pl.range = d[4]; pl.shield = ns; pl.canKick = nk; pl.pierce = np; pl.remote = nr;
              pl.speed = nSpd; pl.invuln = nInv;
            }
          }
          bombs = (msg.bm || []).map(function (a) {
            var bc = Math.floor(a[0] / TILE), br = Math.floor(a[1] / TILE);
            var pass = {};
            var pm = a[4] || 0;
            for (var pk = 0; pk < players.length; pk++) if (pm & (1 << pk)) pass[players[pk].id] = true;
            if (players[mySeat] && playerOverlapsTile(players[mySeat], bc, br, 16)) pass[players[mySeat].id] = true;
            return { x: a[0], y: a[1], c: bc, r: br, fuse: a[2] / 10, pierce: !!a[3], remote: !!a[5], pass: pass };
          });
          var hadFlames = flames.length > 0;
          flames = (msg.fl || []).map(function (a) { return { c: a[0], r: a[1], pierce: !!a[2], life: 0.3, max: 0.46 }; });
          if (!hadFlames && flames.length > 0) {
            DuoArena.SFX.explode();
            shakeMag = Math.max(shakeMag, 6);
            rings.push({ x: (flames[0].c + 0.5) * TILE, y: (flames[0].r + 0.5) * TILE, r: 8, maxR: TILE * 1.5, col: flames[0].pierce ? '#c084fc' : '#fb923c', life: 0.28, max: 0.28 });
          }
          powerups = (msg.pu || []).map(function (a) { return { c: a[0], r: a[1], type: a[2] }; });
          if (statsChanged) renderStats();
          if (msg.w >= 0 && matchWinner < 0) showMatchWinner(msg.w);
        }
      });
    }

    window.addEventListener('resize', resize);
    resize();
    restart(false);
    if (isGuest) DuoArena.Net.send({type:'bm_sync'});
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);

        bmKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     3. THOÁT KHỎI BÀ NGOẠI 3D / GRANNY v31 P3 (NHÀ 3 TẦNG · 2 LỐI THOÁT · AI 6 TRẠNG THÁI)
        - 3 Tầng liên thông qua Cầu thang: Tầng Hầm (0) · Tầng Trệt & Gara (1) · Tầng 2 Gác Mái (2)
        - 2 Lối thoát: Cửa Chính (4 khóa) & Gara Xe Hơi (Bugi + Ắc quy + Chìa xe) + Rương/Két khóa (Tua vít)
        - AI Bà Ngoại 6 trạng thái: patrol -> alert -> investigate -> search -> chase -> return (+ stunned)
        - Practice Mode + 3 Cấp độ (Dễ / Thường / Ác mộng) + Độ nhạy xoay + Gợi ý manh mối + Âm thanh định hướng
     ========================================================================= */
  DuoArena.createGrannyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 960, H = 600;
    var MAX_DAYS = 5;
    var GW = 24, GH = 15, CELL = 40;

    var DIFF_CFG = {
      practice:  { label: 'Tập luyện', noGranny: true,  patrol: 0,  inv: 0,   chase: 0,   hear: 0,    vis: 0,   stun: 16, trapCd: 999, flicker: 0.02 },
      easy:      { label: 'Dễ',        noGranny: false, patrol: 62, inv: 80,  chase: 92,  hear: 0.78, vis: 175, stun: 16, trapCd: 24,  flicker: 0.04 },
      normal:    { label: 'Thường',    noGranny: false, patrol: 76, inv: 98,  chase: 112, hear: 1.0,  vis: 205, stun: 13, trapCd: 17,  flicker: 0.08 },
      nightmare: { label: 'Ác mộng',   noGranny: false, patrol: 92, inv: 118, chase: 134, hear: 1.28, vis: 235, stun: 9,  trapCd: 12,  flicker: 0.16 }
    };
    var difficulty = 'normal';
    var lookSens = 1.0;

    var FLOOR_NAMES = ['Tầng Hầm', 'Tầng Trệt & Gara', 'Tầng 2 · Gác Mái'];
    var FLOORS = [
      [
        '555555555555555555555555',
        '500000050000000500000005',
        '500000050000000500000005',
        '500000000000000000000005',
        '500000000000000000000005',
        '500000050055500500000005',
        '555500550055500550055555',
        '500000000000000000000005',
        '500000000000000000000005',
        '500000050000000500000005',
        '500000050000000500000005',
        '500000000000000500000005',
        '500000000000000000000005',
        '500000050000000000000005',
        '555555555555555555555555'
      ],
      [
        '111111111113311111111111',
        '100000020000000200000001',
        '100000020000000200000001',
        '100000020000000200000001',
        '100000000000000000000001',
        '100000000000000000000001',
        '100000020022200200000001',
        '122200220022200220022221',
        '100000020000000200000001',
        '100000020000000200000004',
        '100000000000000000000004',
        '100000000000000000000001',
        '100000020000000200000001',
        '100000020000000200000001',
        '111111111111111111111111'
      ],
      [
        '666666666666666666666666',
        '600000060000000600000006',
        '600000060000000600000006',
        '600000000000000600000006',
        '600000000000000000000006',
        '600000060000000000000006',
        '666006660066600660066666',
        '600000000066600000000006',
        '600000000000000000000006',
        '600000060000000600000006',
        '600000060000000600000006',
        '600000000000000000000006',
        '600000000000000000000006',
        '600000060000000600000006',
        '666666666666666666666666'
      ]
    ];

    var STAIRS = [
      { id: 'b_to_g', floor: 0, x: 21.5 * CELL, y: 12.5 * CELL, toFloor: 1, toX: 21.5 * CELL, toY: 12.5 * CELL, label: '▲ Lên Tầng Trệt' },
      { id: 'g_to_b', floor: 1, x: 21.5 * CELL, y: 12.5 * CELL, toFloor: 0, toX: 21.5 * CELL, toY: 12.5 * CELL, label: '▼ Xuống Tầng Hầm' },
      { id: 'g_to_a', floor: 1, x: 2.5 * CELL,  y: 2.5 * CELL,  toFloor: 2, toX: 2.5 * CELL,  toY: 2.5 * CELL,  label: '▲ Lên Gác Mái (Tầng 2)' },
      { id: 'a_to_g', floor: 2, x: 2.5 * CELL,  y: 2.5 * CELL,  toFloor: 1, toX: 2.5 * CELL,  toY: 2.5 * CELL,  label: '▼ Xuống Tầng Trệt' }
    ];

    var HIDERS = [
      { floor: 0, x: 64,  y: 64,  w: 42, h: 36, label: 'Kệ sắt Hầm' },
      { floor: 0, x: 854, y: 64,  w: 42, h: 36, label: 'Tủ Hầm' },
      { floor: 1, x: 64,  y: 500, w: 42, h: 36, label: 'Tủ Bếp' },
      { floor: 1, x: 854, y: 64,  w: 42, h: 36, label: 'Giường Trệt' },
      { floor: 2, x: 854, y: 64,  w: 42, h: 36, label: 'Tủ Gác Mái' },
      { floor: 2, x: 64,  y: 500, w: 42, h: 36, label: 'Gầm Giường' }
    ];

    var CREAKS = [
      { floor: 1, x: 220, y: 180, r: 24 }, { floor: 1, x: 480, y: 140, r: 26 },
      { floor: 1, x: 480, y: 440, r: 26 }, { floor: 2, x: 480, y: 160, r: 26 },
      { floor: 2, x: 720, y: 440, r: 24 }, { floor: 0, x: 480, y: 310, r: 24 }
    ];

    var DOOR = { floor: 1, x: 440, y: 0, w: 80, h: 40 };
    var GARAGE_CAR = { floor: 1, x: 816, y: 380, r: 34 };
    var CONTAINERS = [
      { id: 'attic_chest', floor: 2, x: 816, y: 460, name: 'Rương Gác Mái', needTool: 'screw', opened: false, contains: 'master' },
      { id: 'base_safe',   floor: 0, x: 140, y: 480, name: 'Két Tầng Hầm',  needTool: 'screw', opened: false, contains: 'carkey' }
    ];

    var doorLocks = { plank: true, wire: true, padlock: true, master: true };
    var carState = { spark: false, battery: false, carkey: false };

    var ITEM_DEFS = [
      { id: 'hammer',   name: 'Búa',          icon: '🔨', lock: 'plank',   col: '#f59e0b', msg: 'Đã cạy ván gỗ khỏi Cửa Chính!' },
      { id: 'pliers',   name: 'Kìm',          icon: '✂️', lock: 'wire',    col: '#ef4444', msg: 'Đã cắt dây báo động Cửa Chính!' },
      { id: 'padkey',   name: 'Chìa Ổ Khóa',  icon: '🗝️', lock: 'padlock', col: '#38bdf8', msg: 'Đã mở ổ khóa sắt Cửa Chính!' },
      { id: 'master',   name: 'Chìa Chính',   icon: '🔑', lock: 'master',  col: '#facc15', msg: 'Mở khóa chính — THOÁT QUA CỬA CHÍNH!' },
      { id: 'screw',    name: 'Tua Vít',      icon: '🪛', lock: null,      col: '#cbd5e1', msg: 'Dùng mở Rương Gác Mái hoặc Két Tầng Hầm!' },
      { id: 'spark',    name: 'Bugi Xe',      icon: '🔌', car: 'spark',    col: '#38bdf8', msg: 'Đã lắp Bugi vào động cơ xe!' },
      { id: 'battery',  name: 'Ắc Quy Xe',    icon: '🔋', car: 'battery',  col: '#22c55e', msg: 'Đã lắp Ắc Quy vào xe trong Gara!' },
      { id: 'carkey',   name: 'Chìa Khóa Xe', icon: '🚘', car: 'carkey',   col: '#fb923c', msg: 'Khởi động xe húc tung cửa Gara!' },
      { id: 'crossbow', name: 'Nỏ Thuốc Mê',  icon: '🏹', lock: null,      col: '#34d399', msg: 'Bắn gây mê Bà Ngoại!' }
    ];

    // Procedural 64x64 wall textures (5 distinct materials)
    function makeTex(fn) {
      var c = document.createElement('canvas'); c.width = 64; c.height = 64;
      fn(c.getContext('2d')); return c;
    }
    var TEX_WALLPAPER = makeTex(function (g) {
      g.fillStyle = '#5c5340'; g.fillRect(0, 0, 64, 64);
      for (var x = 0; x < 64; x += 8) { g.fillStyle = (x % 16 === 0) ? '#6b6049' : '#4f4736'; g.fillRect(x, 0, 8, 44); }
      g.fillStyle = 'rgba(30,24,14,0.22)';
      for (var y = 6; y < 40; y += 12) for (var x2 = 4; x2 < 64; x2 += 16) { g.beginPath(); g.moveTo(x2, y - 3); g.lineTo(x2 + 3, y); g.lineTo(x2, y + 3); g.lineTo(x2 - 3, y); g.closePath(); g.fill(); }
      g.fillStyle = '#332215'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 44, 64, 3);
      g.fillStyle = '#3b2618'; g.fillRect(0, 47, 64, 17);
      g.strokeStyle = '#24160d'; g.lineWidth = 2; g.strokeRect(4, 50, 24, 11); g.strokeRect(36, 50, 24, 11);
    });
    var TEX_WOOD = makeTex(function (g) {
      g.fillStyle = '#523420'; g.fillRect(0, 0, 64, 64);
      for (var x = 0; x < 64; x += 8) { g.fillStyle = (x % 16 === 0) ? '#5e3c25' : '#472c1a'; g.fillRect(x, 0, 8, 64); }
      g.strokeStyle = '#2b180c'; g.lineWidth = 2; g.strokeRect(4, 6, 56, 24); g.strokeRect(4, 34, 56, 24);
    });
    var TEX_DOOR = makeTex(function (g) {
      g.fillStyle = '#6b2714'; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = '#3a1208'; g.lineWidth = 3; g.strokeRect(2, 2, 60, 60);
      g.fillStyle = '#571e0f'; g.fillRect(8, 8, 20, 22); g.fillRect(36, 8, 20, 22); g.fillRect(8, 36, 20, 22); g.fillRect(36, 36, 20, 22);
      g.fillStyle = '#facc15'; g.beginPath(); g.arc(52, 34, 3.5, 0, Math.PI * 2); g.fill();
    });
    var TEX_GARAGE = makeTex(function (g) {
      g.fillStyle = '#475569'; g.fillRect(0, 0, 64, 64);
      for (var y = 0; y < 64; y += 12) { g.fillStyle = (y % 24 === 0) ? '#64748b' : '#334155'; g.fillRect(0, y, 64, 10); g.fillStyle = '#1e293b'; g.fillRect(0, y + 10, 64, 2); }
      g.fillStyle = '#facc15'; g.fillRect(4, 48, 56, 6);
      g.fillStyle = '#0f172a'; for (var sx = 6; sx < 58; sx += 12) g.fillRect(sx, 48, 6, 6);
    });
    var TEX_BASEMENT = makeTex(function (g) {
      g.fillStyle = '#334155'; g.fillRect(0, 0, 64, 64);
      for (var y = 0; y < 64; y += 16) {
        for (var x = 0; x < 64; x += 32) {
          var ox = (y / 16) % 2 ? 16 : 0;
          g.fillStyle = ((x + y) % 32 === 0) ? '#475569' : '#3b4a5e';
          g.fillRect((x + ox) % 64, y + 1, 30, 14);
        }
      }
      g.fillStyle = 'rgba(15,23,42,0.35)'; g.fillRect(0, 0, 64, 10);
    });
    var TEX_ATTIC = makeTex(function (g) {
      g.fillStyle = '#4a3525'; g.fillRect(0, 0, 64, 64);
      for (var y = 0; y < 64; y += 10) { g.fillStyle = (y % 20 === 0) ? '#59402d' : '#3d2b1e'; g.fillRect(0, y, 64, 9); g.fillStyle = '#241810'; g.fillRect(0, y + 9, 64, 1); }
    });

    var surfaces = new Image(), props = new Image();
    var propIndex = {padkey:8, master:9, carkey:10, screw:11, hammer:12, pliers:13, spark:14, battery:15};
    props.src = 'assets/arcade/relics.webp';
    function paintProp(id,x,y,w,h) {
      if (!props.naturalWidth || id == null) return false;
      var row=id>>2, cuts=[0,387,691,964,1254];
      var sx=(id%4)*313.5;
      ctx.drawImage(props,sx+2,cuts[row]+4,309,cuts[row+1]-cuts[row]-8,x-w/2,y-h/2,w,h);
      return true;
    }

    // Cast the floor in horizontal rows. Reuse a small buffer at all display resolutions.
    var floorLayer=document.createElement('canvas');
    floorLayer.width=360; floorLayer.height=132;
    var floorCtx=floorLayer.getContext('2d',{alpha:false});
    var floorPixels=floorCtx.createImageData(360,132), parquet;
    surfaces.onload=function () {
      var sample=document.createElement('canvas');
      sample.width=sample.height=256;
      var g=sample.getContext('2d');
      g.drawImage(surfaces,3,643,314,314,0,0,256,256);
      try { parquet=g.getImageData(0,0,256,256).data; } catch (_) { /* local file origin */ }
    };
    surfaces.src='assets/arcade/manor.webp';
    function floorCast(viewer, horizon) {
      if(!parquet || DuoArena.Perf.lowFx) return;
      if(floorCast.x===viewer.x && floorCast.y===viewer.y && floorCast.angle===viewer.ang &&
         floorCast.horizon===horizon && floorCast.floor===viewer.floor) {
        ctx.drawImage(floorLayer,0,horizon,W,H-horizon);
        return;
      }
      floorCast.x=viewer.x; floorCast.y=viewer.y; floorCast.angle=viewer.ang;
      floorCast.horizon=horizon; floorCast.floor=viewer.floor;
      var dx=Math.cos(viewer.ang), dy=Math.sin(viewer.ang);
      var out=floorPixels.data, idx=0;
      var basement=viewer.floor===0;
      for(var row=0; row<132; row++) {
        var distance=H*.5*132/((row+.5)*(H-horizon));
        var span=distance*Math.tan(.575);
        var u=(viewer.x/CELL+distance*dx+dy*span)*96;
        var v=(viewer.y/CELL+distance*dy-dx*span)*96;
        var du=-dy*span*192/360, dv=dx*span*192/360;
        var shade=.8/(1+distance*.42);
        for(var col=0;col<360;col++) {
          var j=(((v&255)<<8)+(u&255))*4;
          out[idx++]=parquet[j]*shade*(basement ? .38 : 1)+9;
          out[idx++]=parquet[j+1]*shade+10;
          out[idx++]=parquet[j+2]*shade*(basement?2.6:1)+14;
          out[idx++]=255;
          u+=du; v+=dv;
        }
      }
      floorCtx.putImageData(floorPixels,0,0);
      ctx.drawImage(floorLayer,0,horizon,W,H-horizon);
    }

    // A quiet draft, routed through the same effects volume as the other room sounds.
    var wind, windGain, windTone, nextGust=0;
    function roomTone(fl) {
      var quiet=destroyed || outcome || document.hidden || DuoArena.Pause.isPaused() || DuoArena.SFX.isMuted();
      var ac=wind ? wind.context : quiet ? null : DuoArena.getAudioContext();
      if(!ac || ac.state!=='running') return;
      if(!wind) {
        var buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
        var data=buffer.getChannelData(0);
        for(var i=0;i<data.length;i++) data[i]=Math.random()*2-1;
        wind=ac.createBufferSource(); wind.buffer=buffer; wind.loop=true;
        windTone=ac.createBiquadFilter(); windTone.type='bandpass'; windTone.Q.value=2;
        windGain=ac.createGain(); windGain.gain.value=0;
        wind.connect(windTone); windTone.connect(windGain); windGain.connect(DuoArena.getAudioMasterBus());
        wind.start();
      }
      if(quiet && nextGust===0) return;
      if(quiet || animT>=nextGust) {
        nextGust=quiet?0:animT+.55;
        windTone.frequency.setTargetAtTime([110,185,330][fl]+45*Math.sin(animT*.55),ac.currentTime,.6);
        windGain.gain.setTargetAtTime(quiet?0:.08+.03*Math.cos(animT*.8),ac.currentTime,quiet ? .04 : .5);
      }
    }
    function muteDraft() {nextGust=0; if(windGain) windGain.gain.setTargetAtTime(0,wind.context.currentTime,.03);}
    var offPause=DuoArena.Pause.onChange(muteDraft);
    document.addEventListener('visibilitychange',muteDraft);

    function mapAt(fl, gx, gy) {
      if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return 1;
      var m = FLOORS[fl] || FLOORS[1];
      return Number(m[gy][gx]);
    }
    function collidesWall(fl, x, y, r) {
      var pts = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
      for (var i = 0; i < 4; i++) {
        if (mapAt(fl, Math.floor(pts[i][0] / CELL), Math.floor(pts[i][1] / CELL)) !== 0) return true;
      }
      return false;
    }

    var routes = new Map();
    function bfsNextStep(fl, sx, sy, tx, ty) {
      var sgx = Math.max(1, Math.min(GW - 2, Math.floor(sx / CELL)));
      var sgy = Math.max(1, Math.min(GH - 2, Math.floor(sy / CELL)));
      var tgx = Math.max(1, Math.min(GW - 2, Math.floor(tx / CELL)));
      var tgy = Math.max(1, Math.min(GH - 2, Math.floor(ty / CELL)));
      if (sgx === tgx && sgy === tgy) return { x: tx, y: ty };
      var routeId = fl*GW*GH*GW*GH+(sgy*GW+sgx)*GW*GH+tgy*GW+tgx;
      if(routes.has(routeId)) return routes.get(routeId);
      var q = [{ x: sgx, y: sgy, first: null }];
      var vis = new Uint8Array(GW * GH); vis[sgy * GW + sgx] = 1;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (var head=0;head<q.length;head++) {
        var cur = q[head];
        for (var i = 0; i < 4; i++) {
          var nx = cur.x + dirs[i][0], ny = cur.y + dirs[i][1];
          if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
          var idx = ny * GW + nx;
          if (vis[idx] || mapAt(fl, nx, ny) !== 0) continue;
          vis[idx] = 1;
          var firstStep = cur.first || { x: (nx + 0.5) * CELL, y: (ny + 0.5) * CELL };
          if (nx === tgx && ny === tgy) { routes.set(routeId,firstStep); return firstStep; }
          q.push({ x: nx, y: ny, first: firstStep });
        }
      }
      return { x: tx, y: ty };
    }

    function hasFineLOS(fl, x1, y1, x2, y2) {
      var dist = Math.hypot(x2 - x1, y2 - y1);
      var steps = Math.max(4, Math.ceil(dist / 12));
      for (var s = 1; s < steps; s++) {
        var t = s / steps;
        if (mapAt(fl, Math.floor((x1 + (x2 - x1) * t) / CELL), Math.floor((y1 + (y2 - y1) * t) / CELL)) !== 0) return false;
      }
      return true;
    }

    // Spatial Stereo Audio for Granny footsteps & horror cues!
    function playSpatialStep(srcFloor, sx, sy, viewer, pitch) {
      if (!viewer || (DuoArena.SFX && DuoArena.SFX.isMuted())) return;
      var ctxA = DuoArena.getAudioContext ? DuoArena.getAudioContext() : null;
      if (!ctxA || ctxA.state !== 'running') return;
      var floorDiff = Math.abs(srcFloor - viewer.floor);
      var dist = Math.hypot(sx - viewer.x, sy - viewer.y) + floorDiff * 240;
      if (dist > 520) return;
      var vol = Math.max(0.015, (1 - dist / 520) * (floorDiff ? 0.06 : 0.14));
      var relAng = Math.atan2(sy - viewer.y, sx - viewer.x) - viewer.ang;
      var pan = Math.max(-0.95, Math.min(0.95, Math.sin(relAng)));
      try {
        var now = ctxA.currentTime;
        var osc = ctxA.createOscillator();
        var gain = ctxA.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch || 92, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
        osc.connect(gain);
        if (typeof ctxA.createStereoPanner === 'function') {
          var panner = ctxA.createStereoPanner();
          panner.pan.setValueAtTime(pan, now);
          gain.connect(panner);
          panner.connect(DuoArena.getAudioMasterBus());
        } else {
          gain.connect(DuoArena.getAudioMasterBus());
        }
        osc.start(now); osc.stop(now + 0.13);
      } catch (e) {}
    }

    var day = 1, outcome = 0, escapeRoute = '', escapeTime = 0, hintCd = 0;
    var view3D = mode !== 'local';
    var daySplashTimer = 1.8, jumpscareT = 0, swingT = 0, animT = 0, heartCd = 0, grannyStepCd = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0, s: 0, v3: 0, ang: null };
    var items = [], noises = [], traps = [], floats = [];

    var p1, p2, granny;

    var WAYPOINTS = [
      { floor: 1, x: 160, y: 140 }, { floor: 1, x: 480, y: 140 }, { floor: 1, x: 780, y: 140 },
      { floor: 1, x: 780, y: 440 }, { floor: 0, x: 480, y: 300 }, { floor: 0, x: 180, y: 140 },
      { floor: 2, x: 480, y: 140 }, { floor: 2, x: 780, y: 440 }, { floor: 1, x: 480, y: 440 }
    ];

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(168,85,247,0.65)">📅 Ngày <strong id="gr-day">1/5</strong> · <strong id="gr-floor">Tầng Trệt</strong></span>' +
            '<span class="pill-stat" id="gr-locks" title="Cửa Chính & Xe Gara">🚪 🪵⚡🔒🔑 · 🚗 🔌🔋🚘</span>' +
            '<span class="pill-stat" id="gr-inv">Túi: —</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<select id="gr-diff" class="btn-sm" style="background:#0f172a;color:#f8fafc" aria-label="Độ khó">' +
                  '<option value="practice">🧭 Tập luyện (Không Bà Ngoại)</option>' +
                  '<option value="easy">🟢 Dễ</option>' +
                  '<option value="normal" selected>🟡 Thường</option>' +
                  '<option value="nightmare">🔴 Ác mộng</option>' +
                '</select>'
              : '') +
            '<label class="pill-stat" style="gap:5px;cursor:pointer" title="Độ nhạy xoay góc nhìn 3D">🎯<input type="range" id="gr-sens" min="5" max="20" value="10" style="width:54px;accent-color:#a855f7"/></label>' +
            '<button type="button" class="btn-sm" id="gr-clue-btn">💡 Manh mối</button>' +
            '<button type="button" class="btn-sm active" id="gr-view-btn">' + (view3D ? '🎥 3D (V)' : '🗺️ 2.5D (V)') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="gr-wrap">' +
          '<canvas id="gr-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="gr-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#gr-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#gr-overlay');
    var dayEl = container.querySelector('#gr-day');
    var floorEl = container.querySelector('#gr-floor');
    var locksEl = container.querySelector('#gr-locks');
    var invEl = container.querySelector('#gr-inv');
    var viewBtn = container.querySelector('#gr-view-btn');
    var clueBtn = container.querySelector('#gr-clue-btn');
    var diffSel = container.querySelector('#gr-diff');
    var sensIn = container.querySelector('#gr-sens');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#gr-wrap'), W, H, { maxScale: 1.35, is3D: true });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.8, max: 1.8 });
    }

    function emitNoise(fl, x, y, radius) {
      noises.push({ floor: fl, x: x, y: y, r: 8, maxR: radius, life: 0.9, max: 0.9 });
      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      if (cfg.noGranny || granny.stunTimer > 0) return;
      var effDist = Math.hypot(granny.x - x, granny.y - y) + Math.abs(granny.floor - fl) * 190;
      if (effDist < radius * 2.2 * cfg.hear && granny.state !== 'chase') {
        granny.targetFloor = fl; granny.targetX = x; granny.targetY = y;
        granny.state = 'alert'; granny.stateTimer = 0.55;
      }
    }

    function moveEntity(ent, dx, dy, spd, dt, keepAngle) {
      if (!dx && !dy) return false;
      var mag = Math.hypot(dx, dy); dx /= mag; dy /= mag;
      if (!keepAngle) ent.ang = Math.atan2(dy, dx);
      var nx = ent.x + dx * spd * dt, ny = ent.y + dy * spd * dt, moved = false;
      if (!collidesWall(ent.floor, nx, ent.y, ent.r)) { ent.x = nx; moved = true; }
      if (!collidesWall(ent.floor, ent.x, ny, ent.r)) { ent.y = ny; moved = true; }
      if (moved) ent.bob = (ent.bob || 0) + dt * (spd * 0.085);
      return moved;
    }

    // Two family heirlooms: read the engraved dates in the order on the lid.
    var dates=[], pin='', pinBox=null;
    var panel=document.createElement('div');
    panel.className='gr-dial';
    panel.hidden=true;
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label','Mật mã gia tộc');
    container.querySelector('#gr-wrap').append(panel);
    function nearbyBox(pl) {
      if(!pl || pl.hiding || pl.trapped>0 || pl.carry?.id!=='screw' || outcome) return null;
      return CONTAINERS.find(c=>!c.opened && c.floor===pl.floor && Math.hypot(c.x-pl.x,c.y-pl.y)<58);
    }
    function answer(ct) {
      return [1,2,3].sort((a,b)=>(dates[a-1]-dates[b-1])*(ct.floor===2?1:-1)).join('');
    }
    function dialPlayer() {return (isGuest || (mode==='local' && nearbyBox(p2))) ? p2 : p1;}
    function updateDial() {
      var ct=nearbyBox(dialPlayer()) || null;
      if(ct===pinBox) return;
      pinBox=ct; pin=''; panel.hidden=!ct;
      if(!ct) return;
      panel.innerHTML='<small>'+ct.name+'</small><strong>'+(ct.floor===2?'Cũ nhất → Mới nhất':'Mới nhất → Cũ nhất')+
        '</strong><div>'+dates.map((d,i)=>'<button data-year="'+(i+1)+'"><b>'+(i+1)+'</b> '+d+'</button>').join('')+
        '</div><span>Chọn ba năm theo thứ tự · Phím 1–3</span>';
    }
    function enterYear(n) {
      if(!pinBox || DuoArena.Pause.isMenuOpen() || pinBox!==nearbyBox(dialPlayer())) return;
      if(answer(pinBox)[pin.length]!==n) {
        pin=''; DuoArena.SFX.miss();
        panel.querySelector('span').textContent='Sai thứ tự · Thử lại từ đầu';
      } else {
        pin+=n; DuoArena.SFX.click();
        panel.querySelector('span').textContent='Đúng '+pin.length+' / 3';
      }
      panel.querySelectorAll('button').forEach(b=>b.classList.toggle('lit',pin.includes(b.dataset.year)));
      if(pin.length===3) {
        if(isGuest) DuoArena.Net.send({type:'gr_act',a:'use',pin:pin,x:p2.x,y:p2.y});
        else doInteract(dialPlayer(),pin);
        pin='';
        updateDial();
      }
    }
    panel.onclick=function(e) {
      var btn=e.target.closest('button');
      if(btn){btn.blur(); enterYear(btn.dataset.year);}
    };

    function updateHud() {
      var viewer = isGuest ? p2 : p1;
      dayEl.textContent = difficulty === 'practice' ? 'TẬP' : (day + '/' + MAX_DAYS);
      if (floorEl && viewer) floorEl.textContent = FLOOR_NAMES[viewer.floor] || 'Tầng Trệt';
      var jobs = Object.values(doorLocks).filter(Boolean).length;
      var parts = Object.values(carState).filter(Boolean).length;
      locksEl.textContent='Cửa chính '+(4-jobs)+'/4   ·   Gara '+parts+'/3';
      locksEl.title='Còn thiếu · '+ITEM_DEFS.filter(it=>it.lock && doorLocks[it.lock] || it.car && !carState[it.car]).map(it=>it.name).join(', ');
      invEl.textContent='P1 · '+(p1.carry?.name||'—')+'   P2 · '+(p2.carry?.name||'—');
    }

    function spawnDay() {
      p1.floor = 1; p1.x = 140; p1.y = 460; p1.ang = -1.07; p1.hiding = false; p1.trapped = 0; p1.crouch = 0; p1.stairCd = 0;
      p2.floor = 1; p2.x = 200; p2.y = 460; p2.ang = -Math.PI / 2; p2.hiding = false; p2.trapped = 0; p2.crouch = 0; p2.stairCd = 0;
      granny.floor = 1; granny.x = 780; granny.y = 140; granny.state = 'patrol'; granny.wp = 2;
      granny.stateTimer = 0; granny.searchTimer = 0; granny.lostLosTimer = 0;
      granny.trapCd = (DIFF_CFG[difficulty] || DIFF_CFG.normal).trapCd; granny.stunTimer = 0;
      traps = []; noises = [];
      daySplashTimer = 1.65;
      lookDelta=0;
      updateHud();
    }

    function restart(broadcast) {
      dates=[1840+Math.floor(Math.random()*33),1880+Math.floor(Math.random()*28),1910+Math.floor(Math.random()*30)];
      for(var z=2;z>0;z--) {var j=Math.floor(Math.random()*(z+1));[dates[z],dates[j]]=[dates[j],dates[z]];}
      pinBox=null; panel.hidden=true;
      day = 1; outcome = 0; escapeRoute = ''; escapeTime = 0; jumpscareT = 0; swingT = 0; hintCd = 0;
      doorLocks = { plank: true, wire: true, padlock: true, master: true };
      carState = { spark: false, battery: false, carkey: false };
      CONTAINERS.forEach(function (ct) { ct.opened = false; });

      p1 = { id: 1, floor: 1, x: 140, y: 460, r: 12, ang: -Math.PI / 2, col: '#38bdf8', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, stairCd: 0, bob: 0, crouch: 0 };
      p2 = { id: 2, floor: 1, x: 200, y: 460, r: 12, ang: -Math.PI / 2, col: '#f97316', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, stairCd: 0, bob: 0, crouch: 0, isBot: mode === 'ai' };
      granny = { floor: 1, x: 780, y: 140, r: 14, ang: Math.PI, state: 'patrol', wp: 2, targetFloor: 1, targetX: 480, targetY: 140, stateTimer: 0, searchTimer: 0, lostLosTimer: 0, trapCd: 15, stunTimer: 0, bob: 0 };

      // Spread items thoughtfully across all 3 floors (master & carkey hidden inside locked Chest/Safe!)
      var floorSpots = [
        { floor: 1, x: 160, y: 120 }, { floor: 1, x: 480, y: 500 }, { floor: 1, x: 780, y: 120 },
        { floor: 0, x: 160, y: 120 }, { floor: 0, x: 480, y: 480 }, { floor: 0, x: 780, y: 140 },
        { floor: 2, x: 480, y: 140 }, { floor: 2, x: 780, y: 140 }, { floor: 2, x: 180, y: 440 }
      ];
      for (var s = floorSpots.length - 1; s > 0; s--) {
        var k = Math.floor(Math.random() * (s + 1));
        var tmp = floorSpots[s]; floorSpots[s] = floorSpots[k]; floorSpots[k] = tmp;
      }
      var spotIdx = 0;
      items = ITEM_DEFS.map(function (def) {
        if (def.id === 'master') {
          return Object.assign({}, def, { floor: 2, x: CONTAINERS[0].x, y: CONTAINERS[0].y, hiddenIn: 'attic_chest', heldBy: 0, used: false });
        }
        if (def.id === 'carkey') {
          return Object.assign({}, def, { floor: 0, x: CONTAINERS[1].x, y: CONTAINERS[1].y, hiddenIn: 'base_safe', heldBy: 0, used: false });
        }
        var sp = floorSpots[spotIdx++] || { floor: 1, x: 480, y: 460 };
        return Object.assign({}, def, { floor: sp.floor, x: sp.x, y: sp.y, hiddenIn: null, heldBy: 0, used: false });
      });
      floats = [];
      overlay.classList.add('hidden');
      spawnDay();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'gr_restart' });
    }

    function giveClue(viewer) {
      if (hintCd > 0 || outcome) {
        DuoArena.toast('⏳ Đợi ' + Math.ceil(hintCd) + 's nữa để xem manh mối tiếp theo.');
        return;
      }
      hintCd = 8;
      // Find next needed uncollected item or locked box
      var nextItem = items.find(function (it) { return !it.used && !it.heldBy && !it.hiddenIn && (it.lock || it.car || it.id === 'screw' && CONTAINERS.some(c=>!c.opened)); });
      if (viewer.carry) {
        if (viewer.carry.id === 'screw') {
          var closedBox = CONTAINERS.find(c=>!c.opened && c.floor===viewer.floor) || CONTAINERS.find(c=>!c.opened);
          if(!closedBox) addFloat(W/2,120,'Hai hộp đã mở · Đổi tua vít lấy chìa khóa bằng E','#ffe4aa');
          if (closedBox) addFloat(W / 2, 120, '💡 Manh mối: Mang 🪛 lên ' + FLOOR_NAMES[closedBox.floor] + ' mở ' + closedBox.name + '!', '#fde047');
        } else if (viewer.carry.lock) {
          addFloat(W / 2, 120, '💡 Manh mối: Mang ' + viewer.carry.icon + ' về Cửa Chính (Tầng Trệt phía Bắc)!', '#fde047');
        } else if (viewer.carry.car) {
          addFloat(W / 2, 120, '💡 Manh mối: Mang ' + viewer.carry.icon + ' tới Gara Xe Hơi (Tầng Trệt góc Đông Nam)!', '#fde047');
        } else {
          addFloat(W / 2, 120, '💡 Manh mối: Dùng 🏹 bắn gây mê khi Bà Ngoại lại gần!', '#34d399');
        }
      } else if (nextItem) {
        addFloat(W / 2, 120, '💡 Manh mối: Có ' + nextItem.icon + ' ' + nextItem.name + ' ở ' + FLOOR_NAMES[nextItem.floor] + '!', '#fde047');
      } else {
        addFloat(W / 2, 120, '💡 Manh mối: Kiểm tra Rương Gác Mái (Tầng 2) hoặc Két Hầm (Tầng Hầm)!', '#fde047');
      }
      DuoArena.SFX.click();
    }

    function doInteract(pl, code) {
      if (outcome || !pl) return;
      if (pl.trapped > 0) {
        pl.trapped = Math.max(0, pl.trapped - 0.8);
        DuoArena.SFX.click();
        if (pl.trapped <= 0) addFloat(pl.x, pl.y - 20, '🔓 Thoát khỏi bẫy gấu!', '#34d399');
        return;
      }
      swingT = 0.25;
      if (pl.hiding) { pl.hiding = false; DuoArena.SFX.click(); return; }

      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      // 1. Crossbow tranquilizer shot
      if (pl.carry && pl.carry.id === 'crossbow' && !cfg.noGranny && granny.stunTimer <= 0 && granny.floor === pl.floor) {
        var distG = Math.hypot(granny.x - pl.x, granny.y - pl.y);
        var angG = Math.atan2(granny.y - pl.y, granny.x - pl.x) - pl.ang;
        while (angG > Math.PI) angG -= Math.PI * 2;
        while (angG < -Math.PI) angG += Math.PI * 2;
        if (distG < 340 && Math.abs(angG) < 0.45 && hasFineLOS(pl.floor, pl.x, pl.y, granny.x, granny.y)) {
          granny.stunTimer = cfg.stun;
          granny.state = 'stunned';
          pl.carry.used = true; pl.carry.heldBy = 0; pl.carry = null;
          DuoArena.SFX.shoot();
          addFloat(granny.x, granny.y - 24, '🏹 TRÚNG THUỐC MÊ! Bất tỉnh ' + cfg.stun + 's!', '#34d399');
          updateHud();
          return;
        }
      }

      // 2. Stairs between floors!
      if (pl.stairCd <= 0) {
        for (var si = 0; si < STAIRS.length; si++) {
          var st = STAIRS[si];
          if (st.floor === pl.floor && Math.hypot(pl.x - st.x, pl.y - st.y) < 52) {
            pl.floor = st.toFloor;
            pl.x = st.toX; pl.y = st.toY;
            pl.stairCd = 0.65;
            if (DuoArena.SFX.doorOpen) DuoArena.SFX.doorOpen(); else DuoArena.SFX.click();
            addFloat(pl.x, pl.y - 20, '🪜 Đã sang ' + FLOOR_NAMES[pl.floor], '#7dd3fc');
            updateHud();
            return;
          }
        }
      }

      // 3. Locked Chest / Safe puzzle (opened with Screwdriver 🪛)
      for (var ci = 0; ci < CONTAINERS.length; ci++) {
        var ct = CONTAINERS[ci];
        if (!ct.opened && ct.floor === pl.floor && Math.hypot(pl.x - ct.x, pl.y - ct.y) < 58) {
          if (pl.carry && pl.carry.id === ct.needTool) {
            if (code!==answer(ct)) {updateDial();return;}
            ct.opened = true;
            var inside = items.find(function (z) { return z.hiddenIn === ct.id; });
            if (inside) { inside.hiddenIn = null; inside.x = ct.x; inside.y = ct.y; }
            if (DuoArena.SFX.doorOpen) DuoArena.SFX.doorOpen(); else DuoArena.SFX.lever();
            emitNoise(pl.floor, ct.x, ct.y, 160);
            addFloat(ct.x, ct.y - 20, '🔓 Mở ' + ct.name + ' → lộ ' + (inside ? inside.icon + ' ' + inside.name : 'kho báu') + '!', '#34d399');
            return;
          } else {
            addFloat(ct.x, ct.y - 20, '🔒 ' + ct.name + ' bị khóa — Cần 🪛 Tua Vít!', '#fbbf24');
            return;
          }
        }
      }

      // 4. Hiding closets / beds
      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        if (hd.floor === pl.floor && Math.hypot(pl.x - (hd.x + hd.w / 2), pl.y - (hd.y + hd.h / 2)) < 56) {
          pl.hiding = true; pl.x = hd.x + hd.w / 2; pl.y = hd.y + hd.h / 2;
          DuoArena.SFX.flip();
          addFloat(pl.x, pl.y - 20, '🤫 Đã trốn trong ' + hd.label + '!', '#94a3b8');
          return;
        }
      }

      // 5. Exit Route 1: Front Door (Floor 1)
      if (pl.floor === DOOR.floor && Math.hypot(pl.x - (DOOR.x + DOOR.w / 2), pl.y - (DOOR.y + DOOR.h + 10)) < 78) {
        if (pl.carry && pl.carry.lock && doorLocks[pl.carry.lock]) {
          doorLocks[pl.carry.lock] = false;
          var usedItem = pl.carry; usedItem.used = true; usedItem.heldBy = 0; pl.carry = null;
          DuoArena.SFX.lever();
          emitNoise(1, DOOR.x + DOOR.w / 2, DOOR.y + 44, 190);
          addFloat(DOOR.x + DOOR.w / 2, DOOR.y + 60, usedItem.msg, '#34d399');
          updateHud();
          if (!doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master) {
            finishGame(1, 'Cửa Chính');
          }
          return;
        } else if (!doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master) {
          finishGame(1, 'Cửa Chính');
          return;
        } else {
          addFloat(pl.x, pl.y - 16, 'Cửa Chính cần: 🔨 Búa · ✂️ Kìm · 🗝️ Ổ khóa · 🔑 Chìa chính!', '#fbbf24');
        }
      }

      // 6. Exit Route 2: Garage Car Escape (Floor 1 East Wing)
      if (pl.floor === GARAGE_CAR.floor && Math.hypot(pl.x - GARAGE_CAR.x, pl.y - GARAGE_CAR.y) < 76) {
        if (pl.carry && pl.carry.car && !carState[pl.carry.car]) {
          if (pl.carry.car === 'carkey' && (!carState.spark || !carState.battery)) {
            addFloat(GARAGE_CAR.x, GARAGE_CAR.y - 20, '🚗 Cần lắp 🔌 Bugi & 🔋 Ắc quy trước khi nổ máy!', '#fbbf24');
            return;
          }
          carState[pl.carry.car] = true;
          var carItem = pl.carry; carItem.used = true; carItem.heldBy = 0; pl.carry = null;
          DuoArena.SFX.lever();
          emitNoise(1, GARAGE_CAR.x, GARAGE_CAR.y, 210);
          addFloat(GARAGE_CAR.x, GARAGE_CAR.y - 22, carItem.msg, '#34d399');
          updateHud();
          if (carState.spark && carState.battery && carState.carkey) {
            DuoArena.SFX.boost();
            finishGame(1, 'Xe Hơi Gara');
          }
          return;
        } else {
          var missCar = (!carState.spark ? '🔌 Bugi ' : '') + (!carState.battery ? '🔋 Ắc quy ' : '') + (!carState.carkey ? '🚘 Chìa xe' : '');
          addFloat(GARAGE_CAR.x, GARAGE_CAR.y - 20, '🚗 Xe Gara còn thiếu: ' + missCar, '#fbbf24');
        }
      }

      // 7. Pick up / swap item on current floor
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.used || it.heldBy || it.hiddenIn || it.floor !== pl.floor) continue;
        if (Math.hypot(pl.x - it.x, pl.y - it.y) < 52) {
          if (pl.carry) { pl.carry.heldBy = 0; pl.carry.floor = pl.floor; pl.carry.x = pl.x; pl.carry.y = pl.y; }
          pl.carry = it; it.heldBy = pl.id;
          DuoArena.SFX.gem();
          addFloat(pl.x, pl.y - 20, 'Nhặt ' + it.icon + ' ' + it.name, '#fde047');
          updateHud();
          return;
        }
      }
    }

    function doLure(pl) {
      if (outcome || !pl || pl.hiding || pl.lureCd > 0) return;
      pl.lureCd = 5.0;
      var lx = pl.x + Math.cos(pl.ang) * 70, ly = pl.y + Math.sin(pl.ang) * 70;
      emitNoise(pl.floor, lx, ly, 290);
      DuoArena.SFX.bounce();
      addFloat(lx, ly - 10, '🔔 LENG KENG!', '#f472b6');
    }

    function finishGame(res, routeName) {
      outcome = res;
      escapeRoute = routeName || 'Cửa Chính';
      var diffObj = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      var stars = res === 1 ? (day === 1 ? 3 : (day <= 3 ? 2 : 1)) : 0;
      if (res === 1) {
        DuoArena.SFX.win();
        if (DuoArena.Progress && difficulty !== 'practice') {
          DuoArena.Progress.recordMatch('granny', { won: true, timeSec: escapeTime, score: Math.max(100, 1000 - Math.round(escapeTime) - (day - 1) * 120) });
          DuoArena.Progress.saveStage('granny', difficulty === 'nightmare' ? 2 : (difficulty === 'normal' ? 1 : 0), { cleared: true, stars: stars, bestTime: escapeTime });
          if (escapeRoute === 'Xe Hơi Gara') DuoArena.Progress.awardAchievement('granny', 'gr_garage', 'Tay Lái Thoát Hiểm Gara');
          if (difficulty === 'nightmare') DuoArena.Progress.awardAchievement('granny', 'gr_nm', 'Sống Sót Chế Độ Ác Mộng');
        }
      } else {
        DuoArena.SFX.die();
        if (DuoArena.Progress && difficulty !== 'practice') DuoArena.Progress.recordMatch('granny', { lost: true });
      }
      overlay.innerHTML = DuoArena.UI.renderResultPanel({
        stars: stars,
        title: res === 1 ? ('🎉 THOÁT HIỂM QUA ' + escapeRoute.toUpperCase() + '!') : '💀 BÀ NGOẠI ĐÃ BẮT ĐƯỢC BẠN!',
        subtitle: res === 1
          ? ('Hoàn thành ở cấp độ ' + diffObj.label + (difficulty === 'practice' ? ' (Tập luyện)' : (' trong Ngày ' + day + '/' + MAX_DAYS)) + '!')
          : 'Hết 5 ngày mà vẫn chưa thoát ra khỏi căn nhà...',
        stats: [
          { label: 'Lối thoát', value: res === 1 ? escapeRoute : 'Thất bại' },
          { label: 'Thời gian', value: DuoArena.UI.formatClock(escapeTime) },
          { label: 'Ngày', value: difficulty === 'practice' ? 'Tập luyện' : (day + '/' + MAX_DAYS) },
          { label: 'Độ khó', value: diffObj.label }
        ],
        actions: [{ id: 'gr-rematch', label: '🔄 Chơi lại Ngày 1', cls: 'btn-primary' }]
      });
      if (isHost) {
        DuoArena.Net.send({
          type: 'gr_st', force: 1, d: day, o: outcome, er: escapeRoute, lk: doorLocks, cs: carState,
          ct: CONTAINERS.map(function (c) { return c.opened ? 1 : 0; }),
          p1: [p1.floor, Math.round(p1.x), Math.round(p1.y), p1.hiding ? 1 : 0, p1.carry ? p1.carry.id : '', Math.round(p1.ang * 100)],
          p2: [p2.floor, Math.round(p2.x), Math.round(p2.y), p2.hiding ? 1 : 0, p2.carry ? p2.carry.id : '', Math.round(p2.ang * 100)],
          g: [granny.floor, Math.round(granny.x), Math.round(granny.y), granny.state, Math.round(granny.stunTimer)]
        });
      }
      overlay.classList.remove('hidden');
      overlay.querySelector('#gr-rematch').onclick = function () { restart(true); };
    }

    function moveGrannyToward(tFloor, tx, ty, spd, dt) {
      if (granny.floor !== tFloor) {
        // Navigate to appropriate stair connecting granny.floor -> tFloor
        var stair = null;
        if (granny.floor === 0) stair = STAIRS[0]; // b_to_g
        else if (granny.floor === 2) stair = STAIRS[3]; // a_to_g
        else stair = tFloor === 0 ? STAIRS[1] : STAIRS[2]; // g_to_b or g_to_a
        if (Math.hypot(granny.x - stair.x, granny.y - stair.y) < 30) {
          granny.floor = stair.toFloor;
          granny.x = stair.toX; granny.y = stair.toY;
          return false;
        }
        var stStep = bfsNextStep(granny.floor, granny.x, granny.y, stair.x, stair.y);
        moveEntity(granny, stStep.x - granny.x, stStep.y - granny.y, spd, dt, false);
        return false;
      }
      var dist=Math.hypot(tx-granny.x,ty-granny.y);
      if(dist<18) return true;
      if(dist<115 && hasFineLOS(tFloor,granny.x,granny.y,tx,ty) &&
         moveEntity(granny,tx-granny.x,ty-granny.y,spd,dt,false)) return false;
      var gStep = bfsNextStep(granny.floor, granny.x, granny.y, tx, ty);
      moveEntity(granny, gStep.x - granny.x, gStep.y - granny.y, spd, dt, false);
      return false;
    }

    function updateTeammateAI(dt) {
      if (p2.trapped > 0) { p2.trapped=Math.max(0,p2.trapped-dt); return; }
      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      var sameFloorG = !cfg.noGranny && granny.stunTimer <= 0 && granny.floor === p2.floor;
      var distG = sameFloorG ? Math.hypot(granny.x - p2.x, granny.y - p2.y) : 9999;
      if (distG < 148 && hasFineLOS(p2.floor,p2.x,p2.y,granny.x,granny.y)) {
        var farWp = WAYPOINTS[0], farD = -1;
        for (var w = 0; w < WAYPOINTS.length; w++) {
          if (WAYPOINTS[w].floor !== p2.floor) continue;
          var dw = Math.hypot(WAYPOINTS[w].x - granny.x, WAYPOINTS[w].y - granny.y);
          if (dw > farD) { farD = dw; farWp = WAYPOINTS[w]; }
        }
        var sp = bfsNextStep(p2.floor, p2.x, p2.y, farWp.x, farWp.y);
        moveEntity(p2, sp.x - p2.x, sp.y - p2.y, 138, dt, false);
        return;
      }
      if (p2.hiding) p2.hiding = false;
      if (p2.floor !== 1) return; // Teammate assists primarily on Ground Floor
      if (p2.carry && p2.carry.lock) {
        var tx = DOOR.x + DOOR.w / 2, ty = DOOR.y + 56;
        if (Math.hypot(p2.x - tx, p2.y - ty) < 58) doInteract(p2);
        else { var nD = bfsNextStep(1, p2.x, p2.y, tx, ty); moveEntity(p2, nD.x - p2.x, nD.y - p2.y, 122, dt, false); }
      } else {
        var best = null, bestD = 9999;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (it.used || it.heldBy || it.hiddenIn || it.floor !== 1 || !it.lock) continue;
          var d = Math.hypot(it.x - p2.x, it.y - p2.y);
          if (d < bestD) { bestD = d; best = it; }
        }
        if (best) {
          if (bestD < 42) doInteract(p2);
          else { var nI = bfsNextStep(1, p2.x, p2.y, best.x, best.y); moveEntity(p2, nI.x - p2.x, nI.y - p2.y, 118, dt, false); }
        }
      }
    }

    function step(dt) {
      animT += dt;
      updateDial();
      roomTone((isGuest?p2:p1).floor);
      if (!outcome) escapeTime += dt;
      if (hintCd > 0) hintCd = Math.max(0, hintCd - dt);
      var seconds=Math.ceil(hintCd);
      if (clueBtn && seconds!==step.lastHint) {
        step.lastHint=seconds;
        clueBtn.textContent = seconds ? ('Đợi ' + seconds + 's') : 'Manh mối';
      }
      if (daySplashTimer > 0) daySplashTimer = Math.max(0, daySplashTimer - dt);
      if (jumpscareT > 0) jumpscareT = Math.max(0, jumpscareT - dt);
      if (swingT > 0) swingT = Math.max(0, swingT - dt);

      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 26 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      for (var n = noises.length - 1; n >= 0; n--) {
        noises[n].r += (noises[n].maxR - noises[n].r) * dt * 4.5; noises[n].life -= dt;
        if (noises[n].life <= 0) noises.splice(n, 1);
      }
      if (outcome) return;

      var rotRate = 2.05 * lookSens;
      var viewer=isGuest?p2:p1;
      if(view3D && !viewer.hiding) {
        var shift=lookDelta*(1-Math.exp(-dt*36));
        viewer.ang+=shift;lookDelta-=shift;
      } else lookDelta=0;
      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('gr_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0, gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0, gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        var gs = (keys['ShiftLeft'] || keys['ShiftRight']) ? 1 : 0;
        p2.crouch += ((gs ? 1 : 0) - (p2.crouch || 0)) * Math.min(1, dt * 10);
        if (!p2.hiding && p2.trapped <= 0) {
          var gSpdLoc = gs ? 92 : 160;
          if (view3D) {
            if (gl) p2.ang -= rotRate * dt;
            if (gr) p2.ang += rotRate * dt;
            var gFwd = gu - gd, gStr = (keys['KeyC'] ? 1 : 0) - (keys['KeyQ'] ? 1 : 0);
            if (gFwd !== 0 || gStr !== 0) {
              moveEntity(p2, Math.cos(p2.ang) * gFwd - Math.sin(p2.ang) * gStr, Math.sin(p2.ang) * gFwd + Math.cos(p2.ang) * gStr, gSpdLoc, dt, true);
            }
          } else {
            moveEntity(p2, gr - gl, gd - gu, gSpdLoc, dt, false);
          }
        }
        if ((p2.hiding || (typeof p2.tx === 'number' && Math.hypot(p2.tx - p2.x, p2.ty - p2.y) > 210)) && typeof p2.tx === 'number') { p2.x = p2.tx; p2.y = p2.ty; }
        if (typeof p1.tx === 'number') { p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 22); p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 22); if (typeof p1.tAng === 'number') p1.ang = DuoArena.smoothAngle(p1.ang, p1.tAng, dt, 22); }
        if (typeof granny.tx === 'number') {
          var ogx = granny.x, ogy = granny.y;
          granny.x = DuoArena.smooth(granny.x, granny.tx, dt, 22); granny.y = DuoArena.smooth(granny.y, granny.ty, dt, 22);
          if (granny.stunTimer <= 0 && Math.hypot(granny.x - ogx, granny.y - ogy) > 0.35) {
            grannyStepCd -= dt;
            if (grannyStepCd <= 0) {
              grannyStepCd = granny.state === 'chase' ? 0.34 : 0.56;
              playSpatialStep(granny.floor, granny.x, granny.y, p2, granny.state === 'chase' ? 112 : 84);
            }
          }
        }
        var gSig = gu + '' + gd + '' + gl + '' + gr + '' + gs + '_' + Math.round(p2.ang * 25);
        step.sendPose({ u: gu, d: gd, l: gl, r: gr, s: gs, v3: view3D ? 1 : 0, ang: Math.round(p2.ang * 100), x: Math.round(p2.x), y: Math.round(p2.y) }, gSig, p2.x, p2.y);
        return;
      }

      function handlePlayerMove(pl, u, d, l, r, strafeL, strafeR, sneak, is3DCtrl) {
        if (pl.lureCd > 0) pl.lureCd = Math.max(0, pl.lureCd - dt);
        if (pl.noiseCd > 0) pl.noiseCd = Math.max(0, pl.noiseCd - dt);
        if (pl.stairCd > 0) pl.stairCd = Math.max(0, pl.stairCd - dt);
        pl.crouch += ((sneak ? 1 : 0) - (pl.crouch || 0)) * Math.min(1, dt * 10);
        if (pl.trapped > 0) { pl.trapped = Math.max(0, pl.trapped - dt); return; }
        if (pl.hiding) return;
        var spd = sneak ? 92 : 160, moved = false;
        if (is3DCtrl) {
          if (l) pl.ang -= rotRate * dt;
          if (r) pl.ang += rotRate * dt;
          var fwd = (u ? 1 : 0) - (d ? 1 : 0), str = (strafeR ? 1 : 0) - (strafeL ? 1 : 0);
          if (fwd !== 0 || str !== 0) moved = moveEntity(pl, Math.cos(pl.ang) * fwd - Math.sin(pl.ang) * str, Math.sin(pl.ang) * fwd + Math.cos(pl.ang) * str, spd, dt, true);
        } else {
          moved = moveEntity(pl, (r ? 1 : 0) - (l ? 1 : 0), (d ? 1 : 0) - (u ? 1 : 0), spd, dt, false);
        }
        if (moved && !sneak) {
          for (var c = 0; c < CREAKS.length; c++) {
            if (CREAKS[c].floor === pl.floor && Math.hypot(pl.x - CREAKS[c].x, pl.y - CREAKS[c].y) < CREAKS[c].r + pl.r && pl.noiseCd <= 0) {
              pl.noiseCd = 1.8;
              emitNoise(pl.floor, pl.x, pl.y, 230);
              if (DuoArena.SFX.creak) DuoArena.SFX.creak(); else DuoArena.SFX.hit();
              addFloat(pl.x, pl.y - 18, '💥 Sàn kêu cót két!', '#fb7185');
            }
          }
        }
        for (var t = traps.length - 1; t >= 0; t--) {
          if (traps[t].floor === pl.floor && Math.hypot(pl.x - traps[t].x, pl.y - traps[t].y) < 18) {
            traps.splice(t, 1);
            pl.trapped = 2.6;
            emitNoise(pl.floor, pl.x, pl.y, 310);
            if (DuoArena.SFX.trapSnap) DuoArena.SFX.trapSnap(); else DuoArena.SFX.die();
            addFloat(pl.x, pl.y - 20, '🪤 Dính bẫy gấu! Bấm E thoát nhanh!', '#ef4444');
          }
        }
      }

      var u1 = !!(keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']));
      var d1 = !!(keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']));
      var l1 = !!(keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']));
      var r1 = !!(keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']));
      handlePlayerMove(p1, u1, d1, l1, r1, !!keys['KeyQ'], !!keys['KeyC'], !!(keys['ShiftLeft'] || keys['ShiftRight']), view3D);

      if (mode === 'local') {
        handlePlayerMove(p2, !!keys['ArrowUp'], !!keys['ArrowDown'], !!keys['ArrowLeft'], !!keys['ArrowRight'], false, false, !!keys['Slash'], false);
      } else if (isHost) {
        if (typeof guestKeys.ang === 'number' && guestKeys.v3) p2.ang = guestKeys.ang / 100;
        handlePlayerMove(p2, !!guestKeys.u, !!guestKeys.d, !!guestKeys.l, !!guestKeys.r, false, false, !!guestKeys.s, !!guestKeys.v3);
        if (!p2.hiding && p2.trapped <= 0 && typeof guestKeys.x === 'number') {
          if (mapAt(p2.floor, Math.floor(guestKeys.x / CELL), Math.floor(guestKeys.y / CELL)) === 0) DuoArena.applyClientPos(p2, guestKeys.x, guestKeys.y, dt, 180);
        }
      } else if (p2.isBot) {
        updateTeammateAI(dt);
      }

      // 6-State Granny AI (disabled in Practice Mode!)
      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      if (!cfg.noGranny) {
        if (granny.stunTimer > 0) {
          var prevSec = Math.ceil(granny.stunTimer);
          granny.stunTimer = Math.max(0, granny.stunTimer - dt);
          if (Math.ceil(granny.stunTimer) !== prevSec) updateHud();
          if (granny.stunTimer <= 0) {
            granny.state = 'return';
            addFloat(granny.x, granny.y - 24, '👵 Bà Ngoại đã tỉnh lại!', '#ef4444');
            updateHud();
          }
        } else {
          granny.trapCd -= dt;
          if (granny.trapCd <= 0 && traps.length < (difficulty === 'nightmare' ? 5 : 3)) {
            granny.trapCd = cfg.trapCd;
            var nearSafe = granny.floor === 1 && (Math.hypot(granny.x - 160, granny.y - 460) < 95 || Math.hypot(granny.x - 480, granny.y - 50) < 85);
            if (!nearSafe) traps.push({ floor: granny.floor, x: granny.x, y: granny.y });
          }

          // Strict same-floor Fine LOS Vision check (never sees through walls!)
          var seen = null, seenDist = 9999;
          [p1, p2].forEach(function (pl) {
            if (pl.hiding || pl.floor !== granny.floor) return;
            var d = Math.hypot(pl.x - granny.x, pl.y - granny.y);
            var facing = Math.cos(Math.atan2(pl.y-granny.y,pl.x-granny.x)-granny.ang);
            var sight = cfg.vis*(1-.32*pl.crouch);
            if (d>62 && facing<-.18 && granny.state!=='chase') return;
            if (d < sight && hasFineLOS(granny.floor, granny.x, granny.y, pl.x, pl.y) && d < seenDist) {
              seen = pl; seenDist = d;
            }
          });

          if (seen) {
            granny.state = 'chase';
            granny.targetFloor = seen.floor; granny.targetX = seen.x; granny.targetY = seen.y;
            granny.lostLosTimer = 0;
          } else if (granny.state === 'chase') {
            granny.lostLosTimer += dt;
            if (granny.lostLosTimer > 2.4) {
              granny.state = 'investigate'; // Move to last seen location then search!
            }
          }

          // State Machine execution
          var movedG = false;
          if (granny.state === 'alert') {
            granny.stateTimer -= dt;
            if (granny.stateTimer <= 0) granny.state = 'investigate';
          } else if (granny.state === 'chase') {
            movedG = true;
            moveGrannyToward(granny.targetFloor, granny.targetX, granny.targetY, cfg.chase, dt);
          } else if (granny.state === 'investigate') {
            movedG = true;
            if (moveGrannyToward(granny.targetFloor, granny.targetX, granny.targetY, cfg.inv, dt)) {
              granny.state = 'search';
              granny.searchTimer = 3.0;
            }
          } else if (granny.state === 'search') {
            granny.ang += Math.sin(animT * 2.4) * 2.2 * dt;
            granny.searchTimer -= dt;
            if (granny.searchTimer <= 0) granny.state = 'return';
          } else {
            // patrol or return
            movedG = true;
            var wp = WAYPOINTS[granny.wp % WAYPOINTS.length];
            if (moveGrannyToward(wp.floor, wp.x, wp.y, cfg.patrol, dt)) {
              granny.state = 'patrol';
              granny.wp = (granny.wp + 1) % WAYPOINTS.length;
            }
          }

          // Directional stereo footstep audio!
          if (movedG) {
            grannyStepCd -= dt;
            if (grannyStepCd <= 0) {
              grannyStepCd = granny.state === 'chase' ? 0.34 : 0.56;
              playSpatialStep(granny.floor, granny.x, granny.y, p1, granny.state === 'chase' ? 112 : 84);
            }
          }

          // Catch check
          var caughtNow = false;
          [p1, p2].forEach(function (pl) {
            if (caughtNow || pl.hiding || pl.floor !== granny.floor) return;
            if (Math.hypot(pl.x - granny.x, pl.y - granny.y) < pl.r + granny.r && hasFineLOS(pl.floor,pl.x,pl.y,granny.x,granny.y)) {
              caughtNow = true;
              jumpscareT = 0.55;
              DuoArena.SFX.die();
              if (day >= MAX_DAYS) finishGame(2, '');
              else {
                day++;
                addFloat(W / 2, H / 2, '😱 BỊ BẮT! SANG NGÀY ' + day + '/' + MAX_DAYS, '#ef4444');
                spawnDay();
              }
            }
          });
        }
      }

      if (isHost) {
        if (!step.grDelta) step.grDelta = DuoArena.createDeltaTracker(32);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.028 : 0.045)) {
          netAccum = 0;
          var hb = step.grDelta.tick();
          var itPack = items.map(function (x) { return [x.id, x.floor, Math.round(x.x), Math.round(x.y), x.heldBy, x.used ? 1 : 0, x.hiddenIn ? 1 : 0]; });
          var trPack = traps.map(function (x) { return [x.floor, Math.round(x.x), Math.round(x.y)]; });
          var pkt = {
            type: 'gr_st', dates: dates, d: day, o: outcome, er: escapeRoute,
            p1: [p1.floor, Math.round(p1.x), Math.round(p1.y), p1.hiding ? 1 : 0, p1.carry ? p1.carry.id : '', Math.round(p1.ang * 100)],
            p2: [p2.floor, Math.round(p2.x), Math.round(p2.y), p2.hiding ? 1 : 0, p2.carry ? p2.carry.id : '', Math.round(p2.ang * 100)],
            g: [granny.floor, Math.round(granny.x), Math.round(granny.y), granny.state, Math.round(granny.stunTimer)]
          };
          if (hb || step.grDelta.changed('lk', doorLocks)) pkt.lk = doorLocks;
          if (hb || step.grDelta.changed('cs', carState)) pkt.cs = carState;
          var ctPack = CONTAINERS.map(function (c) { return c.opened ? 1 : 0; });
          if (hb || step.grDelta.changed('ct', ctPack)) pkt.ct = ctPack;
          if (hb || step.grDelta.changed('it', itPack)) pkt.it = itPack;
          if (hb || step.grDelta.changed('tr', trPack)) pkt.tr = trPack;
          DuoArena.Net.send(pkt);
        }
      }
    }

    function getPromptFor(viewer) {
      if (!viewer) return '';
      if (viewer.trapped > 0) return '[E] 🔓 Thoát khỏi bẫy gấu!';
      if (viewer.hiding) return '[E] Bước ra khỏi chỗ trốn';
      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      if (viewer.carry && viewer.carry.id === 'crossbow' && !cfg.noGranny && granny.stunTimer <= 0 && granny.floor === viewer.floor) {
        if (Math.hypot(granny.x - viewer.x, granny.y - viewer.y) < 340 && hasFineLOS(viewer.floor, viewer.x, viewer.y, granny.x, granny.y)) {
          return '[Space / E] 🏹 BẮN THUỐC MÊ BÀ NGOẠI!';
        }
      }
      for (var si = 0; si < STAIRS.length; si++) {
        if (STAIRS[si].floor === viewer.floor && Math.hypot(viewer.x - STAIRS[si].x, viewer.y - STAIRS[si].y) < 52) {
          return '[E] 🪜 ' + STAIRS[si].label;
        }
      }
      for (var ci = 0; ci < CONTAINERS.length; ci++) {
        var ct = CONTAINERS[ci];
        if (!ct.opened && ct.floor === viewer.floor && Math.hypot(viewer.x - ct.x, viewer.y - ct.y) < 58) {
          return (viewer.carry && viewer.carry.id === ct.needTool) ? 'Giải mật mã gia tộc' : ('🔒 ' + ct.name + ' (Cần 🪛 Tua Vít)');
        }
      }
      if (viewer.floor === 1 && Math.hypot(viewer.x - (DOOR.x + DOOR.w / 2), viewer.y - (DOOR.y + DOOR.h + 10)) < 78) {
        if (viewer.carry && viewer.carry.lock && doorLocks[viewer.carry.lock]) return '[E] Dùng ' + viewer.carry.icon + ' mở Cửa Chính';
        return '🚪 Cửa Chính — Phá 4 khóa để thoát';
      }
      if (viewer.floor === 1 && Math.hypot(viewer.x - GARAGE_CAR.x, viewer.y - GARAGE_CAR.y) < 76) {
        if (viewer.carry && viewer.carry.car && !carState[viewer.carry.car]) return '[E] Lắp/Dùng ' + viewer.carry.icon + ' vào Xe Gara';
        return '🚗 Xe Hơi Gara — Cần 🔌 + 🔋 + 🚘';
      }
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.used && !it.heldBy && !it.hiddenIn && it.floor === viewer.floor && Math.hypot(viewer.x - it.x, viewer.y - it.y) < 52) {
          return '[E] Nhặt ' + it.icon + ' ' + it.name;
        }
      }
      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        if (hd.floor === viewer.floor && Math.hypot(viewer.x - (hd.x + hd.w / 2), viewer.y - (hd.y + hd.h / 2)) < 56) {
          return '[E] Trốn vào ' + hd.label;
        }
      }
      return '';
    }

    function drawHeldTool3D(viewer) {
      if (!viewer.carry || viewer.hiding) return;
      var bobX = Math.cos((viewer.bob || 0) * 0.5) * 8;
      var bobY = Math.abs(Math.sin((viewer.bob || 0) * 0.5)) * 10;
      var sw = swingT > 0 ? Math.sin((swingT / 0.25) * Math.PI) : 0;
      ctx.save();
      ctx.translate(W - 155 + bobX - sw * 32, H - 55 + bobY - sw * 28);
      ctx.rotate(-0.22 - sw * 0.55);
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(10, 20, 44, 95, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fed7aa'; ctx.beginPath(); ctx.arc(26, 22, 18, 0, Math.PI * 2); ctx.fill();
      var cid = viewer.carry.id;
      if(paintProp(propIndex[cid],49,-27,125,122)) {ctx.restore(); return;}
      if (cid === 'hammer') {
        ctx.fillStyle = '#92400e'; ctx.fillRect(14, -76, 14, 98);
        ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-12, -88, 66, 24, 5); ctx.fill(); ctx.stroke();
      } else if (cid === 'crossbow') {
        ctx.fillStyle = '#78350f'; ctx.fillRect(10, -78, 16, 102);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-44, -46); ctx.quadraticCurveTo(18, -88, 80, -46); ctx.stroke();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(18, -96); ctx.lineTo(18, -28); ctx.stroke();
      } else {
        ctx.font = '68px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(viewer.carry.icon, 20, -34);
      }
      ctx.restore();
    }

    function draw3D() {
      var viewer = isGuest ? p2 : p1;
      var fl = viewer.floor;
      var crouchOff = (viewer.crouch || 0) * 42;
      var bobOff = Math.sin(viewer.bob || 0) * 2.8;
      var halfH = H / 2 + bobOff + crouchOff;

      // Floor-specific ceiling & floor palette
      var ceilG = ctx.createLinearGradient(0, 0, 0, halfH);
      if (fl === 0) { ceilG.addColorStop(0, '#020617'); ceilG.addColorStop(1, '#1e293b'); }
      else if (fl === 2) { ceilG.addColorStop(0, '#120b06'); ceilG.addColorStop(1, '#2b1c12'); }
      else { ceilG.addColorStop(0, '#070709'); ceilG.addColorStop(1, '#241c17'); }
      ctx.fillStyle = ceilG; ctx.fillRect(0, 0, W, halfH);

      var flrG = ctx.createLinearGradient(0, halfH, 0, H);
      if (fl === 0) { flrG.addColorStop(0, '#0f172a'); flrG.addColorStop(1, '#334155'); }
      else { flrG.addColorStop(0, '#1a1410'); flrG.addColorStop(1, '#3e291b'); }
      ctx.fillStyle = flrG; ctx.fillRect(0, halfH, W, H - halfH);

      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      var gDist = (!cfg.noGranny && granny.floor === fl && granny.stunTimer <= 0) ? Math.hypot(granny.x - viewer.x, granny.y - viewer.y) : 9999;
      var danger = Math.max(0, 1 - gDist / 260);
      // Dynamic horror flashlight flicker when Granny is near!
      var flicker = 1 - ((Math.sin(animT * 37) > 0.84 ? 1 : 0) * (cfg.flicker + danger * 0.25));

      floorCast(viewer, halfH);
      var RAYS = DuoArena.Perf.lowFx ? 180 : 384, STRIP_W = W / RAYS, FOV = 1.15;
      if(draw3D.z?.length!==RAYS) draw3D.z=new Float32Array(RAYS);
      var zBuf=draw3D.z;
      var vx = viewer.x / CELL, vy = viewer.y / CELL;

      for (var i = 0; i < RAYS; i++) {
        var camX = (2 * i) / RAYS - 1;
        var rayAng = viewer.ang + Math.atan(camX * Math.tan(FOV / 2));
        var rdx = Math.cos(rayAng), rdy = Math.sin(rayAng);
        var mapX = Math.floor(vx), mapY = Math.floor(vy);
        var deltaX = Math.abs(1 / (rdx || 1e-6)), deltaY = Math.abs(1 / (rdy || 1e-6));
        var stepX, stepY, sideDistX, sideDistY;
        if (rdx < 0) { stepX = -1; sideDistX = (vx - mapX) * deltaX; }
        else { stepX = 1; sideDistX = (mapX + 1 - vx) * deltaX; }
        if (rdy < 0) { stepY = -1; sideDistY = (vy - mapY) * deltaY; }
        else { stepY = 1; sideDistY = (mapY + 1 - vy) * deltaY; }

        var hit = 0, side = 0, guard = 0;
        while (!hit && guard < 32) {
          guard++;
          if (sideDistX < sideDistY) { sideDistX += deltaX; mapX += stepX; side = 0; }
          else { sideDistY += deltaY; mapY += stepY; side = 1; }
          hit = mapAt(fl, mapX, mapY);
        }

        var rawDist = side === 0 ? (sideDistX - deltaX) : (sideDistY - deltaY);
        var perpDist = Math.max(0.12, rawDist * Math.cos(rayAng - viewer.ang));
        zBuf[i] = perpDist;

        var wallH = Math.min(H * 2.2, H / perpDist);
        var wallTop = halfH - wallH / 2;
        var wallX = side === 0 ? (vy + rawDist * rdy) : (vx + rawDist * rdx);
        wallX -= Math.floor(wallX);
        var texX = Math.max(0, Math.min(63, Math.floor(wallX * 64)));
        var tex = hit === 3 ? TEX_DOOR : (hit === 4 ? TEX_GARAGE : (hit === 5 ? TEX_BASEMENT : (hit === 6 ? TEX_ATTIC : (hit === 2 ? TEX_WOOD : TEX_WALLPAPER))));

        var xPos = i * STRIP_W;
        var variant=(mapX*7+mapY*13)%9;
        var mat=hit-1;
        if(hit===1 || hit===2 && variant%3===0) mat=variant===0?7:variant===3?8:0;
        if(surfaces.naturalWidth) {
          var u=(mat%3)*320+3+Math.floor(wallX*312);
          ctx.drawImage(surfaces,u,Math.floor(mat/3)*320+3,2,314,xPos,wallTop,STRIP_W+.65,wallH);
        } else ctx.drawImage(tex,texX,0,1,64,xPos,wallTop,STRIP_W+.7,wallH);

        if (hit === 3) {
          if (doorLocks.plank) { ctx.fillStyle = '#b45309'; ctx.fillRect(xPos, wallTop + wallH * 0.30, STRIP_W + 0.7, wallH * 0.09); ctx.fillRect(xPos, wallTop + wallH * 0.56, STRIP_W + 0.7, wallH * 0.09); }
          if (doorLocks.wire) { ctx.fillStyle = Math.sin(animT * 10) > 0 ? '#ef4444' : '#7f1d1d'; ctx.fillRect(xPos, wallTop + wallH * 0.16, STRIP_W + 0.7, wallH * 0.035); }
        }

        var centerBoost = Math.max(0, 1 - Math.abs(camX) * 1.15);
        var light = Math.max(0.08, Math.min(1, ((1.28 - perpDist / 10.5) + centerBoost * 0.28) * flicker));
        if(side===1) light*=.86;
        if(mat>=7) light=Math.min(1,light+.32);
        if (light < 0.98) {
          ctx.fillStyle = 'rgba(6, 5, 8, ' + (1 - light).toFixed(2) + ')';
          ctx.fillRect(xPos, wallTop, STRIP_W + 0.7, wallH);
        }
      }

      if(!DuoArena.Perf.lowFx) {
        var beam=ctx.createRadialGradient(W/2,halfH,15,W/2,halfH,W*.5);
        beam.addColorStop(0,'rgba(255,219,147,.13)');beam.addColorStop(.65,'rgba(233,158,78,.03)');beam.addColorStop(1,'rgba(3,8,17,.25)');
        ctx.fillStyle=beam;ctx.fillRect(0,0,W,H);
        ctx.fillStyle='#ffdfa660';
        for(var m=0;m<26;m++) ctx.fillRect(((m*151+animT*6-viewer.ang*470)%W+W)%W, (m*125+Math.sin(animT*.54+m)*20)%H,1.6,1.6);
      }
      // Collect 3D Billboard Sprites on current floor
      var sprites = [];
      if (!cfg.noGranny && granny.floor === fl) {
        sprites.push({ kind: 'granny', x: granny.x / CELL, y: granny.y / CELL, dist: Math.hypot(granny.x - viewer.x, granny.y - viewer.y) / CELL });
      }
      var mate = isGuest ? p1 : p2;
      if (!mate.hiding && mate.floor === fl) {
        sprites.push({ kind: 'mate', x: mate.x / CELL, y: mate.y / CELL, col: mate.col, dist: Math.hypot(mate.x - viewer.x, mate.y - viewer.y) / CELL });
      }
      if (fl === 1) {
        sprites.push({ kind: 'car', x: GARAGE_CAR.x / CELL, y: GARAGE_CAR.y / CELL, dist: Math.hypot(GARAGE_CAR.x - viewer.x, GARAGE_CAR.y - viewer.y) / CELL });
      }
      STAIRS.forEach(function (st) {
        if (st.floor === fl) sprites.push({ kind: 'stair', st: st, x: st.x / CELL, y: st.y / CELL, dist: Math.hypot(st.x - viewer.x, st.y - viewer.y) / CELL });
      });
      CONTAINERS.forEach(function (ct) {
        if (ct.floor === fl) sprites.push({ kind: 'box', ct: ct, x: ct.x / CELL, y: ct.y / CELL, dist: Math.hypot(ct.x - viewer.x, ct.y - viewer.y) / CELL });
      });
      items.forEach(function (it) {
        if (!it.used && !it.heldBy && !it.hiddenIn && it.floor === fl) sprites.push({ kind: 'item', item: it, x: it.x / CELL, y: it.y / CELL, dist: Math.hypot(it.x - viewer.x, it.y - viewer.y) / CELL });
      });
      traps.forEach(function (tr) {
        if (tr.floor === fl) sprites.push({ kind: 'trap', x: tr.x / CELL, y: tr.y / CELL, dist: Math.hypot(tr.x - viewer.x, tr.y - viewer.y) / CELL });
      });
      HIDERS.forEach(function (hd) {
        if (hd.floor === fl) {
          var hcx = (hd.x + hd.w / 2) / CELL, hcy = (hd.y + hd.h / 2) / CELL;
          sprites.push({ kind: 'hider', label: hd.label, x: hcx, y: hcy, dist: Math.hypot(hcx - vx, hcy - vy) });
        }
      });
      sprites.sort(function (a, b) { return b.dist - a.dist; });

      var tanHalf = Math.tan(FOV / 2);
      for (var s = 0; s < sprites.length; s++) {
        var sp = sprites[s];
        if (sp.dist < 0.25 || sp.dist > 14) continue;
        var angTo = Math.atan2(sp.y - vy, sp.x - vx) - viewer.ang;
        while (angTo > Math.PI) angTo -= Math.PI * 2;
        while (angTo < -Math.PI) angTo += Math.PI * 2;
        if (Math.abs(angTo) > FOV * 0.72) continue;

        var screenX = W * 0.5 * (1 + Math.tan(angTo) / tanHalf);
        var perp = sp.dist * Math.cos(angTo);
        if (perp < 0.2) continue;
        var rayIdx = Math.floor(screenX / STRIP_W);
        if (rayIdx < 0 || rayIdx >= RAYS || zBuf[rayIdx] < perp - 0.15) continue;

        var sz = Math.min(H * 1.4, H / perp);
        var fogA = Math.max(0.2, Math.min(1, (1.18 - perp / 10.5) * flicker));
        ctx.save(); ctx.globalAlpha = fogA;

        if (sp.kind === 'granny') {
          var stunned = granny.stunTimer > 0;
          var gBob = stunned ? sz * 0.25 : Math.sin(animT * (granny.state === 'chase' ? 12 : 7)) * sz * 0.03;
          var gy = halfH + gBob;
          DuoArena.drawGlow(ctx,screenX-sz*.15,gy,'#ffb649',sz*.37);
          if(!paintProp(stunned?0:granny.state==='chase'?2:1,screenX,gy,sz*.76,sz*.97))
            DuoArena.Sprites.drawGranny3D(ctx, { x: screenX, y: gy, sz: sz, stunned: stunned, chase: granny.state === 'chase', now: animT * 1000 });
          if (stunned) {
            ctx.fillStyle = '#fde047'; ctx.font = '800 ' + Math.max(12, Math.round(sz * 0.13)) + 'px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('💤 ' + Math.ceil(granny.stunTimer) + 's', screenX, gy - sz * 0.52);
          }
        } else if (sp.kind === 'car') {
          var cy = halfH + sz * 0.16;
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(screenX - sz * 0.42, cy - sz * 0.12, sz * 0.84, sz * 0.36, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.fillRect(screenX - sz * 0.28, cy - sz * 0.26, sz * 0.56, sz * 0.16);
          ctx.fillStyle = (carState.spark && carState.battery) ? '#fef08a' : '#475569';
          ctx.beginPath(); ctx.arc(screenX - sz * 0.28, cy + sz * 0.06, sz * 0.06, 0, Math.PI * 2); ctx.arc(screenX + sz * 0.28, cy + sz * 0.06, sz * 0.06, 0, Math.PI * 2); ctx.fill();
        } else if (sp.kind === 'stair') {
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
          ctx.fillRect(screenX - sz * 0.24, halfH - sz * 0.22, sz * 0.48, sz * 0.68);
          ctx.strokeRect(screenX - sz * 0.24, halfH - sz * 0.22, sz * 0.48, sz * 0.68);
          ctx.fillStyle = '#fde68a'; ctx.font = '800 ' + Math.max(12, Math.round(sz * 0.18)) + 'px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(sp.st.toFloor > sp.st.floor ? '🪜 ▲' : '🪜 ▼', screenX, halfH + sz * 0.12);
        } else if (sp.kind === 'box') {
          paintProp(sp.ct.opened?5:sp.ct.floor===0?6:4,screenX,halfH+sz*.26,sz*.55,sz*.46);
        } else if (sp.kind === 'item') {
          var fy = halfH + sz * 0.24 + Math.sin(animT * 4 + sp.x) * sz * 0.04;
          var rad = Math.max(10, sz * 0.16);
          DuoArena.drawGlow(ctx, screenX, fy, sp.item.col, rad * 1.7);
          if(!paintProp(propIndex[sp.item.id],screenX,fy,rad*1.8,rad*1.7)) DuoArena.drawEmoji(ctx, sp.item.icon, screenX, fy, Math.max(16, Math.round(sz * 0.28)));
        } else if (sp.kind === 'trap') {
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(screenX, halfH + sz * 0.42, sz * 0.19, sz * 0.065, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (sp.kind === 'hider') {
          paintProp(7,screenX,halfH+sz*.06,sz*.74,sz*.88);
        } else if (sp.kind === 'mate') {
          paintProp(3,screenX,halfH,sz*.76,sz*.96);
        }
        ctx.restore();
      }

      drawHeldTool3D(viewer);

      if (viewer.hiding) {
        ctx.fillStyle = 'rgba(10, 8, 6, 0.8)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (var sl = 40; sl < H; sl += 52) ctx.fillRect(0, sl, W, 16);
        ctx.fillStyle = '#fde68a'; ctx.font = '800 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🤫 ĐANG TRỐN — Bấm E để bước ra', W / 2, H - 54);
      }

      if (danger > 0.22 && !outcome && animT >= heartCd) {
        heartCd = animT + Math.max(0.42, 1.15 - danger * 0.72);
        if (DuoArena.SFX.heartbeat) DuoArena.SFX.heartbeat(danger);
      }
      if (!draw3D._vigNorm) {
        var vn = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, W * 0.62);
        vn.addColorStop(0, 'rgba(0,0,0,0)'); vn.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
        draw3D._vigNorm = vn;
      }
      if (danger > 0.1) {
        var pulseR = 0.25 + Math.abs(Math.sin(animT * (5 + danger * 7))) * 0.45 * danger;
        var vigD = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, W * 0.62);
        vigD.addColorStop(0, 'rgba(0,0,0,0)');
        vigD.addColorStop(1, 'rgba(185, 28, 28, ' + pulseR.toFixed(2) + ')');
        ctx.fillStyle = vigD;
      } else {
        ctx.fillStyle = draw3D._vigNorm;
      }
      ctx.fillRect(0, 0, W, H);

      // Minimalist Crosshair + Context Prompt
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2); ctx.stroke();
      var prompt = getPromptFor(viewer);
      if (prompt) {
        ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        var tw = ctx.measureText(prompt).width + 26;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, H / 2 + 18, tw, 30, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillText(prompt, W / 2, H / 2 + 38);
      }

      // Minimalist Inventory & Floor indicator
      if (viewer.carry) {
        ctx.fillStyle = 'rgba(15,23,42,0.82)'; ctx.beginPath(); ctx.roundRect(W / 2 - 102, H - 56, 204, 42, 12); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 14.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Đang cầm: ' + viewer.carry.icon + ' ' + viewer.carry.name, W / 2, H - 30);
      }

      // Top-Center Floor & Granny AI Status Badge
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'; ctx.beginPath(); ctx.roundRect(W / 2 - 115, 12, 230, 28, 14); ctx.fill();
      ctx.strokeStyle = danger > 0.35 ? '#ef4444' : 'rgba(250, 204, 21, 0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = danger > 0.35 ? '#fca5a5' : '#fde68a'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var stTxt = cfg.noGranny ? '🧭 CHẾ ĐỘ TẬP LUYỆN' : (granny.stunTimer > 0 ? ('💤 BÀ NGOẠI NGỦ ' + Math.ceil(granny.stunTimer) + 's') : (granny.floor === fl && granny.state === 'chase' ? '❗ ĐANG BỊ TRUY ĐUỔI!' : ('📍 ' + FLOOR_NAMES[fl].toUpperCase())));
      ctx.fillText(stTxt, W / 2, 26);
      ctx.restore();

      // Surface the next task without obscuring the central interaction prompt.
      var held=viewer.carry;
      var hint=held?.car ? 'Gara · Góc đông nam' : held?.lock ? 'Cửa chính · Phía bắc' :
        held?.id==='screw' ? (CONTAINERS[0].opened && CONTAINERS[1].opened ? 'Đổi lấy chìa khóa' :
          fl===0 ? 'Két ở góc tây nam' : fl===2 ? 'Rương ở góc đông nam' : 'Tìm rương hoặc két') :
        'Tìm đồ ở các chấm vàng';
      ctx.save();
      ctx.fillStyle='#0b1019cf';ctx.beginPath();ctx.roundRect(14,14,217,54,8);ctx.fill();
      ctx.fillStyle='#edbb7b';ctx.textAlign='left';ctx.font='bold 11px sans-serif';
      ctx.fillText('MỤC TIÊU   /   '+(held?.name||'KHÁM PHÁ').toUpperCase(),26,33);
      ctx.fillStyle='#fff1de';ctx.font='bold 14px sans-serif';ctx.fillText(hint,26,55);
      ctx.restore();
      // Corner Minimap for current floor
      var mmS = 0.17, mx = W - GW * CELL * mmS - 14, my = 14;
      ctx.save(); ctx.translate(mx, my);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)'; ctx.fillRect(-4, -4, GW * CELL * mmS + 8, GH * CELL * mmS + 8);
      for (var mr = 0; mr < GH; mr++) {
        for (var mc = 0; mc < GW; mc++) {
          var v = mapAt(fl, mc, mr);
          if (v) { ctx.fillStyle = (v === 3 || v === 4) ? '#22c55e' : '#64748b'; ctx.fillRect(mc * CELL * mmS, mr * CELL * mmS, CELL * mmS, CELL * mmS); }
        }
      }
      STAIRS.forEach(function (st) {
        if (st.floor === fl) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(st.x * mmS - 3, st.y * mmS - 3, 6, 6); }
      });
      items.forEach(function (it) {
        if (!it.used && !it.heldBy && !it.hiddenIn && it.floor === fl) {
          ctx.fillStyle = it.id === 'crossbow' ? '#22c55e' : '#fde047';
          ctx.beginPath(); ctx.arc(it.x * mmS, it.y * mmS, 3, 0, Math.PI * 2); ctx.fill();
        }
      });
      CONTAINERS.forEach(function(box){
        if(box.floor!==fl || box.opened) return;
        ctx.strokeStyle='#ffe1a7'; ctx.lineWidth=1.6;
        ctx.strokeRect(box.x*mmS-4,box.y*mmS-4,8,8);
      });
      if(mate.floor===fl) {
        ctx.fillStyle=mate.col;
        ctx.beginPath();ctx.arc(mate.x*mmS,mate.y*mmS,3,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle = viewer.col; ctx.beginPath(); ctx.arc(viewer.x * mmS, viewer.y * mmS, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(viewer.x * mmS, viewer.y * mmS); ctx.lineTo((viewer.x + Math.cos(viewer.ang) * 28) * mmS, (viewer.y + Math.sin(viewer.ang) * 28) * mmS); ctx.stroke();
      if (!cfg.noGranny && granny.floor === fl && (granny.state === 'chase' || gDist < 260 || granny.stunTimer > 0)) {
        ctx.fillStyle = granny.stunTimer > 0 ? '#a855f7' : '#ef4444';
        ctx.beginPath(); ctx.arc(granny.x * mmS, granny.y * mmS, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function draw25D() {
      var viewer = isGuest ? p2 : p1;
      var fl = viewer.floor;
      ctx.fillStyle = fl === 0 ? '#111827' : (fl === 2 ? '#1f1610' : '#1c1917');
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(FLOOR_NAMES[fl].toUpperCase(), W / 2, 132);
      if (fl === 1) { ctx.fillText('GARA XE HƠI', 790, 440); ctx.fillText('NHÀ BẾP', 160, 440); }

      CREAKS.forEach(function (cr) {
        if (cr.floor !== fl) return;
        ctx.fillStyle = 'rgba(217,119,6,0.18)'; ctx.beginPath(); ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2); ctx.fill();
      });
      HIDERS.forEach(function (hd) {
        if (hd.floor !== fl) return;
        ctx.fillStyle = '#44403c'; ctx.fillRect(hd.x, hd.y, hd.w, hd.h);
        ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 2; ctx.strokeRect(hd.x, hd.y, hd.w, hd.h);
        ctx.fillStyle = '#e7e5e4'; ctx.font = '700 9.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(hd.label, hd.x + hd.w / 2, hd.y + hd.h / 2 + 3);
      });
      STAIRS.forEach(function (st) {
        if (st.floor !== fl) return;
        ctx.fillStyle = '#0369a1'; ctx.beginPath(); ctx.roundRect(st.x - 20, st.y - 20, 40, 40, 8); ctx.fill();
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(st.toFloor > st.floor ? '🪜▲' : '🪜▼', st.x, st.y);
      });
      CONTAINERS.forEach(function (ct) {
        if (ct.floor !== fl) return;
        ctx.fillStyle = ct.opened ? '#334155' : '#92400e'; ctx.fillRect(ct.x - 18, ct.y - 14, 36, 28);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.strokeRect(ct.x - 18, ct.y - 14, 36, 28);
        DuoArena.drawEmoji(ctx, ct.opened ? '📭' : '🔒', ct.x, ct.y, 16);
      });
      if (fl === 1) {
        ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.roundRect(GARAGE_CAR.x - 32, GARAGE_CAR.y - 20, 64, 40, 8); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.stroke();
        DuoArena.drawEmoji(ctx, '🚗', GARAGE_CAR.x, GARAGE_CAR.y, 22);
      }

      for (var gy = 0; gy < GH; gy++) {
        for (var gx = 0; gx < GW; gx++) {
          var v = mapAt(fl, gx, gy); if (!v) continue;
          var wx = gx * CELL, wy = gy * CELL;
          ctx.fillStyle = (v === 3 || v === 4) ? '#7c2d12' : (v === 5 ? '#334155' : (v === 6 ? '#4a3525' : '#52525b'));
          ctx.fillRect(wx, wy, CELL, CELL);
          if (v === 3 || v === 4) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.strokeRect(wx + 1, wy + 1, CELL - 2, CELL - 2); }
        }
      }
      traps.forEach(function (tr) {
        if (tr.floor !== fl) return;
        ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.arc(tr.x, tr.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2; ctx.stroke();
      });
      items.forEach(function (it) {
        if (it.used || it.heldBy || it.hiddenIn || it.floor !== fl) return;
        ctx.fillStyle = 'rgba(250,204,21,0.24)'; ctx.beginPath(); ctx.arc(it.x, it.y, 18, 0, Math.PI * 2); ctx.fill();
        DuoArena.drawEmoji(ctx, it.icon, it.x, it.y + 1, 20);
      });
      noises.forEach(function (nr) {
        if (nr.floor !== fl) return;
        ctx.strokeStyle = 'rgba(244,63,94,' + Math.max(0, nr.life / nr.max) + ')'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(nr.x, nr.y, nr.r, 0, Math.PI * 2); ctx.stroke();
      });
      [p1, p2].forEach(function (pl) {
        if (pl.hiding || pl.floor !== fl) return;
        DuoArena.Sprites.drawSurvivor25D(ctx, { x: pl.x, y: pl.y, col: pl.col, ang: pl.ang, trapped: pl.trapped > 0, tag: 'P' + pl.id });
        if (pl.carry) { ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(pl.carry.icon, pl.x, pl.y - 24); }
      });
      var cfg = DIFF_CFG[difficulty] || DIFF_CFG.normal;
      if (!cfg.noGranny && granny.floor === fl) {
        DuoArena.Sprites.drawGranny3D(ctx, { x: granny.x, y: granny.y - 4, sz: 44, stunned: granny.stunTimer > 0, chase: granny.state === 'chase', now: animT * 1000 });
        ctx.fillStyle = '#fde047'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(granny.stunTimer > 0 ? ('💤' + Math.ceil(granny.stunTimer) + 's') : ('👵 ' + granny.state.toUpperCase()), granny.x, granny.y - 30);
      }
    }

    function draw() {
      if (view3D) draw3D(); else draw25D();
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        var fx = view3D ? W / 2 : fl.x, fy = view3D ? (102 + f * 26 - (1 - fl.life / fl.max) * 24) : fl.y;
        ctx.fillStyle = '#09090b'; ctx.fillText(fl.text, fx + 1.5, fy + 1.5);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fx, fy);
      }
      ctx.globalAlpha = 1;
      if (jumpscareT > 0) {
        ctx.fillStyle = 'rgba(185, 28, 28, ' + Math.min(0.85, jumpscareT * 1.4).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, H);
      }
      if (daySplashTimer > 0 && !outcome) {
        var a = Math.min(1, daySplashTimer * 1.4);
        ctx.save(); ctx.fillStyle = 'rgba(0, 0, 0, ' + (a * 0.78).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = a;
        ctx.fillStyle = difficulty === 'practice' ? '#38bdf8' : '#dc2626';
        ctx.font = '800 54px serif'; ctx.textAlign = 'center';
        ctx.fillText(difficulty === 'practice' ? 'CHẾ ĐỘ TẬP LUYỆN' : ('NGÀY ' + day), W / 2, H / 2 - 12);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 15.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Khám phá 3 tầng (Hầm · Trệt · Gác Mái) — Thoát qua Cửa Chính hoặc Xe Hơi Gara!', W / 2, H / 2 + 32);
        ctx.restore();
      }
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      draw();
    }

    function toggleView() {
      view3D = !view3D;
      if (viewBtn) viewBtn.textContent = view3D ? '🎥 3D (V)' : '🗺️ 2.5D (V)';
      DuoArena.SFX.click();
    }

    var grKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || outcome) return;
        if (/^(Digit|Numpad)[123]$/.test(code)) { enterYear(code.slice(-1)); return; }
        if (code === 'KeyV') { toggleView(); return; }
        if (isGuest) {
          if (code === 'KeyE' || code === 'Space' || code === 'Enter') DuoArena.Net.send({ type: 'gr_act', a: 'use', x: Math.round(p2.x), y: Math.round(p2.y), ang: Math.round(p2.ang * 100) });
          else if (code === 'KeyF' || code === 'Slash') DuoArena.Net.send({ type: 'gr_act', a: 'lure', x: Math.round(p2.x), y: Math.round(p2.y) });
          return;
        }
        if (code === 'KeyE' || code === 'Space') doInteract(p1);
        else if (code === 'KeyF') doLure(p1);
        else if (mode === 'local' && code === 'Enter') doInteract(p2);
        else if (mode === 'local' && code === 'Period') doLure(p2);
      }
    });

    var lookDelta=0, dragLooking = false, lastDragX = 0;
    canvas.addEventListener('pointerdown', function (e) { if (!view3D) return; dragLooking = true; lastDragX = e.clientX; });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragLooking || !view3D) return;
      var dx = e.clientX - lastDragX; lastDragX = e.clientX;
      var viewer = isGuest ? p2 : p1;
      if(!DuoArena.Pause.isMenuOpen()) lookDelta += dx * .008 * lookSens;
    });
    function onPtrUp() { dragLooking = false; }
    window.addEventListener('pointerup', onPtrUp);

    if (viewBtn) viewBtn.onclick = function () { viewBtn.blur(); toggleView(); };
    if (clueBtn) clueBtn.onclick = function () { clueBtn.blur(); giveClue(isGuest ? p2 : p1); };
    if (diffSel) {
      diffSel.onchange = function () {
        diffSel.blur();
        difficulty = diffSel.value || 'normal';
        DuoArena.SFX.click();
        restart(false);
      };
    }
    if (sensIn) {
      sensIn.addEventListener('input', function () { lookSens = Math.max(0.5, Math.min(2.0, Number(sensIn.value) / 10)); });
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'gr_in') guestKeys = msg;
        else if (isHost && msg.type === 'gr_act') {
          if (!p2.hiding && typeof msg.x === 'number' && Math.hypot(msg.x - p2.x, msg.y - p2.y) < 160 && mapAt(p2.floor, Math.floor(msg.x / CELL), Math.floor(msg.y / CELL)) === 0) { p2.x = msg.x; p2.y = msg.y; }
          if (typeof msg.ang === 'number') p2.ang = msg.ang / 100;
          if (msg.a === 'use') doInteract(p2,msg.pin); else doLure(p2);
        } else if (msg.type === 'gr_restart') restart(false);
        else if (isGuest && msg.type === 'gr_st') {
          if(Array.isArray(msg.dates) && msg.dates.length===3 && msg.dates.every(Number.isInteger) && dates.join()!==msg.dates.join()) {
            dates=msg.dates; pinBox=null; panel.hidden=true;
          }
          var hudDirty = false;
          if (msg.d !== day) { daySplashTimer = 1.4; jumpscareT = 0.45; hudDirty = true; }
          day = msg.d || 1;
          if (msg.lk) { doorLocks = msg.lk; hudDirty = true; }
          if (msg.cs) { carState = msg.cs; hudDirty = true; }
          if (Array.isArray(msg.ct)) { for (var ci2 = 0; ci2 < CONTAINERS.length && ci2 < msg.ct.length; ci2++) CONTAINERS[ci2].opened = !!msg.ct[ci2]; }
          if (msg.p1) {
            p1.floor = msg.p1[0]; p1.tx = msg.p1[1]; p1.ty = msg.p1[2]; p1.hiding = !!msg.p1[3]; p1.tAng = msg.p1[5] / 100;
            var c1 = ITEM_DEFS.find(function (z) { return z.id === msg.p1[4]; }) || null;
            if (p1.carry !== c1) { p1.carry = c1; hudDirty = true; }
          }
          if (msg.p2) {
            if (p2.floor !== msg.p2[0]) { p2.floor = msg.p2[0]; p2.x = msg.p2[1]; p2.y = msg.p2[2]; hudDirty = true; }
            p2.tx = msg.p2[1]; p2.ty = msg.p2[2]; p2.hiding = !!msg.p2[3];
            var c2 = ITEM_DEFS.find(function (z) { return z.id === msg.p2[4]; }) || null;
            if (p2.carry !== c2) { p2.carry = c2; hudDirty = true; }
          }
          if (msg.g) { granny.floor = msg.g[0]; granny.tx = msg.g[1]; granny.ty = msg.g[2]; granny.state = msg.g[3]; granny.stunTimer = msg.g[4] || 0; }
          if (msg.it) {
            for (var i = 0; i < msg.it.length && i < items.length; i++) {
              items[i].floor = msg.it[i][1]; items[i].x = msg.it[i][2]; items[i].y = msg.it[i][3]; items[i].heldBy = msg.it[i][4]; items[i].used = !!msg.it[i][5]; items[i].hiddenIn = msg.it[i][6] ? 'locked' : null;
            }
          }
          if (msg.tr) traps = msg.tr.map(function (a) { return { floor: a[0], x: a[1], y: a[2] }; });
          if (hudDirty) updateHud();
          if (msg.o && !outcome) finishGame(msg.o, msg.er || 'Cửa Chính');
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

        offPause();
        document.removeEventListener('visibilitychange',muteDraft);
        if(wind) {muteDraft();wind.stop(wind.context.currentTime+.14);}
        grKeyCtrl.destroy();
        window.removeEventListener('pointerup', onPtrUp);
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. BẮN BÓNG CỔ ĐIỂN 3D ORBS / PUZZLE BOBBLE VS (2 KHUNG LỤC GIÁC · NẢY TƯỜNG)
     ========================================================================= */
  DuoArena.createBubbleShooterGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var COLS = 8, ROWS = 11, R = 21, ROW_H = 36;
    var BW = COLS * R * 2 + R, BH = ROWS * ROW_H + 84;
    var W = BW * 2 + 80, H = BH + 32;
    var BCOLS = ['#ef4444', '#38bdf8', '#22c55e', '#facc15', '#a855f7'];
    var BLIGHT = ['#fca5a5', '#bae6fd', '#86efac', '#fef08a', '#d8b4fe'];

    var winner = 0, destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, particles = [], floats = [];

    function makeBoard(ox) {
      var g = [];
      for (var r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(0));
      for (var r0 = 0; r0 < 4; r0++) {
        var maxC = r0 % 2 ? COLS - 1 : COLS;
        for (var c0 = 0; c0 < maxC; c0++) g[r0][c0] = 1 + Math.floor(Math.random() * BCOLS.length);
      }
      return {
        ox: ox, oy: 16, grid: g,
        angle: -Math.PI / 2, curCol: 1 + Math.floor(Math.random() * BCOLS.length),
        nextCol: 1 + Math.floor(Math.random() * BCOLS.length),
        shot: null, score: 0, streak: 0, shotsUntilDrop: 8, dead: false, aiTimer: 0.9
      };
    }

    var b1 = makeBoard(24), b2 = makeBoard(BW + 56);

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + P.name(mode, 1, 'Trái') + ': <strong id="bb-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + P.name(mode, 2, 'Phải') + ': <strong id="bb-s2">0</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner">' + (mode === 'local' ? 'P1: A/D xoay · W bắn | P2: ←/→ xoay · ↑ bắn' : 'Di chuột hoặc A/D xoay · Click/Space bắn') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="bb-wrap">' +
          '<canvas id="bb-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="bb-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#bb-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#bb-overlay');
    var s1El = container.querySelector('#bb-s1');
    var s2El = container.querySelector('#bb-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bb-wrap'), W, H, { maxScale: 1.32 });
    }

    function cellCenter(b, r, c) {
      return { x: b.ox + R + c * R * 2 + (r % 2 ? R : 0), y: b.oy + R + r * ROW_H };
    }

    function neighbors(r, c) {
      var even = r % 2 === 0;
      var offs = even ? [[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]] : [[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]];
      var out = [];
      for (var i = 0; i < offs.length; i++) {
        var nr = r + offs[i][0], nc = c + offs[i][1];
        var maxC = nr % 2 ? COLS - 1 : COLS;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < maxC) out.push([nr, nc]);
      }
      return out;
    }

    function fire(b) {
      if (winner || b.dead || b.shot) return;
      var sx = b.ox + BW / 2, sy = b.oy + BH - 28;
      b.shot = { x: sx, y: sy, vx: Math.cos(b.angle) * 640, vy: Math.sin(b.angle) * 640, col: b.curCol };
      b.curCol = b.nextCol;
      b.nextCol = 1 + Math.floor(Math.random() * BCOLS.length);
      DuoArena.SFX.shoot();
    }

    function pushRowDown(b) {
      for (var r = ROWS - 1; r > 0; r--) {
        b.grid[r] = b.grid[r - 1].slice();
        if (r % 2 === 1) b.grid[r][COLS - 1] = 0;
      }
      b.grid[0] = new Array(COLS).fill(0);
      for (var c = 0; c < COLS; c++) b.grid[0][c] = 1 + Math.floor(Math.random() * BCOLS.length);
      for (var c2 = 0; c2 < COLS; c2++) if (b.grid[ROWS - 1][c2]) b.dead = true;
    }

    function settleShot(b, opp) {
      var sh = b.shot; b.shot = null;
      var bestR = 0, bestC = 0, bestD = 9999;
      for (var r = 0; r < ROWS; r++) {
        var maxC = r % 2 ? COLS - 1 : COLS;
        for (var c = 0; c < maxC; c++) {
          if (b.grid[r][c]) continue;
          var pt = cellCenter(b, r, c);
          var d = Math.hypot(pt.x - sh.x, pt.y - sh.y);
          if (d < bestD) { bestD = d; bestR = r; bestC = c; }
        }
      }
      b.grid[bestR][bestC] = sh.col;

      var q = [[bestR, bestC]], vis = {}, cluster = [];
      vis[bestR + ',' + bestC] = true;
      while (q.length) {
        var cur = q.shift(); cluster.push(cur);
        neighbors(cur[0], cur[1]).forEach(function (nb) {
          var k = nb[0] + ',' + nb[1];
          if (!vis[k] && b.grid[nb[0]][nb[1]] === sh.col) { vis[k] = true; q.push(nb); }
        });
      }

      var popped = 0;
      if (cluster.length >= 3) {
        cluster.forEach(function (pt) {
          var pos = cellCenter(b, pt[0], pt[1]);
          for (var k = 0; k < 6; k++) particles.push({ x: pos.x, y: pos.y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, col: BCOLS[sh.col - 1], life: 0.45, max: 0.45, r: 5 });
          b.grid[pt[0]][pt[1]] = 0; popped++;
        });
        var conn = {}, cq = [];
        for (var tc = 0; tc < COLS; tc++) {
          if (b.grid[0][tc]) { conn['0,' + tc] = true; cq.push([0, tc]); }
        }
        while (cq.length) {
          var u = cq.shift();
          neighbors(u[0], u[1]).forEach(function (nb) {
            var k = nb[0] + ',' + nb[1];
            if (!conn[k] && b.grid[nb[0]][nb[1]]) { conn[k] = true; cq.push(nb); }
          });
        }
        var dropped = 0;
        for (var r2 = 0; r2 < ROWS; r2++) {
          for (var c2 = 0; c2 < COLS; c2++) {
            if (b.grid[r2][c2] && !conn[r2 + ',' + c2]) {
              var dp = cellCenter(b, r2, c2);
              particles.push({ x: dp.x, y: dp.y, vx: (Math.random() - 0.5) * 70, vy: 160, col: BCOLS[b.grid[r2][c2] - 1], life: 0.65, max: 0.65, r: R - 3, grav: true });
              b.grid[r2][c2] = 0; dropped++;
            }
          }
        }
        b.streak = (b.streak || 0) + 1;
        var streakBonus = b.streak >= 2 ? Math.round((popped * 20 + dropped * 40) * 0.2 * (b.streak - 1)) : 0;
        var ptsGain = popped * 20 + dropped * 40 + streakBonus;
        b.score += ptsGain;
        var hitPos = cellCenter(b, bestR, bestC);
        var comboLbl = b.streak >= 2 ? (' 🔥x' + b.streak) : '';
        floats.push({ x: hitPos.x, y: hitPos.y - 10, text: '+' + ptsGain + comboLbl + (dropped >= 2 ? (' · RƠI ' + dropped + '!') : ''), col: b.streak >= 2 ? '#fb923c' : '#fde047', life: 1.1, max: 1.1 });
        if (b.streak >= 2 && DuoArena.SFX.combo) DuoArena.SFX.combo(b.streak);
        else DuoArena.SFX.gem();
        if (popped + dropped >= 6 && opp && !opp.dead) {
          if (mode === 'online') {
            DuoArena.Net.send({ type: 'bb_atk', n: 1, force: 1 });
          } else {
            pushRowDown(opp);
          }
          floats.push({ x: b.ox + BW / 2, y: b.oy + BH * 0.45, text: '🔥 GỬI HÀNG PHẠT!', col: '#fb7185', life: 1.25, max: 1.25 });
          DuoArena.SFX.hit();
        }
      } else {
        b.streak = 0;
        DuoArena.SFX.click();
      }

      b.shotsUntilDrop--;
      if (b.shotsUntilDrop <= 0) { b.shotsUntilDrop = 8; pushRowDown(b); }
      for (var lc = 0; lc < COLS; lc++) if (b.grid[ROWS - 1][lc]) b.dead = true;
      s1El.textContent = String(b1.score); s2El.textContent = String(b2.score);
    }

    function updateBoard(b, opp, dt) {
      if (b.dead || !b.shot) return;
      var sh = b.shot;
      sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      if (sh.x < b.ox + R) { sh.x = b.ox + R; sh.vx = Math.abs(sh.vx); DuoArena.SFX.bounce(); }
      if (sh.x > b.ox + BW - R) { sh.x = b.ox + BW - R; sh.vx = -Math.abs(sh.vx); DuoArena.SFX.bounce(); }
      if (sh.y <= b.oy + R) { settleShot(b, opp); return; }
      for (var r = 0; r < ROWS; r++) {
        var maxC = r % 2 ? COLS - 1 : COLS;
        for (var c = 0; c < maxC; c++) {
          if (!b.grid[r][c]) continue;
          var pt = cellCenter(b, r, c);
          if (Math.hypot(sh.x - pt.x, sh.y - pt.y) < R * 1.88) {
            settleShot(b, opp);
            return;
          }
        }
      }
    }

    function finish(w) {
      winner = w;
      if (mode === 'online') {
        var mbFin = isGuest ? b2 : b1;
        DuoArena.Net.send({ type: 'bb_st', force: 1, s: mbFin.score, a: Math.round(mbFin.angle * 100), c: mbFin.curCol, d: mbFin.dead ? 1 : 0, g: mbFin.grid });
      }
      DuoArena.SFX.win();
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + P.win(mode, w, isGuest ? 2 : 1, w === 1 ? 'Trái' : 'Phải') + '</h3>' +
        '<p>Điểm số: <strong>' + b1.score + ' — ' + b2.score + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="bb-rematch">Bắn ván mới</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#bb-rematch').onclick = function () { restart(true); };
    }

    function restart(broadcast) {
      winner = 0; particles = [];
      b1 = makeBoard(24); b2 = makeBoard(BW + 56);
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'bb_restart' });
    }

    function step(dt) {
      for (var p = particles.length - 1; p >= 0; p--) {
        particles[p].x += particles[p].vx * dt; particles[p].y += particles[p].vy * dt;
        if (particles[p].grav) particles[p].vy += 420 * dt;
        particles[p].life -= dt;
        if (particles[p].life <= 0) particles.splice(p, 1);
      }
      for (var fls = floats.length - 1; fls >= 0; fls--) {
        floats[fls].y -= 42 * dt; floats[fls].life -= dt;
        if (floats[fls].life <= 0) floats.splice(fls, 1);
      }
      if (winner) return;

      var myBoard = isGuest ? b2 : b1;
      var aimL = keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']);
      var aimR = keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']);
      if (aimL) myBoard.angle = Math.max(-Math.PI + 0.18, myBoard.angle - 1.9 * dt);
      if (aimR) myBoard.angle = Math.min(-0.18, myBoard.angle + 1.9 * dt);
      if (mode === 'local') {
        if (keys['ArrowLeft']) b2.angle = Math.max(-Math.PI + 0.18, b2.angle - 1.9 * dt);
        if (keys['ArrowRight']) b2.angle = Math.min(-0.18, b2.angle + 1.9 * dt);
      }

      if (mode === 'ai' && !b2.shot && !b2.dead) {
        b2.aiTimer -= dt;
        if (b2.aiTimer <= 0) {
          var targetAng = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
          var sx = b2.ox + BW / 2, sy = b2.oy + BH - 28;
          for (var r = ROWS - 2; r >= 0; r--) {
            var found = false;
            for (var c = 0; c < (r % 2 ? COLS - 1 : COLS); c++) {
              if (b2.grid[r][c] === b2.curCol) {
                var pt = cellCenter(b2, r, c);
                targetAng = Math.atan2(pt.y - sy, pt.x - sx);
                found = true; break;
              }
            }
            if (found) break;
          }
          b2.angle = Math.max(-Math.PI + 0.2, Math.min(-0.2, targetAng));
          fire(b2);
          b2.aiTimer = 1.15;
        }
      }

      updateBoard(b1, b2, dt);
      updateBoard(b2, b1, dt);

      if (b1.dead && !winner) finish(2);
      else if (b2.dead && !winner) finish(1);

      if (mode === 'online') {
        if (!step.bbDelta) step.bbDelta = DuoArena.createDeltaTracker(25);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.05 : 0.085)) {
          netAccum = 0;
          var mb = isGuest ? b2 : b1;
          var hb = step.bbDelta.tick();
          var pkt = { type: 'bb_st', s: mb.score, a: Math.round(mb.angle * 100), c: mb.curCol, d: mb.dead ? 1 : 0 };
          if (hb || step.bbDelta.changed('g', mb.grid)) pkt.g = mb.grid;
          DuoArena.Net.send(pkt);
        }
      }
    }

    var bbGradCache = {};
    var bbBoardGrad = ctx.createLinearGradient(0, 16, 0, 16 + BH);
    bbBoardGrad.addColorStop(0, '#0f172a'); bbBoardGrad.addColorStop(1, '#1e293b');
    function drawBubble(x, y, colIdx, rad) {
      var rr = rad || (R - 1);
      var col = BCOLS[colIdx - 1] || '#fff';
      var hi = BLIGHT[colIdx - 1] || '#fff';
      var gk = colIdx + '_' + rr;
      var g = bbGradCache[gk];
      if (!g) {
        g = ctx.createRadialGradient(-rr * 0.34, -rr * 0.34, 2, 0, 0, rr);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.24, hi); g.addColorStop(0.62, col); g.addColorStop(1, '#090d16');
        bbGradCache[gk] = g;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.arc(2, 3, rr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill();
      // Glass specular arc
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath(); ctx.ellipse(-rr * 0.32, -rr * 0.35, rr * 0.28, rr * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(rr * 0.28, rr * 0.36, rr * 0.22, rr * 0.09, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawBoard(b, label, col) {
      ctx.fillStyle = bbBoardGrad;
      ctx.beginPath(); ctx.roundRect(b.ox, b.oy, BW, BH, 14); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();

      var dangerY = b.oy + (ROWS - 1) * ROW_H;
      ctx.strokeStyle = 'rgba(239,68,68,0.6)'; ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(b.ox + 6, dangerY); ctx.lineTo(b.ox + BW - 6, dangerY); ctx.stroke();
      ctx.setLineDash([]);

      for (var r = 0; r < ROWS; r++) {
        var maxC = r % 2 ? COLS - 1 : COLS;
        for (var c = 0; c < maxC; c++) {
          var v = b.grid[r][c];
          if (!v) continue;
          var pt = cellCenter(b, r, c);
          drawBubble(pt.x, pt.y, v);
        }
      }

      // Accurate wall-bounce aim trajectory + exact landing ghost ring!
      var sx = b.ox + BW / 2, sy = b.oy + BH - 28;
      var rx = sx, ry = sy, rvx = Math.cos(b.angle) * 12, rvy = Math.sin(b.angle) * 12;
      var hitTarget = false;
      ctx.fillStyle = BLIGHT[b.curCol - 1] || 'rgba(255,255,255,0.65)';
      for (var st = 0; st < 36; st++) {
        rx += rvx; ry += rvy;
        if (rx < b.ox + R) { rx = b.ox + R + (b.ox + R - rx); rvx = -rvx; }
        if (rx > b.ox + BW - R) { rx = b.ox + BW - R - (rx - (b.ox + BW - R)); rvx = -rvx; }
        if (ry <= b.oy + R) { ry = b.oy + R; hitTarget = true; break; }
        for (var tr = 0; tr < ROWS && !hitTarget; tr++) {
          var tmaxC = tr % 2 ? COLS - 1 : COLS;
          for (var tc = 0; tc < tmaxC; tc++) {
            if (!b.grid[tr][tc]) continue;
            var tpt = cellCenter(b, tr, tc);
            if (Math.hypot(tpt.x - rx, tpt.y - ry) < R * 1.82) { hitTarget = true; break; }
          }
        }
        if (hitTarget) break;
        if (st % 2 === 0) { ctx.beginPath(); ctx.arc(rx, ry, 3, 0, Math.PI * 2); ctx.fill(); }
      }
      if (hitTarget) {
        ctx.strokeStyle = BCOLS[b.curCol - 1] || '#fff'; ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(rx, ry, R - 3, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Mechanical geared cannon barrel
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(b.angle + Math.PI / 2);
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-12, -38, 24, 38, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(-15, -38, 30, 7);
      ctx.restore();
      ctx.fillStyle = '#334155'; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, sy, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      drawBubble(sx, sy, b.curCol, 16);
      drawBubble(sx + 54, sy + 6, b.nextCol, 12);
      ctx.fillStyle = 'rgba(226,232,240,0.65)'; ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('⇄ C', sx + 54, sy + 24);

      if (b.shot) drawBubble(b.shot.x, b.shot.y, b.shot.col);

      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(label + ' · Hạ trần sau ' + b.shotsUntilDrop + ' phát', b.ox + 10, b.oy + BH - 8);
    }

    function draw() {
      ctx.fillStyle = '#0b1120'; ctx.fillRect(0, 0, W, H);
      drawBoard(b1, P.name(mode, 1, 'Trái'), '#f97316');
      drawBoard(b2, P.name(mode, 2, 'Phải'), '#38bdf8');
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / (pt.max || 0.45));
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r || 4, 0, Math.PI * 2); ctx.fill();
      }
      for (var fli = 0; fli < floats.length; fli++) {
        var flt = floats[fli];
        ctx.globalAlpha = Math.max(0, flt.life / flt.max);
        ctx.font = '800 15px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(flt.text, flt.x + 1.5, flt.y + 1.5);
        ctx.fillStyle = flt.col; ctx.fillText(flt.text, flt.x, flt.y);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      draw();
    }

    function swapOrb(b) {
      if (winner || b.dead || b.shot) return;
      var t = b.curCol; b.curCol = b.nextCol; b.nextCol = t;
      DuoArena.SFX.flip();
    }

    canvas.addEventListener('pointermove', function (e) {
      if (winner) return;
      var rect = canvas.getBoundingClientRect();
      var cx = (e.clientX - rect.left) * (W / rect.width);
      var cy = (e.clientY - rect.top) * (H / rect.height);
      var mb = isGuest ? b2 : b1;
      var sx = mb.ox + BW / 2, sy = mb.oy + BH - 28;
      if (cy < sy - 10) mb.angle = Math.max(-Math.PI + 0.16, Math.min(-0.16, Math.atan2(cy - sy, cx - sx)));
    });
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button === 2) { swapOrb(isGuest ? b2 : b1); return; }
      fire(isGuest ? b2 : b1);
    });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    var bbKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed) return;
        if (code === 'Space' || code === 'KeyW') fire(isGuest ? b2 : b1);
        else if (code === 'KeyC' || code === 'KeyS') swapOrb(isGuest ? b2 : b1);
        else if (mode === 'local' && code === 'ArrowUp') fire(b2);
        else if (mode === 'local' && code === 'ArrowDown') swapOrb(b2);
        else if (mode !== 'local' && code === 'ArrowUp') fire(isGuest ? b2 : b1);
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'bb_restart') restart(false);
        else if (msg.type === 'bb_atk') {
          var myB = isGuest ? b2 : b1;
          pushRowDown(myB);
          DuoArena.SFX.hit();
          floats.push({ x: myB.ox + BW / 2, y: myB.oy + 60, text: '⚠️ BỊ PHẠT +1 HÀNG!', col: '#ef4444', life: 1.3, max: 1.3 });
        }
        else if (msg.type === 'bb_st') {
          var ob = isGuest ? b1 : b2;
          if (msg.g) ob.grid = msg.g;
          ob.score = msg.s || 0; ob.angle = (msg.a || -157) / 100; ob.curCol = msg.c || 1;
          s1El.textContent = String(b1.score); s2El.textContent = String(b2.score);
          if (msg.d && !winner) finish(isGuest ? 2 : 1);
        }
      });
    }

    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        bbKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
