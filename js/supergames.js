(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. ĐÀO VÀNG ĐUA / GOLD MINER CLASSIC 2.5D + CỬA HÀNG NÂNG CẤP (AI · 1M · 2M)
     ========================================================================= */
  DuoArena.createGoldMinerGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var W = 1040, H = 620;
    var SURFACE_Y = 122;
    var ROUND_TIME = 55;
    var TOTAL_ROUNDS = 3;
    var ROUND_GOALS = [0, 900, 2200, 3800];

    var aiLevel = 'medium';
    var round = 1, timeLeft = ROUND_TIME, winner = 0, roundPause = 0;
    var inShop = false, shakeMag = 0, animT = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var items = [], particles = [], rings = [], floats = [];

    // Static offscreen cache for underground strata & wooden beams (huge FPS boost!)
    var bgCache = document.createElement('canvas');
    bgCache.width = W; bgCache.height = H;
    var bgCtx = bgCache.getContext('2d');

    function bakeMineBg() {
      // Warm sunset sky with distant canyon hills
      var sky = bgCtx.createLinearGradient(0, 0, 0, SURFACE_Y);
      sky.addColorStop(0, '#1e293b');
      sky.addColorStop(0.55, '#475569');
      sky.addColorStop(1, '#d97706');
      bgCtx.fillStyle = sky;
      bgCtx.fillRect(0, 0, W, SURFACE_Y);

      // Sun glow
      var sun = bgCtx.createRadialGradient(W * 0.5, SURFACE_Y - 12, 8, W * 0.5, SURFACE_Y - 12, 160);
      sun.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      sun.addColorStop(1, 'rgba(251, 146, 60, 0)');
      bgCtx.fillStyle = sun;
      bgCtx.fillRect(0, 0, W, SURFACE_Y);

      // Distant mountain silhouettes
      bgCtx.fillStyle = 'rgba(30, 41, 59, 0.55)';
      bgCtx.beginPath();
      bgCtx.moveTo(0, SURFACE_Y);
      bgCtx.lineTo(140, 58); bgCtx.lineTo(290, 96); bgCtx.lineTo(470, 44);
      bgCtx.lineTo(660, 92); bgCtx.lineTo(840, 52); bgCtx.lineTo(W, 88);
      bgCtx.lineTo(W, SURFACE_Y); bgCtx.closePath(); bgCtx.fill();

      // Underground geological strata
      var earth = bgCtx.createLinearGradient(0, SURFACE_Y, 0, H);
      earth.addColorStop(0, '#6b3e1f');
      earth.addColorStop(0.28, '#4e2d16');
      earth.addColorStop(0.68, '#361f10');
      earth.addColorStop(1, '#1e1008');
      bgCtx.fillStyle = earth;
      bgCtx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

      // Subtle wavy strata bands & pebbles
      var strataY = [SURFACE_Y + 85, SURFACE_Y + 210, SURFACE_Y + 345];
      strataY.forEach(function (sy, idx) {
        bgCtx.fillStyle = idx % 2 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,215,150,0.035)';
        bgCtx.beginPath();
        bgCtx.moveTo(0, sy);
        for (var x = 0; x <= W; x += 65) {
          bgCtx.lineTo(x, sy + Math.sin(x * 0.015 + idx * 2) * 12);
        }
        bgCtx.lineTo(W, H); bgCtx.lineTo(0, H); bgCtx.closePath(); bgCtx.fill();
      });

      // Decorative embedded soil pebbles
      for (var k = 0; k < 140; k++) {
        var px = (k * 97 + 31) % W;
        var py = SURFACE_Y + 18 + ((k * 131 + 17) % (H - SURFACE_Y - 26));
        bgCtx.fillStyle = k % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.18)';
        bgCtx.beginPath();
        bgCtx.ellipse(px, py, 3 + (k % 5), 2 + (k % 3), (k % 6) * 0.5, 0, Math.PI * 2);
        bgCtx.fill();
      }

      // Side timber mine supports
      bgCtx.fillStyle = '#451a03';
      bgCtx.fillRect(0, SURFACE_Y, 16, H - SURFACE_Y);
      bgCtx.fillRect(W - 16, SURFACE_Y, 16, H - SURFACE_Y);
      bgCtx.fillStyle = '#78350f';
      bgCtx.fillRect(4, SURFACE_Y, 5, H - SURFACE_Y);
      bgCtx.fillRect(W - 12, SURFACE_Y, 5, H - SURFACE_Y);

      // Top timber & turf beam
      bgCtx.fillStyle = '#78350f';
      bgCtx.fillRect(0, SURFACE_Y - 8, W, 16);
      bgCtx.fillStyle = '#a16207';
      bgCtx.fillRect(0, SURFACE_Y - 8, W, 4);
      bgCtx.fillStyle = '#3f1d0b';
      bgCtx.fillRect(0, SURFACE_Y + 5, W, 3);
      // Timber rivets
      bgCtx.fillStyle = '#451a03';
      for (var rx = 24; rx < W; rx += 64) {
        bgCtx.beginPath(); bgCtx.arc(rx, SURFACE_Y, 2.5, 0, Math.PI * 2); bgCtx.fill();
      }
    }
    bakeMineBg();

    function makeMiner(id, x, col, accent) {
      return {
        id: id, x: x, y: SURFACE_Y - 12, col: col, accent: accent,
        angle: Math.PI / 2, angDir: id === 1 ? 1 : -1, angSpd: 1.55,
        state: 'swing', // swing | extend | retract
        len: 46, maxLen: 565,
        grabbed: null,
        score: 0, roundScore: 0, dynamite: 2,
        strengthTimer: 0, permStrength: false, clover: false, diamondPolish: false, rockBook: false,
        streak: 0, crankAng: 0,
        aiCooldown: 0.4
      };
    }

    var p1 = makeMiner(1, W * 0.28, '#f97316', '#fde047');
    var p2 = makeMiner(2, W * 0.72, '#38bdf8', '#7dd3fc');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.6)">' + P.name(mode, 1, 'Cam') + ': <strong id="gm-s1">$0</strong> · 🧨<strong id="gm-d1">2</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.6)">' + P.name(mode, 2, 'Xanh') + ': <strong id="gm-s2">$0</strong> · 🧨<strong id="gm-d2">2</strong></span>' +
            '<span class="pill-stat">Mỏ <strong id="gm-rnd">1/3</strong> · 🎯 Mục tiêu <strong id="gm-goal">$900</strong> · ⏱ <strong id="gm-time">55s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-gmai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-gmai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-gmai="hard">Khó</button>'
              : mode === 'online'
                ? '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' +
                    (isHost ? 'Bạn: Trái (S/Space thả · W nổ mìn)' : 'Bạn: Phải (↓/Space thả · ↑ nổ mìn)') + '</span>'
                : '<span class="status-banner">P1: S thả / W mìn · P2: ↓ thả / ↑ mìn</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="gm-wrap">' +
          '<canvas id="gm-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="gm-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" id="gm-touch" style="display:flex;justify-content:center;gap:10px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm btn-go" id="gm-btn-p1-drop">⛏️ ' + (mode === 'local' ? 'P1 Thả móc (S)' : 'Thả móc (Space)') + '</button>' +
          '<button type="button" class="btn-sm" id="gm-btn-p1-tnt">🧨 Nổ mìn (' + (mode === 'local' ? 'W' : 'W/↑') + ')</button>' +
          (mode === 'local'
            ? '<button type="button" class="btn-sm btn-go" id="gm-btn-p2-drop">⛏️ P2 Thả móc (↓)</button>' +
              '<button type="button" class="btn-sm" id="gm-btn-p2-tnt">🧨 P2 Nổ mìn (↑)</button>'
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
    var timeEl = container.querySelector('#gm-time');
    var lastHudSec = -1, lastS1 = -1, lastS2 = -1, lastD1 = -1, lastD2 = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#gm-wrap'), W, H, { hasControls: true, maxScale: 1.38 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.2, max: 1.2 });
    }

    function burst(x, y, col, n, ringR) {
      for (var i = 0; i < (n || 14); i++) {
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 240;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.28, max: 0.75, col: col, r: 2.5 + Math.random() * 3.8 });
      }
      if (ringR) rings.push({ x: x, y: y, r: 10, maxR: ringR, col: col, life: 0.38, max: 0.38 });
    }

    function spawnMine(rnd) {
      items = [];
      var idSeq = 1;
      function place(type, r, val, weight, vx) {
        for (var tries = 0; tries < 90; tries++) {
          var minY = SURFACE_Y + 62 + (weight > 4.5 ? 78 : 0);
          var maxY = H - 36 - r;
          var x = 44 + r + Math.random() * (W - 88 - r * 2);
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
      for (i = 0; i < 3 + rnd; i++) place('gold_big', 31, 500, 6.2, 0);
      for (i = 0; i < 5; i++) place('gold_med', 21, 250, 3.5, 0);
      for (i = 0; i < 6; i++) place('gold_sm', 13, 100, 1.6, 0);
      for (i = 0; i < 2 + rnd; i++) place('diamond', 12, 650, 1.25, 0);
      for (i = 0; i < 5 + rnd; i++) place('rock', 22 + Math.random() * 8, 25, 7.5, 0);
      for (i = 0; i < 3; i++) place('bag', 18, 0, 2.5, 0);
      for (i = 0; i < 1 + rnd; i++) place('tnt', 20, 5, 2.0, 0);
      for (i = 0; i < rnd; i++) place('mole', 16, 720, 1.45, (i % 2 === 0 ? 1 : -1) * (62 + rnd * 14));
      for (i = 0; i < 2; i++) place('bone', 15, 45, 2.1, 0);
    }

    function resetMinerForRound(m) {
      m.angle = Math.PI / 2;
      m.state = 'swing';
      m.len = 46;
      m.grabbed = null;
      m.roundScore = 0;
      m.dynamite = Math.min(5, m.dynamite + 1);
      m.strengthTimer = 0;
      m.streak = 0;
    }

    function startRound(rnd) {
      round = rnd;
      timeLeft = ROUND_TIME;
      roundPause = 0;
      inShop = false;
      resetMinerForRound(p1);
      resetMinerForRound(p2);
      if (!isGuest) spawnMine(rnd);
      rndEl.textContent = round + '/' + TOTAL_ROUNDS;
      if (goalEl) goalEl.textContent = '$' + (ROUND_GOALS[round] || 3800);
      overlay.classList.add('hidden');
      syncHUD(true);
    }

    function openBetweenRoundShop() {
      if (mode === 'online') {
        // Online keeps crisp automatic round transitions without desyncing shop UI
        roundPause = 2.0;
        DuoArena.SFX.portal();
        addFloat(W / 2, H / 2 - 20, '⛏️ HẾT MỎ ' + round + '! SANG MỎ ' + (round + 1) + '...', '#fde047');
        return;
      }
      inShop = true;
      DuoArena.SFX.portal();
      // AI buys smart upgrades automatically
      if (mode === 'ai') {
        if (p2.score >= 320 && !p2.permStrength) { p2.score -= 320; p2.permStrength = true; }
        else if (p2.score >= 220 && p2.dynamite < 4) { p2.score -= 220; p2.dynamite += 2; }
      }
      var catalog = [
        { id: 'tnt', icon: '🧨', name: 'Mìn Phá Đá (+2)', price: 180, desc: 'Phá tan đá nặng tức thì' },
        { id: 'str', icon: '💪', name: 'Thuốc Tăng Lực', price: 320, desc: 'Kéo vật nặng nhanh hơn +65% cả mỏ sau' },
        { id: 'dia', icon: '💎', name: 'Đánh Bóng Kim Cương', price: 360, desc: 'Kim cương & Chuột chũi tăng +40% giá' },
        { id: 'clv', icon: '🍀', name: 'Cỏ 4 Lá May Mắn', price: 220, desc: 'Túi bí ẩn luôn ra thưởng lớn' },
        { id: 'rck', icon: '📘', name: 'Sách Đá Quý', price: 160, desc: 'Đá thường tăng giá gấp 3 lần' }
      ];
      function renderShop() {
        var html = '<div class="overlay-panel" style="max-width:640px">' +
          '<h3>🏪 CỬA HÀNG THỢ MỎ — XONG MỎ ' + round + '</h3>' +
          '<p style="margin-bottom:12px">Ngân sách hiện có: <strong style="color:#fb923c">' + P.name(mode, 1, 'Cam') + ': $' + p1.score + '</strong>' +
          (mode === 'local' ? ' · <strong style="color:#38bdf8">' + P.name(mode, 2, 'Xanh') + ': $' + p2.score + '</strong>' : '') + '</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;text-align:left;margin-bottom:16px">';
        catalog.forEach(function (it) {
          var owned1 = (it.id === 'str' && p1.permStrength) || (it.id === 'dia' && p1.diamondPolish) || (it.id === 'clv' && p1.clover) || (it.id === 'rck' && p1.rockBook);
          var can1 = !owned1 && p1.score >= it.price;
          html += '<div style="background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.25);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px">' +
            '<div style="font-weight:800;font-size:13.5px">' + it.icon + ' ' + it.name + '</div>' +
            '<div style="font-size:11.5px;color:#94a3b8;flex:1">' + it.desc + '</div>' +
            '<button type="button" class="btn-sm' + (can1 ? ' btn-go' : '') + '" data-gmshop1="' + it.id + '"' + (can1 ? '' : ' disabled') + '>' +
            (owned1 ? '✅ Đã mua' : ('Mua $' + it.price + (mode === 'local' ? ' (P1)' : ''))) + '</button>' +
            (mode === 'local'
              ? (function () {
                  var owned2 = (it.id === 'str' && p2.permStrength) || (it.id === 'dia' && p2.diamondPolish) || (it.id === 'clv' && p2.clover) || (it.id === 'rck' && p2.rockBook);
                  var can2 = !owned2 && p2.score >= it.price;
                  return '<button type="button" class="btn-sm' + (can2 ? ' active' : '') + '" data-gmshop2="' + it.id + '"' + (can2 ? '' : ' disabled') + '>' +
                    (owned2 ? '✅ P2 đã mua' : ('P2 Mua $' + it.price)) + '</button>';
                })()
              : '') +
          '</div>';
        });
        html += '</div><div class="overlay-actions"><button type="button" class="btn-primary" id="gm-next-mine">⛏️ Xuống Mỏ ' + (round + 1) + ' ▶</button></div></div>';
        overlay.innerHTML = html;
        overlay.classList.remove('hidden');

        function buyFor(m, id) {
          var item = catalog.find(function (c) { return c.id === id; });
          if (!item || m.score < item.price) return;
          m.score -= item.price;
          if (id === 'tnt') m.dynamite = Math.min(6, m.dynamite + 2);
          else if (id === 'str') m.permStrength = true;
          else if (id === 'dia') m.diamondPolish = true;
          else if (id === 'clv') m.clover = true;
          else if (id === 'rck') m.rockBook = true;
          DuoArena.SFX.gem();
          syncHUD(true);
          renderShop();
        }
        overlay.querySelectorAll('[data-gmshop1]').forEach(function (b) { b.onclick = function () { buyFor(p1, b.dataset.gmshop1); }; });
        overlay.querySelectorAll('[data-gmshop2]').forEach(function (b) { b.onclick = function () { buyFor(p2, b.dataset.gmshop2); }; });
        overlay.querySelector('#gm-next-mine').onclick = function () { startRound(round + 1); };
      }
      renderShop();
    }

    function restartMatch(broadcast) {
      p1 = makeMiner(1, W * 0.28, '#f97316', '#fde047');
      p2 = makeMiner(2, W * 0.72, '#38bdf8', '#7dd3fc');
      p1.dynamite = 1; p2.dynamite = 1;
      winner = 0; inShop = false; shakeMag = 0; particles = []; rings = []; floats = [];
      startRound(1);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'gm_restart' });
    }

    function syncHUD(force) {
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (force || sec !== lastHudSec) { lastHudSec = sec; timeEl.textContent = sec + 's'; }
      if (force || p1.score !== lastS1) { lastS1 = p1.score; s1El.textContent = '$' + p1.score; }
      if (force || p2.score !== lastS2) { lastS2 = p2.score; s2El.textContent = '$' + p2.score; }
      if (force || p1.dynamite !== lastD1) { lastD1 = p1.dynamite; d1El.textContent = String(p1.dynamite); }
      if (force || p2.dynamite !== lastD2) { lastD2 = p2.dynamite; d2El.textContent = String(p2.dynamite); }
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
        var it = m.grabbed;
        it.alive = false;
        it.grabbedBy = 0;
        m.grabbed = null;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        shakeMag = Math.max(shakeMag, 9);
        burst(hx, hy, '#fb923c', 26, 75);
        addFloat(hx, hy - 12, '💥 PHÁ ĐÁ!', '#fb923c');
        DuoArena.SFX.explode();
        syncHUD(true);
      }
    }

    function detonateTNT(tntItem) {
      tntItem.alive = false;
      shakeMag = Math.max(shakeMag, 14);
      burst(tntItem.x, tntItem.y, '#ef4444', 36, 125);
      burst(tntItem.x, tntItem.y, '#fde047', 20, 80);
      addFloat(tntItem.x, tntItem.y - 16, '💥 BOOM!', '#ef4444');
      DuoArena.SFX.explode();
      for (var i = 0; i < items.length; i++) {
        var o = items[i];
        if (!o.alive || o === tntItem) continue;
        if (Math.hypot(o.x - tntItem.x, o.y - tntItem.y) < 120) {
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
      if (m.state === 'swing') {
        m.angle += m.angDir * m.angSpd * dt;
        if (m.angle > Math.PI - 0.22) { m.angle = Math.PI - 0.22; m.angDir = -1; }
        if (m.angle < 0.22) { m.angle = 0.22; m.angDir = 1; }
      } else if (m.state === 'extend') {
        m.len += 555 * dt;
        m.crankAng += 12 * dt;
        var hx = m.x + Math.cos(m.angle) * m.len;
        var hy = m.y + Math.sin(m.angle) * m.len;
        if (hx < 18 || hx > W - 18 || hy > H - 14 || m.len >= m.maxLen) {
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
                burst(it.x, it.y, '#fde68a', 8, 0);
                DuoArena.SFX.hit();
              }
              break;
            }
          }
        }
      } else if (m.state === 'retract') {
        var spd = 580;
        if (m.grabbed) {
          var boost = (m.strengthTimer > 0 ? 1.8 : 1) * (m.permStrength ? 1.65 : 1);
          spd = Math.max(76, (475 / m.grabbed.weight) * boost);
        }
        m.len -= spd * dt;
        m.crankAng -= (spd / 45) * dt;
        if (m.grabbed) {
          m.grabbed.x = m.x + Math.cos(m.angle) * (m.len + m.grabbed.r * 0.52);
          m.grabbed.y = m.y + Math.sin(m.angle) * (m.len + m.grabbed.r * 0.52);
        }
        if (m.len <= 46) {
          m.len = 46;
          m.state = 'swing';
          if (m.grabbed) {
            var got = m.grabbed;
            got.alive = false;
            got.grabbedBy = 0;
            m.grabbed = null;
            var earned = got.val;
            if (got.type === 'bag') {
              var roll = Math.random();
              if (m.clover || roll < 0.48) {
                earned = (m.clover ? 520 : 340) + Math.floor(Math.random() * 440);
                addFloat(m.x, m.y + 24, '🎁 +$' + earned + '!', '#fde047');
              } else if (roll < 0.78) {
                m.strengthTimer = 14;
                earned = 140;
                addFloat(m.x, m.y + 24, '💪 SIÊU SỨC MẠNH!', '#34d399');
              } else {
                m.dynamite = Math.min(6, m.dynamite + 1);
                earned = 150;
                addFloat(m.x, m.y + 24, '🧨 +1 MÌN & +$150!', '#fb923c');
              }
            } else {
              if ((got.type === 'diamond' || got.type === 'mole') && m.diamondPolish) {
                earned = Math.round(earned * 1.4);
              }
              if (got.type === 'rock' && m.rockBook) earned *= 3;
              if (got.type !== 'rock' && got.type !== 'bone') {
                m.streak++;
                var bonus = m.streak >= 3 ? Math.round(earned * 0.18) : 0;
                earned += bonus;
                addFloat(m.x, m.y + 24, '+$' + earned + (bonus ? ' 🔥' : ''), got.type === 'diamond' || got.type === 'mole' ? '#38bdf8' : '#fde047');
              } else {
                m.streak = 0;
                addFloat(m.x, m.y + 24, '+$' + earned, '#cbd5e1');
              }
            }
            m.score += earned;
            m.roundScore += earned;
            burst(m.x, m.y + 18, m.accent, 14, 0);
            DuoArena.SFX.gem();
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

      var tol = aiLevel === 'hard' ? 0.055 : (aiLevel === 'medium' ? 0.09 : 0.14);
      var dx = Math.cos(p2.angle), dy = Math.sin(p2.angle);
      var bestVal = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.alive || it.grabbedBy || it.type === 'rock' || it.type === 'tnt' || it.type === 'bone') continue;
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
            var score = (it.val || 360) / Math.max(1, it.weight);
            if (score > bestVal) bestVal = score;
          }
        }
      }
      var threshold = aiLevel === 'hard' ? 60 : (aiLevel === 'medium' ? 44 : 24);
      if (bestVal >= threshold) {
        triggerDrop(p2);
        p2.aiCooldown = aiLevel === 'hard' ? 0.12 : (aiLevel === 'medium' ? 0.25 : 0.45);
      }
    }

    function finishMatch() {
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
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 28);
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
      if (isGuest) return;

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
          if (it.x < 42) { it.x = 42; it.vx = Math.abs(it.vx); }
          if (it.x > W - 42) { it.x = W - 42; it.vx = -Math.abs(it.vx); }
        }
      }

      if (mode === 'ai') updateAI(dt);
      updateMiner(p1, dt);
      updateMiner(p2, dt);

      timeLeft -= dt;
      var anyValuable = false;
      for (var v = 0; v < items.length; v++) {
        if (items[v].alive && items[v].type !== 'rock' && items[v].type !== 'tnt' && items[v].type !== 'bone') { anyValuable = true; break; }
      }
      if (timeLeft <= 0 || !anyValuable) {
        timeLeft = Math.max(0, timeLeft);
        if (round < TOTAL_ROUNDS) {
          openBetweenRoundShop();
        } else {
          finishMatch();
        }
      }
      syncHUD(false);

      if (isHost) {
        netAccum += dt;
        if (netAccum >= 0.04) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'gm_st',
            r: round, t: Math.round(timeLeft * 10) / 10, w: winner,
            p1: [Math.round(p1.angle * 100), Math.round(p1.len), p1.score, p1.dynamite, (p1.strengthTimer > 0 || p1.permStrength) ? 1 : 0, p1.grabbed ? 1 : 0],
            p2: [Math.round(p2.angle * 100), Math.round(p2.len), p2.score, p2.dynamite, (p2.strengthTimer > 0 || p2.permStrength) ? 1 : 0, p2.grabbed ? 1 : 0],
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
      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath(); ctx.ellipse(3, it.r * 0.65, it.r * 0.9, it.r * 0.35, 0, 0, Math.PI * 2); ctx.fill();

      if (it.type.indexOf('gold') === 0) {
        var g = ctx.createRadialGradient(-it.r * 0.35, -it.r * 0.35, 2, 0, 0, it.r * 1.15);
        g.addColorStop(0, '#fef9c3'); g.addColorStop(0.38, '#facc15'); g.addColorStop(0.72, '#d97706'); g.addColorStop(1, '#78350f');
        ctx.fillStyle = g;
        ctx.beginPath();
        for (var a = 0; a < 8; a++) {
          var ang = (a / 8) * Math.PI * 2;
          var rad = it.r * (a % 2 === 0 ? 1.04 : 0.85);
          if (a === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        // Faceted inner highlight
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.45, -it.r * 0.15); ctx.lineTo(-it.r * 0.15, -it.r * 0.52);
        ctx.lineTo(it.r * 0.25, -it.r * 0.28); ctx.lineTo(-it.r * 0.08, 0.05 * it.r);
        ctx.closePath(); ctx.fill();
        // Animated glint star
        var glint = Math.max(0, Math.sin(animT * 3.5 + (it.phase || 0)) - 0.6) * 2.5;
        if (glint > 0.05) {
          ctx.fillStyle = 'rgba(255,255,255,' + glint.toFixed(2) + ')';
          var sx = -it.r * 0.25, sy = -it.r * 0.28, sz = it.r * 0.32 * glint;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + sz * 0.26, sy - sz * 0.26); ctx.lineTo(sx + sz, sy);
          ctx.lineTo(sx + sz * 0.26, sy + sz * 0.26); ctx.lineTo(sx, sy + sz);
          ctx.lineTo(sx - sz * 0.26, sy + sz * 0.26); ctx.lineTo(sx - sz, sy);
          ctx.lineTo(sx - sz * 0.26, sy - sz * 0.26); ctx.closePath(); ctx.fill();
        }
      } else if (it.type === 'diamond') {
        var dg = ctx.createLinearGradient(-it.r, -it.r, it.r, it.r);
        dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.35, '#7dd3fc'); dg.addColorStop(0.7, '#0284c7'); dg.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.65, -it.r * 0.85); ctx.lineTo(it.r * 0.65, -it.r * 0.85);
        ctx.lineTo(it.r * 1.15, -it.r * 0.15); ctx.lineTo(0, it.r * 1.12); ctx.lineTo(-it.r * 1.15, -it.r * 0.15);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6; ctx.stroke();
        // Facet lines
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-it.r * 1.15, -it.r * 0.15); ctx.lineTo(it.r * 1.15, -it.r * 0.15);
        ctx.moveTo(-it.r * 0.5, -it.r * 0.15); ctx.lineTo(0, it.r * 1.12);
        ctx.moveTo(it.r * 0.5, -it.r * 0.15); ctx.lineTo(0, it.r * 1.12);
        ctx.stroke();
      } else if (it.type === 'rock') {
        var rg = ctx.createRadialGradient(-it.r * 0.3, -it.r * 0.35, 3, 0, 0, it.r * 1.1);
        rg.addColorStop(0, '#94a3b8'); rg.addColorStop(0.55, '#475569'); rg.addColorStop(1, '#1e293b');
        ctx.fillStyle = rg;
        ctx.beginPath();
        for (var k = 0; k < 7; k++) {
          var ka = (k / 7) * Math.PI * 2 + 0.25;
          var kr = it.r * (k % 2 ? 0.86 : 1.03);
          if (k === 0) ctx.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
          else ctx.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-it.r * 0.35, -it.r * 0.2); ctx.lineTo(0, 0.1 * it.r); ctx.lineTo(it.r * 0.3, -it.r * 0.1); ctx.stroke();
      } else if (it.type === 'bone') {
        ctx.rotate(-0.35);
        ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-13, -4, 26, 8, 3); ctx.fill(); ctx.stroke();
        [[-13,-4],[-13,4],[13,-4],[13,4]].forEach(function (e) {
          ctx.beginPath(); ctx.arc(e[0], e[1], 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      } else if (it.type === 'bag') {
        var bgG = ctx.createRadialGradient(-5, -4, 2, 0, 4, it.r);
        bgG.addColorStop(0, '#d97706'); bgG.addColorStop(1, '#78350f');
        ctx.fillStyle = bgG;
        ctx.beginPath(); ctx.ellipse(0, 5, it.r * 0.92, it.r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.stroke();
        // Bag tied neck
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(4, -3); ctx.lineTo(-4, -3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '900 17px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 6);
      } else if (it.type === 'tnt') {
        // Wooden barrel with iron bands
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.roundRect(-it.r * 0.85, -it.r * 0.98, it.r * 1.7, it.r * 1.96, 5); ctx.fill();
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.fillRect(-it.r * 0.85, -it.r * 0.72, it.r * 1.7, 4);
        ctx.fillRect(-it.r * 0.85, it.r * 0.56, it.r * 1.7, 4);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(-it.r * 0.85, -7, it.r * 1.7, 14);
        ctx.fillStyle = '#7f1d1d'; ctx.font = '900 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('TNT', 0, 0);
        // Burning fuse spark
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -it.r * 0.98); ctx.quadraticCurveTo(6, -it.r * 1.4, 11, -it.r * 1.25); ctx.stroke();
        ctx.fillStyle = Math.sin(animT * 24) > 0 ? '#fef08a' : '#f97316';
        ctx.beginPath(); ctx.arc(11, -it.r * 1.25, 3.8, 0, Math.PI * 2); ctx.fill();
      } else if (it.type === 'mole') {
        var dir = it.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        var bob = Math.sin(animT * 14) * 2;
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.ellipse(0, 2 + bob * 0.4, it.r * 1.18, it.r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.5; ctx.stroke();
        // Little paws
        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.arc(-6 + bob, 11, 3.5, 0, Math.PI * 2); ctx.arc(7 - bob, 11, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(it.r * 1.0, 1, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -3, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(7.2, -3, 1.6, 0, Math.PI * 2); ctx.fill();
        // Sparkling diamond carried on head
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-2, -18); ctx.lineTo(6, -11); ctx.lineTo(-2, -4); ctx.lineTo(-10, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    function drawMiner(m) {
      ctx.save();
      // Wooden mine cart & steel winch frame
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.roundRect(m.x - 48, SURFACE_Y - 50, 96, 48, 8); ctx.fill();
      ctx.strokeStyle = m.col; ctx.lineWidth = 3; ctx.stroke();
      // Wood plank lines
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(m.x - 46, SURFACE_Y - 34); ctx.lineTo(m.x + 46, SURFACE_Y - 34);
      ctx.moveTo(m.x - 46, SURFACE_Y - 18); ctx.lineTo(m.x + 46, SURFACE_Y - 18); ctx.stroke();

      // Cart wheels
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(m.x - 28, SURFACE_Y - 3, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(m.x + 28, SURFACE_Y - 3, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Miner character (classic bearded prospector!)
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.arc(m.x, SURFACE_Y - 62, 12, 0, Math.PI * 2); ctx.fill();
      // Beard
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(m.x, SURFACE_Y - 56, 10, 0.1, Math.PI - 0.1); ctx.fill();
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(m.x - 4, SURFACE_Y - 64, 1.8, 0, Math.PI * 2); ctx.arc(m.x + 4, SURFACE_Y - 64, 1.8, 0, Math.PI * 2); ctx.fill();
      // Hardhat + headlamp
      ctx.fillStyle = m.col;
      ctx.beginPath(); ctx.arc(m.x, SURFACE_Y - 67, 15, Math.PI, 0); ctx.fill();
      ctx.fillRect(m.x - 17, SURFACE_Y - 68, 34, 4);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(m.x, SURFACE_Y - 75, 4.5, 0, Math.PI * 2); ctx.fill();

      // Rotating Winch Pulley Drum
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.crankAng);
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
      ctx.restore();

      // Label & Buff indicators
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.id === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2'), m.x - 24, SURFACE_Y - 22);
      if (m.strengthTimer > 0 || m.permStrength) {
        ctx.fillStyle = '#34d399'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
        ctx.fillText('💪 x2', m.x, SURFACE_Y - 88);
      }

      // Metallic chain rope
      var hx = m.x + Math.cos(m.angle) * m.len;
      var hy = m.y + Math.sin(m.angle) * m.len;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.setLineDash([]);

      // Articulated 3-prong mechanical claw (opens when extending, closes on grab!)
      var openAng = m.grabbed ? 0.28 : (m.state === 'extend' ? 0.62 : 0.45);
      ctx.translate(hx, hy);
      ctx.rotate(m.angle - Math.PI / 2);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // Left prong
      ctx.save(); ctx.rotate(openAng);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, 10); ctx.lineTo(-3, 18); ctx.stroke();
      ctx.restore();
      // Right prong
      ctx.save(); ctx.rotate(-openAng);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 10); ctx.lineTo(3, 18); ctx.stroke();
      ctx.restore();
      // Hub bolt
      ctx.fillStyle = m.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    function draw() {
      ctx.save();
      if (shakeMag > 0.2) {
        ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      }
      ctx.drawImage(bgCache, 0, 0);

      for (var i = 0; i < items.length; i++) {
        if (items[i].alive) drawItem(items[i]);
      }

      drawMiner(p1);
      drawMiner(p2);

      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r];
        var frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.75;
        ctx.strokeStyle = rg.col; ctx.lineWidth = 4;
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
        ctx.font = '800 18px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(fl.text, fl.x + 1.5, fl.y + 1.5);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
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

    function sendGuestAction(act) {
      if (isGuest) DuoArena.Net.send({ type: 'gm_in', act: act });
    }

    function onKeyDown(e) {
      if (destroyed || winner || inShop) return;
      if (['Space', 'ArrowDown', 'ArrowUp'].indexOf(e.code) !== -1) e.preventDefault();
      if (e.repeat) return;
      if (isGuest) {
        if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') sendGuestAction('drop');
        else if (e.code === 'ArrowUp' || e.code === 'KeyW') sendGuestAction('tnt');
        return;
      }
      if (mode === 'local') {
        if (e.code === 'KeyS' || e.code === 'Space') triggerDrop(p1);
        else if (e.code === 'KeyW') triggerDynamite(p1);
        else if (e.code === 'ArrowDown' || e.code === 'Enter') triggerDrop(p2);
        else if (e.code === 'ArrowUp') triggerDynamite(p2);
      } else {
        if (e.code === 'KeyS' || e.code === 'Space' || e.code === 'ArrowDown') triggerDrop(p1);
        else if (e.code === 'KeyW' || e.code === 'ArrowUp') triggerDynamite(p1);
      }
    }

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
          if (msg.act === 'drop') triggerDrop(p2);
          else if (msg.act === 'tnt') triggerDynamite(p2);
        } else if (msg.type === 'gm_restart') {
          restartMatch(false);
        } else if (isGuest && msg.type === 'gm_st') {
          round = msg.r || 1; timeLeft = msg.t || 0;
          rndEl.textContent = round + '/' + TOTAL_ROUNDS;
          if (goalEl) goalEl.textContent = '$' + (ROUND_GOALS[round] || 3800);
          if (msg.p1) { p1.angle = msg.p1[0] / 100; p1.len = msg.p1[1]; p1.score = msg.p1[2]; p1.dynamite = msg.p1[3]; p1.strengthTimer = msg.p1[4] ? 1 : 0; p1.grabbed = msg.p1[5] ? {} : null; }
          if (msg.p2) { p2.angle = msg.p2[0] / 100; p2.len = msg.p2[1]; p2.score = msg.p2[2]; p2.dynamite = msg.p2[3]; p2.strengthTimer = msg.p2[4] ? 1 : 0; p2.grabbed = msg.p2[5] ? {} : null; }
          if (msg.it) {
            items = msg.it.map(function (a) { return { id: a[0], type: a[1], x: a[2], y: a[3], r: a[4], vx: a[5], alive: true, grabbedBy: 0, phase: a[0] }; });
          }
          syncHUD(false);
          if (msg.w && !winner) { winner = msg.w; finishMatch(); }
        }
      });
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', resize);
    resize();
    startRound(1);
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. ĐẶT BOM KINH ĐIỂN 2.5D / BOMBERMAN ARENA (2–4P · CHUỖI NỔ · AI · ONLINE)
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
    var grid = [];
    var players = [], bombs = [], flames = [], powerups = [], particles = [];
    var winner = -1, elapsed = 0, sdStep = 0, sdTimer = 0, shakeMag = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0, b: 0 };
    var COLORS = ['#f97316', '#38bdf8', '#a855f7', '#22c55e'];
    var SPAWNS = [[1, 1], [COLS - 2, ROWS - 2], [COLS - 2, 1], [1, ROWS - 2]];

    // Offscreen grass/stone checkerboard floor cache
    var floorCache = document.createElement('canvas');
    floorCache.width = W; floorCache.height = H;
    var fCtx = floorCache.getContext('2d');
    for (var fr = 0; fr < ROWS; fr++) {
      for (var fc = 0; fc < COLS; fc++) {
        fCtx.fillStyle = (fr + fc) % 2 === 0 ? '#273549' : '#212e40';
        fCtx.fillRect(fc * TILE, fr * TILE, TILE, TILE);
        fCtx.strokeStyle = 'rgba(255,255,255,0.03)';
        fCtx.strokeRect(fc * TILE + 0.5, fr * TILE + 0.5, TILE - 1, TILE - 1);
      }
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group" id="bm-stats"></div>' +
          '<div class="subbar-group">' +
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
          '<span class="pill-stat" style="font-size:12px">P1: WASD + Space' + (mode === 'local' ? ' · P2: Mũi tên + Enter' : '') + '</span>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#bm-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#bm-overlay');
    var statsEl = container.querySelector('#bm-stats');
    var clockEl = container.querySelector('#bm-clock');
    var lastClockSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bm-wrap'), W, H, { hasControls: true, maxScale: 1.32 });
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

    function buildMap() {
      grid = new Array(COLS * ROWS).fill(0);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1 || (r % 2 === 0 && c % 2 === 0)) {
            setCell(c, r, 1);
          } else if (!isSpawnSafe(c, r) && Math.random() < 0.68) {
            setCell(c, r, 2);
          }
        }
      }
    }

    function makePlayers() {
      players = [];
      for (var i = 0; i < numPlayers; i++) {
        var sp = SPAWNS[i];
        var isBot = (mode === 'ai' && i > 0) || (mode === 'local' && i >= 2);
        players.push({
          id: i, x: (sp[0] + 0.5) * TILE, y: (sp[1] + 0.5) * TILE,
          col: COLORS[i], alive: true, isBot: isBot,
          maxBombs: 1, range: 2, speed: 158, shield: false,
          invuln: 0, dirX: 0, dirY: 1, aiCd: 0, walkT: 0
        });
      }
    }

    function renderStats() {
      var html = '';
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        html += '<span class="pill-stat" style="border-color:' + pl.col + ';opacity:' + (pl.alive ? '1' : '0.42') + '">' +
          (pl.alive ? '● ' : '☠ ') + P.name(mode, i + 1, null, numPlayers) +
          ' (💣' + pl.maxBombs + ' 🔥' + pl.range + (pl.shield ? ' 🛡️' : '') + ')</span>';
      }
      statsEl.innerHTML = html;
    }

    function restart(broadcast) {
      winner = -1; elapsed = 0; sdStep = 0; sdTimer = 0; shakeMag = 0;
      bombs = []; flames = []; powerups = []; particles = [];
      buildMap();
      makePlayers();
      overlay.classList.add('hidden');
      renderStats();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'bm_restart' });
    }

    function placeBomb(pl) {
      if (!pl || !pl.alive || winner >= 0) return;
      var active = 0;
      for (var i = 0; i < bombs.length; i++) if (bombs[i].owner === pl.id) active++;
      if (active >= pl.maxBombs) return;
      var c = Math.floor(pl.x / TILE), r = Math.floor(pl.y / TILE);
      for (var j = 0; j < bombs.length; j++) if (bombs[j].c === c && bombs[j].r === r) return;
      var pass = {};
      for (var k = 0; k < players.length; k++) {
        var o = players[k];
        if (o.alive && Math.floor(o.x / TILE) === c && Math.floor(o.y / TILE) === r) pass[o.id] = true;
      }
      bombs.push({ c: c, r: r, owner: pl.id, range: pl.range, fuse: 2.35, pass: pass });
      DuoArena.SFX.click();
    }

    function detonateBomb(b) {
      var idx = bombs.indexOf(b);
      if (idx !== -1) bombs.splice(idx, 1);
      shakeMag = Math.max(shakeMag, 7);
      DuoArena.SFX.explode();
      var dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
      flames.push({ c: b.c, r: b.r, life: 0.45, max: 0.45 });
      for (var d = 1; d < dirs.length; d++) {
        for (var step = 1; step <= b.range; step++) {
          var nc = b.c + dirs[d][0] * step;
          var nr = b.r + dirs[d][1] * step;
          var cell = cellAt(nc, nr);
          if (cell === 1) break;
          flames.push({ c: nc, r: nr, life: 0.45, max: 0.45 });
          for (var j = bombs.length - 1; j >= 0; j--) {
            if (bombs[j].c === nc && bombs[j].r === nr) detonateBomb(bombs[j]);
          }
          if (cell === 2) {
            setCell(nc, nr, 0);
            if (Math.random() < 0.36) {
              var roll = Math.random();
              var pType = roll < 0.34 ? 'bomb' : (roll < 0.68 ? 'range' : (roll < 0.88 ? 'speed' : 'shield'));
              powerups.push({ c: nc, r: nr, type: pType });
            }
            for (var p = 0; p < 10; p++) {
              particles.push({ x: (nc + 0.5) * TILE, y: (nr + 0.5) * TILE, vx: (Math.random() - 0.5) * 210, vy: (Math.random() - 0.5) * 210, life: 0.42, max: 0.42, col: p % 2 ? '#c2410c' : '#fb923c', sz: 4 + Math.random() * 4 });
            }
            break;
          }
        }
      }
    }

    function buildDangerMap() {
      var d = new Uint8Array(COLS * ROWS);
      for (var i = 0; i < flames.length; i++) d[flames[i].r * COLS + flames[i].c] = 2;
      for (var j = 0; j < bombs.length; j++) {
        var b = bombs[j];
        d[b.r * COLS + b.c] = 1;
        var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        for (var k = 0; k < 4; k++) {
          for (var s = 1; s <= b.range; s++) {
            var nc = b.c + dirs[k][0] * s, nr = b.r + dirs[k][1] * s;
            if (cellAt(nc, nr) !== 0) break;
            d[nr * COLS + nc] = 1;
          }
        }
      }
      return d;
    }

    function canStand(c, r, plId) {
      if (cellAt(c, r) !== 0) return false;
      for (var i = 0; i < bombs.length; i++) {
        if (bombs[i].c === c && bombs[i].r === r && !bombs[i].pass[plId]) return false;
      }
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
        if (Math.abs(pl.y - cy) < 16) pl.y += Math.sign(cy - pl.y) * Math.min(Math.abs(cy - pl.y), pl.speed * dt * 0.9);
      }
      if (!blocked(pl.x, ny)) pl.y = ny;
      else if (Math.abs(dy) > 0.5) {
        var cx = (Math.floor(pl.x / TILE) + 0.5) * TILE;
        if (Math.abs(pl.x - cx) < 16) pl.x += Math.sign(cx - pl.x) * Math.min(Math.abs(cx - pl.x), pl.speed * dt * 0.9);
      }

      var pc = Math.floor(pl.x / TILE), pr = Math.floor(pl.y / TILE);
      for (var b = 0; b < bombs.length; b++) {
        if (bombs[b].pass[pl.id] && (bombs[b].c !== pc || bombs[b].r !== pr)) {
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
          if (cellAt(pc + dirs[d][0], pr + dirs[d][1]) === 2) nearTarget = true;
        }
        for (var e = 0; e < players.length; e++) {
          var op = players[e];
          if (op !== pl && op.alive && Math.hypot(op.x - pl.x, op.y - pl.y) < TILE * 2.5) nearTarget = true;
        }
        if (nearTarget && pl.aiCd <= 0) {
          placeBomb(pl);
          pl.aiCd = 1.6;
        } else {
          movePlayer(pl, (W / 2 - pl.x) * 0.01, (H / 2 - pl.y) * 0.01, dt);
        }
      }
    }

    function checkWin() {
      var aliveList = players.filter(function (p) { return p.alive; });
      if (aliveList.length <= 1) {
        winner = aliveList.length === 1 ? aliveList[0].id : 99;
        DuoArena.SFX.win();
        var title = winner === 99 ? '💥 CÙNG NỔ — HÒA!' : ('🏆 ' + P.name(mode, winner + 1, null, numPlayers) + ' CHIẾN THẮNG!');
        overlay.innerHTML =
          '<div class="overlay-panel"><h3>' + title + '</h3>' +
          '<p>Trận đấu kéo dài <strong>' + Math.round(elapsed) + ' giây</strong>.</p>' +
          '<div class="overlay-actions"><button type="button" class="btn-primary" id="bm-rematch">Đặt bom tiếp</button></div></div>';
        overlay.classList.remove('hidden');
        overlay.querySelector('#bm-rematch').onclick = function () { restart(true); };
      }
    }

    function step(dt) {
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 24);
      for (var p = particles.length - 1; p >= 0; p--) {
        particles[p].x += particles[p].vx * dt; particles[p].y += particles[p].vy * dt; particles[p].life -= dt;
        if (particles[p].life <= 0) particles.splice(p, 1);
      }
      if (winner >= 0) return;

      if (isGuest) {
        netAccum += dt;
        if (netAccum >= 0.025) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'bm_in',
            u: (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0,
            d: (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0,
            l: (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0,
            r: (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0
          });
        }
        return;
      }

      elapsed += dt;
      var sec = Math.floor(elapsed);
      if (sec !== lastClockSec) { lastClockSec = sec; clockEl.textContent = sec + 's'; }

      if (elapsed > 60) {
        sdTimer += dt;
        if (sdTimer >= 0.65 && sdStep < 42) {
          sdTimer = 0;
          var ring = Math.floor(sdStep / 24);
          var cMin = 1 + ring, cMax = COLS - 2 - ring, rMin = 1 + ring, rMax = ROWS - 2 - ring;
          var pos = sdStep % 24;
          var sc = cMin, sr = rMin;
          if (pos < (cMax - cMin + 1)) { sc = cMin + pos; sr = rMin; }
          else if (pos < (cMax - cMin + 1) + (rMax - rMin)) { sc = cMax; sr = rMin + (pos - (cMax - cMin)); }
          else { sc = Math.max(cMin, cMax - (pos - (cMax - cMin) - (rMax - rMin))); sr = rMax; }
          if (sc > 0 && sc < COLS - 1 && sr > 0 && sr < ROWS - 1) {
            setCell(sc, sr, 1);
            for (var pi = 0; pi < players.length; pi++) {
              if (players[pi].alive && Math.floor(players[pi].x / TILE) === sc && Math.floor(players[pi].y / TILE) === sr) {
                players[pi].alive = false; DuoArena.SFX.die(); renderStats();
              }
            }
          }
          sdStep++;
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
      }

      var danger = buildDangerMap();
      for (var bi = 0; bi < players.length; bi++) {
        if (players[bi].alive && players[bi].isBot) updateBot(players[bi], danger, dt);
      }

      for (var b = bombs.length - 1; b >= 0; b--) {
        bombs[b].fuse -= dt;
        if (bombs[b].fuse <= 0) detonateBomb(bombs[b]);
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
            if (tp === 'bomb') pl.maxBombs = Math.min(5, pl.maxBombs + 1);
            else if (tp === 'range') pl.range = Math.min(6, pl.range + 1);
            else if (tp === 'speed') pl.speed = Math.min(250, pl.speed + 26);
            else if (tp === 'shield') pl.shield = true;
            powerups.splice(u, 1);
            DuoArena.SFX.gem();
            changedStats = true;
          }
        }
        if (pl.invuln <= 0) {
          for (var fl = 0; fl < flames.length; fl++) {
            if (flames[fl].c === pc && flames[fl].r === pr) {
              if (pl.shield) {
                pl.shield = false; pl.invuln = 1.2; DuoArena.SFX.bounce(); changedStats = true;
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
        if (netAccum >= 0.04) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'bm_st', e: Math.round(elapsed), w: winner, g: grid,
            pl: players.map(function (x) { return [Math.round(x.x), Math.round(x.y), x.alive ? 1 : 0, x.maxBombs, x.range, x.shield ? 1 : 0]; }),
            bm: bombs.map(function (x) { return [x.c, x.r, Math.round(x.fuse * 10)]; }),
            fl: flames.map(function (x) { return [x.c, x.r]; }),
            pu: powerups.map(function (x) { return [x.c, x.r, x.type]; })
          });
        }
      }
    }

    function draw() {
      var now = performance.now();
      ctx.save();
      if (shakeMag > 0.2) ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);

      ctx.drawImage(floorCache, 0, 0);

      // 2.5D Extruded Tiles with Cast Shadows
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = r * TILE;
          var cell = cellAt(c, r);
          if (cell === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.fillRect(x + 4, y + 7, TILE - 2, TILE - 2);
            // Front bevel
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.roundRect(x + 1, y + 1, TILE - 2, TILE - 2, 5); ctx.fill();
            // Top steel face
            var sg = ctx.createLinearGradient(x, y, x, y + TILE - 8);
            sg.addColorStop(0, '#94a3b8'); sg.addColorStop(1, '#475569');
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.roundRect(x + 2, y + 1, TILE - 4, TILE - 9, 4); ctx.fill();
            // Corner rivets
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(x + 6, y + 5, 3, 3); ctx.fillRect(x + TILE - 9, y + 5, 3, 3);
            ctx.fillRect(x + 6, y + TILE - 13, 3, 3); ctx.fillRect(x + TILE - 9, y + TILE - 13, 3, 3);
          } else if (cell === 2) {
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.fillRect(x + 5, y + 7, TILE - 4, TILE - 4);
            // Front brick edge
            ctx.fillStyle = '#7c2d12';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 4); ctx.fill();
            // Top brick face
            ctx.fillStyle = '#c2410c';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 10, 4); ctx.fill();
            ctx.strokeStyle = '#431407'; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 2, y + TILE * 0.44); ctx.lineTo(x + TILE - 2, y + TILE * 0.44);
            ctx.moveTo(x + TILE / 2, y + 2); ctx.lineTo(x + TILE / 2, y + TILE * 0.44);
            ctx.moveTo(x + TILE / 4, y + TILE * 0.44); ctx.lineTo(x + TILE / 4, y + TILE - 8);
            ctx.moveTo(x + TILE * 0.75, y + TILE * 0.44); ctx.lineTo(x + TILE * 0.75, y + TILE - 8);
            ctx.stroke();
          }
        }
      }

      // Floating glowing powerups
      var puIcon = { bomb: '💣', range: '🔥', speed: '⚡', shield: '🛡️' };
      var puCol = { bomb: '#f97316', range: '#ef4444', speed: '#eab308', shield: '#38bdf8' };
      var bobPu = Math.sin(now * 0.007) * 3;
      for (var u = 0; u < powerups.length; u++) {
        var pu = powerups[u];
        var px = (pu.c + 0.5) * TILE, py = (pu.r + 0.5) * TILE + bobPu;
        ctx.save();
        ctx.shadowColor = puCol[pu.type] || '#fff'; ctx.shadowBlur = 14;
        ctx.fillStyle = puCol[pu.type] || '#fff';
        ctx.beginPath(); ctx.roundRect(px - 16, py - 16, 32, 32, 8); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(puIcon[pu.type] || '★', px, py + 1);
        ctx.restore();
      }

      // Glossy 3D Bombs with sputtering fuse
      for (var b = 0; b < bombs.length; b++) {
        var bm = bombs[b];
        var bx = (bm.c + 0.5) * TILE, by = (bm.r + 0.5) * TILE;
        var spdP = bm.fuse < 0.7 ? 0.032 : 0.014;
        var pulse = 1 + Math.sin(now * spdP) * 0.12;
        ctx.save(); ctx.translate(bx, by);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath(); ctx.ellipse(0, 14, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.scale(pulse, pulse);
        var bg = ctx.createRadialGradient(-5, -5, 2, 0, 2, 17);
        bg.addColorStop(0, '#475569'); bg.addColorStop(0.55, '#0f172a'); bg.addColorStop(1, '#020617');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 2, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = bm.fuse < 0.7 ? '#ef4444' : '#64748b'; ctx.lineWidth = 2.5; ctx.stroke();
        // Fuse & spark
        ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(2, -13); ctx.quadraticCurveTo(9, -20, 12, -14); ctx.stroke();
        ctx.fillStyle = Math.sin(now * 0.04) > 0 ? '#fef08a' : '#f97316';
        ctx.beginPath(); ctx.arc(12, -14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Multi-layered plasma blast flames
      for (var f = 0; f < flames.length; f++) {
        var fl = flames[f];
        var fx = fl.c * TILE, fy = fl.r * TILE;
        var alpha = Math.min(1, (fl.life / (fl.max || 0.45)) * 1.4);
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ea580c';
        ctx.beginPath(); ctx.roundRect(fx + 2, fy + 2, TILE - 4, TILE - 4, 10); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.roundRect(fx + 8, fy + 8, TILE - 16, TILE - 16, 8); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(fx + 16, fy + 16, TILE - 32, TILE - 32, 6); ctx.fill();
        ctx.restore();
      }

      // 2.5D Bomberman Characters
      for (var i = 0; i < players.length; i++) {
        var pl = players[i];
        if (!pl.alive) continue;
        var stepBob = Math.sin(pl.walkT || 0) * 2.5;
        ctx.save();
        ctx.translate(pl.x, pl.y);
        // Drop shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(0, 15, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -Math.abs(stepBob));
        if (pl.shield) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
        }
        // Antenna pom-pom
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -23); ctx.stroke();
        ctx.fillStyle = pl.col; ctx.beginPath(); ctx.arc(0, -24, 4.5, 0, Math.PI * 2); ctx.fill();
        // Helmet sphere with 3D shading
        var hg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18);
        hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.35, pl.col); hg.addColorStop(1, '#0f172a');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();
        // Visor face
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-10, -6, 20, 11, 5); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(-4, -0.5, 2.4, 3.6, 0, 0, Math.PI * 2); ctx.ellipse(4, -0.5, 2.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      for (var pt = 0; pt < particles.length; pt++) {
        var prt = particles[pt];
        ctx.globalAlpha = Math.max(0, prt.life / (prt.max || 0.42));
        ctx.fillStyle = prt.col;
        ctx.fillRect(prt.x - 3, prt.y - 3, prt.sz || 6, prt.sz || 6);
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

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat || winner >= 0) return;
      if (isGuest) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') DuoArena.Net.send({ type: 'bm_bomb' });
        return;
      }
      if (e.code === 'Space' || e.code === 'KeyE') placeBomb(players[0]);
      else if (mode === 'local' && (e.code === 'Enter' || e.code === 'Slash')) placeBomb(players[1]);
    }
    function onKeyUp(e) { keys[e.code] = false; }

    container.querySelectorAll('[data-bmk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.bmk];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var bombBtn = container.querySelector('#bm-btn-bomb');
    if (bombBtn) bombBtn.onclick = function () { bombBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'bm_bomb' }); else placeBomb(players[0]); };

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
        else if (isHost && msg.type === 'bm_bomb') { placeBomb(players[1]); }
        else if (msg.type === 'bm_restart') { restart(false); }
        else if (isGuest && msg.type === 'bm_st') {
          elapsed = msg.e || 0; clockEl.textContent = elapsed + 's';
          if (msg.g) grid = msg.g;
          if (msg.pl) {
            for (var i = 0; i < msg.pl.length && i < players.length; i++) {
              players[i].x = msg.pl[i][0]; players[i].y = msg.pl[i][1]; players[i].alive = !!msg.pl[i][2];
              players[i].maxBombs = msg.pl[i][3]; players[i].range = msg.pl[i][4]; players[i].shield = !!msg.pl[i][5];
            }
          }
          bombs = (msg.bm || []).map(function (a) { return { c: a[0], r: a[1], fuse: a[2] / 10 }; });
          flames = (msg.fl || []).map(function (a) { return { c: a[0], r: a[1], life: 0.3, max: 0.45 }; });
          powerups = (msg.pu || []).map(function (a) { return { c: a[0], r: a[1], type: a[2] }; });
          renderStats();
          if (msg.w >= 0 && winner < 0) { winner = msg.w; checkWin(); }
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

  /* =========================================================================
     3. THOÁT KHỎI BÀ NGOẠI 3D / GRANNY 3D RAYCASTING + 2.5D (BFS AI · 5 NGÀY)
     ========================================================================= */
  DuoArena.createGrannyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 960, H = 580;
    var MAX_DAYS = 5;
    var day = 1, outcome = 0;
    var view3D = mode !== 'local'; // TRUE 3D First-Person by default for AI & Online!
    var daySplashTimer = 1.8, animT = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0, s: 0, rot: 0 };

    // Grid-based Victorian House (24 x 15 cells, each cell = 40px -> 960x600 world, clamped cleanly)
    // 0: floor, 1: Victorian wallpaper wall, 2: Wood-paneled wall, 3: Front Exit Door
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

    // BFS Grid Pathfinding so Granny & AI Teammate NEVER get stuck on walls!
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
      { id: 'master', name: 'Chìa Chính', icon: '🔑', lock: 'master', col: '#facc15', msg: 'Đã mở khóa chính — THOÁT RA NGOÀI!' }
    ];

    var items = [], noises = [], traps = [], floats = [];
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
            '<span class="status-banner" id="gr-hint">W/S tiến lùi · A/D xoay (3D) · E nhặt/mở/trốn · F đánh lạc hướng · Shift đi êm</span>' +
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
          '<button type="button" class="btn-sm btn-go" id="gr-btn-act">✋ Nhặt / Trốn / Mở (E)</button>' +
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
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#gr-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.5, max: 1.5 });
    }

    function emitNoise(x, y, radius) {
      noises.push({ x: x, y: y, r: 8, maxR: radius, life: 0.9, max: 0.9 });
      if (Math.hypot(granny.x - x, granny.y - y) < radius * 2.2) {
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
      if (moved) ent.bob = (ent.bob || 0) + dt * (spd * 0.08);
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
      invEl.textContent = 'P1: ' + i1 + ' · P2: ' + i2;
    }

    function spawnDay() {
      p1.x = 140; p1.y = 460; p1.ang = -Math.PI / 2; p1.hiding = false; p1.trapped = 0;
      p2.x = 200; p2.y = 460; p2.ang = -Math.PI / 2; p2.hiding = false; p2.trapped = 0;
      granny.x = 780; granny.y = 140; granny.state = 'patrol'; granny.wp = 2; granny.alertTimer = 0; granny.trapCd = 8;
      traps = [];
      noises = [];
      daySplashTimer = 1.6;
      updateHud();
    }

    function restart(broadcast) {
      day = 1; outcome = 0;
      doorLocks = { plank: true, wire: true, padlock: true, master: true };
      p1 = { id: 1, x: 140, y: 460, r: 12, ang: -Math.PI / 2, col: '#38bdf8', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, bob: 0 };
      p2 = { id: 2, x: 200, y: 460, r: 12, ang: -Math.PI / 2, col: '#f97316', carry: null, hiding: false, trapped: 0, noiseCd: 0, lureCd: 0, bob: 0, isBot: mode === 'ai' };
      granny = { x: 780, y: 140, r: 14, ang: Math.PI, state: 'patrol', wp: 2, targetX: 480, targetY: 140, alertTimer: 0, trapCd: 8, bob: 0 };

      var spots = [
        { x: 140, y: 120 }, { x: 820, y: 120 }, { x: 800, y: 460 }, { x: 480, y: 500 },
        { x: 220, y: 200 }, { x: 740, y: 380 }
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
      if (pl.hiding) { pl.hiding = false; DuoArena.SFX.click(); return; }
      for (var h = 0; h < HIDERS.length; h++) {
        var hd = HIDERS[h];
        if (Math.hypot(pl.x - (hd.x + hd.w / 2), pl.y - (hd.y + hd.h / 2)) < 54) {
          pl.hiding = true;
          pl.x = hd.x + hd.w / 2; pl.y = hd.y + hd.h / 2;
          DuoArena.SFX.flip();
          addFloat(pl.x, pl.y - 20, '🤫 Đã trốn trong ' + hd.label + '!', '#94a3b8');
          return;
        }
      }
      if (Math.hypot(pl.x - (DOOR.x + DOOR.w / 2), pl.y - (DOOR.y + DOOR.h + 10)) < 76) {
        if (pl.carry && doorLocks[pl.carry.lock]) {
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
          addFloat(pl.x, pl.y - 16, 'Cần đúng dụng cụ mở Cửa Chính!', '#fbbf24');
        }
      }
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.used || it.heldBy) continue;
        if (Math.hypot(pl.x - it.x, pl.y - it.y) < 48) {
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
      if (distG < 145) {
        if (!p2.hiding) {
          // Run toward farthest waypoint using BFS so AI never gets stuck!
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
      if (p2.hiding && distG > 210) p2.hiding = false;
      if (p2.hiding) return;

      if (p2.carry) {
        var tx = DOOR.x + DOOR.w / 2, ty = DOOR.y + 56;
        if (Math.hypot(p2.x - tx, p2.y - ty) < 58) doInteract(p2);
        else {
          var nextD = bfsNextStep(p2.x, p2.y, tx, ty);
          moveEntity(p2, nextD.x - p2.x, nextD.y - p2.y, 120, dt, false);
        }
      } else {
        var best = null, bestD = 9999;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (it.used || it.heldBy) continue;
          var d = Math.hypot(it.x - p2.x, it.y - p2.y);
          if (d < bestD) { bestD = d; best = it; }
        }
        if (best) {
          if (bestD < 38) doInteract(p2);
          else {
            var nextI = bfsNextStep(p2.x, p2.y, best.x, best.y);
            moveEntity(p2, nextI.x - p2.x, nextI.y - p2.y, 118, dt, false);
          }
        }
      }
    }

    function step(dt) {
      animT += dt;
      if (daySplashTimer > 0) daySplashTimer = Math.max(0, daySplashTimer - dt);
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
        netAccum += dt;
        if (netAccum >= 0.03) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'gr_in',
            u: (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0,
            d: (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0,
            l: (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0,
            r: (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0,
            s: (keys['ShiftLeft'] || keys['ShiftRight']) ? 1 : 0,
            v3: view3D ? 1 : 0
          });
        }
        return;
      }

      function handlePlayerMove(pl, u, d, l, r, sneak, is3DCtrl) {
        if (pl.lureCd > 0) pl.lureCd = Math.max(0, pl.lureCd - dt);
        if (pl.noiseCd > 0) pl.noiseCd = Math.max(0, pl.noiseCd - dt);
        if (pl.trapped > 0) { pl.trapped = Math.max(0, pl.trapped - dt); return; }
        if (pl.hiding) return;
        var spd = sneak ? 82 : 154;
        var moved = false;
        if (is3DCtrl) {
          if (l) pl.ang -= 2.35 * dt;
          if (r) pl.ang += 2.35 * dt;
          var fwd = (u ? 1 : 0) - (d ? 1 : 0);
          if (fwd !== 0) {
            moved = moveEntity(pl, Math.cos(pl.ang) * fwd, Math.sin(pl.ang) * fwd, spd, dt, true);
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
      handlePlayerMove(p1, u1, d1, l1, r1, !!(keys['ShiftLeft'] || keys['ShiftRight']), view3D);

      if (mode === 'local') {
        handlePlayerMove(p2, !!keys['ArrowUp'], !!keys['ArrowDown'], !!keys['ArrowLeft'], !!keys['ArrowRight'], !!keys['Slash'], false);
      } else if (isHost) {
        handlePlayerMove(p2, !!guestKeys.u, !!guestKeys.d, !!guestKeys.l, !!guestKeys.r, !!guestKeys.s, !!guestKeys.v3);
      } else if (p2.isBot) {
        updateTeammateAI(dt);
      }

      // Granny AI with BFS Pathfinding & Fine LOS!
      granny.trapCd -= dt;
      if (granny.trapCd <= 0 && traps.length < 3) {
        granny.trapCd = 12;
        traps.push({ x: granny.x, y: granny.y });
      }
      var seen = null, seenDist = 9999;
      [p1, p2].forEach(function (pl) {
        if (pl.hiding) return;
        var d = Math.hypot(pl.x - granny.x, pl.y - granny.y);
        if (d < 210 && hasFineLOS(granny.x, granny.y, pl.x, pl.y) && d < seenDist) {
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

      var gSpd = granny.state === 'chase' ? 126 : (granny.state === 'investigate' ? 112 : 86);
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

      // Single-catch-per-frame guard (fixes double day skip bug!)
      var caughtNow = false;
      [p1, p2].forEach(function (pl) {
        if (caughtNow || pl.hiding) return;
        if (Math.hypot(pl.x - granny.x, pl.y - granny.y) < pl.r + granny.r) {
          caughtNow = true;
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

      if (isHost) {
        netAccum += dt;
        if (netAccum >= 0.04) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'gr_st', d: day, o: outcome, lk: doorLocks,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hiding ? 1 : 0, p1.carry ? p1.carry.id : '', Math.round(p1.ang * 100)],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hiding ? 1 : 0, p2.carry ? p2.carry.id : '', Math.round(p2.ang * 100)],
            g: [Math.round(granny.x), Math.round(granny.y), granny.state],
            it: items.map(function (x) { return [x.id, Math.round(x.x), Math.round(x.y), x.heldBy, x.used ? 1 : 0]; }),
            tr: traps.map(function (x) { return [Math.round(x.x), Math.round(x.y)]; })
          });
        }
      }
    }

    /* --- TRUE 3D FIRST-PERSON RAYCASTING RENDERER --- */
    function draw3D() {
      var viewer = isGuest ? p2 : p1;
      var bobOff = Math.sin(viewer.bob || 0) * 5;
      var halfH = H / 2 + bobOff;

      // Ceiling & Floor gradients (Victorian haunted attic atmosphere)
      var ceilG = ctx.createLinearGradient(0, 0, 0, halfH);
      ceilG.addColorStop(0, '#09090b'); ceilG.addColorStop(1, '#1c1917');
      ctx.fillStyle = ceilG; ctx.fillRect(0, 0, W, halfH);

      var flrG = ctx.createLinearGradient(0, halfH, 0, H);
      flrG.addColorStop(0, '#1c1917'); flrG.addColorStop(0.5, '#292018'); flrG.addColorStop(1, '#3b281c');
      ctx.fillStyle = flrG; ctx.fillRect(0, halfH, W, H - halfH);

      // Raycast 240 vertical strips (4px wide -> silky 60fps!)
      var RAYS = 240, STRIP_W = W / RAYS, FOV = 1.15;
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

        // Texture coordinate for Victorian striped wallpaper & paneling
        var wallX = side === 0 ? (vy + rawDist * rdy) : (vx + rawDist * rdx);
        wallX -= Math.floor(wallX);
        var stripe = Math.floor(wallX * 8) % 2 === 0;

        // Flashlight beam cone boosts center rays!
        var centerBoost = Math.max(0, 1 - Math.abs(camX) * 1.15);
        var fog = Math.max(0.08, Math.min(1, (1.25 - perpDist / 10.5) + centerBoost * 0.25));
        if (side === 1) fog *= 0.78;

        var rC, gC, bC;
        if (hit === 3) {
          // Front Exit Door!
          var allOpen = !doorLocks.plank && !doorLocks.wire && !doorLocks.padlock && !doorLocks.master;
          rC = allOpen ? 34 : 138; gC = allOpen ? 197 : 62; bC = allOpen ? 94 : 26;
        } else if (hit === 2) {
          // Dark walnut room divider
          rC = stripe ? 92 : 76; gC = stripe ? 64 : 52; bC = stripe ? 44 : 36;
        } else {
          // Aged Victorian wallpaper
          rC = stripe ? 88 : 74; gC = stripe ? 78 : 66; bC = stripe ? 62 : 52;
        }

        var xPos = i * STRIP_W;
        ctx.fillStyle = 'rgb(' + Math.round(rC * fog) + ',' + Math.round(gC * fog) + ',' + Math.round(bC * fog) + ')';
        ctx.fillRect(xPos, wallTop, STRIP_W + 0.6, wallH);

        // Wainscoting dark wood baseboard on lower 28% of wall
        if (hit !== 3) {
          ctx.fillStyle = 'rgba(20, 12, 8, ' + (0.45 * fog).toFixed(2) + ')';
          ctx.fillRect(xPos, wallTop + wallH * 0.72, STRIP_W + 0.6, wallH * 0.28);
        } else {
          // Wooden planks across locked exit door
          if (doorLocks.plank) {
            ctx.fillStyle = 'rgba(180, 110, 40, ' + fog.toFixed(2) + ')';
            ctx.fillRect(xPos, wallTop + wallH * 0.34, STRIP_W + 0.6, wallH * 0.09);
            ctx.fillRect(xPos, wallTop + wallH * 0.58, STRIP_W + 0.6, wallH * 0.09);
          }
        }
      }

      // Collect 3D Billboard Sprites (Granny, Teammate, Items, Bear Traps, Closets)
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
      // Sort back-to-front (painter's algorithm)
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
        var fogA = Math.max(0.18, Math.min(1, 1.15 - perp / 10));

        ctx.save();
        ctx.globalAlpha = fogA;
        if (sp.kind === 'granny') {
          var gBob = Math.sin(animT * 9) * sz * 0.03;
          var gy = halfH + gBob;
          // Eerie tattered gown
          ctx.fillStyle = granny.state === 'chase' ? '#450a0a' : '#27272a';
          ctx.beginPath();
          ctx.moveTo(screenX, gy - sz * 0.26);
          ctx.lineTo(screenX - sz * 0.24, gy + sz * 0.48);
          ctx.lineTo(screenX + sz * 0.24, gy + sz * 0.48);
          ctx.closePath(); ctx.fill();
          // Raised wooden bat
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = Math.max(3, sz * 0.045); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(screenX + sz * 0.18, gy + sz * 0.05); ctx.lineTo(screenX + sz * 0.34, gy - sz * 0.26); ctx.stroke();
          // Pale ghostly head & white hair bun
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.arc(screenX, gy - sz * 0.28, sz * 0.14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(screenX, gy - sz * 0.4, sz * 0.08, 0, Math.PI * 2); ctx.fill();
          // Glowing red eyes
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(screenX - sz * 0.045, gy - sz * 0.3, Math.max(2, sz * 0.025), 0, Math.PI * 2);
          ctx.arc(screenX + sz * 0.045, gy - sz * 0.3, Math.max(2, sz * 0.025), 0, Math.PI * 2);
          ctx.fill();
        } else if (sp.kind === 'item') {
          var fy = halfH + sz * 0.25 + Math.sin(animT * 4 + sp.x) * sz * 0.04;
          var rad = Math.max(10, sz * 0.16);
          var gl = ctx.createRadialGradient(screenX, fy, 2, screenX, fy, rad * 1.6);
          gl.addColorStop(0, sp.item.col); gl.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(screenX, fy, rad * 1.6, 0, Math.PI * 2); ctx.fill();
          ctx.font = Math.max(16, Math.round(sz * 0.28)) + 'px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(sp.item.icon, screenX, fy);
        } else if (sp.kind === 'trap') {
          var ty = halfH + sz * 0.42;
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(screenX, ty, sz * 0.18, sz * 0.06, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (sp.kind === 'hider') {
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2;
          ctx.fillRect(screenX - sz * 0.2, halfH - sz * 0.28, sz * 0.4, sz * 0.76);
          ctx.strokeRect(screenX - sz * 0.2, halfH - sz * 0.28, sz * 0.4, sz * 0.76);
        } else if (sp.kind === 'mate') {
          ctx.fillStyle = sp.col;
          ctx.beginPath(); ctx.roundRect(screenX - sz * 0.15, halfH - sz * 0.15, sz * 0.3, sz * 0.6, 8); ctx.fill();
          ctx.fillStyle = '#fed7aa';
          ctx.beginPath(); ctx.arc(screenX, halfH - sz * 0.24, sz * 0.11, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Hiding inside closet shutter slats overlay
      if (viewer.hiding) {
        ctx.fillStyle = 'rgba(10, 8, 6, 0.78)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (var sl = 40; sl < H; sl += 52) ctx.fillRect(0, sl, W, 16);
        ctx.fillStyle = '#fde68a'; ctx.font = '800 22px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🤫 ĐANG TRỐN TRONG TỦ — Bấm E để ra ngoài', W / 2, H - 54);
      }

      // Flashlight vignette + Crimson heartbeat danger pulse when Granny is near!
      var gDist = Math.hypot(granny.x - viewer.x, granny.y - viewer.y);
      var danger = Math.max(0, 1 - gDist / 260);
      var vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, W * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      if (danger > 0.1) {
        var pulseR = 0.25 + Math.abs(Math.sin(animT * (5 + danger * 7))) * 0.45 * danger;
        vig.addColorStop(1, 'rgba(185, 28, 28, ' + pulseR.toFixed(2) + ')');
      } else {
        vig.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
      }
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      // Center crosshair & held item HUD
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2); ctx.stroke();
      if (viewer.carry) {
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 84, H - 56, 168, 42, 12); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 15px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Đang cầm: ' + viewer.carry.icon + ' ' + viewer.carry.name, W / 2, H - 30);
      }

      // Corner Minimap Radar (top-right)
      var mmS = 0.17, mx = W - GW * CELL * mmS - 14, my = 14;
      ctx.save();
      ctx.translate(mx, my);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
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
      // Items on minimap
      items.forEach(function (it) {
        if (!it.used && !it.heldBy) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(it.x * mmS, it.y * mmS, 3, 0, Math.PI * 2); ctx.fill();
        }
      });
      // Viewer arrow
      ctx.fillStyle = viewer.col;
      ctx.beginPath(); ctx.arc(viewer.x * mmS, viewer.y * mmS, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(viewer.x * mmS, viewer.y * mmS);
      ctx.lineTo((viewer.x + Math.cos(viewer.ang) * 28) * mmS, (viewer.y + Math.sin(viewer.ang) * 28) * mmS); ctx.stroke();
      // Granny ping when chasing or close
      if (granny.state === 'chase' || gDist < 260) {
        ctx.fillStyle = '#ef4444';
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

      // 2.5D Extruded Grid Walls & Front Door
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
        ctx.fillStyle = 'rgba(250,204,21,0.24)';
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
      aura.addColorStop(0, granny.state === 'chase' ? 'rgba(220,38,38,0.48)' : 'rgba(168,85,247,0.25)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(0, 0, granny.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = granny.state === 'chase' ? '#ef4444' : '#7e22ce'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(-4.5, -2.5, 2.5, 0, Math.PI * 2); ctx.arc(4.5, -2.5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(granny.state === 'chase' ? '❗ BÀ NGOẠI' : '👵', 0, -21);
      ctx.restore();
    }

    function draw() {
      if (view3D) draw3D(); else draw25D();

      // Floating notices (centered nicely in 3D mode)
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 17px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        var fx = view3D ? W / 2 : fl.x;
        var fy = view3D ? (110 + f * 26 - (1 - fl.life / fl.max) * 24) : fl.y;
        ctx.fillStyle = '#09090b'; ctx.fillText(fl.text, fx + 1.5, fy + 1.5);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fx, fy);
      }
      ctx.globalAlpha = 1;

      // Iconic Granny "DAY X" horror transition banner
      if (daySplashTimer > 0 && !outcome) {
        var a = Math.min(1, daySplashTimer * 1.4);
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (a * 0.72).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#dc2626'; ctx.font = '900 54px serif'; ctx.textAlign = 'center';
        ctx.fillText('NGÀY ' + day, W / 2, H / 2 - 8);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Tìm Búa, Kìm & 2 Chìa để phá khóa Cửa Chính...', W / 2, H / 2 + 32);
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

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat || outcome) return;
      if (e.code === 'KeyV') { toggleView(); return; }
      if (isGuest) {
        if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') DuoArena.Net.send({ type: 'gr_act', a: 'use' });
        else if (e.code === 'KeyF' || e.code === 'Slash') DuoArena.Net.send({ type: 'gr_act', a: 'lure' });
        return;
      }
      if (e.code === 'KeyE' || e.code === 'Space') doInteract(p1);
      else if (e.code === 'KeyF') doLure(p1);
      else if (mode === 'local' && e.code === 'Enter') doInteract(p2);
      else if (mode === 'local' && e.code === 'Period') doLure(p2);
    }
    function onKeyUp(e) { keys[e.code] = false; }

    // Drag canvas horizontally to look around in 3D mode!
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

    container.querySelectorAll('[data-grk]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.grk];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var actBtn = container.querySelector('#gr-btn-act');
    var lureBtn = container.querySelector('#gr-btn-lure');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'gr_act', a: 'use' }); else doInteract(p1); };
    if (lureBtn) lureBtn.onclick = function () { lureBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'gr_act', a: 'lure' }); else doLure(p1); };
    if (viewBtn) viewBtn.onclick = function () { viewBtn.blur(); toggleView(); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'gr_in') guestKeys = msg;
        else if (isHost && msg.type === 'gr_act') { if (msg.a === 'use') doInteract(p2); else doLure(p2); }
        else if (msg.type === 'gr_restart') restart(false);
        else if (isGuest && msg.type === 'gr_st') {
          if (msg.d !== day) daySplashTimer = 1.4;
          day = msg.d || 1;
          if (msg.lk) doorLocks = msg.lk;
          if (msg.p1) { p1.x = msg.p1[0]; p1.y = msg.p1[1]; p1.hiding = !!msg.p1[2]; p1.ang = msg.p1[4] / 100; p1.carry = ITEM_DEFS.find(function (z) { return z.id === msg.p1[3]; }) || null; }
          if (msg.p2) { p2.x = msg.p2[0]; p2.y = msg.p2[1]; p2.hiding = !!msg.p2[2]; p2.ang = msg.p2[4] / 100; p2.carry = ITEM_DEFS.find(function (z) { return z.id === msg.p2[3]; }) || null; }
          if (msg.g) { granny.x = msg.g[0]; granny.y = msg.g[1]; granny.state = msg.g[2]; }
          if (msg.it) {
            for (var i = 0; i < msg.it.length && i < items.length; i++) {
              items[i].x = msg.it[i][1]; items[i].y = msg.it[i][2]; items[i].heldBy = msg.it[i][3]; items[i].used = !!msg.it[i][4];
            }
          }
          if (msg.tr) traps = msg.tr.map(function (a) { return { x: a[0], y: a[1] }; });
          updateHud();
          if (msg.o && !outcome) finishGame(msg.o);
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
    var keys = {}, particles = [];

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
        shot: null, score: 0, shotsUntilDrop: 6, dead: false, aiTimer: 0.7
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
      b.shot = { x: sx, y: sy, vx: Math.cos(b.angle) * 700, vy: Math.sin(b.angle) * 700, col: b.curCol };
      b.curCol = b.nextCol;
      b.nextCol = 1 + Math.floor(Math.random() * BCOLS.length);
      DuoArena.SFX.shoot();
    }

    function pushRowDown(b) {
      for (var r = ROWS - 1; r > 0; r--) b.grid[r] = b.grid[r - 1].slice();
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
        b.score += popped * 20 + dropped * 40;
        DuoArena.SFX.gem();
        if (popped + dropped >= 6 && opp && !opp.dead) {
          pushRowDown(opp);
          DuoArena.SFX.hit();
        }
      } else {
        DuoArena.SFX.click();
      }

      b.shotsUntilDrop--;
      if (b.shotsUntilDrop <= 0) { b.shotsUntilDrop = 6; pushRowDown(b); }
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
          b2.aiTimer = 0.85;
        }
      }

      updateBoard(b1, b2, dt);
      updateBoard(b2, b1, dt);

      if (b1.dead && !winner) finish(2);
      else if (b2.dead && !winner) finish(1);

      if (mode === 'online') {
        netAccum += dt;
        if (netAccum >= 0.08) {
          netAccum = 0;
          var mb = isGuest ? b2 : b1;
          DuoArena.Net.send({ type: 'bb_st', g: mb.grid, s: mb.score, a: Math.round(mb.angle * 100), c: mb.curCol, d: mb.dead ? 1 : 0 });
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

      // Accurate wall-bounce aim trajectory preview!
      var sx = b.ox + BW / 2, sy = b.oy + BH - 28;
      var rx = sx, ry = sy, rvx = Math.cos(b.angle) * 14, rvy = Math.sin(b.angle) * 14;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (var st = 0; st < 22; st++) {
        rx += rvx; ry += rvy;
        if (rx < b.ox + R) { rx = b.ox + R + (b.ox + R - rx); rvx = -rvx; }
        if (rx > b.ox + BW - R) { rx = b.ox + BW - R - (rx - (b.ox + BW - R)); rvx = -rvx; }
        if (ry < b.oy + R) break;
        ctx.beginPath(); ctx.arc(rx, ry, 2.8, 0, Math.PI * 2); ctx.fill();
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

    canvas.addEventListener('pointermove', function (e) {
      if (winner) return;
      var rect = canvas.getBoundingClientRect();
      var cx = (e.clientX - rect.left) * (W / rect.width);
      var cy = (e.clientY - rect.top) * (H / rect.height);
      var mb = isGuest ? b2 : b1;
      var sx = mb.ox + BW / 2, sy = mb.oy + BH - 28;
      if (cy < sy - 10) mb.angle = Math.max(-Math.PI + 0.16, Math.min(-0.16, Math.atan2(cy - sy, cx - sx)));
    });
    canvas.addEventListener('pointerdown', function () { fire(isGuest ? b2 : b1); });

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowLeft','ArrowRight','ArrowUp','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'KeyW') fire(isGuest ? b2 : b1);
      else if (mode === 'local' && e.code === 'ArrowUp') fire(b2);
      else if (mode !== 'local' && e.code === 'ArrowUp') fire(isGuest ? b2 : b1);
    }
    function onKeyUp(e) { keys[e.code] = false; }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'bb_restart') restart(false);
        else if (msg.type === 'bb_st') {
          var ob = isGuest ? b1 : b2;
          if (msg.g) ob.grid = msg.g;
          ob.score = msg.s || 0; ob.angle = (msg.a || -157) / 100; ob.curCol = msg.c || 1;
          s1El.textContent = String(b1.score); s2El.textContent = String(b2.score);
          if (msg.d && !winner) finish(isGuest ? 2 : 1);
        }
      });
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', resize);
    resize();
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
