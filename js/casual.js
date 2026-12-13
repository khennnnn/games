(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. NỐI Ô VUÔNG / DOTS & BOXES (BẢN ĐỒ RỘNG 7×7 MẶC ĐỊNH · TÙY CHỌN 6–8 · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createDotsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var B = 7; // Default wider 7x7 boxes (49 squares, 8x8 dots)
    var hEdges = [];
    var vEdges = [];
    var boxes = [];
    var s1 = 0, s2 = 0, firstTurn = 1, turn = 1, winner = 0, lastEdgeKey = '';
    var rollingTurn = true;
    var aiTimer = null;

    function allocBoard(size) {
      B = size;
      hEdges = new Array((B + 1) * B).fill(0);
      vEdges = new Array(B * (B + 1)).fill(0);
      boxes = new Array(B * B).fill(0);
    }
    allocBoard(7);

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="dt-status">Nối Ô Vuông</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(225,29,72,0.45)">' + DuoArena.Players.name(mode, 1, 'Đỏ') + ': <strong id="dt-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(37,99,235,0.45)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="dt-s2">0</strong></span>' +
            '<button type="button" class="btn-sm" data-dtsize="6">6×6</button>' +
            '<button type="button" class="btn-sm active" data-dtsize="7">7×7</button>' +
            '<button type="button" class="btn-sm" data-dtsize="8">8×8</button>' +
            '<button type="button" class="btn-sm btn-go hidden" id="dt-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="dots-wrap"><div class="dots-card" id="dt-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#dt-status');
    var boardEl = container.querySelector('#dt-board');
    var s1El = container.querySelector('#dt-s1');
    var s2El = container.querySelector('#dt-s2');
    var rematchBtn = container.querySelector('#dt-rematch');

    function syncSizeButtons() {
      container.querySelectorAll('[data-dtsize]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.dataset.dtsize) === B);
      });
    }

    function boxSideCount(r, c) {
      return (hEdges[r * B + c] ? 1 : 0) +
        (hEdges[(r + 1) * B + c] ? 1 : 0) +
        (vEdges[r * (B + 1) + c] ? 1 : 0) +
        (vEdges[r * (B + 1) + c + 1] ? 1 : 0);
    }

    function adjacentBoxes(type, idx) {
      var list = [];
      if (type === 'h') {
        var r = Math.floor(idx / B), c = idx % B;
        if (r > 0) list.push([r - 1, c]);
        if (r < B) list.push([r, c]);
      } else {
        var vr = Math.floor(idx / (B + 1)), vc = idx % (B + 1);
        if (vc > 0) list.push([vr, vc - 1]);
        if (vc < B) list.push([vr, vc]);
      }
      return list;
    }

    function pickAIMove() {
      var allFree = [];
      for (var i = 0; i < hEdges.length; i++) if (!hEdges[i]) allFree.push({ type: 'h', idx: i });
      for (var j = 0; j < vEdges.length; j++) if (!vEdges[j]) allFree.push({ type: 'v', idx: j });
      if (allFree.length === 0) return null;

      // 1. Capture any box that already has 3 sides
      var captures = allFree.filter(function (e) {
        return adjacentBoxes(e.type, e.idx).some(function (bc) { return boxSideCount(bc[0], bc[1]) === 3; });
      });
      if (captures.length > 0) return captures[Math.floor(Math.random() * captures.length)];

      // 2. Pick a safe edge that doesn't create a 3-sided box for opponent
      var safe = allFree.filter(function (e) {
        return adjacentBoxes(e.type, e.idx).every(function (bc) { return boxSideCount(bc[0], bc[1]) < 2; });
      });
      if (safe.length > 0) return safe[Math.floor(Math.random() * safe.length)];

      // 3. Forced giveaway: pick edge giving fewest immediate 3-sided boxes
      allFree.sort(function (a, b) {
        var ca = adjacentBoxes(a.type, a.idx).filter(function (bc) { return boxSideCount(bc[0], bc[1]) === 2; }).length;
        var cb = adjacentBoxes(b.type, b.idx).filter(function (bc) { return boxSideCount(bc[0], bc[1]) === 2; }).length;
        return ca - cb;
      });
      return allFree[0];
    }

    function claimEdge(type, idx, fromNet) {
      if ((type !== 'h' && type !== 'v') || !Number.isInteger(idx) || idx < 0 || idx >= (type === 'h' ? hEdges.length : vEdges.length)) return;
      if (winner || rollingTurn) return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      if (type === 'h' ? hEdges[idx] : vEdges[idx]) return;

      if (type === 'h') hEdges[idx] = turn; else vEdges[idx] = turn;
      lastEdgeKey = type + ':' + idx;
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'dt_move', et: type, idx: idx });

      var scored = 0;
      adjacentBoxes(type, idx).forEach(function (bc) {
        var r = bc[0], c = bc[1];
        if (!boxes[r * B + c] && boxSideCount(r, c) === 4) {
          boxes[r * B + c] = turn;
          scored++;
          if (turn === 1) s1++; else s2++;
        }
      });

      if (scored > 0) DuoArena.SFX.gem(); else DuoArena.SFX.move();

      if (s1 + s2 >= B * B) {
        winner = s1 > s2 ? 1 : (s2 > s1 ? 2 : 3);
        DuoArena.SFX.win();
      } else if (scored === 0) {
        turn = turn === 1 ? 2 : 1;
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) claimEdge(mv.type, mv.idx, true);
        }, 240);
      }
    }

    function render() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);
      syncSizeButtons();

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Đỏ' : 'Xanh', s1 + ' - ' + s2);
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Đỏ' : 'Xanh', 'Nối 1 cạnh');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var PAD = 34, STEP = 86, SIZE = PAD * 2 + B * STEP;
      var dotR = B >= 8 ? 6.5 : 7.5;
      var edgeW = B >= 8 ? 7.5 : 8.5;
      var boxFont = B >= 8 ? 20 : 22;
      var canClick = !winner && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
      var parts = ['<svg class="dots-svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" xmlns="http://www.w3.org/2000/svg">'];

      // Subtle ruled sketchbook grid behind dots
      parts.push('<g stroke="rgba(59, 130, 246, 0.13)" stroke-width="1">');
      for (var gl = 0; gl <= B; gl++) {
        var gp = PAD + gl * STEP;
        parts.push('<line x1="8" y1="' + gp + '" x2="' + (SIZE - 8) + '" y2="' + gp + '"/>');
        parts.push('<line x1="' + gp + '" y1="8" x2="' + gp + '" y2="' + (SIZE - 8) + '"/>');
      }
      parts.push('</g>');

      // Captured box fills (pastel highlighter ink on cream paper)
      for (var r = 0; r < B; r++) {
        for (var c = 0; c < B; c++) {
          var owner = boxes[r * B + c];
          if (!owner) continue;
          var bx = PAD + c * STEP + 8, by = PAD + r * STEP + 8, bw = STEP - 16;
          var fill = owner === 1 ? 'rgba(225, 29, 72, 0.16)' : 'rgba(37, 99, 235, 0.16)';
          var txtCol = owner === 1 ? '#be123c' : '#1d4ed8';
          parts.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bw + '" rx="10" fill="' + fill + '"/>');
          parts.push('<text x="' + (bx + bw / 2) + '" y="' + (by + bw / 2 + 7) + '" text-anchor="middle" font-size="' + boxFont + '" font-weight="800" font-family="Plus Jakarta Sans, sans-serif" fill="' + txtCol + '">' + (owner === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2')) + '</text>');
        }
      }

      // Horizontal edges (red pen vs blue pen)
      for (var hr = 0; hr <= B; hr++) {
        for (var hc = 0; hc < B; hc++) {
          var hi = hr * B + hc, hv = hEdges[hi];
          var x1 = PAD + hc * STEP, y1 = PAD + hr * STEP, x2 = x1 + STEP;
          var hCol = hv === 1 ? '#e11d48' : (hv === 2 ? '#2563eb' : 'rgba(100,116,139,0.22)');
          var isLast = lastEdgeKey === ('h:' + hi);
          parts.push(
            '<line class="dot-edge ' + (hv ? 'taken' : (canClick ? 'free' : '')) + '" data-et="h" data-idx="' + hi + '" ' +
            'x1="' + (x1 + 9) + '" y1="' + y1 + '" x2="' + (x2 - 9) + '" y2="' + y1 + '" ' +
            'stroke="' + hCol + '" stroke-width="' + (isLast ? edgeW + 2 : (hv ? edgeW : edgeW - 2)) + '" stroke-linecap="round"/>'
          );
          if (!hv && canClick) {
            parts.push('<line data-et="h" data-idx="' + hi + '" x1="' + (x1 + 9) + '" y1="' + y1 + '" x2="' + (x2 - 9) + '" y2="' + y1 + '" stroke="transparent" stroke-width="28" style="cursor:pointer"/>');
          }
        }
      }

      // Vertical edges
      for (var vr = 0; vr < B; vr++) {
        for (var vc = 0; vc <= B; vc++) {
          var vi = vr * (B + 1) + vc, vv = vEdges[vi];
          var vx = PAD + vc * STEP, vy1 = PAD + vr * STEP, vy2 = vy1 + STEP;
          var vCol = vv === 1 ? '#e11d48' : (vv === 2 ? '#2563eb' : 'rgba(100,116,139,0.22)');
          var isVLast = lastEdgeKey === ('v:' + vi);
          parts.push(
            '<line class="dot-edge ' + (vv ? 'taken' : (canClick ? 'free' : '')) + '" data-et="v" data-idx="' + vi + '" ' +
            'x1="' + vx + '" y1="' + (vy1 + 9) + '" x2="' + vx + '" y2="' + (vy2 - 9) + '" ' +
            'stroke="' + vCol + '" stroke-width="' + (isVLast ? edgeW + 2 : (vv ? edgeW : edgeW - 2)) + '" stroke-linecap="round"/>'
          );
          if (!vv && canClick) {
            parts.push('<line data-et="v" data-idx="' + vi + '" x1="' + vx + '" y1="' + (vy1 + 9) + '" x2="' + vx + '" y2="' + (vy2 - 9) + '" stroke="transparent" stroke-width="28" style="cursor:pointer"/>');
          }
        }
      }

      // Dots on top
      for (var dr = 0; dr <= B; dr++) {
        for (var dc = 0; dc <= B; dc++) {
          parts.push('<circle cx="' + (PAD + dc * STEP) + '" cy="' + (PAD + dr * STEP) + '" r="' + dotR + '" fill="#1e293b" stroke="#ffffff" stroke-width="2"/>');
        }
      }
      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    boardEl.addEventListener('click', function (e) {
      var target = e.target.closest('[data-et]');
      if (!target) return;
      claimEdge(target.dataset.et, Number(target.dataset.idx), false);
    });

    function restart(broadcast, startTurn, newSize) {
      if (aiTimer) clearTimeout(aiTimer);
      allocBoard(newSize || B);
      s1 = 0; s2 = 0; turn = startTurn || firstTurn; winner = 0; lastEdgeKey = '';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'dt_restart', startTurn: turn, size: B });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) claimEdge(mv.type, mv.idx, true);
        }, 280);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: isHost,
      prefix: 'dt',
      p1Label: DuoArena.Players.name(mode, 1, 'Đỏ'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      extraPayload: function () { return { size: B }; },
      onDone: function (w, msg) {
        var sz = (msg && msg.size) ? msg.size : B;
        firstTurn = w;
        rollingTurn = false;
        restart(false, w, sz);
      }
    });

    container.querySelectorAll('[data-dtsize]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur();
        if (rollingTurn) return;
        var sz = Number(btn.dataset.dtsize);
        if (sz === B) return;
        if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người đổi kích thước bản đồ.'); return; }
        DuoArena.SFX.click();
        restart(true, firstTurn, sz);
      };
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); firstTurn = turnIntro.alternate(true); restart(true, firstTurn); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'dt_move') claimEdge(msg.et, msg.idx, true);
        else if (msg.type === 'dt_restart') { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } restart(false, msg.startTurn, msg.size); }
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
     2. LẬT THẺ SONG ĐẤU / MEMORY MATCH (24 THẺ 3D · AI TRÍ NHỚ · TỰ RANDOM 1 LẦN)
     ========================================================================= */
  DuoArena.createMemoryGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var SYMBOLS = [
      { col: '#fb923c', svg: '<path d="M12 2C12 2 18 7.5 18 13a6 6 0 1 1-12 0c0-5.5 6-11 6-11Z" fill="currentColor"/>' },
      { col: '#38bdf8', svg: '<path d="M12 2l2.6 6.4L21 9.5l-4.8 4.2 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.5l6.4-1.1L12 2Z" fill="currentColor"/>' },
      { col: '#f43f5e', svg: '<path d="M12 20.5s-7.5-4.8-7.5-10.2A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.5 3.1c0 5.4-7.5 10.2-7.5 10.2Z" fill="currentColor"/>' },
      { col: '#facc15', svg: '<path d="M13 2L4.5 13h6.2L9.5 22 19.5 11h-6.2L13 2Z" fill="currentColor"/>' },
      { col: '#34d399', svg: '<polygon points="12,2 21,9 17.5,20 6.5,20 3,9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>' },
      { col: '#a855f7', svg: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" fill="currentColor"/>' },
      { col: '#ec4899', svg: '<polygon points="12,2.5 21,12 12,21.5 3,12" fill="currentColor"/>' },
      { col: '#22d3ee', svg: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>' },
      { col: '#f59e0b', svg: '<path d="M3 18h18v2H3v-2zm0-2L5 7l5 4 2-6 2 6 5-4 2 9H3z" fill="currentColor"/>' },
      { col: '#818cf8', svg: '<path d="M12 2.5L20 6.5v5.5c0 4.5-3.2 7.8-8 9.5-4.8-1.7-8-5-8-9.5V6.5l8-4Z" fill="none" stroke="currentColor" stroke-width="2.4"/>' },
      { col: '#4ade80', svg: '<path d="M5 19L19 5M19 5h-7M19 5v7" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' },
      { col: '#fb7185', svg: '<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="15" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>' }
    ];

    var deck = [];
    var matchedBy = new Array(24).fill(0);
    var flipped = [];
    var aiMemory = new Map();
    var s1 = 0, s2 = 0, firstTurn = 1, turn = 1, winner = 0, busy = false;
    var rollingTurn = true;
    var pendingNetFlips = [];
    var timers = [];

    var destroyed = false;
    function schedule(fn, ms) { if (destroyed) return 0; var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); if (!destroyed) fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeShuffledDeck() {
      var arr = [];
      for (var i = 0; i < 12; i++) { arr.push(i); arr.push(i); }
      for (var j = arr.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = arr[j]; arr[j] = arr[k]; arr[k] = t;
      }
      return arr;
    }

    var viewing = mode==='online' && !isHost;
    var initialDeck = viewing ? Array(24).fill(null) : makeShuffledDeck();

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mm-status">Lật Thẻ Song Đấu</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + DuoArena.Players.name(mode, 1, 'Cam') + ': <strong id="mm-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + DuoArena.Players.name(mode, 2, 'Xanh') + ': <strong id="mm-s2">0</strong></span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="mm-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="mem-wrap"><div class="mem-grid" id="mm-grid"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#mm-status');
    var gridEl = container.querySelector('#mm-grid');
    var s1El = container.querySelector('#mm-s1');
    var s2El = container.querySelector('#mm-s2');
    var rematchBtn = container.querySelector('#mm-rematch');

    var cards = [];
    function buildCards() {
      gridEl.innerHTML = '';
      cards = [];
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 24; i++) {
        var sym = SYMBOLS[deck[i]] || {col:"",svg:""};
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'mem-card'; btn.dataset.idx = String(i);
        btn.style.setProperty('--card-col', sym.col);
        btn.innerHTML =
          '<div class="mem-inner">' +
            '<div class="mem-face mem-back"><svg viewBox="0 0 24 24" width="26" height="26" fill="none"><circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3"/></svg></div>' +
            '<div class="mem-face mem-front"><svg viewBox="0 0 24 24">' + sym.svg + '</svg></div>' +
          '</div>';
        cards.push(btn); frag.appendChild(btn);
      }
      gridEl.appendChild(frag);
    }

    function rememberCard(idx) {
      if (aiMemory.has(idx)) aiMemory.delete(idx);
      aiMemory.set(idx, deck[idx]);
      if (aiMemory.size > 10) {
        var oldest = aiMemory.keys().next().value;
        aiMemory.delete(oldest);
      }
    }

    function pickAICards() {
      var seenBySym = {};
      var foundPair = null;
      aiMemory.forEach(function (sym, ci) {
        if (matchedBy[ci]) { aiMemory.delete(ci); return; }
        if (!foundPair && seenBySym[sym] !== undefined) foundPair = [seenBySym[sym], ci];
        else seenBySym[sym] = ci;
      });
      if (foundPair) return foundPair;
      var unseen = [], avail = [];
      for (var i = 0; i < 24; i++) {
        if (!matchedBy[i]) {
          avail.push(i);
          if (!aiMemory.has(i)) unseen.push(i);
        }
      }
      var firstPool = unseen.length > 0 ? unseen : avail;
      var first = firstPool[Math.floor(Math.random() * firstPool.length)];
      var firstSym = deck[first];
      var mate = -1;
      aiMemory.forEach(function (sym, mi) {
        if (mate === -1 && mi !== first && !matchedBy[mi] && sym === firstSym) mate = mi;
      });
      if (mate !== -1) return [first, mate];
      var rest = avail.filter(function (x) { return x !== first; });
      return [first, rest[Math.floor(Math.random() * rest.length)]];
    }

    function flushPendingFlips() {
      if (!winner && !busy && !rollingTurn && pendingNetFlips.length > 0) {
        var nextFlip = pendingNetFlips.shift();
        schedule(function () { flipCard(nextFlip.idx, true, nextFlip.face); }, 50);
      }
    }

    function flipCard(idx, fromNet, face) {
      if (winner) return;
      if (fromNet && (busy || rollingTurn)) {
        pendingNetFlips.push({idx,face});
        return;
      }
      if (!Number.isInteger(idx) || idx < 0 || idx >= 24) return;
      if (busy || rollingTurn || matchedBy[idx] || flipped.indexOf(idx) !== -1) return;
      if (fromNet && isHost && turn === mySide) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;
      if(viewing){
        if(!fromNet) return DuoArena.Net.send({type:'mm_pick',idx});
        if(!Number.isInteger(face)||!SYMBOLS[face]) return;
        deck[idx]=face;
        cards[idx].style.setProperty('--card-col',SYMBOLS[face].col);
        cards[idx].querySelector('.mem-front svg').innerHTML=SYMBOLS[face].svg;
      }
      flipped.push(idx);
      rememberCard(idx);
      DuoArena.SFX.flip();
      if (isHost) DuoArena.Net.send({ type:'mm_flip',idx,face:deck[idx] });
      render();

      if (flipped.length === 1 && pendingNetFlips.length > 0) {
        flushPendingFlips();
        return;
      }
      if (flipped.length === 2) {
        busy = true;
        var a = flipped[0], b = flipped[1];
        if (deck[a] === deck[b]) {
          schedule(function () {
            matchedBy[a] = turn; matchedBy[b] = turn;
            if (turn === 1) s1++; else s2++;
            aiMemory.delete(a); aiMemory.delete(b);
            flipped = []; busy = false;
            DuoArena.SFX.gem();
            if (s1 + s2 >= 12) {
              winner = s1 > s2 ? 1 : (s2 > s1 ? 2 : 3);
              DuoArena.SFX.win();
            }
            render();
            if (!winner && pendingNetFlips.length > 0) flushPendingFlips();
            else if (!winner && mode === 'ai' && turn === 2) schedule(runAITurn, 420);
          }, 420);
        } else {
          schedule(function () {
            flipped = []; busy = false;
            turn = turn === 1 ? 2 : 1;
            render();
            if (!winner && pendingNetFlips.length > 0) flushPendingFlips();
            else if (!winner && mode === 'ai' && turn === 2) schedule(runAITurn, 420);
          }, 760);
        }
      }
    }

    function runAITurn() {
      if (winner || turn !== 2 || busy || rollingTurn) return;
      var pair = pickAICards();
      if (!pair || pair.length < 2) return;
      flipCard(pair[0], true);
      schedule(function () { flipCard(pair[1], true); }, 420);
    }

    function render() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner) {
        statusEl.textContent = DuoArena.Players.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh', s1 + ' - ' + s2 + ' cặp');
        statusEl.className = winner === 3 ? 'status-banner' : 'status-banner win';
      } else {
        statusEl.textContent = DuoArena.Players.turn(mode, turn, mySide, turn === 1 ? 'Cam' : 'Xanh', 'Lật 2 thẻ');
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var canClick = !winner && !busy && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
      for (var i = 0; i < cards.length; i++) {
        var m = matchedBy[i];
        var isFlip = flipped.indexOf(i) !== -1;
        cards[i].className = 'mem-card' + (isFlip ? ' flipped' : '') + (m ? ' matched matched-p' + m : '');
        cards[i].disabled = !canClick || !!m || isFlip;
      }
    }

    gridEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.mem-card');
      if (!btn || btn.disabled) return;
      flipCard(Number(btn.dataset.idx), false);
    });

    function startWithDeck(newDeck, broadcast, startTurn) {
      clearTimers();
      pendingNetFlips = [];
      deck = newDeck;
      matchedBy = new Array(24).fill(0);
      flipped = []; aiMemory.clear();
      s1 = 0; s2 = 0; turn = startTurn || firstTurn; winner = 0; busy = false;
      buildCards(); render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'mm_init', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) {
        schedule(runAITurn, 450);
      }
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode,
      isHost: isHost,
      prefix: 'mm',
      p1Label: DuoArena.Players.name(mode, 1, 'Cam'),
      p2Label: DuoArena.Players.name(mode, 2, 'Xanh'),
      onDone: function (w, msg) {
        var savedFlips = pendingNetFlips.slice();
        var useDeck = initialDeck.slice();
        firstTurn = w;
        rollingTurn = false;
        startWithDeck(useDeck, false, w);
        if (savedFlips.length > 0) {
          pendingNetFlips = savedFlips;
          flushPendingFlips();
        }
      }
    });

    function restart(broadcast) {
      if (mode === 'online' && !isHost && broadcast) {
        DuoArena.Net.send({ type: 'mm_req_restart' });
        DuoArena.toast('Đã gửi yêu cầu ván mới tới chủ phòng.');
        return;
      }
      startWithDeck(makeShuffledDeck(), broadcast, firstTurn);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); if (mode !== 'online' || isHost) firstTurn = turnIntro.alternate(true); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'mm_init' && viewing) { if (msg.startTurn) { firstTurn = msg.startTurn; turnIntro.setStarter(firstTurn, false); } startWithDeck(initialDeck.slice(), false, msg.startTurn); }
        else if (msg.type === 'mm_flip' && viewing) flipCard(msg.idx,true,msg.face);
        else if (msg.type === 'mm_pick' && isHost) flipCard(msg.idx,true);
        else if (msg.type === 'mm_req_restart' && isHost) { firstTurn = turnIntro.alternate(true); startWithDeck(makeShuffledDeck(), true, firstTurn); }
      });
    }

    deck = initialDeck;
    buildCards(); render();
    if (mode === 'online' && !isHost) statusEl.textContent = 'Đang đồng bộ bộ thẻ & lượt đi từ chủ phòng...';
    turnIntro.start();

    return {
      restart: function () { if (winner && (mode !== 'online' || isHost)) firstTurn = turnIntro.alternate(true); restart(true); },
      destroy: function () { destroyed = true; clearTimers(); turnIntro.destroy(); }
    };
  };
})();
