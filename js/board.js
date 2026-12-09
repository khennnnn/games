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
    var turn = 1, winner = 0, winLine = [], lastIdx = -1;
    var blockRule = true;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="cr-status">Lượt X</span></div>' +
          '<div class="subbar-group">' +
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
      if (winner || grid[idx] !== 0) return;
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
        cell.disabled = v !== 0 || !!winner;
      }
    }

    function restart(broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      grid = new Array(N * N).fill(0); turn = 1; winner = 0; winLine = []; lastIdx = -1;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'cr_restart' });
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
        if (msg.type === 'cr_move') playCell(msg.idx, true);
        if (msg.type === 'cr_restart') restart(false);
      });
    }

    render();
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); }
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
    var turn = 1, winner = 0, lastIdx = -1;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ot-status">Lượt Quân Đen</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">Đen (' + (mode === 'online' ? 'Chủ' : 'P1') + '): <strong id="ot-b">2</strong></span>' +
            '<span class="pill-stat">Trắng (' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '): <strong id="ot-w">2</strong></span>' +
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
      if (winner) return;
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

      var canInteract = !winner && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === myNum));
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

    function restart(broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      initBoard(); render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ot_restart' });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ot_move') playMove(msg.idx, true);
        if (msg.type === 'ot_restart') restart(false);
      });
    }

    initBoard(); render();
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); }
    };
  };
})();
