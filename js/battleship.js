(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  var SHIPS = [
    { id: 1, key: 'carrier',    name: 'Tàu sân bay',    len: 5 },
    { id: 2, key: 'battleship', name: 'Thiết giáp hạm', len: 4 },
    { id: 3, key: 'cruiser',    name: 'Tuần dương hạm', len: 3 },
    { id: 4, key: 'sub',        name: 'Tàu ngầm',       len: 3 },
    { id: 5, key: 'destroyer',  name: 'Khu trục hạm',   len: 2 }
  ];

  var COLS_LABEL = ['A','B','C','D','E','F','G','H','I','J'];

  /* Crisp top-down realistic naval warship SVG generator */
  function shipArtworkInner(key) {
    if (key === 'carrier') {
      return (
        '<path d="M8 50 L36 12 L470 12 L492 27 L492 73 L470 88 L36 88 Z" fill="rgba(56,189,248,0.14)"/>' +
        '<path d="M16 50 L42 15 L466 15 L486 28 L486 72 L466 85 L42 85 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2.8"/>' +
        '<path d="M36 22 L460 22 L476 34 L476 66 L460 78 L36 78 L24 50 Z" fill="#1e293b"/>' +
        '<line x1="56" y1="42" x2="452" y2="42" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.78"/>' +
        '<line x1="72" y1="59" x2="365" y2="30" stroke="#fbbf24" stroke-width="2.2" stroke-opacity="0.6"/>' +
        '<rect x="276" y="63" width="86" height="20" rx="4" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<rect x="303" y="68" width="24" height="10" rx="2" fill="#0f172a"/>' +
        '<circle cx="344" cy="73" r="4.2" fill="#38bdf8"/>' +
        '<path d="M116 66 L136 61 L132 66 L136 71 Z" fill="#e2e8f0"/>' +
        '<path d="M162 66 L182 61 L178 66 L182 71 Z" fill="#e2e8f0"/>' +
        '<path d="M408 31 L428 26 L424 31 L428 36 Z" fill="#e2e8f0"/>' +
        '<text x="68" y="54" fill="#94a3b8" font-size="14" font-weight="800" font-family="monospace">75</text>'
      );
    }
    if (key === 'battleship') {
      return (
        '<path d="M6 50 C38 16 86 12 140 12 L352 12 C380 12 394 26 396 50 C394 74 380 88 352 88 L140 88 C86 88 38 84 6 50 Z" fill="rgba(56,189,248,0.14)"/>' +
        '<path d="M12 50 C42 20 88 15 140 15 L350 15 C376 15 390 28 392 50 C390 72 376 85 350 85 L140 85 C88 85 42 80 12 50 Z" fill="#3b495e" stroke="#cbd5e1" stroke-width="2.8"/>' +
        '<path d="M36 50 C58 29 96 25 144 25 L344 25 C364 25 376 34 378 50 C376 66 364 75 344 75 L144 75 C96 75 58 71 36 50 Z" fill="#273447"/>' +
        '<rect x="176" y="30" width="84" height="40" rx="9" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<rect x="200" y="38" width="32" height="24" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="1.5"/>' +
        '<circle cx="216" cy="50" r="6" fill="#38bdf8"/>' +
        '<circle cx="98" cy="50" r="13" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="58" y1="45" x2="94" y2="45" stroke="#f8fafc" stroke-width="3.6" stroke-linecap="round"/>' +
        '<line x1="58" y1="55" x2="94" y2="55" stroke="#f8fafc" stroke-width="3.6" stroke-linecap="round"/>' +
        '<circle cx="144" cy="50" r="12" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="110" y1="46" x2="140" y2="46" stroke="#f8fafc" stroke-width="3.2" stroke-linecap="round"/>' +
        '<line x1="110" y1="54" x2="140" y2="54" stroke="#f8fafc" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="312" cy="50" r="13" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="316" y1="45" x2="354" y2="45" stroke="#f8fafc" stroke-width="3.6" stroke-linecap="round"/>' +
        '<line x1="316" y1="55" x2="354" y2="55" stroke="#f8fafc" stroke-width="3.6" stroke-linecap="round"/>'
      );
    }
    if (key === 'cruiser') {
      return (
        '<path d="M6 50 C32 18 70 15 118 15 L268 15 C286 19 294 33 294 50 C294 67 286 81 268 85 L118 85 C70 85 32 82 6 50 Z" fill="rgba(56,189,248,0.14)"/>' +
        '<path d="M12 50 C36 22 72 18 118 18 L266 18 C282 22 290 34 290 50 C290 66 282 78 266 82 L118 82 C72 82 36 78 12 50 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2.8"/>' +
        '<path d="M34 50 C52 31 82 27 120 27 L260 27 C272 30 278 39 278 50 C278 61 272 70 260 73 L120 73 C82 73 52 69 34 50 Z" fill="#1e293b"/>' +
        '<circle cx="82" cy="50" r="11" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="48" y1="50" x2="78" y2="50" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="120" y="32" width="76" height="36" rx="8" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<rect x="140" y="40" width="28" height="20" rx="4" fill="#334155"/>' +
        '<circle cx="176" cy="50" r="5.2" fill="#38bdf8"/>' +
        '<circle cx="242" cy="50" r="16" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 4"/>' +
        '<text x="236" y="55" fill="#fbbf24" font-size="14" font-weight="800" font-family="sans-serif">H</text>'
      );
    }
    if (key === 'sub') {
      return (
        '<path d="M16 50 C16 25 56 19 112 19 L234 23 C264 27 282 37 288 50 C282 63 264 73 234 77 L112 81 C56 81 16 75 16 50 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2.8"/>' +
        '<ellipse cx="144" cy="50" rx="112" ry="20" fill="#29384d"/>' +
        '<rect x="92" y="10" width="20" height="80" rx="5" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="96" y="34" width="60" height="32" rx="14" fill="#475569" stroke="#e2e8f0" stroke-width="2.4"/>' +
        '<circle cx="116" cy="50" r="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<circle cx="136" cy="50" r="4" fill="#94a3b8"/>' +
        '<path d="M266 26 L286 18 L286 82 L266 74 Z" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>'
      );
    }
    return (
      '<path d="M6 50 C30 19 66 15 106 15 L180 19 C191 26 196 37 196 50 C196 63 191 74 180 81 L106 85 C66 85 30 81 6 50 Z" fill="rgba(56,189,248,0.14)"/>' +
      '<path d="M10 50 C34 22 68 18 106 18 L178 22 C188 28 192 38 192 50 C192 62 188 72 178 78 L106 82 C68 82 34 78 10 50 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2.8"/>' +
      '<path d="M30 50 C48 31 74 28 106 28 L172 31 C179 36 182 42 182 50 C182 58 179 64 172 69 L106 72 C74 72 48 69 30 50 Z" fill="#1e293b"/>' +
      '<circle cx="68" cy="50" r="10" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
      '<line x1="38" y1="50" x2="64" y2="50" stroke="#f8fafc" stroke-width="3.6" stroke-linecap="round"/>' +
      '<rect x="96" y="33" width="54" height="34" rx="7" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
      '<circle cx="122" cy="50" r="6" fill="#38bdf8"/>' +
      '<rect x="160" y="39" width="14" height="22" rx="3" fill="#475569"/>'
    );
  }

  function renderShipSVG(key, len, horiz) {
    var L = len * 100;
    var inner = shipArtworkInner(key);
    if (horiz) {
      return '<svg viewBox="0 0 ' + L + ' 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
    }
    return (
      '<svg viewBox="0 0 100 ' + L + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
        '<g transform="translate(100, 0) rotate(90)">' + inner + '</g>' +
      '</svg>'
    );
  }

  DuoArena.createBattleshipGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';

    function makeBoard() {
      return { grid: new Array(100).fill(0), shots: new Array(100).fill(0), ships: [] };
    }

    function canPlace(board, r, c, len, horiz) {
      for (var i = 0; i < len; i++) {
        var rr = horiz ? r : r + i;
        var cc = horiz ? c + i : c;
        if (rr < 0 || rr >= 10 || cc < 0 || cc >= 10) return false;
        if (board.grid[rr * 10 + cc] !== 0) return false;
      }
      return true;
    }

    function placeShip(board, r, c, shipDef, horiz) {
      var cells = [];
      for (var i = 0; i < shipDef.len; i++) {
        var rr = horiz ? r : r + i;
        var cc = horiz ? c + i : c;
        board.grid[rr * 10 + cc] = shipDef.id;
        cells.push(rr * 10 + cc);
      }
      board.ships.push({
        id: shipDef.id, key: shipDef.key, name: shipDef.name, len: shipDef.len,
        r: r, c: c, horiz: horiz, cells: cells, sunk: false
      });
    }

    function randomFleet() {
      var b = makeBoard();
      SHIPS.forEach(function (s) {
        for (var tries = 0; tries < 400; tries++) {
          var h = Math.random() < 0.5;
          var r = Math.floor(Math.random() * 10);
          var c = Math.floor(Math.random() * 10);
          if (canPlace(b, r, c, s.len, h)) { placeShip(b, r, c, s, h); break; }
        }
      });
      return b;
    }

    var p1 = makeBoard();
    var p2 = makeBoard();
    var phase = 'place1'; // 'place1' | 'place2' | 'wait_online' | 'battle' | 'over'
    var firstTurn = 1;
    var turn = 1;
    var placingIdx = 0;
    var horiz = true;
    var hoverCell = -1;
    var onlineLocalReady = false;
    var onlineRemoteReady = false;
    var localLock = false;
    var rollingTurn = true;
    var aiHits = [];
    var aiQueue = [];
    var aiTimer = null;
    var passTimer = null;
    var destroyed = false;

    function buildAxisMarkup(prefix, isRadar) {
      return (
        '<div class="bs-board-outer">' +
          '<div class="bs-axis-top"><span></span>' +
            COLS_LABEL.map(function (ch) { return '<span>' + ch + '</span>'; }).join('') +
          '</div>' +
          '<div class="bs-board-row">' +
            '<div class="bs-axis-left">' +
              [1,2,3,4,5,6,7,8,9,10].map(function (n) { return '<span>' + n + '</span>'; }).join('') +
            '</div>' +
            '<div class="bs-ocean' + (isRadar ? ' radar' : '') + '" id="' + prefix + '-ocean">' +
              '<div class="bs-grid-cells" id="' + prefix + '-cells"></div>' +
              '<div class="bs-ships-layer" id="' + prefix + '-ships"></div>' +
              (isRadar ? '' : '<div class="bs-ghost-layer" id="' + prefix + '-ghost"></div>') +
              '<div class="bs-markers-layer" id="' + prefix + '-marks"></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="bs-status">Đặt hạm đội của bạn</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="bs-rotate">' + DuoArena.ICONS.rotate + '<span id="bs-rot-txt">Xoay: Ngang</span></button>' +
            '<button type="button" class="btn-sm" id="bs-clear">' + DuoArena.ICONS.trash + '<span>Xếp lại</span></button>' +
            '<button type="button" class="btn-sm" id="bs-random">' + DuoArena.ICONS.dice + '<span>Xếp ngẫu nhiên</span></button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="bs-confirm">Sẵn sàng chiến đấu ▶</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="bs-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="bs-layout">' +
          '<div class="board-card">' +
            '<div class="board-card-head"><h4 id="bs-left-title">Hạm đội của bạn</h4><span class="pill-stat" id="bs-left-count">0/5 tàu</span></div>' +
            buildAxisMarkup('bs-left', false) +
            '<div class="bs-fleet" id="bs-fleet-left"></div>' +
          '</div>' +
          '<div class="board-card">' +
            '<div class="board-card-head"><h4 id="bs-right-title">Vùng biển đối thủ</h4><span class="pill-stat" id="bs-right-count">5/5 tàu</span></div>' +
            buildAxisMarkup('bs-right', true) +
            '<div class="bs-fleet" id="bs-fleet-right"></div>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-overlay hidden" id="bs-curtain" style="position:fixed;"></div>' +
      '</div>';

    var statusEl = container.querySelector('#bs-status');
    var rotateBtn = container.querySelector('#bs-rotate');
    var rotTxt = container.querySelector('#bs-rot-txt');
    var clearBtn = container.querySelector('#bs-clear');
    var randomBtn = container.querySelector('#bs-random');
    var confirmBtn = container.querySelector('#bs-confirm');
    var rematchBtn = container.querySelector('#bs-rematch');

    var leftOcean = container.querySelector('#bs-left-ocean');
    var leftCellsEl = container.querySelector('#bs-left-cells');
    var leftShipsEl = container.querySelector('#bs-left-ships');
    var leftGhostEl = container.querySelector('#bs-left-ghost');
    var leftMarksEl = container.querySelector('#bs-left-marks');

    var rightCellsEl = container.querySelector('#bs-right-cells');
    var rightShipsEl = container.querySelector('#bs-right-ships');
    var rightMarksEl = container.querySelector('#bs-right-marks');

    var leftTitle = container.querySelector('#bs-left-title');
    var rightTitle = container.querySelector('#bs-right-title');
    var leftCount = container.querySelector('#bs-left-count');
    var rightCount = container.querySelector('#bs-right-count');
    var leftFleet = container.querySelector('#bs-fleet-left');
    var rightFleet = container.querySelector('#bs-fleet-right');
    var curtain = container.querySelector('#bs-curtain');

    // Create 100 stable cell DOM nodes ONCE per board (fixes lost click bug completely!)
    var leftButtons = [];
    var rightButtons = [];
    var leftMarks = [];
    var rightMarks = [];

    function buildStableGrids() {
      var lf = document.createDocumentFragment();
      var rf = document.createDocumentFragment();
      var lmf = document.createDocumentFragment();
      var rmf = document.createDocumentFragment();
      for (var i = 0; i < 100; i++) {
        var lb = document.createElement('button');
        lb.type = 'button'; lb.className = 'bs-cell'; lb.dataset.idx = String(i);
        leftButtons.push(lb); lf.appendChild(lb);

        var rb = document.createElement('button');
        rb.type = 'button'; rb.className = 'bs-cell'; rb.dataset.idx = String(i);
        rightButtons.push(rb); rf.appendChild(rb);

        var lm = document.createElement('div');
        lm.className = 'bs-mark'; leftMarks.push(lm); lmf.appendChild(lm);

        var rm = document.createElement('div');
        rm.className = 'bs-mark'; rightMarks.push(rm); rmf.appendChild(rm);
      }
      leftCellsEl.appendChild(lf);
      rightCellsEl.appendChild(rf);
      leftMarksEl.appendChild(lmf);
      rightMarksEl.appendChild(rmf);
    }

    function isPlacing() { return phase === 'place1' || phase === 'place2'; }

    function myPlayerNum() {
      if (mode === 'online') return isHost ? 1 : 2;
      if (mode === 'local') {
        if (phase === 'place2') return 2;
        if (phase === 'battle') return turn;
      }
      return 1;
    }

    function activeBoards() {
      return myPlayerNum() === 1 ? { own: p1, enemy: p2 } : { own: p2, enemy: p1 };
    }

    function canShootNow() {
      return phase === 'battle' && !localLock && !rollingTurn &&
        (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === myPlayerNum()));
    }

    function toggleRotate() {
      if (!isPlacing()) return;
      horiz = !horiz;
      rotTxt.textContent = 'Xoay: ' + (horiz ? 'Ngang' : 'Dọc');
      DuoArena.SFX.click();
      updatePreview();
    }

    /* Lightweight preview update — NEVER destroys cell DOM elements! */
    function updatePreview() {
      for (var i = 0; i < 100; i++) {
        leftButtons[i].classList.remove('cell-preview-ok', 'cell-preview-bad');
      }
      if (!isPlacing() || hoverCell < 0 || placingIdx >= SHIPS.length) {
        leftGhostEl.innerHTML = '';
        return;
      }
      var own = activeBoards().own;
      var hr = Math.floor(hoverCell / 10), hc = hoverCell % 10;
      var def = SHIPS[placingIdx];
      var ok = canPlace(own, hr, hc, def.len, horiz);
      var cls = ok ? 'cell-preview-ok' : 'cell-preview-bad';
      for (var k = 0; k < def.len; k++) {
        var pr = horiz ? hr : hr + k;
        var pc = horiz ? hc + k : hc;
        if (pr >= 0 && pr < 10 && pc >= 0 && pc < 10) {
          leftButtons[pr * 10 + pc].classList.add(cls);
        }
      }
      var gw = (horiz ? def.len : 1) * 10;
      var gh = (horiz ? 1 : def.len) * 10;
      leftGhostEl.innerHTML =
        '<div class="bs-ship-sprite ' + (ok ? 'ghost-ok' : 'ghost-bad') + '" style="left:' + (hc * 10) + '%;top:' + (hr * 10) + '%;width:' + gw + '%;height:' + gh + '%;">' +
          renderShipSVG(def.key, def.len, horiz) +
        '</div>';
    }

    function renderShipSprites(layerEl, ships, showAll) {
      var html = '';
      ships.forEach(function (sh) {
        if (!showAll && !sh.sunk) return;
        var wPct = (sh.horiz ? sh.len : 1) * 10;
        var hPct = (sh.horiz ? 1 : sh.len) * 10;
        html +=
          '<div class="bs-ship-sprite' + (sh.sunk ? ' sunk' : '') + '" style="left:' + (sh.c * 10) + '%;top:' + (sh.r * 10) + '%;width:' + wPct + '%;height:' + hPct + '%;">' +
            renderShipSVG(sh.key, sh.len, sh.horiz) +
          '</div>';
      });
      layerEl.innerHTML = html;
    }

    function syncMarks(markNodes, shots) {
      for (var i = 0; i < 100; i++) {
        var st = shots[i];
        markNodes[i].className = 'bs-mark' + (st === 1 ? ' miss' : (st === 2 ? ' hit' : ''));
      }
    }

    function renderFleetChips(el, board, highlightIdx) {
      el.innerHTML = SHIPS.map(function (s, idx) {
        var placed = board.ships.find(function (sh) { return sh.id === s.id; });
        var cls = 'bs-ship-chip' +
          (placed && placed.sunk ? ' sunk' : (placed ? ' placed' : '')) +
          (highlightIdx === idx ? ' active' : '');
        return '<span class="' + cls + '">' + s.name + ' (' + s.len + ')</span>';
      }).join('');
    }

    function renderState() {
      var b = activeBoards();
      var placing = isPlacing();

      rotateBtn.classList.toggle('hidden', !placing);
      clearBtn.classList.toggle('hidden', !placing);
      randomBtn.classList.toggle('hidden', !placing);
      confirmBtn.classList.toggle('hidden', !(placing && b.own.ships.length === SHIPS.length));
      rematchBtn.classList.toggle('hidden', phase !== 'over');
      rotTxt.textContent = 'Xoay: ' + (horiz ? 'Ngang' : 'Dọc');

      if (phase === 'place1') {
        statusEl.textContent = placingIdx < SHIPS.length
          ? ((mode === 'local' ? 'Người chơi 1 · ' : '') + 'Click ô đặt ' + SHIPS[placingIdx].name + ' (' + SHIPS[placingIdx].len + ' ô) · Chuột phải hoặc bấm Xoay để đổi hướng')
          : 'Đã xếp đủ 5 chiến hạm — Bấm "Sẵn sàng chiến đấu"!';
        statusEl.className = 'status-banner p1';
      } else if (phase === 'place2') {
        statusEl.textContent = placingIdx < SHIPS.length
          ? ('Người chơi 2 · Click ô đặt ' + SHIPS[placingIdx].name + ' (' + SHIPS[placingIdx].len + ' ô) · Chuột phải hoặc bấm Xoay để đổi hướng')
          : 'Người chơi 2 đã xếp đủ 5 chiến hạm — Bấm "Sẵn sàng chiến đấu"!';
        statusEl.className = 'status-banner p2';
      } else if (phase === 'wait_online') {
        statusEl.textContent = 'Đã sẵn sàng! Đang chờ đối thủ xếp tàu...';
        statusEl.className = 'status-banner';
      } else if (phase === 'battle') {
        var myTurn = mode === 'online' ? (turn === myPlayerNum()) : (mode === 'ai' ? turn === 1 : true);
        if (mode === 'local') {
          statusEl.textContent = 'Lượt bắn: Người chơi ' + turn + ' — Chạm vùng biển đối thủ để khai hỏa!';
          statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
        } else {
          statusEl.textContent = myTurn ? 'Lượt của bạn — Khai hỏa vào vùng biển đối thủ!' : (mode === 'ai' ? 'AI đang tính tọa độ bắn...' : 'Đang chờ đối thủ khai hỏa...');
          statusEl.className = 'status-banner ' + (myTurn ? 'p1' : 'p2');
        }
      }

      leftTitle.textContent = mode === 'local' ? ('Hạm đội Người chơi ' + myPlayerNum()) : 'Hạm đội của bạn';
      rightTitle.textContent = mode === 'ai' ? 'Vùng biển AI' : (mode === 'local' ? ('Vùng biển Người chơi ' + (myPlayerNum() === 1 ? 2 : 1)) : 'Vùng biển đối thủ');

      var ownAlive = b.own.ships.filter(function (s) { return !s.sunk; }).length;
      var enAlive = b.enemy.ships.filter(function (s) { return !s.sunk; }).length;
      leftCount.textContent = (placing ? b.own.ships.length : ownAlive) + '/' + SHIPS.length + ' tàu';
      rightCount.textContent = (phase === 'battle' || phase === 'over' ? enAlive : SHIPS.length) + '/' + SHIPS.length + ' tàu';

      var shootAllowed = canShootNow();
      for (var i = 0; i < 100; i++) {
        leftButtons[i].disabled = !placing;
        rightButtons[i].disabled = !shootAllowed || b.enemy.shots[i] !== 0;
      }

      renderShipSprites(leftShipsEl, b.own.ships, true);
      renderShipSprites(rightShipsEl, b.enemy.ships, phase === 'over');
      syncMarks(leftMarks, b.own.shots);
      syncMarks(rightMarks, b.enemy.shots);
      updatePreview();
      renderFleetChips(leftFleet, b.own, placing ? placingIdx : -1);
      renderFleetChips(rightFleet, b.enemy, -1);
    }

    function showPassCurtain(title, desc, onGo) {
      curtain.innerHTML =
        '<div class="overlay-panel">' +
          '<h3>' + title + '</h3>' +
          '<p>' + desc + '</p>' +
          '<button type="button" class="btn-primary" id="bs-curtain-go">Tôi đã sẵn sàng</button>' +
        '</div>';
      curtain.classList.remove('hidden');
      curtain.querySelector('#bs-curtain-go').onclick = function () {
        curtain.classList.add('hidden');
        onGo();
      };
    }

    function checkSunk(board, shipId) {
      var sh = board.ships.find(function (s) { return s.id === shipId; });
      if (!sh || sh.sunk) return false;
      if (sh.cells.every(function (idx) { return board.shots[idx] === 2; })) {
        sh.sunk = true;
        return true;
      }
      return false;
    }

    function allSunk(board) {
      return board.ships.length === SHIPS.length && board.ships.every(function (s) { return s.sunk; });
    }

    function handlePlaceAt(idx) {
      if (rollingTurn || !isPlacing() || placingIdx >= SHIPS.length) return;
      var own = activeBoards().own;
      var r = Math.floor(idx / 10), c = idx % 10;
      var def = SHIPS[placingIdx];
      if (!canPlace(own, r, c, def.len, horiz)) {
        DuoArena.toast('Vị trí bị tràn viền hoặc chồng lên tàu khác! Bấm nút Xoay để đổi hướng.', true);
        return;
      }
      placeShip(own, r, c, def, horiz);
      placingIdx++;
      DuoArena.SFX.move();
      renderState();
    }

    function finishPlacement() {
      DuoArena.SFX.click();
      hoverCell = -1;
      if (mode === 'ai') {
        p2 = randomFleet();
        phase = 'battle'; turn = firstTurn;
        renderState();
        if (turn === 2) { if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(aiTurn, 540); }
      } else if (mode === 'local') {
        if (phase === 'place1') {
          placingIdx = 0; horiz = true;
          showPassCurtain('Chuyển máy cho Người chơi 2', 'Người chơi 1 đã xếp xong hạm đội. Đưa máy cho Người chơi 2 xếp tàu.', function () {
            phase = 'place2'; renderState();
          });
        } else {
          var starterLbl = firstTurn === 1 ? 'Người chơi 1' : 'Người chơi 2';
          showPassCurtain('Bắt đầu trận Hải Chiến!', 'Đưa máy cho ' + starterLbl + ' khai hỏa lượt đầu tiên.', function () {
            phase = 'battle'; turn = firstTurn; renderState();
          });
        }
      } else if (mode === 'online') {
        onlineLocalReady = true;
        var own = activeBoards().own;
        DuoArena.Net.send({ type: 'bs_ready', grid: own.grid, ships: own.ships });
        if (onlineRemoteReady) { phase = 'battle'; turn = firstTurn; }
        else { phase = 'wait_online'; }
        renderState();
      }
    }

    function applyShot(targetBoard, idx) {
      var hit = targetBoard.grid[idx] > 0;
      targetBoard.shots[idx] = hit ? 2 : 1;
      var sunk = false;
      if (hit) {
        sunk = checkSunk(targetBoard, targetBoard.grid[idx]);
        if (sunk) DuoArena.SFX.explode();
        else DuoArena.SFX.hit();
      } else {
        DuoArena.SFX.miss();
      }
      return { hit: hit, sunk: sunk, won: allSunk(targetBoard) };
    }

    function endGame(winnerNum) {
      phase = 'over';
      DuoArena.SFX.win();
      var msg = mode === 'ai'
        ? (winnerNum === 1 ? 'Chiến thắng! Bạn đã đánh chìm toàn bộ hạm đội AI!' : 'Hạm đội của bạn đã bị AI đánh chìm!')
        : mode === 'online'
          ? (winnerNum === myPlayerNum() ? 'Chiến thắng! Bạn đã đánh chìm hạm đội đối thủ!' : 'Đối thủ đã đánh chìm hạm đội của bạn!')
          : ('Người chơi ' + winnerNum + ' giành chiến thắng!');
      statusEl.textContent = msg;
      statusEl.className = 'status-banner win';
      renderState();
    }

    function fireAtEnemy(idx) {
      if (!canShootNow()) return;
      var b = activeBoards();
      if (b.enemy.shots[idx] !== 0) return;
      var res = applyShot(b.enemy, idx);
      if (mode === 'online') DuoArena.Net.send({ type: 'bs_shot', idx: idx });
      if (res.won) { endGame(turn); return; }
      if (res.hit) {
        DuoArena.toast(res.sunk ? 'Trúng lớn! Đánh chìm 1 chiến hạm — Bắn tiếp!' : 'Trúng mục tiêu! Bạn được bắn tiếp.');
        renderState();
        return;
      }
      var nextTurn = turn === 1 ? 2 : 1;
      if (mode === 'local') {
        localLock = true;
        renderState();
        if (passTimer) clearTimeout(passTimer);
        passTimer = setTimeout(function () {
          passTimer = null;
          if (phase !== 'battle') return;
          localLock = false;
          showPassCurtain('Lượt của Người chơi ' + nextTurn, 'Bắn trượt! Chuyển máy sang Người chơi ' + nextTurn + '.', function () {
            turn = nextTurn; renderState();
          });
        }, 600);
      } else if (mode === 'ai') {
        turn = 2; renderState();
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(aiTurn, 540);
      } else {
        turn = nextTurn; renderState();
      }
    }

    function aiTurn() {
      if (destroyed || phase !== 'battle' || turn !== 2) return;
      var idx = -1;
      while (aiQueue.length > 0) {
        var cand = aiQueue.shift();
        if (p1.shots[cand] === 0) { idx = cand; break; }
      }
      if (idx === -1) {
        var pool = [];
        for (var i = 0; i < 100; i++) {
          if (p1.shots[i] === 0 && ((Math.floor(i / 10) + (i % 10)) % 2 === 0)) pool.push(i);
        }
        if (pool.length === 0) {
          for (var j = 0; j < 100; j++) if (p1.shots[j] === 0) pool.push(j);
        }
        idx = pool[Math.floor(Math.random() * pool.length)];
      }
      var res = applyShot(p1, idx);
      if (res.hit) {
        if (res.sunk) {
          aiHits = [];
          aiQueue = [];
          // Keep targeting any other already-hit unsunk ships
          p1.ships.forEach(function (sh) {
            if (sh.sunk) return;
            sh.cells.forEach(function (ci) {
              if (p1.shots[ci] === 2) {
                var hr = Math.floor(ci / 10), hc = ci % 10;
                aiHits.push([hr, hc]);
                [[hr-1,hc],[hr+1,hc],[hr,hc-1],[hr,hc+1]].forEach(function (nb) {
                  if (nb[0] >= 0 && nb[0] < 10 && nb[1] >= 0 && nb[1] < 10) {
                    var ni = nb[0] * 10 + nb[1];
                    if (p1.shots[ni] === 0 && aiQueue.indexOf(ni) === -1) aiQueue.push(ni);
                  }
                });
              }
            });
          });
        } else {
          var r = Math.floor(idx / 10), c = idx % 10;
          aiHits.push([r, c]);
          // Prioritize aligned axis if 2+ hits on current ship
          if (aiHits.length >= 2) {
            var sameRow = aiHits[0][0] === r;
            var aligned = sameRow ? [[r, c - 1], [r, c + 1]] : [[r - 1, c], [r + 1, c]];
            aligned.forEach(function (nb) {
              if (nb[0] >= 0 && nb[0] < 10 && nb[1] >= 0 && nb[1] < 10) {
                var ni = nb[0] * 10 + nb[1];
                if (p1.shots[ni] === 0) aiQueue.unshift(ni);
              }
            });
          }
          [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function (nb) {
            if (nb[0] >= 0 && nb[0] < 10 && nb[1] >= 0 && nb[1] < 10) {
              var ni = nb[0] * 10 + nb[1];
              if (p1.shots[ni] === 0) aiQueue.push(ni);
            }
          });
        }
      }
      if (res.won) { endGame(2); return; }
      renderState();
      if (res.hit) { if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(aiTurn, 540); }
      else { turn = 1; renderState(); }
    }

    function restart(broadcast, alternateTurn) {
      if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
      if (passTimer) { clearTimeout(passTimer); passTimer = null; }
      if (alternateTurn && typeof turnIntro !== 'undefined') firstTurn = turnIntro.alternate(true);
      p1 = makeBoard(); p2 = makeBoard();
      phase = 'place1'; turn = firstTurn; placingIdx = 0; horiz = true; hoverCell = -1;
      onlineLocalReady = false; onlineRemoteReady = false; localLock = false; aiHits = []; aiQueue = [];
      curtain.classList.add('hidden');
      renderState();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'bs_restart', firstTurn: firstTurn });
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: isHost,
      prefix: 'bs',
      p1Label: DuoArena.Players.name(mode, 1),
      p2Label: DuoArena.Players.name(mode, 2),
      onDone: function (w) {
        firstTurn = w;
        turn = w;
        rollingTurn = false;
        renderState();
      }
    });

    // Build stable DOM grids ONCE
    buildStableGrids();

    // Delegated pointer events on left placement board — 100% responsive, zero lost clicks!
    leftCellsEl.addEventListener('pointermove', function (e) {
      if (!isPlacing() || e.pointerType === 'touch') return;
      var btn = e.target.closest('.bs-cell');
      if (!btn) return;
      var idx = Number(btn.dataset.idx);
      if (idx !== hoverCell) {
        hoverCell = idx;
        updatePreview();
      }
    });

    leftCellsEl.addEventListener('pointerdown', function (e) {
      if (!isPlacing() || e.button !== 0) return;
      var btn = e.target.closest('.bs-cell');
      if (!btn) return;
      e.preventDefault();
      var idx = Number(btn.dataset.idx);
      hoverCell = e.pointerType === 'touch' ? -1 : idx;
      handlePlaceAt(idx);
    });

    leftOcean.addEventListener('contextmenu', function (e) {
      if (isPlacing()) {
        e.preventDefault();
        toggleRotate();
      }
    });

    leftOcean.addEventListener('pointerleave', function () {
      if (isPlacing() && hoverCell !== -1) {
        hoverCell = -1;
        updatePreview();
      }
    });

    // Delegated click on enemy ocean
    rightCellsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.bs-cell');
      if (!btn || btn.disabled) return;
      fireAtEnemy(Number(btn.dataset.idx));
    });

    // Toolbar buttons
    rotateBtn.onclick = function () { rotateBtn.blur(); toggleRotate(); };
    clearBtn.onclick = function () {
      clearBtn.blur();
      if (myPlayerNum() === 1) p1 = makeBoard(); else p2 = makeBoard();
      placingIdx = 0;
      DuoArena.SFX.click();
      renderState();
    };
    randomBtn.onclick = function () {
      randomBtn.blur();
      var rf = randomFleet();
      if (myPlayerNum() === 1) p1 = rf; else p2 = rf;
      placingIdx = SHIPS.length;
      DuoArena.SFX.click();
      renderState();
    };
    confirmBtn.onclick = function () { confirmBtn.blur(); finishPlacement(); };

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true, true); };

    // Online sync
    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'bs_ready') {
          if ((phase !== 'place1' && phase !== 'wait_online') || !Array.isArray(msg.grid) || msg.grid.length !== 100 || !Array.isArray(msg.ships)) return;
          var enemy = activeBoards().enemy;
          enemy.grid = msg.grid;
          enemy.ships = msg.ships;
          onlineRemoteReady = true;
          if (onlineLocalReady) { phase = 'battle'; turn = firstTurn; }
          renderState();
        } else if (msg.type === 'bs_shot') {
          if (phase !== 'battle' || turn === myPlayerNum()) return;
          if (!Number.isInteger(msg.idx) || msg.idx < 0 || msg.idx >= 100) return;
          var own = activeBoards().own;
          if (own.shots[msg.idx] !== 0) return;
          var res = applyShot(own, msg.idx);
          if (res.won) { endGame(myPlayerNum() === 1 ? 2 : 1); return; }
          if (!res.hit) turn = myPlayerNum();
          renderState();
        } else if (turnIntro.handleMessage(msg)) {
          return;
        } else if (msg.type === 'bs_restart') {
          if (msg.firstTurn) { firstTurn = msg.firstTurn; turnIntro.setStarter(firstTurn, false); }
          restart(false, false);
        }
      });
    }

    renderState();
    turnIntro.start();
    return {
      restart: function () { restart(true, phase === 'over'); },
      destroy: function () {
        destroyed = true;
        if (aiTimer) clearTimeout(aiTimer);
        if (passTimer) clearTimeout(passTimer);
        turnIntro.destroy();
      }
    };
  };
})();
