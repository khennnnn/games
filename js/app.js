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
  var FACTORY_NAMES = {
    sanphui:'createPitch', daovui:'createIsles', tauhoa:'createRails',
    sos:'createStationDuo', suanha:'createRepairCrew', xich:'createWindpost', trontim: 'createCloudHide', liarsbar: 'createLiarsBarGame',
    neonkart: 'createNeonKartGame',
    goldminer: 'createGoldMinerGame', overcooked: 'createOvercookedGame',
    bomberman: 'createBombermanGame', granny: 'createGrannyGame',
    feedcups: 'createFeedCupsGame',
    xiangqi: 'createXiangqiGame',
    firewater: 'createFireWaterGame', hockey: 'createHockeyGame',
    volley: 'createVolleyGame', battleship: 'createBattleshipGame',
    caro: 'createCaroGame',
    oanquan: 'createOAnQuanGame',
    ludo: 'createLudoGame', uno: 'createUnoGame',
    jungle: 'createJungleGame',
    chess: 'createChessGame', tetris: 'createTetrisGame',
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
  var btnSurpriseGame = document.getElementById('btn-surprise-game');
  var btnIngameShare = document.getElementById('btn-ingame-share');
  var btnIngamePause = document.getElementById('btn-ingame-pause');
  var btnIngameRestart = document.getElementById('btn-ingame-restart');
  var btnTrophies = document.getElementById('btn-trophies');
  var btnSettings = document.getElementById('btn-settings');
  var BASE_TITLE = 'CHƠI ĐÊ — Chơi cùng bạn bè';

  // Online modal refs
  var onlineModal = document.getElementById('online-modal');
  var onlineGameTag = document.getElementById('online-game-tag');
  var onlineModalTitle = document.getElementById('online-modal-title');
  var hostIdleView = document.getElementById('host-idle-view');
  var hostActiveView = document.getElementById('host-active-view');
  var hostRoomCodeEl = document.getElementById('host-room-code');
  var hostStatusEl = document.getElementById('host-status');
  var guestRoomInput = document.getElementById('guest-room-input');
  var hostLobbyRoster = document.getElementById('host-lobby-roster');
  var btnHostStartMatch = document.getElementById('btn-host-start-match');
  var guestLobbyRoster = document.getElementById('guest-lobby-roster');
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
  var trophiesModal = document.getElementById('trophies-modal');
  var trophiesBody = document.getElementById('trophies-body');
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

  var gameSearchText = new Map(DuoArena.GAMES.map(function (g) {
    return [g.id, normalizeVi(g.title + ' ' + g.desc + ' ' + g.categoryLabel + ' ' + g.id)];
  }));

  var covers = ['sos','suanha','xich','trontim','sanphui','daovui','tauhoa','firewater', 'overcooked', 'goldminer', 'chess', 'hockey', 'neonkart'];
  var highlights = [
    ['sos','TRẠM KHÔNG GIAN','SOS','2 người','Phối hợp'],
    ['neonkart', 'ĐUA XE 3D', 'TURBO', '1–2 người', 'Đua xe'],
    ['xich','XÍCH CÙNG','NHAU','1–4 người','Leo trèo 3D'],
    ['trontim','TRỐN TÌM','BIẾN HÌNH','2–4 người','Lớp học Mây'],
    ['sanphui','SÂN','PHỦI','1–4 người','Bóng đá'],
    ['liarsbar','LIAR’S','BAR','1–4 người','Đấu trí'],
    ['daovui','ĐẢO NÁO','LOẠN','1–4 người','Party'],
    ['tauhoa','CHUYẾN TÀU','HỖN LOẠN','1–4 người','Phối hợp'],
    ['firewater', 'LỬA &', 'NƯỚC', '1–2 người', 'Giải đố'],
    ['overcooked', 'BẾP LOẠN', 'ĐÔI', '1–4 người', 'Chơi nhóm']
  ];
  var featured = highlights.map(function (item) { return DuoArena.findGameMeta(item[0]); });
  var catalog = featured.concat(DuoArena.GAMES.filter(function (game) { return !featured.includes(game); }));

  function filteredGames() {
    var base;
    if (activeCategory === 'all') {
      base = catalog;
    } else if (activeCategory === 'featured') {
      base = featured;
    } else if (activeCategory === 'fav') {
      var favs = DuoArena.Store ? DuoArena.Store.getFavs() : [];
      base = catalog.filter(function (g) { return favs.indexOf(g.id) !== -1; });
    } else {
      base = catalog.filter(function (g) { return g.category === activeCategory; });
    }
    var q = normalizeVi(searchQuery);
    if (!q) return base;
    return base.filter(function (g) {
      return gameSearchText.get(g.id).includes(q);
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
    if (mode && mode !== meta.defaultMode && meta.modes.indexOf(mode) !== -1) {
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
      var playMatch = rawHash.match(/^(?:play|game)[-/]([A-Za-z0-9]+)(?:\/(ai|local|online|solo))?$/i);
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
      if (modeToken && !foundMeta.modes.includes(modeToken)) return {type:'game',gameId:foundMeta.id,mode:'online'};
      var resolvedMode = modeToken || foundMeta.defaultMode;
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
    var rec = DuoArena.Store.getRecent().filter(id => DuoArena.findGameMeta(id));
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
            ((gid==='sos'||gid==='xich'||gid==='trontim') ? '<img src="assets/'+gid+'.webp" width="40" height="24" style="object-fit:cover;border-radius:5px" alt="">' : (gid === 'liarsbar') ?
              '<img src="assets/atelier/'+gid+'-thumb.webp?v=303" width="40" height="24" style="object-fit:cover;border-radius:5px" alt="">' :
              '<span>' + w.icon + '</span>') + '<strong>' + g.title + '</strong>' +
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

  /* Persistent DOM Card Cache: builds each game's heavy SVG cover ONCE; fav toggle & Load More reuse existing cards! */
  var hubCardCache = {};
  var renderedHubIds = [];
  var lastHubFilterKey = '';

  function progressPillText(gameId) {
    if (!DuoArena.Progress) return null;
    var sm = DuoArena.Progress.getSummary(gameId);
    if (sm.stars > 0) return { text: '★ ' + sm.stars, title: 'Tổng sao đã đạt' };
    if (sm.cleared > 0) return { text: sm.cleared + ' màn', title: 'Số màn đã vượt' };
    if (sm.wins > 0) return { text: '🏆 ' + sm.wins, title: 'Số trận thắng' };
    return null;
  }

  function syncCardDynamicState(entry, g, isFav) {
    if (entry.favBtn) {
      entry.favBtn.classList.toggle('active', isFav);
      entry.favBtn.setAttribute('aria-pressed', String(isFav));
      entry.favBtn.title = isFav ? 'Bỏ yêu thích' : 'Thêm vào Yêu thích';
      entry.favBtn.textContent = isFav ? '♥' : '♡';
    }
    if (entry.progPill) {
      var info = progressPillText(g.id);
      if (info) {
        entry.progPill.textContent = info.text;
        entry.progPill.title = info.title;
        entry.progPill.classList.remove('hidden');
      } else {
        entry.progPill.classList.add('hidden');
      }
    }
  }

  function gameCover(g) {
    return covers.includes(g.id)
      ? '<img class="cover-svg" src="assets/' + g.id + '.webp" loading="lazy" decoding="async" alt="">'
      : DuoArena.SVG_ART[g.id] ? DuoArena.SVG_ART[g.id]() : '';
  }

  function waitingArt(g) {
    var art = g ? gameCover(g) : featured.slice(0,3).map(gameCover).join('');
    return '<span class="wait-art" aria-hidden="true">' + art.replaceAll('loading="lazy"', 'loading="eager"') + '</span>';
  }

  function getOrCreateHubCard(g, isFav) {
    if (hubCardCache[g.id]) {
      syncCardDynamicState(hubCardCache[g.id], g, isFav);
      return hubCardCache[g.id].card;
    }

    var card = document.createElement('article');
    card.className = 'game-card world-' + (g.world || 'cyber');
    card.style.setProperty('--card-accent', g.accent);
    card.tabIndex = 0;
    card.setAttribute('aria-describedby', 'info-' + g.id);

    var artHtml = gameCover(g);
    var shortTitle = g.id === 'overcooked' ? 'Bếp Loạn Đôi' : g.title;
    var maxOnline = g.modes.includes('online') ? DuoArena.getOnlineMaxPlayers(g.id) : 0;
    var isFourP = maxOnline===4;

    var modesHtml = g.modes.map(function (mId) {
      var m = DuoArena.MODES[mId];
      var cls = 'card-mode-btn' + (mId === 'ai' ? ' mode-ai' : (mId === 'online' ? ' mode-online' : ''));
      var lbl = mId==='solo'?'Một mình':mId === 'online' ? 'Bạn bè' : (mId === 'ai' ? (g.id==='xich'?'Tập leo':'AI') : 'Chung máy');
      var tip = mId==='ai' && g.id==='xich'?'Tập leo một mình hoặc với bot':mId==='solo'?'Chơi một mình, không có bot':mId === 'ai'
        ? (isFourP ? 'Chơi cùng 1–3 AI trên máy' : 'Chơi cùng / đấu với AI')
        : (mId === 'local'
          ? (isFourP ? 'Chơi chung 2–4 người trên cùng 1 máy tính' : 'Chơi chung 2 người trên cùng 1 máy tính')
          : (maxOnline > 2 ? 'Tạo hoặc nhập mã vào thẳng phòng Online 2–4 người!' : 'Tạo hoặc nhập mã vào thẳng phòng Online 2 người!'));
      return '<button type="button" class="' + cls + '" data-launch-mode="' + mId + '" title="' + tip + '">' + m.icon + '<span>' + lbl + '</span></button>';
    }).join('');

    card.innerHTML =
      '<div class="card-art">' + artHtml +
        (DuoArena.capabilities[g.id].random ? '<button class="card-match" type="button">Ghép ngẫu nhiên</button>' : '') +
        '<div class="card-badges-top">' +
          '<div class="card-badges-left">' +
            '<button type="button" class="card-world-pill" aria-label="Thông tin ' + shortTitle + '" aria-controls="info-' + g.id + '" aria-expanded="false">' + g.categoryLabel + ' <span aria-hidden="true">ⓘ</span></button>' +
            '<span class="card-progress-pill hidden"></span>' +
          '</div>' +
          '<button type="button" class="card-fav-btn" data-fav-id="' + g.id + '" aria-label="Yêu thích">♡</button>' +
        '</div>' +
      '</div>' +
      '<div class="card-body">' +
        '<div class="card-title-row">' +
          '<div class="card-title-left"><h3>' + shortTitle + '</h3></div>' +
          '<span class="card-players-tag"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M18 14q4 1 4 6"/></svg> ' + ((g.hasAI || g.modes.includes('solo')) ? '1–' : (maxOnline > 2 || isFourP ? '2–' : '')) + (maxOnline > 2 || isFourP ? '4' : '2') + '</span>' +
        '</div>' +
        '<p class="card-desc" id="info-' + g.id + '">' + g.desc + '</p>' +
        '<div class="card-modes">' + modesHtml + '</div>' +
      '</div>';

    var matchBtn = card.querySelector('.card-match');
    if (matchBtn) matchBtn.onclick = function (e) {
      e.stopPropagation();
      DuoArena.SFX.click();
      openMatchmaking(g.id);
    };
    var infoBtn = card.querySelector('.card-world-pill');
    infoBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      infoBtn.setAttribute('aria-expanded', String(card.classList.toggle('show-info')));
    });
    card.querySelector('.card-desc').addEventListener('click', function (event) {
      event.stopPropagation();
    });
    var favBtn = card.querySelector('[data-fav-id]');
    var progPill = card.querySelector('.card-progress-pill');
    var entry = { card: card, favBtn: favBtn, progPill: progPill };
    hubCardCache[g.id] = entry;
    syncCardDynamicState(entry, g, isFav);

    var prefetchTimer;
    card.addEventListener('pointerenter', function (event) {
      if (handheld || event.pointerType === 'touch' || navigator.connection?.saveData || !DuoArena.Modules || DuoArena.Modules.isLoaded(g.id)) return;
      prefetchTimer = setTimeout(function () { DuoArena.Modules.prefetch(g.id); }, 180);
    });
    card.addEventListener('pointerleave', function () { clearTimeout(prefetchTimer); });
    card.addEventListener('click', function () {
      DuoArena.SFX.click();
      openMatchmaking(g.id);
    });
    card.addEventListener('keydown', function (e) {
      if (e.target !== card || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      card.click();
    });

    if (favBtn) {
      favBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!DuoArena.Store) return;
        var added = DuoArena.Store.toggleFav(g.id);
        DuoArena.SFX.click();
        DuoArena.toast(added ? ('♥ Đã lưu ' + g.title + ' vào Yêu thích!') : ('Đã bỏ ' + g.title + ' khỏi Yêu thích.'));
        var curFavs = DuoArena.Store.getFavs();
        if (favCountEl) favCountEl.textContent = String(curFavs.length);
        syncCardDynamicState(entry, g, added);
        if (activeCategory === 'fav') renderHub();
      });
    }

    card.querySelectorAll('[data-launch-mode]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        DuoArena.SFX.click();
        launchGame(g.id, btn.dataset.launchMode);
      });
    });

    return card;
  }

  function renderHubMoreBar(listLen, shownLen, isSearching) {
    if (!hubMoreWrap) return;
    var remaining = listLen - shownLen;
    if (isSearching || listLen <= INITIAL_VISIBLE) {
      hubMoreWrap.classList.add('hidden');
      hubMoreWrap.innerHTML = '';
      return;
    }
    hubMoreWrap.classList.remove('hidden');
    hubMoreWrap.innerHTML =
      '<div class="hub-more-actions">' +
        (remaining > 0
          ? '<button type="button" class="btn-load-more" id="btn-hub-more">' +
              '<span>Xem thêm (' + Math.min(STEP_VISIBLE, remaining) + '/' + remaining + ')</span>' +
              '<svg viewBox="0 0 18 18" fill="none"><path d="M4.5 7l4.5 4.5L13.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>'
          : '') +
        (shownLen > INITIAL_VISIBLE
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

  function renderHub() {
    var favs = DuoArena.Store ? DuoArena.Store.getFavs() : [];
    var favMap = {};
    for (var fi = 0; fi < favs.length; fi++) favMap[favs[fi]] = true;
    if (favCountEl) favCountEl.textContent = String(favs.length);
    syncPlayStat();
    renderRecentStrip();

    var list = filteredGames();
    var normQ = normalizeVi(searchQuery);
    var isSearching = !!normQ;
    var shown = isSearching ? list : list.slice(0, visibleCount);
    var filterKey = activeCategory + '|' + normQ;

    if (shown.length === 0) {
      renderedHubIds = [];
      lastHubFilterKey = filterKey;
      gamesGrid.innerHTML =
        '<div class="hub-empty">' +
          '<strong>' + (activeCategory === 'fav' ? 'Bạn chưa thả tim trò chơi nào' : 'Không tìm thấy trò chơi phù hợp') + '</strong>' +
          '<span>' + (activeCategory === 'fav' ? 'Bấm biểu tượng ♥ ở góc phải thẻ game để lưu vào danh sách Yêu thích.' : ('Thử từ khóa khác hoặc bấm nút xóa để xem đủ ' + DuoArena.GAMES.length + ' trò chơi.')) + '</span>' +
        '</div>';
      if (hubMoreWrap) { hubMoreWrap.classList.add('hidden'); hubMoreWrap.innerHTML = ''; }
      return;
    }

    // Fast-path incremental append on "Xem thêm" or in-place sync when filter didn't change
    var canAppendOnly = (filterKey === lastHubFilterKey) && renderedHubIds.length > 0 && shown.length >= renderedHubIds.length;
    if (canAppendOnly) {
      for (var k = 0; k < renderedHubIds.length; k++) {
        if (shown[k].id !== renderedHubIds[k]) { canAppendOnly = false; break; }
      }
    }

    if (canAppendOnly) {
      // Sync dynamic badges (stars/wins/favs) on existing cards in O(n) without touching DOM structure
      for (var u = 0; u < renderedHubIds.length; u++) {
        var gu = shown[u];
        if (hubCardCache[gu.id]) syncCardDynamicState(hubCardCache[gu.id], gu, !!favMap[gu.id]);
      }
      if (shown.length > renderedHubIds.length) {
        var addFrag = document.createDocumentFragment();
        for (var a = renderedHubIds.length; a < shown.length; a++) {
          var ga = shown[a];
          addFrag.appendChild(getOrCreateHubCard(ga, !!favMap[ga.id]));
          renderedHubIds.push(ga.id);
        }
        gamesGrid.appendChild(addFrag);
      }
    } else {
      gamesGrid.textContent = '';
      var hubFrag = document.createDocumentFragment();
      renderedHubIds = [];
      for (var i = 0; i < shown.length; i++) {
        var g = shown[i];
        hubFrag.appendChild(getOrCreateHubCard(g, !!favMap[g.id]));
        renderedHubIds.push(g.id);
      }
      gamesGrid.appendChild(hubFrag);
      lastHubFilterKey = filterKey;
    }

    renderHubMoreBar(list.length, shown.length, isSearching);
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
    if (!el || document.hidden) return;
    fpsFrames = 0; fpsLast = performance.now();
    function tickFps(now) {
      if (!currentGameId || document.hidden || (DuoArena.Pause && DuoArena.Pause.isPaused())) {
        stopFpsMeter();
        return;
      }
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
    if (pauseModal) pauseModal.classList.add('hidden');
    mountToken++;
    if (DuoArena.TurnRandomizer && typeof DuoArena.TurnRandomizer.cancel === 'function') {
      DuoArena.TurnRandomizer.cancel();
    }
    if (currentInstance && typeof currentInstance.destroy === 'function') {
      try { currentInstance.destroy(); } catch (e) {}
    }
    if (currentGameId) {
      DuoArena.SFX.stopRingtone();
      DuoArena.SFX.stopRingback();
      DuoArena.SFX.stopEffects();
    }
    currentInstance = null;
    if (DuoArena.Pause) DuoArena.Pause.reset();
    stageContainer.innerHTML = '';
    if (!keepNet) {
      DuoArena.Net.onMessage(null); DuoArena.Net.onClose(null); DuoArena.Net.onStatus(null); DuoArena.Net.disconnect(true);
    }
  }

  var lobbyScroll = 0;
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
    window.scrollTo(0, lobbyScroll);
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
    var maxOn = DuoArena.getOnlineMaxPlayers ? DuoArena.getOnlineMaxPlayers(meta.id) : 2;
    ingameModeSwitch.innerHTML = meta.modes.map(function (mId) {
      var m = DuoArena.MODES[mId];
      var lbl = mId === 'online' ? (maxOn > 2 ? 'Bạn bè 2–4' : 'Bạn bè 2P') : (meta.id==='xich'?'Tập leo':m.label);
      return '<button type="button" class="mode-switch-btn' + (mId === activeMode ? ' active' : '') + '" data-sw="' + mId + '">' + m.icon + '<span>' + lbl + '</span></button>';
    }).join('');
    ingameModeSwitch.querySelectorAll('[data-sw]').forEach(function (btn) {
      btn.onclick = function () {
        btn.blur();
        var targetMode = btn.dataset.sw;
        if (targetMode === currentMode && (targetMode !== 'online' || DuoArena.Net.connected)) {
          if (targetMode === 'online') DuoArena.toast('Đang chơi trong phòng ' + DuoArena.Net.code);
          return;
        }
        DuoArena.SFX.click();
        launchGame(meta.id, targetMode);
      };
    });
  }

  // Screen size alone cannot distinguish a tablet from a resized PC window.
  var ua = navigator.userAgent;
  var desktopOnlyNotice = document.getElementById('pc-notice');
  var handheld = navigator.userAgentData?.mobile ||
    navigator.userAgentData?.formFactors?.includes('Tablet') ||
    /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk\/|Kindle|IEMobile|Opera Mini/i.test(ua) ||
    (navigator.maxTouchPoints > 1 && /MacIntel|Macintosh/.test(navigator.platform + ua)) ||
    (navigator.maxTouchPoints > 0 &&
      matchMedia('(pointer: coarse) and (hover: none)').matches && !matchMedia('(any-pointer: fine)').matches);

  function requireDesktop() {
    if (!handheld) return true;
    if (!gamesGrid.childElementCount) renderHub();
    if (!desktopOnlyNotice.open) desktopOnlyNotice.showModal();
    return false;
  }

  function startMountedGame(gameId, mode, netMeta, navOpts) {
    if (!requireDesktop()) return;
    var meta = DuoArena.findGameMeta(gameId);
    if (!meta) {
      if (netMeta) DuoArena.Net.disconnect(true);
      DuoArena.toast('Game này không còn trong thư viện.', true);
      return;
    }
    if (!meta.modes.includes(mode) || (mode==='online' && !netMeta)) return openOnlineModal(meta.id,'');
    var wasInGame = !!currentGameId;
    if (!wasInGame) lobbyScroll = window.scrollY;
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
    if (ingameWorldBadge) {
      var wm = DuoArena.WORLDS[meta.world] || { icon: '🕹️', label: 'Arcade' };
      ingameWorldBadge.textContent = wm.icon + ' ' + wm.label;
      ingameWorldBadge.classList.remove('hidden');
    }
    hubView.classList.add('hidden');
    stageView.classList.remove('hidden');
    window.scrollTo(0, 0);
    quickJoinBox.classList.add('hidden');
    ingameBar.classList.remove('hidden');
    if (btnIngameShare) btnIngameShare.classList.remove('hidden');
    if (btnIngamePause) btnIngamePause.classList.add('hidden');
    btnIngameRestart.classList.add('hidden');

    ingameDot.style.background = meta.accent;
    ingameDot.style.color = meta.accent;
    ingameTitle.textContent = meta.title;
    renderIngameModeSwitch(meta, mode);

    var seatIdx = (netMeta && typeof netMeta.seatIndex === 'number') ? netMeta.seatIndex : (DuoArena.Net ? DuoArena.Net.seatIndex : 0);
    var pCount = (netMeta && typeof netMeta.playerCount === 'number') ? netMeta.playerCount : (DuoArena.Net ? DuoArena.Net.playerCount : 2);
    var opts = {
      mode: mode,
      netRole: netMeta ? netMeta.role : null,
      roomCode: netMeta ? netMeta.code : null,
      seatIndex: seatIdx,
      botCount: meta.id==='liarsbar' ? DuoArena.Net.peers?.[0]?.bots||0 : 0,
      playerCount: pCount
    };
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
      var pcTag = DuoArena.Net.playerCount > 2 ? (' · ' + DuoArena.Net.playerCount + 'P') : '';
      netHudLbl.textContent = (isP2P ? 'P2P' : 'Relay') + pcTag + ms;
    }
    if (mode === 'online') {
      if (DuoArena.Comms) DuoArena.Comms.openSession(netMeta ? netMeta.code : DuoArena.Net.code, netMeta ? netMeta.role : DuoArena.Net.role);
      DuoArena.Net.onTransport(refreshNetHud);
      refreshNetHud(DuoArena.Net.transport, DuoArena.Net.pingMs);
      DuoArena.Net.onStatus(function (state, msg) {
        if (state === 'reconnecting') DuoArena.toast('📶 ' + (msg || 'Đang tự kết nối lại...'), true);
        else if (state === 'connected') DuoArena.toast('✅ ' + (msg || 'Đã khôi phục kết nối!'));
      });
      DuoArena.Net.onPeerLeft(function (leftSeat) {
        DuoArena.toast('⚠️ Khách ' + leftSeat + ' vừa rời khỏi phòng.', true);
        if (DuoArena.Comms && DuoArena.Comms.refreshMembers) DuoArena.Comms.refreshMembers();
      });
      DuoArena.Net.onClose(function (reason) {
        DuoArena.toast(reason || 'Phòng đã đóng hoặc mất kết nối với Chủ phòng.', true);
        if (DuoArena.Comms) DuoArena.Comms.closeSession();
        if (currentMode === 'online' && currentGameId === meta.id) {
          showHub(false);
        }
      });
    } else {
      if (DuoArena.Comms) DuoArena.Comms.closeSession();
    }

    var fnName = FACTORY_NAMES[meta.id];
    var myToken = mountToken;

    function showMountError(message) {
      if (myToken !== mountToken) return;
      if (DuoArena.BGM) DuoArena.BGM.stop();
      if (DuoArena.Pause) DuoArena.Pause.reset();
      stageContainer.innerHTML =
        '<div class="stage-loading" role="status">' +
          '<strong>Không mở được ' + meta.title + '</strong>' +
          '<span>' + message + '</span>' +
          '<button type="button" class="btn-primary" id="btn-retry-module">Thử lại</button>' +
        '</div>';
      stageContainer.querySelector('#btn-retry-module').onclick = function () {
        if (mode === 'online' && !DuoArena.Net.connected) openOnlineModal(meta.id, '');
        else startMountedGame(meta.id, mode, netMeta, { replaceHistory: true });
      };
    }

    function mountNow() {
      if (myToken !== mountToken) return;
      var fn = DuoArena[fnName];
      if (typeof fn !== 'function') {
        if (DuoArena.Modules) DuoArena.Modules.invalidate(meta.id);
        showMountError('Mô-đun đã tải nhưng trò chơi chưa sẵn sàng.');
        return;
      }
      stageContainer.replaceChildren();
      if (DuoArena.Pause) DuoArena.Pause.setActive(true, mode, meta.id);
      try {
        currentInstance = fn(stageContainer, opts);
      } catch (error) {
        console.error('Không khởi tạo được ' + meta.id, error);
        showMountError('Trò chơi gặp lỗi khi khởi tạo.');
        return;
      }
      if (btnIngamePause) btnIngamePause.classList.remove('hidden');
      btnIngameRestart.classList.remove('hidden');
      if (DuoArena.BGM) DuoArena.BGM.play(meta.id);
      if (DuoArena.Store) {
        DuoArena.Store.pushRecent(meta.id);
        DuoArena.Store.incPlayCount();
      }
      startFpsMeter();
    }

    if (typeof DuoArena[fnName] === 'function' || !DuoArena.Modules) {
      mountNow();
    } else {
      stageContainer.innerHTML =
        '<div class="stage-loading stage-opening" role="status">' +
          waitingArt(meta) + '<strong>' + meta.title + '</strong>' +
          (meta.id==='xich'?'<span>Đang dựng bảy tầng trời…</span></div>':'<span>Đang mở trò chơi…</span></div>');
      DuoArena.Modules.load(meta.id).then(mountNow, function () {
        showMountError('Hãy kiểm tra kết nối rồi bấm Thử lại.');
      });
    }
  }

  function launchGame(gameId, mode) {
    var meta = DuoArena.getGameMeta(gameId);
    var resolved = mode || meta.defaultMode;
    if (!meta.modes.includes(resolved)) return DuoArena.toast('Chế độ này không được hỗ trợ.',true);
    if (resolved === 'online') { openOnlineModal(meta.id, ''); return; }
    startMountedGame(meta.id, resolved, null);
  }

  /* ONLINE MODAL */
  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (ch) {
      return ch === '&' ? '&amp;' : (ch === '<' ? '&lt;' : (ch === '>' ? '&gt;' : (ch === '"' ? '&quot;' : '&#39;')));
    });
  }

  function renderLobbyRosterUI(el, peers, maxP, mySeat) {
    if (!el) return;
    var list = Array.isArray(peers) ? peers : [];
    if (DuoArena.Net.gameId==='xich') {
      const mine=list.find(p=>p.seat===mySeat);
      if(mySeat)guestStatusText.textContent=mine?.ready?'Chờ chủ phòng khởi hành.':'Xác nhận khi bạn đã sẵn sàng.';
      el.innerHTML='<div class="wp-banner">BƯU TÁ TẦNG MÂY　 '+list.length+'/4</div>'+list.map(p=>
        '<div class="wp-member"><b>P'+(p.seat+1)+' · '+['Hồng Yến','Lam Phong','Tử Vân','Kim Ô'][p.seat]+(p.seat===mySeat?' (Bạn)':'')+
        '</b><span>'+(!p.seat?'Chủ phòng':p.ready?'Sẵn sàng':'Đang chờ')+'</span></div>').join('')+
        (mySeat?'<button class="btn-primary" data-pick="ready">'+(mine?.ready?'Bỏ sẵn sàng':'Sẵn sàng')+'</button>':'');
      if(mySeat) el.querySelector('button').onclick=()=>DuoArena.Net.changeClubSeat('ready');
      el.classList.remove('hidden');return;
    }
    if (DuoArena.Net.isClub()) {
      var mine = list.find(p=>p.seat===mySeat);
      if (mySeat && mine) guestStatusText.textContent = mine.ready ? 'Đã sẵn sàng · Chờ chủ phòng bắt đầu.' : 'Chọn nhân vật rồi bấm Sẵn sàng.';
      var names = ['Cáo','Gấu trúc','Husky','Hổ'];
      var team = DuoArena.Net.gameId==='sanphui';
      el.innerHTML = '<b>Đội hình · '+list.length+'/4</b>'+list.map(p=>{
        var face = p.face??p.seat;
        var side = (p.team??p.seat%2) ? 'Xanh' : 'Đỏ';
        return '<div class="club-seat"><span class="club-face face'+face+'"></span><div class="club-name"><strong>'+names[face]+
          (p.seat===mySeat?' · Bạn':'')+'</strong><span>P'+(p.seat+1)+(team?' · Đội '+side:'')+'</span></div>'+
          '<i class="paint'+(p.color??p.seat)+'"></i><small class="'+(!p.seat||p.ready?'ready':'')+'">'+
          (!p.seat?'Chủ phòng':p.ready?'Sẵn sàng':'Đang chọn')+'</small></div>';
      }).join('')+'<div class="club-pick"><button data-pick="face">Nhân vật</button><button data-pick="color">Màu</button>'+
          (team?'<button data-pick="team">Đổi đội</button>':'')+'</div>'+
          (team?'<div class="club-pick"><button '+(mySeat?'disabled':'data-pick="field"')+'>'+['Sân cỏ','Phố đêm','Bãi biển'][list[0]?.field||0]+'</button><small>'+(list.length<=2?'Khác đội đấu 1v1 · Cùng đội đấu AI':'Tự cân bằng 2v2')+'</small></div>':'')+
          (mySeat?'<button class="btn-primary" data-pick="ready">'+(mine?.ready?'Bỏ sẵn sàng':'Sẵn sàng')+'</button>':'');
      el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>DuoArena.Net.changeClubSeat(b.dataset.pick));
      el.classList.remove('hidden'); return;
    }
    var mine=list.find(p=>p.seat===mySeat);
    if(mySeat)guestStatusText.textContent=mine?.ready?'Đã sẵn sàng · Chờ chủ phòng bắt đầu.':'Bấm Sẵn sàng để xác nhận.';
    var html = '<div class="lobby-roster-head"><span>Trong phòng (' + list.length + '/' + maxP + ')</span><span>Phòng riêng</span></div>';
    for (var s = 0; s < maxP; s++) {
      var found = list.find(function (p) { return p.seat === s; });
      if (found) {
        var isMe = found.seat === mySeat;
        html += '<div class="lobby-slot filled"><span>' + (s === 0 ? '👑 ' : '🎮 ') + escapeHtml(found.name) + (isMe ? ' (Bạn)' : '') + '</span><span class="lobby-slot-ok">' + (!s?'Chủ phòng':found.ready?'Sẵn sàng':'Đang chờ')+'</span></div>';
      } else {
        if (DuoArena.Net.gameId === 'liarsbar' && s>=4-(list[0]?.bots||0)) {
          html += '<div class="lobby-slot empty"><span>Ghế trống #' + (s+1) + '</span><span>Bot sẽ ngồi thay</span></div>';
          continue;
        }
        html += '<div class="lobby-slot empty"><span>Ghế trống #' + (s + 1) + '</span><span>Đang chờ...</span></div>';
      }
    }
    if(mySeat) html+='<button class="btn-primary btn-full" data-pick="ready">'+(mine?.ready?'Bỏ sẵn sàng':'Sẵn sàng')+'</button>';
    else if(DuoArena.Net.gameId==='liarsbar'&&list.length<4)html+='<button class="btn-secondary" data-pick="bots">Bot ghế trống · '+(list[0]?.bots||0)+' / '+(4-list.length)+' · Thay đổi</button>';
    el.innerHTML=html;
    el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>DuoArena.Net.changeClubSeat(b.dataset.pick));
    el.classList.remove('hidden');
  }

  function lobbyStep(step) {
    onlineModal.dataset.step = step;
    onlineModal.querySelector('.online-card').scrollTop = 0;
    if (step !== 'choose') guestRoomInput.blur();
  }

  function resetOnlineModalUI() {
    lobbyStep('choose');
    hostIdleView.classList.remove('hidden'); hostActiveView.classList.add('hidden');
    hostRoomCodeEl.textContent = '------'; guestStatusEl.classList.add('hidden');
    if (hostLobbyRoster) { hostLobbyRoster.classList.add('hidden'); hostLobbyRoster.innerHTML = ''; }
    if (guestLobbyRoster) { guestLobbyRoster.classList.add('hidden'); guestLobbyRoster.innerHTML = ''; }
    if (btnHostStartMatch) { btnHostStartMatch.classList.add('hidden'); btnHostStartMatch.disabled = true; }
    onlineErrorEl.classList.add('hidden'); onlineErrorEl.textContent = '';
    btnCreateRoom.disabled = false; btnJoinRoom.disabled = false;
  }

  function showOnlineError(msg) {
    lobbyStep('choose');
    guestLobbyRoster.classList.add('hidden');
    if (!DuoArena.Net.isInRoom() && DuoArena.Comms) DuoArena.Comms.closeSession();
    onlineErrorEl.textContent = msg; onlineErrorEl.classList.remove('hidden');
    guestStatusEl.classList.add('hidden');
    btnCreateRoom.disabled = false; btnJoinRoom.disabled = false;
  }

  function openOnlineModal(gameId, prefillCode) {
    if (!requireDesktop()) return;
    pendingOnlineGameId = gameId || 'firewater';
    var alreadyOpen = !onlineModal.classList.contains('hidden');
    var tipEl = document.getElementById('online-modal-tip');
    if (gameId) {
      if (DuoArena.Modules) DuoArena.Modules.prefetch(pendingOnlineGameId);
      var meta = DuoArena.getGameMeta(pendingOnlineGameId);
      var maxOn = DuoArena.getOnlineMaxPlayers ? DuoArena.getOnlineMaxPlayers(meta.id) : 2;
      onlineGameTag.textContent = maxOn > 2 ? 'ONLINE · 2–4 NGƯỜI' : 'ONLINE · 2 NGƯỜI';
      onlineModalTitle.textContent = meta.title;
      if (tipEl) tipEl.textContent = 'Mời bạn bằng mã hoặc liên kết. Chủ phòng bắt đầu khi mọi người sẵn sàng.';
    } else {
      onlineGameTag.textContent = 'CHƠI CÙNG BẠN';
      onlineModalTitle.textContent = 'Vào phòng bằng mã';
      if (tipEl) tipEl.textContent = 'Dán liên kết mời hoặc nhập mã gồm 6 ký tự.';
    }
    onlineModal.classList.toggle('join-only', !gameId);
    resetOnlineModalUI();
    guestRoomInput.value = DuoArena.cleanCode(prefillCode || '');
    onlineModal.classList.remove('hidden');
    if (!gameId && !prefillCode) guestRoomInput.focus();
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
    var shouldDrop = !!(cancelPending && !DuoArena.Net.connected);
    if (shouldDrop) {
      if (DuoArena.Comms) DuoArena.Comms.closeSession();
      DuoArena.Net.disconnect(true);
    }
    if (!fromPop && window.history.state && window.history.state.duoView === 'modal' && window.history.state.modal === 'online') {
      onlineModal.classList.add('hidden');
      window.history.back();
      return;
    }
    onlineModal.classList.add('hidden');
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
        (guide.tip ? '<div class="game-guide-row"><strong>💡 Mẹo PC:</strong> ' + guide.tip + '</div>' : '');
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
        pauseOnlineNote.textContent = currentGameId==='sos'?'Đồng hồ dừng đến khi cả hai đóng menu. Chủ phòng có thể chọn lại chương.':'Đang ở chế độ Online — trận đấu vẫn chạy trực tiếp để tránh lệch đồng bộ với đối thủ.';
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

  function renderTrophiesModal() {
    if (!trophiesBody || !DuoArena.Progress) return;
    var db = DuoArena.Progress.getAll();
    var gamesObj = (db && db.games) || {};
    var totStars = 0, totWins = 0, totPlayed = 0, achs = [];
    var campaignRows = [];
    var CAMP_MAX = { sos:15, suanha: 15, firewater: 96, overcooked: 27, goldminer: 18, bomberman: 18, feedcups: 15, granny: 9, neonkart: 12 };

    DuoArena.GAMES.forEach(function (g) {
      var sm = DuoArena.Progress.getSummary(g.id);
      totStars += sm.stars; totWins += sm.wins; totPlayed += sm.played;
      var entry = gamesObj[g.id];
      if (entry && entry.achievements) {
        for (var ak in entry.achievements) {
          achs.push({ game: g.title, title: entry.achievements[ak].title || ak });
        }
      }
      if (CAMP_MAX[g.id] || sm.stars > 0 || sm.wins > 0) {
        campaignRows.push({
          title: g.title, stars: sm.stars, maxStars: CAMP_MAX[g.id] || 0,
          wins: sm.wins, bestScore: sm.bestScore
        });
      }
    });
    var totalPlaysGlobal = DuoArena.Store ? DuoArena.Store.getPlayCount() : totPlayed;

    var html =
      '<div class="result-stats-grid" style="margin-top:0">' +
        '<div class="result-stat"><span>Tổng lượt chơi</span><strong style="color:#38bdf8">' + totalPlaysGlobal + '</strong></div>' +
        '<div class="result-stat"><span>Tổng sao chiến dịch</span><strong style="color:#fde047">★ ' + totStars + '</strong></div>' +
        '<div class="result-stat"><span>Trận thắng ghi nhận</span><strong style="color:#4ade80">🏆 ' + totWins + '</strong></div>' +
        '<div class="result-stat"><span>Huy hiệu thành tựu</span><strong style="color:#c084fc">🏅 ' + achs.length + '</strong></div>' +
      '</div>';

    campaignRows.sort(function (a, b) {
      return (b.stars - a.stars) || (b.wins - a.wins) || (b.bestScore - a.bestScore);
    });
    html += '<div class="trophy-sec-title">Tiến độ các trò chơi (' + campaignRows.length + ')</div><div class="trophy-grid">';
    campaignRows.forEach(function (row) {
      var rightTxt = row.maxStars > 0
        ? ('★ ' + row.stars + '/' + row.maxStars)
        : (row.wins > 0 ? ('🏆 ' + row.wins + ' thắng') : ('Điểm: ' + row.bestScore));
      html += '<div class="trophy-row"><span>' + row.title + '</span><strong>' + rightTxt + '</strong></div>';
    });
    html += '</div>';

    html += '<div class="trophy-sec-title" style="margin-top:12px">Huy hiệu đã mở khóa</div>';
    if (achs.length === 0) {
      html += '<p class="trophy-empty">Thắng các màn chiến dịch hoặc vô địch Grand Prix để mở khóa huy hiệu.</p>';
    } else {
      html += '<div class="trophy-ach-list">' + achs.map(function (a) {
        return '<div class="trophy-ach-item"><span>🏅</span><div><strong>' + a.title + '</strong><small>' + a.game + '</small></div></div>';
      }).join('') + '</div>';
    }
    trophiesBody.innerHTML = html;
  }

  function openTrophiesModal() {
    if (!trophiesModal) return;
    renderTrophiesModal();
    trophiesModal.classList.remove('hidden');
  }
  function closeTrophiesModal() {
    if (!trophiesModal) return;
    trophiesModal.classList.add('hidden');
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
    if (!requireDesktop()) return;
    var meta = gameId ? DuoArena.findGameMeta(gameId) : null;
    if (meta && !DuoArena.capabilities[meta.id].random) {
      DuoArena.toast('Game chưa hỗ trợ ghép trận.',true);
      return;
    }
    const duoOnly=meta?.id==='sos';
    btnMmPlayAi.classList.toggle('hidden',duoOnly);
    mmTargetGameId = meta ? meta.id : null;
    var alreadyOpen = !mmModal.classList.contains('hidden');

    stopMmTimer();
    DuoArena.Net.cancelMatchmaking();
    mmElapsedSec = 0;
    mmPromptShown = false;

    if (meta) {
      if (DuoArena.Modules) DuoArena.Modules.prefetch(meta.id);
      mmEyebrow.textContent = 'GHÉP TRẬN NGẪU NHIÊN';
      mmModalTitle.textContent = meta.title;
      mmSubEl.textContent = 'Bạn sẽ vào trận ngay khi có đối thủ.';
      if (duoOnly) {
        mmSubEl.textContent='Đang tìm đồng đội trên máy khác. Chọn vai sau khi ghép.';
        mmPromptDesc.textContent='Chỉ ghép với người thật.';
      } else if (meta.hasAI) {
        btnMmPlayAi.textContent = '🤖 Chơi với AI ngay';
        btnMmAiLater.textContent = '🤖 Chuyển sang chơi với AI';
        mmPromptDesc.textContent = 'Bạn có muốn đấu với AI luôn không, hay vẫn tiếp tục chờ ghép người thật?';
      } else {
        btnMmPlayAi.textContent = '👥 Chơi Chung 1 máy ngay';
        btnMmAiLater.textContent = '👥 Chuyển sang Chung 1 máy';
        mmPromptDesc.textContent = meta.title + ' là game phối hợp 2 người — bạn muốn chơi Chung 1 máy ngay hay tiếp tục chờ ghép trận?';
      }
    } else {
      mmEyebrow.textContent = 'GHÉP TRẬN NGẪU NHIÊN · MỌI TRÒ CHƠI';
      mmModalTitle.textContent = 'Tìm đối thủ';
      mmSubEl.textContent = 'Hệ thống sẽ chọn một game hỗ trợ chơi online.';
      btnMmPlayAi.textContent = '🤖 Bốc game & chơi với AI';
      btnMmAiLater.textContent = '🤖 Bốc game & chơi với AI';
      mmPromptDesc.textContent = 'Bạn có muốn bốc ngẫu nhiên 1 game để đấu với AI ngay không, hay tiếp tục chờ ghép người thật?';
    }

    mmRadarIco.innerHTML = waitingArt(meta);
    btnMmKeepWait.textContent = 'Tiếp tục chờ';
    mmTimerEl.textContent = '00:00';
    mmStatusEl.textContent = duoOnly ? 'Đang tìm đồng đội trực tuyến...' : 'Đang tìm đối thủ trực tuyến...';
    mmAiPrompt.classList.add('hidden');
    mmErrorEl.classList.add('hidden');
    mmErrorEl.textContent = '';
    btnMmAiLater.classList.add('hidden');

    mmModal.classList.remove('hidden');
    mmModal.querySelector('.mm-card').scrollTop = 0;
    btnMmCancel.focus({ preventScroll: true });
    if (!alreadyOpen) {
      pushNavState({ duoView: 'modal', modal: 'matchmaking' }, 'modal-matchmaking');
    }

    var startedAt = performance.now();
    mmTickInterval = setInterval(function () {
      mmElapsedSec = Math.floor((performance.now() - startedAt) / 1000);
      mmTimerEl.textContent = formatMmClock(mmElapsedSec);
      if (!duoOnly && mmElapsedSec >= 30 && !mmPromptShown) {
        mmPromptShown = true;
        mmPromptTitle.textContent = 'Đã chờ 30 giây — Chưa thấy đối thủ';
        mmAiPrompt.classList.remove('hidden');
        if (!document.hidden) DuoArena.SFX.chat();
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
        stopMmTimer();
        DuoArena.Net.cancelMatchmaking();
        mmStatusEl.textContent = 'Tìm trận đã dừng';
        mmSubEl.textContent = 'Kiểm tra kết nối rồi thử lại.';
        btnMmKeepWait.textContent = 'Thử lại';
        btnMmAiLater.classList.add('hidden');
        mmErrorEl.textContent = msg;
        mmErrorEl.classList.remove('hidden');
        mmPromptShown = true;
        mmPromptTitle.textContent = duoOnly ? 'Chưa kết nối được' : 'Chọn cách tiếp tục';
        mmPromptDesc.textContent = duoOnly?'Thử tìm lại đồng đội hoặc quay về tạo phòng riêng.':'Bạn có thể chơi ngoại tuyến hoặc tìm lại đối thủ.';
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
    if(mmTargetGameId==='sos')return;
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
    DuoArena.toast((targetMeta.hasAI ? '🤖 Chơi với AI: ' : '👥 Chung 1 máy: ') + targetMeta.title + '!');
    startMountedGame(targetMeta.id, targetMode, null, { replaceHistory: true });
  }

  if (btnCloseMm) btnCloseMm.onclick = function () { closeMatchmaking(true, false); };
  if (btnMmCancel) btnMmCancel.onclick = function () { closeMatchmaking(true, false); };
  if (btnMmPlayAi) btnMmPlayAi.onclick = function () { btnMmPlayAi.blur(); launchAiFromMatchmaking(); };
  if (btnMmAiLater) btnMmAiLater.onclick = function () { btnMmAiLater.blur(); launchAiFromMatchmaking(); };
  if (btnMmKeepWait) {
    btnMmKeepWait.onclick = function () {
      btnMmKeepWait.blur();
      if (!mmErrorEl.classList.contains('hidden')) {
        openMatchmaking(mmTargetGameId);
        return;
      }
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
    if (!requireDesktop()) return;
    var lastRosterCount = 1;
    onlineErrorEl.classList.add('hidden');
    lobbyStep('host');
    btnCreateRoom.disabled = true;
    hostIdleView.classList.add('hidden'); hostActiveView.classList.remove('hidden');
    hostRoomCodeEl.textContent = '...';
    [btnShareRoom, btnCopyCode, btnCopyLink].forEach(function (btn) { if (btn) btn.disabled = true; });
    hostStatusEl.className = 'online-status-line';
    hostStatusEl.innerHTML = '<span class="spinner"></span><span>' +
      (preferredCode ? ('Đang khôi phục phòng <strong>' + preferredCode + '</strong>...') : 'Đang tạo mã phòng trên máy chủ đám mây...') +
      '</span>';

    var maxP = DuoArena.getOnlineMaxPlayers ? DuoArena.getOnlineMaxPlayers(pendingOnlineGameId) : 2;
    DuoArena.Net.createRoom(pendingOnlineGameId, {
      onReady: function (code, wasRestored) {
        hostRoomCodeEl.textContent = code;
        [btnShareRoom, btnCopyCode, btnCopyLink].forEach(function (btn) { if (btn) btn.disabled = false; });
        savePendingHostRoom(code, pendingOnlineGameId);
        hostStatusEl.className = 'online-status-line';
        hostStatusEl.textContent = 'Đang chờ bạn vào phòng…';
        renderLobbyRosterUI(hostLobbyRoster, DuoArena.Net._publicPeers(), maxP, 0);
        if (btnHostStartMatch) {
          btnHostStartMatch.classList.remove('hidden');
          btnHostStartMatch.disabled = true;
          btnHostStartMatch.textContent = '▶ Bắt đầu trận (cần ≥2 người)';
        }
        if (DuoArena.Comms) DuoArena.Comms.openSession(code, 'host');
        if (wasRestored) DuoArena.toast('✅ Đã giữ nguyên phòng ' + code + '!');
      },
      onRoster: function (peers, cap) {
        hostStatusEl.textContent = peers.length === 1 ? 'Đang chờ bạn vào phòng…' : 'Đã vào phòng · ' + peers.length + '/' + cap;
        renderLobbyRosterUI(hostLobbyRoster, peers, cap, 0);
        if (btnHostStartMatch) {
          btnHostStartMatch.classList.remove('hidden');
          btnHostStartMatch.disabled = !DuoArena.Net.clubReady();
          btnHostStartMatch.textContent = peers.length >= 2 && btnHostStartMatch.disabled ? 'Đợi bạn sẵn sàng' : peers.length >= 2
            ? ('▶ Bắt đầu trận (' + peers.length + '/' + cap + ' người)')
            : '▶ Bắt đầu trận (cần ≥2 người)';
        }
        if (peers.length > lastRosterCount) DuoArena.SFX.chat();
        lastRosterCount = peers.length;
        if (DuoArena.Comms && DuoArena.Comms.refreshMembers) DuoArena.Comms.refreshMembers();
      },
      onStatus: function (htmlMsg, level) {
        hostStatusEl.className = 'online-status-line' + (level === 'recovering' ? ' recovering' : '');
        hostStatusEl.innerHTML = '<span class="spinner"></span><span>' + htmlMsg + '</span>';
      },
      onConnected: function (info) {
        clearPendingHostRoom();
        closeOnlineModal(false, true); DuoArena.SFX.win(); DuoArena.toast('🚀 Đã vào trận (' + (info.playerCount || 2) + ' người)!');
        startMountedGame(info.gameId, 'online', info, { replaceHistory: true });
      },
      onError: function (msg) {
        clearPendingHostRoom();
        hostIdleView.classList.remove('hidden'); hostActiveView.classList.add('hidden');
        showOnlineError(msg);
      }
    }, preferredCode || null, { maxPlayers: maxP });
  }

  function triggerGuestJoin() {
    if (!requireDesktop()) return;
    if (btnJoinRoom.disabled || onlineModal.dataset.step !== 'choose') return;
    var code = DuoArena.cleanCode(guestRoomInput.value);
    guestRoomInput.value = code;
    if (code.length !== 6) {
      showOnlineError('Vui lòng nhập đủ 6 ký tự mã phòng (ví dụ: K7P4M2).');
      guestRoomInput.focus(); return;
    }
    onlineErrorEl.classList.add('hidden');
    lobbyStep('joining');
    btnJoinRoom.disabled = true;
    guestStatusEl.classList.remove('hidden');
    guestStatusText.textContent = 'Đang tìm phòng ' + code + '...';

    DuoArena.Net.joinRoom(code, pendingOnlineGameId, {
      onStatus: function (st) { guestStatusText.textContent = st; },
      onLobbyJoined: function (info) {
        var meta = DuoArena.getGameMeta(info.gameId);
        lobbyStep('guest');
        onlineModalTitle.textContent = meta.title;
        onlineGameTag.textContent = 'PHÒNG · ' + info.code;
        guestStatusText.textContent = DuoArena.Net.isClub() ? 'Chọn nhân vật rồi bấm Sẵn sàng.' : 'Chờ chủ phòng bắt đầu trận.';
        renderLobbyRosterUI(guestLobbyRoster, info.peers, info.maxPlayers, info.seatIndex);
        DuoArena.SFX.gem();
        if (DuoArena.Comms) DuoArena.Comms.openSession(info.code, 'guest');
      },
      onRoster: function (peers, cap) {
        renderLobbyRosterUI(guestLobbyRoster, peers, cap, DuoArena.Net.seatIndex);
        if (DuoArena.Comms && DuoArena.Comms.refreshMembers) DuoArena.Comms.refreshMembers();
      },
      onConnected: function (info) {
        closeOnlineModal(false, true); DuoArena.SFX.win(); DuoArena.toast('🚀 Vào trận ' + info.code + ' (' + (info.playerCount || 2) + ' người)!');
        startMountedGame(info.gameId, 'online', info, { replaceHistory: true });
      },
      onError: function (msg) { showOnlineError(msg); }
    });
  }

  btnCreateRoom.onclick = function () { triggerHostCreate(null); };
  if (btnHostStartMatch) {
    btnHostStartMatch.onclick = function () {
      btnHostStartMatch.blur();
      DuoArena.SFX.click();
      DuoArena.Net.startLobbyMatch();
    };
  }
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
    el.addEventListener('paste', function (event) {
      var raw = event.clipboardData && event.clipboardData.getData('text/plain');
      if (!raw) return;
      var match = raw.match(/(?:[?&]room=|#room[-/])([a-z0-9]{6})(?![a-z0-9])/i);
      var value = match ? match[1] : raw.trim().replace(/[\s-]+/g, '');
      if (!/^[a-z0-9]{6}$/i.test(value)) return;
      event.preventDefault();
      el.value = lastClean = value.toUpperCase();
    });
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
  function doQuickJoin() {
    if (!requireDesktop()) return;
    var code = DuoArena.cleanCode(quickRoomInput.value);
    openOnlineModal(null, code);
    if (code.length < 6) guestRoomInput.focus();
  }
  btnQuickJoin.onclick = doQuickJoin;
  quickRoomInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doQuickJoin(); } });

  /* GLOBAL CONTROLS & STREAMLINED SHORTCUTS (Esc / P / M / F / T) */
  filtersEl.querySelectorAll('[data-cat]').forEach(function (btn) {
    var category = btn.dataset.cat;
    if (category !== 'fav') {
      btn.querySelector('span').textContent = category === 'all' ? catalog.length :
        category === 'featured' ? featured.length : catalog.filter(g => g.category === category).length;
    }
    btn.onclick = function () {
      activeCategory = btn.dataset.cat;
      visibleCount = INITIAL_VISIBLE;
      filtersEl.querySelectorAll('[data-cat]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      DuoArena.SFX.click(); renderHub();
    };
  });

  var hubSearchKbd = document.getElementById('hub-search-kbd');
  var searchDebounceTimer = null;
  if (hubSearchInput) {
    hubSearchInput.addEventListener('input', function () {
      searchQuery = hubSearchInput.value || '';
      var hasVal = !!searchQuery.trim();
      if (hubSearchClear) hubSearchClear.classList.toggle('hidden', !hasVal);
      if (hubSearchKbd) hubSearchKbd.classList.toggle('hidden', hasVal);
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(function () { searchDebounceTimer = null; renderHub(); }, 65);
    });
  }
  if (hubSearchClear) {
    hubSearchClear.onclick = function () {
      clearTimeout(searchDebounceTimer);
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
  if (btnTrophies) {
    btnTrophies.onclick = function () {
      btnTrophies.blur();
      DuoArena.SFX.click();
      if (trophiesModal && trophiesModal.classList.contains('hidden')) openTrophiesModal();
      else closeTrophiesModal();
    };
  }
  var btnCloseTrophies = document.getElementById('btn-close-trophies');
  if (btnCloseTrophies) btnCloseTrophies.onclick = function () { DuoArena.SFX.click(); closeTrophiesModal(); };
  if (trophiesModal) {
    trophiesModal.addEventListener('click', function (e) { if (e.target === trophiesModal) closeTrophiesModal(); });
  }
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
      DuoArena.Settings.set('sfxVol',v);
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
    var resetArmed = false, resetProgressTimer;
    btnResetProgress.onclick = function () {
      btnResetProgress.blur();
      if (!resetArmed) {
        resetArmed = true;
        btnResetProgress.textContent = 'Bấm lại để xác nhận xóa';
        resetProgressTimer = setTimeout(function () { resetArmed = false; btnResetProgress.textContent = 'Xóa dữ liệu lưu'; }, 3500);
        return;
      }
      clearTimeout(resetProgressTimer);
      resetArmed = false;
      btnResetProgress.textContent = 'Xóa dữ liệu lưu';
      if (DuoArena.Progress) DuoArena.Progress.resetAll();
      if (DuoArena.Store && DuoArena.Store.resetPlayCount) DuoArena.Store.resetPlayCount();
      syncPlayStat();
      DuoArena.SFX.click();
      DuoArena.toast('Đã đặt lại dữ liệu tiến trình & kỷ lục.');
      if (!currentGameId) renderHub();
    };
  }

  if (DuoArena.Pause) DuoArena.Pause.onChange(function (open, canFreeze) {
    if (!currentInstance) return;
    if (open && canFreeze) stopFpsMeter();
    else if (!fpsRaf) startFpsMeter();
  });

  // Auto-pause offline games cleanly when switching browser tabs
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopFpsMeter();
    else if (currentInstance && (!DuoArena.Pause || !DuoArena.Pause.isPaused())) startFpsMeter();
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
      btnSound.blur();
      var muted = DuoArena.SFX.toggleMute();
      DuoArena.toast(muted ? '🔇 Đã tắt âm thanh' : 'Đã bật âm thanh');
    };
    btnSound.oncontextmenu = function (e) {
      e.preventDefault();
      var cur = DuoArena.SFX.getVolume();
      var nxt = cur > 0.7 ? 0.5 : (cur > 0.25 ? 0.22 : 0.88);
      DuoArena.Settings.set('sfxVol',nxt);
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
  var fullBtn = document.getElementById('btn-fullscreen');
  function syncFullButton() {
    var active = !!(document.fullscreenElement || document.webkitFullscreenElement);
    fullBtn.setAttribute('aria-pressed', String(active));
    fullBtn.title = active ? 'Thoát toàn màn hình (F)' : 'Toàn màn hình (F)';
    window.requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); });
  }
  fullBtn.onclick = async function () {
    fullBtn.blur();
    var root = document.documentElement;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      }
    } catch (err) {
      DuoArena.toast('Trình duyệt không cho phép mở toàn màn hình.', true);
    }
  };
  document.addEventListener('fullscreenchange', syncFullButton);
  document.addEventListener('webkitfullscreenchange', syncFullButton);

  // Wire Performance (Low-FX) toggle & Live Net HUD 1-tap P2P optimizer
  var btnPerf = document.getElementById('btn-perf');
  var btnPerfLabel = document.getElementById('btn-perf-label');
  function syncPerfBtn() {
    if (!btnPerf || !DuoArena.Perf) return;
    var low = !!DuoArena.Perf.lowFx;
    btnPerf.classList.toggle('active', low);
    if (btnPerf) btnPerf.setAttribute('aria-pressed', String(low));
    if (btnPerfLabel) btnPerfLabel.textContent = low ? 'MƯỢT' : 'HD';
  }
  syncPerfBtn();
  if (btnPerf && DuoArena.Perf) {
    btnPerf.onclick = function () {
      btnPerf.blur();
      var low = DuoArena.Perf.toggle();
      syncPerfBtn();
      DuoArena.SFX.click();
      DuoArena.toast(low ? '⚡ Đã bật chế độ Ưu tiên hiệu năng (Giảm hiệu ứng nặng)' : '✨ Đã bật chế độ Đồ Họa HD');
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
  onlineModal.addEventListener('click', function (e) { if (e.target === onlineModal) closeOnlineModal(true, false); });
  keysModal.addEventListener('click', function (e) { if (e.target === keysModal) closeKeysModal(false); });

  function syncRouteFromLocation(stateObj) {
    isHandlingPopstate = true;
    try {
      // Close any open modal when navigating via browser controls / hash change
      if (!onlineModal.classList.contains('hidden')) closeOnlineModal(true, true);
      if (!keysModal.classList.contains('hidden')) closeKeysModal(true);
      if (mmModal && !mmModal.classList.contains('hidden')) closeMatchmaking(true, true);
      if (trophiesModal && !trophiesModal.classList.contains('hidden')) closeTrophiesModal();
      if (settingsModal && !settingsModal.classList.contains('hidden')) closeSettingsModal();
      if (pauseModal && !pauseModal.classList.contains('hidden')) closePauseModal(true);

      var route = parseRouteFromLocation();
      if (desktopOnlyNotice.open) desktopOnlyNotice.close();

      if (route.type === 'room') {
        openOnlineModal(route.gameId, route.code);
        return;
      }
      if (route.type === 'game') {
        if (route.mode === 'online') {
          if(currentGameId===route.gameId && currentMode==='online' && DuoArena.Net.connected) return;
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
          if (stateObj.mode==='online' || !sMeta.modes.includes(stateObj.mode)) return openOnlineModal(sMeta.id,'');
          var sMode=stateObj.mode;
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
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
      (document.activeElement && document.activeElement.isContentEditable);

    if (desktopOnlyNotice.open || e.defaultPrevented || e.repeat || e.isComposing) return;
    if (e.key === 'Escape') {
      if (trophiesModal && !trophiesModal.classList.contains('hidden')) { closeTrophiesModal(); return; }
      if (settingsModal && !settingsModal.classList.contains('hidden')) { closeSettingsModal(); return; }
      if (!onlineModal.classList.contains('hidden')) { closeOnlineModal(true, false); return; }
      if (!keysModal.classList.contains('hidden')) { closeKeysModal(false); return; }
      if (mmModal && !mmModal.classList.contains('hidden')) { closeMatchmaking(true, false); return; }
      if (pauseModal && !pauseModal.classList.contains('hidden')) { closePauseModal(false); return; }
      if (currentGameId && currentInstance) { openPauseModal(false); return; }
      if (currentGameId) { navigateToHub(); return; }
    }
    if (typing) return;
    // Never intercept native browser shortcuts (Ctrl/Cmd/Alt + F/P/T/M/R/etc.)!
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var code = DuoArena.resolveKey(e).code;
    if (code === 'KeyP' && currentGameId && currentInstance && onlineModal.classList.contains('hidden') && keysModal.classList.contains('hidden') && (!settingsModal || settingsModal.classList.contains('hidden'))) {
      e.preventDefault();
      if (pauseModal && pauseModal.classList.contains('hidden')) openPauseModal(false);
      else closePauseModal(false);
      return;
    }
    if (code === 'KeyT' && trophiesModal && !trophiesModal.classList.contains('hidden')) {
      e.preventDefault();
      closeTrophiesModal();
      return;
    }
    if (!onlineModal.classList.contains('hidden') || !keysModal.classList.contains('hidden') || (mmModal && !mmModal.classList.contains('hidden')) || (settingsModal && !settingsModal.classList.contains('hidden')) || (pauseModal && !pauseModal.classList.contains('hidden')) || (trophiesModal && !trophiesModal.classList.contains('hidden'))) return;

    if (e.key === '/' && !currentGameId && hubSearchInput) {
      e.preventDefault();
      hubSearchInput.focus();
      hubSearchInput.select();
      return;
    }
    if (code === 'KeyT') { openTrophiesModal(); return; }
    if (code === 'KeyM') { DuoArena.SFX.toggleMute(); return; }
    if (code === 'KeyF') {
      // Avoid conflict with in-game KeyF controls (Granny lure / Overcooked interact)
      if (currentGameId === 'granny' || currentGameId === 'overcooked') return;
      document.getElementById('btn-fullscreen').click();
      return;
    }
  });

  if (btnTheme) btnTheme.onclick = function () { btnTheme.blur(); cycleHubTheme(); };
  var featureIndex = 0;
  var feature = document.querySelector('.spotlight');
  var featureButtons = feature.querySelectorAll('.feature-nav button');
  featureButtons.forEach(function (button, i) {
    button.onclick = function () {
      var count = highlights.length;
      var target = i === 0 ? featureIndex - 1 : i === count + 1 ? featureIndex + 1 : i - 1;
      featureIndex = (target + count) % count;
      var item = highlights[featureIndex];
      var img = feature.querySelector('img');
      img.srcset = item[0]!=='neonkart' ? '' : 'assets/turbo-sm.webp 1080w, assets/turbo.webp 2172w';
      img.src = 'assets/' + (item[0] === 'liarsbar' ? 'atelier/liarsbar-wide' : item[0]!=='neonkart' ? item[0] : 'turbo') + '.webp';
      feature.classList.toggle('compact-art', item[0] !== 'neonkart');
      feature.querySelector('h1').firstChild.nodeValue = item[1] + ' ';
      feature.querySelector('em').textContent = item[2];
      var labels = feature.querySelectorAll('.feature-meta span');
      labels[0].textContent = item[3];
      labels[1].textContent = item[4];
      for (var j = 1; j <= count; j++) featureButtons[j].setAttribute('aria-pressed', String(j === featureIndex + 1));
      if (img.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('perf-lowfx')) {
        img.animate([{opacity: 0.25, transform: 'scale(1.04)'}, {opacity: 1, transform: 'scale(1)'}], 310);
      }
    };
  });
  function playFeatured(mode) {
    DuoArena.SFX.click();
    if (!mode && highlights[featureIndex][0]==='sos') openMatchmaking('sos');
    else launchGame(highlights[featureIndex][0], mode);
  }
  document.getElementById('feature-play').onclick = function () { playFeatured(); };
  document.getElementById('feature-room').onclick = function () { playFeatured('online'); };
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
      if (!handheld && savedHost && savedHost.code && savedHost.gameId) {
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
    DuoArena.toast('Đang tải phiên bản mới…');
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
     GROUP CHAT & OPEN-MIC VOICE ROOM WITH PER-PEER LOCAL MUTE (2–4P ONLINE)
     ========================================================================= */
  (function () {
    var btnToggle = document.getElementById('btn-chat-toggle');
    var unreadBadge = document.getElementById('chat-unread-badge');
    var callLiveDot = document.getElementById('call-live-dot');
    var dock = document.getElementById('chat-dock');
    var roomLabel = document.getElementById('chat-room-label');
    var btnMinimize = document.getElementById('btn-chat-minimize');
    var membersEl = document.getElementById('chat-members');
    var messagesEl = document.getElementById('chat-messages');
    var chatForm = document.getElementById('chat-form');
    var chatInput = document.getElementById('chat-input');
    var btnVoiceToggle = document.getElementById('btn-voice-toggle');
    var btnVoiceIco = document.getElementById('btn-voice-ico');
    var btnVoiceLabel = document.getElementById('btn-voice-label');

    var activeRoom = null;
    var unreadCount = 0;
    var isMinimized = true;
    var micOn = false;
    var micBusy = false;

    var mutedAudioSeats = {};
    var mutedChatSeats = {};
    var peerMicOn = {};
    var peerSpeakingUntil = {};
    var speakTimers = {};

    function formatTime() {
      var d = new Date();
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    function seatName(seat) {
      if (seat === DuoArena.Net.seatIndex) return 'Bạn';
      if (seat === 0) return 'Chủ phòng';
      if (DuoArena.Net.playerCount <= 2 && (!DuoArena.Net.peers || DuoArena.Net.peers.length <= 2)) return 'Khách';
      return 'Khách ' + seat;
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

    function updateMicButtonUI() {
      if (btnVoiceToggle) btnVoiceToggle.classList.toggle('in-call', micOn);
      if (btnVoiceIco) btnVoiceIco.textContent = micOn ? '🎙️' : '🔇';
      if (btnVoiceLabel) btnVoiceLabel.textContent = micOn ? 'Tắt Mic' : 'Bật Mic';
      if (callLiveDot) callLiveDot.classList.toggle('hidden', !micOn);
    }

    function getCurrentPeerList() {
      var peers = (DuoArena.Net && Array.isArray(DuoArena.Net.peers) && DuoArena.Net.peers.length)
        ? DuoArena.Net.peers.slice()
        : null;
      if (!peers) {
        peers = [];
        var cnt = Math.max(2, (DuoArena.Net && DuoArena.Net.playerCount) || 2);
        for (var s = 0; s < cnt; s++) peers.push({ seat: s, name: s === 0 ? 'Chủ phòng' : (cnt > 2 ? ('Khách ' + s) : 'Khách') });
      }
      return peers;
    }

    function renderMembers() {
      if (!membersEl) return;
      if (!activeRoom) { membersEl.classList.add('hidden'); membersEl.innerHTML = ''; return; }
      var peers = getCurrentPeerList();
      var mySeat = DuoArena.Net ? DuoArena.Net.seatIndex : 0;
      var others = peers.filter(function (p) { return p.seat !== mySeat; });
      if (others.length === 0) {
        membersEl.innerHTML = '<div class="chat-members-empty">Đang chờ người chơi khác vào phòng...</div>';
        membersEl.classList.remove('hidden');
        return;
      }
      var now = Date.now();
      var html = '<div class="chat-members-head"><span>Thành viên phòng (' + peers.length + ')</span><small>Tắt riêng chỉ mình bạn thấy/nghe</small></div>';
      others.forEach(function (p) {
        var s = p.seat;
        var aMuted = !!mutedAudioSeats[s];
        var cMuted = !!mutedChatSeats[s];
        var isLive = !!peerMicOn[s] || ((peerSpeakingUntil[s] || 0) > now);
        var isSpk = (peerSpeakingUntil[s] || 0) > now;
        html += '<div class="chat-member-row' + (isSpk && !aMuted ? ' speaking' : '') + '" data-seat="' + s + '">' +
          '<span class="chat-member-name">' +
            '<span class="chat-mic-dot' + (isLive ? ' on' : '') + '" title="' + (isLive ? 'Đang bật Mic' : 'Đang tắt Mic') + '"></span>' +
            '<strong>' + seatName(s) + '</strong>' +
          '</span>' +
          '<div class="chat-member-ctrls">' +
            '<button type="button" class="chat-mute-btn' + (aMuted ? ' is-muted' : '') + '" data-maudio="' + s + '" title="' + (aMuted ? 'Bật lại tiếng của ' + seatName(s) + ' (chỉ phía bạn)' : 'Tắt tiếng ' + seatName(s) + ' (chỉ mình bạn không nghe)') + '">' + (aMuted ? '🔇' : '🔊') + '</button>' +
            '<button type="button" class="chat-mute-btn' + (cMuted ? ' is-muted' : '') + '" data-mchat="' + s + '" title="' + (cMuted ? 'Hiện lại tin nhắn của ' + seatName(s) : 'Ẩn chat của ' + seatName(s) + ' (chỉ phía bạn)') + '">' + (cMuted ? '🚫' : '💬') + '</button>' +
          '</div>' +
        '</div>';
      });
      membersEl.innerHTML = html;
      membersEl.classList.remove('hidden');
    }

    function syncMemberLiveUI(seat) {
      if (!membersEl || isMinimized) return;
      var row = membersEl.querySelector('.chat-member-row[data-seat="' + seat + '"]');
      if (!row) { renderMembers(); return; }
      var now = Date.now();
      var isSpk = (peerSpeakingUntil[seat] || 0) > now;
      var isLive = !!peerMicOn[seat] || isSpk;
      row.classList.toggle('speaking', isSpk && !mutedAudioSeats[seat]);
      var dot = row.querySelector('.chat-mic-dot');
      if (dot) {
        dot.classList.toggle('on', isLive);
        dot.title = isLive ? 'Đang bật Mic' : 'Đang tắt Mic';
      }
    }

    function setMinimized(min) {
      isMinimized = !!min;
      if (!dock) return;
      dock.classList.toggle('hidden', isMinimized);
      if (!isMinimized) {
        unreadCount = 0;
        updateUnreadBadge();
        renderMembers();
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
        meta.textContent = (senderLabel || (kind === 'me' ? 'Bạn' : 'Thành viên')) + ' · ' + formatTime();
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
      if (!txt || !DuoArena.Net.isInRoom()) return;
      var ok = DuoArena.Net.send({ type: '__sys_chat', text: txt, seat: DuoArena.Net.seatIndex });
      if (ok) {
        appendMessage('me', txt, 'Bạn');
        DuoArena.SFX.click();
      } else {
        DuoArena.toast('Chưa gửi được tin nhắn — kiểm tra kết nối.', true);
      }
    }

    function stopLocalMic(notifyRoom) {
      var wasOn = micOn;
      micOn = false;
      if (DuoArena.VoiceRoom) DuoArena.VoiceRoom.stopMic();
      updateMicButtonUI();
      if (notifyRoom && wasOn && DuoArena.Net.isInRoom()) {
        DuoArena.Net.send({ type: '__sys_mic_state', on: 0, seat: DuoArena.Net.seatIndex });
      }
    }

    function toggleLocalMic() {
      if (micBusy || !DuoArena.Net.isInRoom()) return;
      if (micOn) {
        stopLocalMic(true);
        DuoArena.SFX.click();
        DuoArena.toast('🔇 Đã tắt Mic của bạn');
        return;
      }
      if (!DuoArena.VoiceRoom) return;
      micBusy = true;
      if (btnVoiceLabel) btnVoiceLabel.textContent = 'Đang mở...';
      var startRoom = activeRoom;
      DuoArena.VoiceRoom.startMic(function (b64) {
        if (!micOn || !DuoArena.Net.isInRoom()) return;
        DuoArena.Net.send({ type: '__sys_voice_pcm', b: b64, seat: DuoArena.Net.seatIndex });
      }).then(function () {
        micBusy = false;
        if (!activeRoom || activeRoom !== startRoom || !DuoArena.Net.isInRoom()) {
          DuoArena.VoiceRoom.stopMic();
          micOn = false;
          updateMicButtonUI();
          return;
        }
        micOn = true;
        updateMicButtonUI();
        DuoArena.Net.send({ type: '__sys_mic_state', on: 1, seat: DuoArena.Net.seatIndex });
        DuoArena.SFX.gem();
        DuoArena.toast('🎙️ Đã bật Mic — Cả phòng đang nghe bạn nói!');
      }).catch(function (err) {
        micBusy = false;
        micOn = false;
        updateMicButtonUI();
        DuoArena.toast((err && err.message) || 'Không thể bật micro — kiểm tra quyền trình duyệt.', true);
      });
    }

    if (btnToggle) {
      btnToggle.onclick = function () {
        btnToggle.blur();
        DuoArena.SFX.click();
        setMinimized(!isMinimized);
      };
    }
    if (btnMinimize) {
      btnMinimize.onclick = function () {
        btnMinimize.blur();
        DuoArena.SFX.click();
        setMinimized(true);
      };
    }
    if (btnVoiceToggle) {
      btnVoiceToggle.onclick = function () {
        btnVoiceToggle.blur();
        toggleLocalMic();
      };
    }

    if (membersEl) {
      membersEl.addEventListener('click', function (e) {
        var ab = e.target.closest('[data-maudio]');
        if (ab) {
          var s1 = Number(ab.dataset.maudio);
          mutedAudioSeats[s1] = !mutedAudioSeats[s1];
          DuoArena.SFX.click();
          DuoArena.toast(mutedAudioSeats[s1]
            ? ('🔇 Đã tắt tiếng ' + seatName(s1) + ' (chỉ mình bạn không nghe)')
            : ('🔊 Đã bật lại tiếng ' + seatName(s1)));
          renderMembers();
          return;
        }
        var cb = e.target.closest('[data-mchat]');
        if (cb) {
          var s2 = Number(cb.dataset.mchat);
          mutedChatSeats[s2] = !mutedChatSeats[s2];
          DuoArena.SFX.click();
          DuoArena.toast(mutedChatSeats[s2]
            ? ('🚫 Đã ẩn chat của ' + seatName(s2) + ' (chỉ phía bạn)')
            : ('💬 Đã hiện lại chat của ' + seatName(s2)));
          renderMembers();
        }
      });
    }

    if (chatForm) {
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!chatInput) return;
        var val = chatInput.value;
        chatInput.value = '';
        sendChatMessage(val);
      });
    }

    var quickBar = document.getElementById('chat-quick-bar');
    if (quickBar) {
      quickBar.addEventListener('click', function (e) {
        var chip = e.target.closest('.chat-chip');
        if (!chip) return;
        sendChatMessage(chip.dataset.qmsg || '');
      });
    }

    DuoArena.Net.onRoster(function () { renderMembers(); });

    DuoArena.Net.onSystemMessage(function (data) {
      if (!data) return;
      var fromSeat = typeof data._fromSeat === 'number' ? data._fromSeat : (typeof data.seat === 'number' ? data.seat : 1);

      if (data.type === '__sys_chat' && data.text) {
        if (mutedChatSeats[fromSeat]) return;
        var senderLbl = seatName(fromSeat);
        var rawMsg = String(data.text);
        appendMessage('peer', rawMsg, senderLbl);
        if (!document.hidden) DuoArena.SFX.chat();
        if (isMinimized) {
          unreadCount++;
          updateUnreadBadge();
          var cleanOneLine = rawMsg.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
          DuoArena.toast('💬 ' + senderLbl + ': ' + cleanOneLine, false, {
            replaceId: 'chat-latest',
            singleLine: true,
            duration: 3200,
            onClick: function () { setMinimized(false); }
          });
        }
      } else if (data.type === '__sys_mic_state') {
        peerMicOn[fromSeat] = !!data.on;
        syncMemberLiveUI(fromSeat);
      } else if (data.type === '__sys_voice_pcm' && data.b) {
        if (mutedAudioSeats[fromSeat]) return;
        if (DuoArena.VoiceRoom) DuoArena.VoiceRoom.playFromSeat(fromSeat, data.b);
        peerMicOn[fromSeat] = true;
        peerSpeakingUntil[fromSeat] = Date.now() + 520;
        syncMemberLiveUI(fromSeat);
        if (speakTimers[fromSeat]) clearTimeout(speakTimers[fromSeat]);
        speakTimers[fromSeat] = setTimeout(function () {
          syncMemberLiveUI(fromSeat);
        }, 560);
      }
    });

    DuoArena.Comms = {
      openSession: function (code, role) {
        var normCode = code || '------';
        if (btnToggle) btnToggle.classList.remove('hidden');
        if (roomLabel) roomLabel.textContent = 'Phòng ' + normCode;
        if (activeRoom !== normCode) {
          activeRoom = normCode;
          unreadCount = 0;
          mutedAudioSeats = {};
          mutedChatSeats = {};
          peerMicOn = {};
          peerSpeakingUntil = {};
          if (messagesEl) messagesEl.innerHTML = '';
          appendMessage('sys', 'Đã vào phòng ' + normCode + ' — Chat chung & Bật/Tắt Mic tự do!');
        }
        updateMicButtonUI();
        renderMembers();
        setMinimized(true);
      },
      refreshMembers: function () { renderMembers(); },
      closeSession: function () {
        stopLocalMic(false);
        if (DuoArena.VoiceRoom) DuoArena.VoiceRoom.resetPlayback();
        for (var stK in speakTimers) { clearTimeout(speakTimers[stK]); }
        speakTimers = {};
        activeRoom = null;
        unreadCount = 0;
        mutedAudioSeats = {};
        mutedChatSeats = {};
        peerMicOn = {};
        peerSpeakingUntil = {};
        isMinimized = true;
        updateUnreadBadge();
        if (membersEl) { membersEl.classList.add('hidden'); membersEl.innerHTML = ''; }
        if (btnToggle) btnToggle.classList.add('hidden');
        if (dock) dock.classList.add('hidden');
      }
    };
  })();
})();
