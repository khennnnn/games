(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  var INITIAL_VISIBLE = 9;
  var STEP_VISIBLE = 9;
  var visibleCount = INITIAL_VISIBLE;
  var activeCategory = 'all';
  var searchQuery = '';
  var currentGameId = null;
  var currentMode = null;
  var currentInstance = null;
  var pendingOnlineGameId = 'firewater';
  var isHandlingPopstate = false;
  var mountToken = 0;
  var activeReadyGate = null;
  var startedOnlineGameId = null;
  var FACTORY_NAMES = {
    neonkart: 'createNeonKartGame',
    goldminer: 'createGoldMinerGame', overcooked: 'createOvercookedGame',
    bomberman: 'createBombermanGame', granny: 'createGrannyGame',
    feedcups: 'createFeedCupsGame', bubbleshooter: 'createBubbleShooterGame',
    xiangqi: 'createXiangqiGame',
    firewater: 'createFireWaterGame', hockey: 'createHockeyGame', tank: 'createTankGame',
    tron: 'createTronGame', volley: 'createVolleyGame', battleship: 'createBattleshipGame',
    caro: 'createCaroGame', othello: 'createOthelloGame', checkers: 'createCheckersGame',
    oanquan: 'createOAnQuanGame', dots: 'createDotsGame', memory: 'createMemoryGame',
    connect4: 'createConnect4Game', coganh: 'createCoGanhGame', sumo: 'createSumoGame',
    pong: 'createPongGame', mines: 'createMinesGame', reaction: 'createReactionGame',
    tug: 'createTugGame', uttt: 'createUltimateTTTGame', hex: 'createHexGame',
    whack: 'createWhackGame', snake: 'createSnakeGame', penalty: 'createPenaltyGame',
    flappy: 'createFlappyGame', nim: 'createNimGame', mancala: 'createMancalaGame',
    mathduel: 'createMathDuelGame', colorrush: 'createColorRushGame', rps: 'createRpsGame',
    ludo: 'createLudoGame', uno: 'createUnoGame', chain: 'createChainGame',
    greedy: 'createGreedyGame', hotbomb: 'createHotBombGame', quoridor: 'createQuoridorGame',
    jungle: 'createJungleGame', artillery: 'createArtilleryGame', mastermind: 'createMastermindGame',
    race2048: 'createRace2048Game', chess: 'createChessGame', tetris: 'createTetrisGame',
    carrom: 'createCarromGame', blackjack: 'createBlackjackGame', snakes: 'createSnakesGame',
    darts: 'createDartsGame'
  };

  // DOM refs
  var hubView = document.getElementById('hub-view');
  var stageView = document.getElementById('stage-view');
  var stageContainer = document.getElementById('stage-container');
  var gamesGrid = document.getElementById('games-grid');
  var hubMoreWrap = document.getElementById('hub-more-wrap');
  var filtersEl = document.getElementById('hub-filters');
  var hubSearchInput = document.getElementById('hub-search-input');
  var hubSearchClear = document.getElementById('hub-search-clear');
  var quickJoinBox = document.getElementById('hub-quick-join');
  var quickRoomInput = document.getElementById('quick-room-input');
  var btnQuickJoin = document.getElementById('btn-quick-join');
  var ingameBar = document.getElementById('ingame-bar');
  var ingameDot = document.getElementById('ingame-dot');
  var ingameTitle = document.getElementById('ingame-title');
  var ingameWorldBadge = document.getElementById('ingame-world-badge');
  var ingameModeSwitch = document.getElementById('ingame-mode-switch');
  var hubRecentEl = document.getElementById('hub-recent');
  var favCountEl = document.getElementById('fav-count');
  var btnTheme = document.getElementById('btn-theme');
  var btnThemeIcon = document.getElementById('btn-theme-icon');
  var btnThemeLabel = document.getElementById('btn-theme-label');
  var heroThemeBar = document.getElementById('hero-theme-bar');
  var btnSurpriseGame = document.getElementById('btn-surprise-game');
  var btnIngameShare = document.getElementById('btn-ingame-share');
  var btnIngamePause = document.getElementById('btn-ingame-pause');
  var btnIngameRestart = document.getElementById('btn-ingame-restart');
  var btnSettings = document.getElementById('btn-settings');
  var BASE_TITLE = 'CHƠI ĐÊ — Chơi game đê';

  // Online modal refs
  var onlineModal = document.getElementById('online-modal');
  var onlineGameTag = document.getElementById('online-game-tag');
  var onlineModalTitle = document.getElementById('online-modal-title');
  var hostIdleView = document.getElementById('host-idle-view');
  var hostActiveView = document.getElementById('host-active-view');
  var hostRoomCodeEl = document.getElementById('host-room-code');
  var hostStatusEl = document.getElementById('host-status');
  var guestRoomInput = document.getElementById('guest-room-input');
  var guestStatusEl = document.getElementById('guest-status');
  var guestStatusText = document.getElementById('guest-status-text');
  var onlineErrorEl = document.getElementById('online-error');
  var btnCreateRoom = document.getElementById('btn-create-room');
  var btnJoinRoom = document.getElementById('btn-join-room');
  var btnShareRoom = document.getElementById('btn-share-room');
  var btnCopyCode = document.getElementById('btn-copy-code');
  var btnCopyLink = document.getElementById('btn-copy-link');
  var btnCloseOnline = document.getElementById('btn-close-online');
  var keysModal = document.getElementById('keys-modal');
  var keysModalEyebrow = document.getElementById('keys-modal-eyebrow');
  var keysModalTitle = document.getElementById('keys-modal-title');
  var keysGameSection = document.getElementById('keys-game-section');
  var pauseModal = document.getElementById('pause-modal');
  var pauseEyebrow = document.getElementById('pause-eyebrow');
  var pauseTitle = document.getElementById('pause-modal-title');
  var pauseOnlineNote = document.getElementById('pause-online-note');
  var settingsModal = document.getElementById('settings-modal');

  // Matchmaking modal refs
  var mmModal = document.getElementById('matchmaking-modal');
  var mmEyebrow = document.getElementById('mm-eyebrow');
  var mmModalTitle = document.getElementById('mm-modal-title');
  var mmRadarIco = document.getElementById('mm-radar-ico');
  var mmTimerEl = document.getElementById('mm-timer');
  var mmStatusEl = document.getElementById('mm-status');
  var mmSubEl = document.getElementById('mm-sub');
  var mmAiPrompt = document.getElementById('mm-ai-prompt');
  var mmPromptTitle = document.getElementById('mm-prompt-title');
  var mmPromptDesc = document.getElementById('mm-prompt-desc');
  var mmErrorEl = document.getElementById('mm-error');
  var btnCloseMm = document.getElementById('btn-close-mm');
  var btnMmPlayAi = document.getElementById('btn-mm-play-ai');
  var btnMmKeepWait = document.getElementById('btn-mm-keep-wait');
  var btnMmAiLater = document.getElementById('btn-mm-ai-later');
  var btnMmCancel = document.getElementById('btn-mm-cancel');
  var mmTargetGameId = null; // null = random any game
  var mmTickInterval = null;
  var mmElapsedSec = 0;
  var mmPromptShown = false;

  function normalizeVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function filteredGames() {
    var base;
    if (activeCategory === 'all') {
      base = DuoArena.GAMES;
    } else if (activeCategory === 'featured') {
      base = DuoArena.GAMES.slice();
    } else if (activeCategory === 'fav') {
      var favs = DuoArena.Store ? DuoArena.Store.getFavs() : [];
      base = DuoArena.GAMES.filter(function (g) { return favs.indexOf(g.id) !== -1; });
    } else {
      base = DuoArena.GAMES.filter(function (g) { return g.category === activeCategory; });
    }
    var q = normalizeVi(searchQuery);
    if (!q) return base;
    return base.filter(function (g) {
      var hay = normalizeVi(g.title + ' ' + g.desc + ' ' + g.categoryLabel + ' ' + g.id);
      return hay.indexOf(q) !== -1;
    });
  }

  function buildCleanUrl(hash) {
    try {
      var base = window.location.href.split('#')[0];
      if (window.location.protocol !== 'file:') {
        var u = new URL(base);
        u.searchParams.delete('room');
        u.searchParams.delete('game');
        u.searchParams.delete('mode');
        u.searchParams.delete('_');
        u.searchParams.delete('v');
        var qs = u.searchParams.toString();
        base = u.pathname + (qs ? '?' + qs : '');
      }
      return hash ? (base + '#' + hash) : base;
    } catch (e) {
      return hash ? ('#' + hash) : '';
    }
  }

  function buildShareBaseUrl() {
    try {
      if (window.location.protocol === 'file:') {
        return window.location.href.split('?')[0].split('#')[0];
      }
      var u = new URL(window.location.href);
      return u.origin + u.pathname;
    } catch (e) {
      return window.location.href.split('?')[0].split('#')[0];
    }
  }

  function gameHashFor(meta, mode) {
    if (!meta) return '';
    if (mode && mode !== 'online' && mode !== meta.defaultMode && meta.modes.indexOf(mode) !== -1) {
      return 'play-' + meta.id + '/' + mode;
    }
    return 'play-' + meta.id;
  }

  function pushNavState(stateObj, hash) {
    if (isHandlingPopstate) return;
    try {
      window.history.pushState(stateObj, '', buildCleanUrl(hash));
    } catch (e) {}
  }

  function replaceNavState(stateObj, hash) {
    try {
      window.history.replaceState(stateObj, '', buildCleanUrl(hash));
    } catch (e) {}
  }

  function parseRouteFromLocation() {
    var searchRoom = '', searchGame = '', searchMode = '';
    try {
      var sp = new URLSearchParams(window.location.search);
      searchRoom = DuoArena.cleanCode(sp.get('room') || '');
      searchGame = String(sp.get('game') || '').trim().toLowerCase();
      searchMode = String(sp.get('mode') || '').trim().toLowerCase();
    } catch (e) {}

    var rawHash = '';
    try {
      rawHash = decodeURIComponent(String(window.location.hash || '').replace(/^#\/?/, '').trim());
    } catch (e) {
      rawHash = String(window.location.hash || '').replace(/^#\/?/, '').trim();
    }

    // 1. Room invite via ?room=XXXXXX or #room-XXXXXX(/gameId)
    if (searchRoom.length === 6) {
      var metaFromQ = DuoArena.findGameMeta(searchGame);
      return { type: 'room', code: searchRoom, gameId: metaFromQ ? metaFromQ.id : null };
    }
    var roomHashMatch = rawHash.match(/^room[-/]([A-Za-z0-9]{6})(?:\/([A-Za-z0-9_-]+))?$/i);
    if (roomHashMatch) {
      var rCode = DuoArena.cleanCode(roomHashMatch[1]);
      var rMeta = roomHashMatch[2] ? DuoArena.findGameMeta(roomHashMatch[2]) : null;
      if (rCode.length === 6) return { type: 'room', code: rCode, gameId: rMeta ? rMeta.id : null };
    }

    // 2. Direct game deep link via #play-<id>(/<mode>), #game-<id>(/<mode>), #<id>, or ?game=<id>(&mode=<mode>)
    var gameToken = '', modeToken = '';
    if (rawHash) {
      var playMatch = rawHash.match(/^(?:play|game)[-/]([A-Za-z0-9]+)(?:\/(ai|local|online))?$/i);
      if (playMatch) {
        gameToken = playMatch[1].toLowerCase();
        modeToken = (playMatch[2] || '').toLowerCase();
      } else if (/^cat[-/](all|featured|fav|party|action|strategy|puzzle)$/i.test(rawHash)) {
        return { type: 'cat', cat: rawHash.split(/[-/]/)[1].toLowerCase() };
      } else if (/^modal[-/](online|keys|matchmaking)$/i.test(rawHash)) {
        return { type: 'hub', normalized: true };
      } else {
        var directParts = rawHash.split('/');
        var directMeta = DuoArena.findGameMeta(directParts[0]);
        if (directMeta) {
          gameToken = directMeta.id;
          modeToken = (directParts[1] || '').toLowerCase();
        } else {
          return { type: 'unknown', raw: rawHash };
        }
      }
    } else if (searchGame) {
      gameToken = searchGame;
      modeToken = searchMode;
    }

    if (gameToken) {
      var foundMeta = DuoArena.findGameMeta(gameToken);
      if (!foundMeta) return { type: 'unknown', raw: gameToken };
      var resolvedMode = (modeToken && foundMeta.modes.indexOf(modeToken) !== -1) ? modeToken : foundMeta.defaultMode;
      return { type: 'game', gameId: foundMeta.id, mode: resolvedMode };
    }

    return { type: 'hub', normalized: false };
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        DuoArena.toast('Đã sao chép ' + label + '!');
      }).catch(function () { fallbackCopy(text, label); });
    } else { fallbackCopy(text, label); }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); DuoArena.toast('Đã sao chép ' + label + '!'); }
    catch (e) { DuoArena.toast('Không sao chép tự động được, hãy chép thủ công.', true); }
    ta.remove();
  }

  var _freezeRaf1 = 0, _freezeRaf2 = 0;
  function withInstantPaint(fn) {
    var root = document.documentElement;
    if (_freezeRaf1) cancelAnimationFrame(_freezeRaf1);
    if (_freezeRaf2) cancelAnimationFrame(_freezeRaf2);
    root.classList.add('theme-switching');
    fn();
    void root.offsetHeight; // Force single atomic style/paint flush before restoring transitions
    _freezeRaf1 = requestAnimationFrame(function () {
      _freezeRaf2 = requestAnimationFrame(function () {
        root.classList.remove('theme-switching');
        _freezeRaf1 = 0; _freezeRaf2 = 0;
      });
    });
  }

  function applyHubTheme(themeId, notify) {
    var list = DuoArena.HUB_THEMES || [];
    var found = list.find(function (t) { return t.id === themeId; }) || list[0];
    if (!found) return;

    withInstantPaint(function () {
      document.documentElement.setAttribute('data-theme', found.id);
      var mtc = document.getElementById('meta-theme-color');
      if (mtc && found.bg) mtc.setAttribute('content', found.bg);
    });

    if (DuoArena.Store) DuoArena.Store.setTheme(found.id);
    if (btnThemeIcon) btnThemeIcon.textContent = found.icon;
    if (btnThemeLabel) btnThemeLabel.textContent = found.short || found.name.split(' ')[0];
    if (heroThemeBar) {
      heroThemeBar.querySelectorAll('[data-pick-theme]').forEach(function (b) {
        var isAct = b.dataset.pickTheme === found.id;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    }
    if (notify) {
      var suffix = currentGameId ? ' (áp dụng ở Trang chủ)' : '';
      DuoArena.toast(found.icon + ' Giao diện: ' + found.name + suffix);
    }
  }

  function cycleHubTheme() {
    var list = DuoArena.HUB_THEMES || [];
    var cur = document.documentElement.getAttribute('data-theme') || 'midnight';
    var idx = list.findIndex(function (t) { return t.id === cur; });
    var next = list[(idx + 1) % list.length];
    DuoArena.SFX.click();
    applyHubTheme(next.id, true);
  }

  var lastRecentSig = null;
  function renderRecentStrip() {
    if (!hubRecentEl || !DuoArena.Store) return;
    var rec = DuoArena.Store.getRecent();
    var sig = rec.join(',');
    if (sig === lastRecentSig) return;
    lastRecentSig = sig;
    if (!rec.length) {
      hubRecentEl.classList.add('hidden');
      hubRecentEl.innerHTML = '';
      return;
    }
    hubRecentEl.classList.remove('hidden');
    hubRecentEl.innerHTML =
      '<div class="recent-head"><span>⚡ Vừa chơi gần đây</span></div>' +
      '<div class="recent-chips">' +
        rec.map(function (gid) {
          var g = DuoArena.getGameMeta(gid);
          var w = DuoArena.WORLDS[g.world] || { icon: '🎮' };
          return '<button type="button" class="recent-chip" data-recent-id="' + g.id + '" style="--chip-col:' + g.accent + '">' +
            '<span>' + w.icon + '</span><strong>' + g.title + '</strong>' +
          '</button>';
        }).join('') +
      '</div>';
    hubRecentEl.querySelectorAll('[data-recent-id]').forEach(function (btn) {
      btn.onclick = function () {
        var g = DuoArena.getGameMeta(btn.dataset.recentId);
        DuoArena.SFX.click();
        openMatchmaking(g.id);
      };
    });
  }

  function syncPlayStat() {
    var el = document.getElementById('hero-play-stat');
    if (!el || !DuoArena.Store) return;
    var cnt = DuoArena.Store.getPlayCount();
    if (cnt > 0) {
      el.textContent = '· 🎮 Đã chơi ' + cnt + ' trận';
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  function renderHub() {
    var favs = DuoArena.Store ? DuoArena.Store.getFavs() : [];
    if (favCountEl) favCountEl.textContent = String(favs.length);
    syncPlayStat();
    renderRecentStrip();

    var list = filteredGames();
    var isSearching = !!normalizeVi(searchQuery);
    var shown = isSearching ? list : list.slice(0, visibleCount);
    gamesGrid.innerHTML = '';

    if (shown.length === 0) {
      gamesGrid.innerHTML =
        '<div class="hub-empty">' +
          '<strong>' + (activeCategory === 'fav' ? 'Bạn chưa thả tim trò chơi nào' : 'Không tìm thấy trò chơi phù hợp') + '</strong>' +
          '<span>' + (activeCategory === 'fav' ? 'Bấm biểu tượng ♥ ở góc phải thẻ game để lưu vào danh sách Yêu thích.' : ('Thử từ khóa khác hoặc bấm nút xóa để xem đủ ' + DuoArena.GAMES.length + ' trò chơi.')) + '</span>' +
        '</div>';
      if (hubMoreWrap) { hubMoreWrap.classList.add('hidden'); hubMoreWrap.innerHTML = ''; }
      return;
    }

    shown.forEach(function (g, idx) {
      var card = document.createElement('article');
      card.className = 'game-card world-' + (g.world || 'cyber');
      card.style.setProperty('--card-accent', g.accent);
      card.tabIndex = 0;

      var artHtml = DuoArena.SVG_ART[g.id] ? DuoArena.SVG_ART[g.id]() : '';
      var miniIcon = DuoArena.ICONS[g.id] || '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="4.5" width="13" height="9" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M6.5 7.5v3M5 9h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="11.8" cy="8.3" r="0.9" fill="currentColor"/><circle cx="13.2" cy="9.8" r="0.9" fill="currentColor"/></svg>';
      var worldMeta = DuoArena.WORLDS[g.world] || { icon: '🕹️', label: 'Arcade' };
      var isFav = favs.indexOf(g.id) !== -1;

      var modesHtml = g.modes.map(function (mId) {
        var m = DuoArena.MODES[mId];
        var cls = 'card-mode-btn' + (mId === 'ai' ? ' mode-ai' : (mId === 'online' ? ' mode-online' : ''));
        return '<button type="button" class="' + cls + '" data-launch-mode="' + mId + '">' + m.icon + '<span>' + m.label + '</span></button>';
      }).join('');

      card.innerHTML =
        '<div class="card-art">' + artHtml +
          '<div class="card-badges-top">' +
            '<div class="card-badges-left">' +
              '<span class="card-world-pill">' + worldMeta.icon + ' ' + worldMeta.label + '</span>' +
              (function () {
                if (!DuoArena.Progress) return '';
                var sm = DuoArena.Progress.getSummary(g.id);
                if (sm.stars > 0) return '<span class="card-progress-pill" title="Tổng sao đã đạt">★ ' + sm.stars + '</span>';
                if (sm.cleared > 0) return '<span class="card-progress-pill" title="Số màn đã vượt">' + sm.cleared + ' màn</span>';
                if (sm.wins > 0) return '<span class="card-progress-pill" title="Số trận thắng">🏆 ' + sm.wins + '</span>';
                return '';
              })() +
            '</div>' +
            '<button type="button" class="card-fav-btn' + (isFav ? ' active' : '') + '" data-fav-id="' + g.id + '" title="' + (isFav ? 'Bỏ yêu thích' : 'Thêm vào Yêu thích') + '" aria-label="Yêu thích">' + (isFav ? '♥' : '♡') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-title-row">' +
            '<div class="card-title-left"><span class="card-mini-icon">' + miniIcon + '</span><h3>' + g.title + '</h3></div>' +
            '<span class="card-players-tag' + (g.category === 'party' ? ' party' : '') + '">' + (g.players || '2P') + '</span>' +
          '</div>' +
          '<p class="card-desc">' + g.desc + '</p>' +
          '<div class="card-modes">' + modesHtml + '</div>' +
        '</div>';

      card.addEventListener('pointerenter', function () {
        if (DuoArena.Modules) DuoArena.Modules.prefetch(g.id);
      }, { once: true });
      card.addEventListener('click', function () {
        DuoArena.SFX.click();
        openMatchmaking(g.id);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); DuoArena.SFX.click(); openMatchmaking(g.id); }
      });

      var favBtn = card.querySelector('[data-fav-id]');
      if (favBtn) {
        favBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!DuoArena.Store) return;
          var added = DuoArena.Store.toggleFav(g.id);
          DuoArena.SFX.click();
          DuoArena.toast(added ? ('♥ Đã lưu ' + g.title + ' vào Yêu thích!') : ('Đã bỏ ' + g.title + ' khỏi Yêu thích.'));
          renderHub();
        });
      }

      card.querySelectorAll('[data-launch-mode]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          DuoArena.SFX.click();
          launchGame(g.id, btn.dataset.launchMode);
        });
      });

      gamesGrid.appendChild(card);
    });

    if (hubMoreWrap) {
      var remaining = list.length - shown.length;
      if (isSearching || list.length <= INITIAL_VISIBLE) {
        hubMoreWrap.classList.add('hidden');
        hubMoreWrap.innerHTML = '';
      } else {
        hubMoreWrap.classList.remove('hidden');
        hubMoreWrap.innerHTML =
          '<div class="hub-more-actions">' +
            (remaining > 0
              ? '<button type="button" class="btn-load-more" id="btn-hub-more">' +
                  '<span>Xem thêm</span>' +
                  '<svg viewBox="0 0 18 18" fill="none"><path d="M4.5 7l4.5 4.5L13.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                '</button>'
              : '') +
            (shown.length > INITIAL_VISIBLE
              ? '<button type="button" class="btn-collapse-more" id="btn-hub-collapse">Thu gọn ▲</button>'
              : '') +
          '</div>';

        var moreBtn = hubMoreWrap.querySelector('#btn-hub-more');
        if (moreBtn) {
          moreBtn.onclick = function () {
            DuoArena.SFX.click();
            visibleCount += STEP_VISIBLE;
            renderHub();
          };
        }
        var colBtn = hubMoreWrap.querySelector('#btn-hub-collapse');
        if (colBtn) {
          colBtn.onclick = function () {
            DuoArena.SFX.click();
            visibleCount = INITIAL_VISIBLE;
            renderHub();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
        }
      }
    }
  }

  function clearReadyGate() {
    if (activeReadyGate) {
      if (typeof activeReadyGate.cleanup === 'function') activeReadyGate.cleanup();
      activeReadyGate = null;
    }
  }

  var fpsRaf = 0, fpsFrames = 0, fpsLast = 0;
  function stopFpsMeter() {
    if (fpsRaf) { cancelAnimationFrame(fpsRaf); fpsRaf = 0; }
    var el = document.getElementById('fps-badge');
    if (el) el.classList.add('hidden');
  }
  function startFpsMeter() {
    stopFpsMeter();
    var el = document.getElementById('fps-badge');
    if (!el) return;
    el.classList.remove('hidden');
    fpsFrames = 0; fpsLast = performance.now();
    function tickFps(now) {
      if (!currentGameId) { stopFpsMeter(); return; }
      fpsFrames++;
      var diff = now - fpsLast;
      if (diff >= 600) {
        var fps = Math.min(240, Math.round((fpsFrames * 1000) / diff));
        el.textContent = fps + ' FPS';
        el.className = 'fps-badge ' + (fps >= 50 ? 'fps-ok' : (fps >= 30 ? 'fps-mid' : 'fps-low'));
        fpsFrames = 0; fpsLast = now;
      }
      fpsRaf = requestAnimationFrame(tickFps);
    }
    fpsRaf = requestAnimationFrame(tickFps);
  }

  function destroyCurrentGame(keepNet) {
    stopFpsMeter();
    if (DuoArena.BGM) DuoArena.BGM.stop();
    if (DuoArena.Pause) DuoArena.Pause.reset();
    if (pauseModal) pauseModal.classList.add('hidden');
    mountToken++;
    clearReadyGate();
    startedOnlineGameId = null;
    if (DuoArena.TurnRandomizer && typeof DuoArena.TurnRandomizer.cancel === 'function') {
      DuoArena.TurnRandomizer.cancel();
    }
    if (currentInstance && typeof currentInstance.destroy === 'function') {
      try { currentInstance.destroy(); } catch (e) {}
    }
    currentInstance = null;
    stageContainer.innerHTML = '';
    if (!keepNet) {
      DuoArena.Net.onMessage(null); DuoArena.Net.onClose(null); DuoArena.Net.onStatus(null); DuoArena.Net.disconnect(true);
    }
  }

  function showHub(fromPop) {
    if (DuoArena.Comms) DuoArena.Comms.closeSession();
    destroyCurrentGame(false);
    currentGameId = null; currentMode = null;
    withInstantPaint(function () {
      document.body.classList.remove('in-game');
      document.body.removeAttribute('data-world');
      document.body.removeAttribute('data-game');
    });
    if (ingameWorldBadge) ingameWorldBadge.classList.add('hidden');
    stageView.classList.add('hidden');
    hubView.classList.remove('hidden');
    quickJoinBox.classList.remove('hidden');
    ingameBar.classList.add('hidden');
    if (btnIngameShare) btnIngameShare.classList.add('hidden');
    if (btnIngamePause) btnIngamePause.classList.add('hidden');
    btnIngameRestart.classList.add('hidden');
    var nh = document.getElementById('btn-net-hud'); if (nh) nh.classList.add('hidden');
    document.title = BASE_TITLE;
    renderHub();
    if (!fromPop) {
      replaceNavState({ duoView: 'hub' }, '');
    }
  }

  function navigateToHub() {
    var st = window.history.state;
    if (st && (st.duoView === 'game' || st.duoView === 'modal')) {
      window.history.back();
      return;
    }
    showHub(false);
  }

  function renderIngameModeSwitch(meta, activeMode) {
    ingameModeSwitch.innerHTML = meta.modes.map(function (mId) {
      var m = DuoArena.MODES[mId];
      return '<button type="button" class="mode-switch-btn' + (mId === activeMode ? ' active' : '') + '" data-sw="' + mId + '">' + m.icon + '<span>' + m.label + '</span></button>';
    }).join('');
    ingameModeSwitch.querySelectorAll('[data-sw]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur();
        var targetMode = btn.dataset.sw;
        if (targetMode === currentMode && targetMode !== 'online') return;
        DuoArena.SFX.click();
        launchGame(meta.id, targetMode);
      };
    });
  }

  function startMountedGame(gameId, mode, netMeta, navOpts) {
    var meta = DuoArena.getGameMeta(gameId);
    var wasInGame = !!currentGameId;
    destroyCurrentGame(mode === 'online');

    currentGameId = meta.id; currentMode = mode;
    var nav = navOpts || {};
    var targetHash = gameHashFor(meta, mode);
    var nextState = { duoView: 'game', gameId: meta.id, mode: mode };
    if (!nav.fromPop) {
      if (nav.replaceHistory || wasInGame) replaceNavState(nextState, targetHash);
      else pushNavState(nextState, targetHash);
    }
    document.title = meta.title + ' — CHƠI ĐÊ';
    withInstantPaint(function () {
      document.body.classList.add('in-game');
      document.body.setAttribute('data-world', meta.world || 'cyber');
      document.body.setAttribute('data-game', meta.id);
    });
    if (DuoArena.Store) DuoArena.Store.pushRecent(meta.id);
    if (ingameWorldBadge) {
      var wm = DuoArena.WORLDS[meta.world] || { icon: '🕹️', label: 'Arcade' };
      ingameWorldBadge.textContent = wm.icon + ' ' + wm.label;
      ingameWorldBadge.classList.remove('hidden');
    }
    hubView.classList.add('hidden');
    stageView.classList.remove('hidden');
    quickJoinBox.classList.add('hidden');
    ingameBar.classList.remove('hidden');
    if (btnIngameShare) btnIngameShare.classList.remove('hidden');
    btnIngameRestart.classList.remove('hidden');

    ingameDot.style.background = meta.accent;
    ingameDot.style.color = meta.accent;
    ingameTitle.textContent = meta.title;
    renderIngameModeSwitch(meta, mode);

    var opts = { mode: mode, netRole: netMeta ? netMeta.role : null, roomCode: netMeta ? netMeta.code : null };
    var netHudBtn = document.getElementById('btn-net-hud');
    var netHudLbl = document.getElementById('net-hud-label');
    function refreshNetHud(tr, ping) {
      if (!netHudBtn || !netHudLbl) return;
      if (currentMode !== 'online' || !DuoArena.Net.connected) {
        netHudBtn.classList.add('hidden');
        return;
      }
      netHudBtn.classList.remove('hidden');
      var isP2P = tr === 'p2p';
      netHudBtn.classList.toggle('is-p2p', isP2P);
      netHudBtn.classList.toggle('is-relay', !isP2P);
      var ms = ping > 0 ? (' ' + ping + 'ms') : '';
      netHudLbl.textContent = (isP2P ? '⚡ P2P' : '☁️ Relay') + ms;
    }
    if (mode === 'online') {
      if (DuoArena.Comms) DuoArena.Comms.openSession(netMeta ? netMeta.code : DuoArena.Net.code, netMeta ? netMeta.role : DuoArena.Net.role);
      DuoArena.Net.onTransport(refreshNetHud);
      refreshNetHud(DuoArena.Net.transport, DuoArena.Net.pingMs);
      DuoArena.Net.onStatus(function (state, msg) {
        if (state === 'reconnecting') DuoArena.toast('📶 ' + (msg || 'Đang tự kết nối lại...'), true);
        else if (state === 'connected') DuoArena.toast('✅ ' + (msg || 'Đã khôi phục kết nối!'));
      });
      DuoArena.Net.onClose(function () {
        if (activeReadyGate && typeof activeReadyGate.onPeerLeft === 'function') activeReadyGate.onPeerLeft();
        DuoArena.toast('Người chơi kia đã rời phòng hoặc mất kết nối.', true);
        if (DuoArena.Comms) DuoArena.Comms.closeSession();
      });
    } else {
      if (DuoArena.Comms) DuoArena.Comms.closeSession();
    }

    var fnName = FACTORY_NAMES[meta.id];
    var myToken = mountToken;

    function mountNow() {
      if (myToken !== mountToken) return;
      if (btnIngamePause) btnIngamePause.classList.remove('hidden');
      btnIngameRestart.classList.remove('hidden');
      if (mode === 'online') startedOnlineGameId = meta.id;
      var fn = fnName && DuoArena[fnName];
      if (typeof fn === 'function') {
        stageContainer.innerHTML = '';
        if (DuoArena.Pause) DuoArena.Pause.setActive(true, mode, meta.id);
        if (DuoArena.BGM) DuoArena.BGM.play(meta.id);
        currentInstance = fn(stageContainer, opts);
        if (DuoArena.Store) DuoArena.Store.incPlayCount();
        startFpsMeter();
      }
    }

    function proceedToMount() {
      if (myToken !== mountToken) return;
      if (typeof DuoArena[fnName] === 'function' || !DuoArena.Modules) {
        mountNow();
      } else {
        stageContainer.innerHTML =
          '<div class="stage-loading">' +
            '<div class="stage-loading-spinner" aria-hidden="true"></div>' +
            '<strong>Đang mở ' + meta.title + '...</strong>' +
            '<span>Tải gọn mô-đun trò chơi trong chớp mắt</span>' +
          '</div>';
        DuoArena.Modules.load(meta.id).then(mountNow).catch(function () {
          if (myToken !== mountToken) return;
          stageContainer.innerHTML =
            '<div class="stage-loading">' +
              '<strong>Không tải được ' + meta.title + '</strong>' +
              '<span>Kiểm tra kết nối mạng rồi bấm Thử lại.</span>' +
              '<button type="button" class="btn-primary" id="btn-retry-module">Thử lại</button>' +
            '</div>';
          var rb = stageContainer.querySelector('#btn-retry-module');
          if (rb) rb.onclick = function () { startMountedGame(meta.id, mode, netMeta, { replaceHistory: true }); };
        });
      }
    }

    if (mode === 'online') {
      if (btnIngamePause) btnIngamePause.classList.add('hidden');
      btnIngameRestart.classList.add('hidden');
      if (DuoArena.Modules) DuoArena.Modules.prefetch(meta.id);
      var isHostRole = opts.netRole === 'host';
      var roomStr = opts.roomCode || DuoArena.Net.code || '------';
      var worldInfo = DuoArena.WORLDS[meta.world] || { icon: '🎮' };
      var myReady = false;
      var peerReady = false;
      var launched = false;
      var syncInterval = null;
      var launchTimeout = null;

      stageContainer.innerHTML =
        '<div class="ready-gate">' +
          '<div class="ready-gate-card">' +
            '<div class="ready-gate-ico" aria-hidden="true">' + worldInfo.icon + '</div>' +
            '<span class="ready-gate-room">PHÒNG ' + roomStr + '</span>' +
            '<h3>' + meta.title + '</h3>' +
            '<p class="ready-gate-sub" id="rg-sub">Cả 2 người chơi phải bấm <strong>Bắt đầu</strong> thì ván đấu mới chạy.</p>' +
            '<div class="ready-gate-players">' +
              '<div class="ready-player" id="rg-p-host">' +
                '<span class="ready-player-role">🔥 Chủ phòng' + (isHostRole ? ' (Bạn)' : '') + '</span>' +
                '<strong class="ready-player-st" id="rg-st-host">⏳ Chưa sẵn sàng</strong>' +
              '</div>' +
              '<div class="ready-player" id="rg-p-guest">' +
                '<span class="ready-player-role">❄️ Khách' + (!isHostRole ? ' (Bạn)' : '') + '</span>' +
                '<strong class="ready-player-st" id="rg-st-guest">⏳ Chưa sẵn sàng</strong>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn-primary ready-gate-btn" id="rg-btn-start">▶ Bắt đầu</button>' +
          '</div>' +
        '</div>';

      var pHostBox = stageContainer.querySelector('#rg-p-host');
      var pGuestBox = stageContainer.querySelector('#rg-p-guest');
      var stHostEl = stageContainer.querySelector('#rg-st-host');
      var stGuestEl = stageContainer.querySelector('#rg-st-guest');
      var subEl = stageContainer.querySelector('#rg-sub');
      var startBtn = stageContainer.querySelector('#rg-btn-start');

      function updateGateUI() {
        var hostOk = isHostRole ? myReady : peerReady;
        var guestOk = isHostRole ? peerReady : myReady;
        if (pHostBox) pHostBox.classList.toggle('is-ready', hostOk);
        if (pGuestBox) pGuestBox.classList.toggle('is-ready', guestOk);
        if (stHostEl) stHostEl.textContent = hostOk ? '✅ Đã bấm Bắt đầu' : '⏳ Chưa sẵn sàng';
        if (stGuestEl) stGuestEl.textContent = guestOk ? '✅ Đã bấm Bắt đầu' : '⏳ Chưa sẵn sàng';
        if (startBtn) {
          if (launched) {
            startBtn.disabled = true;
            startBtn.textContent = '🚀 Đang vào trận...';
          } else if (myReady) {
            startBtn.disabled = true;
            startBtn.textContent = '✅ Đã sẵn sàng — Đang chờ đối thủ...';
          }
        }
      }

      function stopGateTimers() {
        if (syncInterval) { clearInterval(syncInterval); syncInterval = null; }
        if (launchTimeout) { clearTimeout(launchTimeout); launchTimeout = null; }
      }

      function triggerLaunch(sendGo) {
        if (launched || myToken !== mountToken) return;
        launched = true;
        myReady = true;
        peerReady = true;
        stopGateTimers();
        updateGateUI();
        if (sendGo) {
          DuoArena.Net.send({ type: '__sys_ready_go', gid: meta.id });
        }
        DuoArena.SFX.gem();
        launchTimeout = setTimeout(function () {
          if (myToken !== mountToken) return;
          activeReadyGate = null;
          proceedToMount();
        }, sendGo ? 100 : 0);
      }

      activeReadyGate = {
        gid: meta.id,
        get myReady() { return myReady; },
        onSyncReq: function () {
          if (myReady && !launched) {
            DuoArena.Net.send({ type: '__sys_ready', gid: meta.id, r: 1 });
          }
        },
        onPeerReady: function () {
          if (launched) return;
          if (!peerReady) {
            peerReady = true;
            DuoArena.SFX.chat();
            updateGateUI();
          }
          if (myReady && peerReady) {
            triggerLaunch(true);
          }
        },
        onGo: function () {
          triggerLaunch(false);
        },
        onPeerLeft: function () {
          stopGateTimers();
          if (startBtn) { startBtn.disabled = true; startBtn.textContent = 'Đối thủ đã rời phòng'; }
          if (subEl) subEl.textContent = 'Kết nối đã bị ngắt. Bạn có thể quay về Trang chủ hoặc tạo phòng mới.';
        },
        cleanup: stopGateTimers
      };

      if (startBtn) {
        startBtn.onclick = function () {
          startBtn.blur();
          if (myReady || launched) return;
          myReady = true;
          DuoArena.SFX.click();
          DuoArena.Net.send({ type: '__sys_ready', gid: meta.id, r: 1 });
          updateGateUI();
          if (myReady && peerReady) {
            triggerLaunch(true);
          }
        };
      }

      DuoArena.Net.send({ type: '__sys_ready_sync', gid: meta.id });
      syncInterval = setInterval(function () {
        if (launched || myToken !== mountToken) { stopGateTimers(); return; }
        if (myReady) DuoArena.Net.send({ type: '__sys_ready', gid: meta.id, r: 1 });
        else if (!peerReady) DuoArena.Net.send({ type: '__sys_ready_sync', gid: meta.id });
      }, 900);
      return;
    }

    proceedToMount();
  }

  function launchGame(gameId, mode) {
    var meta = DuoArena.getGameMeta(gameId);
    var resolved = mode || meta.defaultMode;
    if (meta.modes.indexOf(resolved) === -1) resolved = meta.defaultMode;
    if (resolved === 'online') { openOnlineModal(meta.id, ''); return; }
    startMountedGame(meta.id, resolved, null);
  }

  /* ONLINE MODAL */
  function resetOnlineModalUI() {
    hostIdleView.classList.remove('hidden'); hostActiveView.classList.add('hidden');
    hostRoomCodeEl.textContent = '------'; guestStatusEl.classList.add('hidden');
    onlineErrorEl.classList.add('hidden'); onlineErrorEl.textContent = '';
    btnCreateRoom.disabled = false; btnJoinRoom.disabled = false;
  }

  function showOnlineError(msg) {
    onlineErrorEl.textContent = msg; onlineErrorEl.classList.remove('hidden');
    guestStatusEl.classList.add('hidden');
    btnCreateRoom.disabled = false; btnJoinRoom.disabled = false;
  }

  function openOnlineModal(gameId, prefillCode) {
    pendingOnlineGameId = gameId || 'firewater';
    var alreadyOpen = !onlineModal.classList.contains('hidden');
    if (gameId) {
      if (DuoArena.Modules) DuoArena.Modules.prefetch(pendingOnlineGameId);
      var meta = DuoArena.getGameMeta(pendingOnlineGameId);
      onlineGameTag.textContent = '2 MÁY (ONLINE) · ' + meta.title.toUpperCase();
      onlineModalTitle.textContent = 'Kết nối phòng ' + meta.title;
    } else {
      onlineGameTag.textContent = '2 MÁY (ONLINE) · VÀO PHÒNG BẰNG MÃ';
      onlineModalTitle.textContent = 'Kết nối phòng chơi';
    }
    resetOnlineModalUI();
    guestRoomInput.value = DuoArena.cleanCode(prefillCode || '');
    onlineModal.classList.remove('hidden');
    if (!alreadyOpen) {
      pushNavState({ duoView: 'modal', modal: 'online' }, 'modal-online');
    }
    if (prefillCode && prefillCode.length === 6) triggerGuestJoin();
  }

  var HOST_ROOM_KEY = 'choide_pending_host_room';
  function savePendingHostRoom(code, gameId) {
    try {
      sessionStorage.setItem(HOST_ROOM_KEY, JSON.stringify({ code: code, gameId: gameId, ts: Date.now() }));
    } catch (e) {}
  }
  function clearPendingHostRoom() {
    try { sessionStorage.removeItem(HOST_ROOM_KEY); } catch (e) {}
  }
  function readPendingHostRoom() {
    try {
      var raw = sessionStorage.getItem(HOST_ROOM_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.code || !data.ts) return null;
      if (Date.now() - data.ts > 600000) { clearPendingHostRoom(); return null; } // 10 min TTL
      return data;
    } catch (e) { return null; }
  }

  function closeOnlineModal(cancelPending, fromPop) {
    if (cancelPending) clearPendingHostRoom();
    if (!fromPop && window.history.state && window.history.state.duoView === 'modal' && window.history.state.modal === 'online') {
      if (cancelPending && !DuoArena.Net.connected) DuoArena.Net.disconnect(true);
      onlineModal.classList.add('hidden');
      window.history.back();
      return;
    }
    onlineModal.classList.add('hidden');
    if (cancelPending && !DuoArena.Net.connected) {
      DuoArena.Net.disconnect(true);
    }
  }

  function renderKeysGameGuide() {
    if (!keysGameSection) return;
    if (!currentGameId) {
      keysGameSection.classList.add('hidden');
      keysGameSection.innerHTML = '';
      if (keysModalEyebrow) keysModalEyebrow.textContent = 'HƯỚNG DẪN NHANH';
      if (keysModalTitle) keysModalTitle.textContent = 'Điều khiển gọn nhẹ';
      return;
    }
    var meta = DuoArena.getGameMeta(currentGameId);
    var guide = DuoArena.GAME_GUIDES && DuoArena.GAME_GUIDES[currentGameId];
    if (keysModalEyebrow) keysModalEyebrow.textContent = 'HƯỚNG DẪN TRÒ CHƠI HIỆN TẠI';
    if (keysModalTitle) keysModalTitle.textContent = meta.title;
    if (guide) {
      keysGameSection.innerHTML =
        '<h3>📖 Luật chơi &amp; Điều khiển — ' + meta.title + '</h3>' +
        '<div class="game-guide-row"><strong>🎯 Mục tiêu:</strong> ' + guide.goal + '</div>' +
        '<div class="game-guide-row"><strong>🏆 Thắng / Thua:</strong> ' + guide.winRule + '</div>' +
        '<div class="game-guide-row"><strong>⌨️ Người chơi 1:</strong> ' + guide.p1 + '</div>' +
        (guide.p2 ? '<div class="game-guide-row"><strong>👥 Người chơi 2:</strong> ' + guide.p2 + '</div>' : '') +
        '<div class="game-guide-row"><strong>📱 Cảm ứng:</strong> ' + guide.touch + '</div>' +
        '<div class="game-guide-row"><strong>💡 Mẹo:</strong> ' + guide.tip + '</div>';
    } else {
      keysGameSection.innerHTML =
        '<h3>📖 ' + meta.title + '</h3>' +
        '<div class="game-guide-row">' + meta.desc + '</div>';
    }
    keysGameSection.classList.remove('hidden');
  }

  function openKeysModal() {
    renderKeysGameGuide();
    if (!keysModal.classList.contains('hidden')) return;
    keysModal.classList.remove('hidden');
    pushNavState({ duoView: 'modal', modal: 'keys' }, 'modal-keys');
  }

  function closeKeysModal(fromPop) {
    if (keysModal.classList.contains('hidden')) return;
    keysModal.classList.add('hidden');
    if (!fromPop && window.history.state && window.history.state.duoView === 'modal' && window.history.state.modal === 'keys') {
      window.history.back();
    }
  }

  function openPauseModal(silent) {
    if (!currentGameId || !currentInstance || !pauseModal) return;
    var meta = DuoArena.getGameMeta(currentGameId);
    var freezes = !!(DuoArena.Pause && DuoArena.Pause.canFreeze());
    if (pauseEyebrow) pauseEyebrow.textContent = (freezes ? 'TẠM DỪNG TRÒ CHƠI' : (currentMode === 'online' ? 'MENU TRẬN ONLINE' : 'MENU NHANH')) + ' · ' + meta.title.toUpperCase();
    if (pauseTitle) pauseTitle.textContent = freezes ? 'Đang tạm dừng' : 'Menu nhanh';
    if (pauseOnlineNote) {
      if (currentMode === 'online') {
        pauseOnlineNote.textContent = 'Đang ở chế độ Online — trận đấu vẫn chạy trực tiếp để tránh lệch đồng bộ với đối thủ.';
        pauseOnlineNote.classList.remove('hidden');
      } else if (!freezes) {
        pauseOnlineNote.textContent = 'Trò chơi này mở Menu nhanh (không đóng băng đồng hồ nền nếu có); dùng cho Chơi lại, Cài đặt hoặc về Trang chủ.';
        pauseOnlineNote.classList.remove('hidden');
      } else {
        pauseOnlineNote.classList.add('hidden');
      }
    }
    if (DuoArena.Pause) DuoArena.Pause.setPaused(true);
    pauseModal.classList.remove('hidden');
    if (!silent) DuoArena.SFX.click();
  }

  function closePauseModal(silent) {
    if (!pauseModal || pauseModal.classList.contains('hidden')) return;
    pauseModal.classList.add('hidden');
    if (DuoArena.Pause) DuoArena.Pause.setPaused(false);
    if (!silent) DuoArena.SFX.click();
  }

  function syncSettingsModalUI() {
    if (!settingsModal || !DuoArena.Settings) return;
    var st = DuoArena.Settings.get();
    var sfxIn = document.getElementById('set-sfx-vol');
    var sfxVal = document.getElementById('set-sfx-val');
    var bgmIn = document.getElementById('set-bgm-vol');
    var bgmVal = document.getElementById('set-bgm-val');
    var bgmBtn = document.getElementById('btn-toggle-bgm');
    var shakeCb = document.getElementById('set-reduce-shake');
    var lowFxCb = document.getElementById('set-low-fx');
    var autoPauseCb = document.getElementById('set-auto-pause');
    if (sfxIn) sfxIn.value = String(Math.round(st.sfxVol * 100));
    if (sfxVal) sfxVal.textContent = Math.round(st.sfxVol * 100) + '%';
    if (bgmIn) bgmIn.value = String(Math.round(st.bgmVol * 100));
    if (bgmVal) bgmVal.textContent = Math.round(st.bgmVol * 100) + '%';
    if (bgmBtn) {
      bgmBtn.classList.toggle('active', !!st.bgmEnabled);
      bgmBtn.textContent = st.bgmEnabled ? 'Đang bật' : 'Đã tắt';
    }
    if (shakeCb) shakeCb.checked = !!st.reduceShake;
    if (lowFxCb && DuoArena.Perf) lowFxCb.checked = !!DuoArena.Perf.lowFx;
    if (autoPauseCb) autoPauseCb.checked = !!st.autoPauseOnBlur;
  }

  function openSettingsModal() {
    if (!settingsModal) return;
    syncSettingsModalUI();
    settingsModal.classList.remove('hidden');
  }

  function closeSettingsModal() {
    if (!settingsModal) return;
    settingsModal.classList.add('hidden');
  }

  /* RANDOM MATCHMAKING MODAL (Specific Game + Random Game Cross-Match, 30s AI Prompt) */
  function stopMmTimer() {
    if (mmTickInterval) { clearInterval(mmTickInterval); mmTickInterval = null; }
  }

  function formatMmClock(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function openMatchmaking(gameId) {
    var meta = gameId ? DuoArena.findGameMeta(gameId) : null;
    mmTargetGameId = meta ? meta.id : null;
    var alreadyOpen = !mmModal.classList.contains('hidden');

    stopMmTimer();
    DuoArena.Net.cancelMatchmaking();
    mmElapsedSec = 0;
    mmPromptShown = false;

    if (meta) {
      if (DuoArena.Modules) DuoArena.Modules.prefetch(meta.id);
      var wm = DuoArena.WORLDS[meta.world] || { icon: '🎮' };
      mmEyebrow.textContent = 'GHÉP TRẬN NGẪU NHIÊN · ' + meta.title.toUpperCase();
      mmModalTitle.textContent = 'Tìm đối thủ: ' + meta.title;
      mmRadarIco.textContent = wm.icon;
      mmSubEl.textContent = 'Ghép ngay với người chọn ' + meta.title + ' hoặc người đang bấm Chơi Ngẫu Nhiên.';
      if (meta.hasAI) {
        btnMmPlayAi.textContent = '🤖 Chơi với AI ngay';
        btnMmAiLater.textContent = '🤖 Chuyển sang chơi với AI';
        mmPromptDesc.textContent = 'Bạn có muốn đấu với AI luôn không, hay vẫn tiếp tục chờ ghép người thật?';
      } else {
        btnMmPlayAi.textContent = '👥 Chơi 1 máy ngay';
        btnMmAiLater.textContent = '👥 Chuyển sang chơi 1 máy';
        mmPromptDesc.textContent = meta.title + ' là game phối hợp 2 người — bạn muốn chơi 1 máy ngay hay tiếp tục chờ ghép trận?';
      }
    } else {
      mmEyebrow.textContent = 'GHÉP TRẬN NGẪU NHIÊN · MỌI TRÒ CHƠI';
      mmModalTitle.textContent = 'Chơi Ngẫu Nhiên';
      mmRadarIco.textContent = '🎲';
      mmSubEl.textContent = 'Sẽ ghép cùng người đang chờ bất kỳ trò nào, hoặc bốc ngẫu nhiên 1 trong 54 game!';
      btnMmPlayAi.textContent = '🤖 Bốc game & chơi với AI';
      btnMmAiLater.textContent = '🤖 Bốc game & chơi với AI';
      mmPromptDesc.textContent = 'Bạn có muốn bốc ngẫu nhiên 1 game để đấu với AI ngay không, hay tiếp tục chờ ghép người thật?';
    }

    mmTimerEl.textContent = '00:00';
    mmStatusEl.textContent = 'Đang tìm đối thủ trực tuyến...';
    mmAiPrompt.classList.add('hidden');
    mmErrorEl.classList.add('hidden');
    mmErrorEl.textContent = '';
    btnMmAiLater.classList.add('hidden');

    mmModal.classList.remove('hidden');
    if (!alreadyOpen) {
      pushNavState({ duoView: 'modal', modal: 'matchmaking' }, 'modal-matchmaking');
    }

    mmTickInterval = setInterval(function () {
      mmElapsedSec++;
      mmTimerEl.textContent = formatMmClock(mmElapsedSec);
      if (mmElapsedSec === 30 && !mmPromptShown) {
        mmPromptShown = true;
        mmPromptTitle.textContent = 'Đã chờ 30 giây — Chưa thấy đối thủ';
        mmAiPrompt.classList.remove('hidden');
        DuoArena.SFX.chat();
      }
    }, 1000);

    DuoArena.Net.findMatch(mmTargetGameId, {
      onStatus: function (st) {
        mmStatusEl.textContent = st;
      },
      onMatched: function (info) {
        stopMmTimer();
        closeMatchmaking(false, true);
        var matchedMeta = DuoArena.getGameMeta(info.gameId);
        DuoArena.SFX.win();
        DuoArena.toast('🎉 Đã ghép trận thành công! Vào chơi ' + matchedMeta.title + ' ngay!');
        startMountedGame(info.gameId, 'online', info, { replaceHistory: true });
      },
      onError: function (msg) {
        mmErrorEl.textContent = msg;
        mmErrorEl.classList.remove('hidden');
        mmPromptShown = true;
        mmPromptTitle.textContent = 'Chưa thể kết nối máy chủ ghép trận';
        mmAiPrompt.classList.remove('hidden');
      }
    });
  }

  function closeMatchmaking(cancelPending, fromPop) {
    stopMmTimer();
    if (cancelPending) {
      DuoArena.Net.cancelMatchmaking();
    }
    if (!fromPop && window.history.state && window.history.state.duoView === 'modal' && window.history.state.modal === 'matchmaking') {
      mmModal.classList.add('hidden');
      window.history.back();
      return;
    }
    mmModal.classList.add('hidden');
  }

  function launchAiFromMatchmaking() {
    var targetMeta;
    if (mmTargetGameId) {
      targetMeta = DuoArena.getGameMeta(mmTargetGameId);
    } else {
      var aiPool = DuoArena.GAMES.filter(function (g) { return g.hasAI; });
      targetMeta = aiPool[Math.floor(Math.random() * aiPool.length)] || DuoArena.GAMES[1];
    }
    var targetMode = targetMeta.hasAI ? 'ai' : targetMeta.defaultMode;
    DuoArena.SFX.gem();
    closeMatchmaking(true, true);
    DuoArena.toast((targetMeta.hasAI ? '🤖 Vào đấu máy: ' : '👥 Vào chơi: ') + targetMeta.title + '!');
    startMountedGame(targetMeta.id, targetMode, null, { replaceHistory: true });
  }

  if (btnCloseMm) btnCloseMm.onclick = function () { closeMatchmaking(true, false); };
  if (btnMmCancel) btnMmCancel.onclick = function () { closeMatchmaking(true, false); };
  if (btnMmPlayAi) btnMmPlayAi.onclick = function () { btnMmPlayAi.blur(); launchAiFromMatchmaking(); };
  if (btnMmAiLater) btnMmAiLater.onclick = function () { btnMmAiLater.blur(); launchAiFromMatchmaking(); };
  if (btnMmKeepWait) {
    btnMmKeepWait.onclick = function () {
      btnMmKeepWait.blur();
      DuoArena.SFX.click();
      mmAiPrompt.classList.add('hidden');
      btnMmAiLater.classList.remove('hidden');
      mmStatusEl.textContent = 'Vẫn đang tiếp tục tìm đối thủ trực tuyến...';
    };
  }
  if (mmModal) {
    mmModal.addEventListener('click', function (e) {
      if (e.target === mmModal) closeMatchmaking(true, false);
    });
  }

  function buildCurrentRoomLink() {
    var c = hostRoomCodeEl.textContent.trim();
    if (c.length !== 6) return '';
    return buildShareBaseUrl() + '?room=' + c + (pendingOnlineGameId ? ('&game=' + encodeURIComponent(pendingOnlineGameId)) : '');
  }

  function triggerHostCreate(preferredCode) {
    onlineErrorEl.classList.add('hidden');
    btnCreateRoom.disabled = true;
    hostIdleView.classList.add('hidden'); hostActiveView.classList.remove('hidden');
    hostRoomCodeEl.textContent = preferredCode || '...';
    hostStatusEl.className = 'online-status-line';
    hostStatusEl.innerHTML = '<span class="spinner"></span><span>' +
      (preferredCode ? ('Đang khôi phục phòng <strong>' + preferredCode + '</strong>...') : 'Đang tạo mã phòng trên máy chủ đám mây...') +
      '</span>';

    DuoArena.Net.createRoom(pendingOnlineGameId, {
      onReady: function (code, wasRestored) {
        hostRoomCodeEl.textContent = code;
        savePendingHostRoom(code, pendingOnlineGameId);
        hostStatusEl.className = 'online-status-line';
        hostStatusEl.innerHTML = '<span class="spinner"></span><span>Đang chờ người chơi thứ 2 nhập mã <strong>' + code + '</strong>...</span>';
        if (wasRestored) DuoArena.toast('✅ Đã giữ nguyên phòng ' + code + '!');
      },
      onStatus: function (htmlMsg, level) {
        hostStatusEl.className = 'online-status-line' + (level === 'recovering' ? ' recovering' : '');
        hostStatusEl.innerHTML = '<span class="spinner"></span><span>' + htmlMsg + '</span>';
      },
      onConnected: function (info) {
        clearPendingHostRoom();
        closeOnlineModal(false, true); DuoArena.SFX.win(); DuoArena.toast('Đã kết nối thành công! Vào trận ngay.');
        startMountedGame(info.gameId, 'online', info, { replaceHistory: true });
      },
      onError: function (msg) {
        clearPendingHostRoom();
        hostIdleView.classList.remove('hidden'); hostActiveView.classList.add('hidden');
        showOnlineError(msg);
      }
    }, preferredCode || null);
  }

  function triggerGuestJoin() {
    var code = DuoArena.cleanCode(guestRoomInput.value);
    guestRoomInput.value = code;
    if (code.length !== 6) {
      showOnlineError('Vui lòng nhập đủ 6 ký tự mã phòng (ví dụ: K7P4M2).');
      guestRoomInput.focus(); return;
    }
    onlineErrorEl.classList.add('hidden');
    btnJoinRoom.disabled = true;
    guestStatusEl.classList.remove('hidden');
    guestStatusText.textContent = 'Đang tìm phòng ' + code + '...';

    DuoArena.Net.joinRoom(code, pendingOnlineGameId, {
      onStatus: function (st) { guestStatusText.textContent = st; },
      onConnected: function (info) {
        closeOnlineModal(false, true); DuoArena.SFX.win(); DuoArena.toast('Đã vào phòng ' + info.code + '!');
        startMountedGame(info.gameId, 'online', info, { replaceHistory: true });
      },
      onError: function (msg) { showOnlineError(msg); }
    });
  }

  btnCreateRoom.onclick = function () { triggerHostCreate(null); };
  btnJoinRoom.onclick = triggerGuestJoin;
  btnCloseOnline.onclick = function () { closeOnlineModal(true); };

  function bindRoomCodeInput(el) {
    var lastClean = '';
    function sanitize(force) {
      if (!force && el.__composing) return;
      var cleaned = DuoArena.cleanCode(el.value, lastClean);
      if (el.value !== cleaned) el.value = cleaned;
      lastClean = cleaned;
    }
    el.addEventListener('compositionstart', function () { el.__composing = true; });
    el.addEventListener('compositionend', function () { el.__composing = false; sanitize(true); });
    el.addEventListener('input', function () { sanitize(false); });
    el.addEventListener('paste', function () { setTimeout(function () { sanitize(true); }, 0); });
  }
  bindRoomCodeInput(guestRoomInput);
  bindRoomCodeInput(quickRoomInput);

  guestRoomInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); triggerGuestJoin(); } });
  btnCopyCode.onclick = function () { var c = hostRoomCodeEl.textContent.trim(); if (c.length === 6) copyText(c, 'mã phòng ' + c); };
  btnCopyLink.onclick = function () {
    var link = buildCurrentRoomLink();
    if (!link) return;
    copyText(link, 'đường dẫn phòng');
  };
  if (btnShareRoom) {
    btnShareRoom.onclick = function () {
      var link = buildCurrentRoomLink();
      var c = hostRoomCodeEl.textContent.trim();
      if (!link || c.length !== 6) return;
      var meta = DuoArena.getGameMeta(pendingOnlineGameId);
      if (navigator.share) {
        navigator.share({
          title: 'CHƠI ĐÊ — ' + meta.title,
          text: 'Vào chơi ' + meta.title + ' với mình nhé! Mã phòng: ' + c,
          url: link
        }).catch(function (err) {
          if (err && err.name !== 'AbortError') copyText(link, 'đường dẫn phòng');
        });
      } else {
        copyText(link, 'đường dẫn phòng');
      }
    };
  }
  function doQuickJoin() { openOnlineModal(null, DuoArena.cleanCode(quickRoomInput.value)); }
  btnQuickJoin.onclick = doQuickJoin;
  quickRoomInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doQuickJoin(); } });

  /* GLOBAL CONTROLS & STREAMLINED SHORTCUTS (Esc / R / M / F) */
  filtersEl.querySelectorAll('[data-cat]').forEach(function (btn) {
    btn.onclick = function () {
      activeCategory = btn.dataset.cat;
      visibleCount = INITIAL_VISIBLE;
      filtersEl.querySelectorAll('[data-cat]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      DuoArena.SFX.click(); renderHub();
    };
  });

  var hubSearchKbd = document.getElementById('hub-search-kbd');
  if (hubSearchInput) {
    hubSearchInput.addEventListener('input', function () {
      searchQuery = hubSearchInput.value || '';
      var hasVal = !!searchQuery.trim();
      if (hubSearchClear) hubSearchClear.classList.toggle('hidden', !hasVal);
      if (hubSearchKbd) hubSearchKbd.classList.toggle('hidden', hasVal);
      renderHub();
    });
  }
  if (hubSearchClear) {
    hubSearchClear.onclick = function () {
      searchQuery = '';
      if (hubSearchInput) { hubSearchInput.value = ''; hubSearchInput.focus(); }
      hubSearchClear.classList.add('hidden');
      if (hubSearchKbd) hubSearchKbd.classList.remove('hidden');
      renderHub();
    };
  }

  document.getElementById('btn-brand-home').onclick = function () {
    DuoArena.SFX.click();
    if (currentGameId) navigateToHub();
    else { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  document.getElementById('btn-back-hub').onclick = function () { DuoArena.SFX.click(); navigateToHub(); };
  if (btnIngameShare) {
    btnIngameShare.onclick = function () {
      btnIngameShare.blur();
      if (!currentGameId) return;
      var meta = DuoArena.getGameMeta(currentGameId);
      var shareUrl = buildShareBaseUrl() + '#' + gameHashFor(meta, currentMode);
      DuoArena.SFX.click();
      copyText(shareUrl, 'link ' + meta.title);
    };
  }
  if (btnIngamePause) {
    btnIngamePause.onclick = function () {
      btnIngamePause.blur();
      if (!pauseModal) return;
      if (pauseModal.classList.contains('hidden')) openPauseModal(false);
      else closePauseModal(false);
    };
  }
  btnIngameRestart.onclick = function () {
    btnIngameRestart.blur();
    closePauseModal(true);
    if (currentInstance && typeof currentInstance.restart === 'function') { DuoArena.SFX.click(); currentInstance.restart(); }
  };
  if (btnSettings) {
    btnSettings.onclick = function () {
      btnSettings.blur();
      DuoArena.SFX.click();
      if (settingsModal && settingsModal.classList.contains('hidden')) openSettingsModal();
      else closeSettingsModal();
    };
  }

  // Pause Modal action bindings
  var btnClosePause = document.getElementById('btn-close-pause');
  var btnPauseResume = document.getElementById('btn-pause-resume');
  var btnPauseRestart = document.getElementById('btn-pause-restart');
  var btnPauseSettings = document.getElementById('btn-pause-settings');
  var btnPauseGuide = document.getElementById('btn-pause-guide');
  var btnPauseHome = document.getElementById('btn-pause-home');
  if (btnClosePause) btnClosePause.onclick = function () { closePauseModal(false); };
  if (btnPauseResume) btnPauseResume.onclick = function () { closePauseModal(false); };
  if (btnPauseRestart) btnPauseRestart.onclick = function () {
    closePauseModal(true);
    if (currentInstance && typeof currentInstance.restart === 'function') { DuoArena.SFX.click(); currentInstance.restart(); }
  };
  if (btnPauseSettings) btnPauseSettings.onclick = function () { DuoArena.SFX.click(); openSettingsModal(); };
  if (btnPauseGuide) btnPauseGuide.onclick = function () { DuoArena.SFX.click(); openKeysModal(); };
  if (btnPauseHome) btnPauseHome.onclick = function () {
    closePauseModal(true);
    DuoArena.SFX.click();
    navigateToHub();
  };
  if (pauseModal) {
    pauseModal.addEventListener('click', function (e) { if (e.target === pauseModal) closePauseModal(false); });
  }

  // Quick Settings Modal bindings
  var btnCloseSettings = document.getElementById('btn-close-settings');
  var setSfxVol = document.getElementById('set-sfx-vol');
  var setBgmVol = document.getElementById('set-bgm-vol');
  var btnTestSfx = document.getElementById('btn-test-sfx');
  var btnToggleBgm = document.getElementById('btn-toggle-bgm');
  var setReduceShake = document.getElementById('set-reduce-shake');
  var setLowFx = document.getElementById('set-low-fx');
  var setAutoPause = document.getElementById('set-auto-pause');
  var btnResetProgress = document.getElementById('btn-reset-progress');

  if (btnCloseSettings) btnCloseSettings.onclick = function () { DuoArena.SFX.click(); closeSettingsModal(); };
  if (settingsModal) {
    settingsModal.addEventListener('click', function (e) { if (e.target === settingsModal) closeSettingsModal(); });
  }
  if (setSfxVol) {
    setSfxVol.addEventListener('input', function () {
      var v = Math.max(0, Math.min(1, Number(setSfxVol.value) / 100));
      DuoArena.SFX.setVolume(v);
      var lbl = document.getElementById('set-sfx-val');
      if (lbl) lbl.textContent = Math.round(v * 100) + '%';
    });
  }
  if (btnTestSfx) btnTestSfx.onclick = function () { btnTestSfx.blur(); DuoArena.SFX.gold(); };
  if (setBgmVol) {
    setBgmVol.addEventListener('input', function () {
      var v = Math.max(0, Math.min(1, Number(setBgmVol.value) / 100));
      DuoArena.Settings.set('bgmVol', v);
      var lbl = document.getElementById('set-bgm-val');
      if (lbl) lbl.textContent = Math.round(v * 100) + '%';
    });
  }
  if (btnToggleBgm) {
    btnToggleBgm.onclick = function () {
      btnToggleBgm.blur();
      var next = !DuoArena.Settings.get('bgmEnabled');
      DuoArena.Settings.set('bgmEnabled', next);
      syncSettingsModalUI();
      DuoArena.SFX.click();
      DuoArena.toast(next ? '🎵 Đã bật nhạc nền (BGM)' : '🔇 Đã tắt nhạc nền (BGM)');
    };
  }
  if (setReduceShake) {
    setReduceShake.addEventListener('change', function () {
      DuoArena.Settings.set('reduceShake', !!setReduceShake.checked);
      DuoArena.SFX.click();
    });
  }
  if (setLowFx && DuoArena.Perf) {
    setLowFx.addEventListener('change', function () {
      DuoArena.Perf.setLowFx(!!setLowFx.checked);
      syncPerfBtn();
      DuoArena.SFX.click();
    });
  }
  if (setAutoPause) {
    setAutoPause.addEventListener('change', function () {
      DuoArena.Settings.set('autoPauseOnBlur', !!setAutoPause.checked);
      DuoArena.SFX.click();
    });
  }
  if (btnResetProgress) {
    var resetArmed = false;
    btnResetProgress.onclick = function () {
      btnResetProgress.blur();
      if (!resetArmed) {
        resetArmed = true;
        btnResetProgress.textContent = 'Bấm lại để xác nhận xóa';
        setTimeout(function () { resetArmed = false; btnResetProgress.textContent = 'Xóa dữ liệu lưu'; }, 3500);
        return;
      }
      resetArmed = false;
      btnResetProgress.textContent = 'Xóa dữ liệu lưu';
      if (DuoArena.Progress) DuoArena.Progress.resetAll();
      DuoArena.SFX.click();
      DuoArena.toast('Đã đặt lại dữ liệu tiến trình & kỷ lục.');
      if (!currentGameId) renderHub();
    };
  }

  // Auto-pause offline games cleanly when switching browser tabs
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && currentGameId && currentInstance && DuoArena.Pause && DuoArena.Pause.canFreeze()) {
      if (DuoArena.Settings && DuoArena.Settings.get('autoPauseOnBlur')) {
        if (pauseModal && pauseModal.classList.contains('hidden')) {
          openPauseModal(true);
        }
      }
    }
  });
  var btnSound = document.getElementById('btn-sound');
  if (btnSound) {
    btnSound.onclick = function () {
      var muted = DuoArena.SFX.toggleMute();
      DuoArena.toast(muted ? '🔇 Đã tắt âm thanh' : '🔊 Đã bật âm thanh Studio (' + Math.round(DuoArena.SFX.getVolume() * 100) + '%)');
    };
    btnSound.oncontextmenu = function (e) {
      e.preventDefault();
      var cur = DuoArena.SFX.getVolume();
      var nxt = cur > 0.7 ? 0.5 : (cur > 0.25 ? 0.22 : 0.88);
      DuoArena.SFX.setVolume(nxt);
      DuoArena.SFX.gold();
      DuoArena.toast('🎚️ Âm lượng SFX: ' + Math.round(nxt * 100) + '%');
    };
  }
  var btnScrollTop = document.getElementById('btn-scroll-top');
  if (btnScrollTop) {
    window.addEventListener('scroll', function () {
      var show = !currentGameId && window.scrollY > 420;
      btnScrollTop.classList.toggle('hidden', !show);
    }, { passive: true });
    btnScrollTop.onclick = function () {
      DuoArena.SFX.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }
  document.getElementById('btn-keys').onclick = function () {
    if (keysModal.classList.contains('hidden')) openKeysModal();
    else closeKeysModal(false);
  };
  document.getElementById('btn-close-keys').onclick = function () { closeKeysModal(false); };
  document.getElementById('btn-fullscreen').onclick = function () {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen().catch(function () {});
  };

  // Wire Performance (Low-FX) toggle & Live Net HUD 1-tap P2P optimizer
  var btnPerf = document.getElementById('btn-perf');
  var btnPerfLabel = document.getElementById('btn-perf-label');
  function syncPerfBtn() {
    if (!btnPerf || !DuoArena.Perf) return;
    var low = !!DuoArena.Perf.lowFx;
    btnPerf.classList.toggle('active', low);
    if (btnPerfLabel) btnPerfLabel.textContent = low ? 'Siêu mượt' : 'HD';
  }
  syncPerfBtn();
  if (btnPerf && DuoArena.Perf) {
    btnPerf.onclick = function () {
      btnPerf.blur();
      var low = DuoArena.Perf.toggle();
      syncPerfBtn();
      DuoArena.SFX.click();
      DuoArena.toast(low ? '⚡ Đã bật chế độ Siêu Mượt 60fps (Giảm hiệu ứng nặng)' : '✨ Đã bật chế độ Đồ Họa HD');
    };
  }
  var btnNetHudGlobal = document.getElementById('btn-net-hud');
  if (btnNetHudGlobal) {
    btnNetHudGlobal.onclick = function () {
      btnNetHudGlobal.blur();
      if (!DuoArena.Net.connected) return;
      DuoArena.SFX.click();
      if (DuoArena.Net.isP2P()) {
        DuoArena.toast('⚡ Đang nối trực tiếp P2P UDP (' + (DuoArena.Net.pingMs || '<20') + 'ms) — Độ trễ tối ưu!');
      } else {
        DuoArena.Net.reconnectP2P();
        DuoArena.toast('🔄 Đang thiết lập lại đường truyền P2P trực tiếp...');
      }
    };
  }
  document.addEventListener('fullscreenchange', function () {
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);
  });

  onlineModal.addEventListener('click', function (e) { if (e.target === onlineModal) closeOnlineModal(true, false); });
  keysModal.addEventListener('click', function (e) { if (e.target === keysModal) closeKeysModal(false); });

  function syncRouteFromLocation(stateObj) {
    isHandlingPopstate = true;
    try {
      // Close any open modal when navigating via browser controls / hash change
      if (!onlineModal.classList.contains('hidden')) closeOnlineModal(true, true);
      if (!keysModal.classList.contains('hidden')) closeKeysModal(true);
      if (mmModal && !mmModal.classList.contains('hidden')) closeMatchmaking(true, true);
      if (settingsModal && !settingsModal.classList.contains('hidden')) closeSettingsModal();
      if (pauseModal && !pauseModal.classList.contains('hidden')) closePauseModal(true);

      var route = parseRouteFromLocation();

      if (route.type === 'room') {
        openOnlineModal(route.gameId, route.code);
        return;
      }
      if (route.type === 'game') {
        if (route.mode === 'online') {
          if (currentGameId) showHub(true);
          openOnlineModal(route.gameId, '');
          return;
        }
        // Stay seamlessly in live Online match when returning from an in-game modal (e.g. Keys/Online)
        if (currentGameId === route.gameId && currentMode === 'online' && DuoArena.Net.connected) {
          return;
        }
        if (currentGameId !== route.gameId || currentMode !== route.mode) {
          startMountedGame(route.gameId, route.mode, null, { fromPop: true });
        }
        return;
      }
      if (route.type === 'cat') {
        activeCategory = route.cat;
        visibleCount = INITIAL_VISIBLE;
        filtersEl.querySelectorAll('[data-cat]').forEach(function (b) {
          b.classList.toggle('active', b.dataset.cat === activeCategory);
        });
        if (currentGameId) showHub(true);
        else renderHub();
        return;
      }
      if (route.type === 'unknown') {
        if (currentGameId) showHub(true);
        replaceNavState({ duoView: 'hub' }, '');
        DuoArena.toast('Không tìm thấy trò chơi "' + route.raw + '" — đã về Trang chủ.', true);
        return;
      }
      // Fallback to history state if present and URL has no explicit hash
      if (stateObj && stateObj.duoView === 'game' && stateObj.gameId) {
        var sMeta = DuoArena.findGameMeta(stateObj.gameId);
        if (sMeta) {
          var sMode = (stateObj.mode && stateObj.mode !== 'online' && sMeta.modes.indexOf(stateObj.mode) !== -1) ? stateObj.mode : sMeta.defaultMode;
          if (currentGameId !== sMeta.id || currentMode !== sMode) {
            startMountedGame(sMeta.id, sMode, null, { fromPop: true });
          }
          return;
        }
      }
      if (currentGameId) showHub(true);
    } finally {
      isHandlingPopstate = false;
    }
  }

  window.addEventListener('popstate', function (e) {
    syncRouteFromLocation(e.state);
  });

  window.addEventListener('hashchange', function () {
    if (isHandlingPopstate) return;
    syncRouteFromLocation(window.history.state);
  });

  window.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA';

    if (e.key === 'Escape') {
      if (settingsModal && !settingsModal.classList.contains('hidden')) { closeSettingsModal(); return; }
      if (!onlineModal.classList.contains('hidden')) { closeOnlineModal(true, false); return; }
      if (!keysModal.classList.contains('hidden')) { closeKeysModal(false); return; }
      if (mmModal && !mmModal.classList.contains('hidden')) { closeMatchmaking(true, false); return; }
      if (pauseModal && !pauseModal.classList.contains('hidden')) { closePauseModal(false); return; }
      if (currentGameId && currentInstance) { openPauseModal(false); return; }
      if (currentGameId) { navigateToHub(); return; }
    }
    if (typing) return;
    var code = DuoArena.resolveKey(e).code;
    if (code === 'KeyP' && currentGameId && currentInstance && onlineModal.classList.contains('hidden') && keysModal.classList.contains('hidden') && (!settingsModal || settingsModal.classList.contains('hidden'))) {
      e.preventDefault();
      if (pauseModal && pauseModal.classList.contains('hidden')) openPauseModal(false);
      else closePauseModal(false);
      return;
    }
    if (!onlineModal.classList.contains('hidden') || !keysModal.classList.contains('hidden') || (mmModal && !mmModal.classList.contains('hidden')) || (settingsModal && !settingsModal.classList.contains('hidden')) || (pauseModal && !pauseModal.classList.contains('hidden'))) return;

    if (e.key === '/' && !currentGameId && hubSearchInput) {
      e.preventDefault();
      hubSearchInput.focus();
      hubSearchInput.select();
      return;
    }
    if (code === 'KeyM') { DuoArena.SFX.toggleMute(); return; }
    if (code === 'KeyF') { document.getElementById('btn-fullscreen').click(); return; }
    if (code === 'KeyR' && currentInstance && typeof currentInstance.restart === 'function') {
      currentInstance.restart();
    }
  });

  if (btnTheme) btnTheme.onclick = function () { btnTheme.blur(); cycleHubTheme(); };
  if (heroThemeBar) {
    heroThemeBar.querySelectorAll('[data-pick-theme]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur();
        var target = btn.dataset.pickTheme;
        if (document.documentElement.getAttribute('data-theme') === target) return;
        DuoArena.SFX.click();
        applyHubTheme(target, true);
      };
    });
  }
  if (btnSurpriseGame) {
    btnSurpriseGame.onclick = function () {
      btnSurpriseGame.blur();
      DuoArena.SFX.click();
      openMatchmaking(null);
    };
  }
  applyHubTheme(DuoArena.Store ? DuoArena.Store.getTheme() : 'midnight', false);
  var initialRoute = parseRouteFromLocation();

  if (initialRoute.type === 'room') {
    renderHub();
    replaceNavState({ duoView: 'hub' }, '');
    openOnlineModal(initialRoute.gameId, initialRoute.code);
  } else if (initialRoute.type === 'game') {
    // Seed Hub as the base history entry so pressing Back from a deep-linked game returns to Hub cleanly!
    replaceNavState({ duoView: 'hub' }, '');
    if (initialRoute.mode === 'online') {
      renderHub();
      openOnlineModal(initialRoute.gameId, '');
    } else {
      startMountedGame(initialRoute.gameId, initialRoute.mode, null, { replaceHistory: false });
    }
  } else if (initialRoute.type === 'cat') {
    activeCategory = initialRoute.cat;
    filtersEl.querySelectorAll('[data-cat]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.cat === activeCategory);
    });
    renderHub();
    replaceNavState({ duoView: 'hub' }, 'cat-' + activeCategory);
  } else {
    renderHub();
    replaceNavState({ duoView: 'hub' }, '');
    if (initialRoute.type === 'unknown') {
      DuoArena.toast('Không tìm thấy trò chơi "' + initialRoute.raw + '" — đã về Trang chủ.', true);
    } else {
      var savedHost = readPendingHostRoom();
      if (savedHost && savedHost.code && savedHost.gameId) {
        openOnlineModal(savedHost.gameId, '');
        triggerHostCreate(savedHost.code);
      }
    }
  }

  /* =========================================================================
     ON-DEMAND UPDATE REMINDER (Hidden until a newer version is detected)
     ========================================================================= */
  var btnUpdate = document.getElementById('btn-update');
  var btnUpdateLabel = document.getElementById('btn-update-label');
  var updateBanner = document.getElementById('update-banner');
  var updateBannerTitle = document.getElementById('update-banner-title');
  var updateBannerNote = document.getElementById('update-banner-note');
  var btnBannerUpdate = document.getElementById('btn-banner-update');
  var btnBannerClose = document.getElementById('btn-banner-close');

  function showUpdateAvailable(newVer, note) {
    if (btnUpdateLabel) btnUpdateLabel.textContent = 'Cập nhật v' + newVer;
    if (btnUpdate) btnUpdate.title = 'Có bản mới v' + newVer + ' — Bấm để cập nhật ngay';
    if (updateBanner) {
      updateBannerTitle.textContent = 'Đã có phiên bản mới (v' + newVer + ')';
      updateBannerNote.textContent = note || 'Bấm "Cập nhật ngay" để tải bản mới nhất.';
      updateBanner.classList.remove('hidden');
    }
  }

  function runUpdateReload() {
    DuoArena.SFX.click();
    DuoArena.toast('Đang xóa bộ nhớ đệm & tải phiên bản mới...');
    setTimeout(function () { DuoArena.Updater.applyUpdate(); }, 220);
  }

  if (btnUpdate) {
    btnUpdate.onclick = function () {
      btnUpdate.blur();
      runUpdateReload();
    };
  }
  if (btnBannerUpdate) btnBannerUpdate.onclick = runUpdateReload;
  if (btnBannerClose) {
    btnBannerClose.onclick = function () {
      updateBanner.classList.add('hidden');
      // Keep a compact topbar pill visible if user postponed the popup mid-game
      if (btnUpdate && DuoArena.Updater.hasUpdate) btnUpdate.classList.remove('hidden');
    };
  }

  DuoArena.Updater.startAutoCheck(showUpdateAvailable);

  /* =========================================================================
     IN-GAME LIVE CHAT & WEBRTC VOICE CALL (WSS Signaling)
     ========================================================================= */
  (function () {
    var btnToggle = document.getElementById('btn-chat-toggle');
    var unreadBadge = document.getElementById('chat-unread-badge');
    var callLiveDot = document.getElementById('call-live-dot');
    var dock = document.getElementById('chat-dock');
    var roomLabel = document.getElementById('chat-room-label');
    var btnMinimize = document.getElementById('btn-chat-minimize');
    var messagesEl = document.getElementById('chat-messages');
    var chatForm = document.getElementById('chat-form');
    var chatInput = document.getElementById('chat-input');

    // Voice Call elements
    var btnCall = document.getElementById('btn-voice-call');
    var btnCallLabel = document.getElementById('btn-voice-label');
    var btnMute = document.getElementById('btn-voice-mute');
    var callStrip = document.getElementById('call-strip');
    var callStripText = document.getElementById('call-strip-text');
    var btnAccept = document.getElementById('btn-call-accept');
    var btnHangup = document.getElementById('btn-call-hangup');
    var remoteAudio = document.getElementById('remote-voice-audio');

    var activeRoom = null;
    var myRole = 'host';
    var unreadCount = 0;
    var isMinimized = true;

    var localStream = null;
    var activeMediaCall = null;
    var incomingMediaCall = null;
    var micMuted = false;
    var callSeconds = 0;
    var callTimerId = null;
    var voiceSessionId = 0;
    var lastRejectedAt = 0;

    function formatTime() {
      var d = new Date();
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    function updateUnreadBadge() {
      if (!unreadBadge) return;
      if (unreadCount > 0 && isMinimized) {
        unreadBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
        unreadBadge.classList.remove('hidden');
      } else {
        unreadBadge.classList.add('hidden');
      }
    }

    function setMinimized(min) {
      isMinimized = !!min;
      if (!dock) return;
      dock.classList.toggle('hidden', isMinimized);
      if (!isMinimized) {
        unreadCount = 0;
        updateUnreadBadge();
        if (DuoArena.dismissToast) DuoArena.dismissToast('chat-latest');
        if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
      } else {
        updateUnreadBadge();
      }
    }

    function appendMessage(kind, text, senderLabel) {
      if (!messagesEl) return;
      var div = document.createElement('div');
      div.className = 'chat-msg ' + kind;
      if (kind === 'sys') {
        div.textContent = text;
      } else {
        var meta = document.createElement('span');
        meta.className = 'chat-msg-meta';
        meta.textContent = (senderLabel || (kind === 'me' ? 'Bạn' : 'Đối thủ')) + ' · ' + formatTime();
        var body = document.createElement('span');
        body.textContent = text;
        div.appendChild(meta);
        div.appendChild(body);
      }
      messagesEl.appendChild(div);
      while (messagesEl.children.length > 80) {
        messagesEl.removeChild(messagesEl.firstChild);
      }
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function sendChatMessage(rawText) {
      var txt = String(rawText || '').trim().slice(0, 200);
      if (!txt || !DuoArena.Net.connected) return;
      var ok = DuoArena.Net.send({ type: '__sys_chat', text: txt });
      if (ok) {
        appendMessage('me', txt, 'Bạn');
        DuoArena.SFX.click();
      } else {
        DuoArena.toast('Chưa gửi được tin nhắn — kiểm tra kết nối.', true);
      }
    }

    function stopCallTimer() {
      if (callTimerId) { clearInterval(callTimerId); callTimerId = null; }
      callSeconds = 0;
    }

    function startCallTimer() {
      stopCallTimer();
      callTimerId = setInterval(function () {
        callSeconds++;
        var mm = String(Math.floor(callSeconds / 60)).padStart(2, '0');
        var ss = String(callSeconds % 60).padStart(2, '0');
        if (callStripText) callStripText.textContent = 'Đang gọi thoại · ' + mm + ':' + ss;
      }, 1000);
    }

    var isCallConnected = false;

    function unlockVoicePlayback() {
      if (DuoArena.unlockAudio) DuoArena.unlockAudio();
      if (remoteAudio) {
        try {
          remoteAudio.muted = false;
          remoteAudio.volume = 1;
          // Touch audio element synchronously inside click gesture for iOS Safari autoplay policy
          var p = remoteAudio.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) {}
      }
    }

    function markCallLive(viaRelay) {
      if (isCallConnected) return;
      isCallConnected = true;
      DuoArena.SFX.stopRingtone();
      DuoArena.SFX.stopRingback();
      if (btnCall) { btnCall.classList.add('active'); btnCall.disabled = false; }
      if (btnCallLabel) btnCallLabel.textContent = 'Đang gọi';
      if (btnMute) btnMute.classList.remove('hidden');
      if (callLiveDot) callLiveDot.classList.remove('hidden');
      if (callStrip) {
        callStrip.classList.remove('hidden');
        callStrip.classList.remove('ringing');
      }
      if (btnAccept) btnAccept.classList.add('hidden');
      if (callStripText) callStripText.textContent = 'Đang gọi thoại · 00:00';
      startCallTimer();
      appendMessage('sys', viaRelay
        ? '📞 Đã kết nối cuộc gọi thoại (đường truyền xuyên mạng).'
        : '📞 Đã kết nối cuộc gọi thoại.');
    }

    function cleanupVoice(notifyPeer) {
      voiceSessionId++;
      isCallConnected = false;
      stopCallTimer();
      DuoArena.SFX.stopRingtone();
      DuoArena.SFX.stopRingback();
      if (notifyPeer && DuoArena.Net.connected) {
        DuoArena.Net.send({ type: '__sys_call_end' });
      }
      if (activeMediaCall) { try { activeMediaCall.close(); } catch (e) {} activeMediaCall = null; }
      if (incomingMediaCall) { try { incomingMediaCall.close(); } catch (e) {} incomingMediaCall = null; }
      if (localStream) {
        localStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        localStream = null;
      }
      if (remoteAudio) {
        try { remoteAudio.pause(); } catch (e) {}
        remoteAudio.srcObject = null;
      }
      micMuted = false;
      if (btnCall) { btnCall.classList.remove('active'); btnCall.disabled = false; }
      if (btnCallLabel) btnCallLabel.textContent = 'Gọi thoại';
      if (btnMute) { btnMute.classList.add('hidden'); btnMute.classList.remove('muted'); btnMute.textContent = '🎙️'; }
      if (callStrip) {
        callStrip.classList.add('hidden');
        callStrip.classList.remove('ringing');
      }
      if (btnAccept) btnAccept.classList.add('hidden');
      if (callLiveDot) callLiveDot.classList.add('hidden');
    }

    function requestMicStream() {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        return Promise.reject(new Error('Trình duyệt không hỗ trợ micro hoặc trang chưa chạy qua HTTPS.'));
      }
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false
      }).catch(function (err) {
        var name = err && err.name ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          throw new Error('Bạn chưa cấp quyền Micro cho trình duyệt.');
        }
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          throw new Error('Không tìm thấy Micro trên thiết bị này.');
        }
        throw new Error('Không mở được Micro (' + (name || 'lỗi thiết bị') + ').');
      });
    }

    function bindMediaStream(mediaConn) {
      activeMediaCall = mediaConn;
      mediaConn.on('stream', function (remoteStream) {
        if (activeMediaCall !== mediaConn) return;
        if (remoteAudio) {
          remoteAudio.muted = false;
          remoteAudio.volume = 1;
          remoteAudio.srcObject = remoteStream;
          remoteAudio.play().catch(function () {});
        }
      });
      mediaConn.on('live', function () {
        if (activeMediaCall !== mediaConn) return;
        markCallLive(false);
      });
      mediaConn.on('relay', function () {
        if (activeMediaCall !== mediaConn) return;
        if (remoteAudio) {
          try { remoteAudio.pause(); } catch (e) {}
          remoteAudio.srcObject = null;
        }
        markCallLive(true);
      });
      mediaConn.on('close', function () {
        if (activeMediaCall === mediaConn) {
          cleanupVoice(false);
          appendMessage('sys', 'Cuộc gọi thoại đã kết thúc.');
        }
      });
      mediaConn.on('error', function () {
        if (activeMediaCall === mediaConn) {
          cleanupVoice(false);
          DuoArena.toast('Đường truyền thoại bị ngắt.', true);
        }
      });
    }

    function startOutgoingCall() {
      unlockVoicePlayback();
      if (activeMediaCall || incomingMediaCall) {
        cleanupVoice(true);
        appendMessage('sys', 'Đã tắt cuộc gọi thoại.');
        return;
      }
      if (!DuoArena.Net.connected) {
        DuoArena.toast('Cần kết nối 2 máy trước khi gọi thoại.', true);
        return;
      }
      if (btnCall) btnCall.disabled = true;
      if (callStrip) {
        callStrip.classList.remove('hidden');
        callStrip.classList.remove('ringing');
      }
      if (btnAccept) btnAccept.classList.add('hidden');
      if (callStripText) callStripText.textContent = 'Đang mở micro & gọi đối thủ...';

      var myVoiceToken = voiceSessionId;
      requestMicStream().then(function (stream) {
        if (myVoiceToken !== voiceSessionId || !activeRoom || !DuoArena.Net.connected) {
          stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
          return;
        }
        localStream = stream;
        if (btnCall) btnCall.disabled = false;
        var call = DuoArena.Net.prepareVoiceCall();
        if (!call) {
          cleanupVoice(false);
          DuoArena.toast('Không thể khởi tạo cuộc gọi thoại.', true);
          return;
        }
        // Bind handlers BEFORE sending offer so zero events are ever missed!
        bindMediaStream(call);
        DuoArena.Net.send({ type: '__sys_call_ring' });
        call.startOffer(stream);
        DuoArena.SFX.startRingback();
        if (callStripText) callStripText.textContent = '🔔 Đang đổ chuông...';
      }).catch(function (err) {
        if (myVoiceToken !== voiceSessionId) return;
        cleanupVoice(false);
        DuoArena.toast(err.message || 'Không thể bật micro.', true);
      });
    }

    function answerIncomingCall() {
      unlockVoicePlayback();
      if (!incomingMediaCall) return;
      DuoArena.SFX.stopRingtone();
      var callToAnswer = incomingMediaCall;
      incomingMediaCall = null;
      if (btnAccept) btnAccept.classList.add('hidden');
      if (callStrip) callStrip.classList.remove('ringing');
      if (callStripText) callStripText.textContent = 'Đang mở micro & kết nối thoại...';

      var myVoiceToken = voiceSessionId;
      requestMicStream().then(function (stream) {
        if (myVoiceToken !== voiceSessionId || !activeRoom || !DuoArena.Net.connected) {
          stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
          try { callToAnswer.close(); } catch (e) {}
          return;
        }
        localStream = stream;
        // Bind handlers BEFORE calling answer() so stream/relay events never fire into void!
        bindMediaStream(callToAnswer);
        callToAnswer.answer(stream);
      }).catch(function (err) {
        if (myVoiceToken !== voiceSessionId) return;
        try { callToAnswer.close(); } catch (e) {}
        cleanupVoice(true);
        DuoArena.toast(err.message || 'Không thể trả lời cuộc gọi.', true);
      });
    }

    if (btnToggle) {
      btnToggle.onclick = function () { btnToggle.blur(); setMinimized(!isMinimized); };
    }
    if (btnMinimize) {
      btnMinimize.onclick = function () { btnMinimize.blur(); setMinimized(true); };
    }
    if (chatForm) {
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!chatInput) return;
        sendChatMessage(chatInput.value);
        chatInput.value = '';
      });
    }
    document.querySelectorAll('[data-qmsg]').forEach(function (chip) {
      chip.onclick = function () { chip.blur(); sendChatMessage(chip.dataset.qmsg); };
    });

    if (btnCall) btnCall.onclick = function () { btnCall.blur(); startOutgoingCall(); };
    if (btnAccept) btnAccept.onclick = function () { btnAccept.blur(); answerIncomingCall(); };
    if (btnHangup) {
      btnHangup.onclick = function () {
        btnHangup.blur();
        lastRejectedAt = Date.now();
        cleanupVoice(true);
        appendMessage('sys', 'Đã kết thúc cuộc gọi.');
      };
    }
    if (btnMute) {
      btnMute.onclick = function () {
        btnMute.blur();
        if (!localStream) return;
        micMuted = !micMuted;
        localStream.getAudioTracks().forEach(function (t) { t.enabled = !micMuted; });
        btnMute.classList.toggle('muted', micMuted);
        btnMute.textContent = micMuted ? '🔇' : '🎙️';
        DuoArena.toast(micMuted ? 'Đã tắt micro của bạn' : 'Đã bật lại micro');
      };
    }

    DuoArena.Net.onSystemMessage(function (data) {
      if (!data) return;
      if (data.type === '__sys_ready_sync') {
        if (activeReadyGate && activeReadyGate.gid === data.gid) {
          activeReadyGate.onSyncReq();
        } else if (!activeReadyGate && currentMode === 'online' && currentGameId === data.gid && startedOnlineGameId === data.gid) {
          DuoArena.Net.send({ type: '__sys_ready_go', gid: data.gid });
        }
        return;
      }
      if (data.type === '__sys_ready') {
        if (activeReadyGate && activeReadyGate.gid === data.gid) {
          activeReadyGate.onPeerReady();
        } else if (!activeReadyGate && currentMode === 'online' && currentGameId === data.gid && startedOnlineGameId === data.gid) {
          DuoArena.Net.send({ type: '__sys_ready_go', gid: data.gid });
        }
        return;
      }
      if (data.type === '__sys_ready_go') {
        if (activeReadyGate && activeReadyGate.gid === data.gid) {
          activeReadyGate.onGo();
        }
        return;
      }
      if (data.type === '__sys_chat' && data.text) {
        var oppName = myRole === 'host' ? 'Khách' : 'Chủ phòng';
        var rawMsg = String(data.text);
        appendMessage('peer', rawMsg, oppName);
        DuoArena.SFX.chat();
        if (isMinimized) {
          unreadCount++;
          updateUnreadBadge();
          var cleanOneLine = rawMsg.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
          DuoArena.toast('💬 ' + oppName + ': ' + cleanOneLine, false, {
            replaceId: 'chat-latest',
            singleLine: true,
            duration: 3200,
            onClick: function () { setMinimized(false); }
          });
        }
      } else if (data.type === '__sys_call_ring') {
        if (activeMediaCall || (Date.now() - lastRejectedAt < 1800)) return;
        DuoArena.SFX.startRingtone();
        setMinimized(false);
        if (callStrip) {
          callStrip.classList.remove('hidden');
          callStrip.classList.add('ringing');
        }
        if (callStripText) callStripText.textContent = '🔔 Đối thủ đang gọi thoại...';
        if (btnAccept && incomingMediaCall) btnAccept.classList.remove('hidden');
      } else if (data.type === '__sys_call_end') {
        cleanupVoice(false);
        appendMessage('sys', 'Đối thủ đã kết thúc cuộc gọi.');
      }
    });

    DuoArena.Net.onCall(function (mediaConn) {
      if (activeMediaCall || (Date.now() - lastRejectedAt < 1800)) { try { mediaConn.close(); } catch (e) {} return; }
      incomingMediaCall = mediaConn;
      mediaConn.on('close', function () {
        if (incomingMediaCall === mediaConn) {
          incomingMediaCall = null;
          DuoArena.SFX.stopRingtone();
          if (callStrip) {
            callStrip.classList.add('hidden');
            callStrip.classList.remove('ringing');
          }
          if (btnAccept) btnAccept.classList.add('hidden');
        }
      });
      DuoArena.SFX.startRingtone();
      setMinimized(false);
      if (callStrip) {
        callStrip.classList.remove('hidden');
        callStrip.classList.add('ringing');
      }
      if (callStripText) callStripText.textContent = '🔔 Cuộc gọi thoại đến — Bấm Nghe!';
      if (btnAccept) btnAccept.classList.remove('hidden');
      DuoArena.toast('📞 Đối thủ đang gọi thoại cho bạn!');
    });

    DuoArena.Comms = {
      openSession: function (code, role) {
        var normCode = code || '------';
        myRole = role || 'host';
        if (btnToggle) btnToggle.classList.remove('hidden');
        if (roomLabel) roomLabel.textContent = 'Phòng ' + normCode;
        if (activeRoom !== normCode) {
          activeRoom = normCode;
          unreadCount = 0;
          if (messagesEl) messagesEl.innerHTML = '';
          appendMessage('sys', 'Đã vào phòng ' + normCode + ' — Có thể nhắn tin hoặc gọi thoại ngay!');
        }
        // Keep chat dock closed by default; incoming messages show as notification only
        setMinimized(true);
      },
      closeSession: function () {
        cleanupVoice(false);
        activeRoom = null;
        unreadCount = 0;
        isMinimized = true;
        updateUnreadBadge();
        if (btnToggle) btnToggle.classList.add('hidden');
        if (dock) dock.classList.add('hidden');
      }
    };
  })();
})();
