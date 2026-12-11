(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     TABLETOP THRILLER AUDIO FOLEY (Shotgun Rack / Boom / Dry Click / Revolver)
     ========================================================================= */
  function playShotgunSfx(kind) {
    if (DuoArena.SFX && DuoArena.SFX.isMuted()) return;
    var ctx = DuoArena.getAudioContext ? DuoArena.getAudioContext() : null;
    if (!ctx || ctx.state !== 'running') return;
    var vol = (DuoArena.SFX && DuoArena.SFX.getVolume ? DuoArena.SFX.getVolume() : 0.85);
    var now = ctx.currentTime;
    try {
      if (kind === 'boom') {
        // Heavy low sub-punch + filtered white-noise shotgun blast
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.34);
        g.gain.setValueAtTime(0.32 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.4);

        var len = Math.floor(ctx.sampleRate * 0.42);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = buf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
        var src = ctx.createBufferSource(); src.buffer = buf;
        var flt = ctx.createBiquadFilter(); flt.type = 'lowpass';
        flt.frequency.setValueAtTime(2200, now); flt.frequency.exponentialRampToValueAtTime(240, now + 0.38);
        var ng = ctx.createGain(); ng.gain.setValueAtTime(0.38 * vol, now);
        src.connect(flt); flt.connect(ng); ng.connect(ctx.destination);
        src.start(now);
      } else if (kind === 'blank') {
        // Crisp metallic dry firing-pin click
        var o1 = ctx.createOscillator(), g1 = ctx.createGain();
        o1.type = 'square'; o1.frequency.setValueAtTime(1450, now); o1.frequency.exponentialRampToValueAtTime(420, now + 0.032);
        g1.gain.setValueAtTime(0.14 * vol, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        o1.connect(g1); g1.connect(ctx.destination); o1.start(now); o1.stop(now + 0.04);
      } else if (kind === 'rack') {
        // Double-chunk shotgun pump rack
        [0, 0.11].forEach(function (off, idx) {
          var o2 = ctx.createOscillator(), g2 = ctx.createGain();
          o2.type = 'triangle';
          o2.frequency.setValueAtTime(idx ? 440 : 280, now + off);
          o2.frequency.exponentialRampToValueAtTime(idx ? 190 : 120, now + off + 0.065);
          g2.gain.setValueAtTime(0.12 * vol, now + off);
          g2.gain.exponentialRampToValueAtTime(0.001, now + off + 0.075);
          o2.connect(g2); g2.connect(ctx.destination);
          o2.start(now + off); o2.stop(now + off + 0.08);
        });
      }
    } catch (e) {}
  }

  /* =========================================================================
     1. CÒ QUAY NGA / BUCKSHOT ROULETTE (3 HIỆP · 6 VẬT PHẨM · AI · 1 MÁY · ONLINE)
     ========================================================================= */
  DuoArena.createBuckshotGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var mySide = mode === 'online' ? (isHost ? 0 : 1) : 0;

    var W = 960, H = 540;
    var ROUND_CFGS = [
      { round: 1, hp: 2, itemsPerLoad: 0, label: 'Hiệp 1 · Làm Quen (2 Máu)' },
      { round: 2, hp: 4, itemsPerLoad: 2, label: 'Hiệp 2 · Chiến Thuật (4 Máu · +2 Đồ)' },
      { round: 3, hp: 5, itemsPerLoad: 4, label: 'Hiệp 3 · Sinh Tử (5 Máu · +4 Đồ)' }
    ];

    var ITEMS = {
      glass:    { id: 'glass',    icon: '🔍', name: 'Kính Lúp',   desc: 'Soi bí mật viên đạn tiếp theo trong nòng' },
      saw:      { id: 'saw',      icon: '🪚', name: 'Cưa Nòng',   desc: 'Nhân đôi sát thương (x2) cho phát bắn kế tiếp' },
      beer:     { id: 'beer',     icon: '🍺', name: 'Lon Bia',    desc: 'Lên nòng xả bỏ viên đạn hiện tại & lộ màu đạn' },
      heal:     { id: 'heal',     icon: '🚬', name: 'Hồi Máu',    desc: 'Hồi ngay +1 ống máu (không vượt mức hiệp)' },
      cuffs:    { id: 'cuffs',    icon: '⛓️', name: 'Còng Tay',   desc: 'Khóa đối thủ mất 1 lượt kế tiếp' },
      inverter: { id: 'inverter', icon: '🔄', name: 'Đảo Đạn',    desc: 'Đảo ngược viên đạn hiện tại (Thật ↔ Giả)' }
    };
    var ITEM_IDS = ['glass', 'saw', 'beer', 'heal', 'cuffs', 'inverter'];

    var roundIdx = 0;
    var hp = [2, 2], maxHp = 2, roundWins = [0, 0];
    var inv = [[], []];
    var shells = []; // array of 1 (live) | 0 (blank); index 0 is NEXT in chamber!
    var initLive = 0, initBlank = 0;
    var turn = 0; // 0 = P1 (bottom), 1 = Dealer/P2 (top)
    var sawed = false;
    var cuffed = [false, false];
    var cuffedLock = [false, false]; // prevents cuffing twice in a row
    var peekInfo = null; // { viewer: 0|1, live: bool }
    var aiKnowsNext = null; // null | 0 | 1
    var phase = 'load'; // 'load' | 'play' | 'anim' | 'round_end' | 'match_end'
    var bannerText = '', bannerSub = '', bannerTimer = 0;
    var gunAngle = 0, targetGunAngle = 0, recoil = 0, flashAlpha = 0, flashColor = '#f97316', shakeMag = 0;
    var ejectedShells = [], particles = [], floats = [];
    var loadDisplay = []; // sorted display of shells during reload reveal
    var winner = -1, destroyed = false, rafId = 0, lastT = 0, animT = 0, bsNetLock = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function pLabel(idx) {
      if (mode === 'ai') return idx === 0 ? 'BẠN' : 'DEALER AI';
      if (mode === 'online') return idx === mySide ? 'BẠN' : (idx === 0 ? 'CHỦ PHÒNG' : 'KHÁCH');
      return idx === 0 ? 'NGƯỜI CHƠI 1' : 'NGƯỜI CHƠI 2';
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" style="border-color:rgba(239,68,68,0.65)" id="bs-round">Hiệp 1/3</span>' +
            '<span class="pill-stat" id="bs-score">Tỷ số: 0 – 0</span>' +
            '<span class="pill-stat" id="bs-shells" style="border-color:rgba(250,204,21,0.55)">Băng đạn: —</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="bs-status">Đang nạp đạn...</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="bs-wrap">' +
          '<canvas id="bs-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="bs-overlay"></div>' +
        '</div>' +
        '<div class="bs-controls" id="bs-controls">' +
          '<div class="bs-action-row">' +
            '<button type="button" class="btn-primary bs-btn-opp" id="bs-shoot-opp">🎯 BẮN ĐỐI THỦ <kbd>1</kbd></button>' +
            '<button type="button" class="btn-secondary bs-btn-self" id="bs-shoot-self">🎲 TỰ BẮN MÌNH (Giả = Giữ lượt) <kbd>2</kbd></button>' +
          '</div>' +
          '<div class="bs-inv-bar" id="bs-inv-bar"></div>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('#bs-canvas');
    var ctx = canvas.getContext('2d', { alpha: false });
    var overlay = container.querySelector('#bs-overlay');
    var roundEl = container.querySelector('#bs-round');
    var scoreEl = container.querySelector('#bs-score');
    var shellsEl = container.querySelector('#bs-shells');
    var statusEl = container.querySelector('#bs-status');
    var btnShootOpp = container.querySelector('#bs-shoot-opp');
    var btnShootSelf = container.querySelector('#bs-shoot-self');
    var invBar = container.querySelector('#bs-inv-bar');

    function resize() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bs-wrap'), W, H, { hasControls: true, desktopReserve: 205, maxScale: 1.55 });
    }

    function addFloat(x, y, txt, col) {
      floats.push({ x: x, y: y, text: txt, col: col || '#fde047', life: 1.55, max: 1.55 });
    }

    function spawnEject(isLive) {
      ejectedShells.push({
        x: W / 2 + 12, y: H / 2 - 12,
        vx: 150 + Math.random() * 110, vy: -180 - Math.random() * 80,
        rot: 0, vrot: 10 + Math.random() * 8, live: !!isLive, life: 1.35
      });
    }

    function spawnBlast(x, y, isLive) {
      var cnt = isLive ? 28 : 10;
      for (var i = 0; i < cnt; i++) {
        var a = Math.random() * Math.PI * 2, s = isLive ? (90 + Math.random() * 300) : (40 + Math.random() * 110);
        particles.push({
          x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          col: isLive ? (i % 3 === 0 ? '#fef08a' : (i % 2 ? '#f97316' : '#ef4444')) : '#94a3b8',
          r: isLive ? (3 + Math.random() * 5) : (2.5 + Math.random() * 3),
          life: 0.45 + Math.random() * 0.35, max: 0.8
        });
      }
    }

    function canActLocally() {
      if (phase !== 'play' || winner >= 0 || bsNetLock) return false;
      if (mode === 'online') return turn === mySide;
      if (mode === 'ai') return turn === 0;
      return true;
    }

    function syncNet(extraEv) {
      if (!isHost) return;
      DuoArena.Net.send({
        type: 'bs_st',
        r: roundIdx, hp: hp, mhp: maxHp, rw: roundWins, inv: inv,
        sCnt: shells.length, iL: initLive, iB: initBlank, ld: loadDisplay,
        t: turn, sw: sawed ? 1 : 0, cf: cuffed, ph: phase,
        bt: bannerText, bs: bannerSub, btm: bannerTimer, w: winner,
        ev: extraEv || null, force: 1
      });
    }

    function updateControlsUI() {
      roundEl.textContent = 'Hiệp ' + (roundIdx + 1) + '/3';
      scoreEl.textContent = pLabel(0) + ' ' + roundWins[0] + ' – ' + roundWins[1] + ' ' + pLabel(1);
      shellsEl.textContent = 'Trong nòng: ' + shells.length + ' viên (Đầu đợt: ' + initLive + '🔴 · ' + initBlank + '🔵)';
      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + pLabel(winner) + ' THẮNG CHUNG CUỘC!';
        statusEl.className = 'status-banner win';
      } else {
        var extra = sawed ? ' · 🪚 NÒNG CƯA x2!' : (cuffed[1 - turn] ? ' · ⛓️ ĐỐI THỦ BỊ CÒNG!' : '');
        statusEl.textContent = 'Lượt: ' + pLabel(turn) + extra;
        statusEl.className = 'status-banner ' + (turn === 0 ? 'p1' : 'p2');
      }

      var ok = canActLocally();
      btnShootOpp.disabled = !ok;
      btnShootSelf.disabled = !ok;

      var viewSide = mode === 'local' ? turn : mySide;
      var myItems = inv[viewSide] || [];
      if (myItems.length === 0) {
        invBar.innerHTML = '<span class="bs-inv-empty">' + (roundIdx === 0 ? 'Hiệp 1 chưa có vật phẩm — cân não thuần xác suất!' : 'Hết vật phẩm (sẽ phát mới khi nạp lại băng đạn)') + '</span>';
      } else {
        invBar.innerHTML = myItems.map(function (id, idx) {
          var it = ITEMS[id];
          var dis = !ok || (id === 'saw' && sawed) || (id === 'heal' && hp[viewSide] >= maxHp) || (id === 'cuffs' && (cuffed[1 - viewSide] || cuffedLock[1 - viewSide]));
          return '<button type="button" class="bs-item-btn" data-bsi="' + idx + '" title="' + it.name + ': ' + it.desc + '"' + (dis ? ' disabled' : '') + '>' +
            '<span class="bs-item-ico">' + it.icon + '</span>' +
            '<span class="bs-item-nm">' + it.name + '</span>' +
          '</button>';
        }).join('');
      }
    }

    function dealItems(count) {
      if (count <= 0) return;
      for (var p = 0; p < 2; p++) {
        for (var k = 0; k < count && inv[p].length < 8; k++) {
          inv[p].push(ITEM_IDS[Math.floor(Math.random() * ITEM_IDS.length)]);
        }
      }
    }

    function loadNewChamber() {
      var total = Math.min(8, 3 + roundIdx + Math.floor(Math.random() * 3));
      var live = Math.max(1, Math.min(total - 1, Math.floor(total / 2) + (Math.random() < 0.45 ? 1 : 0)));
      var blank = total - live;
      initLive = live; initBlank = blank;
      shells = [];
      for (var i = 0; i < live; i++) shells.push(1);
      for (var j = 0; j < blank; j++) shells.push(0);
      loadDisplay = shells.slice();
      // Fisher-Yates shuffle
      for (var k = shells.length - 1; k > 0; k--) {
        var r = Math.floor(Math.random() * (k + 1));
        var t = shells[k]; shells[k] = shells[r]; shells[r] = t;
      }
      sawed = false; peekInfo = null; aiKnowsNext = null;
      dealItems(ROUND_CFGS[roundIdx].itemsPerLoad);
      phase = 'load';
      bannerText = 'NẠP ĐẠN MỚI: ' + live + ' ĐẠN THẬT 🔴 · ' + blank + ' ĐẠN GIẢ 🔵';
      bannerSub = 'Ghi nhớ số viên đạn trước khi xáo trộn vào băng!';
      bannerTimer = 2.6;
      playShotgunSfx('rack');
      updateControlsUI();
      if (isHost) syncNet({ kind: 'rack' });

      schedule(function () {
        if (destroyed || winner >= 0) return;
        phase = 'play';
        bannerTimer = 0;
        updateControlsUI();
        if (isHost) syncNet(null);
        if (mode === 'ai' && turn === 1) schedule(runDealerAI, 850);
      }, 2600);
    }

    function startRound(rIdx) {
      clearTimers();
      roundIdx = rIdx;
      var cfg = ROUND_CFGS[roundIdx];
      maxHp = cfg.hp;
      hp = [maxHp, maxHp];
      inv = [[], []];
      cuffed = [false, false]; cuffedLock = [false, false];
      turn = rIdx % 2 === 0 ? 0 : (mode === 'ai' ? 0 : 1);
      overlay.classList.add('hidden');
      loadNewChamber();
    }

    function finishMatch(winSide) {
      winner = winSide;
      phase = 'match_end';
      DuoArena.SFX.win();
      var won = winSide === mySide;
      if (DuoArena.Progress) {
        DuoArena.Progress.recordMatch('buckshot', { won: won, lost: !won, score: roundWins[mySide] * 500 });
        if (won) DuoArena.Progress.awardAchievement('buckshot', 'bs_survivor', 'Kẻ Sống Sót Bàn Cò Quay Nga');
      }
      overlay.innerHTML = DuoArena.UI.renderResultPanel({
        stars: won ? 3 : 1,
        title: '🏆 ' + pLabel(winSide) + ' CHIẾN THẮNG CÒ QUAY NGA!',
        subtitle: 'Kết thúc 3 hiệp đấu trí cân não sinh tử',
        stats: [
          { label: pLabel(0), value: roundWins[0] + ' hiệp' },
          { label: pLabel(1), value: roundWins[1] + ' hiệp' }
        ],
        actions: [{ id: 'bs-rematch', label: '🔫 Đấu lại từ Hiệp 1', cls: 'btn-primary' }]
      });
      overlay.classList.remove('hidden');
      overlay.querySelector('#bs-rematch').onclick = function () { restart(true); };
      updateControlsUI();
      if (isHost) syncNet(null);
    }

    function applyUseItem(actor, itemIdx) {
      if (phase !== 'play' || actor !== turn || winner >= 0) return;
      var id = inv[actor] && inv[actor][itemIdx];
      if (!id) return;
      var opp = 1 - actor;
      if (id === 'saw' && sawed) return;
      if (id === 'heal' && hp[actor] >= maxHp) return;
      if (id === 'cuffs' && (cuffed[opp] || cuffedLock[opp])) return;

      inv[actor].splice(itemIdx, 1);
      var msg = '';
      if (id === 'glass') {
        var nextLive = !!shells[0];
        if (actor === 1 && mode === 'ai') {
          aiKnowsNext = shells[0];
          msg = '🔍 Dealer đã soi viên đạn trong nòng...';
        } else {
          peekInfo = { viewer: actor, live: nextLive };
          msg = '🔍 Soi nòng: Viên kế tiếp là ' + (nextLive ? 'ĐẠN THẬT 🔴!' : 'ĐẠN GIẢ 🔵!');
          if (mode === 'online' && isHost && actor === 1) {
            DuoArena.Net.send({ type: 'bs_peek', live: nextLive ? 1 : 0, force: 1 });
            msg = '🔍 Khách đang soi viên đạn trong nòng...';
          }
        }
        DuoArena.SFX.gem();
      } else if (id === 'saw') {
        sawed = true;
        msg = '🪚 ' + pLabel(actor) + ' cưa ngắn nòng Shotgun (x2 sát thương)!';
        DuoArena.SFX.chop();
      } else if (id === 'beer') {
        var ej = shells.shift();
        peekInfo = null; aiKnowsNext = null;
        spawnEject(ej === 1);
        playShotgunSfx('rack');
        msg = '🍺 ' + pLabel(actor) + ' uống bia xả 1 viên: ' + (ej === 1 ? 'ĐẠN THẬT 🔴!' : 'ĐẠN GIẢ 🔵!');
        if (shells.length === 0) {
          addFloat(W / 2, H / 2 - 40, msg, '#38bdf8');
          updateControlsUI();
          if (isHost) syncNet({ kind: 'item', msg: msg, ej: ej === 1 ? 1 : 0 });
          schedule(loadNewChamber, 1000);
          return;
        }
      } else if (id === 'heal') {
        hp[actor] = Math.min(maxHp, hp[actor] + 1);
        msg = '🚬 ' + pLabel(actor) + ' hồi +1 máu (' + hp[actor] + '/' + maxHp + ')!';
        DuoArena.SFX.gem();
      } else if (id === 'cuffs') {
        cuffed[opp] = true; cuffedLock[opp] = true;
        msg = '⛓️ ' + pLabel(actor) + ' còng tay ' + pLabel(opp) + ' (mất 1 lượt)!';
        DuoArena.SFX.lever();
      } else if (id === 'inverter') {
        if (shells.length > 0) shells[0] = shells[0] === 1 ? 0 : 1;
        if (aiKnowsNext !== null) aiKnowsNext = aiKnowsNext === 1 ? 0 : 1;
        if (peekInfo) peekInfo.live = !peekInfo.live;
        msg = '🔄 ' + pLabel(actor) + ' đảo cực viên đạn trong nòng!';
        DuoArena.SFX.portal();
      }

      addFloat(W / 2, actor === 0 ? H - 150 : 140, msg, '#fde047');
      DuoArena.toast(msg);
      updateControlsUI();
      if (isHost) syncNet({ kind: 'item', msg: msg, ej: id === 'beer' ? (ej === 1 ? 1 : 0) : -1 });
    }

    function applyShot(actor, shootSelf) {
      if (phase !== 'play' || actor !== turn || winner >= 0 || shells.length === 0) return;
      phase = 'anim';
      var victim = shootSelf ? actor : (1 - actor);
      targetGunAngle = victim === 1 ? -Math.PI / 2 : Math.PI / 2;
      peekInfo = null; aiKnowsNext = null;
      updateControlsUI();

      schedule(function () {
        if (destroyed) return;
        var isLive = shells.shift() === 1;
        var dmg = isLive ? (sawed ? 2 : 1) : 0;
        var wasSawed = sawed;
        sawed = false;
        spawnEject(isLive);

        var hitY = victim === 1 ? 105 : H - 105;
        if (isLive) {
          playShotgunSfx('boom');
          recoil = 26; shakeMag = wasSawed ? 18 : 12;
          flashAlpha = 0.65; flashColor = '#ef4444';
          spawnBlast(W / 2, hitY, true);
          hp[victim] = Math.max(0, hp[victim] - dmg);
          addFloat(W / 2, hitY, '💥 ĐẠN THẬT! -' + dmg + ' MÁU!', '#ef4444');
        } else {
          playShotgunSfx('blank');
          recoil = 6; flashAlpha = 0.22; flashColor = '#38bdf8';
          spawnBlast(W / 2, hitY, false);
          addFloat(W / 2, hitY, '💨 TÁCH! Đạn giả' + (shootSelf ? ' — GIỮ LƯỢT!' : '!'), '#7dd3fc');
        }
        updateControlsUI();
        if (isHost) syncNet({ kind: 'shot', live: isLive ? 1 : 0, vic: victim, dmg: dmg, self: shootSelf ? 1 : 0 });

        schedule(function () {
          if (destroyed) return;
          // Check round KO
          if (hp[0] <= 0 || hp[1] <= 0) {
            var rWin = hp[0] > 0 ? 0 : 1;
            roundWins[rWin]++;
            if (roundWins[rWin] >= 2 || roundIdx >= 2) {
              finishMatch(roundWins[0] >= roundWins[1] ? 0 : 1);
              return;
            }
            phase = 'round_end';
            bannerText = '🏁 ' + pLabel(rWin) + ' THẮNG HIỆP ' + (roundIdx + 1) + '!';
            bannerSub = 'Chuẩn bị sang ' + ROUND_CFGS[roundIdx + 1].label + '...';
            bannerTimer = 2.4;
            DuoArena.SFX.win();
            updateControlsUI();
            if (isHost) syncNet(null);
            schedule(function () { if (!destroyed) startRound(roundIdx + 1); }, 2400);
            return;
          }

          // Determine next turn
          var keepTurn = shootSelf && !isLive;
          if (!keepTurn) {
            var opp = 1 - actor;
            if (cuffed[opp]) {
              cuffed[opp] = false;
              addFloat(W / 2, H / 2 - 20, '⛓️ ' + pLabel(opp) + ' bị còng — mất lượt!', '#fde047');
            } else {
              cuffedLock[opp] = false;
              turn = opp;
            }
          }

          if (shells.length === 0) {
            loadNewChamber();
          } else {
            phase = 'play';
            targetGunAngle = turn === 0 ? -Math.PI / 4 : Math.PI * 0.75;
            updateControlsUI();
            if (isHost) syncNet(null);
            if (mode === 'ai' && turn === 1) schedule(runDealerAI, 820);
          }
        }, 1050);
      }, 420);
    }

    function runDealerAI() {
      if (destroyed || phase !== 'play' || turn !== 1 || winner >= 0) return;
      var myInv = inv[1];
      // Smart probability calculation
      var remLive = shells.filter(function (s) { return s === 1; }).length;
      var remBlank = shells.length - remLive;
      var probLive = aiKnowsNext !== null ? aiKnowsNext : (remLive / Math.max(1, shells.length));

      // 1. Heal if injured
      var healIdx = myInv.indexOf('heal');
      if (healIdx !== -1 && hp[1] < maxHp) {
        applyUseItem(1, healIdx); schedule(runDealerAI, 780); return;
      }
      // 2. Use Magnifying Glass if shell unknown & mixed
      var glassIdx = myInv.indexOf('glass');
      if (glassIdx !== -1 && aiKnowsNext === null && remLive > 0 && remBlank > 0) {
        applyUseItem(1, glassIdx); schedule(runDealerAI, 850); return;
      }
      // 3. Use Inverter if shell is known blank -> flip to LIVE!
      var invIdx = myInv.indexOf('inverter');
      if (invIdx !== -1 && aiKnowsNext === 0) {
        applyUseItem(1, invIdx); schedule(runDealerAI, 800); return;
      }
      // 4. Use Handcuffs if opponent isn't cuffed and >1 shell left
      var cuffIdx = myInv.indexOf('cuffs');
      if (cuffIdx !== -1 && !cuffed[0] && !cuffedLock[0] && shells.length >= 2) {
        applyUseItem(1, cuffIdx); schedule(runDealerAI, 800); return;
      }
      // 5. Use Handsaw when confident next shell is LIVE!
      var sawIdx = myInv.indexOf('saw');
      if (sawIdx !== -1 && !sawed && probLive >= 0.75) {
        applyUseItem(1, sawIdx); schedule(runDealerAI, 800); return;
      }
      // 6. Use Beer if 50/50 uncertainty and >1 shell
      var beerIdx = myInv.indexOf('beer');
      if (beerIdx !== -1 && aiKnowsNext === null && probLive > 0.35 && probLive < 0.65 && shells.length >= 2) {
        applyUseItem(1, beerIdx); schedule(runDealerAI, 900); return;
      }
      // 7. Shoot decision: shoot opponent if probLive >= 0.5, else shoot self to keep turn!
      applyShot(1, probLive < 0.5);
    }

    // Pre-bake Noir Underground Club Table (60fps zero-overhead static backdrop!)
    var _bsOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var tableBgCache = _bsOff.canvas;
    (function bakeBuckshotTable() {
      var bc = _bsOff.ctx;
      var bg = bc.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 560);
      bg.addColorStop(0, '#2e2119'); bg.addColorStop(0.55, '#140e0c'); bg.addColorStop(1, '#060507');
      bc.fillStyle = bg; bc.fillRect(0, 0, W, H);

      // Distressed oak outer table with bevel & steel corner brackets
      var oak = bc.createLinearGradient(32, 24, W - 32, H - 24);
      oak.addColorStop(0, '#5c3114'); oak.addColorStop(0.5, '#3b1d0b'); oak.addColorStop(1, '#261106');
      bc.fillStyle = oak;
      bc.beginPath(); bc.roundRect(30, 22, W - 60, H - 44, 28); bc.fill();
      bc.strokeStyle = '#1a0b04'; bc.lineWidth = 4; bc.stroke();

      // Deep emerald-obsidian tactical felt mat with subtle weave
      var mat = bc.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
      mat.addColorStop(0, '#184031'); mat.addColorStop(0.65, '#0e261e'); mat.addColorStop(1, '#071410');
      bc.fillStyle = mat;
      bc.beginPath(); bc.roundRect(46, 38, W - 92, H - 76, 20); bc.fill();
      bc.strokeStyle = 'rgba(250, 204, 21, 0.28)'; bc.lineWidth = 2;
      bc.beginPath(); bc.roundRect(56, 48, W - 112, H - 96, 14); bc.stroke();

      // Embossed center aiming ring & metallic rivets
      bc.strokeStyle = 'rgba(250, 204, 21, 0.14)'; bc.lineWidth = 2;
      bc.beginPath(); bc.arc(W / 2, H / 2, 98, 0, Math.PI * 2); bc.stroke();
      bc.beginPath(); bc.arc(W / 2, H / 2, 132, 0, Math.PI * 2); bc.setLineDash([8, 8]); bc.stroke(); bc.setLineDash([]);
      [[48, 40], [W - 48, 40], [48, H - 40], [W - 48, H - 40]].forEach(function (rv) {
        bc.fillStyle = '#94a3b8'; bc.beginPath(); bc.arc(rv[0], rv[1], 5, 0, Math.PI * 2); bc.fill();
        bc.fillStyle = '#1e293b'; bc.beginPath(); bc.arc(rv[0] + 1, rv[1] + 1, 2, 0, Math.PI * 2); bc.fill();
      });

      // Overhead warm spotlight cone
      var spot = bc.createRadialGradient(W / 2, H / 2 - 20, 20, W / 2, H / 2, 340);
      spot.addColorStop(0, 'rgba(254, 240, 138, 0.09)'); spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bc.fillStyle = spot; bc.fillRect(0, 0, W, H);
    })();

    function drawTable() {
      ctx.save();
      var shk = (DuoArena.Settings && DuoArena.Settings.shakeScale) ? DuoArena.Settings.shakeScale() : 1;
      if (shakeMag > 0.2 && shk > 0) ctx.translate((Math.random() - 0.5) * shakeMag * shk, (Math.random() - 0.5) * shakeMag * shk);

      ctx.drawImage(tableBgCache, 0, 0, W, H);

      // Menacing Dealer Silhouette & Glowing Eyes in top shadow
      ctx.save();
      var dBreath = Math.sin(animT * 2.2) * 2.5;
      var dHit = (flashAlpha > 0.15 && targetGunAngle < 0);
      ctx.fillStyle = 'rgba(7, 8, 12, 0.72)';
      ctx.beginPath(); ctx.ellipse(W / 2, 54 + dBreath, 62, 24, 0, 0, Math.PI * 2); ctx.fill();
      var eyeCol = dHit ? '#ffffff' : (turn === 1 ? '#ef4444' : '#f59e0b');
      DuoArena.drawGlow(ctx, W / 2 - 14, 48 + dBreath, eyeCol, 14);
      DuoArena.drawGlow(ctx, W / 2 + 14, 48 + dBreath, eyeCol, 14);
      ctx.fillStyle = eyeCol;
      ctx.beginPath(); ctx.ellipse(W / 2 - 14, 48 + dBreath, 5.5, 2.8, 0.12, 0, Math.PI * 2);
      ctx.ellipse(W / 2 + 14, 48 + dBreath, 5.5, 2.8, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Draw Dealer / Opponent CRT Panel (Top) & Player CRT Panel (Bottom)
      if (!drawTable._grads) {
        var pg = ctx.createLinearGradient(0, -36, 0, 36);
        pg.addColorStop(0, 'rgba(15, 23, 42, 0.94)'); pg.addColorStop(1, 'rgba(7, 10, 18, 0.96)');
        var wg = ctx.createLinearGradient(-126, -15, -126, 17);
        wg.addColorStop(0, '#b45309'); wg.addColorStop(0.45, '#78350f'); wg.addColorStop(1, '#3b1806');
        var rg = ctx.createLinearGradient(0, -14, 0, 14);
        rg.addColorStop(0, '#64748b'); rg.addColorStop(0.4, '#334155'); rg.addColorStop(1, '#0f172a');
        var bg = ctx.createLinearGradient(0, -11, 0, 11);
        bg.addColorStop(0, '#cbd5e1'); bg.addColorStop(0.35, '#64748b'); bg.addColorStop(1, '#1e293b');
        drawTable._grads = { panel: pg, wood: wg, rec: rg, bar: bg };
      }
      function drawSeat(idx, cy) {
        var isTurn = turn === idx && phase === 'play';
        ctx.save();
        ctx.translate(W / 2, cy);
        ctx.fillStyle = drawTable._grads.panel;
        ctx.strokeStyle = isTurn ? (idx === 0 ? '#f97316' : '#ef4444') : 'rgba(148,163,184,0.28)';
        ctx.lineWidth = isTurn ? 2.8 : 1.5;
        ctx.beginPath(); ctx.roundRect(-235, -34, 470, 68, 14); ctx.fill(); ctx.stroke();
        ctx.translate(-W / 2, -cy);

        // Name + Cuff indicator (cached avatar emoji!)
        DuoArena.drawEmoji(ctx, idx === 1 ? '💀' : '🤠', W / 2 - 208, cy - 13, 15);
        ctx.fillStyle = isTurn ? '#fde047' : '#e2e8f0';
        ctx.font = '800 14px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(pLabel(idx) + (cuffed[idx] ? '  [BỊ CÒNG]' : ''), W / 2 - 194, cy - 13);

        // Retro CRT Defibrillator Screen + Glowing Green HP Bars
        ctx.fillStyle = '#04120c'; ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(W / 2 - 218, cy + 1, maxHp * 32 + 10, 26, 6); ctx.fill(); ctx.stroke();
        for (var h = 0; h < maxHp; h++) {
          var hx = W / 2 - 212 + h * 32;
          var lit = h < hp[idx];
          ctx.fillStyle = lit ? '#22c55e' : '#0f261c';
          ctx.strokeStyle = lit ? '#86efac' : '#1e3a2e'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(hx, cy + 5, 24, 18, 3); ctx.fill(); ctx.stroke();
          if (lit) { ctx.fillStyle = '#fef08a'; ctx.fillRect(hx + 9, cy + 9, 6, 10); }
        }

        // Mini ECG pulse line on CRT right
        var ecgX = W / 2 - 196 + maxHp * 32;
        if (hp[idx] > 0) {
          ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (var ex = 0; ex < 34; ex += 2) {
            var ph = ((ex + animT * 45) % 34) / 34;
            var ey = cy + 14 + (ph > 0.42 && ph < 0.5 ? -8 : (ph >= 0.5 && ph < 0.56 ? 6 : 0));
            if (ex === 0) ctx.moveTo(ecgX + ex, ey); else ctx.lineTo(ecgX + ex, ey);
          }
          ctx.stroke();
        }

        // Item icons tray on right side of panel (cached emojis!)
        var itemsArr = inv[idx] || [];
        if (itemsArr.length === 0) {
          ctx.fillStyle = '#64748b'; ctx.font = '700 12px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('Không có đồ', W / 2 + 216, cy + 12);
        } else {
          for (var ii = 0; ii < itemsArr.length; ii++) {
            var ix = W / 2 + 206 - (itemsArr.length - 1 - ii) * 26;
            DuoArena.drawEmoji(ctx, ITEMS[itemsArr[ii]].icon, ix, cy + 12, 18);
          }
        }
        ctx.restore();
      }
      drawSeat(1, 102);
      drawSeat(0, H - 92);

      // Center 12-Gauge Pump Shotgun + Laser Sight + Recoil + Sawed Barrel Visual
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(gunAngle);
      ctx.translate(-recoil, 0);
      var bLen = sawed ? 82 : 136;

      // Subtle tactical laser aim line during play/anim
      if (phase === 'play' || phase === 'anim') {
        ctx.strokeStyle = sawed ? 'rgba(239, 68, 68, 0.55)' : 'rgba(250, 204, 21, 0.28)';
        ctx.lineWidth = sawed ? 2.5 : 1.8; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(24 + bLen, -3); ctx.lineTo(24 + bLen + 105, -3); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Ground contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath(); ctx.roundRect(-124, -8, bLen + 148, 30, 8); ctx.fill();
      // Walnut Wooden Buttstock with grain highlight (cached gradients!)
      ctx.fillStyle = drawTable._grads.wood; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-126, -11); ctx.lineTo(-42, -9); ctx.lineTo(-42, 10); ctx.lineTo(-126, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#18181b'; ctx.fillRect(-128, -11, 7, 28); // rubber recoil pad
      // Brushed Steel Receiver & Trigger Guard
      ctx.fillStyle = drawTable._grads.rec; ctx.beginPath(); ctx.roundRect(-46, -13, 72, 26, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-26, 14, 8, 0, Math.PI); ctx.stroke(); // trigger guard
      ctx.fillStyle = '#090d16'; ctx.fillRect(-14, -8, 26, 12); // ejection breech
      if (recoil > 4) { ctx.fillStyle = '#facc15'; ctx.fillRect(-10, -6, 14, 8); }
      // Twin Steel Barrels + Vented Rib + Brass Bead Sight
      ctx.fillStyle = drawTable._grads.bar; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.fillRect(26, -10, bLen, 11); ctx.strokeRect(26, -10, bLen, 11);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(26, 1, bLen - 14, 8); ctx.strokeRect(26, 1, bLen - 14, 8);
      if (!sawed) {
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(24 + bLen, -11, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      // Ribbed Wooden Pump Forend
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(38, 0, 48, 13, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.5;
      for (var grv = 44; grv <= 80; grv += 6) { ctx.beginPath(); ctx.moveTo(grv, 2); ctx.lineTo(grv, 11); ctx.stroke(); }
      if (sawed) {
        ctx.fillStyle = '#ef4444'; ctx.font = '800 12px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚡ x2 DMG', 62, -19);
      }
      ctx.restore();

      // Tactile Brass & Slate Shell Counter Tray on Left Side
      ctx.save();
      ctx.fillStyle = 'rgba(10, 15, 26, 0.9)'; ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(68, H / 2 - 64, 140, 128, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = '800 11px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BĂNG ĐẠN HIỆN TẠI', 138, H / 2 - 44);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 24px JetBrains Mono, monospace';
      ctx.fillText(shells.length + ' VIÊN', 138, H / 2 - 14);
      // Draw mini shell dots for remaining count
      var dotStep = 14, dStart = 138 - ((shells.length - 1) * dotStep) / 2;
      for (var sd = 0; sd < shells.length; sd++) {
        ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(dStart + sd * dotStep - 4, H / 2 + 4, 8, 14, 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Đầu đợt: ' + initLive + ' Đỏ · ' + initBlank + ' Xanh', 138, H / 2 + 32);
      if (peekInfo && (mode !== 'online' || peekInfo.viewer === mySide)) {
        ctx.fillStyle = peekInfo.live ? '#ef4444' : '#38bdf8';
        ctx.font = '800 11.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText('SOI: ' + (peekInfo.live ? 'ĐẠN THẬT!' : 'ĐẠN GIẢ!'), 138, H / 2 + 52);
      }
      ctx.restore();

      // Right-Side Round & Rules Quick Plaque
      ctx.save();
      ctx.fillStyle = 'rgba(10, 15, 26, 0.85)'; ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(W - 208, H / 2 - 52, 140, 104, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TỶ SỐ HIỆP', W - 138, H / 2 - 32);
      ctx.fillStyle = '#fde047'; ctx.font = '800 26px JetBrains Mono, monospace';
      ctx.fillText(roundWins[0] + ' – ' + roundWins[1], W - 138, H / 2 - 2);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Tự bắn Giả = Giữ lượt', W - 138, H / 2 + 28);
      ctx.restore();

      // Ejected spinning shells
      for (var ei = 0; ei < ejectedShells.length; ei++) {
        var es = ejectedShells[ei];
        ctx.save(); ctx.translate(es.x, es.y); ctx.rotate(es.rot);
        ctx.fillStyle = es.live ? '#dc2626' : '#0284c7'; ctx.fillRect(-10, -5, 16, 10);
        ctx.fillStyle = '#facc15'; ctx.fillRect(6, -5, 5, 10);
        ctx.restore();
      }

      // Particles
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.col; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Muzzle flash overlay
      if (flashAlpha > 0.01) {
        ctx.fillStyle = flashColor; ctx.globalAlpha = flashAlpha;
        ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }

      // Shell Load Reveal Banner
      if (bannerTimer > 0 && bannerText) {
        ctx.save();
        ctx.fillStyle = 'rgba(9, 13, 22, 0.92)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(W / 2 - 270, H / 2 - 66, 540, 132, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.font = '800 19px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(bannerText, W / 2, H / 2 - 34);
        ctx.fillStyle = '#cbd5e1'; ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
        ctx.fillText(bannerSub, W / 2, H / 2 - 8);
        if (phase === 'load' && loadDisplay.length > 0) {
          var sw = 34, startX = W / 2 - ((loadDisplay.length * sw) / 2) + 8;
          for (var si = 0; si < loadDisplay.length; si++) {
            var sx = startX + si * sw, sy = H / 2 + 16;
            ctx.fillStyle = loadDisplay[si] === 1 ? '#dc2626' : '#0284c7';
            ctx.beginPath(); ctx.roundRect(sx, sy, 20, 32, 4); ctx.fill();
            ctx.fillStyle = '#facc15'; ctx.fillRect(sx, sy + 24, 20, 8);
          }
        }
        ctx.restore();
      }

      // Floating callouts
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 20px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#09090b'; ctx.fillText(fl.text, fl.x + 2, fl.y + 2);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function step(dt) {
      animT += dt;
      gunAngle += (targetGunAngle - gunAngle) * Math.min(1, dt * 11);
      if (recoil > 0) recoil = Math.max(0, recoil - dt * 85);
      if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.4);
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 32);
      if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
      for (var ei = ejectedShells.length - 1; ei >= 0; ei--) {
        var es = ejectedShells[ei];
        es.x += es.vx * dt; es.y += es.vy * dt; es.vy += 520 * dt; es.rot += es.vrot * dt; es.life -= dt;
        if (es.life <= 0) ejectedShells.splice(ei, 1);
      }
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(p, 1);
      }
      for (var f = floats.length - 1; f >= 0; f--) {
        floats[f].y -= 28 * dt; floats[f].life -= dt;
        if (floats[f].life <= 0) floats.splice(f, 1);
      }
    }

    function loop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (DuoArena.Pause && DuoArena.Pause.isPaused()) { lastT = now; return; }
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      step(dt);
      drawTable();
    }

    function restart(broadcast) {
      clearTimers();
      winner = -1; roundWins = [0, 0];
      if (mode === 'online' && isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'bs_req_restart', force: 1 }); DuoArena.toast('Đã gửi yêu cầu chơi lại tới chủ phòng.'); }
        return;
      }
      startRound(0);
    }

    btnShootOpp.onclick = function () {
      btnShootOpp.blur();
      if (!canActLocally()) return;
      if (mode === 'online' && isGuest) { bsNetLock = true; updateControlsUI(); schedule(function () { if (bsNetLock) { bsNetLock = false; updateControlsUI(); } }, 1200); DuoArena.Net.send({ type: 'bs_shoot', self: 0, force: 1 }); }
      else applyShot(turn, false);
    };
    btnShootSelf.onclick = function () {
      btnShootSelf.blur();
      if (!canActLocally()) return;
      if (mode === 'online' && isGuest) { bsNetLock = true; updateControlsUI(); schedule(function () { if (bsNetLock) { bsNetLock = false; updateControlsUI(); } }, 1200); DuoArena.Net.send({ type: 'bs_shoot', self: 1, force: 1 }); }
      else applyShot(turn, true);
    };
    invBar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bsi]');
      if (!b || b.disabled || !canActLocally()) return;
      var idx = Number(b.dataset.bsi);
      if (mode === 'online' && isGuest) {
        bsNetLock = true; updateControlsUI();
        schedule(function () { if (bsNetLock) { bsNetLock = false; updateControlsUI(); } }, 1200);
        DuoArena.Net.send({ type: 'bs_item', idx: idx, force: 1 });
      } else applyUseItem(turn, idx);
    });

    var bsKeys = {};
    var bsKeyCtrl = DuoArena.createKeyInput(bsKeys, {
      onDown: function (code) {
        if (destroyed || !canActLocally()) return;
        if (code === 'Digit1') btnShootOpp.click();
        else if (code === 'Digit2') btnShootSelf.click();
      }
    });

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'bs_sync_req') syncNet(null);
        else if (isHost && msg.type === 'bs_shoot') applyShot(1, !!msg.self);
        else if (isHost && msg.type === 'bs_item') applyUseItem(1, Number(msg.idx));
        else if (isHost && msg.type === 'bs_req_restart') restart(true);
        else if (isGuest && msg.type === 'bs_peek') {
          peekInfo = { viewer: 1, live: !!msg.live };
          DuoArena.toast('🔍 Kính lúp: Viên kế tiếp là ' + (msg.live ? 'ĐẠN THẬT 🔴!' : 'ĐẠN GIẢ 🔵!'));
        } else if (isGuest && msg.type === 'bs_st') {
          bsNetLock = false;
          roundIdx = msg.r || 0; hp = msg.hp || hp; maxHp = msg.mhp || maxHp; roundWins = msg.rw || roundWins;
          inv = msg.inv || inv; initLive = msg.iL || 0; initBlank = msg.iB || 0;
          shells = new Array(msg.sCnt || 0).fill(0);
          loadDisplay = msg.ld || []; turn = msg.t || 0; sawed = !!msg.sw; cuffed = msg.cf || [false, false];
          phase = msg.ph || 'play'; bannerText = msg.bt || ''; bannerSub = msg.bs || ''; bannerTimer = msg.btm || 0;
          if (msg.ev) {
            if (msg.ev.kind === 'rack') playShotgunSfx('rack');
            else if (msg.ev.kind === 'item') {
              if (msg.ev.msg) { addFloat(W / 2, H / 2 - 20, msg.ev.msg, '#fde047'); DuoArena.toast(msg.ev.msg); }
              if (msg.ev.ej >= 0) { spawnEject(msg.ev.ej === 1); playShotgunSfx('rack'); }
            } else if (msg.ev.kind === 'shot') {
              peekInfo = null;
              targetGunAngle = msg.ev.vic === 1 ? -Math.PI / 2 : Math.PI / 2;
              spawnEject(!!msg.ev.live);
              var hy = msg.ev.vic === 1 ? 105 : H - 105;
              if (msg.ev.live) {
                playShotgunSfx('boom'); recoil = 24; shakeMag = 14; flashAlpha = 0.6; flashColor = '#ef4444';
                spawnBlast(W / 2, hy, true); addFloat(W / 2, hy, '💥 ĐẠN THẬT! -' + msg.ev.dmg + ' MÁU!', '#ef4444');
              } else {
                playShotgunSfx('blank'); recoil = 6; flashAlpha = 0.2; flashColor = '#38bdf8';
                spawnBlast(W / 2, hy, false); addFloat(W / 2, hy, '💨 TÁCH! Đạn giả!', '#7dd3fc');
              }
            }
          }
          if (msg.w < 0 && winner >= 0) { winner = -1; overlay.classList.add('hidden'); }
          updateControlsUI();
          if (msg.w >= 0 && winner < 0) finishMatch(msg.w);
        }
      });
    }

    window.addEventListener('resize', resize);
    resize();
    if (mode === 'online' && isGuest) {
      statusEl.textContent = 'Đang đồng bộ bàn Cò Quay Nga...';
      DuoArena.Net.send({ type: 'bs_sync_req', force: 1 });
    } else {
      restart(false);
    }
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () { restart(true); },
      destroy: function () {
        destroyed = true;
        clearTimers();
        cancelAnimationFrame(rafId);
        bsKeyCtrl.destroy();
        window.removeEventListener('resize', resize);
      }
    };
  };

  /* =========================================================================
     2. QUÁN RƯỢU NÓI DỐI / LIAR'S DECK (2–4 NGƯỜI · ĐẤU TRÍ NÓI DỐI + Ổ QUAY 6 VIÊN)
     ========================================================================= */
  DuoArena.createLiarsBarGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var SEAT_COLS = ['#f97316', '#38bdf8', '#22c55e', '#a855f7'];
    var SEAT_AVATARS = ['🦊', '🐂', '🐺', '🐗'];
    var CARD_LABELS = { A: 'Át (A)', K: 'Già (K)', Q: 'Đầm (Q)', J: 'Joker 🃏' };
    var CARD_ICONS = { A: 'A♠', K: 'K♦', Q: 'Q♥', J: '🃏' };
    var CARD_META = {
      A: { rank: 'A', suit: '♠', red: false, joker: false },
      K: { rank: 'K', suit: '♦', red: true,  joker: false },
      Q: { rank: 'Q', suit: '♥', red: true,  joker: false },
      J: { rank: '★', suit: '🃏', red: false, joker: true }
    };
    function revolverCylinderSVG(firedCount, isSpinning) {
      var pts = [[50, 20], [76, 35], [76, 65], [50, 80], [24, 65], [24, 35]];
      var chHtml = pts.map(function (pt, idx) {
        var isFired = idx < firedCount;
        return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="10.5" fill="' + (isFired ? '#dc2626' : '#0b0f19') + '" stroke="' + (isFired ? '#fca5a5' : '#64748b') + '" stroke-width="2.2"/>' +
          (isFired ? '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="3.5" fill="#fde047"/>' : '');
      }).join('');
      return '<svg class="lb-revolver-svg' + (isSpinning ? ' spinning' : '') + '" viewBox="0 0 100 100" fill="none">' +
        '<defs><radialGradient id="lbCylG" cx="38%" cy="32%" r="68%"><stop stop-color="#64748b"/><stop offset="0.55" stop-color="#1e293b"/><stop offset="1" stop-color="#090d16"/></radialGradient></defs>' +
        '<circle cx="50" cy="50" r="45" fill="url(#lbCylG)" stroke="#d97706" stroke-width="3.5"/>' +
        '<circle cx="50" cy="50" r="40" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1.2"/>' +
        chHtml +
        '<circle cx="50" cy="50" r="9" fill="#0f172a" stroke="#f59e0b" stroke-width="2.2"/>' +
        '<circle cx="50" cy="50" r="3" fill="#facc15"/>' +
      '</svg>';
    }

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 4;
    var tableCard = 'A';
    var hands = [], alive = [], bullets = [], shotsTaken = [];
    var selected = []; // indices in current player's hand (1..3)
    var lastPlay = null; // { player, cards: [...] }
    var turn = 0, winner = -1, phase = 'play', passHidden = false, roundLog = '', lbNetLock = false;
    var timers = [];

    function schedule(fn, ms) { var id = setTimeout(function () { var ix = timers.indexOf(id); if (ix !== -1) timers.splice(ix, 1); fn(); }, ms); timers.push(id); return id; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function isAI(p) { return mode === 'ai' && p > 0; }
    function pName(p) {
      if (mode === 'ai') return p === 0 ? 'Bạn' : ('Khách AI ' + p);
      if (mode === 'online') return p === myIdx ? 'Bạn' : (p === 0 ? 'Chủ phòng' : (numPlayers > 2 ? ('Khách ' + p) : 'Khách'));
      return 'Người chơi ' + (p + 1);
    }

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="lb-status">Quán Rượu Nói Dối</span>' +
            '<span class="pill-stat" style="border-color:rgba(250,204,21,0.65)">🃏 Lá Bàn: <strong id="lb-table-card">Át (A)</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-lbp="2">2P</button>' +
                '<button type="button" class="btn-sm" data-lbp="3">3P</button>' +
                '<button type="button" class="btn-sm active" data-lbp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm btn-go hidden" id="lb-rematch">Chơi ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="lb-stage">' +
          '<div class="lb-seats" id="lb-seats"></div>' +
          '<div class="lb-center-table" id="lb-center">' +
            '<div class="lb-liar-stamp hidden" id="lb-stamp">🚨 NÓI DỐI!</div>' +
            '<div class="lb-table-row">' +
              '<div class="lb-revolver-wrap" id="lb-rev-wrap"></div>' +
              '<div style="display:flex;flex-direction:column;align-items:center;gap:10px;flex:1;min-width:240px">' +
                '<div class="lb-table-badge" id="lb-table-badge">🃏 LÁ BÀN: ÁT (A)</div>' +
                '<div class="lb-pile-info" id="lb-pile-info">Bàn đang trống — Người đi đầu hãy úp 1–3 lá!</div>' +
                '<div class="lb-reveal-cards" id="lb-reveal"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="lb-controls" id="lb-controls">' +
            '<button type="button" class="btn-primary" id="lb-btn-play" disabled>🃏 Úp bài tuyên bố (0/3)</button>' +
            '<button type="button" class="btn-secondary" id="lb-btn-liar" style="border-color:#ef4444;color:#fca5a5" disabled>🚨 BẮT NÓI DỐI! (LIAR!)</button>' +
          '</div>' +
          '<div class="uno-hand-wrap" id="lb-hand-wrap">' +
            '<div class="uno-hand-head"><strong id="lb-hand-title">Bài trên tay</strong><span id="lb-hand-hint">Chọn 1–3 lá để úp xuống bàn (có thể nói dối!)</span></div>' +
            '<div class="uno-hand" id="lb-hand"></div>' +
          '</div>' +
          '<div class="uno-pass hidden" id="lb-pass">' +
            '<strong id="lb-pass-title">Chuyển máy</strong>' +
            '<span>Che kín bài trước khi người kế tiếp xem bài của mình.</span>' +
            '<button type="button" class="btn-primary" id="lb-pass-go">Mở bài của tôi ▶</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var statusEl = container.querySelector('#lb-status');
    var tableCardEl = container.querySelector('#lb-table-card');
    var rematchBtn = container.querySelector('#lb-rematch');
    var seatsEl = container.querySelector('#lb-seats');
    var pileInfoEl = container.querySelector('#lb-pile-info');
    var revealEl = container.querySelector('#lb-reveal');
    var revWrapEl = container.querySelector('#lb-rev-wrap');
    var stampEl = container.querySelector('#lb-stamp');
    var tableBadgeEl = container.querySelector('#lb-table-badge');
    var playBtn = container.querySelector('#lb-btn-play');
    var liarBtn = container.querySelector('#lb-btn-liar');
    var handWrap = container.querySelector('#lb-hand-wrap');
    var handTitle = container.querySelector('#lb-hand-title');
    var handEl = container.querySelector('#lb-hand');
    var passBox = container.querySelector('#lb-pass');
    var passTitle = container.querySelector('#lb-pass-title');

    function viewerIdx() {
      if (mode === 'online') return myIdx;
      if (mode === 'ai') return 0;
      return turn;
    }

    function canAct() {
      if (phase !== 'play' || winner >= 0 || passHidden || lbNetLock) return false;
      if (mode === 'online') return turn === myIdx;
      return !isAI(turn);
    }

    function nextAliveWithCards(from) {
      for (var s = 1; s <= numPlayers; s++) {
        var idx = (from + s) % numPlayers;
        if (alive[idx] && hands[idx] && hands[idx].length > 0) return idx;
      }
      return -1;
    }

    function syncNet(note) {
      if (!isHost) return;
      DuoArena.Net.send({
        type: 'lb_st', tc: tableCard, h: hands, al: alive, sh: shotsTaken,
        lp: lastPlay ? { p: lastPlay.player, n: lastPlay.cards.length, rev: (phase === 'reveal' || phase === 'roulette') ? lastPlay.cards : null } : null,
        t: turn, ph: phase, w: winner, log: roundLog, note: note || '', force: 1
      });
    }

    function dealDeckRound() {
      clearTimers();
      var alivePlayers = [];
      for (var p = 0; p < numPlayers; p++) if (alive[p]) alivePlayers.push(p);
      if (alivePlayers.length <= 1) {
        winner = alivePlayers.length === 1 ? alivePlayers[0] : 0;
        phase = 'done';
        DuoArena.SFX.win();
        if (DuoArena.Progress) DuoArena.Progress.recordMatch('liarsbar', { won: winner === myIdx, lost: winner !== myIdx });
        render();
        if (isHost) syncNet('');
        return;
      }

      var deck = [];
      for (var i = 0; i < 6; i++) { deck.push('A'); deck.push('K'); deck.push('Q'); }
      deck.push('J'); deck.push('J');
      for (var j = deck.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = deck[j]; deck[j] = deck[k]; deck[k] = t;
      }
      tableCard = ['A', 'K', 'Q'][Math.floor(Math.random() * 3)];
      hands = [];
      for (var q = 0; q < numPlayers; q++) {
        var h = [];
        if (alive[q]) for (var c = 0; c < 5 && deck.length; c++) h.push(deck.pop());
        hands.push(h);
      }
      selected = []; lastPlay = null; phase = 'play'; passHidden = false;
      turn = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
      roundLog = 'Ván mới — Lá Của Bàn là ' + CARD_LABELS[tableCard] + '!';
      DuoArena.SFX.flip();
      render();
      if (isHost) syncNet(roundLog);
      if (isAI(turn)) schedule(runAI, 850);
    }

    function pullRevolverTrigger(loserIdx, reasonText) {
      phase = 'roulette';
      roundLog = reasonText + ' → ' + pName(loserIdx) + ' phải bóp cò ổ quay (' + (shotsTaken[loserIdx] + 1) + '/6)!';
      DuoArena.toast(roundLog, true);
      render();
      if (isHost) syncNet(roundLog);

      schedule(function () {
        if (winner >= 0) return;
        shotsTaken[loserIdx]++;
        var hit = shotsTaken[loserIdx] >= bullets[loserIdx];
        if (hit) {
          alive[loserIdx] = false;
          playShotgunSfx('boom');
          roundLog = '💥 ĐOÀNG!! ' + pName(loserIdx) + ' dính đạn thật & bị loại khỏi quán!';
          DuoArena.toast(roundLog, true);
        } else {
          playShotgunSfx('blank');
          roundLog = '💨 TÁCH! ' + pName(loserIdx) + ' thoát chết ngoạn mục (' + shotsTaken[loserIdx] + '/6)!';
          DuoArena.toast(roundLog);
        }
        render();
        if (isHost) syncNet(roundLog);
        schedule(dealDeckRound, 2100);
      }, 1500);
    }

    function applyPlayCards(pIdx, indices) {
      if (phase !== 'play' || pIdx !== turn || winner >= 0) return;
      if (!Array.isArray(indices) || indices.length < 1 || indices.length > 3) return;
      var uniq = [];
      indices.forEach(function (i) {
        if (Number.isInteger(i) && i >= 0 && i < hands[pIdx].length && uniq.indexOf(i) === -1) uniq.push(i);
      });
      if (uniq.length === 0) return;
      uniq.sort(function (a, b) { return b - a; });
      var played = [];
      uniq.forEach(function (idx) { played.push(hands[pIdx].splice(idx, 1)[0]); });
      lastPlay = { player: pIdx, cards: played };
      selected = [];
      DuoArena.SFX.flip();

      var nxt = nextAliveWithCards(pIdx);
      // If only 1 player with cards remains, force automatic liar check on this play!
      var playersWithCards = 0;
      for (var c = 0; c < numPlayers; c++) if (alive[c] && hands[c].length > 0) playersWithCards++;
      if (nxt < 0 || playersWithCards <= 1) {
        roundLog = pName(pIdx) + ' úp ' + played.length + ' lá cuối — tự động lật kiểm tra!';
        var forcedCaller = (nxt >= 0 && nxt !== pIdx) ? nxt : -1;
        if (forcedCaller < 0) {
          for (var fc = 1; fc < numPlayers; fc++) {
            var cand = (pIdx + fc) % numPlayers;
            if (alive[cand]) { forcedCaller = cand; break; }
          }
        }
        if (forcedCaller < 0) forcedCaller = (pIdx + 1) % numPlayers;
        applyCallLiar(forcedCaller, true);
        return;
      }

      roundLog = pName(pIdx) + ' úp ' + played.length + ' lá và tuyên bố: "' + played.length + ' lá ' + CARD_LABELS[tableCard] + '!"';
      turn = nxt;
      if (mode === 'local') passHidden = true;
      render();
      if (isHost) syncNet('');
      if (isAI(turn)) schedule(runAI, 880);
    }

    function applyCallLiar(callerIdx, autoForced) {
      if ((phase !== 'play' && !autoForced) || !lastPlay || winner >= 0) return;
      if (!autoForced && callerIdx !== turn) return;
      phase = 'reveal';
      var accused = lastPlay.player;
      var isTruth = lastPlay.cards.every(function (c) { return c === tableCard || c === 'J'; });
      DuoArena.SFX.warning();
      roundLog = pName(callerIdx) + ' hô 🚨 NÓI DỐI! Lật bài của ' + pName(accused) + ': ' + lastPlay.cards.map(function (c) { return CARD_ICONS[c]; }).join(' ');
      render();
      if (isHost) syncNet(roundLog);

      schedule(function () {
        if (isTruth) {
          pullRevolverTrigger(callerIdx, '✅ Toàn bộ là bài THẬT! ' + pName(callerIdx) + ' bắt nhầm');
        } else {
          pullRevolverTrigger(accused, '🚨 BẮT QUẢ TANG NÓI DỐI! ' + pName(accused) + ' đã lừa gạt');
        }
      }, 1600);
    }

    function runAI() {
      if (phase !== 'play' || !isAI(turn) || winner >= 0) return;
      var hand = hands[turn];
      // Decide whether to call LIAR on lastPlay
      if (lastPlay) {
        var cnt = lastPlay.cards.length;
        var myReal = hand.filter(function (c) { return c === tableCard || c === 'J'; }).length;
        var callProb = cnt >= 3 ? 0.56 : (cnt === 2 ? 0.34 : 0.16);
        if (myReal >= 3) callProb += 0.22;
        if (hand.length === 0 || Math.random() < callProb) {
          applyCallLiar(turn, false);
          return;
        }
      }
      // Play real matching cards if available, otherwise bluff 1-2 cards!
      var realIdx = [], fakeIdx = [];
      for (var i = 0; i < hand.length; i++) {
        if (hand[i] === tableCard || hand[i] === 'J') realIdx.push(i);
        else fakeIdx.push(i);
      }
      if (realIdx.length > 0 && Math.random() < 0.78) {
        applyPlayCards(turn, realIdx.slice(0, Math.min(2, realIdx.length)));
      } else {
        var pool = fakeIdx.length > 0 ? fakeIdx : realIdx;
        applyPlayCards(turn, pool.slice(0, Math.min(Math.random() < 0.65 ? 1 : 2, pool.length)));
      }
    }

    function render() {
      rematchBtn.classList.toggle('hidden', winner < 0);
      tableCardEl.textContent = CARD_LABELS[tableCard] || tableCard;
      container.querySelectorAll('[data-lbp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.lbp) === numPlayers);
      });

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + pName(winner) + ' sống sót cuối cùng & thắng quán!';
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = 'Lượt: ' + pName(turn);
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      var sHtml = '';
      for (var p = 0; p < numPlayers; p++) {
        var chDots = '';
        for (var c = 0; c < 6; c++) chDots += '<span class="lb-ch-dot' + (c < shotsTaken[p] ? ' fired' : '') + '"></span>';
        var isAccused = lastPlay && lastPlay.player === p && (phase === 'reveal' || phase === 'roulette');
        sHtml += '<div class="lb-seat' + (p === turn && phase === 'play' ? ' active' : '') + (isAccused ? ' accused' : '') + (!alive[p] ? ' dead' : '') + '">' +
          '<div class="lb-seat-top"><span class="lb-avatar" style="border-color:' + SEAT_COLS[p] + '">' + (alive[p] ? SEAT_AVATARS[p % 4] : '💀') + '</span><strong>' + pName(p) + '</strong>' +
          '<span>' + (!alive[p] ? 'Đã loại' : ('🃏 ' + (hands[p] ? hands[p].length : 0))) + '</span></div>' +
          '<div class="lb-revolver-bar" title="Ổ quay 6 viên">🔫 ' + chDots + ' <small>' + shotsTaken[p] + '/6</small></div>' +
        '</div>';
      }
      seatsEl.innerHTML = sHtml;

      if (tableBadgeEl) tableBadgeEl.textContent = '🃏 LÁ BÀN HIỆN TẠI: ' + (CARD_LABELS[tableCard] || tableCard).toUpperCase();
      if (stampEl) stampEl.classList.toggle('hidden', phase !== 'reveal' && phase !== 'roulette');
      if (revWrapEl) {
        var revTarget = (lastPlay && (phase === 'reveal' || phase === 'roulette')) ? lastPlay.player : turn;
        var fCnt = shotsTaken[revTarget] || 0;
        revWrapEl.innerHTML = revolverCylinderSVG(fCnt, phase === 'roulette') +
          '<small style="color:#fde68a;font-size:11px;font-weight:800">Ổ quay ' + pName(revTarget) + ': ' + fCnt + '/6</small>';
      }

      pileInfoEl.textContent = roundLog || 'Đang chờ lượt đánh...';
      if (lastPlay && (phase === 'reveal' || phase === 'roulette') && lastPlay.cards) {
        revealEl.innerHTML = lastPlay.cards.map(function (c) {
          var okC = c === tableCard || c === 'J';
          return '<div class="lb-card-show ' + (okC ? 'truth' : 'lie') + '">' + CARD_ICONS[c] + '</div>';
        }).join('');
      } else if (lastPlay) {
        var backs = '';
        for (var b = 0; b < (lastPlay.cards ? lastPlay.cards.length : 1); b++) backs += '<div class="lb-card-show back">✦</div>';
        revealEl.innerHTML = backs;
      } else {
        revealEl.innerHTML = '';
      }

      var ok = canAct();
      passBox.classList.toggle('hidden', !passHidden);
      handWrap.classList.toggle('hidden', passHidden);
      playBtn.disabled = !ok || selected.length === 0;
      playBtn.textContent = '🃏 Úp ' + selected.length + ' lá ("' + CARD_LABELS[tableCard] + '")';
      liarBtn.disabled = !ok || !lastPlay;

      if (passHidden) {
        passTitle.textContent = 'Chuyển máy cho ' + pName(turn);
        return;
      }
      var v = viewerIdx();
      var myHand = hands[v] || [];
      handTitle.textContent = 'Bài của ' + pName(v) + ' (' + myHand.length + ' lá) — Lá Bàn: ' + CARD_LABELS[tableCard];
      handEl.innerHTML = myHand.map(function (c, idx) {
        var sel = selected.indexOf(idx) !== -1;
        var match = c === tableCard || c === 'J';
        var cm = CARD_META[c] || CARD_META.A;
        var cls = 'lb-card' + (cm.red ? ' is-red' : '') + (cm.joker ? ' is-joker' : '') + (match ? ' is-match' : '') + (sel ? ' lb-selected' : '');
        return '<button type="button" class="' + cls + '" data-lbci="' + idx + '"' + (ok ? '' : ' disabled') + '>' +
          '<span class="lb-card-corner">' + cm.rank + '</span>' +
          '<span class="lb-card-center">' + cm.suit + '</span>' +
          '<span class="lb-card-corner bot">' + cm.rank + '</span>' +
          (match ? '<span class="lb-card-match-dot">' + (cm.joker ? 'JOKER' : 'THẬT') + '</span>' : '') +
        '</button>';
      }).join('');
    }

    handEl.addEventListener('click', function (e) {
      if (!canAct()) return;
      var btn = e.target.closest('[data-lbci]');
      if (!btn || btn.disabled) return;
      var ci = Number(btn.dataset.lbci);
      var pos = selected.indexOf(ci);
      if (pos !== -1) selected.splice(pos, 1);
      else if (selected.length < 3) selected.push(ci);
      DuoArena.SFX.click();
      render();
    });

    playBtn.onclick = function () {
      playBtn.blur();
      if (!canAct() || selected.length === 0) return;
      var picks = selected.slice();
      selected = [];
      if (mode === 'online' && isGuest) { lbNetLock = true; render(); schedule(function () { if (lbNetLock) { lbNetLock = false; render(); } }, 1200); DuoArena.Net.send({ type: 'lb_play', idx: picks, force: 1 }); }
      else applyPlayCards(turn, picks);
    };
    liarBtn.onclick = function () {
      liarBtn.blur();
      if (!canAct() || !lastPlay) return;
      if (mode === 'online' && isGuest) { lbNetLock = true; render(); schedule(function () { if (lbNetLock) { lbNetLock = false; render(); } }, 1200); DuoArena.Net.send({ type: 'lb_liar', force: 1 }); }
      else applyCallLiar(turn, false);
    };
    container.querySelector('#lb-pass-go').onclick = function () { passHidden = false; DuoArena.SFX.click(); render(); };

    function restart(broadcast) {
      clearTimers();
      winner = -1; selected = []; lastPlay = null;
      if (mode === 'online' && isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'lb_req_restart', force: 1 }); DuoArena.toast('Đã gửi yêu cầu chia ván mới tới chủ phòng.'); }
        return;
      }
      alive = []; bullets = []; shotsTaken = [];
      for (var p = 0; p < numPlayers; p++) {
        alive.push(true);
        bullets.push(1 + Math.floor(Math.random() * 6)); // Random lethal chamber 1..6!
        shotsTaken.push(0);
      }
      dealDeckRound();
    }

    container.querySelectorAll('[data-lbp]').forEach(function (b) {
      b.onclick = function () { b.blur(); numPlayers = Number(b.dataset.lbp); DuoArena.SFX.click(); restart(false); };
    });
    rematchBtn.onclick = function () { rematchBtn.blur(); restart(true); };

    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        var srcSeat = typeof msg._fromSeat === 'number' ? msg._fromSeat : 1;
        if (isHost && msg.type === 'lb_sync_req') syncNet('');
        else if (isHost && msg.type === 'lb_play') applyPlayCards(srcSeat, msg.idx);
        else if (isHost && msg.type === 'lb_liar') applyCallLiar(srcSeat, false);
        else if (isHost && msg.type === 'lb_req_restart') restart(true);
        else if (isGuest && msg.type === 'lb_st') {
          lbNetLock = false;
          var prevShots = shotsTaken.slice(), prevAlive = alive.slice();
          tableCard = msg.tc || 'A'; hands = msg.h || []; alive = msg.al || []; shotsTaken = msg.sh || [0, 0, 0, 0];
          for (var sIdx = 0; sIdx < shotsTaken.length; sIdx++) {
            if ((shotsTaken[sIdx] || 0) > (prevShots[sIdx] || 0)) {
              playShotgunSfx((prevAlive[sIdx] && !alive[sIdx]) ? 'boom' : 'blank');
              break;
            }
          }
          lastPlay = msg.lp ? { player: msg.lp.p, cards: msg.lp.rev || new Array(msg.lp.n || 1).fill('?') } : null;
          turn = msg.t || 0; phase = msg.ph || 'play'; roundLog = msg.log || '';
          if (msg.w >= 0 && winner < 0) DuoArena.SFX.win();
          winner = msg.w; selected = [];
          if (msg.note) DuoArena.toast(msg.note);
          render();
        }
      });
    }

    if (mode === 'online' && isGuest) {
      statusEl.textContent = 'Đang nhận bài từ chủ phòng...';
      DuoArena.Net.send({ type: 'lb_sync_req', force: 1 });
    } else {
      restart(false);
    }

    return {
      restart: function () { restart(true); },
      destroy: function () { clearTimers(); }
    };
  };
})();
