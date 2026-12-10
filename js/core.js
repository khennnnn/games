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
    race2048: '<svg viewBox="0 0 18 18" fill="none"><rect x="2.5" y="2.5" width="13" height="13" rx="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M9 2.5v13M2.5 9h13" stroke="currentColor" stroke-width="1.4"/><circle cx="5.8" cy="5.8" r="1.2" fill="currentColor"/><circle cx="12.2" cy="12.2" r="1.5" fill="currentColor"/></svg>'
  };

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Đấu máy', icon: DuoArena.ICONS.ai },
    local:  { id: 'local',  label: '1 máy',   icon: DuoArena.ICONS.local },
    online: { id: 'online', label: '2 máy',   icon: DuoArena.ICONS.online }
  };

  /* 40 diverse games across Action, Strategy, Puzzle, Reflex & 2-4P Party.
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
      id: 'tron',
      title: 'Rắn Ánh Sáng',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đua mô tô ánh sáng cắt đầu đối thủ bằng vệt sáng neon tốc độ cao, tích hợp tăng tốc Turbo và AI né tường.'
    },
    {
      id: 'volley',
      title: 'Bóng Chuyền Neon',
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
      desc: 'Bản đồ rộng 7×7 (tùy chọn 6×6 – 8×8): nối cạnh khép kín ô vuông neon, chiếm đất liên hoàn cực đã.'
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
      desc: 'Thả đĩa neon 7×6 xếp đủ 4 quân thẳng hàng ngang, dọc hoặc chéo để thắng — AI Minimax sâu & đồng bộ 2 máy.'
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
      title: 'Đấu Sumo Neon',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#fb923c',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Lao húc đẩy đối thủ văng khỏi võ đài ánh sáng đang thu hẹp dần, dùng kỹ năng Dash bứt tốc đúng thời điểm.'
    },
    {
      id: 'pong',
      title: 'Bóng Bàn Neon',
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
      title: 'Kéo Co Neon',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f97316',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bấm nhịp liên tục kéo dây ánh sáng vượt vạch đích, tích năng lượng tung Siêu Lực — cực đã khi chạm 2 bên trên điện thoại.'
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
      title: 'Đập Mục Tiêu Neon',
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
      desc: '2 con rắn neon tranh ăn táo 🍎 (+1) và kim cương 💎 (+3) trong 60 giây, né tường & cắt đầu đối thủ cực cuốn.'
    },
    {
      id: 'penalty',
      title: 'Sút Luân Lưu Neon',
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
      desc: '2 phi thuyền neon cùng lách qua khe cột laser tăng tốc dần — chạm 2 nửa màn hình trên điện thoại, chạm 3 điểm thắng.'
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
      title: 'Cờ Cá Ngựa Neon',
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
      title: 'Bài UNO Neon',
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
      desc: 'Quoridor 9×9 hack não: chọn bước đi hoặc đặt 10 bức tường neon chặn đường đối thủ sang bờ bên kia.'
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
    }
  ];


  /* =========================================================================
     8 BESPOKE GAME WORLDS & 4 HUB THEMES (v13 Visual Overhaul)
     ========================================================================= */
  DuoArena.WORLDS = {
    wood:    { id: 'wood',    label: 'Gỗ Cổ Điển',    icon: '🪵' },
    felt:    { id: 'felt',    label: 'Sòng Bài & Nỉ',  icon: '🃏' },
    paper:   { id: 'paper',   label: 'Sổ Tay Kẻ Ô',   icon: '📓' },
    naval:   { id: 'naval',   label: 'Tác Chiến',     icon: '⚓' },
    stadium: { id: 'stadium', label: 'Sân Vận Động',  icon: '🏟️' },
    jungle:  { id: 'jungle',  label: 'Rừng & Đền Cổ', icon: '🌿' },
    cyber:   { id: 'cyber',   label: 'Thùng Arcade',  icon: '🕹️' },
    pop:     { id: 'pop',     label: 'Gameshow Pop',  icon: '✨' }
  };

  DuoArena.GAME_WORLD_MAP = {
    caro: 'wood', checkers: 'wood', oanquan: 'wood', coganh: 'wood', nim: 'wood', mancala: 'wood', quoridor: 'wood',
    othello: 'felt', uno: 'felt', ludo: 'felt', greedy: 'felt', memory: 'felt',
    dots: 'paper', mastermind: 'paper', race2048: 'paper',
    battleship: 'naval', mines: 'naval', artillery: 'naval',
    hockey: 'stadium', pong: 'stadium', sumo: 'stadium', volley: 'stadium', penalty: 'stadium',
    jungle: 'jungle', firewater: 'jungle',
    tank: 'cyber', tron: 'cyber', snake: 'cyber', flappy: 'cyber', tug: 'cyber', reaction: 'cyber', whack: 'cyber', chain: 'cyber',
    connect4: 'pop', uttt: 'pop', hex: 'pop', mathduel: 'pop', colorrush: 'pop', rps: 'pop', hotbomb: 'pop'
  };

  DuoArena.HUB_THEMES = [
    { id: 'midnight', name: 'Midnight Glass', icon: '🌙' },
    { id: 'daylight', name: 'Daylight Paper', icon: '☀️' },
    { id: 'arcade',   name: 'Retro Synth',    icon: '🕹️' },
    { id: 'matcha',   name: 'Matcha Warm',    icon: '🍵' }
  ];

  DuoArena.Store = {
    getTheme: function () {
      try {
        var t = localStorage.getItem('duoarena_hub_theme');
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

  /* ROBUST PEERJS ONLINE MANAGER */
  var PEER_PREFIX = 'duoarena26-';
  // Unikey-safe 26-char alphabet: excludes vowels, W, D, 0, 1 so generated room codes NEVER trigger Telex or VNI!
  var CODE_CHARS = 'BCFGHJKLMNPQRSTVXZ23456789';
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

  function cleanCode(raw, prevCleaned) {
    var str = String(raw || '').trim().toUpperCase();
    var out = '';
    var prev = String(prevCleaned || '').toUpperCase();
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if ((ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9')) {
        out += ch;
      } else if (ch === 'Ư') {
        // If Unikey replaced a trailing 'U' with 'Ư' (same length), expand to 'UW'; otherwise lone 'W'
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
    _msgHandler: null, _sysMsgHandler: null, _callHandler: null, _closeHandler: null, _watchdog: null,

    onMessage: function (fn) { this._msgHandler = fn; },
    onSystemMessage: function (fn) { this._sysMsgHandler = fn; },
    onCall: function (fn) { this._callHandler = fn; },
    onClose: function (fn) { this._closeHandler = fn; },

    send: function (payload) {
      if (this.conn && this.conn.open) {
        try { this.conn.send(payload); return true; } catch (e) { return false; }
      }
      return false;
    },

    callPeer: function (localStream) {
      if (!this.peer || !this.remotePeerId || !this.connected) return null;
      try { return this.peer.call(this.remotePeerId, localStream); }
      catch (e) { return null; }
    },

    disconnect: function (silent) {
      if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
      var wasConnected = this.connected;
      this.connected = false; this.role = null; this.code = null; this.remotePeerId = null;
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

          peer.on('call', function (mediaConn) {
            if (typeof self._callHandler === 'function') self._callHandler(mediaConn);
          });

          peer.on('connection', function (conn) {
            if (self.conn && self.conn !== conn) { try { self.conn.close(); } catch (e) {} }
            self.conn = conn;
            self.remotePeerId = conn.peer || null;
            handshakeDone = false;

            function completeHostHandshake() {
              if (handshakeDone) return;
              handshakeDone = true;
              self.connected = true;
              self.remotePeerId = conn.peer || self.remotePeerId;
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
              callbacks.onConnected({ role: 'host', gameId: self.gameId, code: self.code });
            }

            conn.on('open', function () {
              self.remotePeerId = conn.peer || self.remotePeerId;
              try { conn.send({ type: '__welcome', gameId: self.gameId, code: self.code }); } catch (e) {}
            });
            conn.on('data', function (data) {
              if (data && data.type === '__hello') { completeHostHandshake(); return; }
              if (data && data.type === '__ping') { self.send({ type: '__pong' }); return; }
              if (data && typeof data.type === 'string' && data.type.indexOf('__sys_') === 0) {
                if (typeof self._sysMsgHandler === 'function') self._sysMsgHandler(data);
                return;
              }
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
      self.remotePeerId = PEER_PREFIX + code;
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

        peer.on('call', function (mediaConn) {
          if (typeof self._callHandler === 'function') self._callHandler(mediaConn);
        });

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
            if (data && typeof data.type === 'string' && data.type.indexOf('__sys_') === 0) {
              if (typeof self._sysMsgHandler === 'function') self._sysMsgHandler(data);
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
    },
    tron: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#090717"/>' +
          '<g stroke="#1e1b4b" stroke-width="1"><path d="M40 0V270M80 0V270M120 0V270M160 0V270M200 0V270M240 0V270M280 0V270M320 0V270M360 0V270M400 0V270M440 0V270M0 45H480M0 90H480M0 135H480M0 180H480M0 225H480"/></g>' +
          '<path d="M50 200H170V115H255V165" stroke="#fb923c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.28"/>' +
          '<path d="M50 200H170V115H255V165" stroke="#f97316" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="255" cy="165" r="8" fill="#fde047"/>' +
          '<path d="M430 70H310V185H200V145" stroke="#38bdf8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.28"/>' +
          '<path d="M430 70H310V185H200V145" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="200" cy="145" r="8" fill="#e0f2fe"/>' +
        '</svg>'
      );
    },
    volley: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="vlBg" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#0b1530"/><stop offset="1" stop-color="#082438"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#vlBg)"/>' +
          '<rect x="0" y="216" width="480" height="54" fill="#0f172a"/><rect x="0" y="214" width="480" height="4" fill="#38bdf8"/>' +
          '<rect x="236" y="138" width="8" height="78" rx="4" fill="#94a3b8"/>' +
          '<path d="M98 214 A42 42 0 0 1 182 214 Z" fill="#f97316" stroke="#fed7aa" stroke-width="2.5"/>' +
          '<circle cx="154" cy="194" r="6" fill="#fff"/><circle cx="156" cy="193" r="2.8" fill="#0f172a"/>' +
          '<path d="M298 214 A42 42 0 0 1 382 214 Z" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2.5"/>' +
          '<circle cx="326" cy="194" r="6" fill="#fff"/><circle cx="324" cy="193" r="2.8" fill="#0f172a"/>' +
          '<path d="M168 134 Q240 48 318 96" stroke="#fde047" stroke-width="3" stroke-dasharray="7 6" stroke-opacity="0.65"/>' +
          '<circle cx="268" cy="78" r="22" fill="#fde047" stroke="#fff" stroke-width="3"/>' +
          '<path d="M250 74 Q268 86 286 74" stroke="#d97706" stroke-width="2.5" fill="none"/>' +
        '</svg>'
      );
    },
    checkers: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130b18"/>' +
          '<rect x="96" y="20" width="288" height="230" rx="18" fill="#0c1829" stroke="#475569" stroke-width="2.5"/>' +
          '<g fill="#1e293b">' +
            '<rect x="96" y="20" width="72" height="57"/><rect x="240" y="20" width="72" height="57"/>' +
            '<rect x="168" y="77" width="72" height="58"/><rect x="312" y="77" width="72" height="58"/>' +
            '<rect x="96" y="135" width="72" height="58"/><rect x="240" y="135" width="72" height="58"/>' +
            '<rect x="168" y="193" width="72" height="57"/><rect x="312" y="193" width="72" height="57"/>' +
          '</g>' +
          '<circle cx="204" cy="48" r="20" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/>' +
          '<circle cx="276" cy="106" r="20" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/>' +
          '<circle cx="204" cy="164" r="22" fill="#e11d48" stroke="#fecdd3" stroke-width="3"/>' +
          '<path d="M193 171L197 156L204 163L211 156L215 171H193Z" fill="#fde047"/>' +
          '<circle cx="132" cy="221" r="20" fill="#e11d48" stroke="#fecdd3" stroke-width="3"/>' +
          '<path d="M218 148L334 56" stroke="#fde047" stroke-width="3.2" stroke-dasharray="6 6" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    oanquan: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#1a110b"/>' +
          '<rect x="38" y="54" width="404" height="162" rx="81" fill="#2c1a0f" stroke="#fbbf24" stroke-width="3"/>' +
          '<line x1="118" y1="54" x2="118" y2="216" stroke="#92400e" stroke-width="2.5"/>' +
          '<line x1="362" y1="54" x2="362" y2="216" stroke="#92400e" stroke-width="2.5"/>' +
          '<line x1="118" y1="135" x2="362" y2="135" stroke="#92400e" stroke-width="2.5"/>' +
          '<line x1="167" y1="54" x2="167" y2="216" stroke="#78350f" stroke-width="2"/>' +
          '<line x1="216" y1="54" x2="216" y2="216" stroke="#78350f" stroke-width="2"/>' +
          '<line x1="264" y1="54" x2="264" y2="216" stroke="#78350f" stroke-width="2"/>' +
          '<line x1="313" y1="54" x2="313" y2="216" stroke="#78350f" stroke-width="2"/>' +
          '<circle cx="80" cy="135" r="20" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>' +
          '<circle cx="400" cy="135" r="20" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>' +
          '<g fill="#fcd34d"><circle cx="142" cy="95" r="6"/><circle cx="154" cy="100" r="6"/><circle cx="190" cy="95" r="6"/><circle cx="240" cy="94" r="6"/><circle cx="288" cy="175" r="6"/><circle cx="240" cy="175" r="6"/><circle cx="192" cy="174" r="6"/><circle cx="336" cy="175" r="6"/></g>' +
        '</svg>'
      );
    },
    dots: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b1024"/>' +
          '<rect x="112" y="42" width="84" height="84" rx="8" fill="#f97316" fill-opacity="0.28"/>' +
          '<rect x="196" y="126" width="84" height="84" rx="8" fill="#38bdf8" fill-opacity="0.28"/>' +
          '<path d="M112 42H196V126H112V42Z" stroke="#fb923c" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M196 126H280V210H196V126Z" stroke="#38bdf8" stroke-width="5" stroke-linejoin="round"/>' +
          '<line x1="280" y1="42" x2="364" y2="42" stroke="#818cf8" stroke-width="4" stroke-dasharray="8 6"/>' +
          '<line x1="280" y1="42" x2="280" y2="126" stroke="#fb923c" stroke-width="5"/>' +
          '<g fill="#f8fafc">' +
            '<circle cx="112" cy="42" r="7"/><circle cx="196" cy="42" r="7"/><circle cx="280" cy="42" r="7"/><circle cx="364" cy="42" r="7"/>' +
            '<circle cx="112" cy="126" r="7"/><circle cx="196" cy="126" r="7"/><circle cx="280" cy="126" r="7"/><circle cx="364" cy="126" r="7"/>' +
            '<circle cx="112" cy="210" r="7"/><circle cx="196" cy="210" r="7"/><circle cx="280" cy="210" r="7"/><circle cx="364" cy="210" r="7"/>' +
          '</g>' +
        '</svg>'
      );
    },
    memory: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#160c22"/>' +
          '<rect x="78" y="42" width="90" height="114" rx="14" fill="#1e293b" stroke="#475569" stroke-width="2.5"/>' +
          '<rect x="195" y="34" width="90" height="114" rx="14" fill="#1c1532" stroke="#f472b6" stroke-width="3"/>' +
          '<polygon points="240,62 252,86 278,90 259,108 263,134 240,121 217,134 221,108 202,90 228,86" fill="#f472b6"/>' +
          '<rect x="312" y="42" width="90" height="114" rx="14" fill="#1e293b" stroke="#475569" stroke-width="2.5"/>' +
          '<rect x="136" y="132" width="90" height="114" rx="14" fill="#10253a" stroke="#38bdf8" stroke-width="3"/>' +
          '<circle cx="181" cy="189" r="24" stroke="#38bdf8" stroke-width="6"/>' +
          '<rect x="254" y="132" width="90" height="114" rx="14" fill="#1c1532" stroke="#f472b6" stroke-width="3"/>' +
          '<polygon points="299,160 311,184 337,188 318,206 322,232 299,219 276,232 280,206 261,188 287,184" fill="#f472b6"/>' +
        '</svg>'
      );
    },
    connect4: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#091124"/>' +
          '<rect x="92" y="24" width="296" height="222" rx="22" fill="#172c58" stroke="#60a5fa" stroke-width="3"/>' +
          '<g fill="#080e1d">' +
            '<circle cx="144" cy="72" r="18"/><circle cx="192" cy="72" r="18"/><circle cx="240" cy="72" r="18"/><circle cx="288" cy="72" r="18"/><circle cx="336" cy="72" r="18"/>' +
            '<circle cx="144" cy="120" r="18"/><circle cx="192" cy="120" r="18"/><circle cx="240" cy="120" r="18"/><circle cx="288" cy="120" r="18"/><circle cx="336" cy="120" r="18"/>' +
            '<circle cx="144" cy="168" r="18"/><circle cx="192" cy="168" r="18"/><circle cx="240" cy="168" r="18"/><circle cx="288" cy="168" r="18"/><circle cx="336" cy="168" r="18"/>' +
            '<circle cx="144" cy="216" r="18"/><circle cx="192" cy="216" r="18"/><circle cx="240" cy="216" r="18"/><circle cx="288" cy="216" r="18"/><circle cx="336" cy="216" r="18"/>' +
          '</g>' +
          '<line x1="144" y1="216" x2="288" y2="72" stroke="#fde047" stroke-opacity="0.35" stroke-width="14" stroke-linecap="round"/>' +
          '<g fill="#f97316" stroke="#fde047" stroke-width="2.5"><circle cx="144" cy="216" r="17"/><circle cx="192" cy="168" r="17"/><circle cx="240" cy="120" r="17"/><circle cx="288" cy="72" r="17"/></g>' +
          '<g fill="#0ea5e9" stroke="#bae6fd" stroke-width="2"><circle cx="192" cy="216" r="17"/><circle cx="240" cy="216" r="17"/><circle cx="240" cy="168" r="17"/><circle cx="288" cy="168" r="17"/><circle cx="288" cy="120" r="17"/><circle cx="288" cy="216" r="17"/></g>' +
        '</svg>'
      );
    },
    coganh: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130e20"/>' +
          '<rect x="128" y="23" width="224" height="224" rx="14" fill="#1a132c" stroke="#a855f7" stroke-width="2.5"/>' +
          '<g stroke="#6b21a8" stroke-width="2">' +
            '<path d="M184 23V247M240 23V247M296 23V247M128 79H352M128 135H352M128 191H352"/>' +
            '<path d="M128 23L352 247M352 23L128 247M240 23L128 135L240 247L352 135Z"/>' +
          '</g>' +
          '<circle cx="184" cy="135" r="15" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2.5"/>' +
          '<circle cx="296" cy="135" r="15" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2.5"/>' +
          '<circle cx="240" cy="135" r="17" fill="#f97316" stroke="#fde047" stroke-width="3"/>' +
          '<circle cx="240" cy="79" r="15" fill="#f97316" stroke="#fed7aa" stroke-width="2.5"/>' +
          '<circle cx="240" cy="191" r="15" fill="#f97316" stroke="#fed7aa" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    sumo: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0a0e1b"/>' +
          '<circle cx="240" cy="135" r="110" fill="#131c33" stroke="#f97316" stroke-width="4" stroke-dasharray="14 8"/>' +
          '<circle cx="240" cy="135" r="96" fill="#0d1628" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2"/>' +
          '<circle cx="195" cy="135" r="34" fill="#ea580c" stroke="#fde047" stroke-width="4"/>' +
          '<circle cx="208" cy="125" r="5" fill="#fff"/><circle cx="208" cy="145" r="5" fill="#fff"/>' +
          '<circle cx="285" cy="135" r="34" fill="#0284c7" stroke="#bae6fd" stroke-width="4"/>' +
          '<circle cx="272" cy="125" r="5" fill="#fff"/><circle cx="272" cy="145" r="5" fill="#fff"/>' +
          '<path d="M236 96L244 135L236 174" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="240" cy="135" r="14" fill="#fde047" fill-opacity="0.35"/>' +
        '</svg>'
      );
    },
    pong: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#061210"/>' +
          '<rect x="24" y="20" width="432" height="230" rx="18" fill="#091a16" stroke="#4ade80" stroke-width="2.5"/>' +
          '<line x1="240" y1="20" x2="240" y2="250" stroke="#1e3a32" stroke-width="3" stroke-dasharray="8 8"/>' +
          '<rect x="52" y="76" width="14" height="92" rx="7" fill="#fb923c" stroke="#fed7aa" stroke-width="2"/>' +
          '<rect x="414" y="106" width="14" height="92" rx="7" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/>' +
          '<path d="M135 154L295 104" stroke="#4ade80" stroke-width="8" stroke-opacity="0.3" stroke-linecap="round"/>' +
          '<circle cx="298" cy="103" r="14" fill="#4ade80" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    mines: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0d0f1e"/>' +
          '<g fill="#182442" stroke="#334155" stroke-width="2">' +
            '<rect x="116" y="34" width="56" height="56" rx="9"/><rect x="180" y="34" width="56" height="56" rx="9"/><rect x="244" y="34" width="56" height="56" rx="9"/><rect x="308" y="34" width="56" height="56" rx="9"/>' +
            '<rect x="116" y="98" width="56" height="56" rx="9"/><rect x="180" y="98" width="56" height="56" rx="9" fill="#0c1324"/><rect x="244" y="98" width="56" height="56" rx="9" fill="#3a1222" stroke="#fb7185"/><rect x="308" y="98" width="56" height="56" rx="9"/>' +
            '<rect x="116" y="162" width="56" height="56" rx="9" fill="#0c1324"/><rect x="180" y="162" width="56" height="56" rx="9" fill="#0c263b" stroke="#38bdf8"/><rect x="244" y="162" width="56" height="56" rx="9" fill="#0c1324"/><rect x="308" y="162" width="56" height="56" rx="9"/>' +
          '</g>' +
          '<text x="208" y="136" text-anchor="middle" fill="#38bdf8" font-size="28" font-weight="800" font-family="monospace">2</text>' +
          '<text x="144" y="200" text-anchor="middle" fill="#34d399" font-size="28" font-weight="800" font-family="monospace">1</text>' +
          '<text x="272" y="200" text-anchor="middle" fill="#fbbf24" font-size="28" font-weight="800" font-family="monospace">3</text>' +
          '<circle cx="272" cy="126" r="14" fill="#f43f5e"/><circle cx="208" cy="190" r="14" fill="#38bdf8"/>' +
        '</svg>'
      );
    },
    reaction: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0d0e1a"/>' +
          '<rect x="36" y="34" width="166" height="202" rx="20" fill="#1e1522" stroke="#fb923c" stroke-width="2.5"/>' +
          '<rect x="278" y="34" width="166" height="202" rx="20" fill="#0d2233" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<circle cx="240" cy="135" r="46" fill="#059669" stroke="#a7f3d0" stroke-width="4"/>' +
          '<path d="M245 106L222 140H240L234 166L258 130H240L245 106Z" fill="#fde047"/>' +
          '<text x="119" y="144" text-anchor="middle" fill="#fdba74" font-size="24" font-weight="800" font-family="monospace">178ms</text>' +
          '<text x="361" y="144" text-anchor="middle" fill="#7dd3fc" font-size="24" font-weight="800" font-family="monospace">204ms</text>' +
        '</svg>'
      );
    },
    tug: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b1020"/>' +
          '<rect x="30" y="96" width="420" height="78" rx="39" fill="#111a30" stroke="#334155" stroke-width="2.5"/>' +
          '<rect x="30" y="96" width="66" height="78" rx="39" fill="#f97316" fill-opacity="0.28"/>' +
          '<rect x="384" y="96" width="66" height="78" rx="39" fill="#0ea5e9" fill-opacity="0.28"/>' +
          '<line x1="240" y1="84" x2="240" y2="186" stroke="#64748b" stroke-width="2.5" stroke-dasharray="6 6"/>' +
          '<line x1="68" y1="135" x2="412" y2="135" stroke="#fde047" stroke-width="10" stroke-linecap="round"/>' +
          '<circle cx="212" cy="135" r="24" fill="#f59e0b" stroke="#fff" stroke-width="4"/>' +
          '<path d="M126 135H90M90 135L104 121M90 135L104 149" stroke="#fb923c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M354 135H390M390 135L376 121M390 135L376 149" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
      );
    },
    uttt: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#091022"/>' +
          '<rect x="122" y="18" width="236" height="234" rx="18" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<g stroke="#334155" stroke-width="2.5"><path d="M200 18V252M280 18V252M122 96H358M122 174H358"/></g>' +
          '<rect x="206" y="102" width="68" height="66" rx="10" fill="#38bdf8" fill-opacity="0.16" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<path d="M142 38L180 76M180 38L142 76" stroke="#fb7185" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="319" cy="57" r="20" stroke="#38bdf8" stroke-width="5.5"/>' +
          '<path d="M222 194L260 232M260 194L222 232" stroke="#fb7185" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="161" cy="213" r="20" stroke="#38bdf8" stroke-width="5.5"/>' +
          '<g stroke="#fde047" stroke-width="3.5" stroke-linecap="round"><path d="M226 120L240 134M240 120L226 134"/><circle cx="255" cy="149" r="7"/></g>' +
        '</svg>'
      );
    },
    hex: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#08131d"/>' +
          '<path d="M108 58L320 58" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M160 212L372 212" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M98 70L148 202" stroke="#f97316" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M332 70L382 202" stroke="#f97316" stroke-width="6" stroke-linecap="round"/>' +
          '<g stroke="#334155" stroke-width="2">' +
            '<polygon points="150,76 172,88 172,114 150,126 128,114 128,88" fill="#132238"/>' +
            '<polygon points="198,76 220,88 220,114 198,126 176,114 176,88" fill="#0284c7" stroke="#bae6fd"/>' +
            '<polygon points="246,76 268,88 268,114 246,126 224,114 224,88" fill="#132238"/>' +
            '<polygon points="294,76 316,88 316,114 294,126 272,114 272,88" fill="#132238"/>' +
            '<polygon points="174,114 196,126 196,152 174,164 152,152 152,126" fill="#ea580c" stroke="#fed7aa"/>' +
            '<polygon points="222,114 244,126 244,152 222,164 200,152 200,126" fill="#ea580c" stroke="#fde047" stroke-width="3"/>' +
            '<polygon points="270,114 292,126 292,152 270,164 248,152 248,126" fill="#ea580c" stroke="#fed7aa"/>' +
            '<polygon points="318,114 340,126 340,152 318,164 296,152 296,126" fill="#132238"/>' +
            '<polygon points="198,152 220,164 220,190 198,202 176,190 176,164" fill="#132238"/>' +
            '<polygon points="246,152 268,164 268,190 246,202 224,190 224,164" fill="#0284c7" stroke="#bae6fd"/>' +
            '<polygon points="294,152 316,164 316,190 294,202 272,190 272,164" fill="#132238"/>' +
          '</g>' +
        '</svg>'
      );
    },
    whack: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#110e1d"/>' +
          '<g fill="#162038" stroke="#334155" stroke-width="2">' +
            '<rect x="96" y="34" width="66" height="62" rx="14"/><rect x="174" y="34" width="66" height="62" rx="14" fill="#2c2410" stroke="#fde047" stroke-width="3"/>' +
            '<rect x="252" y="34" width="66" height="62" rx="14"/><rect x="330" y="34" width="66" height="62" rx="14"/>' +
            '<rect x="96" y="106" width="66" height="62" rx="14"/><rect x="174" y="106" width="66" height="62" rx="14"/>' +
            '<rect x="252" y="106" width="66" height="62" rx="14" fill="#122742" stroke="#38bdf8" stroke-width="3"/><rect x="330" y="106" width="66" height="62" rx="14"/>' +
            '<rect x="96" y="178" width="66" height="62" rx="14" fill="#32111d" stroke="#fb7185" stroke-width="2.5"/><rect x="174" y="178" width="66" height="62" rx="14"/>' +
            '<rect x="252" y="178" width="66" height="62" rx="14"/><rect x="330" y="178" width="66" height="62" rx="14" fill="#2c2410" stroke="#fde047" stroke-width="3"/>' +
          '</g>' +
          '<path d="M210 47L195 67H207L202 83L219 63H207L210 47Z" fill="#fde047"/>' +
          '<polygon points="285,119 301,137 285,155 269,137" fill="#38bdf8"/>' +
          '<circle cx="129" cy="209" r="13" fill="#f43f5e"/>' +
          '<path d="M366 191L351 211H363L358 227L375 207H363L366 191Z" fill="#fde047"/>' +
        '</svg>'
      );
    },
    snake: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#07101d"/>' +
          '<g stroke="#132238" stroke-width="1"><path d="M40 0V270M80 0V270M120 0V270M160 0V270M200 0V270M240 0V270M280 0V270M320 0V270M360 0V270M400 0V270M440 0V270M0 45H480M0 90H480M0 135H480M0 180H480M0 225H480"/></g>' +
          '<path d="M72 200H152V120H216" stroke="#ea580c" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="216" cy="120" r="13" fill="#fdba74"/><circle cx="220" cy="116" r="2.5" fill="#0f172a"/><circle cx="220" cy="124" r="2.5" fill="#0f172a"/>' +
          '<path d="M408 72H328V160H268" stroke="#0284c7" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="268" cy="160" r="13" fill="#7dd3fc"/><circle cx="264" cy="156" r="2.5" fill="#0f172a"/><circle cx="264" cy="164" r="2.5" fill="#0f172a"/>' +
          '<polygon points="240,68 256,84 240,100 224,84" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2.5"/>' +
          '<circle cx="152" cy="68" r="12" fill="#fb7185"/><circle cx="348" cy="206" r="12" fill="#fb7185"/>' +
        '</svg>'
      );
    },
    penalty: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#071324"/>' +
          '<rect x="0" y="182" width="480" height="88" fill="#093625"/>' +
          '<path d="M108 182V46H372V182" stroke="#f8fafc" stroke-width="6" stroke-linejoin="round"/>' +
          '<g stroke="#94a3b8" stroke-opacity="0.25" stroke-width="1.5"><path d="M148 46V182M188 46V182M228 46V182M268 46V182M308 46V182M348 46V182M108 80H372M108 114H372M108 148H372"/></g>' +
          '<g transform="translate(278,132) rotate(26)"><rect x="-14" y="-22" width="28" height="44" rx="8" fill="#0ea5e9"/><circle cx="0" cy="-30" r="10" fill="#fde68a"/><circle cx="-22" cy="-12" r="7" fill="#fff"/><circle cx="22" cy="-12" r="7" fill="#fff"/></g>' +
          '<path d="M240 232Q188 158 148 82" stroke="#fde047" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>' +
          '<circle cx="148" cy="82" r="15" fill="#fff" stroke="#0f172a" stroke-width="2.5"/><circle cx="148" cy="82" r="5" fill="#0f172a"/>' +
        '</svg>'
      );
    },
    flappy: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#081124"/>' +
          '<g fill="#142442" stroke="#34d399" stroke-width="3">' +
            '<rect x="214" y="-4" width="48" height="88"/><rect x="214" y="178" width="48" height="96"/>' +
            '<rect x="356" y="-4" width="48" height="128"/><rect x="356" y="218" width="48" height="56"/>' +
          '</g>' +
          '<circle cx="136" cy="116" r="20" fill="#ea580c" stroke="#fed7aa" stroke-width="3"/><circle cx="143" cy="111" r="5" fill="#fff"/><circle cx="145" cy="111" r="2.3" fill="#0f172a"/><polygon points="154,114 166,118 154,122" fill="#fde047"/>' +
          '<circle cx="176" cy="154" r="20" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/><circle cx="183" cy="149" r="5" fill="#fff"/><circle cx="185" cy="149" r="2.3" fill="#0f172a"/><polygon points="194,152 206,156 194,160" fill="#fde047"/>' +
        '</svg>'
      );
    },
    nim: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130f1e"/>' +
          '<g fill="#f59e0b" stroke="#fef08a" stroke-width="2.5">' +
            '<circle cx="240" cy="52" r="16"/>' +
            '<circle cx="196" cy="106" r="16"/><circle cx="240" cy="106" r="16"/><circle cx="284" cy="106" r="16"/>' +
            '<circle cx="152" cy="160" r="16"/><circle cx="196" cy="160" r="16"/><circle cx="240" cy="160" r="16"/><circle cx="284" cy="160" r="16" fill="#38bdf8" stroke="#e0f2fe"/><circle cx="328" cy="160" r="16" fill="#38bdf8" stroke="#e0f2fe"/>' +
            '<circle cx="108" cy="214" r="16"/><circle cx="152" cy="214" r="16"/><circle cx="196" cy="214" r="16"/><circle cx="240" cy="214" r="16"/><circle cx="284" cy="214" r="16"/><circle cx="328" cy="214" r="16"/><circle cx="372" cy="214" r="16"/>' +
          '</g>' +
        '</svg>'
      );
    },
    mancala: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#140d16"/>' +
          '<rect x="30" y="56" width="420" height="158" rx="34" fill="#23172b" stroke="#fb923c" stroke-width="3"/>' +
          '<rect x="46" y="74" width="48" height="122" rx="24" fill="#120b18" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<rect x="386" y="74" width="48" height="122" rx="24" fill="#120b18" stroke="#fb923c" stroke-width="2.5"/>' +
          '<g fill="#120b18" stroke="#64748b" stroke-width="2">' +
            '<circle cx="128" cy="104" r="20"/><circle cx="174" cy="104" r="20"/><circle cx="220" cy="104" r="20"/><circle cx="266" cy="104" r="20"/><circle cx="312" cy="104" r="20"/><circle cx="358" cy="104" r="20"/>' +
            '<circle cx="128" cy="166" r="20"/><circle cx="174" cy="166" r="20"/><circle cx="220" cy="166" r="20"/><circle cx="266" cy="166" r="20"/><circle cx="312" cy="166" r="20"/><circle cx="358" cy="166" r="20"/>' +
          '</g>' +
          '<g fill="#38bdf8"><circle cx="124" cy="100" r="5"/><circle cx="133" cy="107" r="5"/><circle cx="218" cy="102" r="5"/><circle cx="310" cy="105" r="5"/><circle cx="70" cy="135" r="6"/></g>' +
          '<g fill="#fb923c"><circle cx="174" cy="164" r="5"/><circle cx="264" cy="162" r="5"/><circle cx="272" cy="170" r="5"/><circle cx="356" cy="166" r="5"/><circle cx="410" cy="135" r="6"/></g>' +
        '</svg>'
      );
    },
    mathduel: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0c1026"/>' +
          '<rect x="76" y="34" width="328" height="104" rx="20" fill="#131c3d" stroke="#818cf8" stroke-width="3"/>' +
          '<text x="240" y="100" text-anchor="middle" fill="#f8fafc" font-size="44" font-weight="800" font-family="monospace">12 × 7 = ?</text>' +
          '<rect x="76" y="160" width="154" height="68" rx="16" fill="#1e293b" stroke="#fb923c" stroke-width="2.5"/>' +
          '<text x="153" y="204" text-anchor="middle" fill="#fdba74" font-size="30" font-weight="800" font-family="monospace">84</text>' +
          '<rect x="250" y="160" width="154" height="68" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<text x="327" y="204" text-anchor="middle" fill="#7dd3fc" font-size="30" font-weight="800" font-family="monospace">78</text>' +
        '</svg>'
      );
    },
    colorrush: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#120c20"/>' +
          '<rect x="64" y="36" width="352" height="114" rx="22" fill="#17142e" stroke="#ec4899" stroke-width="2.8"/>' +
          '<text x="240" y="114" text-anchor="middle" fill="#38bdf8" font-size="56" font-weight="900" font-family="sans-serif">ĐỎ</text>' +
          '<circle cx="126" cy="204" r="24" fill="#f43f5e" stroke="#fff" stroke-width="2.5"/>' +
          '<circle cx="202" cy="204" r="24" fill="#38bdf8" stroke="#fde047" stroke-width="4"/>' +
          '<circle cx="278" cy="204" r="24" fill="#34d399" stroke="#fff" stroke-width="2.5"/>' +
          '<circle cx="354" cy="204" r="24" fill="#facc15" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    rps: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#110b22"/>' +
          '<circle cx="240" cy="135" r="84" stroke="#a855f7" stroke-width="2.5" stroke-dasharray="8 6" stroke-opacity="0.6"/>' +
          '<circle cx="240" cy="54" r="28" fill="#1e1538" stroke="#fb923c" stroke-width="3"/><text x="240" y="64" text-anchor="middle" font-size="26">✊</text>' +
          '<circle cx="318" cy="112" r="28" fill="#1e1538" stroke="#38bdf8" stroke-width="3"/><text x="318" y="122" text-anchor="middle" font-size="26">✋</text>' +
          '<circle cx="288" cy="200" r="28" fill="#1e1538" stroke="#f43f5e" stroke-width="3"/><text x="288" y="210" text-anchor="middle" font-size="26">✌️</text>' +
          '<circle cx="192" cy="200" r="28" fill="#1e1538" stroke="#34d399" stroke-width="3"/><text x="192" y="210" text-anchor="middle" font-size="26">🦎</text>' +
          '<circle cx="162" cy="112" r="28" fill="#1e1538" stroke="#fde047" stroke-width="3"/><text x="162" y="122" text-anchor="middle" font-size="26">⚡</text>' +
        '</svg>'
      );
    },
    ludo: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b1020"/>' +
          '<rect x="128" y="23" width="224" height="224" rx="20" fill="#10182b" stroke="#475569" stroke-width="2.5"/>' +
          '<rect x="138" y="33" width="76" height="76" rx="12" fill="#ea580c" fill-opacity="0.24" stroke="#fb923c" stroke-width="2.5"/>' +
          '<rect x="266" y="33" width="76" height="76" rx="12" fill="#0284c7" fill-opacity="0.24" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<rect x="138" y="161" width="76" height="76" rx="12" fill="#16a34a" fill-opacity="0.24" stroke="#34d399" stroke-width="2.5"/>' +
          '<rect x="266" y="161" width="76" height="76" rx="12" fill="#a855f7" fill-opacity="0.24" stroke="#c084fc" stroke-width="2.5"/>' +
          '<polygon points="214,109 266,109 240,135" fill="#38bdf8" fill-opacity="0.5"/>' +
          '<polygon points="214,161 266,161 240,135" fill="#c084fc" fill-opacity="0.5"/>' +
          '<polygon points="214,109 214,161 240,135" fill="#fb923c" fill-opacity="0.5"/>' +
          '<polygon points="266,109 266,161 240,135" fill="#34d399" fill-opacity="0.5"/>' +
          '<circle cx="164" cy="59" r="10" fill="#fb923c"/><circle cx="190" cy="85" r="10" fill="#fb923c"/>' +
          '<circle cx="292" cy="59" r="10" fill="#38bdf8"/><circle cx="318" cy="85" r="10" fill="#38bdf8"/>' +
          '<circle cx="164" cy="187" r="10" fill="#34d399"/><circle cx="318" cy="213" r="10" fill="#c084fc"/>' +
          '<rect x="220" y="115" width="40" height="40" rx="9" fill="#f8fafc" stroke="#facc15" stroke-width="2.5"/>' +
          '<circle cx="232" cy="127" r="3" fill="#0f172a"/><circle cx="248" cy="127" r="3" fill="#0f172a"/><circle cx="240" cy="135" r="3" fill="#0f172a"/><circle cx="232" cy="143" r="3" fill="#0f172a"/><circle cx="248" cy="143" r="3" fill="#0f172a"/>' +
        '</svg>'
      );
    },
    uno: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130a18"/>' +
          '<g transform="translate(154,142) rotate(-18)"><rect x="-42" y="-64" width="84" height="128" rx="14" fill="#dc2626" stroke="#fecaca" stroke-width="3"/><ellipse cx="0" cy="0" rx="28" ry="44" transform="rotate(24)" fill="#7f1d1d"/><text x="0" y="14" text-anchor="middle" fill="#fff" font-size="40" font-weight="900" font-family="sans-serif">+2</text></g>' +
          '<g transform="translate(240,132)"><rect x="-44" y="-68" width="88" height="136" rx="14" fill="#0f172a" stroke="#fde047" stroke-width="3.5"/><path d="M-24 0A24 24 0 0 1 0-24L0 0Z" fill="#f43f5e"/><path d="M0-24A24 24 0 0 1 24 0L0 0Z" fill="#38bdf8"/><path d="M24 0A24 24 0 0 1 0 24L0 0Z" fill="#34d399"/><path d="M0 24A24 24 0 0 1 -24 0L0 0Z" fill="#facc15"/><text x="0" y="54" text-anchor="middle" fill="#fde047" font-size="22" font-weight="900" font-family="sans-serif">+4</text></g>' +
          '<g transform="translate(326,142) rotate(18)"><rect x="-42" y="-64" width="84" height="128" rx="14" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/><ellipse cx="0" cy="0" rx="28" ry="44" transform="rotate(24)" fill="#0c4a6e"/><text x="0" y="14" text-anchor="middle" fill="#fff" font-size="40" font-weight="900" font-family="sans-serif">7</text></g>' +
        '</svg>'
      );
    },
    chain: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0d081c"/>' +
          '<g stroke="#2a1f47" stroke-width="2"><rect x="110" y="35" width="260" height="200" rx="14" fill="#120c26"/><path d="M175 35V235M240 35V235M305 35V235M110 102H370M110 168H370"/></g>' +
          '<circle cx="207" cy="135" r="24" fill="#ec4899" fill-opacity="0.22" stroke="#f472b6" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<circle cx="200" cy="130" r="10" fill="#fb7185"/><circle cx="215" cy="132" r="10" fill="#ec4899"/><circle cx="207" cy="144" r="10" fill="#f43f5e"/>' +
          '<circle cx="272" cy="135" r="11" fill="#38bdf8"/><circle cx="285" cy="135" r="11" fill="#0ea5e9"/>' +
          '<circle cx="142" cy="68" r="11" fill="#34d399"/><circle cx="337" cy="202" r="11" fill="#a855f7"/>' +
          '<circle cx="272" cy="68" r="10" fill="#fb923c"/><circle cx="284" cy="72" r="10" fill="#f97316"/>' +
        '</svg>'
      );
    },
    greedy: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#130f08"/>' +
          '<g transform="translate(182,138) rotate(-14)"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#1e293b" stroke="#facc15" stroke-width="3.5"/><circle cx="-22" cy="-22" r="8" fill="#fde047"/><circle cx="22" cy="-22" r="8" fill="#fde047"/><circle cx="0" cy="0" r="8" fill="#fde047"/><circle cx="-22" cy="22" r="8" fill="#fde047"/><circle cx="22" cy="22" r="8" fill="#fde047"/></g>' +
          '<g transform="translate(298,132) rotate(16)"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#1e293b" stroke="#38bdf8" stroke-width="3.5"/><circle cx="-22" cy="-22" r="8" fill="#7dd3fc"/><circle cx="22" cy="-22" r="8" fill="#7dd3fc"/><circle cx="-22" cy="0" r="8" fill="#7dd3fc"/><circle cx="22" cy="0" r="8" fill="#7dd3fc"/><circle cx="-22" cy="22" r="8" fill="#7dd3fc"/><circle cx="22" cy="22" r="8" fill="#7dd3fc"/></g>' +
          '<text x="240" y="238" text-anchor="middle" fill="#fde047" font-size="22" font-weight="800" font-family="monospace">x2 BONUS · 100 PTS</text>' +
        '</svg>'
      );
    },
    hotbomb: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#180b10"/>' +
          '<circle cx="240" cy="148" r="76" fill="#f43f5e" fill-opacity="0.16"/>' +
          '<circle cx="240" cy="152" r="56" fill="#1e293b" stroke="#fb923c" stroke-width="4"/>' +
          '<path d="M266 106Q294 74 326 84" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="330" cy="84" r="14" fill="#fde047"/><circle cx="330" cy="84" r="24" fill="#f97316" fill-opacity="0.35"/>' +
          '<text x="240" y="166" text-anchor="middle" fill="#fde047" font-size="38" font-weight="900" font-family="monospace">03.4</text>' +
        '</svg>'
      );
    },
    quoridor: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#081122"/>' +
          '<rect x="132" y="24" width="216" height="222" rx="16" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<g fill="#172542">' +
            '<rect x="144" y="36" width="38" height="38" rx="6"/><rect x="194" y="36" width="38" height="38" rx="6"/><rect x="244" y="36" width="38" height="38" rx="6"/><rect x="294" y="36" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="86" width="38" height="38" rx="6"/><rect x="194" y="86" width="38" height="38" rx="6"/><rect x="244" y="86" width="38" height="38" rx="6"/><rect x="294" y="86" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="136" width="38" height="38" rx="6"/><rect x="194" y="136" width="38" height="38" rx="6"/><rect x="244" y="136" width="38" height="38" rx="6"/><rect x="294" y="136" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="186" width="38" height="38" rx="6"/><rect x="194" y="186" width="38" height="38" rx="6"/><rect x="244" y="186" width="38" height="38" rx="6"/><rect x="294" y="186" width="38" height="38" rx="6"/>' +
          '</g>' +
          '<rect x="192" y="126" width="90" height="9" rx="4.5" fill="#fde047"/>' +
          '<rect x="234" y="36" width="9" height="88" rx="4.5" fill="#fb923c"/>' +
          '<circle cx="213" cy="155" r="14" fill="#ea580c" stroke="#fed7aa" stroke-width="3"/>' +
          '<circle cx="263" cy="105" r="14" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/>' +
        '</svg>'
      );
    },
    jungle: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#071a14"/>' +
          '<rect x="92" y="24" width="296" height="222" rx="18" fill="#0c291f" stroke="#34d399" stroke-width="2.5"/>' +
          '<rect x="142" y="92" width="76" height="86" rx="10" fill="#0284c7" fill-opacity="0.45" stroke="#38bdf8" stroke-width="2"/>' +
          '<rect x="262" y="92" width="76" height="86" rx="10" fill="#0284c7" fill-opacity="0.45" stroke="#38bdf8" stroke-width="2"/>' +
          '<circle cx="180" cy="60" r="24" fill="#ea580c" stroke="#fed7aa" stroke-width="3"/><text x="180" y="69" text-anchor="middle" font-size="24">🐯</text>' +
          '<circle cx="300" cy="210" r="24" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/><text x="300" y="219" text-anchor="middle" font-size="24">🐘</text>' +
          '<circle cx="180" cy="135" r="18" fill="#ea580c" stroke="#fde047" stroke-width="2.5"/><text x="180" y="142" text-anchor="middle" font-size="18">🐭</text>' +
        '</svg>'
      );
    },
    artillery: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0a0e1d"/>' +
          '<path d="M0 198Q95 160 165 186Q240 124 318 186Q400 158 480 192V270H0Z" fill="#172542" stroke="#38bdf8" stroke-width="3"/>' +
          '<path d="M98 164Q240 18 386 164" stroke="#fde047" stroke-width="3.5" stroke-dasharray="8 6"/>' +
          '<circle cx="248" cy="70" r="9" fill="#fde047"/>' +
          '<rect x="74" y="164" width="38" height="18" rx="6" fill="#ea580c" stroke="#fed7aa" stroke-width="2"/><line x1="94" y1="168" x2="118" y2="148" stroke="#fed7aa" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="368" y="164" width="38" height="18" rx="6" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/><line x1="386" y1="168" x2="362" y2="148" stroke="#bae6fd" stroke-width="5" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    mastermind: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#100b1e"/>' +
          '<rect x="86" y="34" width="308" height="202" rx="20" fill="#17122c" stroke="#a855f7" stroke-width="2.5"/>' +
          '<g><circle cx="144" cy="86" r="18" fill="#f43f5e"/><circle cx="200" cy="86" r="18" fill="#38bdf8"/><circle cx="256" cy="86" r="18" fill="#facc15"/><circle cx="312" cy="86" r="18" fill="#34d399"/></g>' +
          '<g><circle cx="356" cy="78" r="6" fill="#34d399"/><circle cx="372" cy="78" r="6" fill="#34d399"/><circle cx="356" cy="94" r="6" fill="#facc15"/><circle cx="372" cy="94" r="6" fill="#475569"/></g>' +
          '<g><circle cx="144" cy="148" r="18" fill="#a855f7"/><circle cx="200" cy="148" r="18" fill="#38bdf8"/><circle cx="256" cy="148" r="18" fill="#f97316"/><circle cx="312" cy="148" r="18" fill="#34d399"/></g>' +
          '<rect x="122" y="190" width="236" height="28" rx="10" fill="#0b0918" stroke="#64748b" stroke-width="1.5"/>' +
          '<text x="240" y="210" text-anchor="middle" fill="#c084fc" font-size="16" font-weight="800" font-family="monospace">?   ?   ?   ?</text>' +
        '</svg>'
      );
    },
    race2048: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0a0f22"/>' +
          '<rect x="132" y="24" width="216" height="222" rx="18" fill="#111a33" stroke="#6366f1" stroke-width="2.5"/>' +
          '<rect x="146" y="38" width="88" height="88" rx="12" fill="#312e81"/><text x="190" y="94" text-anchor="middle" fill="#c7d2fe" font-size="30" font-weight="800" font-family="monospace">512</text>' +
          '<rect x="246" y="38" width="88" height="88" rx="12" fill="#0369a1"/><text x="290" y="94" text-anchor="middle" fill="#e0f2fe" font-size="26" font-weight="800" font-family="monospace">1024</text>' +
          '<rect x="146" y="138" width="88" height="88" rx="12" fill="#ea580c"/><text x="190" y="194" text-anchor="middle" fill="#fff" font-size="30" font-weight="800" font-family="monospace">256</text>' +
          '<rect x="246" y="138" width="88" height="88" rx="12" fill="#eab308" stroke="#fef08a" stroke-width="3"/><text x="290" y="194" text-anchor="middle" fill="#0f172a" font-size="26" font-weight="900" font-family="monospace">2048</text>' +
        '</svg>'
      );
    }
  };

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
     UNIFIED SINGLE-ROLL TURN INTRO & ONLINE SYNC HELPER (12 Turn-Based Games)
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
    var hasRolled = false;
    var hostTimers = [];
    var guestTimers = [];

    function clearList(arr) {
      arr.forEach(clearTimeout);
      arr.length = 0;
    }

    function buildPayload() {
      var payload = { type: prefix + '_init_turn', firstTurn: initialFirstTurn };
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

    function triggerRoll(picked, msg) {
      if (hasRolled) return;
      hasRolled = true;
      clearList(guestTimers);
      var wNorm = (picked === 1 || picked === 2) ? picked : initialFirstTurn;
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Label,
        p2Label: p2Label,
        forcedWinner: wNorm,
        onDone: function (w) {
          if (pillEl) {
            pillEl.textContent = pillPrefix + (w === 1 ? p1Label : p2Label);
            pillEl.classList.remove('hidden');
          }
          if (typeof opts.onDone === 'function') opts.onDone(w, msg || null);
        }
      });
    }

    return {
      start: function () {
        if (mode !== 'online') {
          triggerRoll(initialFirstTurn, null);
        } else if (isHost) {
          DuoArena.Net.send(buildPayload());
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(buildPayload()); }, 260));
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(buildPayload()); }, 680));
          triggerRoll(initialFirstTurn, null);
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
      handleMessage: function (msg) {
        if (!msg) return false;
        if (msg.type === prefix + '_sync_req' && isHost) {
          DuoArena.Net.send(buildPayload());
          return true;
        }
        if (msg.type === prefix + '_init_turn') {
          if (typeof opts.validateInit === 'function' && !opts.validateInit(msg)) return true;
          triggerRoll(msg.firstTurn, msg);
          return true;
        }
        return false;
      },
      destroy: function () {
        clearList(hostTimers);
        clearList(guestTimers);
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
    race2048: 'js/progames.js'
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
