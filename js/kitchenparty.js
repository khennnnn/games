(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. BẾP LOẠN ĐÔI 2.5D / OVERCOOKED v31 P2
        - Chiến dịch 3 Thế giới × 3 Màn (9 màn) · 1–3 Sao & Lưu tiến trình
        - Công thức mở rộng: Salad, Burger, Súp, Sushi, Pizza nướng lò
        - Bếp động: Băng chuyền (> <), Sàn băng (I), Cổng chuyển đồ (1↔2), Cầu động (V)
        - Hỗ trợ thực sự 2–4 Đầu bếp (1P+AI, 2P+2AI, 4P Local, 2P Online 60fps)
     ========================================================================= */
  DuoArena.createOvercookedGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 11, ROWS = 7, TILE = 68;
    var W = COLS * TILE, H = ROWS * TILE + 98;
    var TOP_Y = 98;

    // Station legend:
    // . floor, I ice floor, V moving bridge
    // C counter, > conveyor right, < conveyor left, 1/2 transfer portal pair
    // Crates: B bun, M meat, L lettuce, T tomato, H cheese, U mushroom, G fish, R rice, N nori, A dough
    // Tools: K cutting board, S stove/pot, O pizza oven, P clean plates, W wash sink, D delivery, X trash, F fire extinguisher
    var WORLDS = [
      { id: 0, name: 'Phố Ẩm Thực',      icon: '🍔', accent: '#f59e0b', floorA: '#fbf5eb', floorB: '#efe4d2', wall: '#9a5b28', rail1: '#1e1b18', rail2: '#2d241c' },
      { id: 1, name: 'Sushi Băng Giá',   icon: '🍣', accent: '#38bdf8', floorA: '#eef8ff', floorB: '#dbeefe', wall: '#0c4a6e', rail1: '#0c1c2e', rail2: '#16304c' },
      { id: 2, name: 'Lò Pizza Vũ Trụ',  icon: '🍕', accent: '#c084fc', floorA: '#f5f0ff', floorB: '#e9ddff', wall: '#581c87', rail1: '#1a102b', rail2: '#2b1947' }
    ];

    var STAGES = [
      {
        world: 0, code: '1-1', name: 'Quầy Burger Cổ Điển', tag: 'Cơ bản', time: 165, goals: [180, 340, 520],
        recipes: ['salad', 'burger', 'burger_l', 'burger_c'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C B M L T H K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . . C C C . . . . D'.split(' '),
          'S . . . . . . . . . W'.split(' '),
          'F . . . . . . . . . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C C S S C C P C C'.split(' ')
        ]
      },
      {
        world: 0, code: '1-2', name: 'Bếp Súp Băng Chuyền', tag: 'Băng chuyền ▶', time: 170, goals: [210, 380, 580],
        recipes: ['salad', 'soup_t', 'soup_m', 'burger'],
        spawns: [[2, 1], [8, 1], [2, 5], [8, 5]],
        grid: [
          'C B M L T U K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . > > > > > > C . D'.split(' '),
          'S . . . . . . . . . W'.split(' '),
          'F . C < < < < < < . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C S S S C C P C C'.split(' ')
        ]
      },
      {
        world: 0, code: '1-3', name: 'Song Đảo Ném Đồ', tag: 'Ném Q & Tách đảo', time: 175, goals: [230, 420, 620],
        recipes: ['burger', 'burger_c', 'burger_sp', 'soup_t'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C B M L T H K K P C C'.split(' '),
          'C . . . . C . . . . D'.split(' '),
          'S . . . . > . . . . D'.split(' '),
          'S . . . . C . . . . W'.split(' '),
          'F . . . . < . . . . C'.split(' '),
          'K . . . . C . . . . X'.split(' '),
          'C C K C S C S C P C C'.split(' ')
        ]
      },
      {
        world: 1, code: '2-1', name: 'Quầy Sushi Băng Chuyền', tag: 'Sushi & Băng chuyền', time: 170, goals: [220, 400, 600],
        recipes: ['sashimi', 'sushi_v', 'sushi_f', 'soup_m'],
        spawns: [[2, 1], [8, 1], [2, 5], [8, 5]],
        grid: [
          'C R G N L U K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'S . . > > > > > . . D'.split(' '),
          'S . . . . . . . . . W'.split(' '),
          'F . . < < < < < . . C'.split(' '),
          'K . . . . . . . . . X'.split(' '),
          'C C C S S K C C P C C'.split(' ')
        ]
      },
      {
        world: 1, code: '2-2', name: 'Bếp Sàn Trượt Băng', tag: 'Sàn băng trượt ❄️', time: 175, goals: [240, 430, 640],
        recipes: ['sashimi', 'sushi_v', 'sushi_f', 'soup_m'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C R G N L U K K P C C'.split(' '),
          'C . I I I I I I I . D'.split(' '),
          'S . I C C . C C I . D'.split(' '),
          'S . I I I I I I I . W'.split(' '),
          'F . I C C . C C I . C'.split(' '),
          'K . I I I I I I I . X'.split(' '),
          'C C C S S K C C P C C'.split(' ')
        ]
      },
      {
        world: 1, code: '2-3', name: 'Cầu Băng Di Động', tag: 'Cầu động 🌉', time: 180, goals: [260, 460, 680],
        recipes: ['sushi_f', 'sushi_v', 'sashimi', 'soup_m'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C R G N L U K K P C C'.split(' '),
          'C . . . I C I . . . D'.split(' '),
          'S . . . I V I . . . D'.split(' '),
          'S . . . I C I . . . W'.split(' '),
          'F . . . I V I . . . C'.split(' '),
          'K . . . I C I . . . X'.split(' '),
          'C C K S S C S C P C C'.split(' ')
        ]
      },
      {
        world: 2, code: '3-1', name: 'Lò Pizza Cổ Điển', tag: 'Lò nướng Pizza 🔥', time: 175, goals: [240, 450, 680],
        recipes: ['salad', 'pizza_mar', 'pizza_mush', 'pizza_meat'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C A T H U M K K P C C'.split(' '),
          'C . . . . . . . . . D'.split(' '),
          'O . . C C C . . . . D'.split(' '),
          'O . . . . . . . . . W'.split(' '),
          'F . . . . . . . . . C'.split(' '),
          'S . . . . . . . . . X'.split(' '),
          'C C L K S O C C P C C'.split(' ')
        ]
      },
      {
        world: 2, code: '3-2', name: 'Bếp Cổng Dịch Chuyển', tag: 'Cổng chuyển đồ 🌀', time: 180, goals: [260, 480, 720],
        recipes: ['pizza_mar', 'pizza_mush', 'pizza_meat', 'soup_t'],
        spawns: [[2, 2], [8, 2], [2, 4], [8, 4]],
        grid: [
          'C A T H U M K K P C C'.split(' '),
          'C . . . . C . . . . D'.split(' '),
          'O . . . 1 C 2 . . . D'.split(' '),
          'O . . . . C . . . . W'.split(' '),
          'F . . . . V . . . . C'.split(' '),
          'S . . . . C . . . . X'.split(' '),
          'C C K S C C O O P C C'.split(' ')
        ]
      },
      {
        world: 2, code: '3-3', name: '👑 Đại Tiệc Hoàng Gia', tag: 'Đa món + Toàn cơ chế', time: 185, goals: [300, 540, 800],
        recipes: ['burger_c', 'sushi_f', 'pizza_mar', 'pizza_mush', 'soup_t'],
        spawns: [[2, 1], [8, 1], [2, 5], [8, 5]],
        grid: [
          'C A T H U M R G N P C'.split(' '),
          'C . . . I . I . . . D'.split(' '),
          'O . > > 1 C 2 > > . D'.split(' '),
          'O . . . . V . . . . W'.split(' '),
          'S . B L . C . K K . C'.split(' '),
          'F . . . . . . . . . X'.split(' '),
          'C C K S S O C C P C C'.split(' ')
        ]
      }
    ];

    var RECIPES = {
      salad:      { id: 'salad',      name: 'Salad Tươi',     need: ['lettuce_c', 'tomato_c'], pay: 65, time: 58 },
      burger:     { id: 'burger',     name: 'Burger Bò',      need: ['bun', 'meat_k'], pay: 85, time: 64 },
      burger_l:   { id: 'burger_l',   name: 'Burger Rau',     need: ['bun', 'meat_k', 'lettuce_c'], pay: 105, time: 70 },
      burger_c:   { id: 'burger_c',   name: 'Burger Phô Mai', need: ['bun', 'meat_k', 'lettuce_c', 'cheese'], pay: 135, time: 78 },
      burger_sp:  { id: 'burger_sp',  name: 'Burger Đặc Biệt',need: ['bun', 'meat_k', 'lettuce_c', 'tomato_c', 'cheese'], pay: 165, time: 86 },
      soup_t:     { id: 'soup_t',     name: 'Súp Cà Chua',    need: ['soup_tom'], pay: 95, time: 62 },
      soup_m:     { id: 'soup_m',     name: 'Súp Nấm Kem',    need: ['soup_mush'], pay: 105, time: 64 },
      sashimi:    { id: 'sashimi',    name: 'Đĩa Sashimi',    need: ['fish_c', 'lettuce_c'], pay: 95, time: 60 },
      sushi_v:    { id: 'sushi_v',    name: 'Sushi Rau Củ',   need: ['rice_k', 'lettuce_c', 'nori'], pay: 110, time: 68 },
      sushi_f:    { id: 'sushi_f',    name: 'Sushi Cá Hồi',   need: ['rice_k', 'fish_c', 'nori'], pay: 135, time: 72 },
      pizza_mar:  { id: 'pizza_mar',  name: 'Pizza Phô Mai',  need: ['dough', 'tomato_c', 'cheese'], needBake: true, pay: 145, time: 78 },
      pizza_mush: { id: 'pizza_mush', name: 'Pizza Nấm',      need: ['dough', 'tomato_c', 'cheese', 'mush_c'], needBake: true, pay: 170, time: 84 },
      pizza_meat: { id: 'pizza_meat', name: 'Pizza Thịt Bò',  need: ['dough', 'tomato_c', 'cheese', 'meat_k'], needBake: true, pay: 185, time: 88 }
    };

    var ST_TOP = { C: '#b47429', '>': '#334155', '<': '#334155', '1': '#6b21a8', '2': '#6b21a8', B: '#d97706', M: '#b91c1c', L: '#16a34a', T: '#dc2626', H: '#eab308', U: '#92400e', G: '#0284c7', R: '#64748b', N: '#15803d', A: '#ca8a04', K: '#d4a373', S: '#475569', O: '#991b1b', P: '#64748b', D: '#1e293b', X: '#334155', W: '#0284c7', F: '#7f1d1d' };
    var ST_SIDE = { C: '#713f12', '>': '#0f172a', '<': '#0f172a', '1': '#3b0764', '2': '#3b0764', B: '#92400e', M: '#7f1d1d', L: '#14532d', T: '#991b1b', H: '#a16207', U: '#451a03', G: '#075985', R: '#334155', N: '#052e16', A: '#854d0e', K: '#92400e', S: '#1e293b', O: '#450a0a', P: '#334155', D: '#0f172a', X: '#0f172a', W: '#0369a1', F: '#450a0a' };

    var pantry = new Image();
    pantry.src = 'assets/pantry.webp';
    var ingredients = { bun:0, meat:1, meat_c:1, lettuce:2, lettuce_c:2, tomato:3, tomato_c:3,
      cheese:4, mush:5, mush_c:5, fish:6, rice:7, rice_k:7, nori:8, dough:9, plate:10,
      trash:11, meat_k:12, meat_b:12, fish_c:13, soup_tom:14, soup_mush:15 };
    var stations = { B:'bun', M:'meat', L:'lettuce', T:'tomato', H:'cheese', U:'mush',
      G:'fish', R:'rice', N:'nori', A:'dough', P:'plate', X:'trash' };
    function food(id,x,y,size) {
      var n = ingredients[id];
      if (!pantry.naturalWidth || n === undefined) return;
      var sx = (n%4)*128, sy = (n>>2)*128;
      ctx.save();
      ctx.translate(x,y);
      if (id === 'meat_b') ctx.filter = 'brightness(0.25)';
      if (id.endsWith('_c') && id !== 'fish_c') {
        for (var i=-1;i<=1;i++) {
          ctx.drawImage(pantry,sx,sy,128,128,(i*.24-.26)*size, (i===0?-.4:-.1)*size,size*.52,size*.52);
        }
      } else {
        ctx.drawImage(pantry,sx,sy,128,128,-size/2,-size/2,size,size);
      }
      ctx.restore();
    }
    var PREP_TAG = {
      bun: '', meat_k: '🔪🔥', lettuce_c: '🔪', tomato_c: '🔪', cheese: '',
      mush_c: '🔪', soup_tom: '🔪🔥', soup_mush: '🔪🔥',
      fish_c: '🔪', rice_k: '🔥', nori: '', dough: '🔥Lò'
    };
    var CHOPPABLE = { meat: 'meat_c', lettuce: 'lettuce_c', tomato: 'tomato_c', mush: 'mush_c', fish: 'fish_c' };
    var COOKABLE = { meat_c: 'meat_k', tomato_c: 'soup_tom', mush_c: 'soup_mush', rice: 'rice_k' };
    var PLATEABLE = { bun: 1, meat_k: 1, lettuce_c: 1, tomato_c: 1, cheese: 1, mush_c: 1, soup_tom: 1, soup_mush: 1, fish_c: 1, rice_k: 1, nori: 1, dough: 1 };
    var THROWABLE = { bun: 1, meat: 1, meat_c: 1, lettuce: 1, lettuce_c: 1, tomato: 1, tomato_c: 1, cheese: 1, mush: 1, mush_c: 1, fish: 1, fish_c: 1, rice: 1, nori: 1, dough: 1 };
    var CRATE_MAP = { B: 'bun', M: 'meat', L: 'lettuce', T: 'tomato', H: 'cheese', U: 'mush', G: 'fish', R: 'rice', N: 'nori', A: 'dough' };

    var CHEF_STYLES = [
      { col: '#f97316', hat: '#fff7ed', earCol: '#ea580c', tag: 'P1', role: 'Đầu bếp 1' },
      { col: '#38bdf8', hat: '#e0f2fe', earCol: '#0284c7', tag: 'P2', role: 'Đầu bếp 2' },
      { col: '#22c55e', hat: '#dcfce7', earCol: '#15803d', tag: 'P3', role: 'Đầu bếp 3' },
      { col: '#a855f7', hat: '#f3e8ff', earCol: '#7e22ce', tag: 'P4', role: 'Đầu bếp 4' }
    ];

    var stageIdx = 0, shiftId = 0, mapOpen = false;
    var mySeat = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;
    var chefCount = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 2;
    var localFourHumans = false;
    var LAYOUT = STAGES[0].grid;
    var counters = {};
    var orders = [], floats = [], particles = [], thrownItems = [], chefs = [];
    var score = 0, served = 0, failedOrders = 0, combo = 1, maxCombo = 1, timeLeft = 165, orderTimer = 2, finished = false;
    var dirtyPending = 0, dirtyReturnTimer = 0, conveyorTick = 0, bridgePhase = 0;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0, animT = 0;
    var keys = {}, guestKeysMap = {};

    var _ocOff = DuoArena.createOffscreen(W, H, { alpha: true });
    var floorCache = _ocOff.canvas;
    var fCtx = _ocOff.ctx;

    function isBridgeOpen() { return (bridgePhase % 12) < 8.5; }
    function isBridgeWarning() { var p = bridgePhase % 12; return p >= 6.8 && p < 8.5; }
    function isWalkableCell(st) { return st === '.' || st === 'I' || (st === 'V' && isBridgeOpen()); }

    function bakeKitchenFloor() {
      var stg = STAGES[stageIdx];
      var wd = WORLDS[stg.world] || WORLDS[0];
      fCtx.clearRect(0, 0, W, H);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          var cell = LAYOUT[r][c];
          if (cell !== '.' && cell !== 'I' && cell !== 'V') {
            fCtx.fillStyle = 'rgba(0,0,0,0.24)'; fCtx.fillRect(x + 3, y + 6, TILE - 2, TILE - 2);
            fCtx.fillStyle = ST_SIDE[cell] || '#334155'; fCtx.beginPath(); fCtx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 7); fCtx.fill();
            fCtx.fillStyle = ST_TOP[cell] || '#64748b'; fCtx.beginPath(); fCtx.roundRect(x + 2, y + 2, TILE - 4, TILE - 12, 6); fCtx.fill();

            fCtx.save();
            fCtx.clip();
            var edge = fCtx.createLinearGradient(x,y,x+10,y+TILE);
            edge.addColorStop(0,'#fff9'); edge.addColorStop(.17,'#fff1');
            edge.addColorStop(.6,'#92200000');edge.addColorStop(1,'#1b090a99');
            fCtx.fillStyle=edge; fCtx.fillRect(x,y,TILE,TILE);
            if (cell === 'C' || cell === 'K' || cell === 'P') {
              for (var strip=0;strip<6;strip++) {
                var sy=y+strip*10+2;
                fCtx.fillStyle = strip%2 ? '#ffdd991b' : '#57200029'; fCtx.fillRect(x,sy,TILE,10);
                fCtx.strokeStyle = '#481b0238'; fCtx.lineWidth = 1;
                fCtx.beginPath(); fCtx.moveTo(x,sy); fCtx.lineTo(x+TILE,sy);
                fCtx.moveTo(x+3,sy+4); fCtx.bezierCurveTo(x+18,sy+7,x+22,sy+1,x+TILE-4,sy+5);
                fCtx.stroke();
              }
            }
            fCtx.restore();
            fCtx.fillStyle='#fad8939c';fCtx.fillRect(x+8,y+TILE-9,TILE-16,2);
          } else {
            if (cell === 'I') {
              fCtx.fillStyle = (r + c) % 2 === 0 ? '#bae6fd' : '#7dd3fc';
              fCtx.fillRect(x, y, TILE, TILE);
              fCtx.strokeStyle = 'rgba(255,255,255,0.45)'; fCtx.lineWidth = 1.5;
              fCtx.beginPath(); fCtx.moveTo(x + 10, y + 14); fCtx.lineTo(x + 26, y + 8); fCtx.moveTo(x + 36, y + 52); fCtx.lineTo(x + 56, y + 42); fCtx.stroke();
            } else {
              fCtx.fillStyle = (r + c) % 2 === 0 ? wd.floorA : wd.floorB;
              fCtx.fillRect(x, y, TILE, TILE);
            }
            fCtx.fillStyle = '#9a683844';
            fCtx.beginPath();fCtx.moveTo(x,y);fCtx.lineTo(x+6,y);fCtx.lineTo(x,y+6);fCtx.fill();
            fCtx.fillStyle='#fff9';fCtx.fillRect(x+2,y+2,TILE-4,2);
            fCtx.strokeStyle = 'rgba(120, 80, 40, 0.06)'; fCtx.lineWidth = 1;
            fCtx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
            if (r > 0 && LAYOUT[r - 1][c] !== '.' && LAYOUT[r - 1][c] !== 'I' && LAYOUT[r - 1][c] !== 'V') {
              fCtx.fillStyle = 'rgba(15,23,42,0.14)'; fCtx.fillRect(x, y, TILE, 9);
            }
          }
        }
      }
    }

    function makeChef(idx, c, r, isBot) {
      var st = CHEF_STYLES[idx % CHEF_STYLES.length];
      return {
        id: idx + 1, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE,
        vx: 0, vy: 0, fx: 0, fy: 1,
        col: st.col, hat: st.hat, earCol: st.earCol,
        hold: null, isBot: !!isBot, aiRole: idx,
        aiCd: 0.25 + idx * 0.1, dashT: 0, dashCd: 0, walkT: 0, chopAnim: 0
      };
    }

    function rebuildChefs() {
      var stg = STAGES[stageIdx];
      var cnt = chefCount;
      chefs = [];
      for (var i = 0; i < cnt; i++) {
        var sp = stg.spawns[i] || [2 + i * 2, 2];
        var isBot = false;
        if (mode === 'ai') isBot = i > 0;
        else if (mode === 'local') isBot = (!localFourHumans && i >= 2);
        chefs.push(makeChef(i, sp[0], sp[1], isBot));
      }
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(245,158,11,0.6)">💰 <strong id="oc-score">$0</strong>/<span id="oc-goal">$180</span></span>' +
            '<span class="pill-stat">🍽️ <strong id="oc-served">0</strong> · 🔥x<strong id="oc-combo">1</strong></span>' +
            '<span class="pill-stat">⏱ <strong id="oc-time">165s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm active" id="oc-map-btn">🗺️ 1-1 Quầy Burger</button>' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm active" data-occ="2">2 Đầu bếp</button>' +
                '<button type="button" class="btn-sm" data-occ="4">4 Đầu bếp</button>' +
                (mode === 'local' ? '<button type="button" class="btn-sm hidden" id="oc-4p-mode" title="Chọn 2P+2AI hoặc 4P chung bàn phím">2P+2AI</button>' : '')
              : '') +
            '<span class="status-banner" id="oc-hint">Space/E tương tác · Q ném ☄️ · Shift lướt</span>' +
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
          '<button type="button" class="btn-sm btn-go" id="oc-btn-act">Tương tác</button>' +
          '<button type="button" class="btn-sm" id="oc-btn-throw">Ném</button>' +
          '<button type="button" class="btn-sm" id="oc-btn-dash">Lướt</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#oc-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#oc-overlay');
    var scoreEl = container.querySelector('#oc-score');
    var goalEl = container.querySelector('#oc-goal');
    var servedEl = container.querySelector('#oc-served');
    var comboEl = container.querySelector('#oc-combo');
    var timeEl = container.querySelector('#oc-time');
    var mapBtn = container.querySelector('#oc-map-btn');
    var fourModeBtn = container.querySelector('#oc-4p-mode');
    var hintEl = container.querySelector('#oc-hint');
    var lastSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#oc-wrap'), W, H, { fitControls: true, maxScale: 1.32 });
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.25, max: 1.25 });
    }

    function spawnParticle(x, y, col, vx, vy, r, life) {
      if (particles.length > 160) return;
      particles.push({ x: x, y: y, vx: vx, vy: vy, col: col, r: r || 4, life: life || 0.6, max: life || 0.6 });
    }

    function findStations(ch) {
      var list = [];
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) if (LAYOUT[r][c] === ch) list.push({ c: c, r: r });
      return list;
    }

    function spawnOrder() {
      if (orders.length >= 4) return;
      var pool = STAGES[stageIdx].recipes;
      var rid = pool[Math.floor(Math.random() * pool.length)];
      var rec = RECIPES[rid] || RECIPES.burger;
      orders.push({ id: rec.id, name: rec.name, need: rec.need.slice(), needBake: !!rec.needBake, pay: rec.pay, t: rec.time, maxT: rec.time });
    }

    function restart(broadcast) {
      if (broadcast && isGuest) {
        DuoArena.Net.send({type:'oc_again', shift:shiftId, force:1});
        return;
      }
      if (broadcast && isHost) shiftId++;
      mapOpen = false;
      guestKeysMap = {};
      step.sendPose = null;
      netAccum = 0;
      var stg = STAGES[stageIdx];
      LAYOUT = stg.grid;
      bakeKitchenFloor();
      if (mapBtn) mapBtn.textContent = '🗺️ ' + stg.code + ' ' + stg.name;
      if (goalEl) goalEl.textContent = '$' + stg.goals[0];
      if (hintEl) {
        hintEl.textContent = stg.tag + (chefCount === 4 && mode === 'local' && localFourHumans ? ' · P3:IJKL+U · P4:Num8456+0' : ' · Q ném · Shift lướt');
      }
      counters = {};
      var fList = findStations('F');
      if (fList.length) counters[fList[0].c + ',' + fList[0].r] = { item: { kind: 'ext' }, prog: 0, burn: 0, fire: 0 };
      orders = []; floats = []; particles = []; thrownItems = [];
      score = 0; served = 0; failedOrders = 0; combo = 1; maxCombo = 1;
      timeLeft = stg.time; orderTimer = 1.2; finished = false;
      dirtyPending = 0; dirtyReturnTimer = 0; conveyorTick = 0; bridgePhase = 0;
      rebuildChefs();
      spawnOrder(); spawnOrder();
      overlay.classList.add('hidden');
      scoreEl.textContent = '$0'; servedEl.textContent = '0'; comboEl.textContent = '1'; timeEl.textContent = stg.time + 's';
      if (step.ocDelta) step.ocDelta.reset();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'oc_restart', shift:shiftId, m: stageIdx, force: 1 });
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
      if (fc >= 0 && fc < COLS && fr >= 0 && fr < ROWS && !isWalkableCell(LAYOUT[fr][fc])) {
        return { c: fc, r: fr, st: LAYOUT[fr][fc] };
      }
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      var best = null, bestDot = -2;
      for (var i = 0; i < 4; i++) {
        var nc = cc + dirs[i][0], nr = rr + dirs[i][1];
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && !isWalkableCell(LAYOUT[nr][nc])) {
          var dot = dirs[i][0] * ch.fx + dirs[i][1] * ch.fy;
          if (dot > bestDot) { bestDot = dot; best = { c: nc, r: nr, st: LAYOUT[nr][nc] }; }
        }
      }
      return best;
    }

    function canAddToPlate(plate, item) {
      if (!plate || plate.kind !== 'plate' || plate.dirty || plate.baked || plate.burnt) return false;
      if (!item || item.kind !== 'ing') return false;
      if (!PLATEABLE[item.type]) return false;
      if (plate.items.indexOf(item.type) !== -1) return false;
      // Soup bowls cannot mix with burgers/pizza
      var isSoup = item.type === 'soup_tom' || item.type === 'soup_mush';
      var hasSoup = plate.items.indexOf('soup_tom') !== -1 || plate.items.indexOf('soup_mush') !== -1;
      if ((isSoup && plate.items.length > 0) || hasSoup) return false;
      return true;
    }

    function canBakePlate(plate) {
      if (!plate || plate.kind !== 'plate' || plate.dirty || plate.baked || plate.burnt) return false;
      return plate.items.indexOf('dough') !== -1 && plate.items.indexOf('tomato_c') !== -1 && plate.items.indexOf('cheese') !== -1;
    }

    function matchOrder(plate) {
      if (!plate || plate.kind !== 'plate' || plate.dirty || plate.burnt) return -1;
      var sorted = plate.items.slice().sort().join(',');
      for (var i = 0; i < orders.length; i++) {
        var o = orders[i];
        if (!!o.needBake !== !!plate.baked) continue;
        if (o.need.slice().sort().join(',') === sorted) return i;
      }
      return -1;
    }

    function triggerDash(ch) {
      if (finished || !ch || ch.dashCd > 0) return;
      ch.dashT = 0.18; ch.dashCd = 0.8;
      DuoArena.SFX.dash();
      for (var i = 0; i < 7; i++) {
        spawnParticle(ch.x, ch.y + 10, 'rgba(255,255,255,0.78)', (Math.random() - 0.5) * 95, (Math.random() - 0.5) * 95, 5, 0.35);
      }
    }

    function doThrow(ch) {
      if (finished || !ch || !ch.hold) return;
      if (ch.hold.kind !== 'ing' || !THROWABLE[ch.hold.type]) {
        addFloat(ch.x, ch.y - 24, '❌ Chỉ ném nguyên liệu!', '#fb923c');
        return;
      }
      var dx = ch.fx || 0, dy = ch.fy || (dx ? 0 : 1);
      var mag = Math.hypot(dx, dy) || 1;
      dx /= mag; dy /= mag;
      thrownItems.push({
        item: ch.hold, owner: ch.id,
        x: ch.x + dx * 20, y: ch.y + dy * 20,
        vx: dx * 395, vy: dy * 395, z: 18, vz: 155, life: 0.62
      });
      ch.hold = null;
      DuoArena.SFX.shoot();
    }

    function tryPortalTransfer(fromSt, item) {
      var targetSt = fromSt === '1' ? '2' : '1';
      var list = findStations(targetSt);
      if (!list.length) return false;
      var destKey = list[0].c + ',' + list[0].r;
      if (counters[destKey]) return false;
      counters[destKey] = { item: item, prog: 0, burn: 0, fire: 0 };
      DuoArena.SFX.portal();
      var dx = (list[0].c + 0.5) * TILE, dy = TOP_Y + (list[0].r + 0.5) * TILE;
      for (var p = 0; p < 10; p++) spawnParticle(dx, dy, '#c084fc', (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, 4.5, 0.5);
      addFloat(dx, dy - 18, '🌀 Chuyển đồ!', '#c084fc');
      return true;
    }

    function doInteract(ch) {
      if (finished || !ch) return;
      var ft = frontTile(ch);
      if (!ft) return;
      var key = ft.c + ',' + ft.r;
      var slot = counters[key] || null;
      var st = ft.st;

      if (ch.hold && ch.hold.kind === 'ext') {
        if (slot && slot.fire > 0) {
          slot.fire = Math.max(0, slot.fire - 0.55);
          DuoArena.SFX.sizzle();
          for (var fx = 0; fx < 10; fx++) {
            spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, '#e0f2fe', (Math.random() - 0.5) * 140, -30 - Math.random() * 80, 5.5, 0.45);
          }
          if (slot.fire <= 0) {
            delete counters[key];
            addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '🧯 Đã dập lửa!', '#38bdf8');
          }
          return;
        }
        if (!slot && (st === 'C' || st === 'F')) {
          counters[key] = { item: ch.hold, prog: 0, burn: 0, fire: 0 };
          ch.hold = null; DuoArena.SFX.move(); return;
        }
        addFloat(ch.x, ch.y - 24, '🧯 Dùng để dập bếp/lò cháy!', '#38bdf8');
        return;
      }

      if (slot && slot.fire > 0) {
        addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '🔥 Lấy Bình 🧯 dập lửa!', '#ef4444');
        return;
      }

      if (st === 'X') {
        if (ch.hold) {
          if (ch.hold.kind === 'plate') { ch.hold.items = []; ch.hold.baked = false; ch.hold.burnt = false; }
          else ch.hold = null;
          DuoArena.SFX.miss();
          addFloat(ch.x, ch.y - 24, '🗑️ Đã bỏ', '#94a3b8');
        }
        return;
      }

      if (st === 'D') {
        if (ch.hold && ch.hold.kind === 'plate' && !ch.hold.dirty && ch.hold.items.length > 0) {
          var oi = matchOrder(ch.hold);
          if (oi >= 0) {
            var ord = orders.splice(oi, 1)[0];
            var tip = Math.round(ord.pay * 0.25 * (combo - 1));
            var total = ord.pay + tip;
            score += total; DuoArena.SFX.kitchenBell(); served++; combo = Math.min(4, combo + 1);
            if (combo > maxCombo) maxCombo = combo;
            ch.hold = null;
            dirtyPending++;
            if (dirtyReturnTimer <= 0) dirtyReturnTimer = 3.2;
            if (combo >= 2 && DuoArena.SFX.combo) DuoArena.SFX.combo(combo);
            else DuoArena.SFX.gold();
            for (var p = 0; p < 14; p++) {
              spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, p % 2 ? '#fde047' : '#34d399', (Math.random() - 0.5) * 190, -45 - Math.random() * 120, 4.5, 0.7);
            }
            addFloat(ch.x, ch.y - 28, '🍽️ +$' + total + (tip ? ' (x' + combo + '!)' : ''), '#34d399');
            scoreEl.textContent = '$' + score; servedEl.textContent = String(served); comboEl.textContent = String(combo);
            spawnOrder();
          } else {
            failedOrders++;
            combo = 1; comboEl.textContent = '1';
            DuoArena.SFX.die();
            addFloat(ch.x, ch.y - 24, ch.hold.items.indexOf('dough') !== -1 && !ch.hold.baked ? '🔥 Pizza chưa nướng Lò O!' : '❌ Sai đơn hàng!', '#ef4444');
          }
        }
        return;
      }

      if (st === 'W') {
        if (ch.hold && ch.hold.kind === 'plate' && ch.hold.dirty && !slot) {
          counters[key] = { item: ch.hold, prog: 0, burn: 0, fire: 0 };
          ch.hold = null; DuoArena.SFX.move(); return;
        }
        if (!ch.hold && slot && slot.item && slot.item.kind === 'plate' && slot.item.dirty) {
          slot.prog = (slot.prog || 0) + 0.36;
          DuoArena.SFX.flip();
          for (var sb = 0; sb < 6; sb++) {
            spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, '#bae6fd', (Math.random() - 0.5) * 110, -30 - Math.random() * 60, 4, 0.45);
          }
          if (slot.prog >= 1) {
            slot.item.dirty = false; slot.prog = 0;
            DuoArena.SFX.gem();
            addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '✨ Đĩa sạch bóng!', '#38bdf8');
          }
          return;
        }
        if (!ch.hold && slot && slot.item && !slot.item.dirty) {
          ch.hold = slot.item; delete counters[key]; DuoArena.SFX.click(); return;
        }
        if (ch.hold && !(ch.hold.kind === 'plate' && ch.hold.dirty)) {
          addFloat(ch.x, ch.y - 24, '🚰 Bồn chỉ rửa đĩa bẩn!', '#38bdf8');
        }
        return;
      }

      if (CRATE_MAP[st] && !ch.hold && !slot) {
        ch.hold = { kind: 'ing', type: CRATE_MAP[st] };
        DuoArena.SFX.click();
        return;
      }

      if (st === 'P' && !ch.hold && !slot) {
        ch.hold = { kind: 'plate', items: [], dirty: false, baked: false, burnt: false };
        DuoArena.SFX.click();
        return;
      }

      if (st === 'K' && !ch.hold && slot && slot.item && slot.item.kind === 'ing') {
        var tp = slot.item.type;
        if (CHOPPABLE[tp]) {
          slot.prog = (slot.prog || 0) + 0.36;
          ch.chopAnim = 0.16;
          DuoArena.SFX.chop();
          var chipCol = tp === 'meat' ? '#ef4444' : (tp === 'lettuce' ? '#22c55e' : (tp === 'fish' ? '#fb923c' : '#f43f5e'));
          for (var c = 0; c < 6; c++) {
            spawnParticle((ft.c + 0.5) * TILE, TOP_Y + (ft.r + 0.5) * TILE, chipCol, (Math.random() - 0.5) * 120, -40 - Math.random() * 60, 3.2, 0.35);
          }
          if (slot.prog >= 1) {
            slot.item.type = CHOPPABLE[tp];
            slot.prog = 0;
            DuoArena.SFX.gem();
            addFloat((ft.c + 0.5) * TILE, TOP_Y + ft.r * TILE, '🔪 Xong!', '#34d399');
          }
          return;
        }
      }

      // Transfer portal instant send when placing item onto '1' or '2'
      if ((st === '1' || st === '2') && ch.hold && !slot) {
        if (tryPortalTransfer(st, ch.hold)) {
          ch.hold = null;
          return;
        }
      }

      // Plating combinations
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

      // Place onto empty counter / stove / oven
      if (ch.hold && !slot) {
        if (st === 'S') {
          if (!(ch.hold.kind === 'ing' && COOKABLE[ch.hold.type])) {
            addFloat(ch.x, ch.y - 22, '🔥 Nấu: Thịt thái / Cà-Nấm thái / Gạo!', '#fb923c');
            return;
          }
        } else if (st === 'O') {
          if (!canBakePlate(ch.hold)) {
            addFloat(ch.x, ch.y - 22, '🍕 Cần Đĩa có Bột + Cà thái + Phô mai!', '#fb923c');
            return;
          }
        }
        counters[key] = { item: ch.hold, prog: 0, burn: 0, fire: 0 };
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
      if (ch.chopAnim > 0) ch.chopAnim = Math.max(0, ch.chopAnim - dt);
      var cc0 = Math.floor(ch.x / TILE), rr0 = Math.floor((ch.y - TOP_Y) / TILE);
      var onIce = stationAt(cc0, rr0) === 'I';

      if (ch.dashT > 0 && !dx && !dy) { dx = ch.fx; dy = ch.fy; }
      if (!dx && !dy) {
        if (onIce && (Math.abs(ch.vx) > 8 || Math.abs(ch.vy) > 8)) {
          ch.vx *= Math.pow(0.05, dt); ch.vy *= Math.pow(0.05, dt);
        } else {
          ch.vx = 0; ch.vy = 0; return;
        }
      } else {
        var mag = Math.hypot(dx, dy);
        dx /= mag; dy /= mag;
        ch.fx = dx; ch.fy = dy;
        ch.walkT += dt * 13;
        var spd = ch.dashT > 0 ? 445 : 225;
        if (onIce) {
          ch.vx += (dx * spd - ch.vx) * Math.min(1, dt * 6.5);
          ch.vy += (dy * spd - ch.vy) * Math.min(1, dt * 6.5);
        } else {
          ch.vx = dx * spd; ch.vy = dy * spd;
        }
      }

      var rad = 18;
      var nx = ch.x + ch.vx * dt;
      var ny = ch.y + ch.vy * dt;
      function blocked(tx, ty) {
        var pts = [[tx - rad, ty - rad], [tx + rad, ty - rad], [tx - rad, ty + rad], [tx + rad, ty + rad]];
        for (var i = 0; i < 4; i++) {
          var cc = Math.floor(pts[i][0] / TILE), rr = Math.floor((pts[i][1] - TOP_Y) / TILE);
          if (!isWalkableCell(stationAt(cc, rr))) return true;
        }
        return false;
      }
      if (!blocked(nx, ch.y)) ch.x = nx; else ch.vx = 0;
      if (!blocked(ch.x, ny)) ch.y = ny; else ch.vy = 0;

      // Soft bump separation between chefs with dash knockback puff!
      for (var oi = 0; oi < chefs.length; oi++) {
        var o = chefs[oi];
        if (o === ch) continue;
        var bdx = o.x - ch.x, bdy = o.y - ch.y, bd = Math.hypot(bdx, bdy);
        if (bd > 0.1 && bd < 34) {
          var push = (34 - bd) * 0.45;
          var px = (bdx / bd) * push, py = (bdy / bd) * push;
          if (!blocked(ch.x - px, ch.y - py)) { ch.x -= px; ch.y -= py; }
          if (ch.dashT > 0) spawnParticle((ch.x + o.x) / 2, (ch.y + o.y) / 2, '#fde047', (Math.random() - 0.5) * 80, -30, 4, 0.3);
        }
      }
    }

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
          if (vis[key] || !isWalkableCell(LAYOUT[nr][nc])) continue;
          vis[key] = true;
          var stp = cur.first || { c: nc, r: nr };
          if (nc === tc && nr === tr) return stp;
          q.push({ c: nc, r: nr, first: stp });
        }
      }
      return null;
    }

    function updateSousChefAI(bot, dt) {
      if (!bot || !bot.isBot || orders.length === 0) return;
      bot.aiCd -= dt;
      var curC = Math.floor(bot.x / TILE), curR = Math.floor((bot.y - TOP_Y) / TILE);

      function goStation(tc, tr) {
        var dirs = [[0,1],[0,-1],[1,0],[-1,0]];
        var bestWalk = null, bestD = 9999;
        for (var i = 0; i < 4; i++) {
          var nc = tc + dirs[i][0], nr = tr + dirs[i][1];
          if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && isWalkableCell(LAYOUT[nr][nc])) {
            var d = Math.abs(nc - curC) + Math.abs(nr - curR);
            if (d < bestD) { bestD = d; bestWalk = { c: nc, r: nr }; }
          }
        }
        if (!bestWalk) return false;
        var tx = (tc + 0.5) * TILE, ty = TOP_Y + (tr + 0.5) * TILE;
        var fx = (bestWalk.c + 0.5) * TILE, fy = TOP_Y + (bestWalk.r + 0.5) * TILE;
        if (Math.hypot(fx - bot.x, fy - bot.y) > 20) {
          var nxt = bfsKitchenStep(curC, curR, bestWalk.c, bestWalk.r);
          if (!nxt) return false;
          moveChef(bot, (nxt.c + 0.5) * TILE - bot.x, TOP_Y + (nxt.r + 0.5) * TILE - bot.y, dt);
        } else {
          bot.fx = Math.sign(tx - bot.x); bot.fy = Math.sign(ty - bot.y);
          if (bot.aiCd <= 0) { doInteract(bot); bot.aiCd = 0.28; }
        }
        return true;
      }

      function nearestOf(chChar, filterFn) {
        var list = findStations(chChar);
        var best = null, bd = 9999;
        for (var i = 0; i < list.length; i++) {
          if (filterFn && !filterFn(list[i])) continue;
          var d = Math.abs(list[i].c - curC) + Math.abs(list[i].r - curR);
          if (d < bd) { bd = d; best = list[i]; }
        }
        return best;
      }

      // 1. Rescue burning/finished food on stoves & ovens
      for (var k in counters) {
        var sl = counters[k];
        if (!bot.hold && sl.item && !sl.fire && (sl.item.type === 'meat_k' || sl.item.type === 'soup_tom' || sl.item.type === 'soup_mush' || sl.item.type === 'rice_k' || (sl.item.kind === 'plate' && sl.item.baked))) {
          var cr = k.split(',').map(Number);
          if (stationAt(cr[0], cr[1]) === 'S' || stationAt(cr[0], cr[1]) === 'O') {
            if (goStation(cr[0], cr[1])) return;
          }
        }
      }
      // 2. Deliver completed matching plate!
      if (bot.hold && bot.hold.kind === 'plate' && matchOrder(bot.hold) >= 0) {
        var del = nearestOf('D');
        if (del && goStation(del.c, del.r)) return;
      }
      // 3. Bake ready raw pizza in Oven
      if (bot.hold && canBakePlate(bot.hold)) {
        var ov = nearestOf('O', function (pt) { return !counters[pt.c + ',' + pt.r]; });
        if (ov && goStation(ov.c, ov.r)) return;
      }
      // 4. Trash burnt items or wash dirty plates
      if (bot.hold && (bot.hold.type === 'meat_b' || bot.hold.burnt)) {
        var tr = nearestOf('X'); if (tr && goStation(tr.c, tr.r)) return;
      }
      if (bot.hold && bot.hold.kind === 'plate' && bot.hold.dirty) {
        var ws = nearestOf('W'); if (ws && goStation(ws.c, ws.r)) return;
      }
      if (!bot.hold) {
        for (var dk in counters) {
          var dsl = counters[dk];
          if (dsl.item && dsl.item.kind === 'plate' && dsl.item.dirty) {
            var dcr = dk.split(',').map(Number);
            if (goStation(dcr[0], dcr[1])) return;
          }
        }
      }

      // 5. Work on assigned order (spread bots across orders[0], orders[1]!)
      var target = orders[bot.aiRole % orders.length] || orders[0];
      var plateSt = nearestOf('P');
      var cutSt = nearestOf('K', function (pt) { return !counters[pt.c + ',' + pt.r] || (counters[pt.c + ',' + pt.r].item && CHOPPABLE[counters[pt.c + ',' + pt.r].item.type]); });
      var stoveSt = nearestOf('S', function (pt) { return !counters[pt.c + ',' + pt.r]; });
      var workCounter = nearestOf('C', function (pt) {
        var s = counters[pt.c + ',' + pt.r];
        return s && s.item && s.item.kind === 'plate' && !s.item.dirty && !s.item.burnt;
      });
      var emptyCounter = nearestOf('C', function (pt) { return !counters[pt.c + ',' + pt.r]; });

      if (!bot.hold) {
        // Chop any raw item sitting on a cutting board
        var activeCut = nearestOf('K', function (pt) {
          var s = counters[pt.c + ',' + pt.r];
          return s && s.item && s.item.kind === 'ing' && CHOPPABLE[s.item.type];
        });
        if (activeCut && goStation(activeCut.c, activeCut.r)) return;

        // Pick up chopped cookable item if stove is free
        if (stoveSt) {
          var readyCook = nearestOf('K', function (pt) {
            var s = counters[pt.c + ',' + pt.r];
            return s && s.item && s.item.kind === 'ing' && COOKABLE[s.item.type];
          });
          if (readyCook && goStation(readyCook.c, readyCook.r)) return;
        }

        // If a plate on counter matches an order, grab & deliver!
        if (workCounter) {
          var wp = counters[workCounter.c + ',' + workCounter.r].item;
          if (matchOrder(wp) >= 0 || canBakePlate(wp)) { if (goStation(workCounter.c, workCounter.r)) return; }
          // Fetch next missing ingredient for this plate
          for (var ni = 0; ni < target.need.length; ni++) {
            var nd = target.need[ni];
            if (wp.items.indexOf(nd) !== -1) continue;
            // Check if already ready on any counter/board
            for (var ck in counters) {
              if (counters[ck].item && counters[ck].item.kind === 'ing' && counters[ck].item.type === nd) {
                var cc2 = ck.split(',').map(Number);
                if (goStation(cc2[0], cc2[1])) return;
              }
            }
            var rawMap = { meat_k: 'M', lettuce_c: 'L', tomato_c: 'T', mush_c: 'U', soup_tom: 'T', soup_mush: 'U', fish_c: 'G', rice_k: 'R', bun: 'B', cheese: 'H', nori: 'N', dough: 'A' };
            var crate = nearestOf(rawMap[nd] || 'B');
            if (crate && goStation(crate.c, crate.r)) return;
          }
        } else if (plateSt && goStation(plateSt.c, plateSt.r)) {
          return;
        }
      } else {
        var h = bot.hold;
        if (h.kind === 'plate') {
          if (emptyCounter && goStation(emptyCounter.c, emptyCounter.r)) return;
        } else if (h.kind === 'ing') {
          if (CHOPPABLE[h.type] && cutSt && goStation(cutSt.c, cutSt.r)) return;
          if (COOKABLE[h.type] && stoveSt && goStation(stoveSt.c, stoveSt.r)) return;
          if (workCounter && canAddToPlate(counters[workCounter.c + ',' + workCounter.r].item, h)) {
            if (goStation(workCounter.c, workCounter.r)) return;
          }
          if (emptyCounter && goStation(emptyCounter.c, emptyCounter.r)) return;
        }
      }
    }

    function finishShift() {
      mapOpen = false;
      finished = true;
      var stg = STAGES[stageIdx];
      var stars = score >= stg.goals[2] ? 3 : (score >= stg.goals[1] ? 2 : (score >= stg.goals[0] ? 1 : 0));
      if (DuoArena.Progress) {
        DuoArena.Progress.saveStage('overcooked', stageIdx, { cleared: stars > 0, stars: stars, bestScore: score });
        DuoArena.Progress.recordMatch('overcooked', { won: stars > 0, lost: stars === 0, score: score });
        var sm = DuoArena.Progress.getSummary('overcooked');
        if (sm.cleared >= 9) DuoArena.Progress.awardAchievement('overcooked', 'oc_all9', 'Siêu Đầu Bếp 3 Thế Giới (9/9 màn)');
      }
      if (stars > 0) {
        DuoArena.SFX.win();
        if (DuoArena.SFX.starEarn) DuoArena.SFX.starEarn(stars - 1);
      } else {
        DuoArena.SFX.die();
      }
      var isLast = stageIdx >= STAGES.length - 1;
      if (isHost) {
        DuoArena.Net.send({
          type: 'oc_st', shift:shiftId, m:stageIdx, sc: score, sv: served, fl: failedOrders, cb: combo, mc: maxCombo,
          tm: 0, bp: Math.round(bridgePhase * 10), fn: 1, force: 1,
          ps: chefs.map(function (c) { return [Math.round(c.x), Math.round(c.y), c.hold, Math.round(c.fx * 100), Math.round(c.fy * 100)]; }),
          ct: counters, od: orders
        });
      }
      overlay.innerHTML = DuoArena.UI.renderResultPanel({
        stars: stars,
        title: stars >= 3 ? '🏆 BẾP TRƯỞNG HUYỀN THOẠI!' : (stars >= 1 ? ('🎉 HOÀN THÀNH MÀN ' + stg.code + '!') : ('⏰ CHƯA ĐẠT MỤC TIÊU ' + stg.code)),
        subtitle: stg.name + ' · Mốc sao: $' + stg.goals[0] + ' / $' + stg.goals[1] + ' / $' + stg.goals[2],
        stats: [
          { label: 'Doanh thu', value: '$' + score },
          { label: 'Món hoàn thành', value: String(served) },
          { label: 'Đơn lỗi / trễ', value: String(failedOrders) },
          { label: 'Combo tối đa', value: 'x' + maxCombo }
        ],
        actions: [
          ...(!isLast && stars > 0 && !isGuest ? [{ id: 'oc-next-stg', label: 'Sang Màn ' + STAGES[stageIdx + 1].code + ' ▶', cls: 'btn-primary' }] : []),
          { id: 'oc-rematch', label: '🍳 Chơi lại màn này', cls: stars > 0 && !isLast ? 'btn-secondary' : 'btn-primary' },
          { id: 'oc-open-map', label: '🗺️ Bản đồ thế giới', cls: 'btn-secondary' }
        ]
      });
      overlay.classList.remove('hidden');
      overlay.querySelector('#oc-rematch').onclick = function () { restart(true); };
      var nx = overlay.querySelector('#oc-next-stg');
      if (nx) nx.onclick = function () { stageIdx++; restart(true); };
      var mp = overlay.querySelector('#oc-open-map');
      if (mp) mp.onclick = showWorldMap;
    }

    function showWorldMap() {
      if (isGuest) { DuoArena.toast('Chủ phòng chọn màn chơi.'); return; }
      if (mapOpen) return;
      mapOpen = true;
      var savedResult = document.createDocumentFragment();
      if (finished) while (overlay.firstChild) savedResult.appendChild(overlay.firstChild);
      var gData = DuoArena.Progress ? DuoArena.Progress.getGame('overcooked') : { stages: {} };
      var totStars = 0;
      for (var si = 0; si < STAGES.length; si++) {
        var r0 = gData.stages && gData.stages[String(si)];
        if (r0 && r0.stars) totStars += r0.stars;
      }
      var html = '<div class="overlay-panel" style="max-width:740px;max-height:84vh;overflow-y:auto;text-align:left">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
          '<h3 style="margin:0">🗺️ Bếp Loạn Đôi · ' + STAGES.length + ' màn</h3>' +
          '<span class="pill-stat" style="border-color:rgba(250,204,21,0.6);color:#fde047">★ ' + totStars + '/27</span>' +
        '</div>';
      for (var w = 0; w < WORLDS.length; w++) {
        var wd = WORLDS[w];
        html += '<div style="margin-bottom:12px">' +
          '<div style="font-size:12.5px;font-weight:800;color:' + wd.accent + ';margin-bottom:6px">' + wd.icon + ' THẾ GIỚI ' + (w + 1) + ': ' + wd.name.toUpperCase() + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">';
        for (var k = 0; k < 3; k++) {
          var idx = w * 3 + k;
          var st = STAGES[idx];
          var rec = gData.stages && gData.stages[String(idx)];
          var stars = rec ? (rec.stars || 0) : 0;
          html += '<button type="button" class="fw-lv-btn' + (idx === stageIdx ? ' active' : '') + (rec && rec.cleared ? ' done' : '') + '" data-ocstg="' + idx + '">' +
            '<strong>' + st.code + ' · ' + st.name + '</strong>' +
            '<span>' + st.tag + '</span>' +
            '<span style="color:' + (stars > 0 ? '#facc15' : '#64748b') + ';font-size:12px">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span></button>';
        }
        html += '</div></div>';
      }
      html += '<div class="overlay-actions"><button type="button" class="btn-secondary" id="oc-map-close">Đóng</button></div></div>';
      overlay.innerHTML = html;
      overlay.classList.remove('hidden');
      overlay.querySelectorAll('[data-ocstg]').forEach(function (b) {
        b.onclick = function () {
          if (isGuest) { DuoArena.toast('Chủ phòng chọn màn chiến dịch.'); overlay.classList.add('hidden'); return; }
          stageIdx = Number(b.dataset.ocstg);
          DuoArena.SFX.click();
          restart(true);
        };
      });
      overlay.querySelector('#oc-map-close').onclick = function () {
        mapOpen = false;
        if (finished) overlay.replaceChildren(savedResult);
        else overlay.classList.add('hidden');
      };
    }

    function stepConveyors(dt) {
      conveyorTick += dt;
      if (conveyorTick < 1.35) return;
      conveyorTick = 0;
      var moves = [];
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var st = LAYOUT[r][c];
          if (st !== '>' && st !== '<') continue;
          var key = c + ',' + r;
          if (!counters[key]) continue;
          var nc = c + (st === '>' ? 1 : -1);
          var nSt = stationAt(nc, r);
          var nKey = nc + ',' + r;
          if ((nSt === '>' || nSt === '<' || nSt === 'C' || nSt === '1' || nSt === '2') && !counters[nKey]) {
            moves.push({ from: key, to: nKey, toSt: nSt, data: counters[key] });
          }
        }
      }
      moves.forEach(function (mv) {
        if (counters[mv.from] && !counters[mv.to]) {
          delete counters[mv.from];
          if ((mv.toSt === '1' || mv.toSt === '2') && tryPortalTransfer(mv.toSt, mv.data.item)) return;
          counters[mv.to] = mv.data;
        }
      });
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
      if (finished || (mapOpen && !isHost)) return;

      // Update dynamic moving bridges (V) & nudge chefs off safely if retracting
      var wasOpen = isBridgeOpen();
      bridgePhase += dt;
      if (wasOpen && !isBridgeOpen()) {
        for (var bi = 0; bi < chefs.length; bi++) {
          var ch = chefs[bi];
          var cc = Math.floor(ch.x / TILE), rr = Math.floor((ch.y - TOP_Y) / TILE);
          if (stationAt(cc, rr) === 'V') {
            var safeDirs = [[-1,0],[1,0],[0,-1],[0,1]];
            for (var sd = 0; sd < 4; sd++) {
              if (isWalkableCell(stationAt(cc + safeDirs[sd][0], rr + safeDirs[sd][1]))) {
                ch.x = (cc + safeDirs[sd][0] + 0.5) * TILE;
                ch.y = TOP_Y + (rr + safeDirs[sd][1] + 0.5) * TILE;
                break;
              }
            }
          }
        }
      }

      // Thrown ingredients in mid-air
      for (var ti = thrownItems.length - 1; ti >= 0; ti--) {
        var th = thrownItems[ti];
        th.x += th.vx * dt; th.y += th.vy * dt;
        th.vz -= 520 * dt; th.z = Math.max(0, th.z + th.vz * dt);
        th.life -= dt;
        var caught = false;
        if (!isGuest) {
          for (var ci = 0; ci < chefs.length; ci++) {
            var catcher = chefs[ci];
            if (catcher.id !== th.owner && !catcher.hold && Math.hypot(catcher.x - th.x, catcher.y - th.y) < 34) {
              catcher.hold = th.item; DuoArena.SFX.gem();
              addFloat(catcher.x, catcher.y - 24, '🙌 Bắt chuẩn!', '#34d399');
              thrownItems.splice(ti, 1); caught = true; break;
            }
          }
        }
        if (caught) continue;
        var tc = Math.floor(th.x / TILE), tr = Math.floor((th.y - TOP_Y) / TILE);
        var hitWall = tc < 0 || tc >= COLS || tr < 0 || tr >= ROWS;
        if (hitWall || th.z <= 0 || th.life <= 0) {
          if (!isGuest) {
            var lc = Math.max(0, Math.min(COLS - 1, tc)), lr = Math.max(0, Math.min(ROWS - 1, tr));
            var lKey = lc + ',' + lr, lSt = stationAt(lc, lr), lSlot = counters[lKey];
            if ((lSt === '1' || lSt === '2') && !lSlot && tryPortalTransfer(lSt, th.item)) {
              // transferred!
            } else if (lSt === 'S' && COOKABLE[th.item.type] && !lSlot) {
              counters[lKey] = { item: th.item, prog: 0, burn: 0, fire: 0 }; DuoArena.SFX.gem();
            } else if ((lSt === 'C' || lSt === 'K' || lSt === '>' || lSt === '<') && !lSlot) {
              counters[lKey] = { item: th.item, prog: 0, burn: 0, fire: 0 }; DuoArena.SFX.move();
            } else if (lSlot && lSlot.item && lSlot.item.kind === 'plate' && canAddToPlate(lSlot.item, th.item)) {
              lSlot.item.items.push(th.item.type); DuoArena.SFX.gem();
            } else {
              DuoArena.SFX.miss();
            }
          }
          thrownItems.splice(ti, 1);
        }
      }

      if (isGuest) {
        var myCh = chefs[mySeat];
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('oc_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        if (myCh) {
          moveChef(myCh, gr - gl, gd - gu, dt);
          if (typeof myCh.tx === 'number' && Math.hypot(myCh.tx - myCh.x, myCh.ty - myCh.y) > 190) { myCh.x = myCh.tx; myCh.y = myCh.ty; }
          var oSig = gu + '' + gd + '' + gl + '' + gr;
          step.sendPose({ shift:shiftId, u: gu, d: gd, l: gl, r: gr, x: Math.round(myCh.x), y: Math.round(myCh.y), fx: Math.round(myCh.fx * 100), fy: Math.round(myCh.fy * 100) }, oSig, myCh.x, myCh.y);
        }
        for (var oci = 0; oci < chefs.length; oci++) {
          if (oci === mySeat) continue;
          var ocOth = chefs[oci];
          if (ocOth && typeof ocOth.tx === 'number') {
            var ox = ocOth.x, oy = ocOth.y;
            ocOth.x = DuoArena.smooth(ocOth.x, ocOth.tx, dt, 24);
            ocOth.y = DuoArena.smooth(ocOth.y, ocOth.ty, dt, 24);
            if (Math.hypot(ocOth.x - ox, ocOth.y - oy) > 0.4) ocOth.walkT += dt * 13;
          }
        }
        return;
      }

      timeLeft -= dt;
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (sec !== lastSec) { lastSec = sec; timeEl.textContent = sec + 's'; if (sec > 0 && sec <= 5) DuoArena.SFX.tick(); }
      if (timeLeft <= 0) { finishShift(); return; }

      stepConveyors(dt);

      if (dirtyPending > 0) {
        dirtyReturnTimer -= dt;
        if (dirtyReturnTimer <= 0) {
          dirtyPending--;
          dirtyReturnTimer = dirtyPending > 0 ? 3.2 : 0;
          if (!counters['10,4']) {
            counters['10,4'] = { item: { kind: 'plate', items: [], dirty: true }, prog: 0, burn: 0, fire: 0 };
            addFloat(10.5 * TILE, TOP_Y + 4 * TILE, '🍽️ Có đĩa bẩn!', '#fbbf24');
          }
        }
      }

      orderTimer -= dt;
      if (orderTimer <= 0) { orderTimer = Math.max(8, 12 - stageIdx * 0.4); spawnOrder(); }
      for (var o = orders.length - 1; o >= 0; o--) {
        orders[o].t -= dt;
        if (orders[o].t <= 0) {
          orders.splice(o, 1);
          failedOrders++;
          combo = 1; comboEl.textContent = '1';
          score = Math.max(0, score - 20); scoreEl.textContent = '$' + score;
          DuoArena.SFX.die();
          addFloat(W / 2, TOP_Y + 30, '⏰ Trễ đơn! -$20', '#ef4444');
          spawnOrder();
        }
      }

      // Update Stoves (S) & Pizza Ovens (O)
      for (var k in counters) {
        var cr = k.split(',').map(Number);
        var stCell = stationAt(cr[0], cr[1]);
        var sl = counters[k];
        var sx = (cr[0] + 0.5) * TILE, sy = TOP_Y + (cr[1] + 0.4) * TILE;
        if (sl.fire > 0) {
          if (Math.random() < 0.45) spawnParticle(sx + (Math.random() - 0.5) * 20, sy, Math.random() < 0.5 ? '#ef4444' : '#facc15', (Math.random() - 0.5) * 24, -55, 6, 0.55);
          continue;
        }
        if (stCell === 'S' && sl.item && sl.item.kind === 'ing') {
          if (COOKABLE[sl.item.type]) {
            if (!sl.prog) DuoArena.SFX.sizzle();
            sl.prog += dt / 3.6;
            if (Math.random() < 0.28) spawnParticle(sx + (Math.random() - 0.5) * 18, sy, 'rgba(255,255,255,0.62)', (Math.random() - 0.5) * 15, -38, 4.5, 0.55);
            if (sl.prog >= 1) {
              sl.item.type = COOKABLE[sl.item.type]; sl.prog = 1; sl.burn = 0;
              DuoArena.SFX.gem();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🔥 Chín thơm!', '#fde047');
            }
          } else if (sl.item.type === 'meat_k' || sl.item.type === 'soup_tom' || sl.item.type === 'soup_mush' || sl.item.type === 'rice_k') {
            if (sl.burn < .7 && sl.burn + dt/9.5 >= .7) {
              DuoArena.SFX.tick(); addFloat(sx,sy - 28,'Sắp cháy!', '#ffce51');
            }
            sl.burn += dt / 9.5;
            if (sl.burn > 0.25 && Math.random() < 0.35) spawnParticle(sx + (Math.random() - 0.5) * 18, sy, sl.burn > 0.65 ? '#ef4444' : 'rgba(71,85,105,0.72)', (Math.random() - 0.5) * 20, -48, 5.5, 0.6);
            if (sl.burn >= 1) {
              sl.item.type = 'meat_b'; sl.burn = 1; sl.fire = 1;
              DuoArena.SFX.explode();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🔥 CHÁY BẾP! DÙNG 🧯!', '#ef4444');
            }
          }
        } else if (stCell === 'O' && sl.item && sl.item.kind === 'plate') {
          if (!sl.item.baked && !sl.item.burnt) {
            sl.prog += dt / 3.8;
            if (Math.random() < 0.28) spawnParticle(sx + (Math.random() - 0.5) * 18, sy, '#fde68a', (Math.random() - 0.5) * 16, -34, 4, 0.5);
            if (sl.prog >= 1) {
              sl.item.baked = true; sl.prog = 1; sl.burn = 0;
              DuoArena.SFX.gem();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🍕 Pizza chín vàng!', '#fde047');
            }
          } else if (sl.item.baked && !sl.item.burnt) {
            sl.burn += dt / 10.0;
            if (sl.burn > 0.25 && Math.random() < 0.35) spawnParticle(sx + (Math.random() - 0.5) * 18, sy, sl.burn > 0.65 ? '#ef4444' : 'rgba(71,85,105,0.7)', (Math.random() - 0.5) * 18, -45, 5, 0.55);
            if (sl.burn >= 1) {
              sl.item.burnt = true; sl.item.baked = false; sl.burn = 1; sl.fire = 1;
              DuoArena.SFX.explode();
              addFloat(sx, TOP_Y + cr[1] * TILE, '🔥 CHÁY LÒ PIZZA!', '#ef4444');
            }
          }
        }
      }

      // Move all 2..4 chefs!
      var c0 = chefs[0];
      if (c0) {
        var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
        var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
        moveChef(c0, dx1, dy1, dt);
      }
      if (isHost) {
        for (var gci = 1; gci < chefs.length; gci++) {
          var gch = chefs[gci], gk = guestKeysMap[gci];
          if (!gch || !gk || performance.now()-gk.at>600) continue;
          moveChef(gch, (gk.r || 0) - (gk.l || 0), (gk.d || 0) - (gk.u || 0), dt);
          if (typeof gk.x === 'number') {
            var oc2 = Math.floor(gk.x / TILE), or2 = Math.floor((gk.y - TOP_Y) / TILE);
            if (isWalkableCell(stationAt(oc2, or2))) DuoArena.applyClientPos(gch, gk.x, gk.y, dt, 160);
            if (typeof gk.fx === 'number') { gch.fx = gk.fx / 100; gch.fy = gk.fy / 100; }
          }
        }
      } else {
        if (chefs[1]) {
          if (mode === 'local') moveChef(chefs[1], (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0), (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0), dt);
          else if (chefs[1].isBot) updateSousChefAI(chefs[1], dt);
        }
        if (chefs[2]) {
          if (chefs[2].isBot) updateSousChefAI(chefs[2], dt);
          else moveChef(chefs[2], (keys['KeyL'] ? 1 : 0) - (keys['KeyJ'] ? 1 : 0), (keys['KeyK'] ? 1 : 0) - (keys['KeyI'] ? 1 : 0), dt);
        }
        if (chefs[3]) {
          if (chefs[3].isBot) updateSousChefAI(chefs[3], dt);
          else moveChef(chefs[3], (keys['Numpad6'] ? 1 : 0) - (keys['Numpad4'] ? 1 : 0), (keys['Numpad5'] || keys['Numpad2'] ? 1 : 0) - (keys['Numpad8'] ? 1 : 0), dt);
        }
      }

      if (isHost) {
        if (!step.ocDelta) step.ocDelta = DuoArena.createDeltaTracker(24);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.032 : 0.05)) {
          netAccum = 0;
          var hb = step.ocDelta.tick();
          var pkt = {
            type: 'oc_st', shift:shiftId, m:stageIdx, sc: score, sv: served, fl: failedOrders, cb: combo, mc: maxCombo, tm: Math.round(timeLeft), bp: Math.round(bridgePhase * 10), fn: finished ? 1 : 0,
            ps: chefs.map(function (c) { return [Math.round(c.x), Math.round(c.y), c.hold, Math.round(c.fx * 100), Math.round(c.fy * 100)]; }),
            th: thrownItems.length ? thrownItems.map(function (t) { return [Math.round(t.x), Math.round(t.y), Math.round(t.z), t.item]; }) : null
          };
          if (hb || step.ocDelta.changed('ct', counters)) pkt.ct = counters;
          var odSlim = orders.map(function (o) { return [o.id, o.need.join(','), Math.round(o.t)]; });
          if (hb || step.ocDelta.changed('od', odSlim)) pkt.od = orders;
          DuoArena.Net.send(pkt);
        }
      }
    }

    function drawItemBadge(x, y, item) {
      if (!item) return;
      ctx.save(); ctx.translate(x, y);
      if (item.kind === 'ext') {
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 12, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-8, -11, 16, 22, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillRect(-6, -3, 12, 5);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -15, 8, 5);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(4, -13); ctx.lineTo(12, -16); ctx.stroke();
      } else if (item.kind === 'plate') {
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 4, 21, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = item.dirty ? '#d6d3d1' : '#f8fafc';
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = item.dirty ? '#78716c' : (item.baked ? '#f59e0b' : '#cbd5e1'); ctx.lineWidth = 2; ctx.stroke();
        if (item.dirty) {
          ctx.fillStyle = '#92400e';
          ctx.beginPath(); ctx.arc(-5, -3, 4.5, 0, Math.PI * 2); ctx.arc(5, 4, 3.8, 0, Math.PI * 2); ctx.arc(-2, 6, 3, 0, Math.PI * 2); ctx.fill();
        } else if (item.burnt) {
          ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        } else if (item.items.indexOf('soup_tom') !== -1 || item.items.indexOf('soup_mush') !== -1) {
          var isTom = item.items.indexOf('soup_tom') !== -1;
          ctx.fillStyle = isTom ? '#ef4444' : '#d6b48c';
          ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = isTom ? '#fef08a' : '#fef3c7';
          ctx.beginPath(); ctx.arc(-3, -2, 3, 0, Math.PI * 2); ctx.arc(4, 2, 2.5, 0, Math.PI * 2); ctx.fill();
        } else if (item.items.indexOf('dough') !== -1) {
          // Pizza visualization (raw pale dough vs golden melted baked pizza!)
          ctx.fillStyle = item.baked ? '#d97706' : '#fef3c7';
          ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
          if (item.items.indexOf('tomato_c') !== -1) { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); }
          if (item.items.indexOf('cheese') !== -1) { ctx.fillStyle = item.baked ? '#facc15' : '#fef9c3'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); }
          if (item.items.indexOf('mush_c') !== -1) { ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(-4, -3, 2.6, 0, Math.PI * 2); ctx.arc(4, 3, 2.6, 0, Math.PI * 2); ctx.fill(); }
          if (item.items.indexOf('meat_k') !== -1) { ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.arc(4, -3, 2.8, 0, Math.PI * 2); ctx.arc(-4, 4, 2.8, 0, Math.PI * 2); ctx.fill(); }
        } else if (item.items.indexOf('rice_k') !== -1 || item.items.indexOf('fish_c') !== -1) {
          // Sushi / Sashimi roll visual
          if (item.items.indexOf('nori') !== -1) { ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.roundRect(-13, -8, 26, 16, 6); ctx.fill(); }
          if (item.items.indexOf('rice_k') !== -1) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-11, -6, 22, 12, 4); ctx.fill(); }
          if (item.items.indexOf('fish_c') !== -1) { ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.roundRect(-9, -4, 18, 8, 3); ctx.fill(); }
          if (item.items.indexOf('lettuce_c') !== -1) { ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); }
        } else {
          // Burger / Salad layered visual
          var hasBun = item.items.indexOf('bun') !== -1, hasMeat = item.items.indexOf('meat_k') !== -1;
          var hasLet = item.items.indexOf('lettuce_c') !== -1, hasTom = item.items.indexOf('tomato_c') !== -1, hasChs = item.items.indexOf('cheese') !== -1;
          var ly = 5;
          if (hasBun) { ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(0, ly, 13, 7, 0, 0, Math.PI * 2); ctx.fill(); ly -= 4; }
          if (hasMeat) { ctx.fillStyle = '#5c2416'; ctx.beginPath(); ctx.ellipse(0, ly, 12, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ly -= 4; }
          if (hasChs) { ctx.fillStyle = '#facc15'; ctx.fillRect(-11, ly - 3, 22, 6); ly -= 3; }
          if (hasLet) { ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(0, ly, 12.5, 6, 0, 0, Math.PI * 2); ctx.fill(); ly -= 3.5; }
          if (hasTom) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-4, ly, 5.5, 0, Math.PI * 2); ctx.arc(4, ly, 5.5, 0, Math.PI * 2); ctx.fill(); ly -= 3; }
          if (hasBun) { ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(0, ly - 2, 13, 7.5, 0, Math.PI, 0); ctx.fill(); }
        }
      } else {
        food(item.type,0,1,35);
      }
      ctx.restore();
    }

    function getSmartPrompt(ch, ft) {
      if (!ch || !ft) return '';
      var sl = counters[ft.c + ',' + ft.r];
      if (sl && sl.fire > 0) return ch.hold && ch.hold.kind === 'ext' ? '[Space] Dập lửa!' : '🔥 Cần 🧯!';
      if (ft.st === 'W' && sl && sl.item && sl.item.dirty) return '[Space] Rửa đĩa';
      if (ft.st === 'K' && !ch.hold && sl && sl.item && CHOPPABLE[sl.item.type]) return '[Space] Thái!';
      if (ft.st === 'O' && ch.hold && canBakePlate(ch.hold) && !sl) return '[Space] Nướng Pizza!';
      if ((ft.st === '1' || ft.st === '2') && ch.hold && !sl) return '[Space] Chuyển cổng 🌀';
      if (ft.st === 'D' && ch.hold && ch.hold.kind === 'plate') return '[Space] Giao món!';
      return '';
    }

    var railGradCache = {};
    function draw() {
      var stg = STAGES[stageIdx], wd = WORLDS[stg.world] || WORLDS[0];
      var railG = railGradCache[stg.world];
      if (!railG) {
        railG = ctx.createLinearGradient(0, 0, 0, TOP_Y);
        railG.addColorStop(0, wd.rail1); railG.addColorStop(1, wd.rail2);
        railGradCache[stg.world] = railG;
      }
      ctx.fillStyle = railG; ctx.fillRect(0, 0, W, TOP_Y);
      ctx.fillStyle = '#64748b'; ctx.fillRect(0, 4, W, 5);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 4, W, 2);

      for (var o = 0; o < orders.length; o++) {
        var ord = orders[o], ox = 12 + o * 182, oy = 10;
        var pct = Math.max(0, ord.t / ord.maxT);
        var urgent = pct < 0.25 && Math.sin(animT * 14) > 0;
        ctx.fillStyle = urgent ? '#fef2f2' : '#fffbeb';
        ctx.beginPath(); ctx.roundRect(ox, oy, 174, 80, 10); ctx.fill();
        ctx.strokeStyle = urgent ? '#ef4444' : wd.accent; ctx.lineWidth = urgent ? 3 : 2; ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(ox + 73, oy - 4, 28, 7);
        ctx.fillStyle = '#1e293b'; ctx.font = '800 11.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'left'; ctx.fillText(ord.name, ox + 8, oy + 18);
        ctx.fillStyle = '#16a34a'; ctx.textAlign = 'right';
        ctx.fillText('$' + ord.pay, ox + 166, oy + 18);
        var stepW = Math.min(34, Math.floor(158 / Math.max(1, ord.need.length)));
        for (var ni = 0; ni < ord.need.length; ni++) {
          var ingId = ord.need[ni], ix = ox + 8 + ni * stepW;
          ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(ix, oy + 25, stepW - 3, 36, 6); ctx.fill();
          food(ingId,ix+(stepW-3)/2,oy+37,Math.min(stepW-4,23));
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          var ptg = PREP_TAG[ingId] || '';
          if (ptg) { ctx.font = '8.5px sans-serif'; ctx.fillText(ptg, ix + (stepW - 3) / 2, oy + 53); }
        }
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(ox + 8, oy + 66, 158, 7, 4); ctx.fill();
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.beginPath(); ctx.roundRect(ox + 8, oy + 66, Math.max(4, 158 * pct), 7, 4); ctx.fill();
      }

      ctx.drawImage(floorCache, 0, 0, W, H);

      // Draw dynamic Moving Bridge tiles (V)
      var bOpen = isBridgeOpen(), bWarn = isBridgeWarning();
      for (var vr = 0; vr < ROWS; vr++) {
        for (var vc = 0; vc < COLS; vc++) {
          if (LAYOUT[vr][vc] !== 'V') continue;
          var vx = vc * TILE, vy = TOP_Y + vr * TILE;
          if (bOpen) {
            ctx.fillStyle = (bWarn && Math.sin(animT * 18) > 0) ? '#f59e0b' : '#92400e';
            ctx.fillRect(vx + 2, vy + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.strokeRect(vx + 4, vy + 4, TILE - 8, TILE - 8);
          } else {
            ctx.fillStyle = '#0f172a'; ctx.fillRect(vx, vy, TILE, TILE);
            ctx.strokeStyle = 'rgba(239,68,68,0.45)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(vx + 10, vy + 10); ctx.lineTo(vx + TILE - 10, vy + TILE - 10);
            ctx.moveTo(vx + TILE - 10, vy + 10); ctx.lineTo(vx + 10, vy + TILE - 10); ctx.stroke();
          }
        }
      }

      var hlList = chefs.map(function (c) { return frontTile(c); });
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var st = LAYOUT[r][c];
          if (st === '.' || st === 'I' || st === 'V') continue;
          var x = c * TILE, y = TOP_Y + r * TILE;
          if (st === '>' || st === '<') {
            var dirS = st === '>' ? 1 : -1;
            var bOff = ((animT * 26 * dirS) % 16 + 16) % 16;
            ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, TILE - 8, TILE - 16, 4); ctx.clip();
            ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 16);
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
            for (var cx2 = x - 16 + bOff; cx2 < x + TILE + 16; cx2 += 16) {
              ctx.beginPath(); ctx.moveTo(cx2, y + 10); ctx.lineTo(cx2 + 6 * dirS, y + TILE / 2 - 4); ctx.lineTo(cx2, y + TILE - 18); ctx.stroke();
            }
            ctx.restore();
          } else if (st === '1' || st === '2') {
            DuoArena.drawGlow(ctx, x + TILE / 2, y + TILE / 2 - 4, '#c084fc', 24);
            ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 4, 15 + Math.sin(animT * 6) * 2, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath();
            for (var ring=0;ring<36;ring++) {
              var angle = animT*3 + ring*.35;
              ctx.lineTo(x+TILE/2 + Math.cos(angle)*ring*.35,y+TILE/2-4 + Math.sin(angle)*ring*.35);
            }
            ctx.stroke();
          } else if (st === 'S') {
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 4, 21, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle='#c6d1df';ctx.fillRect(x+21,y+TILE-15,26,4);
            var slS = counters[c + ',' + r];
            ctx.strokeStyle = (slS && (slS.item || slS.fire)) ? (Math.sin(animT * 18) > 0 ? '#f97316' : '#facc15') : '#334155';
            ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 4, 15, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle=slS ? '#ffbf49' : '#8b99ac';ctx.lineWidth=2;
            ctx.beginPath();ctx.arc(x+34,y+30,14,.35,5.8);ctx.arc(x+34,y+30,9,5.8,.45,true);ctx.stroke();
          } else if (st === 'O') {
            // Brick Pizza Oven Dome!
            ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.roundRect(x + 8, y + 8, TILE - 16, TILE - 22, [16, 16, 4, 4]); ctx.fill();
            var slO = counters[c + ',' + r];
            ctx.fillStyle = (slO && slO.item) ? (Math.sin(animT * 14) > 0 ? '#f97316' : '#facc15') : '#7f1d1d';
            ctx.beginPath(); ctx.roundRect(x + 14, y + 16, TILE - 28, TILE - 34, [10, 10, 2, 2]); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.font = '800 9px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('LÒ PIZZA', x + TILE / 2, y + 14);
          } else if (st === 'K') {
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.roundRect(x + 10, y + 9, TILE - 20, TILE - 28, 4); ctx.fill(); ctx.stroke();
            ctx.save(); ctx.translate(x+34,y+28); ctx.rotate(-.57);
            ctx.fillStyle='#472524';ctx.beginPath();ctx.roundRect(-19,-2,15,6,3);ctx.fill();
            ctx.fillStyle='#8e9db2';ctx.beginPath();ctx.roundRect(-5,-3,22,11,2);ctx.fill();
            ctx.fillStyle='white';ctx.fillRect(-4,5,20,2);ctx.restore();
          } else if (st === 'W') {
            ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(x + 10, y + 10, TILE - 20, TILE - 26, 6); ctx.fill(); ctx.stroke();
          } else if (st === 'D') {
            var beltOff = (animT * 28) % 14;
            ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, TILE - 8, TILE - 14, 5); ctx.clip();
            ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 14);
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
            for (var bx = x - 14 + beltOff; bx < x + TILE; bx += 14) { ctx.beginPath(); ctx.moveTo(bx, y + 4); ctx.lineTo(bx, y + TILE - 10); ctx.stroke(); }
            ctx.fillStyle = '#34d399'; ctx.font = '800 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for(var arrow=0;arrow<2;arrow++) {
              ctx.strokeStyle='#65ffb8';ctx.lineWidth=5;ctx.lineJoin='round';
              ctx.beginPath();ctx.moveTo(x+19+arrow*15,y+15);ctx.lineTo(x+32+arrow*15,y+29);ctx.lineTo(x+19+arrow*15,y+43);ctx.stroke();
            }
            ctx.restore();
          }

          if (stations[st]) {
            ctx.globalAlpha = 0.9;
            food(stations[st],x+TILE/2,y+TILE/2-4,TILE*.74);
            ctx.globalAlpha = 1;
          }

          for (var hi = 0; hi < hlList.length; hi++) {
            if (hlList[hi] && hlList[hi].c === c && hlList[hi].r === r && !chefs[hi].isBot) {
              ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
              ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
              break;
            }
          }

          var sl = counters[c + ',' + r];
          if (sl && sl.item) {
            drawItemBadge(x + TILE / 2, y + TILE / 2 - 4, sl.item);
            if (sl.prog > 0 && sl.prog < 1) {
              ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 8, y + 5, TILE - 16, 7);
              ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 8, y + 5, (TILE - 16) * sl.prog, 7);
            }
            if (sl.burn > 0.25 && !sl.fire) {
              var pulseB = Math.sin(animT * 18) > 0;
              if (sl.burn > 0.6) { ctx.strokeStyle = pulseB ? '#ef4444' : '#fde047'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6); }
              ctx.fillStyle = pulseB ? '#ef4444' : '#fde047';
              ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
              ctx.fillText('⚠️ SẮP CHÁY!', x + TILE / 2, y + 13);
            }
          }
          if (sl && sl.fire > 0) {
            var fSc = 0.85 + Math.sin(animT * 24) * 0.2;
            ctx.save(); ctx.translate(x + TILE / 2, y + TILE / 2 - 4); ctx.scale(fSc, fSc);
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(18, -4, 12, 12); ctx.lineTo(-12, 12); ctx.quadraticCurveTo(-18, -4, 0, -22); ctx.fill();
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(10, 0, 7, 10); ctx.lineTo(-7, 10); ctx.quadraticCurveTo(-10, 0, 0, -13); ctx.fill();
            ctx.restore();
          }
        }
      }

      var localChef = chefs[mode === 'online' ? mySeat : 0];
      if (localChef) {
        ctx.beginPath();ctx.ellipse(localChef.x,localChef.y+13,22,9,0,0,Math.PI*2);
        ctx.fillStyle='#1f132877'; ctx.fill();
        ctx.strokeStyle = localChef.dashCd > 0 ? '#ffd566' : '#b6ffec';ctx.lineWidth=3;
        ctx.beginPath();ctx.ellipse(localChef.x,localChef.y+13,22,9,0,0,Math.PI*2*(1-localChef.dashCd/.8));ctx.stroke();
      }
      // Draw all 2..4 Articulated Chibi Chefs (Studio Sprite Engine v33)
      chefs.forEach(function (ch) {
        DuoArena.Sprites.drawChef(ctx, {
          x: ch.x, y: ch.y, col: ch.col, hat: ch.hat, fx: ch.fx, fy: ch.fy,
          walkT: ch.walkT, moving: Math.hypot(ch.vx || 0, ch.vy || 0) > 12,
          dash: ch.dashT > 0, chop: ch.chopAnim || 0, holding: !!ch.hold,
          now: animT * 1000, tag: ch.isBot ? ('AI' + (ch.id - 1)) : ('P' + ch.id)
        });
        if (ch.hold) drawItemBadge(ch.x + (ch.fx || 0) * 23, ch.y + (ch.fy || 0) * 18 + 3, ch.hold);
      });

      for (var ti = 0; ti < thrownItems.length; ti++) {
        var th = thrownItems[ti];
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(th.x, th.y + 8, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawItemBadge(th.x, th.y - th.z, th.item);
      }

      var myChef = chefs[mode === 'online' ? mySeat : 0] || chefs[0];
      if (myChef && myChef.hold && myChef.hold.kind === 'ing' && THROWABLE[myChef.hold.type]) {
        var tdx = myChef.fx || 0, tdy = myChef.fy || (tdx ? 0 : 1), tmag = Math.hypot(tdx, tdy) || 1;
        tdx /= tmag; tdy /= tmag;
        ctx.save();
        for (var ts = 1; ts <= 5; ts++) {
          var tf = ts * 0.088;
          var ax = myChef.x + tdx * (20 + 395 * tf), ay = myChef.y + tdy * (20 + 395 * tf);
          var az = Math.max(0, 18 + 155 * tf - 260 * tf * tf);
          if (ax < 10 || ax > W - 10 || ay < TOP_Y + 10 || ay > H - 10) break;
          ctx.fillStyle = 'rgba(254, 240, 138, ' + (0.8 - ts * 0.1).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(ax, ay - az, 3.6 - ts * 0.35, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      var myHl = hlList[mode === 'online' ? mySeat : 0] || hlList[0];
      var pHint = getSmartPrompt(myChef, myHl);
      if (pHint && myHl) {
        var hx = Math.max(58, Math.min(W - 58, (myHl.c + 0.5) * TILE)), hy = TOP_Y + myHl.r * TILE - 12;
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.beginPath(); ctx.roundRect(hx - 54, hy - 12, 108, 20, 10); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pHint, hx, hy - 2);
      }

      // Bottom HUD: Money/Stars progress + Clock
      var curStars = score >= stg.goals[2] ? 3 : (score >= stg.goals[1] ? 2 : (score >= stg.goals[0] ? 1 : 0));
      ctx.save();
      ctx.fillStyle = 'rgba(15,23,42,0.86)';
      ctx.beginPath(); ctx.roundRect(12, H - 48, 178, 38, 12); ctx.fill();
      ctx.strokeStyle = combo >= 3 ? '#f97316' : '#facc15'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = '800 17px JetBrains Mono, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('$' + score, 22, H - 29);
      ctx.fillStyle = '#facc15'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('★'.repeat(curStars) + '☆'.repeat(3 - curStars), 112, H - 29);
      ctx.fillStyle = combo >= 2 ? '#fb923c' : '#94a3b8'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('🔥x' + combo, 182, H - 29);

      var secLeft = Math.ceil(Math.max(0, timeLeft));
      var lowT = secLeft <= 20 && Math.sin(animT * 12) > 0;
      ctx.fillStyle = lowT ? 'rgba(220,38,38,0.92)' : 'rgba(15,23,42,0.86)';
      ctx.beginPath(); ctx.roundRect(W - 110, H - 48, 98, 38, 12); ctx.fill();
      ctx.strokeStyle = lowT ? '#fef08a' : '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 17px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText('⏱' + secLeft + 's', W - 61, H - 29);
      ctx.restore();

      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.col; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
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
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      var slices = Math.ceil(dt*55);
      for (var i=0; i<slices; i++) step(dt/slices);
      draw();
    }

    var ocKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || finished || mapOpen) return;
        if (isGuest) {
          var gp2 = chefs[mySeat];
          if (!gp2) return;
          if (['Space','KeyE','KeyF','Enter'].indexOf(code) !== -1) {
            DuoArena.Net.send({ type: 'oc_act', shift:shiftId, x: Math.round(gp2.x), y: Math.round(gp2.y), fx: Math.round(gp2.fx * 100), fy: Math.round(gp2.fy * 100), force: 1 });
          } else if (code === 'KeyQ' || code === 'ControlLeft' || code === 'ControlRight') {
            DuoArena.Net.send({ type: 'oc_throw', shift:shiftId, x: Math.round(gp2.x), y: Math.round(gp2.y), fx: Math.round(gp2.fx * 100), fy: Math.round(gp2.fy * 100), force: 1 });
          } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
            triggerDash(gp2);
            DuoArena.Net.send({ type: 'oc_dash', shift:shiftId, x: Math.round(gp2.x), y: Math.round(gp2.y), force: 1 });
          }
          return;
        }
        if (code === 'Space' || code === 'KeyE' || code === 'KeyF') doInteract(chefs[0]);
        else if (code === 'KeyQ' || code === 'ControlLeft') doThrow(chefs[0]);
        else if (code === 'ShiftLeft') triggerDash(chefs[0]);
        else if (mode === 'local' && chefs[1] && (code === 'Enter' || code === 'Slash')) doInteract(chefs[1]);
        else if (mode === 'local' && chefs[1] && code === 'ControlRight') doThrow(chefs[1]);
        else if (mode === 'local' && chefs[1] && code === 'ShiftRight') triggerDash(chefs[1]);
        else if (mode !== 'local' && code === 'ShiftRight') triggerDash(chefs[0]);
        else if (mode === 'local' && localFourHumans && chefs[2] && !chefs[2].isBot) {
          if (code === 'KeyU') doInteract(chefs[2]);
          else if (code === 'KeyO') doThrow(chefs[2]);
          else if (code === 'KeyH') triggerDash(chefs[2]);
        }
        if (mode === 'local' && localFourHumans && chefs[3] && !chefs[3].isBot) {
          if (code === 'Numpad0' || code === 'NumpadEnter') doInteract(chefs[3]);
          else if (code === 'Numpad7') doThrow(chefs[3]);
          else if (code === 'Numpad9') triggerDash(chefs[3]);
        }
      }
    });

    var ocTouchCleanups = [];
    container.querySelectorAll('[data-ock]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.ock];
      ocTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });
    var actBtn = container.querySelector('#oc-btn-act');
    var throwBtn = container.querySelector('#oc-btn-throw');
    var dashBtn = container.querySelector('#oc-btn-dash');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); var mc = chefs[mySeat]; if (isGuest && mc) DuoArena.Net.send({ type: 'oc_act', shift:shiftId, x: Math.round(mc.x), y: Math.round(mc.y), fx: Math.round(mc.fx * 100), fy: Math.round(mc.fy * 100), force: 1 }); else doInteract(chefs[0]); };
    if (throwBtn) throwBtn.onclick = function () { throwBtn.blur(); var mc = chefs[mySeat]; if (isGuest && mc) DuoArena.Net.send({ type: 'oc_throw', shift:shiftId, x: Math.round(mc.x), y: Math.round(mc.y), fx: Math.round(mc.fx * 100), fy: Math.round(mc.fy * 100), force: 1 }); else doThrow(chefs[0]); };
    if (dashBtn) dashBtn.onclick = function () { dashBtn.blur(); var mc = chefs[mySeat]; if (isGuest && mc) { triggerDash(mc); DuoArena.Net.send({ type: 'oc_dash', shift:shiftId, x: Math.round(mc.x), y: Math.round(mc.y), force: 1 }); } else triggerDash(chefs[0]); };

    if (mapBtn) mapBtn.onclick = function () { mapBtn.blur(); DuoArena.SFX.click(); showWorldMap(); };

    container.querySelectorAll('[data-occ]').forEach(function (b) {
      b.onclick = function () {
        b.blur();
        chefCount = Number(b.dataset.occ);
        container.querySelectorAll('[data-occ]').forEach(function (x) { x.classList.toggle('active', x === b); });
        if (fourModeBtn) fourModeBtn.classList.toggle('hidden', chefCount !== 4);
        DuoArena.SFX.click();
        restart(false);
      };
    });

    if (fourModeBtn) {
      fourModeBtn.onclick = function () {
        fourModeBtn.blur();
        localFourHumans = !localFourHumans;
        fourModeBtn.textContent = localFourHumans ? '4P Phím' : '2P+2AI';
        fourModeBtn.classList.toggle('active', localFourHumans);
        DuoArena.SFX.click();
        restart(false);
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        var srcSeat = typeof msg._fromSeat === 'number' ? msg._fromSeat : 1;
        var sChef = chefs[srcSeat];
        if (isGuest && (msg.type === 'oc_st' || msg.type === 'oc_restart') && msg.shift > shiftId) {
          shiftId = msg.shift;
          stageIdx = msg.m;
          restart(false);
        }
        if (msg.shift !== shiftId) return;
        if (isHost && msg.type === 'oc_again') restart(true);
        else if (isHost && msg.type === 'oc_in') guestKeysMap[srcSeat] = {...msg, at:performance.now()};
        else if (isHost && msg.type === 'oc_act' && sChef) {
          if (typeof msg.x === 'number' && Math.hypot(msg.x - sChef.x, msg.y - sChef.y) < 160 && isWalkableCell(stationAt(Math.floor(msg.x / TILE), Math.floor((msg.y - TOP_Y) / TILE)))) { sChef.x = msg.x; sChef.y = msg.y; }
          if (typeof msg.fx === 'number') { sChef.fx = msg.fx / 100; sChef.fy = msg.fy / 100; }
          doInteract(sChef);
        } else if (isHost && msg.type === 'oc_throw' && sChef) {
          if (typeof msg.x === 'number' && Math.hypot(msg.x - sChef.x, msg.y - sChef.y) < 160 && isWalkableCell(stationAt(Math.floor(msg.x / TILE), Math.floor((msg.y - TOP_Y) / TILE)))) { sChef.x = msg.x; sChef.y = msg.y; }
          if (typeof msg.fx === 'number') { sChef.fx = msg.fx / 100; sChef.fy = msg.fy / 100; }
          doThrow(sChef);
        } else if (isHost && msg.type === 'oc_dash' && sChef) triggerDash(sChef);
        else if (isGuest && msg.type === 'oc_st') {
          var nSc = msg.sc || 0, nSv = msg.sv || 0, nCb = msg.cb || 1, nTm = msg.tm || 0;
          if (finished) return;
          var delivered = nSv > served;
          if (delivered) DuoArena.SFX.kitchenBell();
          else if (msg.fl > failedOrders) DuoArena.SFX.miss();
          else if (nTm !== timeLeft && nTm > 0 && nTm <= 5) DuoArena.SFX.tick();
          if (typeof msg.fl === 'number') failedOrders = msg.fl;
          if (typeof msg.mc === 'number') maxCombo = msg.mc;
          if (typeof msg.bp === 'number') bridgePhase = msg.bp / 10;
          if (nSc !== score) { score = nSc; scoreEl.textContent = '$' + score; }
          if (nSv !== served) { served = nSv; servedEl.textContent = String(served); }
          if (nCb !== combo) { combo = nCb; comboEl.textContent = String(combo); }
          if (nTm !== timeLeft) { timeLeft = nTm; timeEl.textContent = timeLeft + 's'; }
          if (Array.isArray(msg.ps)) {
            for (var pi = 0; pi < msg.ps.length && pi < chefs.length; pi++) {
              var pd = msg.ps[pi];
              if (pi === mySeat && !!pd[2] !== !!chefs[pi].hold && !delivered && !msg.fn) DuoArena.SFX.move();
              chefs[pi].tx = pd[0]; chefs[pi].ty = pd[1]; chefs[pi].hold = pd[2];
              if (pi !== mySeat && pd.length >= 5) { chefs[pi].fx = pd[3] / 100; chefs[pi].fy = pd[4] / 100; }
            }
          }
          if (msg.ct) counters = msg.ct;
          if (msg.od) orders = msg.od;
          if (Array.isArray(msg.th)) {
            thrownItems = msg.th.map(function (t) { return { x: t[0], y: t[1], z: t[2], vx: 0, vy: 0, vz: 0, life: 0.4, item: t[3] }; });
          } else if (msg.th === null) {
            thrownItems = [];
          }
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
        ocTouchCleanups.forEach(function (fn) { fn(); });
        ocKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. QUÁN TRÀ SỮA 2.5D / FEED THE CUPS v31 P2 (ROGUELITE QUẢN LÝ QUÁN · 2–4 NV)
        - 5 Nền đồ uống · Size M/L · Đường 50%/100% · 4 Topping · Máy Đóng Nắp 🥫
        - Kho nguyên liệu thực · Độ bền & Sửa máy hỏng 🔧 · Sự kiện ngày
        - Tổng kết Tài chính (Doanh thu/Giá vốn/Lợi nhuận) + Chọn thẻ nâng cấp Roguelite
        - Hỗ trợ thực sự 2–4 Nhân viên (1P+AI, 2P+2AI, 4P Local, 2P Online 60fps)
     ========================================================================= */
  DuoArena.createFeedCupsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 10, ROWS = 6, TILE = 72;
    var W = COLS * TILE, H = ROWS * TILE + 104;
    var TOP_Y = 104;

    var SHOP_THEMES = [
      { name: 'Trà Sữa Trân Châu', flA: '#fff5f7', flB: '#fce7f3', wallTop: '#9d174d', wallSide: '#500724', awningA: '#f472b6', awningB: '#fff1f2', winTop: '#fdf2f8', winBot: '#fbcfe8' },
      { name: 'Tiệm Cà Phê Ấm',    flA: '#fefce8', flB: '#fef3c7', wallTop: '#92400e', wallSide: '#451a03', awningA: '#d97706', awningB: '#fffbeb', winTop: '#fef3c7', winBot: '#fde68a' },
      { name: 'Sinh Tố Mùa Hè',    flA: '#ecfeff', flB: '#cffafe', wallTop: '#0e7490', wallSide: '#164e63', awningA: '#06b6d4', awningB: '#ecfeff', winTop: '#cffafe', winBot: '#a5f3fc' }
    ];
    var themeIdx = 0;

    var BASES = [
      { id: 'tea',      name: 'Trà Đen',      icon: '🧋', col: '#b45309', light: '#f59e0b', c: 1, r: 5, unlockDay: 1 },
      { id: 'fruit',    name: 'Trà Trái Cây', icon: '🍑', col: '#ea580c', light: '#fdba74', c: 2, r: 5, unlockDay: 2 },
      { id: 'matcha',   name: 'Matcha',       icon: '🍵', col: '#16a34a', light: '#4ade80', c: 3, r: 5, unlockDay: 1 },
      { id: 'coffee',   name: 'Cà Phê',       icon: '☕', col: '#451a03', light: '#92400e', c: 4, r: 5, unlockDay: 1 },
      { id: 'smoothie', name: 'Đá Xay',       icon: '🍧', col: '#db2777', light: '#f472b6', c: 5, r: 5, unlockDay: 3 }
    ];
    var TOPS = [
      { id: 'boba',  name: 'Trân Châu', icon: '⚫', col: '#292524', c: 6, r: 5 },
      { id: 'ice',   name: 'Đá Viên',   icon: '🧊', col: '#0284c7', c: 7, r: 5 },
      { id: 'cream', name: 'Kem Cheese',icon: '☁️', col: '#ca8a04', c: 8, r: 5 },
      { id: 'jelly', name: 'Thạch Đào', icon: '🍮', col: '#e11d48', c: 9, r: 3 }
    ];
    var ANIMALS = [
      { name: 'Mèo', col: '#fb923c', ear: 'cat' },
      { name: 'Gấu', col: '#a16207', ear: 'bear' },
      { name: 'Thỏ', col: '#f472b6', ear: 'bunny' },
      { name: 'Cún', col: '#60a5fa', ear: 'dog' }
    ];
    var STAFF_STYLES = [
      { col: '#ec4899', tag: 'P1' },
      { col: '#38bdf8', tag: 'P2' },
      { col: '#22c55e', tag: 'P3' },
      { col: '#a855f7', tag: 'P4' }
    ];
    var SEATS = [1, 3, 5, 7];

    var DAY_PLANS = [
      { day: 1, title: 'Ngày 1 · Khai Trương Quán',     time: 105, goal: 220, event: '🎉 Ngày khai trương: Khách kiên nhẫn hơn +15%!',         vipRate: 0.16, patMult: 1.15, tipMult: 1.0, errPen: 10, spawnBase: 7.4 },
      { day: 2, title: 'Ngày 2 · Giờ Cao Điểm Trưa',    time: 115, goal: 340, event: '🍑 Mở khóa Trà Trái Cây & Ly Size L (+35% tiền)!',     vipRate: 0.22, patMult: 1.0,  tipMult: 1.0, errPen: 15, spawnBase: 6.4 },
      { day: 3, title: 'Ngày 3 · Phố Đá Xay & VIP',     time: 120, goal: 470, event: '🍧 Mở khóa Đá Xay & Thạch Đào · Khách VIP x2 nhiều hơn!', vipRate: 0.34, patMult: 0.96, tipMult: 1.15, errPen: 15, spawnBase: 5.9 },
      { day: 4, title: 'Ngày 4 · Nhà Phê Bình Ẩm Thực', time: 125, goal: 600, event: '⭐ Đúng công thức +35% Tip · Sai món phạt -$30!',      vipRate: 0.30, patMult: 0.92, tipMult: 1.35, errPen: 30, spawnBase: 5.5 },
      { day: 5, title: 'Ngày 5 · Lễ Hội Trà Sữa',       time: 135, goal: 760, event: '🔥 Giờ vàng lễ hội! Chinh phục doanh thu đỉnh cao!',    vipRate: 0.38, patMult: 0.9,  tipMult: 1.25, errPen: 25, spawnBase: 5.0 }
    ];

    var ROGUE_PERKS = [
      { id: 'fast_brew',  icon: '⚡', name: 'Máy Pha Turbo',      desc: 'Tốc độ rót máy pha tăng +40%' },
      { id: 'fast_seal',  icon: '🥫', name: 'Ép Nắp Siêu Tốc',    desc: 'Máy đóng nắp & lắc xong gần tức thì (0.35s)' },
      { id: 'tough_mach', icon: '🔧', name: 'Linh Kiện Bền Bỉ',   desc: 'Giảm 55% hao mòn máy móc, ít hỏng hóc hơn' },
      { id: 'auto_mop',   icon: '🧹', name: 'Thảm Hút Ẩm Tự Động',desc: 'Nước tràn tự khô sạch sau 3 giây' },
      { id: 'vip_charm',  icon: '👑', name: 'Quầy VIP Hút Khách', desc: 'Tiền Tip +35% & tăng tỷ lệ khách VIP' },
      { id: 'patient_c',  icon: '😊', name: 'Nhạc Quán Thư Giãn', desc: 'Khách hàng kiên nhẫn lâu hơn +25%' },
      { id: 'bulk_deal',  icon: '📦', name: 'Mối Nhập Sỉ -30%',   desc: 'Giảm 30% giá nhập nguyên liệu cuối ngày' },
      { id: 'speed_boot', icon: '👟', name: 'Giày Phục Vụ Nhanh', desc: 'Tất cả nhân viên di chuyển nhanh hơn +20%' }
    ];

    var mySeat = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;
    var staffCount = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 2;
    var localFourHumans = false;
    var dayNum = 1, cash = 120, dayRevenue = 0, dayTips = 0, dayCost = 0, dayPenalties = 0, dayServed = 0, dayErrors = 0;
    var totalCareerRev = 0;
    var stock = { cups: 18, base: 18, top: 24 };
    var perks = {};
    var machineDur = { tea: 100, fruit: 100, matcha: 100, coffee: 100, smoothie: 100, sealer: 100 };
    var machineRepairProg = {};
    var sealerSlot = null; // { cup, prog }
    var spareCounter = null; // spare cup counter at (9, 4)

    var customers = [null, null, null, null];
    var machines = {};
    var spills = [], floats = [], particles = [], staff = [];
    var combo = 1, stress = 0, maxStress = 5, timeLeft = 105, custTimer = 1.4, inDaySummary = false, finished = false;
    var rogueChoices = [], roguePicked = false;
    var destroyed = false, rafId = 0, lastT = 0, netAccum = 0, animT = 0;
    var keys = {}, guestKeysMap = {};

    function curDayPlan() {
      if (dayNum <= DAY_PLANS.length) return DAY_PLANS[dayNum - 1];
      return {
        day: dayNum, title: 'Ngày ' + dayNum + ' · Quán Chuỗi Toàn Cầu',
        time: 135, goal: 760 + (dayNum - 5) * 180,
        event: '🌟 Chế độ Vô Tận — Khách VIP dồn dập!',
        vipRate: 0.42, patMult: 0.88, tipMult: 1.3, errPen: 25, spawnBase: 4.8
      };
    }

    var _fcOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var shopCache = _fcOff.canvas;
    var sCtx = _fcOff.ctx;

    function isWall(c, r) { return c <= 0 || c >= COLS - 1 || r <= 0 || r >= ROWS - 1; }

    function bakeShopBg() {
      var th = SHOP_THEMES[themeIdx % SHOP_THEMES.length];
      sCtx.clearRect(0, 0, W, H);
      var wg = sCtx.createLinearGradient(0, 0, 0, TOP_Y);
      wg.addColorStop(0, th.winTop); wg.addColorStop(1, th.winBot);
      sCtx.fillStyle = wg; sCtx.fillRect(0, 0, W, TOP_Y);
      var stripeW = 36;
      for (var sx = 0; sx < W; sx += stripeW) {
        sCtx.fillStyle = (Math.floor(sx / stripeW) % 2 === 0) ? th.awningA : th.awningB;
        sCtx.fillRect(sx, 0, stripeW, 14);
        sCtx.beginPath(); sCtx.arc(sx + stripeW / 2, 14, stripeW / 2, 0, Math.PI); sCtx.fill();
      }
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var x = c * TILE, y = TOP_Y + r * TILE;
          if (!isWall(c, r)) {
            sCtx.fillStyle = (r + c) % 2 === 0 ? th.flA : th.flB;
            sCtx.fillRect(x, y, TILE, TILE);
            sCtx.strokeStyle = 'rgba(0,0,0,0.035)'; sCtx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
            if (r === 1) { sCtx.fillStyle = 'rgba(0,0,0,0.09)'; sCtx.fillRect(x, y, TILE, 8); }
          } else {
            sCtx.fillStyle = th.wallSide;
            sCtx.beginPath(); sCtx.roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 7); sCtx.fill();
            sCtx.fillStyle = th.wallTop;
            sCtx.beginPath(); sCtx.roundRect(x + 2, y + 2, TILE - 4, TILE - 12, 6); sCtx.fill();
          }
        }
      }
      sCtx.save();
      sCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      sCtx.beginPath(); sCtx.moveTo(TILE, TOP_Y + TILE); sCtx.lineTo(TILE * 3.5, TOP_Y + TILE); sCtx.lineTo(TILE * 2.2, H - TILE); sCtx.lineTo(TILE, H - TILE); sCtx.closePath(); sCtx.fill();
      sCtx.restore();

      // Bake static Left Wall Stations: Cup M (0,1), Cup L (0,2), Sugar (0,3), Trash (0,4)
      var leftSt = [
        { r: 1, col: '#0284c7', ico: '🥤', sub: 'Size M' },
        { r: 2, col: '#0369a1', ico: '🧋', sub: 'Size L' },
        { r: 3, col: '#d97706', ico: '🍬', sub: 'Đường' },
        { r: 4, col: '#334155', ico: '🗑️', sub: 'Bỏ' }
      ];
      leftSt.forEach(function (ls) {
        var ly = TOP_Y + ls.r * TILE;
        sCtx.fillStyle = ls.col; sCtx.beginPath(); sCtx.roundRect(5, ly + 5, TILE - 10, TILE - 14, 7); sCtx.fill();
        DuoArena.drawEmoji(sCtx, ls.ico, TILE / 2, ly + TILE / 2 - 9, 22);
        sCtx.fillStyle = '#fff'; sCtx.font = '800 10px Plus Jakarta Sans, sans-serif'; sCtx.textAlign = 'center'; sCtx.textBaseline = 'middle';
        sCtx.fillText(ls.sub, TILE / 2, ly + TILE - 16);
      });

      // Bake static Right Wall Stations: Fridge (9,1), Jelly (9,3), Spare Counter (9,4)
      var rx9 = 9 * TILE;
      sCtx.fillStyle = '#0ea5e9'; sCtx.beginPath(); sCtx.roundRect(rx9 + 5, TOP_Y + TILE + 5, TILE - 10, TILE - 14, 7); sCtx.fill();
      DuoArena.drawEmoji(sCtx, '🧊', rx9 + TILE / 2, TOP_Y + 1.5 * TILE - 9, 22);
      sCtx.fillStyle = '#fff'; sCtx.font = '800 10px Plus Jakarta Sans, sans-serif'; sCtx.textAlign = 'center'; sCtx.textBaseline = 'middle';
      sCtx.fillText('Tủ Kho', rx9 + TILE / 2, TOP_Y + 2 * TILE - 16);

      sCtx.fillStyle = '#e11d48'; sCtx.beginPath(); sCtx.roundRect(rx9 + 5, TOP_Y + 3 * TILE + 5, TILE - 10, TILE - 14, 7); sCtx.fill();
      DuoArena.drawEmoji(sCtx, '🍮', rx9 + TILE / 2, TOP_Y + 3.5 * TILE - 8, 22);
      sCtx.fillStyle = '#fff'; sCtx.font = '800 10px Plus Jakarta Sans, sans-serif';
      sCtx.fillText('Thạch', rx9 + TILE / 2, TOP_Y + 4 * TILE - 16);

      sCtx.fillStyle = '#64748b'; sCtx.beginPath(); sCtx.roundRect(rx9 + 5, TOP_Y + 4 * TILE + 5, TILE - 10, TILE - 14, 7); sCtx.fill();

      // Bake static Bottom 3 Topping Jars (c = 6..8)
      for (var t = 0; t < 3; t++) {
        var tp = TOPS[t], tx = tp.c * TILE, ty = TOP_Y + tp.r * TILE;
        sCtx.fillStyle = '#7c3aed'; sCtx.beginPath(); sCtx.roundRect(tx + 5, ty + 5, TILE - 10, TILE - 14, 7); sCtx.fill();
        sCtx.fillStyle = 'rgba(255,255,255,0.22)'; sCtx.beginPath(); sCtx.arc(tx + TILE / 2, ty + TILE / 2 - 4, 20, 0, Math.PI * 2); sCtx.fill();
        DuoArena.drawEmoji(sCtx, tp.icon, tx + TILE / 2, ty + TILE / 2 - 4, 22);
      }
    }

    function makeStaff(idx, c, r, isBot) {
      var st = STAFF_STYLES[idx % STAFF_STYLES.length];
      return { id: idx + 1, x: (c + 0.5) * TILE, y: TOP_Y + (r + 0.5) * TILE, fx: 0, fy: 1, col: st.col, hold: null, isBot: !!isBot, aiRole: idx, aiCd: 0.2 + idx * 0.08, walkT: 0, dashT: 0, dashCd: 0 };
    }

    function rebuildStaff() {
      var cnt = staffCount;
      var spots = [[2, 2], [6, 2], [3, 3], [7, 3]];
      staff = [];
      for (var i = 0; i < cnt; i++) {
        var isBot = mode === 'ai' ? (i > 0) : (mode === 'local' ? (!localFourHumans && i >= 2) : false);
        staff.push(makeStaff(i, spots[i][0], spots[i][1], isBot));
      }
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(236,72,153,0.65)">📅 Ngày <strong id="fc-day">1</strong> · 💰 <strong id="fc-score">$0</strong>/<span id="fc-goal">$220</span></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.55)" id="fc-stock-pill">📦 Ly:<strong id="fc-st-c">18</strong> · Trà:<strong id="fc-st-b">18</strong> · Top:<strong id="fc-st-t">24</strong></span>' +
            '<span class="pill-stat">😤 <strong id="fc-stress">0/5</strong> · ⏱ <strong id="fc-time">105s</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="fc-theme-btn">🧋 Quán 1/3</button>' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm active" data-fcc="2">2 NV</button>' +
                '<button type="button" class="btn-sm" data-fcc="4">4 NV</button>' +
                (mode === 'local' ? '<button type="button" class="btn-sm hidden" id="fc-4p-mode">2P+2AI</button>' : '')
              : '') +
            '<span class="status-banner" id="fc-event-banner">Ly(M/L)→Rót→Top→🥫Đóng nắp→Giao</span>' +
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
          '<button type="button" class="btn-sm btn-go" id="fc-btn-act">Thao tác</button>' +
          '<button type="button" class="btn-sm" id="fc-btn-dash">Lướt</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#fc-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#fc-overlay');
    var dayEl = container.querySelector('#fc-day');
    var scoreEl = container.querySelector('#fc-score');
    var goalEl = container.querySelector('#fc-goal');
    var stCEl = container.querySelector('#fc-st-c');
    var stBEl = container.querySelector('#fc-st-b');
    var stTEl = container.querySelector('#fc-st-t');
    var stressEl = container.querySelector('#fc-stress');
    var timeEl = container.querySelector('#fc-time');
    var themeBtn = container.querySelector('#fc-theme-btn');
    var fourModeBtn = container.querySelector('#fc-4p-mode');
    var eventBanner = container.querySelector('#fc-event-banner');
    var lastSec = -1;

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#fc-wrap'), W, H, { fitControls: true, maxScale: 1.32 });
    }

    function syncStockHUD() {
      if (stCEl) stCEl.textContent = String(stock.cups);
      if (stBEl) stBEl.textContent = String(stock.base);
      if (stTEl) stTEl.textContent = String(stock.top);
      var sp = container.querySelector('#fc-stock-pill');
      if (sp) sp.style.borderColor = (stock.cups <= 3 || stock.base <= 3 || stock.top <= 4) ? '#ef4444' : 'rgba(56,189,248,0.55)';
    }

    function addFloat(x, y, text, col) {
      floats.push({ x: x, y: y, text: text, col: col || '#fde047', life: 1.25, max: 1.25 });
    }

    function spawnFcPart(x, y, col, n) {
      for (var i = 0; i < (n || 8); i++) {
        if (particles.length > 130) break;
        particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 140, vy: -35 - Math.random() * 90, col: col, r: 3 + Math.random() * 3.5, life: 0.55, max: 0.55 });
      }
    }

    function spawnCustomer() {
      var empty = [];
      for (var i = 0; i < 4; i++) if (!customers[i]) empty.push(i);
      if (empty.length === 0) return;
      var plan = curDayPlan();
      var slot = empty[Math.floor(Math.random() * empty.length)];
      var availBases = BASES.filter(function (b) { return b.unlockDay <= dayNum; });
      var base = availBases[Math.floor(Math.random() * availBases.length)].id;
      var availTops = TOPS.filter(function (t) { return dayNum >= 3 || t.id !== 'jelly'; });
      var tops = [];
      var nTop = Math.random() < (dayNum === 1 ? 0.55 : 0.35) ? 1 : 2;
      var pool = availTops.map(function (t) { return t.id; });
      for (var k = 0; k < nTop; k++) {
        var idx = Math.floor(Math.random() * pool.length);
        tops.push(pool.splice(idx, 1)[0]);
      }
      var size = (dayNum >= 2 && Math.random() < 0.42) ? 'L' : 'M';
      var lessSugar = (dayNum >= 2 && Math.random() < 0.32);
      var isVip = Math.random() < (plan.vipRate + (perks.vip_charm ? 0.12 : 0));
      var patience = Math.round(((isVip ? 42 : 52) + nTop * 8) * plan.patMult * (perks.patient_c ? 1.25 : 1));
      var basePay = (50 + nTop * 18) * (size === 'L' ? 1.35 : 1);
      customers[slot] = {
        size: size, base: base, lessSugar: lessSugar, tops: tops.sort(),
        t: patience, maxT: patience,
        pay: Math.round(basePay * (isVip ? 2 : 1)),
        vip: isVip, animal: Math.floor(Math.random() * ANIMALS.length)
      };
    }

    function startDay(d) {
      dayNum = d;
      var plan = curDayPlan();
      inDaySummary = false; finished = false; roguePicked = false;
      dayRevenue = 0; dayTips = 0; dayCost = 0; dayPenalties = 0; dayServed = 0; dayErrors = 0;
      combo = 1; stress = 0; timeLeft = plan.time; custTimer = 1.1;
      customers = [null, null, null, null];
      machines = {}; sealerSlot = null; spareCounter = null; spills = []; floats = []; particles = [];
      bakeShopBg();
      rebuildStaff();
      if (!isGuest) { spawnCustomer(); spawnCustomer(); }
      if (dayEl) dayEl.textContent = String(dayNum);
      if (scoreEl) scoreEl.textContent = '$0';
      if (goalEl) goalEl.textContent = '$' + plan.goal;
      if (stressEl) stressEl.textContent = '0/' + maxStress;
      if (timeEl) timeEl.textContent = plan.time + 's';
      if (eventBanner) eventBanner.textContent = plan.event;
      if (themeBtn) themeBtn.textContent = '🧋 ' + SHOP_THEMES[themeIdx].name + ' (' + (themeIdx + 1) + '/3)';
      syncStockHUD();
      overlay.classList.add('hidden');
      if (step.fcDelta) step.fcDelta.reset();
    }

    function restart(broadcast) {
      guestKeysMap = {};
      cash = 120; totalCareerRev = 0; perks = {};
      stock = { cups: 18, base: 18, top: 24 };
      machineDur = { tea: 100, fruit: 100, matcha: 100, coffee: 100, smoothie: 100, sealer: 100 };
      machineRepairProg = {};
      startDay(1);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'fc_restart', th: themeIdx, force: 1 });
    }

    function triggerDash(st) {
      if (finished || inDaySummary || !st || st.dashCd > 0) return;
      st.dashT = 0.18; st.dashCd = 0.8;
      DuoArena.SFX.dash();
      spawnFcPart(st.x, st.y + 10, '#ffffff', 6);
    }

    function moveStaff(st, dx, dy, dt) {
      if (st.dashCd > 0) st.dashCd = Math.max(0, st.dashCd - dt);
      if (st.dashT > 0) st.dashT = Math.max(0, st.dashT - dt);
      if (!dx && !dy) return;
      var mag = Math.hypot(dx, dy);
      dx /= mag; dy /= mag;
      st.fx = dx; st.fy = dy;
      st.walkT += dt * 13;
      var slowed = false;
      for (var s = 0; s < spills.length; s++) {
        if (Math.hypot(st.x - spills[s].x, st.y - spills[s].y) < 34) { slowed = true; break; }
      }
      var baseSpd = perks.speed_boot ? 270 : 225;
      var spd = st.dashT > 0 ? 445 : (slowed ? 120 : baseSpd);
      st.x = Math.max(TILE + 18, Math.min(W - TILE - 18, st.x + dx * spd * dt));
      st.y = Math.max(TOP_Y + TILE + 18, Math.min(H - TILE - 18, st.y + dy * spd * dt));
    }

    function drinkMatches(cup, cust) {
      if (!cup || !cust || !cup.ready || !cup.sealed) return false;
      if (cup.size !== cust.size || cup.base !== cust.base || !!cup.lessSugar !== !!cust.lessSugar) return false;
      return cup.tops.slice().sort().join(',') === cust.tops.slice().sort().join(',');
    }

    function getTargetStation(st) {
      if (!st) return null;
      for (var sp = 0; sp < spills.length; sp++) {
        if (Math.hypot(st.x - spills[sp].x, st.y - spills[sp].y) < 46) return { kind: 'spill', x: spills[sp].x, y: spills[sp].y, label: '[Space] Lau sàn!' };
      }
      var cc = Math.max(1, Math.min(COLS - 2, Math.floor(st.x / TILE)));
      var rr = Math.max(1, Math.min(ROWS - 2, Math.floor((st.y - TOP_Y) / TILE)));
      var nearLeft = cc === 1 && st.x < TILE * 1.72;
      var nearRight = cc === 8 && st.x > (COLS - 1.72) * TILE;
      var faceHoriz = Math.abs(st.fx) >= Math.abs(st.fy);

      function leftStation(row) {
        if (row === 1) return { kind: 'cupM', c: 0, r: 1, label: !st.hold ? '[Space] Lấy Ly M' : '' };
        if (row === 2) return { kind: 'cupL', c: 0, r: 2, label: !st.hold ? '[Space] Lấy Ly L' : '' };
        if (row === 3) return { kind: 'sugar', c: 0, r: 3, label: st.hold && !st.hold.sealed ? ('[Space] Đường: ' + (st.hold.lessSugar ? '50%→100%' : '100%→50%')) : '' };
        if (row === 4) return { kind: 'trash', c: 0, r: 4, label: st.hold ? '[Space] Đổ bỏ' : '' };
        return null;
      }
      function rightStation(row) {
        if (row === 1) return { kind: 'fridge', c: 9, r: 1, label: '[Space] Nhập gấp (+8 · $35)' };
        if (row === 2) {
          var sBroken = machineDur.sealer <= 0;
          return { kind: 'sealer', c: 9, r: 2, label: sBroken ? '[Space] 🔧 Sửa máy ép nắp!' : (sealerSlot ? (!st.hold && sealerSlot.cup.sealed ? '[Space] Lấy ly đã ép!' : '') : (st.hold && st.hold.ready && !st.hold.sealed ? '[Space] 🥫 Ép nắp & Lắc!' : '')) };
        }
        if (row === 3) return { kind: 'top', c: 9, r: 3, top: TOPS[3], label: st.hold && !st.hold.sealed && st.hold.tops.indexOf('jelly') === -1 ? '[Space] +Thạch Đào' : '' };
        if (row === 4) return { kind: 'spare', c: 9, r: 4, label: st.hold && !spareCounter ? '[Space] Đặt ly tạm' : (!st.hold && spareCounter ? '[Space] Lấy ly' : '') };
        return null;
      }
      function topSeat() {
        var bestSeat = -1, bestD = 999;
        for (var i = 0; i < 4; i++) {
          var d = Math.abs(st.x - (SEATS[i] + 0.5) * TILE);
          if (d < TILE * 0.85 && d < bestD) { bestD = d; bestSeat = i; }
        }
        if (bestSeat >= 0) return { kind: 'seat', c: SEATS[bestSeat], r: 0, seat: bestSeat, label: customers[bestSeat] && st.hold ? (st.hold.sealed ? '[Space] Giao ly!' : '🥫 Cần đóng nắp!') : '' };
        return null;
      }
      function bottomStation(col) {
        for (var b = 0; b < BASES.length; b++) {
          if (col === BASES[b].c) {
            var bid = BASES[b].id;
            var broken = machineDur[bid] <= 0;
            var ms = machines[bid];
            return { kind: 'base', c: BASES[b].c, r: 5, base: BASES[b], label: broken ? ('[Space] 🔧 Sửa ' + BASES[b].name) : (ms ? (!st.hold ? '[Space] Lấy ' + BASES[b].name : '') : (st.hold && !st.hold.base ? '[Space] Rót ' + BASES[b].name : '')) };
          }
        }
        for (var t = 0; t < 3; t++) {
          if (col === TOPS[t].c) return { kind: 'top', c: TOPS[t].c, r: 5, top: TOPS[t], label: st.hold && !st.hold.sealed && st.hold.tops.indexOf(TOPS[t].id) === -1 ? '[Space] +' + TOPS[t].name : '' };
        }
        return null;
      }

      // 1. Explicit horizontal facing toward left or right wall ALWAYS wins (fixes corner collisions at (1,1) and (1,4)!)
      if (nearLeft && st.fx < -0.2 && faceHoriz) return leftStation(rr);
      if (nearRight && st.fx > 0.2 && faceHoriz) return rightStation(rr);
      // 2. Explicit vertical facing toward top service bells or bottom drink machines
      if (rr === 1 && st.fy < -0.2) { var ts1 = topSeat(); if (ts1) return ts1; }
      if (rr === 4 && st.fy > 0.2) { var bs1 = bottomStation(cc); if (bs1) return bs1; }
      // 3. Fallback when standing right against a wall regardless of facing direction
      if (nearLeft && st.x < TILE + 30) return leftStation(rr);
      if (nearRight && st.x > (COLS - 1) * TILE - 30) return rightStation(rr);
      if (rr === 1) { var ts2 = topSeat(); if (ts2) return ts2; }
      if (rr === 4) { var bs2 = bottomStation(cc); if (bs2) return bs2; }
      if (nearLeft) return leftStation(rr);
      if (nearRight) return rightStation(rr);
      return null;
    }

    function repairMachine(id, x, y) {
      machineRepairProg[id] = (machineRepairProg[id] || 0) + (perks.tough_mach ? 0.55 : 0.36);
      DuoArena.SFX.chop();
      spawnFcPart(x, y, '#fde047', 6);
      if (machineRepairProg[id] >= 1) {
        machineDur[id] = 100;
        machineRepairProg[id] = 0;
        DuoArena.SFX.gem();
        addFloat(x, y - 16, '🔧 Đã sửa xong!', '#34d399');
      }
    }

    function doAction(st) {
      if (finished || inDaySummary || !st) return;
      for (var sp = spills.length - 1; sp >= 0; sp--) {
        if (Math.hypot(st.x - spills[sp].x, st.y - spills[sp].y) < 46) {
          spawnFcPart(spills[sp].x, spills[sp].y, '#bae6fd', 10);
          spills.splice(sp, 1);
          DuoArena.SFX.flip();
          addFloat(st.x, st.y - 22, '🧹 Lau sạch bóng!', '#38bdf8');
          return;
        }
      }
      var tgt = getTargetStation(st);
      if (!tgt) return;

      if (tgt.kind === 'seat') {
        var cust = customers[tgt.seat];
        if (cust && st.hold) {
          if (drinkMatches(st.hold, cust)) {
            var plan = curDayPlan();
            var tipMult = (0.25 * (combo - 1)) * plan.tipMult * (perks.vip_charm ? 1.35 : 1);
            var tip = Math.round(cust.pay * tipMult);
            var tot = cust.pay + tip;
            dayRevenue += cust.pay; dayTips += tip; cash += tot; totalCareerRev += tot;
            dayServed++; combo = Math.min(4, combo + 1);
            customers[tgt.seat] = null; st.hold = null;
            if (combo >= 2 && DuoArena.SFX.combo) DuoArena.SFX.combo(combo); else DuoArena.SFX.gold();
            spawnFcPart((SEATS[tgt.seat] + 0.5) * TILE, TOP_Y + 12, cust.vip ? '#fde047' : '#f472b6', 14);
            addFloat(st.x, st.y - 28, (cust.vip ? '👑 VIP ' : '🧋 ') + '+$' + tot + '!', '#34d399');
            scoreEl.textContent = '$' + (dayRevenue + dayTips);
          } else {
            var planE = curDayPlan();
            dayErrors++; combo = 1;
            dayPenalties += planE.errPen;
            cash = Math.max(0, cash - planE.errPen);
            DuoArena.SFX.die();
            var why = !st.hold.sealed ? '🥫 Chưa đóng nắp!' : (st.hold.size !== cust.size ? ('Sai size (Cần ' + cust.size + ')!') : (!!st.hold.lessSugar !== !!cust.lessSugar ? 'Sai mức đường!' : '❌ Sai công thức ly!'));
            addFloat(st.x, st.y - 24, why + ' (-$' + planE.errPen + ')', '#ef4444');
          }
        }
        return;
      }

      if (tgt.kind === 'cupM' || tgt.kind === 'cupL') {
        if (!st.hold) {
          if (stock.cups <= 0) { DuoArena.SFX.warning(); addFloat(st.x, st.y - 22, '⚠️ Hết Ly! Ra Tủ lạnh 🧊 nhập gấp!', '#ef4444'); return; }
          stock.cups--; syncStockHUD();
          var sz = tgt.kind === 'cupL' ? 'L' : 'M';
          st.hold = { size: sz, base: null, lessSugar: false, ready: false, sealed: false, tops: [] };
          DuoArena.SFX.click();
          addFloat(st.x, st.y - 22, '🥤 Ly Size ' + sz, '#e2e8f0');
        }
        return;
      }

      if (tgt.kind === 'sugar') {
        if (st.hold && !st.hold.sealed) {
          st.hold.lessSugar = !st.hold.lessSugar;
          DuoArena.SFX.click();
          addFloat(st.x, st.y - 22, st.hold.lessSugar ? '🍬 50% Ít đường' : '🍬 100% Đủ đường', '#fde047');
        }
        return;
      }

      if (tgt.kind === 'trash' && st.hold) {
        st.hold = null; DuoArena.SFX.miss(); addFloat(st.x, st.y - 22, '🗑️ Đổ bỏ', '#94a3b8'); return;
      }

      if (tgt.kind === 'fridge') {
        var costEmerg = perks.bulk_deal ? 25 : 35;
        stock.cups += 8; stock.base += 8; stock.top += 10;
        cash = Math.max(0, cash - costEmerg);
        dayCost += costEmerg;
        syncStockHUD();
        if (DuoArena.SFX.buy) DuoArena.SFX.buy(); else DuoArena.SFX.gem();
        addFloat(9 * TILE - 36, TOP_Y + 1.5 * TILE, '📦 Nhập gấp +8 kho (-$' + costEmerg + ')', '#38bdf8');
        return;
      }

      if (tgt.kind === 'sealer') {
        if (machineDur.sealer <= 0) { repairMachine('sealer', 9.5 * TILE, TOP_Y + 2.5 * TILE); return; }
        if (!sealerSlot && st.hold && st.hold.ready && !st.hold.sealed) {
          sealerSlot = { cup: st.hold, prog: 0 };
          st.hold = null;
          if (DuoArena.SFX.shake) DuoArena.SFX.shake(); else DuoArena.SFX.sizzle();
        } else if (sealerSlot && !st.hold && sealerSlot.cup.sealed) {
          st.hold = sealerSlot.cup;
          sealerSlot = null;
          DuoArena.SFX.gem();
        }
        return;
      }

      if (tgt.kind === 'spare') {
        if (st.hold && !spareCounter) { spareCounter = st.hold; st.hold = null; DuoArena.SFX.move(); }
        else if (!st.hold && spareCounter) { st.hold = spareCounter; spareCounter = null; DuoArena.SFX.click(); }
        return;
      }

      if (tgt.kind === 'base') {
        var bm = tgt.base;
        if (machineDur[bm.id] <= 0) { repairMachine(bm.id, (bm.c + 0.5) * TILE, TOP_Y + 5.3 * TILE); return; }
        var mSlot = machines[bm.id];
        if (!mSlot && st.hold && !st.hold.base) {
          if (stock.base <= 0) { DuoArena.SFX.warning(); addFloat(st.x, st.y - 22, '⚠️ Hết Trà! Ra Tủ lạnh 🧊!', '#ef4444'); return; }
          stock.base--; syncStockHUD();
          st.hold.base = bm.id;
          machines[bm.id] = { cup: st.hold, prog: 0, spill: 0 };
          st.hold = null;
          if (DuoArena.SFX.pour) DuoArena.SFX.pour(); else DuoArena.SFX.sizzle();
        } else if (mSlot && !st.hold) {
          st.hold = mSlot.cup;
          delete machines[bm.id];
          DuoArena.SFX.gem();
        }
        return;
      }

      if (tgt.kind === 'top') {
        var tp = tgt.top;
        if (st.hold && !st.hold.sealed && st.hold.tops.indexOf(tp.id) === -1) {
          if (stock.top <= 0) { DuoArena.SFX.warning(); addFloat(st.x, st.y - 22, '⚠️ Hết Topping! Ra Tủ lạnh 🧊!', '#ef4444'); return; }
          stock.top--; syncStockHUD();
          st.hold.tops.push(tp.id);
          DuoArena.SFX.click();
          addFloat(st.x, st.y - 22, tp.icon + ' +' + tp.name, '#fde047');
        }
      }
    }

    function updateBot(bot, dt) {
      if (!bot || !bot.isBot) return;
      bot.aiCd -= dt;
      function goXY(tx, ty, fx, fy) {
        var d = Math.hypot(tx - bot.x, ty - bot.y);
        if (d > 18) moveStaff(bot, tx - bot.x, ty - bot.y, dt);
        else { bot.fx = fx; bot.fy = fy; if (bot.aiCd <= 0) { doAction(bot); bot.aiCd = 0.25; } }
      }

      // Priority 1: Emergency restock or repair broken machine or mop spill (especially AI #3!)
      if (!bot.hold && (stock.cups <= 1 || stock.base <= 1 || stock.top <= 1)) {
        goXY(8.5 * TILE, TOP_Y + 1.5 * TILE, 1, 0); return;
      }
      if (!bot.hold) {
        if (machineDur.sealer <= 0) { goXY(8.5 * TILE, TOP_Y + 2.5 * TILE, 1, 0); return; }
        for (var bi = 0; bi < BASES.length; bi++) {
          if (machineDur[BASES[bi].id] <= 0) { goXY((BASES[bi].c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1); return; }
        }
        if (spills.length > 0 && (bot.aiRole >= 2 || spills.length >= 2)) {
          goXY(spills[0].x, spills[0].y, 0, 1); return;
        }
      }

      // Priority 2: Take sealed cup from sealer OR ready cup from base machine
      if (!bot.hold && sealerSlot && sealerSlot.cup.sealed) {
        goXY(8.5 * TILE, TOP_Y + 2.5 * TILE, 1, 0); return;
      }
      for (var bid in machines) {
        if (machines[bid].cup.ready && !bot.hold) {
          var bm = BASES.find(function (x) { return x.id === bid; });
          goXY((bm.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1); return;
        }
      }

      // Pick a customer matching bot's role index to avoid crowding
      var activeSeats = [];
      for (var i = 0; i < 4; i++) if (customers[i]) activeSeats.push(i);
      if (activeSeats.length === 0) return;
      activeSeats.sort(function (a, b) { return customers[a].t - customers[b].t; });
      var targetSeat = activeSeats[bot.aiRole % activeSeats.length];
      var cust = customers[targetSeat];

      if (!bot.hold) {
        goXY(1.3 * TILE, TOP_Y + (cust.size === 'L' ? 2.5 : 1.5) * TILE, -1, 0);
      } else if (!bot.hold.base) {
        var bm2 = BASES.find(function (x) { return x.id === cust.base; });
        if (bm2 && !machines[bm2.id]) goXY((bm2.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1);
      } else if (bot.hold.ready && !bot.hold.sealed) {
        if (!!bot.hold.lessSugar !== !!cust.lessSugar) {
          goXY(1.3 * TILE, TOP_Y + 3.5 * TILE, -1, 0); return;
        }
        for (var k = 0; k < cust.tops.length; k++) {
          var tid = cust.tops[k];
          if (bot.hold.tops.indexOf(tid) === -1) {
            var tp = TOPS.find(function (x) { return x.id === tid; });
            if (tp.c === 9) goXY(8.5 * TILE, TOP_Y + 3.5 * TILE, 1, 0);
            else goXY((tp.c + 0.5) * TILE, TOP_Y + 4.5 * TILE, 0, 1);
            return;
          }
        }
        if (!sealerSlot) goXY(8.5 * TILE, TOP_Y + 2.5 * TILE, 1, 0);
      } else if (bot.hold.sealed) {
        // Deliver to any matching customer!
        for (var s = 0; s < 4; s++) {
          if (customers[s] && drinkMatches(bot.hold, customers[s])) {
            goXY((SEATS[s] + 0.5) * TILE, TOP_Y + 1.4 * TILE, 0, -1); return;
          }
        }
        goXY(1.3 * TILE, TOP_Y + 4.5 * TILE, -1, 0); // trash mismatched cup
      }
    }

    function rollRogueliteCards() {
      var avail = ROGUE_PERKS.filter(function (p) { return !perks[p.id]; });
      for (var i = avail.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = avail[i]; avail[i] = avail[j]; avail[j] = t;
      }
      rogueChoices = avail.slice(0, 3);
    }

    function renderDayManagementOverlay(failedReason) {
      var plan = curDayPlan();
      var gross = dayRevenue + dayTips;
      var netProfit = gross - dayCost - dayPenalties;
      var passed = !failedReason && gross >= plan.goal;
      var stars = passed ? (gross >= plan.goal * 1.45 && dayErrors === 0 ? 3 : (gross >= plan.goal * 1.18 ? 2 : 1)) : 0;
      var disc = perks.bulk_deal ? 0.7 : 1;
      var pCup = Math.round(20 * disc), pBase = Math.round(25 * disc), pTop = Math.round(20 * disc), pFix = Math.round(30 * disc);

      var html = '<div class="overlay-panel" style="max-width:740px;max-height:86vh;overflow-y:auto;text-align:left">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">' +
          '<h3 style="margin:0">' + (passed ? ('📊 TỔNG KẾT NGÀY ' + dayNum + ' — ĐẠT MỤC TIÊU!') : ('😫 KẾT THÚC NGÀY ' + dayNum)) + '</h3>' +
          (DuoArena.UI ? DuoArena.UI.starsHTML(stars, 3) : '') +
        '</div>' +
        '<p style="margin:0 0 10px">' + (failedReason || (passed ? ('Tuyệt vời! Doanh thu $' + gross + ' vượt mục tiêu $' + plan.goal + '.') : ('Chưa đạt mục tiêu ngày $' + plan.goal + ' (Đạt $' + gross + ').'))) + '</p>' +
        '<div class="result-stats-grid" style="margin:0 0 12px">' +
          '<div class="result-stat"><span>Doanh thu + Tip</span><strong style="color:#4ade80">+$' + gross + '</strong></div>' +
          '<div class="result-stat"><span>Nhập hàng / Phạt</span><strong style="color:#fb7185">-$' + (dayCost + dayPenalties) + '</strong></div>' +
          '<div class="result-stat"><span>Lợi nhuận ròng</span><strong style="color:' + (netProfit >= 0 ? '#fde047' : '#f87171') + '">' + (netProfit >= 0 ? '+' : '') + '$' + netProfit + '</strong></div>' +
          '<div class="result-stat"><span>Vốn hiện có</span><strong style="color:#38bdf8">$' + cash + '</strong></div>' +
        '</div>';

      if (passed && !isGuest) {
        // Inventory restock bar
        html += '<div style="background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);border-radius:12px;padding:10px;margin-bottom:12px">' +
          '<div style="font-size:12px;font-weight:800;color:#7dd3fc;margin-bottom:8px">📦 NHẬP KHO &amp; BẢO TRÌ CHO NGÀY ' + (dayNum + 1) + ' (Ly: ' + stock.cups + ' · Trà: ' + stock.base + ' · Topping: ' + stock.top + ')</div>' +
          '<div style="display:flex;gap:7px;flex-wrap:wrap">' +
            '<button type="button" class="btn-sm' + (cash >= pCup ? ' btn-go' : '') + '" data-fcbuy="cup"' + (cash >= pCup ? '' : ' disabled') + '>🥤 +12 Ly ($' + pCup + ')</button>' +
            '<button type="button" class="btn-sm' + (cash >= pBase ? ' btn-go' : '') + '" data-fcbuy="base"' + (cash >= pBase ? '' : ' disabled') + '>🧋 +12 Trà/Nền ($' + pBase + ')</button>' +
            '<button type="button" class="btn-sm' + (cash >= pTop ? ' btn-go' : '') + '" data-fcbuy="top"' + (cash >= pTop ? '' : ' disabled') + '>⚫ +16 Topping ($' + pTop + ')</button>' +
            '<button type="button" class="btn-sm' + (cash >= pFix ? ' active' : '') + '" data-fcbuy="fix"' + (cash >= pFix ? '' : ' disabled') + '>🔧 Bảo trì mọi máy 100% ($' + pFix + ')</button>' +
          '</div></div>';

        // Roguelite 1-of-3 card picker!
        if (rogueChoices.length > 0 && !roguePicked) {
          html += '<div style="font-size:12.5px;font-weight:800;color:#fde047;margin-bottom:7px">✨ CHỌN 1 THẺ NÂNG CẤP ROGUELITE MIỄN PHÍ:</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:8px;margin-bottom:14px">';
          rogueChoices.forEach(function (pk) {
            html += '<button type="button" class="fw-lv-btn" data-fcpk="' + pk.id + '" style="text-align:left;align-items:flex-start;padding:10px;border-color:rgba(250,204,21,0.55)">' +
              '<strong style="color:#fde047">' + pk.icon + ' ' + pk.name + '</strong>' +
              '<span style="font-size:11.5px;color:#cbd5e1">' + pk.desc + '</span></button>';
          });
          html += '</div>';
        } else if (roguePicked) {
          html += '<div style="font-size:12.5px;color:#34d399;font-weight:800;margin-bottom:12px">✅ Đã trang bị thẻ nâng cấp mới! Sẵn sàng mở quán Ngày ' + (dayNum + 1) + '.</div>';
        }
      }

      html += '<div class="overlay-actions">' +
        (passed
          ? (isGuest ? '<span style="color:#7dd3fc;font-size:13px">Chờ chủ phòng mở Ngày ' + (dayNum + 1) + '...</span>'
                     : '<button type="button" class="btn-primary" id="fc-next-day">🌅 Mở Quán Ngày ' + (dayNum + 1) + ' ▶</button>')
          : '<button type="button" class="btn-primary" id="fc-retry-day">🔄 Mở lại từ Ngày 1</button>') +
        '</div></div>';

      overlay.innerHTML = html;
      overlay.classList.remove('hidden');

      overlay.querySelectorAll('[data-fcbuy]').forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.fcbuy;
          if (k === 'cup' && cash >= pCup) { cash -= pCup; stock.cups += 12; }
          else if (k === 'base' && cash >= pBase) { cash -= pBase; stock.base += 12; }
          else if (k === 'top' && cash >= pTop) { cash -= pTop; stock.top += 16; }
          else if (k === 'fix' && cash >= pFix) {
            cash -= pFix;
            for (var mk in machineDur) machineDur[mk] = 100;
          } else return;
          if (DuoArena.SFX.buy) DuoArena.SFX.buy(); else DuoArena.SFX.gem();
          syncStockHUD();
          renderDayManagementOverlay(null);
        };
      });
      overlay.querySelectorAll('[data-fcpk]').forEach(function (b) {
        b.onclick = function () {
          perks[b.dataset.fcpk] = true;
          roguePicked = true;
          DuoArena.SFX.starEarn(2);
          renderDayManagementOverlay(null);
        };
      });
      var nx = overlay.querySelector('#fc-next-day');
      if (nx) nx.onclick = function () {
        if (isHost) DuoArena.Net.send({ type: 'fc_next_day', d: dayNum + 1, st: stock, pk: perks, force: 1 });
        startDay(dayNum + 1);
      };
      var rt = overlay.querySelector('#fc-retry-day');
      if (rt) rt.onclick = function () { restart(true); };
    }

    function finishDay(overloaded) {
      inDaySummary = true;
      var plan = curDayPlan();
      var gross = dayRevenue + dayTips;
      var passed = !overloaded && gross >= plan.goal;
      var stars = passed ? (gross >= plan.goal * 1.45 && dayErrors === 0 ? 3 : (gross >= plan.goal * 1.18 ? 2 : 1)) : 0;
      if (DuoArena.Progress) {
        if (passed) {
          DuoArena.Progress.saveStage('feedcups', dayNum - 1, { cleared: true, stars: stars, bestScore: gross });
          if (dayNum >= 5) DuoArena.Progress.awardAchievement('feedcups', 'fc_day5', 'Ông Chủ Chuỗi Trà Sữa (5 Ngày)');
        }
        DuoArena.Progress.recordMatch('feedcups', { won: passed, lost: !passed, score: totalCareerRev });
      }
      if (passed) {
        DuoArena.SFX.win();
        rollRogueliteCards();
      } else {
        finished = true;
        DuoArena.SFX.die();
      }
      if (isHost) {
        DuoArena.Net.send({
          type: 'fc_st', d: dayNum, sc: dayRevenue + dayTips, csh: cash, st: stress, tm: Math.round(Math.max(0, timeLeft)), fn: 1, force: 1,
          ps: staff.map(function (st) { return [Math.round(st.x), Math.round(st.y), st.hold, Math.round(st.fx * 100), Math.round(st.fy * 100)]; }),
          stk: stock, dur: machineDur, sl: sealerSlot, spC: spareCounter, pk: perks, dc: dayCost, dp: dayPenalties, de: dayErrors, tcr: totalCareerRev, cu: customers, mc: machines, sp: spills
        });
      }
      renderDayManagementOverlay(overloaded ? 'Quán quá tải (Áp lực 5/5) — khách hàng bỏ đi hết!' : null);
    }

    function step(dt) {
      animT += dt;
      for (var p = particles.length - 1; p >= 0; p--) {
        particles[p].x += particles[p].vx * dt; particles[p].y += particles[p].vy * dt; particles[p].life -= dt;
        if (particles[p].life <= 0) particles.splice(p, 1);
      }
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 28 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
      if (finished || inDaySummary) return;

      if (isGuest) {
        var mySt = staff[mySeat];
        if (!step.sendPose) step.sendPose = DuoArena.createPoseSender('fc_in');
        var gu = (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0;
        var gd = (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0;
        var gl = (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0;
        var gr = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0;
        if (mySt) {
          moveStaff(mySt, gr - gl, gd - gu, dt);
          if (typeof mySt.tx === 'number' && Math.hypot(mySt.tx - mySt.x, mySt.ty - mySt.y) > 190) { mySt.x = mySt.tx; mySt.y = mySt.ty; }
          var fSig = gu + '' + gd + '' + gl + '' + gr;
          step.sendPose({ u: gu, d: gd, l: gl, r: gr, x: Math.round(mySt.x), y: Math.round(mySt.y), fx: Math.round(mySt.fx * 100), fy: Math.round(mySt.fy * 100) }, fSig, mySt.x, mySt.y);
        }
        for (var fci = 0; fci < staff.length; fci++) {
          if (fci === mySeat) continue;
          var fcOth = staff[fci];
          if (fcOth && typeof fcOth.tx === 'number') {
            var ox = fcOth.x, oy = fcOth.y;
            fcOth.x = DuoArena.smooth(fcOth.x, fcOth.tx, dt, 24);
            fcOth.y = DuoArena.smooth(fcOth.y, fcOth.ty, dt, 24);
            if (Math.hypot(fcOth.x - ox, fcOth.y - oy) > 0.4) fcOth.walkT += dt * 13;
          }
        }
        return;
      }

      timeLeft -= dt;
      var sec = Math.ceil(Math.max(0, timeLeft));
      if (sec !== lastSec) { lastSec = sec; timeEl.textContent = sec + 's'; if (sec > 0 && sec <= 5) DuoArena.SFX.tick(); }
      if (timeLeft <= 0) { finishDay(false); return; }

      var plan = curDayPlan();
      custTimer -= dt;
      if (custTimer <= 0) { custTimer = Math.max(3.6, plan.spawnBase - dayServed * 0.14); spawnCustomer(); }

      // Auto-mop perk dries spills cleanly
      if (perks.auto_mop) {
        for (var spI = spills.length - 1; spI >= 0; spI--) {
          spills[spI].t = (spills[spI].t || 0) + dt;
          if (spills[spI].t >= 3.0) spills.splice(spI, 1);
        }
      }

      for (var i = 0; i < 4; i++) {
        var c = customers[i];
        if (!c) continue;
        c.t -= dt;
        if (c.t <= 0) {
          customers[i] = null;
          stress++; dayErrors++; combo = 1;
          stressEl.textContent = stress + '/' + maxStress;
          DuoArena.SFX.die();
          addFloat((SEATS[i] + 0.5) * TILE, TOP_Y + 26, '😡 Khách bỏ đi!', '#ef4444');
          if (stress >= maxStress) { finishDay(true); return; }
        }
      }

      // Base dispensing machines + Durability wear!
      var brewSpeed = perks.fast_brew ? 1.4 : 1.0;
      var wearMult = perks.tough_mach ? 0.45 : 1.0;
      for (var bid in machines) {
        var m = machines[bid];
        if (!m.cup.ready) {
          m.prog += (dt / 2.1) * brewSpeed;
          if (m.prog >= 1) {
            m.prog = 1; m.cup.ready = true;
            machineDur[bid] = Math.max(0, (machineDur[bid] || 100) - 16 * wearMult);
            if (machineDur[bid] <= 0) {
              if (DuoArena.SFX.machineBreak) DuoArena.SFX.machineBreak();
              var bmErr = BASES.find(function (x) { return x.id === bid; });
              if (bmErr) addFloat((bmErr.c + 0.5) * TILE, TOP_Y + 4.6 * TILE, '⚡ MÁY HỎNG! Sửa 🔧!', '#ef4444');
            } else {
              DuoArena.SFX.gem();
            }
          }
        } else {
          m.spill += dt / 9.5;
          if (m.spill >= 1) {
            m.spill = 0;
            var bm = BASES.find(function (x) { return x.id === bid; });
            if (spills.length < 4) spills.push({ x: (bm.c + 0.5) * TILE, y: TOP_Y + 4.2 * TILE, t: 0 });
            DuoArena.SFX.hit();
            spawnFcPart((bm.c + 0.5) * TILE, TOP_Y + 4.3 * TILE, '#38bdf8', 7);
            addFloat((bm.c + 0.5) * TILE, TOP_Y + 4.4 * TILE, '💦 Tràn ly!', '#38bdf8');
          }
        }
      }

      // Sealer & Shaker Machine
      if (sealerSlot && !sealerSlot.cup.sealed) {
        sealerSlot.prog += dt / (perks.fast_seal ? 0.35 : 0.95);
        if (sealerSlot.prog >= 1) {
          sealerSlot.prog = 1; sealerSlot.cup.sealed = true;
          machineDur.sealer = Math.max(0, machineDur.sealer - 11 * wearMult);
          if (machineDur.sealer <= 0 && DuoArena.SFX.machineBreak) {
            DuoArena.SFX.machineBreak();
            addFloat(8.8 * TILE, TOP_Y + 2.2 * TILE, '⚡ MÁY ÉP NẮP HỎNG!', '#ef4444');
          } else if (DuoArena.SFX.lidSnap) {
            DuoArena.SFX.lidSnap();
          } else {
            DuoArena.SFX.gem();
          }
        }
      }

      // Move 2..4 staff members
      if (staff[0]) {
        var dx1 = (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight']) ? 1 : 0) - (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft']) ? 1 : 0);
        var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
        moveStaff(staff[0], dx1, dy1, dt);
      }
      if (isHost) {
        for (var gsi = 1; gsi < staff.length; gsi++) {
          var gst = staff[gsi], gk = guestKeysMap[gsi];
          if (!gst || !gk || performance.now()-gk.at>600) continue;
          moveStaff(gst, (gk.r || 0) - (gk.l || 0), (gk.d || 0) - (gk.u || 0), dt);
          if (typeof gk.x === 'number') {
            DuoArena.applyClientPos(gst, Math.max(TILE + 18, Math.min(W - TILE - 18, gk.x)), Math.max(TOP_Y + TILE + 18, Math.min(H - TILE - 18, gk.y)), dt, 160);
            if (typeof gk.fx === 'number') { gst.fx = gk.fx / 100; gst.fy = gk.fy / 100; }
          }
        }
      } else {
        if (staff[1]) {
          if (mode === 'local') moveStaff(staff[1], (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0), (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0), dt);
          else if (staff[1].isBot) updateBot(staff[1], dt);
        }
        if (staff[2]) {
          if (staff[2].isBot) updateBot(staff[2], dt);
          else moveStaff(staff[2], (keys['KeyL'] ? 1 : 0) - (keys['KeyJ'] ? 1 : 0), (keys['KeyK'] ? 1 : 0) - (keys['KeyI'] ? 1 : 0), dt);
        }
        if (staff[3]) {
          if (staff[3].isBot) updateBot(staff[3], dt);
          else moveStaff(staff[3], (keys['Numpad6'] ? 1 : 0) - (keys['Numpad4'] ? 1 : 0), (keys['Numpad5'] || keys['Numpad2'] ? 1 : 0) - (keys['Numpad8'] ? 1 : 0), dt);
        }
      }

      if (isHost) {
        if (!step.fcDelta) step.fcDelta = DuoArena.createDeltaTracker(24);
        netAccum += dt;
        if (netAccum >= (DuoArena.Net.isP2P() ? 0.032 : 0.05)) {
          netAccum = 0;
          var hb = step.fcDelta.tick();
          var pkt = {
            type: 'fc_st', d: dayNum, sc: dayRevenue + dayTips, csh: cash, st: stress, tm: Math.round(timeLeft), fn: inDaySummary ? 1 : 0,
            ps: staff.map(function (st) { return [Math.round(st.x), Math.round(st.y), st.hold, Math.round(st.fx * 100), Math.round(st.fy * 100)]; }),
            stk: stock, dur: machineDur, sl: sealerSlot, spC: spareCounter, pk: perks, dc: dayCost, dp: dayPenalties, de: dayErrors, tcr: totalCareerRev
          };
          var cuSlim = customers.map(function (c) { return c ? [c.size, c.base, c.lessSugar ? 1 : 0, c.tops.join(','), Math.round(c.t), c.vip ? 1 : 0] : null; });
          if (hb || step.fcDelta.changed('cu', cuSlim)) pkt.cu = customers;
          if (hb || step.fcDelta.changed('mc', machines)) pkt.mc = machines;
          if (hb || step.fcDelta.changed('sp', spills)) pkt.sp = spills;
          DuoArena.Net.send(pkt);
        }
      }
    }

    function drawCup(x, y, cup, scale, fillPct) {
      if (!cup) return;
      var sc = (scale || 1) * (cup.size === 'L' ? 1.15 : 0.94);
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      var baseObj = BASES.find(function (b) { return b.id === cup.base; });
      if (cup.sealed) {
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(2, -13); ctx.lineTo(7, -23); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.beginPath(); ctx.moveTo(-12, -13); ctx.lineTo(12, -13); ctx.lineTo(9, 14); ctx.lineTo(-9, 14); ctx.closePath(); ctx.fill();
      if (baseObj) {
        var fp = typeof fillPct === 'number' ? Math.max(0.12, Math.min(1, fillPct)) : 1;
        var topY = 14 - 26 * fp, topW = 9 + 3 * fp;
        ctx.fillStyle = baseObj.col;
        ctx.beginPath(); ctx.moveTo(-topW, topY); ctx.lineTo(topW, topY); ctx.lineTo(9, 14); ctx.lineTo(-9, 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = baseObj.light;
        ctx.beginPath(); ctx.ellipse(0, topY, topW, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (cup.tops.indexOf('boba') !== -1) {
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(-4.5, 9.5, 2.5, 0, Math.PI * 2); ctx.arc(0.5, 10.5, 2.5, 0, Math.PI * 2); ctx.arc(5, 9, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      if (cup.tops.indexOf('jelly') !== -1) {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-5, 4, 4, 4); ctx.fillRect(1, 5, 4, 4);
      }
      if (cup.tops.indexOf('ice') !== -1) {
        ctx.fillStyle = 'rgba(224,242,254,0.88)';
        ctx.fillRect(-6.5, -4, 5.5, 5.5); ctx.fillRect(2, -2, 5.5, 5.5);
      }
      if (cup.tops.indexOf('cream') !== -1) {
        ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, -10.5, 11.5, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = cup.sealed ? '#facc15' : '#ffffff'; ctx.lineWidth = cup.sealed ? 2.4 : 2;
      ctx.beginPath(); ctx.moveTo(-12, -13); ctx.lineTo(12, -13); ctx.lineTo(9, 14); ctx.lineTo(-9, 14); ctx.closePath(); ctx.stroke();
      if (cup.sealed) {
        ctx.fillStyle = '#facc15'; ctx.fillRect(-13, -15, 26, 3.5);
      }
      if (cup.lessSugar) {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(-10, -1, 20, 9, 3); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.font = '800 7px JetBrains Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('50%', 0, 3.5);
      }
      ctx.restore();
    }

    function drawAnimalCustomer(sx, cy, cust) {
      var ani = ANIMALS[(cust.animal || 0) % ANIMALS.length];
      DuoArena.Sprites.drawAnimalCustomer(ctx, {
        x: sx, y: cy, ear: ani.ear, col: ani.col,
        pct: Math.max(0, cust.t / cust.maxT), vip: !!cust.vip, animT: animT
      });
    }

    function draw() {
      ctx.drawImage(shopCache, 0, 0, W, H);

      // Customers & crisp Order Bubbles (Zero text overflow + cached emoji sprites for 60fps!)
      for (var i = 0; i < 4; i++) {
        var sx = (SEATS[i] + 0.5) * TILE;
        var cust = customers[i];
        if (!cust) continue;
        drawAnimalCustomer(sx - 40, 68, cust);
        var pct = Math.max(0, cust.t / cust.maxT);
        var bObj = BASES.find(function (b) { return b.id === cust.base; });
        var bubX = sx - 20, bubW = 110;
        ctx.fillStyle = pct < 0.25 ? '#fef2f2' : '#ffffff';
        ctx.beginPath(); ctx.roundRect(bubX, 20, bubW, 72, 12); ctx.fill();
        ctx.strokeStyle = cust.vip ? '#f59e0b' : (pct > 0.3 ? '#ec4899' : '#ef4444');
        ctx.lineWidth = cust.vip ? 3 : 2; ctx.stroke();
        drawCup(bubX + 20, 52, { size: cust.size, base: cust.base, lessSugar: cust.lessSugar, ready: true, sealed: true, tops: cust.tops }, 0.72, 1);
        ctx.fillStyle = '#0f172a'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText((cust.vip ? '★$' : '$') + cust.pay + ' · ' + cust.size, bubX + 38, 32, 66);
        var icoX = bubX + 44;
        if (bObj) { DuoArena.drawEmoji(ctx, bObj.icon, icoX, 49, 13); icoX += 15; }
        for (var ti = 0; ti < cust.tops.length; ti++) {
          var tObj = TOPS.find(function (z) { return z.id === cust.tops[ti]; });
          if (tObj) { DuoArena.drawEmoji(ctx, tObj.icon, icoX, 49, 13); icoX += 15; }
        }
        DuoArena.drawEmoji(ctx, '🥫', icoX, 49, 13);
        DuoArena.drawEmoji(ctx, '🍬', bubX + 43, 64, 11);
        ctx.fillStyle = cust.lessSugar ? '#b45309' : '#475569'; ctx.font = '800 9.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(cust.lessSugar ? '50% đường' : '100% đường', bubX + 51, 64, 54);
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(bubX + 8, 79, bubW - 16, 6, 3); ctx.fill();
        ctx.fillStyle = pct > 0.45 ? '#22c55e' : (pct > 0.22 ? '#f59e0b' : '#ef4444');
        ctx.beginPath(); ctx.roundRect(bubX + 8, 79, Math.max(4, (bubW - 16) * pct), 6, 3); ctx.fill();
      }

      // Service Bells (using cached emoji sprite)
      for (var s = 0; s < 4; s++) {
        ctx.fillStyle = customers[s] ? '#ec4899' : '#9d174d';
        ctx.beginPath(); ctx.roundRect(SEATS[s] * TILE + 5, TOP_Y + 5, TILE - 10, TILE - 14, 7); ctx.fill();
        DuoArena.drawEmoji(ctx, '🛎️', (SEATS[s] + 0.5) * TILE, TOP_Y + TILE / 2 - 3, 22);
      }

      // Dynamic Right Wall: Sealer (9,2) & Spare Cup (9,4) (static walls already baked in shopCache!)
      var rx9 = 9 * TILE;
      var sBroken = machineDur.sealer <= 0;
      ctx.fillStyle = sBroken ? '#7f1d1d' : '#1e293b'; ctx.beginPath(); ctx.roundRect(rx9 + 5, TOP_Y + 2 * TILE + 5, TILE - 10, TILE - 14, 7); ctx.fill();
      DuoArena.drawEmoji(ctx, sBroken ? '⚡' : '🥫', rx9 + TILE / 2, TOP_Y + 2.5 * TILE - 9, 21);
      ctx.fillStyle = sBroken ? '#fca5a5' : '#fde047'; ctx.font = '800 9.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(sBroken ? 'HỎNG 🔧' : 'Ép Nắp', rx9 + TILE / 2, TOP_Y + 3 * TILE - 16);
      if (sealerSlot) {
        drawCup(rx9 + TILE / 2, TOP_Y + 2.5 * TILE + 2, sealerSlot.cup, 0.85, 1);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(rx9 + 8, TOP_Y + 2 * TILE + 2, TILE - 16, 6);
        ctx.fillStyle = sealerSlot.cup.sealed ? '#4ade80' : '#facc15';
        ctx.fillRect(rx9 + 8, TOP_Y + 2 * TILE + 2, (TILE - 16) * sealerSlot.prog, 6);
      }
      if (spareCounter) drawCup(rx9 + TILE / 2, TOP_Y + 4.5 * TILE - 2, spareCounter, 0.9, 1);

      // 5 Drink Base Machines (r = 5, c = 1..5) with Durability Bar & cached emoji sprites
      for (var b = 0; b < BASES.length; b++) {
        var bm = BASES[b], bx = bm.c * TILE, by = TOP_Y + bm.r * TILE;
        var dur = machineDur[bm.id] || 0, broken = dur <= 0;
        ctx.fillStyle = broken ? '#7f1d1d' : '#1e293b'; ctx.beginPath(); ctx.roundRect(bx + 5, by + 5, TILE - 10, TILE - 14, 7); ctx.fill();
        ctx.fillStyle = broken ? '#ef4444' : bm.col; ctx.beginPath(); ctx.roundRect(bx + 9, by + 9, TILE - 18, 18, 5); ctx.fill();
        DuoArena.drawEmoji(ctx, broken ? '⚡' : bm.icon, bx + TILE / 2, by + 18, 15);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(bx + 10, by + TILE - 16, TILE - 20, 4);
        ctx.fillStyle = dur > 40 ? '#22c55e' : (dur > 0 ? '#f59e0b' : '#ef4444');
        ctx.fillRect(bx + 10, by + TILE - 16, (TILE - 20) * (dur / 100), 4);
        var ms = machines[bm.id];
        if (ms) {
          if (!ms.cup.ready) {
            ctx.strokeStyle = bm.light; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(bx + TILE / 2, by + 28); ctx.lineTo(bx + TILE / 2, by + TILE / 2 + 4); ctx.stroke();
          }
          drawCup(bx + TILE / 2, by + TILE / 2 + 4, ms.cup, 0.85, ms.prog);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(bx + 8, by + 2, TILE - 16, 6);
          ctx.fillStyle = ms.cup.ready ? (ms.spill > 0.6 && Math.sin(animT * 18) > 0 ? '#ef4444' : '#fde047') : '#38bdf8';
          ctx.fillRect(bx + 8, by + 2, (TILE - 16) * ms.prog, 6);
        }
      }

      var mySt = staff[mode === 'online' ? mySeat : 0] || staff[0];
      var tgt = getTargetStation(mySt);
      if (tgt && typeof tgt.c === 'number') {
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
        ctx.strokeRect(tgt.c * TILE + 4, TOP_Y + tgt.r * TILE + 4, TILE - 8, TILE - 8);
      }

      for (var sp = 0; sp < spills.length; sp++) {
        var rip = (animT * 1.4 + sp * 0.4) % 1;
        ctx.fillStyle = 'rgba(14,165,233,0.48)';
        ctx.beginPath(); ctx.ellipse(spills[sp].x, spills[sp].y, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(186,230,253,' + (0.65 * (1 - rip)).toFixed(2) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(spills[sp].x, spills[sp].y, 12 + rip * 18, 7 + rip * 11, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Draw all 2..4 Articulated Chibi Baristas (Studio Sprite Engine v33)
      staff.forEach(function (st) {
        var moved = Math.abs((st._px || st.x) - st.x) + Math.abs((st._py || st.y) - st.y) > 0.2;
        st._px = st.x; st._py = st.y;
        DuoArena.Sprites.drawBarista(ctx, {
          x: st.x, y: st.y, col: st.col, fx: st.fx, fy: st.fy,
          walkT: st.walkT, moving: moved, dash: st.dashT > 0, holding: !!st.hold,
          tag: st.isBot ? ('AI' + (st.id - 1)) : ('P' + st.id)
        });
        if (st.hold) drawCup(st.x + (st.fx || 0) * 23, st.y + (st.fy || 0) * 18 + 2, st.hold, 1, 1);
      });

      if (tgt && tgt.label) {
        var px = typeof tgt.c === 'number' ? (tgt.c + 0.5) * TILE : tgt.x;
        var py = typeof tgt.r === 'number' ? (TOP_Y + tgt.r * TILE - 10) : (tgt.y - 26);
        px = Math.max(76, Math.min(W - 76, px));
        ctx.fillStyle = 'rgba(15,23,42,0.9)';
        ctx.beginPath(); ctx.roundRect(px - 74, py - 11, 148, 20, 10); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tgt.label, px, py - 1);
      }

      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.col; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 15px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a'; ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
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

    var fcKeyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (destroyed || finished || inDaySummary) return;
        if (isGuest) {
          var gp2 = staff[mySeat];
          if (!gp2) return;
          if (code === 'Space' || code === 'KeyE' || code === 'Enter') DuoArena.Net.send({ type: 'fc_act', x: Math.round(gp2.x), y: Math.round(gp2.y), fx: Math.round(gp2.fx * 100), fy: Math.round(gp2.fy * 100), force: 1 });
          else if (code === 'ShiftLeft' || code === 'ShiftRight') { triggerDash(gp2); DuoArena.Net.send({ type: 'fc_dash', force: 1 }); }
          return;
        }
        if (code === 'Space' || code === 'KeyE') doAction(staff[0]);
        else if (code === 'ShiftLeft') triggerDash(staff[0]);
        else if (mode === 'local' && staff[1] && code === 'Enter') doAction(staff[1]);
        else if (mode === 'local' && staff[1] && code === 'ShiftRight') triggerDash(staff[1]);
        else if (mode !== 'local' && code === 'ShiftRight') triggerDash(staff[0]);
        else if (mode === 'local' && localFourHumans && staff[2] && !staff[2].isBot) {
          if (code === 'KeyU') doAction(staff[2]);
          else if (code === 'KeyH') triggerDash(staff[2]);
        }
        if (mode === 'local' && localFourHumans && staff[3] && !staff[3].isBot) {
          if (code === 'Numpad0' || code === 'NumpadEnter') doAction(staff[3]);
          else if (code === 'Numpad9') triggerDash(staff[3]);
        }
      }
    });

    var fcTouchCleanups = [];
    container.querySelectorAll('[data-fck]').forEach(function (btn) {
      var kmap = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS' };
      var code = kmap[btn.dataset.fck];
      fcTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[code] = true; }, function () { keys[code] = false; }));
    });
    var actBtn = container.querySelector('#fc-btn-act');
    var fcDashBtn = container.querySelector('#fc-btn-dash');
    if (actBtn) actBtn.onclick = function () { actBtn.blur(); var ms = staff[mySeat]; if (isGuest && ms) DuoArena.Net.send({ type: 'fc_act', x: Math.round(ms.x), y: Math.round(ms.y), fx: Math.round(ms.fx * 100), fy: Math.round(ms.fy * 100), force: 1 }); else doAction(staff[0]); };
    if (fcDashBtn) fcDashBtn.onclick = function () { fcDashBtn.blur(); var ms = staff[mySeat]; if (isGuest && ms) { triggerDash(ms); DuoArena.Net.send({ type: 'fc_dash', force: 1 }); } else triggerDash(staff[0]); };
    if (themeBtn) {
      themeBtn.onclick = function () {
        themeBtn.blur();
        if (isGuest) { DuoArena.toast('Chủ phòng chọn chủ đề quán.'); return; }
        themeIdx = (themeIdx + 1) % SHOP_THEMES.length;
        DuoArena.SFX.click();
        bakeShopBg();
        themeBtn.textContent = '🧋 ' + SHOP_THEMES[themeIdx].name + ' (' + (themeIdx + 1) + '/3)';
      };
    }

    container.querySelectorAll('[data-fcc]').forEach(function (b) {
      b.onclick = function () {
        b.blur();
        staffCount = Number(b.dataset.fcc);
        container.querySelectorAll('[data-fcc]').forEach(function (x) { x.classList.toggle('active', x === b); });
        if (fourModeBtn) fourModeBtn.classList.toggle('hidden', staffCount !== 4);
        DuoArena.SFX.click();
        rebuildStaff();
      };
    });
    if (fourModeBtn) {
      fourModeBtn.onclick = function () {
        fourModeBtn.blur();
        localFourHumans = !localFourHumans;
        fourModeBtn.textContent = localFourHumans ? '4P Phím' : '2P+2AI';
        fourModeBtn.classList.toggle('active', localFourHumans);
        DuoArena.SFX.click();
        rebuildStaff();
      };
    }

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        var srcSeat = typeof msg._fromSeat === 'number' ? msg._fromSeat : 1;
        var sSt = staff[srcSeat];
        if (isHost && msg.type === 'fc_in') guestKeysMap[srcSeat] = {...msg, at:performance.now()};
        else if (isHost && msg.type === 'fc_act' && sSt) {
          if (typeof msg.x === 'number' && Math.hypot(msg.x - sSt.x, msg.y - sSt.y) < 160) { sSt.x = msg.x; sSt.y = msg.y; }
          if (typeof msg.fx === 'number') { sSt.fx = msg.fx / 100; sSt.fy = msg.fy / 100; }
          doAction(sSt);
        } else if (isHost && msg.type === 'fc_dash' && sSt) triggerDash(sSt);
        else if (msg.type === 'fc_restart') { if (typeof msg.th === 'number') themeIdx = msg.th % SHOP_THEMES.length; restart(false); }
        else if (isGuest && msg.type === 'fc_next_day') { if (msg.st) stock = msg.st; if (msg.pk) perks = msg.pk; startDay(msg.d || (dayNum + 1)); }
        else if (isGuest && msg.type === 'fc_st') {
          if (msg.d && msg.d !== dayNum) startDay(msg.d);
          if (typeof msg.sc === 'number') { dayRevenue = msg.sc; dayTips = 0; scoreEl.textContent = '$' + msg.sc; }
          if (typeof msg.csh === 'number') cash = msg.csh;
          if (typeof msg.st === 'number' && msg.st !== stress) { stress = msg.st; stressEl.textContent = stress + '/' + maxStress; }
          if (typeof msg.tm === 'number' && msg.tm !== timeLeft) { timeLeft = msg.tm; timeEl.textContent = timeLeft + 's'; }
          if (msg.stk) { stock = msg.stk; syncStockHUD(); }
          if (msg.dur) machineDur = msg.dur;
          sealerSlot = msg.sl || null;
          if ('spC' in msg) spareCounter = msg.spC || null;
          if (msg.pk) perks = msg.pk;
          if (typeof msg.dc === 'number') dayCost = msg.dc;
          if (typeof msg.dp === 'number') dayPenalties = msg.dp;
          if (typeof msg.de === 'number') dayErrors = msg.de;
          if (typeof msg.tcr === 'number') totalCareerRev = msg.tcr;
          if (Array.isArray(msg.ps)) {
            for (var pi = 0; pi < msg.ps.length && pi < staff.length; pi++) {
              var pd = msg.ps[pi];
              staff[pi].tx = pd[0]; staff[pi].ty = pd[1]; staff[pi].hold = pd[2];
              if (pi !== mySeat && pd.length >= 5) { staff[pi].fx = pd[3] / 100; staff[pi].fy = pd[4] / 100; }
            }
          }
          if (msg.cu) customers = msg.cu;
          if (msg.mc) machines = msg.mc;
          if (msg.sp) spills = msg.sp;
          if (msg.fn && !inDaySummary) finishDay(stress >= maxStress);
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
        fcTouchCleanups.forEach(function (fn) { fn(); });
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
    var xqPosCounts = {}, xqCheckStreak = { 1: 0, 2: 0 }, xqQuietHalf = 0, xqEndReason = '';
    var cachedLegal = null;
    var aiTimer = null, destroyed = false;

    function xqBoardKey(b, nextSide) {
      var s = nextSide + '|';
      for (var i = 0; i < 90; i++) s += b[i] ? (b[i].s + b[i].t) : '.';
      return s;
    }

    // Pre-bake rich Rosewood Xiangqi board onto offscreen canvas
    var _xqOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var boardCache = _xqOff.canvas;
    var bCtx = _xqOff.ctx;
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
    var ctx = canvas.getContext('2d', { alpha: false });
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
          if (sc < worstReply) {
            worstReply = sc;
            if (worstReply + 2 <= bestSc) break;
          }
        }
        worstReply += Math.random() * 1.5;
        if (worstReply > bestSc) { bestSc = worstReply; best = moves[i]; }
      }
      return best;
    }

    function executeMove(mv, fromNet) {
      if (winner || !mv || typeof mv.from !== 'number' || typeof mv.to !== 'number') return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      // Strict legal move validation (including all incoming online moves!)
      var verified = getTurnLegal().find(function (m) { return m.from === mv.from && m.to === mv.to; });
      if (!verified) return;

      if (mode !== 'online') {
        history.push({
          b: board.map(function (x) { return x ? { s: x.s, t: x.t } : null; }),
          turn: turn, lm: lastMove, chk: inCheckSide,
          cs: { 1: xqCheckStreak[1], 2: xqCheckStreak[2] }, qh: xqQuietHalf
        });
        if (history.length > 40) history.shift();
      }
      var cap = !!board[verified.to];
      board = applySim(board, verified);
      lastMove = verified;
      selected = -1;
      cachedLegal = null;
      xqQuietHalf = cap ? 0 : (xqQuietHalf + 1);
      if (cap) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'xq_mv', mv: verified });

      var next = turn === 1 ? 2 : 1;
      var nextMoves = legalMoves(board, next);
      inCheckSide = isInCheck(board, next) ? next : 0;
      if (inCheckSide === next && !cap) xqCheckStreak[turn] = (xqCheckStreak[turn] || 0) + 1;
      else xqCheckStreak[turn] = 0;

      var pk = xqBoardKey(board, next);
      xqPosCounts[pk] = (xqPosCounts[pk] || 0) + 1;

      if (nextMoves.length === 0) {
        winner = turn;
        xqEndReason = '';
        DuoArena.SFX.win();
      } else if (xqPosCounts[pk] >= 3) {
        if (xqCheckStreak[turn] >= 3) {
          // Asian Xiangqi Federation rule: Perpetual Check loses!
          winner = next;
          xqEndReason = (turn === 1 ? 'Đỏ' : 'Đen') + ' phạm luật Trường Chiếu (chiếu lặp 3 lần) — xử thua!';
          DuoArena.toast('⚠️ ' + xqEndReason, true);
        } else {
          winner = 3;
          xqEndReason = 'Hòa cờ (Lặp lại thế cờ 3 lần)!';
        }
        DuoArena.SFX.win();
      } else if (xqQuietHalf >= 120) {
        winner = 3;
        xqEndReason = 'Hòa cờ (60 nước liên tiếp không ăn quân)!';
        DuoArena.SFX.win();
      } else {
        turn = next;
        cachedLegal = nextMoves;
        if (inCheckSide) DuoArena.SFX.gem();
      }
      updateUI();
      draw();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          if (destroyed || winner || turn !== 2) return;
          var pick = pickAIMove();
          if (pick) executeMove(pick, true);
        }, 280);
      }
    }

    function updateUI() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = winner === 3
          ? (xqEndReason || 'Hòa cờ!')
          : (xqEndReason || P.win(mode, winner, mySide, winner === 1 ? 'Đỏ' : 'Đen'));
        statusEl.className = 'status-banner win';
      } else {
        var hint = inCheckSide === turn ? 'CHIẾU TƯỚNG!' : '';
        statusEl.textContent = P.turn(mode, turn, mySide, turn === 1 ? 'Đỏ' : 'Đen', hint);
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }
    }

    function draw() {
      ctx.drawImage(boardCache, 0, 0, W, H);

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
        ctx.translate(px, py + lifted);
        // Cast shadow
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.arc(2, 4 - lifted * 1.5, 23, 0, Math.PI * 2); ctx.fill();
        // Thick wooden side rim
        ctx.fillStyle = '#b48349';
        ctx.beginPath(); ctx.arc(0, 3, 23, 0, Math.PI * 2); ctx.fill();
        // Top polished ivory-wood disc (cached local radial gradient!)
        if (!draw._pg) {
          var _p = ctx.createRadialGradient(-6, -6, 3, 0, 0, 24);
          _p.addColorStop(0, '#fffdf5'); _p.addColorStop(0.75, '#f8e6c1'); _p.addColorStop(1, '#d8b47c');
          draw._pg = _p;
        }
        ctx.fillStyle = draw._pg;
        ctx.beginPath(); ctx.arc(0, 0, 22.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = i === selected ? '#22c55e' : (pc.s === 1 ? '#b91c1c' : '#1e293b');
        ctx.lineWidth = i === selected ? 3.5 : 2.2; ctx.stroke();
        if (pc.t === 'K' && inCheckSide === pc.s) {
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
        ctx.strokeStyle = pc.s === 1 ? 'rgba(185,28,28,0.42)' : 'rgba(15,23,42,0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = pc.s === 1 ? '#b91c1c' : '#0f172a';
        ctx.font = '800 23px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(LABELS[pc.s][pc.t], 0, 1);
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
      xqPosCounts = {}; xqCheckStreak = { 1: 0, 2: 0 }; xqQuietHalf = 0; xqEndReason = '';
      initBoard();
      xqPosCounts[xqBoardKey(board, 1)] = 1;
      updateUI(); draw();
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
          if (snap.cs) xqCheckStreak = snap.cs;
          if (typeof snap.qh === 'number') xqQuietHalf = snap.qh;
          xqPosCounts = {}; xqEndReason = '';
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
    initBoard(); xqPosCounts[xqBoardKey(board, 1)] = 1; updateUI(); draw();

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
