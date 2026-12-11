(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. CỜ CHẶN TƯỜNG / QUORIDOR 9×9 (ĐẶT TƯỜNG BFS · AI TỐI ƯU · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createQuoridorGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var N = 9;
    var p1 = { r: 8, c: 4, walls: 10 }; // Goal: r === 0
    var p2 = { r: 0, c: 4, walls: 10 }; // Goal: r === 8
    var hWalls = new Uint8Array(64); // 8x8 intersections: horizontal wall below (r,c)-(r,c+1)
    var vWalls = new Uint8Array(64); // 8x8 intersections: vertical wall right of (r,c)-(r+1,c)
    var tool = 'move'; // 'move' | 'wallH' | 'wallV'
    var firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="qr-status">Cờ Chặn Tường Quoridor</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam ↑') + ' · Tường: <strong id="qr-w1">10</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh ↓') + ' · Tường: <strong id="qr-w2">10</strong></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="qr-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="qr-tools">' +
          '<button type="button" class="btn-sm active" data-qrt="move">♟ Di chuyển quân</button>' +
          '<button type="button" class="btn-sm" data-qrt="wallH">▬ Đặt tường Ngang</button>' +
          '<button type="button" class="btn-sm" data-qrt="wallV">▮ Đặt tường Dọc</button>' +
        '</div>' +
        '<div class="qr-wrap"><div class="qr-card" id="qr-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#qr-status');
    var w1El = container.querySelector('#qr-w1');
    var w2El = container.querySelector('#qr-w2');
    var rematchBtn = container.querySelector('#qr-rematch');
    var boardEl = container.querySelector('#qr-board');

    function blockedEdge(r1, c1, r2, c2) {
      if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N) return true;
      if (r2 === r1 + 1 && c2 === c1) {
        return (c1 < 8 && hWalls[r1 * 8 + c1]) || (c1 > 0 && hWalls[r1 * 8 + (c1 - 1)]);
      }
      if (r2 === r1 - 1 && c2 === c1) {
        return (c1 < 8 && hWalls[r2 * 8 + c1]) || (c1 > 0 && hWalls[r2 * 8 + (c1 - 1)]);
      }
      if (c2 === c1 + 1 && r2 === r1) {
        return (r1 < 8 && vWalls[r1 * 8 + c1]) || (r1 > 0 && vWalls[(r1 - 1) * 8 + c1]);
      }
      if (c2 === c1 - 1 && r2 === r1) {
        return (r1 < 8 && vWalls[r1 * 8 + c2]) || (r1 > 0 && vWalls[(r1 - 1) * 8 + c2]);
      }
      return true;
    }

    function shortestPathDist(startR, startC, goalRow) {
      var dist = new Int8Array(81);
      dist.fill(-1);
      var q = [startR * N + startC];
      dist[startR * N + startC] = 0;
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      while (q.length > 0) {
        var u = q.shift();
        var ur = Math.floor(u / N), uc = u % N;
        if (ur === goalRow) return dist[u];
        for (var d = 0; d < 4; d++) {
          var nr = ur + dirs[d][0], nc = uc + dirs[d][1];
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          var vi = nr * N + nc;
          if (dist[vi] !== -1) continue;
          if (!blockedEdge(ur, uc, nr, nc)) {
            dist[vi] = dist[u] + 1;
            q.push(vi);
          }
        }
      }
      return 999;
    }

    function legalPawnMoves(side) {
      var me = side === 1 ? p1 : p2;
      var opp = side === 1 ? p2 : p1;
      var out = [];
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      dirs.forEach(function (d) {
        var nr = me.r + d[0], nc = me.c + d[1];
        if (blockedEdge(me.r, me.c, nr, nc)) return;
        if (nr === opp.r && nc === opp.c) {
          // Jump straight over opponent if possible; otherwise side-step
          var jr = nr + d[0], jc = nc + d[1];
          if (!blockedEdge(nr, nc, jr, jc)) {
            out.push([jr, jc]);
          } else {
            var sides = d[0] !== 0 ? [[0,-1],[0,1]] : [[-1,0],[1,0]];
            sides.forEach(function (sd) {
              var sr = nr + sd[0], sc = nc + sd[1];
              if (!blockedEdge(nr, nc, sr, sc)) out.push([sr, sc]);
            });
          }
        } else {
          out.push([nr, nc]);
        }
      });
      return out;
    }

    function canPlaceWall(kind, wr, wc) {
      if (wr < 0 || wr >= 8 || wc < 0 || wc >= 8) return false;
      var idx = wr * 8 + wc;
      if (hWalls[idx] || vWalls[idx]) return false;
      if (kind === 'H') {
        if ((wc > 0 && hWalls[wr * 8 + wc - 1]) || (wc < 7 && hWalls[wr * 8 + wc + 1])) return false;
        hWalls[idx] = 1;
        var ok = shortestPathDist(p1.r, p1.c, 0) < 999 && shortestPathDist(p2.r, p2.c, 8) < 999;
        hWalls[idx] = 0;
        return ok;
      } else {
        if ((wr > 0 && vWalls[(wr - 1) * 8 + wc]) || (wr < 7 && vWalls[(wr + 1) * 8 + wc])) return false;
        vWalls[idx] = 1;
        var ok2 = shortestPathDist(p1.r, p1.c, 0) < 999 && shortestPathDist(p2.r, p2.c, 8) < 999;
        vWalls[idx] = 0;
        return ok2;
      }
    }

    function pickAIMove() {
      var myDist = shortestPathDist(p2.r, p2.c, 8);
      var oppDist = shortestPathDist(p1.r, p1.c, 0);
      var moves = legalPawnMoves(2);
      var bestPawn = moves[0], bestPawnDist = 999;
      moves.forEach(function (m) {
        var d = shortestPathDist(m[0], m[1], 8);
        if (d < bestPawnDist || (d === bestPawnDist && Math.random() < 0.35)) {
          bestPawnDist = d; bestPawn = m;
        }
      });

      // Win immediately if 1 step from goal
      if (bestPawnDist === 0) return { act: 'move', r: bestPawn[0], c: bestPawn[1] };

      // Consider placing a wall if opponent is close or ahead and AI has walls left
      if (p2.walls > 0 && (oppDist <= myDist || oppDist <= 4)) {
        var bestWall = null, bestGain = 1.5;
        // Check candidate walls near opponent's position
        for (var wr = Math.max(0, p1.r - 2); wr <= Math.min(7, p1.r + 1); wr++) {
          for (var wc = Math.max(0, p1.c - 2); wc <= Math.min(7, p1.c + 1); wc++) {
            ['H', 'V'].forEach(function (k) {
              if (!canPlaceWall(k, wr, wc)) return;
              var idx = wr * 8 + wc;
              if (k === 'H') hWalls[idx] = 1; else vWalls[idx] = 1;
              var newOpp = shortestPathDist(p1.r, p1.c, 0);
              var newMy = shortestPathDist(p2.r, p2.c, 8);
              if (k === 'H') hWalls[idx] = 0; else vWalls[idx] = 0;
              var gain = (newOpp - oppDist) - (newMy - myDist) * 0.9;
              if (gain > bestGain) { bestGain = gain; bestWall = { act: 'wall', k: k, r: wr, c: wc }; }
            });
          }
        }
        if (bestWall) return bestWall;
      }
      return { act: 'move', r: bestPawn[0], c: bestPawn[1] };
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function executeAction(actObj, fromNet) {
      if (winner || rollingTurn) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (!fromNet && !canInteract()) return;

      var me = turn === 1 ? p1 : p2;
      if (actObj.act === 'move') {
        var legal = legalPawnMoves(turn);
        var ok = legal.some(function (m) { return m[0] === actObj.r && m[1] === actObj.c; });
        if (!ok) return;
        me.r = actObj.r; me.c = actObj.c;
        DuoArena.SFX.move();
      } else if (actObj.act === 'wall') {
        if (me.walls <= 0 || !canPlaceWall(actObj.k, actObj.r, actObj.c)) {
          if (!fromNet) DuoArena.toast('Không thể đặt tường tại đây (chồng tường hoặc bịt kín đường đi)!', true);
          return;
        }
        if (actObj.k === 'H') hWalls[actObj.r * 8 + actObj.c] = 1;
        else vWalls[actObj.r * 8 + actObj.c] = 1;
        me.walls--;
        tool = 'move';
        DuoArena.SFX.flip();
      } else return;

      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'qr_act', act: actObj });

      if (p1.r === 0) { winner = 1; DuoArena.SFX.win(); }
      else if (p2.r === 8) { winner = 2; DuoArena.SFX.win(); }
      else { turn = turn === 1 ? 2 : 1; }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () { executeAction(pickAIMove(), true); }, 360);
      }
    }

    function render() {
      w1El.textContent = String(p1.walls); w2El.textContent = String(p2.walls);
      rematchBtn.classList.toggle('hidden', !winner);
      container.querySelectorAll('[data-qrt]').forEach(function (b) {
        b.classList.toggle('active', b.dataset.qrt === tool);
      });

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam ↑' : 'Xanh ↓', 'Đi quân hoặc đặt tường');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var STEP = 58, TILE = 46, PAD = 18;
      var SIZE = PAD * 2 + (N - 1) * STEP + TILE;
      var ok = canInteract();
      var legalMap = {};
      if (ok && tool === 'move') {
        legalPawnMoves(turn).forEach(function (m) { legalMap[m[0] + ',' + m[1]] = true; });
      }
      var curWalls = (turn === 1 ? p1.walls : p2.walls);

      var parts = ['<svg class="qr-svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" xmlns="http://www.w3.org/2000/svg">'];
      // Goal glow rails
      parts.push('<rect x="' + PAD + '" y="4" width="' + (SIZE - PAD * 2) + '" height="7" rx="3.5" fill="#fb923c" opacity="0.85"/>');
      parts.push('<rect x="' + PAD + '" y="' + (SIZE - 11) + '" width="' + (SIZE - PAD * 2) + '" height="7" rx="3.5" fill="#38bdf8" opacity="0.85"/>');

      // 9x9 tiles
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var x = PAD + c * STEP, y = PAD + r * STEP;
          var isLegal = !!legalMap[r + ',' + c];
          var fill = isLegal ? 'rgba(34, 197, 94, 0.34)' : '#6e472b';
          var stroke = isLegal ? '#4ade80' : '#4a2e1b';
          parts.push('<rect class="qr-tile' + (isLegal ? ' legal' : '') + '" data-qrr="' + r + '" data-qrc="' + c + '" x="' + x + '" y="' + y + '" width="' + TILE + '" height="' + TILE + '" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isLegal ? 2.6 : 1.5) + '"/>');
        }
      }

      // Placed walls
      for (var wr = 0; wr < 8; wr++) {
        for (var wc = 0; wc < 8; wc++) {
          var idx = wr * 8 + wc;
          if (hWalls[idx]) {
            var hx = PAD + wc * STEP, hy = PAD + wr * STEP + TILE + 2;
            parts.push('<rect x="' + hx + '" y="' + hy + '" width="' + (TILE * 2 + (STEP - TILE)) + '" height="8" rx="4" fill="#f5d08a" stroke="#92400e" stroke-width="1.5"/>');
          }
          if (vWalls[idx]) {
            var vx = PAD + wc * STEP + TILE + 2, vy = PAD + wr * STEP;
            parts.push('<rect x="' + vx + '" y="' + vy + '" width="8" height="' + (TILE * 2 + (STEP - TILE)) + '" rx="4" fill="#f5d08a" stroke="#92400e" stroke-width="1.5"/>');
          }
        }
      }

      // Interactive wall slots when Wall tool is selected
      if (ok && (tool === 'wallH' || tool === 'wallV') && curWalls > 0) {
        var wk = tool === 'wallH' ? 'H' : 'V';
        for (var ar = 0; ar < 8; ar++) {
          for (var ac = 0; ac < 8; ac++) {
            if (!canPlaceWall(wk, ar, ac)) continue;
            var ix = PAD + ac * STEP + TILE + 6;
            var iy = PAD + ar * STEP + TILE + 6;
            if (wk === 'H') {
              parts.push('<rect class="qr-wslot" data-qrwh="' + ar + ',' + ac + '" x="' + (PAD + ac * STEP + 4) + '" y="' + (iy - 6) + '" width="' + (STEP + TILE - 8) + '" height="12" rx="6" fill="rgba(253,224,71,0.16)" stroke="rgba(253,224,71,0.6)" stroke-width="1.4" stroke-dasharray="4 3"/>');
            } else {
              parts.push('<rect class="qr-wslot" data-qrwv="' + ar + ',' + ac + '" x="' + (ix - 6) + '" y="' + (PAD + ar * STEP + 4) + '" width="12" height="' + (STEP + TILE - 8) + '" rx="6" fill="rgba(253,224,71,0.16)" stroke="rgba(253,224,71,0.6)" stroke-width="1.4" stroke-dasharray="4 3"/>');
            }
          }
        }
      }

      // Pawns
      var p1x = PAD + p1.c * STEP + TILE / 2, p1y = PAD + p1.r * STEP + TILE / 2;
      var p2x = PAD + p2.c * STEP + TILE / 2, p2y = PAD + p2.r * STEP + TILE / 2;
      parts.push('<circle cx="' + p1x + '" cy="' + p1y + '" r="16" fill="#ea580c" stroke="' + (turn === 1 && !winner ? '#fde047' : '#fed7aa') + '" stroke-width="3.5" pointer-events="none"/>');
      parts.push('<text x="' + p1x + '" y="' + (p1y + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" pointer-events="none">▲</text>');
      parts.push('<circle cx="' + p2x + '" cy="' + p2y + '" r="16" fill="#0284c7" stroke="' + (turn === 2 && !winner ? '#fde047' : '#bae6fd') + '" stroke-width="3.5" pointer-events="none"/>');
      parts.push('<text x="' + p2x + '" y="' + (p2y + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" pointer-events="none">▼</text>');

      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    boardEl.addEventListener('click', function (e) {
      if (!canInteract()) return;
      var wh = e.target.closest('[data-qrwh]');
      if (wh) {
        var sp = wh.dataset.qrwh.split(',');
        executeAction({ act: 'wall', k: 'H', r: Number(sp[0]), c: Number(sp[1]) }, false);
        return;
      }
      var wv = e.target.closest('[data-qrwv]');
      if (wv) {
        var spv = wv.dataset.qrwv.split(',');
        executeAction({ act: 'wall', k: 'V', r: Number(spv[0]), c: Number(spv[1]) }, false);
        return;
      }
      var tile = e.target.closest('.qr-tile.legal');
      if (tile) {
        executeAction({ act: 'move', r: Number(tile.dataset.qrr), c: Number(tile.dataset.qrc) }, false);
      }
    });

    container.querySelectorAll('[data-qrt]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); tool = btn.dataset.qrt; DuoArena.SFX.click(); render();
      };
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      p1 = { r: 8, c: 4, walls: 10 }; p2 = { r: 0, c: 4, walls: 10 };
      hWalls.fill(0); vWalls.fill(0);
      tool = 'move'; turn = startTurn || firstTurn; winner = 0;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'qr_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () { executeAction(pickAIMove(), true); }, 380);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'qr',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      onDone: function (w) { firstTurn = w; rollingTurn = false; restart(false, w); }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'qr_act') executeAction(msg.act, true);
        else if (msg.type === 'qr_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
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
     2. CỜ THÚ / ĐẤU THÚ 7×9 (CHUỘT ĂN VOI · SÔNG · BẪY · HANG · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createJungleGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var ROWS = 9, COLS = 7;
    var ANIMALS = [
      null,
      { r: 1, icon: '🐭', name: 'Chuột' },
      { r: 2, icon: '🐱', name: 'Mèo' },
      { r: 3, icon: '🐶', name: 'Chó' },
      { r: 4, icon: '🐺', name: 'Sói' },
      { r: 5, icon: '🐆', name: 'Báo' },
      { r: 6, icon: '🐯', name: 'Hổ' },
      { r: 7, icon: '🦁', name: 'Sư tử' },
      { r: 8, icon: '🐘', name: 'Voi' }
    ];

    function isRiver(r, c) { return (r >= 3 && r <= 5) && (c === 1 || c === 2 || c === 4 || c === 5); }
    function isDen(r, c) { return (r === 0 && c === 3) ? 2 : ((r === 8 && c === 3) ? 1 : 0); }
    function trapOwner(r, c) {
      if ((r === 0 && (c === 2 || c === 4)) || (r === 1 && c === 3)) return 2;
      if ((r === 8 && (c === 2 || c === 4)) || (r === 7 && c === 3)) return 1;
      return 0;
    }

    var board = new Array(ROWS * COLS).fill(null); // { s: 1|2, rank: 1..8 }
    var firstTurn = 1, turn = 1, winner = 0, selected = -1, lastMove = null, rollingTurn = true;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="jg-status">Cờ Thú (Đấu Thú 7×9)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">🐭(1) ăn 🐘(8) · 🐯🦁 nhảy sông</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="jg-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="jg-wrap"><div class="jg-board" id="jg-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#jg-status');
    var rematchBtn = container.querySelector('#jg-rematch');
    var boardEl = container.querySelector('#jg-board');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < ROWS * COLS; i++) {
      var r = Math.floor(i / COLS), c = i % COLS;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jg-cell' + (isRiver(r, c) ? ' river' : '') + (isDen(r, c) ? (' den den-p' + isDen(r, c)) : '') + (trapOwner(r, c) ? ' trap' : '');
      btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);

    function initBoard() {
      board = new Array(ROWS * COLS).fill(null);
      // P2 (Blue, Top)
      var p2Init = [[0,0,7],[0,6,6],[1,1,3],[1,5,2],[2,0,1],[2,2,5],[2,4,4],[2,6,8]];
      // P1 (Orange, Bottom)
      var p1Init = [[8,6,7],[8,0,6],[7,5,3],[7,1,2],[6,6,1],[6,4,5],[6,2,4],[6,0,8]];
      p2Init.forEach(function (x) { board[x[0] * COLS + x[1]] = { s: 2, rank: x[2] }; });
      p1Init.forEach(function (x) { board[x[0] * COLS + x[1]] = { s: 1, rank: x[2] }; });
      selected = -1; lastMove = null; winner = 0;
    }

    function canCapture(attacker, fromR, fromC, defender, toR, toC) {
      if (!defender) return true;
      if (attacker.s === defender.s) return false;
      // Rat cannot capture from inside river onto land (and land cannot capture rat in river)
      if (isRiver(fromR, fromC) !== isRiver(toR, toC)) return false;
      // Enemy inside attacker's trap has rank 0 -> anyone can capture!
      if (trapOwner(toR, toC) === attacker.s) return true;
      if (attacker.rank === 1 && defender.rank === 8) return true;
      if (attacker.rank === 8 && defender.rank === 1) return false;
      return attacker.rank >= defender.rank;
    }

    function legalMovesFrom(b, idx) {
      var pc = b[idx];
      if (!pc) return [];
      var r = Math.floor(idx / COLS), c = idx % COLS, out = [];
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      dirs.forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;
        // Lion(7) & Tiger(6) jump over river if no rat in path
        if (isRiver(nr, nc) && (pc.rank === 6 || pc.rank === 7)) {
          var blocked = false;
          while (isRiver(nr, nc)) {
            if (b[nr * COLS + nc]) { blocked = true; break; }
            nr += d[0]; nc += d[1];
          }
          if (blocked || nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;
        } else if (isRiver(nr, nc) && pc.rank !== 1) {
          return;
        }
        // Cannot enter own den
        if (isDen(nr, nc) === pc.s) return;
        var target = b[nr * COLS + nc];
        if (canCapture(pc, r, c, target, nr, nc)) {
          out.push(nr * COLS + nc);
        }
      });
      return out;
    }

    function allSideMoves(b, side) {
      var list = [];
      for (var i = 0; i < b.length; i++) {
        if (b[i] && b[i].s === side) {
          legalMovesFrom(b, i).forEach(function (to) { list.push({ from: i, to: to }); });
        }
      }
      return list;
    }

    function pickAIMove() {
      var moves = allSideMoves(board, 2);
      if (moves.length === 0) return null;
      var best = moves[0], bestSc = -99999;
      moves.forEach(function (mv) {
        var pc = board[mv.from], cap = board[mv.to];
        var tr = Math.floor(mv.to / COLS), tc = mv.to % COLS;
        var fr = Math.floor(mv.from / COLS), fc = mv.from % COLS;
        var sc = Math.random() * 4;
        if (isDen(tr, tc) === 1) sc += 10000;
        if (cap) sc += cap.rank * 28 + (cap.rank === 1 && pc.rank !== 8 ? 20 : 0);
        // Advance toward P1 den (8, 3)
        var dBefore = Math.abs(fr - 8) + Math.abs(fc - 3);
        var dAfter = Math.abs(tr - 8) + Math.abs(tc - 3);
        sc += (dBefore - dAfter) * (5 + pc.rank * 0.7);
        // Check if opponent can immediately recapture on mv.to
        var nb = board.slice();
        nb[mv.to] = pc; nb[mv.from] = null;
        var oppMoves = allSideMoves(nb, 1);
        var threatened = oppMoves.some(function (om) { return om.to === mv.to; });
        if (threatened) sc -= pc.rank * 22;
        if (trapOwner(tr, tc) === 1) sc -= 12;
        if (sc > bestSc) { bestSc = sc; best = mv; }
      });
      return best;
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function executeMove(from, to, fromNet) {
      if (winner || rollingTurn || !board[from] || board[from].s !== turn) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (legalMovesFrom(board, from).indexOf(to) === -1) return;

      var captured = board[to];
      board[to] = board[from];
      board[from] = null;
      lastMove = { from: from, to: to };
      selected = -1;
      if (captured) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'jg_mv', from: from, to: to });

      var tr = Math.floor(to / COLS), tc = to % COLS;
      var next = turn === 1 ? 2 : 1;
      var oppHasPieces = board.some(function (p) { return p && p.s === next; });
      if (isDen(tr, tc) === next || !oppHasPieces || allSideMoves(board, next).length === 0) {
        winner = turn; DuoArena.SFX.win();
      } else {
        turn = next;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) executeMove(mv.from, mv.to, true);
        }, 360);
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam ↑' : 'Xanh ↓');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var ok = canInteract();
      var destMap = {};
      if (ok && selected >= 0) {
        legalMovesFrom(board, selected).forEach(function (t) { destMap[t] = true; });
      }

      for (var i = 0; i < cells.length; i++) {
        var r = Math.floor(i / COLS), c = i % COLS;
        var pc = board[i], cell = cells[i];
        var cls = 'jg-cell' +
          (isRiver(r, c) ? ' river' : '') +
          (isDen(r, c) ? (' den den-p' + isDen(r, c)) : '') +
          (trapOwner(r, c) ? ' trap' : '') +
          (i === selected ? ' selected' : '') +
          (destMap[i] ? ' movable' : '') +
          (lastMove && (lastMove.from === i || lastMove.to === i) ? ' last' : '');
        cell.className = cls;

        var sig = pc ? (pc.s + ':' + pc.rank) : (isDen(r, c) ? 'D' : (trapOwner(r, c) ? 'T' : ''));
        if (cell.dataset.sig !== sig) {
          if (pc) {
            var a = ANIMALS[pc.rank];
            cell.title = a.name + ' (Cấp ' + pc.rank + ')';
            cell.innerHTML = '<span class="jg-piece p' + pc.s + '"><span class="jg-ico">' + a.icon + '</span><span class="jg-rk">' + pc.rank + '</span></span>';
          } else if (isDen(r, c)) {
            cell.innerHTML = '<span class="jg-mark">🏰</span>';
          } else if (trapOwner(r, c)) {
            cell.innerHTML = '<span class="jg-mark">⚠️</span>';
          } else {
            cell.innerHTML = '';
          }
          cell.dataset.sig = sig;
        }
      }
    }

    boardEl.addEventListener('click', function (e) {
      if (!canInteract()) return;
      var btn = e.target.closest('.jg-cell');
      if (!btn) return;
      var idx = Number(btn.dataset.idx);
      if (selected >= 0 && legalMovesFrom(board, selected).indexOf(idx) !== -1) {
        executeMove(selected, idx, false);
        return;
      }
      if (board[idx] && board[idx].s === turn) {
        selected = selected === idx ? -1 : idx;
        DuoArena.SFX.click();
        render();
      }
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      initBoard();
      turn = startTurn || firstTurn;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'jg_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) executeMove(mv.from, mv.to, true);
        }, 380);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'jg',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      onDone: function (w) { firstTurn = w; rollingTurn = false; restart(false, w); }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'jg_mv') executeMove(msg.from, msg.to, true);
        else if (msg.type === 'jg_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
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
     3. BẮN PHÁO TỌA ĐỘ / ARTILLERY DUEL (GÓC · LỰC · GIÓ · ĐỊA HÌNH PHÁ HỦY)
     ========================================================================= */
  DuoArena.createArtilleryGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var W = 1040, H = 520, GRAV = 420;
    var terrain = new Float32Array(W);
    var p1 = { x: 150, hp: 100, ang: 48, pow: 68, cluster: 1 };
    var p2 = { x: W - 150, hp: 100, ang: 48, pow: 68, cluster: 1 };
    var turn = 1, wind = 0, currentSeed = 101, winner = 0, firing = false, useCluster = false;
    var shells = [], particles = [], trail = [];
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ' HP: <strong id="ar-hp1">100</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ' HP: <strong id="ar-hp2">100</strong></span>' +
            '<span class="pill-stat" id="ar-wind">🌬️ Gió: 0</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="ar-status">Lượt Cam — Chỉnh Góc &amp; Lực rồi Bắn!</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ar-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="ar-wrap">' +
          '<canvas id="ar-canvas"></canvas>' +
        '</div>' +
        '<div class="art-controls">' +
          '<label class="art-slider"><span>Góc: <strong id="ar-ang-val">48°</strong></span><input type="range" id="ar-ang" min="15" max="82" value="48"/></label>' +
          '<label class="art-slider"><span>Lực: <strong id="ar-pow-val">68%</strong></span><input type="range" id="ar-pow" min="25" max="100" value="68"/></label>' +
          '<button type="button" class="btn-sm" id="ar-cluster">💥 Đạn chùm x3 (1)</button>' +
          '<button type="button" class="btn-primary" id="ar-fire">🔥 KHAI HỎA</button>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#ar-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var hp1El = container.querySelector('#ar-hp1');
    var hp2El = container.querySelector('#ar-hp2');
    var windEl = container.querySelector('#ar-wind');
    var statusEl = container.querySelector('#ar-status');
    var angIn = container.querySelector('#ar-ang');
    var powIn = container.querySelector('#ar-pow');
    var angVal = container.querySelector('#ar-ang-val');
    var powVal = container.querySelector('#ar-pow-val');
    var clusterBtn = container.querySelector('#ar-cluster');
    var fireBtn = container.querySelector('#ar-fire');
    var rematchBtn = container.querySelector('#ar-rematch');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#ar-wrap'), W, H, { hasControls: true, maxScale: 1.3, mobileReserve: 290 });
    }

    function genTerrain(seed) {
      var s = seed || (1 + Math.floor(Math.random() * 9999));
      var pA = (s % 7) * 0.4 + 0.5;
      var pB = ((s >> 3) % 9) * 0.35 + 1.1;
      for (var x = 0; x < W; x++) {
        var nx = x / W;
        var hill = Math.sin(nx * Math.PI) * 145 + Math.sin(nx * Math.PI * 3 + pA) * 38 + Math.cos(nx * Math.PI * 5 + pB) * 16;
        terrain[x] = Math.max(165, Math.min(H - 55, H - 105 - hill));
      }
      // Flatten spawn pads
      for (var i = -24; i <= 24; i++) {
        terrain[p1.x + i] = terrain[p1.x];
        terrain[p2.x + i] = terrain[p2.x];
      }
      return s;
    }

    function burst(x, y, col, n) {
      for (var i = 0; i < (n || 24); i++) {
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 250;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, life: 0.55, max: 0.55, col: col, r: 3 + Math.random() * 3.5 });
      }
    }

    function canControl() {
      return !winner && !firing && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function syncControlsToActive() {
      var cur = turn === 1 ? p1 : p2;
      angIn.value = String(cur.ang); powIn.value = String(cur.pow);
      angVal.textContent = cur.ang + '°'; powVal.textContent = cur.pow + '%';
      clusterBtn.textContent = '💥 Đạn chùm x3 (' + cur.cluster + ')';
      clusterBtn.classList.toggle('active', useCluster && cur.cluster > 0);
      var ok = canControl();
      angIn.disabled = !ok; powIn.disabled = !ok;
      fireBtn.disabled = !ok;
      clusterBtn.disabled = !ok || cur.cluster <= 0;
    }

    function updateHUD() {
      hp1El.textContent = String(Math.max(0, Math.round(p1.hp)));
      hp2El.textContent = String(Math.max(0, Math.round(p2.hp)));
      windEl.textContent = wind === 0 ? '🌬️ Gió: Lặng' : ('🌬️ Gió: ' + (wind > 0 ? '→ ' : '← ') + Math.abs(wind));
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh');
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam' : 'Xanh', 'Chỉnh Góc & Lực rồi Khai Hỏa');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }
      syncControlsToActive();
    }

    function carveCrater(cx, cy, rad) {
      var x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(W - 1, Math.ceil(cx + rad));
      for (var x = x0; x <= x1; x++) {
        var dx = x - cx;
        var dy = Math.sqrt(Math.max(0, rad * rad - dx * dx));
        var bottom = cy + dy;
        if (terrain[x] < bottom) terrain[x] = Math.min(H - 18, bottom);
      }
    }

    function fireShot(ang, pow, isCluster, nextWind, fromNet) {
      if (winner || firing) return;
      var shooter = turn === 1 ? p1 : p2;
      shooter.ang = ang; shooter.pow = pow;
      var cl = isCluster && shooter.cluster > 0;
      if (cl) shooter.cluster--;
      useCluster = false;

      var upcomingWind = typeof nextWind === 'number' ? nextWind : (Math.floor(Math.random() * 13) - 6) * 14;
      if (!fromNet && mode === 'online') {
        DuoArena.Net.send({ type: 'ar_fire', ang: ang, pow: pow, cl: cl ? 1 : 0, nw: upcomingWind });
      }

      firing = true;
      trail = [];
      shells = [];
      var rad = (ang * Math.PI) / 180;
      var dir = turn === 1 ? 1 : -1;
      var spd = 240 + pow * 5.9;
      var sx = shooter.x + dir * 22;
      var sy = terrain[shooter.x] - 20;

      var spreads = cl ? [-0.075, 0, 0.075] : [0];
      spreads.forEach(function (da) {
        var a = rad + da;
        shells.push({
          x: sx, y: sy,
          vx: Math.cos(a) * spd * dir,
          vy: -Math.sin(a) * spd,
          rad: cl ? 26 : 36,
          dmg: cl ? 28 : 44,
          col: turn === 1 ? '#fb923c' : '#38bdf8',
          nextWind: upcomingWind
        });
      });
      DuoArena.SFX.shoot();
      updateHUD();
    }

    function solveAIShot() {
      // Simulate candidate angles & powers to find one landing near P1
      var bestA = 50, bestP = 70, bestErr = 99999;
      for (var a = 32; a <= 76; a += 4) {
        for (var p = 36; p <= 98; p += 4) {
          var rad = (a * Math.PI) / 180, spd = 240 + p * 5.9;
          var x = p2.x - 22, y = terrain[p2.x] - 20;
          var vx = -Math.cos(rad) * spd, vy = -Math.sin(rad) * spd;
          for (var t = 0; t < 240; t++) {
            var dt = 0.025;
            vx += wind * dt; vy += GRAV * dt;
            x += vx * dt; y += vy * dt;
            if (x < 0 || x >= W || y > H) break;
            if (y >= terrain[Math.floor(x)] || Math.hypot(x - p1.x, y - (terrain[p1.x] - 12)) < 24) {
              var err = Math.hypot(x - p1.x, y - (terrain[p1.x] - 12));
              if (err < bestErr) { bestErr = err; bestA = a; bestP = p; }
              break;
            }
          }
        }
      }
      // Small human-like imperfection so match stays exciting
      bestA = Math.max(15, Math.min(82, Math.round(bestA + (Math.random() - 0.5) * 4)));
      bestP = Math.max(25, Math.min(100, Math.round(bestP + (Math.random() - 0.5) * 5)));
      var useCl = p2.cluster > 0 && p1.hp <= 55 && Math.random() < 0.6;
      fireShot(bestA, bestP, useCl, null, true);
    }

    function explodeShell(sh) {
      DuoArena.SFX.explode();
      carveCrater(sh.x, sh.y, sh.rad);
      burst(sh.x, sh.y, sh.col, 24);
      [p1, p2].forEach(function (tk) {
        var ty = terrain[tk.x] - 12;
        var dist = Math.hypot(sh.x - tk.x, sh.y - ty);
        if (dist < sh.rad + 26) {
          var factor = Math.max(0.25, 1 - dist / (sh.rad + 32));
          tk.hp = Math.max(0, tk.hp - Math.round(sh.dmg * factor));
        }
      });
    }

    function stepPhysics(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      if (!firing) return;
      var upcomingWind = wind;
      for (var s = shells.length - 1; s >= 0; s--) {
        var sh = shells[s];
        upcomingWind = sh.nextWind;
        sh.vx += wind * dt;
        sh.vy += GRAV * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        trail.push({ x: sh.x, y: sh.y, col: sh.col });
        if (trail.length > 90) trail.shift();

        var hitOut = sh.x < -30 || sh.x > W + 30 || sh.y > H + 30;
        var ix = Math.max(0, Math.min(W - 1, Math.floor(sh.x)));
        var hitGround = !hitOut && sh.y >= terrain[ix];
        var hitTank = !hitOut && (Math.hypot(sh.x - p1.x, sh.y - (terrain[p1.x] - 12)) < 20 || Math.hypot(sh.x - p2.x, sh.y - (terrain[p2.x] - 12)) < 20);

        if (hitGround || hitTank) {
          explodeShell(sh);
          shells.splice(s, 1);
        } else if (hitOut) {
          shells.splice(s, 1);
        }
      }

      if (shells.length === 0) {
        firing = false;
        if (p1.hp <= 0 && p2.hp <= 0) { winner = 3; DuoArena.SFX.win(); }
        else if (p2.hp <= 0) { winner = 1; DuoArena.SFX.win(); }
        else if (p1.hp <= 0) { winner = 2; DuoArena.SFX.win(); }
        else {
          turn = turn === 1 ? 2 : 1;
          wind = upcomingWind;
        }
        updateHUD();
        if (!winner && mode === 'ai' && turn === 2) {
          if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(solveAIShot, 650);
        }
      }
    }

    function drawCannon(tk, col, rim, faceDir, active) {
      var y = terrain[tk.x];
      var rad = (tk.ang * Math.PI) / 180;
      ctx.save();
      ctx.translate(tk.x, y);
      // Barrel
      ctx.strokeStyle = rim; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(Math.cos(rad) * 28 * faceDir, -12 - Math.sin(rad) * 28); ctx.stroke();
      // Body
      if (active) DuoArena.drawGlow(ctx, 0, -8, col, 30);
      ctx.fillStyle = col; ctx.strokeStyle = active ? '#fde047' : rim; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-20, -16, 40, 16, 7); ctx.fill(); ctx.stroke();
      // HP bar above
      ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(-24, -40, 48, 7);
      ctx.fillStyle = tk.hp > 40 ? '#34d399' : '#f43f5e';
      ctx.fillRect(-24, -40, 48 * Math.max(0, tk.hp / 100), 7);
      ctx.restore();
    }

    var _arOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var arSkyCache = _arOff.canvas;
    (function bakeArtSky() {
      var ac = _arOff.ctx;
      var sky = ac.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.42, '#7c2d52'); sky.addColorStop(0.76, '#ea580c'); sky.addColorStop(1, '#fde047');
      ac.fillStyle = sky; ac.fillRect(0, 0, W, H);
      var sunG = ac.createRadialGradient(W * 0.52, H * 0.48, 12, W * 0.52, H * 0.48, 150);
      sunG.addColorStop(0, 'rgba(254, 249, 195, 0.92)'); sunG.addColorStop(0.5, 'rgba(251, 146, 60, 0.25)'); sunG.addColorStop(1, 'transparent');
      ac.fillStyle = sunG; ac.beginPath(); ac.arc(W * 0.52, H * 0.48, 150, 0, Math.PI * 2); ac.fill();
    })();
    var arEarthGrad = ctx.createLinearGradient(0, 150, 0, H);
    arEarthGrad.addColorStop(0, '#5c3a21'); arEarthGrad.addColorStop(0.55, '#3b2416'); arEarthGrad.addColorStop(1, '#1f130c');

    function render() {
      ctx.drawImage(arSkyCache, 0, 0, W, H);

      // Layered terracotta earth terrain
      ctx.fillStyle = arEarthGrad;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x < W; x += 2) ctx.lineTo(x, terrain[x]);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, terrain[0]);
      for (var x2 = 2; x2 < W; x2 += 2) ctx.lineTo(x2, terrain[x2]);
      ctx.stroke();

      // Aim preview dotted arc for active player
      if (canControl()) {
        var cur = turn === 1 ? p1 : p2, dir = turn === 1 ? 1 : -1;
        var rad = (cur.ang * Math.PI) / 180;
        var spd = 240 + cur.pow * 5.9;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
        for (var k = 1; k <= 7; k++) {
          var t = k * 0.065;
          var px = cur.x + dir * 22 + Math.cos(rad) * spd * dir * t + 0.5 * wind * t * t;
          var py = terrain[cur.x] - 20 - Math.sin(rad) * spd * t + 0.5 * GRAV * t * t;
          ctx.beginPath(); ctx.arc(px, py, 3.2 - k * 0.25, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Shell trails & shells
      trail.forEach(function (tr, i) {
        ctx.globalAlpha = (i + 1) / trail.length * 0.55;
        ctx.fillStyle = tr.col;
        ctx.beginPath(); ctx.arc(tr.x, tr.y, 3, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      shells.forEach(function (sh) {
        ctx.save(); ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sh.x, sh.y, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      drawCannon(p1, '#ea580c', '#fed7aa', 1, turn === 1 && !winner);
      drawCannon(p2, '#0284c7', '#bae6fd', -1, turn === 2 && !winner);

      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    angIn.addEventListener('input', function () {
      var cur = turn === 1 ? p1 : p2;
      cur.ang = Number(angIn.value); angVal.textContent = cur.ang + '°';
    });
    powIn.addEventListener('input', function () {
      var cur = turn === 1 ? p1 : p2;
      cur.pow = Number(powIn.value); powVal.textContent = cur.pow + '%';
    });
    clusterBtn.onclick = function () {
      clusterBtn.blur();
      var cur = turn === 1 ? p1 : p2;
      if (cur.cluster <= 0) return;
      useCluster = !useCluster; DuoArena.SFX.click(); syncControlsToActive();
    };
    fireBtn.onclick = function () {
      fireBtn.blur();
      if (!canControl()) return;
      var cur = turn === 1 ? p1 : p2;
      fireShot(cur.ang, cur.pow, useCluster, null, false);
    };

    var keys = {};
    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (!canControl()) return;
        var cur = turn === 1 ? p1 : p2;
        if (code === 'ArrowUp' || code === 'KeyW') { cur.ang = Math.min(82, cur.ang + 2); syncControlsToActive(); }
        else if (code === 'ArrowDown' || code === 'KeyS') { cur.ang = Math.max(15, cur.ang - 2); syncControlsToActive(); }
        else if (code === 'ArrowRight' || code === 'KeyD') { cur.pow = Math.min(100, cur.pow + 2); syncControlsToActive(); }
        else if (code === 'ArrowLeft' || code === 'KeyA') { cur.pow = Math.max(25, cur.pow - 2); syncControlsToActive(); }
        else if (code === 'Space' || code === 'Enter') fireShot(cur.ang, cur.pow, useCluster, null, false);
      }
    });

    function restart(broadcast, syncedSeed, syncedWind) {
      if (aiTimer) clearTimeout(aiTimer);
      p1 = { x: 150, hp: 100, ang: 48, pow: 68, cluster: 1 };
      p2 = { x: W - 150, hp: 100, ang: 48, pow: 68, cluster: 1 };
      turn = 1; winner = 0; firing = false; useCluster = false;
      shells = []; trail = []; particles = [];
      currentSeed = genTerrain(syncedSeed);
      wind = typeof syncedWind === 'number' ? syncedWind : (Math.floor(Math.random() * 11) - 5) * 14;
      updateHUD();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ar_init', seed: currentSeed, wind: wind });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'ar_sync_req') DuoArena.Net.send({ type: 'ar_init', seed: currentSeed, wind: wind });
        else if (msg.type === 'ar_init') restart(false, msg.seed, msg.wind);
        else if (msg.type === 'ar_fire') fireShot(msg.ang, msg.pow, !!msg.cl, msg.nw, true);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      accum += dt;
      while (accum >= 1 / 60) { stepPhysics(1 / 60); accum -= 1 / 60; }
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize();
    if (mode === 'online' && !isHost) {
      genTerrain(101); updateHUD();
      DuoArena.Net.send({ type: 'ar_sync_req' });
    } else {
      restart(isHost);
    }
    rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        if (aiTimer) clearTimeout(aiTimer);
        keyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. ĐOÁN MÃ BÍ MẬT / MASTERMIND DUEL (6 MÀU · 4 Ô · AI SUY LUẬN · 2 MÁY)
     ========================================================================= */
  DuoArena.createMastermindGame = function (container, options) {
    var mode = options.mode || 'ai';

    var PALETTE = [
      { id: 0, name: 'Đỏ',   hex: '#f43f5e' },
      { id: 1, name: 'Cam',  hex: '#f97316' },
      { id: 2, name: 'Vàng', hex: '#facc15' },
      { id: 3, name: 'Lá',   hex: '#10b981' },
      { id: 4, name: 'Xanh', hex: '#0ea5e9' },
      { id: 5, name: 'Tím',  hex: '#a855f7' }
    ];

    function scoreCode(secret, guess) {
      var exact = 0, sCnt = [0,0,0,0,0,0], gCnt = [0,0,0,0,0,0];
      for (var i = 0; i < 4; i++) {
        if (secret[i] === guess[i]) exact++;
        else { sCnt[secret[i]]++; gCnt[guess[i]]++; }
      }
      var misplaced = 0;
      for (var c = 0; c < 6; c++) misplaced += Math.min(sCnt[c], gCnt[c]);
      return { exact: exact, misplaced: misplaced };
    }

    function randomCode() {
      return [0,1,2,3].map(function () { return Math.floor(Math.random() * 6); });
    }

    // All 1296 combinations for logical AI solver
    var ALL_CODES = [];
    for (var a = 0; a < 6; a++) for (var b = 0; b < 6; b++) for (var c = 0; c < 6; c++) for (var d = 0; d < 6; d++) ALL_CODES.push([a,b,c,d]);

    var mySecret = [], oppSecret = [];
    var myGuesses = [], oppGuesses = [];
    var draft = [-1, -1, -1, -1];
    var phase = 'play'; // 'setup_p1' | 'setup_online' | 'wait_online' | 'play' | 'over'
    var aiCandidates = [];
    var localRound = 1, p1Score = 0, p2Score = 0;
    var winner = 0, aiBusy = false;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mm2-status">Đoán Mã Bí Mật (4 màu)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat">🟢 Đúng vị trí · 🟡 Sai vị trí</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="mm2-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="mm2-layout">' +
          '<div class="mm2-panel">' +
            '<div class="mm2-head"><strong id="mm2-left-title">Bảng giải mã của bạn</strong><span class="pill-stat" id="mm2-left-cnt">0/10 lượt</span></div>' +
            '<div class="mm2-rows" id="mm2-rows"></div>' +
            '<div class="mm2-builder" id="mm2-builder">' +
              '<div class="mm2-slots" id="mm2-slots"></div>' +
              '<div class="mm2-palette" id="mm2-palette">' +
                PALETTE.map(function (p) {
                  return '<button type="button" class="mm2-color" data-mmc="' + p.id + '" style="background:' + p.hex + '" title="' + p.name + '"></button>';
                }).join('') +
              '</div>' +
              '<div class="mm2-btn-row">' +
                '<button type="button" class="btn-secondary" id="mm2-clear">Xóa dòng</button>' +
                '<button type="button" class="btn-primary" id="mm2-submit">Xác nhận</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="mm2-panel side" id="mm2-opp-panel">' +
            '<div class="mm2-head"><strong id="mm2-right-title">' + (mode === 'ai' ? 'AI đang giải mã của bạn' : (mode === 'online' ? 'Tiến độ đối thủ' : 'Điểm 2 hiệp (1 máy)')) + '</strong><span class="pill-stat" id="mm2-right-cnt">0 lượt</span></div>' +
            '<div class="mm2-secret-box" id="mm2-secret-box"></div>' +
            '<div class="mm2-rows compact" id="mm2-opp-rows"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#mm2-status');
    var leftTitle = container.querySelector('#mm2-left-title');
    var leftCnt = container.querySelector('#mm2-left-cnt');
    var rightCnt = container.querySelector('#mm2-right-cnt');
    var rowsEl = container.querySelector('#mm2-rows');
    var oppRowsEl = container.querySelector('#mm2-opp-rows');
    var secretBox = container.querySelector('#mm2-secret-box');
    var slotsEl = container.querySelector('#mm2-slots');
    var builderEl = container.querySelector('#mm2-builder');
    var submitBtn = container.querySelector('#mm2-submit');
    var rematchBtn = container.querySelector('#mm2-rematch');

    function pegsHTML(code, small) {
      return code.map(function (cid) {
        var col = cid >= 0 ? PALETTE[cid].hex : 'transparent';
        return '<span class="mm2-peg' + (small ? ' sm' : '') + (cid < 0 ? ' empty' : '') + '" style="background:' + col + '"></span>';
      }).join('');
    }

    function cluesHTML(ex, mis) {
      var out = '';
      for (var i = 0; i < ex; i++) out += '<i class="mm2-clue exact"></i>';
      for (var j = 0; j < mis; j++) out += '<i class="mm2-clue mis"></i>';
      for (var k = ex + mis; k < 4; k++) out += '<i class="mm2-clue"></i>';
      return '<div class="mm2-clues">' + out + '</div>';
    }

    function render() {
      rematchBtn.classList.toggle('hidden', phase !== 'over');
      var isSetting = phase === 'setup_p1' || phase === 'setup_online';
      builderEl.classList.toggle('hidden', phase === 'over' || phase === 'wait_online' || phase === 'wait_ai');
      submitBtn.textContent = isSetting ? '🔒 Khóa Mã Bí Mật' : '🔍 Thử Đoán';
      submitBtn.disabled = aiBusy || draft.indexOf(-1) !== -1;

      if (phase === 'setup_p1') {
        statusEl.textContent = 'Hiệp ' + localRound + '/2: Người chơi ' + (localRound === 1 ? '1' : '2') + ' đặt kín 4 màu bí mật!';
        statusEl.className = 'status-banner p1';
        leftTitle.textContent = 'Đặt mã bí mật cho đối thủ giải';
      } else if (phase === 'setup_online') {
        statusEl.textContent = 'Chọn 4 màu bí mật của bạn để đối thủ đoán!';
        statusEl.className = 'status-banner p1';
        leftTitle.textContent = 'Tạo mã bí mật của bạn';
      } else if (phase === 'wait_online') {
        statusEl.textContent = myGuesses.length >= 10
          ? 'Bạn đã dùng hết 10 lượt — Đang chờ kết quả đối thủ!'
          : 'Đã khóa mã! Đang chờ đối thủ tạo mã bí mật...';
        statusEl.className = 'status-banner';
      } else if (phase === 'wait_ai') {
        statusEl.textContent = 'Bạn đã dùng hết 10 lượt — AI đang đoán lượt cuối...';
        statusEl.className = 'status-banner';
      } else if (phase === 'play') {
        statusEl.textContent = mode === 'local'
          ? ('Hiệp ' + localRound + '/2: Người chơi ' + (localRound === 1 ? '2' : '1') + ' đang giải mã!')
          : 'Đua giải mã! Tìm đúng chuỗi 4 màu trước đối thủ!';
        statusEl.className = 'status-banner p2';
        leftTitle.textContent = mode === 'local' ? ('Lượt đoán của Người chơi ' + (localRound === 1 ? '2' : '1')) : 'Bảng giải mã của bạn';
      }

      leftCnt.textContent = myGuesses.length + '/10 lượt';
      rightCnt.textContent = mode === 'local'
        ? ('P1: ' + (p1Score || '—') + ' · P2: ' + (p2Score || '—'))
        : (oppGuesses.length + '/10 lượt');

      // Render slots in builder
      slotsEl.innerHTML = draft.map(function (cid, idx) {
        return '<button type="button" class="mm2-slot' + (cid < 0 ? ' empty' : '') + '" data-mms="' + idx + '" style="background:' + (cid >= 0 ? PALETTE[cid].hex : '') + '">' + (cid < 0 ? (idx + 1) : '') + '</button>';
      }).join('');

      // Render guess history
      rowsEl.innerHTML = myGuesses.length === 0
        ? '<div class="mm2-empty">Chọn 4 màu ở bên dưới rồi nhấn ' + (isSetting ? 'Khóa Mã Bí Mật' : 'Thử Đoán') + '.</div>'
        : myGuesses.map(function (g, i) {
            return '<div class="mm2-row"><span class="mm2-idx">#' + (i + 1) + '</span><div class="mm2-pegs">' + pegsHTML(g.code, false) + '</div>' + cluesHTML(g.exact, g.misplaced) + '</div>';
          }).join('');

      // Render secret box
      if (phase === 'over' && oppSecret.length === 4) {
        secretBox.innerHTML = '<span>Đáp án cần tìm:</span><div class="mm2-pegs">' + pegsHTML(oppSecret, true) + '</div>';
      } else if (mySecret.length === 4 && mode !== 'local') {
        secretBox.innerHTML = '<span>Mã của bạn (giữ kín):</span><div class="mm2-pegs">' + pegsHTML(mySecret, true) + '</div>';
      } else {
        secretBox.innerHTML = '<span>Mã bí mật: 4 màu ẩn</span>';
      }

      oppRowsEl.innerHTML = oppGuesses.map(function (g, i) {
        return '<div class="mm2-row"><span class="mm2-idx">#' + (i + 1) + '</span>' +
          (g.code ? '<div class="mm2-pegs">' + pegsHTML(g.code, true) + '</div>' : '<span style="font-size:12px;color:var(--text-soft)">Lần đoán #' + (i + 1) + '</span>') +
          cluesHTML(g.exact, g.misplaced) + '</div>';
      }).join('');
    }

    function runAIStep() {
      aiBusy = false;
      if ((phase !== 'play' && phase !== 'wait_ai') || mode !== 'ai') return;
      var guess = oppGuesses.length === 0
        ? [0, 0, 1, 2]
        : (aiCandidates.length > 0 ? aiCandidates[Math.floor(Math.random() * aiCandidates.length)] : randomCode());
      var res = scoreCode(mySecret, guess);
      oppGuesses.push({ code: guess, exact: res.exact, misplaced: res.misplaced });
      // Filter candidate space logically
      aiCandidates = aiCandidates.filter(function (cand) {
        var r = scoreCode(cand, guess);
        return r.exact === res.exact && r.misplaced === res.misplaced;
      });
      if (res.exact === 4) {
        winner = 2; phase = 'over'; DuoArena.SFX.win();
        statusEl.textContent = '🤖 AI đã phá được mã của bạn sau ' + oppGuesses.length + ' lượt!';
        statusEl.className = 'status-banner win';
      } else if (myGuesses.length >= 10 && oppGuesses.length >= 10) {
        winner = 3; phase = 'over';
        statusEl.textContent = 'Hòa! Cả 2 đều chưa phá được mã sau 10 lượt.';
        statusEl.className = 'status-banner';
      }
      render();
    }

    function handleSubmit() {
      if (aiBusy || draft.indexOf(-1) !== -1) return;
      var code = draft.slice();
      draft = [-1, -1, -1, -1];

      if (phase === 'setup_p1') {
        oppSecret = code;
        myGuesses = [];
        phase = 'play';
        DuoArena.SFX.gem();
        render();
        return;
      }
      if (phase === 'setup_online') {
        mySecret = code;
        DuoArena.SFX.gem();
        DuoArena.Net.send({ type: 'mm2_secret', secret: mySecret });
        phase = oppSecret.length === 4 ? 'play' : 'wait_online';
        render();
        return;
      }
      if (phase !== 'play') return;

      var res = scoreCode(oppSecret, code);
      myGuesses.push({ code: code, exact: res.exact, misplaced: res.misplaced });
      if (mode === 'online') DuoArena.Net.send({ type: 'mm2_guess', exact: res.exact, misplaced: res.misplaced });

      if (res.exact === 4) {
        DuoArena.SFX.win();
        if (mode === 'local') {
          if (localRound === 1) {
            p2Score = myGuesses.length;
            localRound = 2;
            oppSecret = []; myGuesses = [];
            phase = 'setup_p1';
            DuoArena.toast('🎉 P2 phá mã sau ' + p2Score + ' lượt! Đổi vai: P2 đặt mã cho P1!');
          } else {
            p1Score = myGuesses.length;
            phase = 'over';
            winner = p1Score < p2Score ? 1 : (p2Score < p1Score ? 2 : 3);
            statusEl.textContent = winner === 3
              ? ('🤝 Hòa nhau (' + p1Score + ' lượt)!')
              : ('🏆 Người chơi ' + winner + ' giải mã nhanh hơn (' + p1Score + ' vs ' + p2Score + ' lượt)!');
            statusEl.className = 'status-banner win';
          }
        } else {
          winner = 1; phase = 'over';
          statusEl.textContent = '🏆 Xuất sắc! Bạn đã giải mã thành công sau ' + myGuesses.length + ' lượt!';
          statusEl.className = 'status-banner win';
        }
        render();
        return;
      }

      DuoArena.SFX.move();
      if (myGuesses.length >= 10) {
        if (mode === 'local') {
          if (localRound === 1) {
            p2Score = 11; localRound = 2; oppSecret = []; myGuesses = []; phase = 'setup_p1';
            DuoArena.toast('Hết 10 lượt! Đổi vai cho Người chơi 1 giải mã.');
          } else {
            p1Score = 11; phase = 'over';
            winner = p1Score < p2Score ? 1 : (p2Score < p1Score ? 2 : 3);
            statusEl.textContent = winner === 3 ? 'Hòa! Cả 2 cùng hết 10 lượt.' : ('🏆 Người chơi ' + winner + ' chiến thắng!');
            statusEl.className = 'status-banner win';
          }
          render(); return;
        } else if (mode === 'online') {
          if (oppGuesses.length >= 10) {
            winner = 3; phase = 'over';
            statusEl.textContent = '🤝 Hòa! Cả 2 cùng hết 10 lượt mà chưa giải được mã.';
            statusEl.className = 'status-banner';
          } else {
            statusEl.textContent = 'Bạn đã dùng hết 10 lượt — Chờ kết quả đối thủ!';
            phase = 'wait_online';
          }
          render(); return;
        } else if (mode === 'ai') {
          if (oppGuesses.length < 10) {
            phase = 'wait_ai';
            if (aiTimer) clearTimeout(aiTimer);
            if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
              runAIStep();
              if (phase !== 'over') {
                winner = 3; phase = 'over'; DuoArena.SFX.move();
                statusEl.textContent = '🤝 Hết 10 lượt! Cả bạn và AI đều chưa giải được mã.';
                statusEl.className = 'status-banner';
                render();
              }
            }, 380);
          } else {
            winner = 3; phase = 'over';
            statusEl.textContent = '🤝 Hết 10 lượt! Cả bạn và AI đều chưa giải được mã.';
            statusEl.className = 'status-banner';
          }
          render(); return;
        }
      }

      render();
      if (mode === 'ai' && phase === 'play') {
        aiBusy = true; render();
        if (aiTimer) clearTimeout(aiTimer);
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(runAIStep, 420);
      }
    }

    container.querySelector('#mm2-palette').addEventListener('click', function (e) {
      var b = e.target.closest('[data-mmc]');
      if (!b) return;
      var slotIdx = draft.indexOf(-1);
      if (slotIdx === -1) return;
      draft[slotIdx] = Number(b.dataset.mmc);
      DuoArena.SFX.click();
      render();
    });
    slotsEl.addEventListener('click', function (e) {
      var s = e.target.closest('[data-mms]');
      if (!s) return;
      draft[Number(s.dataset.mms)] = -1;
      DuoArena.SFX.click();
      render();
    });
    container.querySelector('#mm2-clear').onclick = function () { draft = [-1,-1,-1,-1]; DuoArena.SFX.click(); render(); };
    submitBtn.onclick = function () { submitBtn.blur(); handleSubmit(); };

    function restart(broadcast) {
      if (aiTimer) clearTimeout(aiTimer);
      aiBusy = false;
      myGuesses = []; oppGuesses = []; draft = [-1,-1,-1,-1]; winner = 0;
      localRound = 1; p1Score = 0; p2Score = 0;
      if (mode === 'ai') {
        mySecret = randomCode();
        oppSecret = randomCode();
        aiCandidates = ALL_CODES.slice();
        phase = 'play';
      } else if (mode === 'local') {
        mySecret = []; oppSecret = []; phase = 'setup_p1';
      } else {
        mySecret = []; oppSecret = []; phase = 'setup_online';
        if (broadcast) DuoArena.Net.send({ type: 'mm2_restart' });
      }
      render();
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'mm2_sync_req') {
          if (mySecret.length === 4) DuoArena.Net.send({ type: 'mm2_secret', secret: mySecret });
        } else if (msg.type === 'mm2_secret' && Array.isArray(msg.secret)) {
          oppSecret = msg.secret;
          if (phase === 'wait_online' && myGuesses.length === 0) phase = 'play';
          render();
        } else if (msg.type === 'mm2_guess') {
          oppGuesses.push({ code: null, exact: msg.exact, misplaced: msg.misplaced });
          if (msg.exact === 4) {
            winner = 2; phase = 'over'; DuoArena.SFX.win();
            statusEl.textContent = 'Đối thủ đã giải được mã của bạn sau ' + oppGuesses.length + ' lượt!';
            statusEl.className = 'status-banner win';
          } else if (oppGuesses.length >= 10 && myGuesses.length >= 10 && phase !== 'over') {
            winner = 3; phase = 'over';
            statusEl.textContent = '🤝 Hòa! Cả 2 cùng hết 10 lượt mà chưa giải được mã.';
            statusEl.className = 'status-banner';
          }
          render();
        } else if (msg.type === 'mm2_restart') {
          restart(false);
        }
      });
    }

    restart(false);
    if (mode === 'online') DuoArena.Net.send({ type: 'mm2_sync_req' });
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); }
    };
  };

  /* =========================================================================
     5. ĐẤU TRƯỜNG 2048 / 2048 RACE DUEL (90s · AI THÔNG MINH · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createRace2048Game = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var DURATION = 150;
    var TILE_COLORS = {
      0: ['#cdc1b4', '#776e65'], 2: ['#eee4da', '#776e65'], 4: ['#ede0c8', '#776e65'],
      8: ['#f2b179', '#f9f6f2'], 16: ['#f59563', '#f9f6f2'], 32: ['#f67c5f', '#f9f6f2'],
      64: ['#f65e3b', '#f9f6f2'], 128: ['#edcf72', '#f9f6f2'], 256: ['#edcc61', '#f9f6f2'],
      512: ['#edc850', '#f9f6f2'], 1024: ['#edc53f', '#f9f6f2'], 2048: ['#edc22e', '#f9f6f2']
    };

    var b1 = null, b2 = null;
    var timeLeft = DURATION, running = false, winner = 0;
    var destroyed = false, rafId = 0, lastT = 0, aiAcc = 0, netAcc = 0;

    function makeBoard() {
      var st = { grid: new Array(16).fill(0), score: 0, dead: false };
      spawnTile(st); spawnTile(st);
      return st;
    }

    function spawnTile(st) {
      var empty = [];
      for (var i = 0; i < 16; i++) if (st.grid[i] === 0) empty.push(i);
      if (empty.length === 0) return;
      var pick = empty[Math.floor(Math.random() * empty.length)];
      st.grid[pick] = Math.random() < 0.88 ? 2 : 4;
    }

    function slideLine(arr) {
      var nz = arr.filter(function (v) { return v !== 0; });
      var gained = 0, out = [];
      for (var i = 0; i < nz.length; i++) {
        if (i + 1 < nz.length && nz[i] === nz[i + 1]) {
          var v = nz[i] * 2;
          out.push(v); gained += v; i++;
        } else {
          out.push(nz[i]);
        }
      }
      while (out.length < 4) out.push(0);
      return { line: out, gained: gained };
    }

    function applyDir(grid, dir) {
      // dir: 0=L, 1=R, 2=U, 3=D
      var ng = grid.slice(), gained = 0, changed = false;
      for (var i = 0; i < 4; i++) {
        var line = [];
        for (var j = 0; j < 4; j++) {
          var idx = dir === 0 ? (i * 4 + j) : (dir === 1 ? (i * 4 + (3 - j)) : (dir === 2 ? (j * 4 + i) : ((3 - j) * 4 + i)));
          line.push(grid[idx]);
        }
        var res = slideLine(line);
        gained += res.gained;
        for (var k = 0; k < 4; k++) {
          var idx2 = dir === 0 ? (i * 4 + k) : (dir === 1 ? (i * 4 + (3 - k)) : (dir === 2 ? (k * 4 + i) : ((3 - k) * 4 + i)));
          if (ng[idx2] !== res.line[k]) changed = true;
          ng[idx2] = res.line[k];
        }
      }
      return { grid: ng, gained: gained, changed: changed };
    }

    function hasAnyMove(grid) {
      for (var d = 0; d < 4; d++) if (applyDir(grid, d).changed) return true;
      return false;
    }

    function moveBoard(st, dir, playSfx) {
      if (!running || st.dead) return false;
      var res = applyDir(st.grid, dir);
      if (!res.changed) return false;
      st.grid = res.grid;
      st.score += res.gained;
      spawnTile(st);
      if (!hasAnyMove(st.grid)) st.dead = true;
      if (playSfx) { if (res.gained >= 16) DuoArena.SFX.gem(); else DuoArena.SFX.move(); }
      return true;
    }

    function pickAIDir(st) {
      var weights = [16,12,8,5, 2,3,4,5, 2,1,1,1, 0,0,0,0];
      var bestD = -1, bestSc = -1e9;
      for (var d = 0; d < 4; d++) {
        var res = applyDir(st.grid, d);
        if (!res.changed) continue;
        var empty = 0, wSum = 0;
        for (var i = 0; i < 16; i++) {
          if (res.grid[i] === 0) empty++;
          else wSum += res.grid[i] * weights[i];
        }
        var sc = res.gained * 4 + empty * 35 + wSum * 0.4;
        if (sc > bestSc) { bestSc = sc; bestD = d; }
      }
      return bestD;
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="r2-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="r2-s2">0</strong></span>' +
            '<span class="pill-stat">⏱ <strong id="r2-time">' + DURATION + 's</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner" id="r2-status">' + (mode === 'local' ? 'Người chơi 1: WASD (Vuốt trái) · Người chơi 2: Mũi tên (Vuốt phải)' : 'Vuốt trên bảng hoặc WASD / Mũi tên') + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="r2-rematch">Đấu lại ' + DURATION + 's ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="r2-arena">' +
          '<div class="r2-panel p1">' +
            '<div class="r2-head"><strong>' + (mode === 'online' ? (isHost ? '🔥 BẢNG CỦA BẠN' : '🔥 CHỦ PHÒNG') : '🔥 BẢNG NGƯỜI CHƠI 1') + '</strong><span id="r2-m1">Max: 2</span></div>' +
            '<div class="r2-grid" id="r2-g1"></div>' +
          '</div>' +
          '<div class="r2-panel p2">' +
            '<div class="r2-head"><strong>' + (mode === 'ai' ? '🤖 BẢNG AI' : (mode === 'online' ? (isGuest ? '❄️ BẢNG CỦA BẠN' : '❄️ KHÁCH') : '❄️ BẢNG NGƯỜI CHƠI 2')) + '</strong><span id="r2-m2">Max: 2</span></div>' +
            '<div class="r2-grid" id="r2-g2"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#r2-s1');
    var s2El = container.querySelector('#r2-s2');
    var timeEl = container.querySelector('#r2-time');
    var statusEl = container.querySelector('#r2-status');
    var rematchBtn = container.querySelector('#r2-rematch');
    var m1El = container.querySelector('#r2-m1');
    var m2El = container.querySelector('#r2-m2');
    var g1El = container.querySelector('#r2-g1');
    var g2El = container.querySelector('#r2-g2');

    function makeTiles(el) {
      var tiles = [];
      var fragment = document.createDocumentFragment();
      for (var i = 0; i < 16; i++) {
        var tile = document.createElement('div');
        tile.className = 'r2-tile';
        tiles.push(tile);
        fragment.appendChild(tile);
      }
      el.appendChild(fragment);
      return tiles;
    }

    var tiles1 = makeTiles(g1El), tiles2 = makeTiles(g2El);

    function paintGrid(tiles, st) {
      for (var i = 0; i < tiles.length; i++) {
        var value = st.grid[i];
        var label = value ? String(value) : '';
        var tile = tiles[i];
        if (tile.textContent === label && tile.style.background) continue;
        var color = TILE_COLORS[value] || ['#fde047', '#0f172a'];
        tile.textContent = label;
        tile.style.background = color[0];
        tile.style.color = color[1];
        tile.style.fontSize = value >= 1024 ? '18px' : (value >= 128 ? '22px' : '26px');
      }
    }

    function render() {
      var score1 = String(b1.score), score2 = String(b2.score);
      var max1 = 'Max: ' + Math.max.apply(null, b1.grid) + (b1.dead ? ' (Hết nước)' : '');
      var max2 = 'Max: ' + Math.max.apply(null, b2.grid) + (b2.dead ? ' (Hết nước)' : '');
      if (s1El.textContent !== score1) s1El.textContent = score1;
      if (s2El.textContent !== score2) s2El.textContent = score2;
      if (m1El.textContent !== max1) m1El.textContent = max1;
      if (m2El.textContent !== max2) m2El.textContent = max2;
      paintGrid(tiles1, b1);
      paintGrid(tiles2, b2);
      rematchBtn.classList.toggle('hidden', !winner);
    }

    function finishMatch() {
      running = false;
      timeLeft = 0;
      lastTimeShown = 0;
      timeEl.textContent = '0s';
      winner = b1.score > b2.score ? 1 : (b2.score > b1.score ? 2 : 3);
      DuoArena.SFX.win();
      statusEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, b1.score + ' - ' + b2.score);
      statusEl.className = 'status-banner win';
      render();
    }

    function bindSwipe(el, who) {
      var sx = 0, sy = 0, pointer = null;
      el.addEventListener('pointerdown', function (e) {
        if (pointer !== null || e.button !== 0 || DuoArena.Pause.isMenuOpen()) return;
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        sx = e.clientX;
        sy = e.clientY;
        pointer = e.pointerId;
      });
      el.addEventListener('pointerup', function (e) {
        if (pointer !== e.pointerId) return;
        pointer = null;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
        var dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3);
        handleLocalMove(who, dir);
      });
      function cancel(e) { if (pointer === e.pointerId) pointer = null; }
      el.addEventListener('pointercancel', cancel);
      el.addEventListener('lostpointercapture', cancel);
    }

    function syncOwnBoard(reliable, askPeer) {
      var board = isHost ? b1 : b2;
      var packet = { type: 'r2_sync', g: board.grid, sc: board.score, dead: board.dead ? 1 : 0 };
      if (reliable) packet.force = 1;
      if (askPeer) packet.ask = 1;
      DuoArena.Net.send(packet);
    }

    function handleLocalMove(who, dir) {
      if (!running || DuoArena.Pause.isMenuOpen()) return;
      if (mode === 'online' && who !== (isHost ? 1 : 2)) return;
      if (mode === 'ai' && who !== 1) return;
      var target = who === 2 ? b2 : b1;
      if (!moveBoard(target, dir, true)) return;
      render();
      if (mode === 'online') syncOwnBoard(false, false);
    }

    bindSwipe(g1El, 1);
    bindSwipe(g2El, 2);

    var keys = {};
    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        var p1Map = { KeyA: 0, KeyD: 1, KeyW: 2, KeyS: 3 };
        var p2Map = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 };
        if (mode === 'local') {
          if (p1Map[code] !== undefined) handleLocalMove(1, p1Map[code]);
          if (p2Map[code] !== undefined) handleLocalMove(2, p2Map[code]);
        } else {
          var d = p1Map[code] !== undefined ? p1Map[code] : p2Map[code];
          if (d !== undefined) handleLocalMove(isGuest ? 2 : 1, d);
        }
      }
    });

    function restart(broadcast) {
      b1 = makeBoard(); b2 = makeBoard();
      timeLeft = DURATION; running = true; winner = 0; aiAcc = 0; netAcc = 0;
      lastTimeShown = DURATION;
      timeEl.textContent = DURATION + 's';
      statusEl.className = 'status-banner';
      statusEl.textContent = mode === 'local' ? 'Người chơi 1: WASD (Vuốt trái) · Người chơi 2: Mũi tên (Vuốt phải)' : 'Vuốt trên bảng hoặc WASD / Mũi tên';
      render();
      if (mode === 'online') {
        if (broadcast) DuoArena.Net.send({ type: 'r2_restart', force: 1 });
        syncOwnBoard(true, true);
      }
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'r2_sync') {
          var opp = isHost ? b2 : b1;
          if (!Array.isArray(msg.g) || msg.g.length !== 16) return;
          opp.grid = msg.g;
          opp.score = msg.sc || 0;
          opp.dead = !!msg.dead;
          render();
          if (msg.ask === 1) syncOwnBoard(true, false);
        } else if (isGuest && msg.type === 'r2_t') {
          timeLeft = msg.t;
          if (lastTimeShown !== Math.ceil(timeLeft)) { lastTimeShown = Math.ceil(timeLeft); timeEl.textContent = lastTimeShown + 's'; }
          if (msg.end && running) {
            if (typeof msg.s1 === 'number') b1.score = msg.s1;
            if (typeof msg.s2 === 'number') b2.score = msg.s2;
            finishMatch();
          }
        } else if (msg.type === 'r2_restart') {
          restart(false);
        }
      });
    }

    var lastTimeShown = DURATION;
    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (running && !isGuest) {
        timeLeft = Math.max(0, timeLeft - dt);
        var secNow = Math.ceil(timeLeft);
        if (secNow !== lastTimeShown) { lastTimeShown = secNow; timeEl.textContent = secNow + 's'; }

        if (mode === 'ai' && !b2.dead) {
          aiAcc += dt;
          if (aiAcc >= 0.42) {
            aiAcc = 0;
            var d = pickAIDir(b2);
            if (d >= 0) { moveBoard(b2, d, false); render(); }
          }
        }

        if (isHost) {
          netAcc += dt;
          if (netAcc >= 0.5) { netAcc = 0; DuoArena.Net.send({ type: 'r2_t', t: Math.ceil(timeLeft), end: 0 }); }
        }

        if (timeLeft <= 0 || (b1.dead && b2.dead)) {
          if (isHost) DuoArena.Net.send({ type: 'r2_t', t: 0, end: 1, s1: b1.score, s2: b2.score, force: 1 });
          finishMatch();
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    restart(false);
    rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () { destroyed = true; cancelAnimationFrame(rafId); keyCtrl.destroy(); }
    };
  };
})();
