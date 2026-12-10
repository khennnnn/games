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
    othello: '<svg viewBox="0 0 18 18" fill="none"><circle cx="7" cy="9" r="4.2" fill="currentColor" opacity="0.9"/><circle cx="11.5" cy="9" r="4.2" stroke="currentColor" stroke-width="1.6"/></svg>',
    tron: '<svg viewBox="0 0 18 18" fill="none"><path d="M2.5 13h6V5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.5" cy="5" r="1.6" fill="currentColor"/></svg>',
    volley: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="8.5" r="5.2" stroke="currentColor" stroke-width="1.6"/><path d="M5 6.5c2.2 1 5.8 1 8 0M9 3.3c1 2.2 1 8.2 0 10.4M2.5 15.5h13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    checkers: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.6"/><path d="M6.2 10.5L7.4 7l1.6 1.8L10.6 7l1.2 3.5H6.2z" fill="currentColor"/></svg>',
    oanquan: '<svg viewBox="0 0 18 18" fill="none"><rect x="2" y="5" width="14" height="8" rx="4" stroke="currentColor" stroke-width="1.6"/><line x1="6.5" y1="5" x2="6.5" y2="13" stroke="currentColor" stroke-width="1.4"/><line x1="11.5" y1="5" x2="11.5" y2="13" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/></svg>',
    dots: '<svg viewBox="0 0 18 18" fill="none"><circle cx="4.5" cy="4.5" r="1.5" fill="currentColor"/><circle cx="13.5" cy="4.5" r="1.5" fill="currentColor"/><circle cx="4.5" cy="13.5" r="1.5" fill="currentColor"/><circle cx="13.5" cy="13.5" r="1.5" fill="currentColor"/><path d="M4.5 4.5h9v9h-9z" stroke="currentColor" stroke-width="1.4" opacity="0.7"/></svg>',
    memory: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="3.5" width="8" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="7.5" y="4.5" width="8" height="10" rx="2" fill="#0f172a" stroke="currentColor" stroke-width="1.5"/><path d="M11.5 7.5l.8 1.5 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3.8-1.5z" fill="currentColor"/></svg>',
    connect4: '<svg viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="12" rx="2.5" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="7" r="1.5" fill="currentColor"/><circle cx="12" cy="7" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="6" cy="11.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="11.5" r="1.5" fill="currentColor"/></svg>',
    coganh: '<svg viewBox="0 0 18 18" fill="none"><rect x="3" y="3" width="12" height="12" stroke="currentColor" stroke-width="1.3"/><path d="M3 9h12M9 3v12M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="1" opacity="0.65"/><circle cx="9" cy="9" r="2.2" fill="currentColor"/></svg>',
    sumo: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.8" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="6.7" cy="9" r="2.3" fill="currentColor"/><circle cx="11.5" cy="9" r="2.3" stroke="currentColor" stroke-width="1.5"/></svg>',
    pong: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="4" width="2.2" height="7" rx="1" fill="currentColor"/><rect x="13.3" y="7" width="2.2" height="7" rx="1" fill="currentColor"/><circle cx="9" cy="8.5" r="1.8" fill="currentColor"/></svg>',
    mines: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9.5" r="4.2" fill="currentColor"/><path d="M9 2.5v2.5M9 14v2M2.5 9.5h2.5M13 9.5h2.5M4.5 5l1.6 1.6M13.5 5l-1.6 1.6M4.5 14l1.6-1.6M13.5 14l-1.6-1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    reaction: '<svg viewBox="0 0 18 18" fill="none"><path d="M10.2 2L4.2 10h4.6l-1 6 6-8h-4.6l1-6Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    tug: '<svg viewBox="0 0 18 18" fill="none"><path d="M2.5 9h13M5.5 6.5L2.5 9l3 2.5M12.5 6.5L15.5 9l-3 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="9" r="2" fill="currentColor"/></svg>',
    uttt: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.2" y="2.2" width="13.6" height="13.6" rx="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M6.8 2.2v13.6M11.2 2.2v13.6M2.2 6.8h13.6M2.2 11.2h13.6" stroke="currentColor" stroke-width="1.2" opacity="0.75"/></svg>',
    hex: '<svg viewBox="0 0 18 18" fill="none"><polygon points="9,2 15,5.5 15,12.5 9,16 3,12.5 3,5.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="9" r="2.2" fill="currentColor"/></svg>',
    whack: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    snake: '<svg viewBox="0 0 18 18" fill="none"><path d="M3 13.5h5.5a2.5 2.5 0 0 0 0-5h-1a2.5 2.5 0 0 1 0-5H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="14.5" cy="3.5" r="1.5" fill="currentColor"/></svg>',
    penalty: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.3" stroke="currentColor" stroke-width="1.5"/><polygon points="9,5.5 11.8,7.6 10.7,11 7.3,11 6.2,7.6" fill="currentColor"/></svg>',
    flappy: '<svg viewBox="0 0 18 18" fill="none"><path d="M3 10.5c1.5-4 5.5-5.5 9.5-3.5l2.5 1.5-2.5 1.5c-1.5 2.5-5 3.5-9.5.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="10.5" cy="8.2" r="1" fill="currentColor"/></svg>',
    nim: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="4" r="1.6" fill="currentColor"/><circle cx="6.2" cy="9" r="1.6" fill="currentColor"/><circle cx="11.8" cy="9" r="1.6" fill="currentColor"/><circle cx="4" cy="14" r="1.6" fill="currentColor"/><circle cx="9" cy="14" r="1.6" fill="currentColor"/><circle cx="14" cy="14" r="1.6" fill="currentColor"/></svg>',
    mancala: '<svg viewBox="0 0 18 18" fill="none"><rect x="1.8" y="4.5" width="14.4" height="9" rx="4.5" stroke="currentColor" stroke-width="1.5"/><circle cx="6.5" cy="7.5" r="1.1" fill="currentColor"/><circle cx="9" cy="7.5" r="1.1" fill="currentColor"/><circle cx="11.5" cy="7.5" r="1.1" fill="currentColor"/><circle cx="6.5" cy="10.5" r="1.1" fill="currentColor"/><circle cx="9" cy="10.5" r="1.1" fill="currentColor"/><circle cx="11.5" cy="10.5" r="1.1" fill="currentColor"/></svg>',
    mathduel: '<svg viewBox="0 0 18 18" fill="none"><path d="M4 6h4M6 4v4M10.5 6h3.5M4.5 13.5l3-3m0 3l-3-3M10.5 11.2h3.5M10.5 13.5h3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    colorrush: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="6.2" r="3.4" stroke="currentColor" stroke-width="1.5"/><circle cx="6.2" cy="11.4" r="3.4" stroke="currentColor" stroke-width="1.5"/><circle cx="11.8" cy="11.4" r="3.4" stroke="currentColor" stroke-width="1.5"/></svg>',
    rps: '<svg viewBox="0 0 18 18" fill="none"><path d="M9 2.5l5.5 4-2.1 6.5H5.6L3.5 6.5 9 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="9" cy="9.2" r="1.8" fill="currentColor"/></svg>',
    ludo: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="5.2" height="5.2" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="10.3" y="2.5" width="5.2" height="5.2" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="2.5" y="10.3" width="5.2" height="5.2" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="10.3" y="10.3" width="5.2" height="5.2" rx="1.2" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="1.6" fill="currentColor"/></svg>',
    uno: '<svg viewBox="0 0 18 18" fill="none"><rect x="3.5" y="2.2" width="11" height="13.6" rx="2.4" stroke="currentColor" stroke-width="1.6"/><ellipse cx="9" cy="9" rx="3.4" ry="4.8" transform="rotate(24 9 9)" stroke="currentColor" stroke-width="1.4"/></svg>',
    greedy: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="13" height="13" rx="3" stroke="currentColor" stroke-width="1.6"/><circle cx="6.2" cy="6.2" r="1.2" fill="currentColor"/><circle cx="11.8" cy="6.2" r="1.2" fill="currentColor"/><circle cx="6.2" cy="11.8" r="1.2" fill="currentColor"/><circle cx="11.8" cy="11.8" r="1.2" fill="currentColor"/></svg>',
    chain: '<svg viewBox="0 0 18 18" fill="none"><circle cx="6.5" cy="9" r="2.7" stroke="currentColor" stroke-width="1.6"/><circle cx="11.5" cy="9" r="2.7" stroke="currentColor" stroke-width="1.6"/><path d="M9 2.5v2.2M9 13.3v2.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    hotbomb: '<svg viewBox="0 0 18 18" fill="none"><circle cx="8.5" cy="10.5" r="5" stroke="currentColor" stroke-width="1.6"/><path d="M11.6 6.5l1.8-1.8M13.5 3.2l1.3-.4M14.8 5.2l1 .8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    quoridor: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M6.5 2.5v6M11.5 9.5v6M2.5 9.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    jungle: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="10" r="4.5" stroke="currentColor" stroke-width="1.5"/><circle cx="5.2" cy="6.2" r="1.7" stroke="currentColor" stroke-width="1.4"/><circle cx="12.8" cy="6.2" r="1.7" stroke="currentColor" stroke-width="1.4"/><circle cx="7.6" cy="9.5" r="0.9" fill="currentColor"/><circle cx="10.4" cy="9.5" r="0.9" fill="currentColor"/></svg>',
    artillery: '<svg viewBox="0 0 18 18" fill="none"><path d="M2.5 14.5h13M4.5 14.5a3 3 0 0 1 6 0M8.5 11.8l4.5-4.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="14.5" cy="5.5" r="1.5" fill="currentColor"/></svg>',
    mastermind: '<svg viewBox="0 0 18 18" fill="none"><circle cx="4.5" cy="9" r="2" fill="currentColor"/><circle cx="9" cy="9" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="13.5" cy="9" r="2" fill="currentColor"/><path d="M3.5 14h11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    race2048: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="13" height="13" rx="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M9 2.5v13M2.5 9h13" stroke="currentColor" stroke-width="1.4"/><circle cx="5.8" cy="5.8" r="1.2" fill="currentColor"/><circle cx="12.2" cy="12.2" r="1.5" fill="currentColor"/></svg>',
    chess: '<svg viewBox="0 0 18 18" fill="none"><path d="M4.5 15h9M5.5 12.5h7l-.8-4.2 1.8-2.8-2.5.8L9 3.2 7 6.3 4.5 5.5l1.8 2.8-.8 4.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    tetris: '<svg viewBox="0 0 18 18" fill="none"><rect x="3" y="9" width="4" height="4" rx="0.8" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="9" width="4" height="4" rx="0.8" stroke="currentColor" stroke-width="1.4"/><rect x="11" y="9" width="4" height="4" rx="0.8" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="5" width="4" height="4" rx="0.8" stroke="currentColor" stroke-width="1.4"/></svg>',
    carrom: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.2" y="2.2" width="13.6" height="13.6" rx="3" stroke="currentColor" stroke-width="1.5"/><circle cx="4.5" cy="4.5" r="1.1" fill="currentColor"/><circle cx="13.5" cy="4.5" r="1.1" fill="currentColor"/><circle cx="4.5" cy="13.5" r="1.1" fill="currentColor"/><circle cx="13.5" cy="13.5" r="1.1" fill="currentColor"/><circle cx="9" cy="9" r="2.6" stroke="currentColor" stroke-width="1.4"/></svg>',
    blackjack: '<svg viewBox="0 0 18 18" fill="none"><rect x="3" y="2.5" width="9" height="12.5" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M12 5h1.5A1.5 1.5 0 0 1 15 6.5v7.5a1.5 1.5 0 0 1-1.5 1.5H7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M7.5 6.5l1.8 2.3-1.8 2.3-1.8-2.3 1.8-2.3Z" fill="currentColor"/></svg>',
    snakes: '<svg viewBox="0 0 18 18" fill="none"><path d="M4.5 15V3M8.5 15V3M4.5 6.5h4M4.5 11.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M11.5 14c2.5-1 2.5-3.2 0-4.2s-2.5-3.2 0-4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    darts: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="3.4" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/></svg>'
  };

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Đấu máy', icon: DuoArena.ICONS.ai },
    local:  { id: 'local',  label: '1 máy',   icon: DuoArena.ICONS.local },
    online: { id: 'online', label: '2 máy',   icon: DuoArena.ICONS.online }
  };

  /* 46 diverse games across Action, Strategy, Puzzle, Reflex & 2-4P Party.
     Clicking a card directly launches `defaultMode` (AI for all games that have AI). */
  DuoArena.GAMES = [
    {
      id: 'firewater',
      title: 'Lửa & Nước',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#f97316',
      hasAI: false,
      defaultMode: 'local',
      modes: ['local', 'online'],
      desc: '16 màn giải đố trần cao thoáng đãng với cần gạt, thang máy, quạt gió, băng trượt và cổng dịch chuyển.'
    },
    {
      id: 'hockey',
      title: 'Khúc Côn Cầu Băng',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Sân băng trượt mượt mà chuẩn thi đấu với vật lý va chạm chuẩn xác, hỗ trợ Đấu máy, 1 máy và 2 máy.'
    },
    {
      id: 'tank',
      title: 'Đấu Tăng Chiến Thuật',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Điều khiển chiến tăng nã đạn nảy tường qua 3 bản đồ chiến thuật, nhặt khiên & tốc bắn, đấu AI hoặc 2 người.'
    },
    {
      id: 'tron',
      title: 'Rắn Ánh Sáng',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đua vệt sáng cắt đầu đối thủ tốc độ cao, tích hợp tăng tốc Turbo và AI né tường thông minh.'
    },
    {
      id: 'volley',
      title: 'Bóng Chuyền Bãi Biển',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#22d3ee',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Trận cầu bóng chuyền vật lý 2D đầy sôi động: bật nhảy đập bóng qua lưới, đỡ bóng phản công cực đã tay.'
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
    },
    {
      id: 'checkers',
      title: 'Cờ Đam 8×8',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ đam kinh điển hỗ trợ ăn liên hoàn nhiều bước, phong Vua vương miện và AI Minimax thông minh.'
    },
    {
      id: 'oanquan',
      title: 'Ô Ăn Quan',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#fbbf24',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Trò chơi dân gian Việt Nam quen thuộc: chọn ô rải quân theo từng bước, ăn chuỗi Quan & dân kịch tính.'
    },
    {
      id: 'dots',
      title: 'Nối Ô Vuông',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#818cf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Trên trang vở kẻ ô 7×7 (tùy chọn 6×6 – 8×8): nối cạnh bút bi khép kín ô vuông, chiếm đất liên hoàn cực đã.'
    },
    {
      id: 'memory',
      title: 'Lật Thẻ Song Đấu',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#ec4899',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Thi tài trí nhớ trên 24 thẻ biểu tượng 3D lật mượt, tìm đúng cặp để ghi điểm và giữ lượt lật tiếp.'
    },
    {
      id: 'connect4',
      title: 'Cờ Bốn Hàng',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#60a5fa',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Thả đĩa đỏ–vàng trên giá 7×6 xếp đủ 4 quân thẳng hàng ngang, dọc hoặc chéo — AI Minimax sâu & đồng bộ 2 máy.'
    },
    {
      id: 'coganh',
      title: 'Cờ Gánh Việt Nam',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#c084fc',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ dân gian 5×5 đầy biến hóa: di chuyển từng bước tạo thế Gánh kẹp 2 bên hoặc Vây Chẹt chuyển màu quân địch.'
    },
    {
      id: 'sumo',
      title: 'Đấu Sumo Võ Đài',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#fb923c',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Lao húc đẩy đối thủ văng khỏi võ đài cát Dohyo đang thu hẹp dần, dùng kỹ năng Dash bứt tốc đúng thời điểm.'
    },
    {
      id: 'pong',
      title: 'Bóng Bàn Olympic',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#4ade80',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bóng bàn phản xạ tốc độ cao với vật lý xoáy bóng, tăng tốc theo từng cú đánh, hỗ trợ chuột, phím và AI 3 cấp độ.'
    },
    {
      id: 'mines',
      title: 'Dò Mìn Song Đấu',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Săn 21 quả mìn ẩn trên lưới 9×9: đoán trúng mìn được +1 điểm và giữ lượt tiếp, so trí suy luận cùng AI hoặc bạn bè.'
    },
    {
      id: 'reaction',
      title: 'Phản Xạ Siêu Tốc',
      category: 'puzzle',
      categoryLabel: 'Phản xạ',
      accent: '#facc15',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đo tốc độ phản xạ đến từng mili-giây! Chờ đèn chuyển Xanh để bấm nhanh hơn đối thủ, bấm sớm sẽ bị phạt mất điểm.'
    },
    {
      id: 'tug',
      title: 'Kéo Co Tranh Tài',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f97316',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bấm nhịp liên tục kéo dây vượt vạch đích, tích năng lượng tung Siêu Lực — cực đã khi chạm 2 bên trên điện thoại.'
    },
    {
      id: 'uttt',
      title: 'Caro Siêu Cấp',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: '9 bàn cờ 3×3 lồng trong 1 bàn lớn: vị trí bạn đánh sẽ ép đối thủ sang bàn kế tiếp, thắng 3 bàn thẳng hàng để vô địch.'
    },
    {
      id: 'hex',
      title: 'Cờ Lục Giác Hex',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#14b8a6',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn lục giác 9×9 không bao giờ hòa: Cam nối bờ Trái–Phải, Xanh nối bờ Trên–Dưới. Cực chiến thuật và mượt trên Mobile.'
    },
    {
      id: 'whack',
      title: 'Đập Mục Tiêu Nhanh',
      category: 'puzzle',
      categoryLabel: 'Phản xạ',
      accent: '#eab308',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Chạm siêu tốc mục tiêu bật sáng trong 35 giây: ăn ⚡ (+1), săn 💎 (+3), tránh 💣 (-2) — cực cuốn khi chơi điện thoại.'
    },
    {
      id: 'snake',
      title: 'Rắn Săn Mồi Đấu Trường',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#22c55e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: '2 chú rắn trên bãi cỏ tranh ăn táo 🍎 (+1) và kim cương 💎 (+3) trong 60 giây, né tường & cắt đầu đối thủ cực cuốn.'
    },
    {
      id: 'penalty',
      title: 'Sút Luân Lưu',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#10b981',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đấu trí 5 lượt sút luân lưu (kèm đá Sudden Death): chọn 1 trong 5 góc sút hiểm hóc hoặc bay người cản phá ngoạn mục.'
    },
    {
      id: 'flappy',
      title: 'Bay Vượt Cột Song Đấu',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: '2 chú chim bay lách qua khe ống xanh giữa bầu trời — chạm 2 nửa màn hình trên điện thoại, chạm 3 điểm thắng.'
    },
    {
      id: 'nim',
      title: 'Bốc Đá Chiến Thuật',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Trò chơi toán học kinh điển 4 hàng đá (1–3–5–7): bốc bao nhiêu viên tùy thích trên 1 hàng, đổi nhanh luật Thường / Misère.'
    },
    {
      id: 'mancala',
      title: 'Rải Sỏi Kalah',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#fb923c',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ Mancala 6×2 quốc tế: rải sỏi rơi đúng Kho để đi tiếp lượt, rơi hố trống để cướp sạch sỏi hố đối diện.'
    },
    {
      id: 'mathduel',
      title: 'Tính Nhẩm Tốc Độ',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#6366f1',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'So tài tính nhẩm (+, −, ×) siêu tốc chạm 7 điểm thắng — chia 2 bàn bấm riêng trên 1 máy hoặc đua cùng AI 3 cấp độ.'
    },
    {
      id: 'colorrush',
      title: 'Đấu Trí Màu Sắc',
      category: 'puzzle',
      categoryLabel: 'Phản xạ',
      accent: '#ec4899',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Thử thách "lừa não" Stroop cực vui: phân biệt nhanh MÀU MỰC và NGHĨA CỦA CHỮ dưới áp lực tốc độ.'
    },
    {
      id: 'rps',
      title: 'Oẳn Tù Tì 5 Nguyên Tố',
      category: 'puzzle',
      categoryLabel: 'Phản xạ',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Búa – Bao – Kéo – Thằn Lằn – Sấm Sét (hoặc chuyển nhanh về 3 món cổ điển): chọn kín đồng thời trên 2 máy cực công bằng.'
    },
    {
      id: 'ludo',
      title: 'Cờ Cá Ngựa',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Hỗ trợ 2–4 người chơi (hoặc đấu 1–3 AI): tung xúc xắc ra chuồng, đá ngựa đối thủ và đua về đích cực vui.'
    },
    {
      id: 'uno',
      title: 'Bài UNO',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đánh bài đổi màu 2–4 người đủ lá +2, +4, Cấm lượt, Đổi chiều, có màn che kín bài khi chơi chung 1 máy.'
    },
    {
      id: 'chain',
      title: 'Phản Ứng Dây Chuyền',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#ec4899',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Tích năng lượng đến ngưỡng để kích nổ dây chuyền quét sạch ô địch — hỗ trợ 2, 3 hoặc 4 người cực cuốn!'
    },
    {
      id: 'greedy',
      title: 'Xí Ngầu Tham Lam',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#eab308',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Tâm lý chiến 2–4 người chạm 100 điểm: tung tiếp ăn đôi x2 hay chốt điểm an toàn trước khi dính số 1 mất trắng?'
    },
    {
      id: 'hotbomb',
      title: 'Chuyền Bom Hẹn Giờ',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#fb923c',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Quả bom đếm ngược chuyền tay 2–4 người! Giải nhanh thử thách mini để đẩy bom đi trước khi phát nổ.'
    },
    {
      id: 'quoridor',
      title: 'Cờ Chặn Tường',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Quoridor 9×9 trên bàn gỗ cổ điển: chọn bước đi hoặc đặt 10 thanh gỗ chặn đường đối thủ sang bờ bên kia.'
    },
    {
      id: 'jungle',
      title: 'Cờ Thú (Đấu Thú)',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#34d399',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đấu Thú 7×9 chuẩn luật tuổi thơ: Chuột ăn ngược Voi, Chuột bơi sông, Hổ & Sư tử nhảy sông, bẫy quanh hang.'
    },
    {
      id: 'artillery',
      title: 'Bắn Pháo Tọa Độ',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f97316',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Căn góc bắn, kéo lực, tính hướng gió đổi mỗi lượt trên địa hình núi phá hủy được kèm đạn chùm x3!'
    },
    {
      id: 'mastermind',
      title: 'Đoán Mã Bí Mật',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Suy luận logic Mastermind: giải mã chuỗi 4 màu ẩn qua gợi ý đúng vị trí / sai vị trí — so tài cùng AI hoặc bạn bè.'
    },
    {
      id: 'race2048',
      title: 'Đấu Trường 2048',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#6366f1',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đua ghép ô 2048 trực tiếp trong 90 giây: vuốt chạm hoặc phím WASD vs Mũi tên, ai đạt điểm cao hơn thắng!'
    },
    {
      id: 'chess',
      title: 'Cờ Vua 8×8',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#b45309',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ gỗ óc chó chuẩn quốc tế: đủ luật chiếu, chiếu bí, nhập thành, phong Hậu và AI chiến thuật.'
    },
    {
      id: 'tetris',
      title: 'Xếp Gạch Đối Kháng',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#2563eb',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Hai khung xếp gạch song song: ăn combo 2–4 hàng đẩy hàng rác sang sân đối thủ, hỗ trợ AI & 2 máy.'
    },
    {
      id: 'carrom',
      title: 'Bắn Bi Bàn Gỗ',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#d97706',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Carrom vật lý 2D kéo-thả ngắm lực cực đã tay: đánh rơi bi màu của mình vào 4 lỗ góc, săn Nữ Hoàng đỏ +3 điểm.'
    },
    {
      id: 'blackjack',
      title: 'Xì Dách 21',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#059669',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Xì Dách chuẩn Việt 2–4 người trên bàn nỉ xanh: rút thêm hay dằn bài săn Xì Bàn, Xì Dách, Ngũ Linh.'
    },
    {
      id: 'snakes',
      title: 'Rắn Leo Thang',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#16a34a',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ 100 ô rực rỡ cho 2–4 người: tung xúc xắc leo thang vọt top, tránh rắn trượt xuống, chạm ô 100 thắng!'
    },
    {
      id: 'darts',
      title: 'Ném Phi Tiêu 301',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#dc2626',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Căn ngắm 2 nhịp cực hồi hộp cho 2–4 người: săn Triple 20 & tâm Bullseye 50 điểm để về đúng 0 trước đối thủ.'
    }
  ];


  /* =========================================================================
     8 BESPOKE GAME WORLDS & 4 HUB THEMES (v13 Visual Overhaul)
     ========================================================================= */
  DuoArena.WORLDS = {
    wood:    { id: 'wood',    label: 'Gỗ Cổ Điển',    icon: '🪵' },
    felt:    { id: 'felt',    label: 'Bàn Nỉ & Bài',  icon: '🃏' },
    paper:   { id: 'paper',   label: 'Vở Ô Ly',       icon: '📓' },
    naval:   { id: 'naval',   label: 'Chiến Thuật',   icon: '⚓' },
    stadium: { id: 'stadium', label: 'Sân Vận Động',  icon: '🏟️' },
    jungle:  { id: 'jungle',  label: 'Rừng & Đền Cổ', icon: '🌿' },
    cyber:   { id: 'cyber',   label: 'Arcade Cổ Điển', icon: '🕹️' },
    pop:     { id: 'pop',     label: 'Studio Sáng',   icon: '✨' }
  };

  DuoArena.GAME_WORLD_MAP = {
    caro: 'wood', checkers: 'wood', oanquan: 'wood', coganh: 'wood', nim: 'wood', mancala: 'wood', quoridor: 'wood',
    othello: 'felt', uno: 'felt', ludo: 'felt', greedy: 'felt', memory: 'felt',
    dots: 'paper', mastermind: 'paper', race2048: 'paper',
    battleship: 'naval', mines: 'naval', artillery: 'naval',
    hockey: 'stadium', pong: 'stadium', sumo: 'stadium', volley: 'stadium', penalty: 'stadium',
    jungle: 'jungle', firewater: 'jungle',
    tank: 'cyber', tron: 'cyber', snake: 'cyber', flappy: 'cyber', tug: 'cyber', reaction: 'cyber', whack: 'cyber', chain: 'cyber',
    connect4: 'pop', uttt: 'pop', hex: 'pop', mathduel: 'pop', colorrush: 'pop', rps: 'pop', hotbomb: 'pop',
    chess: 'wood', carrom: 'wood', tetris: 'cyber', blackjack: 'felt', snakes: 'paper', darts: 'stadium'
  };

  DuoArena.HUB_THEMES = [
    { id: 'midnight', name: 'Đêm Dịu Mắt',  icon: '🌙', short: 'Đêm',       bg: '#0e1420' },
    { id: 'sunset',   name: 'Hoàng Hôn Ấm', icon: '🌅', short: 'Hoàng hôn', bg: '#1a1320' }
  ];

  DuoArena.Store = {
    getTheme: function () {
      try {
        var t = localStorage.getItem('duoarena_hub_theme');
        if (t === 'arcade') t = 'sunset';
        if (t === 'daylight' || t === 'matcha') t = 'midnight';
        if (DuoArena.HUB_THEMES.some(function (x) { return x.id === t; })) return t;
      } catch (e) {}
      return 'midnight';
    },
    setTheme: function (id) {
      try { localStorage.setItem('duoarena_hub_theme', id); } catch (e) {}
    },
    getFavs: function () {
      try {
        var arr = JSON.parse(localStorage.getItem('duoarena_favs') || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    },
    toggleFav: function (gameId) {
      var list = this.getFavs();
      var idx = list.indexOf(gameId);
      var added = false;
      if (idx === -1) { list.push(gameId); added = true; }
      else { list.splice(idx, 1); }
      try { localStorage.setItem('duoarena_favs', JSON.stringify(list)); } catch (e) {}
      return added;
    },
    getRecent: function () {
      try {
        var arr = JSON.parse(localStorage.getItem('duoarena_recent') || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    },
    pushRecent: function (gameId) {
      var list = this.getRecent().filter(function (id) { return id !== gameId; });
      list.unshift(gameId);
      if (list.length > 6) list = list.slice(0, 6);
      try { localStorage.setItem('duoarena_recent', JSON.stringify(list)); } catch (e) {}
      return list;
    }
  };

  DuoArena.GAMES.forEach(function (g) {
    g.world = DuoArena.GAME_WORLD_MAP[g.id] || 'cyber';
    g.players = g.category === 'party' ? '2–4P' : (g.hasAI ? '1–2P' : '2P');
  });

  DuoArena.findGameMeta = function (id) {
    var norm = String(id || '').trim().toLowerCase();
    if (!norm) return null;
    return DuoArena.GAMES.find(function (g) { return g.id === norm; }) || null;
  };

  DuoArena.getGameMeta = function (id) {
    return DuoArena.findGameMeta(id) || DuoArena.GAMES[0];
  };

  /* =========================================================================
     UNIFIED PLAYER NAMING SYSTEM (100% Consistent Across All 46 Games)
     Standard:
       - AI mode:     "Bạn" vs "AI" (or "AI 1", "AI 2", "AI 3" in 3-4P)
       - Local mode:  "Người chơi 1", "Người chơi 2" (..."Người chơi 4")
       - Online mode: "Chủ phòng" vs "Khách"
     With optional piece/color tag: "<Name> (<Tag>)"
     ========================================================================= */
  DuoArena.Players = {
    name: function (mode, side, tag, totalPlayers) {
      var base;
      if (mode === 'online') {
        base = side === 1 ? 'Chủ phòng' : 'Khách';
      } else if (mode === 'ai') {
        if (side === 1) base = 'Bạn';
        else base = (totalPlayers && totalPlayers > 2) ? ('AI ' + (side - 1)) : 'AI';
      } else {
        base = 'Người chơi ' + side;
      }
      return tag ? (base + ' (' + tag + ')') : base;
    },
    turn: function (mode, turnSide, mySide, tag, hint) {
      var tail = hint ? (' — ' + hint) : '';
      if (mode === 'online') {
        if (turnSide === mySide) {
          return 'Lượt của bạn' + (tag ? ' (' + tag + ')' : '') + tail;
        }
        return 'Đang chờ đối thủ...';
      }
      if (mode === 'ai' && turnSide !== 1) {
        return 'AI' + (tag ? ' (' + tag + ')' : '') + ' đang suy nghĩ...';
      }
      return 'Lượt ' + this.name(mode, turnSide, tag) + tail;
    },
    win: function (mode, winnerSide, mySide, tag, scoreStr) {
      var sc = scoreStr ? (' (' + scoreStr + ')') : '';
      if (winnerSide === 3) return 'Hòa nhau' + sc + '!';
      if (mode === 'online') {
        return (winnerSide === mySide ? '🏆 Bạn chiến thắng' : '🏆 Đối thủ chiến thắng') + sc + '!';
      }
      return '🏆 ' + this.name(mode, winnerSide, tag) + ' chiến thắng' + sc + '!';
    }
  };



  /* =========================================================================
     VIEWPORT-AWARE CANVAS SIZER (Fits Mobile Portrait, Mobile Landscape & Desktop)
     ========================================================================= */
  DuoArena.fitCanvas = function (canvas, ctx, wrap, W, H, opts) {
    if (!canvas || !ctx || !wrap) return;
    var cfg = opts || {};
    var isCompact = window.innerWidth <= 820 || window.innerHeight <= 560;
    var reserve = cfg.hasControls
      ? (isCompact ? (cfg.mobileReserve || 248) : (cfg.desktopReserve || 190))
      : (isCompact ? (cfg.mobileReserve || 168) : (cfg.desktopReserve || 136));
    var maxW = Math.max(220, wrap.clientWidth || W);
    var maxH = Math.max(190, window.innerHeight - reserve);
    var maxScale = cfg.maxScale || 1.35;
    var scale = Math.min(maxW / W, maxH / H, maxScale);
    var dpr = Math.min(window.devicePixelRatio || 1, 2.25);
    canvas.style.width = Math.floor(W * scale) + 'px';
    canvas.style.height = Math.floor(H * scale) + 'px';
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    try {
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
    } catch (e) {}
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
    },
    chat: function () { tone(740, 0.07, 'sine', 0.05, 920); },
    ring: function () {
      tone(660, 0.14, 'sine', 0.07, 880);
      setTimeout(function () { tone(880, 0.18, 'sine', 0.07, 1046); }, 150);
    },
    spinTick: function (progress) {
      var p = Math.max(0, Math.min(1, progress || 0));
      var base = 520 + p * 260;
      tone(base, 0.055 + p * 0.03, 'triangle', 0.065 + p * 0.025, base * 0.82);
    },
    reveal: function () {
      tone(587, 0.11, 'triangle', 0.09);
      setTimeout(function () { tone(880, 0.14, 'triangle', 0.095); }, 85);
      setTimeout(function () { tone(1175, 0.24, 'sine', 0.1); }, 175);
    }
  };

  /* =========================================================================
     UNIKEY / VIETNAMESE IME COMPATIBILITY LAYER (WASD & ROOM CODES)
     ========================================================================= */
  var TELEX_CHAR_TO_CODE = {
    'ư': 'KeyW', 'Ư': 'KeyW', 'ă': 'KeyW', 'Ă': 'KeyW', 'ơ': 'KeyW', 'Ơ': 'KeyW',
    'â': 'KeyA', 'Â': 'KeyA',
    'đ': 'KeyD', 'Đ': 'KeyD',
    'ê': 'KeyE', 'Ê': 'KeyE',
    'ô': 'KeyO', 'Ô': 'KeyO',
    'á': 'KeyS', 'Á': 'KeyS', 'é': 'KeyS', 'É': 'KeyS', 'í': 'KeyS', 'Í': 'KeyS',
    'ó': 'KeyS', 'Ó': 'KeyS', 'ú': 'KeyS', 'Ú': 'KeyS', 'ý': 'KeyS', 'Ý': 'KeyS',
    'ắ': 'KeyS', 'Ắ': 'KeyS', 'ấ': 'KeyS', 'Ấ': 'KeyS', 'ế': 'KeyS', 'Ế': 'KeyS',
    'ố': 'KeyS', 'Ố': 'KeyS', 'ớ': 'KeyS', 'Ớ': 'KeyS', 'ứ': 'KeyS', 'Ứ': 'KeyS',
    'à': 'KeyF', 'À': 'KeyF', 'è': 'KeyF', 'È': 'KeyF', 'ì': 'KeyF', 'Ì': 'KeyF',
    'ò': 'KeyF', 'Ò': 'KeyF', 'ù': 'KeyF', 'Ù': 'KeyF', 'ỳ': 'KeyF', 'Ỳ': 'KeyF',
    'ằ': 'KeyF', 'Ằ': 'KeyF', 'ầ': 'KeyF', 'Ầ': 'KeyF', 'ề': 'KeyF', 'Ề': 'KeyF',
    'ồ': 'KeyF', 'Ồ': 'KeyF', 'ờ': 'KeyF', 'Ờ': 'KeyF', 'ừ': 'KeyF', 'Ừ': 'KeyF',
    'ả': 'KeyR', 'Ả': 'KeyR', 'ẻ': 'KeyR', 'Ẻ': 'KeyR', 'ỉ': 'KeyR', 'Ỉ': 'KeyR',
    'ỏ': 'KeyR', 'Ỏ': 'KeyR', 'ủ': 'KeyR', 'Ủ': 'KeyR', 'ỷ': 'KeyR', 'Ỷ': 'KeyR',
    'ẳ': 'KeyR', 'Ẳ': 'KeyR', 'ẩ': 'KeyR', 'Ẩ': 'KeyR', 'ể': 'KeyR', 'Ể': 'KeyR',
    'ổ': 'KeyR', 'Ổ': 'KeyR', 'ở': 'KeyR', 'Ở': 'KeyR', 'ử': 'KeyR', 'Ử': 'KeyR',
    'ã': 'KeyX', 'Ã': 'KeyX', 'ẽ': 'KeyX', 'Ẽ': 'KeyX', 'ĩ': 'KeyX', 'Ĩ': 'KeyX',
    'õ': 'KeyX', 'Õ': 'KeyX', 'ũ': 'KeyX', 'Ũ': 'KeyX', 'ỹ': 'KeyX', 'Ỹ': 'KeyX',
    'ẵ': 'KeyX', 'Ẵ': 'KeyX', 'ẫ': 'KeyX', 'Ẫ': 'KeyX', 'ễ': 'KeyX', 'Ễ': 'KeyX',
    'ỗ': 'KeyX', 'Ỗ': 'KeyX', 'ỡ': 'KeyX', 'Ỡ': 'KeyX', 'ữ': 'KeyX', 'Ữ': 'KeyX',
    'ạ': 'KeyJ', 'Ạ': 'KeyJ', 'ẹ': 'KeyJ', 'Ẹ': 'KeyJ', 'ị': 'KeyJ', 'Ị': 'KeyJ',
    'ọ': 'KeyJ', 'Ọ': 'KeyJ', 'ụ': 'KeyJ', 'Ụ': 'KeyJ', 'ỵ': 'KeyJ', 'Ỵ': 'KeyJ',
    'ặ': 'KeyJ', 'Ặ': 'KeyJ', 'ậ': 'KeyJ', 'Ậ': 'KeyJ', 'ệ': 'KeyJ', 'Ệ': 'KeyJ',
    'ộ': 'KeyJ', 'Ộ': 'KeyJ', 'ợ': 'KeyJ', 'Ợ': 'KeyJ', 'ự': 'KeyJ', 'Ự': 'KeyJ'
  };

  var TELEX_EXPAND = {
    'Đ': 'DD', 'Â': 'AA', 'Ă': 'AW', 'Ê': 'EE', 'Ô': 'OO', 'Ơ': 'OW', 'Ư': 'W',
    'Á': 'AS', 'À': 'AF', 'Ả': 'AR', 'Ã': 'AX', 'Ạ': 'AJ',
    'É': 'ES', 'È': 'EF', 'Ẻ': 'ER', 'Ẽ': 'EX', 'Ẹ': 'EJ',
    'Í': 'IS', 'Ì': 'IF', 'Ỉ': 'IR', 'Ĩ': 'IX', 'Ị': 'IJ',
    'Ó': 'OS', 'Ò': 'OF', 'Ỏ': 'OR', 'Õ': 'OX', 'Ọ': 'OJ',
    'Ú': 'US', 'Ù': 'UF', 'Ủ': 'UR', 'Ũ': 'UX', 'Ụ': 'UJ',
    'Ý': 'YS', 'Ỳ': 'YF', 'Ỷ': 'YR', 'Ỹ': 'YX', 'Ỵ': 'YJ',
    'Ắ': 'AWS', 'Ằ': 'AWF', 'Ẳ': 'AWR', 'Ẵ': 'AWX', 'Ặ': 'AWJ',
    'Ấ': 'AAS', 'Ầ': 'AAF', 'Ẩ': 'AAR', 'Ẫ': 'AAX', 'Ậ': 'AAJ',
    'Ế': 'EES', 'Ề': 'EEF', 'Ể': 'EER', 'Ễ': 'EEX', 'Ệ': 'EEJ',
    'Ố': 'OOS', 'Ồ': 'OOF', 'Ổ': 'OOR', 'Ỗ': 'OOX', 'Ộ': 'OOJ',
    'Ớ': 'OWS', 'Ờ': 'OWF', 'Ở': 'OWR', 'Ỡ': 'OWX', 'Ợ': 'OWJ',
    'Ứ': 'UWS', 'Ừ': 'UWF', 'Ử': 'UWR', 'Ữ': 'UWX', 'Ự': 'UWJ'
  };

  var _imeHintShown = false;
  DuoArena._warnImeOnce = function () {
    if (_imeHintShown) return;
    _imeHintShown = true;
    DuoArena.toast('Đang bật Unikey Tiếng Việt — game đã tự hỗ trợ WASD (tắt Unikey để giữ phím mượt nhất).');
  };

  DuoArena.resolveKey = function (e) {
    if (!e) return { code: '', synthesized: false };
    var c = e.code || '';
    if (c && c !== 'Unidentified' && c !== 'Process') {
      return { code: c, synthesized: false };
    }
    var k = e.key || '';
    if (k === ' ' || k === 'Spacebar') return { code: 'Space', synthesized: !c };
    if (k === 'Enter' || k === 'Escape' || k.indexOf('Arrow') === 0) return { code: k, synthesized: false };
    if (k === '[') return { code: 'BracketLeft', synthesized: false };
    if (k === ']') return { code: 'BracketRight', synthesized: false };
    if (k.length === 1 && ((k >= 'a' && k <= 'z') || (k >= 'A' && k <= 'Z'))) {
      return { code: 'Key' + k.toUpperCase(), synthesized: !c };
    }
    if (k.length === 1 && k >= '0' && k <= '9') {
      return { code: 'Digit' + k, synthesized: !c };
    }
    if (TELEX_CHAR_TO_CODE[k]) {
      return { code: TELEX_CHAR_TO_CODE[k], synthesized: true };
    }
    return { code: '', synthesized: false };
  };

  /* Continuous-hold keyboard tracker with automatic Unikey IME pulse release */
  DuoArena.createKeyInput = function (keysObj, opts) {
    var cfg = opts || {};
    var preventList = cfg.prevent || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
    var pulseTimers = {};

    function clearPulse(code) {
      if (pulseTimers[code]) { clearTimeout(pulseTimers[code]); delete pulseTimers[code]; }
    }
    function clearAll() {
      for (var k in keysObj) keysObj[k] = false;
      for (var p in pulseTimers) { clearTimeout(pulseTimers[p]); delete pulseTimers[p]; }
    }

    function onKeyDown(e) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      var res = DuoArena.resolveKey(e);
      if (!res.code) return;
      if (preventList.indexOf(res.code) !== -1) e.preventDefault();
      keysObj[res.code] = true;
      if (res.synthesized) {
        DuoArena._warnImeOnce();
        clearPulse(res.code);
        pulseTimers[res.code] = setTimeout(function () {
          keysObj[res.code] = false;
          delete pulseTimers[res.code];
        }, 210);
      }
      if (typeof cfg.onDown === 'function') cfg.onDown(res.code, e);
    }

    function onKeyUp(e) {
      var res = DuoArena.resolveKey(e);
      if (!res.code) return;
      clearPulse(res.code);
      keysObj[res.code] = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAll);

    return {
      clear: clearAll,
      destroy: function () {
        clearAll();
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', clearAll);
      }
    };
  };

  /* =========================================================================
     HIGH-SPEED & CROSS-NETWORK PEERJS ONLINE MANAGER (v17.4.0)
     - Zero-Penalty Trickle ICE (iceCandidatePoolSize: 0) with STUN + TURN on BOTH sides
     - Automatic Forced-Relay Fallback (iceTransportPolicy: 'relay') for strict 4G/5G CGNAT
     - RTCPeerConnection ICE-state monitoring (fast fail on 'failed', never cuts healthy handshakes)
     - Host accepts late '__hello' & '__rejoin' seamlessly (no ghost disconnect on remote retry)
     - Mobile/iOS Room Survival: auto-reconnect + exact-code resurrection + WakeLock + Heartbeat
     ========================================================================= */
  var PEER_PREFIX = 'duoarena26-';
  var MM_PREFIX = 'choide26-mm-';
  // Unikey-safe 26-char alphabet: excludes vowels, W, D, 0, 1 so generated room codes NEVER trigger Telex or VNI!
  var CODE_CHARS = 'BCFGHJKLMNPQRSTVXZ23456789';

  var STUN_ICE = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];
  var TURN_ICE = [
    { urls: 'turn:openrelay.metered.ca:80',                username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:80?transport=tcp',  username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443',               username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turns:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }
  ];
  var ALL_ICE = STUN_ICE.concat(TURN_ICE);

  // Trickle ICE with pool=0: LAN/STUN connects in <300ms while TURN trickles in parallel with ZERO startup delay!
  var PEER_CONFIG_ALL = {
    debug: 0,
    pingInterval: 5000,
    config: { iceCandidatePoolSize: 0, iceTransportPolicy: 'all', iceServers: ALL_ICE }
  };
  // Forced TURN Relay: bypasses strict Symmetric NAT / 4G CGNAT / firewalls that stall direct UDP
  var PEER_CONFIG_FORCE_RELAY = {
    debug: 0,
    pingInterval: 5000,
    config: { iceCandidatePoolSize: 0, iceTransportPolicy: 'relay', iceServers: ALL_ICE }
  };

  function makePeer(id, forceRelay) {
    var cfg = forceRelay ? PEER_CONFIG_FORCE_RELAY : PEER_CONFIG_ALL;
    return id ? new window.Peer(id, cfg) : new window.Peer(cfg);
  }

  function bindIceFailMonitor(conn, onIceFailed) {
    if (!conn || typeof onIceFailed !== 'function') return;
    var fired = false;
    function triggerFail() {
      if (fired) return;
      fired = true;
      onIceFailed();
    }
    try {
      if (typeof conn.on === 'function') {
        conn.on('iceStateChanged', function (state) {
          if (state === 'failed') triggerFail();
        });
      }
      var pc = conn.peerConnection;
      if (pc && typeof pc.addEventListener === 'function') {
        pc.addEventListener('iceconnectionstatechange', function () {
          if (pc.iceConnectionState === 'failed') triggerFail();
        });
      }
    } catch (e) {}
  }

  function genCode() {
    var s = '';
    for (var i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function cleanCode(raw, prevCleaned) {
    var str = String(raw || '').trim().toUpperCase();
    var out = '';
    var prev = String(prevCleaned || '').toUpperCase();
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if ((ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9')) {
        out += ch;
      } else if (ch === 'Ư') {
        if (prev && str.length === prev.length && prev[i] === 'U') out += 'UW';
        else out += 'W';
      } else if (TELEX_EXPAND[ch]) {
        out += TELEX_EXPAND[ch];
      }
    }
    return out.replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  DuoArena.cleanCode = cleanCode;

  DuoArena.Net = {
    peer: null, conn: null, role: null, code: null, gameId: null, remotePeerId: null, connected: false,
    pingMs: 0,
    _session: 0,
    _msgHandler: null, _sysMsgHandler: null, _callHandler: null, _closeHandler: null, _statusHandler: null,
    _watchdog: null, _hbTimer: null, _lastPongAt: 0, _lastPingSentAt: 0,
    _reconnecting: false, _reconnectTimer: null, _peerLeftCleanly: false,
    _hostCb: null, _hostWaiting: false, _hostReopenTimer: null, _hostFailCount: 0,
    _mmSession: 0, _mmPeers: [], _mmTimers: [],
    _wakeLock: null, _lifecycleBound: false,

    onMessage: function (fn) { this._msgHandler = fn; },
    onSystemMessage: function (fn) { this._sysMsgHandler = fn; },
    onCall: function (fn) { this._callHandler = fn; },
    onClose: function (fn) { this._closeHandler = fn; },
    onStatus: function (fn) { this._statusHandler = fn; },

    _acquireWakeLock: function () {
      var self = this;
      if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function' || document.hidden || self._wakeLock) return;
      navigator.wakeLock.request('screen').then(function (lock) {
        self._wakeLock = lock;
        lock.addEventListener('release', function () {
          if (self._wakeLock === lock) self._wakeLock = null;
        });
      }).catch(function () {});
    },

    _releaseWakeLock: function () {
      if (this._wakeLock) {
        try { this._wakeLock.release(); } catch (e) {}
        this._wakeLock = null;
      }
    },

    _bindLifecycle: function () {
      if (this._lifecycleBound) return;
      this._lifecycleBound = true;
      var self = this;

      function onResume() {
        if (document.hidden) return;
        if (self._hostWaiting || self.connected || self._mmPeers.length > 0) self._acquireWakeLock();
        if (self._hostWaiting && self.role === 'host' && self.code) {
          self._hostFailCount = 0;
          self._ensureHostAlive();
          return;
        }
        if (self.connected && self.peer && !self.peer.destroyed && self.peer.disconnected) {
          try { self.peer.reconnect(); } catch (e) {}
        }
        if (self.connected && (!self.conn || !self.conn.open)) {
          self._handleLiveDrop();
        }
        if (self._mmPeers.length > 0) {
          self._mmPeers.forEach(function (p) {
            if (p && !p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) {} }
          });
        }
      }

      document.addEventListener('visibilitychange', onResume);
      window.addEventListener('focus', onResume);
      window.addEventListener('online', onResume);
      window.addEventListener('pageshow', function (e) { if (e.persisted) onResume(); });
    },

    _stopHeartbeat: function () {
      if (this._hbTimer) { clearInterval(this._hbTimer); this._hbTimer = null; }
      if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null; }
      this._reconnecting = false;
    },

    _startHeartbeat: function () {
      var self = this;
      self._stopHeartbeat();
      self._lastPongAt = Date.now();
      var sess = self._session;
      self._hbTimer = setInterval(function () {
        if (sess !== self._session || !self.connected) { self._stopHeartbeat(); return; }
        if (document.hidden) return;
        if (self.peer && !self.peer.destroyed && self.peer.disconnected) {
          try { self.peer.reconnect(); } catch (e) {}
        }
        if (self.conn && self.conn.open) {
          self._lastPingSentAt = Date.now();
          try { self.conn.send({ type: '__ping', t: self._lastPingSentAt }); } catch (e) {}
        }
        // Tolerate up to 16s of silent mobile latency/module-load before declaring live drop
        if (Date.now() - self._lastPongAt > 16000 && !self._reconnecting) {
          self._handleLiveDrop();
        }
      }, 3500);
    },

    _routeLiveData: function (data) {
      if (!data) return;
      this._lastPongAt = Date.now();
      if (data.type === '__ping') { this.send({ type: '__pong', t: data.t || 0 }); return; }
      if (data.type === '__pong') { if (data.t) this.pingMs = Math.max(1, Date.now() - data.t); return; }
      if (data.type === '__sys_leave') {
        this._peerLeftCleanly = true;
        this._stopHeartbeat();
        var was = this.connected;
        this.connected = false;
        if (this.conn) { try { this.conn.close(); } catch (e) {} this.conn = null; }
        if (was && typeof this._closeHandler === 'function') this._closeHandler();
        return;
      }
      if (typeof data.type === 'string' && data.type.indexOf('__sys_') === 0) {
        if (typeof this._sysMsgHandler === 'function') this._sysMsgHandler(data);
        return;
      }
      if (typeof this._msgHandler === 'function') this._msgHandler(data);
    },

    _handleLiveDrop: function () {
      var self = this;
      if (!self.connected || self._reconnecting || self._peerLeftCleanly) return;
      self._reconnecting = true;
      var sess = self._session;
      if (typeof self._statusHandler === 'function') {
        self._statusHandler('reconnecting', 'Đường truyền chập chờn — đang tự kết nối lại...');
      }

      var deadline = Date.now() + 14000;
      if (self.role === 'host') {
        if (self.peer && !self.peer.destroyed && self.peer.disconnected) {
          try { self.peer.reconnect(); } catch (e) {}
        }
        self._reconnectTimer = setTimeout(function () {
          if (sess !== self._session || !self._reconnecting) return;
          self._reconnecting = false;
          if (!self.conn || !self.conn.open) {
            self._stopHeartbeat();
            var was = self.connected;
            self.connected = false;
            if (was && typeof self._closeHandler === 'function') self._closeHandler();
          }
        }, 14500);
        return;
      }

      // Guest actively redials Host (attempt 1: ALL, attempt 2+: FORCED RELAY without thrashing open Peer)
      var redialAttempt = 0;
      var redialHasRelay = false;
      function tryRedial() {
        if (sess !== self._session || !self._reconnecting || self._peerLeftCleanly) return;
        if (self.conn && self.conn.open && (Date.now() - self._lastPongAt < 5000)) {
          self._reconnecting = false;
          if (typeof self._statusHandler === 'function') self._statusHandler('connected', 'Đã khôi phục kết nối!');
          return;
        }
        if (Date.now() >= deadline) {
          self._reconnecting = false;
          self._stopHeartbeat();
          var was = self.connected;
          self.connected = false;
          if (was && typeof self._closeHandler === 'function') self._closeHandler();
          return;
        }
        redialAttempt++;
        var wantRelay = redialAttempt >= 2;
        function dialNow() {
          if (sess !== self._session || !self._reconnecting || self._peerLeftCleanly || !self.remotePeerId) return;
          try {
            var newConn = self.peer.connect(self.remotePeerId, { reliable: true, serialization: 'json' });
            newConn.on('open', function () {
              if (sess !== self._session) { try { newConn.close(); } catch (e) {} return; }
              if (self.conn && self.conn !== newConn) { try { self.conn.close(); } catch (e) {} }
              self.conn = newConn;
              self._reconnecting = false;
              self._lastPongAt = Date.now();
              if (self._reconnectTimer) { clearTimeout(self._reconnectTimer); self._reconnectTimer = null; }
              try { newConn.send({ type: '__rejoin', code: self.code }); } catch (e) {}
              if (typeof self._statusHandler === 'function') self._statusHandler('connected', 'Đã khôi phục kết nối!');
            });
            newConn.on('data', function (d) {
              if (newConn !== self.conn) return;
              if (d && (d.type === '__rejoin_ok' || d.type === '__welcome')) { self._lastPongAt = Date.now(); return; }
              self._routeLiveData(d);
            });
            newConn.on('close', function () {
              if (newConn === self.conn && !self._peerLeftCleanly) self._handleLiveDrop();
            });
          } catch (e) {}
        }

        if (!self.peer || self.peer.destroyed || (wantRelay && !redialHasRelay)) {
          if (self.peer) { try { self.peer.destroy(); } catch (e) {} }
          redialHasRelay = wantRelay;
          self.peer = makePeer(null, wantRelay);
          self.peer.on('call', function (mc) { if (typeof self._callHandler === 'function') self._callHandler(mc); });
          self.peer.once('open', dialNow);
        } else if (self.peer.disconnected) {
          try { self.peer.reconnect(); } catch (e) {}
          self.peer.once('open', dialNow);
        } else if (self.peer.open) {
          dialNow();
        }
        self._reconnectTimer = setTimeout(tryRedial, 3600);
      }
      tryRedial();
    },

    _acceptHostRejoin: function (conn, sess) {
      var self = this;
      function adoptConn(replyType) {
        if (sess !== self._session) return;
        if (self.conn && self.conn !== conn) { try { self.conn.close(); } catch (e) {} }
        self.conn = conn;
        self.remotePeerId = conn.peer || self.remotePeerId;
        self._reconnecting = false;
        self._lastPongAt = Date.now();
        if (self._reconnectTimer) { clearTimeout(self._reconnectTimer); self._reconnectTimer = null; }
        try {
          if (replyType === '__welcome') conn.send({ type: '__welcome', gameId: self.gameId, code: self.code });
          else conn.send({ type: '__rejoin_ok' });
        } catch (e) {}
        if (typeof self._statusHandler === 'function') self._statusHandler('connected', 'Đối thủ đã kết nối lại!');
      }

      conn.on('data', function (data) {
        if (sess !== self._session) return;
        if (data && data.type === '__rejoin') { adoptConn('__rejoin_ok'); return; }
        // Handle late Guest retry that arrived right after Host already mounted the game!
        if (data && data.type === '__hello') { adoptConn('__welcome'); return; }
        if (conn === self.conn) self._routeLiveData(data);
      });
      conn.on('close', function () {
        if (conn === self.conn && self.connected && !self._peerLeftCleanly) self._handleLiveDrop();
      });
    },

    send: function (payload) {
      if (this.conn && this.conn.open) {
        try { this.conn.send(payload); return true; } catch (e) { return false; }
      }
      return false;
    },

    callPeer: function (localStream) {
      if (!this.peer || !this.remotePeerId || !this.connected) return null;
      try {
        if (this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect();
        return this.peer.call(this.remotePeerId, localStream);
      } catch (e) { return null; }
    },

    cancelMatchmaking: function () {
      this._mmSession++;
      if (this._mmTimers.length) {
        this._mmTimers.forEach(clearTimeout);
        this._mmTimers = [];
      }
      if (this._mmPeers.length) {
        this._mmPeers.forEach(function (p) { try { p.destroy(); } catch (e) {} });
        this._mmPeers = [];
      }
      if (!this.connected && !this._hostWaiting) this._releaseWakeLock();
    },

    disconnect: function (silent) {
      this._session++;
      this.cancelMatchmaking();
      this._stopHeartbeat();
      if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
      if (this._hostReopenTimer) { clearTimeout(this._hostReopenTimer); this._hostReopenTimer = null; }
      this._hostWaiting = false;
      this._hostCb = null;
      this._hostFailCount = 0;
      this._peerLeftCleanly = true;

      var wasConnected = this.connected;
      if (wasConnected && this.conn && this.conn.open) {
        try { this.conn.send({ type: '__sys_leave' }); } catch (e) {}
      }
      this.connected = false; this.role = null; this.code = null; this.remotePeerId = null; this.pingMs = 0;
      if (this.conn) { try { this.conn.close(); } catch (e) {} this.conn = null; }
      if (this.peer) { try { this.peer.destroy(); } catch (e) {} this.peer = null; }
      this._releaseWakeLock();
      if (!silent && wasConnected && typeof this._closeHandler === 'function') this._closeHandler();
    },

    _ensurePeerLib: function () {
      if (typeof window.Peer !== 'undefined') return Promise.resolve(true);
      if (typeof window.__loadPeerLib === 'function') return window.__loadPeerLib();
      var p = window.__peerLoadPromise || Promise.resolve(false);
      return p.then(function (ok) { return ok && typeof window.Peer !== 'undefined'; });
    },

    _ensureHostAlive: function () {
      var self = this;
      if (!self._hostWaiting || self.role !== 'host' || !self.code) return;
      var cb = self._hostCb || {};
      var p = self.peer;

      if (p && !p.destroyed && !p.disconnected && p.open) {
        if (typeof cb.onStatus === 'function') {
          cb.onStatus('Đang chờ người chơi thứ 2 nhập mã <strong>' + self.code + '</strong>...', 'ready');
        }
        return;
      }

      if (p && !p.destroyed && p.disconnected) {
        if (typeof cb.onStatus === 'function') {
          cb.onStatus('Đang khôi phục kết nối phòng <strong>' + self.code + '</strong>...', 'recovering');
        }
        try { p.reconnect(); } catch (e) {}
        if (self._hostReopenTimer) clearTimeout(self._hostReopenTimer);
        var sess = self._session;
        var savedCode = self.code;
        var savedGame = self.gameId;
        self._hostReopenTimer = setTimeout(function () {
          if (sess !== self._session || !self._hostWaiting) return;
          if (!self.peer || self.peer.destroyed || self.peer.disconnected) {
            self._openHostPeer(savedCode, savedGame, cb, true);
          }
        }, 2600);
        return;
      }

      self._openHostPeer(self.code, self.gameId, cb, true);
    },

    _openHostPeer: function (targetCode, gameId, callbacks, isResurrect) {
      var self = this;
      var sess = self._session;
      var cb = callbacks || {};
      var attempts = 0;

      function tryOpen(codeToUse) {
        if (sess !== self._session) return;
        attempts++;
        var code = codeToUse || genCode();
        self.code = code;

        if (self.peer) { try { self.peer.destroy(); } catch (e) {} self.peer = null; }
        // Trickle ICE with STUN + TURN enabled on Host (pool=0 -> zero startup penalty, full NAT traversal!)
        var peer = makePeer(PEER_PREFIX + code, false);
        self.peer = peer;
        var opened = false;
        var reconnectTries = 0;

        if (self._watchdog) clearTimeout(self._watchdog);
        self._watchdog = setTimeout(function () {
          if (sess !== self._session || opened || self.connected) return;
          if (isResurrect && self._hostWaiting && self._hostFailCount < 5) {
            self._hostFailCount++;
            if (typeof cb.onStatus === 'function') {
              cb.onStatus('Mạng chậm — đang giữ phòng <strong>' + code + '</strong>...', 'recovering');
            }
            tryOpen(code);
          } else {
            self.disconnect(true);
            if (typeof cb.onError === 'function') {
              cb.onError('Máy chủ định tuyến phản hồi chậm. Vui lòng thử tạo phòng lại.');
            }
          }
        }, 10000);

        peer.on('open', function () {
          if (sess !== self._session || peer !== self.peer) { try { peer.destroy(); } catch (e) {} return; }
          opened = true;
          reconnectTries = 0;
          self._hostFailCount = 0;
          if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
          if (self._hostReopenTimer) { clearTimeout(self._hostReopenTimer); self._hostReopenTimer = null; }
          if (typeof cb.onReady === 'function') cb.onReady(code, !!isResurrect);
        });

        peer.on('disconnected', function () {
          if (sess !== self._session || peer !== self.peer) return;
          if (self._hostWaiting && !self.connected) {
            if (typeof cb.onStatus === 'function') {
              cb.onStatus('Đang tự nối lại tín hiệu phòng <strong>' + self.code + '</strong>...', 'recovering');
            }
            if (!document.hidden && reconnectTries < 4) {
              reconnectTries++;
              setTimeout(function () {
                if (sess !== self._session || peer !== self.peer || peer.destroyed) return;
                if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
              }, reconnectTries * 750);
            }
          } else if (self.connected && !document.hidden) {
            setTimeout(function () {
              if (sess !== self._session || peer !== self.peer || peer.destroyed) return;
              if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
            }, 900);
          }
        });

        peer.on('call', function (mediaConn) {
          if (sess !== self._session) return;
          if (typeof self._callHandler === 'function') self._callHandler(mediaConn);
        });

        peer.on('connection', function (conn) {
          if (sess !== self._session || peer !== self.peer) { try { conn.close(); } catch (e) {} return; }
          if (self.connected) {
            self._acceptHostRejoin(conn, sess);
            return;
          }

          if (self.conn && self.conn !== conn) { try { self.conn.close(); } catch (e) {} }
          self.conn = conn;
          self.remotePeerId = conn.peer || null;
          var handshakeDone = false;
          var welcomeTimer = null;

          function sendWelcome() {
            if (sess !== self._session || handshakeDone) {
              if (welcomeTimer) { clearInterval(welcomeTimer); welcomeTimer = null; }
              return;
            }
            if (conn && conn.open) {
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
            }
          }

          function completeHostHandshake() {
            if (handshakeDone || sess !== self._session) return;
            handshakeDone = true;
            if (welcomeTimer) { clearInterval(welcomeTimer); welcomeTimer = null; }
            self._hostWaiting = false;
            self._peerLeftCleanly = false;
            self.connected = true;
            self.remotePeerId = conn.peer || self.remotePeerId;
            try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
            self._startHeartbeat();
            if (typeof cb.onConnected === 'function') {
              cb.onConnected({ role: 'host', gameId: self.gameId, code: self.code });
            }
          }

          conn.on('open', function () {
            if (sess !== self._session) return;
            self.remotePeerId = conn.peer || self.remotePeerId;
            if (typeof cb.onStatus === 'function') {
              cb.onStatus('Đối thủ đang vào phòng <strong>' + self.code + '</strong>...', 'ready');
            }
            sendWelcome();
            if (!welcomeTimer) welcomeTimer = setInterval(sendWelcome, 300);
          });

          conn.on('data', function (data) {
            if (sess !== self._session) return;
            if (data && data.type === '__hello') { completeHostHandshake(); return; }
            if (conn === self.conn) self._routeLiveData(data);
          });

          conn.on('close', function () {
            if (welcomeTimer) { clearInterval(welcomeTimer); welcomeTimer = null; }
            if (conn === self.conn && self.connected && !self._peerLeftCleanly) self._handleLiveDrop();
          });

          conn.on('error', function () {
            if (welcomeTimer) { clearInterval(welcomeTimer); welcomeTimer = null; }
            if (!self.connected && self._hostWaiting && typeof cb.onStatus === 'function') {
              cb.onStatus('Đang chờ người chơi thứ 2 nhập mã <strong>' + self.code + '</strong>...', 'ready');
            }
          });

          if (conn.open) {
            sendWelcome();
            welcomeTimer = setInterval(sendWelcome, 300);
          }
        });

        peer.on('error', function (err) {
          if (sess !== self._session || peer !== self.peer) return;
          var kind = err && err.type ? err.type : '';
          if (kind === 'unavailable-id' && !opened) {
            try { peer.destroy(); } catch (e) {}
            if (isResurrect && attempts < 4) {
              if (typeof cb.onStatus === 'function') {
                cb.onStatus('Đang lấy lại mã phòng <strong>' + code + '</strong>...', 'recovering');
              }
              self._hostReopenTimer = setTimeout(function () { tryOpen(code); }, 1200);
              return;
            }
            if (attempts < 4) { tryOpen(null); return; }
          }
          if (self._hostWaiting && (kind === 'network' || kind === 'server-error' || kind === 'socket-error' || kind === 'socket-closed' || kind === 'disconnected')) {
            self._hostFailCount++;
            if (self._hostFailCount <= 5) {
              if (typeof cb.onStatus === 'function') {
                cb.onStatus('Mạng chập chờn — đang tự khôi phục phòng <strong>' + self.code + '</strong> (' + self._hostFailCount + '/5)...', 'recovering');
              }
              if (self._hostReopenTimer) clearTimeout(self._hostReopenTimer);
              self._hostReopenTimer = setTimeout(function () {
                if (sess === self._session && self._hostWaiting) self._ensureHostAlive();
              }, 1400);
              return;
            }
            self._hostWaiting = false;
            self.disconnect(true);
            if (typeof cb.onError === 'function') {
              cb.onError('Mạng đang không ổn định — không thể kết nối máy chủ phòng. Kiểm tra Wi-Fi/4G rồi bấm Tạo lại.');
            }
            return;
          }
          if (!self.connected) {
            if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
            if (typeof cb.onError === 'function') {
              cb.onError('Không thể tạo phòng (' + (kind || 'lỗi mạng') + '). Vui lòng thử lại.');
            }
          }
        });
      }

      tryOpen(targetCode);
    },

    createRoom: function (gameId, callbacks, preferredCode) {
      var self = this;
      self._bindLifecycle();
      self.disconnect(true);
      self.gameId = gameId || 'firewater';
      self.role = 'host';
      self._hostWaiting = true;
      self._hostCb = callbacks || {};
      self._peerLeftCleanly = false;
      self._acquireWakeLock();

      var initCode = preferredCode ? cleanCode(preferredCode) : '';
      if (initCode.length !== 6) initCode = null;
      var sess = self._session;

      self._ensurePeerLib().then(function (ready) {
        if (sess !== self._session) return;
        if (!ready) {
          self._hostWaiting = false;
          if (callbacks && callbacks.onError) callbacks.onError('Không tải được thư viện P2P. Vui lòng kiểm tra kết nối mạng.');
          return;
        }
        self._openHostPeer(initCode, self.gameId, callbacks, !!initCode);
      });
    },

    joinRoom: function (rawCode, expectedGameId, callbacks) {
      var self = this;
      self._bindLifecycle();
      var code = cleanCode(rawCode);
      if (code.length !== 6) {
        if (callbacks && callbacks.onError) callbacks.onError('Mã phòng phải gồm đúng 6 ký tự chữ/số.');
        return;
      }

      self.disconnect(true);
      self.role = 'guest';
      self.code = code;
      self.gameId = expectedGameId || null;
      self.remotePeerId = PEER_PREFIX + code;
      self._peerLeftCleanly = false;
      self._acquireWakeLock();

      var sess = self._session;
      var cb = callbacks || {};
      if (cb.onStatus) cb.onStatus('Đang kết nối tới phòng ' + code + '...');

      self._ensurePeerLib().then(function (ready) {
        if (sess !== self._session) return;
        if (!ready) {
          if (cb.onError) cb.onError('Không tải được thư viện P2P. Vui lòng kiểm tra kết nối mạng.');
          return;
        }

        var finished = false;
        var helloTimer = null;
        var attemptTimer = null;
        var retryTimer = null;
        var attemptNum = 0;
        var MAX_ATTEMPTS = 8;
        var forceRelay = false; // Attempt 1: STUN+TURN Trickle ('all'); if ICE stalls/fails -> Force TURN Relay ('relay')!
        var peer = null;
        var peerForceRelay = false;

        function clearJoinTimers() {
          if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
          if (attemptTimer) { clearTimeout(attemptTimer); attemptTimer = null; }
          if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
          if (self._watchdog) { clearTimeout(self._watchdog); self._watchdog = null; }
        }

        self._watchdog = setTimeout(function () {
          if (finished || sess !== self._session) return;
          finished = true;
          clearJoinTimers();
          self.disconnect(true);
          if (cb.onError) {
            cb.onError('Không kết nối được tới phòng ' + code + '. Kiểm tra lại mã, mạng 4G/Wi-Fi hoặc nhắc chủ phòng giữ tab mở.');
          }
        }, 42000);

        function ensureGuestPeer(onOpen) {
          if (peer && !peer.destroyed && peer.open && peerForceRelay === forceRelay) {
            onOpen();
            return;
          }
          if (peer) { try { peer.destroy(); } catch (e) {} }
          peerForceRelay = forceRelay;
          peer = makePeer(null, forceRelay);
          self.peer = peer;

          peer.on('call', function (mediaConn) {
            if (sess !== self._session) return;
            if (typeof self._callHandler === 'function') self._callHandler(mediaConn);
          });

          peer.on('open', function () {
            if (finished || sess !== self._session) return;
            onOpen();
          });

          peer.on('error', function (err) {
            if (finished || sess !== self._session) return;
            var kind = err && err.type ? err.type : '';
            if (kind === 'peer-unavailable') {
              scheduleRetry('Chưa thấy chủ phòng ' + code + ' — đang tự thử lại (' + attemptNum + '/' + MAX_ATTEMPTS + ')...', 1500);
            } else {
              forceRelay = true;
              try { peer.destroy(); } catch (e) {}
              peer = null;
              scheduleRetry('Đang chuyển sang đường truyền trung chuyển (' + attemptNum + '/' + MAX_ATTEMPTS + ')...', 1200);
            }
          });
        }

        function scheduleRetry(statusMsg, delayMs) {
          if (finished || sess !== self._session) return;
          if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
          if (attemptTimer) { clearTimeout(attemptTimer); attemptTimer = null; }
          if (self.conn) { try { self.conn.close(); } catch (e) {} self.conn = null; }

          if (attemptNum >= MAX_ATTEMPTS) {
            finished = true;
            clearJoinTimers();
            self.disconnect(true);
            if (cb.onError) {
              cb.onError('Không kết nối được tới phòng ' + code + '. Hai mạng có thể đang chặn P2P — thử đổi Wi-Fi/4G rồi vào lại.');
            }
            return;
          }
          if (cb.onStatus) cb.onStatus(statusMsg);
          if (retryTimer) clearTimeout(retryTimer);
          retryTimer = setTimeout(dialOnce, delayMs || 1400);
        }

        function dialOnce() {
          if (finished || sess !== self._session) return;
          attemptNum++;
          if (cb.onStatus) {
            cb.onStatus(attemptNum === 1
              ? ('Đang kết nối tới phòng ' + code + '...')
              : (forceRelay
                  ? ('Đang kết nối xuyên NAT qua máy chủ trung chuyển (' + attemptNum + '/' + MAX_ATTEMPTS + ')...')
                  : ('Đang tìm phòng ' + code + ' (lần ' + attemptNum + '/' + MAX_ATTEMPTS + ')...')));
          }

          ensureGuestPeer(function () {
            if (finished || sess !== self._session) return;
            var conn;
            try {
              conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
            } catch (e) {
              forceRelay = true;
              scheduleRetry('Đang thử đường truyền trung chuyển (' + attemptNum + '/' + MAX_ATTEMPTS + ')...', 1000);
              return;
            }
            self.conn = conn;

            // Give remote cross-ISP ICE + DTLS generous 8.5s (11s on forced relay); alternate modes if one stalls
            if (attemptTimer) clearTimeout(attemptTimer);
            attemptTimer = setTimeout(function () {
              if (!finished && sess === self._session && conn === self.conn) {
                forceRelay = !forceRelay;
                scheduleRetry(forceRelay
                  ? 'Mạng ở xa phản hồi chậm — chuyển sang đường truyền trung chuyển TURN...'
                  : 'Máy chủ trung chuyển chậm — thử lại đường truyền song song...', 600);
              }
            }, forceRelay ? 11000 : 8500);

            // Fast-fail if WebRTC ICE explicitly reports 'failed' (switches immediately without waiting 8.5s)
            bindIceFailMonitor(conn, function () {
              if (!finished && sess === self._session && conn === self.conn) {
                forceRelay = !forceRelay;
                scheduleRetry(forceRelay
                  ? 'Mạng chặn kết nối trực tiếp — đang xuyên NAT qua TURN...'
                  : 'Đường truyền trung chuyển gián đoạn — đang thử lại...', 500);
              }
            });

            function sendHello() {
              if (sess !== self._session || finished) {
                if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
                return;
              }
              if (conn && conn.open) {
                try { conn.send({ type: '__hello', version: 3 }); } catch (e) {}
              }
            }

            var openHandled = false;
            function onConnOpen() {
              if (openHandled || finished || sess !== self._session || conn !== self.conn) return;
              openHandled = true;
              // Connection is OPEN: reset attemptTimer to 6s so __welcome ALWAYS arrives safely
              if (attemptTimer) clearTimeout(attemptTimer);
              attemptTimer = setTimeout(function () {
                if (!finished && sess === self._session && conn === self.conn) {
                  scheduleRetry('Đồng bộ chậm — đang kết nối lại phòng ' + code + '...', 600);
                }
              }, 6000);
              if (cb.onStatus) cb.onStatus('Đã kết nối phòng! Đang đồng bộ trò chơi...');
              sendHello();
              if (helloTimer) clearInterval(helloTimer);
              helloTimer = setInterval(sendHello, 300);
            }

            conn.on('open', onConnOpen);

            conn.on('data', function (data) {
              if (sess !== self._session) return;
              if (data && data.type === '__welcome') {
                if (finished) return;
                finished = true;
                clearJoinTimers();
                try { conn.send({ type: '__hello', version: 3 }); } catch (e) {}
                self.connected = true;
                self._peerLeftCleanly = false;
                self.gameId = data.gameId || self.gameId || 'firewater';
                self._startHeartbeat();
                if (cb.onConnected) cb.onConnected({ role: 'guest', gameId: self.gameId, code: code });
                return;
              }
              if (conn === self.conn) self._routeLiveData(data);
            });

            conn.on('close', function () {
              if (finished && conn === self.conn && self.connected && !self._peerLeftCleanly) {
                self._handleLiveDrop();
              } else if (!finished && conn === self.conn) {
                forceRelay = true;
                scheduleRetry('Kết nối bị ngắt — đang thử đường truyền trung chuyển...', 800);
              }
            });

            conn.on('error', function () {
              if (!finished && conn === self.conn) {
                forceRelay = true;
                scheduleRetry('Đường truyền gián đoạn — đang thử lại (' + attemptNum + '/' + MAX_ATTEMPTS + ')...', 900);
              }
            });

            if (conn.open) onConnOpen();
          });
        }

        dialOnce();
      });
    },

    /* =========================================================================
       FAST & CROSS-NETWORK SERVERLESS P2P MATCHMAKING
       - Empty slots exit in ~200ms (instant peer-unavailable detection)
       - Occupied remote slots get 5.5s (8s on forced relay) to complete ICE+DTLS
       - Periodic probes alternate ALL ('all') <-> FORCED TURN RELAY ('relay')
       ========================================================================= */
    findMatch: function (wantGameId, callbacks) {
      var self = this;
      self._bindLifecycle();
      var cb = callbacks || {};
      var want = (wantGameId && DuoArena.findGameMeta(wantGameId)) ? wantGameId : 'any';

      self.disconnect(true);
      self._acquireWakeLock();
      var mySession = ++self._mmSession;
      var matched = false;
      var localPeers = [];
      var localTimers = [];
      var myOwnedIds = {};

      function isStale() { return matched || mySession !== self._mmSession; }
      function addTimer(fn, ms) {
        var id = setTimeout(function () {
          var idx = localTimers.indexOf(id);
          if (idx !== -1) localTimers.splice(idx, 1);
          if (!isStale()) fn();
        }, ms);
        localTimers.push(id);
        self._mmTimers.push(id);
        return id;
      }
      function trackPeer(p) {
        localPeers.push(p);
        self._mmPeers.push(p);
        return p;
      }
      function untrackPeer(p) {
        var i1 = localPeers.indexOf(p);
        if (i1 !== -1) localPeers.splice(i1, 1);
        var i2 = self._mmPeers.indexOf(p);
        if (i2 !== -1) self._mmPeers.splice(i2, 1);
      }
      function cleanupOthers(keepPeer) {
        localTimers.forEach(clearTimeout);
        localTimers = [];
        self._mmTimers.forEach(clearTimeout);
        self._mmTimers = [];
        localPeers.forEach(function (p) {
          if (p !== keepPeer) { try { p.destroy(); } catch (e) {} }
        });
        localPeers = [];
        self._mmPeers = [];
      }

      function pickRandomOnlineGame() {
        var pool = DuoArena.GAMES.filter(function (g) { return g.modes && g.modes.indexOf('online') !== -1; });
        var pick = pool[Math.floor(Math.random() * pool.length)] || DuoArena.GAMES[0];
        return pick.id;
      }

      function promoteMatch(winPeer, winConn, role, resolvedGameId, matchCode, crossMatched) {
        matched = true;
        cleanupOthers(winPeer);
        self.peer = winPeer;
        self.conn = winConn;
        self.role = role;
        self.gameId = resolvedGameId;
        self.code = matchCode;
        self.remotePeerId = winConn.peer || null;
        self._peerLeftCleanly = false;
        self.connected = true;

        winPeer.on('call', function (mediaConn) {
          if (typeof self._callHandler === 'function') self._callHandler(mediaConn);
        });
        winConn.on('close', function () {
          if (winConn === self.conn && self.connected && !self._peerLeftCleanly) self._handleLiveDrop();
        });
        self._startHeartbeat();
        if (typeof cb.onMatched === 'function') {
          cb.onMatched({
            role: role,
            gameId: resolvedGameId,
            code: matchCode,
            crossMatched: !!crossMatched
          });
        }
      }

      function probeTargets(targetIds, forceRelay, onNoMatch) {
        if (isStale()) return;
        if (!targetIds || targetIds.length === 0) { if (onNoMatch) onNoMatch(); return; }

        var seeker = trackPeer(makePeer(null, !!forceRelay));
        var probeConns = [];
        var finishedProbe = false;
        var pendingMap = {};
        var openMap = {};
        var pendingCount = targetIds.length;
        var probeCapTimer = null;

        targetIds.forEach(function (tid) { pendingMap[tid] = true; });

        function finishProbe() {
          if (finishedProbe || isStale()) return;
          finishedProbe = true;
          if (probeCapTimer) { clearTimeout(probeCapTimer); probeCapTimer = null; }
          probeConns.forEach(function (c) { try { c.close(); } catch (e) {} });
          untrackPeer(seeker);
          try { seeker.destroy(); } catch (e) {}
          if (onNoMatch) onNoMatch();
        }

        function markSlotFailed(tid) {
          if (finishedProbe || isStale()) return;
          if (tid && pendingMap[tid]) {
            delete pendingMap[tid];
            pendingCount--;
          } else {
            var remainingKeys = Object.keys(pendingMap).filter(function (k) { return !openMap[k]; });
            if (remainingKeys.length > 0) {
              delete pendingMap[remainingKeys[0]];
              pendingCount--;
            }
          }
          if (pendingCount <= 0) finishProbe();
        }

        // Empty slots fail immediately via peer-unavailable (~200ms); occupied remote slots get 5.5s (8s on forced relay)
        probeCapTimer = addTimer(finishProbe, forceRelay ? 8000 : 5500);

        seeker.on('open', function () {
          if (isStale() || finishedProbe) { try { seeker.destroy(); } catch (e) {} return; }

          targetIds.forEach(function (tid) {
            var conn;
            try { conn = seeker.connect(tid, { reliable: true, serialization: 'json' }); }
            catch (e) { markSlotFailed(tid); return; }
            probeConns.push(conn);

            bindIceFailMonitor(conn, function () { markSlotFailed(tid); });

            conn.on('open', function () {
              if (isStale() || finishedProbe) { try { conn.close(); } catch (e) {} return; }
              openMap[tid] = true;
              if (probeCapTimer) { clearTimeout(probeCapTimer); probeCapTimer = addTimer(finishProbe, 4000); }
              try { conn.send({ type: '__mm_hello', wantGame: want }); } catch (e) {}
            });

            conn.on('data', function (data) {
              if (matched && conn === self.conn) { self._routeLiveData(data); return; }
              if (isStale() || finishedProbe) return;
              if (data && data.type === '__mm_welcome' && data.gameId) {
                finishedProbe = true;
                if (probeCapTimer) { clearTimeout(probeCapTimer); probeCapTimer = null; }
                probeConns.forEach(function (other) {
                  if (other !== conn) { try { other.close(); } catch (e) {} }
                });
                var validMeta = DuoArena.findGameMeta(data.gameId);
                var gId = validMeta ? validMeta.id : (want !== 'any' ? want : pickRandomOnlineGame());
                promoteMatch(seeker, conn, 'guest', gId, data.code || genCode(), !!data.cross);
              }
            });

            conn.on('error', function () { markSlotFailed(tid); });
            conn.on('close', function () { markSlotFailed(tid); });
          });
        });

        seeker.on('error', function (err) {
          if (finishedProbe || isStale()) return;
          var kind = err && err.type ? err.type : '';
          if (kind === 'peer-unavailable') {
            var msgStr = String((err && err.message) || '');
            var matchedTid = null;
            for (var k in pendingMap) {
              if (msgStr.indexOf(k) !== -1) { matchedTid = k; break; }
            }
            markSlotFailed(matchedTid);
          } else {
            finishProbe();
          }
        });
      }

      function hostOnSlotList(slotNames, isOpenBeacon) {
        var idx = 0;
        var raceProbed = false;

        function tryNext() {
          if (isStale() || idx >= slotNames.length) return;
          var fullId = MM_PREFIX + slotNames[idx++];
          var hostPeer = trackPeer(makePeer(fullId, false));

          hostPeer.on('open', function () {
            if (isStale()) { try { hostPeer.destroy(); } catch (e) {} return; }
            myOwnedIds[fullId] = true;
            if (!isOpenBeacon && typeof cb.onStatus === 'function') {
              cb.onStatus(want === 'any'
                ? 'Đang chờ đối thủ (tự ghép chéo với mọi trò chơi)...'
                : 'Đang chờ đối thủ vào phòng ghép ngẫu nhiên...');
            }
          });

          hostPeer.on('disconnected', function () {
            if (isStale() || hostPeer.destroyed) return;
            addTimer(function () {
              if (!isStale() && !hostPeer.destroyed && hostPeer.disconnected) {
                try { hostPeer.reconnect(); } catch (e) {}
              }
            }, 900);
          });

          hostPeer.on('connection', function (conn) {
            if (matched && hostPeer === self.peer && self.connected) {
              self._acceptHostRejoin(conn, self._session);
              return;
            }
            if (isStale()) { try { conn.close(); } catch (e) {} return; }
            var accepted = false;

            function acceptGuest(guestWant) {
              if (accepted || isStale()) return;
              var resolvedGame;
              var isCross = false;
              if (want !== 'any') {
                if (guestWant && guestWant !== 'any' && guestWant !== want) {
                  try { conn.close(); } catch (e) {}
                  return;
                }
                resolvedGame = want;
                isCross = guestWant === 'any';
              } else {
                if (guestWant && guestWant !== 'any' && DuoArena.findGameMeta(guestWant)) {
                  resolvedGame = guestWant;
                  isCross = true;
                } else {
                  resolvedGame = pickRandomOnlineGame();
                  isCross = false;
                }
              }
              accepted = true;
              var mCode = genCode();
              try { conn.send({ type: '__mm_welcome', gameId: resolvedGame, code: mCode, cross: isCross }); } catch (e) {}
              promoteMatch(hostPeer, conn, 'host', resolvedGame, mCode, isCross);
            }

            conn.on('data', function (data) {
              if (matched && conn === self.conn) { self._routeLiveData(data); return; }
              if (data && data.type === '__mm_hello') {
                acceptGuest(data.wantGame || 'any');
              }
            });

            addTimer(function () {
              if (!accepted && !isStale() && conn.open) acceptGuest('any');
            }, 1400);
          });

          hostPeer.on('error', function (err) {
            if (isStale()) return;
            var kind = err && err.type ? err.type : '';
            delete myOwnedIds[fullId];
            untrackPeer(hostPeer);
            try { hostPeer.destroy(); } catch (e) {}
            if (kind === 'unavailable-id') {
              if (!raceProbed && !isOpenBeacon) {
                raceProbed = true;
                addTimer(function () {
                  probeTargets([fullId], false, function () { tryNext(); });
                }, 180);
              } else {
                tryNext();
              }
            }
          });
        }
        tryNext();
      }

      function enterWaitQueue() {
        if (isStale()) return;
        if (want !== 'any') {
          hostOnSlotList(['g-' + want + '-0', 'g-' + want + '-1'], false);
          hostOnSlotList(['open-0', 'open-1'], true);
        } else {
          hostOnSlotList(['any-0', 'any-1'], false);
        }

        var probeRound = 0;
        function schedulePeriodicProbe() {
          addTimer(function () {
            if (isStale()) return;
            probeRound++;
            var forceRelayNow = (probeRound % 2 === 1);
            var allTargets = want !== 'any'
              ? [MM_PREFIX + 'g-' + want + '-0', MM_PREFIX + 'g-' + want + '-1', MM_PREFIX + 'any-0', MM_PREFIX + 'any-1']
              : [MM_PREFIX + 'open-0', MM_PREFIX + 'open-1', MM_PREFIX + 'any-0', MM_PREFIX + 'any-1'];
            var targets = allTargets.filter(function (tid) { return !myOwnedIds[tid]; });
            probeTargets(targets, forceRelayNow, schedulePeriodicProbe);
          }, 7000);
        }
        schedulePeriodicProbe();
      }

      if (typeof cb.onStatus === 'function') cb.onStatus('Đang tìm đối thủ trực tuyến...');

      self._ensurePeerLib().then(function (ready) {
        if (isStale()) return;
        if (!ready) {
          if (typeof cb.onError === 'function') {
            cb.onError('Không kết nối được máy chủ ghép trận P2P. Bạn có thể chuyển sang đấu với AI ngay!');
          }
          return;
        }
        var initialTargets = want !== 'any'
          ? [MM_PREFIX + 'g-' + want + '-0', MM_PREFIX + 'g-' + want + '-1', MM_PREFIX + 'any-0', MM_PREFIX + 'any-1']
          : [MM_PREFIX + 'open-0', MM_PREFIX + 'open-1', MM_PREFIX + 'any-0', MM_PREFIX + 'any-1'];
        probeTargets(initialTargets, false, enterWaitQueue);
      });
    }
  };

  /* Cover artworks are modularized cleanly in js/art.js */
  DuoArena.SVG_ART = DuoArena.SVG_ART || {};

  /* =========================================================================
     AUTO-UPDATE & CACHE-BUSTING MANAGER (Solves stale browser/CDN cache)
     ========================================================================= */
  DuoArena.APP_VERSION = (window.__APP_VERSION && String(window.__APP_VERSION).trim()) || window.__BAKED_VERSION || 'local';

  DuoArena.Updater = {
    latestVersion: DuoArena.APP_VERSION,
    latestNote: '',
    hasUpdate: false,
    _onUpdateFound: null,

    cleanUrlBar: function () {
      try {
        var url = new URL(window.location.href);
        if (url.searchParams.has('_') || url.searchParams.has('v')) {
          url.searchParams.delete('_');
          url.searchParams.delete('v');
          var clean = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
          window.history.replaceState(window.history.state, '', clean);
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

  /* =========================================================================
     SUSPENSEFUL FIRST-PLAYER RANDOMIZER (Slow-down wheel easing + safe cancel)
     ========================================================================= */
  DuoArena.TurnRandomizer = {
    _busy: false,
    _timer: null,
    _token: 0,
    cancel: function () {
      this._token++;
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      this._busy = false;
      var modal = document.getElementById('rand-turn-modal');
      var coin = document.getElementById('rand-coin');
      var nameEl = document.getElementById('rand-name');
      var barEl = document.getElementById('rand-progress-bar');
      if (modal) modal.classList.add('hidden');
      if (coin) { coin.className = 'rand-coin'; coin.style.transform = ''; }
      if (nameEl) nameEl.className = 'rand-name';
      if (barEl) { barEl.className = 'rand-progress-bar'; barEl.style.width = '0%'; }
    },
    roll: function (opts) {
      var self = this;
      if (self._busy) self.cancel();
      self._busy = true;
      var myToken = ++self._token;

      var p1Name = opts.p1Label || 'Người chơi 1';
      var p2Name = opts.p2Label || 'Người chơi 2';
      var winner = (opts.forcedWinner === 1 || opts.forcedWinner === 2)
        ? opts.forcedWinner
        : (Math.random() < 0.5 ? 1 : 2);

      var modal = document.getElementById('rand-turn-modal');
      var coin = document.getElementById('rand-coin');
      var nameEl = document.getElementById('rand-name');
      var subEl = document.getElementById('rand-sub');
      var barEl = document.getElementById('rand-progress-bar');

      if (!modal || !coin || !nameEl) {
        self._busy = false;
        if (typeof opts.onDone === 'function') opts.onDone(winner);
        return;
      }

      modal.classList.remove('hidden');
      coin.className = 'rand-coin';
      coin.style.transform = 'scale(1)';
      nameEl.className = 'rand-name';
      if (subEl) subEl.textContent = p1Name + '  vs  ' + p2Name;
      if (barEl) { barEl.className = 'rand-progress-bar'; barEl.style.width = '4%'; }

      // Realistic wheel-of-fortune deceleration (~2.65s spin + 1.1s reveal)
      var delays = [68, 74, 84, 96, 112, 132, 158, 192, 238, 296, 375, 470, 560];
      var step = 0;
      // Odd number of spin flips starting from `winner` ensures the final spin tick
      // pauses on the opposite player right before the decisive reveal flip!
      var cur = winner;

      function tick() {
        if (myToken !== self._token) return;
        if (step < delays.length) {
          var delay = delays[step];
          var progress = (step + 1) / (delays.length + 1);
          cur = cur === 1 ? 2 : 1;
          step++;

          var isLate = step >= delays.length - 3;
          var scale = isLate ? 1.1 : (step % 2 === 0 ? 1.07 : 0.93);
          var tilt = step % 2 === 0 ? 6 : -6;

          coin.className = 'rand-coin ' + (cur === 1 ? 'p1' : 'p2');
          coin.textContent = cur === 1 ? '🔥' : '❄️';
          coin.style.transform = 'scale(' + scale + ') rotate(' + tilt + 'deg)';

          nameEl.className = 'rand-name ' + (cur === 1 ? 'p1' : 'p2');
          nameEl.textContent = cur === 1 ? p1Name : p2Name;

          if (subEl) {
            subEl.textContent = isLate
              ? 'Đang chậm lại... Ai sẽ đi trước?'
              : (p1Name + '  vs  ' + p2Name);
          }
          if (barEl) barEl.style.width = Math.round(progress * 94) + '%';

          DuoArena.SFX.spinTick(progress);
          self._timer = setTimeout(tick, delay);
        } else {
          var winLabel = winner === 1 ? p1Name : p2Name;
          coin.className = 'rand-coin revealed ' + (winner === 1 ? 'p1' : 'p2');
          coin.textContent = '👑';
          coin.style.transform = 'scale(1.08)';

          nameEl.className = 'rand-name revealed';
          nameEl.textContent = winLabel + ' đi trước!';
          if (subEl) subEl.textContent = 'Lượt đi đầu tiên đã được chốt!';
          if (barEl) { barEl.className = 'rand-progress-bar revealed'; barEl.style.width = '100%'; }

          DuoArena.SFX.reveal();
          self._timer = setTimeout(function () {
            if (myToken !== self._token) return;
            coin.style.transform = 'scale(1)';
            coin.className = 'rand-coin';
            nameEl.className = 'rand-name';
            if (barEl) { barEl.className = 'rand-progress-bar'; barEl.style.width = '0%'; }
            modal.classList.add('hidden');
            self._busy = false;
            self._timer = null;
            if (typeof opts.onDone === 'function') opts.onDone(winner);
          }, 1100);
        }
      }
      tick();
    }
  };

  /* =========================================================================
     UNIFIED TURN INTRO & FAIR ALTERNATION + ON-DEMAND RE-ROLL (All Turn Games)
     - Match 1: Suspenseful 50/50 Randomizer
     - Rematch: Fair alternation (1 <-> 2) so neither side gets stuck going 2nd
     - Clickable badge: Click anytime to re-roll 50/50 Random (synced Online!)
     ========================================================================= */
  DuoArena.createTurnIntro = function (opts) {
    var mode = opts.mode || 'ai';
    var isHost = !!opts.isHost;
    var prefix = opts.prefix;
    var p1Label = opts.p1Label;
    var p2Label = opts.p2Label;
    var pillEl = opts.pillEl || null;
    var pillPrefix = opts.pillPrefix || '🎲 Đi trước: ';
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var currentStarter = initialFirstTurn;
    var hasRolled = false;
    var hostTimers = [];
    var guestTimers = [];

    function clearList(arr) {
      arr.forEach(clearTimeout);
      arr.length = 0;
    }

    function updatePill(w) {
      currentStarter = (w === 1 || w === 2) ? w : 1;
      if (!pillEl) return;
      pillEl.textContent = pillPrefix + (currentStarter === 1 ? p1Label : p2Label) + ' ↻';
      pillEl.classList.remove('hidden');
      pillEl.classList.add('rand-pill-btn');
      pillEl.title = (mode === 'online' && !isHost)
        ? 'Chủ phòng có thể bấm để quay lại ngẫu nhiên lượt đi đầu'
        : 'Ván sau tự động luân phiên đổi lượt · Bấm vào đây để quay Random lại 50/50';
    }

    function buildPayload(typeName, forcedW) {
      var payload = { type: typeName, firstTurn: forcedW };
      if (typeof opts.extraPayload === 'function') {
        var extra = opts.extraPayload();
        if (extra) {
          for (var k in extra) {
            if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
          }
        }
      }
      return payload;
    }

    function triggerRoll(picked, msg, isReroll) {
      if (!isReroll && hasRolled) return;
      hasRolled = true;
      clearList(guestTimers);
      var wNorm = (picked === 1 || picked === 2) ? picked : initialFirstTurn;
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Label,
        p2Label: p2Label,
        forcedWinner: wNorm,
        onDone: function (w) {
          updatePill(w);
          if (typeof opts.onDone === 'function') opts.onDone(w, msg || null, !!isReroll);
        }
      });
    }

    function onPillClick() {
      if (!hasRolled) return;
      if (mode === 'online' && !isHost) {
        DuoArena.toast('Chủ phòng là người quay lại lượt đi đầu.');
        return;
      }
      var picked = Math.random() < 0.5 ? 1 : 2;
      if (mode === 'online' && isHost) {
        DuoArena.Net.send(buildPayload(prefix + '_reroll', picked));
      }
      triggerRoll(picked, null, true);
    }

    if (pillEl) {
      pillEl.addEventListener('click', onPillClick);
    }

    return {
      start: function () {
        if (mode !== 'online') {
          triggerRoll(initialFirstTurn, null, false);
        } else if (isHost) {
          var p = buildPayload(prefix + '_init_turn', initialFirstTurn);
          DuoArena.Net.send(p);
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(p); }, 260));
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(p); }, 680));
          triggerRoll(initialFirstTurn, null, false);
        } else {
          var attempts = 0;
          function askSync() {
            if (hasRolled || attempts >= 10) return;
            attempts++;
            DuoArena.Net.send({ type: prefix + '_sync_req' });
            guestTimers.push(setTimeout(askSync, 360));
          }
          askSync();
        }
      },
      setStarter: function (w, notify) {
        updatePill(w);
        if (notify) {
          DuoArena.toast('🔄 Ván mới luân phiên: ' + (currentStarter === 1 ? p1Label : p2Label) + ' đi trước!');
        }
        return currentStarter;
      },
      alternate: function (notify) {
        return this.setStarter(currentStarter === 1 ? 2 : 1, notify);
      },
      getStarter: function () { return currentStarter; },
      handleMessage: function (msg) {
        if (!msg) return false;
        if (msg.type === prefix + '_sync_req' && isHost) {
          DuoArena.Net.send(buildPayload(prefix + '_init_turn', initialFirstTurn));
          return true;
        }
        if (msg.type === prefix + '_init_turn') {
          if (typeof opts.validateInit === 'function' && !opts.validateInit(msg)) return true;
          triggerRoll(msg.firstTurn, msg, false);
          return true;
        }
        if (msg.type === prefix + '_reroll') {
          triggerRoll(msg.firstTurn, msg, true);
          return true;
        }
        return false;
      },
      destroy: function () {
        clearList(hostTimers);
        clearList(guestTimers);
        if (pillEl) pillEl.removeEventListener('click', onPillClick);
      }
    };
  };

  /* =========================================================================
     ON-DEMAND GAME MODULE LOADER + HOVER PREFETCH (5.5x Lighter Initial Boot)
     ========================================================================= */
  DuoArena.GAME_MODULES = {
    firewater: 'js/firewater.js',
    battleship: 'js/battleship.js',
    hockey: 'js/arcade.js',
    tank: 'js/arcade.js',
    tron: 'js/arcade.js',
    volley: 'js/arcade.js',
    caro: 'js/board.js',
    othello: 'js/board.js',
    checkers: 'js/board.js',
    oanquan: 'js/board.js',
    dots: 'js/casual.js',
    memory: 'js/casual.js',
    connect4: 'js/moregames.js',
    coganh: 'js/moregames.js',
    sumo: 'js/moregames.js',
    pong: 'js/moregames.js',
    mines: 'js/moregames.js',
    reaction: 'js/moregames.js',
    tug: 'js/moregames.js',
    uttt: 'js/moregames.js',
    hex: 'js/moregames.js',
    whack: 'js/moregames.js',
    snake: 'js/extragames.js',
    penalty: 'js/extragames.js',
    flappy: 'js/extragames.js',
    nim: 'js/extragames.js',
    mancala: 'js/extragames.js',
    mathduel: 'js/extragames.js',
    colorrush: 'js/extragames.js',
    rps: 'js/extragames.js',
    ludo: 'js/partygames.js',
    uno: 'js/partygames.js',
    chain: 'js/partygames.js',
    greedy: 'js/partygames.js',
    hotbomb: 'js/partygames.js',
    quoridor: 'js/progames.js',
    jungle: 'js/progames.js',
    artillery: 'js/progames.js',
    mastermind: 'js/progames.js',
    race2048: 'js/progames.js',
    chess: 'js/mastergames.js',
    tetris: 'js/mastergames.js',
    carrom: 'js/mastergames.js',
    blackjack: 'js/mastergames.js',
    snakes: 'js/mastergames.js',
    darts: 'js/mastergames.js'
  };

  (function () {
    var pending = {};
    var loaded = {};

    function resolveSrc(path) {
      if (window.location.protocol === 'file:') return path;
      var ver = DuoArena.APP_VERSION || window.__BAKED_VERSION || '';
      return ver && ver !== 'local' ? (path + '?v=' + encodeURIComponent(ver)) : path;
    }

    function loadFile(path) {
      if (!path) return Promise.resolve();
      if (loaded[path]) return Promise.resolve();
      if (pending[path]) return pending[path];

      pending[path] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = resolveSrc(path);
        s.async = true;
        s.onload = function () {
          loaded[path] = true;
          delete pending[path];
          resolve();
        };
        s.onerror = function () {
          delete pending[path];
          try { s.remove(); } catch (e) {}
          reject(new Error('Không tải được mô-đun ' + path));
        };
        document.body.appendChild(s);
      });
      return pending[path];
    }

    DuoArena.Modules = {
      isLoaded: function (gameId) {
        var path = DuoArena.GAME_MODULES[gameId];
        return !path || !!loaded[path];
      },
      prefetch: function (gameId) {
        var path = DuoArena.GAME_MODULES[gameId];
        if (!path || loaded[path] || pending[path]) return;
        loadFile(path).catch(function () {});
      },
      load: function (gameId) {
        return loadFile(DuoArena.GAME_MODULES[gameId]);
      }
    };
  })();
})();
