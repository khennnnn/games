(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Đấu máy' },
    local:  { id: 'local',  label: '1 máy' },
    online: { id: 'online', label: '2 máy' }
  };

  /* 6 games in a balanced 3x2 grid.
     Clicking a card directly launches `defaultMode` (AI for all games that have AI). */
  DuoArena.GAMES = [
    {
      id: 'firewater',
      title: 'Lửa & Nước',
      subtitle: 'Đền Thờ Nguyên Tố · 16 màn',
      category: 'coop',
      categoryLabel: 'Hợp tác',
      accent: '#f97316',
      hasAI: false,
      defaultMode: 'local',
      modes: ['local', 'online'],
      desc: '16 màn giải đố trần cao thoáng đãng với cần gạt, thang máy, quạt gió, băng trượt và cổng dịch chuyển.'
    },
    {
      id: 'hockey',
      title: 'Khúc Côn Cầu Neon',
      subtitle: 'Tốc độ 60FPS · AI & 2 máy',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đấu trường ánh sáng neon khung lớn siêu mượt với vật lý va chạm chuẩn xác, hỗ trợ Đấu máy, 1 máy và 2 máy.'
    },
    {
      id: 'tank',
      title: 'Đấu Tăng Neon',
      subtitle: 'Đạn nảy tường · Power-up',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Điều khiển chiến tăng nã đạn nảy tường qua mê cung chiến thuật, nhặt khiên & tốc bắn, đấu AI hoặc 2 người.'
    },
    {
      id: 'battleship',
      title: 'Hải Chiến',
      subtitle: 'Mô phỏng tàu thật · 10×10',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#06b6d4',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Xếp 5 chiến hạm mô phỏng chân thực (tàu sân bay, thiết giáp, tàu ngầm...), xoay linh hoạt R/Space, săn hạm đội đối thủ.'
    },
    {
      id: 'caro',
      title: 'Cờ Caro 15×15',
      subtitle: 'Bàn lớn · Luật chặn 2 đầu',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#fb7185',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ 15×15 phóng to sắc nét, tùy chọn luật chặn 2 đầu, AI nhận diện thế công thủ tức thì.'
    },
    {
      id: 'othello',
      title: 'Cờ Lật Othello',
      subtitle: 'Chiến thuật 8×8 · Lật quân',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#34d399',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Kẹp và lật ngược thế cờ trên bàn 8×8 xanh ngọc cỡ lớn với AI chiến lược góc biên, 1 máy và 2 máy Online.'
    }
  ];

  DuoArena.getGameMeta = function (id) {
    return DuoArena.GAMES.find(function (g) { return g.id === id; }) || DuoArena.GAMES[0];
  };

  /* TOAST */
  DuoArena.toast = function (msg, isError) {
    var stack = document.getElementById('toast-stack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (isError ? ' err' : '');
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(function () { el.remove(); }, 220);
    }, 2800);
  };

  /* WEB AUDIO SYNTH */
  var audioCtx = null;
  var muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    gain.gain.setValueAtTime(vol || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  DuoArena.SFX = {
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      var on = document.getElementById('icon-sound-on');
      var off = document.getElementById('icon-sound-off');
      var btn = document.getElementById('btn-sound');
      if (on && off) { on.classList.toggle('hidden', muted); off.classList.toggle('hidden', !muted); }
      if (btn) btn.classList.toggle('muted', muted);
      return muted;
    },
    click: function () { tone(560, 0.055, 'triangle', 0.06, 700); },
    jump: function () { tone(260, 0.12, 'triangle', 0.08, 520); },
    gem: function () {
      tone(660, 0.09, 'sine', 0.08, 880);
      setTimeout(function () { tone(990, 0.12, 'sine', 0.07, 1320); }, 55);
    },
    lever: function () { tone(340, 0.08, 'square', 0.05, 480); },
    portal: function () { tone(420, 0.16, 'sine', 0.07, 940); },
    bounce: function () { tone(220, 0.16, 'triangle', 0.09, 760); },
    die: function () { tone(280, 0.24, 'sawtooth', 0.07, 90); },
    move: function () { tone(440, 0.06, 'sine', 0.06, 540); },
    flip: function () { tone(390, 0.08, 'triangle', 0.07, 620); },
    shoot: function () { tone(420, 0.09, 'sawtooth', 0.07, 140); },
    explode: function () { tone(140, 0.28, 'sawtooth', 0.1, 45); },
    hit: function () { tone(190, 0.12, 'sawtooth', 0.09, 80); },
    miss: function () { tone(280, 0.08, 'sine', 0.05, 190); },
    puck: function () { tone(520, 0.055, 'triangle', 0.08, 340); },
    goal: function () {
      tone(523, 0.11, 'triangle', 0.1);
      setTimeout(function () { tone(659, 0.11, 'triangle', 0.1); }, 90);
      setTimeout(function () { tone(784, 0.22, 'triangle', 0.11); }, 180);
    },
    win: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.16, 'triangle', 0.09); }, i * 85);
      });
    }
  };

  /* ROBUST PEERJS ONLINE MANAGER */
  var PEER_PREFIX = 'duoarena26-';
  var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var PEER_CONFIG = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ]
    }
  };

  function genCode() {
    var s = '';
    for (var i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function cleanCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  DuoArena.cleanCode = cleanCode;

  DuoArena.Net = {
    peer: null, conn: null, role: null, code: null, gameId: null, connected: false,
    _msgHandler: null, _closeHandler: null, _watchdog: null,

    onMessage: function (fn) { this._msgHandler = fn; },
    onClose: function (fn) { this._closeHandler = fn; },

    send: function (payload) {
      if (this.conn && this.conn.open) {
        try { this.conn.send(payload); return true; } catch (e) { return false; }
      }
      return false;
    },

    disconnect: function (silent) {
      if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
      var wasConnected = this.connected;
      this.connected = false; this.role = null; this.code = null;
      if (this.conn) { try { this.conn.close(); } catch (e) {} this.conn = null; }
      if (this.peer) { try { this.peer.destroy(); } catch (e) {} this.peer = null; }
      if (!silent && wasConnected && typeof this._closeHandler === 'function') this._closeHandler();
    },

    _ensurePeerLib: function () {
      var p = window.__peerLoadPromise || Promise.resolve(typeof window.Peer !== 'undefined');
      return p.then(function (ok) { return ok && typeof window.Peer !== 'undefined'; });
    },

    createRoom: function (gameId, callbacks) {
      var self = this;
      self.disconnect(true);
      self.gameId = gameId || 'firewater';
      self.role = 'host';

      self._ensurePeerLib().then(function (ready) {
        if (!ready) { callbacks.onError('Không tải được thư viện PeerJS. Vui lòng kiểm tra kết nối mạng.'); return; }
        var attempts = 0;
        function tryOpen() {
          attempts++;
          var code = genCode();
          self.code = code;
          var peer = new window.Peer(PEER_PREFIX + code, PEER_CONFIG);
          self.peer = peer;
          var opened = false, handshakeDone = false;

          self._watchdog = setTimeout(function () {
            if (!opened) { self.disconnect(true); callbacks.onError('Máy chủ định tuyến phản hồi chậm. Vui lòng thử tạo phòng lại.'); }
          }, 12000);

          peer.on('open', function () {
            opened = true;
            if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
            callbacks.onReady(code);
          });

          peer.on('connection', function (conn) {
            if (self.conn && self.conn !== conn) { try { self.conn.close(); } catch (e) {} }
            self.conn = conn;
            handshakeDone = false;

            function completeHostHandshake() {
              if (handshakeDone) return;
              handshakeDone = true;
              self.connected = true;
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
              callbacks.onConnected({ role: 'host', gameId: self.gameId, code: self.code });
            }

            conn.on('open', function () {
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
            });
            conn.on('data', function (data) {
              if (data && data.type === '__hello') { completeHostHandshake(); return; }
              if (data && data.type === '__ping') { self.send({ type: '__pong' }); return; }
              if (typeof self._msgHandler === 'function') self._msgHandler(data);
            });
            conn.on('close', function () {
              var was = self.connected; self.connected = false;
              if (was && typeof self._closeHandler === 'function') self._closeHandler();
            });
            conn.on('error', function () {
              if (!self.connected) callbacks.onError('Lỗi đường truyền khi kết nối khách.');
            });
            if (conn.open) {
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
            }
          });

          peer.on('error', function (err) {
            var kind = err && err.type ? err.type : '';
            if (kind === 'unavailable-id' && attempts < 3 && !opened) { try { peer.destroy(); } catch (e) {} tryOpen(); return; }
            if (!self.connected) {
              if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
              callbacks.onError('Không thể tạo phòng (' + (kind || 'lỗi mạng') + '). Vui lòng thử lại.');
            }
          });
        }
        tryOpen();
      });
    },

    joinRoom: function (rawCode, expectedGameId, callbacks) {
      var self = this;
      var code = cleanCode(rawCode);
      if (code.length !== 6) { callbacks.onError('Mã phòng phải gồm đúng 6 ký tự chữ/số.'); return; }

      self.disconnect(true);
      self.role = 'guest'; self.code = code; self.gameId = expectedGameId || null;
      callbacks.onStatus('Đang khởi tạo kết nối P2P...');

      self._ensurePeerLib().then(function (ready) {
        if (!ready) { callbacks.onError('Không tải được thư viện PeerJS. Vui lòng kiểm tra kết nối mạng.'); return; }
        var peer = new window.Peer(PEER_CONFIG);
        self.peer = peer;
        var finished = false, helloTimer = null;

        self._watchdog = setTimeout(function () {
          if (!finished) {
            if (helloTimer) clearInterval(helloTimer);
            self.disconnect(true);
            callbacks.onError('Không kết nối được tới phòng ' + code + '. Kiểm tra lại mã hoặc đảm bảo chủ phòng đang mở.');
          }
        }, 14000);

        peer.on('open', function () {
          callbacks.onStatus('Đang kết nối tới phòng ' + code + '...');
          var conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
          self.conn = conn;
          function sendHello() {
            if (conn && conn.open && !finished) { try { conn.send({ type: '__hello', version: 2 }); } catch (e) {} }
          }
          conn.on('open', function () {
            callbacks.onStatus('Đã thấy phòng! Đang đồng bộ trò chơi...');
            sendHello();
            helloTimer = setInterval(sendHello, 600);
          });
          conn.on('data', function (data) {
            if (data && data.type === '__welcome') {
              if (finished) return;
              finished = true;
              if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
              if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
              try { conn.send({ type: '__hello', version: 2 }); } catch (e) {}
              self.connected = true;
              self.gameId = data.gameId || self.gameId || 'firewater';
              callbacks.onConnected({ role: 'guest', gameId: self.gameId, code: code });
              return;
            }
            if (typeof self._msgHandler === 'function') self._msgHandler(data);
          });
          conn.on('close', function () {
            if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
            var was = self.connected; self.connected = false;
            if (was && typeof self._closeHandler === 'function') self._closeHandler();
          });
          conn.on('error', function () {
            if (!finished) {
              finished = true;
              if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
              if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
              callbacks.onError('Kết nối P2P bị gián đoạn. Vui lòng thử lại.');
            }
          });
        });

        peer.on('error', function (err) {
          if (finished) return;
          finished = true;
          if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
          if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
          var kind = err && err.type ? err.type : '';
          callbacks.onError(kind === 'peer-unavailable'
            ? 'Không tìm thấy phòng ' + code + '. Kiểm tra lại mã 6 ký tự hoặc nhắc chủ phòng giữ cửa sổ mở.'
            : 'Lỗi kết nối (' + (kind || 'mạng không ổn định') + '). Vui lòng thử lại.');
        });
      });
    }
  };

  /* BESPOKE VECTOR SVG COVER ARTWORKS */
  DuoArena.SVG_ART = {
    firewater: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="fwBg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#1e1b2e"/><stop offset="0.5" stop-color="#13192c"/><stop offset="1" stop-color="#0b1a2a"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#fwBg)"/>' +
          '<path d="M0 218H480V270H0V218Z" fill="#1e293b"/>' +
          '<rect x="64" y="138" width="128" height="16" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="288" y="138" width="128" height="16" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="172" y="212" width="60" height="10" rx="5" fill="#f97316"/>' +
          '<rect x="248" y="212" width="60" height="10" rx="5" fill="#06b6d4"/>' +
          '<rect x="92" y="76" width="44" height="62" rx="10" fill="#291717" stroke="#f97316" stroke-width="2.5"/>' +
          '<rect x="344" y="76" width="44" height="62" rx="10" fill="#102534" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<path d="M128 198C128 175 142 162 146 150C156 164 164 176 164 198C164 209 156 215 146 215C136 215 128 209 128 198Z" fill="#fb923c"/>' +
          '<circle cx="141" cy="193" r="3" fill="#fff"/><circle cx="151" cy="193" r="3" fill="#fff"/>' +
          '<path d="M316 198C316 178 326 162 334 150C342 162 352 178 352 198C352 209 344 215 334 215C324 215 316 209 316 198Z" fill="#38bdf8"/>' +
          '<circle cx="329" cy="193" r="3" fill="#fff"/><circle cx="339" cy="193" r="3" fill="#fff"/>' +
          '<polygon points="240,68 252,82 240,96 228,82" fill="#facc15"/>' +
        '</svg>'
      );
    },
    hockey: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#070d1d"/>' +
          '<rect x="26" y="22" width="428" height="226" rx="22" fill="#0b152a" stroke="#38bdf8" stroke-width="3"/>' +
          '<line x1="240" y1="22" x2="240" y2="248" stroke="#334155" stroke-width="2" stroke-dasharray="6 6"/>' +
          '<circle cx="240" cy="135" r="44" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2.5"/>' +
          '<rect x="24" y="88" width="8" height="94" rx="4" fill="#f43f5e"/>' +
          '<rect x="448" y="88" width="8" height="94" rx="4" fill="#06b6d4"/>' +
          '<circle cx="128" cy="144" r="28" fill="#1e1b2e" stroke="#fb7185" stroke-width="5"/>' +
          '<circle cx="128" cy="144" r="11" fill="#fb7185"/>' +
          '<circle cx="352" cy="122" r="28" fill="#0d2336" stroke="#38bdf8" stroke-width="5"/>' +
          '<circle cx="352" cy="122" r="11" fill="#38bdf8"/>' +
          '<path d="M168 138L238 112" stroke="#facc15" stroke-opacity="0.45" stroke-width="8" stroke-linecap="round"/>' +
          '<circle cx="244" cy="110" r="15" fill="#fde047" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    tank: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b111e"/>' +
          '<g stroke="#1e293b" stroke-width="1"><path d="M80 0V270M160 0V270M240 0V270M320 0V270M400 0V270M0 68H480M0 135H480M0 202H480"/></g>' +
          '<rect x="214" y="64" width="52" height="142" rx="10" fill="#1e293b" stroke="#475569" stroke-width="2.5"/>' +
          '<g transform="translate(115,148) rotate(-14)">' +
            '<rect x="-26" y="-22" width="52" height="10" rx="4" fill="#334155"/><rect x="-26" y="12" width="52" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#ea580c" stroke="#fdba74" stroke-width="2"/>' +
            '<rect x="4" y="-4" width="32" height="8" rx="3" fill="#fed7aa"/><circle cx="0" cy="0" r="11" fill="#fb923c" stroke="#fff" stroke-width="2"/>' +
          '</g>' +
          '<g transform="translate(366,120) rotate(164)">' +
            '<rect x="-26" y="-22" width="52" height="10" rx="4" fill="#334155"/><rect x="-26" y="12" width="52" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/>' +
            '<rect x="4" y="-4" width="32" height="8" rx="3" fill="#bae6fd"/><circle cx="0" cy="0" r="11" fill="#38bdf8" stroke="#fff" stroke-width="2"/>' +
          '</g>' +
          '<path d="M168 122L240 32L312 96" stroke="#facc15" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>' +
          '<circle cx="240" cy="32" r="7" fill="#fde047"/>' +
        '</svg>'
      );
    },
    battleship: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#061626"/>' +
          '<g stroke="#0e3a52" stroke-width="1"><path d="M60 0V270M120 0V270M180 0V270M240 0V270M300 0V270M360 0V270M420 0V270M0 54H480M0 108H480M0 162H480M0 216H480"/></g>' +
          '<circle cx="240" cy="135" r="96" stroke="#06b6d4" stroke-opacity="0.28" stroke-width="2"/>' +
          '<path d="M74 135C95 112 135 106 180 106H340C374 106 402 122 414 135C402 148 374 164 340 164H180C135 164 95 158 74 135Z" fill="#475569" stroke="#cbd5e1" stroke-width="2.5"/>' +
          '<path d="M108 135C122 122 150 118 186 118H334C358 118 378 126 388 135C378 144 358 152 334 152H186C150 152 122 148 108 135Z" fill="#334155"/>' +
          '<rect x="206" y="121" width="64" height="28" rx="6" fill="#64748b" stroke="#94a3b8" stroke-width="1.5"/>' +
          '<circle cx="152" cy="135" r="11" fill="#64748b" stroke="#e2e8f0" stroke-width="1.5"/><line x1="122" y1="131" x2="148" y2="131" stroke="#e2e8f0" stroke-width="3"/><line x1="122" y1="139" x2="148" y2="139" stroke="#e2e8f0" stroke-width="3"/>' +
          '<circle cx="326" cy="135" r="11" fill="#64748b" stroke="#e2e8f0" stroke-width="1.5"/><line x1="330" y1="131" x2="358" y2="131" stroke="#e2e8f0" stroke-width="3"/><line x1="330" y1="139" x2="358" y2="139" stroke="#e2e8f0" stroke-width="3"/>' +
          '<circle cx="294" cy="86" r="16" fill="#f43f5e" fill-opacity="0.32" stroke="#fb7185" stroke-width="2.5"/>' +
          '<path d="M288 80L300 92M300 80L288 92" stroke="#fda4af" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    caro: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130f1e"/>' +
          '<rect x="92" y="24" width="296" height="222" rx="16" fill="#0f172a" stroke="#334155" stroke-width="2"/>' +
          '<g stroke="#1e293b" stroke-width="2"><path d="M142 24V246M192 24V246M242 24V246M292 24V246M342 24V246M92 68H388M92 112H388M92 156H388M92 200H388"/></g>' +
          '<g stroke="#fb7185" stroke-width="5" stroke-linecap="round">' +
            '<path d="M156 168L178 190M178 168L156 190"/><path d="M206 124L228 146M228 124L206 146"/>' +
            '<path d="M256 80L278 102M278 80L256 102"/><path d="M306 36L328 58M328 36L306 58"/>' +
          '</g>' +
          '<g stroke="#38bdf8" stroke-width="5"><circle cx="167" cy="135" r="12"/><circle cx="217" cy="179" r="12"/><circle cx="267" cy="135" r="12"/><circle cx="317" cy="135" r="12"/></g>' +
        '</svg>'
      );
    },
    othello: function () {
      return (
        '<svg viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#061a16"/>' +
          '<rect x="116" y="18" width="248" height="234" rx="20" fill="#065f46" stroke="#34d399" stroke-width="3"/>' +
          '<g stroke="#10b981" stroke-opacity="0.3" stroke-width="2">' +
            '<path d="M178 18V252M240 18V252M302 18V252M116 76H364M116 135H364M116 194H364"/>' +
          '</g>' +
          '<circle cx="209" cy="105" r="22" fill="#f8fafc"/><circle cx="271" cy="164" r="22" fill="#f8fafc"/>' +
          '<circle cx="271" cy="105" r="22" fill="#0f172a" stroke="#475569" stroke-width="2"/><circle cx="209" cy="164" r="22" fill="#0f172a" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="147" cy="105" r="22" fill="#0f172a" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="333" cy="164" r="8" fill="#fde047" fill-opacity="0.8"/>' +
        '</svg>'
      );
    }
  };
})();
