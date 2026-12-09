(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  var SVG_X = '<svg viewBox="0 0 24 24" fill="none"><path d="M5 5L19 19M19 5L5 19" stroke="#fb7185" stroke-width="3.6" stroke-linecap="round"/></svg>';
  var SVG_O = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7.5" stroke="#38bdf8" stroke-width="3.4"/></svg>';

  /* =========================================================================
     1. CỜ CARO 15×15 (BÀN LỚN · QUÂN SVG PHÁT SÁNG · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createCaroGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var myMark = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var N = 15;
    var STARS = {};
    [[3,3],[3,11],[7,7],[11,3],[11,11]].forEach(function (p) { STARS[p[0] * N + p[1]] = true; });

    var grid = new Array(N * N).fill(0);
    var firstTurn = 1, turn = 1, winner = 0, winLine = [], lastIdx = -1;
    var blockRule = true, hasAutoRolled = false, rollingTurn = true;
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var aiTimer = null, initTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="cr-status">Lượt X</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat rand-pill hidden" id="cr-first-pill"></span>' +
            '<button type="button" class="btn-sm active" id="cr-rule">Luật chặn 2 đầu: BẬT</button>' +
            '<span class="pill-stat">X: ' + (mode === 'online' ? 'Chủ phòng' : 'P1') + ' · O: ' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="cr-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="caro-wrap"><div class="caro-board" id="cr-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#cr-status');
    var boardEl = container.querySelector('#cr-board');
    var ruleBtn = container.querySelector('#cr-rule');
    var rematchBtn = container.querySelector('#cr-rematch');
    var firstPill = container.querySelector('#cr-first-pill');

    // Stable 225 buttons built ONCE
    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < N * N; i++) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'caro-cell' + (STARS[i] ? ' star' : '');
      btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.caro-cell');
      if (!b || b.disabled) return;
      playCell(Number(b.dataset.idx), false);
    });

    function checkWinAt(idx, p) {
      var r = Math.floor(idx / N), c = idx % N;
      var dirs = [[0,1],[1,0],[1,1],[1,-1]];
      for (var d = 0; d < 4; d++) {
        var dr = dirs[d][0], dc = dirs[d][1], line = [idx];
        var r1 = r + dr, c1 = c + dc;
        while (r1 >= 0 && r1 < N && c1 >= 0 && c1 < N && grid[r1 * N + c1] === p) { line.push(r1 * N + c1); r1 += dr; c1 += dc; }
        var r2 = r - dr, c2 = c - dc;
        while (r2 >= 0 && r2 < N && c2 >= 0 && c2 < N && grid[r2 * N + c2] === p) { line.unshift(r2 * N + c2); r2 -= dr; c2 -= dc; }
        if (line.length >= 5) {
          if (blockRule && line.length === 5) {
            var opp = p === 1 ? 2 : 1;
            var blk1 = (r1 >= 0 && r1 < N && c1 >= 0 && c1 < N && grid[r1 * N + c1] === opp);
            var blk2 = (r2 >= 0 && r2 < N && c2 >= 0 && c2 < N && grid[r2 * N + c2] === opp);
            if (blk1 && blk2) continue;
          }
          return line;
        }
      }
      return null;
    }

    function evalPoint(idx, p) {
      var r = Math.floor(idx / N), c = idx % N;
      var dirs = [[0,1],[1,0],[1,1],[1,-1]], total = 0;
      for (var d = 0; d < 4; d++) {
        var dr = dirs[d][0], dc = dirs[d][1], cnt = 1, open = 0;
        var rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr * N + cc] === p) { cnt++; rr += dr; cc += dc; }
        if (rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr * N + cc] === 0) open++;
        rr = r - dr; cc = c - dc;
        while (rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr * N + cc] === p) { cnt++; rr -= dr; cc -= dc; }
        if (rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr * N + cc] === 0) open++;
        if (cnt >= 5) total += 100000;
        else if (cnt === 4 && open === 2) total += 15000;
        else if (cnt === 4 && open === 1) total += 2600;
        else if (cnt === 3 && open === 2) total += 1400;
        else if (cnt === 3 && open === 1) total += 180;
        else if (cnt === 2 && open === 2) total += 90;
        else if (cnt === 2 && open === 1) total += 18;
      }
      return total;
    }

    function aiBestMove() {
      var bestIdx = -1, bestScore = -1;
      for (var i = 0; i < N * N; i++) {
        if (grid[i] !== 0) continue;
        var r = Math.floor(i / N), c = i % N, near = false;
        for (var dr = -2; dr <= 2 && !near; dr++) {
          for (var dc = -2; dc <= 2 && !near; dc++) {
            var nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr * N + nc] !== 0) near = true;
          }
        }
        if (!near) continue;
        var sc = evalPoint(i, 2) * 1.15 + evalPoint(i, 1) + (14 - (Math.abs(r - 7) + Math.abs(c - 7)));
        if (sc > bestScore) { bestScore = sc; bestIdx = i; }
      }
      return bestIdx >= 0 ? bestIdx : Math.floor(N / 2) * N + Math.floor(N / 2);
    }

    function playCell(idx, fromNet) {
      if (winner || rollingTurn || grid[idx] !== 0) return;
      if (!fromNet && mode === 'online' && turn !== myMark) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      grid[idx] = turn; lastIdx = idx;
      DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'cr_move', idx: idx });

      var wl = checkWinAt(idx, turn);
      if (wl) { winner = turn; winLine = wl; DuoArena.SFX.win(); }
      else if (grid.every(function (v) { return v !== 0; })) { winner = 3; }
      else { turn = turn === 1 ? 2 : 1; }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () { playCell(aiBestMove(), true); }, 200);
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner === 3) {
        statusEl.textContent = 'Hòa cờ!'; statusEl.className = 'status-banner';
      } else if (winner) {
        var t = winner === 1 ? (mode === 'ai' ? 'Bạn (X) đã chiến thắng!' : 'X chiến thắng!') : (mode === 'ai' ? 'AI (O) đã chiến thắng!' : 'O chiến thắng!');
        statusEl.textContent = t; statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = mode === 'online'
          ? (turn === myMark ? 'Lượt của bạn (' + (myMark === 1 ? 'X' : 'O') + ')' : 'Đang chờ đối thủ...')
          : (turn === 1 ? 'Lượt X (P1)' : (mode === 'ai' ? 'AI (O) đang đi...' : 'Lượt O (P2)'));
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }
      var winSet = {};
      winLine.forEach(function (i) { winSet[i] = true; });
      for (var i = 0; i < N * N; i++) {
        var v = grid[i], cell = cells[i];
        cell.className = 'caro-cell' + (STARS[i] ? ' star' : '') + (v === 1 ? ' x' : (v === 2 ? ' o' : '')) + (i === lastIdx ? ' last' : '') + (winSet[i] ? ' win' : '');
        var wantSvg = v === 1 ? SVG_X : (v === 2 ? SVG_O : '');
        if (cell.dataset.v !== String(v)) { cell.innerHTML = wantSvg; cell.dataset.v = String(v); }
        cell.disabled = v !== 0 || !!winner || rollingTurn;
      }
    }

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      grid = new Array(N * N).fill(0);
      turn = startTurn || firstTurn;
      winner = 0; winLine = []; lastIdx = -1;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'cr_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () { playCell(aiBestMove(), true); }, 260);
      }
    }

    function runAutoRollOnce(picked) {
      if (hasAutoRolled) return;
      hasAutoRolled = true;
      var p1Lbl = mode === 'online' ? 'Chủ phòng (X)' : 'P1 (X)';
      var p2Lbl = mode === 'ai' ? 'AI (O)' : (mode === 'online' ? 'Khách (O)' : 'P2 (O)');
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) {
          firstTurn = w;
          rollingTurn = false;
          if (firstPill) { firstPill.textContent = '🎲 Đi trước: ' + (w === 1 ? p1Lbl : p2Lbl); firstPill.classList.remove('hidden'); }
          restart(false, w);
        }
      });
    }

    ruleBtn.onclick = function () {
      ruleBtn.blur(); blockRule = !blockRule;
      ruleBtn.classList.toggle('active', blockRule);
      ruleBtn.textContent = 'Luật chặn 2 đầu: ' + (blockRule ? 'BẬT' : 'TẮT');
      DuoArena.SFX.click();
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'cr_sync_req' && netRole === 'host') DuoArena.Net.send({ type: 'cr_init_turn', firstTurn: initialFirstTurn });
        else if (msg.type === 'cr_init_turn') runAutoRollOnce(msg.firstTurn);
        else if (msg.type === 'cr_move') playCell(msg.idx, true);
        else if (msg.type === 'cr_restart') restart(false, msg.startTurn);
      });
    }

    render();
    if (mode !== 'online') {
      runAutoRollOnce(initialFirstTurn);
    } else if (netRole === 'host') {
      DuoArena.Net.send({ type: 'cr_init_turn', firstTurn: initialFirstTurn });
      initTimer = setTimeout(function () { DuoArena.Net.send({ type: 'cr_init_turn', firstTurn: initialFirstTurn }); }, 240);
      runAutoRollOnce(initialFirstTurn);
    } else {
      DuoArena.Net.send({ type: 'cr_sync_req' });
    }
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); if (initTimer) clearTimeout(initTimer); }
    };
  };

  /* =========================================================================
     2. CỜ LẬT OTHELLO (BÀN LỚN 8×8 · GỢI Ý SỐ QUÂN LẬT · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createOthelloGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var myNum = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    var WEIGHTS = [
      120,-20, 20,  5,  5, 20,-20,120,
      -20,-40, -5, -5, -5, -5,-40,-20,
       20, -5, 15,  3,  3, 15, -5, 20,
        5, -5,  3,  3,  3,  3, -5,  5,
        5, -5,  3,  3,  3,  3, -5,  5,
       20, -5, 15,  3,  3, 15, -5, 20,
      -20,-40, -5, -5, -5, -5,-40,-20,
      120,-20, 20,  5,  5, 20,-20,120
    ];

    var board = new Array(64).fill(0);
    var firstTurn = 1, turn = 1, winner = 0, lastIdx = -1;
    var hasAutoRolled = false, rollingTurn = true;
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var aiTimer = null, initTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ot-status">Lượt Quân Đen</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">Đen (' + (mode === 'online' ? 'Chủ' : 'P1') + '): <strong id="ot-b">2</strong></span>' +
            '<span class="pill-stat">Trắng (' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '): <strong id="ot-w">2</strong></span>' +
            '<span class="pill-stat rand-pill hidden" id="ot-first-pill"></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ot-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="othello-wrap">' +
          '<div class="othello-scorebar">' +
            '<div class="othello-bar-b" id="ot-bar-b" style="width:50%"></div>' +
            '<div class="othello-bar-w" id="ot-bar-w" style="width:50%"></div>' +
          '</div>' +
          '<div class="othello-board" id="ot-board"></div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#ot-status');
    var boardEl = container.querySelector('#ot-board');
    var bEl = container.querySelector('#ot-b');
    var wEl = container.querySelector('#ot-w');
    var barB = container.querySelector('#ot-bar-b');
    var barW = container.querySelector('#ot-bar-w');
    var rematchBtn = container.querySelector('#ot-rematch');
    var firstPill = container.querySelector('#ot-first-pill');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 64; i++) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'othello-cell'; btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.othello-cell');
      if (!b || b.disabled) return;
      playMove(Number(b.dataset.idx), false);
    });

    function initBoard() {
      board = new Array(64).fill(0);
      board[27] = 2; board[28] = 1; board[35] = 1; board[36] = 2;
      turn = 1; winner = 0; lastIdx = -1;
    }

    function getFlips(b, idx, p) {
      if (b[idx] !== 0) return [];
      var r = Math.floor(idx / 8), c = idx % 8, opp = p === 1 ? 2 : 1, flips = [];
      for (var d = 0; d < 8; d++) {
        var dr = DIRS[d][0], dc = DIRS[d][1], rr = r + dr, cc = c + dc, line = [];
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === opp) { line.push(rr * 8 + cc); rr += dr; cc += dc; }
        if (line.length > 0 && rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === p) {
          for (var k = 0; k < line.length; k++) flips.push(line[k]);
        }
      }
      return flips;
    }

    function getValidMoves(b, p) {
      var list = [];
      for (var i = 0; i < 64; i++) {
        var fl = getFlips(b, i, p);
        if (fl.length > 0) list.push({ idx: i, flips: fl });
      }
      return list;
    }

    function evalOthello(b) {
      var sc = 0;
      for (var i = 0; i < 64; i++) { if (b[i] === 2) sc += WEIGHTS[i]; else if (b[i] === 1) sc -= WEIGHTS[i]; }
      sc += (getValidMoves(b, 2).length - getValidMoves(b, 1).length) * 6;
      return sc;
    }

    function minimax(b, depth, alpha, beta, maximizing) {
      var p = maximizing ? 2 : 1, moves = getValidMoves(b, p);
      if (depth === 0 || (moves.length === 0 && getValidMoves(b, p === 1 ? 2 : 1).length === 0)) {
        return { idx: -1, score: evalOthello(b) };
      }
      if (moves.length === 0) return minimax(b, depth - 1, alpha, beta, !maximizing);
      var best = { idx: moves[0].idx, score: maximizing ? -Infinity : Infinity };
      for (var i = 0; i < moves.length; i++) {
        var mv = moves[i], nb = b.slice();
        nb[mv.idx] = p;
        for (var k = 0; k < mv.flips.length; k++) nb[mv.flips[k]] = p;
        var res = minimax(nb, depth - 1, alpha, beta, !maximizing);
        if (maximizing) { if (res.score > best.score) best = { idx: mv.idx, score: res.score }; alpha = Math.max(alpha, best.score); }
        else { if (res.score < best.score) best = { idx: mv.idx, score: res.score }; beta = Math.min(beta, best.score); }
        if (alpha >= beta) break;
      }
      return best;
    }

    function countDiscs() {
      var b = 0, w = 0;
      for (var i = 0; i < 64; i++) { if (board[i] === 1) b++; else if (board[i] === 2) w++; }
      return { b: b, w: w };
    }

    function playMove(idx, fromNet) {
      if (winner || rollingTurn) return;
      if (!fromNet && mode === 'online' && turn !== myNum) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      var flips = getFlips(board, idx, turn);
      if (flips.length === 0) return;

      board[idx] = turn;
      flips.forEach(function (f) { board[f] = turn; });
      lastIdx = idx;
      DuoArena.SFX.flip();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ot_move', idx: idx });

      var next = turn === 1 ? 2 : 1;
      if (getValidMoves(board, next).length > 0) {
        turn = next;
      } else if (getValidMoves(board, turn).length > 0) {
        DuoArena.toast((next === 1 ? 'Đen' : 'Trắng') + ' không còn nước đi — Tiếp tục lượt!');
      } else {
        var cnt = countDiscs();
        winner = cnt.b > cnt.w ? 1 : (cnt.w > cnt.b ? 2 : 3);
        DuoArena.SFX.win();
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () {
          var pick = minimax(board, 3, -Infinity, Infinity, true).idx;
          if (pick >= 0) playMove(pick, true);
        }, 300);
      }
    }

    function render() {
      var cnt = countDiscs();
      bEl.textContent = String(cnt.b); wEl.textContent = String(cnt.w);
      var tot = Math.max(1, cnt.b + cnt.w);
      barB.style.width = ((cnt.b / tot) * 100).toFixed(1) + '%';
      barW.style.width = ((cnt.w / tot) * 100).toFixed(1) + '%';
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner === 3) {
        statusEl.textContent = 'Hòa cờ (' + cnt.b + ' - ' + cnt.w + ')!'; statusEl.className = 'status-banner';
      } else if (winner) {
        var wt = winner === 1 ? (mode === 'ai' ? 'Bạn (Đen) thắng!' : 'Quân Đen thắng!') : (mode === 'ai' ? 'AI (Trắng) thắng!' : 'Quân Trắng thắng!');
        statusEl.textContent = wt + ' (' + cnt.b + ' - ' + cnt.w + ')'; statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = mode === 'online'
          ? (turn === myNum ? 'Lượt của bạn (' + (myNum === 1 ? 'Đen' : 'Trắng') + ')' : 'Đang chờ đối thủ...')
          : (turn === 1 ? 'Lượt Quân Đen (P1)' : (mode === 'ai' ? 'AI (Trắng) đang đi...' : 'Lượt Quân Trắng (P2)'));
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var canInteract = !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === myNum));
      var validMap = {};
      if (canInteract) {
        getValidMoves(board, turn).forEach(function (m) { validMap[m.idx] = m.flips.length; });
      }

      for (var i = 0; i < 64; i++) {
        var cell = cells[i], v = board[i], flCnt = validMap[i] || 0;
        cell.className = 'othello-cell' + (flCnt ? ' valid' : '') + (i === lastIdx ? ' last' : '');
        var sig = v + ':' + flCnt;
        if (cell.dataset.sig !== sig) {
          if (v === 1) cell.innerHTML = '<span class="othello-disc black"></span>';
          else if (v === 2) cell.innerHTML = '<span class="othello-disc white"></span>';
          else if (flCnt) cell.innerHTML = '<span class="othello-hint">+' + flCnt + '</span>';
          else cell.innerHTML = '';
          cell.dataset.sig = sig;
        }
        cell.disabled = !flCnt;
      }
    }

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      initBoard();
      turn = (startTurn === 1 || startTurn === 2) ? startTurn : firstTurn;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ot_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () {
          var pick = minimax(board, 3, -Infinity, Infinity, true).idx;
          if (pick >= 0) playMove(pick, true);
        }, 320);
      }
    }

    function runAutoRollOnce(picked) {
      if (hasAutoRolled) return;
      hasAutoRolled = true;
      var p1Lbl = mode === 'online' ? 'Chủ phòng (Đen)' : 'P1 (Đen)';
      var p2Lbl = mode === 'ai' ? 'AI (Trắng)' : (mode === 'online' ? 'Khách (Trắng)' : 'P2 (Trắng)');
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) {
          firstTurn = w;
          rollingTurn = false;
          if (firstPill) { firstPill.textContent = '🎲 Đi trước: ' + (w === 1 ? p1Lbl : p2Lbl); firstPill.classList.remove('hidden'); }
          restart(false, w);
        }
      });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ot_sync_req' && netRole === 'host') DuoArena.Net.send({ type: 'ot_init_turn', firstTurn: initialFirstTurn });
        else if (msg.type === 'ot_init_turn') runAutoRollOnce(msg.firstTurn);
        else if (msg.type === 'ot_move') playMove(msg.idx, true);
        else if (msg.type === 'ot_restart') restart(false, msg.startTurn);
      });
    }

    initBoard(); render();
    if (mode !== 'online') {
      runAutoRollOnce(initialFirstTurn);
    } else if (netRole === 'host') {
      DuoArena.Net.send({ type: 'ot_init_turn', firstTurn: initialFirstTurn });
      initTimer = setTimeout(function () { DuoArena.Net.send({ type: 'ot_init_turn', firstTurn: initialFirstTurn }); }, 240);
      runAutoRollOnce(initialFirstTurn);
    } else {
      DuoArena.Net.send({ type: 'ot_sync_req' });
    }
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); if (initTimer) clearTimeout(initTimer); }
    };
  };

  /* =========================================================================
     3. CỜ ĐAM 8×8 / CHECKERS (ĂN LIÊN HOÀN · PHONG VUA · AI MINIMAX · 2 MÁY)
     ========================================================================= */
  DuoArena.createCheckersGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var CROWN_SVG = '<svg viewBox="0 0 24 24" fill="#fde047"><path d="M3 18h18v2H3v-2zm0-2L5 7l5 4 2-6 2 6 5-4 2 9H3z"/></svg>';

    var board = new Array(64).fill(0); // 1:P1 man, 3:P1 king, 2:P2 man, 4:P2 king
    var firstTurn = 1, turn = 1, winner = 0;
    var selected = -1, chainPiece = -1;
    var hasAutoRolled = false, rollingTurn = true;
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var aiTimer = null, initTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ck-status">Lượt Quân Đỏ</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">Đỏ (' + (mode === 'online' ? 'Chủ' : 'P1') + '): <strong id="ck-p1">12</strong></span>' +
            '<span class="pill-stat">Xanh (' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '): <strong id="ck-p2">12</strong></span>' +
            '<span class="pill-stat rand-pill hidden" id="ck-first-pill"></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ck-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="checkers-wrap"><div class="checkers-board" id="ck-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#ck-status');
    var boardEl = container.querySelector('#ck-board');
    var p1El = container.querySelector('#ck-p1');
    var p2El = container.querySelector('#ck-p2');
    var rematchBtn = container.querySelector('#ck-rematch');
    var firstPill = container.querySelector('#ck-first-pill');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 64; i++) {
      var r = Math.floor(i / 8), c = i % 8;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ck-cell ' + ((r + c) % 2 === 1 ? 'dark' : 'light');
      btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.ck-cell');
      if (!b) return;
      onCellClick(Number(b.dataset.idx));
    });

    function ownerOf(v) { return v === 0 ? 0 : (v === 1 || v === 3 ? 1 : 2); }
    function isKing(v) { return v === 3 || v === 4; }

    function initBoard() {
      board = new Array(64).fill(0);
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          if ((r + c) % 2 === 1) {
            if (r < 3) board[r * 8 + c] = 2;
            else if (r > 4) board[r * 8 + c] = 1;
          }
        }
      }
      turn = 1; winner = 0; selected = -1; chainPiece = -1;
    }

    function dirsFor(v) {
      if (isKing(v)) return [[-1,-1],[-1,1],[1,-1],[1,1]];
      return ownerOf(v) === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]];
    }

    function pieceCaptures(b, idx) {
      var v = b[idx], me = ownerOf(v);
      if (!me) return [];
      var r = Math.floor(idx / 8), c = idx % 8, dirs = dirsFor(v), res = [];
      for (var d = 0; d < dirs.length; d++) {
        var mr = r + dirs[d][0], mc = c + dirs[d][1];
        var jr = r + dirs[d][0] * 2, jc = c + dirs[d][1] * 2;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8) {
          var mid = b[mr * 8 + mc];
          if (mid !== 0 && ownerOf(mid) !== me && b[jr * 8 + jc] === 0) {
            res.push({ from: idx, to: jr * 8 + jc, cap: mr * 8 + mc });
          }
        }
      }
      return res;
    }

    function pieceSteps(b, idx) {
      var v = b[idx], me = ownerOf(v);
      if (!me) return [];
      var r = Math.floor(idx / 8), c = idx % 8, dirs = dirsFor(v), res = [];
      for (var d = 0; d < dirs.length; d++) {
        var nr = r + dirs[d][0], nc = c + dirs[d][1];
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === 0) {
          res.push({ from: idx, to: nr * 8 + nc, cap: -1 });
        }
      }
      return res;
    }

    function legalMoves(b, side, lockedIdx) {
      if (lockedIdx >= 0) return pieceCaptures(b, lockedIdx);
      var caps = [], steps = [];
      for (var i = 0; i < 64; i++) {
        if (ownerOf(b[i]) !== side) continue;
        var pc = pieceCaptures(b, i);
        for (var j = 0; j < pc.length; j++) caps.push(pc[j]);
        if (caps.length === 0) {
          var ps = pieceSteps(b, i);
          for (var k = 0; k < ps.length; k++) steps.push(ps[k]);
        }
      }
      return caps.length > 0 ? caps : steps;
    }

    function applyMoveSim(b, mv) {
      var nb = b.slice();
      var v = nb[mv.from];
      nb[mv.from] = 0;
      if (mv.cap >= 0) nb[mv.cap] = 0;
      var toR = Math.floor(mv.to / 8);
      var crowned = false;
      if (v === 1 && toR === 0) { v = 3; crowned = true; }
      if (v === 2 && toR === 7) { v = 4; crowned = true; }
      nb[mv.to] = v;
      return { board: nb, crowned: crowned };
    }

    function evalBoard(b) {
      var sc = 0;
      for (var i = 0; i < 64; i++) {
        var v = b[i];
        if (!v) continue;
        var r = Math.floor(i / 8), c = i % 8;
        var centerBonus = (c >= 2 && c <= 5) ? 4 : 0;
        if (v === 2) sc += 100 + r * 5 + centerBonus;
        else if (v === 4) sc += 175 + centerBonus;
        else if (v === 1) sc -= 100 + (7 - r) * 5 + centerBonus;
        else if (v === 3) sc -= 175 + centerBonus;
      }
      return sc;
    }

    function minimax(b, depth, alpha, beta, side, lockedIdx) {
      var moves = legalMoves(b, side, lockedIdx);
      if (moves.length === 0) return { move: null, score: side === 2 ? -9999 - depth : 9999 + depth };
      if (depth === 0) return { move: moves[0], score: evalBoard(b) };
      var maxing = side === 2;
      var best = { move: moves[0], score: maxing ? -Infinity : Infinity };
      for (var i = 0; i < moves.length; i++) {
        var mv = moves[i];
        var sim = applyMoveSim(b, mv);
        var moreJump = mv.cap >= 0 && !sim.crowned && pieceCaptures(sim.board, mv.to).length > 0;
        var res = moreJump
          ? minimax(sim.board, depth, alpha, beta, side, mv.to)
          : minimax(sim.board, depth - 1, alpha, beta, side === 1 ? 2 : 1, -1);
        if (maxing) {
          if (res.score > best.score) best = { move: mv, score: res.score };
          alpha = Math.max(alpha, best.score);
        } else {
          if (res.score < best.score) best = { move: mv, score: res.score };
          beta = Math.min(beta, best.score);
        }
        if (alpha >= beta) break;
      }
      return best;
    }

    function executeMove(mv, fromNet) {
      var sim = applyMoveSim(board, mv);
      board = sim.board;
      if (mv.cap >= 0) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ck_move', mv: mv });

      if (mv.cap >= 0 && !sim.crowned && pieceCaptures(board, mv.to).length > 0) {
        chainPiece = mv.to;
        selected = mv.to;
        render();
        if (mode === 'ai' && turn === 2) {
          aiTimer = setTimeout(runAITurn, 340);
        }
        return;
      }

      chainPiece = -1;
      selected = -1;
      var next = turn === 1 ? 2 : 1;
      if (legalMoves(board, next, -1).length === 0) {
        winner = turn;
        DuoArena.SFX.win();
      } else {
        turn = next;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(runAITurn, 320);
      }
    }

    function runAITurn() {
      if (winner || turn !== 2) return;
      var pick = minimax(board, 4, -Infinity, Infinity, 2, chainPiece).move;
      if (pick) executeMove(pick, true);
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function onCellClick(idx) {
      if (!canInteract()) return;
      var moves = legalMoves(board, turn, chainPiece);
      // If clicking a valid destination for the currently selected piece
      if (selected >= 0) {
        var found = moves.find(function (m) { return m.from === selected && m.to === idx; });
        if (found) { executeMove(found, false); return; }
      }
      // Otherwise select a piece of current player that has legal moves
      if (chainPiece >= 0) { selected = chainPiece; render(); return; }
      if (ownerOf(board[idx]) === turn) {
        var has = moves.some(function (m) { return m.from === idx; });
        if (has) { selected = idx; DuoArena.SFX.click(); render(); }
        else if (moves.length > 0 && moves[0].cap >= 0) {
          DuoArena.toast('Bắt buộc ăn quân đang được viền cam!');
        }
      }
    }

    function render() {
      var c1 = 0, c2 = 0;
      for (var i = 0; i < 64; i++) {
        if (ownerOf(board[i]) === 1) c1++; else if (ownerOf(board[i]) === 2) c2++;
      }
      p1El.textContent = String(c1); p2El.textContent = String(c2);
      rematchBtn.classList.toggle('hidden', !winner);

      var moves = winner ? [] : legalMoves(board, turn, chainPiece);
      var mustJump = moves.length > 0 && moves[0].cap >= 0;

      if (winner) {
        statusEl.textContent = winner === 1
          ? (mode === 'ai' ? 'Bạn (Đỏ) chiến thắng!' : 'Quân Đỏ thắng!')
          : (mode === 'ai' ? 'AI (Xanh) chiến thắng!' : 'Quân Xanh thắng!');
        statusEl.className = 'status-banner win';
      } else {
        var base = mode === 'online'
          ? (turn === mySide ? 'Lượt của bạn (' + (mySide === 1 ? 'Đỏ' : 'Xanh') + ')' : 'Đang chờ đối thủ...')
          : (turn === 1 ? 'Lượt Quân Đỏ (P1)' : (mode === 'ai' ? 'AI (Xanh) đang suy nghĩ...' : 'Lượt Quân Xanh (P2)'));
        statusEl.textContent = base + (mustJump && canInteract() ? ' · Bắt buộc ăn quân!' : '');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var destMap = {}, jumpSources = {};
      if (canInteract()) {
        moves.forEach(function (m) {
          if (m.from === selected) destMap[m.to] = true;
          if (m.cap >= 0) jumpSources[m.from] = true;
        });
      }

      for (var k = 0; k < 64; k++) {
        var r = Math.floor(k / 8), c = k % 8, v = board[k];
        var cell = cells[k];
        cell.className = 'ck-cell ' + ((r + c) % 2 === 1 ? 'dark' : 'light') +
          (k === selected ? ' selected' : '') +
          (destMap[k] ? ' movable' : '') +
          (jumpSources[k] && k !== selected ? ' must-jump' : '');
        var sig = String(v);
        if (cell.dataset.v !== sig) {
          if (v === 0) cell.innerHTML = '';
          else {
            var pCls = ownerOf(v) === 1 ? 'p1' : 'p2';
            cell.innerHTML = '<span class="ck-piece ' + pCls + '">' + (isKing(v) ? CROWN_SVG : '') + '</span>';
          }
          cell.dataset.v = sig;
        }
      }
    }

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      initBoard();
      turn = (startTurn === 1 || startTurn === 2) ? startTurn : firstTurn;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ck_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(runAITurn, 340);
      }
    }

    function runAutoRollOnce(picked) {
      if (hasAutoRolled) return;
      hasAutoRolled = true;
      var p1Lbl = mode === 'online' ? 'Chủ phòng (Đỏ)' : 'P1 (Đỏ)';
      var p2Lbl = mode === 'ai' ? 'AI (Xanh)' : (mode === 'online' ? 'Khách (Xanh)' : 'P2 (Xanh)');
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) {
          firstTurn = w;
          rollingTurn = false;
          if (firstPill) { firstPill.textContent = '🎲 Đi trước: ' + (w === 1 ? p1Lbl : p2Lbl); firstPill.classList.remove('hidden'); }
          restart(false, w);
        }
      });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ck_sync_req' && netRole === 'host') DuoArena.Net.send({ type: 'ck_init_turn', firstTurn: initialFirstTurn });
        else if (msg.type === 'ck_init_turn') runAutoRollOnce(msg.firstTurn);
        else if (msg.type === 'ck_move') executeMove(msg.mv, true);
        else if (msg.type === 'ck_restart') restart(false, msg.startTurn);
      });
    }

    initBoard(); render();
    if (mode !== 'online') {
      runAutoRollOnce(initialFirstTurn);
    } else if (netRole === 'host') {
      DuoArena.Net.send({ type: 'ck_init_turn', firstTurn: initialFirstTurn });
      initTimer = setTimeout(function () { DuoArena.Net.send({ type: 'ck_init_turn', firstTurn: initialFirstTurn }); }, 240);
      runAutoRollOnce(initialFirstTurn);
    } else {
      DuoArena.Net.send({ type: 'ck_sync_req' });
    }
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); if (initTimer) clearTimeout(initTimer); }
    };
  };

  /* =========================================================================
     4. Ô ĂN QUAN (TRÒ CHƠI DÂN GIAN · RẢI TỪNG BƯỚC · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createOAnQuanGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var pits = []; // 0:Quan L, 1..5:P1, 6:Quan R, 7..11:P2
    var score1 = 0, score2 = 0, firstTurn = 1, turn = 1, winner = 0;
    var selectedPit = -1, activeStepPit = -1, animating = false;
    var hasAutoRolled = false, rollingTurn = true;
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var timers = [];

    function schedule(fn, ms) {
      var id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function makeInitialPits() {
      var arr = [];
      for (var i = 0; i < 12; i++) {
        if (i === 0 || i === 6) arr.push({ dan: 0, quan: 1 });
        else arr.push({ dan: 5, quan: 0 });
      }
      return arr;
    }

    function pitTotal(pt) { return pt.dan + pt.quan * 10; }
    function isQuanEmpty(arr) { return pitTotal(arr[0]) === 0 && pitTotal(arr[6]) === 0; }
    function sideRange(side) { return side === 1 ? [1, 2, 3, 4, 5] : [7, 8, 9, 10, 11]; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="oq-status">Lượt Người chơi 1 (Hàng dưới)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + (mode === 'online' ? 'Chủ (Dưới)' : 'P1 (Dưới)') + ': <strong id="oq-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + (mode === 'ai' ? 'AI (Trên)' : (mode === 'online' ? 'Khách (Trên)' : 'P2 (Trên)')) + ': <strong id="oq-s2">0</strong></span>' +
            '<span class="pill-stat rand-pill hidden" id="oq-first-pill"></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="oq-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="oq-wrap">' +
          '<div class="oq-board" id="oq-board"></div>' +
          '<div class="oq-dir-bar" id="oq-dir-bar"></div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#oq-status');
    var boardEl = container.querySelector('#oq-board');
    var dirBarEl = container.querySelector('#oq-dir-bar');
    var s1El = container.querySelector('#oq-s1');
    var s2El = container.querySelector('#oq-s2');
    var rematchBtn = container.querySelector('#oq-rematch');
    var firstPill = container.querySelector('#oq-first-pill');

    // Pure simulator for AI evaluation
    function simulateMove(srcPits, startPit, dir) {
      var sim = srcPits.map(function (p) { return { dan: p.dan, quan: p.quan }; });
      var hand = sim[startPit].dan;
      sim[startPit].dan = 0;
      var pos = startPit, gained = 0, safety = 0;

      while (hand > 0 && safety < 140) {
        safety++;
        while (hand > 0) {
          pos = (pos + dir + 12) % 12;
          sim[pos].dan++;
          hand--;
        }
        var next = (pos + dir + 12) % 12;
        if (next === 0 || next === 6) break;
        if (sim[next].dan > 0) {
          hand = sim[next].dan;
          sim[next].dan = 0;
          pos = next;
        } else {
          // Capture chain
          var chkEmpty = next;
          while (safety < 140) {
            safety++;
            var target = (chkEmpty + dir + 12) % 12;
            if (pitTotal(sim[chkEmpty]) === 0 && pitTotal(sim[target]) > 0) {
              gained += pitTotal(sim[target]);
              sim[target].dan = 0; sim[target].quan = 0;
              chkEmpty = (target + dir + 12) % 12;
            } else break;
          }
          break;
        }
      }
      return { gained: gained, pits: sim };
    }

    function pickAIMove() {
      var range = sideRange(2);
      var best = null, bestVal = -999;
      range.forEach(function (pitIdx) {
        if (pits[pitIdx].dan <= 0) return;
        [-1, 1].forEach(function (dir) {
          var res = simulateMove(pits, pitIdx, dir);
          var score = res.gained * 10 + (isQuanEmpty(res.pits) ? 15 : 0) + Math.random() * 1.5;
          // Penalize leaving easy big Quan capture for P1
          if (score > bestVal) { bestVal = score; best = { pit: pitIdx, dir: dir }; }
        });
      });
      return best;
    }

    function canInteract() {
      return !winner && !animating && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function ensureSideHasStones(side) {
      var r = sideRange(side);
      var total = r.reduce(function (acc, idx) { return acc + pits[idx].dan; }, 0);
      if (total > 0) return;
      if (side === 1) score1 -= 5; else score2 -= 5;
      r.forEach(function (idx) { pits[idx].dan = 1; });
      DuoArena.toast((side === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2')) + ' hết quân — tự động rải 5 quân từ kho!');
    }

    function finishGame() {
      sideRange(1).forEach(function (i) { score1 += pits[i].dan; pits[i].dan = 0; });
      sideRange(2).forEach(function (i) { score2 += pits[i].dan; pits[i].dan = 0; });
      winner = score1 > score2 ? 1 : (score2 > score1 ? 2 : 3);
      animating = false; activeStepPit = -1; selectedPit = -1;
      DuoArena.SFX.win();
      render();
    }

    function animateMove(startPit, dir, fromNet) {
      if (animating || winner || pits[startPit].dan <= 0) return;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'oq_move', pit: startPit, dir: dir });

      animating = true;
      selectedPit = -1;
      var hand = pits[startPit].dan;
      pits[startPit].dan = 0;
      var pos = startPit;
      activeStepPit = startPit;
      DuoArena.SFX.click();
      render();

      function stepDrop() {
        if (hand > 0) {
          pos = (pos + dir + 12) % 12;
          pits[pos].dan++;
          hand--;
          activeStepPit = pos;
          DuoArena.SFX.move();
          render();
          schedule(stepDrop, 165);
          return;
        }
        // Finished current handful
        var next = (pos + dir + 12) % 12;
        if (next === 0 || next === 6) {
          endTurn();
          return;
        }
        if (pits[next].dan > 0) {
          hand = pits[next].dan;
          pits[next].dan = 0;
          pos = next;
          activeStepPit = next;
          DuoArena.SFX.flip();
          render();
          schedule(stepDrop, 210);
          return;
        }
        // Empty next pit -> check captures
        stepCapture(next);
      }

      function stepCapture(emptyPit) {
        var target = (emptyPit + dir + 12) % 12;
        if (pitTotal(pits[emptyPit]) === 0 && pitTotal(pits[target]) > 0) {
          var pts = pitTotal(pits[target]);
          pits[target].dan = 0; pits[target].quan = 0;
          if (turn === 1) score1 += pts; else score2 += pts;
          activeStepPit = target;
          DuoArena.SFX.gem();
          DuoArena.toast('Ăn được +' + pts + ' điểm!');
          render();
          var afterEmpty = (target + dir + 12) % 12;
          schedule(function () { stepCapture(afterEmpty); }, 340);
        } else {
          endTurn();
        }
      }

      function endTurn() {
        activeStepPit = -1;
        if (isQuanEmpty(pits)) { finishGame(); return; }
        turn = turn === 1 ? 2 : 1;
        ensureSideHasStones(turn);
        animating = false;
        render();
        if (!winner && mode === 'ai' && turn === 2) {
          schedule(function () {
            var mv = pickAIMove();
            if (mv) animateMove(mv.pit, mv.dir, true);
          }, 460);
        }
      }

      schedule(stepDrop, 180);
    }

    function stonesHTML(pt) {
      var out = '';
      if (pt.quan > 0) out += '<span class="oq-stone mandarin"></span>';
      var show = Math.min(pt.dan, 14);
      for (var i = 0; i < show; i++) out += '<span class="oq-stone"></span>';
      return out;
    }

    function render() {
      s1El.textContent = String(score1); s2El.textContent = String(score2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner === 3) {
        statusEl.textContent = 'Hòa điểm (' + score1 + ' - ' + score2 + ')!'; statusEl.className = 'status-banner';
      } else if (winner) {
        var wt = winner === 1
          ? (mode === 'ai' ? 'Bạn (Hàng dưới) thắng!' : 'Người chơi 1 thắng!')
          : (mode === 'ai' ? 'AI (Hàng trên) thắng!' : 'Người chơi 2 thắng!');
        statusEl.textContent = wt + ' (' + score1 + ' - ' + score2 + ')'; statusEl.className = 'status-banner win';
      } else if (animating) {
        statusEl.textContent = 'Đang rải quân...'; statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      } else {
        statusEl.textContent = mode === 'online'
          ? (turn === mySide ? 'Lượt của bạn — Chọn 1 ô dân và hướng rải' : 'Đang chờ đối thủ rải quân...')
          : (turn === 1 ? 'Lượt P1 (Hàng dưới) — Chọn ô để rải' : (mode === 'ai' ? 'AI đang tính nước rải...' : 'Lượt P2 (Hàng trên) — Chọn ô để rải'));
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var ok = canInteract();
      var myRange = sideRange(turn);

      function pitBtnHTML(idx, extraCls, label) {
        var pt = pits[idx];
        var playable = ok && myRange.indexOf(idx) !== -1 && pt.dan > 0;
        var cls = 'oq-pit ' + (extraCls || '') +
          (playable ? ' playable' : '') +
          (idx === selectedPit ? ' selected' : '') +
          (idx === activeStepPit ? ' active-step' : '');
        return (
          '<button type="button" class="' + cls + '" data-pit="' + idx + '"' + (playable ? '' : ' disabled') + '>' +
            '<span class="oq-pit-label">' + label + '</span>' +
            '<div class="oq-stones">' + stonesHTML(pt) + '</div>' +
            '<span class="oq-count">' + pitTotal(pt) + '</span>' +
          '</button>'
        );
      }

      // Grid order: Quan Left (col 1, row 1-2), Top row (11,10,9,8,7), Quan Right (col 7, row 1-2), Bottom row (1,2,3,4,5)
      boardEl.innerHTML =
        pitBtnHTML(0, 'quan-left', 'Quan Trái') +
        [11, 10, 9, 8, 7].map(function (idx, n) { return pitBtnHTML(idx, '', 'Trên ' + (n + 1)); }).join('') +
        pitBtnHTML(6, 'quan-right', 'Quan Phải') +
        [1, 2, 3, 4, 5].map(function (idx, n) { return pitBtnHTML(idx, '', 'Dưới ' + (n + 1)); }).join('');



      if (selectedPit >= 0 && ok) {
        // Visually left vs right depends on top row (P2) vs bottom row (P1)
        var leftDir = turn === 1 ? -1 : 1;
        var rightDir = turn === 1 ? 1 : -1;
        dirBarEl.innerHTML =
          '<button type="button" class="oq-dir-btn" id="oq-go-l">◀ Rải sang trái</button>' +
          '<button type="button" class="oq-dir-btn" id="oq-go-r">Rải sang phải ▶</button>';
        dirBarEl.querySelector('#oq-go-l').onclick = function () { animateMove(selectedPit, leftDir, false); };
        dirBarEl.querySelector('#oq-go-r').onclick = function () { animateMove(selectedPit, rightDir, false); };
      } else {
        dirBarEl.innerHTML = ok
          ? '<span style="color:var(--text-soft);font-size:13px;">Bấm vào một ô có quân bên phần sân của bạn để chọn hướng rải.</span>'
          : '';
      }
    }

    boardEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-pit]');
      if (!btn || btn.disabled) return;
      var idx = Number(btn.dataset.pit);
      if (!canInteract() || sideRange(turn).indexOf(idx) === -1 || pits[idx].dan <= 0) return;
      selectedPit = idx;
      DuoArena.SFX.click();
      render();
    });

    function restart(broadcast, startTurn) {
      clearTimers();
      pits = makeInitialPits();
      score1 = 0; score2 = 0; turn = startTurn || firstTurn; winner = 0;
      selectedPit = -1; activeStepPit = -1; animating = false;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'oq_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        schedule(function () {
          var mv = pickAIMove();
          if (mv) animateMove(mv.pit, mv.dir, true);
        }, 460);
      }
    }

    function runAutoRollOnce(picked) {
      if (hasAutoRolled) return;
      hasAutoRolled = true;
      var p1Lbl = mode === 'online' ? 'Chủ phòng (Dưới)' : 'P1 (Dưới)';
      var p2Lbl = mode === 'ai' ? 'AI (Trên)' : (mode === 'online' ? 'Khách (Trên)' : 'P2 (Trên)');
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) {
          firstTurn = w;
          rollingTurn = false;
          if (firstPill) { firstPill.textContent = '🎲 Đi trước: ' + (w === 1 ? p1Lbl : p2Lbl); firstPill.classList.remove('hidden'); }
          restart(false, w);
        }
      });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'oq_sync_req' && netRole === 'host') DuoArena.Net.send({ type: 'oq_init_turn', firstTurn: initialFirstTurn });
        else if (msg.type === 'oq_init_turn') runAutoRollOnce(msg.firstTurn);
        else if (msg.type === 'oq_move') animateMove(msg.pit, msg.dir, true);
        else if (msg.type === 'oq_restart') restart(false, msg.startTurn);
      });
    }

    restart(false);
    if (mode !== 'online') {
      runAutoRollOnce(initialFirstTurn);
    } else if (netRole === 'host') {
      DuoArena.Net.send({ type: 'oq_init_turn', firstTurn: initialFirstTurn });
      schedule(function () { DuoArena.Net.send({ type: 'oq_init_turn', firstTurn: initialFirstTurn }); }, 240);
      runAutoRollOnce(initialFirstTurn);
    } else {
      DuoArena.Net.send({ type: 'oq_sync_req' });
    }
    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };
})();
