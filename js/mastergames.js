(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});
  var P = DuoArena.Players;

  var P4_COL = ['#ea580c', '#0284c7', '#16a34a', '#9333ea'];

  /* =========================================================================
     1. CỜ VUA 8×8 / CHESS (NHẬP THÀNH · PHONG HẬU · CHIẾU BÍ · AI MINIMAX)
     ========================================================================= */
  DuoArena.createChessGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var hostPlaysWhite = true;
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1; // 1 = White (bottom), 2 = Black (top)

    var GLYPH = {
      '1K': '♔', '1Q': '♕', '1R': '♖', '1B': '♗', '1N': '♘', '1P': '♙',
      '2K': '♚', '2Q': '♛', '2R': '♜', '2B': '♝', '2N': '♞', '2P': '♟'
    };
    var VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };

    var board = new Array(64).fill(null); // { s: 1|2, t: 'P'|'N'|'B'|'R'|'Q'|'K', m: bool }
    var turn = 1, winner = 0, selected = -1, lastMove = null, epTarget = -1;
    var inCheckSide = 0, drawReason = '', halfMoveClock = 0, destroyed = false;
    var posCounts = {}, pendingPromo = null;
    var cachedTurnMoves = null;
    var aiTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="ch8-status">Cờ Vua 8×8</span></div>' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" id="ch8-sides">' + P.name(mode, 1, 'Trắng') + ' · ' + P.name(mode, 2, 'Đen') + '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="ch8-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="uno-wild-picker hidden" id="ch8-promo" style="margin:6px auto;max-width:460px">' +
          '<span>👑 Chọn quân phong cấp cho Tốt:</span>' +
          '<div class="uno-wild-btns">' +
            '<button type="button" class="btn-sm btn-go" data-chp="Q">♕ Hậu</button>' +
            '<button type="button" class="btn-sm" data-chp="R">♖ Xe</button>' +
            '<button type="button" class="btn-sm" data-chp="B">♗ Tượng</button>' +
            '<button type="button" class="btn-sm" data-chp="N">♘ Mã</button>' +
          '</div>' +
        '</div>' +
        '<div class="chess-wrap"><div class="chess-board" id="ch8-board"></div></div>' +
      '</div>';

    var statusEl = container.querySelector('#ch8-status');
    var sidesEl = container.querySelector('#ch8-sides');
    var rematchBtn = container.querySelector('#ch8-rematch');
    var promoBox = container.querySelector('#ch8-promo');
    var boardEl = container.querySelector('#ch8-board');

    var cells = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 64; i++) {
      var r = Math.floor(i / 8), c = i % 8;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chs-cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
      btn.dataset.idx = String(i);
      cells.push(btn); frag.appendChild(btn);
    }
    boardEl.appendChild(frag);

    function initBoard() {
      board = new Array(64).fill(null);
      var back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
      for (var c = 0; c < 8; c++) {
        board[c] = { s: 2, t: back[c], m: false };
        board[8 + c] = { s: 2, t: 'P', m: false };
        board[48 + c] = { s: 1, t: 'P', m: false };
        board[56 + c] = { s: 1, t: back[c], m: false };
      }
      selected = -1; lastMove = null; winner = 0; inCheckSide = 0; epTarget = -1; drawReason = ''; halfMoveClock = 0; cachedTurnMoves = null;
      pendingPromo = null; posCounts = {};
      var initKey = positionKey(board, 1, -1);
      posCounts[initKey] = 1;
    }

    function positionKey(b, nextSide, legalEnPassantSquare) {
      var s = String(nextSide) + '|';
      for (var i = 0; i < 64; i++) {
        var p = b[i];
        s += p ? (p.s + p.t) : '.';
      }
      // Castling rights signature
      var cr = '';
      if (b[60] && b[60].s === 1 && b[60].t === 'K' && !b[60].m) {
        if (b[63] && b[63].s === 1 && b[63].t === 'R' && !b[63].m) cr += 'K';
        if (b[56] && b[56].s === 1 && b[56].t === 'R' && !b[56].m) cr += 'Q';
      }
      if (b[4] && b[4].s === 2 && b[4].t === 'K' && !b[4].m) {
        if (b[7] && b[7].s === 2 && b[7].t === 'R' && !b[7].m) cr += 'k';
        if (b[0] && b[0].s === 2 && b[0].t === 'R' && !b[0].m) cr += 'q';
      }
      return s + '|' + cr + '|' + legalEnPassantSquare;
    }

    function isSquareAttacked(b, targetIdx, bySide) {
      var tr = Math.floor(targetIdx / 8), tc = targetIdx % 8;
      // Pawns
      var pDir = bySide === 1 ? 1 : -1;
      for (var pd = -1; pd <= 1; pd += 2) {
        var pr = tr + pDir, pc = tc + pd;
        if (pr >= 0 && pr < 8 && pc >= 0 && pc < 8) {
          var pp = b[pr * 8 + pc];
          if (pp && pp.s === bySide && pp.t === 'P') return true;
        }
      }
      // Knights
      var kn = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (var k = 0; k < 8; k++) {
        var kr = tr + kn[k][0], kc = tc + kn[k][1];
        if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8) {
          var kp = b[kr * 8 + kc];
          if (kp && kp.s === bySide && kp.t === 'N') return true;
        }
      }
      // King
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          var gr = tr + dr, gc = tc + dc;
          if (gr >= 0 && gr < 8 && gc >= 0 && gc < 8) {
            var gp = b[gr * 8 + gc];
            if (gp && gp.s === bySide && gp.t === 'K') return true;
          }
        }
      }
      // Sliding R/Q (ortho) and B/Q (diag)
      var ortho = [[-1,0],[1,0],[0,-1],[0,1]];
      for (var o = 0; o < 4; o++) {
        var or = tr + ortho[o][0], oc = tc + ortho[o][1];
        while (or >= 0 && or < 8 && oc >= 0 && oc < 8) {
          var op = b[or * 8 + oc];
          if (op) {
            if (op.s === bySide && (op.t === 'R' || op.t === 'Q')) return true;
            break;
          }
          or += ortho[o][0]; oc += ortho[o][1];
        }
      }
      var diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
      for (var d = 0; d < 4; d++) {
        var rr = tr + diag[d][0], cc = tc + diag[d][1];
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          var dp = b[rr * 8 + cc];
          if (dp) {
            if (dp.s === bySide && (dp.t === 'B' || dp.t === 'Q')) return true;
            break;
          }
          rr += diag[d][0]; cc += diag[d][1];
        }
      }
      return false;
    }

    function kingPos(b, side) {
      for (var i = 0; i < 64; i++) if (b[i] && b[i].s === side && b[i].t === 'K') return i;
      return -1;
    }

    function isInCheck(b, side) {
      var kp = kingPos(b, side);
      return kp >= 0 && isSquareAttacked(b, kp, side === 1 ? 2 : 1);
    }

    function applyMoveSim(b, mv) {
      // Simulations share untouched pieces. Copy only the pieces being moved.
      var nb = b.slice();
      var pc = { s: b[mv.from].s, t: b[mv.from].t, m: true };
      nb[mv.from] = null;
      // En passant capture removes bypassed pawn
      if (mv.epCap >= 0) nb[mv.epCap] = null;
      // Pawn promotion (supports Q / R / B / N)
      var toR = Math.floor(mv.to / 8);
      if (pc.t === 'P' && (toR === 0 || toR === 7)) {
        var pr = (mv.promo === 'R' || mv.promo === 'B' || mv.promo === 'N') ? mv.promo : 'Q';
        pc.t = pr;
      }
      nb[mv.to] = pc;
      if (mv.castle === 'K') {
        var rk = nb[mv.from + 3]; nb[mv.from + 3] = null;
        if (rk) nb[mv.from + 1] = { s: rk.s, t: rk.t, m: true };
      } else if (mv.castle === 'Q') {
        var rq = nb[mv.from - 4]; nb[mv.from - 4] = null;
        if (rq) nb[mv.from - 1] = { s: rq.s, t: rq.t, m: true };
      }
      return nb;
    }

    function isInsufficientMaterial(b) {
      var minors = [];
      for (var i = 0; i < 64; i++) {
        var p = b[i];
        if (!p || p.t === 'K') continue;
        if (p.t === 'P' || p.t === 'R' || p.t === 'Q') return false;
        minors.push({ s: p.s, t: p.t, col: (Math.floor(i / 8) + (i % 8)) % 2 });
      }
      if (minors.length <= 1) return true;
      // K+B vs K+B on the same square color is a FIDE dead draw
      if (minors.length === 2 && minors[0].t === 'B' && minors[1].t === 'B' && minors[0].col === minors[1].col) return true;
      return false;
    }

    function pseudoMoves(b, idx, epSq) {
      var pc = b[idx];
      if (!pc) return [];
      var r = Math.floor(idx / 8), c = idx % 8, s = pc.s, opp = s === 1 ? 2 : 1, out = [];
      function addRay(dirs) {
        dirs.forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            var ni = nr * 8 + nc;
            if (!b[ni]) { out.push({ from: idx, to: ni }); }
            else { if (b[ni].s === opp) out.push({ from: idx, to: ni }); break; }
            nr += d[0]; nc += d[1];
          }
        });
      }
      if (pc.t === 'P') {
        var step = s === 1 ? -1 : 1;
        var startR = s === 1 ? 6 : 1;
        var nr = r + step;
        if (nr >= 0 && nr < 8) {
          if (!b[nr * 8 + c]) {
            out.push({ from: idx, to: nr * 8 + c });
            if (r === startR && !b[(r + step * 2) * 8 + c]) out.push({ from: idx, to: (r + step * 2) * 8 + c });
          }
          [-1, 1].forEach(function (dc) {
            var nc = c + dc;
            if (nc < 0 || nc >= 8) return;
            var diagIdx = nr * 8 + nc;
            if (b[diagIdx] && b[diagIdx].s === opp) {
              out.push({ from: idx, to: diagIdx });
            } else if (typeof epSq === 'number' && epSq === diagIdx && !b[diagIdx]) {
              var capIdx = r * 8 + nc;
              if (b[capIdx] && b[capIdx].s === opp && b[capIdx].t === 'P') {
                out.push({ from: idx, to: diagIdx, epCap: capIdx });
              }
            }
          });
        }
      } else if (pc.t === 'N') {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            var ni = nr * 8 + nc;
            if (!b[ni] || b[ni].s === opp) out.push({ from: idx, to: ni });
          }
        });
      } else if (pc.t === 'B') { addRay([[-1,-1],[-1,1],[1,-1],[1,1]]); }
      else if (pc.t === 'R') { addRay([[-1,0],[1,0],[0,-1],[0,1]]); }
      else if (pc.t === 'Q') { addRay([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]); }
      else if (pc.t === 'K') {
        for (var dr = -1; dr <= 1; dr++) {
          for (var dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            var kr = r + dr, kc = c + dc;
            if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8) {
              var ki = kr * 8 + kc;
              if (!b[ki] || b[ki].s === opp) out.push({ from: idx, to: ki });
            }
          }
        }
        // Castling
        if (!pc.m && c === 4 && !isSquareAttacked(b, idx, opp)) {
          var rk = b[r * 8 + 7];
          if (rk && rk.s === s && rk.t === 'R' && !rk.m && !b[r * 8 + 5] && !b[r * 8 + 6] &&
              !isSquareAttacked(b, r * 8 + 5, opp) && !isSquareAttacked(b, r * 8 + 6, opp)) {
            out.push({ from: idx, to: r * 8 + 6, castle: 'K' });
          }
          var rq = b[r * 8];
          if (rq && rq.s === s && rq.t === 'R' && !rq.m && !b[r * 8 + 1] && !b[r * 8 + 2] && !b[r * 8 + 3] &&
              !isSquareAttacked(b, r * 8 + 3, opp) && !isSquareAttacked(b, r * 8 + 2, opp)) {
            out.push({ from: idx, to: r * 8 + 2, castle: 'Q' });
          }
        }
      }
      return out;
    }

    function legalMovesForSide(b, side, epSq) {
      var res = [];
      for (var i = 0; i < 64; i++) {
        if (!b[i] || b[i].s !== side) continue;
        var pm = pseudoMoves(b, i, epSq);
        for (var j = 0; j < pm.length; j++) {
          var nb = applyMoveSim(b, pm[j]);
          if (!isInCheck(nb, side)) res.push(pm[j]);
        }
      }
      return res;
    }

    function getTurnMoves() {
      if (!cachedTurnMoves) cachedTurnMoves = legalMovesForSide(board, turn, epTarget);
      return cachedTurnMoves;
    }

    function evalChess(b) {
      var sc = 0;
      for (var i = 0; i < 64; i++) {
        var pc = b[i];
        if (!pc) continue;
        var r = Math.floor(i / 8), c = i % 8;
        var center = (3.5 - Math.abs(c - 3.5)) * 5 + (3.5 - Math.abs(r - 3.5)) * 4;
        var advance = pc.t === 'P' ? (pc.s === 2 ? r * 8 : (7 - r) * 8) : 0;
        var v = VAL[pc.t] + (pc.t === 'K' ? 0 : center) + advance;
        sc += pc.s === 2 ? v : -v;
      }
      return sc;
    }

    function minimax(b, depth, alpha, beta, maxing, epSq) {
      var side = maxing ? 2 : 1;
      var moves = legalMovesForSide(b, side, epSq);
      if (moves.length === 0) {
        if (isInCheck(b, side)) return { move: null, score: maxing ? (-50000 - depth) : (50000 + depth) };
        return { move: null, score: 0 };
      }
      if (depth === 0) return { move: moves[0], score: evalChess(b) };
      // Order captures first for faster alpha-beta pruning
      moves.sort(function (a, m2) {
        return (b[m2.to] ? VAL[b[m2.to].t] : 0) - (b[a.to] ? VAL[b[a.to].t] : 0);
      });
      var best = { move: moves[0], score: maxing ? -Infinity : Infinity };
      for (var i = 0; i < moves.length; i++) {
        var mv = moves[i];
        var movedPc = b[mv.from];
        var nextEp = (movedPc && movedPc.t === 'P' && Math.abs(Math.floor(mv.to / 8) - Math.floor(mv.from / 8)) === 2)
          ? ((mv.from + mv.to) >> 1) : -1;
        var nb = applyMoveSim(b, mv);
        var r = minimax(nb, depth - 1, alpha, beta, !maxing, nextEp);
        if (maxing) {
          if (r.score > best.score) best = { move: mv, score: r.score };
          alpha = Math.max(alpha, best.score);
        } else {
          if (r.score < best.score) best = { move: mv, score: r.score };
          beta = Math.min(beta, best.score);
        }
        if (alpha >= beta) break;
      }
      return best;
    }

    function canInteract() {
      return !winner && !pendingPromo && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function executeMove(mv, fromNet) {
      if (winner || !mv || typeof mv.from !== 'number' || typeof mv.to !== 'number') return;
      if (fromNet && mode === 'online' && turn === mySide) return;
      // Strict legal-move validation (including for all online incoming packets!)
      var legalList = getTurnMoves();
      var verified = legalList.find(function (m) { return m.from === mv.from && m.to === mv.to; });
      if (!verified) return;
      var moveObj = { from: verified.from, to: verified.to, epCap: verified.epCap, castle: verified.castle };
      if (mv.promo === 'Q' || mv.promo === 'R' || mv.promo === 'B' || mv.promo === 'N') moveObj.promo = mv.promo;

      var movedPc = board[moveObj.from];
      var captured = !!board[moveObj.to] || moveObj.epCap >= 0;
      halfMoveClock = (captured || movedPc.t === 'P') ? 0 : (halfMoveClock + 1);
      epTarget = (movedPc.t === 'P' && Math.abs(Math.floor(moveObj.to / 8) - Math.floor(moveObj.from / 8)) === 2)
        ? ((moveObj.from + moveObj.to) >> 1) : -1;
      board = applyMoveSim(board, moveObj);
      lastMove = { from: moveObj.from, to: moveObj.to };
      selected = -1;
      pendingPromo = null;
      cachedTurnMoves = null;
      if (captured) DuoArena.SFX.hit(); else DuoArena.SFX.move();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'ch8_mv', mv: moveObj });

      var next = turn === 1 ? 2 : 1;
      var nextMoves = legalMovesForSide(board, next, epTarget);
      // An en passant square changes repetition only when that capture is legal.
      var legalEp = epTarget >= 0 && nextMoves.some(function (m) { return m.epCap >= 0; }) ? epTarget : -1;
      var pKey = positionKey(board, next, legalEp);
      posCounts[pKey] = (posCounts[pKey] || 0) + 1;
      inCheckSide = isInCheck(board, next) ? next : 0;

      if (nextMoves.length === 0) {
        winner = inCheckSide ? turn : 3;
        drawReason = inCheckSide ? '' : 'Hòa cờ (Hết nước đi hợp lệ)!';
        DuoArena.SFX.win();
      } else if (isInsufficientMaterial(board)) {
        winner = 3;
        drawReason = 'Hòa cờ (Không đủ lực lượng chiếu bí)!';
        DuoArena.SFX.win();
      } else if (posCounts[pKey] >= 3) {
        winner = 3;
        drawReason = 'Hòa cờ (Lặp lại thế cờ 3 lần)!';
        DuoArena.SFX.win();
      } else if (halfMoveClock >= 100) {
        winner = 3;
        drawReason = 'Hòa cờ (Luật 50 nước không ăn quân hoặc đi Tốt)!';
        DuoArena.SFX.win();
      } else {
        turn = next;
        cachedTurnMoves = nextMoves;
        if (inCheckSide) DuoArena.SFX.gem();
      }
      render();

      if (!winner && mode === 'ai' && turn === 2) {
        if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(function () {
          if (destroyed || winner || turn !== 2) return;
          var pick = minimax(board, 2, -Infinity, Infinity, true, epTarget).move;
          if (pick) executeMove(pick, true);
        }, 280);
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', !winner);
      if (promoBox) promoBox.classList.toggle('hidden', !pendingPromo);
      var tag1 = 'Trắng', tag2 = 'Đen';
      if (winner) {
        statusEl.textContent = winner === 3
          ? (drawReason || 'Hòa cờ!')
          : P.win(mode, winner, mySide, winner === 1 ? tag1 : tag2);
        statusEl.className = 'status-banner win';
      } else {
        var checkHint = inCheckSide === turn ? 'ĐANG BỊ CHIẾU!' : '';
        statusEl.textContent = P.turn(mode, turn, mySide, turn === 1 ? tag1 : tag2, checkHint);
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }

      var ok = canInteract();
      var destMap = {};
      if (ok && selected >= 0) {
        getTurnMoves().forEach(function (m) {
          if (m.from === selected) destMap[m.to] = m;
        });
      }
      var checkKing = inCheckSide ? kingPos(board, inCheckSide) : -1;

      for (var i = 0; i < 64; i++) {
        var r = Math.floor(i / 8), c = i % 8, pc = board[i], cell = cells[i];
        cell.className = 'chs-cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark') +
          (i === selected ? ' selected' : '') +
          (destMap[i] ? (pc ? ' capture' : ' movable') : '') +
          (lastMove && (lastMove.from === i || lastMove.to === i) ? ' last' : '') +
          (i === checkKing ? ' in-check' : '');
        var sig = pc ? (pc.s + pc.t) : '';
        if (cell.dataset.sig !== sig) {
          cell.innerHTML = pc ? ('<span class="chs-piece p' + pc.s + '">' + GLYPH[sig] + '</span>') : '';
          cell.dataset.sig = sig;
        }
      }
    }

    boardEl.addEventListener('click', function (e) {
      if (!canInteract()) return;
      var btn = e.target.closest('.chs-cell');
      if (!btn) return;
      var idx = Number(btn.dataset.idx);
      if (selected >= 0) {
        var found = getTurnMoves().find(function (m) { return m.from === selected && m.to === idx; });
        if (found) {
          var mPc = board[found.from];
          var dstR = Math.floor(found.to / 8);
          if (mPc && mPc.t === 'P' && (dstR === 0 || dstR === 7)) {
            pendingPromo = found;
            DuoArena.SFX.click();
            render();
            return;
          }
          executeMove(found, false);
          return;
        }
      }
      if (board[idx] && board[idx].s === turn) {
        selected = selected === idx ? -1 : idx;
        DuoArena.SFX.click();
        render();
      } else if (selected >= 0) {
        selected = -1; render();
      }
    });

    function updateChessSidesUI() {
      if (mode === 'online') {
        mySide = isHost ? (hostPlaysWhite ? 1 : 2) : (hostPlaysWhite ? 2 : 1);
        if (sidesEl) {
          sidesEl.textContent = (hostPlaysWhite ? 'Chủ phòng' : 'Khách') + ' (Trắng) · ' + (hostPlaysWhite ? 'Khách' : 'Chủ phòng') + ' (Đen)';
        }
      }
    }

    function restart(broadcast, swapSides, syncedHostWhite) {
      if (aiTimer) clearTimeout(aiTimer);
      if (mode === 'online') {
        if (typeof syncedHostWhite === 'boolean') {
          hostPlaysWhite = syncedHostWhite;
        } else if (swapSides) {
          hostPlaysWhite = !hostPlaysWhite;
        }
        updateChessSidesUI();
        if (swapSides || typeof syncedHostWhite === 'boolean') {
          DuoArena.toast('🔄 Đổi màu quân: ' + (mySide === 1 ? 'Bạn cầm Trắng (đi trước)!' : 'Bạn cầm Đen!'));
        }
      }
      initBoard();
      // Standard Chess rule: White (1) ALWAYS moves first
      turn = 1;
      render();
      if (broadcast && mode === 'online') {
        DuoArena.Net.send({ type: 'ch8_restart', hostWhite: hostPlaysWhite ? 1 : 0 });
      }
    }

    if (promoBox) {
      promoBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-chp]');
        if (!b || !pendingPromo) return;
        var mv = Object.assign({}, pendingPromo, { promo: b.dataset.chp });
        pendingPromo = null;
        executeMove(mv, false);
      });
    }
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true, true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'ch8_mv') executeMove(msg.mv, true);
        else if (msg.type === 'ch8_restart') {
          restart(false, false, typeof msg.hostWhite === 'number' ? !!msg.hostWhite : undefined);
        }
      });
    }

    updateChessSidesUI();
    initBoard(); render();
    return {
      restart: function () { restart(true, !!winner); },
      destroy: function () { destroyed = true; if (aiTimer) clearTimeout(aiTimer); }
    };
  };

  /* =========================================================================
     2. XẾP GẠCH ĐỐI KHÁNG / TETRIS BATTLE (2 KHUNG 10×20 · ĐẨY HÀNG RÁC · AI)
     ========================================================================= */
  DuoArena.createTetrisGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isGuest = mode === 'online' && netRole === 'guest';

    var COLS = 10, ROWS = 20, CELL = 24;
    var CW = COLS * CELL, CH = ROWS * CELL;
    var COLORS = [null, '#0ea5e9', '#eab308', '#a855f7', '#16a34a', '#ef4444', '#2563eb', '#f97316', '#64748b'];
    var SHAPES = [
      null,
      [[1,1,1,1]],
      [[2,2],[2,2]],
      [[0,3,0],[3,3,3]],
      [[0,4,4],[4,4,0]],
      [[5,5,0],[0,5,5]],
      [[6,0,0],[6,6,6]],
      [[0,0,7],[7,7,7]]
    ];

    function rotMat(mat) {
      var h = mat.length, w = mat[0].length, out = [];
      for (var c = 0; c < w; c++) {
        var row = [];
        for (var r = h - 1; r >= 0; r--) row.push(mat[r][c]);
        out.push(row);
      }
      return out;
    }

    function refillBag(st) {
      var bag = [1, 2, 3, 4, 5, 6, 7];
      for (var i = bag.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = bag[i]; bag[i] = bag[k]; bag[k] = t;
      }
      st.bag = bag;
    }

    function pullFromBag(st) {
      if (!st.bag || st.bag.length === 0) refillBag(st);
      return st.bag.pop();
    }

    function makeBoard() {
      var g = [];
      for (var r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(0));
      var st = { grid: g, bag: [], cur: null, nextId: 1, score: 0, lines: 0, dead: false, dropAcc: 0, pendingTrash: 0 };
      st.nextId = pullFromBag(st);
      spawnPiece(st);
      return st;
    }

    function collides(grid, mat, x, y) {
      for (var r = 0; r < mat.length; r++) {
        for (var c = 0; c < mat[r].length; c++) {
          if (!mat[r][c]) continue;
          var nx = x + c, ny = y + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && grid[ny][nx]) return true;
        }
      }
      return false;
    }

    function spawnPiece(st) {
      var id = st.nextId;
      st.nextId = pullFromBag(st);
      var mat = SHAPES[id].map(function (r) { return r.slice(); });
      var x = Math.floor((COLS - mat[0].length) / 2);
      st.cur = { id: id, mat: mat, x: x, y: -1 };
      if (collides(st.grid, mat, x, 0)) st.dead = true;
    }

    function addGarbage(st, count) {
      var overflow = false;
      for (var n = 0; n < count; n++) {
        if (st.grid[0].some(function (v) { return v !== 0; })) overflow = true;
        st.grid.shift();
        var row = new Array(COLS).fill(8);
        row[Math.floor(Math.random() * COLS)] = 0;
        st.grid.push(row);
      }
      if (overflow) { st.dead = true; return; }
      if (st.cur) {
        var shifted = 0;
        while (shifted < count && collides(st.grid, st.cur.mat, st.cur.x, st.cur.y)) {
          st.cur.y--;
          shifted++;
        }
        if (collides(st.grid, st.cur.mat, st.cur.x, st.cur.y)) st.dead = true;
      }
    }

    function lockPiece(st, oppSt, isLocalPlayer) {
      var p = st.cur;
      for (var r = 0; r < p.mat.length; r++) {
        for (var c = 0; c < p.mat[r].length; c++) {
          if (!p.mat[r][c]) continue;
          var ny = p.y + r, nx = p.x + c;
          if (ny < 0) { st.dead = true; return 0; }
          st.grid[ny][nx] = p.mat[r][c];
        }
      }
      var cleared = 0;
      for (var y = ROWS - 1; y >= 0; y--) {
        if (st.grid[y].every(function (v) { return v !== 0; })) {
          st.grid.splice(y, 1);
          st.grid.unshift(new Array(COLS).fill(0));
          cleared++; y++;
        }
      }
      if (cleared > 0) {
        st.lines += cleared;
        st.score += [0, 100, 300, 500, 800][cleared] || 800;
        if (isLocalPlayer) { if (cleared >= 3) DuoArena.SFX.gold(); else DuoArena.SFX.gem(); }
        var trash = cleared === 2 ? 1 : (cleared === 3 ? 2 : (cleared >= 4 ? 4 : 0));
        if (trash > 0) {
          if (mode === 'online') DuoArena.Net.send({ type: 'tt_trash', n: trash });
          else if (oppSt && !oppSt.dead) oppSt.pendingTrash += trash;
        }
      } else if (isLocalPlayer) {
        DuoArena.SFX.move();
      }
      if (st.pendingTrash > 0) {
        addGarbage(st, st.pendingTrash);
        st.pendingTrash = 0;
      }
      spawnPiece(st);
      return cleared;
    }

    function moveCur(st, dx, dy) {
      if (!st.cur || st.dead) return false;
      if (!collides(st.grid, st.cur.mat, st.cur.x + dx, st.cur.y + dy)) {
        st.cur.x += dx; st.cur.y += dy; return true;
      }
      return false;
    }

    function rotateCur(st) {
      if (!st.cur || st.dead) return;
      var rm = rotMat(st.cur.mat);
      var kicks = [0, -1, 1, -2, 2];
      for (var i = 0; i < kicks.length; i++) {
        if (!collides(st.grid, rm, st.cur.x + kicks[i], st.cur.y)) {
          st.cur.mat = rm; st.cur.x += kicks[i];
          DuoArena.SFX.click();
          return;
        }
      }
    }

    function hardDrop(st, oppSt, isLocalPlayer) {
      if (!st.cur || st.dead) return;
      while (moveCur(st, 0, 1)) {}
      lockPiece(st, oppSt, isLocalPlayer);
    }

    // Smart AI chooses best rotation & column minimizing height & holes
    function computeAIPlan(st) {
      if (!st.cur) return null;
      var best = null, bestSc = -1e9;
      var mat = st.cur.mat;
      for (var rot = 0; rot < 4; rot++) {
        var w = mat[0].length;
        for (var x = 0; x <= COLS - w; x++) {
          var y = -1;
          while (!collides(st.grid, mat, x, y + 1)) y++;
          if (y < 0) continue;
          // Evaluate resulting board
          var sim = st.grid.map(function (row) { return row.slice(); });
          for (var r = 0; r < mat.length; r++) {
            for (var c = 0; c < mat[r].length; c++) {
              if (mat[r][c] && y + r >= 0) sim[y + r][x + c] = mat[r][c];
            }
          }
          var cleared = 0, holes = 0, aggH = 0, bump = 0, prevH = -1;
          for (var rr = 0; rr < ROWS; rr++) if (sim[rr].every(function (v) { return v !== 0; })) cleared++;
          for (var cc = 0; cc < COLS; cc++) {
            var found = false, colH = 0;
            for (var r2 = 0; r2 < ROWS; r2++) {
              if (sim[r2][cc]) { if (!found) { found = true; colH = ROWS - r2; } }
              else if (found) holes++;
            }
            aggH += colH;
            if (prevH >= 0) bump += Math.abs(colH - prevH);
            prevH = colH;
          }
          var sc = cleared * 78 - holes * 36 - aggH * 3.8 - bump * 2.2 + Math.random() * 1.5;
          if (sc > bestSc) { bestSc = sc; best = { rot: rot, x: x }; }
        }
        mat = rotMat(mat);
      }
      return best;
    }

    var b1 = makeBoard(), b2 = makeBoard();
    var winner = 0, destroyed = false, rafId = 0, lastT = 0, aiAcc = 0, netAcc = 0, aiPlan = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + P.name(mode, 1) + ': <strong id="tt-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + P.name(mode, 2) + ': <strong id="tt-s2">0</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner" id="tt-status">' +
              (mode === 'local' ? 'Người chơi 1: WASD + Space · Người chơi 2: Mũi tên + Enter' : 'Di chuyển: A D / ← → · Xoay: W / ↑ · Thả nhanh: Space') +
            '</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="tt-rematch">Đấu lại ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="tt-arena">' +
          '<div class="tt-panel p1">' +
            '<div class="tt-head"><strong>' + P.name(mode, 1) + '</strong><span id="tt-l1">0 hàng</span></div>' +
            '<canvas class="tt-canvas" id="tt-c1" width="' + CW + '" height="' + CH + '"></canvas>' +
          '</div>' +
          '<div class="tt-panel p2">' +
            '<div class="tt-head"><strong>' + P.name(mode, 2) + '</strong><span id="tt-l2">0 hàng</span></div>' +
            '<canvas class="tt-canvas" id="tt-c2" width="' + CW + '" height="' + CH + '"></canvas>' +
          '</div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls dual-tetris">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn fire" data-ttwho="1" data-ttact="left">◀</button>' +
                '<button type="button" class="touch-btn fire" data-ttwho="1" data-ttact="rot">↻</button>' +
                '<button type="button" class="touch-btn fire" data-ttwho="1" data-ttact="right">▶</button>' +
                '<button type="button" class="touch-btn fire" data-ttwho="1" data-ttact="drop">⬇</button>' +
              '</div>' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn water" data-ttwho="2" data-ttact="left">◀</button>' +
                '<button type="button" class="touch-btn water" data-ttwho="2" data-ttact="rot">↻</button>' +
                '<button type="button" class="touch-btn water" data-ttwho="2" data-ttact="right">▶</button>' +
                '<button type="button" class="touch-btn water" data-ttwho="2" data-ttact="drop">⬇</button>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls single-player">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn fire" data-ttact="left">◀</button>' +
                '<button type="button" class="touch-btn fire" data-ttact="rot">↻</button>' +
                '<button type="button" class="touch-btn fire" data-ttact="right">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big" data-ttact="drop">⬇ THẢ</button>' +
            '</div>') +
      '</div>';

    var ttCv1 = container.querySelector('#tt-c1');
    var ttCv2 = container.querySelector('#tt-c2');
    var c1 = ttCv1.getContext('2d', { alpha: false });
    var c2 = ttCv2.getContext('2d', { alpha: false });
    DuoArena.setupHiDPI(ttCv1, c1, CW, CH, { skipStyle: true });
    DuoArena.setupHiDPI(ttCv2, c2, CW, CH, { skipStyle: true });
    var s1El = container.querySelector('#tt-s1');
    var s2El = container.querySelector('#tt-s2');
    var l1El = container.querySelector('#tt-l1');
    var l2El = container.querySelector('#tt-l2');
    var statusEl = container.querySelector('#tt-status');
    var rematchBtn = container.querySelector('#tt-rematch');

    function drawBoard(ctx, st) {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = 'rgba(148,163,184,0.09)'; ctx.lineWidth = 1;
      for (var gx = CELL; gx < CW; gx += CELL) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, CH); ctx.stroke(); }
      for (var gy = CELL; gy < CH; gy += CELL) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CW, gy); ctx.stroke(); }

      function drawCell(x, y, val, alpha) {
        if (y < 0) return;
        ctx.save(); ctx.globalAlpha = alpha || 1;
        ctx.fillStyle = COLORS[val] || '#94a3b8';
        ctx.beginPath(); ctx.roundRect(x * CELL + 1.5, y * CELL + 1.5, CELL - 3, CELL - 3, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.fillRect(x * CELL + 3, y * CELL + 3, CELL - 6, 4);
        ctx.restore();
      }

      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          if (st.grid[r][c]) drawCell(c, r, st.grid[r][c], 1);
        }
      }
      if (st.cur && !st.dead) {
        // Ghost drop preview
        var gy2 = st.cur.y;
        while (!collides(st.grid, st.cur.mat, st.cur.x, gy2 + 1)) gy2++;
        for (var gr = 0; gr < st.cur.mat.length; gr++) {
          for (var gc = 0; gc < st.cur.mat[gr].length; gc++) {
            if (st.cur.mat[gr][gc]) {
              drawCell(st.cur.x + gc, gy2 + gr, st.cur.mat[gr][gc], 0.22);
              drawCell(st.cur.x + gc, st.cur.y + gr, st.cur.mat[gr][gc], 1);
            }
          }
        }
      }
      // Compact Next-Piece indicator in top-right corner
      if (st.nextId && SHAPES[st.nextId] && !st.dead) {
        var nm = SHAPES[st.nextId], ns = 9;
        var bw = nm[0].length * ns + 10, bh = nm.length * ns + 10;
        var bx = CW - bw - 6, by = 6;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = COLORS[st.nextId];
        for (var nr = 0; nr < nm.length; nr++) {
          for (var nc = 0; nc < nm[nr].length; nc++) {
            if (nm[nr][nc]) ctx.fillRect(bx + 5 + nc * ns, by + 5 + nr * ns, ns - 1, ns - 1);
          }
        }
        ctx.restore();
      }
      if (st.dead) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'; ctx.fillRect(0, 0, CW, CH);
        ctx.fillStyle = '#fda4af'; ctx.font = '800 24px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ĐẦY KHUNG', CW / 2, CH / 2);
      }
    }

    function finishMatch(w) {
      if (winner) return;
      winner = w;
      DuoArena.SFX.win();
      statusEl.textContent = P.win(mode, w, isGuest ? 2 : 1);
      statusEl.className = 'status-banner win';
      rematchBtn.classList.remove('hidden');
    }

    function myBoard() { return isGuest ? b2 : b1; }
    function oppBoard() { return isGuest ? b1 : b2; }

    function doAct(st, opp, act, playSfx) {
      if (winner || st.dead) return;
      if (act === 'left') moveCur(st, -1, 0);
      else if (act === 'right') moveCur(st, 1, 0);
      else if (act === 'down') { if (moveCur(st, 0, 1)) st.dropAcc = 0; else lockPiece(st, opp, playSfx); }
      else if (act === 'rot') rotateCur(st);
      else if (act === 'drop') hardDrop(st, opp, playSfx);
    }

    var keys = {};
    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (winner) return;
        if (mode === 'local') {
          if (code === 'KeyA') doAct(b1, b2, 'left', true);
          else if (code === 'KeyD') doAct(b1, b2, 'right', true);
          else if (code === 'KeyS') doAct(b1, b2, 'down', true);
          else if (code === 'KeyW') doAct(b1, b2, 'rot', true);
          else if (code === 'Space') doAct(b1, b2, 'drop', true);
          else if (code === 'ArrowLeft') doAct(b2, b1, 'left', true);
          else if (code === 'ArrowRight') doAct(b2, b1, 'right', true);
          else if (code === 'ArrowDown') doAct(b2, b1, 'down', true);
          else if (code === 'ArrowUp') doAct(b2, b1, 'rot', true);
          else if (code === 'Enter') doAct(b2, b1, 'drop', true);
        } else {
          var mb = myBoard(), ob = oppBoard();
          if (code === 'KeyA' || code === 'ArrowLeft') doAct(mb, ob, 'left', true);
          else if (code === 'KeyD' || code === 'ArrowRight') doAct(mb, ob, 'right', true);
          else if (code === 'KeyS' || code === 'ArrowDown') doAct(mb, ob, 'down', true);
          else if (code === 'KeyW' || code === 'ArrowUp') doAct(mb, ob, 'rot', true);
          else if (code === 'Space' || code === 'Enter') doAct(mb, ob, 'drop', true);
        }
      }
    });

    container.querySelectorAll('[data-ttact]').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (mode === 'local') {
          var who = Number(btn.dataset.ttwho || 1);
          doAct(who === 2 ? b2 : b1, who === 2 ? b1 : b2, btn.dataset.ttact, true);
        } else {
          doAct(myBoard(), oppBoard(), btn.dataset.ttact, true);
        }
      });
    });

    function restart(broadcast) {
      b1 = makeBoard(); b2 = makeBoard(); winner = 0; aiPlan = null; aiAcc = 0;
      rematchBtn.classList.add('hidden');
      statusEl.className = 'status-banner';
      statusEl.textContent = mode === 'local' ? 'Người chơi 1: WASD + Space · Người chơi 2: Mũi tên + Enter' : 'Di chuyển: A D / ← → · Xoay: W / ↑ · Thả nhanh: Space';
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'tt_restart' });
    }
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'tt_sync') {
          var ob = oppBoard();
          ob.grid = msg.g || ob.grid; ob.score = msg.sc || 0; ob.lines = msg.ln || 0; ob.dead = !!msg.dead; ob.cur = msg.cur || null;
          if (msg.nx) ob.nextId = msg.nx;
          if (ob.dead && !winner) finishMatch(isGuest ? 2 : 1);
        } else if (msg.type === 'tt_trash') {
          myBoard().pendingTrash += msg.n || 1;
          DuoArena.SFX.hit();
          DuoArena.toast('Đối thủ vừa đẩy +' + (msg.n || 1) + ' hàng rác sang sân bạn!', true);
        } else if (msg.type === 'tt_restart') {
          restart(false);
        }
      });
    }

    var lastS1 = -1, lastS2 = -1, lastL1 = -1, lastL2 = -1;
    function dropDelay(st) { return Math.max(0.14, 0.56 - st.lines * 0.012); }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (!winner) {
        if (mode === 'online') {
          var mb = myBoard();
          mb.dropAcc += dt;
          if (mb.dropAcc >= dropDelay(mb)) {
            mb.dropAcc = 0;
            if (!moveCur(mb, 0, 1)) lockPiece(mb, null, true);
          }
          if (mb.dead) finishMatch(isGuest ? 1 : 2);
          netAcc += dt;
          if (mb.dead || netAcc >= 0.12) {
            netAcc = 0;
            DuoArena.Net.send({ type: 'tt_sync', g: mb.grid, sc: mb.score, ln: mb.lines, nx: mb.nextId, dead: mb.dead ? 1 : 0, cur: mb.cur, force: mb.dead ? 1 : 0 });
          }
        } else {
          b1.dropAcc += dt;
          if (b1.dropAcc >= dropDelay(b1)) { b1.dropAcc = 0; if (!moveCur(b1, 0, 1)) lockPiece(b1, b2, true); }

          if (mode === 'local') {
            b2.dropAcc += dt;
            if (b2.dropAcc >= dropDelay(b2)) { b2.dropAcc = 0; if (!moveCur(b2, 0, 1)) lockPiece(b2, b1, true); }
          } else {
            // AI board
            aiAcc += dt;
            if (aiAcc >= 0.16 && !b2.dead) {
              aiAcc = 0;
              if (!aiPlan) aiPlan = computeAIPlan(b2);
              if (aiPlan) {
                if (aiPlan.rot > 0) { rotateCur(b2); aiPlan.rot--; }
                else if (b2.cur.x < aiPlan.x && moveCur(b2, 1, 0)) {}
                else if (b2.cur.x > aiPlan.x && moveCur(b2, -1, 0)) {}
                else { hardDrop(b2, b1, false); aiPlan = null; }
              } else {
                hardDrop(b2, b1, false);
              }
            }
          }
          if (b1.dead && !winner) finishMatch(2);
          else if (b2.dead && !winner) finishMatch(1);
        }
      }

      if (b1.score !== lastS1) { lastS1 = b1.score; s1El.textContent = String(b1.score); }
      if (b2.score !== lastS2) { lastS2 = b2.score; s2El.textContent = String(b2.score); }
      if (b1.lines !== lastL1) { lastL1 = b1.lines; l1El.textContent = b1.lines + ' hàng'; }
      if (b2.lines !== lastL2) { lastL2 = b2.lines; l2El.textContent = b2.lines + ' hàng'; }
      drawBoard(c1, b1); drawBoard(c2, b2);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () { destroyed = true; cancelAnimationFrame(rafId); keyCtrl.destroy(); }
    };
  };

  /* =========================================================================
     3. BẮN BI BÀN GỖ / CARROM POCKET (VẬT LÝ 2D · KÉO-THẢ NGẮM LỰC · AI)
     ========================================================================= */
  DuoArena.createCarromGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var mySide = mode === 'online' ? (isHost ? 1 : 2) : 1;

    var SZ = 560, PAD = 30, POCKET_R = 23, DISC_R = 14, STRIKER_R = 18;
    var POCKETS = [[PAD + 14, PAD + 14], [SZ - PAD - 14, PAD + 14], [PAD + 14, SZ - PAD - 14], [SZ - PAD - 14, SZ - PAD - 14]];

    var discs = []; // { x, y, vx, vy, r, kind: 'p1'|'p2'|'queen'|'striker', alive }
    var s1 = 0, s2 = 0, firstTurn = 1, turn = 1, winner = 0, rollingTurn = true;
    var moving = false, awaitingSettle = false, scoredThisShot = false, ownPocketedThisShot = false, queenPocketedThisShot = false, fouledThisShot = false;
    var queenPending = 0, queenCoveredBy = 0;
    var dragging = false, dragX = 0, dragY = 0;
    var destroyed = false, rafId = 0, lastT = 0, accum = 0, aiTimer = null, settleSyncTimer = null, settleSyncTries = 0;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(249,115,22,0.5)">' + P.name(mode, 1, 'Cam') + ': <strong id="cm-s1">0</strong></span>' +
            '<span class="pill-stat" style="border-color:rgba(56,189,248,0.5)">' + P.name(mode, 2, 'Xanh') + ': <strong id="cm-s2">0</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="cm-status">Kéo ngược bi Cái trắng để ngắm &amp; bắn!</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="cm-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap carrom-wrap" id="cm-wrap"><canvas id="cm-canvas"></canvas></div>' +
      '</div>';

    var canvas = container.querySelector('#cm-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var s1El = container.querySelector('#cm-s1');
    var s2El = container.querySelector('#cm-s2');
    var statusEl = container.querySelector('#cm-status');
    var rematchBtn = container.querySelector('#cm-rematch');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#cm-wrap'), SZ, SZ, { hasControls: false, maxScale: 1.07, mobileReserve: 175 });
    }

    function striker() { return discs[0]; }

    function placeStrikerForTurn() {
      var st = striker();
      st.alive = true; st.vx = 0; st.vy = 0;
      st.x = SZ / 2;
      st.y = turn === 1 ? (SZ - PAD - 78) : (PAD + 78);
      // Shift slightly if overlapping another disc
      for (var tries = 0; tries < 7; tries++) {
        var overlap = false;
        for (var i = 1; i < discs.length; i++) {
          if (discs[i].alive && Math.hypot(discs[i].x - st.x, discs[i].y - st.y) < st.r + discs[i].r + 2) { overlap = true; break; }
        }
        if (!overlap) break;
        st.x = SZ / 2 + (tries % 2 === 0 ? 1 : -1) * Math.ceil((tries + 1) / 2) * 34;
      }
    }

    function setupDiscs() {
      discs = [{ x: SZ / 2, y: SZ - PAD - 78, vx: 0, vy: 0, r: STRIKER_R, kind: 'striker', alive: true }];
      // Red Queen in exact center
      discs.push({ x: SZ / 2, y: SZ / 2, vx: 0, vy: 0, r: DISC_R, kind: 'queen', alive: true });
      // 6 inner ring discs (alternating p1 / p2) + 4 outer
      for (var i = 0; i < 6; i++) {
        var ang = (i * Math.PI) / 3;
        discs.push({ x: SZ / 2 + Math.cos(ang) * 32, y: SZ / 2 + Math.sin(ang) * 32, vx: 0, vy: 0, r: DISC_R, kind: i % 2 === 0 ? 'p1' : 'p2', alive: true });
      }
      for (var j = 0; j < 4; j++) {
        var a2 = (j * Math.PI) / 2 + Math.PI / 4;
        discs.push({ x: SZ / 2 + Math.cos(a2) * 62, y: SZ / 2 + Math.sin(a2) * 62, vx: 0, vy: 0, r: DISC_R, kind: j % 2 === 0 ? 'p2' : 'p1', alive: true });
      }
      if (settleSyncTimer) { clearTimeout(settleSyncTimer); settleSyncTimer = null; }
      settleSyncTries = 0;
      s1 = 0; s2 = 0; winner = 0; moving = false; awaitingSettle = false; dragging = false;
      queenPending = 0; queenCoveredBy = 0;
    }

    function respawnQueen() {
      var q = discs[1];
      if (!q || q.kind !== 'queen') return;
      q.alive = true; q.vx = 0; q.vy = 0; q.x = SZ / 2; q.y = SZ / 2;
      for (var tries = 0; tries < 10; tries++) {
        var ov = false;
        for (var i = 0; i < discs.length; i++) {
          if (i !== 1 && discs[i].alive && Math.hypot(discs[i].x - q.x, discs[i].y - q.y) < q.r + discs[i].r + 2) { ov = true; break; }
        }
        if (!ov) break;
        var ang = tries * 0.9;
        q.x = SZ / 2 + Math.cos(ang) * (24 + tries * 6);
        q.y = SZ / 2 + Math.sin(ang) * (24 + tries * 6);
      }
    }

    function canShoot() {
      return !winner && !moving && !awaitingSettle && !rollingTurn && (mode === 'local' || (mode === 'ai' && turn === 1) || (mode === 'online' && turn === mySide));
    }

    function updateHUD() {
      s1El.textContent = String(s1); s2El.textContent = String(s2);
      rematchBtn.classList.toggle('hidden', !winner);
      if (winner) {
        statusEl.textContent = P.win(mode, winner, mySide, winner === 1 ? 'Cam' : 'Xanh', s1 + ' - ' + s2);
        statusEl.className = 'status-banner win';
      } else {
        var qHint = queenPending === turn ? '👑 Bắn rơi 1 bi nhà để COVER Nữ Hoàng (+3đ)!' : 'Kéo bi Cái trắng để bắn';
        statusEl.textContent = P.turn(mode, turn, mySide, turn === 1 ? 'Cam' : 'Xanh', qHint);
        statusEl.className = 'status-banner ' + (turn === 1 ? 'p1' : 'p2');
      }
    }

    function shootStriker(vx, vy, fromNet) {
      if (moving || winner || rollingTurn) return;
      var st = striker();
      st.vx = vx; st.vy = vy;
      moving = true; scoredThisShot = false; ownPocketedThisShot = false; queenPocketedThisShot = false; fouledThisShot = false; dragging = false;
      DuoArena.SFX.puck();
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'cm_shot', vx: Math.round(vx), vy: Math.round(vy), sx: Math.round(st.x), sy: Math.round(st.y) });
    }

    function runAIShot() {
      if (winner || moving || turn !== 2) return;
      var st = striker();
      var targets = discs.filter(function (d) { return d.alive && (d.kind === 'p2' || d.kind === 'queen'); });
      if (targets.length === 0) targets = discs.filter(function (d) { return d.alive && d.kind !== 'striker'; });
      if (targets.length === 0) return;

      var bestShot = null, bestSc = -1e9;
      targets.forEach(function (t) {
        POCKETS.forEach(function (pk) {
          var pdx = pk[0] - t.x, pdy = pk[1] - t.y, pdist = Math.hypot(pdx, pdy) || 1;
          var aimX = t.x - (pdx / pdist) * (t.r + st.r - 2);
          var aimY = t.y - (pdy / pdist) * (t.r + st.r - 2);
          var sdx = aimX - st.x, sdy = aimY - st.y, sdist = Math.hypot(sdx, sdy) || 1;
          var align = (sdx * pdx + sdy * pdy) / (sdist * pdist);
          var sc = align * 120 - pdist * 0.14 + (t.kind === 'queen' ? 22 : 0) + Math.random() * 8;
          if (sc > bestSc) {
            bestSc = sc;
            var pwr = Math.min(920, Math.max(480, (sdist + pdist) * 1.45));
            bestShot = { vx: (sdx / sdist) * pwr, vy: (sdy / sdist) * pwr };
          }
        });
      });
      if (bestShot) shootStriker(bestShot.vx, bestShot.vy, true);
    }

    function stepPhysics(dt) {
      if (!moving) return;
      var sub = 3, sdt = dt / sub, anyMoving = false;
      for (var step = 0; step < sub; step++) {
        for (var i = 0; i < discs.length; i++) {
          var a = discs[i];
          if (!a.alive) continue;
          a.x += a.vx * sdt; a.y += a.vy * sdt;
          var damp = Math.pow(0.24, sdt);
          a.vx *= damp; a.vy *= damp;
          if (Math.hypot(a.vx, a.vy) < 9) { a.vx = 0; a.vy = 0; }
          else anyMoving = true;

          // Wall bounce
          if (a.x < PAD + a.r) { a.x = PAD + a.r; a.vx = Math.abs(a.vx) * 0.84; DuoArena.SFX.puck(); }
          if (a.x > SZ - PAD - a.r) { a.x = SZ - PAD - a.r; a.vx = -Math.abs(a.vx) * 0.84; DuoArena.SFX.puck(); }
          if (a.y < PAD + a.r) { a.y = PAD + a.r; a.vy = Math.abs(a.vy) * 0.84; DuoArena.SFX.puck(); }
          if (a.y > SZ - PAD - a.r) { a.y = SZ - PAD - a.r; a.vy = -Math.abs(a.vy) * 0.84; DuoArena.SFX.puck(); }

          // Pocket check
          for (var p = 0; p < 4; p++) {
            if (Math.hypot(a.x - POCKETS[p][0], a.y - POCKETS[p][1]) < POCKET_R) {
              a.alive = false; a.vx = 0; a.vy = 0;
              if (a.kind === 'striker') {
                fouledThisShot = true; DuoArena.SFX.die();
              } else if (a.kind === 'queen') {
                queenPocketedThisShot = true; queenPending = turn; scoredThisShot = true;
                DuoArena.SFX.gem();
              } else if (a.kind === 'p1') {
                s1 += 1; if (turn === 1) { scoredThisShot = true; ownPocketedThisShot = true; } DuoArena.SFX.gem();
              } else if (a.kind === 'p2') {
                s2 += 1; if (turn === 2) { scoredThisShot = true; ownPocketedThisShot = true; } DuoArena.SFX.gem();
              }
              break;
            }
          }
        }
        // Disc-to-disc elastic collisions
        for (var m = 0; m < discs.length; m++) {
          var da = discs[m]; if (!da.alive) continue;
          for (var n = m + 1; n < discs.length; n++) {
            var db = discs[n]; if (!db.alive) continue;
            var dx = db.x - da.x, dy = db.y - da.y, dist = Math.hypot(dx, dy), minD = da.r + db.r;
            if (dist < minD && dist > 0.001) {
              var nx = dx / dist, ny = dy / dist, ov = (minD - dist) * 0.51;
              da.x -= nx * ov; da.y -= ny * ov; db.x += nx * ov; db.y += ny * ov;
              var vn = (db.vx - da.vx) * nx + (db.vy - da.vy) * ny;
              if (vn < 0) {
                var imp = -1.85 * vn * 0.5;
                da.vx -= nx * imp; da.vy -= ny * imp;
                db.vx += nx * imp; db.vy += ny * imp;
                if (Math.abs(vn) > 60) DuoArena.SFX.puck();
              }
            }
          }
        }
      }

      function sendHostSettle(withFoul, qMsg) {
        if (!isHost) return;
        DuoArena.Net.send({
          type: 'cm_settle', s1: s1, s2: s2, turn: turn, win: winner, foul: withFoul ? 1 : 0,
          qp: queenPending, qcb: queenCoveredBy, qm: qMsg || '',
          ds: discs.map(function (d) { return [Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, d.alive ? 1 : 0]; })
        });
      }

      if (!anyMoving) {
        moving = false;
        if (mode === 'online' && !isHost) {
          // Wait for Host's authoritative cm_settle; auto-request sync if packet dropped on brief WS reconnect
          awaitingSettle = true;
          settleSyncTries = 0;
          if (settleSyncTimer) clearTimeout(settleSyncTimer);
          function askSettleSync() {
            if (destroyed || !awaitingSettle || settleSyncTries >= 5) { settleSyncTimer = null; return; }
            settleSyncTries++;
            DuoArena.Net.send({ type: 'cm_sync_req' });
            settleSyncTimer = setTimeout(askSettleSync, 1800);
          }
          settleSyncTimer = setTimeout(askSettleSync, 1800);
          return;
        }
        var qToast = '';
        if (fouledThisShot) {
          if (turn === 1) s1 = Math.max(0, s1 - 1); else s2 = Math.max(0, s2 - 1);
          if (queenPending === turn) {
            queenPending = 0;
            respawnQueen();
            qToast = '⚠️ Rơi bi Cái! Nữ Hoàng Đỏ trở về tâm bàn!';
          }
          DuoArena.toast(qToast || '⚠️ Rơi bi Cái! (-1 điểm & mất lượt)', true);
        } else if (queenPending === turn) {
          if (ownPocketedThisShot) {
            if (turn === 1) s1 += 3; else s2 += 3;
            queenCoveredBy = turn;
            queenPending = 0;
            scoredThisShot = true;
            qToast = '👑 Cover Nữ Hoàng thành công! (+3 điểm)';
            DuoArena.SFX.win();
            DuoArena.toast(qToast);
          } else if (queenPocketedThisShot) {
            scoredThisShot = true;
            qToast = '👑 Ăn Nữ Hoàng! Hãy bắn rơi 1 bi nhà ở lượt này để Cover (+3đ)!';
            DuoArena.toast(qToast);
          } else {
            queenPending = 0;
            respawnQueen();
            scoredThisShot = false;
            qToast = '👑 Chưa Cover được Nữ Hoàng — Bi Đỏ trở lại tâm bàn!';
            DuoArena.toast(qToast, true);
          }
        }
        var rem1 = discs.filter(function (d) { return d.alive && d.kind === 'p1'; }).length;
        var rem2 = discs.filter(function (d) { return d.alive && d.kind === 'p2'; }).length;
        var remQ = discs.filter(function (d) { return d.alive && d.kind === 'queen'; }).length;
        if (queenPending === 0 && (((rem1 === 0 || rem2 === 0) && remQ === 0) || (rem1 === 0 && rem2 === 0))) {
          winner = s1 > s2 ? 1 : (s2 > s1 ? 2 : 3);
          DuoArena.SFX.win();
        } else {
          if (fouledThisShot || !scoredThisShot) turn = turn === 1 ? 2 : 1;
          placeStrikerForTurn();
        }
        if (isHost) sendHostSettle(fouledThisShot, qToast);
        updateHUD();
        if (!winner && mode === 'ai' && turn === 2) if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(runAIShot, 520);
      }
    }

    var _cmOff = DuoArena.createOffscreen(SZ, SZ, { alpha: false });
    var cmBgCache = _cmOff.canvas;
    (function bakeCarromBoard() {
      var cc = _cmOff.ctx;
      cc.fillStyle = '#5c3418'; cc.fillRect(0, 0, SZ, SZ);
      var surf = cc.createRadialGradient(SZ / 2, SZ / 2, 40, SZ / 2, SZ / 2, 340);
      surf.addColorStop(0, '#f8ebd2'); surf.addColorStop(1, '#e7cf9e');
      cc.fillStyle = surf;
      cc.beginPath(); cc.roundRect(PAD, PAD, SZ - PAD * 2, SZ - PAD * 2, 16); cc.fill();
      cc.strokeStyle = '#8b5a2b'; cc.lineWidth = 3; cc.stroke();
      cc.strokeStyle = 'rgba(180, 83, 9, 0.35)'; cc.lineWidth = 2;
      cc.beginPath(); cc.arc(SZ / 2, SZ / 2, 68, 0, Math.PI * 2); cc.stroke();
      cc.beginPath(); cc.arc(SZ / 2, SZ / 2, 18, 0, Math.PI * 2); cc.stroke();
      cc.beginPath();
      cc.moveTo(PAD + 70, PAD + 78); cc.lineTo(SZ - PAD - 70, PAD + 78);
      cc.moveTo(PAD + 70, SZ - PAD - 78); cc.lineTo(SZ - PAD - 70, SZ - PAD - 78);
      cc.stroke();
      POCKETS.forEach(function (pk) {
        cc.fillStyle = '#1c120a';
        cc.beginPath(); cc.arc(pk[0], pk[1], POCKET_R, 0, Math.PI * 2); cc.fill();
        cc.strokeStyle = '#92400e'; cc.lineWidth = 2.5; cc.stroke();
      });
    })();

    function render() {
      ctx.drawImage(cmBgCache, 0, 0, SZ, SZ);

      // Aim guide while dragging striker
      if (dragging && canShoot()) {
        var st = striker();
        var dx = st.x - dragX, dy = st.y - dragY;
        var len = Math.min(165, Math.hypot(dx, dy));
        if (len > 10) {
          var ang = Math.atan2(dy, dx);
          ctx.save();
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x + Math.cos(ang) * len * 1.4, st.y + Math.sin(ang) * len * 1.4); ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(234, 88, 12, 0.45)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(st.x, st.y, Math.max(24, len * 0.45), 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }

      // Discs
      discs.forEach(function (d) {
        if (!d.alive) return;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.arc(d.x + 2, d.y + 3, d.r, 0, Math.PI * 2); ctx.fill();
        var fill = d.kind === 'striker' ? '#ffffff' : (d.kind === 'queen' ? '#dc2626' : (d.kind === 'p1' ? '#ea580c' : '#0284c7'));
        var rim = d.kind === 'striker' ? '#334155' : '#fef3c7';
        ctx.fillStyle = fill; ctx.strokeStyle = rim; ctx.lineWidth = d.kind === 'striker' ? 3.5 : 2.5;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (d.kind === 'striker') {
          ctx.strokeStyle = turn === 1 ? '#ea580c' : '#0284c7'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.52, 0, Math.PI * 2); ctx.stroke();
        } else if (d.kind === 'queen') {
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
    }

    function toLocal(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * SZ, y: ((e.clientY - rect.top) / rect.height) * SZ };
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (!canShoot()) return;
      var pt = toLocal(e), st = striker();
      if (Math.hypot(pt.x - st.x, pt.y - st.y) <= 58) {
        e.preventDefault();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        dragging = true; dragX = pt.x; dragY = pt.y;
        return;
      }
      // Tap along own baseline to reposition striker horizontally before aiming
      var baseY = turn === 1 ? (SZ - PAD - 78) : (PAD + 78);
      if (Math.abs(pt.y - baseY) <= 34 && pt.x >= PAD + 70 && pt.x <= SZ - PAD - 70) {
        var blocked = false;
        for (var i = 1; i < discs.length; i++) {
          if (discs[i].alive && Math.hypot(discs[i].x - pt.x, discs[i].y - baseY) < st.r + discs[i].r + 2) { blocked = true; break; }
        }
        if (!blocked) {
          st.x = pt.x; st.y = baseY;
          DuoArena.SFX.click();
        }
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var pt = toLocal(e); dragX = pt.x; dragY = pt.y;
    });
    canvas.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      var st = striker(), dx = st.x - dragX, dy = st.y - dragY, len = Math.hypot(dx, dy);
      if (len < 12) return;
      var power = Math.min(165, len) * 6.2;
      shootStriker((dx / len) * power, (dy / len) * power, false);
    });
    canvas.addEventListener('pointercancel', function () { dragging = false; });

    function restart(broadcast, startTurn, alternateTurn) {
      if (aiTimer) clearTimeout(aiTimer);
      setupDiscs();
      if (alternateTurn && !startTurn) firstTurn = turnIntro.alternate(true);
      else if (startTurn) { firstTurn = startTurn; turnIntro.setStarter(firstTurn, false); }
      turn = firstTurn;
      placeStrikerForTurn();
      updateHUD();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'cm_restart', startTurn: turn });
      if (!rollingTurn && mode === 'ai' && turn === 2) if (aiTimer) clearTimeout(aiTimer); aiTimer = setTimeout(runAIShot, 520);
    }

    var turnIntro = DuoArena.createTurnIntro({
      mode: mode, isHost: isHost, prefix: 'cm',
      p1Label: P.name(mode, 1, 'Cam'),
      p2Label: P.name(mode, 2, 'Xanh'),
      onDone: function (w) { firstTurn = w; rollingTurn = false; restart(false, w, false); }
    });

    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true, null, true); };
    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (turnIntro.handleMessage(msg)) return;
        if (msg.type === 'cm_shot') {
          if (turn === mySide || !Number.isFinite(msg.vx) || !Number.isFinite(msg.vy)) return;
          var st = striker();
          if (typeof msg.sx === 'number' && Number.isFinite(msg.sx)) { st.x = Math.max(PAD + 40, Math.min(SZ - PAD - 40, msg.sx)); }
          if (typeof msg.sy === 'number' && Number.isFinite(msg.sy)) { st.y = Math.max(PAD + 40, Math.min(SZ - PAD - 40, msg.sy)); }
          var mag = Math.hypot(msg.vx, msg.vy);
          var cap = 1100;
          var svx = mag > cap ? (msg.vx / mag) * cap : msg.vx;
          var svy = mag > cap ? (msg.vy / mag) * cap : msg.vy;
          shootStriker(svx, svy, true);
        } else if (isHost && msg.type === 'cm_sync_req' && !moving) {
          DuoArena.Net.send({
            type: 'cm_settle', s1: s1, s2: s2, turn: turn, win: winner, foul: 0,
            qp: queenPending, qcb: queenCoveredBy, qm: '',
            ds: discs.map(function (d) { return [Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, d.alive ? 1 : 0]; })
          });
        } else if (!isHost && msg.type === 'cm_settle' && Array.isArray(msg.ds)) {
          if (settleSyncTimer) { clearTimeout(settleSyncTimer); settleSyncTimer = null; }
          settleSyncTries = 0;
          moving = false;
          awaitingSettle = false;
          accum = 0;
          for (var di = 0; di < discs.length && di < msg.ds.length; di++) {
            discs[di].x = msg.ds[di][0]; discs[di].y = msg.ds[di][1];
            discs[di].vx = 0; discs[di].vy = 0; discs[di].alive = !!msg.ds[di][2];
          }
          queenPending = msg.qp || 0; queenCoveredBy = msg.qcb || 0;
          if (msg.qm) DuoArena.toast(msg.qm, !!msg.foul);
          else if (msg.foul) DuoArena.toast('⚠️ Rơi bi Cái! (-1 điểm & mất lượt)', true);
          s1 = msg.s1; s2 = msg.s2; turn = msg.turn;
          if (msg.win && !winner) { winner = msg.win; DuoArena.SFX.win(); }
          if (!winner) placeStrikerForTurn();
          updateHUD();
        } else if (msg.type === 'cm_restart') restart(false, msg.startTurn, false);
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

    resize(); setupDiscs(); placeStrikerForTurn(); updateHUD();
    turnIntro.start();
    rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true, null, !!winner); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        if (aiTimer) clearTimeout(aiTimer);
        if (settleSyncTimer) { clearTimeout(settleSyncTimer); settleSyncTimer = null; }
        turnIntro.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     4. XÌ DÁCH 21 / VIETNAMESE BLACKJACK (2–4P · XÌ BÀN · NGŨ LINH · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createBlackjackGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var SUITS = ['♠', '♥', '♦', '♣'];
    var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var scores = [0, 0, 0, 0];
    var WIN_TARGET = 5;

    var deck = [], hands = [], stood = [], seatOutcome = [], turn = 0, phase = 'play', winner = -1, passHidden = false, roundMsg = '';
    var bankerMode = true; // true = Nhà Cái truyền thống, false = So bài tự do
    var bankerIdx = 2; // In AI mode: last AI is Banker; in Local/Online: rotates each round
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function makeDeck() {
      var d = [];
      SUITS.forEach(function (s) { RANKS.forEach(function (r) { d.push({ r: r, s: s, red: s === '♥' || s === '♦' }); }); });
      for (var i = d.length - 1; i > 0; i--) {
        var k = Math.floor(Math.random() * (i + 1));
        var t = d[i]; d[i] = d[k]; d[k] = t;
      }
      return d;
    }

    function evalHand(h) {
      if (!h || h.length === 0) return { pts: 0, rank: 0, label: '0 điểm', bust: false };
      var aces = 0, base = 0;
      h.forEach(function (c) {
        if (c.r === 'A') aces++;
        else if (c.r === 'J' || c.r === 'Q' || c.r === 'K') base += 10;
        else base += Number(c.r);
      });
      if (h.length === 2 && aces === 2) return { pts: 21, rank: 4, label: '✨ XÌ BÀN!', bust: false };
      if (h.length === 2 && aces === 1 && base === 10) return { pts: 21, rank: 3, label: '🔥 XÌ DÁCH!', bust: false };
      // Authentic Vietnamese Xì Dách Ace rules:
      // 2-3 cards: Ace can count as 11, 10, or 1; 4-5 cards: Ace strictly counts as 1
      var best = base + aces;
      if (h.length <= 3) {
        for (var j = 0; j < aces; j++) {
          if (best + 10 <= 21) best += 10;
          else if (best + 9 <= 21) best += 9;
        }
      }
      if (best > 21) return { pts: best, rank: -1, label: '💥 Quắc (' + best + ')', bust: true };
      if (h.length >= 5) return { pts: best, rank: 2, label: '👑 NGŨ LINH (' + best + ')', bust: false };
      return { pts: best, rank: 1, label: best + ' điểm', bust: false };
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="bj-status">Xì Dách 21</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-bjp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-bjp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-bjp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm active" id="bj-mode-btn" title="Chuyển giữa chế độ Nhà Cái truyền thống và So bài tự do">👑 Nhà Cái</button>' +
            '<span class="pill-stat">Chạm <strong>' + WIN_TARGET + '</strong> điểm</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="bj-next">Ván tiếp theo ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="bj-table" id="bj-table"></div>' +
        '<div class="bj-actions" id="bj-actions">' +
          '<button type="button" class="btn-primary" id="bj-hit">🃏 Rút thêm lá</button>' +
          '<button type="button" class="btn-accent" id="bj-stand">✋ Dằn bài (Chốt)</button>' +
        '</div>' +
        '<div class="uno-pass hidden" id="bj-pass">' +
          '<strong id="bj-pass-title">Chuyển máy</strong>' +
          '<span>Che kín bài để người chơi kế tiếp xem bài của mình.</span>' +
          '<button type="button" class="btn-primary" id="bj-pass-go">Mở bài của tôi ▶</button>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#bj-status');
    var modeBtn = container.querySelector('#bj-mode-btn');
    var tableEl = container.querySelector('#bj-table');
    var actionsEl = container.querySelector('#bj-actions');
    var hitBtn = container.querySelector('#bj-hit');
    var standBtn = container.querySelector('#bj-stand');
    var nextBtn = container.querySelector('#bj-next');
    var passBox = container.querySelector('#bj-pass');
    var passTitle = container.querySelector('#bj-pass-title');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function pName(p) { return P.name(mode, p + 1, null, numPlayers); }
    function canAct() {
      if (phase !== 'play' || passHidden) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function sendNet() {
      if (!isHost) return;
      DuoArena.Net.send({
        type: 'bj_st', hands: hands, stood: stood, turn: turn, phase: phase,
        scores: scores, winner: winner, roundMsg: roundMsg,
        bm: bankerMode ? 1 : 0, bi: bankerIdx, so: seatOutcome
      });
    }

    function handScoreKey(ev) {
      if (ev.bust) return -1;
      return ev.rank * 100 + (ev.rank === 2 ? (22 - ev.pts) : ev.pts);
    }

    function turnOrderList() {
      var ord = [];
      for (var p = 0; p < numPlayers; p++) if (!bankerMode || p !== bankerIdx) ord.push(p);
      if (bankerMode) ord.push(bankerIdx); // Nhà Cái luôn rút bài sau cùng!
      return ord;
    }

    function settleRound() {
      phase = 'showdown';
      var evals = hands.map(evalHand);
      seatOutcome = new Array(numPlayers).fill('');

      if (bankerMode) {
        var bEv = evals[bankerIdx], bKey = handScoreKey(bEv);
        var bWins = 0, bLosses = 0;
        for (var p = 0; p < numPlayers; p++) {
          if (p === bankerIdx) continue;
          var cEv = evals[p], cKey = handScoreKey(cEv);
          if (cEv.bust && bEv.bust) { seatOutcome[p] = '🤝 Hòa (Cùng Quắc)'; }
          else if (cKey > bKey) { scores[p]++; bLosses++; seatOutcome[p] = '✅ Thắng Cái (+1)'; }
          else if (cKey < bKey) { bWins++; seatOutcome[p] = '❌ Thua Cái'; }
          else { seatOutcome[p] = '🤝 Hòa Cái'; }
        }
        if (bWins > bLosses) { scores[bankerIdx]++; seatOutcome[bankerIdx] = '👑 Nhà Cái thắng (' + bWins + '-' + bLosses + ') +1'; }
        else if (bWins === bLosses) { seatOutcome[bankerIdx] = '🤝 Nhà Cái hòa (' + bWins + '-' + bLosses + ')'; }
        else { seatOutcome[bankerIdx] = '💥 Nhà Cái thua (' + bWins + '-' + bLosses + ')'; }

        var topScore = -1, topPlayers = [];
        for (var q = 0; q < numPlayers; q++) {
          if (scores[q] >= WIN_TARGET && scores[q] > topScore) { topScore = scores[q]; topPlayers = [q]; }
          else if (scores[q] >= WIN_TARGET && scores[q] === topScore) topPlayers.push(q);
        }
        if (topPlayers.length === 1) {
          winner = topPlayers[0];
          DuoArena.SFX.win();
          roundMsg = '🏆 ' + pName(winner) + ' vô địch Xì Dách (' + scores[winner] + ' điểm)!';
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner win';
        } else if (topPlayers.length > 1) {
          DuoArena.SFX.gem();
          roundMsg = '⚡ Đồng điểm dẫn đầu (' + topScore + 'đ) — Đấu thêm ván phân định!';
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner win';
        } else {
          DuoArena.SFX.gem();
          roundMsg = '👑 So bài với Nhà Cái (' + bEv.label + ') — ' + (bWins > bLosses ? (pName(bankerIdx) + ' thắng làng!') : 'Nhà Con thắng thế!');
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner win';
        }
      } else {
        var bestKey = -1, winners = [];
        for (var p2 = 0; p2 < numPlayers; p2++) {
          var ev = evals[p2];
          if (ev.bust) continue;
          var sk = handScoreKey(ev);
          if (sk > bestKey) { bestKey = sk; winners = [p2]; }
          else if (sk === bestKey) winners.push(p2);
        }
        if (winners.length === 1) {
          scores[winners[0]]++;
          seatOutcome[winners[0]] = '🎉 Thắng ván (+1)';
          DuoArena.SFX.gem();
          roundMsg = '🎉 ' + pName(winners[0]) + ' thắng ván này (' + evals[winners[0]].label + ')!';
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner win';
          if (scores[winners[0]] >= WIN_TARGET) {
            winner = winners[0];
            DuoArena.SFX.win();
            roundMsg = '🏆 ' + pName(winner) + ' vô địch Xì Dách (' + scores[winner] + ' ván)!';
            statusEl.textContent = roundMsg;
          }
        } else if (winners.length > 1) {
          DuoArena.SFX.move();
          roundMsg = '🤝 Hòa ván này!';
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner';
        } else {
          DuoArena.SFX.die();
          roundMsg = '💥 Cả làng đều Quắc — Hòa ván!';
          statusEl.textContent = roundMsg;
          statusEl.className = 'status-banner';
        }
      }
      render();
      if (isHost) sendNet();
    }

    function advanceTurn() {
      var ord = turnOrderList();
      var curPos = ord.indexOf(turn);
      var next = -1;
      for (var i = curPos + 1; i < ord.length; i++) {
        if (!stood[ord[i]]) { next = ord[i]; break; }
      }
      if (next === -1) {
        settleRound();
        return;
      }
      turn = next;
      if (mode === 'local') passHidden = true;
      render();
      if (isHost) sendNet();
      if (isAI(turn)) schedule(runAI, 620);
    }

    function doHit(pIdx) {
      if (phase !== 'play' || pIdx !== turn || stood[pIdx]) return;
      if (hands[pIdx].length >= 5) { doStand(pIdx); return; }
      hands[pIdx].push(deck.pop());
      DuoArena.SFX.flip();
      var ev = evalHand(hands[pIdx]);
      if (ev.bust || hands[pIdx].length >= 5 || ev.pts === 21) {
        stood[pIdx] = true;
        render();
        if (isHost) sendNet();
        schedule(advanceTurn, 520);
      } else {
        render();
        if (isHost) sendNet();
        if (isAI(turn)) schedule(runAI, 620);
      }
    }

    function minStandPts(pIdx) {
      return (bankerMode && pIdx === bankerIdx) ? 15 : 16;
    }

    function doStand(pIdx) {
      if (phase !== 'play' || pIdx !== turn || stood[pIdx]) return;
      var ev = evalHand(hands[pIdx]);
      var minP = minStandPts(pIdx);
      if (ev.pts < minP && hands[pIdx].length < 5) {
        if (!isAI(pIdx)) DuoArena.toast((bankerMode && pIdx === bankerIdx ? 'Nhà Cái phải đủ từ 15 điểm trở lên mới được Dằn bài!' : 'Nhà Con phải đủ từ 16 điểm trở lên mới được Dằn bài!'), true);
        return;
      }
      stood[pIdx] = true;
      DuoArena.SFX.click();
      advanceTurn();
    }

    function runAI() {
      if (phase !== 'play' || !isAI(turn)) return;
      var ev = evalHand(hands[turn]);
      var minP = minStandPts(turn);
      if (ev.pts < minP || (ev.pts === minP && hands[turn].length <= 2 && Math.random() < 0.55)) doHit(turn);
      else doStand(turn);
    }

    function cardHTML(c, hidden) {
      if (hidden) return '<div class="bj-card back"><span>✦</span></div>';
      return '<div class="bj-card' + (c.red ? ' red' : '') + '"><span class="bj-r">' + c.r + '</span><span class="bj-s">' + c.s + '</span></div>';
    }

    function render() {
      container.querySelectorAll('[data-bjp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.bjp) === numPlayers);
      });
      nextBtn.classList.toggle('hidden', phase !== 'showdown' || (mode === 'online' && !isHost));
      nextBtn.textContent = winner >= 0 ? 'Đấu trận mới ▶' : 'Chia ván tiếp ▶';

      if (phase === 'play') {
        statusEl.textContent = 'Lượt ' + pName(turn) + ' — Rút thêm hoặc Dằn bài!';
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      passBox.classList.toggle('hidden', !passHidden);
      actionsEl.classList.toggle('hidden', passHidden || phase !== 'play');
      if (passHidden) passTitle.textContent = 'Chuyển máy cho ' + pName(turn);

      if (modeBtn) {
        modeBtn.textContent = bankerMode ? '👑 Chế độ: Nhà Cái' : '⚔️ Chế độ: So Bài Tự Do';
        modeBtn.classList.toggle('active', bankerMode);
      }
      var ok = canAct();
      var curEv = hands[turn] ? evalHand(hands[turn]) : { pts: 0 };
      var reqP = minStandPts(turn);
      var canStandNow = ok && (curEv.pts >= reqP || (hands[turn] && hands[turn].length >= 5));
      hitBtn.disabled = !ok;
      standBtn.disabled = !canStandNow;
      standBtn.textContent = (!ok || canStandNow) ? '✋ Dằn bài (Chốt)' : ('✋ Dằn bài (Cần ≥' + reqP + 'đ)');

      var html = '';
      for (var p = 0; p < numPlayers; p++) {
        var reveal = phase === 'showdown' || (mode === 'ai' && p === 0) || (mode === 'online' && p === myIdx) || (mode === 'local' && !passHidden && p === turn);
        var ev = evalHand(hands[p]);
        var roleBadge = bankerMode ? (p === bankerIdx ? ' 👑 Cái' : ' · Con') : '';
        var outTag = (phase === 'showdown' && seatOutcome[p]) ? (' · ' + seatOutcome[p]) : '';
        html += '<div class="bj-seat' + (p === turn && phase === 'play' ? ' active' : '') + (p === winner ? ' won' : '') + '">' +
          '<div class="bj-seat-head"><strong>' + pName(p) + roleBadge + '</strong><span class="pill-stat">' + scores[p] + '/' + WIN_TARGET + ' đ</span></div>' +
          '<div class="bj-cards">' + (hands[p] || []).map(function (c) { return cardHTML(c, !reveal); }).join('') + '</div>' +
          '<div class="bj-eval">' + (reveal ? (ev.label + outTag) : (stood[p] ? 'Đã dằn bài' : 'Đang giữ bài kín')) + '</div>' +
        '</div>';
      }
      tableEl.innerHTML = html;
    }

    function dealRound(rotateBanker) {
      clearTimers();
      if (winner >= 0) { scores = [0, 0, 0, 0]; winner = -1; }
      if (mode === 'ai') bankerIdx = numPlayers - 1;
      else if (rotateBanker) bankerIdx = (bankerIdx + 1) % numPlayers;
      else bankerIdx = bankerIdx % numPlayers;
      deck = makeDeck(); hands = []; stood = []; seatOutcome = [];
      for (var p = 0; p < numPlayers; p++) {
        var h = [deck.pop(), deck.pop()];
        hands.push(h);
        stood.push(evalHand(h).rank >= 3); // Instant Xì Dách / Xì Bàn stands automatically
      }
      phase = 'play'; passHidden = false; roundMsg = '';
      // In Banker Mode, if Banker has instant Xì Bàn / Xì Dách, showdown immediately!
      if (bankerMode && stood[bankerIdx]) { settleRound(); return; }
      var ord = turnOrderList();
      var first = -1;
      for (var i = 0; i < ord.length; i++) if (!stood[ord[i]]) { first = ord[i]; break; }
      if (first === -1) { settleRound(); return; }
      turn = first;
      render();
      if (isHost) sendNet();
      if (isAI(turn)) schedule(runAI, 620);
    }

    hitBtn.onclick = function () {
      hitBtn.blur(); if (!canAct()) return;
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'bj_hit' });
      else doHit(turn);
    };
    standBtn.onclick = function () {
      standBtn.blur(); if (!canAct()) return;
      if (mode === 'online' && !isHost) DuoArena.Net.send({ type: 'bj_stand' });
      else doStand(turn);
    };
    container.querySelector('#bj-pass-go').onclick = function () { passHidden = false; DuoArena.SFX.click(); render(); };
    nextBtn.onclick = function () {
      nextBtn.blur();
      if (mode === 'online' && !isHost) {
        DuoArena.Net.send({ type: 'bj_req_next' });
        DuoArena.toast('Đã gửi yêu cầu chia ván tiếp tới chủ phòng.');
        return;
      }
      dealRound(true);
    };
    if (modeBtn) {
      modeBtn.onclick = function () {
        modeBtn.blur();
        if (mode === 'online' && !isHost) { DuoArena.toast('Chủ phòng đổi chế độ Nhà Cái / So bài tự do.'); return; }
        bankerMode = !bankerMode;
        DuoArena.SFX.click();
        restart(true);
      };
    }

    function restart(broadcast) {
      scores = [0, 0, 0, 0]; winner = -1;
      if (mode === 'online' && !isHost) {
        if (broadcast) { DuoArena.Net.send({ type: 'bj_req_restart' }); DuoArena.toast('Đã gửi yêu cầu chia lại tới chủ phòng.'); }
        return;
      }
      dealRound();
    }

    container.querySelectorAll('[data-bjp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.bjp); DuoArena.SFX.click(); restart(false); };
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        var srcSeat = typeof msg._fromSeat === 'number' ? msg._fromSeat : 1;
        if (isHost && msg.type === 'bj_sync_req') sendNet();
        else if (isHost && msg.type === 'bj_hit') doHit(srcSeat);
        else if (isHost && msg.type === 'bj_stand') doStand(srcSeat);
        else if (isHost && msg.type === 'bj_req_restart') restart(true);
        else if (isHost && msg.type === 'bj_req_next' && phase === 'showdown') dealRound(true);
        else if (!isHost && msg.type === 'bj_st') {
          hands = msg.hands || []; stood = msg.stood || []; turn = msg.turn || 0;
          phase = msg.phase || 'play'; scores = msg.scores || scores;
          if (typeof msg.bm === 'number') bankerMode = !!msg.bm;
          if (typeof msg.bi === 'number') bankerIdx = msg.bi;
          if (Array.isArray(msg.so)) seatOutcome = msg.so;
          if (msg.winner >= 0 && winner < 0) DuoArena.SFX.win();
          winner = msg.winner;
          if (winner >= 0) {
            statusEl.textContent = '🏆 ' + pName(winner) + ' vô địch Xì Dách (' + scores[winner] + ' ván)!';
            statusEl.className = 'status-banner win';
          } else if (phase === 'showdown') {
            statusEl.textContent = msg.roundMsg || 'Đã mở bài! Chờ chủ phòng chia ván tiếp...';
            statusEl.className = (msg.roundMsg && msg.roundMsg.indexOf('thắng') !== -1) ? 'status-banner win' : 'status-banner';
          }
          render();
        }
      });
    }

    if (mode === 'online' && !isHost) {
      statusEl.textContent = 'Đang nhận bài từ chủ phòng...';
      DuoArena.Net.send({ type: 'bj_sync_req' });
      schedule(function () { if (hands.length === 0) DuoArena.Net.send({ type: 'bj_sync_req' }); }, 350);
    } else {
      dealRound();
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };

  /* =========================================================================
     5. RẮN LEO THANG / SNAKES & LADDERS (2–4P · 100 Ô TƯƠI SÁNG · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createSnakesGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
    var SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
    var FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 3;
    var pos = [1, 1, 1, 1];
    var turn = 0, winner = -1, rolling = false;
    var pendingNet = [];
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="sl-status">Rắn Leo Thang 100 Ô</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-slp="2">2P</button>' +
                '<button type="button" class="btn-sm active" data-slp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-slp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm btn-go hidden" id="sl-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="ludo-layout">' +
          '<div class="ludo-board-card" id="sl-board"></div>' +
          '<div class="ludo-side">' +
            '<div class="ludo-scores" id="sl-scores"></div>' +
            '<div class="ludo-dice-box">' +
              '<div class="ludo-die" id="sl-die">🎲</div>' +
              '<button type="button" class="btn-primary btn-full" id="sl-roll">Tung Xúc Xắc</button>' +
              '<div class="ludo-hint" id="sl-hint">🪜 Leo thang vọt top · 🐍 Né rắn trượt lùi · Ra 6 đi thêm!</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#sl-status');
    var boardEl = container.querySelector('#sl-board');
    var scoresEl = container.querySelector('#sl-scores');
    var dieEl = container.querySelector('#sl-die');
    var rollBtn = container.querySelector('#sl-roll');
    var hintEl = container.querySelector('#sl-hint');
    var rematchBtn = container.querySelector('#sl-rematch');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function pName(p) { return P.name(mode, p + 1, null, numPlayers); }
    function canRoll() {
      if (winner >= 0 || rolling) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function cellCenter(num) {
      var n = Math.max(1, Math.min(100, num)) - 1;
      var rowFromBot = Math.floor(n / 10);
      var colRaw = n % 10;
      var col = rowFromBot % 2 === 0 ? colRaw : (9 - colRaw);
      var row = 9 - rowFromBot;
      return { x: col * 56 + 28, y: row * 56 + 28 };
    }

    function doRoll(forced, fromNet) {
      if (winner >= 0) return;
      if (fromNet && rolling) { pendingNet.push(forced); return; }
      if (rolling) return;
      if (!fromNet && !canRoll()) return;

      var val = (typeof forced === 'number' && forced >= 1 && forced <= 6) ? forced : (1 + Math.floor(Math.random() * 6));
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'sl_roll', d: val });

      rolling = true; rollBtn.disabled = true;
      var ticks = 0;
      function spin() {
        ticks++;
        dieEl.textContent = FACES[Math.floor(Math.random() * 6)];
        dieEl.style.transform = 'rotate(' + (ticks % 2 ? 14 : -14) + 'deg)';
        DuoArena.SFX.click();
        if (ticks < 6) { schedule(spin, 55 + ticks * 12); return; }

        dieEl.textContent = FACES[val - 1]; dieEl.style.transform = '';
        var nextPos = pos[turn] + val;
        if (nextPos > 100) nextPos = 100 - (nextPos - 100);
        pos[turn] = nextPos;
        DuoArena.SFX.move();
        render();

        schedule(function () {
          var jumped = false;
          if (LADDERS[pos[turn]]) {
            var toL = LADDERS[pos[turn]];
            hintEl.textContent = '🪜 ' + pName(turn) + ' leo thang từ ' + pos[turn] + ' lên thẳng ô ' + toL + '!';
            pos[turn] = toL; jumped = true; DuoArena.SFX.gem();
          } else if (SNAKES[pos[turn]]) {
            var toS = SNAKES[pos[turn]];
            hintEl.textContent = '🐍 Ối! ' + pName(turn) + ' gặp rắn trượt từ ' + pos[turn] + ' xuống ô ' + toS + '!';
            pos[turn] = toS; jumped = true; DuoArena.SFX.die();
          } else {
            hintEl.textContent = pName(turn) + ' đổ ra ' + val + ' → đứng ô ' + pos[turn] + '.';
          }

          rolling = false;
          if (pos[turn] === 100) {
            winner = turn; DuoArena.SFX.win(); render(); return;
          }
          if (val !== 6) turn = (turn + 1) % numPlayers;
          else hintEl.textContent += ' Ra 6 — Được tung thêm lượt!';
          render();
          if (winner < 0 && pendingNet.length > 0) {
            var qd = pendingNet.shift();
            schedule(function () { doRoll(qd, true); }, 50);
          } else if (winner < 0 && isAI(turn)) {
            schedule(function () { doRoll(null, true); }, jumped ? 680 : 520);
          }
        }, 320);
      }
      spin();
    }

    function render() {
      rematchBtn.classList.toggle('hidden', winner < 0);
      rollBtn.disabled = !canRoll();
      container.querySelectorAll('[data-slp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.slp) === numPlayers);
      });

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + pName(winner) + ' cán đích ô 100 & chiến thắng!';
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = 'Lượt ' + pName(turn) + ' — Bấm Tung Xúc Xắc!';
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      var scHtml = '';
      for (var p = 0; p < numPlayers; p++) {
        scHtml += '<div class="ludo-pcard' + (p === turn && winner < 0 ? ' active' : '') + '" style="--pcol:' + P4_COL[p] + '">' +
          '<span class="ludo-pdot" style="background:' + P4_COL[p] + '"></span>' +
          '<strong>' + pName(p) + '</strong>' +
          '<span class="ludo-pfin">Ô ' + pos[p] + '/100</span>' +
        '</div>';
      }
      scoresEl.innerHTML = scHtml;

      var SZ = 560, parts = ['<svg class="ludo-svg" viewBox="0 0 ' + SZ + ' ' + SZ + '" xmlns="http://www.w3.org/2000/svg">'];
      var palette = ['#fffdf7', '#fef3c7', '#e0f2fe', '#dcfce7', '#fce7f3'];
      for (var num = 1; num <= 100; num++) {
        var pt = cellCenter(num);
        var x = pt.x - 28, y = pt.y - 28;
        var fill = num === 100 ? '#fde047' : palette[(num * 7) % palette.length];
        parts.push('<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="54" height="54" rx="6" fill="' + fill + '" stroke="#cbd5e1" stroke-width="1.2"/>');
        parts.push('<text x="' + (x + 7) + '" y="' + (y + 15) + '" font-size="11" font-weight="800" fill="#64748b" font-family="JetBrains Mono, monospace">' + num + '</text>');
      }
      // Draw wooden ladders
      for (var lk in LADDERS) {
        var a = cellCenter(Number(lk)), b = cellCenter(LADDERS[lk]);
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var px = (-dy / len) * 6, py = (dx / len) * 6;
        parts.push('<line x1="' + (a.x + px) + '" y1="' + (a.y + py) + '" x2="' + (b.x + px) + '" y2="' + (b.y + py) + '" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>');
        parts.push('<line x1="' + (a.x - px) + '" y1="' + (a.y - py) + '" x2="' + (b.x - px) + '" y2="' + (b.y - py) + '" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>');
        var steps = Math.max(3, Math.floor(len / 22));
        for (var st = 1; st < steps; st++) {
          var t = st / steps, rx = a.x + dx * t, ry = a.y + dy * t;
          parts.push('<line x1="' + (rx + px) + '" y1="' + (ry + py) + '" x2="' + (rx - px) + '" y2="' + (ry - py) + '" stroke="#d97706" stroke-width="3"/>');
        }
      }
      // Draw curvy friendly snakes
      for (var sk in SNAKES) {
        var sa = cellCenter(Number(sk)), sb = cellCenter(SNAKES[sk]);
        var mx = (sa.x + sb.x) / 2 + 24, my = (sa.y + sb.y) / 2 - 14;
        parts.push('<path d="M' + sa.x + ' ' + sa.y + ' Q' + mx + ' ' + my + ' ' + sb.x + ' ' + sb.y + '" stroke="#16a34a" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.82"/>');
        parts.push('<path d="M' + sa.x + ' ' + sa.y + ' Q' + mx + ' ' + my + ' ' + sb.x + ' ' + sb.y + '" stroke="#bbf7d0" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round" fill="none"/>');
        parts.push('<circle cx="' + sa.x + '" cy="' + sa.y + '" r="7" fill="#dc2626" stroke="#fff" stroke-width="2"/>');
      }
      // Draw player tokens
      for (var tp = 0; tp < numPlayers; tp++) {
        var cpt = cellCenter(pos[tp]);
        var ox = (tp % 2 === 0 ? -9 : 9), oy = (tp < 2 ? -6 : 9);
        parts.push('<circle cx="' + (cpt.x + ox) + '" cy="' + (cpt.y + oy) + '" r="11" fill="' + P4_COL[tp] + '" stroke="#fff" stroke-width="2.8"/>');
        parts.push('<text x="' + (cpt.x + ox) + '" y="' + (cpt.y + oy + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="JetBrains Mono, monospace">' + (tp + 1) + '</text>');
      }
      parts.push('</svg>');
      boardEl.innerHTML = parts.join('');
    }

    rollBtn.onclick = function () { rollBtn.blur(); doRoll(null, false); };

    function restart(broadcast) {
      clearTimers();
      pendingNet = [];
      pos = [1, 1, 1, 1]; turn = 0; winner = -1; rolling = false;
      dieEl.textContent = '🎲';
      hintEl.textContent = '🪜 Leo thang vọt top · 🐍 Né rắn trượt lùi · Ra 6 đi thêm!';
      render();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'sl_restart' });
    }

    container.querySelectorAll('[data-slp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.slp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'sl_roll' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) doRoll(msg.d, true);
        else if (msg.type === 'sl_restart') restart(false);
      });
    }

    restart(false);
    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };

  /* =========================================================================
     6. NÉM PHI TIÊU 301 / DARTS 301 (2–4P · NGẮM 2 NHỊP X/Y · AI · 2 MÁY)
     ========================================================================= */
  DuoArena.createDartsGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var SZ = 500, CX = 250, CY = 250, R = 212;
    var SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 2;
    var scores = [301, 301, 301, 301];
    var turn = 0, turnStartScore = 301, dartsLeft = 3, winner = -1;
    var aimPhase = 'x'; // 'x' | 'y' | 'pause'
    var aimT = 0, lockedX = CX, curX = CX, curY = CY;
    var pins = [], pendingNet = [];
    var destroyed = false, rafId = 0, lastT = 0, pauseTimer = null;

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group"><span class="status-banner p1" id="dr-status">Ném Phi Tiêu 301</span></div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm active" data-drp="2">2P</button>' +
                '<button type="button" class="btn-sm" data-drp="3">3P</button>' +
                '<button type="button" class="btn-sm" data-drp="4">4P</button>'
              : '') +
            '<span class="pill-stat" id="dr-left">Còn: <strong>3</strong> phi tiêu</span>' +
            '<button type="button" class="btn-sm btn-go hidden" id="dr-rematch">Đấu ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="ludo-layout">' +
          '<div class="canvas-wrap" id="dr-wrap"><canvas id="dr-canvas"></canvas></div>' +
          '<div class="ludo-side">' +
            '<div class="ludo-scores" id="dr-scores"></div>' +
            '<div class="ludo-dice-box">' +
              '<div class="dr-last-hit" id="dr-hit">Chạm bảng hoặc bấm nút để khóa ngắm!</div>' +
              '<button type="button" class="btn-primary btn-full" id="dr-throw">🎯 KHÓA NGANG (X)</button>' +
              '<div class="ludo-hint">Nhịp 1: Khóa trục ngang · Nhịp 2: Khóa trục dọc &amp; ném!<br/>Về đúng 0 điểm để thắng (quá 0 bị tính lại).</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#dr-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var statusEl = container.querySelector('#dr-status');
    var leftEl = container.querySelector('#dr-left');
    var scoresEl = container.querySelector('#dr-scores');
    var hitEl = container.querySelector('#dr-hit');
    var throwBtn = container.querySelector('#dr-throw');
    var rematchBtn = container.querySelector('#dr-rematch');

    function isAI(p) { return mode === 'ai' && p > 0; }
    function pName(p) { return P.name(mode, p + 1, null, numPlayers); }
    function canAim() {
      if (winner >= 0 || aimPhase === 'pause') return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#dr-wrap'), SZ, SZ, { hasControls: false, maxScale: 1.04, mobileReserve: 240 });
    }

    function scoreDart(x, y) {
      var dx = x - CX, dy = y - CY, dist = Math.hypot(dx, dy);
      if (dist <= R * 0.065) return { pts: 50, label: '🎯 BULLSEYE! +50' };
      if (dist <= R * 0.145) return { pts: 25, label: '🟢 Vòng tâm +25' };
      if (dist > R) return { pts: 0, label: 'Trượt bảng (+0)' };
      var ang = Math.atan2(dy, dx) + Math.PI / 2 + Math.PI / 20;
      if (ang < 0) ang += Math.PI * 2;
      var idx = Math.floor((ang / (Math.PI * 2)) * 20) % 20;
      var base = SECTORS[idx];
      if (dist >= R * 0.54 && dist <= R * 0.63) return { pts: base * 3, label: '🔥 TRIPLE ' + base + ' (+' + (base * 3) + ')' };
      if (dist >= R * 0.91 && dist <= R) return { pts: base * 2, label: '✨ DOUBLE ' + base + ' (+' + (base * 2) + ')' };
      return { pts: base, label: 'Trúng ô ' + base + ' (+' + base + ')' };
    }

    function updateUI() {
      leftEl.innerHTML = 'Còn: <strong>' + dartsLeft + '</strong> phi tiêu';
      rematchBtn.classList.toggle('hidden', winner < 0);
      container.querySelectorAll('[data-drp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.drp) === numPlayers);
      });
      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + pName(winner) + ' về đúng 0 điểm & vô địch!';
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = 'Lượt ' + pName(turn) + ' (còn ' + scores[turn] + ' điểm)';
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }
      var ok = canAim();
      throwBtn.disabled = !ok;
      throwBtn.textContent = aimPhase === 'x' ? '🎯 KHÓA NGANG (X)' : '🚀 NÉM PHI TIÊU (Y)';

      var html = '';
      for (var p = 0; p < numPlayers; p++) {
        html += '<div class="ludo-pcard' + (p === turn && winner < 0 ? ' active' : '') + '" style="--pcol:' + P4_COL[p] + '">' +
          '<span class="ludo-pdot" style="background:' + P4_COL[p] + '"></span>' +
          '<strong>' + pName(p) + '</strong>' +
          '<span class="ludo-pfin">' + scores[p] + '</span>' +
        '</div>';
      }
      scoresEl.innerHTML = html;
    }

    function landDart(x, y, fromNet) {
      if (winner >= 0) return;
      if (fromNet && aimPhase === 'pause') { pendingNet.push({ x: x, y: y }); return; }
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
      if (!fromNet && mode === 'online') DuoArena.Net.send({ type: 'dr_hit', x: Math.round(x), y: Math.round(y) });
      pins.push({ x: x, y: y, col: P4_COL[turn] });
      var res = scoreDart(x, y);
      dartsLeft--;
      aimPhase = 'pause';

      var nextScore = scores[turn] - res.pts;
      if (nextScore < 0) {
        scores[turn] = turnStartScore;
        dartsLeft = 0;
        hitEl.textContent = '💥 Quá điểm (Bust)! Trả lại ' + turnStartScore + ' điểm.';
        DuoArena.SFX.die();
      } else {
        scores[turn] = nextScore;
        hitEl.textContent = res.label;
        if (res.pts >= 40) DuoArena.SFX.gem(); else DuoArena.SFX.hit();
      }

      if (scores[turn] === 0) {
        winner = turn; DuoArena.SFX.win(); updateUI(); return;
      }
      updateUI();

      if (pauseTimer) clearTimeout(pauseTimer); pauseTimer = setTimeout(function () {
        if (destroyed || winner >= 0) return;
        if (dartsLeft <= 0) {
          turn = (turn + 1) % numPlayers;
          turnStartScore = scores[turn];
          dartsLeft = 3;
          pins = [];
        }
        aimPhase = 'x'; aimT = 0;
        updateUI();
        if (pendingNet.length > 0) {
          var qh = pendingNet.shift();
          landDart(qh.x, qh.y, true);
        } else if (isAI(turn)) {
          runAIThrow();
        }
      }, 650);
    }

    function runAIThrow() {
      if (pauseTimer) clearTimeout(pauseTimer); pauseTimer = setTimeout(function () {
        if (destroyed || winner >= 0 || !isAI(turn)) return;
        // Aim near Triple-20 (top) or Bullseye if close
        var targetX = CX, targetY = scores[turn] <= 50 ? CY : (CY - R * 0.58);
        var spread = 42;
        var ax = targetX + (Math.random() - 0.5) * spread * 2;
        var ay = targetY + (Math.random() - 0.5) * spread * 2;
        landDart(ax, ay, true);
      }, 620);
    }

    function triggerTap() {
      if (!canAim()) return;
      if (aimPhase === 'x') {
        lockedX = curX;
        aimPhase = 'y'; aimT = 0;
        DuoArena.SFX.click();
        updateUI();
      } else if (aimPhase === 'y') {
        landDart(lockedX, curY, false);
      }
    }

    var _drOff = DuoArena.createOffscreen(SZ, SZ, { alpha: false });
    var drBgCache = _drOff.canvas;
    (function bakeDartboard() {
      var dc = _drOff.ctx;
      var pubBg = dc.createRadialGradient(CX, CY, 60, CX, CY, 310);
      pubBg.addColorStop(0, '#243552'); pubBg.addColorStop(1, '#0f172a');
      dc.fillStyle = pubBg; dc.fillRect(0, 0, SZ, SZ);
      dc.fillStyle = '#1e293b'; dc.beginPath(); dc.arc(CX, CY, R + 32, 0, Math.PI * 2); dc.fill();
      var step = (Math.PI * 2) / 20;
      for (var i = 0; i < 20; i++) {
        var a0 = -Math.PI / 2 - step / 2 + i * step, a1 = a0 + step;
        var even = i % 2 === 0;
        dc.fillStyle = even ? '#1e293b' : '#faf3e0';
        dc.beginPath(); dc.moveTo(CX, CY); dc.arc(CX, CY, R, a0, a1); dc.closePath(); dc.fill();
        dc.fillStyle = even ? '#dc2626' : '#16a34a';
        dc.beginPath(); dc.arc(CX, CY, R, a0, a1); dc.arc(CX, CY, R * 0.91, a1, a0, true); dc.closePath(); dc.fill();
        dc.beginPath(); dc.arc(CX, CY, R * 0.63, a0, a1); dc.arc(CX, CY, R * 0.54, a1, a0, true); dc.closePath(); dc.fill();
        var am = (a0 + a1) / 2;
        dc.fillStyle = '#f8fafc'; dc.font = '800 14px "JetBrains Mono", monospace'; dc.textAlign = 'center'; dc.textBaseline = 'middle';
        dc.fillText(String(SECTORS[i]), CX + Math.cos(am) * (R + 17), CY + Math.sin(am) * (R + 17));
      }
      dc.fillStyle = '#16a34a'; dc.beginPath(); dc.arc(CX, CY, R * 0.145, 0, Math.PI * 2); dc.fill();
      dc.fillStyle = '#dc2626'; dc.beginPath(); dc.arc(CX, CY, R * 0.065, 0, Math.PI * 2); dc.fill();
    })();

    function render() {
      ctx.drawImage(drBgCache, 0, 0, SZ, SZ);

      // Stuck dart pins
      pins.forEach(function (p) {
        ctx.fillStyle = p.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      // Live oscillating crosshair when local player is aiming
      if (canAim()) {
        ctx.save();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
        if (aimPhase === 'x') {
          ctx.beginPath(); ctx.moveTo(curX, CY - R - 10); ctx.lineTo(curX, CY + R + 10); ctx.stroke();
        } else if (aimPhase === 'y') {
          ctx.strokeStyle = 'rgba(250,204,21,0.5)';
          ctx.beginPath(); ctx.moveTo(lockedX, CY - R - 10); ctx.lineTo(lockedX, CY + R + 10); ctx.stroke();
          ctx.strokeStyle = '#facc15';
          ctx.beginPath(); ctx.moveTo(CX - R - 10, curY); ctx.lineTo(CX + R + 10, curY); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(lockedX, curY, 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); triggerTap(); });
    throwBtn.onclick = function () { throwBtn.blur(); triggerTap(); };
    var keys = {};
    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code, e) { if (e && e.repeat) return; if (code === 'Space' || code === 'Enter') triggerTap(); }
    });

    function restart(broadcast) {
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
      scores = [301, 301, 301, 301]; turn = 0; turnStartScore = 301; dartsLeft = 3; winner = -1;
      aimPhase = 'x'; aimT = 0; pins = []; pendingNet = [];
      hitEl.textContent = 'Chạm bảng hoặc bấm nút để khóa ngắm!';
      updateUI();
      if (broadcast && mode === 'online') DuoArena.Net.send({ type: 'dr_restart' });
    }

    container.querySelectorAll('[data-drp]').forEach(function (btn) {
      btn.onclick = function () { btn.blur(); numPlayers = Number(btn.dataset.drp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };
    window.addEventListener('resize', resize);

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (msg.type === 'dr_hit' && (typeof msg._fromSeat !== 'number' || msg._fromSeat === turn)) landDart(msg.x, msg.y, true);
        else if (msg.type === 'dr_restart') restart(false);
      });
    }

    function loop(now) {
      if (destroyed) return;
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; rafId = requestAnimationFrame(loop); return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (canAim()) {
        aimT += dt * 2.55;
        if (aimPhase === 'x') curX = CX + Math.sin(aimT) * (R * 0.85);
        else if (aimPhase === 'y') curY = CY + Math.sin(aimT * 1.12) * (R * 0.85);
      }
      render();
      rafId = requestAnimationFrame(loop);
    }

    resize(); restart(false); rafId = requestAnimationFrame(loop);
    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true; cancelAnimationFrame(rafId);
        if (pauseTimer) clearTimeout(pauseTimer);
        keyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };
})();
