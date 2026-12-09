(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* Safe roundRect polyfill for older browsers */
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      var r = Array.isArray(radii) ? radii[0] : (radii || 0);
      r = Math.min(r, w / 2, h / 2);
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }

  /* CRISP INLINE SVG ICONS */
  DuoArena.ICONS = {
    ai: '<svg viewBox="0 0 18 18" fill="none"><rect x="3" y="5" width="12" height="9" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M9 2v3M6.5 9.5h.01M11.5 9.5h.01M6.8 12h4.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    local: '<svg viewBox="0 0 18 18" fill="none"><circle cx="6.5" cy="6.5" r="2.4" stroke="currentColor" stroke-width="1.5"/><path d="M2.5 14c0-2.1 1.7-3.4 4-3.4s4 1.3 4 3.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12.5" cy="7.2" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M12.5 10.8c1.7 0 3 .9 3.2 2.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    online: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M2.8 9h12.4M9 2.5a9.5 9.5 0 0 1 0 13M9 2.5a9.5 9.5 0 0 0 0 13" stroke="currentColor" stroke-width="1.3"/></svg>',
    play: '<svg viewBox="0 0 16 16"><path d="M4.5 3.2L13 8l-8.5 4.8V3.2z"/></svg>',
    rotate: '<svg viewBox="0 0 18 18" fill="none"><path d="M14.5 9a5.5 5.5 0 1 1-1.6-3.9M14.5 3.5v3.8h-3.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dice: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="13" height="13" rx="3" stroke="currentColor" stroke-width="1.6"/><circle cx="6.2" cy="6.2" r="1" fill="currentColor"/><circle cx="11.8" cy="6.2" r="1" fill="currentColor"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="6.2" cy="11.8" r="1" fill="currentColor"/><circle cx="11.8" cy="11.8" r="1" fill="currentColor"/></svg>',
    trash: '<svg viewBox="0 0 18 18" fill="none"><path d="M3.5 5h11M7 5V3.5h4V5m-5.5 0l.6 9.5h5.8l.6-9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    firewater: '<svg viewBox="0 0 18 18" fill="none"><path d="M9 2.2C9 2.2 13.2 6.2 13.2 10.2a4.2 4.2 0 1 1-8.4 0C4.8 6.2 9 2.2 9 2.2Z" stroke="currentColor" stroke-width="1.6"/></svg>',
    hockey: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="9" r="2.2" fill="currentColor"/></svg>',
    tank: '<svg viewBox="0 0 18 18" fill="none"><rect x="3" y="5.5" width="9" height="7" rx="1.8" stroke="currentColor" stroke-width="1.6"/><path d="M12 9h4M5 4v1.5M10 4v1.5M5 12.5V14M10 12.5V14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    battleship: '<svg viewBox="0 0 18 18" fill="none"><path d="M2.5 11.5h13l-1.8 3H4.3l-1.8-3ZM5 11.5V7.5h4.5l1.5 2h2v2" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    caro: '<svg viewBox="0 0 18 18" fill="none"><path d="M3.5 3.5l4.2 4.2m0-4.2L3.5 7.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12.5" cy="12.5" r="2.6" stroke="currentColor" stroke-width="1.7"/></svg>',
    othello: '<svg viewBox="0 0 18 18" fill="none"><circle cx="7" cy="9" r="4.2" fill="currentColor" opacity="0.9"/><circle cx="11.5" cy="9" r="4.2" stroke="currentColor" stroke-width="1.6"/></svg>'
  };

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Đấu máy', icon: DuoArena.ICONS.ai },
    local:  { id: 'local',  label: '1 máy',   icon: DuoArena.ICONS.local },
    online: { id: 'online', label: '2 máy',   icon: DuoArena.ICONS.online }
  };

  /* 6 games in a balanced 3x2 grid.
     Clicking a card directly launches `defaultMode` (AI for all games that have AI). */
  DuoArena.GAMES = [
    {
      id: 'firewater',
      title: 'Lửa & Nước',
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
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Điều khiển chiến tăng nã đạn nảy tường qua 3 bản đồ chiến thuật, nhặt khiên & tốc bắn, đấu AI hoặc 2 người.'
    },
    {
      id: 'battleship',
      title: 'Hải Chiến',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#06b6d4',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Xếp 5 chiến hạm mô phỏng chân thực (tàu sân bay, thiết giáp, tàu ngầm...), chuột phải xoay tàu, săn hạm đội địch.'
    },
    {
      id: 'caro',
      title: 'Cờ Caro 15×15',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#fb7185',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ 15×15 phóng to sắc nét với quân phát sáng, tùy chọn luật chặn 2 đầu và AI phản công tức thì.'
    },
    {
      id: 'othello',
      title: 'Cờ Lật Othello',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#34d399',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Kẹp và lật ngược thế cờ trên bàn 8×8 xanh ngọc cỡ lớn, hiển thị số quân lật trực tiếp, AI chiến lược góc biên.'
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
    }, 2600);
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
    click: function () { tone(560, 0.05, 'triangle', 0.06, 700); },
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

  /* UPGRADED BESPOKE VECTOR SVG COVER ARTWORKS */
  DuoArena.SVG_ART = {
    firewater: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="fwBg3" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#22182d"/><stop offset="0.5" stop-color="#111829"/><stop offset="1" stop-color="#0a1f30"/></linearGradient>' +
            '<radialGradient id="fwG1" cx="0.28" cy="0.62" r="0.42"><stop stop-color="#f97316" stop-opacity="0.48"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>' +
            '<radialGradient id="fwG2" cx="0.72" cy="0.62" r="0.42"><stop stop-color="#38bdf8" stop-opacity="0.48"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>' +
          '</defs>' +
          '<rect width="480" height="270" fill="url(#fwBg3)"/>' +
          '<rect width="480" height="270" fill="url(#fwG1)"/>' +
          '<rect width="480" height="270" fill="url(#fwG2)"/>' +
          '<path d="M0 218H480V270H0V218Z" fill="#1e293b"/>' +
          '<rect x="0" y="214" width="480" height="5" fill="#475569"/>' +
          '<rect x="54" y="138" width="136" height="16" rx="4" fill="#334155" stroke="#64748b"/>' +
          '<rect x="290" y="138" width="136" height="16" rx="4" fill="#334155" stroke="#64748b"/>' +
          '<rect x="166" y="212" width="66" height="10" rx="5" fill="#f97316"/><rect x="174" y="213" width="50" height="3" rx="1.5" fill="#fde047"/>' +
          '<rect x="248" y="212" width="66" height="10" rx="5" fill="#0ea5e9"/><rect x="256" y="213" width="50" height="3" rx="1.5" fill="#bae6fd"/>' +
          '<rect x="92" y="72" width="46" height="66" rx="12" fill="#2c1512" stroke="#f97316" stroke-width="2.5"/><circle cx="115" cy="100" r="8" fill="#fb923c"/>' +
          '<rect x="342" y="72" width="46" height="66" rx="12" fill="#0d2638" stroke="#38bdf8" stroke-width="2.5"/><circle cx="365" cy="100" r="8" fill="#38bdf8"/>' +
          '<path d="M126 198C126 172 140 158 146 144C158 160 166 174 166 198C166 210 158 215 146 215C134 215 126 210 126 198Z" fill="#fb923c"/>' +
          '<circle cx="141" cy="192" r="3.2" fill="#fff"/><circle cx="151" cy="192" r="3.2" fill="#fff"/><circle cx="142" cy="192" r="1.4" fill="#0f172a"/><circle cx="152" cy="192" r="1.4" fill="#0f172a"/>' +
          '<path d="M314 198C314 176 324 158 334 144C344 158 354 176 354 198C354 210 346 215 334 215C322 215 314 210 314 198Z" fill="#38bdf8"/>' +
          '<circle cx="329" cy="192" r="3.2" fill="#fff"/><circle cx="339" cy="192" r="3.2" fill="#fff"/><circle cx="328" cy="192" r="1.4" fill="#0f172a"/><circle cx="338" cy="192" r="1.4" fill="#0f172a"/>' +
          '<polygon points="240,62 254,78 240,94 226,78" fill="#facc15"/><polygon points="200,104 209,115 200,126 191,115" fill="#fb7185"/><polygon points="280,104 289,115 280,126 271,115" fill="#38bdf8"/>' +
        '</svg>'
      );
    },
    hockey: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><radialGradient id="hkG1" cx="0.25" cy="0.5" r="0.45"><stop stop-color="#f43f5e" stop-opacity="0.3"/><stop offset="1" stop-color="#f43f5e" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="hkG2" cx="0.75" cy="0.5" r="0.45"><stop stop-color="#06b6d4" stop-opacity="0.3"/><stop offset="1" stop-color="#06b6d4" stop-opacity="0"/></radialGradient></defs>' +
          '<rect width="480" height="270" fill="#060c1a"/><rect width="480" height="270" fill="url(#hkG1)"/><rect width="480" height="270" fill="url(#hkG2)"/>' +
          '<rect x="26" y="22" width="428" height="226" rx="22" fill="#091326" stroke="#38bdf8" stroke-width="3"/>' +
          '<line x1="240" y1="22" x2="240" y2="248" stroke="#334155" stroke-width="2" stroke-dasharray="7 6"/>' +
          '<circle cx="240" cy="135" r="46" stroke="#38bdf8" stroke-opacity="0.38" stroke-width="2.5"/>' +
          '<rect x="23" y="86" width="8" height="98" rx="4" fill="#f43f5e"/><rect x="449" y="86" width="8" height="98" rx="4" fill="#06b6d4"/>' +
          '<circle cx="128" cy="144" r="30" fill="#18182e" stroke="#fb7185" stroke-width="5"/><circle cx="128" cy="144" r="12" fill="#fb7185"/>' +
          '<circle cx="352" cy="122" r="30" fill="#0b2236" stroke="#38bdf8" stroke-width="5"/><circle cx="352" cy="122" r="12" fill="#38bdf8"/>' +
          '<path d="M168 138L244 108" stroke="#facc15" stroke-opacity="0.5" stroke-width="10" stroke-linecap="round"/>' +
          '<circle cx="248" cy="107" r="16" fill="#fde047" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    tank: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#09101d"/>' +
          '<g stroke="#1e293b" stroke-width="1"><path d="M60 0V270M120 0V270M180 0V270M240 0V270M300 0V270M360 0V270M420 0V270M0 68H480M0 135H480M0 202H480"/></g>' +
          '<rect x="214" y="64" width="52" height="142" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2.5"/>' +
          '<g transform="translate(115,152) rotate(-16)">' +
            '<rect x="-27" y="-23" width="54" height="10" rx="4" fill="#334155"/><rect x="-27" y="13" width="54" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#ea580c" stroke="#fdba74" stroke-width="2.2"/>' +
            '<rect x="4" y="-4" width="34" height="8" rx="3" fill="#fed7aa"/><circle cx="0" cy="0" r="11" fill="#fb923c" stroke="#fff" stroke-width="2"/>' +
          '</g>' +
          '<g transform="translate(366,118) rotate(164)">' +
            '<rect x="-27" y="-23" width="54" height="10" rx="4" fill="#334155"/><rect x="-27" y="13" width="54" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#0284c7" stroke="#7dd3fc" stroke-width="2.2"/>' +
            '<rect x="4" y="-4" width="34" height="8" rx="3" fill="#bae6fd"/><circle cx="0" cy="0" r="11" fill="#38bdf8" stroke="#fff" stroke-width="2"/>' +
          '</g>' +
          '<path d="M168 124L240 30L314 96" stroke="#facc15" stroke-width="3.2" stroke-dasharray="7 6" stroke-linecap="round"/>' +
          '<circle cx="240" cy="30" r="8" fill="#fde047"/><circle cx="314" cy="96" r="10" fill="#f97316" fill-opacity="0.45"/>' +
        '</svg>'
      );
    },
    battleship: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="bsBg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#051727"/><stop offset="1" stop-color="#082740"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#bsBg)"/>' +
          '<g stroke="#0e4561" stroke-width="1"><path d="M60 0V270M120 0V270M180 0V270M240 0V270M300 0V270M360 0V270M420 0V270M0 54H480M0 108H480M0 162H480M0 216H480"/></g>' +
          '<circle cx="240" cy="135" r="100" stroke="#38bdf8" stroke-opacity="0.3" stroke-width="2"/>' +
          '<circle cx="240" cy="135" r="58" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.8"/>' +
          '<path d="M240 135L326 64A106 106 0 0 1 346 135Z" fill="#38bdf8" fill-opacity="0.16"/>' +
          '<path d="M70 135C95 108 136 102 184 102H346C378 102 404 120 416 135C404 150 378 168 346 168H184C136 168 95 162 70 135Z" fill="#475569" stroke="#cbd5e1" stroke-width="2.8"/>' +
          '<path d="M104 135C120 120 150 116 188 116H338C362 116 382 124 392 135C382 146 362 154 338 154H188C150 154 120 150 104 135Z" fill="#273447"/>' +
          '<rect x="206" y="120" width="66" height="30" rx="7" fill="#64748b" stroke="#cbd5e1" stroke-width="1.8"/>' +
          '<circle cx="239" cy="135" r="6" fill="#38bdf8"/>' +
          '<circle cx="152" cy="135" r="12" fill="#64748b" stroke="#e2e8f0" stroke-width="1.8"/><line x1="118" y1="130" x2="148" y2="130" stroke="#e2e8f0" stroke-width="3.2"/><line x1="118" y1="140" x2="148" y2="140" stroke="#e2e8f0" stroke-width="3.2"/>' +
          '<circle cx="326" cy="135" r="12" fill="#64748b" stroke="#e2e8f0" stroke-width="1.8"/><line x1="330" y1="130" x2="362" y2="130" stroke="#e2e8f0" stroke-width="3.2"/><line x1="330" y1="140" x2="362" y2="140" stroke="#e2e8f0" stroke-width="3.2"/>' +
          '<circle cx="294" cy="84" r="17" fill="#f43f5e" fill-opacity="0.34" stroke="#fb7185" stroke-width="2.5"/>' +
          '<path d="M287 77L301 91M301 77L287 91" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    caro: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#120d21"/>' +
          '<rect x="92" y="22" width="296" height="226" rx="18" fill="#0f172a" stroke="#475569" stroke-width="2.2"/>' +
          '<g stroke="#1e293b" stroke-width="2"><path d="M142 22V248M192 22V248M242 22V248M292 22V248M342 22V248M92 68H388M92 112H388M92 156H388M92 200H388"/></g>' +
          '<line x1="156" y1="190" x2="328" y2="36" stroke="#fb7185" stroke-opacity="0.28" stroke-width="12" stroke-linecap="round"/>' +
          '<g stroke="#fb7185" stroke-width="5.2" stroke-linecap="round">' +
            '<path d="M156 168L178 190M178 168L156 190"/><path d="M206 124L228 146M228 124L206 146"/>' +
            '<path d="M256 80L278 102M278 80L256 102"/><path d="M306 36L328 58M328 36L306 58"/>' +
          '</g>' +
          '<g stroke="#38bdf8" stroke-width="5"><circle cx="167" cy="135" r="12"/><circle cx="217" cy="179" r="12"/><circle cx="267" cy="135" r="12"/><circle cx="317" cy="135" r="12"/></g>' +
        '</svg>'
      );
    },
    othello: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#041915"/>' +
          '<rect x="112" y="16" width="256" height="238" rx="22" fill="#065f46" stroke="#34d399" stroke-width="3"/>' +
          '<g stroke="#10b981" stroke-opacity="0.34" stroke-width="2"><path d="M176 16V254M240 16V254M304 16V254M112 75H368M112 135H368M112 195H368"/></g>' +
          '<circle cx="208" cy="105" r="23" fill="#f8fafc"/><circle cx="272" cy="165" r="23" fill="#f8fafc"/>' +
          '<circle cx="272" cy="105" r="23" fill="#0f172a" stroke="#64748b" stroke-width="2"/><circle cx="208" cy="165" r="23" fill="#0f172a" stroke="#64748b" stroke-width="2"/>' +
          '<circle cx="144" cy="105" r="23" fill="#0f172a" stroke="#64748b" stroke-width="2"/>' +
          '<circle cx="336" cy="165" r="10" fill="#fde047" fill-opacity="0.35" stroke="#fde047" stroke-width="2.5"/>' +
        '</svg>'
      );
    }
  };

  /* =========================================================================
     AUTO-UPDATE & CACHE-BUSTING MANAGER (Solves stale browser/CDN cache)
     ========================================================================= */
  DuoArena.APP_VERSION = (window.__APP_VERSION && String(window.__APP_VERSION).trim()) || 'local';

  DuoArena.Updater = {
    latestVersion: DuoArena.APP_VERSION,
    latestNote: '',
    hasUpdate: false,
    _lastManualCheck: 0,
    _onUpdateFound: null,

    cleanUrlBar: function () {
      try {
        var url = new URL(window.location.href);
        if (url.searchParams.has('_') || url.searchParams.has('v')) {
          url.searchParams.delete('_');
          url.searchParams.delete('v');
          var clean = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
          window.history.replaceState(null, '', clean);
        }
      } catch (e) {}
    },

    check: function (isManual) {
      var self = this;
      if (window.location.protocol === 'file:') {
        return Promise.resolve({ updated: false, localFile: true, version: DuoArena.APP_VERSION });
      }
      var bustUrl = 'version.json?_=' + Date.now() + '&r=' + Math.random().toString(36).slice(2, 7);
      return fetch(bustUrl, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (data) {
        if (data && data.version && String(data.version).trim() !== DuoArena.APP_VERSION) {
          self.latestVersion = String(data.version).trim();
          self.latestNote = data.note || '';
          self.hasUpdate = true;
          if (typeof self._onUpdateFound === 'function') {
            self._onUpdateFound(self.latestVersion, self.latestNote);
          }
          return { updated: true, version: self.latestVersion, note: self.latestNote };
        }
        return { updated: false, version: DuoArena.APP_VERSION };
      }).catch(function () {
        return { updated: false, error: true, version: DuoArena.APP_VERSION };
      });
    },

    applyUpdate: function (targetVer) {
      var tasks = [];
      // Clear Cache Storage API entries (Safari/Chrome PWA caches)
      if (window.caches && typeof window.caches.keys === 'function') {
        tasks.push(
          window.caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (k) { return window.caches.delete(k); }));
          }).catch(function () {})
        );
      }
      // Unregister any old Service Workers
      if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
        tasks.push(
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            return Promise.all(regs.map(function (r) { return r.unregister(); }));
          }).catch(function () {})
        );
      }
      Promise.all(tasks).finally(function () {
        var ver = targetVer || DuoArena.Updater.latestVersion || DuoArena.APP_VERSION;
        try {
          var url = new URL(window.location.href);
          url.searchParams.set('v', ver);
          url.searchParams.set('_', String(Date.now()));
          window.location.replace(url.toString());
        } catch (e) {
          window.location.reload();
        }
      });
    },

    startAutoCheck: function (onFound) {
      var self = this;
      self._onUpdateFound = onFound;
      self.cleanUrlBar();
      function pollIfNeeded() {
        if (!document.hidden && !self.hasUpdate) self.check(false);
      }
      // Silent background checks: after boot, every 60s, on tab return, window focus, and mobile bfcache restore
      setTimeout(pollIfNeeded, 2000);
      setInterval(pollIfNeeded, 60000);
      document.addEventListener('visibilitychange', pollIfNeeded);
      window.addEventListener('focus', pollIfNeeded);
      window.addEventListener('pageshow', function (e) {
        if (e.persisted) pollIfNeeded();
      });
    }
  };
})();
