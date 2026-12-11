(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     CINEMA-GRADE TABLETOP AUDIO FOLEY ENGINE (Web Audio API · Zero Assets)
     Multi-layered Shotgun / .357 Revolver / Dry Click / Pump Rack /
     Cylinder Spin / Brass Shell Clink / Card Slap / LIAR Sting / Item Foley
     ========================================================================= */
  var TabletopAudio = (function () {
    var _noiseBuf = null;
    var _reverbBuf = null;
    var _reverbNode = null;
    var _shaperHeavy = null;
    var _shaperMid = null;
    var _ctxId = null;

    function makeDistCurve(amount) {
      var n = 2048, curve = new Float32Array(n), k = amount || 20;
      for (var i = 0; i < n; i++) {
        var x = (i * 2) / n - 1;
        curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
      }
      return curve;
    }

    function getEngine() {
      if (DuoArena.SFX && DuoArena.SFX.isMuted()) return null;
      var ctx = DuoArena.getAudioContext ? DuoArena.getAudioContext() : null;
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        try { ctx.resume().catch(function () {}); } catch (e) {}
      }
      var vol = (DuoArena.SFX && DuoArena.SFX.getVolume) ? DuoArena.SFX.getVolume() : 0.85;
      if (vol <= 0.001) return null;
      var dest = (DuoArena.getAudioMasterBus ? DuoArena.getAudioMasterBus() : null) || ctx.destination;

      if (_ctxId !== ctx) {
        _ctxId = ctx;
        try {
          // 2.0s high-density white noise buffer
          var nLen = Math.floor(ctx.sampleRate * 2.0);
          _noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
          var nd = _noiseBuf.getChannelData(0);
          for (var i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;

          // 1.15s stereo underground concrete/tavern room impulse response
          var rLen = Math.floor(ctx.sampleRate * 1.15);
          _reverbBuf = ctx.createBuffer(2, rLen, ctx.sampleRate);
          for (var ch = 0; ch < 2; ch++) {
            var rd = _reverbBuf.getChannelData(ch);
            for (var j = 0; j < rLen; j++) {
              var t = j / rLen;
              // Early reflections boost in first 45ms + smooth exponential room decay
              var env = Math.pow(1 - t, 2.75) * (j < ctx.sampleRate * 0.045 ? 1.35 : 0.85);
              rd[j] = (Math.random() * 2 - 1) * env;
            }
          }
          _reverbNode = ctx.createConvolver();
          _reverbNode.buffer = _reverbBuf;
          var revLp = ctx.createBiquadFilter();
          revLp.type = 'lowpass';
          revLp.frequency.value = 1850;
          var revGain = ctx.createGain();
          revGain.gain.value = 0.52;
          _reverbNode.connect(revLp);
          revLp.connect(revGain);
          revGain.connect(dest);

          _shaperHeavy = ctx.createWaveShaper();
          _shaperHeavy.curve = makeDistCurve(34);
          _shaperHeavy.oversample = '2x';
          _shaperHeavy.connect(dest);

          _shaperMid = ctx.createWaveShaper();
          _shaperMid.curve = makeDistCurve(18);
          _shaperMid.oversample = '2x';
          _shaperMid.connect(dest);
        } catch (e) {
          _reverbNode = null;
          _shaperHeavy = null;
          _shaperMid = null;
        }
      }
      return { ctx: ctx, dest: dest, vol: vol, now: ctx.currentTime };
    }

    function playNoise(eng, dur, startOff, filterType, fStart, fEnd, qVal, gainPk, outNode, sendRev) {
      if (!_noiseBuf) return;
      var ctx = eng.ctx, t0 = eng.now + (startOff || 0);
      var src = ctx.createBufferSource();
      src.buffer = _noiseBuf;
      var flt = ctx.createBiquadFilter();
      flt.type = filterType || 'bandpass';
      flt.frequency.setValueAtTime(Math.max(40, fStart || 1200), t0);
      if (fEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t0 + dur);
      if (qVal) flt.Q.value = qVal;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.001, gainPk), t0 + Math.min(0.004, dur * 0.12));
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(outNode || eng.dest);
      if (sendRev && _reverbNode) g.connect(_reverbNode);
      src.start(t0, Math.random() * 0.35, dur + 0.04);
    }

    function playTone(eng, type, fStart, fEnd, dur, startOff, gainPk, outNode, sendRev) {
      var ctx = eng.ctx, t0 = eng.now + (startOff || 0);
      var osc = ctx.createOscillator();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(24, fStart), t0);
      if (fEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), t0 + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.001, gainPk), t0 + Math.min(0.003, dur * 0.1));
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      osc.connect(g);
      g.connect(outNode || eng.dest);
      if (sendRev && _reverbNode) g.connect(_reverbNode);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    function shellClink(eng, delay) {
      var d = delay || 0;
      [0, 0.11, 0.19].forEach(function (off, idx) {
        var amp = (idx === 0 ? 0.12 : (idx === 1 ? 0.075 : 0.04)) * eng.vol;
        var base = 2750 + idx * 180;
        playTone(eng, 'sine', base, base * 0.98, 0.065, d + off, amp, eng.dest, false);
        playTone(eng, 'triangle', base * 1.54, base * 1.51, 0.048, d + off, amp * 0.6, eng.dest, false);
      });
    }

    return {
      play: function (kind, opts) {
        var eng = getEngine();
        if (!eng) return;
        var o = opts || {};
        var v = eng.vol;
        var heavy = _shaperHeavy || eng.dest;
        var mid = _shaperMid || eng.dest;
        try {
          if (kind === 'boom' || kind === 'shotgun_boom') {
            var boost = o.sawed ? 1.25 : 1.0;
            // 1. Supersonic crack transient (0-45ms)
            playNoise(eng, 0.055, 0, 'highpass', 1700, 900, 0.7, 0.92 * v * boost, heavy, true);
            // 2. Massive 12-gauge mid-low explosive roar
            playNoise(eng, o.sawed ? 0.62 : 0.48, 0, 'lowpass', 4600, 175, 0.85, 0.85 * v * boost, heavy, true);
            // 3. Chest-thumping sub-bass punch
            playTone(eng, 'sine', o.sawed ? 165 : 145, 29, o.sawed ? 0.44 : 0.36, 0, 0.95 * v * boost, heavy, false);
            playTone(eng, 'triangle', 120, 34, 0.28, 0.003, 0.58 * v * boost, mid, true);
            // 4. Mid-range gunpowder bark
            playNoise(eng, 0.24, 0.012, 'bandpass', 1100, 290, 1.1, 0.55 * v * boost, mid, true);
            // 5. Delayed spent brass shell clinking on table
            shellClink(eng, 0.38);
          } else if (kind === 'revolver_boom') {
            // Sharp, deadly .357 Magnum crack in smoky wooden tavern
            playNoise(eng, 0.048, 0, 'highpass', 2100, 1100, 0.8, 0.95 * v, heavy, true);
            playNoise(eng, 0.38, 0, 'bandpass', 2800, 340, 0.9, 0.82 * v, heavy, true);
            playNoise(eng, 0.42, 0.006, 'lowpass', 2400, 210, 0.7, 0.64 * v, mid, true);
            playTone(eng, 'sine', 188, 42, 0.27, 0, 0.85 * v, heavy, false);
            playTone(eng, 'sawtooth', 142, 46, 0.16, 0, 0.38 * v, mid, true);
            // Subtle dramatic metallic high-end ring
            playTone(eng, 'sine', 3320, 3180, 0.52, 0.03, 0.032 * v, eng.dest, true);
          } else if (kind === 'blank' || kind === 'dry_click') {
            // Crisp cold-steel sear + firing-pin strike on empty chamber
            playNoise(eng, 0.016, 0, 'highpass', 3600, 2400, 1.4, 0.38 * v, eng.dest, false);
            playTone(eng, 'triangle', 2250, 980, 0.022, 0, 0.28 * v, eng.dest, false);
            playTone(eng, 'sine', 4150, 2600, 0.028, 0.012, 0.22 * v, eng.dest, true);
            playNoise(eng, 0.032, 0.014, 'bandpass', 3200, 1400, 2.8, 0.42 * v, mid, true);
            playTone(eng, 'triangle', 460, 190, 0.045, 0.014, 0.2 * v, eng.dest, false);
          } else if (kind === 'rack') {
            // 12-gauge metallic pump slide: CHICK (0ms) - CHACK (140ms)
            playNoise(eng, 0.075, 0, 'bandpass', 2500, 1600, 2.2, 0.42 * v, mid, true);
            playTone(eng, 'triangle', 680, 310, 0.055, 0, 0.24 * v, eng.dest, false);
            playTone(eng, 'square', 1550, 920, 0.028, 0.022, 0.11 * v, eng.dest, false);
            playNoise(eng, 0.085, 0.135, 'bandpass', 3200, 1900, 2.0, 0.48 * v, mid, true);
            playTone(eng, 'triangle', 920, 410, 0.06, 0.135, 0.28 * v, eng.dest, true);
            playTone(eng, 'sine', 240, 110, 0.07, 0.145, 0.26 * v, eng.dest, false);
          } else if (kind === 'cylinder_spin') {
            // Iconic decelerating 6-chamber revolver ratchet spin + lock clunk
            var times = [0.0, 0.048, 0.10, 0.16, 0.23, 0.315, 0.415, 0.535, 0.68, 0.86];
            times.forEach(function (t, i) {
              var pitch = 2900 - i * 85;
              playNoise(eng, 0.018, t, 'bandpass', pitch, pitch * 0.7, 3.8, (0.26 + i * 0.012) * v, eng.dest, false);
              playTone(eng, 'triangle', pitch * 0.75, pitch * 0.45, 0.016, t, 0.18 * v, eng.dest, false);
            });
            // Final steel cylinder lock-in clunk
            playNoise(eng, 0.045, 1.04, 'bandpass', 1800, 750, 2.2, 0.36 * v, mid, true);
            playTone(eng, 'triangle', 520, 210, 0.06, 1.04, 0.28 * v, eng.dest, false);
          } else if (kind === 'card_slap') {
            var count = Math.max(1, Math.min(3, o.count || 1));
            for (var ci = 0; ci < count; ci++) {
              var off = ci * 0.085;
              playNoise(eng, 0.05, off, 'bandpass', 2400, 950, 1.5, 0.36 * v, eng.dest, true);
              playTone(eng, 'sine', 135, 52, 0.075, off, 0.32 * v, eng.dest, false);
            }
          } else if (kind === 'card_deal') {
            for (var di = 0; di < 4; di++) {
              playNoise(eng, 0.042, di * 0.055, 'highpass', 2300 + di * 220, 4600, 1.0, 0.2 * v, eng.dest, false);
            }
          } else if (kind === 'card_flip') {
            playNoise(eng, 0.052, 0, 'highpass', 2200, 4800, 1.1, 0.28 * v, eng.dest, false);
            playTone(eng, 'triangle', 480, 760, 0.055, 0.01, 0.14 * v, eng.dest, false);
          } else if (kind === 'liar_sting') {
            // Dramatic tavern gavel slam + low brass/sub sting!
            playTone(eng, 'sine', 110, 38, 0.42, 0, 0.58 * v, heavy, true);
            playTone(eng, 'sawtooth', 98, 92, 0.52, 0.01, 0.24 * v, mid, true);
            playTone(eng, 'sawtooth', 146.8, 138.6, 0.52, 0.01, 0.18 * v, mid, true);
            playNoise(eng, 0.14, 0, 'bandpass', 1600, 420, 1.2, 0.42 * v, mid, true);
            playNoise(eng, 0.35, 0.02, 'highpass', 3400, 1600, 1.0, 0.18 * v, eng.dest, true);
          } else if (kind === 'tension_beat') {
            playTone(eng, 'sine', 66, 36, 0.16, 0, 0.45 * v, eng.dest, false);
            playTone(eng, 'sine', 56, 32, 0.20, 0.19, 0.36 * v, eng.dest, false);
          } else if (kind === 'survive') {
            playTone(eng, 'triangle', 392, 392, 0.18, 0, 0.16 * v, eng.dest, true);
            playTone(eng, 'sine', 523.25, 523.25, 0.26, 0.07, 0.16 * v, eng.dest, true);
            playTone(eng, 'sine', 659.25, 659.25, 0.32, 0.14, 0.14 * v, eng.dest, true);
          } else if (kind === 'item_glass') {
            playTone(eng, 'sine', 1320, 1760, 0.16, 0, 0.18 * v, eng.dest, true);
            playTone(eng, 'sine', 2640, 2480, 0.24, 0.05, 0.1 * v, eng.dest, true);
          } else if (kind === 'item_saw') {
            // Gritty hack-saw metal cutting rasp
            [0, 0.15].forEach(function (t) {
              playNoise(eng, 0.12, t, 'bandpass', 3600, 1900, 3.2, 0.38 * v, mid, true);
              playTone(eng, 'sawtooth', 420, 260, 0.11, t, 0.2 * v, mid, false);
            });
          } else if (kind === 'item_beer') {
            // Can pop + fizz + pump rack
            playNoise(eng, 0.035, 0, 'highpass', 3800, 6200, 1.4, 0.32 * v, eng.dest, false);
            playNoise(eng, 0.22, 0.03, 'bandpass', 4200, 2200, 1.1, 0.18 * v, eng.dest, false);
            setTimeout(function () { TabletopAudio.play('rack'); }, 170);
          } else if (kind === 'item_heal') {
            // Lighter spark + CRT charge-up heal chime
            playNoise(eng, 0.04, 0, 'highpass', 4200, 6800, 2.0, 0.24 * v, eng.dest, false);
            playTone(eng, 'sine', 440, 880, 0.22, 0.06, 0.18 * v, eng.dest, true);
            playTone(eng, 'triangle', 660, 1320, 0.26, 0.13, 0.16 * v, eng.dest, true);
          } else if (kind === 'item_cuffs') {
            // Steel handcuffs ratchet clink-clank
            [0, 0.09, 0.16].forEach(function (t, i) {
              playTone(eng, 'triangle', 2600 + i * 320, 1750, 0.045, t, 0.24 * v, eng.dest, true);
              playNoise(eng, 0.03, t, 'bandpass', 4400, 2800, 3.5, 0.28 * v, eng.dest, false);
            });
          } else if (kind === 'item_inverter') {
            // Electronic polarity-flip zap
            playTone(eng, 'sawtooth', 220, 1280, 0.18, 0, 0.2 * v, mid, true);
            playTone(eng, 'sine', 880, 330, 0.16, 0.1, 0.18 * v, eng.dest, true);
            playNoise(eng, 0.08, 0.04, 'bandpass', 3000, 5200, 2.4, 0.22 * v, eng.dest, false);
          }
        } catch (e) {}
      }
    };
  })();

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
      glass:    { id: 'glass',    icon: '🔍', name: 'Kính Lúp', sub: 'Soi đạn',   desc: 'Soi bí mật viên đạn tiếp theo trong nòng' },
      saw:      { id: 'saw',      icon: '🪚', name: 'Cưa Nòng', sub: 'x2 DMG',    desc: 'Nhân đôi sát thương (x2) cho phát bắn kế tiếp' },
      beer:     { id: 'beer',     icon: '🍺', name: 'Lon Bia',  sub: 'Xả 1 viên', desc: 'Lên nòng xả bỏ viên đạn hiện tại & lộ màu đạn' },
      heal:     { id: 'heal',     icon: '🚬', name: 'Hồi Máu',  sub: '+1 Máu',    desc: 'Hồi ngay +1 ống máu (không vượt mức hiệp)' },
      cuffs:    { id: 'cuffs',    icon: '⛓️', name: 'Còng Tay', sub: 'Khóa lượt', desc: 'Khóa đối thủ mất 1 lượt kế tiếp' },
      inverter: { id: 'inverter', icon: '🔄', name: 'Đảo Đạn',  sub: 'Đảo cực',   desc: 'Đảo ngược viên đạn hiện tại (Thật ↔ Giả)' }
    };
    var ITEM_IDS = ['glass', 'saw', 'beer', 'heal', 'cuffs', 'inverter'];

    var roundIdx = 0;
    var hp = [2, 2], maxHp = 2, roundWins = [0, 0];
    var inv = [[], []];
    var shells = []; // 1 (live) | 0 (blank); index 0 is NEXT in chamber
    var initLive = 0, initBlank = 0;
    var turn = 0; // 0 = P1 (bottom), 1 = Dealer/P2 (top)
    var sawed = false;
    var cuffed = [false, false];
    var cuffedLock = [false, false];
    var peekInfo = null; // { viewer: 0|1, live: bool }
    var aiKnowsNext = null;
    var phase = 'load'; // 'load' | 'play' | 'anim' | 'round_end' | 'match_end'
    var bannerText = '', bannerSub = '', bannerTimer = 0;
    var gunAngle = -Math.PI / 4, targetGunAngle = -Math.PI / 4;
    var recoil = 0, pumpAnim = 0, muzzleFlash = 0, flashAlpha = 0, flashColor = '#f97316', shakeMag = 0;
    var shockwaves = [], smokes = [], ejectedShells = [], particles = [], floats = [];
    var loadDisplay = [];
    var dustMotes = [];
    for (var dm = 0; dm < 18; dm++) {
      dustMotes.push({
        x: 160 + Math.random() * (W - 320), y: 60 + Math.random() * (H - 120),
        vx: (Math.random() - 0.5) * 14, vy: -4 - Math.random() * 10,
        r: 1.0 + Math.random() * 1.8, a: 0.14 + Math.random() * 0.24
      });
    }
    var winner = -1, destroyed = false, rafId = 0, lastT = 0, animT = 0, bsNetLock = false;
    var timers = [];

    function schedule(fn, ms) {
      var id = setTimeout(function () {
        var ix = timers.indexOf(id);
        if (ix !== -1) timers.splice(ix, 1);
        fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function pLabel(idx) {
      if (mode === 'ai') return idx === 0 ? 'BẠN' : 'DEALER AI';
      if (mode === 'online') return idx === mySide ? 'BẠN' : (idx === 0 ? 'CHỦ PHÒNG' : 'KHÁCH');
      return idx === 0 ? 'NGƯỜI CHƠI 1' : 'NGƯỜI CHƠI 2';
    }

    container.innerHTML =
      '<div class="game-shell bs-noir-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat bs-pill-danger" id="bs-round">Hiệp 1/3</span>' +
            '<span class="pill-stat" id="bs-score">Tỷ số: 0 – 0</span>' +
            '<span class="pill-stat bs-pill-ammo" id="bs-shells">Băng đạn: —</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="bs-status">Đang nạp đạn...</span>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap bs-canvas-frame" id="bs-wrap">' +
          '<canvas id="bs-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="bs-overlay"></div>' +
        '</div>' +
        '<div class="bs-controls" id="bs-controls">' +
          '<div class="bs-action-row">' +
            '<button type="button" class="btn-primary bs-btn-opp" id="bs-shoot-opp">🎯 BẮN ĐỐI THỦ <kbd>1</kbd></button>' +
            '<button type="button" class="btn-secondary bs-btn-self" id="bs-shoot-self">🎲 TỰ BẮN MÌNH <em>(Giả = Giữ lượt)</em> <kbd>2</kbd></button>' +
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
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#bs-wrap'), W, H, { hasControls: true, desktopReserve: 215, maxScale: 1.55 });
    }

    function addFloat(x, y, txt, col) {
      floats.push({ x: x, y: y, text: txt, col: col || '#fde047', life: 1.7, max: 1.7 });
    }

    function spawnEject(isLive) {
      pumpAnim = 1.0;
      ejectedShells.push({
        x: W / 2 + 6, y: H / 2 - 10,
        vx: 165 + Math.random() * 115, vy: -210 - Math.random() * 80,
        rot: Math.random() * 2, vrot: 11 + Math.random() * 9, live: !!isLive, life: 1.45
      });
    }

    function spawnSmoke(x, y, cnt, spread) {
      for (var i = 0; i < cnt; i++) {
        smokes.push({
          x: x + (Math.random() - 0.5) * (spread || 22),
          y: y + (Math.random() - 0.5) * (spread || 18),
          vx: (Math.random() - 0.5) * 34,
          vy: -22 - Math.random() * 36,
          r: 8 + Math.random() * 14,
          vr: 16 + Math.random() * 18,
          life: 0.9 + Math.random() * 0.65,
          max: 1.55
        });
      }
    }

    function spawnBlast(x, y, isLive, isSawed) {
      var cnt = isLive ? (isSawed ? 46 : 34) : 12;
      for (var i = 0; i < cnt; i++) {
        var a = Math.random() * Math.PI * 2;
        var s = isLive ? (110 + Math.random() * (isSawed ? 420 : 330)) : (45 + Math.random() * 110);
        particles.push({
          x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          col: isLive ? (i % 4 === 0 ? '#ffffff' : (i % 3 === 0 ? '#fef08a' : (i % 2 ? '#f97316' : '#dc2626'))) : '#cbd5e1',
          r: isLive ? (2.5 + Math.random() * 5.2) : (2 + Math.random() * 2.8),
          life: 0.35 + Math.random() * 0.45, max: 0.8
        });
      }
      if (isLive) {
        shockwaves.push({ x: x, y: y, r: 10, maxR: isSawed ? 185 : 135, life: 0.38, max: 0.38, col: isSawed ? '#fef08a' : '#f97316' });
        spawnSmoke(x, y, isSawed ? 14 : 9, 34);
      } else {
        spawnSmoke(x, y, 5, 16);
      }
    }

    function triggerItemFx(id, actor) {
      var ay = actor === 0 ? H - 108 : 108;
      if (id === 'glass') { TabletopAudio.play('item_glass'); }
      else if (id === 'saw') {
        TabletopAudio.play('item_saw');
        shakeMag = Math.max(shakeMag, 5);
        for (var i = 0; i < 16; i++) {
          particles.push({
            x: W / 2 + 40, y: H / 2,
            vx: (Math.random() - 0.5) * 240, vy: (Math.random() - 0.5) * 200,
            col: i % 2 ? '#fde047' : '#f97316', r: 2.2 + Math.random() * 2.5, life: 0.35 + Math.random() * 0.2, max: 0.55
          });
        }
      } else if (id === 'beer') { TabletopAudio.play('item_beer'); }
      else if (id === 'heal') {
        TabletopAudio.play('item_heal');
        shockwaves.push({ x: W / 2, y: ay, r: 12, maxR: 92, life: 0.45, max: 0.45, col: '#4ade80' });
        spawnSmoke(W / 2 - 40, ay - 10, 6, 20);
      } else if (id === 'cuffs') {
        TabletopAudio.play('item_cuffs');
        shakeMag = Math.max(shakeMag, 4);
      } else if (id === 'inverter') {
        TabletopAudio.play('item_inverter');
        shockwaves.push({ x: W / 2, y: H / 2, r: 10, maxR: 110, life: 0.4, max: 0.4, col: '#a855f7' });
        flashAlpha = 0.2; flashColor = '#a855f7';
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
      shellsEl.textContent = 'Còn: ' + shells.length + ' viên (Đầu đợt: ' + initLive + '🔴 · ' + initBlank + '🔵)';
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
            '<span class="bs-item-meta"><span class="bs-item-nm">' + it.name + '</span><small class="bs-item-sub">' + it.sub + '</small></span>' +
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
      for (var k = shells.length - 1; k > 0; k--) {
        var r = Math.floor(Math.random() * (k + 1));
        var t = shells[k]; shells[k] = shells[r]; shells[r] = t;
      }
      sawed = false; peekInfo = null; aiKnowsNext = null;
      dealItems(ROUND_CFGS[roundIdx].itemsPerLoad);
      phase = 'load';
      bannerText = 'NẠP BĂNG ĐẠN: ' + live + ' ĐẠN THẬT 🔴  ·  ' + blank + ' ĐẠN GIẢ 🔵';
      bannerSub = 'Ghi nhớ tỷ lệ trước khi xáo ngẫu nhiên vào ống đạn!';
      bannerTimer = 2.6;
      pumpAnim = 1.0;
      TabletopAudio.play('rack');
      updateControlsUI();
      if (isHost) syncNet({ kind: 'rack' });

      schedule(function () {
        if (destroyed || winner >= 0) return;
        phase = 'play';
        bannerTimer = 0;
        targetGunAngle = turn === 0 ? -Math.PI / 4 : Math.PI * 0.75;
        updateControlsUI();
        if (isHost) syncNet(null);
        if (mode === 'ai' && turn === 1) schedule(runDealerAI, 820);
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
      var ej = -1;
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
      } else if (id === 'saw') {
        sawed = true;
        msg = '🪚 ' + pLabel(actor) + ' cưa ngắn nòng Shotgun (x2 sát thương)!';
      } else if (id === 'beer') {
        ej = shells.shift();
        peekInfo = null; aiKnowsNext = null;
        spawnEject(ej === 1);
        msg = '🍺 ' + pLabel(actor) + ' uống bia xả 1 viên: ' + (ej === 1 ? 'ĐẠN THẬT 🔴!' : 'ĐẠN GIẢ 🔵!');
      } else if (id === 'heal') {
        hp[actor] = Math.min(maxHp, hp[actor] + 1);
        msg = '🚬 ' + pLabel(actor) + ' hồi +1 máu (' + hp[actor] + '/' + maxHp + ')!';
      } else if (id === 'cuffs') {
        cuffed[opp] = true; cuffedLock[opp] = true;
        msg = '⛓️ ' + pLabel(actor) + ' còng tay ' + pLabel(opp) + ' (mất 1 lượt)!';
      } else if (id === 'inverter') {
        if (shells.length > 0) shells[0] = shells[0] === 1 ? 0 : 1;
        if (aiKnowsNext !== null) aiKnowsNext = aiKnowsNext === 1 ? 0 : 1;
        if (peekInfo) peekInfo.live = !peekInfo.live;
        msg = '🔄 ' + pLabel(actor) + ' đảo cực viên đạn trong nòng!';
      }

      triggerItemFx(id, actor);
      addFloat(W / 2, actor === 0 ? H - 154 : 154, msg, '#fde047');
      DuoArena.toast(msg);
      updateControlsUI();
      if (isHost) syncNet({ kind: 'item', itemId: id, actor: actor, msg: msg, ej: ej });
      if (id === 'beer' && shells.length === 0) {
        schedule(loadNewChamber, 1000);
      }
    }

    function applyShot(actor, shootSelf) {
      if (phase !== 'play' || actor !== turn || winner >= 0 || shells.length === 0) return;
      phase = 'anim';
      var victim = shootSelf ? actor : (1 - actor);
      targetGunAngle = victim === 1 ? -Math.PI / 2 : Math.PI / 2;
      peekInfo = null; aiKnowsNext = null;
      TabletopAudio.play('tension_beat');
      updateControlsUI();
      if (isHost) syncNet({ kind: 'aim', vic: victim });

      schedule(function () {
        if (destroyed) return;
        var isLive = shells.shift() === 1;
        var wasSawed = sawed;
        var dmg = isLive ? (wasSawed ? 2 : 1) : 0;
        sawed = false;
        spawnEject(isLive);

        var hitY = victim === 1 ? 108 : H - 102;
        if (isLive) {
          TabletopAudio.play('shotgun_boom', { sawed: wasSawed });
          recoil = wasSawed ? 36 : 28;
          muzzleFlash = 1.0;
          shakeMag = wasSawed ? 24 : 15;
          flashAlpha = wasSawed ? 0.78 : 0.62;
          flashColor = wasSawed ? '#fef08a' : '#ef4444';
          spawnBlast(W / 2, hitY, true, wasSawed);
          hp[victim] = Math.max(0, hp[victim] - dmg);
          addFloat(W / 2, hitY, '💥 ĐOÀNG!! -' + dmg + ' MÁU!', '#ef4444');
        } else {
          TabletopAudio.play('dry_click');
          recoil = 7;
          flashAlpha = 0.2;
          flashColor = '#38bdf8';
          spawnBlast(W / 2, hitY, false, false);
          addFloat(W / 2, hitY, '💨 TÁCH! Đạn giả' + (shootSelf ? ' — GIỮ LƯỢT!' : '!'), '#7dd3fc');
        }
        updateControlsUI();
        if (isHost) syncNet({ kind: 'shot', live: isLive ? 1 : 0, vic: victim, dmg: dmg, sw: wasSawed ? 1 : 0, self: shootSelf ? 1 : 0 });

        schedule(function () {
          if (destroyed) return;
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
            if (mode === 'ai' && turn === 1) schedule(runDealerAI, 800);
          }
        }, 1050);
      }, 450);
    }

    function runDealerAI() {
      if (destroyed || phase !== 'play' || turn !== 1 || winner >= 0) return;
      var myInv = inv[1];
      var remLive = shells.filter(function (s) { return s === 1; }).length;
      var remBlank = shells.length - remLive;
      var probLive = aiKnowsNext !== null ? aiKnowsNext : (remLive / Math.max(1, shells.length));

      var healIdx = myInv.indexOf('heal');
      if (healIdx !== -1 && hp[1] < maxHp) { applyUseItem(1, healIdx); schedule(runDealerAI, 780); return; }
      var glassIdx = myInv.indexOf('glass');
      if (glassIdx !== -1 && aiKnowsNext === null && remLive > 0 && remBlank > 0) { applyUseItem(1, glassIdx); schedule(runDealerAI, 850); return; }
      var invIdx = myInv.indexOf('inverter');
      if (invIdx !== -1 && aiKnowsNext === 0) { applyUseItem(1, invIdx); schedule(runDealerAI, 800); return; }
      var cuffIdx = myInv.indexOf('cuffs');
      if (cuffIdx !== -1 && !cuffed[0] && !cuffedLock[0] && shells.length >= 2) { applyUseItem(1, cuffIdx); schedule(runDealerAI, 800); return; }
      var sawIdx = myInv.indexOf('saw');
      if (sawIdx !== -1 && !sawed && probLive >= 0.75) { applyUseItem(1, sawIdx); schedule(runDealerAI, 800); return; }
      var beerIdx = myInv.indexOf('beer');
      if (beerIdx !== -1 && aiKnowsNext === null && probLive > 0.35 && probLive < 0.65 && shells.length >= 2) { applyUseItem(1, beerIdx); schedule(runDealerAI, 900); return; }
      applyShot(1, probLive < 0.5);
    }

    // Pre-bake Gritty Industrial Underground Bunker Table (60fps zero-overhead static backdrop!)
    var _bsOff = DuoArena.createOffscreen(W, H, { alpha: false });
    var tableBgCache = _bsOff.canvas;
    (function bakeBuckshotTable() {
      var bc = _bsOff.ctx;
      // Dark bunker concrete background
      var bg = bc.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 580);
      bg.addColorStop(0, '#1e1612'); bg.addColorStop(0.55, '#0d090a'); bg.addColorStop(1, '#040305');
      bc.fillStyle = bg; bc.fillRect(0, 0, W, H);

      // Subtle concrete grid seams in darkness
      bc.strokeStyle = 'rgba(255,255,255,0.025)'; bc.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 64) { bc.beginPath(); bc.moveTo(gx, 0); bc.lineTo(gx, H); bc.stroke(); }
      for (var gy = 0; gy < H; gy += 64) { bc.beginPath(); bc.moveTo(0, gy); bc.lineTo(W, gy); bc.stroke(); }

      // Heavy Industrial Iron & Aged Mahogany Bunker Table
      var oak = bc.createLinearGradient(24, 18, W - 24, H - 18);
      oak.addColorStop(0, '#3a2216'); oak.addColorStop(0.3, '#25140d'); oak.addColorStop(0.7, '#1b0f0a'); oak.addColorStop(1, '#120a07');
      bc.fillStyle = oak;
      bc.beginPath(); bc.roundRect(24, 18, W - 48, H - 36, 26); bc.fill();
      bc.strokeStyle = '#523421'; bc.lineWidth = 2.5; bc.stroke();
      bc.strokeStyle = '#090605'; bc.lineWidth = 5;
      bc.beginPath(); bc.roundRect(21, 15, W - 42, H - 30, 28); bc.stroke();

      // Deep Gritty Obsidian-Emerald Tactical Surface
      var mat = bc.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 440);
      mat.addColorStop(0, '#183329'); mat.addColorStop(0.52, '#0d1f18'); mat.addColorStop(0.85, '#08120e'); mat.addColorStop(1, '#050a08');
      bc.fillStyle = mat;
      bc.beginPath(); bc.roundRect(42, 34, W - 84, H - 68, 18); bc.fill();

      // Subtle woven mat texture + weathered battle scratches
      bc.save();
      bc.beginPath(); bc.roundRect(42, 34, W - 84, H - 68, 18); bc.clip();
      bc.strokeStyle = 'rgba(255,255,255,0.02)'; bc.lineWidth = 1;
      for (var tx = 44; tx < W - 44; tx += 14) { bc.beginPath(); bc.moveTo(tx, 34); bc.lineTo(tx, H - 34); bc.stroke(); }
      for (var ty = 36; ty < H - 36; ty += 14) { bc.beginPath(); bc.moveTo(42, ty); bc.lineTo(W - 42, ty); bc.stroke(); }
      // Hazard stripes left & right rail accent
      bc.fillStyle = 'rgba(234, 179, 8, 0.14)';
      for (var hs = 0; hs < 6; hs++) {
        bc.fillRect(46, H / 2 - 42 + hs * 14, 6, 7);
        bc.fillRect(W - 52, H / 2 - 42 + hs * 14, 6, 7);
      }
      bc.restore();

      // Brass inlaid border & crosshair center ring
      bc.strokeStyle = 'rgba(217, 119, 6, 0.34)'; bc.lineWidth = 1.8;
      bc.beginPath(); bc.roundRect(52, 44, W - 104, H - 88, 12); bc.stroke();
      bc.strokeStyle = 'rgba(250, 204, 21, 0.14)'; bc.lineWidth = 1.5;
      bc.beginPath(); bc.arc(W / 2, H / 2, 92, 0, Math.PI * 2); bc.stroke();
      bc.beginPath(); bc.arc(W / 2, H / 2, 128, 0, Math.PI * 2); bc.setLineDash([7, 7]); bc.stroke(); bc.setLineDash([]);
      // Center aiming ticks
      bc.strokeStyle = 'rgba(250, 204, 21, 0.22)'; bc.lineWidth = 2;
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
        bc.beginPath();
        bc.moveTo(W / 2 + d[0] * 86, H / 2 + d[1] * 86);
        bc.lineTo(W / 2 + d[0] * 102, H / 2 + d[1] * 102);
        bc.stroke();
      });

      // Bolted steel corner plates with rivets
      [[42, 34], [W - 42, 34], [42, H - 34], [W - 42, H - 34]].forEach(function (rv) {
        bc.fillStyle = '#334155'; bc.strokeStyle = '#0f172a'; bc.lineWidth = 1.5;
        bc.beginPath(); bc.arc(rv[0], rv[1], 8.5, 0, Math.PI * 2); bc.fill(); bc.stroke();
        bc.fillStyle = '#94a3b8'; bc.beginPath(); bc.arc(rv[0] - 1.5, rv[1] - 1.5, 2.5, 0, Math.PI * 2); bc.fill();
      });

      // Deep dramatic vignette around outer edge
      var vig = bc.createRadialGradient(W / 2, H / 2, 210, W / 2, H / 2, 540);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.68)');
      bc.fillStyle = vig; bc.fillRect(0, 0, W, H);
    })();

    function drawMiniShell(x, y, w, h, kind) {
      // kind: 'live' | 'blank' | 'unknown'
      var bodyTop = kind === 'live' ? '#ef4444' : (kind === 'blank' ? '#38bdf8' : '#64748b');
      var bodyBot = kind === 'live' ? '#991b1b' : (kind === 'blank' ? '#0369a1' : '#334155');
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, bodyBot); g.addColorStop(0.35, bodyTop); g.addColorStop(1, bodyBot);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(x, y, w, h * 0.74, [3, 3, 0, 0]); ctx.fill();
      // Brass rim base
      var br = ctx.createLinearGradient(x, y, x + w, y);
      br.addColorStop(0, '#92400e'); br.addColorStop(0.4, '#fde047'); br.addColorStop(1, '#78350f');
      ctx.fillStyle = br;
      ctx.beginPath(); ctx.roundRect(x - 1, y + h * 0.72, w + 2, h * 0.28, [0, 0, 2, 2]); ctx.fill();
      // Specular gleam
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x + w * 0.22, y + 2, Math.max(1.5, w * 0.14), h * 0.64);
    }

    function drawTable() {
      ctx.save();
      var shk = (DuoArena.Settings && DuoArena.Settings.shakeScale) ? DuoArena.Settings.shakeScale() : 1;
      if (shakeMag > 0.2 && shk > 0) {
        ctx.translate((Math.random() - 0.5) * shakeMag * shk, (Math.random() - 0.5) * shakeMag * shk);
      }

      ctx.drawImage(tableBgCache, 0, 0, W, H);

      // Dynamic swaying overhead industrial bunker spotlight
      var lampSwayX = Math.sin(animT * 1.05) * 28;
      var lampGrad = ctx.createRadialGradient(W / 2 + lampSwayX, H / 2 - 16, 18, W / 2 + lampSwayX * 0.5, H / 2, 340);
      var lowDanger = (hp[0] === 1 || hp[1] === 1);
      lampGrad.addColorStop(0, lowDanger ? 'rgba(251, 146, 60, 0.14)' : 'rgba(254, 240, 138, 0.12)');
      lampGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0.04)');
      lampGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle floating dust motes in spotlight cone
      ctx.fillStyle = 'rgba(254, 243, 199, 0.55)';
      for (var dm = 0; dm < dustMotes.length; dm++) {
        var m = dustMotes[dm];
        ctx.globalAlpha = m.a * (0.65 + 0.35 * Math.sin(animT * 2.5 + dm));
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Iconic Menacing Dealer Silhouette & Grinning Mask in top shadow
      ctx.save();
      var dBreath = Math.sin(animT * 2.1) * 2.4;
      var dHit = (flashAlpha > 0.14 && targetGunAngle < 0);
      var dX = W / 2 + (dHit ? (Math.random() - 0.5) * 10 : 0);
      var dY = 44 + dBreath;
      // Dark hunched cloak/shoulders
      ctx.fillStyle = 'rgba(4, 5, 8, 0.88)';
      ctx.beginPath(); ctx.ellipse(dX, dY + 14, 96, 30, 0, 0, Math.PI * 2); ctx.fill();
      // Gaunt shadowed head contour
      ctx.fillStyle = dHit ? 'rgba(239,68,68,0.38)' : 'rgba(18, 19, 25, 0.92)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(dX, dY - 2, 34, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Piercing glowing eyes tracking active tension
      var eyeShift = Math.cos(gunAngle) * 2.2;
      var eyeCol = dHit ? '#ffffff' : (turn === 1 ? '#ef4444' : '#f59e0b');
      DuoArena.drawGlow(ctx, dX - 12 + eyeShift, dY - 6, eyeCol, turn === 1 ? 18 : 13);
      DuoArena.drawGlow(ctx, dX + 12 + eyeShift, dY - 6, eyeCol, turn === 1 ? 18 : 13);
      ctx.fillStyle = eyeCol;
      ctx.beginPath();
      ctx.ellipse(dX - 12 + eyeShift, dY - 6, 5.2, turn === 1 ? 3.2 : 2.3, 0.15, 0, Math.PI * 2);
      ctx.ellipse(dX + 12 + eyeShift, dY - 6, 5.2, turn === 1 ? 3.2 : 2.3, -0.15, 0, Math.PI * 2);
      ctx.fill();
      // Eerie crooked teeth grin (widens when Dealer acts or player is low!)
      var grinW = (turn === 1 || hp[0] <= 1) ? 18 : 13;
      ctx.strokeStyle = dHit ? '#fca5a5' : 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dX, dY + 4, grinW, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Cached gradients for CRT panels & shotgun
      if (!drawTable._grads) {
        var pg = ctx.createLinearGradient(0, -38, 0, 38);
        pg.addColorStop(0, 'rgba(24, 30, 42, 0.95)'); pg.addColorStop(1, 'rgba(9, 12, 19, 0.98)');
        var wg = ctx.createLinearGradient(-136, -16, -136, 18);
        wg.addColorStop(0, '#c26d27'); wg.addColorStop(0.45, '#7c3711'); wg.addColorStop(1, '#341405');
        var rg = ctx.createLinearGradient(0, -15, 0, 15);
        rg.addColorStop(0, '#94a3b8'); rg.addColorStop(0.32, '#475569'); rg.addColorStop(0.7, '#1e293b'); rg.addColorStop(1, '#090d16');
        var bg = ctx.createLinearGradient(0, -11, 0, 11);
        bg.addColorStop(0, '#e2e8f0'); bg.addColorStop(0.3, '#64748b'); bg.addColorStop(0.75, '#1e293b'); bg.addColorStop(1, '#0f172a');
        drawTable._grads = { panel: pg, wood: wg, rec: rg, bar: bg };
      }

      // Draw Industrial CRT Defibrillator Monitor for Seat (Top = 1, Bottom = 0)
      function drawSeat(idx, cy) {
        var isTurn = turn === idx && phase === 'play';
        var isTargeted = (phase === 'anim' && ((idx === 1 && targetGunAngle < 0) || (idx === 0 && targetGunAngle > 0)));
        ctx.save();
        ctx.translate(W / 2, cy);

        // Pulsing aim target reticle behind panel when targeted
        if (isTargeted) {
          ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.45 + 0.35 * Math.sin(animT * 18)) + ')';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-252, -41, 504, 82, 16); ctx.stroke();
        }

        // Steel industrial bezel
        ctx.fillStyle = drawTable._grads.panel;
        ctx.strokeStyle = isTurn ? (idx === 0 ? '#f59e0b' : '#ef4444') : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = isTurn ? 2.6 : 1.5;
        ctx.beginPath(); ctx.roundRect(-244, -36, 488, 72, 14); ctx.fill(); ctx.stroke();

        // Corner bezel screws
        ctx.fillStyle = '#475569';
        [[-235, -27], [235, -27], [-235, 27], [235, 27]].forEach(function (sc) {
          ctx.beginPath(); ctx.arc(sc[0], sc[1], 2.4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.translate(-W / 2, -cy);

        // Status LED + Avatar + Name
        var ledCol = isTurn ? (idx === 0 ? '#22c55e' : '#ef4444') : '#334155';
        if (isTurn) DuoArena.drawGlow(ctx, W / 2 - 224, cy - 15, ledCol, 12);
        ctx.fillStyle = ledCol;
        ctx.beginPath(); ctx.arc(W / 2 - 224, cy - 15, 4, 0, Math.PI * 2); ctx.fill();

        DuoArena.drawEmoji(ctx, idx === 1 ? '💀' : '🤠', W / 2 - 205, cy - 15, 16);
        ctx.fillStyle = isTurn ? '#fde047' : '#e2e8f0';
        ctx.font = '800 13.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(pLabel(idx), W / 2 - 190, cy - 15);
        if (cuffed[idx]) {
          ctx.fillStyle = '#facc15';
          ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
          ctx.fillText('⛓️ BỊ CÒNG', W / 2 - 190 + ctx.measureText(pLabel(idx)).width + 12, cy - 15);
        }

        // CRT Defibrillator Phosphor Screen
        var crtW = Math.max(166, maxHp * 32 + 56);
        ctx.fillStyle = '#03120b';
        ctx.strokeStyle = hp[idx] <= 1 ? 'rgba(239, 68, 68, 0.65)' : 'rgba(34, 197, 94, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(W / 2 - 226, cy, crtW, 28, 6); ctx.fill(); ctx.stroke();

        // Subtle CRT horizontal scanlines
        ctx.fillStyle = 'rgba(34, 197, 94, 0.06)';
        for (var sl = 3; sl < 26; sl += 4) ctx.fillRect(W / 2 - 224, cy + sl, crtW - 4, 1);

        // Glowing Charge Bars (turn red & pulse critically at 1 HP!)
        var crit = hp[idx] === 1 && Math.sin(animT * 10) > 0;
        for (var h = 0; h < maxHp; h++) {
          var hx = W / 2 - 219 + h * 31;
          var lit = h < hp[idx];
          var barCol = !lit ? '#0d2219' : (hp[idx] === 1 ? (crit ? '#ef4444' : '#f97316') : '#22c55e');
          ctx.fillStyle = barCol;
          ctx.strokeStyle = lit ? (hp[idx] === 1 ? '#fca5a5' : '#86efac') : '#1a382c';
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.roundRect(hx, cy + 5, 24, 18, 3); ctx.fill(); ctx.stroke();
          if (lit) {
            ctx.fillStyle = 'rgba(254, 249, 195, 0.85)';
            ctx.fillRect(hx + 9, cy + 8, 6, 12);
          }
        }

        // Live ECG Pulse Monitor (flatlines red on 0 HP, speeds up at 1 HP!)
        var ecgX = W / 2 - 214 + maxHp * 31;
        var ecgW = 42;
        ctx.strokeStyle = hp[idx] <= 0 ? '#ef4444' : (hp[idx] === 1 ? '#f97316' : '#4ade80');
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        if (hp[idx] <= 0) {
          ctx.moveTo(ecgX, cy + 14); ctx.lineTo(ecgX + ecgW, cy + 14);
        } else {
          var speed = hp[idx] === 1 ? 82 : 46;
          for (var ex = 0; ex <= ecgW; ex += 2) {
            var ph = ((ex + animT * speed) % ecgW) / ecgW;
            var ey = cy + 14 + (ph > 0.42 && ph < 0.50 ? -9 : (ph >= 0.50 && ph < 0.56 ? 7 : 0));
            if (ex === 0) ctx.moveTo(ecgX + ex, ey); else ctx.lineTo(ecgX + ex, ey);
          }
        }
        ctx.stroke();

        // Visible Item Inventory Slots on Right Half of Panel
        var itemsArr = inv[idx] || [];
        if (itemsArr.length === 0) {
          ctx.fillStyle = '#475569'; ctx.font = '700 11.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('Không có vật phẩm', W / 2 + 224, cy + 14);
        } else {
          for (var ii = 0; ii < itemsArr.length; ii++) {
            var ix = W / 2 + 214 - (itemsArr.length - 1 - ii) * 26;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.36)';
            ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.roundRect(ix - 11, cy + 2, 22, 24, 5); ctx.fill(); ctx.stroke();
            DuoArena.drawEmoji(ctx, ITEMS[itemsArr[ii]].icon, ix, cy + 14, 15);
          }
        }

        // Metallic Handcuff Lock Chains Visual when cuffed
        if (cuffed[idx]) {
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'; ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(W / 2 - 240, cy - 32); ctx.lineTo(W / 2 + 240, cy + 32); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(W / 2 + 240, cy - 32); ctx.lineTo(W / 2 - 240, cy + 32); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
      drawSeat(1, 108);
      drawSeat(0, H - 94);

      // Center 12-Gauge Pump Shotgun + Laser Sight + Recoil + Animated Pump + Muzzle Blast!
      ctx.save();
      ctx.translate(W / 2, H / 2 + 4);
      ctx.rotate(gunAngle);
      ctx.translate(-recoil, 0);
      var bLen = sawed ? 84 : 142;

      // Tactical laser sight beam & target dot
      if (phase === 'play' || phase === 'anim') {
        var laserCol = sawed ? 'rgba(239, 68, 68, 0.72)' : (phase === 'anim' ? 'rgba(239, 68, 68, 0.65)' : 'rgba(250, 204, 21, 0.30)');
        ctx.strokeStyle = laserCol;
        ctx.lineWidth = (sawed || phase === 'anim') ? 2.4 : 1.5;
        ctx.setLineDash(phase === 'anim' ? [] : [6, 5]);
        ctx.beginPath(); ctx.moveTo(26 + bLen, -4); ctx.lineTo(26 + bLen + 112, -4); ctx.stroke();
        ctx.setLineDash([]);
        if (phase === 'anim' || sawed) {
          DuoArena.drawGlow(ctx, 26 + bLen + 112, -4, '#ef4444', 12);
          ctx.fillStyle = '#fca5a5';
          ctx.beginPath(); ctx.arc(26 + bLen + 112, -4, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Soft contact drop shadow on felt
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.beginPath(); ctx.roundRect(-132, -6, bLen + 160, 32, 10); ctx.fill();

      // Textured Walnut Buttstock + Brass Buttplate
      ctx.fillStyle = drawTable._grads.wood; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-134, -12); ctx.lineTo(-46, -10); ctx.lineTo(-44, 10); ctx.lineTo(-134, 19); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle woodgrain lines
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.14)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-124, -4); ctx.quadraticCurveTo(-86, -7, -50, -3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-124, 6); ctx.quadraticCurveTo(-84, 3, -50, 5); ctx.stroke();
      // Rubber recoil pad + brass trim
      ctx.fillStyle = '#09090b'; ctx.fillRect(-138, -12, 7, 31);
      ctx.fillStyle = '#d97706'; ctx.fillRect(-131, -11, 2.5, 29);

      // Engraved Blued Steel Receiver & Trigger Guard
      ctx.fillStyle = drawTable._grads.rec; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-48, -14, 78, 28, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.1;
      ctx.strokeRect(-44, -11, 70, 22);
      // Trigger guard + curved trigger
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-26, 15, 9, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-25, 13); ctx.quadraticCurveTo(-28, 18, -23, 21); ctx.stroke();
      // Ejection Port (gleams brass when cycling!)
      ctx.fillStyle = '#05080f'; ctx.fillRect(-14, -9, 28, 12);
      if (recoil > 3 || pumpAnim > 0.2) {
        ctx.fillStyle = '#facc15'; ctx.fillRect(-10, -7, 16, 8);
      }

      // Twin Barrel + Vented Heat Shield + Magazine Tube
      ctx.fillStyle = drawTable._grads.bar; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 2;
      ctx.fillRect(28, -11, bLen, 12); ctx.strokeRect(28, -11, bLen, 12);
      // Heat shield vent slots
      ctx.fillStyle = '#0f172a';
      for (var vs = 36; vs < 24 + bLen - 12; vs += 13) {
        ctx.fillRect(vs, -9, 7, 3);
      }
      // Under-barrel magazine tube
      ctx.fillStyle = '#1e293b'; ctx.fillRect(28, 1, bLen - 14, 8.5); ctx.strokeRect(28, 1, bLen - 14, 8.5);
      // Front brass bead sight OR glowing hot sawed-off jagged tip!
      if (!sawed) {
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(26 + bLen, -12, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        DuoArena.drawGlow(ctx, 28 + bLen, -5, '#ef4444', 20);
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(28 + bLen, -12); ctx.lineTo(31 + bLen, -7); ctx.lineTo(27 + bLen, -2); ctx.lineTo(31 + bLen, 3);
        ctx.stroke();
      }

      // Sliding Ribbed Walnut Pump Forend (animates cleanly during rack!)
      var pSlide = Math.sin(pumpAnim * Math.PI) * -20;
      ctx.fillStyle = '#7c3711'; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(42 + pSlide, -1, 52, 14, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3b1605'; ctx.lineWidth = 1.6;
      for (var grv = 48; grv <= 88; grv += 6) {
        ctx.beginPath(); ctx.moveTo(grv + pSlide, 1); ctx.lineTo(grv + pSlide, 11); ctx.stroke();
      }

      // Multi-layered Jagged Muzzle Flash Cone!
      if (muzzleFlash > 0.05) {
        var mx = 28 + bLen;
        ctx.save();
        ctx.globalAlpha = Math.min(1, muzzleFlash * 1.4);
        var mfScale = 0.7 + muzzleFlash * 0.65;
        ctx.translate(mx, -5);
        ctx.scale(mfScale, mfScale);
        // Outer crimson-orange flame tongue
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -5); ctx.lineTo(54, -28); ctx.lineTo(38, -8); ctx.lineTo(86, 0);
        ctx.lineTo(38, 8); ctx.lineTo(54, 28); ctx.lineTo(0, 5); ctx.closePath();
        ctx.fill();
        // Inner white-hot core
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(0, -3); ctx.lineTo(34, -12); ctx.lineTo(26, -3); ctx.lineTo(52, 0);
        ctx.lineTo(26, 3); ctx.lineTo(34, 12); ctx.lineTo(0, 3); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Left Industrial Ammo Rack Module
      ctx.save();
      ctx.fillStyle = 'rgba(8, 12, 20, 0.92)'; ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(64, H / 2 - 72, 154, 144, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ỐNG ĐẠN SHOTGUN', 141, H / 2 - 52);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 25px JetBrains Mono, monospace';
      ctx.fillText(shells.length + ' VIÊN', 141, H / 2 - 22);
      // Draw tactile mini shells for remaining count
      var shStep = 15, shStart = 141 - ((shells.length - 1) * shStep) / 2;
      for (var sd = 0; sd < shells.length; sd++) {
        drawMiniShell(shStart + sd * shStep - 5, H / 2 - 2, 10, 22, 'unknown');
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Đầu đợt: ' + initLive + ' 🔴  ·  ' + initBlank + ' 🔵', 141, H / 2 + 36);
      // Sawed x2 badge if active
      if (sawed) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.25)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(84, H / 2 + 46, 114, 20, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fca5a5'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText('🪚 NÒNG CƯA x2 DMG', 141, H / 2 + 56);
      }
      ctx.restore();

      // Dramatic Magnifying Glass Peek Lens Overlay (right beside shotgun when active!)
      if (peekInfo && (mode !== 'online' || peekInfo.viewer === mySide)) {
        ctx.save();
        var px = 141, py = H / 2 + 108;
        ctx.fillStyle = 'rgba(6, 10, 18, 0.96)';
        ctx.strokeStyle = peekInfo.live ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(px - 76, py - 24, 152, 48, 12); ctx.fill(); ctx.stroke();
        drawMiniShell(px - 62, py - 15, 14, 30, peekInfo.live ? 'live' : 'blank');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8'; ctx.font = '800 9.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText('🔍 VIÊN TRONG NÒNG', px - 40, py - 7);
        ctx.fillStyle = peekInfo.live ? '#f87171' : '#7dd3fc';
        ctx.font = '800 13.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(peekInfo.live ? 'ĐẠN THẬT!' : 'ĐẠN GIẢ!', px - 40, py + 11);
        ctx.restore();
      }

      // Right Industrial Match Scoreboard Plaque
      ctx.save();
      ctx.fillStyle = 'rgba(8, 12, 20, 0.92)'; ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(W - 218, H / 2 - 64, 154, 128, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TỶ SỐ HIỆP (BO3)', W - 141, H / 2 - 44);
      ctx.fillStyle = '#fde047'; ctx.font = '800 28px JetBrains Mono, monospace';
      ctx.fillText(roundWins[0] + ' – ' + roundWins[1], W - 141, H / 2 - 12);
      // 3 Round LED indicators
      for (var ri = 0; ri < 3; ri++) {
        var rx = W - 165 + ri * 24;
        ctx.fillStyle = ri < roundIdx ? '#22c55e' : (ri === roundIdx ? '#f59e0b' : '#1e293b');
        ctx.strokeStyle = ri === roundIdx ? '#fde047' : '#475569'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(rx, H / 2 + 16, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Tự bắn Giả = Giữ lượt', W - 141, H / 2 + 42);
      ctx.restore();

      // Expanding Shockwaves
      for (var sw = 0; sw < shockwaves.length; sw++) {
        var ring = shockwaves[sw];
        var prog = 1 - ring.life / ring.max;
        ctx.save();
        ctx.globalAlpha = Math.max(0, (ring.life / ring.max) * 0.72);
        ctx.strokeStyle = ring.col; ctx.lineWidth = 4 * (1 - prog) + 1;
        ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r + (ring.maxR - ring.r) * prog, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Drifting Gunsmoke Puffs
      for (var sm = 0; sm < smokes.length; sm++) {
        var s = smokes[sm];
        ctx.save();
        ctx.globalAlpha = Math.max(0, (s.life / s.max) * 0.34);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Ejected Spinning Brass-Rimmed Shells
      for (var ei = 0; ei < ejectedShells.length; ei++) {
        var es = ejectedShells[ei];
        ctx.save(); ctx.translate(es.x, es.y); ctx.rotate(es.rot);
        drawMiniShell(-6, -12, 12, 24, es.live ? 'live' : 'blank');
        ctx.restore();
      }

      // Sparks & Debris Particles
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.col; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Fullscreen Muzzle Flash & Impact Tint
      if (flashAlpha > 0.01) {
        ctx.fillStyle = flashColor; ctx.globalAlpha = flashAlpha;
        ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }

      // Oversized Shell Load Reveal Tray Banner
      if (bannerTimer > 0 && bannerText) {
        ctx.save();
        ctx.fillStyle = 'rgba(6, 9, 16, 0.94)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(W / 2 - 290, H / 2 - 74, 580, 148, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.font = '800 18px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(bannerText, W / 2, H / 2 - 42);
        ctx.fillStyle = '#94a3b8'; ctx.font = '700 12.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(bannerSub, W / 2, H / 2 - 16);
        if (phase === 'load' && loadDisplay.length > 0) {
          var gap = 42, startX = W / 2 - ((loadDisplay.length * gap) / 2) + 8;
          for (var si = 0; si < loadDisplay.length; si++) {
            drawMiniShell(startX + si * gap, H / 2 + 8, 24, 48, loadDisplay[si] === 1 ? 'live' : 'blank');
          }
        }
        ctx.restore();
      }

      // Floating Callouts
      for (var f = 0; f < floats.length; f++) {
        var fl = floats[f];
        ctx.globalAlpha = Math.max(0, fl.life / fl.max);
        ctx.font = '800 19px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#050507'; ctx.fillText(fl.text, fl.x + 2, fl.y + 2);
        ctx.fillStyle = fl.col; ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function step(dt) {
      animT += dt;
      gunAngle += (targetGunAngle - gunAngle) * Math.min(1, dt * 11.5);
      if (recoil > 0) recoil = Math.max(0, recoil - dt * 95);
      if (pumpAnim > 0) pumpAnim = Math.max(0, pumpAnim - dt * 3.2);
      if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt * 7.5);
      if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.5);
      if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 36);
      if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

      for (var dm = 0; dm < dustMotes.length; dm++) {
        var m = dustMotes[dm];
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.y < 40) { m.y = H - 50; m.x = 160 + Math.random() * (W - 320); }
      }
      for (var sw = shockwaves.length - 1; sw >= 0; sw--) {
        shockwaves[sw].life -= dt;
        if (shockwaves[sw].life <= 0) shockwaves.splice(sw, 1);
      }
      for (var sm = smokes.length - 1; sm >= 0; sm--) {
        var s = smokes[sm];
        s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.life -= dt;
        if (s.life <= 0) smokes.splice(sm, 1);
      }
      for (var ei = ejectedShells.length - 1; ei >= 0; ei--) {
        var es = ejectedShells[ei];
        es.x += es.vx * dt; es.y += es.vy * dt; es.vy += 540 * dt; es.rot += es.vrot * dt; es.life -= dt;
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
      if (mode === 'online' && isGuest) {
        bsNetLock = true; updateControlsUI();
        schedule(function () { if (bsNetLock) { bsNetLock = false; updateControlsUI(); } }, 1200);
        DuoArena.Net.send({ type: 'bs_shoot', self: 0, force: 1 });
      } else applyShot(turn, false);
    };
    btnShootSelf.onclick = function () {
      btnShootSelf.blur();
      if (!canActLocally()) return;
      if (mode === 'online' && isGuest) {
        bsNetLock = true; updateControlsUI();
        schedule(function () { if (bsNetLock) { bsNetLock = false; updateControlsUI(); } }, 1200);
        DuoArena.Net.send({ type: 'bs_shoot', self: 1, force: 1 });
      } else applyShot(turn, true);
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
          if (!msg.ev && phase === 'play') {
            targetGunAngle = turn === 0 ? -Math.PI / 4 : Math.PI * 0.75;
          }
          if (msg.ev) {
            if (msg.ev.kind === 'rack') { pumpAnim = 1.0; TabletopAudio.play('rack'); }
            else if (msg.ev.kind === 'aim') {
              targetGunAngle = msg.ev.vic === 1 ? -Math.PI / 2 : Math.PI / 2;
              TabletopAudio.play('tension_beat');
            } else if (msg.ev.kind === 'item') {
              if (msg.ev.itemId) triggerItemFx(msg.ev.itemId, typeof msg.ev.actor === 'number' ? msg.ev.actor : turn);
              if (msg.ev.msg) { addFloat(W / 2, H / 2 - 20, msg.ev.msg, '#fde047'); DuoArena.toast(msg.ev.msg); }
              if (msg.ev.ej >= 0) spawnEject(msg.ev.ej === 1);
            } else if (msg.ev.kind === 'shot') {
              peekInfo = null;
              targetGunAngle = msg.ev.vic === 1 ? -Math.PI / 2 : Math.PI / 2;
              spawnEject(!!msg.ev.live);
              var hy = msg.ev.vic === 1 ? 108 : H - 102;
              var wasSw = !!msg.ev.sw;
              if (msg.ev.live) {
                TabletopAudio.play('shotgun_boom', { sawed: wasSw });
                recoil = wasSw ? 34 : 26; muzzleFlash = 1.0; shakeMag = wasSw ? 22 : 14;
                flashAlpha = wasSw ? 0.75 : 0.6; flashColor = wasSw ? '#fef08a' : '#ef4444';
                spawnBlast(W / 2, hy, true, wasSw);
                addFloat(W / 2, hy, '💥 ĐOÀNG!! -' + msg.ev.dmg + ' MÁU!', '#ef4444');
              } else {
                TabletopAudio.play('dry_click');
                recoil = 7; flashAlpha = 0.2; flashColor = '#38bdf8';
                spawnBlast(W / 2, hy, false, false);
                addFloat(W / 2, hy, '💨 TÁCH! Đạn giả' + (msg.ev.self ? ' — GIỮ LƯỢT!' : '!'), '#7dd3fc');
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
     2. QUÁN RƯỢU NÓI DỐI / LIAR'S BAR (2–4 NGƯỜI · BÀN BAR NOIR + Ổ QUAY 6 VIÊN)
     ========================================================================= */
  DuoArena.createLiarsBarGame = function (container, options) {
    var mode = options.mode || 'ai';
    var netRole = options.netRole || null;
    var isHost = mode === 'online' && netRole === 'host';
    var isGuest = mode === 'online' && netRole === 'guest';
    var myIdx = mode === 'online' ? (typeof options.seatIndex === 'number' ? options.seatIndex : (isHost ? 0 : 1)) : 0;

    var SEAT_COLS = ['#f59e0b', '#38bdf8', '#22c55e', '#c084fc'];
    var SEAT_AVATARS = ['🦊', '🐂', '🐺', '🐗'];
    var CARD_LABELS = { A: 'Át (A)', K: 'Già (K)', Q: 'Đầm (Q)', J: 'Joker 🃏' };
    var CARD_ICONS = { A: 'A♠', K: 'K♦', Q: 'Q♥', J: '🃏' };
    var CARD_META = {
      A: { rank: 'A', suit: '♠', title: 'ACE',   red: false, joker: false },
      K: { rank: 'K', suit: '♦', title: 'KING',  red: true,  joker: false },
      Q: { rank: 'Q', suit: '♥', title: 'QUEEN', red: true,  joker: false },
      J: { rank: '★', suit: '🃏', title: 'JOKER', red: false, joker: true }
    };

    function revolverCylinderSVG(firedCount, isSpinning, isBoom) {
      var pts = [[50, 21], [75, 35.5], [75, 64.5], [50, 79], [25, 64.5], [25, 35.5]];
      var chHtml = pts.map(function (pt, idx) {
        var isFired = idx < firedCount;
        var isNext = idx === firedCount && firedCount < 6;
        return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="11" fill="' + (isFired ? '#450a0a' : '#090d16') + '" stroke="' + (isFired ? '#ef4444' : (isNext ? '#facc15' : '#475569')) + '" stroke-width="' + (isNext ? '2.4' : '1.8') + '"/>' +
          (isFired
            ? '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="5.5" fill="#dc2626"/><circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="2.2" fill="#fef08a"/>'
            : '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="7" fill="url(#lbBrassG)" opacity="0.88"/><circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="2.6" fill="#78350f"/>');
      }).join('');
      return '<div class="lb-rev-stage' + (isBoom ? ' is-boom' : '') + '">' +
        '<div class="lb-rev-pin" title="Kim hỏa">▼</div>' +
        '<svg class="lb-revolver-svg' + (isSpinning ? ' spinning' : '') + '" viewBox="0 0 100 100" fill="none">' +
          '<defs>' +
            '<radialGradient id="lbCylG" cx="35%" cy="30%" r="72%"><stop stop-color="#94a3b8"/><stop offset="0.45" stop-color="#334155"/><stop offset="0.85" stop-color="#0f172a"/><stop offset="1" stop-color="#020617"/></radialGradient>' +
            '<radialGradient id="lbBrassG" cx="35%" cy="35%" r="70%"><stop stop-color="#fef08a"/><stop offset="0.55" stop-color="#d97706"/><stop offset="1" stop-color="#78350f"/></radialGradient>' +
          '</defs>' +
          '<circle cx="50" cy="50" r="46" fill="url(#lbCylG)" stroke="#b45309" stroke-width="3"/>' +
          '<circle cx="50" cy="50" r="41" stroke="#cbd5e1" stroke-opacity="0.22" stroke-width="1.2" stroke-dasharray="4 4"/>' +
          chHtml +
          '<circle cx="50" cy="50" r="9.5" fill="#0f172a" stroke="#f59e0b" stroke-width="2.2"/>' +
          '<circle cx="50" cy="50" r="3.6" fill="url(#lbBrassG)"/>' +
        '</svg>' +
        (isBoom ? '<div class="lb-muzzle-burst"></div>' : '') +
      '</div>';
    }

    var numPlayers = mode === 'online' ? Math.max(2, Math.min(4, options.playerCount || 2)) : 4;
    var tableCard = 'A';
    var hands = [], alive = [], bullets = [], shotsTaken = [];
    var selected = [];
    var lastPlay = null; // { player, cards: [...] }
    var turn = 0, winner = -1, phase = 'play', passHidden = false, roundLog = '', lbNetLock = false;
    var rouletteTarget = -1;
    var speechBubbles = {}; // seat -> { text, kind }
    var roundNum = 0, lastBoom = false, destroyed = false;
    var timers = [];

    function schedule(fn, ms) {
      var id = setTimeout(function () {
        var ix = timers.indexOf(id);
        if (ix !== -1) timers.splice(ix, 1);
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function isAI(p) { return mode === 'ai' && p > 0; }
    function pName(p) {
      if (mode === 'ai') return p === 0 ? 'Bạn' : ('Khách AI ' + p);
      if (mode === 'online') return p === myIdx ? 'Bạn' : (p === 0 ? 'Chủ phòng' : (numPlayers > 2 ? ('Khách ' + p) : 'Khách'));
      return 'Người chơi ' + (p + 1);
    }

    container.innerHTML =
      '<div class="game-shell lb-noir-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="status-banner p1" id="lb-status">Quán Rượu Nói Dối</span>' +
            '<span class="pill-stat lb-pill-gold">🃏 Lá Bàn: <strong id="lb-table-card">Át (A)</strong></span>' +
            '<span class="pill-stat" id="lb-round-pill">Ván #1</span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode !== 'online'
              ? '<button type="button" class="btn-sm" data-lbp="2">2P</button>' +
                '<button type="button" class="btn-sm" data-lbp="3">3P</button>' +
                '<button type="button" class="btn-sm active" data-lbp="4">4P</button>'
              : '') +
            '<button type="button" class="btn-sm btn-go hidden" id="lb-rematch">🔫 Ván mới ▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="lb-stage" id="lb-stage">' +
          '<div class="lb-lamp-glow" aria-hidden="true"></div>' +
          '<div class="lb-flash-layer" id="lb-flash" aria-hidden="true"></div>' +
          '<div class="lb-arena" id="lb-arena">' +
            '<div class="lb-opponents" id="lb-seats"></div>' +
            '<div class="lb-center-table" id="lb-center">' +
              '<div class="lb-liar-stamp hidden" id="lb-stamp">🚨 NÓI DỐI!</div>' +
              '<div class="lb-table-row">' +
                '<div class="lb-target-totem" id="lb-target-totem"></div>' +
                '<div class="lb-pile-zone">' +
                  '<div class="lb-table-badge" id="lb-table-badge">🃏 LÁ BÀN: ÁT (A)</div>' +
                  '<div class="lb-reveal-cards" id="lb-reveal"></div>' +
                  '<div class="lb-pile-info" id="lb-pile-info">Bàn đang trống — Người đi đầu hãy úp 1–3 lá!</div>' +
                '</div>' +
                '<div class="lb-revolver-wrap" id="lb-rev-wrap"></div>' +
              '</div>' +
            '</div>' +
            '<div class="lb-self-strip" id="lb-self-strip"></div>' +
          '</div>' +
          '<div class="lb-controls" id="lb-controls">' +
            '<button type="button" class="btn-primary lb-btn-play" id="lb-btn-play" disabled>🃏 Úp bài tuyên bố (0/3)</button>' +
            '<button type="button" class="btn-secondary lb-btn-liar" id="lb-btn-liar" disabled>🚨 BẮT NÓI DỐI! (LIAR!) <kbd>L</kbd></button>' +
          '</div>' +
          '<div class="lb-hand-dock" id="lb-hand-wrap">' +
            '<div class="lb-hand-head"><strong id="lb-hand-title">Bài trên tay</strong><span id="lb-hand-hint">Chọn 1–3 lá (phím 1–5) để úp xuống bàn — có thể nói dối!</span></div>' +
            '<div class="lb-hand-fan" id="lb-hand"></div>' +
          '</div>' +
          '<div class="uno-pass hidden" id="lb-pass">' +
            '<strong id="lb-pass-title">Chuyển máy</strong>' +
            '<span>Che kín bài trước khi người kế tiếp xem bài của mình.</span>' +
            '<button type="button" class="btn-primary" id="lb-pass-go">Mở bài của tôi ▶</button>' +
          '</div>' +
          '<div class="lb-win-overlay hidden" id="lb-win-overlay"></div>' +
        '</div>' +
      '</div>';

    var stageEl = container.querySelector('#lb-stage');
    var flashEl = container.querySelector('#lb-flash');
    var statusEl = container.querySelector('#lb-status');
    var tableCardEl = container.querySelector('#lb-table-card');
    var roundPillEl = container.querySelector('#lb-round-pill');
    var rematchBtn = container.querySelector('#lb-rematch');
    var seatsEl = container.querySelector('#lb-seats');
    var selfStripEl = container.querySelector('#lb-self-strip');
    var targetTotemEl = container.querySelector('#lb-target-totem');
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
    var winOverlayEl = container.querySelector('#lb-win-overlay');

    function triggerStageImpact(kind) {
      if (!stageEl || !flashEl) return;
      stageEl.classList.remove('lb-shake-hard', 'lb-shake-soft');
      flashEl.classList.remove('flash-boom', 'flash-blank', 'flash-liar');
      void stageEl.offsetWidth;
      if (kind === 'boom') {
        stageEl.classList.add('lb-shake-hard');
        flashEl.classList.add('flash-boom');
      } else if (kind === 'blank') {
        stageEl.classList.add('lb-shake-soft');
        flashEl.classList.add('flash-blank');
      } else if (kind === 'liar') {
        stageEl.classList.add('lb-shake-soft');
        flashEl.classList.add('flash-liar');
      }
    }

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

    function syncNet(note, ev) {
      if (!isHost) return;
      DuoArena.Net.send({
        type: 'lb_st', tc: tableCard, h: hands, al: alive, sh: shotsTaken, rn: roundNum, rt: rouletteTarget,
        lp: lastPlay ? { p: lastPlay.player, n: lastPlay.cards.length, rev: (phase === 'reveal' || phase === 'roulette') ? lastPlay.cards : null } : null,
        sb: speechBubbles,
        t: turn, ph: phase, w: winner, log: roundLog, note: note || '', ev: ev || null, force: 1
      });
    }

    function dealDeckRound() {
      clearTimers();
      var alivePlayers = [];
      for (var p = 0; p < numPlayers; p++) if (alive[p]) alivePlayers.push(p);
      if (alivePlayers.length <= 1) {
        winner = alivePlayers.length === 1 ? alivePlayers[0] : 0;
        phase = 'done';
        lastBoom = false;
        DuoArena.SFX.win();
        if (DuoArena.Progress) DuoArena.Progress.recordMatch('liarsbar', { won: winner === myIdx, lost: winner !== myIdx });
        render();
        if (isHost) syncNet('', { k: 'win', w: winner });
        return;
      }

      roundNum++;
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
      rouletteTarget = -1; lastBoom = false; speechBubbles = {};
      turn = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
      roundLog = 'Ván #' + roundNum + ' — Lá Của Bàn là ' + CARD_LABELS[tableCard] + '!';
      TabletopAudio.play('card_deal');
      render();
      if (isHost) syncNet(roundLog, { k: 'deal' });
      if (isAI(turn)) schedule(runAI, 850);
    }

    function pullRevolverTrigger(loserIdx, reasonText) {
      phase = 'roulette';
      rouletteTarget = loserIdx;
      lastBoom = false;
      roundLog = reasonText + ' → ' + pName(loserIdx) + ' bóp cò ổ quay (' + (shotsTaken[loserIdx] + 1) + '/6)!';
      speechBubbles = {};
      speechBubbles[loserIdx] = { text: '😰 Bóp cò (' + (shotsTaken[loserIdx] + 1) + '/6)...', kind: 'danger' };
      DuoArena.toast(roundLog, true);
      TabletopAudio.play('cylinder_spin');
      render();
      if (isHost) syncNet(roundLog, { k: 'spin', target: loserIdx });

      schedule(function () {
        if (winner >= 0) return;
        shotsTaken[loserIdx]++;
        var hit = shotsTaken[loserIdx] >= bullets[loserIdx];
        if (hit) {
          alive[loserIdx] = false;
          lastBoom = true;
          TabletopAudio.play('revolver_boom');
          triggerStageImpact('boom');
          roundLog = '💥 ĐOÀNG!! ' + pName(loserIdx) + ' dính đạn thật & bị loại khỏi quán!';
          speechBubbles[loserIdx] = { text: '💀 ĐOÀNG!! Bị loại!', kind: 'dead' };
          DuoArena.toast(roundLog, true);
        } else {
          lastBoom = false;
          TabletopAudio.play('dry_click');
          schedule(function () { TabletopAudio.play('survive'); }, 220);
          triggerStageImpact('blank');
          roundLog = '💨 TÁCH! ' + pName(loserIdx) + ' thoát chết ngoạn mục (' + shotsTaken[loserIdx] + '/6)!';
          speechBubbles[loserIdx] = { text: '😮‍💨 TÁCH! Sống sót!', kind: 'safe' };
          DuoArena.toast(roundLog);
        }
        render();
        if (isHost) syncNet(roundLog, { k: 'shot', target: loserIdx, hit: hit ? 1 : 0 });
        schedule(dealDeckRound, 2200);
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
      speechBubbles = {};
      speechBubbles[pIdx] = { text: '🃏 "' + played.length + ' lá ' + CARD_LABELS[tableCard] + '!"', kind: 'claim' };
      TabletopAudio.play('card_slap', { count: played.length });

      var nxt = nextAliveWithCards(pIdx);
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
      if (isHost) syncNet('', { k: 'play', p: pIdx, n: played.length });
      if (isAI(turn)) schedule(runAI, 880);
    }

    function applyCallLiar(callerIdx, autoForced) {
      if ((phase !== 'play' && !autoForced) || !lastPlay || winner >= 0) return;
      if (!autoForced && callerIdx !== turn) return;
      phase = 'reveal';
      var accused = lastPlay.player;
      var isTruth = lastPlay.cards.every(function (c) { return c === tableCard || c === 'J'; });
      rouletteTarget = isTruth ? callerIdx : accused;
      TabletopAudio.play('liar_sting');
      triggerStageImpact('liar');
      speechBubbles = {};
      speechBubbles[callerIdx] = { text: '🚨 NÓI DỐI!! (LIAR!)', kind: 'liar' };
      roundLog = pName(callerIdx) + ' hô 🚨 NÓI DỐI! Lật bài của ' + pName(accused) + ': ' + lastPlay.cards.map(function (c) { return CARD_ICONS[c]; }).join(' ');
      render();
      if (isHost) syncNet(roundLog, { k: 'liar', p: callerIdx, target: rouletteTarget });

      schedule(function () {
        if (isTruth) {
          pullRevolverTrigger(callerIdx, '✅ Toàn bộ là bài THẬT! ' + pName(callerIdx) + ' bắt nhầm');
        } else {
          pullRevolverTrigger(accused, '🚨 BẮT QUẢ TANG NÓI DỐI! ' + pName(accused) + ' đã lừa gạt');
        }
      }, 1650);
    }

    function runAI() {
      if (phase !== 'play' || !isAI(turn) || winner >= 0) return;
      var hand = hands[turn];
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

    function renderSeatCard(p, isSelf) {
      var chDots = '';
      var fired = shotsTaken[p] || 0;
      for (var c = 0; c < 6; c++) chDots += '<span class="lb-ch-dot' + (c < fired ? ' fired' : '') + '"></span>';
      var isAccused = (phase === 'reveal' && lastPlay && lastPlay.player === p) || (phase === 'roulette' && rouletteTarget === p);
      var isActive = (p === turn && phase === 'play' && winner < 0);
      var odds = alive[p] ? ('1/' + Math.max(1, 6 - fired)) : 'LOẠI';
      var hLen = hands[p] ? hands[p].length : 0;
      var miniCards = '';
      if (alive[p] && !isSelf) {
        for (var mc = 0; mc < Math.min(5, hLen); mc++) miniCards += '<span class="lb-mini-card"></span>';
      }
      var sb = speechBubbles && speechBubbles[p];
      var bubbleHtml = sb ? ('<div class="lb-speech ' + (sb.kind || '') + '">' + sb.text + '</div>') : '';

      return '<div class="lb-seat' + (isSelf ? ' is-self' : '') + (isActive ? ' active' : '') + (isAccused ? ' accused' : '') + (!alive[p] ? ' dead' : '') + '">' +
        bubbleHtml +
        '<div class="lb-seat-top">' +
          '<span class="lb-avatar" style="border-color:' + SEAT_COLS[p % 4] + '">' + (alive[p] ? SEAT_AVATARS[p % 4] : '💀') + '</span>' +
          '<div class="lb-seat-id">' +
            '<strong>' + pName(p) + (isActive ? ' <em class="lb-turn-tag">LƯỢT</em>' : '') + '</strong>' +
            '<div class="lb-revolver-bar" title="Ổ quay 6 viên · Tỷ lệ dính đạn ' + odds + '">' + chDots + ' <small>' + fired + '/6 (' + odds + ')</small></div>' +
          '</div>' +
          '<div class="lb-seat-cards">' +
            (!alive[p]
              ? '<span class="lb-dead-tag">ĐÃ LOẠI</span>'
              : (isSelf ? ('<span class="lb-card-cnt">🃏 ' + hLen + ' lá</span>') : ('<div class="lb-mini-fan">' + miniCards + '</div><small>' + hLen + '</small>'))) +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function renderTargetTotem() {
      var cm = CARD_META[tableCard] || CARD_META.A;
      return '<div class="lb-totem-card' + (cm.red ? ' is-red' : '') + '">' +
        '<span class="lb-totem-tag">LÁ BÀN</span>' +
        '<span class="lb-totem-rank">' + cm.rank + '</span>' +
        '<span class="lb-totem-suit">' + cm.suit + '</span>' +
        '<span class="lb-totem-name">' + cm.title + '</span>' +
      '</div>';
    }

    function render() {
      rematchBtn.classList.toggle('hidden', winner < 0);
      tableCardEl.textContent = CARD_LABELS[tableCard] || tableCard;
      if (roundPillEl) roundPillEl.textContent = 'Ván #' + Math.max(1, roundNum);
      container.querySelectorAll('[data-lbp]').forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.lbp) === numPlayers);
      });

      if (stageEl) {
        stageEl.classList.toggle('is-tension', phase === 'reveal' || phase === 'roulette');
      }

      if (winner >= 0) {
        statusEl.textContent = '🏆 ' + pName(winner) + ' sống sót cuối cùng & thắng quán!';
        statusEl.className = 'status-banner win';
      } else {
        statusEl.textContent = 'Lượt: ' + pName(turn);
        statusEl.className = 'status-banner ' + (turn % 2 === 0 ? 'p1' : 'p2');
      }

      // Arrange seats relative to viewer: opponents around top of tavern table, viewer on bottom edge!
      var v = viewerIdx();
      var oppHtml = '';
      for (var off = 1; off < numPlayers; off++) {
        var p = (v + off) % numPlayers;
        oppHtml += renderSeatCard(p, false);
      }
      seatsEl.innerHTML = oppHtml;
      seatsEl.setAttribute('data-opps', String(Math.max(1, numPlayers - 1)));
      if (selfStripEl) selfStripEl.innerHTML = renderSeatCard(v, true);

      if (targetTotemEl) targetTotemEl.innerHTML = renderTargetTotem();
      if (tableBadgeEl) tableBadgeEl.textContent = '🃏 LÁ BÀN HIỆN TẠI: ' + (CARD_LABELS[tableCard] || tableCard).toUpperCase();
      if (stampEl) stampEl.classList.toggle('hidden', phase !== 'reveal' && phase !== 'roulette');

      if (revWrapEl) {
        var revTarget = (rouletteTarget >= 0 && (phase === 'reveal' || phase === 'roulette')) ? rouletteTarget : turn;
        var fCnt = shotsTaken[revTarget] || 0;
        var oddsTxt = alive[revTarget] ? ('Tỷ lệ đạn: 1/' + Math.max(1, 6 - fCnt)) : 'Đã loại';
        revWrapEl.innerHTML = revolverCylinderSVG(fCnt, phase === 'roulette' && !lastBoom, phase === 'roulette' && lastBoom) +
          '<span class="lb-rev-lbl">' + pName(revTarget) + ' · ' + fCnt + '/6</span>' +
          '<small class="lb-rev-sub">' + oddsTxt + '</small>';
      }

      pileInfoEl.textContent = roundLog || 'Đang chờ lượt đánh...';
      if (lastPlay && (phase === 'reveal' || phase === 'roulette') && lastPlay.cards) {
        revealEl.innerHTML = lastPlay.cards.map(function (c, ci) {
          var okC = c === tableCard || c === 'J';
          var cm = CARD_META[c] || CARD_META.A;
          return '<div class="lb-card-show lb-flip-in ' + (okC ? 'truth' : 'lie') + (cm.red ? ' is-red' : '') + (cm.joker ? ' is-joker' : '') + '" style="animation-delay:' + (ci * 75) + 'ms">' +
            '<span class="lb-show-rk">' + cm.rank + '</span>' +
            '<span class="lb-show-st">' + cm.suit + '</span>' +
            '<span class="lb-show-verdict">' + (okC ? 'THẬT' : 'DỐI!') + '</span>' +
          '</div>';
        }).join('');
      } else if (lastPlay) {
        var backs = '';
        var cnt = lastPlay.cards ? lastPlay.cards.length : 1;
        for (var b = 0; b < cnt; b++) {
          var ang = (b - (cnt - 1) / 2) * 8;
          backs += '<div class="lb-card-show back lb-slap-in" style="--slap-rot:' + ang + 'deg"><span>✦</span></div>';
        }
        revealEl.innerHTML = backs;
      } else {
        revealEl.innerHTML = '<div class="lb-pile-placeholder">Bàn trống · Hãy úp 1–3 lá bài</div>';
      }

      var ok = canAct();
      passBox.classList.toggle('hidden', !passHidden);
      handWrap.classList.toggle('hidden', passHidden);
      playBtn.disabled = !ok || selected.length === 0;
      playBtn.textContent = '🃏 Úp ' + selected.length + ' lá ("' + CARD_LABELS[tableCard] + '")';
      liarBtn.disabled = !ok || !lastPlay;
      liarBtn.classList.toggle('is-hot', ok && !!lastPlay && lastPlay.cards && lastPlay.cards.length >= 2);

      // End-of-Match Trophy Overlay inside Tavern Stage
      if (winOverlayEl) {
        if (winner >= 0) {
          var won = winner === myIdx;
          winOverlayEl.innerHTML =
            '<div class="lb-win-card">' +
              '<div class="lb-win-crown">' + (won ? '👑' : '🥃') + '</div>' +
              '<h3>' + pName(winner) + ' THẮNG QUÁN RƯỢU!</h3>' +
              '<p>Kẻ sống sót cuối cùng sau ' + Math.max(1, roundNum) + ' ván đấu trí nghẹt thở</p>' +
              '<button type="button" class="btn-primary" id="lb-win-rematch">🔫 Chơi ván mới ngay</button>' +
            '</div>';
          winOverlayEl.classList.remove('hidden');
          var wr = winOverlayEl.querySelector('#lb-win-rematch');
          if (wr) wr.onclick = function () { wr.blur(); restart(true); };
        } else {
          winOverlayEl.classList.add('hidden');
        }
      }

      if (passHidden) {
        passTitle.textContent = 'Chuyển máy cho ' + pName(turn);
        return;
      }
      var myHand = hands[v] || [];
      handTitle.textContent = 'Bài của ' + pName(v) + ' (' + myHand.length + ' lá) — Lá Bàn: ' + CARD_LABELS[tableCard];
      var mid = (myHand.length - 1) / 2;
      handEl.innerHTML = myHand.map(function (c, idx) {
        var sel = selected.indexOf(idx) !== -1;
        var match = c === tableCard || c === 'J';
        var cm = CARD_META[c] || CARD_META.A;
        var fanRot = ((idx - mid) * 4.2).toFixed(1);
        var fanY = (Math.abs(idx - mid) * Math.abs(idx - mid) * 2.4).toFixed(1);
        var cls = 'lb-card' + (cm.red ? ' is-red' : '') + (cm.joker ? ' is-joker' : '') + (match ? ' is-match' : '') + (sel ? ' lb-selected' : '');
        return '<button type="button" class="' + cls + '" data-lbci="' + idx + '" style="--fan-rot:' + fanRot + 'deg;--fan-y:' + fanY + 'px"' + (ok ? '' : ' disabled') + '>' +
          '<span class="lb-card-key">' + (idx + 1) + '</span>' +
          '<span class="lb-card-corner">' + cm.rank + '<br>' + cm.suit + '</span>' +
          '<span class="lb-card-center">' + cm.suit + '</span>' +
          '<span class="lb-card-corner bot">' + cm.rank + '<br>' + cm.suit + '</span>' +
          (match ? '<span class="lb-card-match-dot">' + (cm.joker ? 'JOKER' : 'THẬT') + '</span>' : '') +
        '</button>';
      }).join('');
    }

    function toggleCardSelection(ci) {
      if (!canAct()) return;
      var v = viewerIdx();
      var myHand = hands[v] || [];
      if (ci < 0 || ci >= myHand.length) return;
      var pos = selected.indexOf(ci);
      if (pos !== -1) selected.splice(pos, 1);
      else if (selected.length < 3) selected.push(ci);
      TabletopAudio.play('card_flip');
      // Lightweight DOM update when selecting cards (zero full-stage flicker!)
      handEl.querySelectorAll('[data-lbci]').forEach(function (el) {
        el.classList.toggle('lb-selected', selected.indexOf(Number(el.dataset.lbci)) !== -1);
      });
      playBtn.disabled = selected.length === 0;
      playBtn.textContent = '🃏 Úp ' + selected.length + ' lá ("' + CARD_LABELS[tableCard] + '")';
    }

    handEl.addEventListener('click', function (e) {
      if (!canAct()) return;
      var btn = e.target.closest('[data-lbci]');
      if (!btn || btn.disabled) return;
      toggleCardSelection(Number(btn.dataset.lbci));
    });

    playBtn.onclick = function () {
      playBtn.blur();
      if (!canAct() || selected.length === 0) return;
      var picks = selected.slice();
      selected = [];
      if (mode === 'online' && isGuest) {
        lbNetLock = true; render();
        schedule(function () { if (lbNetLock) { lbNetLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'lb_play', idx: picks, force: 1 });
      } else applyPlayCards(turn, picks);
    };
    liarBtn.onclick = function () {
      liarBtn.blur();
      if (!canAct() || !lastPlay) return;
      if (mode === 'online' && isGuest) {
        lbNetLock = true; render();
        schedule(function () { if (lbNetLock) { lbNetLock = false; render(); } }, 1200);
        DuoArena.Net.send({ type: 'lb_liar', force: 1 });
      } else applyCallLiar(turn, false);
    };
    container.querySelector('#lb-pass-go').onclick = function () { passHidden = false; TabletopAudio.play('card_flip'); render(); };

    var lbKeys = {};
    var lbKeyCtrl = DuoArena.createKeyInput(lbKeys, {
      onDown: function (code) {
        if (destroyed || !canAct()) return;
        if (code >= 'Digit1' && code <= 'Digit5') toggleCardSelection(Number(code.charAt(5)) - 1);
        else if (code === 'Enter' || code === 'Space') { if (selected.length > 0) playBtn.click(); }
        else if (code === 'KeyL') { if (lastPlay) liarBtn.click(); }
      }
    });

    function restart(broadcast) {
      clearTimers();
      winner = -1; selected = []; lastPlay = null; roundNum = 0; rouletteTarget = -1; lastBoom = false; speechBubbles = {};
      if (mode === 'online' && isGuest) {
        if (broadcast) { DuoArena.Net.send({ type: 'lb_req_restart', force: 1 }); DuoArena.toast('Đã gửi yêu cầu chia ván mới tới chủ phòng.'); }
        return;
      }
      alive = []; bullets = []; shotsTaken = [];
      for (var p = 0; p < numPlayers; p++) {
        alive.push(true);
        bullets.push(1 + Math.floor(Math.random() * 6));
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
        if (isHost && msg.type === 'lb_sync_req') syncNet('', null);
        else if (isHost && msg.type === 'lb_play') applyPlayCards(srcSeat, msg.idx);
        else if (isHost && msg.type === 'lb_liar') applyCallLiar(srcSeat, false);
        else if (isHost && msg.type === 'lb_req_restart') restart(true);
        else if (isGuest && msg.type === 'lb_st') {
          lbNetLock = false;
          var prevShots = shotsTaken.slice(), prevAlive = alive.slice();
          tableCard = msg.tc || 'A'; hands = msg.h || []; alive = msg.al || []; shotsTaken = msg.sh || [0, 0, 0, 0];
          if (alive.length >= 2 && alive.length <= 4) numPlayers = alive.length;
          roundNum = msg.rn || roundNum || 1;
          rouletteTarget = typeof msg.rt === 'number' ? msg.rt : -1;
          speechBubbles = msg.sb || {};
          lastPlay = msg.lp ? { player: msg.lp.p, cards: msg.lp.rev || new Array(msg.lp.n || 1).fill('?') } : null;
          turn = msg.t || 0; phase = msg.ph || 'play'; roundLog = msg.log || '';
          lastBoom = false;

          if (msg.ev) {
            if (msg.ev.k === 'deal') TabletopAudio.play('card_deal');
            else if (msg.ev.k === 'play') TabletopAudio.play('card_slap', { count: msg.ev.n || 1 });
            else if (msg.ev.k === 'liar') { TabletopAudio.play('liar_sting'); triggerStageImpact('liar'); }
            else if (msg.ev.k === 'spin') TabletopAudio.play('cylinder_spin');
            else if (msg.ev.k === 'shot') {
              if (msg.ev.hit) {
                lastBoom = true;
                TabletopAudio.play('revolver_boom');
                triggerStageImpact('boom');
              } else {
                TabletopAudio.play('dry_click');
                schedule(function () { TabletopAudio.play('survive'); }, 220);
                triggerStageImpact('blank');
              }
            }
          } else {
            for (var sIdx = 0; sIdx < shotsTaken.length; sIdx++) {
              if ((shotsTaken[sIdx] || 0) > (prevShots[sIdx] || 0)) {
                var wasHit = prevAlive[sIdx] && !alive[sIdx];
                lastBoom = wasHit;
                TabletopAudio.play(wasHit ? 'revolver_boom' : 'dry_click');
                triggerStageImpact(wasHit ? 'boom' : 'blank');
                break;
              }
            }
          }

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
      destroy: function () {
        destroyed = true;
        clearTimers();
        lbKeyCtrl.destroy();
      }
    };
  };
})();
