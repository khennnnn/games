(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  var P_META = [
    { id: 0, name: 'Cam',  short: 'P1', col: '#f97316', rim: '#fed7aa', bg: 'rgba(249,115,22,0.18)' },
    { id: 1, name: 'Xanh', short: 'P2', col: '#0ea5e9', rim: '#bae6fd', bg: 'rgba(14,165,233,0.18)' },
    { id: 2, name: 'Lá',   short: 'P3', col: '#10b981', rim: '#a7f3d0', bg: 'rgba(16,185,129,0.18)' },
    { id: 3, name: 'Tím',  short: 'P4', col: '#a855f7', rim: '#e9d5ff', bg: 'rgba(168,85,247,0.18)' }
  ];

  function playerLabel(idx, mode, isHost, count) {
    return DuoArena.Players.name(mode, idx + 1, P_META[idx].name, count || (mode === 'online' ? 2 : 4));
  }

  /* =========================================================================
     1. CỜ CÁ NGỰA NEON / LUDO NEON (2–4 NGƯỜI · ĐẤU AI · 1 MÁY · 2 MÁY ONLINE)
     ========================================================================= */
  DuoArena.createLudoGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    // 40-cell perimeter track on 11x11 grid (0..39)
    var TRACK = [
      [0,4],[1,4],[2,4],[3,4],[4,4], [4,3],[4,2],[4,1],[4,0], [5,0],
      [6,0],[6,1],[6,2],[6,3],[6,4], [7,4],[8,4],[9,4],[10,4],[10,5],
      [10,6],[9,6],[8,6],[7,6],[6,6], [6,7],[6,8],[6,9],[6,10],[5,10],
      [4,10],[4,9],[4,8],[4,7],[4,6], [3,6],[2,6],[1,6],[0,6],[0,5]
    ];
    // Corner slots for 4 colors: 0=TopLeft(Cam), 1=BottomRight(Xanh), 2=TopRight(Lá), 3=BottomLeft(Tím)
    // Order 0 & 1 diagonally opposite so 2-player matches are perfectly symmetric!
    var CORNERS = [
      { start: 0,  home: [[1,5],[2,5],[3,5],[4,5]], base: [[1,1],[2,1],[1,2],[2,2]] },
      { start: 20, home: [[9,5],[8,5],[7,5],[6,5]], base: [[8,8],[9,8],[8,9],[9,9]] },
      { start: 10, home: [[5,1],[5,2],[5,3],[5,4]], base: [[8,1],[9,1],[8,2],[9,2]] },
      { start: 30, home: [[5,9],[5,8],[5,7],[5,6]], base: [[1,8],[2,8],[1,9],[2,9]] }
    ];
    var SAFE_TRACK = { 0: true, 10: true, 20: true, 30: true };

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 4;
    var piecesPerPlayer = 2; // 2 (nhanh) or 4 (đủ bộ)
    var tokens = []; // tokens[p][t] = -1 (base), 0..39 (steps from start), 40..43 (home col), 44 (finished!)
    var turn = 0, dice = 0, rolled = false, winner = -1, rolling = false, sixStreak = 0;
    var pendingNet = [];
    var timers = [];
    var autoMoveTimer = null;

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; if (autoMoveTimer) { clearTimeout(autoMoveTimer); autoMoveTimer = null; } }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ld-status">Tung xúc xắc!</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-ldp="2">2P</button>' +
                '<button type="button" class="btn-sm" data-ldp="3">3P</button>' +
                '<button type="button" class="btn-sm active" data-ldp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm active" id="ld-mode-cnt">2 quân/nhà</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ld-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="ludo-layout">' +
          '<div class="ludo-board-card" id="ld-board"></div>' +
          '<div class="ludo-side">' +
            '<div class="ludo-scores" id="ld-scores"></div>' +
            '<div class="ludo-dice-box">' +
              '<div class="ludo-die" id="ld-die">🎲</div>' +
              '<button type="button" class="btn-primary btn-full" id="ld-roll-btn">Tung Xúc Xắc</button>' +
              '<div class="ludo-hint" id="ld-hint">Ra 6 để xuất chuồng &amp; tung thêm lượt!</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#ld-status');
    var boardEl = container.querySelector('#ld-board');
    var scoresEl = container.querySelector('#ld-scores');
    var dieEl = container.querySelector('#ld-die');
    var rollBtn = container.querySelector('#ld-roll-btn');
    var hintEl = container.querySelector('#ld-hint');
    var cntBtn = container.querySelector('#ld-mode-cnt');
    var rematchBtn = container.querySelector('#ld-rematch');

    function isAIPlayer(p) { return mode === 'ai' && p > 0; }
    function canLocalControl() {
      if (winner >= 0 || rolling) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAIPlayer(turn);
    }

    function trackIndexOf(p, progress) {
      return (CORNERS[p].start + progress) % 40;
    }

    function movableTokens(p, d) {
      var list = [];
      for (var t = 0; t < piecesPerPlayer; t++) {
        var prog = tokens[p][t];
        if (prog === 44) continue;
        if (prog === -1) {
          if (d === 6) list.push(t);
        } else if (prog + d <= 44) {
          list.push(t);
        }
      }
      return list;
    }

    function pickAIToken(p, d) {
      var cands = movableTokens(p, d);
      if (cands.length === 0) return -1;
      var bestT = cands[0], bestSc = -999;
      cands.forEach(function (t) {
        var prog = tokens[p][t];
        var nextProg = prog === -1 ? 0 : prog + d;
        var sc = 0;
        if (prog === -1) sc += 32;
        if (nextProg === 44) sc += 80;
        else if (nextProg >= 40) sc += 45 + nextProg;
        else {
          var gIdx = trackIndexOf(p, nextProg);
          if (SAFE_TRACK[gIdx]) sc += 18;
          // Check kick bonus
          if (!SAFE_TRACK[gIdx]) {
            for (var op = 0; op < numPlayers; op++) {
              if (op === p) continue;
              for (var ot = 0; ot < piecesPerPlayer; ot++) {
                var oprog = tokens[op][ot];
                if (oprog >= 0 && oprog < 40 && trackIndexOf(op, oprog) === gIdx) sc += 55;
              }
            }
          }
          sc += nextProg * 0.6;
        }
        sc += Math.random() * 2;
        if (sc > bestSc) { bestSc = sc; bestT = t; }
      });
      return bestT;
    }

    function flushPendingNet() {
      if (winner >= 0 || rolling || pendingNet.length === 0) return;
      var nxt = pendingNet[0];
      if (nxt.type === 'ld_move') {
        if (!rolled) return;
        pendingNet.shift();
        schedule(function () { executeMove(turn, nxt.t, true); }, 40);
      } else if (nxt.type === 'ld_roll') {
        if (rolled) return;
        pendingNet.shift();
        schedule(function () { doRoll(nxt.d, true); }, 40);
      } else {
        pendingNet.shift();
      }
    }

    function advanceTurn() {
      rolled = false; dice = 0; sixStreak = 0;
      turn = (turn + 1) % numPlayers;
      render();
      if (winner < 0 && pendingNet.length > 0) {
        flushPendingNet();
      } else if (winner < 0 && isAIPlayer(turn)) {
        schedule(function () { doRoll(null, true); }, 520);
      }
    }

    function executeMove(p, tIdx, fromNet) {
      if (winner >= 0) return;
      if (fromNet && (rolling || !rolled)) {
        pendingNet.push({ type: 'ld_move', t: tIdx });
        return;
      }
      if (!rolled || p !== turn) return;
      if (autoMoveTimer) { clearTimeout(autoMoveTimer); autoMoveTimer = null; }
      var legal = movableTokens(p, dice);
      if (legal.indexOf(tIdx) === -1) return;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ld_move', t: tIdx });

      var prog = tokens[p][tIdx];
      var nextProg = prog === -1 ? 0 : prog + dice;
      tokens[p][tIdx] = nextProg;

      var kicked = false;
      if (nextProg >= 0 && nextProg < 40) {
        var gIdx = trackIndexOf(p, nextProg);
        if (!SAFE_TRACK[gIdx]) {
          for (var op = 0; op < numPlayers; op++) {
            if (op === p) continue;
            for (var ot = 0; ot < piecesPerPlayer; ot++) {
              var oprog = tokens[op][ot];
              if (oprog >= 0 && oprog < 40 && trackIndexOf(op, oprog) === gIdx) {
                tokens[op][ot] = -1;
                kicked = true;
              }
            }
          }
        }
      }

      if (kicked) { DuoArena.SFX.hit(); DuoArena.toast('💥 ' + playerLabel(p, mode, isHost, numPlayers) + ' đá quân về chuồng!'); }
      else if (nextProg === 44) { DuoArena.SFX.gem(); DuoArena.toast('🏁 1 quân của ' + P_META[p].name + ' đã về đích!'); }
      else DuoArena.SFX.move();

      // Check victory
      var allHome = tokens[p].every(function (v) { return v === 44; });
      if (allHome) {
        winner = p; rolled = false; DuoArena.SFX.win(); render(); return;
      }

      // Bonus roll on 6 or kick or reaching finish!
      if (dice === 6 || kicked || nextProg === 44) {
        rolled = false; dice = 0;
        render();
        if (pendingNet.length > 0) flushPendingNet();
        else if (isAIPlayer(turn)) schedule(function () { doRoll(null, true); }, 520);
      } else {
        advanceTurn();
      }
    }

    function doRoll(forcedDice, fromNet) {
      if (winner >= 0) return;
      if (fromNet && (rolling || rolled)) {
        pendingNet.push({ type: 'ld_roll', d: forcedDice });
        return;
      }
      if (rolled || rolling) return;
      if (!fromNet && !canLocalControl()) return;

      var finalD = (typeof forcedDice === 'number' && forcedDice >= 1 && forcedDice <= 6)
        ? forcedDice
        : (1 + Math.floor(Math.random() * 6));
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ld_roll', d: finalD });

      rolling = true;
      var faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      var ticks = 0;
      rollBtn.disabled = true;

      function spin() {
        ticks++;
        dieEl.textContent = faces[Math.floor(Math.random() * 6)];
        dieEl.style.transform = 'rotate(' + ((ticks % 2 === 0 ? 1 : -1) * 14) + 'deg) scale(1.08)';
        DuoArena.SFX.click();
        if (ticks < 6) {
          schedule(spin, 55 + ticks * 12);
        } else {
          rolling = false;
          dice = finalD;
          rolled = true;
          dieEl.textContent = faces[dice - 1];
          dieEl.style.transform = 'scale(1)';
          if (dice === 6) {
            sixStreak++;
            if (sixStreak >= 3) {
              sixStreak = 0;
              render();
              hintEl.textContent = 'Ra 6 ba lần liên tiếp — Mất lượt theo luật chuẩn!';
              DuoArena.SFX.miss();
              schedule(advanceTurn, 780);
              return;
            }
          } else {
            sixStreak = 0;
          }
          var moves = movableTokens(turn, dice);
          render();

          if (moves.length === 0) {
            hintEl.textContent = 'Ra ' + dice + ' — Không có nước đi hợp lệ, chuyển lượt!';
            schedule(advanceTurn, 720);
          } else if (pendingNet.length > 0 && pendingNet[0].type === 'ld_move') {
            flushPendingNet();
          } else if (isAIPlayer(turn)) {
            schedule(function () {
              var pick = pickAIToken(turn, dice);
              if (pick >= 0) executeMove(turn, pick, true);
            }, 460);
          } else if (moves.length === 1 && canLocalControl()) {
            // Auto-move single legal choice for snappy flow!
            hintEl.textContent = 'Ra ' + dice + ' — Tự động đi quân duy nhất!';
            if (autoMoveTimer) clearTimeout(autoMoveTimer); autoMoveTimer = setTimeout(function () { autoMoveTimer = null; executeMove(turn, moves[0], false); }, 360);
          }
        }
      }
      spin();
    }

    function tokenCoords(p, t) {
      var prog = tokens[p][t];
      var c = CORNERS[p];
      if (prog === -1) return { x: c.base[t][0], y: c.base[t][1] };
      if (prog < 40) {
        var tr = TRACK[trackIndexOf(p, prog)];
        return { x: tr[0], y: tr[1] };
      }
      if (prog < 44) {
        var hm = c.home[prog - 40];
        return { x: hm[0], y: hm[1] };
      }
      // Finished center slot
      var off = [[-0.22,-0.22],[0.22,0.22],[0.22,-0.22],[-0.22,0.22]][p];
      return { x: 5 + off[0], y: 5 + off[1] };
    }

    function render() {
      rematchBtn.classList.toggle('hidden', winner < 0);
      cntBtn.textContent = piecesPerPlayer + ' quân/nhà';
      container.querySelectorAll('[data-ldp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.ldp) === numPlayers);
      });

      var curName = playerLabel(turn, mode, isHost, numPlayers);
      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + playerLabel(winner, mode, isHost, numPlayers) + ' vô địch Cờ Cá Ngựa!';
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = 'Lượt: ' + curName + (rolled ? (' (Đổ ra ' + dice + ' — Chọn quân để đi)') : ' (Tung xúc xắc)');
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      rollBtn.disabled = !canLocalControl() || rolled;
      if (!rolled && winner < 0) {
        hintEl.textContent = canLocalControl() ? 'Bấm Tung Xúc Xắc (ra 6 xuất chuồng & đi thêm)!' : ('Đang chờ ' + curName + '...');
      } else if (rolled && canLocalControl()) {
        hintEl.textContent = 'Chạm vào quân sáng viền vàng để di chuyển ' + dice + ' bước!';
      }

      // Score cards
      var scHtml = '';
      for (var p = 0; p < numPlayers; p++) {
        var fin = tokens[p].filter(function (v) { return v === 44; }).length;
        scHtml += '<div class="ludo-pcard' + (p === turn && winner < 0 ? ' active' : '') + '" style="--pcol:' + P_META[p].col + '">' +
          '<span class="ludo-pdot" style="background:' + P_META[p].col + '"></span>' +
          '<strong>' + playerLabel(p, mode, isHost, numPlayers) + '</strong>' +
          '<span class="ludo-pfin">' + fin + '/' + piecesPerPlayer + ' 🏁</span>' +
        '</div>';
      }
      scoresEl.innerHTML = scHtml;

      // Render crisp SVG 11x11 Ludo board
      var SZ = 550, CELL = 50;
      var parts = ['<svg class="ludo-svg" viewBox="0 0 ' + SZ + ' ' + SZ + '" xmlns="http://www.w3.org/2000/svg">'];
      parts.push('<rect width="' + SZ + '" height="' + SZ + '" rx="22" fill="#f1ead8" stroke="#b9935a" stroke-width="4"/>');

      // 4 corner home yards
      var yardRects = [[0,0,4,4],[7,7,4,4],[7,0,4,4],[0,7,4,4]];
      for (var yi = 0; yi < 4; yi++) {
        var yr = yardRects[yi];
        var op = yi < numPlayers ? 0.22 : 0.06;
        parts.push('<rect x="' + (yr[0]*CELL+6) + '" y="' + (yr[1]*CELL+6) + '" width="' + (yr[2]*CELL-12) + '" height="' + (yr[3]*CELL-12) + '" rx="16" fill="' + P_META[yi].col + '" fill-opacity="' + op + '" stroke="' + P_META[yi].col + '" stroke-opacity="' + (yi < numPlayers ? 0.65 : 0.2) + '" stroke-width="2.5"/>');
      }

      // Track cells
      TRACK.forEach(function (pt, idx) {
        var x = pt[0] * CELL + 3, y = pt[1] * CELL + 3, s = CELL - 6;
        var fill = '#ffffff', stroke = '#cbd5e1';
        if (idx === 0) { fill = 'rgba(249,115,22,0.34)'; stroke = '#fb923c'; }
        else if (idx === 20) { fill = 'rgba(14,165,233,0.34)'; stroke = '#38bdf8'; }
        else if (idx === 10) { fill = 'rgba(16,185,129,0.34)'; stroke = '#34d399'; }
        else if (idx === 30) { fill = 'rgba(168,85,247,0.34)'; stroke = '#c084fc'; }
        parts.push('<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>');
        if (SAFE_TRACK[idx]) {
          parts.push('<text x="' + (x + s/2) + '" y="' + (y + s/2 + 5) + '" text-anchor="middle" font-size="14" fill="#fde047" opacity="0.75">★</text>');
        }
      });

      // Home columns
      for (var hc = 0; hc < 4; hc++) {
        CORNERS[hc].home.forEach(function (pt) {
          var x = pt[0] * CELL + 4, y = pt[1] * CELL + 4, s = CELL - 8;
          parts.push('<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="9" fill="' + P_META[hc].col + '" fill-opacity="0.28" stroke="' + P_META[hc].col + '" stroke-width="2"/>');
        });
      }

      // Center finish star
      parts.push('<rect x="' + (5*CELL+2) + '" y="' + (5*CELL+2) + '" width="' + (CELL-4) + '" height="' + (CELL-4) + '" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>');
      parts.push('<text x="' + (5.5*CELL) + '" y="' + (5.5*CELL + 8) + '" text-anchor="middle" font-size="22">🏆</text>');

      // Base circles
      for (var bp = 0; bp < numPlayers; bp++) {
        for (var bt = 0; bt < piecesPerPlayer; bt++) {
          var bpt = CORNERS[bp].base[bt];
          parts.push('<circle cx="' + (bpt[0]*CELL + CELL/2) + '" cy="' + (bpt[1]*CELL + CELL/2) + '" r="16" fill="#ffffff" stroke="' + P_META[bp].col + '" stroke-opacity="0.55" stroke-width="2"/>');
        }
      }

      // Draw tokens (grouped slightly if stacked on same tile)
      var movable = (rolled && canLocalControl()) ? movableTokens(turn, dice) : [];
      var occCount = {};
      for (var tp = 0; tp < numPlayers; tp++) {
        for (var tt = 0; tt < piecesPerPlayer; tt++) {
          var pos = tokenCoords(tp, tt);
          var key = pos.x.toFixed(1) + ',' + pos.y.toFixed(1);
          var stackIdx = occCount[key] || 0;
          occCount[key] = stackIdx + 1;
          var ox = stackIdx === 0 ? 0 : (stackIdx % 2 === 1 ? 8 : -8);
          var oy = stackIdx < 2 ? 0 : -7;
          var cx = pos.x * CELL + CELL / 2 + ox;
          var cy = pos.y * CELL + CELL / 2 + oy;
          var isMov = tp === turn && movable.indexOf(tt) !== -1;

          if (isMov) {
            parts.push('<circle class="ld-tok-pulse" cx="' + cx + '" cy="' + cy + '" r="21" fill="rgba(250,204,21,0.24)" stroke="#fde047" stroke-width="2.5"/>');
          }
          parts.push(
            '<g class="ld-tok' + (isMov ? ' clickable' : '') + '" data-ldp-tok="' + tp + '" data-ldt="' + tt + '">' +
              '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="' + P_META[tp].col + '" stroke="' + (isMov ? '#fde047' : P_META[tp].rim) + '" stroke-width="' + (isMov ? 3.5 : 2.5) + '"/>' +
              '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="JetBrains Mono, monospace">' + (tt + 1) + '</text>' +
            '</g>'
          );
        }
      }

      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    boardEl.addEventListener('click', function (e) {
      if (!rolled || !canLocalControl()) return;
      var g = e.target.closest('[data-ldt]');
      if (!g) return;
      var p = Number(g.dataset.ldpTok), t = Number(g.dataset.ldt);
      if (p === turn) executeMove(p, t, false);
    });

    rollBtn.onclick = function () { rollBtn.blur(); doRoll(null, false); };

    function restart(broadcast) {
      clearTimers();
      pendingNet = [];
      tokens = [];
      for (var p = 0; p < 4; p++) {
        var arr = [];
        for (var t = 0; t < piecesPerPlayer; t++) arr.push(-1);
        tokens.push(arr);
      }
      turn = 0; dice = 0; rolled = false; rolling = false; winner = -1; sixStreak = 0;
      dieEl.textContent = '🎲';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ld_restart', cnt: piecesPerPlayer });
    }

    container.querySelectorAll('[data-ldp]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur();
        numPlayers = Number(btn.dataset.ldp);
        DuoArena.SFX.click();
        restart(false);
      };
    });
    cntBtn.onclick = function () {
      cntBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi số quân.'); return; }
      piecesPerPlayer = piecesPerPlayer === 2 ? 4 : 2;
      DuoArena.SFX.click();
      restart(true);
    };
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ld_roll' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) doRoll(msg.d, true);
        else if (msg.type === 'ld_move' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) executeMove(turn, msg.t, true);
        else if (msg.type === 'ld_restart') {
          if (msg.cnt) piecesPerPlayer = msg.cnt;
          restart(false);
        }
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };

  /* =========================================================================
     2. BÀI UNO NEON (2–4 NGƯỜI · ĐỦ LÁ +2 / +4 / CẤM / ĐỔI CHIỀU · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createUnoGame = function (container, options) {
    if(options.mode==='local') throw Error('Mỗi người cần một phiên riêng.');
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var UCOLS = [
      { id: 'r', name: 'Đỏ',   hex: '#ef4444' },
      { id: 'b', name: 'Xanh', hex: '#0ea5e9' },
      { id: 'g', name: 'Lá',   hex: '#10b981' },
      { id: 'y', name: 'Vàng', hex: '#eab308' }
    ];
    var COL_MAP = { r: '#ef4444', b: '#0ea5e9', g: '#10b981', y: '#eab308', w: '#334155' };

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var deck = [], discard = [], hands = [];
    var activeCol = 'r', turn = 0, dir = 1, winner = -1, lastNote = '';
    var pendingWildIdx = -1;
    var drawnPlayableIdx = -1; // Mattel rule: if drawn card is playable, player may play it or pass
    var pendingW4 = null; // { from, victim, hadMatch, col }
    var armedUno = [false, false, false, false];
    var netLock = false;
    var unoVulnerable = -1; // player index who dropped to 1 card without calling UNO
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function buildDeck() {
      var d = [];
      ['r', 'b', 'g', 'y'].forEach(function (c) {
        d.push({ c: c, v: '0' });
        ['1','2','3','4','5','6','7','8','9','⊘','⇄','+2'].forEach(function (v) {
          d.push({ c: c, v: v }); d.push({ c: c, v: v });
        });
      });
      for (var i = 0; i < 4; i++) { d.push({ c: 'w', v: '🌈' }); d.push({ c: 'w', v: '+4' }); }
      for (var j = d.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = d[j]; d[j] = d[k]; d[k] = t;
      }
      return d;
    }

    function drawOne() {
      if (deck.length === 0 && discard.length > 1) {
        var top = discard.pop();
        deck = discard; discard = [top];
        for (var j = deck.length - 1; j > 0; j--) {
          var k = Math.floor(Math.random() * (j + 1));
          var t = deck[j]; deck[j] = deck[k]; deck[k] = t;
        }
      }
      return deck.length > 0 ? deck.pop() : null;
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="un-status">Bài UNO (Chuẩn Mattel)</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-unp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-unp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-unp="4">4P</button>'
              : '') +
            '<span class="pill-stat" id="un-dir">Chiều: ↻</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="un-rematch">Chia ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="uno-stage">' +
          '<div class="uno-opponents" id="un-opps"></div>' +
          '<div class="uno-table">' +
            '<button type="button" class="uno-draw-pile" id="un-draw">' +
              '<strong>UNO</strong>' +
              '<span id="un-deck-cnt">Rút bài</span>' +
            '</button>' +
            '<div class="uno-top-wrap">' +
              '<div class="uno-card big" id="un-top"></div>' +
              '<span class="uno-col-chip" id="un-col-chip">Màu: Đỏ</span>' +
            '</div>' +
          '</div>' +
          '<div class="uno-action-bar" id="un-act-bar" style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:6px 0">' +
            '<button type="button" class="btn-sm btn-go hidden" id="un-pass-drawn">⏭️ Giữ lá vừa rút &amp; Qua lượt</button>' +
            '<button type="button" class="btn-sm hidden" id="un-call-uno" style="background:#ea580c;color:#fff;border-color:#fde047;font-weight:800">🔥 HÔ UNO!</button>' +
            '<button type="button" class="btn-sm hidden" id="un-catch-uno" style="background:#dc2626;color:#fff;border-color:#fca5a5;font-weight:800">🚨 Bắt quên UNO! (+2 lá)</button>' +
          '</div>' +
          '<div class="uno-wild-picker hidden" id="un-w4-box" style="border-color:rgba(239,68,68,0.6)">' +
            '<span id="un-w4-msg">Đối thủ vừa đánh Wild +4! Bạn có nghi họ vẫn còn lá cùng màu?</span>' +
            '<div class="uno-wild-btns">' +
              '<button type="button" class="btn-sm btn-go" id="un-w4-accept">✋ Chấp nhận rút 4 lá</button>' +
              '<button type="button" class="btn-sm" id="un-w4-challenge" style="background:#dc2626;color:#fff;border-color:#fca5a5">🔍 Bắt lỗi +4 (Đúng: họ rút 4 · Sai: bạn rút 6)</button>' +
            '</div>' +
          '</div>' +
          '<div class="uno-wild-picker hidden" id="un-wild">' +
            '<span>Chọn màu tiếp theo:</span>' +
            '<div class="uno-wild-btns">' +
              UCOLS.map(function (c) {
                return '<button type="button" class="uno-wbtn" data-uwc="' + c.id + '" style="background:' + c.hex + '">' + c.name + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="uno-hand-wrap" id="un-hand-wrap">' +
            '<div class="uno-hand-head"><strong id="un-hand-title">Bài của bạn</strong><span id="un-hand-hint">Chạm lá phát sáng để đánh</span></div>' +
            '<div class="uno-hand" id="un-hand"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#un-status');
    var dirEl = container.querySelector('#un-dir');
    var rematchBtn = container.querySelector('#un-rematch');
    var oppsEl = container.querySelector('#un-opps');
    var drawBtn = container.querySelector('#un-draw');
    var deckCntEl = container.querySelector('#un-deck-cnt');
    var topEl = container.querySelector('#un-top');
    var colChipEl = container.querySelector('#un-col-chip');
    var wildBox = container.querySelector('#un-wild');
    var w4Box = container.querySelector('#un-w4-box');
    var w4Msg = container.querySelector('#un-w4-msg');
    var passDrawnBtn = container.querySelector('#un-pass-drawn');
    var callUnoBtn = container.querySelector('#un-call-uno');
    var catchUnoBtn = container.querySelector('#un-catch-uno');
    var handTitle = container.querySelector('#un-hand-title');
    var handHint = container.querySelector('#un-hand-hint');
    var handEl = container.querySelector('#un-hand');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function topCard() { return discard[discard.length - 1]; }
    function canPlay(card) {
      if (!card) return false;
      var top = topCard();
      return card.c === 'w' || card.c === activeCol || (top && card.v === top.v);
    }

    function viewerIdx() {
      if (mode === 'online') return myIdx;
      if (mode === 'ai') return 0;
      if (pendingW4) return pendingW4.victim;
      return turn;
    }

    function canLocalPlay() {
      if (winner >= 0 || pendingWildIdx >= 0 || pendingW4 || netLock) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function canLocalRespondW4() {
      if (winner >= 0 || !pendingW4) return false;
      if (mode === 'online') return pendingW4.victim === myIdx;
      return !isAI(pendingW4.victim);
    }

    // Room messages are broadcast. Only the addressed guest can open their cards.
    // One byte per card keeps the entire deck below the RSA-OAEP payload limit.
    const colors='rbgyw', values=['0','1','2','3','4','5','6','7','8','9','⊘','⇄','+2','🌈','+4'];
    const cipher={name:'RSA-OAEP',hash:'SHA-256'}, keys=new Map();
    let privateKey, revision=0, disposed=false;
    function keyError(){
      if(!disposed) statusEl.textContent='Không thể nhận bài riêng. Hãy mở game qua HTTPS và vào lại phòng.';
    }
    async function requestHand(){
      try {
        const pair=await crypto.subtle.generateKey({...cipher,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['encrypt','decrypt']);
        const pub=await crypto.subtle.exportKey('jwk',pair.publicKey);
        privateKey=pair.privateKey;
        function request(){
          if(disposed || revision) return;
          DuoArena.Net.send({type:'un_sync_req',pub});
          schedule(request,1500);
        }
        request();
      } catch { keyError(); }
    }
    function syncNetState() {
      if (!isHost || disposed) return;
      const state={
        type:'un_st',rev:++revision,counts:hands.map(h=>h.length),top:topCard(),deckLen:deck.length,
        activeCol:activeCol,turn:turn,dir:dir,winner:winner,
        drawnIdx:drawnPlayableIdx,w4:pendingW4 ? {from:pendingW4.from,victim:pendingW4.victim,col:pendingW4.col}:null,
        armed:armedUno.slice(),vuln:unoVulnerable,note:lastNote
      };
      keys.forEach(async (key,to)=>{
        const hand=Uint8Array.from(hands[to],card=>colors.indexOf(card.c)*16+values.indexOf(card.v));
        try {
          const bytes=await crypto.subtle.encrypt(cipher,key,hand);
          if(!disposed && keys.get(to)===key) DuoArena.Net.send({...state,to,sealed:Array.from(new Uint8Array(bytes))});
        } catch { keyError(); }
      });
      lastNote='';
    }

    function nextPlayerIdx(step) {
      return (turn + dir * (step || 1) + numPlayers * 4) % numPlayers;
    }

    function finishTurn(step, msgText) {
      drawnPlayableIdx = -1;
      lastNote = msgText || lastNote;
      if (msgText) DuoArena.toast(msgText);
      turn = nextPlayerIdx(step || 1);
      render();
      if (isHost) syncNetState();
      if (winner < 0 && isAI(turn)) schedule(runAI, 720);
    }

    function callUno(pIdx) {
      if (winner >= 0 || pIdx < 0 || pIdx >= numPlayers) return;
      if (unoVulnerable === pIdx) {
        unoVulnerable = -1;
        armedUno[pIdx] = true;
        DuoArena.SFX.gem();
        lastNote = '🔥 ' + playerLabel(pIdx, mode, isHost, numPlayers) + ' đã kịp hô UNO!';
        DuoArena.toast(lastNote);
        render();
        if (isHost) syncNetState();
      } else if (hands[pIdx] && hands[pIdx].length <= 2) {
        armedUno[pIdx] = true;
        DuoArena.SFX.gem();
        DuoArena.toast('🔥 ' + playerLabel(pIdx, mode, isHost, numPlayers) + ' hô UNO!');
        render();
        if (isHost) syncNetState();
      }
    }

    function catchUno(catcherIdx) {
      if (winner >= 0 || unoVulnerable < 0 || unoVulnerable === catcherIdx) return;
      var culprit = unoVulnerable;
      unoVulnerable = -1;
      armedUno[culprit] = false;
      for (var i = 0; i < 2; i++) { var c = drawOne(); if (c) hands[culprit].push(c); }
      DuoArena.SFX.hit();
      lastNote = '🚨 ' + playerLabel(catcherIdx, mode, isHost, numPlayers) + ' bắt quả tang ' + playerLabel(culprit, mode, isHost, numPlayers) + ' quên hô UNO (+2 lá)!';
      DuoArena.toast(lastNote, true);
      render();
      if (isHost) syncNetState();
    }

    function resolveW4(victimIdx, doChallenge) {
      if (!pendingW4 || pendingW4.victim !== victimIdx || winner >= 0) return;
      var w4 = pendingW4;
      pendingW4 = null;
      if (!doChallenge) {
        for (var i = 0; i < 4; i++) { var c = drawOne(); if (c) hands[victimIdx].push(c); }
        DuoArena.SFX.explode();
        finishTurn(2, '+4! ' + playerLabel(victimIdx, mode, isHost, numPlayers) + ' chấp nhận rút 4 lá & mất lượt!');
      } else if (w4.hadMatch) {
        for (var j = 0; j < 4; j++) { var c2 = drawOne(); if (c2) hands[w4.from].push(c2); }
        armedUno[w4.from] = false;
        if (unoVulnerable === w4.from) unoVulnerable = -1;
        DuoArena.SFX.gem();
        finishTurn(1, '🔍 Bắt lỗi THÀNH CÔNG! ' + playerLabel(w4.from, mode, isHost, numPlayers) + ' còn cùng màu nên bị phạt rút 4 lá!');
      } else {
        for (var k = 0; k < 6; k++) { var c3 = drawOne(); if (c3) hands[victimIdx].push(c3); }
        DuoArena.SFX.explode();
        finishTurn(2, '❌ Bắt lỗi SAI! ' + playerLabel(w4.from, mode, isHost, numPlayers) + ' đánh +4 hợp lệ — ' + playerLabel(victimIdx, mode, isHost, numPlayers) + ' rút 6 lá!');
      }
    }

    function applyPlay(pIdx, cardIdx, chosenColor) {
      if (winner >= 0 || pIdx !== turn || pendingW4) return;
      if (drawnPlayableIdx >= 0 && cardIdx !== drawnPlayableIdx) return; // Must play the drawn card or pass
      var hand = hands[pIdx];
      var card = hand && hand[cardIdx];
      if (!card || !canPlay(card)) return;
      if (card.c === 'w' && ['r','b','g','y'].indexOf(chosenColor) === -1) chosenColor = 'r';

      // Clear any previous turn's uncaught UNO once next player acts
      if (unoVulnerable >= 0 && unoVulnerable !== pIdx) unoVulnerable = -1;

      var hadMatchingColorBefore = hand.some(function (c, i) { return i !== cardIdx && c.c === activeCol; });
      hand.splice(cardIdx, 1);
      discard.push(card);
      activeCol = card.c === 'w' ? chosenColor : card.c;
      drawnPlayableIdx = -1;
      DuoArena.SFX.flip();

      if (hand.length === 1) {
        if (armedUno[pIdx]) {
          unoVulnerable = -1;
          DuoArena.SFX.gem();
          lastNote = '🔥 UNO!! ' + playerLabel(pIdx, mode, isHost, numPlayers) + ' đã hô UNO an toàn!';
          DuoArena.toast(lastNote);
        } else {
          unoVulnerable = pIdx;
          // Give AI a fair window to catch forgotten human UNO on its turn
          if (mode === 'ai' && pIdx === 0) {
            schedule(function () {
              if (unoVulnerable === 0 && winner < 0 && Math.random() < 0.72) catchUno(1);
            }, 1900);
          }
        }
      } else {
        armedUno[pIdx] = false;
        if (unoVulnerable === pIdx) unoVulnerable = -1;
      }

      if (hand.length === 0) {
        winner = pIdx;
        DuoArena.SFX.win();
        render();
        if (isHost) syncNetState();
        return;
      }

      if (card.v === '⊘') {
        finishTurn(2, '⊘ Cấm lượt người kế tiếp!');
      } else if (card.v === '⇄') {
        if (numPlayers === 2) {
          finishTurn(2, '⇄ Đổi chiều — Được đánh tiếp!');
        } else {
          dir = -dir;
          finishTurn(1, '⇄ Đổi chiều đánh bài!');
        }
      } else if (card.v === '+2') {
        var nxt2 = nextPlayerIdx(1);
        for (var a = 0; a < 2; a++) { var c2 = drawOne(); if (c2) hands[nxt2].push(c2); }
        DuoArena.SFX.hit();
        finishTurn(2, '+2! ' + playerLabel(nxt2, mode, isHost, numPlayers) + ' rút 2 lá & mất lượt!');
      } else if (card.v === '+4') {
        var nxt4 = nextPlayerIdx(1);
        pendingW4 = { from: pIdx, victim: nxt4, hadMatch: hadMatchingColorBefore, col: activeCol };
        DuoArena.SFX.warning();
        lastNote = '+4! ' + playerLabel(nxt4, mode, isHost, numPlayers) + ' có thể Chấp nhận rút 4 hoặc Bắt lỗi!';
        DuoArena.toast(lastNote);
        render();
        if (isHost) syncNetState();
        if (isAI(nxt4)) {
          schedule(function () {
            if (!pendingW4 || pendingW4.victim !== nxt4) return;
            // AI challenges ~42% of the time
            resolveW4(nxt4, Math.random() < 0.42);
          }, 850);
        }
      } else {
        finishTurn(1, '');
      }
    }

    function applyDraw(pIdx) {
      if (winner >= 0 || pIdx !== turn || pendingW4 || drawnPlayableIdx >= 0) return;
      if (unoVulnerable >= 0 && unoVulnerable !== pIdx) unoVulnerable = -1;
      var c = drawOne();
      if (!c) { finishTurn(1, 'Hết bộ bài rút — Qua lượt.'); return; }
      hands[pIdx].push(c);
      armedUno[pIdx] = false;
      DuoArena.SFX.move();

      // Mattel Rule: if the newly drawn card is playable, player may immediately play it or pass!
      if (canPlay(c)) {
        drawnPlayableIdx = hands[pIdx].length - 1;
        if (isAI(pIdx)) {
          render();
          if (isHost) syncNetState();
          schedule(function () {
            if (winner >= 0 || turn !== pIdx || drawnPlayableIdx < 0) return;
            var bestCol = pickBestColorFor(hands[pIdx]);
            if (hands[pIdx].length === 2 && Math.random() < 0.78) armedUno[pIdx] = true;
            applyPlay(pIdx, drawnPlayableIdx, bestCol);
          }, 560);
        } else {
          lastNote = playerLabel(pIdx, mode, isHost, numPlayers) + ' rút được lá hợp lệ — Có thể đánh ngay hoặc Qua lượt!';
          DuoArena.toast(lastNote);
          render();
          if (isHost) syncNetState();
        }
      } else {
        finishTurn(1, playerLabel(pIdx, mode, isHost, numPlayers) + ' rút 1 lá.');
      }
    }

    function applyPassDrawn(pIdx) {
      if (winner >= 0 || pIdx !== turn || drawnPlayableIdx < 0) return;
      finishTurn(1, playerLabel(pIdx, mode, isHost, numPlayers) + ' giữ lá vừa rút & qua lượt.');
    }

    function pickBestColorFor(hand) {
      var colCounts = { r: 0, b: 0, g: 0, y: 0 };
      (hand || []).forEach(function (c) { if (colCounts[c.c] !== undefined) colCounts[c.c]++; });
      return ['r','b','g','y'].sort(function (a, b) { return colCounts[b] - colCounts[a]; })[0];
    }

    function runAI() {
      if (winner >= 0 || !isAI(turn) || pendingW4) return;
      if (unoVulnerable >= 0 && unoVulnerable !== turn && Math.random() < 0.7) {
        catchUno(turn);
      }
      var hand = hands[turn];
      var hasActiveCol = hand.some(function (c) { return c.c === activeCol; });
      var playable = [];
      for (var i = 0; i < hand.length; i++) {
        if (!canPlay(hand[i])) continue;
        // AI avoids illegally bluffing +4 most of the time (only 12% bluff chance)
        if (hand[i].v === '+4' && hasActiveCol && Math.random() > 0.12) continue;
        playable.push(i);
      }
      if (playable.length === 0) { applyDraw(turn); return; }

      playable.sort(function (ia, ib) {
        var a = hand[ia], b = hand[ib];
        var sa = a.c === 'w' ? 1 : ((a.v === '+2' || a.v === '⊘' || a.v === '⇄') ? 3 : 2);
        var sb = b.c === 'w' ? 1 : ((b.v === '+2' || b.v === '⊘' || b.v === '⇄') ? 3 : 2);
        return sb - sa;
      });
      if (hand.length === 2 && Math.random() < 0.74) armedUno[turn] = true; // 26% chance AI forgets UNO so player can catch!
      applyPlay(turn, playable[0], pickBestColorFor(hand));
    }

    function render() {
      rematchBtn.classList.toggle('hidden', winner < 0);
      dirEl.textContent = dir === 1 ? 'Chiều: ↻' : 'Chiều: ↺';
      container.querySelectorAll('[data-unp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.unp) === numPlayers);
      });

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + playerLabel(winner, mode, isHost, numPlayers) + ' hết bài & chiến thắng!';
        statusEl.className = 'status-banner win';
      } else if (pendingW4) {
        statusEl.textContent = '⚠️ ' + playerLabel(pendingW4.victim, mode, isHost, numPlayers) + ' đối mặt Wild +4!';
        statusEl.className = 'status-banner p2';
      } else {
        statusEl.textContent = 'Lượt: ' + playerLabel(turn, mode, isHost, numPlayers) + (drawnPlayableIdx >= 0 ? ' (Lá vừa rút đánh được!)' : '');
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      var top = topCard();
      if (top) {
        topEl.style.background = COL_MAP[top.c] || '#334155';
        topEl.innerHTML = '<span>' + top.v + '</span>';
      }
      var colObj = UCOLS.find(function (x) { return x.id === activeCol; }) || UCOLS[0];
      colChipEl.textContent = 'Màu hiện tại: ' + colObj.name;
      colChipEl.style.borderColor = colObj.hex;
      colChipEl.style.color = '#fff';
      colChipEl.style.background = colObj.hex + '33';
      deckCntEl.textContent = 'Rút (' + (deck.length || 0) + ')';

      var vIdx = viewerIdx();
      var opHtml = '';
      for (var p = 0; p < numPlayers; p++) {
        if (p === vIdx) continue;
        var cnt = hands[p] ? hands[p].length : 0;
        var vulnTag = unoVulnerable === p ? ' · ⚠️ QUÊN UNO!' : (cnt === 1 ? ' · UNO!' : '');
        opHtml += '<div class="uno-opp' + (p === turn && winner < 0 ? ' active' : '') + '">' +
          '<span class="ludo-pdot" style="background:' + P_META[p].col + '"></span>' +
          '<strong>' + playerLabel(p, mode, isHost, numPlayers) + '</strong>' +
          '<span class="uno-opp-cnt' + (cnt === 1 ? ' uno-alert' : '') + '">' + cnt + ' lá' + vulnTag + '</span>' +
        '</div>';
      }
      oppsEl.innerHTML = opHtml;

      var ok = canLocalPlay();
      drawBtn.disabled = !ok || drawnPlayableIdx >= 0;
      wildBox.classList.toggle('hidden', pendingWildIdx < 0);

      var showW4 = canLocalRespondW4();
      w4Box.classList.toggle('hidden', !showW4);
      if (showW4) {
        w4Msg.textContent = playerLabel(pendingW4.from, mode, isHost, numPlayers) + ' đánh Wild +4 (đổi sang ' + colObj.name + '). Bạn muốn Chấp nhận hay Bắt lỗi?';
      }

      passDrawnBtn.classList.toggle('hidden', !(ok && drawnPlayableIdx >= 0));
      var myHand = hands[vIdx] || [];
      var canSelfUno = winner < 0 && ((ok && myHand.length === 2 && !armedUno[vIdx]) || unoVulnerable === vIdx);
      callUnoBtn.classList.toggle('hidden', !canSelfUno);
      var canCatch = winner < 0 && unoVulnerable >= 0 && unoVulnerable !== vIdx;
      catchUnoBtn.classList.toggle('hidden', !canCatch);

      handTitle.textContent = 'Bài của ' + playerLabel(vIdx, mode, isHost, numPlayers) + ' (' + myHand.length + ' lá)' + (armedUno[vIdx] && myHand.length <= 2 ? ' · 🔥 Đã hô UNO' : '');
      if (handHint) {
        handHint.textContent = drawnPlayableIdx >= 0 ? 'Đánh lá vừa rút đang sáng hoặc bấm Qua lượt' : (myHand.length === 2 && ok ? 'Nhớ bấm 🔥 HÔ UNO trước khi đánh xuống 1 lá!' : 'Chạm lá phát sáng để đánh');
      }
      handEl.innerHTML = myHand.map(function (c, idx) {
        var playable = ok && canPlay(c) && (drawnPlayableIdx < 0 || idx === drawnPlayableIdx);
        return '<button type="button" class="uno-card' + (playable ? ' playable' : '') + '" data-unci="' + idx + '" style="background:' + (COL_MAP[c.c] || '#334155') + '"' + (playable ? '' : ' disabled') + '>' +
          '<span>' + c.v + '</span>' +
        '</button>';
      }).join('');
    }

    handEl.addEventListener('click', function (e) {
      if (!canLocalPlay()) return;
      var btn = e.target.closest('[data-unci]');
      if (!btn || btn.disabled) return;
      var ci = Number(btn.dataset.unci);
      var card = hands[viewerIdx()][ci];
      if (!card || !canPlay(card)) return;
      if (card.c === 'w') {
        pendingWildIdx = ci;
        DuoArena.SFX.click();
        render();
      } else if (mode === 'online' && !isHost) {
        netLock = true; render();
        schedule(function () { if (netLock) { netLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'un_play', ci: ci, col: card.c });
      } else {
        applyPlay(turn, ci, card.c);
      }
    });

    wildBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-uwc]');
      if (!b || pendingWildIdx < 0) return;
      var chosen = b.dataset.uwc;
      var ci = pendingWildIdx;
      pendingWildIdx = -1;
      if (mode === 'online' && !isHost) {
        netLock = true; render();
        schedule(function () { if (netLock) { netLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'un_play', ci: ci, col: chosen });
      } else {
        applyPlay(turn, ci, chosen);
      }
    });

    drawBtn.onclick = function () {
      drawBtn.blur();
      if (!canLocalPlay() || drawnPlayableIdx >= 0) return;
      if (mode === 'online' && !isHost) {
        netLock = true; render();
        schedule(function () { if (netLock) { netLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'un_draw' });
      } else applyDraw(turn);
    };

    passDrawnBtn.onclick = function () {
      passDrawnBtn.blur();
      if (!canLocalPlay() || drawnPlayableIdx < 0) return;
      if (mode === 'online' && !isHost) {
        netLock = true; render();
        schedule(function () { if (netLock) { netLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'un_pass_drawn' });
      } else applyPassDrawn(turn);
    };

    callUnoBtn.onclick = function () {
      callUnoBtn.blur();
      var v = viewerIdx();
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'un_call_uno' });
      else callUno(v);
    };

    catchUnoBtn.onclick = function () {
      catchUnoBtn.blur();
      var v = viewerIdx();
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'un_catch_uno' });
      else catchUno(v);
    };

    container.querySelector('#un-w4-accept').onclick = function () {
      if (!canLocalRespondW4()) return;
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'un_w4_resp', ch: 0 });
      else resolveW4(pendingW4.victim, false);
    };
    container.querySelector('#un-w4-challenge').onclick = function () {
      if (!canLocalRespondW4()) return;
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'un_w4_resp', ch: 1 });
      else resolveW4(pendingW4.victim, true);
    };

    function restart(broadcast) {
      clearTimers();
      pendingWildIdx = -1; winner = -1; dir = 1; turn = 0;
      drawnPlayableIdx = -1; pendingW4 = null; armedUno = [false, false, false, false]; unoVulnerable = -1;
      if (mode === 'online' && !isHost) {
        if (broadcast) { DuoArena.Net.send({ type: 'un_req_restart' }); DuoArena.toast('Đã gửi yêu cầu chia bài mới tới chủ phòng.'); }
        return;
      }
      deck = buildDeck();
      hands = [];
      for (var p = 0; p < numPlayers; p++) {
        var h = [];
        for (var k = 0; k < 7; k++) h.push(drawOne());
        hands.push(h);
      }
      var first = drawOne();
      var guard = 0;
      while (first && (first.c === 'w' || !/^[0-9]$/.test(first.v)) && guard < 120) {
        deck.unshift(first); first = drawOne(); guard++;
      }
      discard = [first];
      activeCol = first.c;
      render();
      if (isHost) syncNetState();
    }

    container.querySelectorAll('[data-unp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.unp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(async function (msg) {
        if (!msg || disposed) return;
        const srcSeat=msg._fromSeat;
        if(isHost ? !Number.isInteger(srcSeat)||srcSeat<1||srcSeat>=numPlayers : srcSeat!==0) return;
        if (isHost && msg.type === 'un_sync_req') {
          try {
            const key=await crypto.subtle.importKey('jwk',msg.pub,cipher,false,['encrypt']);
            if(disposed) return;
            keys.set(srcSeat,key);
            syncNetState();
          } catch { keyError(); }
        }
        else if (isHost && msg.type === 'un_play') applyPlay(srcSeat, Number(msg.ci), msg.col);
        else if (isHost && msg.type === 'un_draw') applyDraw(srcSeat);
        else if (isHost && msg.type === 'un_pass_drawn') applyPassDrawn(srcSeat);
        else if (isHost && msg.type === 'un_call_uno') callUno(srcSeat);
        else if (isHost && msg.type === 'un_catch_uno') catchUno(srcSeat);
        else if (isHost && msg.type === 'un_w4_resp') resolveW4(srcSeat, !!msg.ch);
        else if (isHost && msg.type === 'un_req_restart') restart(true);
        else if (!isHost && msg.type === 'un_st') {
          if(msg.to!==myIdx || !privateKey || !(msg.rev>revision) || msg.sealed?.length!==256 ||
              msg.counts?.length!==numPlayers || !msg.counts.every(n=>Number.isInteger(n)&&n>=0&&n<=108)) return;
          let bytes;
          try { bytes=await crypto.subtle.decrypt(cipher,privateKey,new Uint8Array(msg.sealed)); }
          catch { return; }
          if(disposed || msg.rev<=revision || bytes.byteLength!==msg.counts[myIdx]) return;
          revision=msg.rev;
          netLock=false;
          hands=msg.counts.map(n=>Array(n));
          hands[myIdx]=Array.from(new Uint8Array(bytes),v=>({c:colors[v>>4],v:values[v&15]}));
          discard = msg.top ? [msg.top] : [];
          deck = new Array(msg.deckLen || 0);
          activeCol = msg.activeCol || 'r';
          turn = msg.turn || 0; dir = msg.dir || 1;
          drawnPlayableIdx = typeof msg.drawnIdx === 'number' ? msg.drawnIdx : -1;
          pendingW4 = msg.w4 || null;
          if (Array.isArray(msg.armed)) armedUno = msg.armed;
          unoVulnerable = typeof msg.vuln === 'number' ? msg.vuln : -1;
          if (msg.winner >= 0 && winner < 0) DuoArena.SFX.win();
          winner = msg.winner;
          pendingWildIdx = -1;
          if (msg.note) DuoArena.toast(msg.note);
          render();
        }
      });
    }

    if (mode === 'online' && !isHost) {
      statusEl.textContent = 'Đang nhận bài từ chủ phòng...';
      requestHand();
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { disposed=true;keys.clear();clearTimers(); }
    };
  };

  /* =========================================================================
     3. PHẢN ỨNG DÂY CHUYỀN / CHAIN REACTION (2–4 NGƯỜI · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createChainGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var ROWS = 7, COLS = 7;
    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var owners = new Array(ROWS * COLS).fill(-1);
    var counts = new Array(ROWS * COLS).fill(0);
    var alive = [], movedOnce = [];
    var turn = 0, winner = -1, exploding = false;
    var pendingNet = [];
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function neighbors(idx) {
      var r = Math.floor(idx / COLS), c = idx % COLS, out = [];
      if (r > 0) out.push((r - 1) * COLS + c);
      if (r < ROWS - 1) out.push((r + 1) * COLS + c);
      if (c > 0) out.push(r * COLS + c - 1);
      if (c < COLS - 1) out.push(r * COLS + c + 1);
      return out;
    }
    function capOf(idx) { return neighbors(idx).length; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ch-status">Lượt Cam</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-chp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-chp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-chp="4">4P</button>'
              : '') +
            '<span class="pill-stat" id="ch-counts"></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ch-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="chain-wrap"><div class="chain-board" id="ch-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#ch-status');
    var countsEl = container.querySelector('#ch-counts');
    var boardEl = container.querySelector('#ch-board');
    var rematchBtn = container.querySelector('#ch-rematch');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < ROWS * COLS; i++) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'chain-cell'; btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);

    function isAI(p) { return mode === 'ai' && p > 0; }
    function canClick() {
      if (winner >= 0 || exploding) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function countPlayerOrbs(p) {
      var sum = 0;
      for (var i = 0; i < owners.length; i++) if (owners[i] === p) sum += counts[i];
      return sum;
    }

    function pickAIMove(p) {
      var legal = [];
      for (var i = 0; i < owners.length; i++) {
        if (owners[i] === -1 || owners[i] === p) legal.push(i);
      }
      if (legal.length === 0) return -1;
      var bestIdx = legal[0], bestSc = -999;
      legal.forEach(function (idx) {
        var cap = capOf(idx), c = counts[idx];
        var sc = Math.random() * 4;
        if (cap === 2) sc += 14; // corners are super strong
        else if (cap === 3) sc += 7;
        var nbs = neighbors(idx);
        var enemyCrit = 0, enemyNear = 0;
        nbs.forEach(function (ni) {
          if (owners[ni] !== -1 && owners[ni] !== p) {
            enemyNear++;
            if (counts[ni] === capOf(ni) - 1) enemyCrit++;
          }
        });
        if (c === cap - 1) {
          // Triggering explosion!
          sc += enemyNear * 24 + enemyCrit * 30;
        } else {
          if (enemyCrit > 0) sc -= 18;
          else if (c === cap - 2) sc += 8;
        }
        if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
      });
      return bestIdx;
    }

    function finalizeTurn() {
      exploding = false;
      // Update eliminated players (only after they have made at least 1 move)
      var aliveList = [];
      for (var p = 0; p < numPlayers; p++) {
        if (movedOnce[p] && countPlayerOrbs(p) === 0) alive[p] = false;
        if (alive[p]) aliveList.push(p);
      }
      if (aliveList.length === 1 && movedOnce.filter(Boolean).length >= 2) {
        winner = aliveList[0];
        DuoArena.SFX.win();
        render();
        return;
      }
      // Advance to next alive player
      for (var step = 1; step <= numPlayers; step++) {
        var nxt = (turn + step) % numPlayers;
        if (alive[nxt]) { turn = nxt; break; }
      }
      render();
      if (pendingNet.length > 0) {
        var qi = pendingNet.shift();
        schedule(function () { placeOrb(qi, true); }, 60);
        return;
      }
      if (winner < 0 && isAI(turn)) {
        schedule(function () {
          var mv = pickAIMove(turn);
          if (mv >= 0) placeOrb(mv, true);
        }, 380);
      }
    }

    function runExplosions(p, wave) {
      var burstList = [];
      for (var i = 0; i < owners.length; i++) {
        if (counts[i] >= capOf(i)) burstList.push(i);
      }
      if (burstList.length === 0 || wave > 40) {
        finalizeTurn();
        return;
      }
      burstList.forEach(function (idx) {
        var nbs = neighbors(idx);
        counts[idx] -= nbs.length;
        if (counts[idx] <= 0) { counts[idx] = 0; owners[idx] = -1; }
        nbs.forEach(function (ni) {
          owners[ni] = p;
          counts[ni]++;
        });
      });
      DuoArena.SFX.spinTick(Math.min(1, wave * 0.14));
      render(burstList);

      // Early win check mid-chain to prevent infinite loop when 1 player owns whole board!
      var distinct = {};
      for (var k = 0; k < owners.length; k++) if (owners[k] >= 0) distinct[owners[k]] = true;
      if (Object.keys(distinct).length === 1 && movedOnce.every(Boolean)) {
        winner = p;
        exploding = false;
        DuoArena.SFX.win();
        render();
        return;
      }
      schedule(function () { runExplosions(p, wave + 1); }, 155);
    }

    function placeOrb(idx, fromNet) {
      if (winner >= 0) return;
      if (fromNet && exploding) { pendingNet.push(idx); return; }
      if (exploding) return;
      if (!fromNet && !canClick()) return;
      if (owners[idx] !== -1 && owners[idx] !== turn) return;

      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ch_mv', idx: idx });

      owners[idx] = turn;
      counts[idx]++;
      movedOnce[turn] = true;
      DuoArena.SFX.move();

      if (counts[idx] >= capOf(idx)) {
        exploding = true;
        render([idx]);
        schedule(function () { runExplosions(turn, 1); }, 130);
      } else {
        finalizeTurn();
      }
    }

    function orbsMarkup(cnt, col, critical) {
      var out = '<span class="chain-orbs c-' + Math.min(4, cnt) + (critical ? ' crit' : '') + '">';
      for (var k = 0; k < Math.min(cnt, 4); k++) {
        out += '<i style="background:' + col + ';box-shadow:0 0 10px ' + col + '"></i>';
      }
      out += '</span>';
      return out;
    }

    function render(flashList) {
      rematchBtn.classList.toggle('hidden', winner < 0);
      container.querySelectorAll('[data-chp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.chp) === numPlayers);
      });

      var summary = [];
      for (var p = 0; p < numPlayers; p++) {
        summary.push('<span style="color:' + P_META[p].col + '">' + P_META[p].name + ':' + countPlayerOrbs(p) + '</span>');
      }
      countsEl.innerHTML = summary.join(' · ');

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + playerLabel(winner, mode, isHost, numPlayers) + ' làm chủ phản ứng dây chuyền!';
        statusEl.className = 'status-banner win';
        statusEl.style.borderColor = ''; statusEl.style.background = '';
      } else {
        statusEl.textContent = 'Lượt: ' + playerLabel(turn, mode, isHost, numPlayers);
        statusEl.className = 'status-banner';
        statusEl.style.borderColor = P_META[turn].col;
        statusEl.style.background = P_META[turn].bg;
      }

      var flashSet = {};
      (flashList || []).forEach(function (i) { flashSet[i] = true; });
      var ok = canClick();

      for (var i = 0; i < cells.length; i++) {
        var o = owners[i], c = counts[i], cell = cells[i];
        var allowed = ok && (o === -1 || o === turn);
        cell.className = 'chain-cell' + (flashSet[i] ? ' burst' : '');
        cell.style.borderColor = o >= 0 ? (P_META[o].col + '88') : (allowed ? (P_META[turn].col + '44') : '');
        cell.disabled = !allowed;
        var crit = c === capOf(i) - 1;
        var sig = o + ':' + c + ':' + (crit ? 1 : 0);
        if (cell.dataset.sig !== sig) {
          cell.innerHTML = c > 0 ? orbsMarkup(c, P_META[o].col, crit) : '';
          cell.dataset.sig = sig;
        }
      }
    }

    boardEl.addEventListener('click', function (e) {
      var b = e.target.closest('.chain-cell');
      if (!b || b.disabled) return;
      placeOrb(Number(b.dataset.idx), false);
    });

    function restart(broadcast) {
      clearTimers();
      pendingNet = [];
      owners.fill(-1); counts.fill(0);
      alive = []; movedOnce = [];
      for (var p = 0; p < numPlayers; p++) { alive.push(true); movedOnce.push(false); }
      turn = 0; winner = -1; exploding = false;
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'ch_restart' });
    }

    container.querySelectorAll('[data-chp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.chp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ch_mv' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) placeOrb(msg.idx, true);
        else if (msg.type === 'ch_restart') restart(false);
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };

  /* =========================================================================
     4. XÍ NGẦU THAM LAM / GREEDY DICE 100 (2–4 NGƯỜI · ĐÔI X2 · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createGreedyGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var TARGET = 100;
    var FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var scores = [0, 0, 0, 0];
    var turn = 0, pot = 0, d1 = 0, d2 = 0, winner = -1, rolling = false, waitingNextTurn = false;
    var pendingNet = [];
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="gr-status">Chạm 100 điểm để vô địch!</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-grp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-grp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-grp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm btn-go hidden" id="gr-rematch">Đấu trận mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="greedy-wrap">' +
          '<div class="greedy-players" id="gr-players"></div>' +
          '<div class="greedy-stage">' +
            '<div class="greedy-dice-row">' +
              '<div class="greedy-die" id="gr-d1">🎲</div>' +
              '<div class="greedy-die" id="gr-d2">🎲</div>' +
            '</div>' +
            '<div class="greedy-pot">Điểm tạm lượt này: <strong id="gr-pot">0</strong></div>' +
            '<div class="greedy-msg" id="gr-msg">Ra số 1 mất sạch điểm lượt · Ra ĐÔI giống nhau nhân x2!</div>' +
            '<div class="greedy-actions">' +
              '<button type="button" class="btn-primary" id="gr-roll">🎲 Tung Xúc Xắc</button>' +
              '<button type="button" class="btn-accent" id="gr-hold" disabled>🏦 Chốt Điểm (+0)</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#gr-status');
    var playersEl = container.querySelector('#gr-players');
    var d1El = container.querySelector('#gr-d1');
    var d2El = container.querySelector('#gr-d2');
    var potEl = container.querySelector('#gr-pot');
    var msgEl = container.querySelector('#gr-msg');
    var rollBtn = container.querySelector('#gr-roll');
    var holdBtn = container.querySelector('#gr-hold');
    var rematchBtn = container.querySelector('#gr-rematch');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function canAct() {
      if (winner >= 0 || rolling || waitingNextTurn) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function flushPendingNet() {
      if (winner >= 0 || rolling || waitingNextTurn || pendingNet.length === 0) return;
      var nxt = pendingNet.shift();
      if (nxt.type === 'gr_hold') {
        schedule(function () { doHold(true); }, 40);
      } else if (nxt.type === 'gr_roll') {
        schedule(function () { doRoll(nxt.a, nxt.b, true); }, 40);
      }
    }

    function nextTurn() {
      waitingNextTurn = false;
      pot = 0;
      turn = (turn + 1) % numPlayers;
      render();
      if (winner < 0 && pendingNet.length > 0) flushPendingNet();
      else if (winner < 0 && isAI(turn)) schedule(runAI, 640);
    }

    function runAI() {
      if (winner >= 0 || rolling || waitingNextTurn || !isAI(turn)) return;
      var goal = [18, 22, 27][turn - 1] || 22;
      if (scores[turn] + pot >= TARGET || pot >= goal) {
        doHold(true);
      } else {
        doRoll(null, null, true);
      }
    }

    function doRoll(f1, f2, fromNet) {
      if (winner >= 0) return;
      if (fromNet && (rolling || waitingNextTurn)) {
        pendingNet.push({ type: 'gr_roll', a: f1, b: f2 });
        return;
      }
      if (rolling || waitingNextTurn) return;
      if (!fromNet && !canAct()) return;

      var r1 = typeof f1 === 'number' ? f1 : (1 + Math.floor(Math.random() * 6));
      var r2 = typeof f2 === 'number' ? f2 : (1 + Math.floor(Math.random() * 6));
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'gr_roll', a: r1, b: r2 });

      rolling = true;
      rollBtn.disabled = true; holdBtn.disabled = true;
      var ticks = 0;

      function spin() {
        ticks++;
        d1El.textContent = FACES[Math.floor(Math.random() * 6)];
        d2El.textContent = FACES[Math.floor(Math.random() * 6)];
        d1El.style.transform = 'rotate(' + (ticks % 2 ? 12 : -12) + 'deg)';
        d2El.style.transform = 'rotate(' + (ticks % 2 ? -12 : 12) + 'deg)';
        DuoArena.SFX.click();
        if (ticks < 6) {
          schedule(spin, 55 + ticks * 12);
        } else {
          rolling = false;
          d1 = r1; d2 = r2;
          d1El.textContent = FACES[d1 - 1]; d2El.textContent = FACES[d2 - 1];
          d1El.style.transform = ''; d2El.style.transform = '';

          if (d1 === 1 && d2 === 1) {
            pot = 0; scores[turn] = Math.max(0, scores[turn] - 15);
            waitingNextTurn = true;
            DuoArena.SFX.explode();
            msgEl.textContent = '💀 Đôi số 1! Mất lượt & trừ 15 điểm kho!';
            render();
            schedule(nextTurn, 950);
          } else if (d1 === 1 || d2 === 1) {
            pot = 0;
            waitingNextTurn = true;
            DuoArena.SFX.die();
            msgEl.textContent = '💥 Dính số 1! Mất trắng điểm lượt này!';
            render();
            schedule(nextTurn, 850);
          } else {
            var gain = d1 + d2;
            if (d1 === d2) {
              gain *= 2;
              DuoArena.SFX.gem();
              msgEl.textContent = '🔥 ĐÔI ' + d1 + ' — THƯỞNG x2 (+' + gain + ' điểm)!';
            } else {
              DuoArena.SFX.move();
              msgEl.textContent = 'Cộng +' + gain + ' điểm! Tung tiếp hay Chốt điểm?';
            }
            pot += gain;
            render();
            if (pendingNet.length > 0) flushPendingNet();
            else if (isAI(turn)) schedule(runAI, 720);
          }
        }
      }
      spin();
    }

    function doHold(fromNet) {
      if (winner >= 0) return;
      if (fromNet && (rolling || waitingNextTurn)) {
        pendingNet.push({ type: 'gr_hold' });
        return;
      }
      if (rolling || waitingNextTurn || pot <= 0) return;
      if (!fromNet && !canAct()) return;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'gr_hold' });

      scores[turn] += pot;
      var gained = pot;
      pot = 0;
      if (scores[turn] >= TARGET) {
        winner = turn;
        DuoArena.SFX.win();
        msgEl.textContent = '🏆 ' + playerLabel(turn, mode, isHost, numPlayers) + ' cán mốc ' + scores[turn] + ' điểm & VÔ ĐỊCH!';
        render();
      } else {
        DuoArena.SFX.gem();
        msgEl.textContent = '🏦 ' + playerLabel(turn, mode, isHost, numPlayers) + ' chốt an toàn +' + gained + ' điểm!';
        nextTurn();
      }
    }

    function render() {
      potEl.textContent = String(pot);
      rematchBtn.classList.toggle('hidden', winner < 0);
      container.querySelectorAll('[data-grp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.grp) === numPlayers);
      });

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + playerLabel(winner, mode, isHost, numPlayers) + ' chiến thắng!';
        statusEl.className = 'status-banner win';
        statusEl.style.borderColor = ''; statusEl.style.background = '';
      } else {
        statusEl.textContent = 'Lượt: ' + playerLabel(turn, mode, isHost, numPlayers);
        statusEl.className = 'status-banner';
        statusEl.style.borderColor = P_META[turn].col;
        statusEl.style.background = P_META[turn].bg;
      }

      var ok = canAct();
      rollBtn.disabled = !ok;
      holdBtn.disabled = !ok || pot <= 0;
      holdBtn.textContent = '🏦 Chốt Điểm (+' + pot + ')';

      var html = '';
      for (var p = 0; p < numPlayers; p++) {
        var pct = Math.min(100, Math.round((scores[p] / TARGET) * 100));
        html += '<div class="greedy-pcard' + (p === turn && winner < 0 ? ' active' : '') + (p === winner ? ' won' : '') + '" style="--pcol:' + P_META[p].col + '">' +
          '<div class="greedy-phead"><span>' + playerLabel(p, mode, isHost, numPlayers) + '</span><strong>' + scores[p] + '/' + TARGET + '</strong></div>' +
          '<div class="greedy-pbar"><div style="width:' + pct + '%;background:' + P_META[p].col + '"></div></div>' +
        '</div>';
      }
      playersEl.innerHTML = html;
    }

    rollBtn.onclick = function () { rollBtn.blur(); doRoll(null, null, false); };
    holdBtn.onclick = function () { holdBtn.blur(); doHold(false); };

    function restart(broadcast) {
      clearTimers();
      pendingNet = []; waitingNextTurn = false;
      scores = [0, 0, 0, 0]; turn = 0; pot = 0; d1 = 0; d2 = 0; winner = -1; rolling = false;
      d1El.textContent = '🎲'; d2El.textContent = '🎲';
      msgEl.textContent = 'Ra số 1 mất sạch điểm lượt · Ra ĐÔI giống nhau nhân x2!';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'gr_restart' });
    }

    container.querySelectorAll('[data-grp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.grp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'gr_roll' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) doRoll(msg.a, msg.b, true);
        else if (msg.type === 'gr_hold' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) doHold(true);
        else if (msg.type === 'gr_restart') restart(false);
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };

  /* =========================================================================
     5. CHUYỀN BOM HẸN GIỜ / HOT BOMB PARTY (2–4 NGƯỜI · AI · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createHotBombGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var hearts = [3, 3, 3, 3];
    var holder = 0, winner = -1, running = false, exploded = false;
    var fuseLeft = 0, tickAcc = 0, aiAcc = 0, aiTargetDelay = 1.4, netAcc = 0, guestHot = false;
    var curTask = null; // { prompt, opts, ans }
    var destroyed = false, rafId = 0, lastT = 0, pauseTimer = null;

    function genTask() {
      var kind = Math.floor(Math.random() * 3);
      if (kind === 0) {
        var a = 4 + Math.floor(Math.random() * 24), b = 3 + Math.floor(Math.random() * 19);
        var add = Math.random() < 0.6;
        var ans = add ? a + b : Math.abs(a - b);
        var hi = Math.max(a, b), lo = Math.min(a, b);
        var opts = [ans];
        while (opts.length < 4) {
          var cand = ans + [-5,-3,-2,-1,1,2,3,5][Math.floor(Math.random() * 8)];
          if (cand >= 0 && opts.indexOf(cand) === -1) opts.push(cand);
        }
        opts.sort(function () { return Math.random() - 0.5; });
        return { prompt: add ? (a + ' + ' + b + ' = ?') : (hi + ' − ' + lo + ' = ?'), opts: opts.map(String), ans: String(ans) };
      }
      if (kind === 1) {
        var nums = [];
        while (nums.length < 4) {
          var n = 10 + Math.floor(Math.random() * 89);
          if (nums.indexOf(n) === -1) nums.push(n);
        }
        var askMax = Math.random() < 0.5;
        var ansN = askMax ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        return { prompt: askMax ? 'Chọn SỐ LỚN NHẤT!' : 'Chọn SỐ NHỎ NHẤT!', opts: nums.map(String), ans: String(ansN) };
      }
      var evenAsk = Math.random() < 0.5;
      var target = (2 + Math.floor(Math.random() * 44)) * 2 + (evenAsk ? 0 : 1);
      var arr = [target];
      while (arr.length < 4) {
        var w = (2 + Math.floor(Math.random() * 44)) * 2 + (evenAsk ? 1 : 0);
        if (arr.indexOf(w) === -1) arr.push(w);
      }
      arr.sort(function () { return Math.random() - 0.5; });
      return { prompt: evenAsk ? 'Chọn SỐ CHẴN!' : 'Chọn SỐ LẺ!', opts: arr.map(String), ans: String(target) };
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="hb-status">Chuyền Bom Hẹn Giờ!</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-hbp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-hbp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-hbp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm btn-go" id="hb-start">Bắt đầu ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="hb-wrap">' +
          '<div class="hb-players" id="hb-players"></div>' +
          '<div class="hb-core" id="hb-core">' +
            '<div class="hb-bomb" id="hb-bomb">💣</div>' +
            '<div class="hb-holder" id="hb-holder">Nhấn Bắt đầu để kích hoạt bom!</div>' +
            '<div class="hb-task" id="hb-task">—</div>' +
            '<div class="hb-opts" id="hb-opts"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#hb-status');
    var playersEl = container.querySelector('#hb-players');
    var bombEl = container.querySelector('#hb-bomb');
    var holderEl = container.querySelector('#hb-holder');
    var taskEl = container.querySelector('#hb-task');
    var optsEl = container.querySelector('#hb-opts');
    var startBtn = container.querySelector('#hb-start');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function alivePlayers() {
      var arr = [];
      for (var p = 0; p < numPlayers; p++) if (hearts[p] > 0) arr.push(p);
      return arr;
    }
    function nextAlive(from) {
      for (var s = 1; s <= numPlayers; s++) {
        var idx = (from + s) % numPlayers;
        if (hearts[idx] > 0) return idx;
      }
      return from;
    }
    function canAnswer() {
      if (!running || winner >= 0) return false;
      if (mode === 'online') return holder === myIdx;
      return !isAI(holder);
    }

    function sendNet() {
      if (!isHost) return;
      DuoArena.Net.send({
        type: 'hb_st', hearts: hearts, holder: holder, winner: winner,
        running: running ? 1 : 0, exploded: exploded ? 1 : 0, task: curTask, hot: fuseLeft < 3.5 ? 1 : 0, force: (exploded || winner >= 0) ? 1 : 0
      });
    }

    function startFuse(fromNet) {
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
      var al = alivePlayers();
      if (al.length <= 1) {
        winner = al.length === 1 ? al[0] : 0;
        running = false;
        DuoArena.SFX.win();
        render(false);
        if (isHost) sendNet();
        return;
      }
      if (hearts[holder] <= 0) holder = al[0];
      fuseLeft = 8.5 + Math.random() * 8.5;
      tickAcc = 0; aiAcc = 0; aiTargetDelay = 1.1 + Math.random() * 0.9; running = true; exploded = false;
      curTask = genTask();
      startBtn.classList.add('hidden');
      render(false);
      if (!fromNet && isHost) sendNet();
    }

    function passBomb(fromNet) {
      holder = nextAlive(holder);
      curTask = genTask();
      aiAcc = 0; aiTargetDelay = 1.05 + Math.random() * 0.95;
      DuoArena.SFX.gem();
      render(fuseLeft < 3.5);
      if (!fromNet && isHost) sendNet();
    }

    function handlePick(val, fromNet) {
      if (!running || !curTask) return;
      if (!fromNet && isGuest) {
        if (holder !== myIdx) return;
        DuoArena.Net.send({ type: 'hb_ans', val: val });
        return;
      }
      if (val === curTask.ans) {
        passBomb(false);
      } else {
        DuoArena.SFX.die();
        fuseLeft = Math.max(0.2, fuseLeft - 1.2);
        DuoArena.toast('Sai rồi! Dây cháy nhanh hơn (-1.2s)!', true);
        if (isHost && fromNet) DuoArena.Net.send({ type: 'hb_wrong' });
      }
    }

    function render(isHot) {
      container.querySelectorAll('[data-hbp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.hbp) === numPlayers);
      });
      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + playerLabel(winner, mode, isHost, numPlayers) + ' sống sót cuối cùng!';
        statusEl.className = 'status-banner win';
        statusEl.style.borderColor = ''; statusEl.style.background = '';
        startBtn.textContent = 'Chơi lại ▶';
        startBtn.classList.toggle('hidden', isGuest);
      } else if (exploded) {
        statusEl.textContent = '💥 BÙM!! ' + playerLabel(holder, mode, isHost, numPlayers) + ' mất 1 tim!';
        statusEl.className = 'status-banner';
        statusEl.style.borderColor = '#f43f5e'; statusEl.style.background = 'rgba(244,63,94,0.22)';
      } else if (running) {
        statusEl.textContent = '💣 Bom đang ở tay: ' + playerLabel(holder, mode, isHost, numPlayers);
        statusEl.className = 'status-banner';
        statusEl.style.borderColor = P_META[holder].col;
        statusEl.style.background = P_META[holder].bg;
      } else {
        statusEl.textContent = 'Sẵn sàng kích hoạt bom hẹn giờ!';
        statusEl.className = 'status-banner p1';
        statusEl.style.borderColor = ''; statusEl.style.background = '';
      }

      bombEl.className = 'hb-bomb' + (running ? (isHot ? ' hot' : ' ticking') : '');
      bombEl.textContent = exploded ? '💥' : (running ? '💣' : (winner >= 0 ? '🏆' : '💣'));
      holderEl.textContent = winner >= 0
        ? (playerLabel(winner, mode, isHost, numPlayers) + ' VÔ ĐỊCH!')
        : (running ? ('Đang giữ bom: ' + playerLabel(holder, mode, isHost, numPlayers)) : (isGuest ? 'Đang chờ chủ phòng bấm Bắt đầu...' : 'Nhấn Bắt đầu để kích hoạt bom!'));
      holderEl.style.color = winner >= 0 ? '#b45309' : (running ? P_META[holder].col : '#475569');

      taskEl.textContent = running && curTask ? curTask.prompt : '—';
      var ok = canAnswer();
      optsEl.innerHTML = (running && curTask)
        ? curTask.opts.map(function (o) {
            return '<button type="button" class="quiz-opt-btn" data-hbo="' + o + '"' + (ok ? '' : ' disabled') + '>' + o + '</button>';
          }).join('')
        : '';

      var html = '';
      for (var p = 0; p < numPlayers; p++) {
        var dead = hearts[p] <= 0;
        var hStr = dead ? '💀 Bị loại' : ('❤️'.repeat(hearts[p]) + '🖤'.repeat(3 - hearts[p]));
        html += '<div class="hb-pcard' + (p === holder && running ? ' holding' : '') + (dead ? ' dead' : '') + '" style="--pcol:' + P_META[p].col + '">' +
          '<strong>' + playerLabel(p, mode, isHost, numPlayers) + '</strong>' +
          '<span>' + hStr + '</span>' +
        '</div>';
      }
      playersEl.innerHTML = html;
    }

    optsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hbo]');
      if (!b || b.disabled) return;
      handlePick(b.dataset.hbo, false);
    });

    function restart(broadcast) {
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
      hearts = [3, 3, 3, 3]; holder = 0; winner = -1; running = false; exploded = false; curTask = null;
      startBtn.textContent = 'Bắt đầu ▶';
      startBtn.classList.toggle('hidden', isGuest);
      render(false);
      if (broadcast && isHost) sendNet();
    }

    startBtn.onclick = function () {
      startBtn.blur();
      if (winner >= 0) { hearts = [3, 3, 3, 3]; holder = 0; winner = -1; }
      DuoArena.SFX.click();
      startFuse(false);
    };

    container.querySelectorAll('[data-hbp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.hbp); DuoArena.SFX.click(); restart(false); };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'hb_sync_req') sendNet();
        else if (isHost && msg.type === 'hb_req_restart') { restart(true); DuoArena.toast('🔄 Khách đề nghị chơi lại!'); }
        else if (isHost && msg.type === 'hb_ans') { if (typeof msg._fromSeat !== 'number' || msg._fromSeat === holder) handlePick(msg.val, true); }
        else if (isGuest && msg.type === 'hb_wrong') {
          DuoArena.SFX.die();
          DuoArena.toast('Sai rồi! Dây cháy nhanh hơn (-1.2s)!', true);
        } else if (isGuest && msg.type === 'hb_st') {
          var wasExploded = exploded;
          hearts = msg.hearts || hearts;
          holder = msg.holder || 0;
          if (msg.winner >= 0 && winner < 0) DuoArena.SFX.win();
          winner = msg.winner;
          running = !!msg.running;
          exploded = !!msg.exploded;
          if (exploded && !wasExploded) DuoArena.SFX.explode();
          curTask = msg.task;
          guestHot = !!msg.hot;
          render(guestHot);
        }
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (running && isGuest) {
        tickAcc += dt;
        if (tickAcc >= (guestHot ? 0.25 : 0.65)) {
          tickAcc = 0;
          DuoArena.SFX.spinTick(guestHot ? 0.85 : 0.35);
        }
      }
      if (running && !isGuest) {
        fuseLeft -= dt;
        var tickPeriod = fuseLeft < 3 ? 0.22 : (fuseLeft < 6 ? 0.42 : 0.72);
        tickAcc += dt;
        if (tickAcc >= tickPeriod) {
          tickAcc = 0;
          DuoArena.SFX.spinTick(Math.max(0, 1 - fuseLeft / 14));
          if (fuseLeft < 3.5) bombEl.className = 'hb-bomb hot';
        }

        if (isAI(holder)) {
          aiAcc += dt;
          if (aiAcc >= aiTargetDelay) {
            aiAcc = 0;
            aiTargetDelay = 0.8 + Math.random() * 0.7;
            if (Math.random() < 0.86) passBomb(false);
            else { DuoArena.SFX.die(); fuseLeft = Math.max(0.2, fuseLeft - 1); }
          }
        }

        if (isHost) {
          netAcc += dt;
          if (netAcc >= 0.4) { netAcc = 0; sendNet(); }
        }

        if (fuseLeft <= 0) {
          running = false;
          exploded = true;
          hearts[holder] = Math.max(0, hearts[holder] - 1);
          DuoArena.SFX.explode();
          DuoArena.toast('💥 BÙM!! ' + playerLabel(holder, mode, isHost, numPlayers) + ' mất 1 tim!', true);
          render(false);
          if (isHost) sendNet();
          if (pauseTimer) clearTimeout(pauseTimer); pauseTimer = setTimeout(function () {
            if (!destroyed) startFuse(false);
          }, 1450);
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    restart(false);
    if (isGuest) DuoArena.Net.send({ type: 'hb_sync_req' });
    rafId = requestAnimationFrame(loop);
    return {
      restart: function () {
        if (!isGuest) restart(true);
        else { DuoArena.Net.send({ type: 'hb_req_restart', force: 1 }); DuoArena.toast('🔄 Đã gửi yêu cầu chơi lại tới chủ phòng!'); }
      },
      destroy: function () { destroyed = true; cancelAnimationFrame(rafId); if (pauseTimer) clearTimeout(pauseTimer); }
    };
  };
})();
