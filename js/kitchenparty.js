(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. BẾP LOẠN ĐÔI / OVERCOOKED KITCHEN (CO-OP 2 ĐẦU BẾP · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createOvercookedGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 11, ROWS = 7, TILE = 68;
    var W = COLS * TILE, H = ROWS * TILE + 88;
    var TOP_Y = 88;
    var SHIFT_TIME = 120;

    // Station types on border & island
    // C: counter, B: bun, M: meat, L: lettuce, T: tomato, H: cheese
    // K: chop board, S: stove, P: plate stack, D: serve pass, X: trash
    var LAYOUT = [
      'C B M L T H K K P C C'.split(' '),
      'C . . . . . . . . . D'.split(' '),
      'S . . C C C . . . . D'.split(' '),
      'S . . . . . . . . . C'.split(' '),
      'C . . . . . . . . . C'.split(' '),
      'K . . . . . . . . . X'.split(' '),
      'C C C C S S C C P C C'.split(' ')
    ];

    var RECIPES = [
      { id: 'salad', name: 'Salad Tươi', need: ['lettuce_c', 'tomato_c'], pay: 60, time: 38 },
      { id: 'burger', name: 'Burger Bò', need: ['bun', 'meat_k'], pay: 75, time: 42 },
      { id: 'burger_l', name: 'Burger Rau', need: ['bun', 'meat_k', 'lettuce_c'], pay: 95, time: 48 },
      { id: 'burger_c', name: 'Burger Phô Mai', need: ['bun', 'meat_k', 'lettuce_c', 'cheese'], pay: 120, time: 54 }
    ];

    var ICONS = {
      bun: '🍞', meat: '🥩', meat_c: '🍖', meat_k: '🍔', meat_b: '💨',
      lettuce: '🥬', lettuce_c: '🥗', tomato: '🍅', tomato_c: '🍅',
      cheese: '🧀'
    };

    var counters = {}; // key "c,r" -> { item, prog, burn }
    var orders = [], floats = [], particles = [];
    var score = 0, served = 0, combo = 1, timeLeft = SHIFT_TIME, orderTimer = 2, finished = false;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0 };

    function makeChef(id, c, r, col, hat) {
      return { id: id, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE, fx: 0, fy: 1, col: col, hat: hat, hold: null, isBot: mode === 'ai' && id === 2, aiCd: 0 };
    }
    var p1 = makeChef(1, 2, 3, '#f97316', '#fff7ed');
    var p2 = makeChef(2, 8, 3, '#38bdf8', '#e0f2fe');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(245,158,11,0.6)">💰 <strong id="oc-score">$0</strong></span>' +
            '<span class="pill-stat">🍽️ <strong id="oc-served">0</strong> món · 🔥 x<strong id="oc-combo">1</strong></span>' +
            '<span class="pill-stat">⏱ <strong id="oc-time">120s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner">' + (mode === 'local' ? 'P1: WASD+E nhặt/đặt · F thái | P2: Mũi tên+Enter · / thái' : 'WASD/Mũi tên · Space/E nhặt/đặt/thái · Phối hợp Đầu bếp AI!') + '</span>' +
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
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#oc-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#oc-overlay');
    var scoreEl = container.querySelector('#oc-score');
    var servedEl = container.querySelector('#oc-served');
    var comboEl = container.querySelector('#oc-combo');
    var timeEl = container.querySelector('#oc-time');
    var lastSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#oc-wrap'), W, H, { hasControls: true, maxScale: 1.32 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.2, max: 1.2 });
    }

    function spawnOrder() {
      if (orders.length >= 4) return;
      var rec = RECIPES[Math.floor(Math.random() * RECIPES.length)];
      orders.push({ id: rec.id, name: rec.name, need: rec.need.slice(), pay: rec.pay, t: rec.time, maxT: rec.time });
    }

    function restart(broadcast) {
      counters = {};
      orders = []; floats = []; particles = [];
      score = 0; served = 0; combo = 1; timeLeft = SHIFT_TIME; orderTimer = 1; finished = false;
      p1 = makeChef(1, 2, 3, '#f97316', '#fff7ed');
      p2 = makeChef(2, 8, 3, '#38bdf8', '#e0f2fe');
      spawnOrder(); spawnOrder();
      overlay.classList.add('hidden');
      scoreEl.textContent = '$0'; servedEl.textContent = '0'; comboEl.textContent = '1'; timeEl.textContent = SHIFT_TIME + 's';
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'oc_restart' });
    }

    function stationAt(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 'C';
      return LAYOUT[r][c];
    }

    function frontTile(ch) {
      var cc = Math.floor(ch.x / TILE);
      var rr = Math.floor((ch.y - TOP_Y) / TILE);
      var fc = cc + Math.round(ch.fx);
      var fr = rr + Math.round(ch.fy);
      if (fc >= 0 && fc < COLS && fr >= 0 && fr < ROWS && LAYOUT[fr][fc] !== '.') return { c: fc, r: fr, st: LAYOUT[fr][fc] };
      // Check nearest adjacent station
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (var i = 0; i < 4; i++) {
        var nc = cc + dirs[i][0], nr = rr + dirs[i][1];
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && LAYOUT[nr][nc] !== '.') {
          return { c: nc, r: nr, st: LAYOUT[nr][nc] };
        }
      }
      return null;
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

    function doInteract(ch) {
      if (finished) return;
      var ft = frontTile(ch);
      if (!ft) return;
      var key = ft.c + ',' + ft.r;
      var slot = counters[key] || null;
      var st = ft.st;

      // Trash bin
      if (st === 'X') {
        if (ch.hold) {
          if (ch.hold.kind === 'plate') ch.hold.items = [];
          else ch.hold = null;
          DuoArena.SFX.miss();
          addFloat(ch.x, ch.y - 24, '🗑️ Đã bỏ', '#94a3b8');
        }
        return;
      }

      // Serving pass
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

      // Ingredient crates (when hands empty)
      var crateMap = { B: 'bun', M: 'meat', L: 'lettuce', T: 'tomato', H: 'cheese' };
      if (crateMap[st] && !ch.hold && !slot) {
        ch.hold = { kind: 'ing', type: crateMap[st] };
        DuoArena.SFX.click();
        return;
      }

      // Plate stack
      if (st === 'P' && !ch.hold && !slot) {
        ch.hold = { kind: 'plate', items: [] };
        DuoArena.SFX.click();
        return;
      }

      // Chopping board: if holding nothing and raw choppable item is on board -> CHOP!
      if (st === 'K' && !ch.hold && slot && slot.item && slot.item.kind === 'ing') {
        var tp = slot.item.type;
        if (tp === 'meat' || tp === 'lettuce' || tp === 'tomato') {
          slot.prog = (slot.prog || 0) + 0.35;
          DuoArena.SFX.hit();
          if (slot.prog >= 1) {
            slot.item.type = tp + '_c';
            slot.prog = 0;
            DuoArena.SFX.gem();
            addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '🔪 Xong!', '#34d399');
          }
          return;
        }
      }

      // Combine plate + ingredient!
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

      // Place onto empty counter/board/stove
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

      // Pick up from counter/board/stove
      if (!ch.hold && slot && slot.item) {
        ch.hold = slot.item;
        delete counters[key];
        DuoArena.SFX.click();
      }
    }

    function moveChef(ch, dx, dy, dt) {
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      ch.fx = dx; ch.fy = dy;
      var spd = 230, rad = 18;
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

    function updateSousChefAI(dt) {
      if (!p2.isBot || orders.length === 0) return;
      p2.aiCd -= dt;
      // Helper to walk to adjacent floor of tile (tc, tr) and interact
      function goStation(tc, tr) {
        var tx = (tc + 0.5) * TILE, ty = TOP_Y + (tr + 0.5) * TILE;
        var floorX = Math.max(TILE * 1.5, Math.min(W - TILE * 1.5, tx));
        var floorY = Math.max(TOP_Y + TILE * 1.5, Math.min(H - TILE * 1.5, ty));
        var d = Math.hypot(floorX - p2.x, floorY - p2.y);
        if (d > 26) {
          moveChef(p2, floorX - p2.x, floorY - p2.y, dt);
        } else {
          p2.fx = Math.sign(tx - p2.x); p2.fy = Math.sign(ty - p2.y);
          if (p2.aiCd <= 0) { doInteract(p2); p2.aiCd = 0.28; }
        }
      }
      // 1. If any stove has cooked meat_k, rescue it before it burns!
      for (var k in counters) {
        var sl = counters[k];
        if (sl.item && sl.item.type === 'meat_k' && !p2.hold) {
          var cr = k.split(',').map(Number);
          goStation(cr[0], cr[1]);
          return;
        }
      }
      // 2. If holding a finished matching plate -> serve at D (10,1)
      if (p2.hold && p2.hold.kind === 'plate' && matchOrder(p2.hold.items) >= 0) {
        goStation(10, 1); return;
      }
      // 3. If holding burnt meat -> trash at X (10,5)
      if (p2.hold && p2.hold.type === 'meat_b') { goStation(10, 5); return; }
      // 4. Otherwise prepare Salad or Burger components automatically
      var target = orders[0];
      if (!p2.hold) {
        // Check if chopping board (7,0) has raw item to chop
        var kb = counters['7,0'];
        if (kb && kb.item && (kb.item.type === 'meat' || kb.item.type === 'lettuce' || kb.item.type === 'tomato')) {
          goStation(7, 0); return;
        }
        // Pick up chopped meat to cook on stove (0,2)
        if (kb && kb.item && kb.item.type === 'meat_c' && !counters['0,2']) {
          goStation(7, 0); return;
        }
        // Pick up a plate if none on counter (8,0)
        if (!counters['9,0']) { goStation(8, 0); return; }
        // Grab missing ingredient for oldest order
        var pl = counters['9,0'].item;
        if (pl && pl.kind === 'plate') {
          if (matchOrder(pl.items) >= 0) { goStation(9, 0); return; }
          for (var ni = 0; ni < target.need.length; ni++) {
            var nd = target.need[ni];
            if (pl.items.indexOf(nd) !== -1) continue;
            if (nd === 'bun') { goStation(1, 0); return; }
            if (nd === 'cheese') { goStation(5, 0); return; }
            if (nd === 'lettuce_c') {
              if (kb && kb.item && kb.item.type === 'lettuce_c') { goStation(7, 0); return; }
              goStation(3, 0); return;
            }
            if (nd === 'tomato_c') {
              if (kb && kb.item && kb.item.type === 'tomato_c') { goStation(7, 0); return; }
              goStation(4, 0); return;
            }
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
      var stars = score >= 450 ? '⭐⭐⭐ BẾP TRƯỞNG HUYỀN THOẠI!' : (score >= 250 ? '⭐⭐ BẾP ĂN ĐỈNH CAO!' : '⭐ HOÀN THÀNH CA LÀM!');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + stars + '</h3>' +
        '<p>Doanh thu: <strong>$' + score + '</strong> · Phục vụ: <strong>' + served + ' món</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="oc-rematch">Mở ca mới</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#oc-rematch').onclick = function () { restart(true); };
    }

    function step(dt) {
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 28 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      if (finished) return;

      if (isGuest) {
        netAccum += dt;
        if (netAccum >= 0.03) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'oc_in',
            u: (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0,
            d: (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0,
            l: (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0,
            r: (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0
          });
        }
        return;
      }

      timeLeft -= dt;
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (sec !== lastSec) { lastSec = sec; timeEl.textContent = sec + 's'; }
      if (timeLeft <= 0) { finishShift(); return; }

      // Orders timer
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

      // Stoves cooking & burning!
      for (var k in counters) {
        var cr = k.split(',').map(Number);
        if (stationAt(cr[0], cr[1]) === 'S') {
          var sl = counters[k];
          if (sl.item && sl.item.type === 'meat_c') {
            sl.prog += dt / 3.8;
            if (sl.prog >= 1) {
              sl.item.type = 'meat_k'; sl.prog = 1; sl.burn = 0;
              DuoArena.SFX.gem();
              addFloat((cr[0] + 0.5) * TILE, TOP_Y + cr[1] * TILE, '🥩 Chín vàng!', '#fde047');
            }
          } else if (sl.item && sl.item.type === 'meat_k') {
            sl.burn += dt / 5.5;
            if (sl.burn >= 1) {
              sl.item.type = 'meat_b'; sl.burn = 1;
              DuoArena.SFX.explode();
              addFloat((cr[0] + 0.5) * TILE, TOP_Y + cr[1] * TILE, '🔥 CHÁY KHÉT!', '#ef4444');
            }
          }
        }
      }

      // Move chefs
      var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
      var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
      moveChef(p1, dx1, dy1, dt);

      if (mode === 'local') {
        var dx2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        var dy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        moveChef(p2, dx2, dy2, dt);
      } else if (isHost) {
        moveChef(p2, guestKeys.r - guestKeys.l, guestKeys.d - guestKeys.u, dt);
      } else if (p2.isBot) {
        updateSousChefAI(dt);
      }

      if (isHost) {
        netAccum += dt;
        if (netAccum >= 0.05) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'oc_st', sc: score, sv: served, cb: combo, tm: Math.round(timeLeft), fn: finished ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hold],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hold],
            ct: counters, od: orders
          });
        }
      }
    }

    function drawItemBadge(x, y, item) {
      if (!item) return;
      if (item.kind === 'plate') {
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var str = item.items.map(function (t) { return ICONS[t] || ''; }).join('');
        ctx.fillText(str || '🍽️', x, y + 1);
      } else {
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ICONS[item.type] || '❓', x, y + 1);
      }
    }

    function draw() {
      // Top Order Ticket Bar
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, TOP_Y);
      for (var o = 0; o < orders.length; o++) {
        var ord = orders[o];
        var ox = 12 + o * 182, oy = 8;
        ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(ox, oy, 172, 72, 10); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText(ord.name + ' ($' + ord.pay + ')', ox + 8, oy + 19);
        ctx.font = '18px sans-serif';
        ctx.fillText(ord.need.map(function (n) { return ICONS[n]; }).join(' '), ox + 8, oy + 46);
        var pct = Math.max(0, ord.t / ord.maxT);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(ox + 8, oy + 58, 156, 7);
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.fillRect(ox + 8, oy + 58, 156 * pct, 7);
      }

      // Kitchen tiles
      var ST_LABELS = { B: '🍞', M: '🥩', L: '🥬', T: '🍅', H: '🧀', K: '🔪', S: '🔥', P: '🍽️', D: '🛎️', X: '🗑️' };
      var ST_COLS = { C: '#78350f', B: '#b45309', M: '#991b1b', L: '#15803d', T: '#b91c1c', H: '#ca8a04', K: '#92400e', S: '#334155', P: '#475569', D: '#059669', X: '#1f2937' };
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          var st = LAYOUT[r][c];
          if (st === '.') {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#f1f5f9' : '#e2e8f0';
            ctx.fillRect(x, y, TILE, TILE);
          } else {
            ctx.fillStyle = ST_COLS[st] || '#64748b';
            ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
            ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
            if (ST_LABELS[st]) {
              ctx.globalAlpha = 0.45;
              ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(ST_LABELS[st], x + TILE / 2, y + TILE / 2);
              ctx.globalAlpha = 1;
            }
            var sl = counters[c + ',' + r];
            if (sl && sl.item) {
              drawItemBadge(x + TILE / 2, y + TILE / 2, sl.item);
              if (sl.prog > 0 && sl.prog < 1) {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 8, y + 6, TILE - 16, 7);
                ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 8, y + 6, (TILE - 16) * sl.prog, 7);
              }
              if (sl.burn > 0.25 && sl.item.type === 'meat_k') {
                ctx.fillStyle = '#ef4444'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
                ctx.fillText('⚠️ SẮP CHÁY!', x + TILE / 2, y + 12);
              }
            }
          }
        }
      }

      // Chefs
      [p1, p2].forEach(function (ch) {
        ctx.save(); ctx.translate(ch.x, ch.y);
        ctx.fillStyle = ch.col; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        // Chef hat
        ctx.fillStyle = ch.hat; ctx.beginPath(); ctx.arc(0, -8, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(ch.id === 1 ? 'P1' : (ch.isBot ? 'AI' : 'P2'), 0, 12);
        if (ch.hold) drawItemBadge(ch.fx * 18, ch.fy * 18, ch.hold);
        ctx.restore();
      });

      // Floating text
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

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat || finished) return;
      if (isGuest) {
        if (['Space','KeyE','KeyF','Enter'].indexOf(e.code) !== -1) DuoArena.Net.send({ type: 'oc_act' });
        return;
      }
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyF') doInteract(p1);
      else if (mode === 'local' && (e.code === 'Enter' || e.code === 'Slash')) doInteract(p2);
    }
    function onKeyUp(e) { keys[e.code] = false; }

    container.querySelectorAll('[data-ock]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.ock];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var actBtn = container.querySelector('#oc-btn-act');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'oc_act' }); else doInteract(p1); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'oc_in') guestKeys = msg;
        else if (isHost && msg.type === 'oc_act') doInteract(p2);
        else if (msg.type === 'oc_restart') restart(false);
        else if (isGuest && msg.type === 'oc_st') {
          score = msg.sc || 0; served = msg.sv || 0; combo = msg.cb || 1; timeLeft = msg.tm || 0;
          scoreEl.textContent = '$' + score; servedEl.textContent = String(served);
          comboEl.textContent = String(combo); timeEl.textContent = timeLeft + 's';
          if (msg.p1) { p1.x = msg.p1[0]; p1.y = msg.p1[1]; p1.hold = msg.p1[2]; }
          if (msg.p2) { p2.x = msg.p2[0]; p2.y = msg.p2[1]; p2.hold = msg.p2[2]; }
          if (msg.ct) counters = msg.ct;
          if (msg.od) orders = msg.od;
          if (msg.fn && !finished) finishShift();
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
     2. QUÁN TRÀ SỮA / FEED THE CUPS (CO-OP PHA CHẾ TỐC ĐỘ · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createFeedCupsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 10, ROWS = 6, TILE = 72;
    var W = COLS * TILE, H = ROWS * TILE + 86;
    var TOP_Y = 86;
    var SHIFT_TIME = 110;

    // Layout: Top row = 4 customer serve counters (1,3,5,7), Bottom = brew & toppings
    // C: counter, S0..S3: serve seats, U: cup dispenser, T1..T4: drink machines, B: boba, I: ice, F: cream foam, X: trash
    var BASES = [
      { id: 'tea', name: 'Trà Đen', icon: '🧋', col: '#92400e', c: 1, r: 5 },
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
    var machines = {}; // baseId -> { cup, prog, spill }
    var spills = []; // { x, y }
    var floats = [];
    var score = 0, served = 0, combo = 1, stress = 0, maxStress = 3, timeLeft = SHIFT_TIME, custTimer = 1.5, finished = false;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0;
    var keys = {}, guestKeys = { u: 0, d: 0, l: 0, r: 0 };

    function makeStaff(id, c, r, col) {
      return { id: id, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE, fx: 0, fy: 1, col: col, hold: null, isBot: mode === 'ai' && id === 2, aiCd: 0 };
    }
    var p1 = makeStaff(1, 3, 2, '#ec4899');
    var p2 = makeStaff(2, 6, 2, '#38bdf8');

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(236,72,153,0.6)">💰 <strong id="fc-score">$0</strong></span>' +
            '<span class="pill-stat">🧋 <strong id="fc-served">0</strong> ly · 🔥 x<strong id="fc-combo">1</strong></span>' +
            '<span class="pill-stat">😤 Áp lực: <strong id="fc-stress">0/3</strong> · ⏱ <strong id="fc-time">110s</strong></span>' +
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
      var patience = 34 + nTop * 6;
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

    function isWall(c, r) {
      return c <= 0 || c >= COLS - 1 || r <= 0 || r >= ROWS - 1;
    }

    function moveStaff(st, dx, dy, dt) {
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      st.fx = dx; st.fy = dy;
      var slowed = false;
      for (var s = 0; s < spills.length; s++) {
        if (Math.hypot(st.x - spills[s].x, st.y - spills[s].y) < 34) { slowed = true; break; }
      }
      var spd = slowed ? 115 : 245;
      var nx = Math.max(TILE + 18, Math.min(W - TILE - 18, st.x + dx * spd * dt));
      var ny = Math.max(TOP_Y + TILE + 18, Math.min(H - TILE - 18, st.y + dy * spd * dt));
      st.x = nx; st.y = ny;
    }

    function drinkMatches(cup, cust) {
      if (!cup || !cust || !cup.ready || cup.base !== cust.base) return false;
      return cup.tops.slice().sort().join(',') === cust.tops.slice().sort().join(',');
    }

    function doAction(st) {
      if (finished) return;
      // Clean nearby spill first if hands empty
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

      // Top row: Serving customers! (rr === 1)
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

      // Left wall (cc === 1): Cup Dispenser (0, 2) or Trash (0, 4)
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

      // Bottom row (rr === 4): Brew Machines & Toppings
      if (rr === 4) {
        // Check Brew Machines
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
        // Check Toppings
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
      // 1. Grab any ready drink from machines
      for (var bid in machines) {
        if (machines[bid].cup.ready && !p2.hold) {
          var bm = BASES.find(function (x) { return x.id === bid; });
          goXY((bm.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1); return;
        }
      }
      // 2. Find urgent customer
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
        // Add missing toppings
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
          goXY(1.3 * TILE, TOP_Y + 3.8 * TILE, -1, 0); // trash mismatch
        }
      }
    }

    function finishShift(reason) {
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
        netAccum += dt;
        if (netAccum >= 0.03) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'fc_in',
            u: (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0,
            d: (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0,
            l: (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0,
            r: (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0
          });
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

      // Machines brewing + overflow spill!
      for (var bid in machines) {
        var m = machines[bid];
        if (!m.cup.ready) {
          m.prog += dt / 2.2;
          if (m.prog >= 1) { m.prog = 1; m.cup.ready = true; DuoArena.SFX.gem(); }
        } else {
          m.spill += dt / 6.0;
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
      } else if (p2.isBot) {
        updateBot(dt);
      }

      if (isHost) {
        netAccum += dt;
        if (netAccum >= 0.05) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'fc_st', sc: score, sv: served, cb: combo, st: stress, tm: Math.round(timeLeft), fn: finished ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y), p1.hold],
            p2: [Math.round(p2.x), Math.round(p2.y), p2.hold],
            cu: customers, mc: machines, sp: spills
          });
        }
      }
    }

    function drawCup(x, y, cup) {
      if (!cup) return;
      ctx.save(); ctx.translate(x, y);
      var baseObj = BASES.find(function (b) { return b.id === cup.base; });
      ctx.fillStyle = baseObj ? baseObj.col : '#e2e8f0';
      ctx.beginPath(); ctx.roundRect(-12, -14, 24, 28, 5); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tStr = cup.tops.map(function (id) {
        var o = TOPS.find(function (z) { return z.id === id; }); return o ? o.icon : '';
      }).join('');
      ctx.fillText(tStr || (baseObj ? baseObj.icon : '🥤'), 0, 1);
      ctx.restore();
    }

    function draw() {
      // Customer Queue Area
      ctx.fillStyle = '#1e1b4b'; ctx.fillRect(0, 0, W, TOP_Y);
      for (var i = 0; i < 4; i++) {
        var sx = (SEATS[i] + 0.5) * TILE;
        var cust = customers[i];
        if (!cust) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath(); ctx.roundRect(sx - 54, 12, 108, 64, 12); ctx.fill();
          continue;
        }
        var bObj = BASES.find(function (b) { return b.id === cust.base; });
        var tIcons = cust.tops.map(function (id) { return TOPS.find(function (z) { return z.id === id; }).icon; }).join('');
        ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.roundRect(sx - 60, 8, 120, 70, 12); ctx.fill();
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((bObj ? bObj.icon : '') + ' ' + tIcons, sx, 34);
        var pct = Math.max(0, cust.t / cust.maxT);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(sx - 50, 62, 100, 8);
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.fillRect(sx - 50, 62, 100 * pct, 8);
      }

      // Shop Floor
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          if (!isWall(c, r)) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#fdf2f8' : '#fce7f3';
            ctx.fillRect(x, y, TILE, TILE);
          } else {
            ctx.fillStyle = '#4c1d95';
            ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = '#2e1065'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
          }
        }
      }

      // Serve counter highlight
      for (var s = 0; s < 4; s++) {
        ctx.fillStyle = '#db2777';
        ctx.fillRect(SEATS[s] * TILE + 4, TOP_Y + 4, TILE - 8, TILE - 8);
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🛎️', (SEATS[s] + 0.5) * TILE, TOP_Y + TILE / 2);
      }

      // Cup Dispenser (0,2) & Trash (0,4)
      ctx.fillStyle = '#0284c7'; ctx.fillRect(4, TOP_Y + 2 * TILE + 4, TILE - 8, TILE - 8);
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🥤', TILE / 2, TOP_Y + 2.5 * TILE);
      ctx.fillStyle = '#334155'; ctx.fillRect(4, TOP_Y + 4 * TILE + 4, TILE - 8, TILE - 8);
      ctx.fillText('🗑️', TILE / 2, TOP_Y + 4.5 * TILE);

      // Brew Machines
      for (var b = 0; b < BASES.length; b++) {
        var bm = BASES[b];
        var bx = bm.c * TILE, by = TOP_Y + bm.r * TILE;
        ctx.fillStyle = bm.col; ctx.fillRect(bx + 4, by + 4, TILE - 8, TILE - 8);
        ctx.font = '24px sans-serif'; ctx.fillText(bm.icon, bx + TILE / 2, by + TILE / 2);
        var ms = machines[bm.id];
        if (ms) {
          drawCup(bx + TILE / 2, by + TILE / 2 - 4, ms.cup);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(bx + 8, by + 6, TILE - 16, 7);
          ctx.fillStyle = ms.cup.ready ? '#fde047' : '#38bdf8';
          ctx.fillRect(bx + 8, by + 6, (TILE - 16) * ms.prog, 7);
        }
      }

      // Toppings
      for (var t = 0; t < TOPS.length; t++) {
        var tp = TOPS[t];
        var tx = tp.c * TILE, ty = TOP_Y + tp.r * TILE;
        ctx.fillStyle = '#7c3aed'; ctx.fillRect(tx + 4, ty + 4, TILE - 8, TILE - 8);
        ctx.font = '24px sans-serif'; ctx.fillText(tp.icon, tx + TILE / 2, ty + TILE / 2);
      }

      // Spills
      for (var sp = 0; sp < spills.length; sp++) {
        ctx.fillStyle = 'rgba(14,165,233,0.45)';
        ctx.beginPath(); ctx.ellipse(spills[sp].x, spills[sp].y, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Staff
      [p1, p2].forEach(function (st) {
        ctx.save(); ctx.translate(st.x, st.y);
        ctx.fillStyle = st.col; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(st.id === 1 ? 'P1' : (st.isBot ? 'AI' : 'P2'), 0, 4);
        if (st.hold) drawCup(st.fx * 22, st.fy * 22, st.hold);
        ctx.restore();
      });

      // Floats
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 16px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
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

    function onKeyDown(e) {
      if (destroyed) return;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code) !== -1) e.preventDefault();
      keys[e.code] = true;
      if (e.repeat || finished) return;
      if (isGuest) {
        if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') DuoArena.Net.send({ type: 'fc_act' });
        return;
      }
      if (e.code === 'Space' || e.code === 'KeyE') doAction(p1);
      else if (mode === 'local' && e.code === 'Enter') doAction(p2);
    }
    function onKeyUp(e) { keys[e.code] = false; }

    container.querySelectorAll('[data-fck]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.fck];
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[code] = true; });
      btn.addEventListener('pointerup', function () { keys[code] = false; });
      btn.addEventListener('pointerleave', function () { keys[code] = false; });
    });
    var actBtn = container.querySelector('#fc-btn-act');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); if (isGuest) DuoArena.Net.send({ type: 'fc_act' }); else doAction(p1); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'fc_in') guestKeys = msg;
        else if (isHost && msg.type === 'fc_act') doAction(p2);
        else if (msg.type === 'fc_restart') restart(false);
        else if (isGuest && msg.type === 'fc_st') {
          score = msg.sc || 0; served = msg.sv || 0; combo = msg.cb || 1; stress = msg.st || 0; timeLeft = msg.tm || 0;
          scoreEl.textContent = '$' + score; servedEl.textContent = String(served); comboEl.textContent = String(combo);
          stressEl.textContent = stress + '/' + maxStress; timeEl.textContent = timeLeft + 's';
          if (msg.p1) { p1.x = msg.p1[0]; p1.y = msg.p1[1]; p1.hold = msg.p1[2]; }
          if (msg.p2) { p2.x = msg.p2[0]; p2.y = msg.p2[1]; p2.hold = msg.p2[2]; }
          if (msg.cu) customers = msg.cu;
          if (msg.mc) machines = msg.mc;
          if (msg.sp) spills = msg.sp;
          if (msg.fn && !finished) finishShift();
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
     3. CỜ TƯỚNG 9×10 / XIANGQI (LUẬT CHUẨN · CẢN MÃ · MẮT TƯỢNG · LỘ MẶT TƯỚNG)
     ========================================================================= */
  DuoArena.createXiangqiGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var P = DuoArena.Players;

    var COLS = 9, ROWS = 10, CELL = 56, PAD = 42;
    var W = PAD * 2 + (COLS - 1) * CELL;
    var H = PAD * 2 + (ROWS - 1) * CELL;
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var LABELS = {
      1: { K: '帥', A: '仕', E: '相', H: '傌', R: '俥', C: '炮', P: '兵' },
      2: { K: '將', A: '士', E: '象', H: '馬', R: '車', C: '砲', P: '卒' }
    };
    var VALS = { K: 10000, R: 90, C: 48, H: 42, E: 22, A: 22, P: 12 };

    var board = [], turn = 1, winner = 0, selected = -1, lastMove = null, inCheckSide = 0;
    var aiTimer = null, destroyed = false;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="xq-status">Cờ Tướng 9×10 — Quân Đỏ đi trước</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">' + P.name(mode, 1, 'Đỏ') + ' vs ' + P.name(mode, 2, 'Đen') + '</span>' +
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
      turn = 1; winner = 0; selected = -1; lastMove = null; inCheckSide = 0;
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
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (inPalace(nr, nc, s)) push(nr, nc);
        });
      } else if (pc.t === 'A') {
        [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (inPalace(nr, nc, s)) push(nr, nc);
        });
      } else if (pc.t === 'E') {
        [[2,2],[2,-2],[-2,2],[-2,-2]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nr >= 10 || nc < 0 || nc >= 9) return;
          if (s === 1 && nr < 5) return; // Cannot cross river
          if (s === 2 && nr > 4) return;
          if (b[(r + d[0] / 2) * 9 + (c + d[1] / 2)]) return; // Mắt Tượng blocked!
          push(nr, nc);
        });
      } else if (pc.t === 'H') {
        [[-2,-1,-1,0],[-2,1,-1,0],[2,-1,1,0],[2,1,1,0],[-1,-2,0,-1],[1,-2,0,-1],[-1,2,0,1],[1,2,0,1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1], lr = r + d[2], lc = c + d[3];
          if (nr < 0 || nr >= 10 || nc < 0 || nc >= 9) return;
          if (b[lr * 9 + lc]) return; // Cản Mã!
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
        var crossed = s === 1 ? r <= 4 : r >= 5;
        if (crossed) { push(r, c - 1); push(r, c + 1); }
      }
      return out;
    }

    function applySim(b, mv) {
      var nb = b.slice();
      nb[mv.to] = nb[mv.from];
      nb[mv.from] = null;
      return nb;
    }

    function generalsFacing(b) {
      var k1 = -1, k2 = -1;
      for (var i = 0; i < 90; i++) {
        if (b[i] && b[i].t === 'K') { if (b[i].s === 1) k1 = i; else k2 = i; }
      }
      if (k1 < 0 || k2 < 0 || (k1 % 9) !== (k2 % 9)) return false;
      var col = k1 % 9;
      for (var r = Math.floor(k2 / 9) + 1; r < Math.floor(k1 / 9); r++) {
        if (b[r * 9 + col]) return false;
      }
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
      var moves = legalMoves(board, 2);
      if (moves.length === 0) return null;
      var best = moves[0], bestSc = -Infinity;
      for (var i = 0; i < moves.length; i++) {
        var nb = applySim(board, moves[i]);
        // 2-ply lookahead (reply evaluation)
        var oppMoves = legalMoves(nb, 1);
        var worstReply = Infinity;
        if (oppMoves.length === 0) { return moves[i]; }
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
      var cap = !!board[mv.to];
      board = applySim(board, mv);
      lastMove = mv;
      selected = -1;
      if (cap) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'xq_mv', mv: mv });

      var next = turn === 1 ? 2 : 1;
      var nextMoves = legalMoves(board, next);
      inCheckSide = isInCheck(board, next) ? next : 0;
      if (nextMoves.length === 0) {
        winner = turn; // In Xiangqi, stalemate or checkmate both lose!
        DuoArena.SFX.win();
      } else {
        turn = next;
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
      // Rich wooden Xiangqi board
      var bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#e8c48a'); bg.addColorStop(1, '#cfa161');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 3;
      ctx.strokeRect(PAD - 8, PAD - 8, (COLS - 1) * CELL + 16, (ROWS - 1) * CELL + 16);

      ctx.strokeStyle = '#6b3e1b'; ctx.lineWidth = 1.6;
      // Horizontal lines
      for (var r = 0; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(PAD, PAD + r * CELL); ctx.lineTo(PAD + 8 * CELL, PAD + r * CELL); ctx.stroke();
      }
      // Vertical lines (split by River except border cols 0 and 8)
      for (var c = 0; c < COLS; c++) {
        var vx = PAD + c * CELL;
        if (c === 0 || c === 8) {
          ctx.beginPath(); ctx.moveTo(vx, PAD); ctx.lineTo(vx, PAD + 9 * CELL); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(vx, PAD); ctx.lineTo(vx, PAD + 4 * CELL); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(vx, PAD + 5 * CELL); ctx.lineTo(vx, PAD + 9 * CELL); ctx.stroke();
        }
      }
      // Palaces X diagonals
      function diag(c1, r1, c2, r2) {
        ctx.beginPath(); ctx.moveTo(PAD + c1 * CELL, PAD + r1 * CELL); ctx.lineTo(PAD + c2 * CELL, PAD + r2 * CELL); ctx.stroke();
      }
      diag(3, 0, 5, 2); diag(5, 0, 3, 2);
      diag(3, 7, 5, 9); diag(5, 7, 3, 9);

      // River inscription
      ctx.fillStyle = 'rgba(92,51,23,0.72)'; ctx.font = '700 22px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('楚 河', PAD + 2 * CELL, PAD + 4.5 * CELL);
      ctx.fillText('漢 界', PAD + 6 * CELL, PAD + 4.5 * CELL);

      // Last move & legal hints
      if (lastMove) {
        [lastMove.from, lastMove.to].forEach(function (sq) {
          var cx = PAD + (sq % 9) * CELL, cy = PAD + Math.floor(sq / 9) * CELL;
          ctx.strokeStyle = 'rgba(245,158,11,0.85)'; ctx.lineWidth = 3;
          ctx.strokeRect(cx - 22, cy - 22, 44, 44);
        });
      }
      var selMoves = selected >= 0 ? legalMoves(board, turn).filter(function (m) { return m.from === selected; }) : [];
      selMoves.forEach(function (m) {
        var mx = PAD + (m.to % 9) * CELL, my = PAD + Math.floor(m.to / 9) * CELL;
        ctx.fillStyle = board[m.to] ? 'rgba(239,68,68,0.45)' : 'rgba(16,185,129,0.55)';
        ctx.beginPath(); ctx.arc(mx, my, board[m.to] ? 25 : 9, 0, Math.PI * 2); ctx.fill();
      });

      // Pieces
      for (var i = 0; i < 90; i++) {
        var pc = board[i]; if (!pc) continue;
        var px = PAD + (i % 9) * CELL, py = PAD + Math.floor(i / 9) * CELL;
        ctx.save();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.arc(px, py, 23, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = i === selected ? '#22c55e' : (pc.s === 1 ? '#dc2626' : '#1e293b');
        ctx.lineWidth = i === selected ? 3.5 : 2.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2);
        ctx.strokeStyle = pc.s === 1 ? 'rgba(220,38,38,0.35)' : 'rgba(30,41,59,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = pc.s === 1 ? '#b91c1c' : '#0f172a';
        ctx.font = '800 22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(LABELS[pc.s][pc.t], px, py + 1);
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
        var legal = legalMoves(board, turn);
        var match = legal.find(function (m) { return m.from === selected && m.to === idx; });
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
      initBoard(); updateUI(); draw();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'xq_restart' });
    }
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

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
