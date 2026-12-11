(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. BẾP LOẠN ĐÔI 2.5D / OVERCOOKED KITCHEN (DASH · BFS AI · 3 BẢN ĐỒ · 2.5D)
     ========================================================================= */
  DuoArena.createOvercookedGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 11, ROWS = 7, TILE = 68;
    var W = COLS * TILE, H = ROWS * TILE + 92;
    var TOP_Y = 92;
    var SHIFT_TIME = 180;

    // 3 authentic Overcooked kitchen maps!
    var MAPS = [
      {
        name: 'Bếp Đảo Cổ Điển',
        grid: [
          'C B M L T H K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . . C C C . . . . D'.split(' '),
          'S . . . . . . . . . C'.split(' '),
          'C . . . . . . . . . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C C S S C C P C C'.split(' ')
        ]
      },
      {
        name: 'Bếp Song Song',
        grid: [
          'C B M L T H K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . C C . . . C C . D'.split(' '),
          'S . . . . . . . . . C'.split(' '),
          'C . C C . . . C C . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C C S S C C P C C'.split(' ')
        ]
      },
      {
        name: 'Bếp Tốc Độ',
        grid: [
          'C B M L T H K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . . . C . C . . . D'.split(' '),
          'S . . . . . . . . . C'.split(' '),
          'C . . . C . C . . . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C C S S C C P C C'.split(' ')
        ]
      }
    ];
    var mapIdx = 0;
    var LAYOUT = MAPS[0].grid;

    var RECIPES = [
      { id: 'salad', name: 'Salad Tươi', need: ['lettuce_c', 'tomato_c'], pay: 65, time: 58 },
      { id: 'burger', name: 'Burger Bò', need: ['bun', 'meat_k'], pay: 80, time: 62 },
      { id: 'burger_l', name: 'Burger Rau', need: ['bun', 'meat_k', 'lettuce_c'], pay: 100, time: 68 },
      { id: 'burger_c', name: 'Burger Phô Mai', need: ['bun', 'meat_k', 'lettuce_c', 'cheese'], pay: 130, time: 76 }
    ];

    var ICONS = {
      bun: '🍞', meat: '🥩', meat_c: '🍖', meat_k: '🍔', meat_b: '💨',
      lettuce: '🥬', lettuce_c: '🥗', tomato: '🍅', tomato_c: '🍅',
      cheese: '🧀'
    };

    var counters = {};
    var orders = [], floats = [], particles = [];
    var score = 0, served = 0, combo = 1, timeLeft = SHIFT_TIME, orderTimer = 2, finished = false;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0, animT = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0 };

    function makeChef(id, c, r, col, hat) {
      return { id: id, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE, fx: 0, fy: 1, col: col, hat: hat, hold: null, isBot: mode === 'ai' && id === 2, aiCd: 0, dashT: 0, dashCd: 0, walkT: 0 };
    }
    var p1 = makeChef(1, 2, 3, '#f97316', '#fff7ed');
    var p2 = makeChef(2, 8, 3, '#38bdf8', '#e0f2fe');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(245,158,11,0.6)">💰 <strong id="oc-score">$0</strong></span>' +
            '<span class="pill-stat">🍽️ <strong id="oc-served">0</strong> món · 🔥 x<strong id="oc-combo">1</strong></span>' +
            '<span class="pill-stat">⏱ <strong id="oc-time">180s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="oc-map-btn">🍳 Bếp 1/3</button>' +
            '<span class="status-banner">' + (mode === 'local' ? 'P1: WASD+E · Shift lướt | P2: Mũi tên+Enter' : 'WASD/Mũi tên · Space/E nhặt/đặt/thái · Shift lướt nhanh!') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="oc-wrap">' +
          '<canvas id="oc-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="oc-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:6px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-ock="l">◀</button>' +
          '<button type="button" class="btn-sm" data-ock="u">▲</button>' +
          '<button type="button" class="btn-sm" data-ock="d">▼</button>' +
          '<button type="button" class="btn-sm" data-ock="r">▶</button>' +
          '<button type="button" class="btn-sm btn-go" id="oc-btn-act">✋ Nhặt / Đặt / Thái (Space)</button>' +
          '<button type="button" class="btn-sm" id="oc-btn-dash">💨 Lướt nhanh (Shift)</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#oc-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#oc-overlay');
    var scoreEl = container.querySelector('#oc-score');
    var servedEl = container.querySelector('#oc-served');
    var comboEl = container.querySelector('#oc-combo');
    var timeEl = container.querySelector('#oc-time');
    var mapBtn = container.querySelector('#oc-map-btn');
    var lastSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#oc-wrap'), W, H, { hasControls: true, maxScale: 1.32 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.2, max: 1.2 });
    }

    function spawnParticle(x, y, col, vx, vy, r, life) {
      if (particles.length > 140) return;
      particles.push({ x: x, y: y, vx: vx, vy: vy, col: col, r: r || 4, life: life || 0.6, max: life || 0.6 });
    }

    function spawnOrder() {
      if (orders.length >= 4) return;
      var rec = RECIPES[Math.floor(Math.random() * RECIPES.length)];
      orders.push({ id: rec.id, name: rec.name, need: rec.need.slice(), pay: rec.pay, t: rec.time, maxT: rec.time });
    }

    function restart(broadcast) {
      LAYOUT = MAPS[mapIdx].grid;
      if (mapBtn) mapBtn.textContent = '🍳 ' + MAPS[mapIdx].name + ' (' + (mapIdx + 1) + '/3)';
      counters = {};
      orders = []; floats = []; particles = [];
      score = 0; served = 0; combo = 1; timeLeft = SHIFT_TIME; orderTimer = 1; finished = false;
      p1 = makeChef(1, 2, 3, '#f97316', '#fff7ed');
      p2 = makeChef(2, 8, 3, '#38bdf8', '#e0f2fe');
      spawnOrder(); spawnOrder();
      overlay.classList.add('hidden');
      scoreEl.textContent = '$0'; servedEl.textContent = '0'; comboEl.textContent = '1'; timeEl.textContent = SHIFT_TIME + 's';
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'oc_restart', m: mapIdx });
    }

    function stationAt(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 'C';
      return LAYOUT[r][c];
    }

    // Improved frontTile: prioritizes exact facing tile, then closest adjacent station to facing vector
    function frontTile(ch) {
      var cc = Math.floor(ch.x / TILE);
      var rr = Math.floor((ch.y - TOP_Y) / TILE);
      var fc = cc + Math.round(ch.fx);
      var fr = rr + Math.round(ch.fy);
      if (fc >= 0 && fc < COLS && fr >= 0 && fr < ROWS && LAYOUT[fr][fc] !== '.') return { c: fc, r: fr, st: LAYOUT[fr][fc] };
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      var best = null, bestDot = -2;
      for (var i = 0; i < 4; i++) {
        var nc = cc + dirs[i][0], nr = rr + dirs[i][1];
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && LAYOUT[nr][nc] !== '.') {
          var dot = dirs[i][0] * ch.fx + dirs[i][1] * ch.fy;
          if (dot > bestDot) { bestDot = dot; best = { c: nc, r: nr, st: LAYOUT[nr][nc] }; }
        }
      }
      return best;
    }

    function canAddToPlate(plate, item) {
      if (!plate || plate.kind !== 'plate') return false;
      if (!item || item.kind !== 'ing') return false;
      var allowed = ['bun', 'meat_k', 'lettuce_c', 'tomato_c', 'cheese'];
      if (allowed.indexOf(item.type) === -1) return false;
      if (plate.items.indexOf(item.type) !== -1) return false;
      return true;
    }

    function matchOrder(plateItems) {
      var sorted = plateItems.slice().sort().join(',');
      for (var i = 0; i < orders.length; i++) {
        if (orders[i].need.slice().sort().join(',') === sorted) return i;
      }
      return -1;
    }

    function triggerDash(ch) {
      if (finished || !ch || ch.dashCd > 0) return;
      ch.dashT = 0.18;
      ch.dashCd = 0.85;
      DuoArena.SFX.jump();
      for (var i = 0; i < 6; i++) {
        spawnParticle(ch.x, ch.y + 10, 'rgba(255,255,255,0.75)', (Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90, 5, 0.35);
      }
    }

    function doInteract(ch) {
      if (finished) return;
      var ft = frontTile(ch);
      if (!ft) return;
      var key = ft.c + ',' + ft.r;
      var slot = counters[key] || null;
      var st = ft.st;

      if (st === 'X') {
        if (ch.hold) {
          if (ch.hold.kind === 'plate') ch.hold.items = [];
          else ch.hold = null;
          DuoArena.SFX.miss();
          addFloat(ch.x, ch.y - 24, '🗑️ Đã bỏ', '#94a3b8');
        }
        return;
      }

      if (st === 'D') {
        if (ch.hold && ch.hold.kind === 'plate' && ch.hold.items.length > 0) {
          var oi = matchOrder(ch.hold.items);
          if (oi >= 0) {
            var ord = orders.splice(oi, 1)[0];
            var tip = Math.round(ord.pay * 0.25 * (combo - 1));
            var total = ord.pay + tip;
            score += total; served++; combo = Math.min(4, combo + 1);
            ch.hold = null;
            DuoArena.SFX.win();
            for (var p = 0; p < 12; p++) {
              spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, p % 2 ? '#fde047' : '#34d399', (Math.random() - 0.5) * 180, -40 - Math.random() * 120, 4.5, 0.65);
            }
            addFloat(ch.x, ch.y - 28, '🍽️ +$' + total + (tip ? ' (Tip!)' : ''), '#34d399');
            scoreEl.textContent = '$' + score; servedEl.textContent = String(served); comboEl.textContent = String(combo);
            spawnOrder();
          } else {
            DuoArena.SFX.die();
            addFloat(ch.x, ch.y - 24, '❌ Sai đơn hàng!', '#ef4444');
          }
        }
        return;
      }

      var crateMap = { B: 'bun', M: 'meat', L: 'lettuce', T: 'tomato', H: 'cheese' };
      if (crateMap[st] && !ch.hold && !slot) {
        ch.hold = { kind: 'ing', type: crateMap[st] };
        DuoArena.SFX.click();
        return;
      }

      if (st === 'P' && !ch.hold && !slot) {
        ch.hold = { kind: 'plate', items: [] };
        DuoArena.SFX.click();
        return;
      }

      if (st === 'K' && !ch.hold && slot && slot.item && slot.item.kind === 'ing') {
        var tp = slot.item.type;
        if (tp === 'meat' || tp === 'lettuce' || tp === 'tomato') {
          slot.prog = (slot.prog || 0) + 0.35;
          DuoArena.SFX.hit();
          var chipCol = tp === 'meat' ? '#ef4444' : (tp === 'lettuce' ? '#22c55e' : '#f43f5e');
          for (var c = 0; c < 5; c++) {
            spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, chipCol, (Math.random() - 0.5) * 120, -40 - Math.random() * 60, 3.2, 0.35);
          }
          if (slot.prog >= 1) {
            slot.item.type = tp + '_c';
            slot.prog = 0;
            DuoArena.SFX.gem();
            addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '🔪 Xong!', '#34d399');
          }
          return;
        }
      }

      if (ch.hold && slot && slot.item) {
        if (ch.hold.kind === 'plate' && canAddToPlate(ch.hold, slot.item)) {
          ch.hold.items.push(slot.item.type);
          delete counters[key];
          DuoArena.SFX.gem();
          return;
        }
        if (slot.item.kind === 'plate' && canAddToPlate(slot.item, ch.hold)) {
          slot.item.items.push(ch.hold.type);
          ch.hold = null;
          DuoArena.SFX.gem();
          return;
        }
      }

      if (ch.hold && !slot) {
        if (st === 'S' && !(ch.hold.kind === 'ing' && ch.hold.type === 'meat_c')) {
          addFloat(ch.x, ch.y - 22, '🔥 Chỉ nướng thịt đã thái!', '#fb923c');
          return;
        }
        counters[key] = { item: ch.hold, prog: 0, burn: 0 };
        ch.hold = null;
        DuoArena.SFX.move();
        return;
      }

      if (!ch.hold && slot && slot.item) {
        ch.hold = slot.item;
        delete counters[key];
        DuoArena.SFX.click();
      }
    }

    function moveChef(ch, dx, dy, dt) {
      if (ch.dashCd > 0) ch.dashCd = Math.max(0, ch.dashCd - dt);
      if (ch.dashT > 0) ch.dashT = Math.max(0, ch.dashT - dt);
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      ch.fx = dx; ch.fy = dy;
      ch.walkT += dt * 13;
      var spd = ch.dashT > 0 ? 440 : 215, rad = 18;
      var nx = ch.x + dx * spd * dt;
      var ny = ch.y + dy * spd * dt;
      function blocked(tx, ty) {
        var pts = [[tx - rad, ty - rad], [tx + rad, ty - rad], [tx - rad, ty + rad], [tx + rad, ty + rad]];
        for (var i = 0; i < 4; i++) {
          var cc = Math.floor(pts[i][0] / TILE), rr = Math.floor((pts[i][1] - TOP_Y) / TILE);
          if (stationAt(cc, rr) !== '.') return true;
        }
        return false;
      }
      if (!blocked(nx, ch.y)) ch.x = nx;
      if (!blocked(ch.x, ny)) ch.y = ny;
    }

    // BFS Pathfinding for Sous-Chef AI so it NEVER gets stuck on kitchen islands!
    function bfsKitchenStep(sc, sr, tc, tr) {
      if (sc === tc && sr === tr) return null;
      var q = [{ c: sc, r: sr, first: null }];
      var vis = {}; vis[sc + ',' + sr] = true;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      while (q.length > 0) {
        var cur = q.shift();
        for (var i = 0; i < 4; i++) {
          var nc = cur.c + dirs[i][0], nr = cur.r + dirs[i][1];
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
          var key = nc + ',' + nr;
          if (vis[key] || LAYOUT[nr][nc] !== '.') continue;
          vis[key] = true;
          var step = cur.first || { c: nc, r: nr };
          if (nc === tc && nr === tr) return step;
          q.push({ c: nc, r: nr, first: step });
        }
      }
      return null;
    }

    function updateSousChefAI(dt) {
      if (!p2.isBot || orders.length === 0) return;
      p2.aiCd -= dt;
      function goStation(tc, tr) {
        // Find adjacent floor tile to station (tc, tr)
        var dirs = [[0,1],[0,-1],[1,0],[-1,0]];
        var fc = -1, fr = -1;
        for (var i = 0; i < 4; i++) {
          var nc = tc + dirs[i][0], nr = tr + dirs[i][1];
          if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && LAYOUT[nr][nc] === '.') {
            fc = nc; fr = nr; break;
          }
        }
        if (fc < 0) return;
        var curC = Math.floor(p2.x / TILE), curR = Math.floor((p2.y - TOP_Y) / TILE);
        var tx = (tc + 0.5) * TILE, ty = TOP_Y + (tr + 0.5) * TILE;
        var fx = (fc + 0.5) * TILE, fy = TOP_Y + (fr + 0.5) * TILE;
        if (Math.hypot(fx - p2.x, fy - p2.y) > 20) {
          var nxt = bfsKitchenStep(curC, curR, fc, fr);
          var wx = nxt ? (nxt.c + 0.5) * TILE : fx;
          var wy = nxt ? TOP_Y + (nxt.r + 0.5) * TILE : fy;
          moveChef(p2, wx - p2.x, wy - p2.y, dt);
        } else {
          p2.fx = Math.sign(tx - p2.x); p2.fy = Math.sign(ty - p2.y);
          if (p2.aiCd <= 0) { doInteract(p2); p2.aiCd = 0.28; }
        }
      }
      for (var k in counters) {
        var sl = counters[k];
        if (sl.item && sl.item.type === 'meat_k' && !p2.hold) {
          var cr = k.split(',').map(Number);
          goStation(cr[0], cr[1]); return;
        }
      }
      if (p2.hold && p2.hold.kind === 'plate' && matchOrder(p2.hold.items) >= 0) { goStation(10, 1); return; }
      if (p2.hold && p2.hold.type === 'meat_b') { goStation(10, 5); return; }
      var target = orders[0];
      if (!p2.hold) {
        var kb = counters['7,0'];
        if (kb && kb.item && (kb.item.type === 'meat' || kb.item.type === 'lettuce' || kb.item.type === 'tomato')) { goStation(7, 0); return; }
        if (kb && kb.item && kb.item.type === 'meat_c' && !counters['0,2']) { goStation(7, 0); return; }
        if (!counters['9,0']) { goStation(8, 0); return; }
        var pl = counters['9,0'].item;
        if (pl && pl.kind === 'plate') {
          if (matchOrder(pl.items) >= 0) { goStation(9, 0); return; }
          for (var ni = 0; ni < target.need.length; ni++) {
            var nd = target.need[ni];
            if (pl.items.indexOf(nd) !== -1) continue;
            if (nd === 'bun') { goStation(1, 0); return; }
            if (nd === 'cheese') { goStation(5, 0); return; }
            if (nd === 'lettuce_c') { if (kb && kb.item && kb.item.type === 'lettuce_c') { goStation(7, 0); return; } goStation(3, 0); return; }
            if (nd === 'tomato_c') { if (kb && kb.item && kb.item.type === 'tomato_c') { goStation(7, 0); return; } goStation(4, 0); return; }
            if (nd === 'meat_k') { goStation(2, 0); return; }
          }
        }
      } else {
        var h = p2.hold;
        if (h.kind === 'plate') { goStation(9, 0); return; }
        if (h.type === 'meat' || h.type === 'lettuce' || h.type === 'tomato') { goStation(7, 0); return; }
        if (h.type === 'meat_c') { goStation(0, 2); return; }
        if (counters['9,0'] && counters['9,0'].item && counters['9,0'].item.kind === 'plate') { goStation(9, 0); return; }
        goStation(10, 5);
      }
    }

    function finishShift() {
      finished = true;
      DuoArena.SFX.win();
      var stars = score >= 500 ? '⭐⭐⭐ BẾP TRƯỞNG HUYỀN THOẠI!' : (score >= 280 ? '⭐⭐ BẾP ĂN ĐỈNH CAO!' : '⭐ HOÀN THÀNH CA LÀM!');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + stars + '</h3>' +
        '<p>Doanh thu: <strong>$' + score + '</strong> · Phục vụ: <strong>' + served + ' món</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="oc-rematch">Mở ca mới</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#oc-rematch').onclick = function () { restart(true); };
    }

    function step(dt) {
      animT += dt;
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(p, 1);
      }
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 28 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      if (finished) return;

      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('oc_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        moveChef(p2, gr - gl, gd - gu, dt);
        if (typeof p2.tx === 'number' && Math.hypot(p2.tx - p2.x, p2.ty - p2.y) > 190) {
          p2.x = p2.tx; p2.y = p2.ty;
        }
        var oSig = gu + '' + gd + '' + gl + '' + gr;
        step.sendPose({
          u: gu, d: gd, l: gl, r: gr,
          x: Math.round(p2.x), y: Math.round(p2.y),
          fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100)
        }, oSig, p2.x, p2.y);
        if (typeof p1.tx === 'number') {
          var ox = p1.x, oy = p1.y;
          p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 24);
          p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 24);
          if (Math.hypot(p1.x - ox, p1.y - oy) > 0.4) p1.walkT += dt * 13;
        }
        return;
      }

      timeLeft -= dt;
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (sec !== lastSec) { lastSec = sec; timeEl.textContent = sec + 's'; }
      if (timeLeft <= 0) { finishShift(); return; }

      orderTimer -= dt;
      if (orderTimer <= 0) { orderTimer = 11; spawnOrder(); }
      for (var o = orders.length - 1; o >= 0; o--) {
        orders[o].t -= dt;
        if (orders[o].t <= 0) {
          orders.splice(o, 1);
          combo = 1; comboEl.textContent = '1';
          score = Math.max(0, score - 20); scoreEl.textContent = '$' + score;
          DuoArena.SFX.die();
          addFloat(W / 2, TOP_Y + 30, '⏰ Hết giờ đơn! -$20', '#ef4444');
          spawnOrder();
        }
      }

      for (var k in counters) {
        var cr = k.split(',').map(Number);
        if (stationAt(cr[0], cr[1]) === 'S') {
          var sl = counters[k];
          var sx = (cr[0] + 0.5) * TILE, sy = TOP_Y + (cr[1] + 0.4) * TILE;
          if (sl.item && sl.item.type === 'meat_c') {
            sl.prog += dt / 3.8;
            if (Math.random() < 0.25) spawnParticle(sx + (Math.random() - 0.5) * 18, sy, 'rgba(255,255,255,0.55)', (Math.random() - 0.5) * 15, -38, 4.5, 0.55);
            if (sl.prog >= 1) {
              sl.item.type = 'meat_k'; sl.prog = 1; sl.burn = 0;
              DuoArena.SFX.gem();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🥩 Chín vàng!', '#fde047');
            }
          } else if (sl.item && sl.item.type === 'meat_k') {
            sl.burn += dt / 8.5;
            if (sl.burn > 0.2 && Math.random() < 0.35) {
              spawnParticle(sx + (Math.random() - 0.5) * 18, sy, sl.burn > 0.65 ? '#ef4444' : 'rgba(71,85,105,0.7)', (Math.random() - 0.5) * 20, -48, 5.5, 0.6);
            }
            if (sl.burn >= 1) {
              sl.item.type = 'meat_b'; sl.burn = 1;
              DuoArena.SFX.explode();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🔥 CHÁY KHÉT!', '#ef4444');
            }
          }
        }
      }

      var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
      var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
      moveChef(p1, dx1, dy1, dt);

      if (mode === 'local') {
        var dx2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        var dy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        moveChef(p2, dx2, dy2, dt);
      } else if (isHost) {
        moveChef(p2, guestKeys.r - guestKeys.l, guestKeys.d - guestKeys.u, dt);
        if (typeof guestKeys.x === 'number') {
          var oc2 = Math.floor(guestKeys.x / TILE), or2 = Math.floor((guestKeys.y - TOP_Y) / TILE);
          if (stationAt(oc2, or2) === '.') DuoArena.applyClientPos(p2, guestKeys.x, guestKeys.y, dt, 160);
          if (typeof guestKeys.fx === 'number') { p2.fx = guestKeys.fx / 100; p2.fy = guestKeys.fy / 100; }
        }
      } else if (p2.isBot) {
        updateSousChefAI(dt);
      }

      if (isHost) {
        if (!step.ocDelta) step.ocDelta = DuoArena.createDeltaTracker(24);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.032 : 0.05)) {
          netAccum = 0;
          var hb = step.ocDelta.tick();
          var pkt = {
            type: 'oc_st', sc: score, sv: served, cb: combo, tm: Math.round(timeLeft), fn: finished ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hold, Math.round(p1.fx * 100), Math.round(p1.fy * 100)],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hold, Math.round(p2.fx * 100), Math.round(p2.fy * 100)]
          };
          if (hb || step.ocDelta.changed('ct', counters)) pkt.ct = counters;
          var odSlim = orders.map(function (o) { return { id: o.id, name: o.name, req: o.req, pay: o.pay, t: Math.round(o.t), maxT: o.maxT }; });
          if (hb || step.ocDelta.changed('od', odSlim)) pkt.od = orders;
          DuoArena.Net.send(pkt);
        }
      }
    }

    /* Realistic Layered 2.5D Dish Renderer (Porcelain Plate + Stacked Burger / Salad!) */
    function drawItemBadge(x, y, item) {
      if (!item) return;
      ctx.save(); ctx.translate(x, y);
      if (item.kind === 'plate') {
        // Porcelain plate with shadow & inner rim
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.ellipse(0, 4, 21, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();

        var hasBun = item.items.indexOf('bun') !== -1;
        var hasMeat = item.items.indexOf('meat_k') !== -1;
        var hasLet = item.items.indexOf('lettuce_c') !== -1;
        var hasTom = item.items.indexOf('tomato_c') !== -1;
        var hasChs = item.items.indexOf('cheese') !== -1;

        var ly = 5;
        if (hasBun) {
          // Bottom sesame bun
          ctx.fillStyle = '#d97706';
          ctx.beginPath(); ctx.ellipse(0, ly, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
          ly -= 4;
        }
        if (hasMeat) {
          ctx.fillStyle = '#5c2416';
          ctx.beginPath(); ctx.ellipse(0, ly, 12, 6.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3b150c'; ctx.lineWidth = 1.5; ctx.stroke();
          ly -= 4;
        }
        if (hasChs) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-11, ly - 3, 22, 6);
          ly -= 3;
        }
        if (hasLet) {
          ctx.fillStyle = '#22c55e';
          ctx.beginPath(); ctx.ellipse(0, ly, 12.5, 6, 0, 0, Math.PI * 2); ctx.fill();
          ly -= 3.5;
        }
        if (hasTom) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(-4, ly, 5.5, 0, Math.PI * 2); ctx.arc(4, ly, 5.5, 0, Math.PI * 2); ctx.fill();
          ly -= 3;
        }
        if (hasBun) {
          // Golden top bun dome with sesame seeds
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.ellipse(0, ly - 2, 13, 7.5, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(-5, ly - 6, 2, 1.5); ctx.fillRect(0, ly - 7, 2, 1.5); ctx.fillRect(5, ly - 5, 2, 1.5);
        }
      } else {
        ctx.font = '23px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ICONS[item.type] || '❓', 0, 1);
      }
      ctx.restore();
    }

    function draw() {
      // Top Order Ticket Rail (authentic Overcooked stainless rail)
      var railG = ctx.createLinearGradient(0, 0, 0, TOP_Y);
      railG.addColorStop(0, '#0f172a'); railG.addColorStop(1, '#1e293b');
      ctx.fillStyle = railG; ctx.fillRect(0, 0, W, TOP_Y);
      ctx.fillStyle = '#64748b'; ctx.fillRect(0, 4, W, 5);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 4, W, 2);

      for (var o = 0; o < orders.length; o++) {
        var ord = orders[o];
        var ox = 14 + o * 182, oy = 10;
        var pct = Math.max(0, ord.t / ord.maxT);
        var urgent = pct < 0.25 && Math.sin(animT * 14) > 0;
        ctx.fillStyle = urgent ? '#fef2f2' : '#fffbeb';
        ctx.beginPath(); ctx.roundRect(ox, oy, 172, 74, 10); ctx.fill();
        ctx.strokeStyle = urgent ? '#ef4444' : '#d97706'; ctx.lineWidth = urgent ? 3 : 2; ctx.stroke();
        // Ticket clip
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(ox + 72, oy - 4, 28, 7);
        ctx.fillStyle = '#1e293b'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText(ord.name + ' ($' + ord.pay + ')', ox + 8, oy + 20);
        ctx.font = '18px sans-serif';
        ctx.fillText(ord.need.map(function (n) { return ICONS[n]; }).join(' '), ox + 8, oy + 46);
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(ox + 8, oy + 60, 156, 7, 4); ctx.fill();
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.beginPath(); ctx.roundRect(ox + 8, oy + 60, Math.max(4, 156 * pct), 7, 4); ctx.fill();
      }

      var hl1 = frontTile(p1), hl2 = frontTile(p2);

      var ST_LABELS = { B: '🍞', M: '🥩', L: '🥬', T: '🍅', H: '🧀', K: '', S: '', P: '🍽️', D: '', X: '🗑️' };
      var ST_TOP = { C: '#b47429', B: '#d97706', M: '#b91c1c', L: '#16a34a', T: '#dc2626', H: '#eab308', K: '#d4a373', S: '#475569', P: '#64748b', D: '#1e293b', X: '#334155' };
      var ST_SIDE = { C: '#713f12', B: '#92400e', M: '#7f1d1d', L: '#14532d', T: '#991b1b', H: '#a16207', K: '#92400e', S: '#1e293b', P: '#334155', D: '#0f172a', X: '#0f172a' };

      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          var st = LAYOUT[r][c];
          if (st === '.') {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#faf6ef' : '#ebe3d5';
            ctx.fillRect(x, y, TILE, TILE);
            // Subtle ambient occlusion shadow below top counters
            if (r > 0 && LAYOUT[r - 1][c] !== '.') {
              ctx.fillStyle = 'rgba(0,0,0,0.12)';
              ctx.fillRect(x, y, TILE, 8);
            }
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.24)';
            ctx.fillRect(x + 3, y + 6, TILE - 2, TILE - 2);
            ctx.fillStyle = ST_SIDE[st] || '#334155';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 7); ctx.fill();
            ctx.fillStyle = ST_TOP[st] || '#64748b';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 12, 6); ctx.fill();
            // Wood crate slats for ingredient crates
            if ('BMLTH'.indexOf(st) !== -1) {
              ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(x + 4, y + 18); ctx.lineTo(x + TILE - 4, y + 18);
              ctx.moveTo(x + 4, y + 36); ctx.lineTo(x + TILE - 4, y + 36);
              ctx.stroke();
            }

            // Stove Burner + Cast-Iron Frying Pan!
            if (st === 'S') {
              ctx.fillStyle = '#0f172a';
              ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 4, 21, 0, Math.PI * 2); ctx.fill();
              var slS = counters[c + ',' + r];
              var hot = !!(slS && slS.item);
              ctx.strokeStyle = hot ? (Math.sin(animT * 18) > 0 ? '#f97316' : '#facc15') : '#334155';
              ctx.lineWidth = 3; ctx.stroke();
              // Pan handle
              ctx.strokeStyle = '#334155'; ctx.lineWidth = 5; ctx.lineCap = 'round';
              ctx.beginPath(); ctx.moveTo(x + TILE / 2 + 14, y + TILE / 2 - 4); ctx.lineTo(x + TILE - 5, y + TILE / 2 + 10); ctx.stroke();
              ctx.fillStyle = '#1e293b';
              ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 4, 15, 0, Math.PI * 2); ctx.fill();
            } else if (st === 'K') {
              // Butcher-block cutting board + shiny cleaver knife
              ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.roundRect(x + 10, y + 9, TILE - 20, TILE - 28, 4); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + TILE - 22, y + 13, 8, 16);
              ctx.fillStyle = '#451a03'; ctx.fillRect(x + TILE - 20, y + 29, 4, 8);
            } else if (st === 'D') {
              // Animated Moving Conveyor Delivery Belt!
              var beltOff = (animT * 28) % 14;
              ctx.save();
              ctx.beginPath(); ctx.roundRect(x + 4, y + 4, TILE - 8, TILE - 14, 5); ctx.clip();
              ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 14);
              ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
              for (var bx = x - 14 + beltOff; bx < x + TILE; bx += 14) {
                ctx.beginPath(); ctx.moveTo(bx, y + 4); ctx.lineTo(bx, y + TILE - 10); ctx.stroke();
              }
              ctx.fillStyle = '#34d399'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('▶▶', x + TILE / 2, y + TILE / 2 - 3);
              ctx.restore();
            }

            if (ST_LABELS[st]) {
              ctx.globalAlpha = 0.85;
              ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(ST_LABELS[st], x + TILE / 2, y + TILE / 2 - 4);
              ctx.globalAlpha = 1;
            }

            // Crisp golden selection highlight frame
            if ((hl1 && hl1.c === c && hl1.r === r) || (hl2 && hl2.c === c && hl2.r === r)) {
              ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
              ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
            }

            var sl = counters[c + ',' + r];
            if (sl && sl.item) {
              drawItemBadge(x + TILE / 2, y + TILE / 2 - 4, sl.item);
              if (sl.prog > 0 && sl.prog < 1) {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 8, y + 5, TILE - 16, 7);
                ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 8, y + 5, (TILE - 16) * sl.prog, 7);
              }
              if (sl.burn > 0.25 && sl.item.type === 'meat_k') {
                ctx.fillStyle = Math.sin(animT * 18) > 0 ? '#ef4444' : '#fde047';
                ctx.font = '900 11px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText('⚠️ SẮP CHÁY!', x + TILE / 2, y + 13);
              }
            }
          }
        }
      }

      // Expressive Overcooked 2.5D Chefs with directional eyes, pleated toque & hands!
      [p1, p2].forEach(function (ch) {
        var bob = Math.sin(ch.walkT || 0) * 2.5;
        ctx.save(); ctx.translate(ch.x, ch.y);
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath(); ctx.ellipse(0, 18, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -Math.abs(bob));
        // Dash ring glow
        if (ch.dashT > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
        }
        // Chef apron body
        ctx.fillStyle = ch.col; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        // Cute face + directional eyes
        var ex = (ch.fx || 0) * 5, ey = (ch.fy || 0) * 4;
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(ex * 0.5, -2 + ey * 0.4, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex * 0.8 - 4, -2 + ey * 0.6, 2.2, 0, Math.PI * 2);
        ctx.arc(ex * 0.8 + 4, -2 + ey * 0.6, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Puffy pleated Chef Toque Hat
        ctx.fillStyle = ch.hat; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-6, -15, 7.5, 0, Math.PI * 2); ctx.arc(6, -15, 7.5, 0, Math.PI * 2); ctx.arc(0, -19, 9, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(ch.id === 1 ? 'P1' : (ch.isBot ? 'AI' : 'P2'), 0, 14);
        if (ch.hold) drawItemBadge(ch.fx * 23, ch.fy * 23, ch.hold);
        ctx.restore();
      });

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
        ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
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

    var ocKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || finished) return;
        if (isGuest) {
          if (['Space','KeyE','KeyF','Enter'].indexOf(code) !== -1) {
            DuoArena.Net.send({ type: 'oc_act', x: Math.round(p2.x), y: Math.round(p2.y), fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100) });
          } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
            triggerDash(p2);
            DuoArena.Net.send({ type: 'oc_dash', x: Math.round(p2.x), y: Math.round(p2.y) });
          }
          return;
        }
        if (code === 'Space' || code === 'KeyE' || code === 'KeyF') doInteract(p1);
        else if (code === 'ShiftLeft') triggerDash(p1);
        else if (mode === 'local' && (code === 'Enter' || code === 'Slash')) doInteract(p2);
        else if (mode === 'local' && code === 'ShiftRight') triggerDash(p2);
        else if (mode !== 'local' && code === 'ShiftRight') triggerDash(p1);
      }
    });

    container.querySelectorAll('[data-ock]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.ock];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var actBtn = container.querySelector('#oc-btn-act');
    var dashBtn = container.querySelector('#oc-btn-dash');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'oc_act', x: Math.round(p2.x), y: Math.round(p2.y), fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100) }); else doInteract(p1); };
    if (dashBtn) dashBtn.onclick = function () { dashBtn.blur(); if (isGuest) { triggerDash(p2); DuoArena.Net.send({ type: 'oc_dash', x: Math.round(p2.x), y: Math.round(p2.y) }); } else triggerDash(p1); };
    if (mapBtn) {
      mapBtn.onclick = function () {
        mapBtn.blur();
        if (isGuest) { DuoArena.toast('Chủ phòng là người đổi bản đồ bếp.'); return; }
        mapIdx = (mapIdx + 1) % MAPS.length;
        DuoArena.SFX.click();
        restart(true);
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'oc_in') guestKeys = msg;
        else if (isHost && msg.type === 'oc_act') {
          if (typeof msg.x === 'number' && Math.hypot(msg.x - p2.x, msg.y - p2.y) < 160 && stationAt(Math.floor(msg.x / TILE), Math.floor((msg.y - TOP_Y) / TILE)) === '.') { p2.x = msg.x; p2.y = msg.y; }
          if (typeof msg.fx === 'number') { p2.fx = msg.fx / 100; p2.fy = msg.fy / 100; }
          doInteract(p2);
        }
        else if (isHost && msg.type === 'oc_dash') triggerDash(p2);
        else if (msg.type === 'oc_restart') { if (typeof msg.m === 'number') mapIdx = msg.m % MAPS.length; restart(false); }
        else if (isGuest && msg.type === 'oc_st') {
          var nSc = msg.sc || 0, nSv = msg.sv || 0, nCb = msg.cb || 1, nTm = msg.tm || 0;
          if (nSc !== score) { score = nSc; scoreEl.textContent = '$' + score; }
          if (nSv !== served) { served = nSv; servedEl.textContent = String(served); }
          if (nCb !== combo) { combo = nCb; comboEl.textContent = String(combo); }
          if (nTm !== timeLeft) { timeLeft = nTm; timeEl.textContent = timeLeft + 's'; }
          if (msg.p1) { p1.tx = msg.p1[0]; p1.ty = msg.p1[1]; p1.hold = msg.p1[2]; if (msg.p1.length >= 5) { p1.fx = msg.p1[3] / 100; p1.fy = msg.p1[4] / 100; } }
          if (msg.p2) { p2.tx = msg.p2[0]; p2.ty = msg.p2[1]; p2.hold = msg.p2[2]; }
          if (msg.ct) counters = msg.ct;
          if (msg.od) orders = msg.od;
          if (msg.fn && !finished) finishShift();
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
        ocKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. QUÁN TRÀ SỮA 2.5D / FEED THE CUPS (LY TRONG SUỐT · TOPPING THỰC · AI)
     ========================================================================= */
  DuoArena.createFeedCupsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 10, ROWS = 6, TILE = 72;
    var W = COLS * TILE, H = ROWS * TILE + 88;
    var TOP_Y = 88;
    var SHIFT_TIME = 160;

    var BASES = [
      { id: 'tea', name: 'Trà Đen', icon: '🧋', col: '#b45309', c: 1, r: 5 },
      { id: 'matcha', name: 'Matcha', icon: '🍵', col: '#16a34a', c: 2, r: 5 },
      { id: 'coffee', name: 'Cà Phê', icon: '☕', col: '#451a03', c: 3, r: 5 },
      { id: 'berry', name: 'Dâu Tây', icon: '🍓', col: '#db2777', c: 4, r: 5 }
    ];
    var TOPS = [
      { id: 'boba', name: 'Trân Châu', icon: '⚫', c: 6, r: 5 },
      { id: 'ice', name: 'Đá Viên', icon: '🧊', c: 7, r: 5 },
      { id: 'cream', name: 'Kem Cheese', icon: '☁️', c: 8, r: 5 }
    ];
    var SEATS = [1, 3, 5, 7];

    var customers = [null, null, null, null];
    var machines = {};
    var spills = [];
    var floats = [];
    var score = 0, served = 0, combo = 1, stress = 0, maxStress = 5, timeLeft = SHIFT_TIME, custTimer = 1.5, finished = false;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0 };

    function makeStaff(id, c, r, col) {
      return { id: id, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE, fx: 0, fy: 1, col: col, hold: null, isBot: mode === 'ai' && id === 2, aiCd: 0, walkT: 0 };
    }
    var p1 = makeStaff(1, 3, 2, '#ec4899');
    var p2 = makeStaff(2, 6, 2, '#38bdf8');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(236,72,153,0.6)">💰 <strong id="fc-score">$0</strong></span>' +
            '<span class="pill-stat">🧋 <strong id="fc-served">0</strong> ly · 🔥 x<strong id="fc-combo">1</strong></span>' +
            '<span class="pill-stat">😤 Áp lực: <strong id="fc-stress">0/5</strong> · ⏱ <strong id="fc-time">160s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner">Lấy Ly 🥤 → Rót Nước (🧋🍵☕🍓) → Thêm Topping (⚫🧊☁️) → Giao Khách!</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="fc-wrap">' +
          '<canvas id="fc-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="fc-overlay"></div>' +
        '</div>' +
        '<div class="touch-controls-bar" style="display:flex;justify-content:center;gap:6px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn-sm" data-fck="l">◀</button>' +
          '<button type="button" class="btn-sm" data-fck="u">▲</button>' +
          '<button type="button" class="btn-sm" data-fck="d">▼</button>' +
          '<button type="button" class="btn-sm" data-fck="r">▶</button>' +
          '<button type="button" class="btn-sm btn-go" id="fc-btn-act">✋ Pha / Giao / Lau (Space)</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#fc-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#fc-overlay');
    var scoreEl = container.querySelector('#fc-score');
    var servedEl = container.querySelector('#fc-served');
    var comboEl = container.querySelector('#fc-combo');
    var stressEl = container.querySelector('#fc-stress');
    var timeEl = container.querySelector('#fc-time');
    var lastSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#fc-wrap'), W, H, { hasControls: true, maxScale: 1.32 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.15, max: 1.15 });
    }

    function spawnCustomer() {
      var empty = [];
      for (var i = 0; i < 4; i++) if (!customers[i]) empty.push(i);
      if (empty.length === 0) return;
      var slot = empty[Math.floor(Math.random() * empty.length)];
      var base = BASES[Math.floor(Math.random() * BASES.length)].id;
      var tops = [];
      var nTop = Math.random() < 0.35 ? 1 : 2;
      var pool = TOPS.map(function (t) { return t.id; });
      for (var k = 0; k < nTop; k++) {
        var idx = Math.floor(Math.random() * pool.length);
        tops.push(pool.splice(idx, 1)[0]);
      }
      var patience = 48 + nTop * 8;
      customers[slot] = { base: base, tops: tops.sort(), t: patience, maxT: patience, pay: 45 + nTop * 20 };
    }

    function restart(broadcast) {
      customers = [null, null, null, null];
      machines = {}; spills = []; floats = [];
      score = 0; served = 0; combo = 1; stress = 0; timeLeft = SHIFT_TIME; custTimer = 1.0; finished = false;
      p1 = makeStaff(1, 3, 2, '#ec4899');
      p2 = makeStaff(2, 6, 2, '#38bdf8');
      spawnCustomer(); spawnCustomer();
      overlay.classList.add('hidden');
      scoreEl.textContent = '$0'; servedEl.textContent = '0'; comboEl.textContent = '1';
      stressEl.textContent = '0/' + maxStress; timeEl.textContent = SHIFT_TIME + 's';
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'fc_restart' });
    }

    function isWall(c, r) { return c <= 0 || c >= COLS - 1 || r <= 0 || r >= ROWS - 1; }

    function moveStaff(st, dx, dy, dt) {
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      st.fx = dx; st.fy = dy;
      st.walkT += dt * 13;
      var slowed = false;
      for (var s = 0; s < spills.length; s++) {
        if (Math.hypot(st.x - spills[s].x, st.y - spills[s].y) < 34) { slowed = true; break; }
      }
      var spd = slowed ? 115 : 220;
      st.x = Math.max(TILE + 18, Math.min(W - TILE - 18, st.x + dx * spd * dt));
      st.y = Math.max(TOP_Y + TILE + 18, Math.min(H - TILE - 18, st.y + dy * spd * dt));
    }

    function drinkMatches(cup, cust) {
      if (!cup || !cust || !cup.ready || cup.base !== cust.base) return false;
      return cup.tops.slice().sort().join(',') === cust.tops.slice().sort().join(',');
    }

    function doAction(st) {
      if (finished) return;
      for (var sp = spills.length - 1; sp >= 0; sp--) {
        if (Math.hypot(st.x - spills[sp].x, st.y - spills[sp].y) < 46) {
          spills.splice(sp, 1);
          DuoArena.SFX.flip();
          addFloat(st.x, st.y - 22, '🧹 Lau sạch!', '#38bdf8');
          return;
        }
      }
      var cc = Math.floor(st.x / TILE);
      var rr = Math.floor((st.y - TOP_Y) / TILE);

      if (rr === 1 && st.fy <= 0.3) {
        var bestSeat = -1, bestD = 999;
        for (var i = 0; i < 4; i++) {
          var sx = (SEATS[i] + 0.5) * TILE;
          var d = Math.abs(st.x - sx);
          if (d < TILE * 0.9 && d < bestD) { bestD = d; bestSeat = i; }
        }
        if (bestSeat >= 0 && customers[bestSeat] && st.hold) {
          var cust = customers[bestSeat];
          if (drinkMatches(st.hold, cust)) {
            var tip = Math.round(cust.pay * 0.25 * (combo - 1));
            var tot = cust.pay + tip;
            score += tot; served++; combo = Math.min(4, combo + 1);
            customers[bestSeat] = null;
            st.hold = null;
            DuoArena.SFX.win();
            addFloat(st.x, st.y - 28, '🧋 +$' + tot + '!', '#34d399');
            scoreEl.textContent = '$' + score; servedEl.textContent = String(served); comboEl.textContent = String(combo);
            return;
          } else {
            DuoArena.SFX.die();
            addFloat(st.x, st.y - 22, '❌ Sai công thức ly!', '#ef4444');
            return;
          }
        }
      }

      if (cc === 1 && st.fx < -0.2) {
        if (rr <= 2) {
          if (!st.hold) {
            st.hold = { base: null, ready: false, tops: [] };
            DuoArena.SFX.click();
            addFloat(st.x, st.y - 22, '🥤 Lấy ly trống', '#e2e8f0');
          }
          return;
        }
        if (rr >= 3 && st.hold) {
          st.hold = null; DuoArena.SFX.miss(); addFloat(st.x, st.y - 22, '🗑️ Đổ bỏ', '#94a3b8'); return;
        }
      }

      if (rr === 4) {
        for (var b = 0; b < BASES.length; b++) {
          var bm = BASES[b];
          if (Math.abs(cc - bm.c) <= 0) {
            var mSlot = machines[bm.id];
            if (!mSlot && st.hold && !st.hold.base) {
              machines[bm.id] = { cup: { base: bm.id, ready: false, tops: st.hold.tops.slice() }, prog: 0, spill: 0 };
              st.hold = null;
              DuoArena.SFX.move();
              return;
            } else if (mSlot && !st.hold) {
              st.hold = mSlot.cup;
              delete machines[bm.id];
              DuoArena.SFX.gem();
              return;
            }
          }
        }
        for (var t = 0; t < TOPS.length; t++) {
          var tp = TOPS[t];
          if (cc === tp.c && st.hold && st.hold.tops.indexOf(tp.id) === -1) {
            st.hold.tops.push(tp.id);
            DuoArena.SFX.click();
            addFloat(st.x, st.y - 22, tp.icon + ' +' + tp.name, '#fde047');
            return;
          }
        }
      }
    }

    function updateBot(dt) {
      if (!p2.isBot) return;
      p2.aiCd -= dt;
      function goXY(tx, ty, fx, fy) {
        var d = Math.hypot(tx - p2.x, ty - p2.y);
        if (d > 18) moveStaff(p2, tx - p2.x, ty - p2.y, dt);
        else { p2.fx = fx; p2.fy = fy; if (p2.aiCd <= 0) { doAction(p2); p2.aiCd = 0.25; } }
      }
      for (var bid in machines) {
        if (machines[bid].cup.ready && !p2.hold) {
          var bm = BASES.find(function (x) { return x.id === bid; });
          goXY((bm.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1); return;
        }
      }
      var targetSeat = -1, minT = 999;
      for (var i = 0; i < 4; i++) {
        if (customers[i] && customers[i].t < minT) { minT = customers[i].t; targetSeat = i; }
      }
      if (targetSeat < 0) return;
      var cust = customers[targetSeat];
      if (!p2.hold) {
        goXY(1.3 * TILE, TOP_Y + 2.2 * TILE, -1, 0);
      } else if (!p2.hold.base) {
        var bm2 = BASES.find(function (x) { return x.id === cust.base; });
        if (!machines[bm2.id]) goXY((bm2.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1);
      } else if (p2.hold.ready) {
        for (var k = 0; k < cust.tops.length; k++) {
          var tid = cust.tops[k];
          if (p2.hold.tops.indexOf(tid) === -1) {
            var tp = TOPS.find(function (x) { return x.id === tid; });
            goXY((tp.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1); return;
          }
        }
        if (drinkMatches(p2.hold, cust)) {
          goXY((SEATS[targetSeat] + 0.5) * TILE, TOP_Y + 1.4 * TILE, 0, -1);
        } else {
          goXY(1.3 * TILE, TOP_Y + 3.8 * TILE, -1, 0);
        }
      }
    }

    function finishShift() {
      finished = true;
      if (stress >= maxStress) DuoArena.SFX.die(); else DuoArena.SFX.win();
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + (stress >= maxStress ? '😫 QUÁN QUÁ TẢI KHÁCH!' : '🧋 HẾT CA BÁN HÀNG XUẤT SẮC!') + '</h3>' +
        '<p>Doanh thu: <strong>$' + score + '</strong> · Đã bán: <strong>' + served + ' ly</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="fc-rematch">Mở quán lại</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#fc-rematch').onclick = function () { restart(true); };
    }

    function step(dt) {
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 28 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      if (finished) return;

      if (isGuest) {
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('fc_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        moveStaff(p2, gr - gl, gd - gu, dt);
        if (typeof p2.tx === 'number' && Math.hypot(p2.tx - p2.x, p2.ty - p2.y) > 190) {
          p2.x = p2.tx; p2.y = p2.ty;
        }
        var fSig = gu + '' + gd + '' + gl + '' + gr;
        step.sendPose({
          u: gu, d: gd, l: gl, r: gr,
          x: Math.round(p2.x), y: Math.round(p2.y),
          fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100)
        }, fSig, p2.x, p2.y);
        if (typeof p1.tx === 'number') {
          var ox = p1.x, oy = p1.y;
          p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 24);
          p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 24);
          if (Math.hypot(p1.x - ox, p1.y - oy) > 0.4) p1.walkT += dt * 13;
        }
        return;
      }

      timeLeft -= dt;
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (sec !== lastSec) { lastSec = sec; timeEl.textContent = sec + 's'; }
      if (timeLeft <= 0) { finishShift(); return; }

      custTimer -= dt;
      if (custTimer <= 0) { custTimer = Math.max(4.5, 9 - served * 0.25); spawnCustomer(); }

      for (var i = 0; i < 4; i++) {
        var c = customers[i];
        if (!c) continue;
        c.t -= dt;
        if (c.t <= 0) {
          customers[i] = null;
          stress++; combo = 1;
          stressEl.textContent = stress + '/' + maxStress; comboEl.textContent = '1';
          DuoArena.SFX.die();
          addFloat((SEATS[i] + 0.5) * TILE, TOP_Y + 26, '😡 Khách bỏ đi!', '#ef4444');
          if (stress >= maxStress) { finishShift(); return; }
        }
      }

      for (var bid in machines) {
        var m = machines[bid];
        if (!m.cup.ready) {
          m.prog += dt / 2.2;
          if (m.prog >= 1) { m.prog = 1; m.cup.ready = true; DuoArena.SFX.gem(); }
        } else {
          m.spill += dt / 9.5;
          if (m.spill >= 1) {
            m.spill = 0;
            var bm = BASES.find(function (x) { return x.id === bid; });
            if (spills.length < 4) spills.push({ x: (bm.c + 0.5) * TILE, y: TOP_Y + 4.2 * TILE });
            DuoArena.SFX.hit();
            addFloat((bm.c + 0.5) * TILE, TOP_Y + 4.4 * TILE, '💦 Tràn ly!', '#38bdf8');
          }
        }
      }

      var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
      var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
      moveStaff(p1, dx1, dy1, dt);

      if (mode === 'local') {
        var dx2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        var dy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        moveStaff(p2, dx2, dy2, dt);
      } else if (isHost) {
        moveStaff(p2, guestKeys.r - guestKeys.l, guestKeys.d - guestKeys.u, dt);
        if (typeof guestKeys.x === 'number') {
          DuoArena.applyClientPos(p2, Math.max(TILE * 0.4, Math.min(W - TILE * 0.4, guestKeys.x)), Math.max(TOP_Y + TILE * 1.2, Math.min(H - TILE * 0.6, guestKeys.y)), dt, 160);
          if (typeof guestKeys.fx === 'number') { p2.fx = guestKeys.fx / 100; p2.fy = guestKeys.fy / 100; }
        }
      } else if (p2.isBot) {
        updateBot(dt);
      }

      if (isHost) {
        if (!step.fcDelta) step.fcDelta = DuoArena.createDeltaTracker(24);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.032 : 0.05)) {
          netAccum = 0;
          var hb = step.fcDelta.tick();
          var pkt = {
            type: 'fc_st', sc: score, sv: served, cb: combo, st: stress, tm: Math.round(timeLeft), fn: finished ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hold],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hold]
          };
          var cuSlim = customers.map(function (c) { return c ? [c.base, c.top, Math.round(c.t)] : null; });
          if (hb || step.fcDelta.changed('cu', cuSlim)) pkt.cu = customers;
          if (hb || step.fcDelta.changed('mc', machines)) pkt.mc = machines;
          if (hb || step.fcDelta.changed('sp', spills)) pkt.sp = spills;
          DuoArena.Net.send(pkt);
        }
      }
    }

    /* Realistic Transparent 2.5D Boba Cup Renderer */
    function drawCup(x, y, cup) {
      if (!cup) return;
      ctx.save(); ctx.translate(x, y);
      var baseObj = BASES.find(function (b) { return b.id === cup.base; });
      // Colorful straw
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(6, -22); ctx.stroke();
      // Tapered transparent cup
      ctx.fillStyle = baseObj ? baseObj.col : 'rgba(226,232,240,0.8)';
      ctx.beginPath();
      ctx.moveTo(-12, -13); ctx.lineTo(12, -13); ctx.lineTo(9, 14); ctx.lineTo(-9, 14); ctx.closePath();
      ctx.fill();
      // Tapioca Boba pearls at bottom
      if (cup.tops.indexOf('boba') !== -1) {
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(-4, 9, 2.5, 0, Math.PI * 2); ctx.arc(1, 10, 2.5, 0, Math.PI * 2); ctx.arc(5, 8.5, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      // Ice cubes floating mid-cup
      if (cup.tops.indexOf('ice') !== -1) {
        ctx.fillStyle = 'rgba(224,242,254,0.85)';
        ctx.fillRect(-6, -4, 5, 5); ctx.fillRect(2, -2, 5, 5);
      }
      // Whipped Cream Cheese foam cap
      if (cup.tops.indexOf('cream') !== -1) {
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath(); ctx.ellipse(0, -11, 11.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -13); ctx.lineTo(12, -13); ctx.lineTo(9, 14); ctx.lineTo(-9, 14); ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      var topG = ctx.createLinearGradient(0, 0, 0, TOP_Y);
      topG.addColorStop(0, '#1e1b4b'); topG.addColorStop(1, '#312e81');
      ctx.fillStyle = topG; ctx.fillRect(0, 0, W, TOP_Y);
      for (var i = 0; i < 4; i++) {
        var sx = (SEATS[i] + 0.5) * TILE;
        var cust = customers[i];
        if (!cust) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath(); ctx.roundRect(sx - 56, 12, 112, 64, 12); ctx.fill();
          continue;
        }
        var bObj = BASES.find(function (b) { return b.id === cust.base; });
        var tIcons = cust.tops.map(function (id) { return TOPS.find(function (z) { return z.id === id; }).icon; }).join('');
        var pct = Math.max(0, cust.t / cust.maxT);
        var mood = pct > 0.5 ? '😊' : (pct > 0.25 ? '😰' : '😡');
        ctx.fillStyle = pct < 0.25 ? '#fef2f2' : '#fffbeb';
        ctx.beginPath(); ctx.roundRect(sx - 62, 8, 124, 72, 12); ctx.fill();
        ctx.strokeStyle = pct > 0.35 ? '#ec4899' : '#ef4444'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(mood + ' ' + (bObj ? bObj.icon : '') + tIcons, sx, 34);
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(sx - 52, 60, 104, 8, 4); ctx.fill();
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.beginPath(); ctx.roundRect(sx - 52, 60, Math.max(4, 104 * pct), 8, 4); ctx.fill();
      }

      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          if (!isWall(c, r)) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#fdf2f8' : '#fce7f3';
            ctx.fillRect(x, y, TILE, TILE);
            if (r === 1) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y, TILE, 7); }
          } else {
            ctx.fillStyle = '#3b0764';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 6); ctx.fill();
            ctx.fillStyle = '#581c87';
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, TILE - 4, TILE - 11, 5); ctx.fill();
          }
        }
      }

      for (var s = 0; s < 4; s++) {
        ctx.fillStyle = customers[s] ? '#ec4899' : '#9d174d';
        ctx.beginPath(); ctx.roundRect(SEATS[s] * TILE + 4, TOP_Y + 4, TILE - 8, TILE - 12, 6); ctx.fill();
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🛎️', (SEATS[s] + 0.5) * TILE, TOP_Y + TILE / 2 - 3);
      }

      ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(4, TOP_Y + 2 * TILE + 4, TILE - 8, TILE - 12, 6); ctx.fill();
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🥤', TILE / 2, TOP_Y + 2.5 * TILE - 3);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(4, TOP_Y + 4 * TILE + 4, TILE - 8, TILE - 12, 6); ctx.fill();
      ctx.fillText('🗑️', TILE / 2, TOP_Y + 4.5 * TILE - 3);

      for (var b = 0; b < BASES.length; b++) {
        var bm = BASES[b];
        var bx = bm.c * TILE, by = TOP_Y + bm.r * TILE;
        ctx.fillStyle = bm.col; ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, TILE - 8, TILE - 12, 6); ctx.fill();
        ctx.font = '24px sans-serif'; ctx.fillText(bm.icon, bx + TILE / 2, by + TILE / 2 - 3);
        var ms = machines[bm.id];
        if (ms) {
          // Animated pouring liquid stream while brewing!
          if (!ms.cup.ready) {
            ctx.strokeStyle = bm.col; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(bx + TILE / 2, by + 12); ctx.lineTo(bx + TILE / 2, by + TILE / 2 - 14); ctx.stroke();
          }
          drawCup(bx + TILE / 2, by + TILE / 2 - 4, ms.cup);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(bx + 8, by + 6, TILE - 16, 7);
          ctx.fillStyle = ms.cup.ready ? '#fde047' : '#38bdf8';
          ctx.fillRect(bx + 8, by + 6, (TILE - 16) * ms.prog, 7);
        }
      }

      for (var t = 0; t < TOPS.length; t++) {
        var tp = TOPS[t];
        var tx = tp.c * TILE, ty = TOP_Y + tp.r * TILE;
        ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.roundRect(tx + 4, ty + 4, TILE - 8, TILE - 12, 6); ctx.fill();
        ctx.font = '24px sans-serif'; ctx.fillText(tp.icon, tx + TILE / 2, ty + TILE / 2 - 3);
      }

      for (var sp = 0; sp < spills.length; sp++) {
        ctx.fillStyle = 'rgba(14,165,233,0.48)';
        ctx.beginPath(); ctx.ellipse(spills[sp].x, spills[sp].y, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(spills[sp].x - 7, spills[sp].y - 4, 8, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      }

      [p1, p2].forEach(function (st) {
        var bob = Math.sin(st.walkT || 0) * 2.5;
        ctx.save(); ctx.translate(st.x, st.y);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.ellipse(0, 17, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -Math.abs(bob));
        ctx.fillStyle = st.col; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        // Cute barista face + directional eyes + visor cap
        var ex = (st.fx || 0) * 4.5, ey = (st.fy || 0) * 3.5;
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(ex * 0.5, -2 + ey * 0.4, 12.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex * 0.8 - 3.8, -2 + ey * 0.6, 2, 0, Math.PI * 2);
        ctx.arc(ex * 0.8 + 3.8, -2 + ey * 0.6, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(st.id === 1 ? 'P1' : (st.isBot ? 'AI' : 'P2'), 0, 14);
        if (st.hold) drawCup(st.fx * 24, st.fy * 24, st.hold);
        ctx.restore();
      });

      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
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

    var fcKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || finished) return;
        if (isGuest) {
          if (code === 'Space' || code === 'KeyE' || code === 'Enter') DuoArena.Net.send({ type: 'fc_act', x: Math.round(p2.x), y: Math.round(p2.y), fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100) });
          return;
        }
        if (code === 'Space' || code === 'KeyE') doAction(p1);
        else if (mode === 'local' && code === 'Enter') doAction(p2);
      }
    });

    container.querySelectorAll('[data-fck]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.fck];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var actBtn = container.querySelector('#fc-btn-act');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'fc_act', x: Math.round(p2.x), y: Math.round(p2.y), fx: Math.round(p2.fx * 100), fy: Math.round(p2.fy * 100) }); else doAction(p1); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'fc_in') guestKeys = msg;
        else if (isHost && msg.type === 'fc_act') { if (typeof msg.x === 'number' && Math.hypot(msg.x - p2.x, msg.y - p2.y) < 160) { p2.x = msg.x; p2.y = msg.y; } if (typeof msg.fx === 'number') { p2.fx = msg.fx / 100; p2.fy = msg.fy / 100; } doAction(p2); }
        else if (msg.type === 'fc_restart') restart(false);
        else if (isGuest && msg.type === 'fc_st') {
          var nSc = msg.sc || 0, nSv = msg.sv || 0, nCb = msg.cb || 1, nSt = msg.st || 0, nTm = msg.tm || 0;
          if (nSc !== score) { score = nSc; scoreEl.textContent = '$' + score; }
          if (nSv !== served) { served = nSv; servedEl.textContent = String(served); }
          if (nCb !== combo) { combo = nCb; comboEl.textContent = String(combo); }
          if (nSt !== stress) { stress = nSt; stressEl.textContent = stress + '/' + maxStress; }
          if (nTm !== timeLeft) { timeLeft = nTm; timeEl.textContent = timeLeft + 's'; }
          if (msg.p1) { p1.tx = msg.p1[0]; p1.ty = msg.p1[1]; p1.hold = msg.p1[2]; }
          if (msg.p2) { p2.tx = msg.p2[0]; p2.ty = msg.p2[1]; p2.hold = msg.p2[2]; }
          if (msg.cu) customers = msg.cu;
          if (msg.mc) machines = msg.mc;
          if (msg.sp) spills = msg.sp;
          if (msg.fn && !finished) finishShift();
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
        fcKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     3. CỜ TƯỚNG 9×10 GỖ HƯƠNG 3D / XIANGQI (CHUẨN LUẬT · HOA THỊ · CACHE)
     ========================================================================= */
  DuoArena.createXiangqiGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var P = DuoArena.Players;

    var COLS = 9, ROWS = 10, CELL = 56, PAD = 44;
    var W = PAD * 2 + (COLS - 1) * CELL;
    var H = PAD * 2 + (ROWS - 1) * CELL;
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var LABELS = {
      1: { K: '帥', A: '仕', E: '相', H: '傌', R: '俥', C: '炮', P: '兵' },
      2: { K: '將', A: '士', E: '象', H: '馬', R: '車', C: '砲', P: '卒' }
    };
    var VALS = { K: 10000, R: 90, C: 48, H: 42, E: 22, A: 22, P: 12 };

    var board = [], turn = 1, winner = 0, selected = -1, lastMove = null, inCheckSide = 0, history = [];
    var cachedLegal = null;
    var aiTimer = null, destroyed = false;

    // Pre-bake rich Rosewood Xiangqi board onto offscreen canvas
    var boardCache = document.createElement('canvas');
    boardCache.width = W; boardCache.height = H;
    var bCtx = boardCache.getContext('2d');
    (function bakeBoard() {
      var bg = bCtx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#eac88e'); bg.addColorStop(0.5, '#ddb170'); bg.addColorStop(1, '#c89552');
      bCtx.fillStyle = bg; bCtx.fillRect(0, 0, W, H);
      // Wood grain lines
      bCtx.strokeStyle = 'rgba(120, 62, 20, 0.06)'; bCtx.lineWidth = 2;
      for (var y = 6; y < H; y += 11) {
        bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.bezierCurveTo(W * 0.3, y + 3, W * 0.7, y - 3, W, y); bCtx.stroke();
      }
      bCtx.strokeStyle = '#4a2511'; bCtx.lineWidth = 4;
      bCtx.strokeRect(PAD - 10, PAD - 10, (COLS - 1) * CELL + 20, (ROWS - 1) * CELL + 20);
      bCtx.strokeStyle = '#6b3a19'; bCtx.lineWidth = 1.6;
      for (var r = 0; r < ROWS; r++) {
        bCtx.beginPath(); bCtx.moveTo(PAD, PAD + r * CELL); bCtx.lineTo(PAD + 8 * CELL, PAD + r * CELL); bCtx.stroke();
      }
      for (var c = 0; c < COLS; c++) {
        var vx = PAD + c * CELL;
        if (c === 0 || c === 8) {
          bCtx.beginPath(); bCtx.moveTo(vx, PAD); bCtx.lineTo(vx, PAD + 9 * CELL); bCtx.stroke();
        } else {
          bCtx.beginPath(); bCtx.moveTo(vx, PAD); bCtx.lineTo(vx, PAD + 4 * CELL); bCtx.stroke();
          bCtx.beginPath(); bCtx.moveTo(vx, PAD + 5 * CELL); bCtx.lineTo(vx, PAD + 9 * CELL); bCtx.stroke();
        }
      }
      function diag(c1, r1, c2, r2) {
        bCtx.beginPath(); bCtx.moveTo(PAD + c1 * CELL, PAD + r1 * CELL); bCtx.lineTo(PAD + c2 * CELL, PAD + r2 * CELL); bCtx.stroke();
      }
      diag(3, 0, 5, 2); diag(5, 0, 3, 2);
      diag(3, 7, 5, 9); diag(5, 7, 3, 9);

      // Traditional Cannon & Soldier star marks (Hoa Thị)
      function starMark(c, r) {
        var sx = PAD + c * CELL, sy = PAD + r * CELL, d = 5, l = 9;
        var sides = [];
        if (c > 0) sides.push([-1, -1], [-1, 1]);
        if (c < 8) sides.push([1, -1], [1, 1]);
        sides.forEach(function (s) {
          bCtx.beginPath();
          bCtx.moveTo(sx + s[0] * d, sy + s[1] * (d + l));
          bCtx.lineTo(sx + s[0] * d, sy + s[1] * d);
          bCtx.lineTo(sx + s[0] * (d + l), sy + s[1] * d);
          bCtx.stroke();
        });
      }
      [[1,2],[7,2],[1,7],[7,7],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6]].forEach(function (pt) { starMark(pt[0], pt[1]); });

      bCtx.fillStyle = 'rgba(74, 37, 17, 0.75)'; bCtx.font = '800 24px serif';
      bCtx.textAlign = 'center'; bCtx.textBaseline = 'middle';
      bCtx.fillText('楚 河', PAD + 2 * CELL, PAD + 4.5 * CELL);
      bCtx.fillText('漢 界', PAD + 6 * CELL, PAD + 4.5 * CELL);
    })();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="xq-status">Cờ Tướng 9×10 — Quân Đỏ đi trước</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">' + P.name(mode, 1, 'Đỏ') + ' vs ' + P.name(mode, 2, 'Đen') + '</span>' +
            (mode !== 'online' ? '<button type="button" class="btn-sm" id="xq-undo">↩ Đi lại</button>' : '') +
            '<button type="button" class="btn-sm btn-go hidden" id="xq-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="xq-wrap">' +
          '<canvas id="xq-canvas"></canvas>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#xq-canvas');
    var ctx = canvas.getContext('2d');
    var statusEl = container.querySelector('#xq-status');
    var rematchBtn = container.querySelector('#xq-rematch');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#xq-wrap'), W, H, { hasControls: false, maxScale: 1.25 });
    }

    function initBoard() {
      board = new Array(90).fill(null);
      var back = ['R','H','E','A','K','A','E','H','R'];
      for (var c = 0; c < 9; c++) {
        board[c] = { s: 2, t: back[c] };
        board[9 * 9 + c] = { s: 1, t: back[c] };
      }
      board[2 * 9 + 1] = { s: 2, t: 'C' }; board[2 * 9 + 7] = { s: 2, t: 'C' };
      board[7 * 9 + 1] = { s: 1, t: 'C' }; board[7 * 9 + 7] = { s: 1, t: 'C' };
      [0, 2, 4, 6, 8].forEach(function (c2) {
        board[3 * 9 + c2] = { s: 2, t: 'P' };
        board[6 * 9 + c2] = { s: 1, t: 'P' };
      });
      turn = 1; winner = 0; selected = -1; lastMove = null; inCheckSide = 0; cachedLegal = null;
    }

    function inPalace(r, c, side) {
      if (c < 3 || c > 5) return false;
      return side === 1 ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2);
    }

    function pseudoMoves(b, idx) {
      var pc = b[idx];
      if (!pc) return [];
      var r = Math.floor(idx / 9), c = idx % 9, s = pc.s, out = [];
      function push(nr, nc) {
        if (nr < 0 || nr >= 10 || nc < 0 || nc >= 9) return;
        var ni = nr * 9 + nc;
        if (!b[ni] || b[ni].s !== s) out.push({ from: idx, to: ni });
      }
      if (pc.t === 'K') {
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) { var nr = r + d[0], nc = c + d[1]; if (inPalace(nr, nc, s)) push(nr, nc); });
      } else if (pc.t === 'A') {
        [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function (d) { var nr = r + d[0], nc = c + d[1]; if (inPalace(nr, nc, s)) push(nr, nc); });
      } else if (pc.t === 'E') {
        [[2,2],[2,-2],[-2,2],[-2,-2]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nr >= 10 || nc < 0 || nc >= 9) return;
          if ((s === 1 && nr < 5) || (s === 2 && nr > 4)) return;
          if (b[(r + d[0] / 2) * 9 + (c + d[1] / 2)]) return;
          push(nr, nc);
        });
      } else if (pc.t === 'H') {
        [[-2,-1,-1,0],[-2,1,-1,0],[2,-1,1,0],[2,1,1,0],[-1,-2,0,-1],[1,-2,0,-1],[-1,2,0,1],[1,2,0,1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1], lr = r + d[2], lc = c + d[3];
          if (nr < 0 || nr >= 10 || nc < 0 || nc >= 9) return;
          if (b[lr * 9 + lc]) return;
          push(nr, nc);
        });
      } else if (pc.t === 'R') {
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          while (nr >= 0 && nr < 10 && nc >= 0 && nc < 9) {
            var ni = nr * 9 + nc;
            if (!b[ni]) out.push({ from: idx, to: ni });
            else { if (b[ni].s !== s) out.push({ from: idx, to: ni }); break; }
            nr += d[0]; nc += d[1];
          }
        });
      } else if (pc.t === 'C') {
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1], jumped = false;
          while (nr >= 0 && nr < 10 && nc >= 0 && nc < 9) {
            var ni = nr * 9 + nc;
            if (!jumped) {
              if (!b[ni]) out.push({ from: idx, to: ni });
              else jumped = true;
            } else if (b[ni]) {
              if (b[ni].s !== s) out.push({ from: idx, to: ni });
              break;
            }
            nr += d[0]; nc += d[1];
          }
        });
      } else if (pc.t === 'P') {
        var fwd = s === 1 ? -1 : 1;
        push(r + fwd, c);
        if (s === 1 ? r <= 4 : r >= 5) { push(r, c - 1); push(r, c + 1); }
      }
      return out;
    }

    function applySim(b, mv) { var nb = b.slice(); nb[mv.to] = nb[mv.from]; nb[mv.from] = null; return nb; }

    function generalsFacing(b) {
      var k1 = -1, k2 = -1;
      for (var i = 0; i < 90; i++) if (b[i] && b[i].t === 'K') { if (b[i].s === 1) k1 = i; else k2 = i; }
      if (k1 < 0 || k2 < 0 || (k1 % 9) !== (k2 % 9)) return false;
      var col = k1 % 9;
      for (var r = Math.floor(k2 / 9) + 1; r < Math.floor(k1 / 9); r++) if (b[r * 9 + col]) return false;
      return true;
    }

    function isInCheck(b, side) {
      if (generalsFacing(b)) return true;
      var kIdx = -1;
      for (var i = 0; i < 90; i++) if (b[i] && b[i].s === side && b[i].t === 'K') { kIdx = i; break; }
      if (kIdx < 0) return true;
      var opp = side === 1 ? 2 : 1;
      for (var j = 0; j < 90; j++) {
        if (!b[j] || b[j].s !== opp) continue;
        var pm = pseudoMoves(b, j);
        for (var m = 0; m < pm.length; m++) if (pm[m].to === kIdx) return true;
      }
      return false;
    }

    function legalMoves(b, side) {
      var res = [];
      for (var i = 0; i < 90; i++) {
        if (!b[i] || b[i].s !== side) continue;
        var pm = pseudoMoves(b, i);
        for (var j = 0; j < pm.length; j++) {
          var nb = applySim(b, pm[j]);
          if (!isInCheck(nb, side)) res.push(pm[j]);
        }
      }
      return res;
    }

    function getTurnLegal() {
      if (!cachedLegal) cachedLegal = legalMoves(board, turn);
      return cachedLegal;
    }

    function evalBoard(b) {
      var sc = 0;
      for (var i = 0; i < 90; i++) {
        var pc = b[i]; if (!pc) continue;
        var r = Math.floor(i / 9);
        var v = VALS[pc.t] || 10;
        if (pc.t === 'P' && ((pc.s === 1 && r <= 4) || (pc.s === 2 && r >= 5))) v += 14;
        sc += pc.s === 2 ? v : -v;
      }
      return sc;
    }

    function pickAIMove() {
      var moves = getTurnLegal();
      if (moves.length === 0) return null;
      var best = moves[0], bestSc = -Infinity;
      for (var i = 0; i < moves.length; i++) {
        var nb = applySim(board, moves[i]);
        var oppMoves = legalMoves(nb, 1);
        var worstReply = Infinity;
        if (oppMoves.length === 0) return moves[i];
        for (var j = 0; j < oppMoves.length; j++) {
          var sc = evalBoard(applySim(nb, oppMoves[j]));
          if (sc < worstReply) worstReply = sc;
        }
        worstReply += Math.random() * 1.5;
        if (worstReply > bestSc) { bestSc = worstReply; best = moves[i]; }
      }
      return best;
    }

    function executeMove(mv, fromNet) {
      if (winner || !mv || !board[mv.from] || board[mv.from].s !== turn) return;
      if (mode !== 'online') {
        history.push({ b: board.map(function (x) { return x ? { s: x.s, t: x.t } : null; }), turn: turn, lm: lastMove, chk: inCheckSide });
        if (history.length > 40) history.shift();
      }
      var cap = !!board[mv.to];
      board = applySim(board, mv);
      lastMove = mv;
      selected = -1;
      cachedLegal = null;
      if (cap) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'xq_mv', mv: mv });

      var next = turn === 1 ? 2 : 1;
      var nextMoves = legalMoves(board, next);
      inCheckSide = isInCheck(board, next) ? next : 0;
      if (nextMoves.length === 0) {
        winner = turn;
        DuoArena.SFX.win();
      } else {
        turn = next;
        cachedLegal = nextMoves;
        if (inCheckSide) DuoArena.SFX.gem();
      }
      updateUI();
      draw();

      if (!winner && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () {
          if (destroyed || winner || turn !== 2) return;
          var pick = pickAIMove();
          if (pick) executeMove(pick, true);
        }, 280);
      }
    }

    function updateUI() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = P.win(mode, winner, mySide, winner === 1 ? 'Đỏ' : 'Đen');
        statusEl.className = 'status-banner win';
      } else {
        var hint = inCheckSide === turn ? 'CHIẾU TƯỚNG!' : '';
        statusEl.textContent = P.turn(mode, turn, mySide, turn === 1 ? 'Đỏ' : 'Đen', hint);
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }
    }

    function draw() {
      ctx.drawImage(boardCache, 0, 0);

      if (lastMove) {
        [lastMove.from, lastMove.to].forEach(function (sq) {
          var cx = PAD + (sq % 9) * CELL, cy = PAD + Math.floor(sq / 9) * CELL;
          ctx.strokeStyle = 'rgba(245,158,11,0.9)'; ctx.lineWidth = 3;
          ctx.strokeRect(cx - 23, cy - 23, 46, 46);
        });
      }
      var selMoves = selected >= 0 ? getTurnLegal().filter(function (m) { return m.from === selected; }) : [];
      selMoves.forEach(function (m) {
        var mx = PAD + (m.to % 9) * CELL, my = PAD + Math.floor(m.to / 9) * CELL;
        ctx.fillStyle = board[m.to] ? 'rgba(239,68,68,0.45)' : 'rgba(16,185,129,0.58)';
        ctx.beginPath(); ctx.arc(mx, my, board[m.to] ? 26 : 9, 0, Math.PI * 2); ctx.fill();
      });

      // 3D Beveled Wooden Chess Discs
      for (var i = 0; i < 90; i++) {
        var pc = board[i]; if (!pc) continue;
        var px = PAD + (i % 9) * CELL, py = PAD + Math.floor(i / 9) * CELL;
        var lifted = i === selected ? -4 : 0;
        ctx.save();
        // Cast shadow
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.arc(px + 2, py + 4 - lifted * 0.5, 23, 0, Math.PI * 2); ctx.fill();
        // Thick wooden side rim
        ctx.fillStyle = '#b48349';
        ctx.beginPath(); ctx.arc(px, py + 3 + lifted, 23, 0, Math.PI * 2); ctx.fill();
        // Top polished ivory-wood disc
        var pg = ctx.createRadialGradient(px - 6, py - 6 + lifted, 3, px, py + lifted, 24);
        pg.addColorStop(0, '#fffdf5'); pg.addColorStop(0.75, '#f8e6c1'); pg.addColorStop(1, '#d8b47c');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py + lifted, 22.5, 0, Math.PI * 2); ctx.fill();
        if (pc.t === 'K' && inCheckSide === pc.s) {
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(px, py + lifted, 26, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = i === selected ? '#22c55e' : (pc.s === 1 ? '#b91c1c' : '#1e293b');
        ctx.lineWidth = i === selected ? 3.5 : 2.2; ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py + lifted, 18.5, 0, Math.PI * 2);
        ctx.strokeStyle = pc.s === 1 ? 'rgba(185,28,28,0.42)' : 'rgba(15,23,42,0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = pc.s === 1 ? '#b91c1c' : '#0f172a';
        ctx.font = '800 23px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(LABELS[pc.s][pc.t], px, py + 1 + lifted);
        ctx.restore();
      }
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (winner) return;
      if (mode === 'ai' && turn !== 1) return;
      if (mode === 'online' && turn !== mySide) return;
      var rect = canvas.getBoundingClientRect();
      var cx = (e.clientX - rect.left) * (W / rect.width);
      var cy = (e.clientY - rect.top) * (H / rect.height);
      var c = Math.round((cx - PAD) / CELL), r = Math.round((cy - PAD) / CELL);
      if (c < 0 || c >= 9 || r < 0 || r >= 10) return;
      var idx = r * 9 + c;
      if (selected >= 0) {
        var match = getTurnLegal().find(function (m) { return m.from === selected && m.to === idx; });
        if (match) { executeMove(match, false); return; }
      }
      if (board[idx] && board[idx].s === turn) {
        selected = (selected === idx) ? -1 : idx;
        DuoArena.SFX.click();
        draw();
      }
    });

    function restart(broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      history = [];
      initBoard(); updateUI(); draw();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'xq_restart' });
    }
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var undoBtn = container.querySelector('#xq-undo');
    if (undoBtn) {
      undoBtn.onclick = function () {
        undoBtn.blur();
        if (history.length === 0) { DuoArena.toast('Chưa có nước đi để hoàn tác.'); return; }
        if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
        var steps = (mode === 'ai' && turn === 1 && history.length >= 2) ? 2 : 1;
        var snap = null;
        for (var u = 0; u < steps && history.length; u++) snap = history.pop();
        if (snap) {
          board = snap.b; turn = snap.turn; lastMove = snap.lm; inCheckSide = snap.chk;
          winner = 0; selected = -1; cachedLegal = null;
          DuoArena.SFX.click(); updateUI(); draw();
        }
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'xq_mv') executeMove(msg.mv, true);
        else if (msg.type === 'xq_restart') restart(false);
      });
    }

    window.addEventListener('resize', resize);
    resize();
    initBoard(); updateUI(); draw();

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        if (aiTimer) clearTimeout(aiTimer);
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
