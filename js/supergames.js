(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. ĐÀO VÀNG ĐUA / GOLD MINER CLASSIC 2.5D DELUXE + CỬA HÀNG NÂNG CẤP
     ========================================================================= */
  DuoArena.createGoldMinerGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var W = 1040, H = 620;
    var SURFACE_Y = 142;
    var ROUND_TIME = 75;
    var TOTAL_ROUNDS = 3;
    var ROUND_GOALS = [0, 950, 2350, 4100];

    var MINE_THEMES = [
      {
        name: 'Hẻm Núi Hoàng Hôn',
        sky: ['#1e3a8a', '#7c2d12', '#ea580c', '#fbbf24'],
        earth: ['#8b5224', '#6b3b18', '#4a260e', '#2d1507', '#1a0b04'],
        strata: ['rgba(0,0,0,0.16)', 'rgba(255,215,150,0.05)'],
        fleck: 'rgba(253,224,71,0.1)'
      },
      {
        name: 'Hang Đá Quý Lam Ngọc',
        sky: ['#0f172a', '#1e1b4b', '#312e81', '#0284c7'],
        earth: ['#475569', '#334155', '#1e293b', '#0f172a', '#020617'],
        strata: ['rgba(15,23,42,0.28)', 'rgba(56,189,248,0.06)'],
        fleck: 'rgba(125,211,252,0.14)'
      },
      {
        name: 'Lõi Nham Thạch Vàng Ròng',
        sky: ['#1c0a0a', '#7f1d1d', '#dc2626', '#f97316'],
        earth: ['#572216', '#431407', '#2f0e06', '#1c0804', '#0f0402'],
        strata: ['rgba(0,0,0,0.22)', 'rgba(251,146,60,0.07)'],
        fleck: 'rgba(251,191,36,0.14)'
      }
    ];

    var aiLevel = 'medium';
    var round = 1, timeLeft = ROUND_TIME, winner = 0, roundPause = 0;
    var inShop = false, stageSplashT = 1.6, shakeMag = 0, animT = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var items = [], particles = [], rings = [], floats = [], thrownTnts = [];
    var clouds = [
      { x: 120, y: 54, s: 1.0, spd: 8 },
      { x: 460, y: 44, s: 0.78, spd: 5.5 },
      { x: 820, y: 58, s: 1.12, spd: 7 }
    ];

    var bgCache = document.createElement('canvas');
    bgCache.width = W; bgCache.height = H;
    var bgCtx = bgCache.getContext('2d');

    function bakeMineBg(themeIdx) {
      var th = MINE_THEMES[(themeIdx || 0) % MINE_THEMES.length];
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

      // Canyon / mountain silhouettes
      bgCtx.fillStyle = 'rgba(24, 15, 38, 0.45)';
      bgCtx.beginPath(); bgCtx.moveTo(0, SURFACE_Y);
      bgCtx.lineTo(75, 86); bgCtx.lineTo(160, 86); bgCtx.lineTo(210, 114);
      bgCtx.lineTo(355, 74); bgCtx.lineTo(435, 74); bgCtx.lineTo(490, 108);
      bgCtx.lineTo(625, 78); bgCtx.lineTo(720, 78); bgCtx.lineTo(780, 108);
      bgCtx.lineTo(905, 68); bgCtx.lineTo(985, 68); bgCtx.lineTo(W, 96);
      bgCtx.lineTo(W, SURFACE_Y); bgCtx.closePath(); bgCtx.fill();

      // Underground geological strata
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

      for (var k = 0; k < 210; k++) {
        var px = (k * 97 + 31) % W;
        var py = SURFACE_Y + 16 + ((k * 131 + 17) % (H - SURFACE_Y - 24));
        bgCtx.fillStyle = k % 5 === 0 ? th.fleck : (k % 3 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.22)');
        bgCtx.beginPath();
        bgCtx.ellipse(px, py, 2.5 + (k % 5), 1.8 + (k % 3), (k % 6) * 0.5, 0, Math.PI * 2);
        bgCtx.fill();
      }

      // Wooden mine shaft side pillars & hanging lanterns
      bgCtx.fillStyle = '#3b1604';
      bgCtx.fillRect(0, SURFACE_Y, 18, H - SURFACE_Y);
      bgCtx.fillRect(W - 18, SURFACE_Y, 18, H - SURFACE_Y);
      bgCtx.fillStyle = '#78350f';
      bgCtx.fillRect(4, SURFACE_Y, 6, H - SURFACE_Y);
      bgCtx.fillRect(W - 12, SURFACE_Y, 6, H - SURFACE_Y);
      for (var by = SURFACE_Y + 76; by < H; by += 110) {
        bgCtx.fillStyle = '#451a03';
        bgCtx.fillRect(0, by, 22, 10); bgCtx.fillRect(W - 22, by, 22, 10);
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
    bakeMineBg(0);

    function makeMiner(id, x, col, accent) {
      return {
        id: id, x: x, y: SURFACE_Y - 10, col: col, accent: accent,
        angle: Math.PI / 2, angDir: id === 1 ? 1 : -1, angSpd: 1.18,
        state: 'swing', len: 48, maxLen: 1080,
        grabbed: null, haulCount: 0,
        score: 0, roundScore: 0, dynamite: 2,
        strengthTimer: 0, permStrength: false, clover: false, diamondPolish: false, rockBook: false, laserAim: false,
        streak: 0, crankAng: 0, cheerT: 0, sweatT: 0, localDropLock: 0,
        aiCooldown: 0.4
      };
    }

    var p1 = makeMiner(1, W * 0.28, '#f97316', '#fde047');
    var p2 = makeMiner(2, W * 0.72, '#38bdf8', '#7dd3fc');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.65)">🤠 ' + P.name(mode, 1, 'Cam') + ': <strong id="gm-s1">$0</strong> · 🧨<strong id="gm-d1">2</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.65)">🤠 ' + P.name(mode, 2, 'Xanh') + ': <strong id="gm-s2">$0</strong> · 🧨<strong id="gm-d2">2</strong></span>' +
            '<span class="pill-stat" id="gm-goal-pill">Mỏ <strong id="gm-rnd">1/3</strong> · 🎯 <strong id="gm-goal">$950</strong> · ⏱ <strong id="gm-time">75s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-gmai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-gmai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-gmai="hard">Khó</button>'
              : mode === 'online'
                ? '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' +
                    (isHost ? 'Bạn: Trái (S/Space thả · W ném mìn)' : 'Bạn: Phải (↓/Space thả · ↑ ném mìn)') + '</span>'
                : '<span class="status-banner">P1: S thả / W ném mìn · P2: ↓ thả / ↑ ném mìn</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="gm-wrap">' +
          '<canvas id="gm-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="gm-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" id="gm-touch" style="display:flex;justify-content:center;gap:10px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm btn-go" id="gm-btn-p1-drop">⛏️ ' + (mode === 'local' ? 'P1 Thả móc (S)' : 'Thả móc (Space)') + '</button>' +
          '<button type="button" class="btn-sm" id="gm-btn-p1-tnt">🧨 Ném mìn phá đá (' + (mode === 'local' ? 'W' : 'W/↑') + ')</button>' +
          (mode === 'local'
            ? '<button type="button" class="btn-sm btn-go" id="gm-btn-p2-drop">⛏️ P2 Thả móc (↓)</button>' +
              '<button type="button" class="btn-sm" id="gm-btn-p2-tnt">🧨 P2 Ném mìn (↑)</button>'
            : '') +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#gm-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#gm-overlay');
    var s1El = container.querySelector('#gm-s1');
    var s2El = container.querySelector('#gm-s2');
    var d1El = container.querySelector('#gm-d1');
    var d2El = container.querySelector('#gm-d2');
    var rndEl = container.querySelector('#gm-rnd');
    var goalEl = container.querySelector('#gm-goal');
    var goalPill = container.querySelector('#gm-goal-pill');
    var timeEl = container.querySelector('#gm-time');
    var lastHudSec = -1, lastS1 = -1, lastS2 = -1, lastD1 = -1, lastD2 = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#gm-wrap'), W, H, { hasControls: true, maxScale: 1.38 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.3, max: 1.3 });
    }

    function burst(x, y, col, n, ringR) {
      for (var i = 0; i < (n || 14); i++) {
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 250;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.3, max: 0.75, col: col, r: 2.5 + Math.random() * 4 });
      }
      if (ringR) rings.push({ x: x, y: y, r: 10, maxR: ringR, col: col, life: 0.4, max: 0.4 });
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
      var i;
      for (i = 0; i < 3 + rnd; i++) place('gold_big', 33, 500, 6.2, 0);
      for (i = 0; i < 5; i++) place('gold_med', 21, 250, 3.4, 0);
      for (i = 0; i < 6; i++) place('gold_sm', 13, 100, 1.55, 0);
      for (i = 0; i < 2 + rnd; i++) place('diamond', 12, 650, 1.25, 0);
      for (i = 0; i < 5 + rnd; i++) place('rock', 22 + Math.random() * 8, 25, 7.4, 0);
      for (i = 0; i < 3; i++) place('bag', 18, 0, 2.4, 0);
      for (i = 0; i < 1 + rnd; i++) place('tnt', 20, 5, 2.0, 0);
      for (i = 0; i < rnd; i++) place('mole', 16, 720, 1.45, (i % 2 === 0 ? 1 : -1) * (50 + rnd * 10));
      for (i = 0; i < 1; i++) place('skull', 15, 35, 2.2, 0);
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
      m.localDropLock = 0;
    }

    function startRound(rnd) {
      round = rnd;
      timeLeft = ROUND_TIME;
      roundPause = 0;
      inShop = false;
      stageSplashT = 1.65;
      thrownTnts = [];
      bakeMineBg(rnd - 1);
      resetMinerForRound(p1);
      resetMinerForRound(p2);
      if (!isGuest) spawnMine(rnd);
      rndEl.textContent = round + '/' + TOTAL_ROUNDS;
      if (goalEl) goalEl.textContent = '$' + (ROUND_GOALS[round] || 4100);
      overlay.classList.add('hidden');
      syncHUD(true);
    }

    function awardGoalBonuses() {
      var goal = ROUND_GOALS[round] || 4100;
      var msg = [];
      [p1, p2].forEach(function (m) {
        if (m.score >= goal) {
          m.score += 250;
          msg.push(P.name(mode, m.id, m.id === 1 ? 'Cam' : 'Xanh') + ' đạt mục tiêu (+$250!)');
        }
      });
      return msg;
    }

    var SHOP_CATALOG = [
      { id: 'tnt', icon: '🧨', name: 'Mìn Phá Đá (+2)', price: 180, desc: 'Ném nổ tan đá tảng tức thì (tối đa 6)' },
      { id: 'str', icon: '🧪', name: 'Nước Tăng Lực', price: 320, desc: 'Kéo vàng đại & đá nhanh +65% suốt trận' },
      { id: 'dia', icon: '💎', name: 'Đánh Bóng Kim Cương', price: 340, desc: 'Kim cương & Chuột chũi +45% tiền' },
      { id: 'las', icon: '🎯', name: 'Kính Ngắm Laser', price: 240, desc: 'Hiện đường ngắm chuẩn từng milimet' },
      { id: 'clv', icon: '🍀', name: 'Cỏ 4 Lá May Mắn', price: 200, desc: 'Túi ? luôn mở ra kho báu giá trị cao' },
      { id: 'rck', icon: '📘', name: 'Sách Sưu Tầm Đá', price: 150, desc: 'Đá thường bán được giá gấp 4 lần!' }
    ];

    function applyShopBuy(m, id) {
      var item = SHOP_CATALOG.find(function (c) { return c.id === id; });
      if (!item || m.score < item.price) return false;
      var owned = (id === 'str' && m.permStrength) || (id === 'dia' && m.diamondPolish) || (id === 'clv' && m.clover) || (id === 'rck' && m.rockBook) || (id === 'las' && m.laserAim) || (id === 'tnt' && m.dynamite >= 6);
      if (owned) return false;
      m.score -= item.price;
      if (id === 'tnt') m.dynamite = Math.min(6, m.dynamite + 2);
      else if (id === 'str') m.permStrength = true;
      else if (id === 'dia') m.diamondPolish = true;
      else if (id === 'las') m.laserAim = true;
      else if (id === 'clv') m.clover = true;
      else if (id === 'rck') m.rockBook = true;
      DuoArena.SFX.gem();
      syncHUD(true);
      return true;
    }

    var shopBonusesCache = [];
    function renderShopOverlay() {
      var myMiner = isGuest ? p2 : p1;
      var shopQuotes = [
        'Mua thêm Nước Tăng Lực kéo vàng đại cực sướng nhé!',
        'Mỏ tiếp theo đầy Kim Cương & Chuột Chũi — sắm Đánh Bóng ngay!',
        'Kính Laser giúp thả móc bách phát bách trúng!'
      ];
      var quote = shopQuotes[(round - 1) % shopQuotes.length];
      var html = '<div class="overlay-panel" style="max-width:720px;background:linear-gradient(180deg,#29160a,#1a0d06);border:2px solid #d97706">' +
        '<div style="display:flex;align-items:center;gap:12px;background:rgba(120,53,15,0.45);border:1px solid rgba(251,191,36,0.35);border-radius:14px;padding:10px 14px;margin-bottom:10px;text-align:left">' +
          '<div style="font-size:40px;line-height:1">🧔‍♂️</div>' +
          '<div><div style="font-weight:900;color:#fde047;font-size:15px">TIỆM TẠP HÓA ÔNG CHỦ MỎ — XONG MỎ ' + round + '</div>' +
          '<div style="font-size:12.5px;color:#fed7aa">"' + quote + '"</div></div>' +
        '</div>' +
        (shopBonusesCache.length ? '<div style="font-size:12.5px;color:#34d399;font-weight:800;margin-bottom:6px">🏆 ' + shopBonusesCache.join(' · ') + '</div>' : '') +
        '<p style="margin:0 0 10px">Ngân sách: <strong style="color:#fb923c">' + P.name(mode, 1, 'Cam') + ': $' + p1.score + '</strong>' +
        ' · <strong style="color:#38bdf8">' + P.name(mode, 2, 'Xanh') + ': $' + p2.score + '</strong></p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;text-align:left;margin-bottom:14px">';

      SHOP_CATALOG.forEach(function (it) {
        var checkOwned = function (m) {
          return (it.id === 'str' && m.permStrength) || (it.id === 'dia' && m.diamondPolish) || (it.id === 'clv' && m.clover) || (it.id === 'rck' && m.rockBook) || (it.id === 'las' && m.laserAim) || (it.id === 'tnt' && m.dynamite >= 6);
        };
        var ownedM = checkOwned(myMiner);
        var canM = !ownedM && myMiner.score >= it.price;
        html += '<div style="background:rgba(15,23,42,0.88);border:1.5px solid ' + (canM ? 'rgba(250,204,21,0.6)' : 'rgba(148,163,184,0.22)') + ';border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:5px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<span style="font-weight:800;font-size:13px;color:#fef3c7">' + it.icon + ' ' + it.name + '</span>' +
            '<span style="font-weight:900;font-size:12px;color:#fde047">$' + it.price + '</span>' +
          '</div>' +
          '<div style="font-size:11.5px;color:#cbd5e1;flex:1">' + it.desc + '</div>' +
          '<button type="button" class="btn-sm' + (canM ? ' btn-go' : '') + '" data-gmshop1="' + it.id + '"' + (canM ? '' : ' disabled') + '>' +
          (ownedM ? '✅ Đã trang bị' : ('Mua ngay ($' + it.price + ')' + (mode === 'local' ? ' · P1' : ''))) + '</button>' +
          (mode === 'local'
            ? (function () {
                var o2 = checkOwned(p2), c2 = !o2 && p2.score >= it.price;
                return '<button type="button" class="btn-sm' + (c2 ? ' active' : '') + '" data-gmshop2="' + it.id + '"' + (c2 ? '' : ' disabled') + '>' +
                  (o2 ? '✅ P2 đã có' : ('P2 Mua $' + it.price)) + '</button>';
              })()
            : '') +
        '</div>';
      });
      html += '</div><div class="overlay-actions">' +
        (isGuest
          ? '<span style="color:#7dd3fc;font-weight:700;font-size:13px">Bạn có thể mua đồ thoải mái — Chủ phòng sẽ bấm xuống Mỏ ' + (round + 1) + '!</span>'
          : '<button type="button" class="btn-primary" id="gm-next-mine">⛏️ Xuống Mỏ ' + (round + 1) + ': ' + MINE_THEMES[round % MINE_THEMES.length].name + ' ▶</button>') +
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
      return (m.permStrength ? 1 : 0) | (m.diamondPolish ? 2 : 0) | (m.clover ? 4 : 0) | (m.rockBook ? 8 : 0) | (m.laserAim ? 16 : 0);
    }
    function applyBuffs(m, mask) {
      m.permStrength = !!(mask & 1); m.diamondPolish = !!(mask & 2);
      m.clover = !!(mask & 4); m.rockBook = !!(mask & 8); m.laserAim = !!(mask & 16);
    }

    function openBetweenRoundShop() {
      shopBonusesCache = awardGoalBonuses();
      syncHUD(true);
      inShop = true;
      DuoArena.SFX.portal();
      if (mode === 'ai') {
        if (p2.score >= 320 && !p2.permStrength) applyShopBuy(p2, 'str');
        else if (p2.score >= 340 && !p2.diamondPolish) applyShopBuy(p2, 'dia');
        else if (p2.score >= 180 && p2.dynamite < 4) applyShopBuy(p2, 'tnt');
      }
      if (isHost) {
        DuoArena.Net.send({ type: 'gm_shop_open', r: round, bn: shopBonusesCache, s1: p1.score, s2: p2.score, d1: p1.dynamite, d2: p2.dynamite, b1: packBuffs(p1), b2: packBuffs(p2), force: 1 });
      }
      renderShopOverlay();
    }

    function restartMatch(broadcast) {
      p1 = makeMiner(1, W * 0.28, '#f97316', '#fde047');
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
        var g = ROUND_GOALS[round] || 4100;
        var hitGoal = p1.score >= g || p2.score >= g;
        goalPill.style.borderColor = hitGoal ? 'rgba(34,197,94,0.85)' : '';
      }
    }

    function triggerDrop(m) {
      if (winner || roundPause > 0 || inShop) return;
      if (m.state === 'swing') {
        m.state = 'extend';
        DuoArena.SFX.shoot();
      }
    }

    function triggerDynamite(m) {
      if (winner || roundPause > 0 || inShop) return;
      if (m.state === 'retract' && m.grabbed && m.dynamite > 0) {
        m.dynamite--;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        // Authentic Gold Miner TNT sliding down the chain visually!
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
      burst(tntItem.x, tntItem.y, '#ef4444', 38, 130);
      burst(tntItem.x, tntItem.y, '#fde047', 22, 85);
      addFloat(tntItem.x, tntItem.y - 16, '💥 BOOM!', '#ef4444');
      DuoArena.SFX.explode();
      for (var i = 0; i < items.length; i++) {
        var o = items[i];
        if (!o.alive || o === tntItem) continue;
        if (Math.hypot(o.x - tntItem.x, o.y - tntItem.y) < 128) {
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
      if (m.state === 'swing') {
        m.angle += m.angDir * m.angSpd * dt;
        if (m.angle > Math.PI - 0.2) { m.angle = Math.PI - 0.2; m.angDir = -1; }
        if (m.angle < 0.2) { m.angle = 0.2; m.angDir = 1; }
      } else if (m.state === 'extend') {
        m.len += 610 * dt;
        m.crankAng += 14 * dt;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        if (hx < 18 || hx > W - 18 || hy > H - 12 || m.len >= m.maxLen) {
          m.state = 'retract';
          DuoArena.SFX.miss();
        } else {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (!it.alive || it.grabbedBy) continue;
            if (Math.hypot(hx - it.x, hy - it.y) <= it.r + 12) {
              if (it.type === 'tnt') {
                detonateTNT(it);
                m.state = 'retract';
              } else {
                it.grabbedBy = m.id;
                m.grabbed = it;
                m.state = 'retract';
                burst(it.x, it.y, it.type === 'diamond' ? '#38bdf8' : '#fde68a', 10, 26);
                if (it.type === 'diamond' || it.type === 'mole') DuoArena.SFX.gem();
                else DuoArena.SFX.hit();
              }
              break;
            }
          }
        }
      } else if (m.state === 'retract') {
        var spd = 600;
        if (m.grabbed) {
          var boost = (m.strengthTimer > 0 ? 1.85 : 1) * (m.permStrength ? 1.65 : 1);
          spd = Math.max(78, (485 / m.grabbed.weight) * boost);
          if (m.grabbed.weight >= 3.4) {
            m.sweatT += dt;
            if (m.sweatT >= 0.28) {
              m.sweatT = 0;
              particles.push({ x: m.x + (Math.random() - 0.5) * 18, y: SURFACE_Y - 72, vx: (Math.random() - 0.5) * 60, vy: -70 - Math.random() * 40, life: 0.42, max: 0.42, col: '#bae6fd', r: 3 });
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
              if (m.clover || roll < 0.48) {
                earned = (m.clover ? 550 : 350) + Math.floor(Math.random() * 440);
                addFloat(m.x, m.y + 24, '🎁 +$' + earned + '!', '#fde047');
              } else if (roll < 0.78) {
                m.strengthTimer = 16; earned = 140;
                addFloat(m.x, m.y + 24, '💪 SIÊU SỨC MẠNH!', '#34d399');
              } else {
                m.dynamite = Math.min(6, m.dynamite + 1); earned = 150;
                addFloat(m.x, m.y + 24, '🧨 +1 MÌN & +$150!', '#fb923c');
              }
            } else {
              if ((got.type === 'diamond' || got.type === 'mole') && m.diamondPolish) earned = Math.round(earned * 1.45);
              if (got.type === 'rock' && m.rockBook) earned *= 4;
              if (got.type !== 'rock' && got.type !== 'bone' && got.type !== 'skull') {
                m.streak++;
                m.haulCount++;
                var bonus = m.streak >= 3 ? Math.round(earned * 0.2) : 0;
                earned += bonus;
                m.cheerT = 0.75;
                addFloat(m.x, m.y + 24, '+$' + earned + (bonus ? ' 🔥' : ''), got.type === 'diamond' || got.type === 'mole' ? '#38bdf8' : '#fde047');
              } else {
                m.streak = 0;
                addFloat(m.x, m.y + 24, '+$' + earned, '#cbd5e1');
              }
            }
            m.score += earned;
            m.roundScore += earned;
            burst(m.x, m.y + 18, m.accent, 16, 36);
            if (got.type === 'rock' || got.type === 'bone' || got.type === 'skull') DuoArena.SFX.move();
            else DuoArena.SFX.gold();
            syncHUD(true);
          }
        }
      }
    }

    function updateAI(dt) {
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

    function finishMatch() {
      awardGoalBonuses();
      syncHUD(true);
      winner = p1.score > p2.score ? 1 : (p2.score > p1.score ? 2 : 3);
      DuoArena.SFX.win();
      var title = winner === 3 ? '🤝 HÒA NHAU!' : P.win(mode, winner, isGuest ? 2 : 1, winner === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3>' +
        '<p>Tổng tài sản sau 3 mỏ vàng: <strong>$' + p1.score + ' — $' + p2.score + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="gm-rematch">⛏️ Đào ván mới</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#gm-rematch').onclick = function () { restartMatch(true); };
    }

    function step(dt) {
      animT += dt;
      if (stageSplashT > 0) stageSplashT = Math.max(0, stageSplashT - dt);
      for (var cl = 0; cl < clouds.length; cl++) {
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
          if (m.state === 'extend') m.len += 610 * dt;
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
          if (round < TOTAL_ROUNDS) startRound(round + 1);
          else finishMatch();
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

      if (mode === 'ai') updateAI(dt);
      updateMiner(p1, dt);
      updateMiner(p2, dt);

      timeLeft -= dt;
      var anyValuable = false;
      for (var v = 0; v < items.length; v++) {
        if (items[v].alive && items[v].type !== 'rock' && items[v].type !== 'tnt' && items[v].type !== 'bone' && items[v].type !== 'skull') { anyValuable = true; break; }
      }
      if (timeLeft <= 0 || !anyValuable) {
        timeLeft = Math.max(0, timeLeft);
        if (round < TOTAL_ROUNDS) openBetweenRoundShop();
        else finishMatch();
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

    function drawItem(it) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath(); ctx.ellipse(3, it.r * 0.68, it.r * 0.92, it.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();

      if (it.type.indexOf('gold') === 0) {
        var g = ctx.createRadialGradient(-it.r * 0.35, -it.r * 0.38, 2, 0, 0, it.r * 1.18);
        g.addColorStop(0, '#fefce8'); g.addColorStop(0.32, '#facc15'); g.addColorStop(0.68, '#d97706'); g.addColorStop(1, '#713f12');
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
        if (glint > 0.05) {
          ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, glint).toFixed(2) + ')';
          var sx = -it.r * 0.24, sy = -it.r * 0.3, sz = it.r * 0.36 * glint;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + sz * 0.24, sy - sz * 0.24); ctx.lineTo(sx + sz, sy);
          ctx.lineTo(sx + sz * 0.24, sy + sz * 0.24); ctx.lineTo(sx, sy + sz);
          ctx.lineTo(sx - sz * 0.24, sy + sz * 0.24); ctx.lineTo(sx - sz, sy);
          ctx.lineTo(sx - sz * 0.24, sy - sz * 0.24); ctx.closePath(); ctx.fill();
        }
      } else if (it.type === 'diamond') {
        DuoArena.drawGlow(ctx, 0, 0, '#38bdf8', it.r * 2.1);
        var dg = ctx.createLinearGradient(-it.r, -it.r, it.r, it.r);
        dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.32, '#bae6fd'); dg.addColorStop(0.66, '#0284c7'); dg.addColorStop(1, '#082f49');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.68, -it.r * 0.86); ctx.lineTo(it.r * 0.68, -it.r * 0.86);
        ctx.lineTo(it.r * 1.18, -it.r * 0.14); ctx.lineTo(0, it.r * 1.16); ctx.lineTo(-it.r * 1.18, -it.r * 0.14);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-it.r * 1.18, -it.r * 0.14); ctx.lineTo(it.r * 1.18, -it.r * 0.14);
        ctx.moveTo(-it.r * 0.5, -it.r * 0.14); ctx.lineTo(0, it.r * 1.16);
        ctx.moveTo(it.r * 0.5, -it.r * 0.14); ctx.lineTo(0, it.r * 1.16);
        ctx.stroke();
        var dGlint = Math.max(0, Math.sin(animT * 5.2 + (it.phase || 0)) - 0.35) * 1.5;
        if (dGlint > 0.05 && DuoArena.FX) DuoArena.FX.drawSparkle(ctx, -it.r * 0.25, -it.r * 0.35, it.r * 0.52 * dGlint, '#ffffff', Math.min(1, dGlint));
      } else if (it.type === 'rock') {
        var rg = ctx.createRadialGradient(-it.r * 0.3, -it.r * 0.35, 3, 0, 0, it.r * 1.12);
        rg.addColorStop(0, '#94a3b8'); rg.addColorStop(0.5, '#475569'); rg.addColorStop(1, '#1e293b');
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
        ctx.fillStyle = 'rgba(74,222,128,0.22)';
        ctx.beginPath(); ctx.ellipse(-it.r * 0.28, -it.r * 0.32, it.r * 0.35, it.r * 0.18, -0.4, 0, Math.PI * 2); ctx.fill();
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
        var bgG = ctx.createRadialGradient(-5, -4, 2, 0, 4, it.r);
        bgG.addColorStop(0, '#f59e0b'); bgG.addColorStop(1, '#78350f');
        ctx.fillStyle = bgG;
        ctx.beginPath(); ctx.ellipse(0, 5, it.r * 0.94, it.r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(4, -3); ctx.lineTo(-4, -3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '900 17px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 6);
      } else if (it.type === 'tnt') {
        var tg = ctx.createLinearGradient(-it.r, 0, it.r, 0);
        tg.addColorStop(0, '#991b1b'); tg.addColorStop(0.5, '#ef4444'); tg.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.roundRect(-it.r * 0.85, -it.r * 0.98, it.r * 1.7, it.r * 1.96, 5); ctx.fill();
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.fillRect(-it.r * 0.85, -it.r * 0.72, it.r * 1.7, 4.5);
        ctx.fillRect(-it.r * 0.85, it.r * 0.54, it.r * 1.7, 4.5);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(-it.r * 0.85, -7.5, it.r * 1.7, 15);
        ctx.fillStyle = '#7f1d1d'; ctx.font = '900 11px JetBrains Mono, monospace';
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
      var strainShake = straining ? Math.sin(animT * 36) * 1.8 : 0;

      // Iconic sticks of Dynamite lined up beside cart!
      for (var d = 0; d < Math.min(6, m.dynamite); d++) {
        var dxT = m.x + 56 + d * 9, dyT = SURFACE_Y - 26;
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 1;
        ctx.fillRect(dxT, dyT, 6, 18); ctx.strokeRect(dxT, dyT, 6, 18);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(dxT, dyT + 7, 6, 4);
        ctx.strokeStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(dxT + 3, dyT); ctx.lineTo(dxT + 5, dyT - 4); ctx.stroke();
      }

      // Mine cart
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(m.x, SURFACE_Y - 1, 52, 8, 0, 0, Math.PI * 2); ctx.fill();
      var cartG = ctx.createLinearGradient(m.x - 48, SURFACE_Y - 52, m.x - 48, SURFACE_Y - 2);
      cartG.addColorStop(0, '#854d0e'); cartG.addColorStop(1, '#3b1604');
      ctx.fillStyle = cartG;
      ctx.beginPath(); ctx.roundRect(m.x - 48, SURFACE_Y - 52, 96, 46, 8); ctx.fill();
      ctx.strokeStyle = m.col; ctx.lineWidth = 3; ctx.stroke();

      // Gold mound growing inside the cart as player scores!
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

      // Classic Bearded Prospector Character
      var mx = m.x + strainShake, my = SURFACE_Y - 64 - (m.cheerT > 0 ? Math.abs(Math.sin(animT * 16)) * 6 : 0);
      ctx.fillStyle = m.id === 1 ? '#dc2626' : '#0284c7';
      ctx.beginPath(); ctx.roundRect(mx - 15, my + 8, 30, 14, 6); ctx.fill();
      ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx + 12, my + 12); ctx.lineTo(m.x + Math.cos(m.crankAng) * 11, m.y + Math.sin(m.crankAng) * 11); ctx.stroke();
      ctx.fillStyle = straining ? '#fca5a5' : '#fed7aa';
      ctx.beginPath(); ctx.arc(mx, my, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.arc(mx, my + 6, 11, 0.08, Math.PI - 0.08); ctx.fill();
      ctx.fillStyle = '#0f172a';
      if (straining) {
        ctx.fillRect(mx - 6, my - 3, 4.5, 1.8); ctx.fillRect(mx + 1.5, my - 3, 4.5, 1.8);
      } else {
        ctx.beginPath(); ctx.arc(mx - 4, my - 2, 1.9, 0, Math.PI * 2); ctx.arc(mx + 4, my - 2, 1.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = m.col;
      ctx.beginPath(); ctx.arc(mx, my - 5, 15, Math.PI, 0); ctx.fill();
      ctx.fillRect(mx - 17, my - 6, 34, 4);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(mx, my - 13, 4.8, 0, Math.PI * 2); ctx.fill();

      // Rotating Winch Pulley Drum
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.crankAng);
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f8fafc'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.id === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2'), m.x - 26, SURFACE_Y - 25);
      var buffs = '';
      if (m.strengthTimer > 0 || m.permStrength) buffs += '💪';
      if (m.diamondPolish) buffs += '💎';
      if (m.clover) buffs += '🍀';
      if (m.laserAim) buffs += '🎯';
      if (buffs) { ctx.font = '12px sans-serif'; ctx.fillText(buffs, m.x + 22, SURFACE_Y - 24); }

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
        ctx.strokeStyle = lockItem ? 'rgba(250,204,21,0.72)' : (m.id === 1 ? 'rgba(251,146,60,0.5)' : 'rgba(56,189,248,0.5)');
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
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.setLineDash([]);

      var openAng = m.grabbed ? 0.24 : (m.state === 'extend' ? 0.64 : 0.45);
      ctx.translate(hx, hy); ctx.rotate(m.angle - Math.PI / 2);
      ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.save(); ctx.rotate(openAng); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, 10); ctx.lineTo(-3, 19); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(-openAng); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, 10); ctx.lineTo(3, 19); ctx.stroke(); ctx.restore();
      ctx.fillStyle = m.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -2, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    function drawClassicWoodHud() {
      // Classic Gold Miner Wooden Scoreboard Bar + Live Goal Progress Bar!
      ctx.save();
      ctx.fillStyle = 'rgba(41, 17, 5, 0.88)';
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, 8, W - 28, 42, 10); ctx.fill(); ctx.stroke();

      var goal = ROUND_GOALS[round] || 4100;
      var sec = Math.ceil(Math.max(0, timeLeft));
      var leadScore = Math.max(p1.score, p2.score);
      var goalPct = Math.min(1, leadScore / Math.max(1, goal));
      ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fb923c'; ctx.fillText('P1: $' + p1.score + (p1.streak >= 2 ? ' 🔥' : ''), 28, 25);
      ctx.fillStyle = goalPct >= 1 ? '#4ade80' : '#fde047';
      ctx.fillText((goalPct >= 1 ? '✅ ĐẠT $' : '🎯 MỤC TIÊU: $') + goal, 170, 25);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fed7aa'; ctx.fillText('⛏️ MỎ ' + round + '/' + TOTAL_ROUNDS + ' · ' + MINE_THEMES[(round - 1) % MINE_THEMES.length].name.toUpperCase(), W / 2, 25);
      ctx.textAlign = 'right';
      ctx.fillStyle = sec <= 10 && Math.sin(animT * 14) > 0 ? '#ef4444' : '#4ade80';
      ctx.fillText('⏱ ' + sec + 's', W - 175, 25);
      ctx.fillStyle = '#38bdf8'; ctx.fillText((mode === 'ai' ? 'AI' : 'P2') + ': $' + p2.score + (p2.streak >= 2 ? ' 🔥' : ''), W - 28, 25);
      // Embedded Goal Progress Bar along bottom edge of wooden HUD
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath(); ctx.roundRect(24, 41, W - 48, 5, 2.5); ctx.fill();
      ctx.fillStyle = goalPct >= 1 ? '#22c55e' : '#facc15';
      ctx.beginPath(); ctx.roundRect(24, 41, Math.max(4, (W - 48) * goalPct), 5, 2.5); ctx.fill();
      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shakeMag > 0.2) ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      ctx.drawImage(bgCache, 0, 0);

      ctx.fillStyle = 'rgba(255, 237, 213, 0.22)';
      for (var cl = 0; cl < clouds.length; cl++) {
        var c = clouds[cl];
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 34 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + 18 * c.s, c.y - 5 * c.s, 22 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var i = 0; i < items.length; i++) if (items[i].alive) drawItem(items[i]);

      drawMiner(p1);
      drawMiner(p2);

      // Flying thrown Dynamite sticks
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

      // Classic Gold Miner Stage Splash Banner
      if (stageSplashT > 0 && !inShop && !winner) {
        var aSp = Math.min(1, stageSplashT * 2);
        ctx.save(); ctx.globalAlpha = aSp;
        ctx.fillStyle = 'rgba(28, 12, 4, 0.86)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 220, H / 2 - 52, 440, 104, 18); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.font = '900 26px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⛏️ MỎ ' + round + ': ' + MINE_THEMES[(round - 1) % MINE_THEMES.length].name.toUpperCase(), W / 2, H / 2 - 12);
        ctx.fillStyle = '#fed7aa'; ctx.font = '800 18px Plus Jakarta Sans, sans-serif';
        ctx.fillText('MỤC TIÊU THƯỞNG: $' + (ROUND_GOALS[round] || 4100) + ' (+$250)', W / 2, H / 2 + 24);
        ctx.restore();
      }
      ctx.restore();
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

    function sendGuestAction(act) {
      if (isGuest) {
        if (act === 'drop' && p2.state === 'swing') {
          p2.state = 'extend';
          p2.localDropLock = 0.22;
          DuoArena.SFX.click();
          DuoArena.Perf.vibrate(12);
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
        if (mode === 'local') {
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
      if (mode === 'local') {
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
              p2.angle = Math.max(0.24, Math.min(Math.PI - 0.24, msg.ang / 100));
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
            rndEl.textContent = round + '/' + TOTAL_ROUNDS;
            if (goalEl) goalEl.textContent = '$' + (ROUND_GOALS[round] || 4100);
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
          if (msg.w && !winner) finishMatch();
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
     2. ĐẶT BOM KINH ĐIỂN 2.5D DELUXE / BOMBERMAN (3 BẢN ĐỒ · ĐÁ BOM · XUYÊN GẠCH · BO3)
     ========================================================================= */
  DuoArena.createBombermanGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var COLS = 13, ROWS = 11, TILE = 52;
    var W = COLS * TILE, H = ROWS * TILE;
    var numPlayers = mode === 'online' ? 2 : (mode === 'ai' ? 4 : 2);
    var WINS_NEEDED = 2; // Best-of-3 series!

    var ARENAS = [
      { name: 'Công Viên Xanh', flA: '#2e5939', flB: '#274d31', wallTop: '#cbd5e1', wallBot: '#475569', wallSide: '#334155', brickTop: '#d97706', brickBot: '#92400e', brickSide: '#5c2408' },
      { name: 'Đấu Trường Băng', flA: '#1e3a5f', flB: '#172e4d', wallTop: '#bae6fd', wallBot: '#0284c7', wallSide: '#0c4a6e', brickTop: '#60a5fa', brickBot: '#2563eb', brickSide: '#1e3a8a' },
      { name: 'Pháo Đài Nham Thạch', flA: '#2c1f26', flB: '#23181e', wallTop: '#94a3b8', wallBot: '#334155', wallSide: '#1e293b', brickTop: '#ea580c', brickBot: '#9a3412', brickSide: '#431407' }
    ];
    var arenaIdx = 0;

    var grid = [];
    var players = [], bombs = [], flames = [], powerups = [], particles = [], rings = [];
    var wins = [0, 0, 0, 0];
    var roundWinner = -1, matchWinner = -1, roundPause = 0, roundId = 0;
    var elapsed = 0, sdStep = 0, sdTimer = 0, shakeMag = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0, x: null, y: null, rd: 0 };
    var COLORS = ['#f97316', '#38bdf8', '#a855f7', '#22c55e'];
    var SPAWNS = [[1, 1], [COLS - 2, ROWS - 2], [COLS - 2, 1], [1, ROWS - 2]];

    var floorCache = document.createElement('canvas');
    floorCache.width = W; floorCache.height = H;
    var fCtx = floorCache.getContext('2d');

    function bakeFloor() {
      var a = ARENAS[arenaIdx];
      for (var fr = 0; fr < ROWS; fr++) {
        for (var fc = 0; fc < COLS; fc++) {
          fCtx.fillStyle = (fr + fc) % 2 === 0 ? a.flA : a.flB;
          fCtx.fillRect(fc * TILE, fr * TILE, TILE, TILE);
          fCtx.strokeStyle = 'rgba(255,255,255,0.04)';
          fCtx.strokeRect(fc * TILE + 0.5, fr * TILE + 0.5, TILE - 1, TILE - 1);
        }
      }
    }
    bakeFloor();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group" id="bm-stats"></div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="bm-arena-btn">🗺️ ' + ARENAS[0].name + '</button>' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm' + (numPlayers === 2 ? ' active' : '') + '" data-bmp="2">2P</button>' +
                '<button type="button" class="btn-sm' + (numPlayers === 4 ? ' active' : '') + '" data-bmp="4">4P</button>'
              : '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' + (isHost ? 'Bạn: Cam (Góc trên trái)' : 'Bạn: Xanh (Góc dưới phải)') + '</span>') +
            '<span class="pill-stat">⏱ <strong id="bm-clock">0s</strong></span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="bm-wrap">' +
          '<canvas id="bm-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="bm-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:6px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-bmk="l">◀</button>' +
          '<button type="button" class="btn-sm" data-bmk="u">▲</button>' +
          '<button type="button" class="btn-sm" data-bmk="d">▼</button>' +
          '<button type="button" class="btn-sm" data-bmk="r">▶</button>' +
          '<button type="button" class="btn-sm btn-go" id="bm-btn-bomb">💣 Đặt Bom (Space)</button>' +
          '<span class="pill-stat" style="font-size:12px">👟 Nhặt Giày để Đá Bom · 🟣 Bom Xuyên Gạch · Chạm 2 hiệp thắng!</span>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#bm-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#bm-overlay');
    var statsEl = container.querySelector('#bm-stats');
    var clockEl = container.querySelector('#bm-clock');
    var arenaBtn = container.querySelector('#bm-arena-btn');
    var lastClockSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bm-wrap'), W, H, { hasControls: true, maxScale: 1.34 });
    }

    function cellAt(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 1;
      return grid[r * COLS + c];
    }
    function setCell(c, r, v) { grid[r * COLS + c] = v; }

    function isSpawnSafe(c, r) {
      for (var i = 0; i < 4; i++) {
        var sc = SPAWNS[i][0], sr = SPAWNS[i][1];
        if (Math.abs(c - sc) + Math.abs(r - sr) <= 1) return true;
      }
      return false;
    }

    // 0: empty, 1: solid pillar, 2: destructible crate, 3: GOLDEN loot crate (guaranteed powerup!)
    function buildMap() {
      grid = new Array(COLS * ROWS).fill(0);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var isBorder = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1;
          var isCenterBox = Math.abs(c - 6) <= 1 && Math.abs(r - 5) <= 1;
          var isPillar = r % 2 === 0 && c % 2 === 0;
          if (arenaIdx === 1 && isCenterBox) isPillar = false; // Open center showdown on Ice Arena!
          if (isBorder || isPillar) {
            setCell(c, r, 1);
          } else if (!isSpawnSafe(c, r)) {
            if (isCenterBox && arenaIdx === 2) {
              setCell(c, r, (c === 6 && r === 5) ? 3 : 2);
            } else if (Math.random() < (arenaIdx === 1 ? 0.58 : 0.68)) {
              setCell(c, r, Math.random() < 0.16 ? 3 : 2);
            }
          }
        }
      }
      // Guarantee 2 golden crates near center so players fight over awesome loot!
      if (cellAt(6, 5) !== 1) setCell(6, 5, 3);
    }

    function makePlayers() {
      players = [];
      for (var i = 0; i < numPlayers; i++) {
        var sp = SPAWNS[i];
        var isBot = (mode === 'ai' && i > 0) || (mode === 'local' && i >= 2);
        players.push({
          id: i, x: (sp[0] + 0.5) * TILE, y: (sp[1] + 0.5) * TILE,
          col: COLORS[i], alive: true, isBot: isBot,
          maxBombs: 1, range: 2, speed: 148, shield: false, canKick: false, pierce: false,
          invuln: 0, dirX: 0, dirY: 1, aiCd: 0, walkT: 0
        });
      }
    }

    function renderStats() {
      var html = '';
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        var perks = '💣' + pl.maxBombs + ' 🔥' + pl.range + (pl.canKick ? ' 👟' : '') + (pl.pierce ? ' 🟣' : '') + (pl.shield ? ' 🛡️' : '');
        html += '<span class="pill-stat" style="border-color:' + pl.col + ';opacity:' + (pl.alive ? '1' : '0.42') + '">' +
          (pl.alive ? '● ' : '☠ ') + P.name(mode, i + 1, null, numPlayers) +
          ' <strong>🏆' + (wins[i] || 0) + '</strong> (' + perks + ')</span>';
      }
      statsEl.innerHTML = html;
    }

    function startRound() {
      roundId++;
      roundWinner = -1; roundPause = 0; elapsed = 0; sdStep = 0; sdTimer = 0; shakeMag = 0;
      guestKeys = { u: 0, d: 0, l: 0, r: 0, x: null, y: null, rd: roundId };
      step.lastGSig = '';
      bombs = []; flames = []; powerups = []; particles = []; rings = [];
      bakeFloor();
      buildMap();
      makePlayers();
      overlay.classList.add('hidden');
      renderStats();
      if (isHost) sendHostState(true);
    }

    function restart(broadcast) {
      wins = [0, 0, 0, 0];
      matchWinner = -1;
      if (arenaBtn) arenaBtn.textContent = '🗺️ ' + ARENAS[arenaIdx].name;
      startRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'bm_restart', a: arenaIdx });
    }

    function placeBomb(pl) {
      if (!pl || !pl.alive || roundWinner >= 0 || matchWinner >= 0) return;
      var active = 0;
      for (var i = 0; i < bombs.length; i++) if (bombs[i].owner === pl.id) active++;
      if (active >= pl.maxBombs) return;
      var c = Math.floor(pl.x / TILE), r = Math.floor(pl.y / TILE);
      for (var j = 0; j < bombs.length; j++) if (Math.round(bombs[j].c) === c && Math.round(bombs[j].r) === r) return;
      var pass = {};
      for (var k = 0; k < players.length; k++) {
        var o = players[k];
        if (o.alive && Math.floor(o.x / TILE) === c && Math.floor(o.y / TILE) === r) pass[o.id] = true;
      }
      bombs.push({ c: c, r: r, x: (c + 0.5) * TILE, y: (r + 0.5) * TILE, vx: 0, vy: 0, owner: pl.id, range: pl.range, pierce: pl.pierce, fuse: 2.5, pass: pass });
      DuoArena.SFX.click();
    }

    function spawnPowerup(c, r, guaranteed) {
      if (!guaranteed && Math.random() >= 0.46) return;
      var roll = Math.random();
      var pType = roll < 0.24 ? 'bomb'
        : (roll < 0.48 ? 'range'
        : (roll < 0.66 ? 'speed'
        : (roll < 0.80 ? 'kick'
        : (roll < 0.91 ? 'shield' : 'pierce'))));
      powerups.push({ c: c, r: r, type: pType });
    }

    function detonateBomb(b) {
      if (!b || b._detonated) return;
      b._detonated = true;
      var idx = bombs.indexOf(b);
      if (idx !== -1) bombs.splice(idx, 1);
      var bc = Math.floor(b.x / TILE), br = Math.floor(b.y / TILE);
      shakeMag = Math.max(shakeMag, 8);
      rings.push({ x: (bc + 0.5) * TILE, y: (br + 0.5) * TILE, r: 8, maxR: TILE * 1.6, col: b.pierce ? '#c084fc' : '#fb923c', life: 0.3, max: 0.3 });
      DuoArena.SFX.explode();
      var dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
      flames.push({ c: bc, r: br, life: 0.46, max: 0.46, pierce: !!b.pierce });
      var chained = [];
      for (var d = 1; d < dirs.length; d++) {
        for (var stp = 1; stp <= b.range; stp++) {
          var nc = bc + dirs[d][0] * stp;
          var nr = br + dirs[d][1] * stp;
          var cell = cellAt(nc, nr);
          if (cell === 1) break;
          flames.push({ c: nc, r: nr, life: 0.46, max: 0.46, pierce: !!b.pierce });
          for (var j = 0; j < bombs.length; j++) {
            if (!bombs[j]._detonated && Math.floor(bombs[j].x / TILE) === nc && Math.floor(bombs[j].y / TILE) === nr) {
              chained.push(bombs[j]);
            }
          }
          if (cell === 2 || cell === 3) {
            setCell(nc, nr, 0);
            spawnPowerup(nc, nr, cell === 3);
            for (var p = 0; p < 10; p++) {
              particles.push({
                x: (nc + 0.5) * TILE, y: (nr + 0.5) * TILE,
                vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220,
                life: 0.44, max: 0.44, col: cell === 3 ? '#fde047' : (p % 2 ? '#d97706' : '#fb923c'), sz: 4 + Math.random() * 4
              });
            }
            if (!b.pierce) break;
          }
        }
      }
      for (var ch = 0; ch < chained.length; ch++) detonateBomb(chained[ch]);
    }

    function buildDangerMap() {
      var d = new Uint8Array(COLS * ROWS);
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (var i = 0; i < flames.length; i++) d[flames[i].r * COLS + flames[i].c] = 2;
      for (var j = 0; j < bombs.length; j++) {
        var b = bombs[j];
        var bc = Math.floor(b.x / TILE), br = Math.floor(b.y / TILE);
        var urg = b.fuse < 0.8 ? 2 : 1;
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
      // Propagate urgent chain-reaction danger through bombs caught inside an imminent blast!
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

    function canStand(c, r, plId) {
      if (cellAt(c, r) !== 0) return false;
      var bm = bombAtCell(c, r);
      if (bm && !bm.pass[plId]) return false;
      return true;
    }

    function movePlayer(pl, dx, dy, dt) {
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      pl.dirX = dx; pl.dirY = dy;
      pl.walkT += dt * 12;
      var rad = 16;
      var nx = pl.x + dx * pl.speed * dt;
      var ny = pl.y + dy * pl.speed * dt;

      // Kick Bomb mechanic when player has 👟 Kick shoes!
      if (pl.canKick && !isGuest) {
        var kc = Math.floor((pl.x + dx * (rad + 8)) / TILE);
        var kr = Math.floor((pl.y + dy * (rad + 8)) / TILE);
        var kb = bombAtCell(kc, kr);
        if (kb && !kb.pass[pl.id] && kb.vx === 0 && kb.vy === 0) {
          var sdx = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
          var sdy = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0;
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
      else if (Math.abs(dx) > 0.5) {
        var cy = (Math.floor(pl.y / TILE) + 0.5) * TILE;
        if (Math.abs(pl.y - cy) < 22) pl.y += Math.sign(cy - pl.y) * Math.min(Math.abs(cy - pl.y), pl.speed * dt * 1.15);
      }
      if (!blocked(pl.x, ny)) pl.y = ny;
      else if (Math.abs(dy) > 0.5) {
        var cx = (Math.floor(pl.x / TILE) + 0.5) * TILE;
        if (Math.abs(pl.x - cx) < 22) pl.x += Math.sign(cx - pl.x) * Math.min(Math.abs(cx - pl.x), pl.speed * dt * 1.15);
      }

      var pc = Math.floor(pl.x / TILE), pr = Math.floor(pl.y / TILE);
      for (var b = 0; b < bombs.length; b++) {
        if (bombs[b].pass[pl.id] && (Math.floor(bombs[b].x / TILE) !== pc || Math.floor(bombs[b].y / TILE) !== pr)) {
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

      while (q.length > 0) {
        var cur = q.shift();
        if (cur.dist > 8) break;
        if (inDanger && danger[cur.r * COLS + cur.c] === 0) { chosen = cur.first; break; }
        if (!inDanger && cur.dist > 0) {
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

      if (chosen) {
        var tx = (pc + chosen[0] + 0.5) * TILE, ty = (pr + chosen[1] + 0.5) * TILE;
        movePlayer(pl, tx - pl.x, ty - pl.y, dt);
      } else if (!inDanger) {
        pl.aiCd -= dt;
        var nearTarget = false;
        for (var d = 0; d < 4; d++) {
          var cv = cellAt(pc + dirs[d][0], pr + dirs[d][1]);
          if (cv === 2 || cv === 3) nearTarget = true;
        }
        for (var e = 0; e < players.length; e++) {
          var op = players[e];
          if (op !== pl && op.alive && Math.hypot(op.x - pl.x, op.y - pl.y) < TILE * 2.8) nearTarget = true;
        }
        // Verify via mini-BFS that a genuinely SAFE tile outside the new bomb's blast cross is reachable!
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
          pl.aiCd = 1.65;
        } else {
          // Move safely toward nearest enemy or crate without walking into danger!
          var bestD = null, bestSc = 9999;
          for (var md = 0; md < 4; md++) {
            var mc = pc + dirs[md][0], mr = pr + dirs[md][1];
            if (!canStand(mc, mr, pl.id) || danger[mr * COLS + mc] > 0) continue;
            var distCenter = Math.hypot((mc + 0.5) * TILE - W / 2, (mr + 0.5) * TILE - H / 2);
            if (distCenter < bestSc) { bestSc = distCenter; bestD = dirs[md]; }
          }
          if (bestD) movePlayer(pl, (pc + bestD[0] + 0.5) * TILE - pl.x, (pr + bestD[1] + 0.5) * TILE - pl.y, dt);
        }
      }
    }

    function showMatchWinner(w) {
      matchWinner = w;
      DuoArena.SFX.win();
      var title = w === 99 ? '💥 HÒA TRẬN!' : ('🏆 ' + P.name(mode, w + 1, null, numPlayers) + ' VÔ ĐỊCH!');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3>' +
        '<p>Giành chiến thắng chung cuộc chạm <strong>' + WINS_NEEDED + ' hiệp</strong>!</p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="bm-rematch">💣 Đấu trận mới</button></div></div>';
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
        type: 'bm_st', rd: roundId, rw: roundWinner, e: Math.round(elapsed), w: matchWinner, ws: wins,
        force: force ? 1 : 0,
        pl: players.map(function (x) {
          return [Math.round(x.x), Math.round(x.y), x.alive ? 1 : 0, x.maxBombs, x.range, x.shield ? 1 : 0, x.canKick ? 1 : 0, x.pierce ? 1 : 0, Math.round(x.speed), x.invuln > 0 ? 1 : 0];
        }),
        bm: bombs.map(function (x) {
          var pm = 0;
          for (var pk = 0; pk < players.length; pk++) if (x.pass[players[pk].id]) pm |= (1 << pk);
          return [Math.round(x.x), Math.round(x.y), Math.round(x.fuse * 10), x.pierce ? 1 : 0, pm];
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
        particles[p].x += particles[p].vx * dt; particles[p].y += particles[p].vy * dt; particles[p].life -= dt;
        if (particles[p].life <= 0) particles.splice(p, 1);
      }
      for (var rg = rings.length - 1; rg >= 0; rg--) {
        rings[rg].life -= dt;
        if (rings[rg].life <= 0) rings.splice(rg, 1);
      }
      if (matchWinner >= 0) return;

      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('bm_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        if (players[1] && players[1].alive) {
          movePlayer(players[1], gr - gl, gd - gu, dt);
          if (typeof players[1].tx === 'number' && Math.hypot(players[1].tx - players[1].x, players[1].ty - players[1].y) > 190) {
            players[1].x = players[1].tx; players[1].y = players[1].ty;
          }
        }
        var bSig = roundId + '_' + gu + '' + gd + '' + gl + '' + gr;
        step.sendPose({
          rd: roundId, u: gu, d: gd, l: gl, r: gr,
          x: players[1] ? Math.round(players[1].x) : 0,
          y: players[1] ? Math.round(players[1].y) : 0
        }, bSig, players[1] ? players[1].x : 0, players[1] ? players[1].y : 0);
        for (var gi = 0; gi < players.length; gi++) {
          if (gi === 1) continue;
          var gp = players[gi];
          if (gp && typeof gp.tx === 'number') {
            var ox = gp.x, oy = gp.y;
            gp.x = DuoArena.smooth(gp.x, gp.tx, dt, 24);
            gp.y = DuoArena.smooth(gp.y, gp.ty, dt, 24);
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

      // Clockwise spiral Sudden Death after 80s!
      if (elapsed > 80) {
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
      } else if (isHost && players[1] && players[1].alive) {
        movePlayer(players[1], guestKeys.r - guestKeys.l, guestKeys.d - guestKeys.u, dt);
        if (guestKeys.rd === roundId && typeof guestKeys.x === 'number' && players[1].alive) {
          var gx = guestKeys.x, gy = guestKeys.y, grd = 15;
          var okBox = canStand(Math.floor((gx - grd) / TILE), Math.floor((gy - grd) / TILE), players[1].id)
            && canStand(Math.floor((gx + grd) / TILE), Math.floor((gy - grd) / TILE), players[1].id)
            && canStand(Math.floor((gx - grd) / TILE), Math.floor((gy + grd) / TILE), players[1].id)
            && canStand(Math.floor((gx + grd) / TILE), Math.floor((gy + grd) / TILE), players[1].id);
          if (okBox) DuoArena.applyClientPos(players[1], gx, gy, dt, 150);
        }
      }

      var danger = buildDangerMap();
      for (var bi = 0; bi < players.length; bi++) {
        if (players[bi].alive && players[bi].isBot) updateBot(players[bi], danger, dt);
      }

      // Update sliding kicked bombs & fuses safely (handles chain-detonation splice!)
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
          } else {
            bm.x = nbx; bm.y = nby;
            bm.c = Math.floor(bm.x / TILE); bm.r = Math.floor(bm.y / TILE);
          }
        }
        bm.fuse -= dt;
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
            var txt = tp === 'bomb' ? '+1 💣' : (tp === 'range' ? '+1 🔥' : (tp === 'speed' ? '+⚡ TỐC ĐỘ' : (tp === 'kick' ? '👟 ĐÁ BOM!' : (tp === 'pierce' ? '🟣 XUYÊN GẠCH!' : '🛡️ KHIÊN'))));
            if (tp === 'bomb') pl.maxBombs = Math.min(6, pl.maxBombs + 1);
            else if (tp === 'range') pl.range = Math.min(7, pl.range + 1);
            else if (tp === 'speed') pl.speed = Math.min(250, pl.speed + 22);
            else if (tp === 'kick') pl.canKick = true;
            else if (tp === 'pierce') pl.pierce = true;
            else if (tp === 'shield') pl.shield = true;
            particles.push({ x: pl.x, y: pl.y - 18, vx: 0, vy: -38, life: 1.0, max: 1.0, col: '#fde047', text: txt });
            powerups.splice(u, 1);
            DuoArena.SFX.gem();
            changedStats = true;
          }
        }
        if (pl.invuln <= 0) {
          for (var fl = 0; fl < flames.length; fl++) {
            if (flames[fl].c === pc && flames[fl].r === pr) {
              if (pl.shield) {
                pl.shield = false; pl.invuln = 1.3; DuoArena.SFX.bounce(); changedStats = true;
              } else {
                pl.alive = false; DuoArena.SFX.die(); changedStats = true;
              }
              break;
            }
          }
        }
      }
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
      if (shakeMag > 0.2) ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);

      ctx.drawImage(floorCache, 0, 0);

      // 2.5D Extruded Tiles with Arena Palettes & Golden Loot Crates
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = r * TILE;
          var cell = cellAt(c, r);
          if (cell === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.fillRect(x + 4, y + 7, TILE - 2, TILE - 2);
            ctx.fillStyle = a.wallSide;
            ctx.beginPath(); ctx.roundRect(x + 1, y + 1, TILE - 2, TILE - 2, 6); ctx.fill();
            var sg = ctx.createLinearGradient(x, y, x, y + TILE - 8);
            sg.addColorStop(0, a.wallTop); sg.addColorStop(1, a.wallBot);
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.roundRect(x + 2, y + 1, TILE - 4, TILE - 9, 5); ctx.fill();
            ctx.fillStyle = 'rgba(15,23,42,0.55)';
            ctx.fillRect(x + 6, y + 5, 3, 3); ctx.fillRect(x + TILE - 9, y + 5, 3, 3);
            ctx.fillRect(x + 6, y + TILE - 13, 3, 3); ctx.fillRect(x + TILE - 9, y + TILE - 13, 3, 3);
          } else if (cell === 2 || cell === 3) {
            var isGold = cell === 3;
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.fillRect(x + 5, y + 7, TILE - 4, TILE - 4);
            ctx.fillStyle = isGold ? '#713f12' : a.brickSide;
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 5); ctx.fill();
            var brG = ctx.createLinearGradient(x, y, x, y + TILE - 8);
            brG.addColorStop(0, isGold ? '#fde047' : a.brickTop);
            brG.addColorStop(1, isGold ? '#ca8a04' : a.brickBot);
            ctx.fillStyle = brG;
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 10, 4); ctx.fill();
            // Wooden crate cross-planks / gold star
            ctx.strokeStyle = isGold ? '#854d0e' : 'rgba(30,10,5,0.45)'; ctx.lineWidth = 2;
            ctx.strokeRect(x + 5, y + 5, TILE - 10, TILE - 16);
            if (isGold) {
              ctx.fillStyle = '#fffbeb'; ctx.font = '800 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('★', x + TILE / 2, y + TILE / 2 - 3);
            } else {
              ctx.beginPath();
              ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + TILE - 6, y + TILE - 12);
              ctx.moveTo(x + TILE - 6, y + 6); ctx.lineTo(x + 6, y + TILE - 12);
              ctx.stroke();
            }
          }
        }
      }

      // Floating glowing powerups (6 types!)
      var puIcon = { bomb: '💣', range: '🔥', speed: '⚡', shield: '🛡️', kick: '👟', pierce: '🟣' };
      var puCol = { bomb: '#f97316', range: '#ef4444', speed: '#eab308', shield: '#38bdf8', kick: '#22c55e', pierce: '#a855f7' };
      var bobPu = Math.sin(now * 0.007) * 3;
      for (var u = 0; u < powerups.length; u++) {
        var pu = powerups[u];
        var px = (pu.c + 0.5) * TILE, py = (pu.r + 0.5) * TILE + bobPu;
        ctx.save();
        DuoArena.drawGlow(ctx, px, py, puCol[pu.type] || '#fff', 24);
        ctx.fillStyle = puCol[pu.type] || '#fff';
        ctx.beginPath(); ctx.roundRect(px - 16, py - 16, 32, 32, 9); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(puIcon[pu.type] || '★', px, py + 1);
        ctx.restore();
      }

      // Floor blast-zone telegraph when a bomb is about to explode (fuse < 0.75s)!
      for (var bd = 0; bd < bombs.length; bd++) {
        var bdm = bombs[bd];
        if (bdm.fuse < 0.75) {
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

      // Glossy 3D Bombs (supports sliding x/y and Pierce purple tint!)
      for (var b = 0; b < bombs.length; b++) {
        var bm = bombs[b];
        var spdP = bm.fuse < 0.7 ? 0.032 : 0.014;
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
        var bg = ctx.createRadialGradient(-5, -5, 2, 0, 2, 17);
        bg.addColorStop(0, bm.pierce ? '#c084fc' : '#64748b');
        bg.addColorStop(0.55, bm.pierce ? '#581c87' : '#0f172a');
        bg.addColorStop(1, '#020617');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 2, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = bm.fuse < 0.7 ? '#ef4444' : (bm.pierce ? '#e9d5ff' : '#94a3b8'); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(2, -13); ctx.quadraticCurveTo(9, -20, 12, -14); ctx.stroke();
        ctx.fillStyle = Math.sin(now * 0.04) > 0 ? '#fef08a' : '#f97316';
        ctx.beginPath(); ctx.arc(12, -14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shockwave rings
      for (var rI = 0; rI < rings.length; rI++) {
        var rg = rings[rI];
        var frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.75;
        ctx.strokeStyle = rg.col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Connected 3-layer classic Bomberman cross-blast plasma beams!
      var flameMap = {};
      for (var fm = 0; fm < flames.length; fm++) flameMap[flames[fm].c + ',' + flames[fm].r] = flames[fm];
      for (var f = 0; f < flames.length; f++) {
        var fl = flames[f];
        var fx = fl.c * TILE, fy = fl.r * TILE;
        var alpha = Math.min(1, (fl.life / (fl.max || 0.46)) * 1.45);
        var hasL = !!flameMap[(fl.c - 1) + ',' + fl.r], hasR = !!flameMap[(fl.c + 1) + ',' + fl.r];
        var hasU = !!flameMap[fl.c + ',' + (fl.r - 1)], hasD = !!flameMap[fl.c + ',' + (fl.r + 1)];
        var padL = hasL ? -4 : 3, padR = hasR ? -4 : 3, padU = hasU ? -4 : 3, padD = hasD ? -4 : 3;
        ctx.save(); ctx.globalAlpha = alpha;
        DuoArena.drawGlow(ctx, fx + TILE / 2, fy + TILE / 2, fl.pierce ? '#a855f7' : '#f97316', TILE * 0.74);
        ctx.fillStyle = fl.pierce ? '#9333ea' : '#ea580c';
        ctx.beginPath(); ctx.roundRect(fx + padL, fy + padU, TILE - padL - padR, TILE - padU - padD, 11); ctx.fill();
        ctx.fillStyle = fl.pierce ? '#e9d5ff' : '#facc15';
        ctx.beginPath(); ctx.roundRect(fx + padL + 6, fy + padU + 6, Math.max(8, TILE - padL - padR - 12), Math.max(8, TILE - padU - padD - 12), 8); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(fx + padL + 13, fy + padU + 13, Math.max(6, TILE - padL - padR - 26), Math.max(6, TILE - padU - padD - 26), 5); ctx.fill();
        ctx.restore();
      }

      // 2.5D Bomberman Characters with directional eyes & boots!
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        if (!pl.alive) continue;
        if (pl.invuln > 0 && Math.floor(now / 80) % 2 === 0) continue;
        var stepBob = Math.sin(pl.walkT || 0) * 2.5;
        ctx.save();
        ctx.translate(pl.x, pl.y);
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath(); ctx.ellipse(0, 15, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
        // Cute animated boots
        ctx.fillStyle = pl.canKick ? '#22c55e' : '#1e293b';
        ctx.beginPath();
        ctx.ellipse(-6, 13 + stepBob * 0.6, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(6, 13 - stepBob * 0.6, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(0, -Math.abs(stepBob));
        if (pl.shield) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -23); ctx.stroke();
        ctx.fillStyle = pl.col; ctx.beginPath(); ctx.arc(0, -24, 4.5, 0, Math.PI * 2); ctx.fill();
        var hg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18);
        hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.35, pl.col); hg.addColorStop(1, '#0f172a');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();
        var ex = (pl.dirX || 0) * 2.5, ey = (pl.dirY || 0) * 1.8;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-10 + ex * 0.6, -6 + ey * 0.6, 20, 11, 5); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(-4 + ex, -0.5 + ey, 2.4, 3.6, 0, 0, Math.PI * 2);
        ctx.ellipse(4 + ex, -0.5 + ey, 2.4, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Crisp P1/P2/BOT overhead tag so players never lose track in 4P chaos!
        var pTag = (mode === 'online')
          ? ((i === (isGuest ? 1 : 0)) ? 'BẠN' : 'ĐỐI THỦ')
          : (pl.isBot ? ('BOT ' + i) : ('P' + (i + 1)));
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.beginPath(); ctx.roundRect(pl.x - 18, pl.y - 40, 36, 13, 6); ctx.fill();
        ctx.fillStyle = pl.col; ctx.font = '800 9px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pTag, pl.x, pl.y - 33.5);
        ctx.restore();
      }

      if (elapsed > 77 && elapsed < 84) {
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
          if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
            DuoArena.Perf.vibrate(12);
            DuoArena.Net.send({ type: 'bm_bomb', rd: roundId, x: players[1] ? Math.round(players[1].x) : null, y: players[1] ? Math.round(players[1].y) : null });
          }
          return;
        }
        if (code === 'Space' || code === 'KeyE') placeBomb(players[0]);
        else if (mode === 'local' && (code === 'Enter' || code === 'Slash')) placeBomb(players[1]);
      }
    });

    var bmTouchCleanups = [];
    container.querySelectorAll('[data-bmk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.bmk];
      bmTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });
    var bombBtn = container.querySelector('#bm-btn-bomb');
    if (bombBtn) bombBtn.onclick = function () { bombBtn.blur(); if (isGuest) { DuoArena.Perf.vibrate(12); DuoArena.Net.send({ type: 'bm_bomb', x: players[1] ? Math.round(players[1].x) : null, y: players[1] ? Math.round(players[1].y) : null }); } else placeBomb(players[0]); };

    if (arenaBtn) {
      arenaBtn.onclick = function () {
        arenaBtn.blur();
        if (isGuest) { DuoArena.toast('Chủ phòng là người đổi đấu trường.'); return; }
        arenaIdx = (arenaIdx + 1) % ARENAS.length;
        DuoArena.SFX.click();
        restart(true);
      };
    }

    container.querySelectorAll('[data-bmp]').forEach(function (b) {
      b.onclick = function () {
        b.blur(); numPlayers = Number(b.dataset.bmp);
        container.querySelectorAll('[data-bmp]').forEach(function (x) { x.classList.toggle('active', x === b); });
        restart(false);
      };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'bm_in') { guestKeys = msg; }
        else if (isHost && msg.type === 'bm_bomb') {
          if (typeof msg.rd === 'number' && msg.rd !== roundId) return;
          if (typeof msg.x === 'number' && players[1] && players[1].alive && Math.hypot(msg.x - players[1].x, msg.y - players[1].y) < 120 && canStand(Math.floor(msg.x / TILE), Math.floor(msg.y / TILE), players[1].id)) { players[1].x = msg.x; players[1].y = msg.y; }
          placeBomb(players[1]);
        }
        else if (msg.type === 'bm_restart') { if (typeof msg.a === 'number') arenaIdx = msg.a % ARENAS.length; restart(false); }
        else if (isGuest && msg.type === 'bm_st') {
          var newRound = typeof msg.rd === 'number' && msg.rd !== roundId;
          if (newRound) {
            roundId = msg.rd;
            roundWinner = -1;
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
                      vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200,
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
              var na = !!d[2], ns = !!d[5], nk = !!d[6], np = !!d[7];
              var nSpd = d[8] || pl.speed || 148;
              var nInv = d[9] ? 0.5 : 0;
              if (pl.alive && !na) DuoArena.SFX.die();
              if (!newRound && i === 1 && (d[3] > pl.maxBombs || d[4] > pl.range || nSpd > pl.speed || (!pl.shield && ns) || (!pl.canKick && nk) || (!pl.pierce && np))) {
                DuoArena.SFX.gem();
                particles.push({ x: pl.x, y: pl.y - 20, vx: 0, vy: -36, life: 0.9, max: 0.9, col: '#fde047', text: '+NÂNG CẤP!' });
              }
              if (pl.alive !== na || pl.maxBombs !== d[3] || pl.range !== d[4] || pl.shield !== ns || pl.canKick !== nk || pl.pierce !== np) statsChanged = true;
              pl.alive = na; pl.maxBombs = d[3]; pl.range = d[4]; pl.shield = ns; pl.canKick = nk; pl.pierce = np;
              pl.speed = nSpd; pl.invuln = nInv;
            }
          }
          var p1c = players[1] ? Math.floor(players[1].x / TILE) : -1;
          var p1r = players[1] ? Math.floor(players[1].y / TILE) : -1;
          bombs = (msg.bm || []).map(function (a) {
            var bc = Math.floor(a[0] / TILE), br = Math.floor(a[1] / TILE);
            var pass = {};
            var pm = a[4] || 0;
            for (var pk = 0; pk < players.length; pk++) if (pm & (1 << pk)) pass[players[pk].id] = true;
            // Always allow Guest to walk off a bomb they are currently overlapping!
            if (players[1] && bc === p1c && br === p1r) pass[players[1].id] = true;
            return { x: a[0], y: a[1], c: bc, r: br, fuse: a[2] / 10, pierce: !!a[3], pass: pass };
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
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        bmTouchCleanups.forEach(function (fn) { fn(); });
        bmKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     3. THOÁT KHỎI BÀ NGOẠI 3D / GRANNY TEXTURED 3D RAYCASTING + 2.5D (5 NGÀY)
     ========================================================================= */
  DuoArena.createGrannyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 960, H = 600;
    var MAX_DAYS = 5;
    var day = 1, outcome = 0;
    var view3D = mode !== 'local';
    var daySplashTimer = 1.8, jumpscareT = 0, swingT = 0, animT = 0, heartCd = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0, s: 0, v3: 0, ang: null };

    // Grid-based Victorian House (24 x 15 cells, each cell = 40px -> exact 960x600 world!)
    // 0: floor, 1: Victorian damask wallpaper wall, 2: Walnut paneled wall, 3: Front Exit Door
    var GW = 24, GH = 15, CELL = 40;
    var MAP = [
      '111111111113311111111111',
      '100000020000000200000001',
      '100000020000000200000001',
      '100000020000000200000001',
      '100000000000000000000001',
      '100000000000000000000001',
      '100000020022200200000001',
      '122200220022200220022221',
      '100000020000000200000001',
      '100000020000000200000001',
      '100000000000000000000001',
      '100000000000000000000001',
      '100000020000000200000001',
      '100000020000000200000001',
      '111111111111111111111111'
    ];

    // Pre-baked 64x64 procedural 3D wall textures for crisp 60fps textured raycasting!
    function makeTex(fn) {
      var c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      fn(c.getContext('2d'));
      return c;
    }
    var TEX_WALLPAPER = makeTex(function (g) {
      g.fillStyle = '#5c5340'; g.fillRect(0, 0, 64, 64);
      // Striped Victorian damask wallpaper
      for (var x = 0; x < 64; x += 8) {
        g.fillStyle = (x % 16 === 0) ? '#6b6049' : '#4f4736';
        g.fillRect(x, 0, 8, 44);
      }
      // Subtle diamond damask motif
      g.fillStyle = 'rgba(30,24,14,0.22)';
      for (var y = 6; y < 40; y += 12) {
        for (var x2 = 4; x2 < 64; x2 += 16) {
          g.beginPath(); g.moveTo(x2, y - 3); g.lineTo(x2 + 3, y); g.lineTo(x2, y + 3); g.lineTo(x2 - 3, y); g.closePath(); g.fill();
        }
      }
      // Grime & water stains near top
      var stain = g.createLinearGradient(0, 0, 0, 14);
      stain.addColorStop(0, 'rgba(15,12,8,0.55)'); stain.addColorStop(1, 'rgba(15,12,8,0)');
      g.fillStyle = stain; g.fillRect(0, 0, 64, 14);
      // Crown & chair rail molding
      g.fillStyle = '#332215'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 44, 64, 3);
      // Wainscoting dark wood lower wall
      g.fillStyle = '#3b2618'; g.fillRect(0, 47, 64, 17);
      g.strokeStyle = '#24160d'; g.lineWidth = 2;
      g.strokeRect(4, 50, 24, 11); g.strokeRect(36, 50, 24, 11);
    });
    var TEX_WOOD = makeTex(function (g) {
      g.fillStyle = '#523420'; g.fillRect(0, 0, 64, 64);
      for (var x = 0; x < 64; x += 8) {
        g.fillStyle = (x % 16 === 0) ? '#5e3c25' : '#472c1a';
        g.fillRect(x, 0, 8, 64);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 1, 64);
      }
      g.strokeStyle = '#2b180c'; g.lineWidth = 2;
      g.strokeRect(4, 6, 56, 24); g.strokeRect(4, 34, 56, 24);
      g.fillStyle = '#24140a'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 60, 64, 4);
    });
    var TEX_DOOR = makeTex(function (g) {
      g.fillStyle = '#6b2714'; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = '#3a1208'; g.lineWidth = 3;
      g.strokeRect(2, 2, 60, 60);
      g.fillStyle = '#571e0f'; g.fillRect(8, 8, 20, 22); g.fillRect(36, 8, 20, 22);
      g.fillRect(8, 36, 20, 22); g.fillRect(36, 36, 20, 22);
      // Brass door handle
      g.fillStyle = '#facc15'; g.beginPath(); g.arc(52, 34, 3.5, 0, Math.PI * 2); g.fill();
    });

    function mapAt(gx, gy) {
      if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return 1;
      return Number(MAP[gy][gx]);
    }

    function collidesWall(x, y, r) {
      var pts = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
      for (var i = 0; i < 4; i++) {
        var gx = Math.floor(pts[i][0] / CELL), gy = Math.floor(pts[i][1] / CELL);
        if (mapAt(gx, gy) !== 0) return true;
      }
      return false;
    }

    function bfsNextStep(sx, sy, tx, ty) {
      var sgx = Math.max(1, Math.min(GW - 2, Math.floor(sx / CELL)));
      var sgy = Math.max(1, Math.min(GH - 2, Math.floor(sy / CELL)));
      var tgx = Math.max(1, Math.min(GW - 2, Math.floor(tx / CELL)));
      var tgy = Math.max(1, Math.min(GH - 2, Math.floor(ty / CELL)));
      if (sgx === tgx && sgy === tgy) return { x: tx, y: ty };
      var q = [{ x: sgx, y: sgy, first: null }];
      var vis = new Uint8Array(GW * GH);
      vis[sgy * GW + sgx] = 1;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      while (q.length > 0) {
        var cur = q.shift();
        for (var i = 0; i < 4; i++) {
          var nx = cur.x + dirs[i][0], ny = cur.y + dirs[i][1];
          if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
          var idx = ny * GW + nx;
          if (vis[idx] || mapAt(nx, ny) !== 0) continue;
          vis[idx] = 1;
          var firstStep = cur.first || { x: (nx + 0.5) * CELL, y: (ny + 0.5) * CELL };
          if (nx === tgx && ny === tgy) return firstStep;
          q.push({ x: nx, y: ny, first: firstStep });
        }
      }
      return { x: tx, y: ty };
    }

    function hasFineLOS(x1, y1, x2, y2) {
      var dist = Math.hypot(x2 - x1, y2 - y1);
      var steps = Math.max(4, Math.ceil(dist / 12));
      for (var s = 1; s < steps; s++) {
        var t = s / steps;
        var px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
        if (mapAt(Math.floor(px / CELL), Math.floor(py / CELL)) !== 0) return false;
      }
      return true;
    }

    var HIDERS = [
      { x: 64, y: 64, w: 42, h: 36, label: 'Tủ đồ' },
      { x: 854, y: 64, w: 42, h: 36, label: 'Giường' },
      { x: 64, y: 500, w: 42, h: 36, label: 'Tủ bếp' },
      { x: 854, y: 500, w: 42, h: 36, label: 'Tủ kho' }
    ];

    var CREAKS = [
      { x: 220, y: 180, r: 24 }, { x: 480, y: 140, r: 26 },
      { x: 480, y: 440, r: 26 }, { x: 740, y: 200, r: 24 }
    ];

    var DOOR = { x: 440, y: 0, w: 80, h: 40 };
    var doorLocks = { plank: true, wire: true, padlock: true, master: true };

    var ITEM_DEFS = [
      { id: 'hammer', name: 'Búa', icon: '🔨', lock: 'plank', col: '#f59e0b', msg: 'Đã cạy ván gỗ khỏi cửa chính!' },
      { id: 'pliers', name: 'Kìm', icon: '✂️', lock: 'wire', col: '#ef4444', msg: 'Đã cắt dây chuông báo động!' },
      { id: 'padkey', name: 'Chìa Ổ Khóa', icon: '🗝️', lock: 'padlock', col: '#38bdf8', msg: 'Đã mở ổ khóa sắt!' },
      { id: 'master', name: 'Chìa Chính', icon: '🔑', lock: 'master', col: '#facc15', msg: 'Đã mở khóa chính — THOÁT RA NGOÀI!' },
      { id: 'crossbow', name: 'Nỏ Thuốc Mê', icon: '🏹', lock: null, col: '#22c55e', msg: 'Bắn gây mê Bà Ngoại 15 giây!' }
    ];

    var items = [], noises = [], traps = [], floats = [];
    var dustMotes = [];
    for (var dm = 0; dm < 24; dm++) {
      dustMotes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2, vx: (Math.random() - 0.5) * 14, vy: -4 - Math.random() * 10 });
    }
    var p1, p2, granny;
    var WAYPOINTS = [
      { x: 160, y: 140 }, { x: 480, y: 140 }, { x: 780, y: 140 },
      { x: 160, y: 440 }, { x: 480, y: 440 }, { x: 780, y: 440 }
    ];

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(168,85,247,0.65)">📅 Ngày <strong id="gr-day">1/5</strong></span>' +
            '<span class="pill-stat" id="gr-locks">Cửa: 🪵 ⚡ 🔒 🔑</span>' +
            '<span class="pill-stat" id="gr-inv">Túi: Trống</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm active" id="gr-view-btn">' + (view3D ? '🎥 3D Góc nhìn 1 (V)' : '🗺️ 2.5D Toàn cảnh (V)') + '</button>' +
            '<span class="status-banner" id="gr-hint">W/S tiến lùi · A/D xoay · Q/E né · Space/E tương tác/bắn nỏ · Shift ngồi êm</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="gr-wrap">' +
          '<canvas id="gr-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="gr-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:6px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-grk="l">◀</button>' +
          '<button type="button" class="btn-sm" data-grk="u">▲</button>' +
          '<button type="button" class="btn-sm" data-grk="d">▼</button>' +
          '<button type="button" class="btn-sm" data-grk="r">▶</button>' +
          '<button type="button" class="btn-sm btn-go" id="gr-btn-act">✋ Nhặt / Bắn / Mở (E)</button>' +
          '<button type="button" class="btn-sm" id="gr-btn-lure">🔔 Đánh lạc hướng (F)</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#gr-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#gr-overlay');
    var dayEl = container.querySelector('#gr-day');
    var locksEl = container.querySelector('#gr-locks');
    var invEl = container.querySelector('#gr-inv');
    var viewBtn = container.querySelector('#gr-view-btn');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#gr-wrap'), W, H, { hasControls: true, maxScale: 1.35, is3D: true });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.6, max: 1.6 });
    }

    function emitNoise(x, y, radius) {
      noises.push({ x: x, y: y, r: 8, maxR: radius, life: 0.9, max: 0.9 });
      if (granny.stunTimer <= 0 && Math.hypot(granny.x - x, granny.y - y) < radius * 2.2) {
        granny.targetX = x; granny.targetY = y; granny.state = 'investigate'; granny.alertTimer = 5.0;
      }
    }

    function moveEntity(ent, dx, dy, spd, dt, keepAngle) {
      if (!dx && !dy) return false;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      if (!keepAngle) ent.ang = Math.atan2(dy, dx);
      var nx = ent.x + dx * spd * dt;
      var ny = ent.y + dy * spd * dt;
      var moved = false;
      if (!collidesWall(nx, ent.y, ent.r)) { ent.x = nx; moved = true; }
      if (!collidesWall(ent.x, ny, ent.r)) { ent.y = ny; moved = true; }
      if (moved) ent.bob = (ent.bob || 0) + dt * (spd * 0.085);
      return moved;
    }

    function updateHud() {
      dayEl.textContent = day + '/' + MAX_DAYS;
      locksEl.textContent = 'Cửa: ' +
        (doorLocks.plank ? '🪵 ' : '✅ ') +
        (doorLocks.wire ? '⚡ ' : '✅ ') +
        (doorLocks.padlock ? '🔒 ' : '✅ ') +
        (doorLocks.master ? '🔑' : '✅');
      var i1 = p1.carry ? p1.carry.icon : '—';
      var i2 = p2.carry ? p2.carry.icon : '—';
      invEl.textContent = 'P1: ' + i1 + ' · P2: ' + i2 + (granny && granny.stunTimer > 0 ? (' · 💤 ' + Math.ceil(granny.stunTimer) + 's') : '');
    }

    function spawnDay() {
      p1.x = 140; p1.y = 460; p1.ang = -Math.PI / 2; p1.hiding = false; p1.trapped = 0; p1.crouch = 0;
      p2.x = 200; p2.y = 460; p2.ang = -Math.PI / 2; p2.hiding = false; p2.trapped = 0; p2.crouch = 0;
      granny.x = 780; granny.y = 140; granny.state = 'patrol'; granny.wp = 2; granny.alertTimer = 0; granny.trapCd = 9; granny.stunTimer = 0;
      traps = [];
      noises = [];
      daySplashTimer = 1.6;
      updateHud();
    }

    function restart(broadcast) {
      day = 1; outcome = 0; jumpscareT = 0; swingT = 0;
      doorLocks = { plank: true, wire: true, padlock: true, master: true };
      p1 = { id: 1, x: 140, y: 460, r: 12, ang: -Math.PI / 2, col: '#38bdf8', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, bob: 0, crouch: 0 };
      p2 = { id: 2, x: 200, y: 460, r: 12, ang: -Math.PI / 2, col: '#f97316', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, bob: 0, crouch: 0, isBot: mode === 'ai' };
      granny = { x: 780, y: 140, r: 14, ang: Math.PI, state: 'patrol', wp: 2, targetX: 480, targetY: 140, alertTimer: 0, trapCd: 9, stunTimer: 0, bob: 0 };

      var spots = [
        { x: 140, y: 120 }, { x: 820, y: 120 }, { x: 800, y: 460 }, { x: 480, y: 500 },
        { x: 220, y: 200 }, { x: 740, y: 380 }, { x: 480, y: 200 }
      ];
      for (var s = spots.length - 1; s > 0; s--) {
        var k = Math.floor(Math.random() * (s + 1));
        var tmp = spots[s]; spots[s] = spots[k]; spots[k] = tmp;
      }
      items = ITEM_DEFS.map(function (def, idx) {
        return { id: def.id, name: def.name, icon: def.icon, lock: def.lock, col: def.col, msg: def.msg, x: spots[idx].x, y: spots[idx].y, heldBy: 0, used: false };
      });
      floats = [];
      overlay.classList.add('hidden');
      spawnDay();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'gr_restart' });
    }

    function doInteract(pl) {
      if (outcome || !pl || pl.trapped > 0) return;
      swingT = 0.25;
      if (pl.hiding) { pl.hiding = false; DuoArena.SFX.click(); return; }

      // Tranquilizer Crossbow: shoot Granny if aiming & in LOS!
      if (pl.carry && pl.carry.id === 'crossbow' && granny.stunTimer <= 0) {
        var distG = Math.hypot(granny.x - pl.x, granny.y - pl.y);
        var angG = Math.atan2(granny.y - pl.y, granny.x - pl.x) - pl.ang;
        while (angG > Math.PI) angG -= Math.PI * 2;
        while (angG < -Math.PI) angG += Math.PI * 2;
        if (distG < 340 && Math.abs(angG) < 0.45 && hasFineLOS(pl.x, pl.y, granny.x, granny.y)) {
          granny.stunTimer = 15;
          granny.state = 'stunned';
          pl.carry.used = true; pl.carry.heldBy = 0; pl.carry = null;
          DuoArena.SFX.shoot();
          addFloat(granny.x, granny.y - 24, '🏹 TRÚNG THUỐC MÊ! Bà Ngoại bất tỉnh 15s!', '#34d399');
          updateHud();
          return;
        }
      }

      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        if (Math.hypot(pl.x - (hd.x + hd.w / 2), pl.y - (hd.y + hd.h / 2)) < 56) {
          pl.hiding = true;
          pl.x = hd.x + hd.w / 2; pl.y = hd.y + hd.h / 2;
          DuoArena.SFX.flip();
          addFloat(pl.x, pl.y - 20, '🤫 Đã trốn trong ' + hd.label + '!', '#94a3b8');
          return;
        }
      }
      if (Math.hypot(pl.x - (DOOR.x + DOOR.w / 2), pl.y - (DOOR.y + DOOR.h + 10)) < 78) {
        if (pl.carry && pl.carry.lock && doorLocks[pl.carry.lock]) {
          doorLocks[pl.carry.lock] = false;
          var usedItem = pl.carry;
          usedItem.used = true; usedItem.heldBy = 0;
          pl.carry = null;
          DuoArena.SFX.lever();
          emitNoise(DOOR.x + DOOR.w / 2, DOOR.y + 44, 180);
          addFloat(DOOR.x + DOOR.w / 2, DOOR.y + 60, usedItem.msg, '#34d399');
          updateHud();
          if (!doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master) {
            finishGame(1);
          }
          return;
        } else if (!doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master) {
          finishGame(1);
          return;
        } else {
          addFloat(pl.x, pl.y - 16, 'Cần Búa / Kìm / Chìa để mở Cửa Chính!', '#fbbf24');
        }
      }
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.used || it.heldBy) continue;
        if (Math.hypot(pl.x - it.x, pl.y - it.y) < 50) {
          if (pl.carry) { pl.carry.heldBy = 0; pl.carry.x = pl.x; pl.carry.y = pl.y; }
          pl.carry = it;
          it.heldBy = pl.id;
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
      var lx = pl.x + Math.cos(pl.ang) * 70;
      var ly = pl.y + Math.sin(pl.ang) * 70;
      emitNoise(lx, ly, 280);
      DuoArena.SFX.bounce();
      addFloat(lx, ly - 10, '🔔 LENG KENG!', '#f472b6');
    }

    function finishGame(res) {
      outcome = res;
      if (res === 1) DuoArena.SFX.win(); else DuoArena.SFX.die();
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + (res === 1 ? '🎉 THOÁT KHỎI NHÀ BÀ NGOẠI!' : '💀 BÀ NGOẠI ĐÃ BẮT ĐƯỢC BẠN!') + '</h3>' +
        '<p>' + (res === 1 ? 'Hai bạn đã phá đủ 4 lớp khóa trong Ngày ' + day + '!' : 'Hết 5 ngày mà vẫn chưa thoát được khỏi căn nhà...') + '</p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="gr-rematch">Chơi lại Ngày 1</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#gr-rematch').onclick = function () { restart(true); };
    }

    function updateTeammateAI(dt) {
      if (p2.trapped > 0) return;
      var distG = Math.hypot(granny.x - p2.x, granny.y - p2.y);
      if (granny.stunTimer <= 0 && distG < 148) {
        if (!p2.hiding) {
          var farWp = WAYPOINTS[0], farD = -1;
          for (var w = 0; w < WAYPOINTS.length; w++) {
            var dw = Math.hypot(WAYPOINTS[w].x - granny.x, WAYPOINTS[w].y - granny.y);
            if (dw > farD) { farD = dw; farWp = WAYPOINTS[w]; }
          }
          var stepPt = bfsNextStep(p2.x, p2.y, farWp.x, farWp.y);
          moveEntity(p2, stepPt.x - p2.x, stepPt.y - p2.y, 138, dt, false);
        }
        return;
      }
      if (p2.hiding && (distG > 210 || granny.stunTimer > 0)) p2.hiding = false;
      if (p2.hiding) return;

      if (p2.carry && p2.carry.lock) {
        var tx = DOOR.x + DOOR.w / 2, ty = DOOR.y + 56;
        if (Math.hypot(p2.x - tx, p2.y - ty) < 58) doInteract(p2);
        else {
          var nextD = bfsNextStep(p2.x, p2.y, tx, ty);
          moveEntity(p2, nextD.x - p2.x, nextD.y - p2.y, 122, dt, false);
        }
      } else {
        var best = null, bestD = 9999;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (it.used || it.heldBy || !it.lock) continue;
          var d = Math.hypot(it.x - p2.x, it.y - p2.y);
          if (d < bestD) { bestD = d; best = it; }
        }
        if (best) {
          if (bestD < 40) doInteract(p2);
          else {
            var nextI = bfsNextStep(p2.x, p2.y, best.x, best.y);
            moveEntity(p2, nextI.x - p2.x, nextI.y - p2.y, 120, dt, false);
          }
        }
      }
    }

    function step(dt) {
      animT += dt;
      if (daySplashTimer > 0) daySplashTimer = Math.max(0, daySplashTimer - dt);
      if (jumpscareT > 0) jumpscareT = Math.max(0, jumpscareT - dt);
      if (swingT > 0) swingT = Math.max(0, swingT - dt);
      for (var dmi = 0; dmi < dustMotes.length; dmi++) {
        var m = dustMotes[dmi];
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.y < 0) { m.y = H; m.x = Math.random() * W; }
        if (m.x < 0) m.x = W; else if (m.x > W) m.x = 0;
      }
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 26 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      for (var n = noises.length - 1; n >= 0; n--) {
        noises[n].r += (noises[n].maxR - noises[n].r) * dt * 4.5;
        noises[n].life -= dt;
        if (noises[n].life <= 0) noises.splice(n, 1);
      }
      if (outcome) return;

      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('gr_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        var gs = (keys['ShiftLeft'] || keys['ShiftRight']) ? 1 : 0;
        p2.crouch += ((gs ? 1 : 0) - (p2.crouch || 0)) * Math.min(1, dt * 10);
        if (!p2.hiding && p2.trapped <= 0) {
          var gSpdLoc = gs ? 92 : 158;
          if (view3D) {
            if (gl) p2.ang -= 2.05 * dt;
            if (gr) p2.ang += 2.05 * dt;
            var gFwd = gu - gd;
            var gStr = (keys['KeyC'] ? 1 : 0) - (keys['KeyQ'] ? 1 : 0);
            if (gFwd !== 0 || gStr !== 0) {
              moveEntity(p2, Math.cos(p2.ang) * gFwd - Math.sin(p2.ang) * gStr, Math.sin(p2.ang) * gFwd + Math.cos(p2.ang) * gStr, gSpdLoc, dt, true);
              p2.bob = (p2.bob || 0) + dt * (gs ? 7 : 12);
            }
          } else {
            if (moveEntity(p2, gr - gl, gd - gu, gSpdLoc, dt, false)) p2.bob = (p2.bob || 0) + dt * 11;
          }
        }
        if ((p2.hiding || (typeof p2.tx === 'number' && Math.hypot(p2.tx - p2.x, p2.ty - p2.y) > 210)) && typeof p2.tx === 'number') {
          p2.x = p2.tx; p2.y = p2.ty;
        }
        if (typeof p1.tx === 'number') {
          p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 22);
          p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 22);
          if (typeof p1.tAng === 'number') p1.ang = DuoArena.smoothAngle(p1.ang, p1.tAng, dt, 22);
        }
        if (typeof granny.tx === 'number') {
          granny.x = DuoArena.smooth(granny.x, granny.tx, dt, 22);
          granny.y = DuoArena.smooth(granny.y, granny.ty, dt, 22);
        }
        var gSig = gu + '' + gd + '' + gl + '' + gr + '' + gs + '_' + Math.round(p2.ang * 25);
        step.sendPose({
          u: gu, d: gd, l: gl, r: gr, s: gs, v3: view3D ? 1 : 0,
          ang: Math.round(p2.ang * 100), x: Math.round(p2.x), y: Math.round(p2.y)
        }, gSig, p2.x, p2.y);
        return;
      }

      function handlePlayerMove(pl, u, d, l, r, strafeL, strafeR, sneak, is3DCtrl) {
        if (pl.lureCd > 0) pl.lureCd = Math.max(0, pl.lureCd - dt);
        if (pl.noiseCd > 0) pl.noiseCd = Math.max(0, pl.noiseCd - dt);
        pl.crouch += ((sneak ? 1 : 0) - (pl.crouch || 0)) * Math.min(1, dt * 10);
        if (pl.trapped > 0) { pl.trapped = Math.max(0, pl.trapped - dt); return; }
        if (pl.hiding) return;
        var spd = sneak ? 92 : 158;
        var moved = false;
        if (is3DCtrl) {
          if (l) pl.ang -= 2.05 * dt;
          if (r) pl.ang += 2.05 * dt;
          var fwd = (u ? 1 : 0) - (d ? 1 : 0);
          var str = (strafeR ? 1 : 0) - (strafeL ? 1 : 0);
          if (fwd !== 0 || str !== 0) {
            var mx = Math.cos(pl.ang) * fwd - Math.sin(pl.ang) * str;
            var my = Math.sin(pl.ang) * fwd + Math.cos(pl.ang) * str;
            moved = moveEntity(pl, mx, my, spd, dt, true);
          }
        } else {
          moved = moveEntity(pl, (r ? 1 : 0) - (l ? 1 : 0), (d ? 1 : 0) - (u ? 1 : 0), spd, dt, false);
        }
        if (moved && !sneak) {
          for (var c = 0; c < CREAKS.length; c++) {
            if (Math.hypot(pl.x - CREAKS[c].x, pl.y - CREAKS[c].y) < CREAKS[c].r + pl.r && pl.noiseCd <= 0) {
              pl.noiseCd = 1.6;
              emitNoise(pl.x, pl.y, 220);
              DuoArena.SFX.hit();
              addFloat(pl.x, pl.y - 18, '💥 Sàn kêu cót két!', '#fb7185');
            }
          }
        }
        for (var t = traps.length - 1; t >= 0; t--) {
          if (Math.hypot(pl.x - traps[t].x, pl.y - traps[t].y) < 18) {
            traps.splice(t, 1);
            pl.trapped = 2.4;
            emitNoise(pl.x, pl.y, 300);
            DuoArena.SFX.die();
            addFloat(pl.x, pl.y - 20, '🪤 Dính bẫy gấu!', '#ef4444');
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
          if (mapAt(Math.floor(guestKeys.x / CELL), Math.floor(guestKeys.y / CELL)) === 0) {
            DuoArena.applyClientPos(p2, guestKeys.x, guestKeys.y, dt, 180);
          }
        }
      } else if (p2.isBot) {
        updateTeammateAI(dt);
      }

      // Granny AI (supports Stunned state from Crossbow!)
      if (granny.stunTimer > 0) {
        var prevSec = Math.ceil(granny.stunTimer);
        granny.stunTimer = Math.max(0, granny.stunTimer - dt);
        if (Math.ceil(granny.stunTimer) !== prevSec) updateHud();
        if (granny.stunTimer <= 0) {
          granny.state = 'patrol';
          addFloat(granny.x, granny.y - 24, '👵 Bà Ngoại đã tỉnh lại!', '#ef4444');
          updateHud();
        }
      } else {
        granny.trapCd -= dt;
        if (granny.trapCd <= 0 && traps.length < 3) {
          granny.trapCd = 18;
          var nearSpawn = Math.hypot(granny.x - 160, granny.y - 460) < 90 || Math.hypot(granny.x - 480, granny.y - 50) < 85;
          if (!nearSpawn) traps.push({ x: granny.x, y: granny.y });
        }
        var seen = null, seenDist = 9999;
        [p1, p2].forEach(function (pl) {
          if (pl.hiding) return;
          var d = Math.hypot(pl.x - granny.x, pl.y - granny.y);
          if (d < 195 && hasFineLOS(granny.x, granny.y, pl.x, pl.y) && d < seenDist) {
            seen = pl; seenDist = d;
          }
        });

        if (seen) {
          granny.state = 'chase';
          granny.targetX = seen.x; granny.targetY = seen.y;
          granny.alertTimer = 3.5;
        } else if (granny.alertTimer > 0) {
          granny.alertTimer -= dt;
          if (granny.alertTimer <= 0) granny.state = 'patrol';
        }

        var gSpd = granny.state === 'chase' ? 110 : (granny.state === 'investigate' ? 96 : 74);
        if (granny.state === 'patrol') {
          var wp = WAYPOINTS[granny.wp];
          if (Math.hypot(wp.x - granny.x, wp.y - granny.y) < 28) {
            granny.wp = (granny.wp + 1) % WAYPOINTS.length;
            wp = WAYPOINTS[granny.wp];
          }
          var gStep = bfsNextStep(granny.x, granny.y, wp.x, wp.y);
          moveEntity(granny, gStep.x - granny.x, gStep.y - granny.y, gSpd, dt, false);
        } else {
          if (Math.hypot(granny.targetX - granny.x, granny.targetY - granny.y) < 24) {
            granny.state = 'patrol';
          } else {
            var gStep2 = bfsNextStep(granny.x, granny.y, granny.targetX, granny.targetY);
            moveEntity(granny, gStep2.x - granny.x, gStep2.y - granny.y, gSpd, dt, false);
          }
        }

        var caughtNow = false;
        [p1, p2].forEach(function (pl) {
          if (caughtNow || pl.hiding) return;
          if (Math.hypot(pl.x - granny.x, pl.y - granny.y) < pl.r + granny.r) {
            caughtNow = true;
            jumpscareT = 0.55;
            DuoArena.SFX.die();
            if (day >= MAX_DAYS) {
              finishGame(2);
            } else {
              day++;
              addFloat(W / 2, H / 2, '😱 BỊ BẮT! SANG NGÀY ' + day + '/' + MAX_DAYS, '#ef4444');
              spawnDay();
            }
          }
        });
      }

      if (isHost) {
        if (!step.grDelta) step.grDelta = DuoArena.createDeltaTracker(32);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.028 : 0.045)) {
          netAccum = 0;
          var hb = step.grDelta.tick();
          var itPack = items.map(function (x) { return [x.id, Math.round(x.x), Math.round(x.y), x.heldBy, x.used ? 1 : 0]; });
          var trPack = traps.map(function (x) { return [Math.round(x.x), Math.round(x.y)]; });
          var pkt = {
            type: 'gr_st', d: day, o: outcome,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hiding ? 1 : 0, p1.carry ? p1.carry.id : '', Math.round(p1.ang * 100)],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hiding ? 1 : 0, p2.carry ? p2.carry.id : '', Math.round(p2.ang * 100)],
            g: [Math.round(granny.x), Math.round(granny.y), granny.state, Math.round(granny.stunTimer)]
          };
          if (hb || step.grDelta.changed('lk', doorLocks)) pkt.lk = doorLocks;
          if (hb || step.grDelta.changed('it', itPack)) pkt.it = itPack;
          if (hb || step.grDelta.changed('tr', trPack)) pkt.tr = trPack;
          DuoArena.Net.send(pkt);
        }
      }
    }

    function getPromptFor(viewer) {
      if (viewer.hiding) return '[E] Bước ra khỏi tủ';
      if (viewer.carry && viewer.carry.id === 'crossbow' && granny.stunTimer <= 0) {
        var dG = Math.hypot(granny.x - viewer.x, granny.y - viewer.y);
        if (dG < 340 && hasFineLOS(viewer.x, viewer.y, granny.x, granny.y)) return '[Space / E] 🏹 BẮN THUỐC MÊ BÀ NGOẠI!';
      }
      if (Math.hypot(viewer.x - (DOOR.x + DOOR.w / 2), viewer.y - (DOOR.y + DOOR.h + 10)) < 78) {
        if (viewer.carry && viewer.carry.lock && doorLocks[viewer.carry.lock]) return '[E] Dùng ' + viewer.carry.icon + ' ' + viewer.carry.name + ' mở Cửa Chính';
        return '🚪 Cửa Chính — Cần đủ 4 dụng cụ phá khóa';
      }
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.used && !it.heldBy && Math.hypot(viewer.x - it.x, viewer.y - it.y) < 52) {
          return '[E] Nhặt ' + it.icon + ' ' + it.name;
        }
      }
      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        if (Math.hypot(viewer.x - (hd.x + hd.w / 2), viewer.y - (hd.y + hd.h / 2)) < 56) {
          return '[E] Trốn vào ' + hd.label;
        }
      }
      return '';
    }

    /* --- FIRST-PERSON HELD TOOL VIEWMODEL --- */
    function drawHeldTool3D(viewer) {
      if (!viewer.carry || viewer.hiding) return;
      var bobX = Math.cos((viewer.bob || 0) * 0.5) * 8;
      var bobY = Math.abs(Math.sin((viewer.bob || 0) * 0.5)) * 10;
      var sw = swingT > 0 ? Math.sin((swingT / 0.25) * Math.PI) : 0;
      ctx.save();
      ctx.translate(W - 155 + bobX - sw * 32, H - 55 + bobY - sw * 28);
      ctx.rotate(-0.22 - sw * 0.55);
      // Forearm sleeve
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(10, 20, 44, 95, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.arc(26, 22, 18, 0, Math.PI * 2); ctx.fill();
      var cid = viewer.carry.id;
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

    /* --- TRUE TEXTURED 3D FIRST-PERSON RAYCASTING RENDERER --- */
    function draw3D() {
      var viewer = isGuest ? p2 : p1;
      var crouchOff = (viewer.crouch || 0) * 42;
      var bobOff = Math.sin(viewer.bob || 0) * 5.5;
      var halfH = H / 2 + bobOff + crouchOff;

      // Haunted Victorian Ceiling & Floor with perspective beams
      var ceilG = ctx.createLinearGradient(0, 0, 0, halfH);
      ceilG.addColorStop(0, '#070709'); ceilG.addColorStop(0.65, '#181412'); ceilG.addColorStop(1, '#241c17');
      ctx.fillStyle = ceilG; ctx.fillRect(0, 0, W, halfH);

      var flrG = ctx.createLinearGradient(0, halfH, 0, H);
      flrG.addColorStop(0, '#1a1410'); flrG.addColorStop(0.45, '#2b1e16'); flrG.addColorStop(1, '#3e291b');
      ctx.fillStyle = flrG; ctx.fillRect(0, halfH, W, H - halfH);
      // Subtle floor plank depth lines
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1;
      for (var fy = 1; fy <= 6; fy++) {
        var py = halfH + Math.pow(fy / 6, 2) * (H - halfH);
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
      }

      // Raycast 240 textured vertical strips (4px wide -> silky 60fps!)
      var RAYS = DuoArena.Perf.lowFx ? 160 : 240, STRIP_W = W / RAYS, FOV = 1.15;
      var zBuf = new Float32Array(RAYS);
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
          hit = mapAt(mapX, mapY);
        }

        var rawDist = side === 0 ? (sideDistX - deltaX) : (sideDistY - deltaY);
        var perpDist = Math.max(0.12, rawDist * Math.cos(rayAng - viewer.ang));
        zBuf[i] = perpDist;

        var wallH = Math.min(H * 2.2, H / perpDist);
        var wallTop = halfH - wallH / 2;

        var wallX = side === 0 ? (vy + rawDist * rdy) : (vx + rawDist * rdx);
        wallX -= Math.floor(wallX);
        var texX = Math.max(0, Math.min(63, Math.floor(wallX * 64)));
        var tex = hit === 3 ? TEX_DOOR : (hit === 2 ? TEX_WOOD : TEX_WALLPAPER);

        var xPos = i * STRIP_W;
        ctx.drawImage(tex, texX, 0, 1, 64, xPos, wallTop, STRIP_W + 0.7, wallH);

        // Dynamic Exit Door locks in 3D
        if (hit === 3) {
          if (doorLocks.plank) {
            ctx.fillStyle = '#b45309';
            ctx.fillRect(xPos, wallTop + wallH * 0.30, STRIP_W + 0.7, wallH * 0.09);
            ctx.fillRect(xPos, wallTop + wallH * 0.56, STRIP_W + 0.7, wallH * 0.09);
          }
          if (doorLocks.wire) {
            ctx.fillStyle = Math.sin(animT * 10) > 0 ? '#ef4444' : '#7f1d1d';
            ctx.fillRect(xPos, wallTop + wallH * 0.16, STRIP_W + 0.7, wallH * 0.035);
          }
          if (!doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master) {
            ctx.fillStyle = 'rgba(34,197,94,0.45)';
            ctx.fillRect(xPos, wallTop, STRIP_W + 0.7, wallH);
          }
        }

        // Volumetric flashlight & distance darkness shading overlay
        var centerBoost = Math.max(0, 1 - Math.abs(camX) * 1.15);
        var light = Math.max(0.08, Math.min(1, (1.28 - perpDist / 10.5) + centerBoost * 0.28));
        if (side === 1) light *= 0.78;
        if (light < 0.98) {
          ctx.fillStyle = 'rgba(6, 5, 8, ' + (1 - light).toFixed(2) + ')';
          ctx.fillRect(xPos, wallTop, STRIP_W + 0.7, wallH);
        }
      }

      // Collect 3D Billboard Sprites
      var sprites = [];
      sprites.push({ kind: 'granny', x: granny.x / CELL, y: granny.y / CELL, dist: Math.hypot(granny.x - viewer.x, granny.y - viewer.y) / CELL });
      var mate = isGuest ? p1 : p2;
      if (!mate.hiding) {
        sprites.push({ kind: 'mate', x: mate.x / CELL, y: mate.y / CELL, col: mate.col, carry: mate.carry, dist: Math.hypot(mate.x - viewer.x, mate.y - viewer.y) / CELL });
      }
      for (var itI = 0; itI < items.length; itI++) {
        var it = items[itI];
        if (!it.used && !it.heldBy) {
          sprites.push({ kind: 'item', item: it, x: it.x / CELL, y: it.y / CELL, dist: Math.hypot(it.x - viewer.x, it.y - viewer.y) / CELL });
        }
      }
      for (var tI = 0; tI < traps.length; tI++) {
        sprites.push({ kind: 'trap', x: traps[tI].x / CELL, y: traps[tI].y / CELL, dist: Math.hypot(traps[tI].x - viewer.x, traps[tI].y - viewer.y) / CELL });
      }
      for (var hI = 0; hI < HIDERS.length; hI++) {
        var hd = HIDERS[hI];
        var hcx = (hd.x + hd.w / 2) / CELL, hcy = (hd.y + hd.h / 2) / CELL;
        sprites.push({ kind: 'hider', label: hd.label, x: hcx, y: hcy, dist: Math.hypot(hcx - vx, hcy - vy) });
      }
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
        var fogA = Math.max(0.2, Math.min(1, 1.18 - perp / 10.5));

        ctx.save();
        ctx.globalAlpha = fogA;
        if (sp.kind === 'granny') {
          var stunned = granny.stunTimer > 0;
          var gBob = stunned ? sz * 0.25 : Math.sin(animT * (granny.state === 'chase' ? 12 : 7)) * sz * 0.03;
          var gy = halfH + gBob;
          // Tattered bloody Victorian nightgown
          ctx.fillStyle = stunned ? '#3f3f46' : (granny.state === 'chase' ? '#450a0a' : '#27272a');
          ctx.beginPath();
          ctx.moveTo(screenX, gy - sz * 0.28);
          ctx.lineTo(screenX - sz * 0.25, gy + sz * 0.48);
          ctx.lineTo(screenX + sz * 0.25, gy + sz * 0.48);
          ctx.closePath(); ctx.fill();
          // Bloodied wooden bat
          if (!stunned) {
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = Math.max(3, sz * 0.048); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(screenX + sz * 0.17, gy + sz * 0.06); ctx.lineTo(screenX + sz * 0.36, gy - sz * 0.28); ctx.stroke();
            ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = Math.max(2, sz * 0.03);
            ctx.beginPath(); ctx.moveTo(screenX + sz * 0.28, gy - sz * 0.14); ctx.lineTo(screenX + sz * 0.36, gy - sz * 0.28); ctx.stroke();
          }
          // Ghostly wrinkled head & wispy hair bun
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.arc(screenX, gy - sz * 0.28, sz * 0.145, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(screenX, gy - sz * 0.41, sz * 0.08, 0, Math.PI * 2); ctx.fill();
          // Sunken dark sockets + glowing blood-red eyes (or X X if stunned)
          ctx.fillStyle = '#09090b';
          ctx.beginPath();
          ctx.arc(screenX - sz * 0.048, gy - sz * 0.3, Math.max(3, sz * 0.038), 0, Math.PI * 2);
          ctx.arc(screenX + sz * 0.048, gy - sz * 0.3, Math.max(3, sz * 0.038), 0, Math.PI * 2);
          ctx.fill();
          if (!stunned) {
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(screenX - sz * 0.048, gy - sz * 0.3, Math.max(2, sz * 0.022), 0, Math.PI * 2);
            ctx.arc(screenX + sz * 0.048, gy - sz * 0.3, Math.max(2, sz * 0.022), 0, Math.PI * 2);
            ctx.fill();
            // Grimacing mouth
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.ellipse(screenX, gy - sz * 0.21, sz * 0.05, sz * 0.025, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = '#fde047'; ctx.font = '800 ' + Math.max(12, Math.round(sz * 0.13)) + 'px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('💤 ' + Math.ceil(granny.stunTimer) + 's', screenX, gy - sz * 0.5);
          }
        } else if (sp.kind === 'item') {
          var fy = halfH + sz * 0.24 + Math.sin(animT * 4 + sp.x) * sz * 0.04;
          var rad = Math.max(10, sz * 0.16);
          var gl = ctx.createRadialGradient(screenX, fy, 2, screenX, fy, rad * 1.7);
          gl.addColorStop(0, sp.item.col); gl.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(screenX, fy, rad * 1.7, 0, Math.PI * 2); ctx.fill();
          ctx.font = Math.max(16, Math.round(sz * 0.28)) + 'px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(sp.item.icon, screenX, fy);
        } else if (sp.kind === 'trap') {
          var ty = halfH + sz * 0.42;
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(screenX, ty, sz * 0.19, sz * 0.065, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (sp.kind === 'hider') {
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2;
          ctx.fillRect(screenX - sz * 0.21, halfH - sz * 0.3, sz * 0.42, sz * 0.78);
          ctx.strokeRect(screenX - sz * 0.21, halfH - sz * 0.3, sz * 0.42, sz * 0.78);
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(screenX + sz * 0.12, halfH + sz * 0.05, Math.max(2, sz * 0.025), 0, Math.PI * 2); ctx.fill();
        } else if (sp.kind === 'mate') {
          ctx.fillStyle = sp.col;
          ctx.beginPath(); ctx.roundRect(screenX - sz * 0.15, halfH - sz * 0.15, sz * 0.3, sz * 0.6, 8); ctx.fill();
          ctx.fillStyle = '#fed7aa';
          ctx.beginPath(); ctx.arc(screenX, halfH - sz * 0.24, sz * 0.11, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Floating atmospheric dust motes in flashlight beam
      ctx.fillStyle = 'rgba(254, 243, 199, 0.22)';
      for (var di = 0; di < dustMotes.length; di++) {
        var dm2 = dustMotes[di];
        if (Math.hypot(dm2.x - W / 2, dm2.y - H / 2) < 280) {
          ctx.beginPath(); ctx.arc(dm2.x, dm2.y, dm2.r, 0, Math.PI * 2); ctx.fill();
        }
      }

      // First-person held tool in right hand!
      drawHeldTool3D(viewer);

      // Hiding inside closet shutter slats overlay
      if (viewer.hiding) {
        ctx.fillStyle = 'rgba(10, 8, 6, 0.8)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (var sl = 40; sl < H; sl += 52) ctx.fillRect(0, sl, W, 16);
        ctx.fillStyle = '#fde68a'; ctx.font = '800 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🤫 ĐANG TRỐN TRONG TỦ — Bấm E để ra ngoài', W / 2, H - 54);
      }

      // Flashlight vignette + Synchronized Crimson Heartbeat Audio & Visual Pulse!
      var gDist = Math.hypot(granny.x - viewer.x, granny.y - viewer.y);
      var danger = granny.stunTimer > 0 ? 0 : Math.max(0, 1 - gDist / 260);
      if (danger > 0.22 && !outcome && animT >= heartCd) {
        heartCd = animT + Math.max(0.45, 1.15 - danger * 0.72);
        if (DuoArena.SFX.heartbeat) DuoArena.SFX.heartbeat(danger);
      }
      var vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, W * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      if (danger > 0.1) {
        var pulseR = 0.25 + Math.abs(Math.sin(animT * (5 + danger * 7))) * 0.45 * danger;
        vig.addColorStop(1, 'rgba(185, 28, 28, ' + pulseR.toFixed(2) + ')');
      } else {
        vig.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
      }
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      // Center crosshair + diegetic interaction prompt
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2); ctx.stroke();
      var prompt = getPromptFor(viewer);
      if (prompt) {
        ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        var tw = ctx.measureText(prompt).width + 26;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, H / 2 + 18, tw, 30, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillText(prompt, W / 2, H / 2 + 38);
      }

      if (viewer.carry) {
        ctx.fillStyle = 'rgba(15,23,42,0.82)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 96, H - 56, 192, 42, 12); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 14.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Đang cầm: ' + viewer.carry.icon + ' ' + viewer.carry.name, W / 2, H - 30);
      }

      // Top-Center Exit Door Compass (helps orientation in 3D corridors!)
      var doorAng = Math.atan2((DOOR.y + 20) - viewer.y, (DOOR.x + DOOR.w / 2) - viewer.x) - viewer.ang;
      while (doorAng > Math.PI) doorAng -= Math.PI * 2;
      while (doorAng < -Math.PI) doorAng += Math.PI * 2;
      var doorDistM = Math.max(1, Math.round(Math.hypot((DOOR.x + DOOR.w / 2) - viewer.x, (DOOR.y + 20) - viewer.y) / 36));
      var doorArrow = Math.abs(doorAng) < 0.35 ? '⬆' : (doorAng > 0 ? (doorAng > 2.2 ? '⬇' : '➡') : (doorAng < -2.2 ? '⬇' : '⬅'));
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
      ctx.beginPath(); ctx.roundRect(W / 2 - 86, 12, 172, 28, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(doorArrow + ' CỬA CHÍNH (' + doorDistM + 'm)', W / 2, 26);
      ctx.restore();

      // Corner Minimap Radar (top-right)
      var mmS = 0.17, mx = W - GW * CELL * mmS - 14, my = 14;
      ctx.save();
      ctx.translate(mx, my);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.fillRect(-4, -4, GW * CELL * mmS + 8, GH * CELL * mmS + 8);
      for (var mr = 0; mr < GH; mr++) {
        for (var mc = 0; mc < GW; mc++) {
          var v = mapAt(mc, mr);
          if (v) {
            ctx.fillStyle = v === 3 ? '#22c55e' : '#64748b';
            ctx.fillRect(mc * CELL * mmS, mr * CELL * mmS, CELL * mmS, CELL * mmS);
          }
        }
      }
      items.forEach(function (it) {
        if (!it.used && !it.heldBy) {
          ctx.fillStyle = it.id === 'crossbow' ? '#22c55e' : '#fde047';
          ctx.beginPath(); ctx.arc(it.x * mmS, it.y * mmS, 3, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.fillStyle = viewer.col;
      ctx.beginPath(); ctx.arc(viewer.x * mmS, viewer.y * mmS, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(viewer.x * mmS, viewer.y * mmS);
      ctx.lineTo((viewer.x + Math.cos(viewer.ang) * 28) * mmS, (viewer.y + Math.sin(viewer.ang) * 28) * mmS); ctx.stroke();
      if (granny.state === 'chase' || gDist < 260 || granny.stunTimer > 0) {
        ctx.fillStyle = granny.stunTimer > 0 ? '#a855f7' : '#ef4444';
        ctx.beginPath(); ctx.arc(granny.x * mmS, granny.y * mmS, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    /* --- 2.5D TOP-DOWN RENDERER --- */
    function draw25D() {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.035)'; ctx.lineWidth = 1;
      for (var y = 20; y < H - 20; y += 26) {
        ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(W - 20, y); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.font = '800 15px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('PHÒNG KHÁCH', 160, 150);
      ctx.fillText('SẢNH CỬA CHÍNH', 480, 130);
      ctx.fillText('PHÒNG NGỦ', 790, 150);
      ctx.fillText('NHÀ BẾP', 160, 440);
      ctx.fillText('PHÒNG KHO', 790, 440);

      for (var c = 0; c < CREAKS.length; c++) {
        ctx.fillStyle = 'rgba(217,119,6,0.18)';
        ctx.beginPath(); ctx.arc(CREAKS[c].x, CREAKS[c].y, CREAKS[c].r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(245,158,11,0.4)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      }

      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        ctx.fillStyle = '#44403c'; ctx.fillRect(hd.x, hd.y, hd.w, hd.h);
        ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 2; ctx.strokeRect(hd.x, hd.y, hd.w, hd.h);
        ctx.fillStyle = '#e7e5e4'; ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(hd.label, hd.x + hd.w / 2, hd.y + hd.h / 2 + 4);
      }

      var allOpen = !doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master;
      for (var gy = 0; gy < GH; gy++) {
        for (var gx = 0; gx < GW; gx++) {
          var v = mapAt(gx, gy);
          if (!v) continue;
          var wx = gx * CELL, wy = gy * CELL;
          if (v === 3) {
            ctx.fillStyle = allOpen ? '#16a34a' : '#7c2d12';
            ctx.fillRect(wx, wy, CELL, CELL);
            ctx.strokeStyle = allOpen ? '#86efac' : '#f59e0b'; ctx.lineWidth = 2.5;
            ctx.strokeRect(wx + 1, wy + 1, CELL - 2, CELL - 2);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            ctx.fillRect(wx + 4, wy + 6, CELL, CELL);
            ctx.fillStyle = v === 2 ? '#573b26' : '#3f3f46';
            ctx.fillRect(wx, wy, CELL, CELL);
            ctx.fillStyle = v === 2 ? '#785236' : '#52525b';
            ctx.fillRect(wx + 1, wy + 1, CELL - 2, CELL - 8);
          }
        }
      }
      ctx.fillStyle = '#fff'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(allOpen ? 'THOÁT!' : 'CỬA CHÍNH', DOOR.x + DOOR.w / 2, DOOR.y + 24);

      for (var t = 0; t < traps.length; t++) {
        ctx.fillStyle = '#991b1b';
        ctx.beginPath(); ctx.arc(traps[t].x, traps[t].y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2; ctx.stroke();
      }

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.used || it.heldBy) continue;
        ctx.fillStyle = it.id === 'crossbow' ? 'rgba(34,197,94,0.28)' : 'rgba(250,204,21,0.24)';
        ctx.beginPath(); ctx.arc(it.x, it.y, 18, 0, Math.PI * 2); ctx.fill();
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(it.icon, it.x, it.y + 1);
      }

      for (var n = 0; n < noises.length; n++) {
        var nr = noises[n];
        ctx.strokeStyle = 'rgba(244,63,94,' + Math.max(0, nr.life / nr.max) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(nr.x, nr.y, nr.r, 0, Math.PI * 2); ctx.stroke();
      }

      [p1, p2].forEach(function (pl) {
        if (pl.hiding) return;
        var g = ctx.createRadialGradient(pl.x, pl.y, 8, pl.x, pl.y, 130);
        g.addColorStop(0, 'rgba(254,249,195,0.24)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pl.x, pl.y, 130, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pl.col;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pl.trapped > 0 ? '#ef4444' : '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('P' + pl.id, pl.x, pl.y + 3.5);
        if (pl.carry) { ctx.font = '15px sans-serif'; ctx.fillText(pl.carry.icon, pl.x, pl.y - 20); }
      });

      ctx.save();
      ctx.translate(granny.x, granny.y);
      var aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
      aura.addColorStop(0, granny.stunTimer > 0 ? 'rgba(52,211,153,0.35)' : (granny.state === 'chase' ? 'rgba(220,38,38,0.48)' : 'rgba(168,85,247,0.25)'));
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(0, 0, granny.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = granny.stunTimer > 0 ? '#22c55e' : (granny.state === 'chase' ? '#ef4444' : '#7e22ce'); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(-4.5, -2.5, 2.5, 0, Math.PI * 2); ctx.arc(4.5, -2.5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(granny.stunTimer > 0 ? ('💤 ' + Math.ceil(granny.stunTimer) + 's') : (granny.state === 'chase' ? '❗ BÀ NGOẠI' : '👵'), 0, -21);
      ctx.restore();
    }

    function draw() {
      if (view3D) draw3D(); else draw25D();

      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 17px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        var fx = view3D ? W / 2 : fl.x;
        var fy = view3D ? (108 + f * 26 - (1 - fl.life / fl.max) * 24) : fl.y;
        ctx.fillStyle = '#09090b'; ctx.fillText(fl.text, fx + 1.5, fy + 1.5);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fx, fy);
      }
      ctx.globalAlpha = 1;

      // Jumpscare Crimson Flash when Granny catches you!
      if (jumpscareT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(185, 28, 28, ' + Math.min(0.85, jumpscareT * 1.4).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      if (daySplashTimer > 0 && !outcome) {
        var a = Math.min(1, daySplashTimer * 1.4);
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (a * 0.76).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#dc2626'; ctx.font = '900 58px serif'; ctx.textAlign = 'center';
        ctx.fillText('NGÀY ' + day, W / 2, H / 2 - 8);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Tìm Búa, Kìm, 2 Chìa phá Cửa Chính — hoặc Nỏ Thuốc Mê 🏹 gây mê Bà Ngoại!', W / 2, H / 2 + 34);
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

    function toggleView() {
      view3D = !view3D;
      if (viewBtn) viewBtn.textContent = view3D ? '🎥 3D Góc nhìn 1 (V)' : '🗺️ 2.5D Toàn cảnh (V)';
      DuoArena.SFX.click();
    }

    var grKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || outcome) return;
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

    var dragLooking = false, lastDragX = 0;
    canvas.addEventListener('pointerdown', function (e) {
      if (!view3D) return;
      dragLooking = true; lastDragX = e.clientX;
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragLooking || !view3D) return;
      var dx = e.clientX - lastDragX; lastDragX = e.clientX;
      var viewer = isGuest ? p2 : p1;
      viewer.ang += dx * 0.008;
    });
    function onPtrUp() { dragLooking = false; }
    window.addEventListener('pointerup', onPtrUp);

    var grTouchCleanups = [];
    container.querySelectorAll('[data-grk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.grk];
      grTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });
    var actBtn = container.querySelector('#gr-btn-act');
    var lureBtn = container.querySelector('#gr-btn-lure');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'gr_act', a: 'use', x: Math.round(p2.x), y: Math.round(p2.y), ang: Math.round(p2.ang * 100) }); else doInteract(p1); };
    if (lureBtn) lureBtn.onclick = function () { lureBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'gr_act', a: 'lure', x: Math.round(p2.x), y: Math.round(p2.y) }); else doLure(p1); };
    if (viewBtn) viewBtn.onclick = function () { viewBtn.blur(); toggleView(); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'gr_in') guestKeys = msg;
        else if (isHost && msg.type === 'gr_act') { if (!p2.hiding && typeof msg.x === 'number' && Math.hypot(msg.x - p2.x, msg.y - p2.y) < 160 && mapAt(Math.floor(msg.x / CELL), Math.floor(msg.y / CELL)) === 0) { p2.x = msg.x; p2.y = msg.y; } if (typeof msg.ang === 'number') p2.ang = msg.ang / 100; if (msg.a === 'use') doInteract(p2); else doLure(p2); }
        else if (msg.type === 'gr_restart') restart(false);
        else if (isGuest && msg.type === 'gr_st') {
          var hudDirty = false;
          if (msg.d !== day) { daySplashTimer = 1.4; jumpscareT = 0.45; hudDirty = true; }
          day = msg.d || 1;
          if (msg.lk) {
            if (JSON.stringify(doorLocks) !== JSON.stringify(msg.lk)) hudDirty = true;
            doorLocks = msg.lk;
          }
          if (msg.p1) {
            p1.tx = msg.p1[0]; p1.ty = msg.p1[1]; p1.hiding = !!msg.p1[2]; p1.tAng = msg.p1[4] / 100;
            var c1 = ITEM_DEFS.find(function (z) { return z.id === msg.p1[3]; }) || null;
            if (p1.carry !== c1) { p1.carry = c1; hudDirty = true; }
          }
          if (msg.p2) {
            p2.tx = msg.p2[0]; p2.ty = msg.p2[1]; p2.hiding = !!msg.p2[2];
            var c2 = ITEM_DEFS.find(function (z) { return z.id === msg.p2[3]; }) || null;
            if (p2.carry !== c2) { p2.carry = c2; hudDirty = true; }
          }
          if (msg.g) {
            granny.tx = msg.g[0]; granny.ty = msg.g[1]; granny.state = msg.g[2];
            var stn = msg.g[3] || 0;
            if (Math.ceil(granny.stunTimer) !== Math.ceil(stn)) hudDirty = true;
            granny.stunTimer = stn;
          }
          if (msg.it) {
            for (var i = 0; i < msg.it.length && i < items.length; i++) {
              items[i].x = msg.it[i][1]; items[i].y = msg.it[i][2]; items[i].heldBy = msg.it[i][3]; items[i].used = !!msg.it[i][4];
            }
          }
          if (msg.tr) traps = msg.tr.map(function (a) { return { x: a[0], y: a[1] }; });
          if (hudDirty) updateHud();
          if (msg.o && !outcome) finishGame(msg.o);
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
        grTouchCleanups.forEach(function (fn) { fn(); });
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
    var isHost = mode === 'online' && netRole === 'host';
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
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#bb-overlay');
    var s1El = container.querySelector('#bb-s1');
    var s2El = container.querySelector('#bb-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bb-wrap'), W, H, { hasControls: false, maxScale: 1.32 });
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

    function drawBubble(x, y, colIdx, rad) {
      var rr = rad || (R - 1);
      var col = BCOLS[colIdx - 1] || '#fff';
      var hi = BLIGHT[colIdx - 1] || '#fff';
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.arc(x + 2, y + 3, rr, 0, Math.PI * 2); ctx.fill();
      var g = ctx.createRadialGradient(x - rr * 0.34, y - rr * 0.34, 2, x, y, rr);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.24, hi); g.addColorStop(0.62, col); g.addColorStop(1, '#090d16');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
      // Glass specular arc
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath(); ctx.ellipse(x - rr * 0.32, y - rr * 0.35, rr * 0.28, rr * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(x + rr * 0.28, y + rr * 0.36, rr * 0.22, rr * 0.09, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawBoard(b, label, col) {
      var bg = ctx.createLinearGradient(b.ox, b.oy, b.ox, b.oy + BH);
      bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e293b');
      ctx.fillStyle = bg;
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
