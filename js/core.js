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
    darts: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="3.4" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/></svg>',
    neonkart: '<svg viewBox="0 0 18 18" fill="none"><path d="M3 11.5h12l-1.5-4.5H4.5L3 11.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="5.2" cy="13.2" r="1.7" stroke="currentColor" stroke-width="1.4"/><circle cx="12.8" cy="13.2" r="1.7" stroke="currentColor" stroke-width="1.4"/><path d="M6.5 7L8 4.2h2L11.5 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    goldminer: '<svg viewBox="0 0 18 18" fill="none"><path d="M9 2.5v5.5M5.5 11.5L9 8l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 11.5c0 2 1.6 3.5 3.5 3.5s3.5-1.5 3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="12" r="1.3" fill="currentColor"/></svg>',
    overcooked: '<svg viewBox="0 0 18 18" fill="none"><path d="M5 10.5V14h8v-3.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.8 10.5a2.6 2.6 0 0 1-.4-5.1 3.3 3.3 0 0 1 6.2-1 2.7 2.7 0 0 1 3.6 1.5 2.5 2.5 0 0 1-1.2 4.6H4.8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    bomberman: '<svg viewBox="0 0 18 18" fill="none"><circle cx="8.5" cy="10.5" r="4.8" stroke="currentColor" stroke-width="1.6"/><path d="M11.8 6.8l2-2M14.2 3.2v1.6M15.8 4.8h-1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="9.5" r="1.1" fill="currentColor"/></svg>',
    granny: '<svg viewBox="0 0 18 18" fill="none"><rect x="4" y="2.5" width="10" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M4 6.5l10 1.8M4 11.5l10-1.8" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="9" r="1.4" fill="currentColor"/></svg>',
    feedcups: '<svg viewBox="0 0 18 18" fill="none"><path d="M5.2 6h7.6l-1 9H6.2l-1-9Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.2 6h9.6M10 6l1.2-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="7.8" cy="12.5" r="0.9" fill="currentColor"/><circle cx="10.2" cy="12.5" r="0.9" fill="currentColor"/></svg>',
    bubbleshooter: '<svg viewBox="0 0 18 18" fill="none"><circle cx="6.2" cy="6.2" r="2.6" stroke="currentColor" stroke-width="1.5"/><circle cx="11.8" cy="6.2" r="2.6" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="11.5" r="2.6" stroke="currentColor" stroke-width="1.5"/></svg>',
    xiangqi: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="4.3" stroke="currentColor" stroke-width="1.1"/><path d="M6.8 9h4.4M9 6.8v4.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
  };

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Đấu máy', icon: DuoArena.ICONS.ai },
    local:  { id: 'local',  label: '1 máy',   icon: DuoArena.ICONS.local },
    online: { id: 'online', label: '2 máy',   icon: DuoArena.ICONS.online }
  };

  /* 54 diverse games across Action, Strategy, Puzzle, Reflex & 2-4P Party.
     Clicking a card directly launches `defaultMode` (AI for all games that have AI). */
  DuoArena.GAMES = [
    {
      id: 'neonkart',
      title: 'Đua Xe 3D Turbo',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#06b6d4',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đường đua 3D OutRun / Mario Kart đỉnh cao: 3 cung đường, Drift 3 cấp Ultra-Turbo, hộp vật phẩm (Khiên/Nitro), đồng hồ vòng tua RPM & đua 3 vòng 60fps.'
    },
    {
      id: 'goldminer',
      title: 'Đào Vàng Đua',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f59e0b',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đào Vàng 2.5D chuẩn game gốc: tời kéo xoay, móng vuốt 3 chấu, vàng cắt khối lấp lánh, Cửa hàng nâng cấp giữa màn, TNT rung chấn & mìn phá đá.'
    },
    {
      id: 'overcooked',
      title: 'Bếp Loạn Đôi (Overcooked)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#ef4444',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bếp 2.5D chuẩn Overcooked với 3 bản đồ bếp, kỹ năng Lướt nhanh (Shift), món ăn phân tầng thực tế, khói lửa sống động và Đầu bếp AI tìm đường BFS.'
    },
    {
      id: 'bomberman',
      title: 'Đặt Bom Kinh Điển',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#f97316',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bomberman 2.5D đại tu với 3 đấu trường (Công Viên, Băng, Nham Thạch), 6 vật phẩm gồm Đá Bom trượt, Bom Xuyên Gạch, Rương Vàng báu vật, thi đấu Bo3 & bo tường tử thần!'
    },
    {
      id: 'granny',
      title: 'Thoát Khỏi Bà Ngoại 3D (Granny)',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Động cơ 3D Góc nhìn thứ nhất (chuyển 3D/2.5D bằng phím V) với đèn pin, sương mù kinh dị, radar mini, AI tìm đường BFS và sinh tồn 5 ngày thoát Cửa Chính.'
    },
    {
      id: 'feedcups',
      title: 'Quán Trà Sữa (Feed the Cups)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#ec4899',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Pha chế trà sữa tốc độ 2 người: lấy ly, rót Trà Đen / Matcha / Cà Phê / Dâu, thêm Trân châu / Đá / Kem Cheese, lau nước tràn & giữ khách.'
    },
    {
      id: 'bubbleshooter',
      title: 'Bắn Bóng Cổ Điển',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#06b6d4',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đấu trường Puzzle Bobble 2 khung lục giác: ngắm nảy tường nổ cụm 3+ bóng, đánh rơi chùm bóng treo để ép trần đối thủ.'
    },
    {
      id: 'xiangqi',
      title: 'Cờ Tướng 9×10',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#dc2626',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bàn cờ gỗ Sở Hà – Hán Giới chuẩn luật: Cản Mã, Mắt Tượng, Pháo ăn qua ngòi, cấm lộ mặt Tướng, AI chiến thuật & đấu Online.'
    },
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
      desc: 'Xếp 5 chiến hạm mô phỏng chân thực (tàu sân bay, thiết giáp, tàu ngầm...), xoay tàu ngang/dọc linh hoạt, săn hạm đội địch.'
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
      desc: 'Chạm siêu tốc mục tiêu bật sáng trong 60 giây: ăn ⚡ (+1), săn 💎 (+3), tránh 💣 (-2) — cực cuốn khi chơi điện thoại.'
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
      desc: '2 chú rắn trên bãi cỏ tranh ăn táo 🍎 (+1) và kim cương 💎 (+3) trong 90 giây, né tường & cắt đầu đối thủ cực cuốn.'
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
      desc: 'Đua ghép ô 2048 trực tiếp trong 150 giây: vuốt chạm hoặc phím WASD vs Mũi tên, ai đạt điểm cao hơn thắng!'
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
    neonkart: 'cyber', goldminer: 'jungle', granny: 'jungle', overcooked: 'wood', xiangqi: 'wood', bomberman: 'cyber', feedcups: 'felt', bubbleshooter: 'stadium',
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
    { id: 'sunset',   name: 'Hoàng Hôn Ấm', icon: '🌅', short: 'Hoàng hôn', bg: '#1a1320' },
    { id: 'neon',     name: 'Arcade 3D',    icon: '✨', short: 'Arcade 3D', bg: '#070b18' }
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
    },
    getPlayCount: function () {
      try { return Math.max(0, parseInt(localStorage.getItem('duoarena_plays') || '0', 10) || 0); }
      catch (e) { return 0; }
    },
    incPlayCount: function () {
      var n = this.getPlayCount() + 1;
      try { localStorage.setItem('duoarena_plays', String(n)); } catch (e) {}
      return n;
    }
  };

  DuoArena.FEATURED_IDS = {
    neonkart: 1, goldminer: 1, overcooked: 1, bomberman: 1,
    granny: 1, feedcups: 1, bubbleshooter: 1, firewater: 1
  };
  DuoArena.GAMES.forEach(function (g) {
    g.world = DuoArena.GAME_WORLD_MAP[g.id] || 'cyber';
    g.players = g.category === 'party' ? '2–4P' : (g.hasAI ? '1–2P' : '2P');
    g.featured = !!DuoArena.FEATURED_IDS[g.id];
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
     UNIFIED PLAYER NAMING SYSTEM (100% Consistent Across All 53 Games)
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
     PERFORMANCE ENGINE (Adaptive DPR, Low-FX Mode, Offscreen Glow Sprite Cache)
     ========================================================================= */
  var _glowCache = {};
  DuoArena.getGlowSprite = function (color, radius) {
    var r = Math.max(8, Math.round(radius || 24));
    var key = color + '_' + r;
    if (_glowCache[key]) return _glowCache[key];
    var c = document.createElement('canvas');
    var sz = r * 2;
    c.width = sz; c.height = sz;
    var gctx = c.getContext('2d');
    var g = gctx.createRadialGradient(r, r, r * 0.08, r, r, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    gctx.globalAlpha = 0.55;
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.arc(r, r, r, 0, Math.PI * 2);
    gctx.fill();
    _glowCache[key] = c;
    return c;
  };
  DuoArena.drawGlow = function (ctx, x, y, color, radius) {
    if (DuoArena.Perf && DuoArena.Perf.lowFx) return;
    var spr = DuoArena.getGlowSprite(color, radius);
    ctx.drawImage(spr, x - spr.width * 0.5, y - spr.height * 0.5);
  };

  /* =========================================================================
     v30.0.0 AAA ENGINE TOOLKIT: Managed Timers, Anti-Stick Touch, FX & FPS
     ========================================================================= */
  DuoArena.createTimerBag = function () {
    var tos = [], ivs = [], dead = false;
    return {
      after: function (fn, ms) {
        if (dead) return 0;
        var id = setTimeout(function () {
          var i = tos.indexOf(id);
          if (i !== -1) tos.splice(i, 1);
          if (!dead) fn();
        }, ms);
        tos.push(id);
        return id;
      },
      every: function (fn, ms) {
        if (dead) return 0;
        var id = setInterval(function () { if (!dead) fn(); }, ms);
        ivs.push(id);
        return id;
      },
      clear: function () {
        tos.forEach(clearTimeout); tos.length = 0;
        ivs.forEach(clearInterval); ivs.length = 0;
      },
      destroy: function () {
        dead = true;
        this.clear();
      }
    };
  };

  DuoArena.bindHoldButton = function (el, onPress, onRelease) {
    if (!el) return function () {};
    var down = false;
    function press(e) {
      if (e && e.cancelable) e.preventDefault();
      if (down) return;
      down = true;
      try { if (e && typeof e.pointerId === 'number') el.setPointerCapture(e.pointerId); } catch (err) {}
      if (typeof onPress === 'function') onPress(e);
    }
    function release(e) {
      if (!down) return;
      down = false;
      if (typeof onRelease === 'function') onRelease(e);
    }
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    window.addEventListener('blur', release);
    return function () {
      release();
      el.removeEventListener('pointerdown', press);
      el.removeEventListener('pointerup', release);
      el.removeEventListener('pointerleave', release);
      el.removeEventListener('pointercancel', release);
      el.removeEventListener('lostpointercapture', release);
      window.removeEventListener('blur', release);
    };
  };

  DuoArena.FX = {
    drawSparkle: function (ctx, x, y, size, color, alpha) {
      if (size <= 0.5) return;
      ctx.save();
      if (typeof alpha === 'number') ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color || '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.24, y - size * 0.24);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x + size * 0.24, y + size * 0.24);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.24, y + size * 0.24);
      ctx.lineTo(x - size, y);
      ctx.lineTo(x - size * 0.24, y - size * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    createShaker: function () {
      var mag = 0, x = 0, y = 0;
      return {
        kick: function (amount) { mag = Math.min(24, Math.max(mag, amount || 8)); },
        step: function (dt) {
          if (mag > 0.15) {
            mag = Math.max(0, mag - dt * 28);
            x = (Math.random() - 0.5) * 2 * mag;
            y = (Math.random() - 0.5) * 2 * mag;
          } else { mag = 0; x = 0; y = 0; }
        },
        apply: function (ctx) { if (mag > 0.15) ctx.translate(x, y); }
      };
    }
  };

  DuoArena.Perf = {
    lowFx: false,
    _listeners: [],
    init: function () {
      try {
        this.lowFx = localStorage.getItem('duoarena_low_fx') === '1';
      } catch (e) { this.lowFx = false; }
      document.documentElement.classList.toggle('perf-lowfx', this.lowFx);
    },
    setLowFx: function (on) {
      this.lowFx = !!on;
      try { localStorage.setItem('duoarena_low_fx', this.lowFx ? '1' : '0'); } catch (e) {}
      document.documentElement.classList.toggle('perf-lowfx', this.lowFx);
      for (var i = 0; i < this._listeners.length; i++) {
        try { this._listeners[i](this.lowFx); } catch (e) {}
      }
      window.dispatchEvent(new Event('resize'));
    },
    toggle: function () {
      this.setLowFx(!this.lowFx);
      return this.lowFx;
    },
    onChange: function (fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    },
    maxDpr: function (is3D) {
      var raw = window.devicePixelRatio || 1;
      if (this.lowFx) return Math.min(raw, is3D ? 1.0 : 1.25);
      return Math.min(raw, is3D ? 1.65 : 2.0);
    },
    vibrate: function (ms) {
      try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) {}
    }
  };
  DuoArena.Perf.init();

  /* =========================================================================
     VIEWPORT-AWARE CANVAS SIZER (Fits Mobile Portrait, Mobile Landscape & Desktop)
     ========================================================================= */
  DuoArena.fitCanvas = function (canvas, ctx, wrap, W, H, opts) {
    if (!canvas || !ctx || !wrap) return;
    var cfg = opts || {};
    var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    var isCompact = window.innerWidth <= 820 || window.innerHeight <= 560;
    var reserve = isFs
      ? (cfg.hasControls ? (isCompact ? 155 : 98) : 64)
      : (cfg.hasControls
        ? (isCompact ? (cfg.mobileReserve || 248) : (cfg.desktopReserve || 190))
        : (isCompact ? (cfg.mobileReserve || 168) : (cfg.desktopReserve || 136)));
    var maxW = Math.max(220, wrap.clientWidth || W);
    var maxH = Math.max(190, window.innerHeight - reserve);
    var maxScale = isFs ? Math.max(cfg.maxScale || 1.35, 2.2) : (cfg.maxScale || 1.35);
    var scale = Math.min(maxW / W, maxH / H, maxScale);
    var dpr = DuoArena.Perf.maxDpr(!!cfg.is3D);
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

  /* =========================================================================
     STUDIO PROCEDURAL FOLEY AUDIO ENGINE v29.0.0 (Compressor + Noise + Harmonics)
     ========================================================================= */
  var audioCtx = null;
  var masterBus = null;
  var noiseBuf = null;
  var muted = false;
  var masterVol = 0.85;
  try {
    var sv = parseFloat(localStorage.getItem('duoarena_vol'));
    if (Number.isFinite(sv) && sv >= 0 && sv <= 1) masterVol = sv;
    if (localStorage.getItem('duoarena_muted') === '1') muted = true;
  } catch (e) {}
  var ringtoneTimer = null;
  var ringtoneStopTimer = null;
  var ringbackTimer = null;
  var ringbackStopTimer = null;

  function ensureAudioNodes(ctx) {
    if (!ctx) return null;
    if (!masterBus) {
      try {
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.12;
        var g = ctx.createGain();
        g.gain.value = muted ? 0 : masterVol;
        g.connect(comp);
        comp.connect(ctx.destination);
        masterBus = g;
      } catch (e) {
        masterBus = ctx.destination;
      }
    }
    if (!noiseBuf) {
      try {
        var len = Math.floor(ctx.sampleRate * 0.65);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      } catch (e) {}
    }
    return masterBus;
  }

  function getAudioContext(ignoreMute) {
    if (!ignoreMute && (muted || masterVol <= 0.001)) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try { audioCtx = new Ctx(); } catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    ensureAudioNodes(audioCtx);
    return audioCtx;
  }

  function unlockAudio() {
    var ctx = getAudioContext(true);
    if (!ctx) return null;
    try {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
    return ctx;
  }

  (function () {
    function onFirstGesture() {
      unlockAudio();
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('touchstart', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    }
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
  })();

  DuoArena.getAudioContext = function () { return getAudioContext(true); };
  DuoArena.unlockAudio = unlockAudio;

  function tone(freq, dur, type, vol, slideTo, delaySec, detuneCents) {
    var ctx = getAudioContext(false);
    if (!ctx) return;
    try {
      var dest = ensureAudioNodes(ctx) || ctx.destination;
      var startAt = ctx.currentTime + (delaySec || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(25, freq), startAt);
      if (detuneCents) osc.detune.setValueAtTime(detuneCents, startAt);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), startAt + dur);
      var pk = Math.max(0.002, vol || 0.08);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(pk, startAt + Math.min(0.012, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0008, startAt + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startAt);
      osc.stop(startAt + dur + 0.025);
    } catch (e) {}
  }

  function noise(dur, filterType, freqStart, freqEnd, vol, delaySec, qVal) {
    var ctx = getAudioContext(false);
    if (!ctx || !noiseBuf) return;
    try {
      var dest = ensureAudioNodes(ctx) || ctx.destination;
      var startAt = ctx.currentTime + (delaySec || 0);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      var flt = ctx.createBiquadFilter();
      flt.type = filterType || 'bandpass';
      flt.frequency.setValueAtTime(Math.max(60, freqStart || 1000), startAt);
      if (freqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), startAt + dur);
      if (qVal) flt.Q.value = qVal;
      var gain = ctx.createGain();
      var pk = Math.max(0.002, vol || 0.08);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(pk, startAt + Math.min(0.01, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0008, startAt + dur);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(dest);
      src.start(startAt);
      src.stop(startAt + dur + 0.025);
    } catch (e) {}
  }

  function syncMuteUI() {
    var on = document.getElementById('icon-sound-on');
    var off = document.getElementById('icon-sound-off');
    var btn = document.getElementById('btn-sound');
    if (on && off) { on.classList.toggle('hidden', muted); off.classList.toggle('hidden', !muted); }
    if (btn) btn.classList.toggle('muted', muted);
    if (masterBus && masterBus.gain && audioCtx) {
      masterBus.gain.setValueAtTime(muted ? 0 : masterVol, audioCtx.currentTime);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncMuteUI);
  } else {
    syncMuteUI();
  }

  function playRingBurst() {
    tone(880, 0.14, 'sine', 0.14, 0, 0.00);
    tone(1108.7, 0.16, 'triangle', 0.11, 0, 0.00);
    tone(1318.5, 0.22, 'sine', 0.14, 0, 0.16);
    tone(880, 0.14, 'sine', 0.13, 0, 0.44);
    tone(1108.7, 0.16, 'triangle', 0.11, 0, 0.44);
    tone(1318.5, 0.28, 'sine', 0.14, 0, 0.60);
    if (navigator.vibrate) {
      try { navigator.vibrate([220, 110, 220]); } catch (e) {}
    }
  }

  function playRingbackBurst() {
    tone(440, 0.42, 'sine', 0.045, 0, 0.00);
    tone(480, 0.42, 'sine', 0.035, 0, 0.00);
  }

  function stopRingtone() {
    if (ringtoneTimer) { clearInterval(ringtoneTimer); ringtoneTimer = null; }
    if (ringtoneStopTimer) { clearTimeout(ringtoneStopTimer); ringtoneStopTimer = null; }
    if (navigator.vibrate) { try { navigator.vibrate(0); } catch (e) {} }
  }

  function stopRingback() {
    if (ringbackTimer) { clearInterval(ringbackTimer); ringbackTimer = null; }
    if (ringbackStopTimer) { clearTimeout(ringbackStopTimer); ringbackStopTimer = null; }
  }

  DuoArena.SFX = {
    isMuted: function () { return muted; },
    getVolume: function () { return masterVol; },
    setVolume: function (v) {
      masterVol = Math.max(0, Math.min(1, Number(v) || 0));
      muted = masterVol <= 0.001;
      try {
        localStorage.setItem('duoarena_vol', String(masterVol));
        localStorage.setItem('duoarena_muted', muted ? '1' : '0');
      } catch (e) {}
      syncMuteUI();
    },
    toggleMute: function () {
      muted = !muted;
      if (muted) { stopRingtone(); stopRingback(); }
      try { localStorage.setItem('duoarena_muted', muted ? '1' : '0'); } catch (e) {}
      syncMuteUI();
      if (!muted) this.click();
      return muted;
    },
    click: function () {
      tone(680, 0.042, 'triangle', 0.065, 920);
      tone(1360, 0.025, 'sine', 0.025, 1100);
    },
    jump: function () {
      tone(240, 0.13, 'triangle', 0.09, 620);
      tone(480, 0.09, 'sine', 0.045, 860, 0.02);
    },
    gem: function () {
      tone(880, 0.085, 'sine', 0.075, 1175, 0);
      tone(1318.5, 0.13, 'triangle', 0.085, 1760, 0.05);
      tone(2093, 0.14, 'sine', 0.04, 0, 0.09, 6);
    },
    gold: function () {
      // Iconic cash-register / treasure coin chime!
      tone(987.8, 0.09, 'triangle', 0.085, 0, 0);
      tone(1318.5, 0.18, 'sine', 0.095, 0, 0.065);
      tone(1975.5, 0.22, 'sine', 0.055, 0, 0.065, 5);
      noise(0.045, 'highpass', 4800, 7200, 0.035, 0.06);
    },
    chop: function () {
      // Crisp wooden chopping-board cleaver thwack!
      noise(0.055, 'bandpass', 1700, 850, 0.12, 0, 1.8);
      tone(240, 0.055, 'triangle', 0.08, 105);
    },
    sizzle: function () {
      // Pan sizzle / foam spray / splash hiss
      noise(0.22, 'bandpass', 2600, 1100, 0.075, 0, 1.2);
      tone(320, 0.14, 'sine', 0.03, 520, 0.02);
    },
    dash: function () {
      noise(0.14, 'bandpass', 900, 2600, 0.085, 0, 1.4);
      tone(320, 0.12, 'triangle', 0.055, 680);
    },
    boost: function () {
      // Turbo Nitro / Speed Pad ignition!
      noise(0.26, 'bandpass', 600, 3200, 0.09, 0, 1.1);
      tone(260, 0.22, 'sawtooth', 0.055, 780);
      tone(520, 0.24, 'triangle', 0.065, 1180, 0.04);
    },
    tick: function () {
      tone(920, 0.035, 'square', 0.045, 760);
    },
    lever: function () {
      tone(280, 0.055, 'square', 0.055, 420);
      tone(520, 0.07, 'triangle', 0.065, 680, 0.045);
      noise(0.035, 'bandpass', 1800, 900, 0.04, 0.01);
    },
    portal: function () {
      tone(392, 0.18, 'sine', 0.07, 880, 0);
      tone(587.3, 0.2, 'triangle', 0.06, 1174, 0.04);
      tone(784, 0.22, 'sine', 0.045, 1568, 0.08);
    },
    bounce: function () {
      tone(190, 0.15, 'triangle', 0.095, 680);
      tone(380, 0.12, 'sine', 0.05, 840, 0.03);
    },
    die: function () {
      tone(310, 0.16, 'sawtooth', 0.07, 140, 0);
      tone(190, 0.26, 'sawtooth', 0.08, 58, 0.08);
      noise(0.18, 'lowpass', 720, 180, 0.075, 0.03);
    },
    move: function () {
      // Tactile wooden board-piece knock
      tone(320, 0.055, 'triangle', 0.075, 180);
      noise(0.028, 'bandpass', 1200, 600, 0.045, 0, 2.2);
    },
    flip: function () {
      noise(0.065, 'highpass', 2400, 4800, 0.055, 0);
      tone(420, 0.075, 'triangle', 0.06, 680);
    },
    shoot: function () {
      tone(540, 0.095, 'sawtooth', 0.07, 130);
      noise(0.075, 'bandpass', 1900, 520, 0.075, 0, 1.5);
    },
    explode: function () {
      // Cinema-grade layered explosion: Sub-bass punch + mid roar + crisp debris crackle!
      tone(110, 0.34, 'sine', 0.16, 28, 0);
      tone(165, 0.22, 'sawtooth', 0.085, 42, 0);
      noise(0.36, 'lowpass', 1400, 160, 0.15, 0);
      noise(0.16, 'highpass', 2800, 1200, 0.065, 0.02);
    },
    hit: function () {
      tone(175, 0.11, 'triangle', 0.11, 62);
      noise(0.08, 'bandpass', 1100, 320, 0.095, 0, 1.4);
    },
    miss: function () {
      tone(250, 0.09, 'sine', 0.055, 155);
    },
    puck: function () {
      // Crisp hard-surface ping-pong / air-hockey rebound tock!
      tone(640, 0.045, 'triangle', 0.09, 360);
      tone(1280, 0.025, 'sine', 0.045, 720);
      noise(0.022, 'bandpass', 2800, 1400, 0.04, 0, 2.5);
    },
    goal: function () {
      tone(523.25, 0.12, 'triangle', 0.1, 0, 0);
      tone(659.25, 0.12, 'triangle', 0.1, 0, 0.085);
      tone(783.99, 0.14, 'triangle', 0.11, 0, 0.17);
      tone(1046.5, 0.26, 'sine', 0.1, 0, 0.25);
      tone(523.25, 0.28, 'triangle', 0.06, 0, 0.25);
    },
    win: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, i === 4 ? 0.34 : 0.15, 'triangle', 0.09, 0, i * 0.08);
        if (i >= 2) tone(f * 0.5, 0.2, 'sine', 0.045, 0, i * 0.08);
      });
    },
    chat: function () {
      tone(720, 0.06, 'sine', 0.05, 980);
      tone(1080, 0.05, 'sine', 0.03, 1240, 0.04);
    },
    ring: function () { playRingBurst(); },
    startRingtone: function () {
      stopRingback();
      if (ringtoneTimer) return;
      playRingBurst();
      ringtoneTimer = setInterval(playRingBurst, 2000);
      ringtoneStopTimer = setTimeout(stopRingtone, 40000);
    },
    stopRingtone: stopRingtone,
    startRingback: function () {
      stopRingtone();
      if (ringbackTimer) return;
      playRingbackBurst();
      ringbackTimer = setInterval(playRingbackBurst, 2600);
      ringbackStopTimer = setTimeout(stopRingback, 40000);
    },
    stopRingback: stopRingback,
    spinTick: function (progress) {
      var p = Math.max(0, Math.min(1, progress || 0));
      var base = 520 + p * 260;
      tone(base, 0.055 + p * 0.03, 'triangle', 0.065 + p * 0.025, base * 0.82);
    },
    reveal: function () {
      tone(587, 0.11, 'triangle', 0.09, 0, 0);
      tone(880, 0.14, 'triangle', 0.095, 0, 0.085);
      tone(1175, 0.24, 'sine', 0.1, 0, 0.175);
    },
    combo: function (level) {
      var step = Math.max(0, Math.min(8, (level || 1) - 1));
      var base = 523.25 * Math.pow(1.12246, step);
      tone(base, 0.1, 'triangle', 0.085, base * 1.18, 0);
      tone(base * 1.5, 0.14, 'sine', 0.065, base * 1.68, 0.045);
    },
    warning: function () {
      tone(740, 0.075, 'square', 0.045, 620, 0);
      tone(740, 0.075, 'square', 0.045, 620, 0.11);
    },
    splash: function () {
      noise(0.18, 'bandpass', 1400, 520, 0.085, 0, 1.3);
      tone(420, 0.11, 'sine', 0.045, 220, 0.01);
    },
    heartbeat: function (intensity) {
      var v = 0.06 + Math.max(0, Math.min(1, intensity || 0.5)) * 0.08;
      tone(68, 0.11, 'sine', v, 42, 0);
      tone(58, 0.13, 'sine', v * 0.8, 36, 0.16);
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
     CLOUD WEBSOCKET RELAY & HYBRID VOICE MANAGER (MQTT 3.1.1 / WSS)
     - 100% Cross-Network Reliability: works across 4G/5G CGNAT, Wi-Fi, Viettel/VNPT/FPT
       over standard outbound TLS WebSockets (zero WebRTC NAT/TURN blocking!)
     - Zero External CDN Dependencies: native binary MQTT 3.1.1 client built-in
     - Deterministic 3-Broker Failover encoded in 1st char of the 6-char room code:
       [0] EMQX (wss://broker.emqx.io:8084/mqtt)
       [1] HiveMQ (wss://broker.hivemq.com:8884/mqtt)
       [2] Mosquitto (wss://test.mosquitto.org:8081/mqtt)
     - Instant Room Creation (~200ms), Zero Lost Rooms on iPhone App Switch,
       Instant Serverless Cross-Matchmaking, 25Hz Smart Frame Coalescing,
       and Native WebRTC Voice Call Signaled Directly over WSS!
     ========================================================================= */
  var ROOM_TOPIC_PREFIX = 'choide26/r/';
  var MM_TOPIC = 'choide26/mm/v1';

  // Unikey-safe 26-char alphabet: excludes vowels, W, D, 0, 1 so room codes NEVER trigger Telex or VNI!
  var CODE_CHARS = 'BCFGHJKLMNPQRSTVXZ23456789';
  var RELAY_BROKERS = [
    { url: 'wss://broker.emqx.io:8084/mqtt',    prefix: 'BCFGHJKLMNPQ', label: 'Máy chủ Châu Á' },
    { url: 'wss://broker.hivemq.com:8884/mqtt', prefix: 'RSTVXZ2345',   label: 'Máy chủ Quốc tế' },
    { url: 'wss://test.mosquitto.org:8081/mqtt', prefix: '6789',        label: 'Máy chủ Dự phòng' }
  ];

  // Direct STUN-first ICE for ultra-low-latency P2P DataChannels (5-25ms LAN/Direct UDP!)
  var P2P_DIRECT_ICE = {
    iceCandidatePoolSize: 2,
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  // Full ICE (STUN + TURN fallback for strict Symmetric NAT / 4G carriers & Voice)
  var VOICE_ICE = {
    iceCandidatePoolSize: 0,
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' },
      { urls: 'turn:openrelay.metered.ca:80',                username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:80?transport=tcp',  username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:443',               username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turns:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }
    ]
  };

  // Continuous world-state snapshots & continuous movement axes: sent over WebRTC P2P Unordered UDP (0 HoL blocking!)
  var FAST_STATE_TYPES = {
    hk_st: 1, hk_in: 1, tk_st: 1, tk_in: 1, tr_st: 1, vl_st: 1, vl_in: 1,
    fw_state: 1, fw_input: 1, pg_st: 1, pg_in: 1, sm_st: 1, sm_in: 1,
    sn_st: 1, fl_st: 1, tt_sync: 1, gm_st: 1, bm_st: 1, bm_in: 1,
    gr_st: 1, gr_in: 1, oc_st: 1, oc_in: 1, fc_st: 1, fc_in: 1, nk_st: 1, bb_st: 1
  };
  // ONLY host world-state snapshots coalesce (14ms on P2P, 30ms on MQTT); ALL Guest inputs & actions send in 0ms!
  var COALESCE_TYPES = {
    hk_st: 1, tk_st: 1, tr_st: 1, vl_st: 1, fw_state: 1, pg_st: 1,
    sm_st: 1, sn_st: 1, fl_st: 1, tt_sync: 1, gm_st: 1, bm_st: 1,
    gr_st: 1, oc_st: 1, fc_st: 1, nk_st: 1, bb_st: 1
  };

  function genCodeForBroker(brokerIdx) {
    var b = RELAY_BROKERS[brokerIdx] || RELAY_BROKERS[0];
    var s = b.prefix[Math.floor(Math.random() * b.prefix.length)];
    for (var i = 1; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  function brokerIdxForCode(code) {
    var first = String(code || '').charAt(0).toUpperCase();
    for (var i = 0; i < RELAY_BROKERS.length; i++) {
      if (RELAY_BROKERS[i].prefix.indexOf(first) !== -1) return i;
    }
    return 0;
  }

  function genSid() {
    var s = '';
    var alpha = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 10; i++) s += alpha[Math.floor(Math.random() * alpha.length)];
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

  /* --- Minimal Zero-Dependency MQTT 3.1.1 over WebSocket Binary Client --- */
  var _utf8Enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  var _utf8Dec = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;

  function toUtf8(str) {
    if (_utf8Enc) return _utf8Enc.encode(str);
    var encoded = unescape(encodeURIComponent(str));
    var arr = new Uint8Array(encoded.length);
    for (var i = 0; i < encoded.length; i++) arr[i] = encoded.charCodeAt(i);
    return arr;
  }

  function fromUtf8(bytes) {
    if (_utf8Dec) return _utf8Dec.decode(bytes);
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
  }

  function mqttRemLen(len) {
    var out = [];
    do {
      var b = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) b |= 0x80;
      out.push(b);
    } while (len > 0);
    return out;
  }

  function mqttStr(str) {
    var b = toUtf8(str);
    var out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  function mqttBuildPacket(headerByte, chunks) {
    var bodyLen = 0;
    for (var i = 0; i < chunks.length; i++) bodyLen += chunks[i].length;
    var rem = mqttRemLen(bodyLen);
    var pkt = new Uint8Array(1 + rem.length + bodyLen);
    pkt[0] = headerByte;
    for (var r = 0; r < rem.length; r++) pkt[1 + r] = rem[r];
    var off = 1 + rem.length;
    for (var c = 0; c < chunks.length; c++) {
      pkt.set(chunks[c], off);
      off += chunks[c].length;
    }
    return pkt;
  }

  var EMPTY_U8 = new Uint8Array(0);
  var PINGREQ_PKT = new Uint8Array([0xc0, 0x00]);
  var DISCONN_PKT = new Uint8Array([0xe0, 0x00]);

  function createMqttClient(url, handlers) {
    var h = handlers || {};
    var ws = null;
    var alive = true;
    var ready = false;
    var awaitingPong = false;
    var pingTimer = null;
    var connectTimer = null;
    var pktId = 1;
    var rxBuf = EMPTY_U8;
    var subCallbacks = {};

    function nextPid() {
      pktId = (pktId % 65534) + 1;
      return pktId;
    }

    function stopTimers() {
      if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
      if (connectTimer) { clearTimeout(connectTimer); connectTimer = null; }
    }

    function sendRaw(bytes) {
      if (!ws || ws.readyState !== 1) return false;
      try { ws.send(bytes); return true; } catch (e) { return false; }
    }

    function processRx(chunk) {
      awaitingPong = false;
      if (rxBuf.length === 0) {
        rxBuf = chunk;
      } else {
        var merged = new Uint8Array(rxBuf.length + chunk.length);
        merged.set(rxBuf, 0);
        merged.set(chunk, rxBuf.length);
        rxBuf = merged;
      }

      while (rxBuf.length >= 2) {
        var mult = 1, remLen = 0, pos = 1, doneLen = false;
        while (pos < rxBuf.length && pos <= 4) {
          var b = rxBuf[pos++];
          remLen += (b & 0x7f) * mult;
          if ((b & 0x80) === 0) { doneLen = true; break; }
          mult *= 128;
        }
        if (!doneLen) {
          if (rxBuf.length >= 5) { rxBuf = EMPTY_U8; } // Corrupt frame guard
          return;
        }
        var total = pos + remLen;
        if (rxBuf.length < total) return;

        var hdr = rxBuf[0];
        var type = hdr >> 4;
        var body = rxBuf.subarray(pos, total);
        rxBuf = (total === rxBuf.length) ? EMPTY_U8 : rxBuf.subarray(total);

        if (type === 2) {
          // CONNACK
          if (connectTimer) { clearTimeout(connectTimer); connectTimer = null; }
          if (body.length >= 2 && body[1] === 0) {
            ready = true;
            awaitingPong = false;
            if (pingTimer) clearInterval(pingTimer);
            pingTimer = setInterval(function () {
              if (!ready || !ws || ws.readyState !== 1) return;
              if (awaitingPong) {
                // Half-open carrier NAT socket detected -> force clean close to trigger auto-reconnect!
                close(false);
                return;
              }
              awaitingPong = true;
              sendRaw(PINGREQ_PKT);
            }, 14000);
            if (typeof h.onOpen === 'function') h.onOpen();
          } else {
            close(true);
            if (typeof h.onError === 'function') h.onError('connack-' + (body[1] || 'err'));
          }
        } else if (type === 3) {
          // PUBLISH
          if (body.length >= 2) {
            var qos = (hdr >> 1) & 0x03;
            var tLen = (body[0] << 8) | body[1];
            var pStart = 2 + tLen + (qos > 0 ? 2 : 0);
            if (pStart <= body.length) {
              var topic = fromUtf8(body.subarray(2, 2 + tLen));
              var payload = fromUtf8(body.subarray(pStart));
              if (typeof h.onMessage === 'function') h.onMessage(topic, payload);
            }
          }
        } else if (type === 9) {
          // SUBACK
          if (body.length >= 3) {
            var ackId = (body[0] << 8) | body[1];
            var fn = subCallbacks[ackId];
            if (fn) {
              delete subCallbacks[ackId];
              fn(body[2] !== 0x80);
            }
          }
        }
      }
    }

    function close(silent) {
      if (!alive) return;
      alive = false;
      var wasReady = ready;
      ready = false;
      stopTimers();
      subCallbacks = {};
      if (ws) {
        try { if (ws.readyState === 1) ws.send(DISCONN_PKT); } catch (e) {}
        try { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; ws.close(); } catch (e) {}
        ws = null;
      }
      if (!silent && wasReady && typeof h.onClose === 'function') h.onClose();
    }

    try {
      ws = new WebSocket(url, ['mqtt']);
      ws.binaryType = 'arraybuffer';
    } catch (e) {
      alive = false;
      setTimeout(function () { if (typeof h.onError === 'function') h.onError('ws-init'); }, 0);
      return {
        isReady: function () { return false; },
        bufferedAmount: function () { return 0; },
        subscribe: function () {},
        unsubscribe: function () {},
        publish: function () { return false; },
        close: function () {}
      };
    }

    connectTimer = setTimeout(function () {
      if (!ready && alive) {
        close(true);
        if (typeof h.onError === 'function') h.onError('timeout');
      }
    }, 4500);

    ws.onopen = function () {
      if (!alive) return;
      var cid = 'cd26_' + genSid();
      var vh = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x1e]);
      sendRaw(mqttBuildPacket(0x10, [vh, mqttStr(cid)]));
    };

    ws.onmessage = function (ev) {
      if (!alive) return;
      if (ev.data instanceof ArrayBuffer) {
        processRx(new Uint8Array(ev.data));
      } else if (typeof Blob !== 'undefined' && ev.data instanceof Blob) {
        ev.data.arrayBuffer().then(function (ab) {
          if (alive) processRx(new Uint8Array(ab));
        }).catch(function () {});
      }
    };

    ws.onerror = function () {
      if (!alive) return;
      var wasReady = ready;
      close(true);
      if (!wasReady && typeof h.onError === 'function') h.onError('ws-error');
      else if (wasReady && typeof h.onClose === 'function') h.onClose();
    };

    ws.onclose = function () {
      if (!alive) return;
      var wasReady = ready;
      close(true);
      if (!wasReady && typeof h.onError === 'function') h.onError('ws-closed');
      else if (wasReady && typeof h.onClose === 'function') h.onClose();
    };

    return {
      isReady: function () { return alive && ready && !!ws && ws.readyState === 1; },
      bufferedAmount: function () { return ws ? (ws.bufferedAmount || 0) : 0; },
      subscribe: function (topic, onSub) {
        if (!ready) return false;
        var pid = nextPid();
        if (typeof onSub === 'function') subCallbacks[pid] = onSub;
        var pidBytes = new Uint8Array([(pid >> 8) & 0xff, pid & 0xff]);
        return sendRaw(mqttBuildPacket(0x82, [pidBytes, mqttStr(topic), new Uint8Array([0x00])]));
      },
      unsubscribe: function (topic) {
        if (!ready) return false;
        var pid = nextPid();
        var pidBytes = new Uint8Array([(pid >> 8) & 0xff, pid & 0xff]);
        return sendRaw(mqttBuildPacket(0xa2, [pidBytes, mqttStr(topic)]));
      },
      publish: function (topic, strPayload) {
        if (!ready) return false;
        return sendRaw(mqttBuildPacket(0x30, [mqttStr(topic), toUtf8(strPayload)]));
      },
      close: function () { close(true); }
    };
  }

  /* --- ITU-T G.711 mu-law Codec + Guaranteed Cloud WSS Voice Relay --- */
  var MULAW_BIAS = 0x84;
  var MULAW_CLIP = 32635;
  var MULAW_DEC = new Float32Array(256);
  (function () {
    for (var u = 0; u < 256; u++) {
      var v = (~u) & 0xff;
      var sign = v & 0x80;
      var exp = (v >> 4) & 0x07;
      var mant = v & 0x0f;
      var t = ((mant << 3) + MULAW_BIAS) << exp;
      t -= MULAW_BIAS;
      MULAW_DEC[u] = (sign ? -t : t) / 32768.0;
    }
  })();

  function linearToMulaw(sample) {
    var s = sample < -1 ? -1 : (sample > 1 ? 1 : sample);
    var pcm = (s * 32767) | 0;
    var sign = 0;
    if (pcm < 0) { sign = 0x80; pcm = -pcm; }
    if (pcm > MULAW_CLIP) pcm = MULAW_CLIP;
    pcm += MULAW_BIAS;
    var exp = 7;
    for (var mask = 0x4000; exp > 0 && (pcm & mask) === 0; exp--, mask >>= 1) {}
    var mant = (pcm >> (exp + 3)) & 0x0f;
    return (~(sign | (exp << 4) | mant)) & 0xff;
  }

  function bytesToB64(bytes, len) {
    var bin = '';
    for (var i = 0; i < len; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    var bin = atob(b64);
    var n = bin.length;
    var out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function createWssVoiceBridge(sendPcm, canSend) {
    var RATE = 8000;
    var FRAME_SAMPLES = 1280; // 160ms @ 8kHz = 6.25 packets/sec (~8 KB/s)
    var active = false;
    var ctx = null;
    var micSrc = null;
    var procNode = null;
    var silentGain = null;
    var outBuf = new Uint8Array(FRAME_SAMPLES);
    var outPos = 0;
    var fracAcc = 0;
    var sumAcc = 0;
    var sumCnt = 0;
    var energyAcc = 0;
    var hangFrames = 0;
    var nextPlayAt = 0;

    function start(localStream) {
      if (active) return true;
      ctx = getAudioContext(true);
      if (!ctx) return false;
      active = true;
      outPos = 0; fracAcc = 0; sumAcc = 0; sumCnt = 0; energyAcc = 0; hangFrames = 0;
      nextPlayAt = 0;

      if (localStream && typeof ctx.createScriptProcessor === 'function') {
        try {
          var step = ctx.sampleRate / RATE;
          micSrc = ctx.createMediaStreamSource(localStream);
          procNode = ctx.createScriptProcessor(2048, 1, 1);
          silentGain = ctx.createGain();
          silentGain.gain.value = 0;

          procNode.onaudioprocess = function (ev) {
            if (!active) return;
            var tracks = localStream.getAudioTracks();
            if (!tracks || !tracks.length || !tracks[0].enabled) return;
            var input = ev.inputBuffer.getChannelData(0);
            for (var i = 0; i < input.length; i++) {
              var smp = input[i];
              sumAcc += smp;
              sumCnt++;
              fracAcc += 1;
              if (fracAcc >= step) {
                fracAcc -= step;
                var avg = sumCnt > 0 ? (sumAcc / sumCnt) : smp;
                sumAcc = 0; sumCnt = 0;
                energyAcc += avg * avg;
                outBuf[outPos++] = linearToMulaw(avg);
                if (outPos >= FRAME_SAMPLES) {
                  var rms = Math.sqrt(energyAcc / FRAME_SAMPLES);
                  outPos = 0;
                  energyAcc = 0;
                  if (rms > 0.004) hangFrames = 3;
                  if (hangFrames > 0) {
                    hangFrames--;
                    if (!canSend || canSend()) {
                      sendPcm(bytesToB64(outBuf, FRAME_SAMPLES));
                    }
                  }
                }
              }
            }
          };

          micSrc.connect(procNode);
          procNode.connect(silentGain);
          silentGain.connect(ctx.destination);
        } catch (e) {}
      }
      return true;
    }

    function playChunk(b64) {
      if (!active || !b64) return;
      if (!ctx) ctx = getAudioContext(true);
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      try {
        var bytes = b64ToBytes(b64);
        var n = bytes.length;
        if (!n) return;
        var audioBuf = ctx.createBuffer(1, n, RATE);
        var ch = audioBuf.getChannelData(0);
        for (var i = 0; i < n; i++) ch[i] = MULAW_DEC[bytes[i]];

        var src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ctx.destination);

        var now = ctx.currentTime;
        if (nextPlayAt < now + 0.015 || nextPlayAt > now + 0.36) {
          nextPlayAt = now + 0.065;
        }
        src.start(nextPlayAt);
        nextPlayAt += audioBuf.duration;
      } catch (e) {}
    }

    function stop() {
      active = false;
      if (procNode) { try { procNode.onaudioprocess = null; procNode.disconnect(); } catch (e) {} procNode = null; }
      if (micSrc) { try { micSrc.disconnect(); } catch (e) {} micSrc = null; }
      if (silentGain) { try { silentGain.disconnect(); } catch (e) {} silentGain = null; }
      nextPlayAt = 0;
    }

    return {
      start: start,
      playChunk: playChunk,
      stop: stop,
      isActive: function () { return active; }
    };
  }

  /* --- Hybrid Voice Adapter: WebRTC HD first -> Seamless Auto-Failover to Cloud WSS Relay --- */
  function createVoiceAdapter(sendSignal, canSendPcm) {
    var handlers = { stream: [], live: [], relay: [], close: [], error: [] };
    var pc = null;
    var closed = false;
    var remoteOfferSdp = null;
    var localStreamRef = null;
    var pendingIce = [];
    var rtcConnected = false;
    var fallbackTimer = null;
    var relayBridge = null;

    function emit(ev, arg) {
      var list = handlers[ev] || [];
      for (var i = 0; i < list.length; i++) {
        try { list[i](arg); } catch (e) {}
      }
    }

    function clearFallbackTimer() {
      if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
    }

    function teardownPC() {
      if (pc) {
        try { pc.onicecandidate = pc.ontrack = pc.oniceconnectionstatechange = null; pc.close(); } catch (e) {}
        pc = null;
      }
    }

    function switchToRelay(notifyPeer) {
      if (closed || (relayBridge && relayBridge.isActive())) return;
      clearFallbackTimer();
      teardownPC();
      relayBridge = createWssVoiceBridge(function (b64) {
        sendSignal({ type: '__sys_voice_pcm', b: b64 });
      }, canSendPcm);
      if (localStreamRef) relayBridge.start(localStreamRef);
      if (notifyPeer) sendSignal({ type: '__sys_voice_relay' });
      emit('relay');
    }

    function armFailoverWatchdog() {
      clearFallbackTimer();
      fallbackTimer = setTimeout(function () {
        if (!closed && !rtcConnected) {
          switchToRelay(true);
        }
      }, 3600);
    }

    function ensurePC() {
      if (pc || closed) return pc;
      if (typeof RTCPeerConnection === 'undefined') return null;
      pc = new RTCPeerConnection(VOICE_ICE);
      pc.onicecandidate = function (ev) {
        if (ev.candidate && !closed) {
          sendSignal({ type: '__sys_rtc_ice', cand: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate });
        }
      };
      pc.ontrack = function (ev) {
        if (closed || (relayBridge && relayBridge.isActive())) return;
        var stream = (ev.streams && ev.streams[0]) || new MediaStream([ev.track]);
        emit('stream', stream);
        if (rtcConnected) emit('live');
      };
      pc.oniceconnectionstatechange = function () {
        if (!pc || closed) return;
        var st = pc.iceConnectionState;
        if (st === 'connected' || st === 'completed') {
          if (!rtcConnected) {
            rtcConnected = true;
            clearFallbackTimer();
            emit('live');
          }
        } else if (st === 'failed' || (st === 'disconnected' && !rtcConnected)) {
          switchToRelay(true);
        }
      };
      return pc;
    }

    function flushPendingIce() {
      if (!pc || !pc.remoteDescription || !pendingIce.length) return;
      var q = pendingIce.slice();
      pendingIce = [];
      q.forEach(function (c) {
        try { pc.addIceCandidate(new RTCIceCandidate(c)).catch(function () {}); } catch (e) {}
      });
    }

    var api = {
      on: function (ev, fn) {
        if (handlers[ev] && typeof fn === 'function') handlers[ev].push(fn);
      },
      startOffer: function (stream) {
        if (closed) return;
        localStreamRef = stream;
        var conn = ensurePC();
        if (!conn) { switchToRelay(true); return; }
        stream.getTracks().forEach(function (t) { conn.addTrack(t, stream); });
        conn.createOffer().then(function (offer) {
          return conn.setLocalDescription(offer).then(function () {
            sendSignal({ type: '__sys_rtc_offer', sdp: offer.sdp });
          });
        }).catch(function () { switchToRelay(true); });
      },
      setIncomingOffer: function (sdp) {
        remoteOfferSdp = sdp;
      },
      answer: function (stream) {
        if (closed) return;
        localStreamRef = stream;
        if (relayBridge && relayBridge.isActive()) {
          relayBridge.stop();
          relayBridge.start(stream);
          emit('relay');
          return;
        }
        if (!remoteOfferSdp) { switchToRelay(true); return; }
        var conn = ensurePC();
        if (!conn) { switchToRelay(true); return; }
        stream.getTracks().forEach(function (t) { conn.addTrack(t, stream); });
        armFailoverWatchdog();
        conn.setRemoteDescription({ type: 'offer', sdp: remoteOfferSdp }).then(function () {
          flushPendingIce();
          return conn.createAnswer();
        }).then(function (ans) {
          return conn.setLocalDescription(ans).then(function () {
            sendSignal({ type: '__sys_rtc_answer', sdp: ans.sdp });
          });
        }).catch(function () { switchToRelay(true); });
      },
      handleAnswer: function (sdp) {
        if (!pc || closed) return;
        armFailoverWatchdog();
        pc.setRemoteDescription({ type: 'answer', sdp: sdp }).then(flushPendingIce).catch(function () { switchToRelay(true); });
      },
      handleIce: function (cand) {
        if (closed || !cand || (relayBridge && relayBridge.isActive())) return;
        if (pc && pc.remoteDescription) {
          try { pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {}); } catch (e) {}
        } else {
          pendingIce.push(cand);
        }
      },
      activateRelay: function () {
        if (closed) return;
        switchToRelay(false);
      },
      handlePcm: function (b64) {
        if (closed || !b64) return;
        if (!relayBridge || !relayBridge.isActive()) {
          if (localStreamRef) switchToRelay(false);
          else return;
        }
        relayBridge.playChunk(b64);
      },
      close: function (fromErr) {
        if (closed) return;
        closed = true;
        clearFallbackTimer();
        pendingIce = [];
        teardownPC();
        if (relayBridge) { relayBridge.stop(); relayBridge = null; }
        localStreamRef = null;
        emit(fromErr ? 'error' : 'close');
      }
    };
    return api;
  }

  /* --- Main Public DuoArena.Net API (Auto WebRTC P2P UDP + Cloud MQTT Seamless Failover) --- */
  DuoArena.Net = {
    role: null, code: null, gameId: null, connected: false, pingMs: 0, transport: 'relay',
    _session: 0, _sid: genSid(),
    _client: null, _brokerIdx: 0, _roomTopic: null,
    _msgHandler: null, _sysMsgHandler: null, _callHandler: null, _closeHandler: null, _statusHandler: null,
    _transportHandler: null,
    _hbTimer: null, _lastPeerAt: 0, _peerLeftCleanly: false, _reconnecting: false, _reconnectTimer: null,
    _hostWaiting: false, _hostCb: null, _guestWaiting: false, _joinTimers: [],
    _mmSession: 0, _mmClient: null, _mmTimers: [], _mmResumeFn: null,
    _voiceCall: null,
    _dcPc: null, _dcFast: null, _dcRel: null, _dcReady: false, _dcPendingIce: [], _rxSeq: {}, _txSeq: {},
    _dcRetryTimer: null, _dcReadyTimer: null, _dcFallbackTimer: null, _dcUseTurn: false, _dcOfferVer: 0,
    _coalTimers: {}, _coalLastAt: {}, _coalPending: {},
    _wakeLock: null, _lifecycleBound: false,

    onMessage: function (fn) { this._msgHandler = fn; },
    onSystemMessage: function (fn) { this._sysMsgHandler = fn; },
    onCall: function (fn) { this._callHandler = fn; },
    onClose: function (fn) { this._closeHandler = fn; },
    onStatus: function (fn) { this._statusHandler = fn; },
    onTransport: function (fn) { this._transportHandler = fn; },
    isP2P: function () { return !!(this._dcReady && this._dcFast && this._dcFast.readyState === 'open'); },

    _emitTransport: function () {
      if (typeof this._transportHandler === 'function') {
        try { this._transportHandler(this.transport, this.pingMs); } catch (e) {}
      }
    },

    _clearP2PTimers: function () {
      if (this._dcRetryTimer) { clearTimeout(this._dcRetryTimer); this._dcRetryTimer = null; }
      if (this._dcReadyTimer) { clearInterval(this._dcReadyTimer); this._dcReadyTimer = null; }
      if (this._dcFallbackTimer) { clearTimeout(this._dcFallbackTimer); this._dcFallbackTimer = null; }
    },

    _cleanupP2P: function (keepPendingIce) {
      this._clearP2PTimers();
      if (this._dcFast) { try { this._dcFast.onopen = this._dcFast.onmessage = this._dcFast.onclose = this._dcFast.onerror = null; this._dcFast.close(); } catch (e) {} this._dcFast = null; }
      if (this._dcRel) { try { this._dcRel.onopen = this._dcRel.onmessage = this._dcRel.onclose = this._dcRel.onerror = null; this._dcRel.close(); } catch (e) {} this._dcRel = null; }
      if (this._dcPc) { try { this._dcPc.onicecandidate = this._dcPc.ondatachannel = this._dcPc.oniceconnectionstatechange = null; this._dcPc.close(); } catch (e) {} this._dcPc = null; }
      this._dcReady = false;
      this.transport = 'relay';
      if (!keepPendingIce) this._dcPendingIce = [];
      this._rxSeq = {};
      this._txSeq = {};
      this._emitTransport();
    },

    _announceGuestP2PReady: function () {
      var self = this;
      if (self.role !== 'guest' || !self.connected) return;
      if (self._dcReadyTimer) { clearInterval(self._dcReadyTimer); self._dcReadyTimer = null; }
      var sess = self._session;
      var tries = 0;
      function pingReady() {
        if (sess !== self._session || !self.connected || self._dcReady || tries >= 5) {
          if (self._dcReadyTimer) { clearInterval(self._dcReadyTimer); self._dcReadyTimer = null; }
          return;
        }
        tries++;
        self._publishRaw(self._roomTopic, { type: '__dc_ready', v: 26 });
      }
      pingReady();
      self._dcReadyTimer = setInterval(pingReady, 1300);
    },

    reconnectP2P: function () {
      if (!this.connected) return;
      this._dcUseTurn = false;
      if (this.role === 'host') {
        this._startP2P(false);
      } else {
        this._publishRaw(this._roomTopic, { type: '__dc_reneg' });
      }
    },

    _flushP2PIce: function () {
      var pc = this._dcPc;
      if (!pc || !pc.remoteDescription || !this._dcPendingIce.length) return;
      var q = this._dcPendingIce.slice();
      this._dcPendingIce = [];
      for (var i = 0; i < q.length; i++) {
        try { pc.addIceCandidate(new RTCIceCandidate(q[i])).catch(function () {}); } catch (e) {}
      }
    },

    _bindDataChannel: function (ch, isFast, sess) {
      var self = this;
      if (!ch) return;
      if (isFast) self._dcFast = ch; else self._dcRel = ch;
      ch.onopen = function () {
        if (sess !== self._session || !self.connected) { try { ch.close(); } catch (e) {} return; }
        if (self._dcFast && self._dcFast.readyState === 'open') {
          self._dcReady = true;
          self.transport = 'p2p';
          self._clearP2PTimers();
          self._emitTransport();
          try { self._dcFast.send(JSON.stringify({ type: '__ping', t: Date.now() })); } catch (e) {}
        }
      };
      ch.onmessage = function (ev) {
        if (sess !== self._session || !self.connected) return;
        var data;
        try { data = JSON.parse(ev.data); } catch (e) { return; }
        if (!data || !data.type) return;
        self._lastPeerAt = Date.now();
        if (data.type === '__ping') {
          try {
            if (self._dcFast && self._dcFast.readyState === 'open') self._dcFast.send(JSON.stringify({ type: '__pong', t: data.t || 0 }));
            else self._publishRaw(self._roomTopic, { type: '__pong', t: data.t || 0 });
          } catch (e) {}
          return;
        }
        if (data.type === '__pong') {
          if (data.t) {
            var rtt = Math.max(1, Date.now() - data.t);
            self.pingMs = self.pingMs ? Math.round(self.pingMs * 0.65 + rtt * 0.35) : rtt;
            self._emitTransport();
          }
          return;
        }
        if (isFast && typeof data._q === 'number') {
          var prevQ = self._rxSeq[data.type] || 0;
          if (data._q <= prevQ && (prevQ - data._q) < 10000) return;
          self._rxSeq[data.type] = data._q;
        }
        if (data.type.indexOf('__sys_') === 0) {
          if (typeof self._sysMsgHandler === 'function') self._sysMsgHandler(data);
          return;
        }
        if (typeof self._msgHandler === 'function') self._msgHandler(data);
      };
      function onDrop() {
        if (isFast && self._dcFast === ch) self._dcFast = null;
        if (!isFast && self._dcRel === ch) self._dcRel = null;
        if (!self._dcFast || self._dcFast.readyState !== 'open') {
          self._dcReady = false;
          self.transport = 'relay';
          self._emitTransport();
        }
      }
      ch.onclose = onDrop;
      ch.onerror = onDrop;
    },

    _startP2P: function (useTurn) {
      var self = this;
      if (typeof RTCPeerConnection === 'undefined' || !self.connected) return;
      var wantTurn = !!useTurn;
      self._cleanupP2P(false);
      self._dcUseTurn = wantTurn;
      var sess = self._session;
      var offerId = ++self._dcOfferVer;
      try {
        var pc = new RTCPeerConnection(wantTurn ? VOICE_ICE : P2P_DIRECT_ICE);
        self._dcPc = pc;
        pc.onicecandidate = function (ev) {
          if (ev.candidate && sess === self._session && self.connected && offerId === self._dcOfferVer) {
            self._publishRaw(self._roomTopic, { type: '__dc_ice', o: offerId, cand: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate });
          }
        };
        pc.oniceconnectionstatechange = function () {
          if (!pc || sess !== self._session || offerId !== self._dcOfferVer) return;
          var st = pc.iceConnectionState;
          if (st === 'failed' || st === 'closed') {
            self._dcReady = false;
            self.transport = 'relay';
            self._emitTransport();
            if (!wantTurn && self.connected) self._startP2P(true);
          }
        };
        var fastCh = pc.createDataChannel('cd_fast', { ordered: false, maxRetransmits: 0 });
        var relCh = pc.createDataChannel('cd_rel', { ordered: true });
        self._bindDataChannel(fastCh, true, sess);
        self._bindDataChannel(relCh, false, sess);
        pc.createOffer().then(function (offer) {
          if (sess !== self._session || !self.connected || offerId !== self._dcOfferVer) return;
          return pc.setLocalDescription(offer).then(function () {
            if (sess === self._session && self.connected && offerId === self._dcOfferVer) {
              self._publishRaw(self._roomTopic, { type: '__dc_offer', o: offerId, turn: wantTurn ? 1 : 0, sdp: offer.sdp });
            }
          });
        }).catch(function () {});

        if (!wantTurn) {
          self._dcRetryTimer = setTimeout(function () {
            if (sess === self._session && self.connected && !self._dcReady && offerId === self._dcOfferVer) {
              self._startP2P(true);
            }
          }, 3800);
        }
      } catch (e) {}
    },

    _handleP2POffer: function (sdp, useTurn, offerId) {
      var self = this;
      if (typeof RTCPeerConnection === 'undefined' || !self.connected || !sdp) return;
      var keepIce = (typeof offerId === 'number' && offerId === self._dcOfferVer) || self._dcPendingIce.length > 0;
      self._cleanupP2P(keepIce);
      if (typeof offerId === 'number') self._dcOfferVer = offerId;
      var sess = self._session;
      var curOffer = self._dcOfferVer;
      try {
        var pc = new RTCPeerConnection(useTurn ? VOICE_ICE : P2P_DIRECT_ICE);
        self._dcPc = pc;
        pc.onicecandidate = function (ev) {
          if (ev.candidate && sess === self._session && self.connected && curOffer === self._dcOfferVer) {
            self._publishRaw(self._roomTopic, { type: '__dc_ice', o: curOffer, cand: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate });
          }
        };
        pc.ondatachannel = function (ev) {
          if (sess !== self._session || !self.connected || !ev.channel) return;
          self._bindDataChannel(ev.channel, ev.channel.label === 'cd_fast', sess);
        };
        pc.oniceconnectionstatechange = function () {
          if (!pc || sess !== self._session) return;
          var st = pc.iceConnectionState;
          if (st === 'failed' || st === 'closed') {
            self._dcReady = false;
            self.transport = 'relay';
            self._emitTransport();
          }
        };
        pc.setRemoteDescription({ type: 'offer', sdp: sdp }).then(function () {
          if (sess !== self._session || !self.connected || curOffer !== self._dcOfferVer) return;
          self._flushP2PIce();
          return pc.createAnswer();
        }).then(function (ans) {
          if (!ans || sess !== self._session || !self.connected || curOffer !== self._dcOfferVer) return;
          return pc.setLocalDescription(ans).then(function () {
            if (sess === self._session && self.connected && curOffer === self._dcOfferVer) {
              self._publishRaw(self._roomTopic, { type: '__dc_answer', o: curOffer, sdp: ans.sdp });
            }
          });
        }).catch(function () {});
      } catch (e) {}
    },

    _handleP2PAnswer: function (sdp) {
      var self = this;
      if (!self._dcPc || !sdp) return;
      try {
        self._dcPc.setRemoteDescription({ type: 'answer', sdp: sdp }).then(function () {
          self._flushP2PIce();
        }).catch(function () {});
      } catch (e) {}
    },

    _handleP2PIce: function (cand, offerId) {
      if (!cand) return;
      if (typeof offerId === 'number' && this._dcOfferVer && offerId < this._dcOfferVer) return;
      if (typeof offerId === 'number' && offerId > this._dcOfferVer) {
        this._dcOfferVer = offerId;
        this._dcPendingIce = [];
      }
      if (this._dcPc && this._dcPc.remoteDescription) {
        try { this._dcPc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {}); } catch (e) {}
      } else {
        this._dcPendingIce.push(cand);
      }
    },

    _sendViaBestTransport: function (payload, preferFast) {
      var t = payload && payload.type;
      // Keep voice signaling, leave & DC handshake on MQTT control plane
      var forceMqtt = !t || t === '__sys_leave' || t.indexOf('__sys_rtc_') === 0 || t.indexOf('__sys_voice_') === 0 || t.indexOf('__dc_') === 0;
      if (!forceMqtt) {
        if (preferFast && this._dcFast && this._dcFast.readyState === 'open') {
          if (this._dcFast.bufferedAmount > 8192) return true; // Drop stale frame rather than build latency!
          try {
            var q = (this._txSeq[t] || 0) + 1;
            this._txSeq[t] = q;
            var copy = Object.assign({ _q: q }, payload);
            this._dcFast.send(JSON.stringify(copy));
            return true;
          } catch (e) {}
        }
        if (this._dcRel && this._dcRel.readyState === 'open' && this._dcRel.bufferedAmount < 32768) {
          try {
            this._dcRel.send(JSON.stringify(payload));
            return true;
          } catch (e) {}
        }
      }
      return this._publishRaw(this._roomTopic, payload);
    },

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

    _clearCoalesce: function () {
      for (var k in this._coalTimers) clearTimeout(this._coalTimers[k]);
      this._coalTimers = {};
      this._coalLastAt = {};
      this._coalPending = {};
    },

    _clearJoinTimers: function () {
      this._joinTimers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      this._joinTimers = [];
    },

    _stopHeartbeat: function () {
      if (this._hbTimer) { clearInterval(this._hbTimer); this._hbTimer = null; }
      if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null; }
      this._reconnecting = false;
    },

    _bindLifecycle: function () {
      if (this._lifecycleBound) return;
      this._lifecycleBound = true;
      var self = this;

      function onResume() {
        if (document.hidden) return;
        if (self._hostWaiting || self._guestWaiting || self.connected || self._mmClient) self._acquireWakeLock();
        // Instantly restore Host/Guest room or active match socket when returning from Zalo/Messenger!
        if ((self._hostWaiting || self._guestWaiting || self.connected) && self._roomTopic) {
          if (!self._client || !self._client.isReady()) {
            self._reconnectActiveRoom();
          }
          return;
        }
        // Also restore Matchmaking socket if user briefly switched apps while waiting
        if (typeof self._mmResumeFn === 'function') {
          self._mmResumeFn();
        }
      }

      document.addEventListener('visibilitychange', onResume);
      window.addEventListener('focus', onResume);
      window.addEventListener('online', onResume);
      window.addEventListener('pageshow', function (e) { if (e.persisted) onResume(); });
    },

    _publishRaw: function (topic, payload) {
      if (!this._client || !this._client.isReady() || !topic) return false;
      try {
        return this._client.publish(topic, JSON.stringify({ _s: this._sid, d: payload }));
      } catch (e) {
        return false;
      }
    },

    _connectBroker: function (preferredIdx, allowFallback, onSuccess, onFail) {
      var self = this;
      var sess = self._session;
      var order = [];
      var start = (typeof preferredIdx === 'number' && preferredIdx >= 0 && preferredIdx < RELAY_BROKERS.length) ? preferredIdx : 0;
      order.push(start);
      if (allowFallback) {
        for (var i = 0; i < RELAY_BROKERS.length; i++) {
          if (i !== start) order.push(i);
        }
      }

      var pos = 0;
      function tryOne() {
        if (sess !== self._session) return;
        if (pos >= order.length) {
          if (typeof onFail === 'function') onFail();
          return;
        }
        var bIdx = order[pos++];
        var client = createMqttClient(RELAY_BROKERS[bIdx].url, {
          onOpen: function () {
            if (sess !== self._session) { client.close(); return; }
            onSuccess(client, bIdx);
          },
          onMessage: function (topic, rawStr) {
            if (sess !== self._session) return;
            self._onRoomRawMessage(topic, rawStr);
          },
          onClose: function () {
            if (sess !== self._session) return;
            if (client === self._client && (self._hostWaiting || self._guestWaiting || self.connected) && !self._peerLeftCleanly) {
              self._reconnectActiveRoom();
            }
          },
          onError: function () {
            if (sess !== self._session) return;
            tryOne();
          }
        });
      }
      tryOne();
    },

    _reconnectActiveRoom: function () {
      var self = this;
      if (self._reconnecting || self._peerLeftCleanly || !self._roomTopic) return;
      self._reconnecting = true;
      var sess = self._session;

      if (self._hostWaiting && self._hostCb && typeof self._hostCb.onStatus === 'function') {
        self._hostCb.onStatus('Đang tự nối lại phòng <strong>' + self.code + '</strong>...', 'recovering');
      } else if (self.connected && typeof self._statusHandler === 'function') {
        self._statusHandler('reconnecting', 'Đường truyền chập chờn — đang tự kết nối lại...');
      }

      var tries = 0;
      function attempt() {
        if (sess !== self._session || !self._reconnecting || self._peerLeftCleanly) return;
        if (self._client && self._client.isReady()) {
          self._reconnecting = false;
          return;
        }
        tries++;
        if (self._client) { try { self._client.close(); } catch (e) {} self._client = null; }

        self._connectBroker(self._brokerIdx, false, function (client) {
          if (sess !== self._session) { client.close(); return; }
          self._client = client;
          client.subscribe(self._roomTopic, function (ok) {
            if (sess !== self._session) return;
            if (!ok) {
              client.close();
              self._reconnectTimer = setTimeout(attempt, 1200);
              return;
            }
            self._reconnecting = false;
            self._lastPeerAt = Date.now();
            if (self._hostWaiting && self._hostCb && typeof self._hostCb.onReady === 'function') {
              self._hostCb.onReady(self.code, true);
            } else if (self._guestWaiting) {
              self._publishRaw(self._roomTopic, { type: '__hello', v: 4 });
            } else if (self.connected) {
              self._publishRaw(self._roomTopic, { type: '__ping', t: Date.now() });
              if (typeof self._statusHandler === 'function') {
                self._statusHandler('connected', 'Đã khôi phục kết nối!');
              }
            }
          });
        }, function () {
          if (sess !== self._session || !self._reconnecting) return;
          if (tries >= 6) {
            self._reconnecting = false;
            if (self._hostWaiting && self._hostCb && typeof self._hostCb.onError === 'function') {
              self._hostWaiting = false;
              self._hostCb.onError('Mất kết nối mạng — kiểm tra Wi-Fi/4G rồi bấm Tạo lại.');
            } else if (self.connected) {
              self._stopHeartbeat();
              var was = self.connected;
              self.connected = false;
              if (was && typeof self._closeHandler === 'function') self._closeHandler();
            }
            return;
          }
          self._reconnectTimer = setTimeout(attempt, 1500);
        });
      }
      attempt();
    },

    _startHeartbeat: function () {
      var self = this;
      self._stopHeartbeat();
      self._lastPeerAt = Date.now();
      var sess = self._session;
      self._hbTimer = setInterval(function () {
        if (sess !== self._session || !self.connected) { self._stopHeartbeat(); return; }
        if (document.hidden) return;
        if (!self._client || !self._client.isReady()) {
          self._reconnectActiveRoom();
        }
        if (self._dcFast && self._dcFast.readyState === 'open') {
          try { self._dcFast.send(JSON.stringify({ type: '__ping', t: Date.now() })); } catch (e) {}
        } else if (self._client && self._client.isReady()) {
          self._publishRaw(self._roomTopic, { type: '__ping', t: Date.now() });
        }
        if (Date.now() - self._lastPeerAt > 24000) {
          self._stopHeartbeat();
          self._cleanupP2P();
          var was = self.connected;
          self.connected = false;
          if (was && typeof self._closeHandler === 'function') self._closeHandler();
        }
      }, 2800);
    },

    _onRoomRawMessage: function (topic, rawStr) {
      if (topic !== this._roomTopic) return;
      var env;
      try { env = JSON.parse(rawStr); } catch (e) { return; }
      if (!env || env._s === this._sid || !env.d) return;
      var data = env.d;
      this._lastPeerAt = Date.now();

      // Host waiting for Guest handshake
      if (this._hostWaiting && this.role === 'host') {
        if (data.type === '__hello') {
          this._hostWaiting = false;
          this._peerLeftCleanly = false;
          this.connected = true;
          var cb = this._hostCb;
          this._publishRaw(this._roomTopic, { type: '__welcome', gameId: this.gameId, code: this.code });
          this._startHeartbeat();
          var hostSess = this._session;
          var hostSelf = this;
          this._dcFallbackTimer = setTimeout(function () {
            if (hostSess === hostSelf._session && hostSelf.connected && !hostSelf._dcPc) {
              hostSelf._startP2P(false);
            }
          }, 650);
          if (cb && typeof cb.onConnected === 'function') {
            cb.onConnected({ role: 'host', gameId: this.gameId, code: this.code });
          }
        }
        return;
      }

      // Guest waiting for Host __welcome
      if (!this.connected && this.role === 'guest') {
        if (data.type === '__welcome' && typeof this._guestWelcomeCb === 'function') {
          this._guestWelcomeCb(data);
        }
        return;
      }

      if (!this.connected) return;

      // Late __hello from Guest if first __welcome packet was missed -> resend immediately
      if (this.role === 'host' && data.type === '__hello') {
        this._publishRaw(this._roomTopic, { type: '__welcome', gameId: this.gameId, code: this.code });
        return;
      }

      // Synchronized WebRTC P2P DataChannel handshake (0 race condition!)
      if (this.role === 'host' && data.type === '__dc_ready') {
        if (!this._dcPc) this._startP2P(false);
        return;
      }
      if (this.role === 'host' && data.type === '__dc_reneg') {
        this._startP2P(false);
        return;
      }
      if (data.type === '__dc_offer' && data.sdp) { this._handleP2POffer(data.sdp, !!data.turn, data.o); return; }
      if (data.type === '__dc_answer' && data.sdp) { this._handleP2PAnswer(data.sdp); return; }
      if (data.type === '__dc_ice' && data.cand) { this._handleP2PIce(data.cand, data.o); return; }

      if (data.type === '__ping') {
        this._publishRaw(this._roomTopic, { type: '__pong', t: data.t || 0 });
        return;
      }
      if (data.type === '__pong') {
        if (data.t && this.transport !== 'p2p') {
          var mrtt = Math.max(1, Date.now() - data.t);
          this.pingMs = this.pingMs ? Math.round(this.pingMs * 0.65 + mrtt * 0.35) : mrtt;
          this._emitTransport();
        }
        return;
      }
      if (data.type === '__sys_leave') {
        this._peerLeftCleanly = true;
        this._stopHeartbeat();
        this._cleanupP2P();
        var was = this.connected;
        this.connected = false;
        if (was && typeof this._closeHandler === 'function') this._closeHandler();
        return;
      }

      // Hybrid Voice Signaling & Cloud WSS Audio Relay
      if (data.type === '__sys_rtc_offer' && data.sdp) {
        if (this._voiceCall) { try { this._voiceCall.close(); } catch (e) {} }
        var self = this;
        var incoming = createVoiceAdapter(
          function (sig) { self.send(sig); },
          function () { return !self._client || !self._client.bufferedAmount || self._client.bufferedAmount() < 32768; }
        );
        incoming.setIncomingOffer(data.sdp);
        this._voiceCall = incoming;
        if (typeof this._callHandler === 'function') this._callHandler(incoming);
        return;
      }
      if (data.type === '__sys_rtc_answer' && data.sdp) {
        if (this._voiceCall) this._voiceCall.handleAnswer(data.sdp);
        return;
      }
      if (data.type === '__sys_rtc_ice' && data.cand) {
        if (this._voiceCall) this._voiceCall.handleIce(data.cand);
        return;
      }
      if (data.type === '__sys_voice_relay') {
        if (!this._voiceCall) {
          var self2 = this;
          var relayIn = createVoiceAdapter(
            function (sig) { self2.send(sig); },
            function () { return !self2._client || !self2._client.bufferedAmount || self2._client.bufferedAmount() < 32768; }
          );
          this._voiceCall = relayIn;
          if (typeof this._callHandler === 'function') this._callHandler(relayIn);
        }
        this._voiceCall.activateRelay();
        return;
      }
      if (data.type === '__sys_voice_pcm' && data.b) {
        if (this._voiceCall) this._voiceCall.handlePcm(data.b);
        return;
      }

      if (typeof data.type === 'string' && data.type.indexOf('__sys_') === 0) {
        if (typeof this._sysMsgHandler === 'function') this._sysMsgHandler(data);
        return;
      }
      if (typeof this._msgHandler === 'function') this._msgHandler(data);
    },

    send: function (payload) {
      if (!this.connected || !this._roomTopic) return false;
      var hasFast = !!(this._dcFast && this._dcFast.readyState === 'open');
      var hasRel = !!(this._dcRel && this._dcRel.readyState === 'open');
      if (!hasFast && !hasRel && (!this._client || !this._client.isReady())) return false;

      var t = payload && payload.type;
      var isCritical = payload && (payload.win || payload.dead || payload.force || payload.hit === 2);
      var preferFast = !!(t && FAST_STATE_TYPES[t] && !isCritical);

      if (t && COALESCE_TYPES[t] && !isCritical) {
        // Drop non-critical frames when send buffer backs up so latency never queues!
        if (preferFast && hasFast) {
          if (this._dcFast.bufferedAmount > 8192) return true;
        } else if (!hasRel && this._client && this._client.bufferedAmount && this._client.bufferedAmount() > 16384) {
          return true;
        }
        var minMs = (preferFast && hasFast) ? 14 : (hasRel ? 18 : 30);
        var now = Date.now();
        var last = this._coalLastAt[t] || 0;
        if (now - last >= minMs) {
          if (this._coalTimers[t]) { clearTimeout(this._coalTimers[t]); delete this._coalTimers[t]; }
          delete this._coalPending[t];
          this._coalLastAt[t] = now;
          return this._sendViaBestTransport(payload, preferFast);
        }
        this._coalPending[t] = payload;
        if (!this._coalTimers[t]) {
          var self = this;
          var sess = this._session;
          this._coalTimers[t] = setTimeout(function () {
            delete self._coalTimers[t];
            if (sess !== self._session || !self.connected) return;
            var latest = self._coalPending[t];
            delete self._coalPending[t];
            if (latest) {
              self._coalLastAt[t] = Date.now();
              self._sendViaBestTransport(latest, !!(FAST_STATE_TYPES[t]));
            }
          }, Math.max(4, minMs - (now - last)));
        }
        return true;
      }
      return this._sendViaBestTransport(payload, preferFast);
    },

    prepareVoiceCall: function () {
      if (!this.connected) return null;
      if (this._voiceCall) { try { this._voiceCall.close(); } catch (e) {} }
      var self = this;
      var call = createVoiceAdapter(
        function (sig) { self.send(sig); },
        function () { return !self._client || !self._client.bufferedAmount || self._client.bufferedAmount() < 32768; }
      );
      this._voiceCall = call;
      return call;
    },

    cancelMatchmaking: function () {
      this._mmSession++;
      this._mmResumeFn = null;
      this._mmTimers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      this._mmTimers = [];
      if (this._mmClient) {
        try { this._mmClient.close(); } catch (e) {}
        this._mmClient = null;
      }
      if (!this.connected && !this._hostWaiting) this._releaseWakeLock();
    },

    disconnect: function (silent) {
      this._session++;
      this.cancelMatchmaking();
      this._clearJoinTimers();
      this._clearCoalesce();
      this._stopHeartbeat();
      this._cleanupP2P();
      this._hostWaiting = false;
      this._hostCb = null;
      this._guestWaiting = false;
      this._guestWelcomeCb = null;
      this._peerLeftCleanly = true;

      if (this._voiceCall) { try { this._voiceCall.close(); } catch (e) {} this._voiceCall = null; }

      var wasConnected = this.connected;
      if (wasConnected && this._roomTopic && this._client && this._client.isReady()) {
        this._publishRaw(this._roomTopic, { type: '__sys_leave' });
      }
      this.connected = false;
      this.role = null;
      this.code = null;
      this._roomTopic = null;
      this.pingMs = 0;

      if (this._client) {
        var oldClient = this._client;
        this._client = null;
        // Brief delay only if sending __sys_leave so frame flushes before WS close
        if (wasConnected) setTimeout(function () { try { oldClient.close(); } catch (e) {} }, 60);
        else try { oldClient.close(); } catch (e) {}
      }
      this._releaseWakeLock();
      if (!silent && wasConnected && typeof this._closeHandler === 'function') this._closeHandler();
    },

    createRoom: function (gameId, callbacks, preferredCode) {
      var self = this;
      self._bindLifecycle();
      self.disconnect(true);
      self._sid = genSid();
      self.gameId = gameId || 'firewater';
      self.role = 'host';
      self._hostWaiting = true;
      self._hostCb = callbacks || {};
      self._peerLeftCleanly = false;
      self._acquireWakeLock();

      var initCode = preferredCode ? cleanCode(preferredCode) : '';
      var hasPreferred = initCode.length === 6;
      var prefBroker = hasPreferred ? brokerIdxForCode(initCode) : 0;
      var sess = self._session;

      self._connectBroker(prefBroker, !hasPreferred, function (client, bIdx) {
        if (sess !== self._session) { client.close(); return; }
        var code = hasPreferred ? initCode : genCodeForBroker(bIdx);
        self._client = client;
        self._brokerIdx = bIdx;
        self.code = code;
        self._roomTopic = ROOM_TOPIC_PREFIX + code;

        client.subscribe(self._roomTopic, function (ok) {
          if (sess !== self._session) return;
          if (!ok) {
            self.disconnect(true);
            if (callbacks && callbacks.onError) callbacks.onError('Không đăng ký được phòng. Vui lòng thử lại.');
            return;
          }
          if (callbacks && callbacks.onReady) callbacks.onReady(code, hasPreferred);
        });
      }, function () {
        if (sess !== self._session) return;
        self._hostWaiting = false;
        if (callbacks && callbacks.onError) {
          callbacks.onError('Không kết nối được máy chủ phòng. Kiểm tra Wi-Fi/4G rồi bấm Tạo lại.');
        }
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
      self._sid = genSid();
      self.role = 'guest';
      self.code = code;
      self.gameId = expectedGameId || null;
      self._guestWaiting = true;
      self._brokerIdx = brokerIdxForCode(code);
      self._roomTopic = ROOM_TOPIC_PREFIX + code;
      self._peerLeftCleanly = false;
      self._acquireWakeLock();

      var sess = self._session;
      var cb = callbacks || {};
      var finished = false;
      if (cb.onStatus) cb.onStatus('Đang kết nối tới phòng ' + code + '...');

      self._guestWelcomeCb = function (data) {
        if (finished || sess !== self._session) return;
        finished = true;
        self._guestWaiting = false;
        self._guestWelcomeCb = null;
        self._clearJoinTimers();
        self.connected = true;
        self._peerLeftCleanly = false;
        self.gameId = data.gameId || self.gameId || 'firewater';
        self._startHeartbeat();
        self._announceGuestP2PReady();
        if (cb.onConnected) cb.onConnected({ role: 'guest', gameId: self.gameId, code: code });
      };

      var watchdog = setTimeout(function () {
        if (finished || sess !== self._session) return;
        finished = true;
        self._guestWelcomeCb = null;
        self.disconnect(true);
        if (cb.onError) {
          cb.onError('Không thấy chủ phòng ' + code + ' phản hồi. Kiểm tra lại mã 6 ký tự hoặc nhắc chủ phòng quay lại tab game.');
        }
      }, 36000);
      self._joinTimers.push(watchdog);

      self._connectBroker(self._brokerIdx, false, function (client) {
        if (finished || sess !== self._session) { client.close(); return; }
        self._client = client;
        client.subscribe(self._roomTopic, function (ok) {
          if (finished || sess !== self._session) return;
          if (!ok) {
            finished = true;
            self.disconnect(true);
            if (cb.onError) cb.onError('Không vào được phòng ' + code + '. Vui lòng thử lại.');
            return;
          }
          var tries = 0;
          function sendHello() {
            if (finished || sess !== self._session) { self._clearJoinTimers(); return; }
            tries++;
            self._publishRaw(self._roomTopic, { type: '__hello', v: 4 });
            if (tries === 3 && cb.onStatus) {
              cb.onStatus('Đang chờ chủ phòng ' + code + ' xác nhận (nếu chủ phòng đang ở Zalo sẽ tự vào ngay khi quay lại)...');
            }
          }
          sendHello();
          self._joinTimers.push(setInterval(sendHello, 1000));
        });
      }, function () {
        if (finished || sess !== self._session) return;
        finished = true;
        self.disconnect(true);
        if (cb.onError) {
          cb.onError('Không kết nối được máy chủ đường truyền. Kiểm tra Wi-Fi/4G rồi thử lại.');
        }
      });
    },

    /* =========================================================================
       INSTANT SERVERLESS CROSS-MATCHMAKING OVER WSS (Works Across Any Network!)
       ========================================================================= */
    findMatch: function (wantGameId, callbacks) {
      var self = this;
      self._bindLifecycle();
      var cb = callbacks || {};
      var want = (wantGameId && DuoArena.findGameMeta(wantGameId)) ? wantGameId : 'any';

      self.disconnect(true);
      self._acquireWakeLock();
      self._sid = genSid();
      var mySid = self._sid;
      var myMmSess = ++self._mmSession;
      var myNetSess = self._session;
      var matched = false;
      var pendingProp = null; // { code, gameId, cross, targetSid, timer }
      var seekInterval = null;
      var lastEchoAt = 0;

      function isStale() { return matched || myMmSess !== self._mmSession || myNetSess !== self._session; }
      function trackMmTimer(id) { self._mmTimers.push(id); return id; }

      function pickRandomOnlineGame() {
        var pool = DuoArena.GAMES.filter(function (g) { return g.modes && g.modes.indexOf('online') !== -1; });
        var pick = pool[Math.floor(Math.random() * pool.length)] || DuoArena.GAMES[0];
        return pick.id;
      }

      function finalizeMatch(client, bIdx, role, code, resolvedGameId, crossMatched) {
        if (isStale()) return;
        matched = true;
        if (pendingProp && pendingProp.timer) clearTimeout(pendingProp.timer);
        pendingProp = null;
        if (seekInterval) { clearInterval(seekInterval); seekInterval = null; }
        self._mmResumeFn = null;
        self._mmTimers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
        self._mmTimers = [];
        self._mmClient = null; // Transfer ownership to active room client!
        try { client.unsubscribe(MM_TOPIC); } catch (e) {}

        self._client = client;
        self._brokerIdx = bIdx;
        self.role = role;
        self.code = code;
        self.gameId = resolvedGameId;
        self._roomTopic = ROOM_TOPIC_PREFIX + code;
        self._peerLeftCleanly = false;
        self.connected = true;
        self._startHeartbeat();
        if (role === 'guest') {
          self._announceGuestP2PReady();
        } else {
          var mmSess = self._session;
          self._dcFallbackTimer = setTimeout(function () {
            if (mmSess === self._session && self.connected && !self._dcPc) self._startP2P(false);
          }, 650);
        }

        if (typeof cb.onMatched === 'function') {
          cb.onMatched({
            role: role,
            gameId: resolvedGameId,
            code: code,
            crossMatched: !!crossMatched
          });
        }
      }

      if (typeof cb.onStatus === 'function') cb.onStatus('Đang kết nối máy chủ ghép trận...');

      var bOrder = [0, 1];
      var bPos = 0;

      function connectMmBroker() {
        if (isStale()) return;
        if (bPos >= bOrder.length) {
          if (typeof cb.onError === 'function') {
            cb.onError('Không kết nối được máy chủ ghép trận. Bạn có thể chuyển sang đấu với AI ngay!');
          }
          return;
        }
        var bIdx = bOrder[bPos++];
        var client = createMqttClient(RELAY_BROKERS[bIdx].url, {
          onOpen: function () {
            if (isStale()) { client.close(); return; }
            self._mmClient = client;
            client.subscribe(MM_TOPIC, function (ok) {
              if (isStale()) return;
              if (!ok) { client.close(); connectMmBroker(); return; }
              if (typeof cb.onStatus === 'function') {
                cb.onStatus(want === 'any'
                  ? 'Đang tìm đối thủ (tự ghép chéo với mọi trò chơi)...'
                  : 'Đang tìm đối thủ trực tuyến...');
              }
              function sendSeek() {
                if (isStale() || !client.isReady()) return;
                client.publish(MM_TOPIC, JSON.stringify({ _s: mySid, op: 'seek', want: want }));
              }
              sendSeek();
              if (seekInterval) clearInterval(seekInterval);
              seekInterval = trackMmTimer(setInterval(sendSeek, 1600));
            });
          },
          onMessage: function (topic, rawStr) {
            if (matched && client === self._client) {
              self._onRoomRawMessage(topic, rawStr);
              return;
            }
            if (isStale()) return;
            var msg;
            try { msg = JSON.parse(rawStr); } catch (e) { return; }
            if (!msg || msg._s === mySid) return;

            // Room-level handshake messages while finalizing match
            if (pendingProp && topic === ROOM_TOPIC_PREFIX + pendingProp.code && msg.d) {
              if (pendingProp.role === 'host' && msg.d.type === '__hello') {
                var hp = pendingProp;
                client.publish(topic, JSON.stringify({ _s: mySid, d: { type: '__welcome', gameId: hp.gameId, code: hp.code } }));
                finalizeMatch(client, bIdx, 'host', hp.code, hp.gameId, hp.cross);
                return;
              }
              if (pendingProp.role === 'guest' && msg.d.type === '__welcome') {
                var gp = pendingProp;
                var validMeta = DuoArena.findGameMeta(msg.d.gameId);
                finalizeMatch(client, bIdx, 'guest', gp.code, validMeta ? validMeta.id : gp.gameId, gp.cross);
                return;
              }
            }

            if (topic !== MM_TOPIC) return;

            // 1. Incoming seek from another waiting player
            if (msg.op === 'seek' && msg._s) {
              var otherWant = msg.want || 'any';
              if (want !== 'any' && otherWant !== 'any' && want !== otherWant) return;

              var resolvedGame, isCross;
              if (want !== 'any') {
                resolvedGame = want;
                isCross = otherWant === 'any';
              } else if (otherWant !== 'any' && DuoArena.findGameMeta(otherWant)) {
                resolvedGame = otherWant;
                isCross = true;
              } else {
                resolvedGame = pickRandomOnlineGame();
                isCross = false;
              }

              // Deterministic tie-breaker: higher SID proposes & hosts; lower SID echoes seek immediately
              if (mySid > msg._s) {
                if (pendingProp) return;
                var mCode = genCodeForBroker(bIdx);
                var rTopic = ROOM_TOPIC_PREFIX + mCode;
                pendingProp = { role: 'host', code: mCode, gameId: resolvedGame, cross: isCross, targetSid: msg._s, timer: null };
                pendingProp.timer = trackMmTimer(setTimeout(function () {
                  if (!isStale() && pendingProp && pendingProp.code === mCode) {
                    try { client.unsubscribe(rTopic); } catch (e) {}
                    pendingProp = null;
                  }
                }, 4000));

                client.subscribe(rTopic, function (ok) {
                  if (isStale() || !ok || !pendingProp || pendingProp.code !== mCode) return;
                  var propStr = JSON.stringify({ _s: mySid, op: 'propose', to: msg._s, code: mCode, gameId: resolvedGame, cross: isCross });
                  client.publish(MM_TOPIC, propStr);
                  trackMmTimer(setTimeout(function () {
                    if (!isStale() && pendingProp && pendingProp.code === mCode) client.publish(MM_TOPIC, propStr);
                  }, 650));
                });
              } else {
                var now = Date.now();
                if (now - lastEchoAt > 450) {
                  lastEchoAt = now;
                  client.publish(MM_TOPIC, JSON.stringify({ _s: mySid, op: 'seek', want: want }));
                }
              }
              return;
            }

            // 2. Incoming proposal directed at us -> accept & join room immediately!
            if (msg.op === 'propose' && msg.to === mySid && msg.code && !pendingProp) {
              var pCode = cleanCode(msg.code);
              var pMeta = DuoArena.findGameMeta(msg.gameId);
              if (pCode.length !== 6 || !pMeta) return;
              if (want !== 'any' && pMeta.id !== want) return;

              var gTopic = ROOM_TOPIC_PREFIX + pCode;
              pendingProp = { role: 'guest', code: pCode, gameId: pMeta.id, cross: !!msg.cross, targetSid: msg._s, timer: null };
              pendingProp.timer = trackMmTimer(setTimeout(function () {
                if (!isStale() && pendingProp && pendingProp.code === pCode) {
                  try { client.unsubscribe(gTopic); } catch (e) {}
                  pendingProp = null;
                }
              }, 4500));

              client.subscribe(gTopic, function (ok) {
                if (isStale() || !ok || !pendingProp || pendingProp.code !== pCode) return;
                client.publish(MM_TOPIC, JSON.stringify({ _s: mySid, op: 'accept', to: msg._s, code: pCode }));
                var helloStr = JSON.stringify({ _s: mySid, d: { type: '__hello', v: 4 } });
                client.publish(gTopic, helloStr);
                trackMmTimer(setTimeout(function () {
                  if (!isStale() && pendingProp && pendingProp.code === pCode) client.publish(gTopic, helloStr);
                }, 450));
              });
              return;
            }

            // 3. Guest accepted our proposal -> send __welcome & start immediately!
            if (msg.op === 'accept' && msg.to === mySid && pendingProp && pendingProp.role === 'host' && msg.code === pendingProp.code) {
              var hp2 = pendingProp;
              var hTopic = ROOM_TOPIC_PREFIX + hp2.code;
              client.publish(hTopic, JSON.stringify({ _s: mySid, d: { type: '__welcome', gameId: hp2.gameId, code: hp2.code } }));
              finalizeMatch(client, bIdx, 'host', hp2.code, hp2.gameId, hp2.cross);
            }
          },
          onClose: function () {
            if (matched && client === self._client && self.connected && !self._peerLeftCleanly) {
              self._reconnectActiveRoom();
              return;
            }
            if (!isStale()) {
              trackMmTimer(setTimeout(function () { bPos = 0; connectMmBroker(); }, 1200));
            }
          },
          onError: function () {
            if (!isStale()) connectMmBroker();
          }
        });
      }

      self._mmResumeFn = function () {
        if (isStale()) return;
        if (!self._mmClient || !self._mmClient.isReady()) {
          bPos = 0;
          connectMmBroker();
        }
      };

      connectMmBroker();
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
     UNIFIED TURN INTRO & FAIR ALTERNATION (All Turn Games — Zero In-Game Reroll Clutter)
     - Match 1: Suspenseful 50/50 Randomizer modal
     - Rematch: Fair alternation (1 <-> 2) so neither side gets stuck going 2nd
     ========================================================================= */
  DuoArena.createTurnIntro = function (opts) {
    var mode = opts.mode || 'ai';
    var isHost = !!opts.isHost;
    var prefix = opts.prefix;
    var p1Label = opts.p1Label;
    var p2Label = opts.p2Label;
    var initialFirstTurn = Math.random() < 0.5 ? 1 : 2;
    var currentStarter = initialFirstTurn;
    var hasRolled = false;
    var hostTimers = [];
    var guestTimers = [];

    function clearList(arr) {
      arr.forEach(clearTimeout);
      arr.length = 0;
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
          currentStarter = (w === 1 || w === 2) ? w : 1;
          if (typeof opts.onDone === 'function') opts.onDone(currentStarter, msg || null, false);
        }
      });
    }

    return {
      start: function () {
        if (mode !== 'online') {
          triggerRoll(initialFirstTurn, null);
        } else if (isHost) {
          var p = buildPayload(prefix + '_init_turn', initialFirstTurn);
          DuoArena.Net.send(p);
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(p); }, 260));
          hostTimers.push(setTimeout(function () { DuoArena.Net.send(p); }, 680));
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
      setStarter: function (w, notify) {
        currentStarter = (w === 1 || w === 2) ? w : 1;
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
     SMOOTH ONLINE NETCODE HELPERS (v26.0.0 Client-Owned + Dead-Reckoning + Delta)
     ========================================================================= */
  DuoArena.smooth = function (cur, target, dt, rate) {
    var k = 1 - Math.exp(-(rate || 20) * Math.min(0.05, dt || 0.016));
    return cur + (target - cur) * k;
  };
  DuoArena.smoothVel = function (cur, target, vel, dt, rate, snapDist) {
    var d = Math.min(0.05, dt || 0.016);
    var pred = cur + (vel || 0) * d;
    var err = target - pred;
    if (snapDist && Math.abs(err) > snapDist) return target;
    var k = 1 - Math.exp(-(rate || 20) * d);
    return pred + err * k;
  };
  DuoArena.smoothAngle = function (cur, target, dt, rate) {
    var diff = target - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    var k = 1 - Math.exp(-(rate || 20) * Math.min(0.05, dt || 0.016));
    return cur + diff * k;
  };
  DuoArena.reconcile = function (ent, tx, ty, dt, isMoving, snapDist) {
    if (!ent || typeof tx !== 'number' || typeof ty !== 'number') return;
    var err = Math.hypot(tx - ent.x, ty - ent.y);
    var snap = snapDist || 180;
    if (err > snap) {
      ent.x = tx; ent.y = ty;
    } else if (isMoving) {
      if (err > 64) {
        var extra = Math.min(1, (err - 64) / 90);
        ent.x = DuoArena.smooth(ent.x, tx, dt, 1.8 + extra * 5.0);
        ent.y = DuoArena.smooth(ent.y, ty, dt, 1.8 + extra * 5.0);
      }
    } else if (err > 3.5) {
      ent.x = DuoArena.smooth(ent.x, tx, dt, 7.5);
      ent.y = DuoArena.smooth(ent.y, ty, dt, 7.5);
    }
  };
  DuoArena.applyClientPos = function (ent, tx, ty, dt, snapDist) {
    if (!ent || typeof tx !== 'number' || typeof ty !== 'number') return;
    var err = Math.hypot(tx - ent.x, ty - ent.y);
    if (err > (snapDist || 170)) {
      ent.x = tx; ent.y = ty;
    } else if (err > 0.5) {
      ent.x = DuoArena.smooth(ent.x, tx, dt, 28);
      ent.y = DuoArena.smooth(ent.y, ty, dt, 28);
    }
  };
  DuoArena.createInputSender = function (type, keepaliveMs) {
    var lastSig = '', lastSent = 0, ka = keepaliveMs || 180;
    return function (payload, force) {
      var now = performance.now();
      var sig = JSON.stringify(payload);
      if (force || sig !== lastSig || (now - lastSent) >= ka) {
        lastSig = sig;
        lastSent = now;
        payload.type = type;
        DuoArena.Net.send(payload);
      }
    };
  };
  DuoArena.createPoseSender = function (type) {
    var lastKeySig = '', lastX = -9999, lastY = -9999, lastSent = 0;
    return function (payload, keySig, x, y, force) {
      var now = performance.now();
      var minMs = DuoArena.Net.isP2P() ? 22 : 34;
      var moved = Math.abs(x - lastX) >= 2 || Math.abs(y - lastY) >= 2;
      var keyChanged = keySig !== lastKeySig;
      if (force || keyChanged || (moved && (now - lastSent) >= minMs) || (now - lastSent) >= 220) {
        lastKeySig = keySig;
        lastX = x; lastY = y;
        lastSent = now;
        payload.type = type;
        DuoArena.Net.send(payload);
      }
    };
  };
  DuoArena.createDeltaTracker = function (heartbeatTicks) {
    var last = {}, ticks = 0, hb = heartbeatTicks || 35;
    return {
      changed: function (key, value) {
        var sig = typeof value === 'string' ? value : JSON.stringify(value);
        if (last[key] !== sig) {
          last[key] = sig;
          return true;
        }
        return false;
      },
      tick: function () {
        ticks++;
        return (ticks % hb) === 0;
      },
      reset: function () { last = {}; ticks = 0; }
    };
  };

  /* =========================================================================
     ON-DEMAND GAME MODULE LOADER + HOVER PREFETCH (5.5x Lighter Initial Boot)
     ========================================================================= */
  DuoArena.GAME_MODULES = {
    neonkart: 'js/race3d.js',
    goldminer: 'js/supergames.js',
    bomberman: 'js/supergames.js',
    granny: 'js/supergames.js',
    bubbleshooter: 'js/supergames.js',
    overcooked: 'js/kitchenparty.js',
    feedcups: 'js/kitchenparty.js',
    xiangqi: 'js/kitchenparty.js',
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
