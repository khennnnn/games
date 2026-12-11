(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. CỜ BỐN HÀNG / CONNECT 4 (7×6 · MINIMAX AI · 1 MÁY · 2 MÁY · RANDOM LƯỢT)
     ========================================================================= */
  DuoArena.createConnect4Game = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var COLS = 7, ROWS = 6;
    var grid = new Array(COLS * ROWS).fill(0);
    var firstTurn = 1, turn = 1, winner = 0, winCells = [], hoverCol = -1;
    var rollingTurn = true;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="c4-status">Cờ Bốn Hàng</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(239,68,68,0.5)">' + DuoArena.Players.name(mode, 1, 'Đỏ') + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(234,179,8,0.5)">' + DuoArena.Players.name(mode, 2, 'Vàng') + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="c4-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="c4-wrap"><div class="c4-board" id="c4-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#c4-status');
    var boardEl = container.querySelector('#c4-board');
    var rematchBtn = container.querySelector('#c4-rematch');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < COLS * ROWS; i++) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'c4-cell';
      btn.dataset.col = String(i % COLS);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);

    function dropRow(b, col) {
      for (var r = ROWS - 1; r >= 0; r--) {
        if (b[r * COLS + col] === 0) return r;
      }
      return -1;
    }

    var directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
    var moveOrder = [3, 2, 4, 1, 5, 0, 6];
    var windows = [];
    for (var row = 0; row < ROWS; row++) {
      for (var col = 0; col < COLS; col++) {
        directions.forEach(function (direction) {
          var dr = direction[0], dc = direction[1];
          var endRow = row + 3 * dr, endCol = col + 3 * dc;
          if (endRow < 0 || endRow >= ROWS || endCol < 0 || endCol >= COLS) return;
          var first = row * COLS + col, step = dr * COLS + dc;
          windows.push([first, first + step, first + step * 2, first + step * 3]);
        });
      }
    }

    function findWin(b, index, side, collect) {
      var row = Math.floor(index / COLS), col = index % COLS;
      for (var d = 0; d < directions.length; d++) {
        var dr = directions[d][0], dc = directions[d][1];
        var forward = 0, backward = 0;
        for (var sign = -1; sign <= 1; sign += 2) {
          for (var distance = 1; distance < 4; distance++) {
            var r = row + sign * dr * distance, c = col + sign * dc * distance;
            if (r < 0 || r >= ROWS || c < 0 || c >= COLS || b[r * COLS + c] !== side) break;
            if (sign < 0) backward++;
            else forward++;
          }
        }
        if (forward + backward < 3) continue;
        if (!collect) return true;
        var delta = dr * COLS + dc, start = index - backward * delta;
        return [start, start + delta, start + delta * 2, start + delta * 3];
      }
      return null;
    }

    function evalBoard(b) {
      var score = 0;
      for (var r = 0; r < ROWS; r++) {
        if (b[r * COLS + 3] === 2) score += 7;
        else if (b[r * COLS + 3] === 1) score -= 7;
      }
      for (var i = 0; i < windows.length; i++) {
        var points = windows[i], red = 0, yellow = 0;
        for (var j = 0; j < points.length; j++) {
          if (b[points[j]] === 1) red++;
          else if (b[points[j]] === 2) yellow++;
        }
        if (red === 0) {
          if (yellow === 4) score += 10000;
          else if (yellow === 3) score += 18;
          else if (yellow === 2) score += 4;
        } else if (yellow === 0) {
          if (red === 3) score -= 22;
          else if (red === 2) score -= 4;
        }
      }
      return score;
    }

    function minimax(b, depth, alpha, beta, maxing, lastIndex) {
      var side = maxing ? 2 : 1;
      var lastSide = 3 - side;
      if (lastIndex >= 0 && findWin(b, lastIndex, lastSide, false)) {
        return { col: -1, score: lastSide === 2 ? 100000 + depth : -100000 - depth };
      }
      var firstValid = moveOrder.find(function (c) { return b[c] === 0; });
      if (firstValid === undefined) return { col: -1, score: 0 };
      if (depth === 0) return { col: firstValid, score: evalBoard(b) };

      var best = { col: firstValid, score: maxing ? -Infinity : Infinity };
      for (var i = 0; i < moveOrder.length; i++) {
        var c = moveOrder[i];
        if (b[c] !== 0) continue;
        var index = dropRow(b, c) * COLS + c;
        b[index] = side;
        var score = minimax(b, depth - 1, alpha, beta, !maxing, index).score;
        b[index] = 0;
        if ((maxing && score > best.score) || (!maxing && score < best.score)) {
          best.col = c;
          best.score = score;
        }
        if (maxing) alpha = Math.max(alpha, best.score);
        else beta = Math.min(beta, best.score);
        if (alpha >= beta) break;
      }
      return best;
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function playCol(col, fromNet) {
      if (!Number.isInteger(col) || col < 0 || col >= COLS) return;
      if (winner || rollingTurn) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      var r = dropRow(grid, col);
      if (r < 0) return;

      grid[r * COLS + col] = turn;
      DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'c4_move', col: col });

      var wl = findWin(grid, r * COLS + col, turn, true);
      if (wl) { winner = turn; winCells = wl; DuoArena.SFX.win(); }
      else if (grid.every(function (v) { return v !== 0; })) { winner = 3; }
      else { turn = turn === 1 ? 2 : 1; }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var pick = minimax(grid.slice(), 5, -Infinity, Infinity, true, -1).col;
          if (pick >= 0) playCol(pick, true);
        }, 260);
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Đỏ' : 'Vàng');
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Đỏ' : 'Vàng', 'Chọn cột thả đĩa');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var winSet = {};
      winCells.forEach(function (idx) { winSet[idx] = true; });
      var ok = canInteract();

      for (var i = 0; i < COLS * ROWS; i++) {
        var v = grid[i], c = i % COLS, cell = cells[i];
        cell.className = 'c4-cell' + (winSet[i] ? ' win' : '') + (ok && c === hoverCol ? ' col-hover' : '');
        cell.disabled = !ok || grid[c] !== 0;
        if (cell.dataset.v !== String(v)) {
          cell.innerHTML = v ? '<span class="c4-disc p' + v + '"></span>' : '';
          cell.dataset.v = String(v);
        }
      }
    }

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      grid = new Array(COLS * ROWS).fill(0);
      turn = startTurn || firstTurn; winner = 0; winCells = []; hoverCol = -1;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'c4_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var pick = minimax(grid.slice(), 5, -Infinity, Infinity, true, -1).col;
          if (pick >= 0) playCol(pick, true);
        }, 280);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: netRole === 'host',
      prefix: 'c4',
      p1Label: DuoArena.Players.name(mode, 1, 'Đỏ'),
      p2Label: DuoArena.Players.name(mode, 2, 'Vàng'),
      onDone: function (w) {
        firstTurn = w;
        rollingTurn = false;
        restart(false, w);
      }
    });

    function highlightColumn(nextCol) {
      if (hoverCol === nextCol) return;
      var previousCol = hoverCol;
      hoverCol = nextCol;
      var show = canInteract();
      for (var row = 0; row < ROWS; row++) {
        if (previousCol >= 0) cells[row * COLS + previousCol].classList.remove('col-hover');
        if (nextCol >= 0 && show) cells[row * COLS + nextCol].classList.add('col-hover');
      }
    }

    boardEl.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var b = e.target.closest('.c4-cell');
      highlightColumn(b ? Number(b.dataset.col) : -1);
    });
    boardEl.addEventListener('pointerleave', function () { highlightColumn(-1); });
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.c4-cell');
      if (!b || b.disabled) return;
      playCol(Number(b.dataset.col), false);
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'c4_move') playCol(msg.col, true);
        else if (msg.type === 'c4_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    render();
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     2. CỜ GÁNH VIỆT NAM (5×5 · LUẬT GÁNH + VÂY CHẸT · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createCoGanhGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var board = new Array(25).fill(0);
    var firstTurn = 1, turn = 1, winner = 0, selected = -1, lastMove = null;
    var rollingTurn = true;
    var aiTimer = null;

    // Adjacency graph for 5x5 Co Ganh (diagonals exist when (r+c)%2 === 0)
    var ADJ = [];
    for (var idx = 0; idx < 25; idx++) {
      var r = Math.floor(idx / 5), c = idx % 5;
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      if ((r + c) % 2 === 0) dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      var nb = [];
      dirs.forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) nb.push(nr * 5 + nc);
      });
      ADJ.push(nb);
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="cg-status">Cờ Gánh Việt Nam</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="cg-c1">8</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="cg-c2">8</strong></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="cg-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="cg-wrap"><div class="cg-card" id="cg-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#cg-status');
    var boardEl = container.querySelector('#cg-board');
    var c1El = container.querySelector('#cg-c1');
    var c2El = container.querySelector('#cg-c2');
    var rematchBtn = container.querySelector('#cg-rematch');

    function initBoard() {
      board = new Array(25).fill(0);
      // Top side (P2 - Blue): 8 pieces
      [0,1,2,3,4,5,9,10].forEach(function (i) { board[i] = 2; });
      // Bottom side (P1 - Orange): 8 pieces
      [14,15,19,20,21,22,23,24].forEach(function (i) { board[i] = 1; });
      turn = 1; winner = 0; selected = -1; lastMove = null;
    }

    function applyCaptures(b, dest, side) {
      var opp = side === 1 ? 2 : 1;
      var flipped = 0;
      var r = Math.floor(dest / 5), c = dest % 5;

      // 1. Gánh (Sandwich): opposite neighbors along any line passing through dest
      var pairs = [[[-1,0],[1,0]], [[0,-1],[0,1]]];
      if ((r + c) % 2 === 0) pairs.push([[-1,-1],[1,1]], [[-1,1],[1,-1]]);
      pairs.forEach(function (pr) {
        var r1 = r + pr[0][0], c1 = c + pr[0][1];
        var r2 = r + pr[1][0], c2 = c + pr[1][1];
        if (r1 >= 0 && r1 < 5 && c1 >= 0 && c1 < 5 && r2 >= 0 && r2 < 5 && c2 >= 0 && c2 < 5) {
          var i1 = r1 * 5 + c1, i2 = r2 * 5 + c2;
          if (b[i1] === opp && b[i2] === opp) {
            b[i1] = side; b[i2] = side; flipped += 2;
          }
        }
      });

      // 2. Chẹt / Vây: opponent connected components with ZERO empty liberties convert to side
      var visited = new Array(25).fill(false);
      for (var i = 0; i < 25; i++) {
        if (b[i] !== opp || visited[i]) continue;
        var q = [i], comp = [], hasLib = false;
        visited[i] = true;
        while (q.length > 0) {
          var cur = q.shift();
          comp.push(cur);
          var nbs = ADJ[cur];
          for (var k = 0; k < nbs.length; k++) {
            var ni = nbs[k];
            if (b[ni] === 0) hasLib = true;
            else if (b[ni] === opp && !visited[ni]) { visited[ni] = true; q.push(ni); }
          }
        }
        if (!hasLib) {
          comp.forEach(function (ci) { b[ci] = side; flipped++; });
        }
      }
      return flipped;
    }

    function allMoves(b, side) {
      var list = [];
      for (var i = 0; i < 25; i++) {
        if (b[i] !== side) continue;
        var nbs = ADJ[i];
        for (var k = 0; k < nbs.length; k++) {
          if (b[nbs[k]] === 0) list.push({ from: i, to: nbs[k] });
        }
      }
      return list;
    }

    function countPieces(b) {
      var a = 0, c = 0;
      for (var i = 0; i < 25; i++) { if (b[i] === 1) a++; else if (b[i] === 2) c++; }
      return { p1: a, p2: c };
    }

    function pickAIMove() {
      var moves = allMoves(board, 2);
      if (moves.length === 0) return null;
      var best = moves[0], bestSc = -99999;
      moves.forEach(function (mv) {
        var nb = board.slice();
        nb[mv.from] = 0; nb[mv.to] = 2;
        var gained = applyCaptures(nb, mv.to, 2);
        // Check worst reply from opponent (1-ply lookahead)
        var oppBestGain = 0;
        var oppMoves = allMoves(nb, 1);
        for (var j = 0; j < oppMoves.length; j++) {
          var ob = nb.slice();
          ob[oppMoves[j].from] = 0; ob[oppMoves[j].to] = 1;
          var g = applyCaptures(ob, oppMoves[j].to, 1);
          if (g > oppBestGain) oppBestGain = g;
        }
        var centerBonus = (mv.to === 12 ? 3 : ((Math.floor(mv.to / 5) >= 1 && Math.floor(mv.to / 5) <= 3 && mv.to % 5 >= 1 && mv.to % 5 <= 3) ? 1.5 : 0));
        var sc = gained * 28 - oppBestGain * 22 + centerBonus + Math.random() * 1.2;
        if (sc > bestSc) { bestSc = sc; best = mv; }
      });
      return best;
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function executeMove(from, to, fromNet) {
      if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= 25 || to < 0 || to >= 25) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (winner || rollingTurn || board[from] !== turn || board[to] !== 0 || ADJ[from].indexOf(to) === -1) return;
      board[from] = 0; board[to] = turn;
      var flipped = applyCaptures(board, to, turn);
      lastMove = { from: from, to: to };
      selected = -1;
      if (flipped > 0) {
        DuoArena.SFX.gem();
        DuoArena.toast('Gánh / Chẹt thành công +' + flipped + ' quân!');
      } else {
        DuoArena.SFX.move();
      }
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'cg_move', from: from, to: to });

      var cnt = countPieces(board);
      var next = turn === 1 ? 2 : 1;
      if (cnt.p1 === 0) { winner = 2; DuoArena.SFX.win(); }
      else if (cnt.p2 === 0) { winner = 1; DuoArena.SFX.win(); }
      else if (allMoves(board, next).length === 0) { winner = turn; DuoArena.SFX.win(); }
      else { turn = next; }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) executeMove(mv.from, mv.to, true);
        }, 360);
      }
    }

    function render() {
      var cnt = countPieces(board);
      c1El.textContent = String(cnt.p1); c2El.textContent = String(cnt.p2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam' : 'Xanh', 'Chọn quân để đi');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var PAD = 50, STEP = 100, SIZE = PAD * 2 + 4 * STEP;
      var ok = canInteract();
      var destSet = {};
      if (ok && selected >= 0) {
        ADJ[selected].forEach(function (ni) { if (board[ni] === 0) destSet[ni] = true; });
      }

      var parts = ['<svg class="cg-svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" xmlns="http://www.w3.org/2000/svg">'];
      // Grid lines + diagonals
      parts.push('<g stroke="#4c3575" stroke-width="3">');
      for (var i = 0; i < 5; i++) {
        var pos = PAD + i * STEP;
        parts.push('<line x1="' + PAD + '" y1="' + pos + '" x2="' + (PAD + 4 * STEP) + '" y2="' + pos + '"/>');
        parts.push('<line x1="' + pos + '" y1="' + PAD + '" x2="' + pos + '" y2="' + (PAD + 4 * STEP) + '"/>');
      }
      parts.push('<line x1="' + PAD + '" y1="' + PAD + '" x2="' + (PAD + 4 * STEP) + '" y2="' + (PAD + 4 * STEP) + '"/>');
      parts.push('<line x1="' + (PAD + 4 * STEP) + '" y1="' + PAD + '" x2="' + PAD + '" y2="' + (PAD + 4 * STEP) + '"/>');
      parts.push('<line x1="' + (PAD + 2 * STEP) + '" y1="' + PAD + '" x2="' + PAD + '" y2="' + (PAD + 2 * STEP) + '"/>');
      parts.push('<line x1="' + PAD + '" y1="' + (PAD + 2 * STEP) + '" x2="' + (PAD + 2 * STEP) + '" y2="' + (PAD + 4 * STEP) + '"/>');
      parts.push('<line x1="' + (PAD + 2 * STEP) + '" y1="' + (PAD + 4 * STEP) + '" x2="' + (PAD + 4 * STEP) + '" y2="' + (PAD + 2 * STEP) + '"/>');
      parts.push('<line x1="' + (PAD + 4 * STEP) + '" y1="' + (PAD + 2 * STEP) + '" x2="' + (PAD + 2 * STEP) + '" y2="' + PAD + '"/>');
      parts.push('</g>');

      if (lastMove) {
        var fx = PAD + (lastMove.from % 5) * STEP, fy = PAD + Math.floor(lastMove.from / 5) * STEP;
        var tx = PAD + (lastMove.to % 5) * STEP, ty = PAD + Math.floor(lastMove.to / 5) * STEP;
        parts.push('<line x1="' + fx + '" y1="' + fy + '" x2="' + tx + '" y2="' + ty + '" stroke="#fde047" stroke-opacity="0.45" stroke-width="6" stroke-dasharray="8 6"/>');
      }

      for (var n = 0; n < 25; n++) {
        var cx = PAD + (n % 5) * STEP, cy = PAD + Math.floor(n / 5) * STEP;
        var v = board[n];
        parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#6b529c"/>');
        if (destSet[n]) {
          parts.push('<circle class="cg-node" data-cg="' + n + '" cx="' + cx + '" cy="' + cy + '" r="18" fill="rgba(52,211,153,0.28)" stroke="#34d399" stroke-width="3"/>');
        }
        if (v) {
          var fill = v === 1 ? '#ea580c' : '#0284c7';
          var stroke = n === selected ? '#fde047' : (v === 1 ? '#fed7aa' : '#bae6fd');
          var sw = n === selected ? 5 : 3;
          parts.push('<circle class="cg-node" data-cg="' + n + '" cx="' + cx + '" cy="' + cy + '" r="24" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
          parts.push('<circle cx="' + (cx - 6) + '" cy="' + (cy - 6) + '" r="5" fill="rgba(255,255,255,0.3)" pointer-events="none"/>');
        } else if (destSet[n]) {
          parts.push('<circle class="cg-node" data-cg="' + n + '" cx="' + cx + '" cy="' + cy + '" r="30" fill="transparent"/>');
        }
      }
      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    boardEl.addEventListener('click', function (e) {
      if (!canInteract()) return;
      var el = e.target.closest('[data-cg]');
      if (!el) return;
      var idx = Number(el.dataset.cg);
      if (board[idx] === turn) {
        selected = selected === idx ? -1 : idx;
        DuoArena.SFX.click();
        render();
      } else if (selected >= 0 && board[idx] === 0 && ADJ[selected].indexOf(idx) !== -1) {
        executeMove(selected, idx, false);
      }
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      initBoard();
      turn = (startTurn === 1 || startTurn === 2) ? startTurn : firstTurn;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'cg_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) executeMove(mv.from, mv.to, true);
        }, 360);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: netRole === 'host',
      prefix: 'cg',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      onDone: function (w) {
        firstTurn = w;
        rollingTurn = false;
        restart(false, w);
      }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'cg_move') executeMove(msg.from, msg.to, true);
        else if (msg.type === 'cg_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    initBoard(); render();
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     3. ĐẤU SUMO NEON (VÕ ĐÀI THU HẸP · DASH HÚC · AI · 1 MÁY · 2 MÁY ONLINE)
     ========================================================================= */
  DuoArena.createSumoGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 960, H = 600, CX = W / 2, CY = H / 2, PR = 32, WIN_SCORE = 5;
    var ringR = 258, s1 = 0, s2 = 0, winner = 0, roundWait = 0.5;
    var p1 = null, p2 = null;
    var particles = [], rings = [], keys = {};
    var remoteIn = { u: 0, d: 0, l: 0, r: 0, dash: 0 };
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="sm-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="sm-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
              (mode === 'local' ? 'Người chơi 1: WASD + Space (Húc) · Người chơi 2: Mũi tên + Enter' : 'Di chuyển: WASD / Mũi tên · Húc Dash: Space / Enter') +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="sm-wrap">' +
          '<canvas id="sm-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="sm-overlay"></div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls dual-dpad">' +
              '<div class="touch-cluster">' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn fire" data-smbtn="KeyW">▲</button><span></span>' +
                  '<button type="button" class="touch-btn fire" data-smbtn="KeyA">◀</button>' +
                  '<button type="button" class="touch-btn fire" data-smbtn="KeyS">▼</button>' +
                  '<button type="button" class="touch-btn fire" data-smbtn="KeyD">▶</button>' +
                '</div>' +
                '<button type="button" class="touch-btn fire touch-fire-mini" data-smbtn="Space">⚡</button>' +
              '</div>' +
              '<div class="touch-cluster">' +
                '<button type="button" class="touch-btn water touch-fire-mini" data-smbtn="Enter">⚡</button>' +
                '<div class="touch-dpad">' +
                  '<span></span><button type="button" class="touch-btn water" data-smbtn="ArrowUp">▲</button><span></span>' +
                  '<button type="button" class="touch-btn water" data-smbtn="ArrowLeft">◀</button>' +
                  '<button type="button" class="touch-btn water" data-smbtn="ArrowDown">▼</button>' +
                  '<button type="button" class="touch-btn water" data-smbtn="ArrowRight">▶</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls">' +
              '<div class="touch-dpad">' +
                '<span></span><button type="button" class="touch-btn fire" data-smbtn="KeyW">▲</button><span></span>' +
                '<button type="button" class="touch-btn fire" data-smbtn="KeyA">◀</button>' +
                '<button type="button" class="touch-btn fire" data-smbtn="KeyS">▼</button>' +
                '<button type="button" class="touch-btn fire" data-smbtn="KeyD">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big" data-smbtn="Space">⚡ HÚC</button>' +
            '</div>') +
      '</div>';

    var canvas = container.querySelector('#sm-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#sm-overlay');
    var s1El = container.querySelector('#sm-s1');
    var s2El = container.querySelector('#sm-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#sm-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function burst(x, y, col, n) {
      for (var i = 0; i < (n || 20); i++) {
        var a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 260;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, max: 0.45, col: col, r: 3 + Math.random() * 3 });
      }
      rings.push({ x: x, y: y, r: 14, maxR: 85, col: col, life: 0.32, max: 0.32 });
    }

    function resetRound() {
      ringR = 258; roundWait = 0.55; particles = []; rings = [];
      p1 = { x: CX - 115, y: CY, vx: 0, vy: 0, fx: 1, fy: 0, dashCd: 0, dashTime: 0 };
      p2 = { x: CX + 115, y: CY, vx: 0, vy: 0, fx: -1, fy: 0, dashCd: 0, dashTime: 0 };
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0; particles = [];
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'sm_restart' });
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Cam' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="sm-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#sm-rematch').onclick = function () { restartMatch(true); };
    }

    function applyFighter(p, inp, dt) {
      if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
      if (p.dashTime > 0) p.dashTime = Math.max(0, p.dashTime - dt);
      var ax = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      var ay = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
      var len = Math.hypot(ax, ay);
      if (len > 0) { ax /= len; ay /= len; p.fx = ax; p.fy = ay; }

      if (inp.dash && p.dashCd <= 0) {
        p.vx += p.fx * 540; p.vy += p.fy * 540;
        p.dashCd = 1.65; p.dashTime = 0.22;
        DuoArena.SFX.bounce();
        burst(p.x, p.y, '#fde047', 10);
      }

      p.vx += ax * 1050 * dt;
      p.vy += ay * 1050 * dt;
      var drag = Math.pow(0.06, dt);
      p.vx *= drag; p.vy *= drag;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }

    function computeAI() {
      var distCenter = Math.hypot(p2.x - CX, p2.y - CY);
      var tx = p1.x, ty = p1.y;
      // If dangerously close to edge, recover toward center first
      if (distCenter > ringR - 64) { tx = CX; ty = CY; }
      var dx = tx - p2.x, dy = ty - p2.y;
      var distOpp = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      var shouldDash = p2.dashCd <= 0 && distOpp < 165 && distCenter < ringR - 55;
      return {
        l: dx < -14 ? 1 : 0, r: dx > 14 ? 1 : 0,
        u: dy < -14 ? 1 : 0, d: dy > 14 ? 1 : 0,
        dash: shouldDash ? 1 : 0
      };
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.92; pt.vy *= 0.92; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var r = rings.length - 1; r >= 0; r--) {
        rings[r].life -= dt;
        if (rings[r].life <= 0) rings.splice(r, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendIn) stepPhysics.sendIn = DuoArena.createInputSender('sm_in', 150);
        var gi = {
          u: (keys['ArrowUp'] || keys['KeyW']) ? 1 : 0, d: (keys['ArrowDown'] || keys['KeyS']) ? 1 : 0,
          l: (keys['ArrowLeft'] || keys['KeyA']) ? 1 : 0, r: (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0,
          dash: (keys['Space'] || keys['Enter']) ? 1 : 0
        };
        stepPhysics.sendIn(gi);
        if (!winner) {
          applyFighter(p2, gi, dt);
          DuoArena.reconcile(p2, p2.tx, p2.ty, dt, !!(gi.u || gi.d || gi.l || gi.r || gi.dash), 170);
        }
        if (typeof p1.tx === 'number') {
          if (Math.hypot(p1.tx - p1.x, p1.ty - p1.y) > 160) { p1.x = p1.tx; p1.y = p1.ty; }
          else { p1.x = DuoArena.smooth(p1.x, p1.tx, dt, 24); p1.y = DuoArena.smooth(p1.y, p1.ty, dt, 24); }
        }
        if (typeof ringR === 'number' && typeof stepPhysics.tRingR === 'number') {
          ringR = DuoArena.smooth(ringR, stepPhysics.tRingR, dt, 12);
        }
        return;
      }

      if (winner) return;
      if (roundWait > 0) { roundWait -= dt; return; }

      ringR = Math.max(120, ringR - 6.5 * dt);

      var i1 = {
        u: (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp'])) ? 1 : 0,
        d: (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown'])) ? 1 : 0,
        l: (keys['KeyA'] || (mode !== 'local' && keys['ArrowLeft'])) ? 1 : 0,
        r: (keys['KeyD'] || (mode !== 'local' && keys['ArrowRight'])) ? 1 : 0,
        dash: (keys['Space'] || (mode !== 'local' && keys['Enter'])) ? 1 : 0
      };
      var i2 = mode === 'local'
        ? { u: keys['ArrowUp'] ? 1 : 0, d: keys['ArrowDown'] ? 1 : 0, l: keys['ArrowLeft'] ? 1 : 0, r: keys['ArrowRight'] ? 1 : 0, dash: keys['Enter'] ? 1 : 0 }
        : (mode === 'ai' ? computeAI() : remoteIn);

      applyFighter(p1, i1, dt);
      applyFighter(p2, i2, dt);

      // Fighter-to-fighter elastic collision with extra knockback if dashing
      var dx = p2.x - p1.x, dy = p2.y - p1.y, dist = Math.hypot(dx, dy);
      if (dist < PR * 2 && dist > 0.001) {
        var nx = dx / dist, ny = dy / dist;
        var overlap = (PR * 2 - dist) * 0.52;
        p1.x -= nx * overlap; p1.y -= ny * overlap;
        p2.x += nx * overlap; p2.y += ny * overlap;
        var rvx = p2.vx - p1.vx, rvy = p2.vy - p1.vy;
        var vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          var boost1 = p1.dashTime > 0 ? 1.55 : 1;
          var boost2 = p2.dashTime > 0 ? 1.55 : 1;
          var imp = -1.72 * vn + 140;
          p1.vx -= nx * imp * 0.52 * boost2; p1.vy -= ny * imp * 0.52 * boost2;
          p2.vx += nx * imp * 0.52 * boost1; p2.vy += ny * imp * 0.52 * boost1;
          DuoArena.SFX.hit();
          burst((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, '#fde047', 14);
        }
      }

      // Check Ring-Out!
      var out1 = Math.hypot(p1.x - CX, p1.y - CY) > ringR + PR * 0.35;
      var out2 = Math.hypot(p2.x - CX, p2.y - CY) > ringR + PR * 0.35;
      var scoredNow = false;
      if (out1 || out2) {
        scoredNow = true;
        DuoArena.SFX.goal();
        if (out1 && out2) { DuoArena.toast('Cùng văng khỏi đài — Hòa hiệp!'); resetRound(); }
        else if (out1) {
          s2++; s2El.textContent = String(s2); burst(p1.x, p1.y, '#fb923c', 30);
          if (s2 >= WIN_SCORE) showWin(2); else resetRound();
        } else {
          s1++; s1El.textContent = String(s1); burst(p2.x, p2.y, '#38bdf8', 30);
          if (s1 >= WIN_SCORE) showWin(1); else resetRound();
        }
      }

      if (isHost) {
        netAccum += dt;
        if (scoredNow || winner || netAccum >= 0.025) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'sm_st', s1: s1, s2: s2, win: winner, r: Math.round(ringR), force: (scoredNow || winner) ? 1 : 0,
            p1: [Math.round(p1.x), Math.round(p1.y), +p1.fx.toFixed(2), +p1.fy.toFixed(2), +(p1.dashCd).toFixed(2), p1.dashTime > 0 ? 1 : 0],
            p2: [Math.round(p2.x), Math.round(p2.y), +p2.fx.toFixed(2), +p2.fy.toFixed(2), +(p2.dashCd).toFixed(2), p2.dashTime > 0 ? 1 : 0]
          });
        }
      }
    }

    function drawSumo(p, col, rim) {
      DuoArena.Sprites.drawSumo(ctx, { x: p.x, y: p.y, r: PR, fx: p.fx, fy: p.fy, col: col, dash: p.dashTime > 0 });
      var readyFrac = Math.max(0, 1 - p.dashCd / 1.65);
      ctx.save();
      ctx.strokeStyle = readyFrac >= 1 ? '#fde047' : 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, PR + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * readyFrac); ctx.stroke();
      ctx.restore();
    }

    var _smOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var smFloorCache = _smOff.canvas;
    (function bakeSumoFloor() {
      var sc = _smOff.ctx;
      var fl = sc.createRadialGradient(CX, CY, 120, CX, CY, 520);
      fl.addColorStop(0, '#462d1c'); fl.addColorStop(1, '#1c120b');
      sc.fillStyle = fl; sc.fillRect(0, 0, W, H);
      sc.strokeStyle = 'rgba(251, 191, 36, 0.08)'; sc.lineWidth = 1.5;
      for (var gy = 60; gy < H; gy += 60) { sc.beginPath(); sc.moveTo(0, gy); sc.lineTo(W, gy); sc.stroke(); }
    })();
    var sumoClayGrad = ctx.createRadialGradient(CX - 30, CY - 30, 20, CX, CY, 258);
    sumoClayGrad.addColorStop(0, '#ecd3a3'); sumoClayGrad.addColorStop(0.75, '#d7b274'); sumoClayGrad.addColorStop(1, '#b6894b');

    function render() {
      ctx.drawImage(smFloorCache, 0, 0, W, H);

      // Golden clay Dohyo sand ring
      ctx.save();
      var clay = sumoClayGrad;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath(); ctx.arc(CX + 4, CY + 8, ringR + 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = clay;
      ctx.beginPath(); ctx.arc(CX, CY, ringR, 0, Math.PI * 2); ctx.fill();

      // Shikiri starting lines
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(CX - 48, CY - 36, 6, 72);
      ctx.fillRect(CX + 42, CY - 36, 6, 72);

      // Braided straw Tawara border (flashes crimson when shrinking tight!)
      ctx.strokeStyle = ringR < 165 ? '#e11d48' : '#92400e';
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(CX, CY, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ringR < 165 ? '#fda4af' : '#f59e0b';
      ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.arc(CX, CY, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      rings.forEach(function (rg) {
        var frac = 1 - rg.life / rg.max;
        ctx.save(); ctx.globalAlpha = (1 - frac) * 0.7; ctx.strokeStyle = rg.col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * frac, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });

      drawSumo(p1, '#ea580c', '#fed7aa');
      drawSumo(p2, '#0284c7', '#bae6fd');

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    var keyCtrl = DuoArena.createKeyInput(keys);

    var smTouchCleanups = [];
    container.querySelectorAll('[data-smbtn]').forEach(function (btn) {
      var kc = btn.dataset.smbtn;
      smTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { keys[kc] = true; }, function () { keys[kc] = false; }));
    });

    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'sm_in') { remoteIn = msg; }
        else if (isGuest && msg.type === 'sm_st') {
          if (msg.s1 !== s1 || msg.s2 !== s2) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal(); }
          stepPhysics.tRingR = msg.r || ringR;
          p1.tx = msg.p1[0]; p1.ty = msg.p1[1]; p1.fx = msg.p1[2]; p1.fy = msg.p1[3]; p1.dashCd = msg.p1[4]; p1.dashTime = msg.p1[5] ? 0.1 : 0;
          p2.tx = msg.p2[0]; p2.ty = msg.p2[1]; p2.fx = msg.p2[2]; p2.fy = msg.p2[3]; if (msg.p2[4] > 0 || p2.dashCd <= 0.15) p2.dashCd = msg.p2[4]; p2.dashTime = msg.p2[5] ? 0.1 : p2.dashTime;
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'sm_restart') restartMatch(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now; accum += dt;
      while (accum >= 1 / 60) { stepPhysics(1 / 60); accum -= 1 / 60; }
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize(); resetRound(); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        smTouchCleanups.forEach(function (fn) { fn(); });
        keyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. BÓNG BÀN NEON / CYBER PONG (XOÁY BÓNG · AI 3 CẤP · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createPongGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var W = 1040, H = 560, PAD_W = 16, PAD_H = 112, BR = 11, WIN_SCORE = 7;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, serveWait = 0.6;
    var p1 = { y: H / 2, vy: 0, ty: null };
    var p2 = { y: H / 2, vy: 0, ty: null };
    var ball = { x: W / 2, y: H / 2, vx: 440, vy: 120, spin: 0 };
    var trail = [], particles = [], keys = {}, pointers = new Map();
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, netAccum = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(239,68,68,0.5)">' + DuoArena.Players.name(mode, 1, 'Đỏ') + ': <strong id="pg-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(20,184,166,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="pg-s2">0</strong></span>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_SCORE + '</strong> thắng</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-pgai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-pgai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-pgai="hard">Khó</button>'
              : '<span class="status-banner ' + (isGuest ? 'p2' : 'p1') + '">' +
                  (mode === 'local' ? 'Chung 1 máy: W/S vs ↑/↓' : 'Điều khiển: Chuột hoặc W S / ↑ ↓') +
                '</span>') +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="pg-wrap">' +
          '<canvas id="pg-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="pg-overlay"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#pg-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#pg-overlay');
    var s1El = container.querySelector('#pg-s1');
    var s2El = container.querySelector('#pg-s2');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#pg-wrap'), W, H, { hasControls: false, maxScale: 1.35 });
    }

    function burst(x, y, col, n) {
      for (var i = 0; i < (n || 14); i++) {
        var a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 220;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, max: 0.4, col: col, r: 2.5 + Math.random() * 2.5 });
      }
    }

    function clampY(y) { return Math.max(PAD_H / 2 + 12, Math.min(H - PAD_H / 2 - 12, y)); }

    function resetRally(dir) {
      ball.x = W / 2; ball.y = H / 2;
      var ang = (Math.random() - 0.5) * 0.7;
      var spd = 410;
      ball.vx = Math.cos(ang) * spd * (dir || (Math.random() < 0.5 ? 1 : -1));
      ball.vy = Math.sin(ang) * spd;
      ball.spin = 0;
      trail = []; serveWait = 0.55;
    }

    function restartMatch(broadcast) {
      s1 = 0; s2 = 0; winner = 0;
      p1.y = H / 2; p2.y = H / 2; p1.ty = null; p2.ty = null;
      s1El.textContent = '0'; s2El.textContent = '0';
      overlay.classList.add('hidden');
      resetRally(1);
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'pg_restart' });
    }

    function showWin(who) {
      winner = who;
      DuoArena.SFX.win();
      var title = DuoArena.Players.win(mode, who, isGuest ? 2 : 1, who === 1 ? 'Đỏ' : 'Xanh');
      overlay.innerHTML =
        '<div class="overlay-panel"><h3>' + title + '</h3><p>Tỷ số chung cuộc: <strong>' + s1 + ' — ' + s2 + '</strong></p>' +
        '<div class="overlay-actions"><button type="button" class="btn-primary" id="pg-rematch">Đấu lại ngay</button></div></div>';
      overlay.classList.remove('hidden');
      overlay.querySelector('#pg-rematch').onclick = function () { restartMatch(true); };
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      var kSpd = 610;
      if (isGuest) {
        var gdy = (keys['ArrowDown'] || keys['KeyS'] ? 1 : 0) - (keys['ArrowUp'] || keys['KeyW'] ? 1 : 0);
        if (gdy) { p2.ty = null; p2.y = clampY(p2.y + gdy * kSpd * dt); }
        else if (p2.ty !== null) p2.y = clampY(p2.y + (p2.ty - p2.y) * 0.35);
        if (typeof p1.gty === 'number') p1.y = DuoArena.smooth(p1.y, p1.gty, dt, 24);
        if (typeof ball.tx === 'number') {
          if (typeof ball.tvx === 'number') {
            ball.x += ball.tvx * dt; ball.y += ball.tvy * dt;
            if (ball.y < BR + 10) { ball.y = BR + 10; ball.tvy = Math.abs(ball.tvy); }
            if (ball.y > H - BR - 10) { ball.y = H - BR - 10; ball.tvy = -Math.abs(ball.tvy); }
          }
          if (Math.hypot(ball.tx - ball.x, ball.ty - ball.y) > 160) { ball.x = ball.tx; ball.y = ball.ty; }
          else { ball.x = DuoArena.smooth(ball.x, ball.tx, dt, 24); ball.y = DuoArena.smooth(ball.y, ball.ty, dt, 24); }
          trail.push({ x: ball.x, y: ball.y });
          if (trail.length > 14) trail.shift();
        }
        var ry2 = Math.round(p2.y);
        netAccum += dt;
        if ((ry2 !== stepPhysics.ly && netAccum >= 0.016) || netAccum >= 0.18) {
          netAccum = 0; stepPhysics.ly = ry2;
          DuoArena.Net.send({ type: 'pg_in', y: ry2 });
        }
        return;
      }

      if (winner) return;
      var scoredNow = false;

      // Move P1
      var oy1 = p1.y;
      var dy1 = (keys['KeyS'] || (mode !== 'local' && keys['ArrowDown']) ? 1 : 0) - (keys['KeyW'] || (mode !== 'local' && keys['ArrowUp']) ? 1 : 0);
      if (dy1) { p1.ty = null; p1.y = clampY(p1.y + dy1 * kSpd * dt); }
      else if (p1.ty !== null) p1.y = clampY(p1.y + (p1.ty - p1.y) * 0.38);
      p1.vy = (p1.y - oy1) / dt;

      // Move P2
      var oy2 = p2.y;
      if (mode === 'local') {
        var dy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        if (dy2) { p2.ty = null; p2.y = clampY(p2.y + dy2 * kSpd * dt); }
        else if (p2.ty !== null) p2.y = clampY(p2.y + (p2.ty - p2.y) * 0.38);
      } else if (mode === 'ai') {
        var aiSpd = aiLevel === 'easy' ? 320 : (aiLevel === 'hard' ? 670 : 485);
        var aimY = ball.vx > 0 ? ball.y : H / 2;
        var diff = aimY - p2.y;
        if (Math.abs(diff) > 10) p2.y = clampY(p2.y + Math.sign(diff) * Math.min(Math.abs(diff), aiSpd * dt));
      } else if (p2.ty !== null) {
        p2.y = clampY(p2.y + (p2.ty - p2.y) * 0.45);
      }
      p2.vy = (p2.y - oy2) / dt;

      if (serveWait > 0) {
        serveWait -= dt;
      } else {
        ball.vy += ball.spin * dt;
        ball.spin *= Math.pow(0.55, dt);
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (ball.y < BR + 10) { ball.y = BR + 10; ball.vy = Math.abs(ball.vy); DuoArena.SFX.puck(); }
        if (ball.y > H - BR - 10) { ball.y = H - BR - 10; ball.vy = -Math.abs(ball.vy); DuoArena.SFX.puck(); }

        // Left paddle collision
        var p1x = 42;
        if (ball.vx < 0 && ball.x - BR <= p1x + PAD_W && ball.x + BR >= p1x && Math.abs(ball.y - p1.y) <= PAD_H / 2 + BR) {
          ball.x = p1x + PAD_W + BR;
          var rel1 = (ball.y - p1.y) / (PAD_H / 2);
          var spd1 = Math.min(840, Math.hypot(ball.vx, ball.vy) * 1.04 + 12);
          var ang1 = rel1 * 1.02;
          ball.vx = Math.abs(Math.cos(ang1) * spd1);
          ball.vy = Math.sin(ang1) * spd1 + p1.vy * 0.22;
          ball.spin = p1.vy * 0.35;
          DuoArena.SFX.puck();
          burst(ball.x, ball.y, '#fb923c', 10);
        }

        // Right paddle collision
        var p2x = W - 42 - PAD_W;
        if (ball.vx > 0 && ball.x + BR >= p2x && ball.x - BR <= p2x + PAD_W && Math.abs(ball.y - p2.y) <= PAD_H / 2 + BR) {
          ball.x = p2x - BR;
          var rel2 = (ball.y - p2.y) / (PAD_H / 2);
          var spd2 = Math.min(840, Math.hypot(ball.vx, ball.vy) * 1.04 + 12);
          var ang2 = rel2 * 1.02;
          ball.vx = -Math.abs(Math.cos(ang2) * spd2);
          ball.vy = Math.sin(ang2) * spd2 + p2.vy * 0.22;
          ball.spin = p2.vy * 0.35;
          DuoArena.SFX.puck();
          burst(ball.x, ball.y, '#38bdf8', 10);
        }

        if (ball.x < -BR) {
          scoredNow = true;
          s2++; s2El.textContent = String(s2); DuoArena.SFX.goal(); burst(24, ball.y, '#38bdf8', 24);
          if (s2 >= WIN_SCORE) showWin(2); else resetRally(1);
        } else if (ball.x > W + BR) {
          scoredNow = true;
          s1++; s1El.textContent = String(s1); DuoArena.SFX.goal(); burst(W - 24, ball.y, '#fb923c', 24);
          if (s1 >= WIN_SCORE) showWin(1); else resetRally(-1);
        }
      }

      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 14) trail.shift();

      if (isHost) {
        netAccum += dt;
        if (scoredNow || winner || netAccum >= (DuoArena.Net.isP2P() ? 0.016 : 0.028)) {
          netAccum = 0;
          DuoArena.Net.send({
            type: 'pg_st', s1: s1, s2: s2, win: winner, force: (scoredNow || winner) ? 1 : 0,
            p1y: Math.round(p1.y), p2y: Math.round(p2.y),
            bx: Math.round(ball.x), by: Math.round(ball.y),
            bvx: Math.round(ball.vx), bvy: Math.round(ball.vy)
          });
        }
      }
    }

    var _pgOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var pongBgCache = _pgOff.canvas;
    (function bakePongTable() {
      var pc = _pgOff.ctx;
      var tb = pc.createLinearGradient(0, 0, W, H);
      tb.addColorStop(0, '#0c4a8a'); tb.addColorStop(0.5, '#0f5ca8'); tb.addColorStop(1, '#0a3d73');
      pc.fillStyle = tb; pc.fillRect(0, 0, W, H);
      pc.strokeStyle = '#ffffff'; pc.lineWidth = 6; pc.strokeRect(10, 10, W - 20, H - 20);
      pc.strokeStyle = 'rgba(255, 255, 255, 0.36)'; pc.lineWidth = 3;
      pc.beginPath(); pc.moveTo(10, H / 2); pc.lineTo(W - 10, H / 2); pc.stroke();
      pc.fillStyle = 'rgba(0, 0, 0, 0.28)'; pc.fillRect(W / 2 + 2, 10, 10, H - 20);
      pc.fillStyle = '#f8fafc'; pc.fillRect(W / 2 - 3, 4, 6, H - 8);
    })();

    function render() {
      ctx.drawImage(pongBgCache, 0, 0, W, H);

      ctx.font = '800 92px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'; ctx.fillText(String(s1), W * 0.25, H / 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'; ctx.fillText(String(s2), W * 0.75, H / 2);

      // Tournament paddles with crisp contact shadows (zero GPU blur!)
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.roundRect(45, p1.y - PAD_H / 2 + 5, PAD_W, PAD_H, 8);
      ctx.roundRect(W - 39 - PAD_W, p2.y - PAD_H / 2 + 5, PAD_W, PAD_H, 8); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#fef2f2'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(42, p1.y - PAD_H / 2, PAD_W, PAD_H, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#14b8a6'; ctx.strokeStyle = '#ccfbf1';
      ctx.beginPath(); ctx.roundRect(W - 42 - PAD_W, p2.y - PAD_H / 2, PAD_W, PAD_H, 8); ctx.fill(); ctx.stroke();
      ctx.restore();

      for (var i = 0; i < trail.length; i++) {
        var frac = (i + 1) / trail.length;
        ctx.fillStyle = 'rgba(251, 146, 60, ' + (frac * 0.35) + ')';
        ctx.beginPath(); ctx.arc(trail[i].x, trail[i].y, BR * frac, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.arc(ball.x + 2, ball.y + 4, BR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function assignPtr(e, isDown) {
      var rect = canvas.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * W;
      var y = ((e.clientY - rect.top) / rect.height) * H;
      if (mode === 'local') {
        var side = isDown ? (x < W / 2 ? 'left' : 'right') : pointers.get(e.pointerId);
        if (!side) return;
        if (isDown) pointers.set(e.pointerId, side);
        if (side === 'left') p1.ty = clampY(y); else p2.ty = clampY(y);
      } else {
        if (isGuest) p2.ty = clampY(y); else p1.ty = clampY(y);
      }
    }
    function onPtrDown(e) { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (err) {} assignPtr(e, true); }
    function onPtrMove(e) {
      if (mode === 'local') { if (e.buttons || pointers.has(e.pointerId)) assignPtr(e, false); }
      else assignPtr(e, false);
    }
    function onPtrUp(e) { pointers.delete(e.pointerId); }
    var keyCtrl = DuoArena.createKeyInput(keys, { prevent: ['ArrowUp', 'ArrowDown', 'Space'] });

    canvas.addEventListener('pointerdown', onPtrDown);
    canvas.addEventListener('pointermove', onPtrMove);
    canvas.addEventListener('pointerup', onPtrUp);
    canvas.addEventListener('pointercancel', onPtrUp);
    window.addEventListener('resize', resize);

    container.querySelectorAll('[data-pgai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.pgai;
        container.querySelectorAll('[data-pgai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'pg_in') { p2.ty = clampY(msg.y); }
        else if (isGuest && msg.type === 'pg_st') {
          var scored = msg.s1 !== s1 || msg.s2 !== s2;
          if (scored) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal(); }
          p1.gty = msg.p1y;
          ball.tx = msg.bx; ball.ty = msg.by;
          if (typeof msg.bvx === 'number') { ball.tvx = msg.bvx; ball.tvy = msg.bvy; }
          if (scored) { ball.x = ball.tx; ball.y = ball.ty; }
          if (msg.win && !winner) showWin(msg.win);
        } else if (msg.type === 'pg_restart') restartMatch(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now; accum += dt;
      while (accum >= 1 / 60) { stepPhysics(1 / 60); accum -= 1 / 60; }
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize(); resetRally(1); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restartMatch(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        keyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     5. DÒ MÌN SONG ĐẤU / MINESWEEPER DUEL (9×9 · 21 MÌN · AI SUY LUẬN · RANDOM)
     ========================================================================= */
  DuoArena.createMinesGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var N = 9, TOTAL_MINES = 21, WIN_TARGET = 11;
    var mines = new Array(N * N).fill(false);
    var adj = new Array(N * N).fill(0);
    var opened = new Array(N * N).fill(0); // 0:closed, 1:safe open, 2:mine found by P1, 3:mine found by P2
    var s1 = 0, s2 = 0, firstTurn = 1, turn = 1, winner = 0;
    var rollingTurn = true;
    var initialMines = null;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mn-status">Dò Mìn Song Đấu</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="mn-s1">0</strong>/' + WIN_TARGET + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="mn-s2">0</strong>/' + WIN_TARGET + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="mn-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="mn-wrap"><div class="mn-board" id="mn-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#mn-status');
    var boardEl = container.querySelector('#mn-board');
    var s1El = container.querySelector('#mn-s1');
    var s2El = container.querySelector('#mn-s2');
    var rematchBtn = container.querySelector('#mn-rematch');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < N * N; i++) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'mn-cell'; btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);

    function neighbors(idx) {
      var r = Math.floor(idx / N), c = idx % N, out = [];
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          var nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
        }
      }
      return out;
    }

    function makeMineIndices() {
      var pool = [];
      for (var i = 0; i < N * N; i++) pool.push(i);
      for (var j = pool.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = pool[j]; pool[j] = pool[k]; pool[k] = t;
      }
      return pool.slice(0, TOTAL_MINES);
    }

    function setupField(mineList, startTurn, broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      mines = new Array(N * N).fill(false);
      adj = new Array(N * N).fill(0);
      opened = new Array(N * N).fill(0);
      mineList.forEach(function (idx) { mines[idx] = true; });
      for (var i = 0; i < N * N; i++) {
        if (mines[i]) continue;
        var cnt = 0;
        neighbors(i).forEach(function (ni) { if (mines[ni]) cnt++; });
        adj[i] = cnt;
      }
      s1 = 0; s2 = 0; turn = startTurn || firstTurn; winner = 0;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'mn_init', mines: mineList, startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(runAITurn, 420);
    }

    function floodSafe(startIdx) {
      var q = [startIdx];
      opened[startIdx] = 1;
      while (q.length > 0) {
        var cur = q.shift();
        if (adj[cur] !== 0) continue;
        neighbors(cur).forEach(function (ni) {
          if (opened[ni] === 0 && !mines[ni]) {
            opened[ni] = 1;
            if (adj[ni] === 0) q.push(ni);
          }
        });
      }
    }

    function pickAICell() {
      var closed = [];
      for (var i = 0; i < N * N; i++) if (opened[i] === 0) closed.push(i);
      if (closed.length === 0) return -1;

      // Logical deduction: check revealed numbered cells for 100% certain mines!
      var bestProb = -1, bestCand = -1;
      for (var j = 0; j < N * N; j++) {
        if (opened[j] !== 1 || adj[j] === 0) continue;
        var nbs = neighbors(j);
        var unop = [], foundMines = 0;
        nbs.forEach(function (ni) {
          if (opened[ni] === 0) unop.push(ni);
          else if (opened[ni] >= 2) foundMines++;
        });
        var rem = adj[j] - foundMines;
        if (unop.length > 0 && rem > 0) {
          var prob = rem / unop.length;
          if (prob > bestProb) { bestProb = prob; bestCand = unop[Math.floor(Math.random() * unop.length)]; }
        }
      }
      if (bestProb >= 0.45 && bestCand >= 0) return bestCand;
      return closed[Math.floor(Math.random() * closed.length)];
    }

    function runAITurn() {
      if (winner || turn !== 2) return;
      var pick = pickAICell();
      if (pick >= 0) revealCell(pick, true);
    }

    function revealCell(idx, fromNet) {
      if (!Number.isInteger(idx) || idx < 0 || idx >= N * N) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (winner || rollingTurn || opened[idx] !== 0) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'mn_open', idx: idx });

      if (mines[idx]) {
        opened[idx] = turn === 1 ? 2 : 3;
        if (turn === 1) s1++; else s2++;
        DuoArena.SFX.gem();
        if (s1 >= WIN_TARGET || s2 >= WIN_TARGET) {
          winner = s1 >= WIN_TARGET ? 1 : 2;
          DuoArena.SFX.win();
        }
      } else {
        floodSafe(idx);
        DuoArena.SFX.move();
        turn = turn === 1 ? 2 : 1;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(runAITurn, 420);
      }
    }

    function render() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam' : 'Xanh', 'Trúng mìn +1 & đi tiếp');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var ok = !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
      for (var i = 0; i < N * N; i++) {
        var st = opened[i], cell = cells[i];
        var cls = 'mn-cell', txt = '';
        if (st === 1) {
          cls += ' open' + (adj[i] > 0 ? ' mn-c' + Math.min(6, adj[i]) : '');
          txt = adj[i] > 0 ? String(adj[i]) : '';
        } else if (st === 2) {
          cls += ' mine-p1'; txt = '💣';
        } else if (st === 3) {
          cls += ' mine-p2'; txt = '💣';
        } else if (winner && mines[i]) {
          cls += ' open'; txt = '💣';
        }
        cell.className = cls;
        cell.textContent = txt;
        cell.disabled = !ok || st !== 0;
      }
    }

    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.mn-cell');
      if (!b || b.disabled) return;
      revealCell(Number(b.dataset.idx), false);
    });

    initialMines = makeMineIndices();

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: isHost,
      prefix: 'mn',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      extraPayload: function () { return { mines: initialMines }; },
      validateInit: function (msg) { return Array.isArray(msg.mines); },
      onDone: function (w, msg) {
        var useMines = (msg && Array.isArray(msg.mines)) ? msg.mines : initialMines;
        firstTurn = w;
        rollingTurn = false;
        setupField(useMines, w, false);
      }
    });

    function restart(broadcast) {
      if (mode === 'online' && !isHost && broadcast) {
        DuoArena.Net.send({ type: 'mn_req_restart' });
        DuoArena.toast('Đã gửi yêu cầu ván mới tới chủ phòng.');
        return;
      }
      setupField(makeMineIndices(), firstTurn, broadcast);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); if (mode !== 'online' || isHost) firstTurn = turnIntro.alternate(true); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'mn_init' && Array.isArray(msg.mines)) { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } setupField(msg.mines, msg.startTurn, false); }
        else if (msg.type === 'mn_open') revealCell(msg.idx, true);
        else if (msg.type === 'mn_req_restart' && isHost) { firstTurn = turnIntro.alternate(true); setupField(makeMineIndices(), firstTurn, true); }
      });
    }

    setupField(initialMines, 1, false);
    if (mode === 'online' && !isHost) statusEl.textContent = 'Đang đồng bộ bãi mìn & lượt đi từ chủ phòng...';
    turnIntro.start();

    return {
      restart: function () { if (winner && (mode !== 'online' || isHost)) firstTurn = turnIntro.alternate(true); restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     6. PHẢN XẠ SIÊU TỐC / QUICK DRAW REFLEX DUEL (BEST OF 5 · MS PRECISION)
     ========================================================================= */
  DuoArena.createReactionGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var WIN_SCORE = 3;
    var s1 = 0, s2 = 0, winner = 0;
    var phase = 'idle'; // 'idle' | 'wait' | 'go' | 'result' | 'over'
    var goAt = 0;
    var guestSent = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="rx-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="rx-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner" id="rx-status">Đợi đèn XANH rồi bấm nhanh nhất!</span>' +
            '<button type="button" class="btn-sm btn-go" id="rx-start-btn">Bắt đầu hiệp ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="rx-arena">' +
          '<button type="button" class="rx-pad p1" id="rx-pad1">' +
            '<h3>' + (mode === 'online' ? (isHost ? 'BẠN (CHỦ PHÒNG)' : 'CHỦ PHÒNG') : 'NGƯỜI CHƠI 1') + '</h3>' +
            '<span class="rx-ms" id="rx-ms1">—</span>' +
            '<span style="color:var(--text-soft);font-size:13px;">' + (mode === 'local' ? 'Phím A / Space hoặc Chạm' : 'Phím A / Space hoặc Chạm') + '</span>' +
          '</button>' +
          '<div class="rx-center">' +
            '<div class="rx-lamp" id="rx-lamp">⚡</div>' +
            '<div class="rx-msg" id="rx-msg">Nhấn Bắt đầu hiệp</div>' +
          '</div>' +
          '<button type="button" class="rx-pad p2" id="rx-pad2">' +
            '<h3>' + (mode === 'ai' ? 'ĐỐI THỦ AI' : (mode === 'online' ? (isGuest ? 'BẠN (KHÁCH)' : 'KHÁCH') : 'NGƯỜI CHƠI 2')) + '</h3>' +
            '<span class="rx-ms" id="rx-ms2">—</span>' +
            '<span style="color:var(--text-soft);font-size:13px;">' + (mode === 'ai' ? 'Tự động phản xạ' : 'Phím L / Enter hoặc Chạm') + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#rx-status');
    var startBtn = container.querySelector('#rx-start-btn');
    var s1El = container.querySelector('#rx-s1');
    var s2El = container.querySelector('#rx-s2');
    var pad1 = container.querySelector('#rx-pad1');
    var pad2 = container.querySelector('#rx-pad2');
    var ms1El = container.querySelector('#rx-ms1');
    var ms2El = container.querySelector('#rx-ms2');
    var lampEl = container.querySelector('#rx-lamp');
    var msgEl = container.querySelector('#rx-msg');

    function setVisualState(st, msg) {
      phase = st;
      pad1.className = 'rx-pad p1' + (st === 'wait' ? ' wait' : (st === 'go' ? ' go' : ''));
      pad2.className = 'rx-pad p2' + (st === 'wait' ? ' wait' : (st === 'go' ? ' go' : ''));
      lampEl.className = 'rx-lamp' + (st === 'wait' ? ' wait' : (st === 'go' ? ' go' : ''));
      lampEl.textContent = st === 'wait' ? '✋' : (st === 'go' ? '⚡' : '🏆');
      if (msg) msgEl.textContent = msg;
      startBtn.classList.toggle('hidden', st === 'wait' || st === 'go' || (mode === 'online' && isGuest));
      startBtn.textContent = winner ? 'Đấu lại trận mới ▶' : 'Hiệp tiếp theo ▶';
    }

    function startRound(delayMs, fromNet, forceReset) {
      clearTimers();
      guestSent = false;
      if (winner || forceReset) { s1 = 0; s2 = 0; winner = 0; s1El.textContent = '0'; s2El.textContent = '0'; }
      ms1El.textContent = '...'; ms2El.textContent = '...';
      var delay = typeof delayMs === 'number' ? delayMs : (1500 + Math.floor(Math.random() * 2400));
      if (!fromNet && mode === 'online' && isHost) {
        DuoArena.Net.send({ type: 'rx_start', delay: delay, reset: !!forceReset });
      }
      setVisualState('wait', 'CHỜ ĐÈN XANH...');
      statusEl.textContent = 'Đừng bấm sớm — tập trung nhìn đèn!';
      statusEl.className = 'status-banner';

      schedule(function () {
        if (phase !== 'wait') return;
        goAt = performance.now();
        setVisualState('go', 'BẮN NGAY!');
        statusEl.textContent = 'XANH RỒI — BẤM NGAY!';
        statusEl.className = 'status-banner win';
        DuoArena.SFX.gem();

        if (mode === 'ai') {
          var aiMs = 215 + Math.floor(Math.random() * 160);
          schedule(function () {
            if (phase === 'go') triggerPress(2, aiMs, true);
          }, aiMs);
        }
      }, delay);
    }

    function finishRound(roundWinner, ms1Txt, ms2Txt, foulSide, broadcast, syncedScores) {
      if (!syncedScores && phase !== 'wait' && phase !== 'go') return;
      clearTimers();
      if (syncedScores) {
        s1 = syncedScores.s1;
        s2 = syncedScores.s2;
      } else {
        if (roundWinner === 1) s1++; else s2++;
      }
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      ms1El.textContent = ms1Txt; ms2El.textContent = ms2Txt;

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        DuoArena.SFX.win();
        setVisualState('over', DuoArena.Players.name(mode, winner) + ' chiến thắng!');
        statusEl.textContent = 'Kết thúc: ' + s1 + ' — ' + s2;
        statusEl.className = 'status-banner win';
      } else {
        setVisualState('result', DuoArena.Players.name(mode, roundWinner) + ' thắng hiệp này!');
        statusEl.textContent = foulSide ? (DuoArena.Players.name(mode, foulSide) + ' bấm sớm bị xử thua hiệp!') : 'Quá nhanh! Chuẩn bị hiệp sau.';
        statusEl.className = 'status-banner ' + (roundWinner === 1 ? 'p1' : 'p2');
      }

      if (foulSide === 1) pad1.classList.add('foul');
      else if (foulSide === 2) pad2.classList.add('foul');
      if (roundWinner === 1) pad1.classList.add('win-round');
      else pad2.classList.add('win-round');

      if (broadcast && mode === 'online' && isHost) {
        DuoArena.Net.send({ type: 'rx_res', w: roundWinner, m1: ms1Txt, m2: ms2Txt, f: foulSide || 0, s1: s1, s2: s2 });
      }
    }

    function triggerPress(side, forcedMs, fromNet) {
      if (phase !== 'wait' && phase !== 'go') return;
      if (!fromNet && mode === 'online') {
        if (isHost && side !== 1) return;
        if (isGuest) {
          if (side !== 2 || guestSent) return;
          guestSent = true;
          var gEarly = phase === 'wait';
          var gMs = gEarly ? 0 : Math.max(1, Math.round(performance.now() - goAt));
          if (gEarly) DuoArena.SFX.die(); else DuoArena.SFX.hit();
          DuoArena.Net.send({ type: 'rx_press', early: gEarly, ms: gMs });
          return;
        }
      }
      if (!fromNet && mode === 'ai' && side !== 1) return;

      if (phase === 'wait') {
        DuoArena.SFX.die();
        var other = side === 1 ? 2 : 1;
        finishRound(other, side === 1 ? 'PHẠM QUY' : 'THẮNG', side === 2 ? 'PHẠM QUY' : 'THẮNG', side, true, null);
      } else if (phase === 'go') {
        var ms = typeof forcedMs === 'number' ? forcedMs : Math.max(1, Math.round(performance.now() - goAt));
        DuoArena.SFX.hit();
        finishRound(side, side === 1 ? (ms + ' ms') : 'CHẬM', side === 2 ? (ms + ' ms') : 'CHẬM', 0, true, null);
      }
    }

    pad1.addEventListener('pointerdown', function (e) { e.preventDefault(); triggerPress(1, null, false); });
    pad2.addEventListener('pointerdown', function (e) { e.preventDefault(); triggerPress(2, null, false); });
    startBtn.onclick = function () {
      startBtn.blur();
      if (mode === 'online' && isGuest) return;
      startRound(null, false);
    };

    var rxKeys = {};
    var rxKeyCtrl = DuoArena.createKeyInput(rxKeys, {
      prevent: ['Space'],
      onDown: function (code, e) {
        if (e && e.repeat) return;
        if (phase === 'wait' || phase === 'go') {
          if (mode === 'local') {
            if (code === 'KeyA' || code === 'Space') triggerPress(1, null, false);
            if (code === 'KeyL' || code === 'Enter') triggerPress(2, null, false);
          } else {
            if (code === 'KeyA' || code === 'KeyL' || code === 'Space' || code === 'Enter') {
              triggerPress(isGuest ? 2 : 1, null, false);
            }
          }
        } else if (code === 'Space' && (!isGuest || mode !== 'online')) {
          startRound(null, false);
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'rx_start') startRound(msg.delay, true, !!msg.reset);
        else if (isHost && msg.type === 'rx_press') {
          if (phase !== 'wait' && phase !== 'go') return;
          if (msg.early || phase === 'wait') {
            DuoArena.SFX.die();
            finishRound(1, 'THẮNG', 'PHẠM QUY', 2, true, null);
          } else {
            DuoArena.SFX.hit();
            var gms = typeof msg.ms === 'number' && msg.ms > 0 ? msg.ms : Math.max(1, Math.round(performance.now() - goAt));
            finishRound(2, 'CHẬM', gms + ' ms', 0, true, null);
          }
        } else if (isGuest && msg.type === 'rx_res') {
          if (msg.f) DuoArena.SFX.die(); else DuoArena.SFX.hit();
          finishRound(msg.w, msg.m1, msg.m2, msg.f, false, { s1: msg.s1, s2: msg.s2 });
        }
      });
    }

    function restart() {
      clearTimers();
      s1 = 0; s2 = 0; winner = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      ms1El.textContent = '—'; ms2El.textContent = '—';
      setVisualState('idle', 'Nhấn Bắt đầu hiệp');
      if (mode !== 'online' || isHost) startRound(null, false, true);
    }

    setVisualState('idle', mode === 'online' && isGuest ? 'Đang chờ chủ phòng bắt đầu...' : 'Nhấn Bắt đầu hiệp');
    return {
      restart: restart,
      destroy: function () { clearTimers(); rxKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     7. KÉO CO NEON / TUG OF WAR (CHẠM CỰC ĐÃ TRÊN MOBILE · AI 3 CẤP · 2 MÁY)
     ========================================================================= */
  DuoArena.createTugGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var WIN_SCORE = 3;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0;
    var rope = 0; // -100 (P1 wins) .. +100 (P2 wins)
    var vel = 0;
    var ch1 = 0, ch2 = 0; // 0..100 overdrive charge
    var roundLock = 0.55;
    var destroyed = false, rafId = 0, lastT = 0, aiAcc = 0, netAcc = 0;
    var tgTimers = DuoArena.createTimerBag();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="tg-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="tg-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-tgai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-tgai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-tgai="hard">Khó</button>'
              : '<span class="status-banner" id="tg-status">Chạm liên tục để kéo dây về phía bạn!</span>') +
            '<button type="button" class="btn-sm btn-go hidden" id="tg-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="tug-wrap">' +
          '<div class="tug-stage">' +
            '<div class="tug-track">' +
              '<div class="tug-zone-left"></div>' +
              '<div class="tug-zone-right"></div>' +
              '<div class="tug-center-line"></div>' +
              '<div class="tug-rope"></div>' +
              '<div class="tug-knot" id="tg-knot">⚡</div>' +
            '</div>' +
          '</div>' +
          '<div class="tug-pads">' +
            '<button type="button" class="tug-pad p1" id="tg-pad1">' +
              '<strong>🔥 KÉO TRÁI (' + DuoArena.Players.name(mode, 1) + ')</strong>' +
              '<span>Chạm liên tục hoặc phím A / Space</span>' +
              '<div class="tug-charge"><div class="tug-charge-fill" id="tg-ch1"></div></div>' +
            '</button>' +
            '<button type="button" class="tug-pad p2" id="tg-pad2">' +
              '<strong>❄️ KÉO PHẢI (' + DuoArena.Players.name(mode, 2) + ')</strong>' +
              '<span>' + (mode === 'ai' ? 'Đối thủ AI tự động kéo' : 'Chạm liên tục hoặc phím L / Enter') + '</span>' +
              '<div class="tug-charge"><div class="tug-charge-fill" id="tg-ch2"></div></div>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#tg-s1');
    var s2El = container.querySelector('#tg-s2');
    var knotEl = container.querySelector('#tg-knot');
    var pad1 = container.querySelector('#tg-pad1');
    var pad2 = container.querySelector('#tg-pad2');
    var ch1El = container.querySelector('#tg-ch1');
    var ch2El = container.querySelector('#tg-ch2');
    var rematchBtn = container.querySelector('#tg-rematch');

    function resetRound() {
      rope = 0; vel = 0; ch1 = 0; ch2 = 0; roundLock = 0.65;
      updateDOM();
    }

    function restart(broadcast) {
      s1 = 0; s2 = 0; winner = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      resetRound();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'tg_restart' });
    }

    function applyPull(side, fromNet) {
      if (winner || roundLock > 0) return;
      if (!fromNet && mode === 'ai' && side !== 1) return;
      if (!fromNet && mode === 'online') {
        if (isHost && side !== 1) return;
        if (isGuest) {
          if (side !== 2) return;
          DuoArena.Net.send({ type: 'tg_pull' });
          DuoArena.SFX.click();
          return;
        }
      }

      var power = 20;
      if (side === 1) {
        ch1 = Math.min(100, ch1 + 14);
        if (ch1 >= 100) { power = 48; ch1 = 0; DuoArena.SFX.gem(); pad1.classList.add('surge'); tgTimers.after(function () { pad1.classList.remove('surge'); }, 220); }
        else DuoArena.SFX.click();
        vel -= power;
      } else {
        ch2 = Math.min(100, ch2 + 14);
        if (ch2 >= 100) { power = 48; ch2 = 0; DuoArena.SFX.gem(); pad2.classList.add('surge'); tgTimers.after(function () { pad2.classList.remove('surge'); }, 220); }
        else DuoArena.SFX.click();
        vel += power;
      }
    }

    function updateDOM() {
      var pct = 50 + (rope / 100) * 38;
      knotEl.style.left = pct.toFixed(2) + '%';
      ch1El.style.width = Math.round(ch1) + '%';
      ch2El.style.width = Math.round(ch2) + '%';
    }

    function step(dt) {
      if (roundLock > 0) roundLock = Math.max(0, roundLock - dt);
      if (isGuest || winner) return;
      if (roundLock > 0) return;

      if (mode === 'ai') {
        var rate = aiLevel === 'easy' ? 3.5 : (aiLevel === 'hard' ? 7.6 : 5.4);
        aiAcc += dt * rate;
        if (aiAcc >= 1) { aiAcc -= 1; applyPull(2, true); }
      }

      rope += vel * dt;
      vel *= Math.pow(0.08, dt);
      ch1 = Math.max(0, ch1 - 12 * dt);
      ch2 = Math.max(0, ch2 - 12 * dt);

      var scoredNow = false;
      if (rope <= -100) {
        scoredNow = true;
        s1++; s1El.textContent = String(s1); DuoArena.SFX.goal();
        if (s1 >= WIN_SCORE) { winner = 1; DuoArena.SFX.win(); rematchBtn.classList.remove('hidden'); DuoArena.toast(DuoArena.Players.win(mode, 1, isGuest ? 2 : 1)); }
        else { DuoArena.toast('🔥 Cam thắng hiệp này!'); resetRound(); }
      } else if (rope >= 100) {
        scoredNow = true;
        s2++; s2El.textContent = String(s2); DuoArena.SFX.goal();
        if (s2 >= WIN_SCORE) { winner = 2; DuoArena.SFX.win(); rematchBtn.classList.remove('hidden'); DuoArena.toast(DuoArena.Players.win(mode, 2, isGuest ? 2 : 1)); }
        else { DuoArena.toast('❄️ ' + (mode === 'ai' ? 'AI' : 'Xanh') + ' thắng hiệp này!'); resetRound(); }
      }

      updateDOM();

      if (isHost) {
        netAcc += dt;
        if (scoredNow || netAcc >= 0.03) {
          netAcc = 0;
          DuoArena.Net.send({ type: 'tg_st', r: Math.round(rope), c1: Math.round(ch1), c2: Math.round(ch2), s1: s1, s2: s2, win: winner, lk: roundLock > 0 ? 1 : 0 });
        }
      }
    }

    pad1.addEventListener('pointerdown', function (e) { e.preventDefault(); applyPull(1, false); });
    pad2.addEventListener('pointerdown', function (e) { e.preventDefault(); applyPull(2, false); });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    container.querySelectorAll('[data-tgai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.tgai;
        container.querySelectorAll('[data-tgai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    var tgKeys = {};
    var tgKeyCtrl = DuoArena.createKeyInput(tgKeys, {
      prevent: ['Space'],
      onDown: function (code, e) {
        if (e && e.repeat) return;
        if (mode === 'local') {
          if (code === 'KeyA' || code === 'Space') applyPull(1, false);
          if (code === 'KeyL' || code === 'Enter') applyPull(2, false);
        } else {
          if (code === 'KeyA' || code === 'KeyL' || code === 'Space' || code === 'Enter') {
            applyPull(isGuest ? 2 : 1, false);
          }
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'tg_pull') applyPull(2, true);
        else if (isGuest && msg.type === 'tg_st') {
          var prevCh2 = ch2;
          rope = msg.r || 0; ch1 = msg.c1 || 0; ch2 = msg.c2 || 0;
          roundLock = msg.lk ? 0.2 : 0;
          if (prevCh2 >= 80 && ch2 === 0 && !msg.lk) {
            DuoArena.SFX.gem();
            pad2.classList.add('surge');
            tgTimers.after(function () { pad2.classList.remove('surge'); }, 220);
          }
          if (msg.s1 !== s1 || msg.s2 !== s2) { s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2); DuoArena.SFX.goal(); }
          if (msg.win && !winner) { winner = msg.win; DuoArena.SFX.win(); rematchBtn.classList.remove('hidden'); DuoArena.toast(DuoArena.Players.win(mode, winner, 2)); }
          updateDOM();
        } else if (msg.type === 'tg_restart') restart(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      rafId = requestAnimationFrame(loop);
    }

    resetRound();
    rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () { destroyed = true; cancelAnimationFrame(rafId); tgTimers.destroy(); tgKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     8. CARO SIÊU CẤP / ULTIMATE TIC-TAC-TOE (9 BÀN 3×3 · AI · 2 MÁY · RANDOM)
     ========================================================================= */
  DuoArena.createUltimateTTTGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var SVG_X = '<svg viewBox="0 0 24 24" fill="none"><path d="M5 5L19 19M19 5L5 19" stroke="#fb7185" stroke-width="3.8" stroke-linecap="round"/></svg>';
    var SVG_O = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7.5" stroke="#38bdf8" stroke-width="3.6"/></svg>';
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

    var subs = []; // 9 arrays of 9 cells
    var meta = new Array(9).fill(0); // 0:open, 1:X won, 2:O won, 3:draw
    var activeSub = -1; // -1 means any open sub-board
    var firstTurn = 1, turn = 1, winner = 0, lastKey = '';
    var rollingTurn = true;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ut-status">Caro Siêu Cấp</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">' + DuoArena.Players.name(mode, 1, 'X') + ' · ' + DuoArena.Players.name(mode, 2, 'O') + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ut-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="uttt-wrap"><div class="uttt-meta" id="ut-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#ut-status');
    var boardEl = container.querySelector('#ut-board');
    var rematchBtn = container.querySelector('#ut-rematch');

    var subEls = [];
    var cellEls = [];
    var badgeEls = [];

    function buildBoardDOM() {
      var frag = document.createDocumentFragment();
      for (var s = 0; s < 9; s++) {
        var subDiv = document.createElement('div');
        subDiv.className = 'uttt-sub';
        var cellsArr = [];
        for (var c = 0; c < 9; c++) {
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'uttt-cell';
          btn.dataset.s = String(s); btn.dataset.c = String(c);
          cellsArr.push(btn); subDiv.appendChild(btn);
        }
        var badge = document.createElement('div');
        badge.className = 'uttt-sub-badge hidden';
        subDiv.appendChild(badge);
        subEls.push(subDiv); cellEls.push(cellsArr); badgeEls.push(badge);
        frag.appendChild(subDiv);
      }
      boardEl.appendChild(frag);
    }

    function checkLineWinner(arr) {
      for (var i = 0; i < LINES.length; i++) {
        var a = LINES[i][0], b = LINES[i][1], c = LINES[i][2];
        if (arr[a] && arr[a] !== 3 && arr[a] === arr[b] && arr[a] === arr[c]) return arr[a];
      }
      return 0;
    }

    function isSubPlayable(s) {
      return meta[s] === 0 && (activeSub === -1 || activeSub === s);
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function pickAIMove() {
      var legal = [];
      for (var s = 0; s < 9; s++) {
        if (!isSubPlayable(s)) continue;
        for (var c = 0; c < 9; c++) if (subs[s][c] === 0) legal.push({ s: s, c: c });
      }
      if (legal.length === 0) return null;

      var best = legal[0], bestSc = -9999;
      legal.forEach(function (mv) {
        var sc = Math.random() * 2;
        var subCopy = subs[mv.s].slice();
        // 1. Does this win the sub-board?
        subCopy[mv.c] = 2;
        if (checkLineWinner(subCopy) === 2) {
          sc += 65;
          var metaCopy = meta.slice();
          metaCopy[mv.s] = 2;
          if (checkLineWinner(metaCopy) === 2) sc += 500;
        }
        // 2. Does this block P1 from winning the sub-board?
        subCopy[mv.c] = 1;
        if (checkLineWinner(subCopy) === 1) sc += 42;
        // 3. Center / corner heuristics
        if (mv.c === 4) sc += 8;
        else if (mv.c === 0 || mv.c === 2 || mv.c === 6 || mv.c === 8) sc += 4;
        if (mv.s === 4) sc += 6;
        // 4. Avoid sending P1 to an already-decided sub-board or one where P1 has an immediate win!
        if (meta[mv.c] !== 0) {
          sc -= 24;
        } else {
          var targetSub = (mv.c === mv.s) ? subCopy : subs[mv.c];
          for (var tc = 0; tc < 9; tc++) {
            if (targetSub[tc] === 0) {
              var tst = targetSub.slice(); tst[tc] = 1;
              if (checkLineWinner(tst) === 1) { sc -= 32; break; }
            }
          }
        }
        if (sc > bestSc) { bestSc = sc; best = mv; }
      });
      return best;
    }

    function playMove(s, c, fromNet) {
      if (!Number.isInteger(s) || !Number.isInteger(c) || s < 0 || s >= 9 || c < 0 || c >= 9) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (winner || rollingTurn || !isSubPlayable(s) || subs[s][c] !== 0) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      subs[s][c] = turn;
      lastKey = s + ':' + c;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ut_move', s: s, c: c });

      var subW = checkLineWinner(subs[s]);
      if (subW) { meta[s] = subW; DuoArena.SFX.gem(); }
      else if (subs[s].every(function (v) { return v !== 0; })) { meta[s] = 3; DuoArena.SFX.move(); }
      else { DuoArena.SFX.move(); }

      var metaW = checkLineWinner(meta);
      if (metaW) { winner = metaW; DuoArena.SFX.win(); }
      else if (meta.every(function (v) { return v !== 0; })) { winner = 3; }
      else {
        activeSub = meta[c] === 0 ? c : -1;
        turn = turn === 1 ? 2 : 1;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) playMove(mv.s, mv.c, true);
        }, 320);
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'X' : 'O');
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else {
        var hint = activeSub === -1 ? 'Chọn ô ở bàn bất kỳ' : 'Đánh vào bàn sáng viền';
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'X' : 'O', hint);
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var ok = canInteract();
      for (var s = 0; s < 9; s++) {
        var m = meta[s];
        var playable = !winner && isSubPlayable(s);
        subEls[s].className = 'uttt-sub' +
          (m ? (' won-' + m) : (playable ? (' active-p' + turn) : ''));
        if (m) {
          badgeEls[s].classList.remove('hidden');
          badgeEls[s].textContent = m === 1 ? '✕' : (m === 2 ? '◯' : '—');
        } else {
          badgeEls[s].classList.add('hidden');
        }
        for (var c = 0; c < 9; c++) {
          var v = subs[s][c], cell = cellEls[s][c];
          cell.className = 'uttt-cell' + (lastKey === (s + ':' + c) ? ' last' : '');
          cell.disabled = !ok || !playable || v !== 0;
          if (cell.dataset.v !== String(v)) {
            cell.innerHTML = v === 1 ? SVG_X : (v === 2 ? SVG_O : '');
            cell.dataset.v = String(v);
          }
        }
      }
    }

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      subs = [];
      for (var i = 0; i < 9; i++) subs.push(new Array(9).fill(0));
      meta = new Array(9).fill(0);
      activeSub = -1; turn = startTurn || firstTurn; winner = 0; lastKey = '';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ut_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) playMove(mv.s, mv.c, true);
        }, 320);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: netRole === 'host',
      prefix: 'ut',
      p1Label: DuoArena.Players.name(mode, 1, 'X'),
      p2Label: DuoArena.Players.name(mode, 2, 'O'),
      onDone: function (w) {
        firstTurn = w;
        rollingTurn = false;
        restart(false, w);
      }
    });

    buildBoardDOM();
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.uttt-cell');
      if (!b || b.disabled) return;
      playMove(Number(b.dataset.s), Number(b.dataset.c), false);
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'ut_move') playMove(msg.s, msg.c, true);
        else if (msg.type === 'ut_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    restart(false);
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     9. CỜ LỤC GIÁC / HEX 9×9 (KHÔNG BAO GIỜ HÒA · AI NỐI CẦU · TỰ RANDOM 1 LẦN)
     ========================================================================= */
  DuoArena.createHexGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var N = 9;
    var board = new Array(N * N).fill(0); // 1: Cam (Left-Right), 2: Xanh (Top-Bottom)
    var firstTurn = 1, turn = 1, winner = 0, lastIdx = -1, winPath = [];
    var rollingTurn = true;
    var aiTimer = null;

    var HEX_DIRS = [[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0]];

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="hx-status">Lượt Cam (Trái ↔ Phải)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam ↔') + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh ↕') + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="hx-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="hex-wrap"><div class="hex-card" id="hx-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#hx-status');
    var boardEl = container.querySelector('#hx-board');
    var rematchBtn = container.querySelector('#hx-rematch');

    function hexNeighbors(idx) {
      var r = Math.floor(idx / N), c = idx % N, out = [];
      for (var d = 0; d < 6; d++) {
        var nr = r + HEX_DIRS[d][0], nc = c + HEX_DIRS[d][1];
        if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
      }
      return out;
    }

    function findWinPath(b, side) {
      var q = [], prev = new Array(N * N).fill(-2);
      if (side === 1) {
        for (var r = 0; r < N; r++) {
          if (b[r * N] === 1) { q.push(r * N); prev[r * N] = -1; }
        }
      } else {
        for (var c = 0; c < N; c++) {
          if (b[c] === 2) { q.push(c); prev[c] = -1; }
        }
      }
      while (q.length > 0) {
        var cur = q.shift();
        var cr = Math.floor(cur / N), cc = cur % N;
        if ((side === 1 && cc === N - 1) || (side === 2 && cr === N - 1)) {
          var path = [], x = cur;
          while (x >= 0) { path.push(x); x = prev[x]; }
          return path;
        }
        var nbs = hexNeighbors(cur);
        for (var i = 0; i < nbs.length; i++) {
          var ni = nbs[i];
          if (b[ni] === side && prev[ni] === -2) { prev[ni] = cur; q.push(ni); }
        }
      }
      return null;
    }

    // 0-1 BFS shortest connection cost for AI evaluation
    function connectionCost(b, side) {
      var dist = new Array(N * N).fill(999);
      var dq = [];
      var opp = side === 1 ? 2 : 1;
      for (var i = 0; i < N; i++) {
        var idx = side === 1 ? i * N : i;
        if (b[idx] === opp) continue;
        var w = b[idx] === side ? 0 : 1;
        dist[idx] = w;
        if (w === 0) dq.unshift(idx); else dq.push(idx);
      }
      while (dq.length > 0) {
        var u = dq.shift();
        var ur = Math.floor(u / N), uc = u % N;
        if ((side === 1 && uc === N - 1) || (side === 2 && ur === N - 1)) return dist[u];
        var nbs = hexNeighbors(u);
        for (var k = 0; k < nbs.length; k++) {
          var v = nbs[k];
          if (b[v] === opp) continue;
          var cost = b[v] === side ? 0 : 1;
          if (dist[u] + cost < dist[v]) {
            dist[v] = dist[u] + cost;
            if (cost === 0) dq.unshift(v); else dq.push(v);
          }
        }
      }
      return 99;
    }

    function pickAIMove() {
      var empties = [];
      for (var i = 0; i < N * N; i++) if (board[i] === 0) empties.push(i);
      if (empties.length === 0) return -1;
      if (empties.length === N * N) return Math.floor(N / 2) * N + Math.floor(N / 2);

      var bestIdx = empties[0], bestSc = -99999;
      for (var k = 0; k < empties.length; k++) {
        var idx = empties[k];
        var r = Math.floor(idx / N), c = idx % N;
        board[idx] = 2;
        if (findWinPath(board, 2)) { board[idx] = 0; return idx; }
        var myCost = connectionCost(board, 2);
        var oppCost = connectionCost(board, 1);
        board[idx] = 0;

        // Check immediate block if P1 would win here
        board[idx] = 1;
        var mustBlock = !!findWinPath(board, 1);
        board[idx] = 0;

        var centerBias = 4.5 - (Math.abs(r - 4) + Math.abs(c - 4)) * 0.45;
        var sc = (mustBlock ? 800 : 0) + (oppCost * 26 - myCost * 30) + centerBias + Math.random() * 1.6;
        if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
      }
      return bestIdx;
    }

    function playTile(idx, fromNet) {
      if (!Number.isInteger(idx) || idx < 0 || idx >= N * N) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (winner || rollingTurn || board[idx] !== 0) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      board[idx] = turn;
      lastIdx = idx;
      DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'hx_move', idx: idx });

      var wp = findWinPath(board, turn);
      if (wp) { winner = turn; winPath = wp; DuoArena.SFX.win(); }
      else { turn = turn === 1 ? 2 : 1; }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv >= 0) playTile(mv, true);
        }, 260);
      }
    }

    function hexCenter(r, c, R, ox, oy) {
      var dx = Math.sqrt(3) * R;
      var dy = 1.5 * R;
      return { x: ox + c * dx + r * (dx * 0.5), y: oy + r * dy };
    }

    function hexPolyPoints(cx, cy, R) {
      var pts = [];
      for (var i = 0; i < 6; i++) {
        var ang = (Math.PI / 180) * (60 * i - 30);
        pts.push((cx + R * Math.cos(ang)).toFixed(1) + ',' + (cy + R * Math.sin(ang)).toFixed(1));
      }
      return pts.join(' ');
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam ↔' : 'Xanh ↕');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam ↔' : 'Xanh ↕', turn === 1 ? 'Nối bờ Trái ↔ Phải' : 'Nối bờ Trên ↕ Dưới');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var R = 28, ox = 66, oy = 56;
      var dx = Math.sqrt(3) * R, dy = 1.5 * R;
      var W = Math.round(ox * 2 + (N - 1) * dx + (N - 1) * (dx * 0.5));
      var H = Math.round(oy * 2 + (N - 1) * dy);
      var canClick = !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
      var winSet = {};
      winPath.forEach(function (i) { winSet[i] = true; });

      var topL = hexCenter(0, 0, R, ox, oy);
      var topR = hexCenter(0, N - 1, R, ox, oy);
      var botL = hexCenter(N - 1, 0, R, ox, oy);
      var botR = hexCenter(N - 1, N - 1, R, ox, oy);

      var parts = ['<svg class="hex-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">'];
      // Colored border rails showing each player's goal edges
      parts.push('<line x1="' + (topL.x - 16) + '" y1="' + (topL.y - 34) + '" x2="' + (topR.x + 14) + '" y2="' + (topR.y - 34) + '" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>');
      parts.push('<line x1="' + (botL.x - 14) + '" y1="' + (botL.y + 34) + '" x2="' + (botR.x + 16) + '" y2="' + (botR.y + 34) + '" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>');
      parts.push('<line x1="' + (topL.x - 32) + '" y1="' + (topL.y - 12) + '" x2="' + (botL.x - 32) + '" y2="' + (botL.y + 16) + '" stroke="#f97316" stroke-width="8" stroke-linecap="round"/>');
      parts.push('<line x1="' + (topR.x + 32) + '" y1="' + (topR.y - 16) + '" x2="' + (botR.x + 32) + '" y2="' + (botR.y + 12) + '" stroke="#f97316" stroke-width="8" stroke-linecap="round"/>');

      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var idx = r * N + c, v = board[idx];
          var pt = hexCenter(r, c, R, ox, oy);
          var fill = v === 1 ? '#ea580c' : (v === 2 ? '#0284c7' : '#132038');
          var stroke = winSet[idx] ? '#fde047' : (idx === lastIdx ? '#fef08a' : (v === 1 ? '#fed7aa' : (v === 2 ? '#bae6fd' : '#334155')));
          var sw = winSet[idx] ? 4.5 : (idx === lastIdx ? 3.5 : 2);
          var cls = 'hex-tile ' + (v ? 'taken' : (canClick ? 'free' : 'taken'));
          parts.push('<polygon class="' + cls + '" data-hx="' + idx + '" points="' + hexPolyPoints(pt.x, pt.y, R - 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
          if (winSet[idx]) {
            parts.push('<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="6" fill="#fde047" pointer-events="none"/>');
          }
        }
      }
      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    boardEl.addEventListener('click', function (e) {
      var el = e.target.closest('[data-hx]');
      if (!el || !el.classList.contains('free')) return;
      playTile(Number(el.dataset.hx), false);
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      board = new Array(N * N).fill(0);
      turn = startTurn || firstTurn; winner = 0; lastIdx = -1; winPath = [];
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'hx_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv >= 0) playTile(mv, true);
        }, 280);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: netRole === 'host',
      prefix: 'hx',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      onDone: function (w) {
        firstTurn = w;
        rollingTurn = false;
        restart(false, w);
      }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'hx_move') playTile(msg.idx, true);
        else if (msg.type === 'hx_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    render();
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     10. ĐẬP MỤC TIÊU NHANH / WHACK-A-TARGET (60s PHẢN XẠ CHẠM · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createWhackGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var DURATION = 60;
    var isTwin = mode === 'local'; // Local 1-machine uses two side-by-side 3x3 boards!
    var CELLS = isTwin ? 9 : 16;

    var aiLevel = 'medium';
    var timeLeft = DURATION, lastSec = DURATION, running = false, finished = false;
    var s1 = 0, s2 = 0;
    var holes1 = new Array(CELLS).fill(0); // 0:empty, 1:orb(+1), 2:gem(+3), 3:bomb(-2)
    var holes2 = new Array(CELLS).fill(0);
    var ttl1 = new Array(CELLS).fill(0);
    var ttl2 = new Array(CELLS).fill(0);
    var spawnAcc = 0, aiAcc = 0, netAcc = 0;
    var destroyed = false, rafId = 0, lastT = 0;
    var whTimers = DuoArena.createTimerBag();

    function buildGridHTML(side) {
      var html = '<div class="wh-grid' + (isTwin ? ' grid-3' : '') + '" id="wh-grid-' + side + '">';
      for (var i = 0; i < CELLS; i++) {
        html += '<button type="button" class="wh-hole" data-whside="' + side + '" data-whi="' + i + '"></button>';
      }
      html += '</div>';
      return html;
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="wh-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="wh-s2">0</strong></span>' +
            '<span class="pill-stat">⏱ <strong id="wh-time">' + DURATION + 's</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-whai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-whai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-whai="hard">Khó</button>'
              : '<span class="status-banner" id="wh-status">⚡ +1 · 💎 +3 · 💣 -2</span>') +
            '<button type="button" class="btn-sm btn-go" id="wh-start">Bắt đầu ' + DURATION + 's ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="wh-arena' + (isTwin ? '' : ' single') + '">' +
          '<div class="wh-panel p1">' +
            '<div class="wh-panel-head"><span style="color:#fdba74">' + (isTwin ? '🔥 SÂN NGƯỜI CHƠI 1' : (mode === 'online' ? '⚡ ĐẤU TRƯỜNG MỤC TIÊU (ONLINE 2P)' : '⚡ CHẠM MỤC TIÊU BẬT SÁNG')) + '</span><span style="color:var(--text-soft);font-size:12px;">⚡+1 · 💎+3 · 💣-2</span></div>' +
            buildGridHTML(1) +
          '</div>' +
          (isTwin
            ? '<div class="wh-panel p2">' +
                '<div class="wh-panel-head"><span style="color:#7dd3fc">❄️ SÂN NGƯỜI CHƠI 2</span><span style="color:var(--text-soft);font-size:12px;">⚡+1 · 💎+3 · 💣-2</span></div>' +
                buildGridHTML(2) +
              '</div>'
            : '') +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#wh-s1');
    var s2El = container.querySelector('#wh-s2');
    var timeEl = container.querySelector('#wh-time');
    var startBtn = container.querySelector('#wh-start');
    var btns1 = Array.prototype.slice.call(container.querySelectorAll('[data-whside="1"]'));
    var btns2 = Array.prototype.slice.call(container.querySelectorAll('[data-whside="2"]'));

    function paintHoles(btns, arr) {
      for (var i = 0; i < btns.length; i++) {
        var v = arr[i], b = btns[i];
        if (b.dataset.v === String(v)) continue;
        b.dataset.v = String(v);
        b.className = 'wh-hole' + (v === 1 ? ' t-orb' : (v === 2 ? ' t-gem' : (v === 3 ? ' t-bomb' : '')));
        b.textContent = v === 1 ? '⚡' : (v === 2 ? '💎' : (v === 3 ? '💣' : ''));
      }
    }

    function flashBtn(btn, ok) {
      if (!btn) return;
      btn.classList.add(ok ? 'hit-ok' : 'hit-bad');
      whTimers.after(function () { btn.classList.remove('hit-ok', 'hit-bad'); }, 150);
    }

    function rollTargetType() {
      var r = Math.random();
      return r < 0.62 ? 1 : (r < 0.84 ? 2 : 3);
    }

    function spawnOn(arr, ttls) {
      var free = [];
      for (var i = 0; i < CELLS; i++) if (arr[i] === 0) free.push(i);
      if (free.length === 0) return;
      var pick = free[Math.floor(Math.random() * free.length)];
      var kind = rollTargetType();
      arr[pick] = kind;
      ttls[pick] = kind === 2 ? 0.92 : (kind === 3 ? 1.35 : 1.18);
    }

    function startMatch(broadcast) {
      s1 = 0; s2 = 0; timeLeft = DURATION; running = true; finished = false;
      holes1.fill(0); holes2.fill(0); ttl1.fill(0); ttl2.fill(0);
      spawnAcc = 0; aiAcc = 0;
      s1El.textContent = '0'; s2El.textContent = '0'; timeEl.textContent = DURATION + 's';
      startBtn.classList.add('hidden');
      paintHoles(btns1, holes1);
      if (isTwin) paintHoles(btns2, holes2);
      DuoArena.SFX.click();
      if (broadcast && mode === 'online' && isHost) DuoArena.Net.send({ type: 'wh_start' });
    }

    function finishMatch() {
      running = false; finished = true;
      holes1.fill(0); holes2.fill(0);
      paintHoles(btns1, holes1);
      if (isTwin) paintHoles(btns2, holes2);
      startBtn.classList.remove('hidden');
      startBtn.textContent = 'Đấu lại ' + DURATION + 's ▶';
      if (mode === 'online' && isGuest) startBtn.classList.add('hidden');
      DuoArena.SFX.win();
      var wWh = s1 > s2 ? 1 : (s2 > s1 ? 2 : 3);
      var msg = DuoArena.Players.win(mode, wWh, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
      DuoArena.toast(msg);
    }

    function handleHit(side, idx, fromNet) {
      if (!running) return;
      if (!fromNet && mode === 'online' && isGuest) {
        var gKind = holes1[idx];
        if (!gKind) return;
        if (gKind === 3) DuoArena.SFX.die(); else DuoArena.SFX.gem();
        flashBtn(btns1[idx], gKind !== 3);
        DuoArena.Net.send({ type: 'wh_hit', idx: idx });
        return;
      }
      var arr = (isTwin && side === 2) ? holes2 : holes1;
      var ttls = (isTwin && side === 2) ? ttl2 : ttl1;
      var btns = (isTwin && side === 2) ? btns2 : btns1;
      var kind = arr[idx];
      if (!kind) return;
      arr[idx] = 0; ttls[idx] = 0;
      var delta = kind === 1 ? 1 : (kind === 2 ? 3 : -2);
      if (side === 1) { s1 = Math.max(0, s1 + delta); s1El.textContent = String(s1); }
      else { s2 = Math.max(0, s2 + delta); s2El.textContent = String(s2); }

      if (delta > 0) DuoArena.SFX.gem(); else DuoArena.SFX.die();
      flashBtn(btns[idx], delta > 0);
      paintHoles(btns, arr);
      if (isHost) {
        DuoArena.Net.send({ type: 'wh_st', h: holes1, s1: s1, s2: s2, t: Math.ceil(timeLeft) });
      }
    }

    function step(dt) {
      if (!running || isGuest) return;
      timeLeft = Math.max(0, timeLeft - dt);
      var wSec = Math.ceil(timeLeft);
      if (wSec !== lastSec) { lastSec = wSec; timeEl.textContent = wSec + 's'; }
      if (timeLeft <= 0) {
        if (isHost) DuoArena.Net.send({ type: 'wh_end', s1: s1, s2: s2 });
        finishMatch();
        return;
      }

      // Decay active targets
      for (var i = 0; i < CELLS; i++) {
        if (holes1[i]) { ttl1[i] -= dt; if (ttl1[i] <= 0) { holes1[i] = 0; ttl1[i] = 0; } }
        if (isTwin && holes2[i]) { ttl2[i] -= dt; if (ttl2[i] <= 0) { holes2[i] = 0; ttl2[i] = 0; } }
      }

      spawnAcc += dt;
      var spawnInterval = timeLeft < 10 ? 0.42 : 0.56;
      if (spawnAcc >= spawnInterval) {
        spawnAcc = 0;
        spawnOn(holes1, ttl1);
        if (isTwin) spawnOn(holes2, ttl2);
      }

      if (mode === 'ai') {
        aiAcc += dt;
        var aiDelay = aiLevel === 'easy' ? 0.92 : (aiLevel === 'hard' ? 0.46 : 0.66);
        if (aiAcc >= aiDelay) {
          aiAcc = 0;
          var bestIdx = -1, bestVal = 0;
          for (var j = 0; j < CELLS; j++) {
            var v = holes1[j] === 2 ? 3 : (holes1[j] === 1 ? 1 : 0);
            if (v > bestVal) { bestVal = v; bestIdx = j; }
          }
          if (bestIdx >= 0) handleHit(2, bestIdx, true);
        }
      }

      paintHoles(btns1, holes1);
      if (isTwin) paintHoles(btns2, holes2);

      if (isHost) {
        netAcc += dt;
        if (netAcc >= 0.08) {
          netAcc = 0;
          DuoArena.Net.send({ type: 'wh_st', h: holes1, s1: s1, s2: s2, t: Math.ceil(timeLeft) });
        }
      }
    }

    container.querySelectorAll('.wh-hole').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        var s = isTwin ? Number(btn.dataset.whside) : (isGuest ? 2 : 1);
        handleHit(s, Number(btn.dataset.whi), false);
      });
    });

    container.querySelectorAll('[data-whai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.whai;
        container.querySelectorAll('[data-whai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    startBtn.onclick = function () { startBtn.blur(); startMatch(true); };
    if (mode === 'online' && isGuest) startBtn.classList.add('hidden');

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'wh_req_restart') { startMatch(true); DuoArena.toast('🔄 Khách đề nghị đấu lại!'); }
        else if (msg.type === 'wh_start') startMatch(false);
        else if (isHost && msg.type === 'wh_hit') handleHit(2, msg.idx, true);
        else if (isGuest && msg.type === 'wh_st') {
          if (!running && !finished) running = true;
          holes1 = msg.h || holes1;
          s1 = msg.s1; s2 = msg.s2;
          s1El.textContent = String(s1); s2El.textContent = String(s2);
          timeEl.textContent = msg.t + 's';
          paintHoles(btns1, holes1);
        } else if (isGuest && msg.type === 'wh_end') {
          s1 = msg.s1; s2 = msg.s2; s1El.textContent = String(s1); s2El.textContent = String(s2);
          finishMatch();
        }
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return {
      restart: function () {
        if (mode !== 'online' || isHost) startMatch(true);
        else { DuoArena.Net.send({ type: 'wh_req_restart', force: 1 }); DuoArena.toast('🔄 Đã gửi yêu cầu đấu lại tới chủ phòng!'); }
      },
      destroy: function () { destroyed = true; cancelAnimationFrame(rafId); whTimers.destroy(); }
    };
  };
})();
