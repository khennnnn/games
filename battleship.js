(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  var SHIPS = [
    { id: 1, key: 'carrier',    name: 'Tàu sân bay',     len: 5 },
    { id: 2, key: 'battleship', name: 'Thiết giáp hạm',  len: 4 },
    { id: 3, key: 'cruiser',    name: 'Tuần dương hạm',  len: 3 },
    { id: 4, key: 'sub',        name: 'Tàu ngầm',        len: 3 },
    { id: 5, key: 'destroyer',  name: 'Khu trục hạm',    len: 2 }
  ];

  var COLS_LABEL = ['A','B','C','D','E','F','G','H','I','J'];

  /* Crisp top-down realistic naval warship SVG generator.
     Drawn natively in horizontal orientation (L*100 x 100) and rotated cleanly
     around its center when vertical so proportions stay razor-sharp. */
  function shipArtworkInner(key, len) {
    var W = len * 100;
    if (key === 'carrier') {
      // 500 x 100 Aircraft Carrier: angled flight deck, runway lines, starboard island, parked jets
      return (
        '<path d="M16 50 L42 14 L468 14 L488 28 L488 72 L468 86 L42 86 Z" fill="#334155" stroke="#94a3b8" stroke-width="3"/>' +
        '<path d="M36 22 L462 22 L478 34 L478 66 L462 78 L36 78 L24 50 Z" fill="#1e293b"/>' +
        '<line x1="56" y1="42" x2="452" y2="42" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.75"/>' +
        '<line x1="70" y1="58" x2="360" y2="30" stroke="#fbbf24" stroke-width="2" stroke-opacity="0.55"/>' +
        // Island superstructure (starboard/bottom side)
        '<rect x="275" y="64" width="84" height="19" rx="4" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="302" y="68" width="22" height="10" rx="2" fill="#0f172a"/>' +
        '<circle cx="342" cy="73" r="4" fill="#38bdf8"/>' +
        // Parked carrier jets
        '<path d="M120 66 L138 62 L134 66 L138 70 Z" fill="#cbd5e1"/>' +
        '<path d="M164 66 L182 62 L178 66 L182 70 Z" fill="#cbd5e1"/>' +
        '<path d="M412 31 L428 27 L425 31 L428 35 Z" fill="#cbd5e1"/>' +
        '<text x="72" y="53" fill="#94a3b8" font-size="13" font-weight="800" font-family="monospace">75</text>'
      );
    }
    if (key === 'battleship') {
      // 400 x 100 Battleship: sharp armored bow, 3 heavy twin-barrel turrets, central bridge
      return (
        '<path d="M12 50 C42 20 88 15 140 15 L350 15 C376 15 390 28 392 50 C390 72 376 85 350 85 L140 85 C88 85 42 80 12 50 Z" fill="#3b495e" stroke="#cbd5e1" stroke-width="3"/>' +
        '<path d="M36 50 C58 29 96 25 144 25 L344 25 C364 25 376 34 378 50 C376 66 364 75 344 75 L144 75 C96 75 58 71 36 50 Z" fill="#273447"/>' +
        // Central bridge & radar
        '<rect x="176" y="30" width="84" height="40" rx="9" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="200" y="38" width="32" height="24" rx="5" fill="#475569" stroke="#e2e8f0" stroke-width="1.5"/>' +
        '<circle cx="216" cy="50" r="6" fill="#38bdf8"/>' +
        // Forward turret A & B
        '<circle cx="98" cy="50" r="13" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="60" y1="45" x2="94" y2="45" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="60" y1="55" x2="94" y2="55" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="144" cy="50" r="12" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="112" y1="46" x2="140" y2="46" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="112" y1="54" x2="140" y2="54" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>' +
        // Aft turret
        '<circle cx="312" cy="50" r="13" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="316" y1="45" x2="352" y2="45" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="316" y1="55" x2="352" y2="55" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/>'
      );
    }
    if (key === 'cruiser') {
      // 300 x 100 Guided-Missile Cruiser: sleek hull, forward gun, missile VLS cells, helipad aft
      return (
        '<path d="M12 50 C36 22 72 18 118 18 L266 18 C282 22 290 34 290 50 C290 66 282 78 266 82 L118 82 C72 82 36 78 12 50 Z" fill="#334155" stroke="#94a3b8" stroke-width="3"/>' +
        '<path d="M34 50 C52 31 82 27 120 27 L260 27 C272 30 278 39 278 50 C278 61 272 70 260 73 L120 73 C82 73 52 69 34 50 Z" fill="#1e293b"/>' +
        // Forward deck turret
        '<circle cx="82" cy="50" r="11" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
        '<line x1="50" y1="50" x2="78" y2="50" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>' +
        // Superstructure & radar
        '<rect x="120" y="32" width="76" height="36" rx="8" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>' +
        '<rect x="140" y="40" width="28" height="20" rx="4" fill="#334155"/>' +
        '<circle cx="176" cy="50" r="5" fill="#38bdf8"/>' +
        // Aft helipad
        '<circle cx="242" cy="50" r="16" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<text x="236" y="55" fill="#fbbf24" font-size="14" font-weight="800" font-family="sans-serif">H</text>'
      );
    }
    if (key === 'sub') {
      // 300 x 100 Attack Submarine: smooth teardrop hull, diving planes, sail/conning tower, stern fins
      return (
        '<path d="M16 50 C16 26 56 20 112 20 L234 24 C264 28 282 38 288 50 C282 62 264 72 234 76 L112 80 C56 80 16 74 16 50 Z" fill="#1e293b" stroke="#64748b" stroke-width="3"/>' +
        '<ellipse cx="144" cy="50" rx="112" ry="20" fill="#29384d"/>' +
        // Bow diving planes
        '<rect x="92" y="10" width="20" height="80" rx="5" fill="#475569" stroke="#94a3b8" stroke-width="2"/>' +
        // Conning tower (sail)
        '<rect x="96" y="34" width="60" height="32" rx="14" fill="#475569" stroke="#cbd5e1" stroke-width="2.5"/>' +
        '<circle cx="116" cy="50" r="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<circle cx="136" cy="50" r="4" fill="#94a3b8"/>' +
        // Stern stabilizer & propeller
        '<path d="M266 26 L286 18 L286 82 L266 74 Z" fill="#475569" stroke="#94a3b8" stroke-width="2"/>'
      );
    }
    // Destroyer (200 x 100): sharp agile hull, bow cannon, compact radar bridge
    return (
      '<path d="M10 50 C34 22 68 18 106 18 L178 22 C188 28 192 38 192 50 C192 62 188 72 178 78 L106 82 C68 82 34 78 10 50 Z" fill="#334155" stroke="#94a3b8" stroke-width="3"/>' +
      '<path d="M30 50 C48 31 74 28 106 28 L172 31 C179 36 182 42 182 50 C182 58 179 64 172 69 L106 72 C74 72 48 69 30 50 Z" fill="#1e293b"/>' +
      '<circle cx="68" cy="50" r="10" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
      '<line x1="40" y1="50" x2="64" y2="50" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="96" y="33" width="54" height="34" rx="7" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>' +
      '<circle cx="122" cy="50" r="6" fill="#38bdf8"/>' +
      '<rect x="160" y="39" width="14" height="22" rx="3" fill="#475569"/>'
    );
  }

  function renderShipSVG(key, len, horiz) {
    var L = len * 100;
    var inner = shipArtworkInner(key, len);
    if (horiz) {
      return '<svg viewBox="0 0 ' + L + ' 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
    }
    // Rotate 90deg clockwise into vertical (100 x L)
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
        id: shipDef.id,
        key: shipDef.key,
        name: shipDef.name,
        len: shipDef.len,
        r: r,
        c: c,
        horiz: horiz,
        cells: cells,
        sunk: false
      });
    }

    function randomFleet() {
      var b = makeBoard();
      SHIPS.forEach(function (s) {
        for (var tries = 0; tries < 400; tries++) {
          var h = Math.random() < 0.5;
          var r = Math.floor(Math.random() * 10);
          var c = Math.floor(Math.random() * 10);
          if (canPlace(b, r, c, s.len, h)) {
            placeShip(b, r, c, s, h);
            break;
          }
        }
      });
      return b;
    }

    var p1 = makeBoard();
    var p2 = makeBoard();
    var phase = 'place1'; // 'place1' | 'place2' | 'wait_online' | 'battle' | 'over'
    var turn = 1;
    var placingIdx = 0;
    var horiz = true;
    var hoverCell = -1;
    var onlineLocalReady = false;
    var onlineRemoteReady = false;
    var localLock = false;
    var aiQueue = [];
    var aiTimer = null;

    function buildAxisMarkup(prefix) {
      return (
        '<div class="bs-board-outer">' +
          '<div class="bs-axis-top"><span></span>' +
            COLS_LABEL.map(function (ch) { return '<span>' + ch + '</span>'; }).join('') +
          '</div>' +
          '<div class="bs-board-row">' +
            '<div class="bs-axis-left">' +
              [1,2,3,4,5,6,7,8,9,10].map(function (n) { return '<span>' + n + '</span>'; }).join('') +
            '</div>' +
            '<div class="bs-ocean" id="' + prefix + '-ocean">' +
              '<div class="bs-grid-cells" id="' + prefix + '-cells"></div>' +
              '<div class="bs-ships-layer" id="' + prefix + '-ships"></div>' +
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
            '<button type="button" class="btn-sm" id="bs-rotate">Xoay tàu: Ngang (R / Space)</button>' +
            '<button type="button" class="btn-sm" id="bs-clear">Xếp lại</button>' +
            '<button type="button" class="btn-sm" id="bs-random">Xếp ngẫu nhiên</button>' +
            '<button type="button" class="btn-sm hidden" id="bs-confirm" style="background:rgba(16,185,129,0.28);border-color:#34d399;color:#fff;">Sẵn sàng chiến đấu ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="bs-layout">' +
          '<div class="board-card">' +
            '<div class="board-card-head"><h4 id="bs-left-title">Hạm đội của bạn</h4><span class="pill-stat" id="bs-left-count">5 tàu</span></div>' +
            buildAxisMarkup('bs-left') +
            '<div class="bs-fleet" id="bs-fleet-left"></div>' +
          '</div>' +
          '<div class="board-card">' +
            '<div class="board-card-head"><h4 id="bs-right-title">Vùng biển đối thủ</h4><span class="pill-stat" id="bs-right-count">5 tàu</span></div>' +
            buildAxisMarkup('bs-right') +
            '<div class="bs-fleet" id="bs-fleet-right"></div>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-overlay hidden" id="bs-curtain" style="position:fixed;"></div>' +
      '</div>';

    var statusEl = container.querySelector('#bs-status');
    var rotateBtn = container.querySelector('#bs-rotate');
    var clearBtn = container.querySelector('#bs-clear');
    var randomBtn = container.querySelector('#bs-random');
    var confirmBtn = container.querySelector('#bs-confirm');
    var leftCells = container.querySelector('#bs-left-cells');
    var leftShips = container.querySelector('#bs-left-ships');
    var leftMarks = container.querySelector('#bs-left-marks');
    var leftOcean = container.querySelector('#bs-left-ocean');
    var rightCells = container.querySelector('#bs-right-cells');
    var rightShips = container.querySelector('#bs-right-ships');
    var rightMarks = container.querySelector('#bs-right-marks');
    var leftTitle = container.querySelector('#bs-left-title');
    var rightTitle = container.querySelector('#bs-right-title');
    var leftCount = container.querySelector('#bs-left-count');
    var rightCount = container.querySelector('#bs-right-count');
    var leftFleet = container.querySelector('#bs-fleet-left');
    var rightFleet = container.querySelector('#bs-fleet-right');
    var curtain = container.querySelector('#bs-curtain');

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

    function updateRotateLabel() {
      rotateBtn.textContent = 'Xoay tàu: ' + (horiz ? 'Ngang' : 'Dọc') + ' (R / Space)';
    }

    function toggleRotate() {
      if (!isPlacing()) return;
      horiz = !horiz;
      updateRotateLabel();
      DuoArena.SFX.click();
      render();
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

    function renderShipSpritesLayer(layerEl, ships, showAll, ghost) {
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
      if (ghost) {
        var gw = (ghost.horiz ? ghost.len : 1) * 10;
        var gh = (ghost.horiz ? 1 : ghost.len) * 10;
        html +=
          '<div class="bs-ship-sprite ' + (ghost.valid ? 'ghost-ok' : 'ghost-bad') + '" style="left:' + (ghost.c * 10) + '%;top:' + (ghost.r * 10) + '%;width:' + gw + '%;height:' + gh + '%;">' +
            renderShipSVG(ghost.key, ghost.len, ghost.horiz) +
          '</div>';
      }
      layerEl.innerHTML = html;
    }

    function renderMarksLayer(layerEl, shots) {
      var html = '';
      for (var i = 0; i < 100; i++) {
        var st = shots[i];
        html += '<div class="bs-mark' + (st === 1 ? ' miss' : (st === 2 ? ' hit' : '')) + '"></div>';
      }
      layerEl.innerHTML = html;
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

    function render() {
      var b = activeBoards();
      var placing = isPlacing();

      rotateBtn.classList.toggle('hidden', !placing);
      clearBtn.classList.toggle('hidden', !placing);
      randomBtn.classList.toggle('hidden', !placing);
      confirmBtn.classList.toggle('hidden', !(placing && b.own.ships.length === SHIPS.length));
      updateRotateLabel();

      if (phase === 'place1') {
        statusEl.textContent = placingIdx < SHIPS.length
          ? ((mode === 'local' ? 'P1 · ' : '') + 'Đặt ' + SHIPS[placingIdx].name + ' (' + SHIPS[placingIdx].len + ' ô) · Nhấn R / Space / Chuột phải để xoay')
          : 'Đã xếp đủ 5 chiến hạm — Nhấn "Sẵn sàng chiến đấu"!';
        statusEl.className = 'status-banner p1';
      } else if (phase === 'place2') {
        statusEl.textContent = placingIdx < SHIPS.length
          ? ('P2 · Đặt ' + SHIPS[placingIdx].name + ' (' + SHIPS[placingIdx].len + ' ô) · R / Space / Chuột phải để xoay')
          : 'P2 đã xếp đủ 5 chiến hạm — Nhấn "Sẵn sàng chiến đấu"!';
        statusEl.className = 'status-banner p2';
      } else if (phase === 'wait_online') {
        statusEl.textContent = 'Đã sẵn sàng! Đang chờ đối thủ xếp tàu...';
        statusEl.className = 'status-banner';
      } else if (phase === 'battle') {
        var myTurn = mode === 'online' ? (turn === myPlayerNum()) : (mode === 'ai' ? turn === 1 : true);
        if (mode === 'local') {
          statusEl.textContent = 'Lượt bắn: Người chơi ' + turn + ' — Chọn ô bên phải để khai hỏa!';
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

      // Build ghost placement ship & preview cells
      var previewSet = {};
      var ghost = null;
      if (placing && hoverCell >= 0 && placingIdx < SHIPS.length) {
        var hr = Math.floor(hoverCell / 10), hc = hoverCell % 10;
        var def = SHIPS[placingIdx];
        var ok = canPlace(b.own, hr, hc, def.len, horiz);
        ghost = { key: def.key, len: def.len, r: hr, c: hc, horiz: horiz, valid: ok };
        for (var k = 0; k < def.len; k++) {
          var pr = horiz ? hr : hr + k;
          var pc = horiz ? hc + k : hc;
          if (pr >= 0 && pr < 10 && pc >= 0 && pc < 10) previewSet[pr * 10 + pc] = ok ? 'ok' : 'bad';
        }
      }

      // Render Own Grid cells
      leftCells.innerHTML = '';
      for (var i = 0; i < 100; i++) {
        var cell = document.createElement('button');
        cell.type = 'button';
        var cls = 'bs-cell';
        if (previewSet[i] === 'ok') cls += ' cell-preview-ok';
        if (previewSet[i] === 'bad') cls += ' cell-preview-bad';
        cell.className = cls;
        if (placing) {
          (function (idx) {
            cell.onmouseenter = function () { hoverCell = idx; render(); };
            cell.onclick = function () { handlePlaceClick(idx); };
          })(i);
        } else {
          cell.disabled = true;
        }
        leftCells.appendChild(cell);
      }

      renderShipSpritesLayer(leftShips, b.own.ships, true, ghost);
      renderMarksLayer(leftMarks, b.own.shots);

      // Render Enemy Grid cells
      rightCells.innerHTML = '';
      var canShoot = phase === 'battle' && !localLock && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === myPlayerNum()));
      for (var j = 0; j < 100; j++) {
        var ecell = document.createElement('button');
        ecell.type = 'button';
        ecell.className = 'bs-cell';
        if (!canShoot || b.enemy.shots[j] !== 0) {
          ecell.disabled = true;
        } else {
          (function (idx) { ecell.onclick = function () { fireAtEnemy(idx); }; })(j);
        }
        rightCells.appendChild(ecell);
      }

      // Show sunken enemy ships during battle, and reveal all ships on game over
      renderShipSpritesLayer(rightShips, b.enemy.ships, phase === 'over', null);
      renderMarksLayer(rightMarks, b.enemy.shots);

      renderFleetChips(leftFleet, b.own, placing ? placingIdx : -1);
      renderFleetChips(rightFleet, b.enemy, -1);
    }

    function handlePlaceClick(idx) {
      var b = activeBoards().own;
      if (placingIdx >= SHIPS.length) return;
      var r = Math.floor(idx / 10), c = idx % 10;
      var def = SHIPS[placingIdx];
      if (!canPlace(b, r, c, def.len, horiz)) {
        DuoArena.toast('Không thể đặt tàu tràn viền hoặc chồng lên tàu khác!', true);
        return;
      }
      placeShip(b, r, c, def, horiz);
      placingIdx++;
      DuoArena.SFX.move();
      render();
    }

    function finishPlacement() {
      DuoArena.SFX.click();
      if (mode === 'ai') {
        p2 = randomFleet();
        phase = 'battle'; turn = 1;
        render();
      } else if (mode === 'local') {
        if (phase === 'place1') {
          placingIdx = 0; hoverCell = -1;
          showPassCurtain('Chuyển máy cho Người chơi 2', 'Người chơi 1 đã xếp xong hạm đội. Đưa máy cho Người chơi 2 xếp tàu.', function () {
            phase = 'place2'; render();
          });
        } else {
          showPassCurtain('Bắt đầu trận Hải Chiến!', 'Đưa máy cho Người chơi 1 khai hỏa lượt đầu tiên.', function () {
            phase = 'battle'; turn = 1; render();
          });
        }
      } else if (mode === 'online') {
        onlineLocalReady = true;
        var own = activeBoards().own;
        DuoArena.Net.send({ type: 'bs_ready', grid: own.grid, ships: own.ships });
        if (onlineRemoteReady) { phase = 'battle'; turn = 1; }
        else { phase = 'wait_online'; }
        render();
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
        ? (winnerNum === 1 ? 'Chúc mừng! Bạn đã đánh chìm toàn bộ hạm đội AI!' : 'Hạm đội của bạn đã bị AI đánh chìm!')
        : mode === 'online'
          ? (winnerNum === myPlayerNum() ? 'Chiến thắng! Bạn đã đánh chìm toàn bộ hạm đội đối thủ!' : 'Đối thủ đã đánh chìm hạm đội của bạn!')
          : ('Người chơi ' + winnerNum + ' giành chiến thắng!');
      statusEl.textContent = msg + ' · Nhấn R để đấu ván mới';
      statusEl.className = 'status-banner win';
      render();
    }

    function fireAtEnemy(idx) {
      var b = activeBoards();
      if (b.enemy.shots[idx] !== 0) return;
      var res = applyShot(b.enemy, idx);
      if (mode === 'online') DuoArena.Net.send({ type: 'bs_shot', idx: idx });
      if (res.won) { endGame(turn); return; }
      if (res.hit) {
        DuoArena.toast(res.sunk ? 'Trúng lớn! Đánh chìm 1 chiến hạm — Bắn tiếp!' : 'Trúng mục tiêu! Bạn được bắn tiếp.');
        render();
        return;
      }
      var nextTurn = turn === 1 ? 2 : 1;
      if (mode === 'local') {
        localLock = true;
        render();
        setTimeout(function () {
          localLock = false;
          showPassCurtain('Lượt của Người chơi ' + nextTurn, 'Bắn trượt! Chuyển máy sang Người chơi ' + nextTurn + '.', function () {
            turn = nextTurn; render();
          });
        }, 620);
      } else if (mode === 'ai') {
        turn = 2; render();
        aiTimer = setTimeout(aiTurn, 580);
      } else {
        turn = nextTurn; render();
      }
    }

    function aiTurn() {
      if (phase !== 'battle' || turn !== 2) return;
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
        var r = Math.floor(idx / 10), c = idx % 10;
        [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function (nb) {
          if (nb[0] >= 0 && nb[0] < 10 && nb[1] >= 0 && nb[1] < 10) {
            var ni = nb[0] * 10 + nb[1];
            if (p1.shots[ni] === 0) aiQueue.push(ni);
          }
        });
      }
      if (res.won) { endGame(2); return; }
      render();
      if (res.hit) aiTimer = setTimeout(aiTurn, 580);
      else { turn = 1; render(); }
    }

    function restart(broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      p1 = makeBoard(); p2 = makeBoard();
      phase = 'place1'; turn = 1; placingIdx = 0; horiz = true; hoverCell = -1;
      onlineLocalReady = false; onlineRemoteReady = false; localLock = false; aiQueue = [];
      curtain.classList.add('hidden');
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'bs_restart' });
    }

    // Button & mouse handlers (blur prevents double-firing with Space!)
    rotateBtn.onclick = function () { rotateBtn.blur(); toggleRotate(); };
    clearBtn.onclick = function () {
      clearBtn.blur();
      if (myPlayerNum() === 1) p1 = makeBoard(); else p2 = makeBoard();
      placingIdx = 0;
      DuoArena.SFX.click();
      render();
    };
    randomBtn.onclick = function () {
      randomBtn.blur();
      var rf = randomFleet();
      if (myPlayerNum() === 1) p1 = rf; else p2 = rf;
      placingIdx = SHIPS.length;
      DuoArena.SFX.click();
      render();
    };
    confirmBtn.onclick = finishPlacement;

    // Right-click on placement ocean rotates immediately!
    leftOcean.addEventListener('contextmenu', function (e) {
      if (isPlacing()) { e.preventDefault(); toggleRotate(); }
    });
    leftOcean.addEventListener('mouseleave', function () {
      if (isPlacing() && hoverCell !== -1) { hoverCell = -1; render(); }
    });

    // Online sync
    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'bs_ready') {
          var enemy = activeBoards().enemy;
          enemy.grid = msg.grid;
          enemy.ships = msg.ships;
          onlineRemoteReady = true;
          if (onlineLocalReady) { phase = 'battle'; turn = 1; }
          render();
        } else if (msg.type === 'bs_shot') {
          var own = activeBoards().own;
          var res = applyShot(own, msg.idx);
          if (res.won) { endGame(myPlayerNum() === 1 ? 2 : 1); return; }
          if (!res.hit) turn = myPlayerNum();
          render();
        } else if (msg.type === 'bs_restart') {
          restart(false);
        }
      });
    }

    render();
    return {
      // Called by app.js BEFORE global shortcuts so R/Space cleanly rotate unlimited times during placement!
      handlesKey: function (e) {
        if (isPlacing() && (e.code === 'KeyR' || e.code === 'Space')) {
          e.preventDefault();
          toggleRotate();
          return true;
        }
        return false;
      },
      restart: function () { restart(true); },
      destroy: function () {
        if (aiTimer) clearTimeout(aiTimer);
      }
    };
  };
})();
