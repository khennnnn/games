(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     4. BỐC ĐÁ CHIẾN THUẬT / NIM NEON (1-3-5-7 · LUẬT THƯỜNG / MISÈRE · AI XOR)
     ========================================================================= */
  DuoArena.createNimGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var INIT_HEAPS = [1, 3, 5, 7];
    var heaps = INIT_HEAPS.slice();
    var misere = false; // false: last stone wins | true: last stone loses
    var firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var hoverRow = -1, hoverTake = 0;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="nm-status">Chọn hàng đá & số viên muốn bốc!</span></div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm" id="nm-rule">Luật: Ăn viên cuối THẮNG</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="nm-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="nim-wrap"><div class="nim-card" id="nm-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#nm-status');
    var boardEl = container.querySelector('#nm-board');
    var ruleBtn = container.querySelector('#nm-rule');
    var rematchBtn = container.querySelector('#nm-rematch');

    function syncRuleUI() {
      ruleBtn.classList.toggle('active', misere);
      ruleBtn.textContent = misere ? 'Luật: Bốc viên cuối THUA' : 'Luật: Ăn viên cuối THẮNG';
    }

    function canInteract() {
      return !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function pickAIMove() {
      var nonEmpty = [];
      for (var i = 0; i < heaps.length; i++) if (heaps[i] > 0) nonEmpty.push(i);
      if (nonEmpty.length === 0) return null;

      // Misere endgame special rule when all remaining heaps except at most one have size 1
      if (misere) {
        var big = nonEmpty.filter(function (i) { return heaps[i] > 1; });
        if (big.length === 1) {
          var ones = nonEmpty.length - 1;
          var targetSize = (ones % 2 === 0) ? 1 : 0;
          return { row: big[0], take: heaps[big[0]] - targetSize };
        }
      }

      var nimSum = heaps.reduce(function (a, b) { return a ^ b; }, 0);
      if (nimSum !== 0 && Math.random() < 0.85) {
        for (var r = 0; r < heaps.length; r++) {
          var wanted = heaps[r] ^ nimSum;
          if (wanted < heaps[r]) return { row: r, take: heaps[r] - wanted };
        }
      }
      var rr = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
      return { row: rr, take: 1 + Math.floor(Math.random() * Math.min(2, heaps[rr])) };
    }

    function takeStones(row, count, fromNet) {
      if (winner || rollingTurn || row < 0 || row >= heaps.length || count < 1 || count > heaps[row]) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      heaps[row] -= count;
      hoverRow = -1; hoverTake = 0;
      DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'nm_take', row: row, count: count });

      var totalLeft = heaps.reduce(function (a, b) { return a + b; }, 0);
      if (totalLeft === 0) {
        winner = misere ? (turn === 1 ? 2 : 1) : turn;
        DuoArena.SFX.win();
      } else {
        turn = turn === 1 ? 2 : 1;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) takeStones(mv.row, mv.take, true);
        }, 420);
      }
    }

    function render() {
      syncRuleUI();
      rematchBtn.classList.toggle('hidden', !winner);
      var ok = canInteract();

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide);
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, null, 'Chạm 1 viên đá để bốc');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var html = '';
      for (var r = 0; r < heaps.length; r++) {
        var n = heaps[r];
        html += '<div class="nim-row">' +
          '<span class="nim-row-lbl">Hàng ' + (r + 1) + ' (' + n + ')</span>' +
          '<div class="nim-stones">';
        for (var i = 0; i < n; i++) {
          var takeCnt = n - i;
          var isHi = ok && hoverRow === r && takeCnt <= hoverTake;
          html += '<button type="button" class="nim-stone' + (isHi ? ' preview' : '') + (turn === 1 ? ' p1' : ' p2') + '" data-nmr="' + r + '" data-nmt="' + takeCnt + '"' + (ok ? '' : ' disabled') + ' title="Bốc ' + takeCnt + ' viên"></button>';
        }
        if (n === 0) html += '<span class="nim-empty">Đã hết đá</span>';
        html += '</div></div>';
      }
      boardEl.innerHTML = html;
    }

    boardEl.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch' || !canInteract()) return;
      var b = e.target.closest('[data-nmr]');
      if (!b) return;
      var r = Number(b.dataset.nmr), t = Number(b.dataset.nmt);
      if (r !== hoverRow || t !== hoverTake) { hoverRow = r; hoverTake = t; render(); }
    });
    boardEl.addEventListener('pointerleave', function () {
      if (hoverRow !== -1) { hoverRow = -1; hoverTake = 0; render(); }
    });
    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nmr]');
      if (!b || b.disabled) return;
      takeStones(Number(b.dataset.nmr), Number(b.dataset.nmt), false);
    });

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      heaps = INIT_HEAPS.slice();
      turn = startTurn || firstTurn; winner = 0; hoverRow = -1; hoverTake = 0;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'nm_restart', startTurn: turn, misere: misere });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) takeStones(mv.row, mv.take, true);
        }, 420);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'nm',
      p1Label: DuoArena.Players.name(mode, 1),
      p2Label: DuoArena.Players.name(mode, 2),
      extraPayload: function () { return { misere: misere }; },
      onDone: function (w, msg) {
        if (msg && typeof msg.misere === 'boolean') misere = msg.misere;
        firstTurn = w; rollingTurn = false;
        restart(false, w);
      }
    });

    ruleBtn.onclick = function () {
      ruleBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi luật chơi.'); return; }
      misere = !misere;
      DuoArena.SFX.click();
      if (mode === 'online') DuoArena.Net.send({ type: 'nm_rule', misere: misere });
      render();
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'nm_rule') { misere = !!msg.misere; render(); DuoArena.toast(misere ? 'Đã đổi luật: Bốc viên cuối THUA.' : 'Đã đổi luật: Ăn viên cuối THẮNG.'); }
        else if (msg.type === 'nm_take') takeStones(msg.row, msg.count, true);
        else if (msg.type === 'nm_restart') { if (typeof msg.misere === 'boolean') misere = msg.misere; if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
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
     5. RẢI SỎI KALAH / MANCALA (6×2 HỐ · ĂN CHUỖI & CƯỚP HỐ · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createMancalaGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    // 0..5: P1 pits (L->R), 6: P1 Store, 7..12: P2 pits (R->L visually), 13: P2 Store
    var pits = new Array(14).fill(4);
    pits[6] = 0; pits[13] = 0;

    var firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var animating = false, activePit = -1;
    var pendingNetPits = [];
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mc-status">Lượt Cam (Hàng dưới)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Dưới') + ': <strong id="mc-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Trên') + ': <strong id="mc-s2">0</strong></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="mc-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="mc-wrap"><div class="mc-board" id="mc-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#mc-status');
    var boardEl = container.querySelector('#mc-board');
    var s1El = container.querySelector('#mc-s1');
    var s2El = container.querySelector('#mc-s2');
    var rematchBtn = container.querySelector('#mc-rematch');

    function isOwnPit(side, idx) {
      return side === 1 ? (idx >= 0 && idx <= 5) : (idx >= 7 && idx <= 12);
    }

    function simulateSow(arr, side, startPit) {
      var b = arr.slice();
      var hand = b[startPit];
      b[startPit] = 0;
      var pos = startPit;
      var oppStore = side === 1 ? 13 : 6;
      var myStore = side === 1 ? 6 : 13;
      while (hand > 0) {
        pos = (pos + 1) % 14;
        if (pos === oppStore) continue;
        b[pos]++; hand--;
      }
      var extraTurn = pos === myStore;
      var captured = 0;
      if (!extraTurn && isOwnPit(side, pos) && b[pos] === 1) {
        var opp = 12 - pos;
        if (b[opp] > 0) {
          captured = b[opp] + 1;
          b[myStore] += captured;
          b[opp] = 0; b[pos] = 0;
        }
      }
      return { board: b, extraTurn: extraTurn, captured: captured };
    }

    function pickAIMove() {
      var bestPit = -1, bestSc = -9999;
      for (var p = 7; p <= 12; p++) {
        if (pits[p] <= 0) continue;
        var sim = simulateSow(pits, 2, p);
        var sc = (sim.board[13] - pits[13]) * 12 + (sim.extraTurn ? 16 : 0) + sim.captured * 14 + Math.random() * 1.5;
        if (sc > bestSc) { bestSc = sc; bestPit = p; }
      }
      return bestPit;
    }

    function canInteract() {
      return !winner && !animating && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function checkEnd() {
      var sum1 = 0, sum2 = 0;
      for (var i = 0; i < 6; i++) sum1 += pits[i];
      for (var j = 7; j <= 12; j++) sum2 += pits[j];
      if (sum1 === 0 || sum2 === 0) {
        pits[6] += sum1; pits[13] += sum2;
        for (var k = 0; k < 6; k++) pits[k] = 0;
        for (var m = 7; m <= 12; m++) pits[m] = 0;
        winner = pits[6] > pits[13] ? 1 : (pits[13] > pits[6] ? 2 : 3);
        DuoArena.SFX.win();
        return true;
      }
      return false;
    }

    function animateSow(startPit, fromNet) {
      if (winner) return;
      if (fromNet && (animating || rollingTurn)) {
        pendingNetPits.push(startPit);
        return;
      }
      if (animating || !isOwnPit(turn, startPit) || pits[startPit] <= 0) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'mc_sow', pit: startPit });

      animating = true;
      var hand = pits[startPit];
      pits[startPit] = 0;
      var pos = startPit;
      var oppStore = turn === 1 ? 13 : 6;
      var myStore = turn === 1 ? 6 : 13;
      activePit = startPit;
      DuoArena.SFX.click();
      render();

      function stepDrop() {
        if (hand > 0) {
          pos = (pos + 1) % 14;
          if (pos === oppStore) pos = (pos + 1) % 14;
          pits[pos]++; hand--;
          activePit = pos;
          DuoArena.SFX.move();
          render();
          schedule(stepDrop, 150);
          return;
        }
        var extraTurn = pos === myStore;
        if (!extraTurn && isOwnPit(turn, pos) && pits[pos] === 1) {
          var opp = 12 - pos;
          if (pits[opp] > 0) {
            var got = pits[opp] + 1;
            pits[myStore] += got;
            pits[opp] = 0; pits[pos] = 0;
            DuoArena.SFX.gem();
            DuoArena.toast('Cướp sạch hố đối diện +' + got + ' sỏi!');
          }
        } else if (extraTurn) {
          DuoArena.SFX.gem();
          DuoArena.toast('Rơi đúng Kho — Được đi thêm lượt!');
        }

        activePit = -1;
        if (!checkEnd() && !extraTurn) {
          turn = turn === 1 ? 2 : 1;
        }
        animating = false;
        render();

        if (!winner && pendingNetPits.length > 0) {
          var nxt = pendingNetPits.shift();
          schedule(function () { animateSow(nxt, true); }, 60);
          return;
        }
        if (!winner && mode === 'ai' && turn === 2) {
          schedule(function () {
            var mv = pickAIMove();
            if (mv >= 0) animateSow(mv, true);
          }, 420);
        }
      }

      schedule(stepDrop, 160);
    }

    function gemsHTML(cnt) {
      var out = '';
      var show = Math.min(cnt, 12);
      for (var i = 0; i < show; i++) out += '<span class="mc-gem"></span>';
      return out;
    }

    function render() {
      s1El.textContent = String(pits[6]); s2El.textContent = String(pits[13]);
      rematchBtn.classList.toggle('hidden', !winner);
      var ok = canInteract();

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Dưới' : 'Trên', pits[6] + ' - ' + pits[13]);
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else if (animating) {
        statusEl.textContent = 'Đang rải sỏi...'; statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Dưới' : 'Trên', 'Chọn hố rải sỏi');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      function pitHTML(idx, cls, label) {
        var playable = ok && isOwnPit(turn, idx) && pits[idx] > 0;
        return '<button type="button" class="mc-pit ' + (cls || '') + (playable ? ' playable' : '') + (idx === activePit ? ' active-step' : '') + '" data-mcp="' + idx + '"' + (playable ? '' : ' disabled') + '>' +
          '<span class="mc-lbl">' + label + '</span>' +
          '<div class="mc-gems">' + gemsHTML(pits[idx]) + '</div>' +
          '<span class="mc-cnt">' + pits[idx] + '</span>' +
        '</button>';
      }

      boardEl.innerHTML =
        pitHTML(13, 'store-left', mode === 'ai' ? 'Kho AI' : 'Kho Xanh') +
        [12, 11, 10, 9, 8, 7].map(function (idx, n) { return pitHTML(idx, 'p2', 'T' + (n + 1)); }).join('') +
        pitHTML(6, 'store-right', 'Kho Cam') +
        [0, 1, 2, 3, 4, 5].map(function (idx, n) { return pitHTML(idx, 'p1', 'D' + (n + 1)); }).join('');
    }

    boardEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mcp]');
      if (!btn || btn.disabled) return;
      animateSow(Number(btn.dataset.mcp), false);
    });

    function restart(broadcast, startTurn) {
      clearTimers();
      pendingNetPits = [];
      pits = new Array(14).fill(4); pits[6] = 0; pits[13] = 0;
      turn = startTurn || firstTurn; winner = 0; animating = false; activePit = -1;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'mc_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        schedule(function () { var mv = pickAIMove(); if (mv >= 0) animateSow(mv, true); }, 420);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'mc',
      p1Label: DuoArena.Players.name(mode, 1, 'Dưới'),
      p2Label: DuoArena.Players.name(mode, 2, 'Trên'),
      onDone: function (w) {
        var saved = pendingNetPits.slice();
        firstTurn = w; rollingTurn = false;
        restart(false, w);
        if (saved.length > 0) {
          pendingNetPits = saved;
          var q = pendingNetPits.shift();
          schedule(function () { animateSow(q, true); }, 80);
        }
      }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'mc_sow') animateSow(msg.pit, true);
        else if (msg.type === 'mc_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn); }
      });
    }

    restart(false);
    turnIntro.start();
    return {
      restart: function () { if (winner) firstTurn = turnIntro.alternate(true); restart(true, firstTurn); },
      destroy: function () { clearTimers(); turnIntro.destroy(); }
    };
  };

  /* =========================================================================
     6. TÍNH NHẨM TỐC ĐỘ / MATH SPRINT DUEL (CHẠM 7 · AI 3 CẤP · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createMathDuelGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var WIN_SCORE = 7;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, qId = 0;
    var curQ = null; // { id, expr, ans, opts }
    var lock1 = false, lock2 = false, roundResolved = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeQuestion() {
      qId++;
      var ops = ['+', '-', '×'];
      var op = ops[Math.floor(Math.random() * ops.length)];
      var a, b, ans;
      if (op === '+') {
        a = 6 + Math.floor(Math.random() * 39);
        b = 5 + Math.floor(Math.random() * 35);
        ans = a + b;
      } else if (op === '-') {
        a = 18 + Math.floor(Math.random() * 48);
        b = 4 + Math.floor(Math.random() * (a - 3));
        ans = a - b;
      } else {
        a = 3 + Math.floor(Math.random() * 11);
        b = 3 + Math.floor(Math.random() * 10);
        ans = a * b;
      }
      var opts = [ans];
      var offsets = [-10, -4, -3, -2, -1, 1, 2, 3, 4, 10];
      while (opts.length < 4) {
        var cand = ans + offsets[Math.floor(Math.random() * offsets.length)];
        if (cand >= 0 && opts.indexOf(cand) === -1) opts.push(cand);
      }
      for (var i = opts.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = opts[i]; opts[i] = opts[k]; opts[k] = t;
      }
      return { id: qId, expr: a + ' ' + op + ' ' + b + ' = ?', ans: ans, opts: opts };
    }

    var isSplit = mode === 'local';
    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="mt-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="mt-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-mtai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-mtai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-mtai="hard">Khó</button>'
              : '<span class="status-banner" id="mt-status">Chọn đáp án đúng nhanh nhất!</span>') +
            '<button type="button" class="btn-sm btn-go hidden" id="mt-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-wrap">' +
          '<div class="quiz-prompt-card">' +
            '<span class="quiz-tag" id="mt-tag">CÂU HỎI #1</span>' +
            '<div class="quiz-big" id="mt-expr">...</div>' +
            '<div class="quiz-fb" id="mt-fb">Ai tính nhanh &amp; chuẩn hơn sẽ ghi điểm!</div>' +
          '</div>' +
          '<div class="quiz-pads' + (isSplit ? '' : ' single') + '">' +
            '<div class="quiz-pad p1">' +
              '<div class="quiz-pad-head">' + (isSplit ? '🔥 NGƯỜI CHƠI 1' : (mode === 'online' ? (isHost ? '🔥 BẠN (CHỦ PHÒNG)' : '❄️ BẠN (KHÁCH)') : '🔥 CHỌN ĐÁP ÁN')) + '</div>' +
              '<div class="quiz-opts" id="mt-opts-1"></div>' +
            '</div>' +
            (isSplit
              ? '<div class="quiz-pad p2">' +
                  '<div class="quiz-pad-head">❄️ NGƯỜI CHƠI 2</div>' +
                  '<div class="quiz-opts" id="mt-opts-2"></div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#mt-s1');
    var s2El = container.querySelector('#mt-s2');
    var tagEl = container.querySelector('#mt-tag');
    var exprEl = container.querySelector('#mt-expr');
    var fbEl = container.querySelector('#mt-fb');
    var opts1El = container.querySelector('#mt-opts-1');
    var opts2El = container.querySelector('#mt-opts-2');
    var rematchBtn = container.querySelector('#mt-rematch');

    function renderOptions(el, side, locked) {
      if (!el || !curQ) return;
      el.innerHTML = curQ.opts.map(function (val) {
        return '<button type="button" class="quiz-opt-btn" data-mside="' + side + '" data-mval="' + val + '"' + ((locked || winner || roundResolved) ? ' disabled' : '') + '>' + val + '</button>';
      }).join('');
    }

    function loadQuestion(q, broadcast) {
      clearTimers();
      curQ = q;
      lock1 = false; lock2 = false; roundResolved = false;
      tagEl.textContent = 'CÂU HỎI #' + q.id;
      exprEl.textContent = q.expr;
      fbEl.textContent = 'Chọn đáp án đúng nhanh nhất!';
      fbEl.className = 'quiz-fb';
      renderOptions(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), false);
      if (isSplit) renderOptions(opts2El, 2, false);
      if (broadcast && isHost) DuoArena.Net.send({ type: 'mt_q', q: q });

      if (mode === 'ai') {
        var baseMs = aiLevel === 'easy' ? 2800 : (aiLevel === 'hard' ? 1150 : 1850);
        var delay = baseMs + Math.floor(Math.random() * 900);
        schedule(function () {
          if (!winner && !roundResolved && curQ && curQ.id === q.id) {
            handleAnswer(2, q.ans, q.id, true);
          }
        }, delay);
      }
    }

    function finishPoint(who, ansVal, synced) {
      if (!synced && (winner || roundResolved)) return;
      clearTimers();
      roundResolved = true;
      if (synced) { s1 = synced.s1; s2 = synced.s2; }
      else { if (who === 1) s1++; else s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      fbEl.textContent = DuoArena.Players.name(mode, who) + ' đáp đúng (' + ansVal + ') +1 điểm!';
      fbEl.className = 'quiz-fb ok';
      renderOptions(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), true);
      if (isSplit) renderOptions(opts2El, 2, true);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        DuoArena.SFX.win();
        fbEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
        rematchBtn.classList.remove('hidden');
      } else {
        DuoArena.SFX.gem();
        if (!isGuest) schedule(function () { loadQuestion(makeQuestion(), true); }, 760);
      }
      if (!synced && isHost) DuoArena.Net.send({ type: 'mt_pt', who: who, ans: ansVal, s1: s1, s2: s2 });
    }

    function handleAnswer(side, val, qid, fromNet) {
      if (winner || roundResolved || !curQ || qid !== curQ.id) return;
      if (side === 1 && lock1) return;
      if (side === 2 && lock2) return;

      if (!fromNet && isGuest) {
        if (val === curQ.ans) {
          DuoArena.Net.send({ type: 'mt_ans', val: val, qid: qid });
        } else {
          DuoArena.SFX.die();
          lock2 = true;
          fbEl.textContent = 'Sai rồi! Đợi 0.7s để chọn lại...';
          fbEl.className = 'quiz-fb bad';
          renderOptions(opts1El, 2, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock2 = false; renderOptions(opts1El, 2, false); } }, 700);
        }
        return;
      }

      if (val === curQ.ans) {
        finishPoint(side, val, null);
      } else {
        DuoArena.SFX.die();
        if (side === 1) {
          lock1 = true;
          renderOptions(opts1El, 1, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock1 = false; renderOptions(opts1El, 1, false); } }, 700);
        } else {
          lock2 = true;
          if (isSplit) renderOptions(opts2El, 2, true);
          schedule(function () { if (!roundResolved && curQ && curQ.id === qid) { lock2 = false; if (isSplit) renderOptions(opts2El, 2, false); } }, 700);
        }
        fbEl.textContent = (side === 1 ? 'Cam' : 'Xanh') + ' chọn sai — tạm khóa 0.7s!';
        fbEl.className = 'quiz-fb bad';
      }
    }

    container.querySelector('.quiz-pads').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mval]');
      if (!btn || btn.disabled || !curQ) return;
      handleAnswer(Number(btn.dataset.mside), Number(btn.dataset.mval), curQ.id, false);
    });

    container.querySelectorAll('[data-mtai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.mtai;
        container.querySelectorAll('[data-mtai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    function restart(broadcast) {
      clearTimers();
      s1 = 0; s2 = 0; winner = 0; qId = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      if (isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'mt_req_restart' }); DuoArena.toast('Đã gửi yêu cầu đấu lại tới chủ phòng.'); }
        exprEl.textContent = 'Đang chờ câu hỏi...';
        return;
      }
      var q = makeQuestion();
      if (broadcast && isHost) DuoArena.Net.send({ type: 'mt_restart', q: q });
      loadQuestion(q, !broadcast && isHost);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var mtKeys = {};
    var mtKeyCtrl = DuoArena.createKeyInput(mtKeys, {
      onDown: function (code, e) {
        if ((e && e.repeat) || winner || roundResolved || !curQ) return;
        var k1 = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
        if (k1 !== -1 && curQ.opts[k1] !== undefined) { handleAnswer(isSplit ? 1 : (isGuest ? 2 : 1), curQ.opts[k1], curQ.id, false); return; }
        if (isSplit) {
          var k2 = ['Digit7', 'Digit8', 'Digit9', 'Digit0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(code);
          if (k2 !== -1) { var oi = k2 % 4; if (curQ.opts[oi] !== undefined) handleAnswer(2, curQ.opts[oi], curQ.id, false); }
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'mt_sync_req' && curQ) DuoArena.Net.send({ type: 'mt_q', q: curQ });
        else if (isHost && msg.type === 'mt_ans') handleAnswer(2, msg.val, msg.qid, true);
        else if (isHost && msg.type === 'mt_req_restart') restart(true);
        else if (isGuest && msg.type === 'mt_q') loadQuestion(msg.q, false);
        else if (isGuest && msg.type === 'mt_pt') finishPoint(msg.who, msg.ans, { s1: msg.s1, s2: msg.s2 });
        else if (isGuest && msg.type === 'mt_restart') {
          s1 = 0; s2 = 0; winner = 0; s1El.textContent = '0'; s2El.textContent = '0';
          rematchBtn.classList.add('hidden');
          loadQuestion(msg.q, false);
        }
      });
    }

    if (isGuest) {
      exprEl.textContent = 'Đang đồng bộ câu hỏi...';
      DuoArena.Net.send({ type: 'mt_sync_req' });
      schedule(function () { if (!curQ) DuoArena.Net.send({ type: 'mt_sync_req' }); }, 350);
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); mtKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     7. ĐẤU TRÍ MÀU SẮC / STROOP COLOR CLASH (LỪA NÃO · CHẠM 7 · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createColorRushGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLORS = [
      { id: 0, name: 'ĐỎ',    hex: '#f43f5e' },
      { id: 1, name: 'XANH',  hex: '#38bdf8' },
      { id: 2, name: 'LÁ',    hex: '#34d399' },
      { id: 3, name: 'VÀNG',  hex: '#d97706' },
      { id: 4, name: 'TÍM',   hex: '#c084fc' }
    ];

    var WIN_SCORE = 7;
    var aiLevel = 'medium';
    var s1 = 0, s2 = 0, winner = 0, roundNo = 0;
    var curQ = null; // { id, wordId, inkId, askInk, ansId, choices }
    var lock1 = false, lock2 = false, resolved = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeRound() {
      roundNo++;
      var wordId = Math.floor(Math.random() * COLORS.length);
      var inkId = Math.floor(Math.random() * COLORS.length);
      if (inkId === wordId) inkId = (inkId + 1 + Math.floor(Math.random() * (COLORS.length - 1))) % COLORS.length;
      var askInk = roundNo <= 3 ? true : Math.random() < 0.68;
      var ansId = askInk ? inkId : wordId;
      var choices = [ansId];
      while (choices.length < 4) {
        var c = Math.floor(Math.random() * COLORS.length);
        if (choices.indexOf(c) === -1) choices.push(c);
      }
      for (var i = choices.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = choices[i]; choices[i] = choices[k]; choices[k] = t;
      }
      return { id: roundNo, wordId: wordId, inkId: inkId, askInk: askInk, ansId: ansId, choices: choices };
    }

    var isSplit = mode === 'local';
    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="cl-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="cl-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'ai'
              ? '<button type="button" class="btn-sm" data-clai="easy">Dễ</button>' +
                '<button type="button" class="btn-sm active" data-clai="medium">Vừa</button>' +
                '<button type="button" class="btn-sm" data-clai="hard">Khó</button>'
              : '<span class="status-banner">Đọc kỹ đề: Chọn MÀU MỰC hay chọn CHỮ!</span>') +
            '<button type="button" class="btn-sm btn-go hidden" id="cl-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-wrap">' +
          '<div class="quiz-prompt-card">' +
            '<span class="quiz-tag" id="cl-rule">CHỌN MÀU MỰC CỦA CHỮ</span>' +
            '<div class="quiz-big stroop-word" id="cl-word">...</div>' +
            '<div class="quiz-fb" id="cl-fb">Đừng để bị lừa mắt nhé!</div>' +
          '</div>' +
          '<div class="quiz-pads' + (isSplit ? '' : ' single') + '">' +
            '<div class="quiz-pad p1">' +
              '<div class="quiz-pad-head">' + (isSplit ? '🔥 NGƯỜI CHƠI 1' : (mode === 'online' ? (isHost ? '🔥 BẠN (CHỦ PHÒNG)' : '❄️ BẠN (KHÁCH)') : '🎨 CHỌN ĐÁP ÁN')) + '</div>' +
              '<div class="quiz-opts" id="cl-opts-1"></div>' +
            '</div>' +
            (isSplit
              ? '<div class="quiz-pad p2">' +
                  '<div class="quiz-pad-head">❄️ NGƯỜI CHƠI 2</div>' +
                  '<div class="quiz-opts" id="cl-opts-2"></div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#cl-s1');
    var s2El = container.querySelector('#cl-s2');
    var ruleEl = container.querySelector('#cl-rule');
    var wordEl = container.querySelector('#cl-word');
    var fbEl = container.querySelector('#cl-fb');
    var opts1El = container.querySelector('#cl-opts-1');
    var opts2El = container.querySelector('#cl-opts-2');
    var rematchBtn = container.querySelector('#cl-rematch');

    function renderOpts(el, side, locked) {
      if (!el || !curQ) return;
      el.innerHTML = curQ.choices.map(function (cid) {
        var c = COLORS[cid];
        return '<button type="button" class="quiz-opt-btn color-btn" data-cside="' + side + '" data-cid="' + cid + '" style="--swatch:' + c.hex + '"' + ((locked || winner || resolved) ? ' disabled' : '') + '>' +
          '<span class="color-dot" style="background:' + c.hex + '"></span>' + c.name +
        '</button>';
      }).join('');
    }

    function loadRound(q, broadcast) {
      clearTimers();
      curQ = q; lock1 = false; lock2 = false; resolved = false;
      ruleEl.textContent = q.askInk ? '🎨 CHỌN MÀU MỰC CỦA CHỮ' : '🔤 CHỌN NGHĨA CỦA CHỮ';
      ruleEl.className = 'quiz-tag ' + (q.askInk ? 'ink' : 'word');
      wordEl.textContent = COLORS[q.wordId].name;
      wordEl.style.color = COLORS[q.inkId].hex;
      fbEl.textContent = 'Bấm nhanh trước đối thủ!';
      fbEl.className = 'quiz-fb';
      renderOpts(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), false);
      if (isSplit) renderOpts(opts2El, 2, false);
      if (broadcast && isHost) DuoArena.Net.send({ type: 'cl_q', q: q });

      if (mode === 'ai') {
        var base = aiLevel === 'easy' ? 2100 : (aiLevel === 'hard' ? 880 : 1400);
        schedule(function () {
          if (!winner && !resolved && curQ && curQ.id === q.id) handlePick(2, q.ansId, q.id, true);
        }, base + Math.floor(Math.random() * 600));
      }
    }

    function finishPoint(who, synced) {
      if (!synced && (winner || resolved)) return;
      clearTimers();
      resolved = true;
      if (synced) { s1 = synced.s1; s2 = synced.s2; }
      else { if (who === 1) s1++; else s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      fbEl.textContent = DuoArena.Players.name(mode, who) + ' phản xạ chuẩn xác +1!';
      fbEl.className = 'quiz-fb ok';
      renderOpts(opts1El, isSplit ? 1 : (isGuest ? 2 : 1), true);
      if (isSplit) renderOpts(opts2El, 2, true);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        DuoArena.SFX.win();
        fbEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
        rematchBtn.classList.remove('hidden');
      } else {
        DuoArena.SFX.gem();
        if (!isGuest) schedule(function () { loadRound(makeRound(), true); }, 680);
      }
      if (!synced && isHost) DuoArena.Net.send({ type: 'cl_pt', who: who, s1: s1, s2: s2 });
    }

    function handlePick(side, cid, qid, fromNet) {
      if (winner || resolved || !curQ || qid !== curQ.id) return;
      if (side === 1 && lock1) return;
      if (side === 2 && lock2) return;

      if (!fromNet && isGuest) {
        if (cid === curQ.ansId) {
          DuoArena.Net.send({ type: 'cl_ans', cid: cid, qid: qid });
        } else {
          DuoArena.SFX.die();
          lock2 = true;
          fbEl.textContent = 'Bị lừa rồi! Khóa 0.65s...';
          fbEl.className = 'quiz-fb bad';
          renderOpts(opts1El, 2, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock2 = false; renderOpts(opts1El, 2, false); } }, 650);
        }
        return;
      }

      if (cid === curQ.ansId) {
        finishPoint(side, null);
      } else {
        DuoArena.SFX.die();
        if (side === 1) {
          lock1 = true; renderOpts(opts1El, 1, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock1 = false; renderOpts(opts1El, 1, false); } }, 650);
        } else {
          lock2 = true; if (isSplit) renderOpts(opts2El, 2, true);
          schedule(function () { if (!resolved && curQ && curQ.id === qid) { lock2 = false; if (isSplit) renderOpts(opts2El, 2, false); } }, 650);
        }
        fbEl.textContent = (side === 1 ? 'Cam' : 'Xanh') + ' bị lừa mắt — tạm khóa 0.65s!';
        fbEl.className = 'quiz-fb bad';
      }
    }

    container.querySelector('.quiz-pads').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cid]');
      if (!btn || btn.disabled || !curQ) return;
      handlePick(Number(btn.dataset.cside), Number(btn.dataset.cid), curQ.id, false);
    });

    container.querySelectorAll('[data-clai]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur(); aiLevel = btn.dataset.clai;
        container.querySelectorAll('[data-clai]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        DuoArena.SFX.click();
      };
    });

    function restart(broadcast) {
      clearTimers();
      s1 = 0; s2 = 0; winner = 0; roundNo = 0;
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      if (isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'cl_req_restart' }); DuoArena.toast('Đã gửi yêu cầu đấu lại tới chủ phòng.'); }
        wordEl.textContent = '...';
        return;
      }
      var q = makeRound();
      if (broadcast && isHost) DuoArena.Net.send({ type: 'cl_restart', q: q });
      loadRound(q, !broadcast && isHost);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var clKeys = {};
    var clKeyCtrl = DuoArena.createKeyInput(clKeys, {
      onDown: function (code, e) {
        if ((e && e.repeat) || winner || resolved || !curQ) return;
        var k1 = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
        if (k1 !== -1 && curQ.choices[k1] !== undefined) { handlePick(isSplit ? 1 : (isGuest ? 2 : 1), curQ.choices[k1], curQ.id, false); return; }
        if (isSplit) {
          var k2 = ['Digit7', 'Digit8', 'Digit9', 'Digit0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(code);
          if (k2 !== -1) { var oi = k2 % 4; if (curQ.choices[oi] !== undefined) handlePick(2, curQ.choices[oi], curQ.id, false); }
        }
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'cl_sync_req' && curQ) DuoArena.Net.send({ type: 'cl_q', q: curQ });
        else if (isHost && msg.type === 'cl_ans') handlePick(2, msg.cid, msg.qid, true);
        else if (isHost && msg.type === 'cl_req_restart') restart(true);
        else if (isGuest && msg.type === 'cl_q') loadRound(msg.q, false);
        else if (isGuest && msg.type === 'cl_pt') finishPoint(msg.who, { s1: msg.s1, s2: msg.s2 });
        else if (isGuest && msg.type === 'cl_restart') {
          s1 = 0; s2 = 0; winner = 0; s1El.textContent = '0'; s2El.textContent = '0';
          rematchBtn.classList.add('hidden');
          loadRound(msg.q, false);
        }
      });
    }

    if (isGuest) {
      wordEl.textContent = '...';
      DuoArena.Net.send({ type: 'cl_sync_req' });
      schedule(function () { if (!curQ) DuoArena.Net.send({ type: 'cl_sync_req' }); }, 350);
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); clKeyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     8. OẲN TÙ TÌ 5 NGUYÊN TỐ / RPS-5 NEON DUEL (KÉO BÚA BAO + THẰN LẰN + SẤM SÉT)
     ========================================================================= */
  DuoArena.createRpsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';

    // 0: Búa, 1: Bao, 2: Kéo, 3: Thằn Lằn, 4: Sấm Sét
    var ITEMS = [
      { id: 0, icon: '✊', name: 'Búa',      beats: [2, 3], verbs: { 2: 'đập nát', 3: 'đè bẹp' } },
      { id: 1, icon: '✋', name: 'Bao',      beats: [0, 4], verbs: { 0: 'bọc kín', 4: 'triệt tiêu' } },
      { id: 2, icon: '✌️', name: 'Kéo',      beats: [1, 3], verbs: { 1: 'cắt đứt', 3: 'hạ gục' } },
      { id: 3, icon: '🦎', name: 'Thằn Lằn', beats: [1, 4], verbs: { 1: 'ăn sạch', 4: 'hấp thụ' } },
      { id: 4, icon: '⚡', name: 'Sấm Sét',  beats: [0, 2], verbs: { 0: 'bốc hơi', 2: 'làm chảy' } }
    ];

    var WIN_SCORE = 5;
    var fiveMode = true;
    var s1 = 0, s2 = 0, winner = 0;
    var p1Pick = -1, p2Pick = -1, roundNo = 0, pendingGuestRps = null;
    var phase = 'pick'; // 'pick' | 'local_p2' | 'reveal' | 'over'
    var p1Hist = [];
    var revealTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1) + ': <strong id="rp-s1">0</strong>/' + WIN_SCORE + '</span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2) + ': <strong id="rp-s2">0</strong>/' + WIN_SCORE + '</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<button type="button" class="btn-sm active" id="rp-mode-btn">Chế độ: 5 Nguyên tố</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="rp-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="rps-wrap">' +
          '<div class="rps-arena">' +
            '<div class="rps-slot p1" id="rp-slot1">' +
              '<span class="rps-who">' + (mode === 'online' ? (isHost ? 'BẠN (CHỦ)' : 'CHỦ PHÒNG') : 'NGƯỜI CHƠI 1') + '</span>' +
              '<div class="rps-card-face" id="rp-face1">❓</div>' +
              '<span class="rps-pick-lbl" id="rp-lbl1">Đang chọn...</span>' +
            '</div>' +
            '<div class="rps-vs">' +
              '<div class="rps-vs-badge">VS</div>' +
              '<div class="rps-res-txt" id="rp-res">Chọn chiêu để ra đòn!</div>' +
            '</div>' +
            '<div class="rps-slot p2" id="rp-slot2">' +
              '<span class="rps-who">' + (mode === 'ai' ? 'ĐỐI THỦ AI' : (mode === 'online' ? (isGuest ? 'BẠN (KHÁCH)' : 'KHÁCH') : 'NGƯỜI CHƠI 2')) + '</span>' +
              '<div class="rps-card-face" id="rp-face2">❓</div>' +
              '<span class="rps-pick-lbl" id="rp-lbl2">Đang chọn...</span>' +
            '</div>' +
          '</div>' +
          '<div class="rps-choices" id="rp-choices"></div>' +
          '<div class="rps-hint" id="rp-hint"></div>' +
        '</div>' +
      '</div>';

    var s1El = container.querySelector('#rp-s1');
    var s2El = container.querySelector('#rp-s2');
    var modeBtn = container.querySelector('#rp-mode-btn');
    var rematchBtn = container.querySelector('#rp-rematch');
    var slot1 = container.querySelector('#rp-slot1');
    var slot2 = container.querySelector('#rp-slot2');
    var face1 = container.querySelector('#rp-face1');
    var face2 = container.querySelector('#rp-face2');
    var lbl1 = container.querySelector('#rp-lbl1');
    var lbl2 = container.querySelector('#rp-lbl2');
    var resEl = container.querySelector('#rp-res');
    var choicesEl = container.querySelector('#rp-choices');
    var hintEl = container.querySelector('#rp-hint');

    function activeCount() { return fiveMode ? 5 : 3; }

    function aiChoose() {
      var cnt = activeCount();
      if (p1Hist.length >= 2 && Math.random() < 0.42) {
        // Counter player's last pick
        var last = p1Hist[p1Hist.length - 1];
        var counters = [];
        for (var i = 0; i < cnt; i++) {
          if (ITEMS[i].beats.indexOf(last) !== -1) counters.push(i);
        }
        if (counters.length > 0) return counters[Math.floor(Math.random() * counters.length)];
      }
      return Math.floor(Math.random() * cnt);
    }

    function renderChoices() {
      var cnt = activeCount();
      var myPicked = mode === 'online' && ((isHost && p1Pick >= 0) || (isGuest && p2Pick >= 0));
      var dis = phase === 'reveal' || phase === 'over' || myPicked;
      var html = '';
      for (var i = 0; i < cnt; i++) {
        var it = ITEMS[i];
        html += '<button type="button" class="rps-btn" data-rpid="' + it.id + '"' + (dis ? ' disabled' : '') + '>' +
          '<span class="rps-btn-ico">' + it.icon + '</span>' +
          '<strong>' + it.name + '</strong>' +
        '</button>';
      }
      choicesEl.innerHTML = html;
      modeBtn.classList.toggle('active', fiveMode);
      modeBtn.textContent = fiveMode ? 'Chế độ: 5 Nguyên tố' : 'Chế độ: 3 Cổ điển';
      hintEl.textContent = fiveMode
        ? 'Luật 5 nguyên tố: Búa > Kéo/Thằn Lằn · Bao > Búa/Sấm Sét · Kéo > Bao/Thằn Lằn · Thằn Lằn > Bao/Sấm Sét · Sấm Sét > Búa/Kéo'
        : 'Luật cổ điển: Búa > Kéo · Kéo > Bao · Bao > Búa';
    }

    function resetIdleFaces() {
      slot1.className = 'rps-slot p1';
      slot2.className = 'rps-slot p2';
      if (mode === 'local' && phase === 'local_p2') {
        face1.textContent = '🔒'; lbl1.textContent = 'P1 đã chốt kín!';
        face2.textContent = '❓'; lbl2.textContent = 'Lượt P2 chọn chiêu...';
        resEl.textContent = 'Người chơi 2 chọn chiêu!';
      } else if (mode === 'online') {
        face1.textContent = p1Pick >= 0 ? '🔒' : '❓';
        lbl1.textContent = p1Pick >= 0 ? 'Đã sẵn sàng!' : 'Đang chọn...';
        face2.textContent = p2Pick >= 0 ? '🔒' : '❓';
        lbl2.textContent = p2Pick >= 0 ? 'Đã sẵn sàng!' : 'Đang chọn...';
        resEl.textContent = (isHost && p1Pick >= 0) || (isGuest && p2Pick >= 0) ? 'Đã chọn! Đang chờ đối thủ...' : 'Cả 2 chọn kín cùng lúc!';
      } else {
        face1.textContent = '❓'; lbl1.textContent = mode === 'local' ? 'Lượt P1 chọn kín...' : 'Chọn chiêu của bạn';
        face2.textContent = '❓'; lbl2.textContent = mode === 'ai' ? 'AI đang chờ...' : 'Đợi P1 chọn xong';
        resEl.textContent = 'Chọn chiêu để ra đòn!';
      }
    }

    function resolveClash(c1, c2, syncedScores) {
      if (revealTimer) clearTimeout(revealTimer);
      phase = 'reveal';
      p1Pick = c1; p2Pick = c2;
      var it1 = ITEMS[c1], it2 = ITEMS[c2];
      face1.textContent = it1.icon; lbl1.textContent = it1.name;
      face2.textContent = it2.icon; lbl2.textContent = it2.name;

      var roundW = 0;
      if (c1 === c2) {
        resEl.textContent = '🤝 Hòa chiêu! Cùng ra ' + it1.name;
        DuoArena.SFX.move();
      } else if (it1.beats.indexOf(c2) !== -1) {
        roundW = 1;
        resEl.textContent = '🔥 ' + it1.name + ' ' + it1.verbs[c2] + ' ' + it2.name + '!';
        slot1.classList.add('win');
        DuoArena.SFX.gem();
      } else {
        roundW = 2;
        resEl.textContent = '❄️ ' + it2.name + ' ' + it2.verbs[c1] + ' ' + it1.name + '!';
        slot2.classList.add('win');
        DuoArena.SFX.hit();
      }

      if (syncedScores) { s1 = syncedScores.s1; s2 = syncedScores.s2; }
      else { if (roundW === 1) s1++; else if (roundW === 2) s2++; }
      s1El.textContent = String(s1); s2El.textContent = String(s2);

      if (s1 >= WIN_SCORE || s2 >= WIN_SCORE) {
        winner = s1 >= WIN_SCORE ? 1 : 2;
        phase = 'over';
        rematchBtn.classList.remove('hidden');
        DuoArena.SFX.win();
        resEl.textContent = DuoArena.Players.win(mode, winner, isGuest ? 2 : 1, null, s1 + ' - ' + s2);
      } else {
        revealTimer = setTimeout(function () {
          roundNo++;
          p1Pick = -1; p2Pick = -1; phase = 'pick';
          if (isHost && pendingGuestRps && pendingGuestRps.r === roundNo) {
            p2Pick = pendingGuestRps.id;
            pendingGuestRps = null;
          }
          resetIdleFaces(); renderChoices();
        }, 1450);
      }
      renderChoices();
    }

    function pickMove(id) {
      if (phase === 'reveal' || phase === 'over') return;
      DuoArena.SFX.click();
      if (mode === 'ai') {
        p1Hist.push(id);
        resolveClash(id, aiChoose(), null);
      } else if (mode === 'local') {
        if (phase === 'pick') {
          p1Pick = id; phase = 'local_p2';
          resetIdleFaces(); renderChoices();
        } else if (phase === 'local_p2') {
          resolveClash(p1Pick, id, null);
        }
      } else {
        if (isHost) {
          if (p1Pick >= 0) return;
          p1Pick = id;
          DuoArena.Net.send({ type: 'rp_locked', who: 1 });
          if (p2Pick >= 0) {
            var nextS1 = s1, nextS2 = s2;
            if (p1Pick !== p2Pick) {
              if (ITEMS[p1Pick].beats.indexOf(p2Pick) !== -1) nextS1++; else nextS2++;
            }
            DuoArena.Net.send({ type: 'rp_res', c1: p1Pick, c2: p2Pick, s1: nextS1, s2: nextS2 });
            resolveClash(p1Pick, p2Pick, { s1: nextS1, s2: nextS2 });
          } else {
            resetIdleFaces(); renderChoices();
          }
        } else {
          if (p2Pick >= 0) return;
          p2Pick = id;
          DuoArena.Net.send({ type: 'rp_pick', id: id, r: roundNo });
          resetIdleFaces(); renderChoices();
        }
      }
    }

    choicesEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-rpid]');
      if (!btn || btn.disabled) return;
      pickMove(Number(btn.dataset.rpid));
    });

    function restart(broadcast) {
      if (revealTimer) { clearTimeout(revealTimer); revealTimer = null; }
      s1 = 0; s2 = 0; winner = 0; roundNo = 0; pendingGuestRps = null; p1Pick = -1; p2Pick = -1; phase = 'pick'; p1Hist = [];
      s1El.textContent = '0'; s2El.textContent = '0';
      rematchBtn.classList.add('hidden');
      resetIdleFaces(); renderChoices();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'rp_restart', fiveMode: fiveMode });
    }

    modeBtn.onclick = function () {
      modeBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi chế độ 3/5 nguyên tố.'); return; }
      fiveMode = !fiveMode;
      DuoArena.SFX.click();
      restart(true);
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'rp_pick') {
          if (typeof msg.r === 'number' && msg.r > roundNo) {
            pendingGuestRps = msg;
            return;
          }
          if (phase !== 'pick') return;
          p2Pick = msg.id;
          if (p1Pick >= 0) {
            var ns1 = s1, ns2 = s2;
            if (p1Pick !== p2Pick) {
              if (ITEMS[p1Pick].beats.indexOf(p2Pick) !== -1) ns1++; else ns2++;
            }
            DuoArena.Net.send({ type: 'rp_res', c1: p1Pick, c2: p2Pick, s1: ns1, s2: ns2 });
            resolveClash(p1Pick, p2Pick, { s1: ns1, s2: ns2 });
          } else {
            resetIdleFaces(); renderChoices();
          }
        } else if (isGuest && msg.type === 'rp_locked') {
          p1Pick = 99; resetIdleFaces();
        } else if (isGuest && msg.type === 'rp_res') {
          resolveClash(msg.c1, msg.c2, { s1: msg.s1, s2: msg.s2 });
        } else if (msg.type === 'rp_restart') {
          if (typeof msg.fiveMode === 'boolean') fiveMode = msg.fiveMode;
          restart(false);
        }
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { if (revealTimer) clearTimeout(revealTimer); }
    };
  };
})();
