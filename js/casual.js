(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     1. NỐI Ô VUÔNG / DOTS & BOXES (5×5 Ô · AI THÔNG MINH · 1 MÁY · 2 MÁY)
     ========================================================================= */
  DuoArena.createDotsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var mySide = mode === 'online' ? (netRole === 'host' ? 1 : 2) : 1;

    var B = 5; // 5x5 boxes -> 6x6 dots
    var hEdges = new Array((B + 1) * B).fill(0); // horizontal: r in [0..B], c in [0..B-1]
    var vEdges = new Array(B * (B + 1)).fill(0); // vertical:   r in [0..B-1], c in [0..B]
    var boxes = new Array(B * B).fill(0);
    var s1 = 0, s2 = 0, turn = 1, winner = 0, lastEdgeKey = '';
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="dt-status">Lượt Cam (P1)</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">Cam (' + (mode === 'online' ? 'Chủ' : 'P1') + '): <strong id="dt-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">Xanh (' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '): <strong id="dt-s2">0</strong></span>' +
            '<button type="button" class="btn-sm" id="dt-rand-turn">🎲 Random đi trước</button>' +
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
      if (winner) return;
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
        aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) claimEdge(mv.type, mv.idx, true);
        }, 280);
      }
    }

    function render() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner === 3) {
        statusEl.textContent = 'Hòa (' + s1 + ' - ' + s2 + ')!'; statusEl.className = 'status-banner';
      } else if (winner) {
        var wt = winner === 1
          ? (mode === 'ai' ? 'Bạn (Cam) chiến thắng!' : 'Cam (P1) thắng!')
          : (mode === 'ai' ? 'AI (Xanh) chiến thắng!' : 'Xanh (P2) thắng!');
        statusEl.textContent = wt + ' (' + s1 + ' - ' + s2 + ')'; statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = mode === 'online'
          ? (turn === mySide ? 'Lượt của bạn — Nối 1 cạnh!' : 'Đang chờ đối thủ nối cạnh...')
          : (turn === 1 ? 'Lượt Cam (P1) — Nối 1 cạnh' : (mode === 'ai' ? 'AI (Xanh) đang suy nghĩ...' : 'Lượt Xanh (P2) — Nối 1 cạnh'));
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var PAD = 42, STEP = 96, SIZE = PAD * 2 + B * STEP;
      var canClick = !winner && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
      var parts = ['<svg class="dots-svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" xmlns="http://www.w3.org/2000/svg">'];

      // Captured box fills
      for (var r = 0; r < B; r++) {
        for (var c = 0; c < B; c++) {
          var owner = boxes[r * B + c];
          if (!owner) continue;
          var bx = PAD + c * STEP + 9, by = PAD + r * STEP + 9, bw = STEP - 18;
          var fill = owner === 1 ? 'rgba(249, 115, 22, 0.28)' : 'rgba(56, 189, 248, 0.28)';
          var txtCol = owner === 1 ? '#fdba74' : '#7dd3fc';
          parts.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bw + '" rx="12" fill="' + fill + '"/>');
          parts.push('<text x="' + (bx + bw / 2) + '" y="' + (by + bw / 2 + 8) + '" text-anchor="middle" font-size="24" font-weight="800" font-family="Plus Jakarta Sans, sans-serif" fill="' + txtCol + '">' + (owner === 1 ? 'P1' : (mode === 'ai' ? 'AI' : 'P2')) + '</text>');
        }
      }

      // Horizontal edges
      for (var hr = 0; hr <= B; hr++) {
        for (var hc = 0; hc < B; hc++) {
          var hi = hr * B + hc, hv = hEdges[hi];
          var x1 = PAD + hc * STEP, y1 = PAD + hr * STEP, x2 = x1 + STEP;
          var hCol = hv === 1 ? '#fb923c' : (hv === 2 ? '#38bdf8' : 'rgba(148,163,184,0.2)');
          var isLast = lastEdgeKey === ('h:' + hi);
          parts.push(
            '<line class="dot-edge ' + (hv ? 'taken' : (canClick ? 'free' : '')) + '" data-et="h" data-idx="' + hi + '" ' +
            'x1="' + (x1 + 10) + '" y1="' + y1 + '" x2="' + (x2 - 10) + '" y2="' + y1 + '" ' +
            'stroke="' + hCol + '" stroke-width="' + (isLast ? 11 : (hv ? 9 : 7)) + '" stroke-linecap="round"/>'
          );
          if (!hv && canClick) {
            parts.push('<line data-et="h" data-idx="' + hi + '" x1="' + (x1 + 10) + '" y1="' + y1 + '" x2="' + (x2 - 10) + '" y2="' + y1 + '" stroke="transparent" stroke-width="26" style="cursor:pointer"/>');
          }
        }
      }

      // Vertical edges
      for (var vr = 0; vr < B; vr++) {
        for (var vc = 0; vc <= B; vc++) {
          var vi = vr * (B + 1) + vc, vv = vEdges[vi];
          var vx = PAD + vc * STEP, vy1 = PAD + vr * STEP, vy2 = vy1 + STEP;
          var vCol = vv === 1 ? '#fb923c' : (vv === 2 ? '#38bdf8' : 'rgba(148,163,184,0.2)');
          var isVLast = lastEdgeKey === ('v:' + vi);
          parts.push(
            '<line class="dot-edge ' + (vv ? 'taken' : (canClick ? 'free' : '')) + '" data-et="v" data-idx="' + vi + '" ' +
            'x1="' + vx + '" y1="' + (vy1 + 10) + '" x2="' + vx + '" y2="' + (vy2 - 10) + '" ' +
            'stroke="' + vCol + '" stroke-width="' + (isVLast ? 11 : (vv ? 9 : 7)) + '" stroke-linecap="round"/>'
          );
          if (!vv && canClick) {
            parts.push('<line data-et="v" data-idx="' + vi + '" x1="' + vx + '" y1="' + (vy1 + 10) + '" x2="' + vx + '" y2="' + (vy2 - 10) + '" stroke="transparent" stroke-width="26" style="cursor:pointer"/>');
          }
        }
      }

      // Dots on top
      for (var dr = 0; dr <= B; dr++) {
        for (var dc = 0; dc <= B; dc++) {
          parts.push('<circle cx="' + (PAD + dc * STEP) + '" cy="' + (PAD + dr * STEP) + '" r="8" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>');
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

    function restart(broadcast, startTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      hEdges.fill(0); vEdges.fill(0); boxes.fill(0);
      s1 = 0; s2 = 0; turn = startTurn || 1; winner = 0; lastEdgeKey = '';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'dt_restart', startTurn: turn });
      if (mode === 'ai' && turn === 2) {
        aiTimer = setTimeout(function () {
          var mv = pickAIMove();
          if (mv) claimEdge(mv.type, mv.idx, true);
        }, 300);
      }
    }

    function rollFirstTurn(picked) {
      var p1Lbl = mode === 'online' ? 'Chủ phòng (Cam)' : 'P1 (Cam)';
      var p2Lbl = mode === 'ai' ? 'AI (Xanh)' : (mode === 'online' ? 'Khách (Xanh)' : 'P2 (Xanh)');
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) { restart(false, w); }
      });
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var dtRandBtn = container.querySelector('#dt-rand-turn');
    dtRandBtn.onclick = function () {
      dtRandBtn.blur();
      if (mode === 'online' && netRole !== 'host') { DuoArena.toast('Chủ phòng là người bấm Random đi trước.'); return; }
      var picked = Math.random() < 0.5 ? 1 : 2;
      if (mode === 'online') DuoArena.Net.send({ type: 'dt_rand_turn', firstTurn: picked });
      rollFirstTurn(picked);
    };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'dt_move') claimEdge(msg.et, msg.idx, true);
        if (msg.type === 'dt_rand_turn') rollFirstTurn(msg.firstTurn);
        if (msg.type === 'dt_restart') restart(false, msg.startTurn);
      });
    }

    render();
    return {
      restart: function () { restart(true); },
      destroy: function () { if (aiTimer) clearTimeout(aiTimer); }
    };
  };

  /* =========================================================================
     2. LẬT THẺ SONG ĐẤU / MEMORY MATCH (24 THẺ 3D · AI TRÍ NHỚ · 2 MÁY)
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

    var deck = []; // array of 24 symbol ids (0..11, each twice)
    var matchedBy = new Array(24).fill(0); // 0:unmatched, 1:P1, 2:P2
    var flipped = [];
    var aiMemory = {}; // idx -> symId (AI remembers recent flips)
    var s1 = 0, s2 = 0, turn = 1, winner = 0, busy = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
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

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="mm-status">Lượt Cam (P1) — Lật 2 thẻ giống nhau!</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">Cam (' + (mode === 'online' ? 'Chủ' : 'P1') + '): <strong id="mm-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">Xanh (' + (mode === 'ai' ? 'AI' : (mode === 'online' ? 'Khách' : 'P2')) + '): <strong id="mm-s2">0</strong></span>' +
            '<button type="button" class="btn-sm" id="mm-rand-turn">🎲 Random đi trước</button>' +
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
        var sym = SYMBOLS[deck[i]];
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
      aiMemory[idx] = deck[idx];
      var keys = Object.keys(aiMemory);
      if (keys.length > 10) delete aiMemory[keys[0]];
    }

    function pickAICards() {
      // Check if AI remembers any unmatched pair
      var seenBySym = {};
      for (var k in aiMemory) {
        var ci = Number(k);
        if (matchedBy[ci]) { delete aiMemory[k]; continue; }
        var sym = aiMemory[k];
        if (seenBySym[sym] !== undefined) return [seenBySym[sym], ci];
        seenBySym[sym] = ci;
      }
      // Pick an unseen unmatched card first
      var unseen = [], avail = [];
      for (var i = 0; i < 24; i++) {
        if (!matchedBy[i]) {
          avail.push(i);
          if (aiMemory[i] === undefined) unseen.push(i);
        }
      }
      var firstPool = unseen.length > 0 ? unseen : avail;
      var first = firstPool[Math.floor(Math.random() * firstPool.length)];
      // Check if first matches a remembered card!
      var firstSym = deck[first];
      for (var m in aiMemory) {
        var mi = Number(m);
        if (mi !== first && !matchedBy[mi] && aiMemory[m] === firstSym) return [first, mi];
      }
      var rest = avail.filter(function (x) { return x !== first; });
      return [first, rest[Math.floor(Math.random() * rest.length)]];
    }

    function flipCard(idx, fromNet) {
      if (winner || busy || matchedBy[idx] || flipped.indexOf(idx) !== -1) return;
      if (!fromNet && mode === 'online' && turn !== mySide) return;
      if (!fromNet && mode === 'ai' && turn !== 1) return;

      flipped.push(idx);
      rememberCard(idx);
      DuoArena.SFX.flip();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'mm_flip', idx: idx });
      render();

      if (flipped.length === 2) {
        busy = true;
        var a = flipped[0], b = flipped[1];
        if (deck[a] === deck[b]) {
          schedule(function () {
            matchedBy[a] = turn; matchedBy[b] = turn;
            if (turn === 1) s1++; else s2++;
            delete aiMemory[a]; delete aiMemory[b];
            flipped = []; busy = false;
            DuoArena.SFX.gem();
            if (s1 + s2 >= 12) {
              winner = s1 > s2 ? 1 : (s2 > s1 ? 2 : 3);
              DuoArena.SFX.win();
            }
            render();
            if (!winner && mode === 'ai' && turn === 2) schedule(runAITurn, 420);
          }, 420);
        } else {
          schedule(function () {
            flipped = []; busy = false;
            turn = turn === 1 ? 2 : 1;
            render();
            if (!winner && mode === 'ai' && turn === 2) schedule(runAITurn, 420);
          }, 760);
        }
      }
    }

    function runAITurn() {
      if (winner || turn !== 2 || busy) return;
      var pair = pickAICards();
      if (!pair || pair.length < 2) return;
      flipCard(pair[0], true);
      schedule(function () { flipCard(pair[1], true); }, 420);
    }

    function render() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);

      if (winner === 3) {
        statusEl.textContent = 'Hòa (' + s1 + ' - ' + s2 + ' cặp)!'; statusEl.className = 'status-banner';
      } else if (winner) {
        var wt = winner === 1
          ? (mode === 'ai' ? 'Bạn (Cam) chiến thắng!' : 'Cam (P1) thắng!')
          : (mode === 'ai' ? 'AI (Xanh) chiến thắng!' : 'Xanh (P2) thắng!');
        statusEl.textContent = wt + ' (' + s1 + ' - ' + s2 + ' cặp)'; statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = mode === 'online'
          ? (turn === mySide ? 'Lượt của bạn — Lật 2 thẻ giống nhau!' : 'Đang chờ đối thủ lật thẻ...')
          : (turn === 1 ? 'Lượt Cam (P1) — Lật 2 thẻ' : (mode === 'ai' ? 'AI (Xanh) đang lật thẻ...' : 'Lượt Xanh (P2) — Lật 2 thẻ'));
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var canClick = !winner && !busy && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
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
      deck = newDeck;
      matchedBy = new Array(24).fill(0);
      flipped = []; aiMemory = {};
      s1 = 0; s2 = 0; turn = startTurn || 1; winner = 0; busy = false;
      buildCards(); render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'mm_init', deck: deck, startTurn: turn });
      if (mode === 'ai' && turn === 2) {
        schedule(runAITurn, 450);
      }
    }

    function rollFirstTurn(picked, syncedDeck) {
      var p1Lbl = mode === 'online' ? 'Chủ phòng (Cam)' : 'P1 (Cam)';
      var p2Lbl = mode === 'ai' ? 'AI (Xanh)' : (mode === 'online' ? 'Khách (Xanh)' : 'P2 (Xanh)');
      var nextDeck = syncedDeck || makeShuffledDeck();
      if (mode === 'online' && isHost) {
        DuoArena.Net.send({ type: 'mm_rand_turn', firstTurn: picked, deck: nextDeck });
      }
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Lbl, p2Label: p2Lbl, forcedWinner: picked,
        onDone: function (w) { startWithDeck(nextDeck, false, w); }
      });
    }

    function restart(broadcast) {
      if (mode === 'online' && !isHost && broadcast) {
        DuoArena.Net.send({ type: 'mm_req_restart' });
        DuoArena.toast('Đã gửi yêu cầu ván mới tới chủ phòng.');
        return;
      }
      startWithDeck(makeShuffledDeck(), broadcast);
    }

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    var mmRandBtn = container.querySelector('#mm-rand-turn');
    mmRandBtn.onclick = function () {
      mmRandBtn.blur();
      if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng là người bấm Random đi trước.'); return; }
      var picked = Math.random() < 0.5 ? 1 : 2;
      rollFirstTurn(picked, null);
    };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'mm_init' && Array.isArray(msg.deck)) startWithDeck(msg.deck, false, msg.startTurn);
        else if (msg.type === 'mm_rand_turn' && Array.isArray(msg.deck)) rollFirstTurn(msg.firstTurn, msg.deck);
        else if (msg.type === 'mm_flip') flipCard(msg.idx, true);
        else if (msg.type === 'mm_req_restart' && isHost) startWithDeck(makeShuffledDeck(), true);
      });
    }

    if (mode === 'online' && !isHost) {
      statusEl.textContent = 'Đang đồng bộ bộ thẻ từ chủ phòng...';
      deck = makeShuffledDeck();
      buildCards(); render();
    } else {
      startWithDeck(makeShuffledDeck(), mode === 'online');
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };
})();
