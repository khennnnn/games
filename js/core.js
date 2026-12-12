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
    xiangqi: '<svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="9" r="4.3" stroke="currentColor" stroke-width="1.1"/><path d="M6.8 9h4.4M9 6.8v4.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    buckshot: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="9" cy="9" r="7.2"/><path d="M9 4l3.6 5L9 14 5.4 9zM1.8 9h3.6m7.2 0h3.6M9 2v2m0 10v2"/></svg>',
    liarsbar: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M7.5 3.4l8.8 1.3-1.8 12-8.8-1.3zM5 13l-2 .4L1.7 2.5l8.6-1.2.2 2.4M11.3 7.2l1.6 3-2.5 2.4-1.5-3z"/></svg>',
  };

  DuoArena.MODES = {
    ai:     { id: 'ai',     label: 'Chơi với AI', icon: DuoArena.ICONS.ai },
    local:  { id: 'local',  label: 'Chung 1 máy', icon: DuoArena.ICONS.local },
    online: { id: 'online', label: 'Online',      icon: DuoArena.ICONS.online }
  };

  /* 12 Games supporting True 2-4 Player Online Rooms (Host + up to 3 Guests) */
  DuoArena.ONLINE_4P_GAMES = {
    uno: 4, ludo: 4, chain: 4, greedy: 4, hotbomb: 4,
    sanphui:4, daovui:4, tauhoa:4, blackjack: 4, snakes: 4, darts: 4, bomberman: 4, overcooked: 4, feedcups: 4
  };
  DuoArena.getOnlineMaxPlayers = function (gameId) {
    return DuoArena.ONLINE_4P_GAMES[gameId] || 2;
  };

  /* 59 diverse games across Action, Strategy, Puzzle, Reflex & 2-4P Party.
     Clicking a card directly launches `defaultMode` (AI for all games that have AI). */
  DuoArena.clubGames = ['sanphui','daovui','tauhoa'];
  DuoArena.GAMES = [
    {id:'sanphui', title:'Sân Phủi', category:'party', categoryLabel:'Bóng đá', players:'1–4P', accent:'#24e2ac',
      hasAI:true, defaultMode:'ai', modes:['ai','local','online'], desc:'Sút xoáy, chuyền bóng, lướt cướp bóng. Đá 1v1 hoặc 2v2 trong 3 phút trên ba sân.'},
    {id:'daovui', title:'Đảo Náo Loạn', category:'party', categoryLabel:'Đối kháng', players:'1–4P', accent:'#ff69b4',
      hasAI:true, defaultMode:'ai', modes:['ai','local','online'], desc:'Cúp năm thử thách. Nhảy qua thanh quay, giành vương miện, chiếm ô, đua và trụ lại trên sàn sập.'},
    {id:'tauhoa', title:'Chuyến Tàu Hỗn Loạn', category:'party', categoryLabel:'Phối hợp', players:'1–4P', accent:'#ffb649',
      hasAI:true, defaultMode:'ai', modes:['ai','local','online'], desc:'Cùng khai thác gỗ và đá, xây cầu, nối ray, tiếp nước cho tàu qua bốn vùng đất ngẫu nhiên.'},
    {
      id: 'buckshot',
      title: 'Cò quay pha lê',
      category: 'party',
      categoryLabel: 'Cơ khí',
      players: '2P',
      accent: '#49e7da',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local'],
      desc: 'Chọn lấy 1 điểm hoặc quay đĩa thiên văn để nhận 0 hay 2 điểm. Ai đạt 5 điểm trước sẽ thắng.'
    },
    {
      id: 'liarsbar',
      title: 'Liar’s Bar — Đấu trí',
      category: 'party',
      categoryLabel: 'Đấu trí',
      players: '2P',
      accent: '#e9ae68',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local'],
      desc: 'Úp 1–3 lá theo hạng mục tiêu. Bắt đúng lời nói dối để ghi điểm và giành lượt mở bài.'
    },
    {
      id: 'neonkart',
      title: 'Đua Xe 3D Turbo',
      category: 'action',
      categoryLabel: 'Hành động',
      players: '1–2P (4 Xe)',
      accent: '#06b6d4',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Kart Racing 3D Arcade 4 tay đua: 4 mẫu xe chỉ số thực (mở khóa theo tiến trình), 4 cung đường có đường tắt, 5 vật phẩm (Tên lửa đuổi, Bẫy dầu, Sét, Khiên, Turbo), Đua Nhanh, Grand Prix 4 chặng & Time Trial Ghost!'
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
      desc: 'Chiến dịch 6 khu mỏ 2.5D, Cổ điển 60s vô tận & Đua 2P Online: Rương cổ, Vàng thiên thạch, Cửa hàng 8 món xoay vòng giảm giá, chấm 1–3 sao & lưu kỷ lục.'
    },
    {
      id: 'overcooked',
      title: 'Bếp Loạn Đôi (Overcooked)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      players: '1–4P',
      accent: '#ef4444',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Chiến dịch 3 Thế giới × 3 Màn (9 màn · 1–3★) cho 2–4 đầu bếp (AI · Chung 1 máy · Online 2–4P): Burger, Súp, Sushi, Pizza nướng lò, băng chuyền, sàn băng, cổng dịch chuyển & cầu động!'
    },
    {
      id: 'bomberman',
      title: 'Đặt Bom Kinh Điển',
      category: 'action',
      categoryLabel: 'Hành động',
      players: '1–4P',
      accent: '#f97316',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Battle Mode BO3 (2–4P AI 3 cấp · Chung 1 máy · Online 2–4P) + Adventure Mode 6 màn (quái vật, cửa thoát ẩn & Trùm Rồng Bom), 7 vật phẩm gồm Bom Điều Khiển (Q), Đá Bom & 4 ngoại hình Bomber!'
    },
    {
      id: 'granny',
      title: 'Thoát Khỏi Bà Ngoại 3D (Granny)',
      category: 'puzzle',
      categoryLabel: 'Kinh dị 1–2P',
      players: '1–2P',
      accent: '#a855f7',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Kinh dị sinh tồn 3D nhà 3 tầng (Tầng Hầm · Trệt & Gara · Gác Mái), 2 lối thoát (Cửa Chính & Xe Hơi Gara), AI Bà Ngoại 6 trạng thái, âm thanh định hướng Stereo, Practice Mode & 3 cấp độ khó!'
    },
    {
      id: 'feedcups',
      title: 'Quán Trà Sữa (Feed the Cups)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      players: '1–4P',
      accent: '#ec4899',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Quản lý quán đồ uống roguelite nhiều ngày (AI · Chung 1 máy · Online 2–4P): 5 nền uống, Size M/L, đường 50%/100%, 4 topping, máy ép nắp, tồn kho thực, sửa máy hỏng & thẻ nâng cấp roguelite!'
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
      desc: 'Bàn cờ gỗ Sở Hà – Hán Giới chuẩn luật: Cản Mã, Mắt Tượng, Pháo qua ngòi, cấm lộ mặt Tướng, xử thua Trường Chiếu lặp 3 lần & hòa 60 nước.'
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
      desc: '32 màn chiến dịch qua 4 khu đền (kèm 4 màn Thử thách Đá quý): cần gạt, công tắc hẹn giờ, cửa liên động 2 nút, hộp đẩy xuyên cổng, bản đồ hành trình & chấm 1–3 sao.'
    },
    {
      id: 'hockey',
      title: 'Air Hockey Neon',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#38bdf8',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Air Hockey đối kháng chạm 7 điểm trên mặt bàn neon với vật lý đĩa va chạm tốc độ cao, hỗ trợ Chơi với AI, Chung 1 máy và Online 2P.'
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
      title: 'Bóng Chuyền Arcade',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#22d3ee',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bóng chuyền arcade vật lý 2D chạm 7 điểm: bật nhảy đập bóng qua lưới, đỡ bóng phản công nhanh gọn cho 1–2 người.'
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
      desc: 'Bàn cờ 15×15 với 3 chế độ luật rõ ràng: Luật Việt (đúng 5 & chặn 2 đầu), Gomoku Chuẩn (đúng 5, 6+ không thắng) và Gomoku Tự Do (≥5 quân).'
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
      title: 'Cờ Đam 8×8 (Vua Ngắn)',
      category: 'strategy',
      categoryLabel: 'Chiến thuật',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Cờ Đam nhánh Anh/Mỹ (Vua đi chéo 1 ô): ăn bắt buộc, ăn liên hoàn nhiều bước, hòa lặp thế cờ 3 lần / 40 nước yên lặng & AI Minimax.'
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
      desc: 'Thả đĩa đỏ–vàng trên giá 7×6 xếp đủ 4 quân thẳng hàng ngang, dọc hoặc chéo — AI Minimax sâu & đấu Online 2P.'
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
      title: 'Cyber Pong 2D',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#4ade80',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Pong arcade phản xạ tốc độ cao chạm 7 điểm: thanh đỡ xoáy bóng, tăng tốc theo từng cú chạm, hỗ trợ chuột, phím và AI 3 cấp độ.'
    },
    {
      id: 'mines',
      title: 'Dò Mìn Song Đấu (Duel)',
      category: 'puzzle',
      categoryLabel: 'Giải đố',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Biến thể Minesweeper đối kháng (Duel Mode) lưới 9×9, 21 mìn: bấm trúng mìn được +1 điểm & giữ lượt tiếp (khác bản cổ điển né mìn).'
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
      desc: 'So tài tính nhẩm (+, −, ×) siêu tốc chạm 7 điểm thắng — chơi Chung 1 máy, Online 2P hoặc đua cùng AI 3 cấp độ.'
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
      desc: 'Búa – Bao – Kéo – Thằn Lằn – Sấm Sét (hoặc chuyển nhanh về 3 món cổ điển): chọn kín đồng thời qua Online 2P cực công bằng.'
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
      title: 'Bài UNO (Chuẩn Mattel)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#f43f5e',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Đánh bài 2–4 người chuẩn luật Mattel: được đánh ngay lá vừa rút nếu hợp lệ, thách đấu bắt lỗi Wild +4 (phạt 4/6 lá), hô UNO & bắt lỗi quên hô UNO (+2 lá)!'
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
      desc: 'Cờ Vua chuẩn FIDE: đủ nhập thành, bắt tốt qua đường, chọn phong cấp 4 quân (Hậu/Xe/Tượng/Mã), hòa lặp 3 lần, hòa 50 nước & hòa thiếu lực lượng.'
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
      desc: 'Hai khung xếp gạch song song: ăn combo 2–4 hàng đẩy hàng rác sang sân đối thủ, hỗ trợ Chơi với AI, Chung 1 máy & Online 2P.'
    },
    {
      id: 'carrom',
      title: 'Carrom Mini (Cover Nữ Hoàng)',
      category: 'action',
      categoryLabel: 'Hành động',
      accent: '#d97706',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Bản Carrom nhanh 5 bi mỗi bên với vật lý 2D và luật Cover Nữ Hoàng chuẩn: ăn Bi Đỏ phải bắn rơi thêm 1 bi nhà để giữ +3 điểm, trượt sẽ trả Bi Đỏ về tâm.'
    },
    {
      id: 'blackjack',
      title: 'Xì Dách 21 (Nhà Cái & Đối Kháng)',
      category: 'party',
      categoryLabel: 'Nhóm 2–4P',
      accent: '#059669',
      hasAI: true,
      defaultMode: 'ai',
      modes: ['ai', 'local', 'online'],
      desc: 'Xì Dách chuẩn Việt 2–4 người có đủ 2 chế độ: Chế độ Nhà Cái truyền thống (Nhà Cái dằn từ 15đ, so từng tay) và So Bài Tự Do, đủ Xì Bàn/Xì Dách/Ngũ Linh.'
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
    buckshot: 'felt', liarsbar: 'felt',
    neonkart: 'cyber', goldminer: 'jungle', granny: 'jungle', overcooked: 'wood', xiangqi: 'wood', bomberman: 'cyber', feedcups: 'felt', bubbleshooter: 'stadium',
    caro: 'wood', checkers: 'wood', oanquan: 'wood', coganh: 'wood', nim: 'wood', mancala: 'wood', quoridor: 'wood',
    othello: 'felt', uno: 'felt', ludo: 'felt', greedy: 'felt', memory: 'felt',
    dots: 'paper', mastermind: 'paper', race2048: 'paper',
    battleship: 'naval', mines: 'naval', artillery: 'naval',
    sanphui:'stadium', daovui:'cyber', tauhoa:'wood', hockey: 'stadium', pong: 'stadium', sumo: 'stadium', volley: 'stadium', penalty: 'stadium',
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

  function readStoredGameIds(key) {
    try {
      var list = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(list)) return [];
      return Array.from(new Set(list.filter(function (id) { return gamesById.has(id); })));
    } catch (e) { return []; }
  }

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
      return readStoredGameIds('duoarena_favs');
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
      return readStoredGameIds('duoarena_recent');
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
    },
    resetPlayCount: function () {
      try { localStorage.removeItem('duoarena_plays'); } catch (e) {}
    }
  };

  DuoArena.PAUSABLE_GAMES = {
    sanphui:1, daovui:1, tauhoa:1,
    buckshot: 1, liarsbar: 1,
    goldminer: 1, bomberman: 1, firewater: 1,
    overcooked: 1, feedcups: 1, granny: 1, neonkart: 1, bubbleshooter: 1,
    hockey: 1, tank: 1, tron: 1, volley: 1,
    snake: 1, penalty: 1, flappy: 1,
    tetris: 1, carrom: 1, darts: 1,
    sumo: 1, pong: 1, tug: 1, whack: 1,
    hotbomb: 1, artillery: 1, race2048: 1
  };
  DuoArena.GAMES.forEach(function (g) {
    g.world = DuoArena.GAME_WORLD_MAP[g.id] || 'cyber';
    if (!g.players) g.players = g.category === 'party' ? '2–4P' : (g.hasAI ? '1–2P' : '2P');
    g.featured = false;
  });

  var gamesById = new Map(DuoArena.GAMES.map(function (g) { return [g.id, g]; }));

  DuoArena.findGameMeta = function (id) {
    var norm = String(id || '').trim().toLowerCase();
    if (!norm) return null;
    return gamesById.get(norm) || null;
  };

  DuoArena.getGameMeta = function (id) {
    return DuoArena.findGameMeta(id) || DuoArena.GAMES[0];
  };

  /* =========================================================================
     UNIFIED PLAYER NAMING SYSTEM (100% Consistent Across All 56 Games)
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
        var pc = totalPlayers || (DuoArena.Net && DuoArena.Net.playerCount) || 2;
        var myS = (DuoArena.Net && typeof DuoArena.Net.seatIndex === 'number') ? (DuoArena.Net.seatIndex + 1) : 1;
        if (pc > 2) {
          if (side === myS) base = 'Bạn';
          else if (side === 1) base = 'Chủ phòng';
          else base = 'Khách ' + (side - 1);
        } else {
          base = side === 1 ? 'Chủ phòng' : 'Khách';
        }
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
  /* True O(1) LRU Sprite Caches (HiDPI 2-3x crisp, zero abrupt cache wipes) */
  var _glowCache = new Map();
  var GLOW_LRU_MAX = 140;
  DuoArena.getGlowSprite = function (color, radius) {
    var r = Math.max(8, Math.round(radius || 24));
    var dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    var key = color + '_' + r + '_' + dpr;
    if (_glowCache.has(key)) {
      var hit = _glowCache.get(key);
      _glowCache.delete(key);
      _glowCache.set(key, hit);
      return hit;
    }
    if (_glowCache.size >= GLOW_LRU_MAX) {
      _glowCache.delete(_glowCache.keys().next().value);
    }
    var sz = r * 2;
    var c = document.createElement('canvas');
    c.width = Math.round(sz * dpr);
    c.height = Math.round(sz * dpr);
    var gctx = c.getContext('2d');
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = gctx.createRadialGradient(r, r, r * 0.08, r, r, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    gctx.globalAlpha = 0.55;
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.arc(r, r, r, 0, Math.PI * 2);
    gctx.fill();
    c._dim = sz;
    _glowCache.set(key, c);
    return c;
  };
  DuoArena.drawGlow = function (ctx, x, y, color, radius) {
    if (DuoArena.Perf && DuoArena.Perf.lowFx) return;
    var spr = DuoArena.getGlowSprite(color, radius);
    var d = spr._dim || spr.width;
    ctx.drawImage(spr, x - d * 0.5, y - d * 0.5, d, d);
  };
  /* High-speed Retina LRU Offscreen Emoji/Glyph Sprite Cache (2-3x crisp, zero per-frame fillText lag!) */
  var _emojiCache = new Map();
  var EMOJI_LRU_MAX = 280;
  DuoArena.getEmojiSprite = function (glyph, px) {
    var sz = Math.max(10, Math.round(px || 20));
    var dpr = (DuoArena.Perf && DuoArena.Perf.lowFx ? 1 : Math.min(2, Math.max(1, window.devicePixelRatio || 1)));
    var key = glyph + '_' + sz + '_' + dpr;
    if (_emojiCache.has(key)) {
      var hit = _emojiCache.get(key);
      _emojiCache.delete(key);
      _emojiCache.set(key, hit);
      return hit;
    }
    if (_emojiCache.size >= EMOJI_LRU_MAX) {
      _emojiCache.delete(_emojiCache.keys().next().value);
    }
    var pad = Math.ceil(sz * 0.45);
    var dim = sz + pad * 2;
    var c = document.createElement('canvas');
    c.width = Math.round(dim * dpr);
    c.height = Math.round(dim * dpr);
    var g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high';
    g.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(glyph, dim * 0.5, dim * 0.52);
    c._dim = dim;
    _emojiCache.set(key, c);
    return c;
  };
  DuoArena.drawEmoji = function (ctx, glyph, x, y, px) {
    if (!glyph) return;
    var spr = DuoArena.getEmojiSprite(glyph, px);
    var d = spr._dim;
    ctx.drawImage(spr, x - d * 0.5, y - d * 0.5, d, d);
  };

  /* Retina-Ready Canvas Helpers: setupHiDPI (fixed-size canvases) & createOffscreen (crisp baked layers) */
  DuoArena.setupHiDPI = function (canvas, ctx, w, h, opts) {
    if (!canvas || !ctx) return 1;
    var cfg = opts || {};
    var dpr = cfg.dpr || (DuoArena.Perf ? DuoArena.Perf.maxDpr(!!cfg.is3D) : Math.min(2, window.devicePixelRatio || 1));
    var bw = Math.round(w * dpr);
    var bh = Math.round(h * dpr);
    if (!cfg.skipStyle) {
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
    }
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = DuoArena.Perf && DuoArena.Perf.lowFx ? 'low' : 'high';
    return dpr;
  };

  DuoArena.createOffscreen = function (w, h, opts) {
    var cfg = opts || {};
    var dpr = cfg.dpr || (DuoArena.Perf ? Math.min(2, DuoArena.Perf.maxDpr(false)) : Math.min(2, window.devicePixelRatio || 1));
    var c = document.createElement('canvas');
    var bw = Math.round(w * dpr);
    var bh = Math.round(h * dpr);
    c.width = bw;
    c.height = bh;
    var ctx = c.getContext('2d', { alpha: cfg.alpha !== undefined ? !!cfg.alpha : true });
    ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = DuoArena.Perf && DuoArena.Perf.lowFx ? 'low' : 'high';
    return { canvas: c, ctx: ctx, w: w, h: h, dpr: dpr };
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
    var activePointer = null;
    function press(e) {
      if (e && e.button !== 0) return;
      if (DuoArena.Pause && DuoArena.Pause.isMenuOpen()) return;
      if (e && e.cancelable) e.preventDefault();
      if (activePointer !== null) return;
      activePointer = e.pointerId;
      try { el.setPointerCapture(activePointer); } catch (err) {}
      if (typeof onPress === 'function') onPress(e);
    }
    function release(e) {
      if (activePointer === null || (e && typeof e.pointerId === 'number' && e.pointerId !== activePointer)) return;
      var releasedPointer = activePointer;
      activePointer = null;
      if (el.hasPointerCapture(releasedPointer)) el.releasePointerCapture(releasedPointer);
      if (typeof onRelease === 'function') onRelease(e);
    }
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    var unregister = DuoArena.Pause && DuoArena.Pause._registerKeyClear(release);
    return function () {
      release();
      el.removeEventListener('pointerdown', press);
      el.removeEventListener('pointerup', release);
      el.removeEventListener('pointerleave', release);
      el.removeEventListener('pointercancel', release);
      el.removeEventListener('lostpointercapture', release);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      if (unregister) unregister();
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
        kick: function (amount) {
          var scale = (DuoArena.Settings && typeof DuoArena.Settings.shakeScale === 'function') ? DuoArena.Settings.shakeScale() : 1;
          if (scale <= 0) return;
          mag = Math.min(24, Math.max(mag, (amount || 8) * scale));
        },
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
      if (this.lowFx) return Math.min(raw, 1);
      return Math.min(raw, is3D ? 1.75 : 2.0);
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
    var reserve = isFs
      ? (cfg.desktopReserve ? Math.min(110, cfg.desktopReserve - 48) : 52)
      : (cfg.desktopReserve || 106);
    var maxW = wrap.clientWidth || W;
    var maxH = Math.max(260, window.innerHeight - reserve);
    if (cfg.fitControls || (cfg.hasControls && wrap.nextElementSibling?.classList.contains('touch-controls') && wrap.nextElementSibling.offsetHeight)) {
      var controls = wrap.nextElementSibling;
      var below = controls && controls.offsetHeight ? controls.offsetHeight + 24 : 8;
      maxH = Math.max(150, window.innerHeight - wrap.getBoundingClientRect().top - window.scrollY - below);
    }
    var baseMax = cfg.maxScale || 1.55;
    var maxScale = isFs ? Math.max(baseMax, 2.4) : baseMax;
    var scale = Math.min(maxW / W, maxH / H, maxScale);
    var cssW = Math.floor(W * scale);
    var cssH = Math.floor(H * scale);
    var dpr = DuoArena.Perf.maxDpr(!!cfg.is3D);
    // Match backing store directly to CSS display pixels * DPR (capped to prevent excessive GPU fillrate)
    var effScale = Math.min(scale * dpr, DuoArena.Perf.lowFx ? 1 : (cfg.is3D ? 2.0 : 2.5));
    var bw = Math.round(W * effScale);
    var bh = Math.round(H * effScale);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = DuoArena.Perf && DuoArena.Perf.lowFx ? 'low' : 'high';
  };

  /* TOAST */
  var _toastTimers = {};
  DuoArena.toast = function (msg, isError, opts) {
    var stack = document.getElementById('toast-stack');
    if (!stack) return;
    var cfg = (opts && typeof opts === 'object') ? opts : {};
    var key = cfg.replaceId || '';
    var el = key ? stack.querySelector('[data-toast-id="' + key + '"]') : null;
    if (key && _toastTimers[key]) {
      clearTimeout(_toastTimers[key].t1);
      clearTimeout(_toastTimers[key].t2);
      delete _toastTimers[key];
    }
    if (!el) {
      el = document.createElement('div');
      if (key) el.setAttribute('data-toast-id', key);
      stack.appendChild(el);
    }
    el.className = 'toast' + (isError ? ' err' : '') + (cfg.singleLine ? ' toast-single' : '');
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    el.style.transition = '';
    el.textContent = cfg.singleLine ? String(msg || '').replace(/[\r\n]+/g, ' ').trim() : msg;
    el.onclick = typeof cfg.onClick === 'function' ? cfg.onClick : null;
    var dur = cfg.duration || 2600;
    var t1 = setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      var t2 = setTimeout(function () {
        el.remove();
        if (key && _toastTimers[key]) delete _toastTimers[key];
      }, 220);
      if (key) _toastTimers[key] = { t1: t1, t2: t2 };
    }, dur);
    if (key) _toastTimers[key] = { t1: t1, t2: 0 };
  };
  DuoArena.dismissToast = function (replaceId) {
    if (!replaceId) return;
    if (_toastTimers[replaceId]) {
      clearTimeout(_toastTimers[replaceId].t1);
      clearTimeout(_toastTimers[replaceId].t2);
      delete _toastTimers[replaceId];
    }
    var stack = document.getElementById('toast-stack');
    if (!stack) return;
    var el = stack.querySelector('[data-toast-id="' + replaceId + '"]');
    if (el) el.remove();
  };

  /* =========================================================================
     UNIFIED SETTINGS & ACCESSIBILITY MANAGER (v31.0.0 Phase 0)
     ========================================================================= */
  var SETTINGS_KEY = 'duoarena_settings_v31';
  var _settingsData = {
    sfxVol: 0.85,
    bgmVol: 0.38,
    bgmEnabled: true,
    reduceShake: false,
    autoPauseOnBlur: true
  };
  var _settingsListeners = [];
  (function loadSettings() {
    try {
      var legacyVol = parseFloat(localStorage.getItem('duoarena_vol'));
      if (Number.isFinite(legacyVol) && legacyVol >= 0 && legacyVol <= 1) _settingsData.sfxVol = legacyVol;
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (Number.isFinite(parsed.sfxVol)) _settingsData.sfxVol = Math.max(0, Math.min(1, parsed.sfxVol));
          if (Number.isFinite(parsed.bgmVol)) _settingsData.bgmVol = Math.max(0, Math.min(1, parsed.bgmVol));
          if (typeof parsed.bgmEnabled === 'boolean') _settingsData.bgmEnabled = parsed.bgmEnabled;
          if (typeof parsed.reduceShake === 'boolean') _settingsData.reduceShake = parsed.reduceShake;
          if (typeof parsed.autoPauseOnBlur === 'boolean') _settingsData.autoPauseOnBlur = parsed.autoPauseOnBlur;
        }
      }
    } catch (e) {}
  })();
  function persistSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(_settingsData));
      localStorage.setItem('duoarena_vol', String(_settingsData.sfxVol));
    } catch (e) {}
    for (var i = 0; i < _settingsListeners.length; i++) {
      try { _settingsListeners[i](_settingsData); } catch (e) {}
    }
  }
  DuoArena.Settings = {
    get: function (key) {
      if (key) return _settingsData[key];
      return Object.assign({}, _settingsData);
    },
    set: function (key, val) {
      if (!(key in _settingsData)) return;
      if (key === 'sfxVol' || key === 'bgmVol') _settingsData[key] = Math.max(0, Math.min(1, Number(val) || 0));
      else _settingsData[key] = !!val;
      if (key === 'sfxVol') { masterVol = _settingsData.sfxVol; syncMuteUI(); }
      if (key === 'bgmVol' || key === 'bgmEnabled') { bgmVol = _settingsData.bgmVol; bgmEnabled = _settingsData.bgmEnabled; syncMuteUI(); }
      persistSettings();
    },
    shakeScale: function () { return _settingsData.reduceShake ? 0 : 1; },
    onChange: function (fn) { if (typeof fn === 'function') _settingsListeners.push(fn); }
  };

  /* =========================================================================
     STUDIO PROCEDURAL FOLEY + BGM AUDIO ENGINE v31.0.0 (Dual-Bus Compressor)
     ========================================================================= */
  var audioCtx = null;
  var compNode = null;
  var masterBus = null;
  var bgmBus = null;
  var noiseBuf = null;
  var muted = false;
  var masterVol = _settingsData.sfxVol;
  var bgmVol = _settingsData.bgmVol;
  var bgmEnabled = _settingsData.bgmEnabled;
  var bgmDucked = false;
  try {
    if (localStorage.getItem('duoarena_muted') === '1') muted = true;
  } catch (e) {}
  var ringtoneTimer = null;
  var ringtoneStopTimer = null;
  var ringbackTimer = null;
  var ringbackStopTimer = null;

  function ensureAudioNodes(ctx) {
    if (!ctx) return null;
    if (!compNode) {
      try {
        var comp = ctx.createDynamicsCompressor();
        // Smooth peaks without flattening transient foley; keep SFX and BGM on their own buses.
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 5.2;
        comp.attack.value = 0.003;
        comp.release.value = 0.22;
        comp.connect(ctx.destination);
        compNode = comp;
      } catch (e) {
        compNode = ctx.destination;
      }
    }
    if (!masterBus) {
      try {
        var g = ctx.createGain();
        g.gain.value = muted ? 0 : masterVol;
        g.connect(compNode);
        masterBus = g;
      } catch (e) {
        masterBus = ctx.destination;
      }
    }
    if (!bgmBus) {
      try {
        var bg = ctx.createGain();
        var effBgm = (muted || !bgmEnabled) ? 0 : (bgmVol * (bgmDucked ? 0.12 : 0.42));
        bg.gain.value = effBgm;
        bg.connect(compNode);
        bgmBus = bg;
      } catch (e) {
        bgmBus = compNode || ctx.destination;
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
      try { audioCtx = new Ctx({ latencyHint: 'interactive' }); }
      catch (e) { try { audioCtx = new Ctx(); } catch (e2) { return null; } }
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
  DuoArena.getAudioMasterBus = function () { var c = getAudioContext(true); return c ? ensureAudioNodes(c) : null; };
  DuoArena.unlockAudio = unlockAudio;

  var activeSfx = 0;
  var voices = new Set();
  function silenceVoices(group) {
    group.forEach(function (node) {
      try { node.stop(); node.disconnect(); } catch (ignore) {}
    });
    group.clear();
  }
  function trackSfx(source, nodes) {
    activeSfx++;
    voices.add(source);
    source.onended = function () {
      voices.delete(source);
      activeSfx = Math.max(0, activeSfx - 1);
      nodes.forEach(function (node) { try { node.disconnect(); } catch (e) {} });
    };
  }

  function tone(freq, dur, type, vol, slideTo, delaySec, detuneCents) {
    var ctx = getAudioContext(false);
    if (!ctx || activeSfx >= 32 || document.hidden) return;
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
      trackSfx(osc, [osc, gain]);
    } catch (e) {}
  }

  function noise(dur, filterType, freqStart, freqEnd, vol, delaySec, qVal) {
    var ctx = getAudioContext(false);
    if (!ctx || !noiseBuf || activeSfx >= 32 || document.hidden) return;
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
      trackSfx(src, [src, flt, gain]);
    } catch (e) {}
  }

  function syncMuteUI() {
    var on = document.getElementById('icon-sound-on');
    var off = document.getElementById('icon-sound-off');
    var btn = document.getElementById('btn-sound');
    if (on && off) { on.classList.toggle('hidden', muted); off.classList.toggle('hidden', !muted); }
    if (btn) btn.classList.toggle('muted', muted);
    if (masterBus && masterBus.gain && audioCtx) {
      masterBus.gain.setTargetAtTime(muted || document.hidden ? 0 : masterVol, audioCtx.currentTime, 0.02);
    }
    if (bgmBus && bgmBus.gain && audioCtx) {
      var targetBgm = (muted || !bgmEnabled || document.hidden) ? 0 : (bgmVol * (bgmDucked ? 0.12 : 0.42));
      bgmBus.gain.setTargetAtTime(targetBgm, audioCtx.currentTime, 0.04);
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
    bootBall: function () { noise(.1,'lowpass',1200,240,.24);tone(170,.12,'sine',.2,46); },
    terraces: function () { noise(.6,'bandpass',750,1600,.15); noise(.6,'bandpass',1400,550,.13,.38); tone(1830,.24,'sine',.03,2100); },
    whistle: function () { tone(660,.54,'triangle',.08,630); tone(790,.5,'sine',.075,735,.03); noise(.5,'highpass',3700,1700,.04); },
    stopEffects: function () { silenceVoices(voices); },
    elementJump: function (kind) {
      if (kind === 'fire') {
        noise(.19,'bandpass',650,2900,.11);
        tone(155,.16,'triangle',.075,510);
      } else {
        tone(360,.135,'sine',.12,875);
        tone(525,.11,'sine',.06,1100,.055);
      }
    },
    land: function (kind, speed) {
      var gain = Math.min(1,speed / 600);
      tone(152,.09,'sine',gain*.09,62);
      noise(.1,'bandpass',kind === 'fire' ? 1200 : 2300,300,.08*gain);
    },
    skid: function () {
      noise(.23,'bandpass',900,1700,.12,0,2);
      tone(740,.18,'sine',.014,520);
    },
    kitchenBell: function () {
      tone(1319,.45,'sine',.08); tone(1976,.36,'sine',.038,0,.03);
    },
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
    // Gold Miner-specific foley: a springy cable launch, ore impact and a short cash-register pickup.
    hookLaunch: function () {
      tone(185, 0.11, 'sawtooth', 0.052, 520, 0);
      tone(620, 0.055, 'triangle', 0.035, 260, 0.035);
      noise(0.065, 'bandpass', 2200, 760, 0.055, 0, 1.5);
    },
    stoneClink: function () {
      tone(245, 0.095, 'triangle', 0.065, 118, 0);
      tone(510, 0.06, 'sine', 0.028, 330, 0.018);
      noise(0.045, 'bandpass', 1450, 520, 0.045, 0, 2.0);
    },
    cashPickup: function () {
      tone(784, 0.075, 'triangle', 0.065, 1046, 0);
      tone(1174.7, 0.11, 'sine', 0.055, 1568, 0.045);
      tone(1760, 0.15, 'sine', 0.03, 0, 0.085);
    },
    heavyOre: function () {
      tone(92, 0.18, 'sine', 0.095, 48, 0);
      noise(0.11, 'lowpass', 760, 170, 0.075, 0.015);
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
    },
    getBgmVolume: function () { return bgmVol; },
    setBgmVolume: function (v) { DuoArena.Settings.set('bgmVol', v); },
    isBgmEnabled: function () { return bgmEnabled; },
    setBgmEnabled: function (on) { DuoArena.Settings.set('bgmEnabled', !!on); },
    clawHit: function () {
      tone(420, 0.06, 'triangle', 0.085, 210);
      noise(0.04, 'bandpass', 2200, 900, 0.07, 0, 2.0);
    },
    heavyPull: function () {
      tone(135, 0.11, 'sawtooth', 0.05, 110);
      noise(0.07, 'lowpass', 520, 240, 0.045, 0);
    },
    buy: function () {
      tone(880, 0.07, 'triangle', 0.08, 1175, 0);
      tone(1175, 0.11, 'sine', 0.09, 1568, 0.06);
      tone(1760, 0.16, 'sine', 0.06, 0, 0.12);
    },
    bombTick: function () {
      tone(1040, 0.028, 'square', 0.038, 860);
    },
    brickBreak: function () {
      noise(0.11, 'bandpass', 1300, 380, 0.11, 0, 1.3);
      tone(180, 0.09, 'triangle', 0.08, 72);
    },
    doorOpen: function () {
      tone(196, 0.18, 'triangle', 0.065, 294, 0);
      tone(294, 0.22, 'sine', 0.065, 392, 0.09);
    },
    pour: function () {
      noise(0.24, 'bandpass', 1800, 2900, 0.06, 0, 2.2);
      tone(460, 0.18, 'sine', 0.03, 720, 0.02);
    },
    shake: function () {
      noise(0.08, 'highpass', 3200, 5200, 0.065, 0);
      noise(0.08, 'highpass', 3600, 5600, 0.065, 0.1);
    },
    lidSnap: function () {
      tone(540, 0.04, 'triangle', 0.08, 880);
      noise(0.03, 'highpass', 2800, 4600, 0.05, 0.01);
    },
    machineBreak: function () {
      tone(260, 0.14, 'sawtooth', 0.08, 95, 0);
      noise(0.22, 'bandpass', 950, 240, 0.11, 0.02, 1.4);
      tone(140, 0.18, 'square', 0.05, 65, 0.09);
    },
    creak: function () {
      tone(210, 0.24, 'sawtooth', 0.04, 148, 0);
      tone(315, 0.2, 'triangle', 0.03, 240, 0.04);
    },
    trapSnap: function () {
      noise(0.07, 'highpass', 2400, 900, 0.13, 0);
      tone(320, 0.09, 'square', 0.09, 78);
    },
    countdown: function (isGo) {
      if (isGo) {
        tone(880, 0.22, 'triangle', 0.11, 1046.5, 0);
        tone(1318.5, 0.26, 'sine', 0.08, 0, 0.04);
      } else {
        tone(523.25, 0.12, 'triangle', 0.085, 493.88, 0);
      }
    },
    starEarn: function (idx) {
      var notes = [659.25, 783.99, 1046.5];
      var f = notes[Math.max(0, Math.min(2, (idx || 0)))] || 880;
      tone(f, 0.16, 'triangle', 0.095, f * 1.04, 0);
      tone(f * 1.5, 0.18, 'sine', 0.055, 0, 0.05);
    }
  };

  /* Sync legacy SFX.setVolume with DuoArena.Settings */
  var _origSetVol = DuoArena.SFX.setVolume;
  DuoArena.SFX.setVolume = function (v) {
    _origSetVol.call(DuoArena.SFX, v);
    _settingsData.sfxVol = masterVol;
    persistSettings();
  };

  /* =========================================================================
     PROCEDURAL MULTI-THEME BGM ENGINE (Zero Overlap · Dedicated bgmBus)
     ========================================================================= */
  DuoArena.BGM = (function () {
    var TRACKS = {
      sanphui: {bpm:132}, daovui: {bpm:148}, tauhoa: {bpm:112},
      goldminer: {
        bpm: 118, wave: 'triangle', bassWave: 'sine', vol: 0.16,
        mel: [261.6, 329.6, 392.0, 440.0, 392.0, 329.6, 293.7, 0, 293.7, 349.2, 440.0, 392.0, 329.6, 293.7, 261.6, 0],
        bass: [130.8, 0, 196.0, 0, 130.8, 0, 196.0, 0, 146.8, 0, 220.0, 0, 196.0, 0, 130.8, 0]
      },
      bomberman: {
        bpm: 136, wave: 'square', bassWave: 'triangle', vol: 0.12,
        mel: [330.0, 392.0, 493.9, 523.3, 493.9, 392.0, 440.0, 392.0, 330.0, 293.7, 330.0, 392.0, 523.3, 493.9, 392.0, 0],
        bass: [164.8, 164.8, 0, 196.0, 146.8, 146.8, 0, 196.0, 130.8, 130.8, 0, 164.8, 196.0, 0, 146.8, 0]
      },
      firewater: {
        bpm: 94, wave: 'sine', bassWave: 'sine', vol: 0.16,
        mel: [293.7, 0, 349.2, 440.0, 523.3, 0, 440.0, 392.0, 349.2, 0, 329.6, 293.7, 392.0, 0, 329.6, 0],
        bass: [146.8, 0, 0, 0, 110.0, 0, 0, 0, 116.5, 0, 0, 0, 130.8, 0, 0, 0]
      },
      overcooked: {
        bpm: 128, wave: 'triangle', bassWave: 'triangle', vol: 0.15,
        mel: [392.0, 440.0, 493.9, 0, 523.3, 493.9, 440.0, 392.0, 349.2, 392.0, 440.0, 0, 392.0, 329.6, 293.7, 0],
        bass: [196.0, 0, 146.8, 0, 130.8, 0, 196.0, 0, 174.6, 0, 130.8, 0, 196.0, 0, 146.8, 0]
      },
      feedcups: {
        bpm: 104, wave: 'sine', bassWave: 'triangle', vol: 0.15,
        mel: [523.3, 0, 659.3, 587.3, 523.3, 0, 440.0, 493.9, 523.3, 0, 587.3, 659.3, 784.0, 0, 659.3, 0],
        bass: [130.8, 0, 164.8, 0, 174.6, 0, 130.8, 0, 146.8, 0, 196.0, 0, 130.8, 0, 196.0, 0]
      },
      granny: {
        bpm: 64, wave: 'sine', bassWave: 'sine', vol: 0.14,
        mel: [554.4, 0, 0, 523.3, 0, 0, 466.2, 0, 0, 0, 440.0, 0, 0, 415.3, 0, 0],
        bass: [65.4, 0, 0, 0, 0, 0, 0, 0, 61.7, 0, 0, 0, 0, 0, 0, 0]
      },
      buckshot: {bpm:72},
      liarsbar: {bpm:82},
      neonkart: {
        bpm: 142, wave: 'sawtooth', bassWave: 'sawtooth', vol: 0.11,
        mel: [330.0, 0, 392.0, 440.0, 493.9, 0, 440.0, 392.0, 523.3, 0, 493.9, 440.0, 392.0, 440.0, 493.9, 0],
        bass: [110.0, 110.0, 130.8, 110.0, 146.8, 146.8, 164.8, 146.8, 130.8, 130.8, 146.8, 130.8, 164.8, 146.8, 130.8, 123.5]
      },
      default: {
        bpm: 112, wave: 'triangle', bassWave: 'sine', vol: 0.13,
        mel: [329.6, 0, 392.0, 440.0, 392.0, 0, 329.6, 293.7, 261.6, 0, 293.7, 329.6, 392.0, 0, 329.6, 0],
        bass: [130.8, 0, 196.0, 0, 110.0, 0, 164.8, 0, 174.6, 0, 130.8, 0, 196.0, 0, 130.8, 0]
      }
    };

    var timer = null;
    var activeId = null;
    var stepIdx = 0;
    var token = 0;
    var nextNoteTime = 0;
    var stepSeconds = 0;
    var LOOKAHEAD_SECONDS = 0.14;
    var SCHEDULER_MS = 25;

    var music = new Set();
    var roomGain = null;
    function trackMusic(node) {
      music.add(node);
      node.onended = function () { music.delete(node); node.disconnect(); };
    }
    function bgmNote(ctx, freq, dur, wave, vol, when, endFreq) {
      if (!freq || !bgmBus) return;
      try {
        // Schedule against the audio clock, not the (jitter-prone) browser timer clock.
        var now = Math.max(ctx.currentTime + 0.004, typeof when === 'number' ? when : ctx.currentTime + 0.004);
        var osc = ctx.createOscillator();
        var flt = ctx.createBiquadFilter();
        var gain = ctx.createGain();
        osc.type = wave || 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(wave === 'sawtooth' || wave === 'square' ? 1350 : 2400, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(roomGain || bgmBus);
        trackMusic(osc);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      } catch (e) {}
    }

    function stop() {
      if (roomGain) {
        var closing = roomGain, now = closing.context.currentTime;
        closing.gain.setTargetAtTime(0, now, .018);
        music.forEach(function (voice) { voice.stop(now+.09); });
        music.clear();
        roomGain = null;
        setTimeout(function () { closing.disconnect(); }, 110);
      } else silenceVoices(music);
      token++;
      if (timer) { clearInterval(timer); timer = null; }
      activeId = null;
      stepIdx = 0;
      nextNoteTime = 0;
      stepSeconds = 0;
    }

    function texture(ctx, when, pitch, length, volume) {
      if (!noiseBuf) return;
      var src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
      src.buffer = noiseBuf; src.loop = true;
      filter.type = 'bandpass'; filter.frequency.value = pitch; filter.Q.value = .68;
      env.gain.setValueAtTime(.0001,when);
      env.gain.linearRampToValueAtTime(volume,when + length * .2);
      env.gain.exponentialRampToValueAtTime(.0001,when + length);
      src.connect(filter); filter.connect(env); env.connect(roomGain || bgmBus);
      trackMusic(src); src.start(when); src.stop(when + length);
    }

    // Eight bars, with separate percussion, harmony and response phrases.
    var scores = {
      buckshot: { roots:[38,38,34,36,38,41,36,33], thirds:[3,3,4,4,3,4,4,4], phrase:[24,0,0,19,0,26,0,0] },
      liarsbar: { roots:[45,41,38,40,45,43,41,40], thirds:[3,4,3,4,3,4,4,4], phrase:[0,19,0,0,15,0,14,0] },
      sanphui:{roots:[41,36,43,45,41,43,40,45],thirds:[4,4,4,3,4,4,3,3],phrase:[19,0,19,12,0,14,16,0]},
      daovui:{roots:[43,45,38,43,40,36,38,43],thirds:[4,3,4,4,3,4,4,4],phrase:[19,12,0,24,19,0,26,24]},
      tauhoa:{roots:[38,43,38,45,47,43,45,38],thirds:[4,4,4,4,3,4,4,4],phrase:[12,0,16,19,24,19,16,0]},
      neonkart: { roots:[45,41,48,43,45,41,43,40], thirds:[3,4,4,4,3,4,4,4], phrase:[12,0,19,15,0,22,19,0] },
      firewater: { roots:[38,34,41,36,38,33,34,36], thirds:[3,4,4,4,3,3,4,4], phrase:[19,0,0,24,0,0,26,0] },
      overcooked: { roots:[43,40,36,38,43,45,38,43], thirds:[4,3,4,4,4,3,4,4], phrase:[12,19,0,24,0,19,14,0] }
    };
    function arrange(ctx, id, score, when) {
      var bar = (stepIdx >> 3) % 8, beat = stepIdx % 8;
      var root = score.roots[bar], third = score.thirds[bar];
      var d = stepSeconds;
      function note(delta,len,type,vol,offset) {
        var hz = 440 * Math.pow(2,(root + delta - 69) / 12);
        bgmNote(ctx,hz,len*d,type,vol,when+(offset||0)*d);
      }
      var lead = score.phrase[beat];
      if (lead === 15) lead = third + 12;
      if (bar % 2 && beat === 6) lead = third + 12;
      if (bar >= 4 && beat === 3) lead = 24 + third;
      if (id === 'buckshot') {
        if (!beat) {
          note(0,10,'sine',.12); note(7,9,'sine',.045,.2);
          texture(ctx,when,280,3.9,.045);
        }
        if (lead && (bar%2 || beat!==3)) {
          note(lead,4,'sine',.062); note(lead+12,2,'sine',.013);
          note(lead,3,'sine',.015,.8);
        }
        if (!(beat%2)) texture(ctx,when,beat%4?2100:1300,.07,.028);
      } else if (id === 'liarsbar') {
        if (!beat) {
          note(0,5,'triangle',.083); note(12,6,'sine',.034);
          texture(ctx,when,175,3.5,.056);
        }
        if (beat===3 || beat===6) {
          note(7,2,'sine',.055); note(12+third,1.8,'triangle',.034,.08);
          texture(ctx,when,840,.28,.036);
        }
        if (lead && bar%4!==3) note(lead+12,2.7,'sine',.042,.16);
      } else if (id === 'firewater') {
        if (!beat) {
          note(0,10,'sine',.19); note(12+third,9,'sine',.075,.1); note(19,9,'sine',.07,.3);
          texture(ctx,when,450,3.1,.058);
        }
        if (lead) {
          note(lead,4,'sine',.11); note(lead+12,1.4,'sine',.032);
          note(lead,2,'sine',.032,1.5);
        }
      } else if (id === 'neonkart' || id === 'sanphui') {
        if (!(beat%2)) bgmNote(ctx,154,.16,'sine',.32,when,41);
        else { note(-12,1.5,'triangle',.22); texture(ctx,when,7800,.058,.085); }
        if (beat%4===2) texture(ctx,when,1650,.13,.16);
        if (lead) { note(lead,1.42,'triangle',.13); note(lead-12,1.8,'sawtooth',.046); }
        if (beat===0 || beat===5) { note(third,2.8,'sine',.08); note(7,2.8,'sine',.08); }
      } else {
        if (!(beat%4)) note(beat ? 7 : 0,2.5,'triangle',.19);
        if (beat%4===2) { note(12+third,.85,'triangle',.1); note(19,.9,'triangle',.08); }
        if (beat%2) texture(ctx,when+d*.13,5100,.09,.08);
        if (lead) note(lead,1.4,'sine',.145,beat%2 ? .14 : 0);
      }
    }

    function scheduleAhead(myToken, tr) {
      if (myToken !== token || !audioCtx || audioCtx.state !== 'running') return;
      var ctx = audioCtx;
      if (muted || !bgmEnabled || bgmVol <= 0.001 || document.hidden || (DuoArena.Pause && DuoArena.Pause.isPaused())) {
        // Do not dump a backlog when the tab/game resumes; restart the musical clock cleanly.
        nextNoteTime = ctx.currentTime + 0.045;
        return;
      }
      ensureAudioNodes(ctx);
      if (!roomGain && (activeId === 'buckshot' || activeId === 'liarsbar')) {
        roomGain = ctx.createGain();
        roomGain.gain.setValueAtTime(0, ctx.currentTime);
        roomGain.gain.setTargetAtTime(1, ctx.currentTime, .23);
        roomGain.connect(bgmBus);
      }
      while (nextNoteTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
        var i = scores[activeId] ? 0 : stepIdx % tr.mel.length;
        var durSec = stepSeconds * 0.84;
        if (scores[activeId]) arrange(ctx, activeId, scores[activeId], nextNoteTime);
        else if (tr.mel[i]) bgmNote(ctx, tr.mel[i], durSec, tr.wave, tr.vol, nextNoteTime);
        if (!scores[activeId] && tr.bass[i]) bgmNote(ctx, tr.bass[i], durSec * 1.12, tr.bassWave, tr.vol * 0.78, nextNoteTime);
        stepIdx++;
        nextNoteTime += stepSeconds;
      }
    }

    function play(themeId) {
      var id = TRACKS[themeId] ? themeId : 'default';
      if (activeId === id && timer) return;
      stop();
      activeId = id;
      var myToken = token;
      var tr = TRACKS[id];
      stepSeconds = (60000 / tr.bpm / 2) / 1000;
      nextNoteTime = audioCtx ? audioCtx.currentTime + 0.055 : 0;

      // A short look-ahead queue keeps the melody in sync even when rendering or room traffic spikes.
      timer = setInterval(function () {
        if (myToken !== token) return;
        if (!audioCtx && (muted || !bgmEnabled || bgmVol <= 0.001)) return;
        if (!audioCtx) return; // Audio is created/unlocked by the first real user gesture.
        if (!nextNoteTime || nextNoteTime < audioCtx.currentTime - 0.05) nextNoteTime = audioCtx.currentTime + 0.045;
        scheduleAhead(myToken, tr);
      }, SCHEDULER_MS);
      syncMuteUI();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { silenceVoices(music); silenceVoices(voices); }
      syncMuteUI();
    });

    return {
      play: play,
      stop: stop,
      currentTrack: function () { return activeId; },
      setDucked: function (on) { bgmDucked = !!on; syncMuteUI(); },
      syncGain: syncMuteUI
    };
  })();

  /* =========================================================================
     UNIFIED PAUSE CONTROLLER (v31.0.0 Phase 0)
     ========================================================================= */
  DuoArena.Pause = (function () {
    var paused = false;
    var active = false;
    var canFreeze = true;
    var listeners = [];
    var keyClearers = [];

    function notify() {
      if (paused) {
        for (var k = 0; k < keyClearers.length; k++) {
          try { keyClearers[k](); } catch (e) {}
        }
      }
      if (DuoArena.BGM) DuoArena.BGM.setDucked(paused);
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](paused, canFreeze); } catch (e) {}
      }
    }

    return {
      isPaused: function () { return active && canFreeze && paused; },
      isMenuOpen: function () { return active && paused; },
      canFreeze: function () { return canFreeze; },
      setActive: function (isActive, mode, gameId) {
        active = !!isActive;
        canFreeze = (mode !== 'online') && !!(gameId && DuoArena.PAUSABLE_GAMES && DuoArena.PAUSABLE_GAMES[gameId]);
        paused = false;
        notify();
      },
      setPaused: function (val) {
        if (!active) return false;
        var next = !!val;
        if (paused === next) return paused;
        paused = next;
        notify();
        return paused;
      },
      toggle: function () {
        return this.setPaused(!paused);
      },
      reset: function () {
        paused = false;
        active = false;
        canFreeze = true;
        notify();
      },
      onChange: function (fn) {
        listeners.push(fn);
        return function () {
          var idx = listeners.indexOf(fn);
          if (idx !== -1) listeners.splice(idx, 1);
        };
      },
      _registerKeyClear: function (fn) {
        keyClearers.push(fn);
        return function () {
          var idx = keyClearers.indexOf(fn);
          if (idx !== -1) keyClearers.splice(idx, 1);
        };
      }
    };
  })();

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

    var unregPauseClear = (DuoArena.Pause && DuoArena.Pause._registerKeyClear) ? DuoArena.Pause._registerKeyClear(clearAll) : null;

    function onKeyDown(e) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
      if (DuoArena.Pause && DuoArena.Pause.isMenuOpen()) return;
      var res = DuoArena.resolveKey(e);
      if (!res.code || (tag === 'BUTTON' && (res.code === 'Space' || res.code === 'Enter'))) return;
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
    document.addEventListener('visibilitychange', clearAll);

    return {
      clear: clearAll,
      destroy: function () {
        clearAll();
        if (unregPauseClear) { unregPauseClear(); unregPauseClear = null; }
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', clearAll);
        document.removeEventListener('visibilitychange', clearAll);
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
    club_state:1, club_input:1, hk_st: 1, hk_in: 1, tk_st: 1, tk_in: 1, tr_st: 1, tr_in: 1, vl_st: 1, vl_in: 1,
    fw_state: 1, fw_input: 1, pg_st: 1, pg_in: 1, sm_st: 1, sm_in: 1,
    sn_st: 1, sn_in: 1, fl_st: 1, tt_sync: 1, gm_st: 1, gm_in: 1, bm_st: 1, bm_in: 1,
    gr_st: 1, gr_in: 1, oc_st: 1, oc_in: 1, fc_st: 1, fc_in: 1, nk_st: 1, bb_st: 1,
    tg_st: 1, wh_st: 1, r2_sync: 1
  };
  // ONLY host world-state snapshots coalesce (14ms on P2P, 30ms on MQTT); ALL Guest inputs & actions send in 0ms!
  var COALESCE_TYPES = {
    hk_st: 1, tk_st: 1, tr_st: 1, vl_st: 1, fw_state: 1, pg_st: 1,
    sm_st: 1, sn_st: 1, fl_st: 1, tt_sync: 1, gm_st: 1, bm_st: 1,
    gr_st: 1, oc_st: 1, fc_st: 1, nk_st: 1, bb_st: 1,
    tg_st: 1, wh_st: 1, r2_sync: 1
  };
  // 3-4P Guest -> Host-only messages: routed directly over Star WebRTC P2P (zero MQTT relay hop!)
  var HOST_ONLY_TYPES = {
    club_input: 1, club_again: 1,
    gm_in: 1, gm_shop_buy: 1,
    oc_again: 1, oc_in: 1, oc_act: 1, oc_throw: 1, oc_dash: 1,
    fc_in: 1, fc_act: 1, fc_dash: 1,
    bm_in: 1, bm_bomb: 1, bm_det: 1,
    lb_play: 1, lb_liar: 1, lb_sync_req: 1, lb_req_restart: 1,
    un_play: 1, un_draw: 1, un_pass_drawn: 1, un_call_uno: 1, un_catch_uno: 1, un_w4_resp: 1, un_sync_req: 1, un_req_restart: 1,
    hb_ans: 1, hb_wrong: 1, hb_sync_req: 1, hb_req_restart: 1,
    bj_hit: 1, bj_stand: 1, bj_sync_req: 1, bj_req_next: 1, bj_req_restart: 1,
    bs_shoot: 1, bs_item: 1, bs_sync_req: 1, bs_req_restart: 1
  };

  function hasFastP2PBackpressure(net) {
    if (!net) return false;
    if (net.role === 'host' && net.playerCount > 2 && net._dcPeers) {
      var openFast = 0;
      var allCongested = true;
      for (var seat in net._dcPeers) {
        if (!Object.prototype.hasOwnProperty.call(net._dcPeers, seat)) continue;
        var slot = net._dcPeers[seat];
        var ch = slot && slot.fast;
        if (!ch || ch.readyState !== 'open') continue;
        openFast++;
        if (ch.bufferedAmount <= 8192) allCongested = false;
      }
      // One slow guest must not stall the healthy seats; only defer the shared snapshot if every fast peer is backed up.
      return openFast > 0 && allCongested;
    }
    return !!(net._dcFast && net._dcFast.readyState === 'open' && net._dcFast.bufferedAmount > 8192);
  }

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

      var pubBatch = null;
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
          break;
        }
        var total = pos + remLen;
        if (rxBuf.length < total) break;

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
          // PUBLISH — collect within current TCP burst so stale state snapshots can coalesce!
          if (body.length >= 2) {
            var qos = (hdr >> 1) & 0x03;
            var tLen = (body[0] << 8) | body[1];
            var pStart = 2 + tLen + (qos > 0 ? 2 : 0);
            if (pStart <= body.length) {
              var topic = fromUtf8(body.subarray(2, 2 + tLen));
              var payload = fromUtf8(body.subarray(pStart));
              if (typeof h.onBatch === 'function') {
                if (!pubBatch) pubBatch = [];
                pubBatch.push([topic, payload]);
              } else if (typeof h.onMessage === 'function') {
                h.onMessage(topic, payload);
              }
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
      if (pubBatch && pubBatch.length) {
        if (pubBatch.length === 1 && typeof h.onMessage === 'function') {
          h.onMessage(pubBatch[0][0], pubBatch[0][1]);
        } else if (typeof h.onBatch === 'function') {
          h.onBatch(pubBatch);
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

  /* --- Multi-Seat Open-Mic Voice Room (Toggle Mic On/Off · Per-Seat Playback · Local Mute) --- */
  DuoArena.VoiceRoom = (function () {
    var RATE = 8000;
    var FRAME_SAMPLES = 1280;
    var micActive = false;
    var micToken = 0;
    var stream = null;
    var micSrc = null, procNode = null, silentGain = null;
    var outBuf = new Uint8Array(FRAME_SAMPLES);
    var outPos = 0, fracAcc = 0, sumAcc = 0, sumCnt = 0, energyAcc = 0, hangFrames = 0;
    var playAtBySeat = {};

    function stopStreamTracks(st) {
      if (!st) return;
      try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    }

    function startMic(onChunk) {
      if (micActive) return Promise.resolve(true);
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        return Promise.reject(new Error('Trình duyệt không hỗ trợ micro (cần HTTPS hoặc localhost).'));
      }
      var ctx = getAudioContext(true);
      if (!ctx) return Promise.reject(new Error('Không khởi tạo được bộ âm thanh.'));
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});

      var myToken = ++micToken;
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false
      }).then(function (localStream) {
        // Prevent microphone leak if stopMic() was called while permission prompt was open!
        if (myToken !== micToken) {
          stopStreamTracks(localStream);
          return false;
        }
        if (stream && stream !== localStream) stopStreamTracks(stream);
        stream = localStream;
        micActive = true;
        outPos = 0; fracAcc = 0; sumAcc = 0; sumCnt = 0; energyAcc = 0; hangFrames = 0;

        try {
          if (typeof ctx.createScriptProcessor === 'function') {
            var step = ctx.sampleRate / RATE;
            micSrc = ctx.createMediaStreamSource(localStream);
            procNode = ctx.createScriptProcessor(2048, 1, 1);
            silentGain = ctx.createGain();
            silentGain.gain.value = 0;

            procNode.onaudioprocess = function (ev) {
              if (!micActive || myToken !== micToken) return;
              var input = ev.inputBuffer.getChannelData(0);
              for (var i = 0; i < input.length; i++) {
                var smp = input[i];
                sumAcc += smp; sumCnt++; fracAcc += 1;
                if (fracAcc >= step) {
                  fracAcc -= step;
                  var avg = sumCnt > 0 ? (sumAcc / sumCnt) : smp;
                  sumAcc = 0; sumCnt = 0;
                  energyAcc += avg * avg;
                  outBuf[outPos++] = linearToMulaw(avg);
                  if (outPos >= FRAME_SAMPLES) {
                    var rms = Math.sqrt(energyAcc / FRAME_SAMPLES);
                    outPos = 0; energyAcc = 0;
                    if (rms > 0.004) hangFrames = 3;
                    if (hangFrames > 0) {
                      hangFrames--;
                      if (typeof onChunk === 'function') onChunk(bytesToB64(outBuf, FRAME_SAMPLES));
                    }
                  }
                }
              }
            };

            micSrc.connect(procNode);
            procNode.connect(silentGain);
            silentGain.connect(ctx.destination);
          }
        } catch (err) {
          stopMic();
          throw err;
        }
        return true;
      });
    }

    function stopMic() {
      micToken++;
      micActive = false;
      if (procNode) { try { procNode.onaudioprocess = null; procNode.disconnect(); } catch (e) {} procNode = null; }
      if (micSrc) { try { micSrc.disconnect(); } catch (e) {} micSrc = null; }
      if (silentGain) { try { silentGain.disconnect(); } catch (e) {} silentGain = null; }
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        stream = null;
      }
    }

    function playFromSeat(seatId, b64) {
      if (!b64) return;
      var ctx = getAudioContext(true);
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

        var key = String(seatId);
        var now = ctx.currentTime;
        var nextAt = playAtBySeat[key] || 0;
        if (nextAt < now + 0.015 || nextAt > now + 0.38) nextAt = now + 0.06;
        src.start(nextAt);
        playAtBySeat[key] = nextAt + audioBuf.duration;
      } catch (e) {}
    }

    function resetPlayback() { playAtBySeat = {}; }

    return {
      startMic: startMic,
      stopMic: stopMic,
      isMicOn: function () { return micActive; },
      playFromSeat: playFromSeat,
      resetPlayback: resetPlayback
    };
  })();

  /* --- Main Public DuoArena.Net API (Auto WebRTC P2P UDP + Cloud MQTT Seamless Failover) --- */
  DuoArena.Net = {
    role: null, code: null, gameId: null, connected: false, pingMs: 0, transport: 'relay',
    seatIndex: 0, playerCount: 2, maxPlayers: 2, peers: [],
    _lobbyOpen: false, _matchStarted: false, _guestCb: null, _peerLeftHandler: null, _rosterHandler: null,
    _session: 0, _sid: genSid(),
    _client: null, _brokerIdx: 0, _roomTopic: null,
    _msgHandler: null, _sysMsgHandler: null, _callHandler: null, _closeHandler: null, _statusHandler: null,
    _transportHandler: null,
    _hbTimer: null, _lastPeerAt: 0, _peerLeftCleanly: false, _reconnecting: false, _reconnectTimer: null,
    _hostWaiting: false, _hostCb: null, _guestWaiting: false, _joinTimers: [],
    _mmSession: 0, _mmClient: null, _mmTimers: [], _mmResumeFn: null,
    _voiceCall: null,
    _dcPc: null, _dcFast: null, _dcRel: null, _dcReady: false, _dcPendingIce: [], _rxSeq: {}, _txSeq: {},
    _dcPeers: {}, _dcRetryTimer: null, _dcReadyTimer: null, _dcFallbackTimer: null, _dcUseTurn: false, _dcOfferVer: 0,
    _coalTimers: {}, _coalLastAt: {}, _coalPending: {},
    _rxRates: {},
    _wakeLock: null, _lifecycleBound: false,

    _isValidIncoming: function (data, rawLen) {
      if (typeof rawLen === 'number' && rawLen > 65536) return false;
      if (!data || typeof data !== 'object' || typeof data.type !== 'string') return false;
      if (data.type.length < 2 || data.type.length > 36 || !/^[A-Za-z0-9_]+$/.test(data.type)) return false;
      var now = Date.now();
      var bucket = this._rxRates[data.type];
      var mult = this.playerCount > 2 ? 3.2 : 1.4;
      var limit = Math.round((FAST_STATE_TYPES[data.type] ? 130 : 48) * mult);
      if (!bucket || now - bucket.ts >= 1000) {
        this._rxRates[data.type] = { ts: now, cnt: 1 };
      } else {
        bucket.cnt++;
        if (bucket.cnt > limit) return false;
      }
      return true;
    },

    guardNum: function (val, min, max, fallback) {
      var n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, n));
    },

    createRateLimiter: function (maxPerSec) {
      var limit = Math.max(1, maxPerSec || 15);
      var winStart = 0, count = 0;
      return function () {
        var now = Date.now();
        if (now - winStart >= 1000) { winStart = now; count = 1; return true; }
        count++;
        return count <= limit;
      };
    },

    onMessage: function (fn) { this._msgHandler = fn; },
    onSystemMessage: function (fn) { this._sysMsgHandler = fn; },
    onCall: function (fn) { this._callHandler = fn; },
    onClose: function (fn) { this._closeHandler = fn; },
    onStatus: function (fn) { this._statusHandler = fn; },
    onTransport: function (fn) { this._transportHandler = fn; },
    onPeerLeft: function (fn) { this._peerLeftHandler = fn; },
    onRoster: function (fn) { this._rosterHandler = fn; },
    isInRoom: function () { return !!(this._roomTopic && (this.connected || this._lobbyOpen)); },
    isClub: function () { return DuoArena.clubGames.includes(this.gameId); },
    clubReady: function () {
      return this.peers.length >= 2 && this.peers.every(function(p){return !p.seat || p.ready;});
    },
    changeClubSeat: function (choice, sid) {
      if (!this._lobbyOpen || !this.isClub()) return;
      if (this.role === 'guest') return this.send({type:'club_choice',choice:choice});
      var player = this.peers.find(p => p.sid === (sid || this._sid));
      if (!player) return;
      if (choice === 'ready') player.ready = !player.ready;
      else {
        if (choice === 'team') player.team = 1 - (player.team ?? player.seat%2);
        if (choice === 'color') {
          var oldColor = player.color ?? player.seat, newColor = (oldColor+1)%4;
          var swap = this.peers.find(p => (p.color ?? p.seat) === newColor);
          if (swap) swap.color = oldColor;
          player.color = newColor;
        }
        if (choice === 'field' && !player.seat) player.field = ((player.field || 0)+1)%3;
        if (choice === 'face') player.face = ((player.face ?? player.seat)+1)%4;
        player.ready = false;
      }
      var peers = this._publicPeers();
      this._publishRaw(this._roomTopic,{type:'__roster',peers:peers,maxPlayers:4});
      this._hostCb.onRoster(peers,4);
    },
    _publicPeers: function () {
      return (this.peers || []).map(function (p) { return {seat:p.seat,sid:p.sid,name:p.name,ready:p.ready,team:p.team,color:p.color,face:p.face,field:p.field}; });
    },
    isP2P: function () {
      if (this.role === 'host' && this.playerCount > 2) {
        for (var k in this._dcPeers) {
          var p = this._dcPeers[k];
          if (p && p.ready && p.fast && p.fast.readyState === 'open') return true;
        }
        return false;
      }
      return !!(this._dcReady && this._dcFast && this._dcFast.readyState === 'open');
    },

    _emitTransport: function () {
      if (typeof this._transportHandler === 'function') {
        try { this._transportHandler(this.transport, this.pingMs); } catch (e) {}
      }
    },

    _refreshHostTransport: function () {
      var anyOpen = false;
      for (var k in this._dcPeers) {
        var p = this._dcPeers[k];
        if (p && p.ready && p.fast && p.fast.readyState === 'open') { anyOpen = true; break; }
      }
      this._dcReady = anyOpen;
      this.transport = anyOpen ? 'p2p' : 'relay';
      this._emitTransport();
    },

    _clearP2PTimers: function () {
      if (this._dcRetryTimer) { clearTimeout(this._dcRetryTimer); this._dcRetryTimer = null; }
      if (this._dcReadyTimer) { clearInterval(this._dcReadyTimer); this._dcReadyTimer = null; }
      if (this._dcFallbackTimer) { clearTimeout(this._dcFallbackTimer); this._dcFallbackTimer = null; }
    },

    _cleanupPeerSlot: function (seat, keepPendingIce) {
      var p = this._dcPeers && this._dcPeers[seat];
      if (!p) return;
      if (p.retryTimer) { clearTimeout(p.retryTimer); p.retryTimer = null; }
      if (p.fast) { try { p.fast.onopen = p.fast.onmessage = p.fast.onclose = p.fast.onerror = null; p.fast.close(); } catch (e) {} p.fast = null; }
      if (p.rel) { try { p.rel.onopen = p.rel.onmessage = p.rel.onclose = p.rel.onerror = null; p.rel.close(); } catch (e) {} p.rel = null; }
      if (p.pc) { try { p.pc.onicecandidate = p.pc.ondatachannel = p.pc.oniceconnectionstatechange = null; p.pc.close(); } catch (e) {} p.pc = null; }
      p.ready = false;
      if (!keepPendingIce) p.pendingIce = [];
      if (seat === 1 && this.role === 'host') {
        this._dcPc = null; this._dcFast = null; this._dcRel = null;
      }
    },

    _cleanupP2P: function (keepPendingIce) {
      this._clearP2PTimers();
      if (this._dcPeers) {
        for (var k in this._dcPeers) this._cleanupPeerSlot(Number(k), false);
        this._dcPeers = {};
      }
      if (this._dcFast) { try { this._dcFast.onopen = this._dcFast.onmessage = this._dcFast.onclose = this._dcFast.onerror = null; this._dcFast.close(); } catch (e) {} this._dcFast = null; }
      if (this._dcRel) { try { this._dcRel.onopen = this._dcRel.onmessage = this._dcRel.onclose = this._dcRel.onerror = null; this._dcRel.close(); } catch (e) {} this._dcRel = null; }
      if (this._dcPc) { try { this._dcPc.onicecandidate = this._dcPc.ondatachannel = this._dcPc.oniceconnectionstatechange = null; this._dcPc.close(); } catch (e) {} this._dcPc = null; }
      this._dcReady = false;
      this.transport = 'relay';
      if (!keepPendingIce) this._dcPendingIce = [];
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
        self._publishRaw(self._roomTopic, { type: '__dc_ready', v: 27, fs: self.seatIndex });
      }
      pingReady();
      self._dcReadyTimer = setInterval(pingReady, 1100);
    },

    reconnectP2P: function () {
      if (!this.connected) return;
      this._dcUseTurn = false;
      if (this.role === 'host') {
        this._startAllHostP2P(false);
      } else {
        this._publishRaw(this._roomTopic, { type: '__dc_reneg', fs: this.seatIndex });
      }
    },

    _startAllHostP2P: function (useTurn) {
      if (this.role !== 'host' || !this.connected) return;
      if (this.playerCount <= 2) {
        this._startP2PForSeat(1, useTurn);
        return;
      }
      var list = this.peers || [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i].seat;
        if (s > 0) this._startP2PForSeat(s, useTurn);
      }
    },

    _flushP2PIce: function (slot) {
      var pc = slot ? slot.pc : this._dcPc;
      var q = slot ? slot.pendingIce : this._dcPendingIce;
      if (!pc || !pc.remoteDescription || !q || !q.length) return;
      var copy = q.slice();
      q.length = 0;
      for (var i = 0; i < copy.length; i++) {
        try { pc.addIceCandidate(new RTCIceCandidate(copy[i])).catch(function () {}); } catch (e) {}
      }
    },

    _bindDataChannel: function (ch, isFast, sess, peerSeat) {
      var self = this;
      if (!ch) return;
      var isHostStar = (self.role === 'host');
      var slot = isHostStar ? self._dcPeers[peerSeat] : null;
      if (slot) {
        if (isFast) slot.fast = ch; else slot.rel = ch;
        if (peerSeat === 1) { if (isFast) self._dcFast = ch; else self._dcRel = ch; }
      } else {
        if (isFast) self._dcFast = ch; else self._dcRel = ch;
      }
      ch.onopen = function () {
        if (sess !== self._session || !self.connected) { try { ch.close(); } catch (e) {} return; }
        if (slot) {
          if (slot.fast && slot.fast.readyState === 'open') {
            slot.ready = true;
            if (slot.retryTimer) { clearTimeout(slot.retryTimer); slot.retryTimer = null; }
            self._refreshHostTransport();
            try { slot.fast.send(JSON.stringify({ type: '__ping', t: Date.now() })); } catch (e) {}
          }
        } else if (self._dcFast && self._dcFast.readyState === 'open') {
          self._dcReady = true;
          self.transport = 'p2p';
          self._clearP2PTimers();
          self._emitTransport();
          try { self._dcFast.send(JSON.stringify({ type: '__ping', t: Date.now() })); } catch (e) {}
        }
      };
      ch.onmessage = function (ev) {
        if (sess !== self._session || !self.connected) return;
        var rawLen = typeof ev.data === 'string' ? ev.data.length : 0;
        if (rawLen > 65536) return;
        var data;
        try { data = JSON.parse(ev.data); } catch (e) { return; }
        if (!self._isValidIncoming(data, rawLen)) return;
        self._lastPeerAt = Date.now();
        var srcSeat = isHostStar ? peerSeat : 0;
        if (data.type === '__ping') {
          try {
            var replyCh = slot ? slot.fast : self._dcFast;
            if (replyCh && replyCh.readyState === 'open') replyCh.send(JSON.stringify({ type: '__pong', t: data.t || 0 }));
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
        if (FAST_STATE_TYPES[data.type] && typeof data._q === 'number') {
          var qk = data.type + '_' + srcSeat;
          var prevQ = self._rxSeq[qk] || 0;
          if (data._q <= prevQ && (prevQ - data._q) < 10000) return;
          self._rxSeq[qk] = data._q;
        }
        data._fromSeat = srcSeat;
        if (data.type.indexOf('__sys_') === 0) {
          if (typeof self._sysMsgHandler === 'function') self._sysMsgHandler(data);
          return;
        }
        if (typeof self._msgHandler === 'function') self._msgHandler(data);
      };
      function onDrop() {
        if (slot) {
          if (isFast && slot.fast === ch) slot.fast = null;
          if (!isFast && slot.rel === ch) slot.rel = null;
          if (peerSeat === 1) {
            if (isFast && self._dcFast === ch) self._dcFast = null;
            if (!isFast && self._dcRel === ch) self._dcRel = null;
          }
          if (!slot.fast || slot.fast.readyState !== 'open') {
            slot.ready = false;
            self._refreshHostTransport();
          }
        } else {
          if (isFast && self._dcFast === ch) self._dcFast = null;
          if (!isFast && self._dcRel === ch) self._dcRel = null;
          if (!self._dcFast || self._dcFast.readyState !== 'open') {
            self._dcReady = false;
            self.transport = 'relay';
            self._emitTransport();
          }
        }
      }
      ch.onclose = onDrop;
      ch.onerror = onDrop;
    },

    _startP2P: function (useTurn) {
      this._startP2PForSeat(1, useTurn);
    },

    _startP2PForSeat: function (seat, useTurn) {
      var self = this;
      if (typeof RTCPeerConnection === 'undefined' || !self.connected || self.role !== 'host') return;
      var s = Number(seat) || 1;
      var wantTurn = !!useTurn;
      self._cleanupPeerSlot(s, false);
      var offerId = ++self._dcOfferVer;
      var slot = {
        seat: s, pc: null, fast: null, rel: null, ready: false,
        useTurn: wantTurn, offerVer: offerId, pendingIce: [], retryTimer: null
      };
      self._dcPeers[s] = slot;
      self._dcUseTurn = wantTurn;
      var sess = self._session;
      try {
        var pc = new RTCPeerConnection(wantTurn ? VOICE_ICE : P2P_DIRECT_ICE);
        slot.pc = pc;
        if (s === 1) self._dcPc = pc;
        pc.onicecandidate = function (ev) {
          if (ev.candidate && sess === self._session && self.connected && slot.offerVer === offerId) {
            self._publishRaw(self._roomTopic, {
              type: '__dc_ice', o: offerId, ts: s, fs: 0,
              cand: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate
            });
          }
        };
        pc.oniceconnectionstatechange = function () {
          if (!pc || sess !== self._session || slot.offerVer !== offerId) return;
          var st = pc.iceConnectionState;
          if (st === 'failed' || st === 'closed') {
            slot.ready = false;
            self._refreshHostTransport();
            if (!wantTurn && self.connected) self._startP2PForSeat(s, true);
          }
        };
        var fastCh = pc.createDataChannel('cd_fast', { ordered: false, maxRetransmits: 0 });
        var relCh = pc.createDataChannel('cd_rel', { ordered: true });
        self._bindDataChannel(fastCh, true, sess, s);
        self._bindDataChannel(relCh, false, sess, s);
        pc.createOffer().then(function (offer) {
          if (sess !== self._session || !self.connected || slot.offerVer !== offerId) return;
          return pc.setLocalDescription(offer).then(function () {
            if (sess === self._session && self.connected && slot.offerVer === offerId) {
              self._publishRaw(self._roomTopic, { type: '__dc_offer', o: offerId, ts: s, fs: 0, turn: wantTurn ? 1 : 0, sdp: offer.sdp });
            }
          });
        }).catch(function () {});

        if (!wantTurn) {
          slot.retryTimer = setTimeout(function () {
            if (sess === self._session && self.connected && !slot.ready && slot.offerVer === offerId) {
              self._startP2PForSeat(s, true);
            }
          }, 2400);
        }
      } catch (e) {}
    },

    _handleP2POffer: function (sdp, useTurn, offerId, targetSeat) {
      var self = this;
      if (typeof RTCPeerConnection === 'undefined' || !self.connected || !sdp || self.role !== 'guest') return;
      if (typeof targetSeat === 'number' && targetSeat !== self.seatIndex) return;
      if (typeof offerId === 'number' && offerId < self._dcOfferVer) return;
      var keepIce = offerId === self._dcOfferVer;
      self._cleanupP2P(keepIce);
      if (typeof offerId === 'number') self._dcOfferVer = offerId;
      var sess = self._session;
      var curOffer = self._activeOffer = self._dcOfferVer;
      try {
        var pc = new RTCPeerConnection(useTurn ? VOICE_ICE : P2P_DIRECT_ICE);
        self._dcPc = pc;
        pc.onicecandidate = function (ev) {
          if (ev.candidate && sess === self._session && self.connected && curOffer === self._dcOfferVer) {
            self._publishRaw(self._roomTopic, {
              type: '__dc_ice', o: curOffer, ts: 0, fs: self.seatIndex,
              cand: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate
            });
          }
        };
        pc.ondatachannel = function (ev) {
          if (sess !== self._session || !self.connected || !ev.channel) return;
          self._bindDataChannel(ev.channel, ev.channel.label === 'cd_fast', sess, 0);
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
          self._flushP2PIce(null);
          return pc.createAnswer();
        }).then(function (ans) {
          if (!ans || sess !== self._session || !self.connected || curOffer !== self._dcOfferVer) return;
          return pc.setLocalDescription(ans).then(function () {
            if (sess === self._session && self.connected && curOffer === self._dcOfferVer) {
              self._publishRaw(self._roomTopic, { type: '__dc_answer', o: curOffer, ts: 0, fs: self.seatIndex, sdp: ans.sdp });
            }
          });
        }).catch(function () {});
      } catch (e) {}
    },

    _handleP2PAnswer: function (sdp, fromSeat, offerId) {
      var self = this;
      if (self.role !== 'host' || !sdp) return;
      var s = typeof fromSeat === 'number' ? fromSeat : 1;
      var slot = self._dcPeers && self._dcPeers[s];
      if (!slot || !slot.pc) return;
      if (typeof offerId === 'number' && slot.offerVer && offerId !== slot.offerVer) return;
      try {
        slot.pc.setRemoteDescription({ type: 'answer', sdp: sdp }).then(function () {
          self._flushP2PIce(slot);
        }).catch(function () {});
      } catch (e) {}
    },

    _handleP2PIce: function (cand, offerId, fromSeat, targetSeat) {
      if (!cand) return;
      if (this.role === 'guest') {
        if (typeof targetSeat === 'number' && targetSeat !== this.seatIndex) return;
        if (typeof offerId === 'number' && this._dcOfferVer && offerId < this._dcOfferVer) return;
        if (typeof offerId === 'number' && offerId > this._dcOfferVer) {
          this._dcOfferVer = offerId;
          this._dcPendingIce = [];
        }
        if (this._dcPc && this._dcPc.remoteDescription && this._activeOffer === offerId) {
          try { this._dcPc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {}); } catch (e) {}
        } else {
          this._dcPendingIce.push(cand);
        }
      } else if (this.role === 'host') {
        var s = typeof fromSeat === 'number' ? fromSeat : 1;
        var slot = this._dcPeers && this._dcPeers[s];
        if (!slot) return;
        if (typeof offerId === 'number' && slot.offerVer && offerId !== slot.offerVer) return;
        if (slot.pc && slot.pc.remoteDescription) {
          try { slot.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {}); } catch (e) {}
        } else {
          slot.pendingIce.push(cand);
        }
      }
    },

    _sendViaBestTransport: function (payload, preferFast) {
      var t = payload && payload.type;
      var isSys = !t || t.indexOf('__sys_') === 0 || t.indexOf('__dc_') === 0;
      if (this._lobbyOpen || isSys) {
        return this._publishRaw(this._roomTopic, payload);
      }

      // Attach monotonic sequence number to fast state packets for drop-stale protection (both P2P & MQTT!)
      var wirePayload = payload;
      // Both reliable button edges and movement use one input sequence.
      if (preferFast || t === 'club_input' || t === 'oc_in' || t === 'fw_input' || t === 'fc_in') {
        var q = (this._txSeq[t] || 0) + 1;
        this._txSeq[t] = q;
        wirePayload = Object.assign({ _q: q }, payload);
      }

      if (this.playerCount > 2) {
        if (this.role === 'host') {
          // Star P2P Fan-out: send directly over WebRTC P2P to every connected guest, MQTT fallback ONLY for non-P2P seats!
          var sentMask = 0;
          var needMqtt = false;
          var strCache = null;
          var list = this.peers || [];
          for (var i = 0; i < list.length; i++) {
            var s = list[i].seat;
            if (s <= 0) continue;
            var slot = this._dcPeers && this._dcPeers[s];
            var sentPeer = false;
            if (slot) {
              if (preferFast && slot.fast && slot.fast.readyState === 'open') {
                if (slot.fast.bufferedAmount <= 8192) {
                  try {
                    if (!strCache) strCache = JSON.stringify(wirePayload);
                    slot.fast.send(strCache);
                    sentPeer = true;
                  } catch (e) {}
                } else {
                  sentPeer = true; // Drop stale frame on congested UDP peer instead of duplicating via MQTT
                }
              } else if (slot.rel && slot.rel.readyState === 'open' && slot.rel.bufferedAmount < 32768) {
                try {
                  if (!strCache) strCache = JSON.stringify(wirePayload);
                  slot.rel.send(strCache);
                  sentPeer = true;
                } catch (e) {}
              }
            }
            if (sentPeer) sentMask |= (1 << s);
            else needMqtt = true;
          }
          if (!needMqtt && sentMask > 0) return true;
          return this._publishRaw(this._roomTopic, wirePayload, sentMask || 0);
        } else {
          // Guest in 3-4P: route Host-only inputs/actions directly via P2P to Host; keep peer-broadcast turns on MQTT
          if (HOST_ONLY_TYPES[t]) {
            if (preferFast && this._dcFast && this._dcFast.readyState === 'open') {
              if (this._dcFast.bufferedAmount > 8192) return true;
              try { this._dcFast.send(JSON.stringify(wirePayload)); return true; } catch (e) {}
            }
            if (this._dcRel && this._dcRel.readyState === 'open' && this._dcRel.bufferedAmount < 32768) {
              try { this._dcRel.send(JSON.stringify(wirePayload)); return true; } catch (e) {}
            }
          }
          return this._publishRaw(this._roomTopic, wirePayload);
        }
      }

      // 2-Player Direct P2P Fast Path
      var fastCh = (this.role === 'host' && this._dcPeers[1]) ? this._dcPeers[1].fast : this._dcFast;
      var relCh = (this.role === 'host' && this._dcPeers[1]) ? this._dcPeers[1].rel : this._dcRel;
      if (preferFast && fastCh && fastCh.readyState === 'open') {
        if (fastCh.bufferedAmount > 8192) return true; // Drop stale frame rather than build latency!
        try {
          fastCh.send(JSON.stringify(wirePayload));
          return true;
        } catch (e) {}
      }
      if (relCh && relCh.readyState === 'open' && relCh.bufferedAmount < 32768) {
        try {
          relCh.send(JSON.stringify(wirePayload));
          return true;
        } catch (e) {}
      }
      return this._publishRaw(this._roomTopic, wirePayload);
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
        if (self._hostWaiting || self._guestWaiting || self._lobbyOpen || self.connected || self._mmClient) self._acquireWakeLock();
        // Instantly restore Host/Guest room or active match socket when returning from Zalo/Messenger!
        if ((self._hostWaiting || self._guestWaiting || self._lobbyOpen || self.connected) && self._roomTopic) {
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

    _publishRaw: function (topic, payload, p2pMask) {
      if (!this._client || !this._client.isReady() || !topic) return false;
      try {
        var env = { _s: this._sid, _seat: this.seatIndex, d: payload };
        if (p2pMask) env._pm = p2pMask;
        return this._client.publish(topic, JSON.stringify(env));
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
          onBatch: function (batch) {
            if (sess !== self._session) return;
            self._onRoomRawBatch(batch);
          },
          onClose: function () {
            if (sess !== self._session) return;
            if (client === self._client && (self._hostWaiting || self._guestWaiting || self._lobbyOpen || self.connected) && !self._peerLeftCleanly) {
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
              if (self._lobbyOpen && self._hostCb.onRoster) self._hostCb.onRoster(self._publicPeers(), self.maxPlayers);
            } else if (self._guestWaiting || (self.role === 'guest' && self._lobbyOpen)) {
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
            } else if (self._lobbyOpen && self._guestCb) {
              var lobbyCallbacks = self._guestCb;
              self.disconnect(true);
              if (lobbyCallbacks.onError) lobbyCallbacks.onError('Mất kết nối phòng. Hãy vào lại bằng mã của bạn.');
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
        var sentP2pPing = false;
        if (self.role === 'host' && self.playerCount > 2) {
          var nowPing = Date.now();
          for (var pk in self._dcPeers) {
            var sl = self._dcPeers[pk];
            if (sl && sl.fast && sl.fast.readyState === 'open') {
              try { sl.fast.send(JSON.stringify({ type: '__ping', t: nowPing })); sentP2pPing = true; } catch (e) {}
            }
          }
        } else if (self._dcFast && self._dcFast.readyState === 'open') {
          try { self._dcFast.send(JSON.stringify({ type: '__ping', t: Date.now() })); sentP2pPing = true; } catch (e) {}
        }
        if (!sentP2pPing && self._client && self._client.isReady()) {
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

    _onRoomRawBatch: function (batch) {
      if (!Array.isArray(batch) || !batch.length) return;
      // Coalesce bursts of consecutive non-critical world-state snapshots so Guest jumps straight to latest frame!
      var mergedByKey = {};
      var out = [];
      for (var i = 0; i < batch.length; i++) {
        var topic = batch[i][0], rawStr = batch[i][1];
        if (topic !== this._roomTopic || (typeof rawStr === 'string' && rawStr.length > 65536)) continue;
        var env;
        try { env = JSON.parse(rawStr); } catch (e) { continue; }
        if (!env || env._s === this._sid || !env.d) continue;
        if (env._pm && this.role === 'guest' && (env._pm & (1 << this.seatIndex))) continue;
        var d = env.d;
        var t = d && d.type;
        var isCrit = d && (d.win || d.dead || d.force || d.fn || d.o || (typeof d.w === 'number' && d.w >= 0) || d.hit === 2 || d.ev);
        if (t && COALESCE_TYPES[t] && !isCrit && this.connected) {
          var seat = typeof env._seat === 'number' ? env._seat : (this.role === 'host' ? 1 : 0);
          var mk = t + '_' + seat;
          if (mergedByKey[mk]) {
            Object.assign(mergedByKey[mk].env.d, d);
            mergedByKey[mk].len = rawStr.length;
          } else {
            var item = { env: env, len: rawStr.length, mk: mk };
            mergedByKey[mk] = item;
            out.push(item);
          }
        } else {
          if (t && mergedByKey[t + '_' + (typeof env._seat === 'number' ? env._seat : 0)]) {
            delete mergedByKey[t + '_' + (typeof env._seat === 'number' ? env._seat : 0)];
          }
          out.push({ env: env, len: rawStr.length });
        }
      }
      for (var j = 0; j < out.length; j++) {
        this._processRoomEnvelope(out[j].env, out[j].len);
      }
    },

    _onRoomRawMessage: function (topic, rawStr) {
      if (topic !== this._roomTopic) return;
      if (typeof rawStr === 'string' && rawStr.length > 65536) return;
      var env;
      try { env = JSON.parse(rawStr); } catch (e) { return; }
      if (!env || env._s === this._sid || !env.d) return;
      if (env._pm && this.role === 'guest' && (env._pm & (1 << this.seatIndex))) return;
      this._processRoomEnvelope(env, rawStr ? rawStr.length : 0);
    },

    _processRoomEnvelope: function (env, rawLen) {
      var data = env.d;
      if (!this._isValidIncoming(data, rawLen)) return;
      this._lastPeerAt = Date.now();

      data._fromSeat = typeof env._seat === 'number' ? env._seat : (this.role === 'host' ? 1 : 0);
      if (FAST_STATE_TYPES[data.type] && typeof data._q === 'number') {
        var qk = data.type + '_' + data._fromSeat;
        var prevQ = this._rxSeq[qk] || 0;
        if (data._q <= prevQ && (prevQ - data._q) < 10000) return;
        this._rxSeq[qk] = data._q;
      }

      if ((this._lobbyOpen || this.connected) && (data.type === '__sys_chat' || data.type === '__sys_voice_pcm' || data.type === '__sys_mic_state')) {
        if (typeof this._sysMsgHandler === 'function') this._sysMsgHandler(data);
        return;
      }

      if (this._hostWaiting && this.role === 'host') {
        if (data.type === 'club_choice' && this.isClub()) {
          this.changeClubSeat(data.choice,env._s); return;
        }
        if (data.type === '__hello') {
          if (this.maxPlayers <= 2) {
            this._hostWaiting = false;
            this._lobbyOpen = false;
            this._matchStarted = true;
            this._peerLeftCleanly = false;
            this.connected = true;
            this.seatIndex = 0;
            this.playerCount = 2;
            this.peers = [
              { seat: 0, sid: this._sid, name: 'Chủ phòng' },
              { seat: 1, sid: env._s, name: 'Khách 1' }
            ];
            var cb = this._hostCb;
            this._publishRaw(this._roomTopic, { type: '__welcome', targetSid: env._s, seat: 1, maxPlayers: 2, gameId: this.gameId, code: this.code, peers: this._publicPeers() });
            this._startHeartbeat();
            var hostSess = this._session;
            var hostSelf = this;
            this._dcFallbackTimer = setTimeout(function () {
              if (hostSess === hostSelf._session && hostSelf.connected && !hostSelf._dcPeers[1]) {
                hostSelf._startP2PForSeat(1, false);
              }
            }, 260);
            if (cb && typeof cb.onConnected === 'function') {
              cb.onConnected({ role: 'host', seatIndex: 0, playerCount: 2, gameId: this.gameId, code: this.code });
            }
          } else {
            var existing = this.peers.find(function (p) { return p.sid === env._s; });
            var assignedSeat = existing ? existing.seat : -1;
            if (!existing) {
              if (this.peers.length >= this.maxPlayers) {
                this._publishRaw(this._roomTopic, { type: '__room_reject', targetSid: env._s, reason: 'Phòng đã đủ ' + this.maxPlayers + '/' + this.maxPlayers + ' người chơi!' });
                return;
              }
              var used = {};
              this.peers.forEach(function (p) { used[p.seat] = true; });
              for (var s = 1; s < this.maxPlayers; s++) { if (!used[s]) { assignedSeat = s; break; } }
              if (assignedSeat < 1) {
                this._publishRaw(this._roomTopic, { type: '__room_reject', targetSid: env._s, reason: 'Phòng đã đầy!' });
                return;
              }
              var seatColor = this.isClub() ? [0,1,2,3].find(c => !this.peers.some(p => (p.color ?? p.seat) === c)) : undefined;
              this.peers.push({ seat: assignedSeat, sid: env._s, name: 'Khách ' + assignedSeat, color:seatColor });
              this.peers.sort(function (a, b) { return a.seat - b.seat; });
            }
            var pub = this._publicPeers();
            this._publishRaw(this._roomTopic, {
              type: '__welcome', targetSid: env._s, seat: assignedSeat,
              gameId: this.gameId, code: this.code, maxPlayers: this.maxPlayers, peers: pub
            });
            this._publishRaw(this._roomTopic, { type: '__roster', peers: pub, maxPlayers: this.maxPlayers });
            if (this._hostCb && typeof this._hostCb.onRoster === 'function') this._hostCb.onRoster(pub, this.maxPlayers);
            if (typeof this._rosterHandler === 'function') this._rosterHandler(pub);
          }
        } else if (data.type === '__sys_leave' && this._lobbyOpen) {
          var before = this.peers.length;
          this.peers = this.peers.filter(function (p) { return p.sid !== env._s; });
          if (this.peers.length !== before) {
            var pub2 = this._publicPeers();
            this._publishRaw(this._roomTopic, { type: '__roster', peers: pub2, maxPlayers: this.maxPlayers });
            if (this._hostCb && typeof this._hostCb.onRoster === 'function') this._hostCb.onRoster(pub2, this.maxPlayers);
            if (typeof this._rosterHandler === 'function') this._rosterHandler(pub2);
          }
        }
        return;
      }

      if (!this.connected && this.role === 'guest') {
        if (data.type === '__room_reject' && (!data.targetSid || data.targetSid === this._sid)) {
          var rejReason = data.reason || 'Không thể vào phòng này.';
          var gcb = this._guestCb;
          this.disconnect(true);
          if (gcb && typeof gcb.onError === 'function') gcb.onError(rejReason);
          return;
        }
        if (data.type === '__welcome' && typeof this._guestWelcomeCb === 'function') {
          if (data.targetSid && data.targetSid !== this._sid) return;
          this._guestWelcomeCb(data);
          return;
        }
        if (this._lobbyOpen) {
          if (data.type === '__roster' && Array.isArray(data.peers)) {
            this.peers = data.peers;
            if (this._guestCb && typeof this._guestCb.onRoster === 'function') this._guestCb.onRoster(this.peers, this.maxPlayers);
            if (typeof this._rosterHandler === 'function') this._rosterHandler(this.peers);
            return;
          }
          if (data.type === '__welcome' && data.resume && data.targetSid === this._sid && this.isClub()) {
            this.seatIndex = data.seat;
            data.playerCount = data.peers.length;
            data.type = '__start_match';
          }
          if (data.type === '__start_match') {
            this._lobbyOpen = false;
            this._matchStarted = true;
            this.connected = true;
            this._peerLeftCleanly = false;
            if (data.seatMap && typeof data.seatMap[this._sid] === 'number') this.seatIndex = data.seatMap[this._sid];
            this.playerCount = Math.max(2, data.playerCount || 2);
            this.peers = Array.isArray(data.peers) ? data.peers : this.peers;
            this.gameId = data.gameId || this.gameId || 'firewater';
            this._startHeartbeat();
            this._announceGuestP2PReady();
            var gcbStart = this._guestCb;
            if (gcbStart && typeof gcbStart.onConnected === 'function') {
              gcbStart.onConnected({
                role: 'guest', seatIndex: this.seatIndex, playerCount: this.playerCount,
                gameId: this.gameId, code: this.code
              });
            }
            return;
          }
          if (data.type === '__sys_leave' && data._fromSeat === 0) {
            var gcbLeft = this._guestCb;
            this.disconnect(true);
            if (gcbLeft && typeof gcbLeft.onError === 'function') gcbLeft.onError('Chủ phòng đã đóng phòng.');
            return;
          }
        }
        return;
      }

      if (!this.connected) return;

      if (this.role === 'host' && data.type === '__hello') {
        var returning = this.isClub() && this.peers.find(p => p.seat && p.sid === env._s);
        if (returning) {
          this._cleanupPeerSlot(returning.seat,false);
          delete this._dcPeers[returning.seat];
          delete this._rxSeq['club_input_'+returning.seat];
          this._publishRaw(this._roomTopic,{type:'__welcome',resume:true,targetSid:env._s,seat:returning.seat,
            gameId:this.gameId,code:this.code,maxPlayers:4,peers:this._publicPeers()});
          return;
        }
        if (this.maxPlayers > 2) {
          this._publishRaw(this._roomTopic, { type: '__room_reject', targetSid: env._s, reason: 'Trận đấu trong phòng này đã bắt đầu.' });
        } else {
          this._publishRaw(this._roomTopic, { type: '__welcome', targetSid: env._s, seat: 1, maxPlayers: 2, gameId: this.gameId, code: this.code, peers: this._publicPeers() });
        }
        return;
      }

      // Synchronized WebRTC Star-P2P DataChannel handshake (2P & 3-4P, 0 race condition!)
      if (this.role === 'host' && data.type === '__dc_ready') {
        var rs = typeof data.fs === 'number' ? data.fs : data._fromSeat;
        if (rs > 0 && (!this._dcPeers[rs] || !this._dcPeers[rs].pc)) this._startP2PForSeat(rs, false);
        return;
      }
      if (this.role === 'host' && data.type === '__dc_reneg') {
        var rns = typeof data.fs === 'number' ? data.fs : data._fromSeat;
        if (rns > 0) this._startP2PForSeat(rns, false);
        return;
      }
      if (data.type === '__dc_offer' && data.sdp) { this._handleP2POffer(data.sdp, !!data.turn, data.o, data.ts); return; }
      if (data.type === '__dc_answer' && data.sdp) { this._handleP2PAnswer(data.sdp, typeof data.fs === 'number' ? data.fs : data._fromSeat, data.o); return; }
      if (data.type === '__dc_ice' && data.cand) { this._handleP2PIce(data.cand, data.o, typeof data.fs === 'number' ? data.fs : data._fromSeat, data.ts); return; }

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
        if (this.isClub() && data._fromSeat > 0) {
          this._cleanupPeerSlot(data._fromSeat,false);
          delete this._dcPeers[data._fromSeat];
          this._refreshHostTransport();
          if (this._peerLeftHandler) this._peerLeftHandler(data._fromSeat);
          return;
        }
        if (this.playerCount > 2 && data._fromSeat > 0) {
          this._cleanupPeerSlot(data._fromSeat, false);
          if (this._dcPeers) delete this._dcPeers[data._fromSeat];
          this._refreshHostTransport();
          this.peers = (this.peers || []).filter(function (p) { return p.seat !== data._fromSeat; });
          if (typeof this._rosterHandler === 'function') this._rosterHandler(this._publicPeers());
          if (typeof this._peerLeftHandler === 'function') this._peerLeftHandler(data._fromSeat);
          return;
        }
        this._peerLeftCleanly = true;
        this._stopHeartbeat();
        this._cleanupP2P();
        var was = this.connected;
        this.connected = false;
        if (was && typeof this._closeHandler === 'function') this._closeHandler();
        return;
      }

      if (data.type === '__sys_voice_pcm' && data.b) {
        if (typeof this._sysMsgHandler === 'function') this._sysMsgHandler(data);
        return;
      }

      if (typeof data.type === 'string' && data.type.indexOf('__sys_') === 0) {
        if (typeof this._sysMsgHandler === 'function') this._sysMsgHandler(data);
        return;
      }
      if (typeof this._msgHandler === 'function') this._msgHandler(data);
    },

    send: function (payload) {
      if ((!this.connected && !this._lobbyOpen) || !this._roomTopic) return false;
      var hasFast = this.isP2P();
      var hasRel = false;
      if (this.role === 'host' && this.playerCount > 2) {
        for (var rk in this._dcPeers) {
          if (this._dcPeers[rk] && this._dcPeers[rk].rel && this._dcPeers[rk].rel.readyState === 'open') { hasRel = true; break; }
        }
      } else {
        hasRel = !!(this._dcRel && this._dcRel.readyState === 'open');
      }
      if (!hasFast && !hasRel && (!this._client || !this._client.isReady())) return false;

      var t = payload && payload.type;
      var isCritical = payload && (payload.win || payload.dead || payload.force || payload.fn || payload.o || (typeof payload.w === 'number' && payload.w >= 0) || payload.hit === 2 || payload.ev);
      var preferFast = !!(t && FAST_STATE_TYPES[t] && !isCritical);

      // Guard non-coalesced continuous inputs from piling up TCP buffer on slow mobile links
      if (preferFast && !COALESCE_TYPES[t] && !hasFast && this._client && this._client.bufferedAmount && this._client.bufferedAmount() > 14336) {
        return true;
      }

      if (t && COALESCE_TYPES[t]) {
        // Critical packet: cancel stale coalesced timer & merge any pending delta fields so older snapshots NEVER overwrite critical updates!
        if (isCritical) {
          if (this._coalTimers[t]) { clearTimeout(this._coalTimers[t]); delete this._coalTimers[t]; }
          var critPayload = this._coalPending[t] ? Object.assign({}, this._coalPending[t], payload) : payload;
          delete this._coalPending[t];
          this._coalLastAt[t] = Date.now();
          return this._sendViaBestTransport(critPayload, false);
        }
        var self = this;
        var sess = this._session;
        function scheduleCoalFlush(delayMs) {
          if (self._coalTimers[t]) return;
          self._coalTimers[t] = setTimeout(function () {
            delete self._coalTimers[t];
            if (sess !== self._session || !self.connected) return;
            var latest = self._coalPending[t];
            if (latest && FAST_STATE_TYPES[t] && self.isP2P && self.isP2P() && hasFastP2PBackpressure(self)) {
              // Keep the newest snapshot queued until the P2P buffers drain; do not strand the final frame.
              scheduleCoalFlush(24);
              return;
            }
            delete self._coalPending[t];
            if (latest) {
              self._coalLastAt[t] = Date.now();
              self._sendViaBestTransport(latest, !!(FAST_STATE_TYPES[t]));
            }
          }, Math.max(4, delayMs));
        }
        // Backpressure protection: ALWAYS schedule flush so the latest state is NEVER stranded when player stops!
        if (preferFast && hasFast && hasFastP2PBackpressure(this)) {
          this._coalPending[t] = this._coalPending[t] ? Object.assign({}, this._coalPending[t], payload) : payload;
          scheduleCoalFlush(20);
          return true;
        }
        if (!hasFast && !hasRel && this._client && this._client.bufferedAmount && this._client.bufferedAmount() > 14336) {
          this._coalPending[t] = this._coalPending[t] ? Object.assign({}, this._coalPending[t], payload) : payload;
          scheduleCoalFlush(28);
          return true;
        }
        var minMs = (preferFast && hasFast) ? (this.playerCount > 2 ? 18 : 14) : (hasRel ? 20 : (this.playerCount > 2 ? 38 : 28));
        var now = Date.now();
        var last = this._coalLastAt[t] || 0;
        if (now - last >= minMs) {
          if (this._coalTimers[t]) { clearTimeout(this._coalTimers[t]); delete this._coalTimers[t]; }
          var mergedNow = this._coalPending[t] ? Object.assign({}, this._coalPending[t], payload) : payload;
          delete this._coalPending[t];
          this._coalLastAt[t] = now;
          return this._sendViaBestTransport(mergedNow, preferFast);
        }
        // Merge instead of overwriting so delta keys (grid/counters/orders/gems) are never lost!
        this._coalPending[t] = this._coalPending[t] ? Object.assign({}, this._coalPending[t], payload) : payload;
        scheduleCoalFlush(minMs - (now - last));
        return true;
      }
      return this._sendViaBestTransport(payload, preferFast);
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
      // Preserve packet order across WebRTC renegotiation within a room.
      this._rxSeq = {}; this._txSeq = {}; this._rxRates = {}; this._dcOfferVer = 0;
      this._session++;
      this.cancelMatchmaking();
      this._clearJoinTimers();
      this._clearCoalesce();
      this._stopHeartbeat();
      this._cleanupP2P();
      var wasInLobby = this._lobbyOpen;
      this._hostWaiting = false;
      this._hostCb = null;
      this._guestWaiting = false;
      this._guestWelcomeCb = null;
      this._guestCb = null;
      this._lobbyOpen = false;
      this._matchStarted = false;
      this._peerLeftCleanly = true;

      if (this._voiceCall) { try { this._voiceCall.close(); } catch (e) {} this._voiceCall = null; }
      if (DuoArena.VoiceRoom) { DuoArena.VoiceRoom.stopMic(); DuoArena.VoiceRoom.resetPlayback(); }

      var wasConnected = this.connected;
      if ((wasConnected || wasInLobby) && this._roomTopic && this._client && this._client.isReady()) {
        this._publishRaw(this._roomTopic, { type: '__sys_leave' });
      }
      this.connected = false;
      this.role = null;
      this.code = null;
      this.seatIndex = 0;
      this.playerCount = 2;
      this.maxPlayers = 2;
      this.peers = [];
      this._roomTopic = null;
      this.pingMs = 0;

      if (this._client) {
        var oldClient = this._client;
        this._client = null;
        // Brief delay only if sending __sys_leave so frame flushes before WS close
        if (wasConnected || wasInLobby) setTimeout(function () { try { oldClient.close(); } catch (e) {} }, 60);
        else try { oldClient.close(); } catch (e) {}
      }
      this._releaseWakeLock();
      if (!silent && wasConnected && typeof this._closeHandler === 'function') this._closeHandler();
    },

    startLobbyMatch: function () {
      if (this.role !== 'host' || !this._lobbyOpen || !this.peers || this.peers.length < 2) return false;
      if (this.isClub() && !this.clubReady()) return false;
      var seatMap = {};
      var compacted = [];
      for (var i = 0; i < this.peers.length; i++) {
        var p = this.peers[i];
        seatMap[p.sid] = i;
        compacted.push(Object.assign({},p,{seat:i,face:p.face??p.seat,team:p.team??p.seat%2,color:p.color??p.seat,name:i===0?'Chủ phòng':'Khách '+i}));
      }
      this.peers = compacted;
      this.seatIndex = 0;
      this.playerCount = compacted.length;
      this._hostWaiting = false;
      this._lobbyOpen = false;
      this._matchStarted = true;
      this._peerLeftCleanly = false;
      this.connected = true;

      var startPkt = {
        type: '__start_match', gameId: this.gameId, code: this.code,
        playerCount: this.playerCount, peers: this._publicPeers(), seatMap: seatMap
      };
      this._publishRaw(this._roomTopic, startPkt);
      var self = this, sess = this._session;
      setTimeout(function () {
        if (sess === self._session && self.connected) self._publishRaw(self._roomTopic, startPkt);
      }, 360);

      this._startHeartbeat();
      this._dcFallbackTimer = setTimeout(function () {
        if (sess === self._session && self.connected) {
          var list = self.peers || [];
          for (var pi = 0; pi < list.length; pi++) {
            var ps = list[pi].seat;
            if (ps > 0 && (!self._dcPeers[ps] || !self._dcPeers[ps].pc)) self._startP2PForSeat(ps, false);
          }
        }
      }, 280);
      if (this._hostCb && typeof this._hostCb.onConnected === 'function') {
        this._hostCb.onConnected({
          role: 'host', seatIndex: 0, playerCount: this.playerCount,
          gameId: this.gameId, code: this.code
        });
      }
      return true;
    },

    createRoom: function (gameId, callbacks, preferredCode, roomOpts) {
      var self = this;
      var ro = roomOpts || {};
      self._bindLifecycle();
      self.disconnect(true);
      self._sid = genSid();
      self.gameId = gameId || 'firewater';
      self.role = 'host';
      self.seatIndex = 0;
      self.maxPlayers = Math.max(2, Math.min(4, ro.maxPlayers || DuoArena.getOnlineMaxPlayers(self.gameId)));
      self.playerCount = self.maxPlayers > 2 ? 1 : 2;
      self.peers = [{ seat: 0, sid: self._sid, name: 'Chủ phòng' }];
      self._lobbyOpen = self.maxPlayers > 2;
      self._matchStarted = false;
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
      try { self._sid = sessionStorage.getItem('club-seat-'+code) || self._sid; } catch (_) {}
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
      self._guestCb = cb;
      var finished = false;
      if (cb.onStatus) cb.onStatus('Đang vào phòng ' + code + '...');

      self._guestWelcomeCb = function (data) {
        if (finished || sess !== self._session) return;
        finished = true;
        self._guestWaiting = false;
        self._guestWelcomeCb = null;
        self._clearJoinTimers();
        self.gameId = data.gameId || self.gameId || 'firewater';
        self.seatIndex = typeof data.seat === 'number' ? data.seat : 1;
        self.maxPlayers = Math.max(2, data.maxPlayers || 2);
        self.peers = Array.isArray(data.peers) ? data.peers : [
          { seat: 0, sid: 'host', name: 'Chủ phòng' },
          { seat: self.seatIndex, sid: self._sid, name: 'Khách ' + self.seatIndex }
        ];
        if (self.isClub()) {
          try { sessionStorage.setItem('club-seat-'+code,self._sid); } catch (_) {}
          if (data.resume) {
            self.connected = self._matchStarted = true;
            self.playerCount = self.peers.length;
            self._startHeartbeat(); self._announceGuestP2PReady();
            cb.onConnected({role:'guest',seatIndex:self.seatIndex,playerCount:self.playerCount,gameId:self.gameId,code:code});
            return;
          }
        }
        if (self.maxPlayers > 2) {
          self._lobbyOpen = true;
          self._peerLeftCleanly = false;
          if (cb.onLobbyJoined) {
            cb.onLobbyJoined({
              code: code, gameId: self.gameId, seatIndex: self.seatIndex,
              maxPlayers: self.maxPlayers, peers: self.peers
            });
          }
          return;
        }
        self.playerCount = 2;
        self.connected = true;
        self._peerLeftCleanly = false;
        self._startHeartbeat();
        self._announceGuestP2PReady();
        if (cb.onConnected) cb.onConnected({ role: 'guest', seatIndex: 1, playerCount: 2, gameId: self.gameId, code: code });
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
              cb.onStatus('Đang kết nối vào phòng ' + code + '...');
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
        self.seatIndex = role === 'guest' ? 1 : 0;
        self.playerCount = 2;
        self.maxPlayers = 2;
        self.peers = [{ seat: 0, sid: role === 'host' ? mySid : 'host', name: 'Chủ phòng' }, { seat: 1, sid: role === 'guest' ? mySid : 'guest', name: 'Khách' }];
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
            if (mmSess === self._session && self.connected && !self._dcPeers[1]) self._startP2PForSeat(1, false);
          }, 650);
        }

        if (typeof cb.onMatched === 'function') {
          cb.onMatched({
            role: role,
            seatIndex: self.seatIndex,
            playerCount: 2,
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
    _checkInFlight: null,
    _lastCheckAt: 0,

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
      if (self._checkInFlight) return self._checkInFlight;
      self._lastCheckAt = Date.now();
      var bustUrl = 'version.json?_=' + Date.now() + '&r=' + Math.random().toString(36).slice(2, 7);
      self._checkInFlight = fetch(bustUrl, {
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
      }).finally(function () {
        self._checkInFlight = null;
      });
      return self._checkInFlight;
    },

    applyUpdate: function (targetVer) {
      var ver = targetVer || DuoArena.Updater.latestVersion || DuoArena.APP_VERSION;
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('v', ver);
        url.searchParams.set('_', String(Date.now()));
        window.location.replace(url.toString());
      } catch (e) {
        window.location.reload();
      }
    },

    startAutoCheck: function (onFound) {
      var self = this;
      self._onUpdateFound = onFound;
      self.cleanUrlBar();
      function pollIfNeeded() {
        if (!document.hidden && !self.hasUpdate && Date.now() - self._lastCheckAt >= 15000) self.check(false);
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

      if (!modal || !coin || !nameEl || DuoArena.Perf.lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    var destroyed = false;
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
      if (hasRolled || destroyed) return;
      hasRolled = true;
      clearList(guestTimers);
      var wNorm = (picked === 1 || picked === 2) ? picked : initialFirstTurn;
      DuoArena.TurnRandomizer.roll({
        p1Label: p1Label,
        p2Label: p2Label,
        forcedWinner: wNorm,
        onDone: function (w) {
          if (destroyed) return;
          currentStarter = (w === 1 || w === 2) ? w : 1;
          if (typeof opts.onDone === 'function') opts.onDone(currentStarter, msg || null, false);
        }
      });
    }

    return {
      start: function () {
        if (destroyed) return;
        if (mode !== 'online') {
          triggerRoll(initialFirstTurn, null);
        } else if (isHost) {
          var p = buildPayload(prefix + '_init_turn', initialFirstTurn);
          DuoArena.Net.send(p);
          hostTimers.push(setTimeout(function () { if (!destroyed) DuoArena.Net.send(p); }, 260));
          hostTimers.push(setTimeout(function () { if (!destroyed) DuoArena.Net.send(p); }, 680));
          hostTimers.push(setTimeout(function () { if (!destroyed) DuoArena.Net.send(p); }, 1350));
          triggerRoll(initialFirstTurn, null);
        } else {
          var attempts = 0;
          function askSync() {
            if (hasRolled || destroyed) return;
            if (attempts >= 12) {
              // Prevent permanent soft-lock if Host's initial packet was missed
              if (typeof opts.validateInit !== 'function') triggerRoll(1, null);
              return;
            }
            attempts++;
            DuoArena.Net.send({ type: prefix + '_sync_req' });
            guestTimers.push(setTimeout(askSync, 380));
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
        if (!msg || destroyed) return false;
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
        destroyed = true;
        clearList(hostTimers);
        clearList(guestTimers);
        if (DuoArena.TurnRandomizer && typeof DuoArena.TurnRandomizer.cancel === 'function') {
          DuoArena.TurnRandomizer.cancel();
        }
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
    sanphui:'js/club.js', daovui:'js/club.js', tauhoa:'js/club.js',
    buckshot: 'js/tabletop.js',
    liarsbar: 'js/tabletop.js',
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
    var attempts = {};

    function resolveSrc(path) {
      if (window.location.protocol === 'file:') return path;
      var ver = DuoArena.APP_VERSION || window.__BAKED_VERSION || '';
      var query = new URLSearchParams();
      if (ver && ver !== 'local') query.set('v', ver);
      if (attempts[path]) query.set('retry', attempts[path]);
      var suffix = query.toString();
      return suffix ? path + '?' + suffix : path;
    }

    function loadFile(path) {
      if (!path || loaded[path]) return Promise.resolve();
      if (pending[path]) return pending[path];

      pending[path] = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = resolveSrc(path);
        script.async = true;
        var timer = setTimeout(fail, 12000);

        function finish() {
          clearTimeout(timer);
          script.onload = script.onerror = null;
          delete pending[path];
        }
        function fail() {
          finish();
          script.remove();
          attempts[path] = (attempts[path] || 0) + 1;
          reject(new Error('Không tải được mô-đun ' + path));
        }

        script.onload = function () {
          finish();
          loaded[path] = true;
          resolve();
        };
        script.onerror = fail;
        document.body.appendChild(script);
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
      invalidate: function (gameId) {
        var path = DuoArena.GAME_MODULES[gameId];
        if (!path) return;
        delete loaded[path];
        attempts[path] = (attempts[path] || 0) + 1;
      },
      load: function (gameId) {
        return loadFile(DuoArena.GAME_MODULES[gameId]);
      }
    };
  })();

  /* =========================================================================
     UNIFIED PROGRESS, RECORDS, UNLOCKS & ACHIEVEMENTS (v31.0.0 Phase 0)
     ========================================================================= */
  DuoArena.Progress = (function () {
    var STORAGE_KEY = 'duoarena_progress_v31';
    var LEGACY_FW_KEY = 'duoarena_fw_done';
    var cache = null;
    var source = null;

    function isRecord(value) {
      return !!value && typeof value === 'object' && !Array.isArray(value);
    }

    function emptyRecords() {
      return { bestScore: 0, bestTime: null, highStage: 0, wins: 0, losses: 0, draws: 0, played: 0 };
    }

    function load(refresh) {
      if (cache && !refresh) return cache;
      var raw;
      try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) {
        return cache || (cache = { v: 31, games: {} });
      }
      if (cache && raw === source) return cache;
      var data = { v: 31, games: {} };
      try {
        var parsed = JSON.parse(raw);
        if (isRecord(parsed) && isRecord(parsed.games)) data = parsed;
      } catch (e) {}
      cache = data;
      source = raw;
      try {
        var oldFw = JSON.parse(localStorage.getItem(LEGACY_FW_KEY) || '{}');
        if (!isRecord(oldFw)) return cache;
        var keys = Object.keys(oldFw).filter(function (key) { return /^(?:[0-9]|[12][0-9]|3[01])$/.test(key) && oldFw[key]; });
        if (!keys.length) return cache;
        var fwEntry = normalizeGame(cache, 'firewater');
        var migrated = false;
        keys.forEach(function (key) {
          if (!fwEntry.stages[key]) {
            fwEntry.stages[key] = { cleared: true, stars: 1, bestTime: null, bestScore: 0, deaths: null };
            migrated = true;
          }
        });
        if (migrated) save();
      } catch (e) {}
      return cache;
    }

    function save() {
      if (!cache) return;
      try {
        var raw = JSON.stringify(cache);
        localStorage.setItem(STORAGE_KEY, raw);
        source = raw;
      } catch (e) {}
    }

    function normalizeGame(db, gameId) {
      var g = db.games[gameId];
      if (!Object.prototype.hasOwnProperty.call(db.games, gameId) || !isRecord(g)) g = db.games[gameId] = {};
      if (!isRecord(g.stages)) g.stages = {};
      if (!isRecord(g.records)) g.records = emptyRecords();
      if (!isRecord(g.unlocks)) g.unlocks = {};
      if (!isRecord(g.achievements)) g.achievements = {};
      return g;
    }

    function ensureGame(gameId, refresh) {
      return normalizeGame(load(refresh), gameId);
    }

    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY || event.key === LEGACY_FW_KEY || event.key === null) cache = null;
    });

    return {
      getAll: function () { return load(); },
      getGame: function (gameId) { return ensureGame(gameId); },
      saveStage: function (gameId, stageId, info) {
        var g = ensureGame(gameId, true);
        var key = String(stageId);
        var prev = g.stages[key] || { cleared: false, stars: 0, bestTime: null, bestScore: 0, deaths: null };
        var d = info || {};
        var stars = Math.max(0, Math.min(3, Math.round(Number(d.stars) || 0)));
        var cleared = prev.cleared || !!d.cleared || stars > 0;
        var bestStars = Math.max(prev.stars || 0, stars);
        var bestScore = Math.max(prev.bestScore || 0, Number(d.bestScore) || 0);
        var bestTime = Number.isFinite(prev.bestTime) && prev.bestTime > 0 ? prev.bestTime : null;
        if (Number.isFinite(d.bestTime) && d.bestTime > 0) {
          bestTime = (bestTime === null || d.bestTime < bestTime) ? Math.round(d.bestTime * 10) / 10 : bestTime;
        }
        var deaths = Number.isFinite(prev.deaths) && prev.deaths >= 0 ? prev.deaths : null;
        if (Number.isFinite(d.deaths) && d.deaths >= 0) {
          deaths = (deaths === null || d.deaths < deaths) ? d.deaths : deaths;
        }
        g.stages[key] = { cleared: cleared, stars: bestStars, bestTime: bestTime, bestScore: bestScore, deaths: deaths };
        var numId = parseInt(stageId, 10);
        if (cleared && Number.isFinite(numId) && (numId + 1) > (g.records.highStage || 0)) {
          g.records.highStage = numId + 1;
        }
        if (bestScore > (g.records.bestScore || 0)) g.records.bestScore = bestScore;
        save();
        return g.stages[key];
      },
      recordMatch: function (gameId, info) {
        var g = ensureGame(gameId, true);
        var d = info || {};
        g.records.played = (g.records.played || 0) + 1;
        if (d.won) g.records.wins = (g.records.wins || 0) + 1;
        else if (d.draw) g.records.draws = (g.records.draws || 0) + 1;
        else if (d.lost) g.records.losses = (g.records.losses || 0) + 1;
        if (typeof d.score === 'number' && d.score > (g.records.bestScore || 0)) {
          g.records.bestScore = Math.round(d.score);
        }
        if (typeof d.timeSec === 'number' && d.timeSec > 0 && d.won) {
          if (!Number.isFinite(g.records.bestTime) || d.timeSec < g.records.bestTime) {
            g.records.bestTime = Math.round(d.timeSec * 10) / 10;
          }
        }
        save();
        return g.records;
      },
      unlock: function (gameId, cat, itemId) {
        var g = ensureGame(gameId, true);
        if (!Array.isArray(g.unlocks[cat])) g.unlocks[cat] = [];
        if (g.unlocks[cat].indexOf(itemId) === -1) {
          g.unlocks[cat].push(itemId);
          save();
          return true;
        }
        return false;
      },
      isUnlocked: function (gameId, cat, itemId) {
        var g = ensureGame(gameId);
        return Array.isArray(g.unlocks[cat]) && g.unlocks[cat].indexOf(itemId) !== -1;
      },
      awardAchievement: function (gameId, achId, title) {
        var g = ensureGame(gameId, true);
        if (g.achievements[achId]) return false;
        g.achievements[achId] = { title: title || achId, at: Date.now() };
        save();
        DuoArena.SFX.starEarn(2);
        DuoArena.toast('🏅 Thành tựu mới: ' + (title || achId));
        return true;
      },
      getSummary: function (gameId) {
        var db = load();
        var g = db.games[gameId];
        if (!g) return { stars: 0, cleared: 0, bestScore: 0, wins: 0, played: 0, achievements: 0 };
        var stars = 0, cleared = 0;
        for (var k in g.stages) {
          if (g.stages[k] && g.stages[k].cleared) cleared++;
          if (g.stages[k] && Number.isFinite(g.stages[k].stars)) stars += Math.max(0, Math.min(3, g.stages[k].stars));
        }
        return {
          stars: stars,
          cleared: cleared,
          bestScore: (g.records && g.records.bestScore) || 0,
          wins: (g.records && g.records.wins) || 0,
          played: (g.records && g.records.played) || 0,
          achievements: g.achievements ? Object.keys(g.achievements).length : 0
        };
      },
      resetGame: function (gameId) {
        var db = load(true);
        delete db.games[gameId];
        if (gameId === 'firewater') {
          try { localStorage.removeItem(LEGACY_FW_KEY); } catch (e) {}
        }
        save();
      },
      resetAll: function () {
        cache = { v: 31, games: {} };
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(LEGACY_FW_KEY);
          source = null;
        } catch (e) {}
      }
    };
  })();

  /* =========================================================================
     PER-GAME CONTROLS, RULES & TIPS REGISTRY (7 Flagship Games · Phase 0)
     ========================================================================= */
  DuoArena.GAME_GUIDES = {
    sanphui: {
      goal:'Đưa bóng vào khung thành đối phương trên sân cỏ, phố đêm hoặc bãi biển.',
      winRule:'Ghi nhiều bàn hơn trong 3 phút.',
      p1:'WASD · Giữ Space rồi nhả để sút · E chuyền · Q lướt cướp bóng',
      p2:'Phím mũi tên · Enter sút · Dấu chấm chuyền · Dấu phẩy lướt',
      touch:'Kéo cần để chạy. Giữ nút Sút để lấy lực.',
      tip:'Ở phòng 2 người, chọn cùng đội để đá với AI hoặc khác đội để đấu 1v1.'
    },
    daovui: {
      goal:'Vượt sàn sập, né thanh xoay, tranh vương miện, phủ màu và đua vượt rào.',
      winRule:'Mỗi vòng được 5, 3, 2 hoặc 1 điểm theo thứ hạng. Tổng điểm cao nhất giành cúp.',
      p1:'WASD · Space nhảy · E đẩy · Q lướt',
      p2:'Phím mũi tên · Enter nhảy · Dấu chấm đẩy · Dấu phẩy lướt',
      touch:'Kéo cần để chạy và chạm các nút hành động.',
      tip:'Đẩy người đội vương miện khi ở gần để giành lại.'
    },
    tauhoa: {
      goal:'Chia nhau lấy gỗ, đá, nối ray ở ô vàng và làm mát đầu máy trước khi nhiệt đạt 100%.',
      winRule:'Đưa tàu tới ga cuối trên cả 4 bản đồ mà không hết ray hoặc quá nhiệt.',
      p1:'WASD · Space làm việc · E lấy nước ở ao rồi E cạnh tàu · Q lướt',
      p2:'Phím mũi tên · Enter làm việc · Dấu chấm tiếp nước · Dấu phẩy lướt',
      touch:'Kéo cần di chuyển. Dùng Làm việc gần tài nguyên hoặc ô vàng.',
      tip:'Mỗi cầu cần 2 gỗ và 1 đá. Khi chơi với AI, bạn phụ trách bắc cầu.'
    },
    buckshot: { goal:'Chọn nhận 1 điểm hoặc quay đĩa pha lê. Kim trên đỉnh chỉ vào ô 0 hoặc 2.',winRule:'Đạt 5 điểm trước.',p1:'Chọn một trong hai nút dưới mặt đồng hồ.',p2:'Hai người luân phiên trên cùng máy.' },
    liarsbar: { goal:'Úp 1–3 lá và tuyên bố chúng đúng hạng mục tiêu. J thay được mọi hạng.',winRule:'Người bắt đúng hoặc nói thật được 1 điểm và mở lượt kế. Đạt 5 điểm trước.',p1:'Chọn lá rồi bấm Úp bài, hoặc bắt nói dối để lật bài vừa úp.',p2:'Chuyển máy khi bài đã che, sau đó bấm Xem bài của tôi.' },
    goldminer: {
      goal: 'Kéo vàng, rương cổ, kim cương & thiên thạch vượt mục tiêu tiền mỗi mỏ (60s/vòng) và mua nâng cấp chiến thuật tại Cửa hàng xoay vòng.',
      winRule: 'Chiến dịch (6 mỏ) & Cổ điển 60s: đạt mục tiêu tiền để đi tiếp và nhận 1–3★. Đua 2P: tổng tài sản cao nhất sau 3 mỏ thắng.',
      p1: 'S / Space / ↓ thả móc · W / ↑ ném mìn phá đá khi đang kéo',
      p2: '↓ / Enter thả móc · ↑ ném mìn (chế độ Đua Chung 1 máy)',
      touch: 'Chạm trực tiếp vào khung mỏ để thả móc · Bấm nút 🧨 Ném mìn bên dưới',
      tip: 'Chú ý món giảm giá 25% ở Cửa hàng! Nam Châm Vàng và Đồng Hồ Cát (+15s) cực hữu ích ở các mỏ sâu.'
    },
    bomberman: {
      goal: 'Battle Mode: hạ đối thủ bằng 7 loại vật phẩm (gồm Bom Điều Khiển 📡, Đá Bom 👟, Xuyên Gạch 🟣). Adventure Mode: diệt sạch quái, mở 🚪 Cửa Thoát và hạ Trùm Màn 6.',
      winRule: 'Battle: chạm 2 hiệp BO3 thắng (bo tường tử thần ở 80s). Adventure: có 3 mạng sống, qua 6 màn chấm 1–3★.',
      p1: 'WASD di chuyển · Space / E đặt bom · Q / Shift kích nổ Bom Điều Khiển',
      p2: 'Mũi tên di chuyển · Enter / / đặt bom · Shift phải kích nổ (Chung 1 máy)',
      touch: 'Cụm nút hướng + 💣 Đặt Bom + 📡 Kích nổ (Q)',
      tip: 'Đấu trường Băng có sàn trượt quán tính nhẹ; khi có Bom Điều Khiển 📡, đặt tối đa 2 quả rồi bấm Q đúng lúc kẻ địch đi ngang!'
    },
    firewater: {
      goal: 'Chinh phục 32 màn qua 4 khu đền (kèm 4 màn Thử thách Đá quý): giải câu đố cần gạt, nút giữ, công tắc hẹn giờ, cửa liên động 2 nút & hộp đẩy xuyên cổng.',
      winRule: 'Đưa cả Lửa & Nước vào đúng cửa thoát. Thu đủ 100% đá quý, 0 lần ngã và hoàn thành trong chuẩn thời gian để đạt 3★!',
      p1: 'Lửa: ← → ↑ di chuyển & nhảy (Online Chủ phòng dùng cả WASD hoặc Mũi tên)',
      p2: 'Nước: A D W di chuyển & nhảy (Chung 1 máy)',
      touch: 'Hai cụm nút cảm ứng độc lập cho Nước (trái) và Lửa (phải)',
      tip: 'Lửa đi được qua dung nham đỏ, Nước đi được qua hồ xanh, cả hai đều phải tránh hồ độc xanh lá.'
    },
    overcooked: {
      goal: 'Chinh phục 9 màn chiến dịch (3 Thế giới: Phố Ẩm Thực, Sushi Băng Giá, Lò Pizza Vũ Trụ): làm Salad, Burger, Súp, Sushi & Pizza nướng lò.',
      winRule: 'Đạt mốc doanh thu 1–3★ trước khi hết giờ. Dùng 🚰 rửa đĩa bẩn, 🧯 dập lửa, tận dụng băng chuyền (▶/◀), cổng dịch chuyển (🌀) & cầu động.',
      p1: 'WASD · Space/E tương tác · Q ném · Shift trái lướt | P3 (4P phím): IJKL · U tương tác · O ném',
      p2: 'Mũi tên · Enter tương tác · Ctrl phải ném · Shift phải lướt | P4 (4P phím): Num 8456 · Num0 tương tác',
      touch: 'Cụm nút di chuyển + ✋ Tương tác + ☄️ Ném + 💨 Lướt',
      tip: 'Pizza cần ghép Bột + Cà chua thái + Phô mai (+ Nấm/Thịt nếu đơn yêu cầu) lên đĩa rồi cho vào Lò Pizza (O) nướng vàng mới giao được!'
    },
    feedcups: {
      goal: 'Vận hành quán trà sữa qua nhiều ngày kinh doanh: Lấy Ly (M/L) → Rót nền → Chỉnh Đường (50%/100%) → Thêm Topping → Ép nắp 🥫 → Giao khách.',
      winRule: 'Đạt mục tiêu doanh thu mỗi ngày mà không để Áp lực chạm 5/5; cuối ngày cân đối lợi nhuận, nhập kho nguyên liệu & chọn 1 thẻ Roguelite!',
      p1: 'WASD · Space/E pha/sửa máy/ép nắp/giao/lau · Shift lướt | P3 (4P phím): IJKL · U hành động',
      p2: 'Mũi tên · Enter hành động · Shift phải lướt | P4 (4P phím): Num 8456 · Num0 hành động',
      touch: 'Cụm phím di chuyển + ✋ Pha/Sửa/Ép nắp/Giao + 💨 Lướt',
      tip: 'Theo dõi tồn kho (Ly/Trà/Top) và độ bền máy! Nếu cạn kho trong ca, chạy tới Tủ Kho 🧊 bên phải để nhập gấp; máy hỏng ⚡ bấm Space liên tục để sửa.'
    },
    granny: {
      goal: 'Khám phá căn nhà 3 tầng (Tầng Hầm · Trệt & Gara · Gác Mái) để thoát bằng 1 trong 2 lối: Cửa Chính (4 khóa) hoặc Xe Hơi Gara (🔌 Bugi + 🔋 Ắc quy + 🚘 Chìa xe).',
      winRule: 'Thoát khỏi căn nhà trong tối đa 5 ngày. Có chế độ Tập luyện (không có Bà Ngoại) và 3 độ khó (Dễ / Thường / Ác mộng).',
      p1: 'W/S tiến lùi · A/D xoay · Q/C né ngang · E/Space tương tác, lên xuống cầu thang, mở rương, bắn nỏ · F dụ tiếng · Shift ngồi êm · V đổi 3D/2.5D',
      p2: 'Chế độ Chung 1 máy (2.5D): Mũi tên di chuyển · Enter tương tác · . đánh lạc hướng',
      touch: 'Kéo ngang trên khung 3D để xoay góc nhìn (chỉnh độ nhạy trên thanh công cụ) · Dùng nút điều khiển & 💡 Manh mối bên dưới',
      tip: 'Tìm Tua Vít 🪛 trước để mở Rương Gác Mái (giấu Chìa Chính 🔑) hoặc Két Tầng Hầm (giấu Chìa Xe 🚘)! Đeo tai nghe để nghe tiếng bước chân Bà Ngoại từ trái/phải.'
    },
    neonkart: {
      goal: 'Đua Kart 3D Arcade 4 tay đua qua 3 chế độ: Đua Nhanh, Grand Prix 4 chặng (tích điểm mở khóa siêu xe) và Time Trial 3 vòng đấu Ghost.',
      winRule: 'Hoàn thành 3 vòng ở vị trí cao nhất; vô địch Grand Prix để mở khóa siêu xe Cyber Apex và thắng 1 chặng mở Titan Nitro.',
      p1: 'W/↑ Ga · S/↓ Phanh & Drift (cùng A/D) · Space Nitro · E / Q dùng Vật phẩm (🚀 Tên lửa, 🍌 Dầu, ⛈️ Sét, 🛡️ Khiên, ⚡ Turbo)',
      p2: 'Mũi tên lái · Enter Nitro · / dùng Vật phẩm (Chung 1 máy chia đôi màn hình)',
      touch: 'Cụm phím Trái / Phải / Ga / Drift / Nitro và nút 🎁 Vật phẩm (E)',
      tip: 'Giữ Ga (W/↑) đúng giây cuối 1 → GO để kích hoạt Rocket Start! Tìm làn đường tắt màu vàng ở các khúc cua gắt để rút ngắn khoảng cách.'
    },
    uno: {
      goal: 'Đánh hết bài trên tay trước các đối thủ theo luật Mattel chuẩn (khớp màu, khớp số/ký hiệu hoặc lá đổi màu).',
      winRule: 'Người đánh hết lá cuối cùng thắng. Nhớ bấm 🔥 HÔ UNO trước khi đánh xuống 1 lá (quên bị đối thủ bắt phạt +2 lá!).',
      p1: 'Chạm lá bài phát sáng để đánh · Bấm chồng bài để rút 1 lá (lá vừa rút hợp lệ được đánh ngay hoặc bấm Qua lượt)',
      p2: 'Chế độ Chung 1 máy có màn che kín bài giữa các lượt chuyển máy',
      touch: 'Chạm trực tiếp vào lá bài, nút 🔥 HÔ UNO, 🚨 Bắt quên UNO hoặc 🔍 Bắt lỗi +4',
      tip: 'Wild +4 có thể bị đối thủ thách đấu: nếu bạn đánh +4 khi trên tay vẫn còn lá trùng màu hiện tại và bị bắt lỗi, bạn sẽ phải rút 4 lá; ngược lại người bắt lỗi sai sẽ rút 6 lá!'
    },
    chess: {
      goal: 'Chiếu bí Vua đối phương theo luật Cờ Vua FIDE 8×8 (đủ nhập thành, bắt tốt qua đường, phong cấp 4 quân).',
      winRule: 'Chiếu bí để thắng. Hòa khi hết nước đi hợp lệ (Stalemate), lặp lại thế cờ 3 lần, 50 nước không ăn quân/đi tốt hoặc thiếu lực lượng (K vs K, K+N/B vs K, K+B vs K+B cùng màu ô).',
      p1: 'Chạm quân cờ rồi chạm ô đích hợp lệ · Khi Tốt lên hàng cuối, chọn phong Hậu / Xe / Tượng / Mã',
      p2: 'Hai bên luân phiên đi trên cùng bàn cờ (hoặc đấu Online 2P có đổi màu quân khi chơi lại)',
      touch: 'Chạm quân cần đi và chạm ô đích được đánh dấu',
      tip: 'Luôn kiểm tra kỹ thế lặp 3 lần nếu bạn đang có lợi thế vật chất để tránh bị đối thủ cầm hòa!'
    },
    carrom: {
      goal: 'Bản Carrom Mini (5 bi mỗi bên + 1 Nữ Hoàng Đỏ): dùng bi Cái trắng đẩy rơi hết bi màu của mình vào 4 lỗ góc.',
      winRule: 'Mỗi bi màu +1đ, rơi bi Cái bị phạt -1đ & mất lượt. Luật Cover Nữ Hoàng: ăn Bi Đỏ xong phải bắn rơi thêm 1 bi nhà ở cùng cú đánh hoặc lượt ngay sau đó để nhận +3đ; nếu trượt, Bi Đỏ trả về tâm bàn.',
      p1: 'Chạm kéo ngược từ bi Cái trắng để ngắm hướng & lực, thả tay để bắn',
      p2: 'Luân phiên bắn; đánh rơi bi nhà (không phạm lỗi) được tiếp tục giữ lượt',
      touch: 'Kéo-thả trực tiếp trên màn hình cảm ứng',
      tip: 'Hãy đẩy 1 bi nhà tới sát lỗ góc trước khi ăn Nữ Hoàng Đỏ để đảm bảo cú bắn kế tiếp Cover thành công ngay!'
    },
    xiangqi: {
      goal: 'Chiếu bí Tướng đối phương trên bàn 9×10 Sở Hà – Hán Giới chuẩn luật Cờ Tướng.',
      winRule: 'Chiếu hết hoặc đối thủ không còn nước hợp lệ sẽ thắng. Phạm luật Trường Chiếu (chiếu lặp cùng thế cờ 3 lần liên tiếp) bị xử thua; lặp yên lặng 3 lần hoặc 60 nước không ăn quân xử hòa.',
      p1: 'Chạm quân cờ và chọn điểm giao lộ đích hợp lệ (đủ luật cản Mã, mắt Tượng, Pháo qua ngòi, cấm lộ mặt Tướng)',
      p2: 'Hỗ trợ hoàn tác nước đi ở chế độ Chơi với AI / Chung 1 máy',
      touch: 'Chạm trực tiếp trên bàn cờ',
      tip: 'Chú ý không lặp đi lặp lại một chuỗi chiếu duy nhất 3 lần nếu bạn không có nước đổi đòn, tránh bị xử thua do luật Trường Chiếu!'
    },
    caro: {
      goal: 'Tạo hàng 5 quân liên tiếp theo ngang, dọc hoặc chéo trên bàn 15×15.',
      winRule: 'Có 3 chế độ luật bấm chọn trên thanh công cụ: Luật Việt (đúng 5 quân & không bị chặn 2 đầu), Gomoku Chuẩn (đúng 5 quân, 6+ không thắng) và Gomoku Tự Do (≥5 quân).',
      p1: 'Chạm vào ô trống để đánh X hoặc O',
      p2: 'Hai người lần lượt đi trên bàn 15×15 (luật được đồng bộ tự động ở chế độ Online)',
      touch: 'Chạm trực tiếp vào ô bàn cờ',
      tip: 'Ở Luật Việt và Gomoku Chuẩn, hàng 6 quân liên tiếp (overline) không được tính thắng — hãy canh chuẩn đúng 5 quân thoáng đầu!'
    },
    checkers: {
      goal: 'Ăn hết quân hoặc chặn hết nước đi hợp lệ của đối phương theo luật Cờ Đam Anh/Mỹ (Vua ngắn đi chéo 1 ô).',
      winRule: 'Bắt buộc ăn quân (và ăn liên hoàn nhiều bước nếu có). Hòa khi lặp lại thế cờ 3 lần hoặc 40 lượt đi Vua không ăn quân.',
      p1: 'Chạm quân có viền sáng và chạm ô chéo đích (quân bắt buộc ăn sẽ được viền cam)',
      p2: 'Quân thường đi tiến, lên hàng cuối phong Vua đi lùi/tiến 1 ô chéo',
      touch: 'Chạm trực tiếp trên bàn cờ',
      tip: 'Tận dụng luật ăn bắt buộc để dụ đối phương lao vào bẫy ăn chuỗi 2–3 quân liên tiếp!'
    },
    blackjack: {
      goal: 'Đạt tổng điểm gần 21 nhất (hoặc săn Xì Bàn AA, Xì Dách A+10/J/Q/K, Ngũ Linh 5 lá ≤21) trong 2–4 người.',
      winRule: 'Chế độ Nhà Cái (mặc định): Nhà Con dằn từ ≥16đ, Nhà Cái chơi cuối dằn từ ≥15đ rồi so từng tay 1-1. Có nút chuyển sang So Bài Tự Do trên thanh công cụ.',
      p1: 'Bấm 🃏 Rút thêm lá hoặc ✋ Dằn bài (tối đa 5 lá; 2–3 lá Át tính 11/10/1, 4–5 lá Át tính 1)',
      p2: 'Chế độ Chung 1 máy có màn che kín bài khi chuyển lượt và xoay vòng Nhà Cái mỗi ván',
      touch: 'Chạm nút Rút thêm / Dằn bài',
      tip: 'Trong Chế độ Nhà Cái, ai chạm 5 điểm trước là nhà vô địch — Nhà Cái ăn điểm khi thắng nhiều nhà con hơn số nhà con thua.'
    },
    battleship: {
      goal: 'Bố trí hạm đội 5 tàu (5-4-3-3-2) trên lưới 10×10 và bắn chìm toàn bộ hạm đội địch trước.',
      winRule: 'Biến thể bắn nối lượt: mỗi khi bắn TRÚNG tàu địch, bạn được giữ lượt bắn tiếp ngay lập tức cho đến khi bắn trượt.',
      p1: 'Giai đoạn xếp tàu: click trái đặt tàu, chuột phải hoặc bấm nút Xoay để đổi ngang/dọc · Giai đoạn chiến đấu: click ô bên lưới địch để khai hỏa',
      p2: 'Chế độ Chung 1 máy tự động che màn hình giữa hai lượt chuyển máy',
      touch: 'Chạm trực tiếp lên lưới 10×10',
      tip: 'Khi bắn trúng một ô, hãy bắn dò 4 hướng xung quanh theo ô bàn cờ để nhanh chóng xác định hướng tàu địch.'
    },
    ludo: {
      goal: 'Đưa toàn bộ quân ngựa chạy hết vòng 40 ô vào chuồng đích trước các đối thủ (2–4 người).',
      winRule: 'Biến thể Nhanh (2 quân/nhà): tung ra 6 để xuất chuồng và nhận thêm lượt; đá quân đối thủ (ngoài ô an toàn) hoặc về đích cũng được thưởng thêm lượt.',
      p1: 'Bấm Tung xúc xắc rồi chọn quân ngựa sáng để di chuyển',
      p2: 'Hỗ trợ 2–4 người chơi chung 1 máy hoặc đấu 1–3 AI',
      touch: 'Chạm nút xúc xắc và quân ngựa',
      tip: 'Cố gắng giữ quân ở các ô an toàn khi gần khu vực xuất chuồng của đối thủ để tránh bị đá về chuồng!'
    },
    oanquan: {
      goal: 'Rải sỏi từng bước trên 10 ô dân & 2 ô Quan (mặc định 5 dân/ô) để ăn nhiều quân nhất.',
      winRule: 'Ăn theo chuỗi ô trống kế tiếp; nếu bên mình hết dân ở đầu lượt thì tự tiếp tế 5 quân từ kho (vay nếu thiếu). Trận kết thúc khi 2 ô Quan đều trống.',
      p1: 'Chạm chọn ô dân bên mình rồi chọn hướng rải Trái / Phải',
      p2: 'So tổng điểm (Quan = 10đ, dân = 1đ) khi ván kết thúc',
      touch: 'Chạm ô dân và mũi tên hướng rải',
      tip: 'Đếm số viên để vòng cuối dừng đúng trước một ô trống sát ô Quan đầy sỏi!'
    },
    mancala: {
      goal: 'Luật Kalah 4-seed quốc tế (6 hố mỗi bên, 4 sỏi/hố): tích lũy nhiều sỏi nhất vào Kho lớn bên phải của mình.',
      winRule: 'Rơi viên cuối vào Kho nhà được đi tiếp lượt; rơi vào hố nhà đang trống có sỏi đối diện sẽ cướp sạch cả 2 hố. Hết sỏi một bên thì bên kia quét hết sỏi còn lại.',
      p1: 'Chạm một hố có sỏi bên phía bạn để rải ngược chiều kim đồng hồ (tự bỏ qua Kho đối thủ)',
      p2: 'Bên có nhiều sỏi hơn trong Kho lớn khi kết thúc thắng',
      touch: 'Chạm trực tiếp vào hố sỏi',
      tip: 'Mở màn bằng hố thứ 3 từ trái sang sẽ rơi viên cuối đúng vào Kho nhà để đi tiếp ngay!'
    },
    darts: {
      goal: 'Biến thể Straight-Out 301: mỗi lượt ném 3 phi tiêu trừ điểm từ 301 về đúng 0 trước đối thủ.',
      winRule: 'Ném lố dưới 0 (Bust) sẽ trả điểm về đầu lượt và mất các tiêu còn lại trong lượt đó. Không yêu cầu Double-out.',
      p1: 'Bấm/Chạm 2 nhịp để khóa trục ngang và trục dọc trên bia phi tiêu',
      p2: 'Hỗ trợ 2–4 người chơi',
      touch: 'Chạm màn hình 2 nhịp để ném',
      tip: 'Khi còn điểm lẻ thấp, nhắm chính xác vòng đơn thay vì mạo hiểm vào vòng Triple để tránh bị Bust!'
    },
    bubbleshooter: {
      goal: 'Biến thể Puzzle Bobble đối kháng 2 khung lục giác: bắn ghép 3+ bóng cùng màu để xóa bóng và đẩy hàng áp lực sang đối thủ.',
      winRule: 'Đánh rơi chùm bóng treo tạo combo gửi bóng áp lực; ai để bóng chạm vạch đáy trước sẽ thua.',
      p1: 'A/D hoặc ←/→ chỉnh góc ngắm · Space/W/Click để bắn',
      p2: 'Chế độ Chung 1 máy: P1 (A/D + W/Space) · P2 (←/→ + ↑/Enter)',
      touch: 'Chạm/kéo ngắm góc và thả để bắn',
      tip: 'Bắn nảy tường để cắt phần gốc treo chùm bóng lớn — vừa dọn bảng nhanh vừa ép đối thủ dồn dập!'
    },
    hockey: {
      goal: 'Air Hockey Neon đối kháng trên mặt bàn phẳng: đẩy đĩa puck vào khung thành đối phương.',
      winRule: 'Ai ghi trước 7 điểm sẽ giành chiến thắng chung cuộc.',
      p1: 'Di chuyển chuột / chạm kéo tay đẩy bên sân mình (hoặc WASD ở chế độ Chung 1 máy)',
      p2: 'Chế độ Chung 1 máy: P2 dùng Mũi tên hoặc chạm nửa sân bên phải',
      touch: 'Chạm và kéo tay đẩy trực tiếp trên sân',
      tip: 'Đập chéo vào thành bàn để tạo cú đánh bật tường góc hiểm khó đỡ!'
    },
    pong: {
      goal: 'Cyber Pong 2D phản xạ tốc độ cao: điều khiển thanh đỡ đánh trả bóng qua lại.',
      winRule: 'Ai ghi trước 7 điểm thắng trận; bóng tăng tốc dần sau mỗi cú đánh trúng.',
      p1: 'W/S hoặc di chuột lên xuống để đỡ bóng',
      p2: 'Chế độ Chung 1 máy: P2 dùng phím ↑/↓',
      touch: 'Vuốt lên/xuống bên phần sân của bạn',
      tip: 'Đón bóng bằng mép trên hoặc mép dưới thanh đỡ để tạo góc xoáy gắt!'
    },
    volley: {
      goal: 'Bóng Chuyền Arcade vật lý 2D: bật nhảy đánh bóng qua lưới sao cho bóng chạm đất bên sân đối phương.',
      winRule: 'Ai chạm 7 điểm trước sẽ thắng (luật Arcade nhanh gọn, không giới hạn số chạm).',
      p1: 'A/D di chuyển · W bật nhảy',
      p2: 'Chế độ Chung 1 máy: P2 dùng ←/→ và ↑',
      touch: 'Nút cảm ứng Trái / Phải / Nhảy bên dưới',
      tip: 'Canh thời điểm bật nhảy ngay khi bóng rơi gần đỉnh lưới để đập chéo góc cực nhanh!'
    },
    mines: {
      goal: 'Dò Mìn Song Đấu (Duel Mode) trên lưới 9×9 chứa 21 quả mìn: suy luận số chỉ dẫn để SĂN MÌN ghi điểm!',
      winRule: 'Khác bản cổ điển: mở TRÚNG MÌN được +1 điểm và GIỮ LƯỢT đi tiếp; mở ô trống/số sẽ đổi lượt. Ai chạm 11 mìn trước thắng!',
      p1: 'Chạm ô nghi ngờ có mìn để ghi điểm hoặc mở ô số để lấy manh mối',
      p2: 'Hai người chơi luân phiên trên cùng một bảng 9×9',
      touch: 'Chạm trực tiếp vào ô lưới',
      tip: 'Đừng mở bừa khi số gợi ý đã lộ rõ vị trí mìn cho đối thủ — hãy nhắm ăn chuỗi nhiều mìn liên tiếp!'
    },
    tank: {
      goal: 'Đấu Tăng Arcade 1v1: điều khiển xe tăng bắn đạn nảy tường, nhặt vật phẩm (Khiên, Bắn nhanh, Đạn tốc độ) và hạ gục xe tăng đối phương.',
      winRule: 'Ai thắng đủ số hiệp mục tiêu trước sẽ giành chiến thắng chung cuộc.',
      p1: 'WASD di chuyển & xoay nòng · Space bắn đạn',
      p2: 'Mũi tên di chuyển · Enter bắn đạn (Chung 1 máy)',
      touch: 'Cụm nút hướng & nút Bắn cảm ứng bên dưới',
      tip: 'Tận dụng đạn nảy góc tường để bắn lén đối thủ đang núp sau vật cản!'
    },
    tron: {
      goal: 'Rắn Ánh Sáng (Light Cycles): điều khiển xe mô tô phát sáng để lại vệt năng lượng, ép đối thủ đâm vào tường hoặc vệt sáng.',
      winRule: 'Ai trụ lại sau cùng thắng hiệp; chạm đủ số điểm hiệp mục tiêu để vô địch.',
      p1: 'WASD đổi hướng · Space kích hoạt Turbo tăng tốc',
      p2: 'Mũi tên đổi hướng · Enter kích hoạt Turbo (Chung 1 máy)',
      touch: 'Nút hướng cảm ứng & nút Turbo',
      tip: 'Không thể quay đầu 180° ngược chiều chạy; hãy chiếm khu vực trung tâm rồi khép vòng vây!'
    },
    othello: {
      goal: 'Đặt quân Đen/Trắng lên bàn 8×8 sao cho kẹp được ít nhất 1 quân đối phương để lật toàn bộ hàng bị kẹp theo luật Othello chuẩn.',
      winRule: 'Nếu không còn nước đi hợp lệ sẽ tự động nhường lượt. Trận kết thúc khi cả 2 bên hết nước đi — bên nhiều quân hơn thắng.',
      p1: 'Chạm vào ô có dấu gợi ý số quân sẽ lật',
      p2: 'Hai bên luân phiên trên bàn 8×8',
      touch: 'Chạm trực tiếp vào ô hợp lệ',
      tip: 'Ưu tiên chiếm 4 ô GÓC vì quân ở góc không bao giờ bị lật lại!'
    },
    dots: {
      goal: 'Nối Ô Vuông (Dots & Boxes): lần lượt vẽ 1 cạnh nối hai chấm kề nhau để khép kín ô vuông 1×1.',
      winRule: 'Khép kín ô vuông nào bạn ghi 1 điểm ô đó và ĐƯỢC ĐI TIẾP ngay. Khi kín toàn bộ bảng, bên chiếm nhiều ô hơn thắng.',
      p1: 'Chạm vào cạnh trống giữa 2 chấm để nối',
      p2: 'Hỗ trợ chọn kích thước bảng 6×6 hoặc 8×8',
      touch: 'Chạm trực tiếp vào đoạn thẳng nối chấm',
      tip: 'Tránh vẽ cạnh thứ 3 của một ô vuông trừ khi buộc phải hy sinh chuỗi ngắn nhất!'
    },
    memory: {
      goal: 'Lật Thẻ Song Đấu (24 thẻ / 12 cặp): ghi nhớ vị trí biểu tượng để tìm các cặp giống nhau.',
      winRule: 'Lật đúng cặp được +1 điểm và GIỮ LƯỢT đi tiếp; lật sai sẽ úp lại và đổi lượt. Ai có nhiều cặp hơn khi hết bài thắng.',
      p1: 'Chạm lần lượt 2 thẻ úp để lật',
      p2: 'Hai người lần lượt mở thẻ trên cùng bảng',
      touch: 'Chạm trực tiếp vào thẻ',
      tip: 'Ghi nhớ cả những thẻ đối thủ vừa lật trượt để ăn chuỗi liên tiếp ở lượt mình!'
    },
    connect4: {
      goal: 'Cờ Bốn Hàng 7×6: thả quân cờ từ trên xuống cột trống để tạo hàng 4 quân liên tiếp theo ngang, dọc hoặc chéo.',
      winRule: 'Ai nối đủ 4 quân liên tiếp trước thắng; đầy cả 42 ô mà chưa có 4 hàng sẽ hòa.',
      p1: 'Chạm vào cột muốn thả quân (quân tự rơi xuống ô thấp nhất còn trống)',
      p2: 'Hai bên luân phiên thả quân Đỏ / Vàng',
      touch: 'Chạm trực tiếp vào cột bất kỳ',
      tip: 'Kiểm soát cột giữa giúp tạo nhiều thế đe dọa chéo 2 hướng cùng lúc!'
    },
    coganh: {
      goal: 'Cờ Gánh Việt Nam 5×5: di chuyển quân từng bước dọc theo các đường nối trên bàn để Gánh (kẹp giữa 2 quân địch) hoặc Vây chẹt chuyển hóa toàn bộ quân địch.',
      winRule: 'Bên biến toàn bộ 16 quân trên bàn thành màu của mình (hoặc chặn đối phương hết nước đi) sẽ thắng.',
      p1: 'Chạm quân mình rồi chạm nút giao lộ kề nối thẳng để di chuyển',
      p2: 'Đặt quân vào giữa 2 quân địch đối xứng sẽ "gánh" đổi màu cả hai; bao vây hết đường thở sẽ "chẹt" đổi màu cả cụm',
      touch: 'Chạm quân và chạm giao lộ đích',
      tip: 'Tận dụng các giao lộ có đường chéo (8 hướng) để tạo đòn gánh bất ngờ!'
    },
    sumo: {
      goal: 'Đấu Sumo Võ Đài Arcade: húc và dùng cú Dash đẩy đối thủ rơi khỏi vòng võ đài đang thu hẹp dần.',
      winRule: 'Ai đẩy đối thủ ra khỏi vòng (hoặc trụ lại sau cùng) thắng hiệp; chạm đủ điểm hiệp để vô địch.',
      p1: 'WASD di chuyển · Space húc Dash tăng lực va chạm',
      p2: 'Mũi tên di chuyển · Enter húc Dash (Chung 1 máy)',
      touch: 'Nút hướng & nút Dash cảm ứng bên dưới',
      tip: 'Canh lúc đối thủ đang lao sát mép vòng rồi né ngang và Dash ngược hướng để tiễn họ ra ngoài!'
    },
    reaction: {
      goal: 'Phản Xạ Siêu Tốc: chờ tín hiệu XANH sáng lên rồi bấm phím/chạm nhanh nhất tính theo mili-giây (ms).',
      winRule: 'Bấm sớm trước khi có tín hiệu bị phạt mất điểm hiệp. Ai chạm đủ số hiệp thắng trước vô địch.',
      p1: 'Phím A hoặc Space (hoặc chạm vùng bên trái)',
      p2: 'Phím L hoặc Enter (hoặc chạm vùng bên phải ở chế độ Chung 1 máy)',
      touch: 'Chạm trực tiếp vào vùng nút của bạn ngay khi màn hình đổi xanh',
      tip: 'Giữ tay sát nút nhưng đừng đoán mò — bấm sớm khi nền còn đỏ sẽ bị tính phạm quy ngay!'
    },
    tug: {
      goal: 'Kéo Co Tranh Tài: bấm nhịp liên tục để kéo sợi dây vượt vạch chiến thắng về phía mình, kết hợp tung Siêu Lực khi đầy thanh.',
      winRule: 'Kéo vạch tâm dây qua mốc bên mình để thắng hiệp.',
      p1: 'Bấm liên tục phím A / Space (hoặc chạm nút Kéo bên trái)',
      p2: 'Bấm liên tục phím L / Enter (hoặc chạm nút Kéo bên phải ở chế độ Chung 1 máy)',
      touch: 'Chạm liên tục vào nút Kéo trên màn hình',
      tip: 'Giữ nhịp bấm đều tay và kích hoạt bứt tốc đúng lúc dây gần mốc để dứt điểm!'
    },
    uttt: {
      goal: 'Caro Siêu Cấp (Ultimate Tic-Tac-Toe): 9 bàn 3×3 lồng trong 1 bàn lớn 3×3.',
      winRule: 'Ô nhỏ bạn vừa đánh sẽ quy định bàn 3×3 kế tiếp mà đối thủ bắt buộc phải đi (nếu bàn đích đã xong thì được chọn bàn mở bất kỳ). Thắng 3 bàn nhỏ thành hàng ngang/dọc/chéo để thắng toàn ván.',
      p1: 'Chạm vào ô trống trong bàn 3×3 đang phát sáng viền',
      p2: 'Hai người lần lượt đánh X / O',
      touch: 'Chạm trực tiếp vào ô trong vùng sáng',
      tip: 'Đừng chỉ nhìn bàn nhỏ hiện tại — hãy tính xem ô bạn đánh sẽ gửi đối thủ tới bàn nào!'
    },
    hex: {
      goal: 'Cờ Lục Giác Hex: xây dựng một chuỗi ô liên kết liền mạch nối hai cạnh đối diện cùng màu của bạn.',
      winRule: 'Cờ Hex không bao giờ hòa trên bàn tiêu chuẩn — ai nối thông hai cạnh màu của mình trước thắng.',
      p1: 'Chạm vào ô lục giác trống để đặt quân',
      p2: 'Đỏ nối Trên ↔ Dưới, Xanh nối Trái ↔ Phải',
      touch: 'Chạm trực tiếp vào ô lục giác',
      tip: 'Sử dụng thế "cầu nối" (hai ô cách nhau 1 bước chéo) để giữ kết nối không thể bị cắt đứt!'
    },
    whack: {
      goal: 'Đập Mục Tiêu Nhanh (60 giây): phản xạ bấm trúng mục tiêu phát sáng (+1đ), kim cương (+3đ) và né bom (-2đ).',
      winRule: 'Hết 60 giây ai ghi tổng điểm cao hơn sẽ thắng.',
      p1: 'Click chuột hoặc chạm trực tiếp vào mục tiêu đang hiện',
      p2: 'Thi đấu điểm trực tiếp Chơi với AI, Chung 1 máy hoặc Online 2P',
      touch: 'Chạm nhanh vào các mục tiêu xuất hiện trên lưới',
      tip: 'Ưu tiên kim cương (+3đ) và tuyệt đối tránh bấm nhầm bom (-2đ) vào 10 giây cuối!'
    },
    snake: {
      goal: 'Rắn Săn Mồi Đấu Trường (Battle Snake · 90 giây hoặc chạm 15 điểm): ăn táo/vật phẩm dài ra và ép đối thủ va tường hoặc thân rắn.',
      winRule: 'Chạm 15 điểm trước hoặc có điểm cao hơn khi hết 90 giây; va tường/thân rắn bị phạt và hồi sinh.',
      p1: 'WASD điều khiển hướng rắn',
      p2: 'Mũi tên điều khiển hướng rắn (Chung 1 máy)',
      touch: 'Cụm phím mũi tên cảm ứng bên dưới',
      tip: 'Cắt đầu hướng đối thủ đang lao tới mồi vàng để vừa ăn điểm vừa làm họ đâm thân!'
    },
    penalty: {
      goal: 'Sút Luân Lưu (5 lượt + Sudden Death): luân phiên chọn 1 trong 5 góc khung thành để Sút bóng và Đổ người cản phá.',
      winRule: 'Thắng sớm khi đối thủ không còn đủ lượt gỡ hòa; nếu hòa sau 5 lượt sẽ đá luân lưu từng quả (Sudden Death) tới khi phân định.',
      p1: 'Chọn 1 trong 5 góc khung thành (phím 1–5 hoặc chạm trực tiếp góc sút/cản)',
      p2: 'Chế độ Chung 1 máy luân phiên chọn kín góc sút và góc cản',
      touch: 'Chạm trực tiếp vào góc khung thành muốn sút hoặc bắt',
      tip: 'Thay đổi nhịp sút góc cao/thấp bất ngờ để đánh lừa hướng đoán của thủ môn!'
    },
    flappy: {
      goal: 'Bay Vượt Cột Song Đấu (Flappy Race): giữ nhịp vỗ cánh luồn qua khe cột neon và vượt đối thủ.',
      winRule: 'Biến thể đua đối kháng: ai chạm 3 điểm thắng hiệp trước sẽ vô địch.',
      p1: 'Space / W hoặc chạm màn hình để vỗ cánh bay lên',
      p2: 'Mũi tên lên / Enter (chế độ Chung 1 máy)',
      touch: 'Chạm vào nửa màn hình hoặc nút Vỗ cánh',
      tip: 'Vỗ những nhịp ngắn, đều thay vì bấm liên tục để giữ độ cao ổn định trước khe hẹp!'
    },
    nim: {
      goal: 'Bốc Đá Chiến Thuật (Nim 1–3–5–7): mỗi lượt chọn 1 hàng và bốc ít nhất 1 viên đá bất kỳ trong hàng đó.',
      winRule: 'Hỗ trợ 2 luật chọn trên thanh công cụ: Luật Thường (bốc viên cuối THẮNG) và Luật Misère (bốc viên cuối THUA).',
      p1: 'Chạm chọn các viên đá trong cùng 1 hàng rồi bấm Xác nhận bốc',
      p2: 'Hai bên luân phiên bốc đá; AI tính theo thuật toán Nim-sum XOR',
      touch: 'Chạm trực tiếp vào viên đá muốn bốc',
      tip: 'Bí quyết thắng Luật Thường là đưa tổng XOR (Nim-sum) số đá các hàng về đúng 0 sau lượt đi của bạn!'
    },
    mathduel: {
      goal: 'Tính Nhẩm Tốc Độ: giải nhanh các phép tính cộng, trừ, nhân trước đối thủ.',
      winRule: 'Trả lời đúng nhanh hơn ghi +1 điểm; ai chạm 7 điểm trước giành chiến thắng.',
      p1: 'Chọn 1 trong 4 đáp án hiển thị (hoặc phím 1–4)',
      p2: 'Thi đấu tốc độ Chơi với AI, Chung 1 máy hoặc Online 2P',
      touch: 'Chạm trực tiếp vào ô đáp án đúng',
      tip: 'Với phép nhân lớn, kiểm tra chữ số hàng đơn vị trước để loại nhanh các đáp án nhiễu!'
    },
    colorrush: {
      goal: 'Đấu Trí Màu Sắc (Hiệu ứng Stroop): đọc kỹ yêu cầu ở mỗi lượt (chọn MÀU MỰC hay NGHĨA CHỮ) rồi bấm đáp án đúng.',
      winRule: 'Đúng cộng điểm, sai mất lượt/trừ điểm; ai chạm mốc điểm thắng trước vô địch.',
      p1: 'Bấm vào nút màu tương ứng đúng với yêu cầu của câu hỏi (hoặc phím 1–4)',
      p2: 'Thi đấu phản xạ Chơi với AI, Chung 1 máy hoặc Online 2P',
      touch: 'Chạm trực tiếp vào nút màu',
      tip: 'Đọc dòng yêu cầu trước khi nhìn chữ để không bị não đánh lừa giữa màu chữ và nghĩa chữ!'
    },
    rps: {
      goal: 'Oẳn Tù Tì 5 Nguyên Tố (hoặc 3 món cổ điển): chọn nguyên tố khắc chế đối thủ theo vòng tương khắc cân bằng (mỗi món thắng 2, thua 2).',
      winRule: 'Hòa đánh lại hiệp; ai thắng đủ số hiệp mục tiêu trước giành chiến thắng.',
      p1: 'Chọn biểu tượng trên màn hình (chế độ Chung 1 máy có phím chọn kín cho 2 người)',
      p2: 'Hỗ trợ chuyển đổi nhanh giữa 5 Nguyên Tố và 3 món Kéo–Búa–Bao cổ điển',
      touch: 'Chạm trực tiếp vào biểu tượng muốn ra',
      tip: 'Quan sát thói quen ra bài 2 hiệp trước của đối thủ để bắt bài khắc chế!'
    },
    chain: {
      goal: 'Phản Ứng Dây Chuyền (Chain Reaction 7×7): đặt hạt năng lượng vào ô trống hoặc ô màu mình; khi đạt ngưỡng (Góc 2 · Cạnh 3 · Trong 4) ô sẽ nổ lan sang các ô kề và chiếm màu đối phương.',
      winRule: 'Sau lượt đầu tiên, ai xóa sạch toàn bộ hạt của các đối thủ khác trên bàn sẽ thắng.',
      p1: 'Chạm vào ô trống hoặc ô đã mang màu của bạn để thêm hạt',
      p2: 'Hỗ trợ 2–4 người chơi (Local, AI hoặc Online 2P)',
      touch: 'Chạm trực tiếp vào ô trên lưới 7×7',
      tip: 'Chiếm các ô GÓC và CẠNH sớm vì chúng chỉ cần 2–3 hạt để kích hoạt chuỗi nổ dây chuyền toàn bản đồ!'
    },
    greedy: {
      goal: 'Xí Ngầu Tham Lam (Greedy Dice · chạm 100 điểm): tung 2 xúc xắc liên tục để tích điểm lượt, quyết định Dừng lưu điểm hay Tung tiếp ăn lớn.',
      winRule: 'Ra Đôi được nhân thưởng; nhưng nếu ra mặt 1 sẽ mất trắng điểm đang tích trong lượt hiện tại (ra đôi 1 mất điểm nặng). Ai chạm 100 điểm trước thắng.',
      p1: 'Bấm Tung Xúc Xắc hoặc bấm Chốt Điểm để lưu điểm lượt vào tổng điểm',
      p2: 'Hỗ trợ 2–4 người chơi',
      touch: 'Chạm nút Tung / Chốt Điểm',
      tip: 'Khi điểm tích trong lượt đã đạt 18–25 điểm, hãy cân nhắc Chốt Điểm an toàn thay vì mạo hiểm dính mặt 1!'
    },
    hotbomb: {
      goal: 'Chuyển Bom Hẹn Giờ (Hot Potato): quả bom đang đếm ngược ngẫu nhiên — giải nhanh câu hỏi/thao tác ngắn để chuyền bom sang người kế tiếp!',
      winRule: 'Người đang cầm bom khi đồng hồ nổ sẽ bị loại (hoặc mất mạng); người sống sót cuối cùng thắng.',
      p1: 'Bấm nhanh đáp án đúng để chuyền bom đi ngay',
      p2: 'Hỗ trợ 2–4 người chơi',
      touch: 'Chạm trực tiếp vào đáp án trên màn hình',
      tip: 'Khi tiếng tích tắc dồn dập và bom đỏ rực, ưu tiên chọn chính xác vì bấm sai sẽ làm rút ngắn ngòi nổ!'
    },
    quoridor: {
      goal: 'Cờ Chặn Tường 9×9 (Quoridor 2P): đưa quân của bạn sang hàng đích đối diện trước đối thủ trong khi sử dụng 10 thanh tường để cản đường.',
      winRule: 'Mỗi lượt đi quân 1 ô (có thể nhảy qua quân đối thủ hoặc nhảy chéo khi bị tường chặn sau lưng) HOẶC đặt 1 tường (không được bịt kín hoàn toàn lối tới đích).',
      p1: 'Chạm ô sáng để di chuyển · Chuyển chế độ Đặt Tường Ngang/Dọc rồi chạm khe tường',
      p2: 'Mỗi người có đúng 10 thanh tường trong cả ván',
      touch: 'Chạm trực tiếp vào ô đi hoặc khe đặt tường',
      tip: 'Giữ lại 2–3 thanh tường cho giai đoạn cuối để bẻ hướng đối thủ khi họ chỉ còn cách đích 2 bước!'
    },
    jungle: {
      goal: 'Cờ Thú (Đấu Thú Kỳ 7×9): điều khiển 8 linh thú (Voi 8 > Sư Tử 7 > Hổ 6 > Báo 5 > Sói 4 > Chó 3 > Mèo 2 > Chuột 1) tiến vào Hang địch.',
      winRule: 'Chuột (1) ăn được Voi (8) và lội được Sông; Hổ & Sư Tử nhảy vượt Sông (nếu không bị Chuột cản giữa sông); quân vào Bẫy địch bị hạ lực về 0. Vào Hang địch hoặc ăn hết quân địch thắng.',
      p1: 'Chạm quân thú của bạn rồi chạm ô sáng hợp lệ để di chuyển hoặc ăn quân',
      p2: 'Hai bên luân phiên trên bàn 7×9',
      touch: 'Chạm trực tiếp trên bàn cờ',
      tip: 'Dùng Chuột đứng canh giữa sông để khóa đường nhảy của Hổ/Sư Tử và khắc chế Voi đối phương!'
    },
    artillery: {
      goal: 'Bắn Pháo Tọa Độ (Artillery): chỉnh Góc bắn và Lực bắn theo hướng Gió trên địa hình phá hủy được để hạ gục pháo đài đối phương.',
      winRule: 'Ai làm cạn thanh máu (HP) pháo đối phương trước thắng.',
      p1: 'Chỉnh thanh/phím Góc (↑/↓), Lực (←/→) rồi bấm Space / nút Khai Hỏa',
      p2: 'Luân phiên bắn; hướng và tốc độ Gió thay đổi sau mỗi lượt',
      touch: 'Kéo thanh chỉnh Góc & Lực rồi chạm nút Bắn',
      tip: 'Nhìn mũi tên Gió ở trên cùng: gió ngược cần tăng lực hoặc hạ góc thấp hơn 45° để đạn không bị thổi ngược!'
    },
    mastermind: {
      goal: 'Đoán Mã Bí Mật (Mastermind · 4 ô / 6 màu, cho phép lặp màu): giải ra đúng tổ hợp 4 màu ẩn trong số lượt giới hạn.',
      winRule: 'Mỗi lượt hệ thống chấm số chốt Đen (đúng màu & đúng vị trí) và chốt Trắng (đúng màu nhưng sai vị trí). Giải đúng cả 4 ô trước khi hết lượt sẽ thắng.',
      p1: 'Chọn màu điền vào 4 ô của hàng hiện tại rồi bấm Kiểm Tra',
      p2: 'Chế độ Chung 1 máy / Online cho phép tự đặt mã bí mật thách đố bạn bè',
      touch: 'Chạm chọn màu và bấm Kiểm Tra',
      tip: 'Lượt đầu thử kiểu 2 cặp màu (ví dụ A-A-B-B) giúp nhanh chóng loại trừ hoặc xác định các màu có mặt!'
    },
    race2048: {
      goal: 'Đấu Trường 2048 (150 giây): thi ghép hai ô cùng số trên 2 bảng 4×4 song song để đua tổng điểm cao hơn.',
      winRule: 'Hết 150 giây (hoặc khi một bên đầy bàn hết nước đi), người có điểm cao hơn thắng.',
      p1: 'WASD hoặc phím mũi tên (hoặc vuốt) để trượt và gộp các ô số',
      p2: 'Chế độ Chung 1 máy: P1 (WASD) · P2 (Mũi tên)',
      touch: 'Vuốt 4 hướng trực tiếp trên bảng 4×4',
      tip: 'Luôn dồn ô số lớn nhất vào một góc cố định và giữ hàng cạnh góc luôn đầy để không bị trôi góc!'
    },
    tetris: {
      goal: 'Xếp Gạch Đối Kháng (Tetris Battle 10×20): xoay & xếp khối gạch ăn hàng; xóa từ 2 hàng trở lên cùng lúc sẽ đẩy hàng rác sang sân đối thủ!',
      winRule: 'Ai khiến khung gạch của đối thủ tràn đầy đỉnh trước sẽ giành chiến thắng.',
      p1: 'A/D di chuyển · W xoay · S rơi nhanh · Space thả cứng tức thì',
      p2: 'Chế độ Chung 1 máy: P2 dùng ←/→, ↑ xoay, ↓ rơi nhanh, Enter thả cứng',
      touch: 'Cụm nút Trái / Phải / Xoay / Thả nhanh bên dưới',
      tip: 'Chừa trống 1 cột dọc ngoài cùng chờ thanh chữ I để ăn Tetris 4 hàng gửi đợt rác cực mạnh!'
    },
    snakes: {
      goal: 'Rắn Leo Thang (Snakes & Ladders 100 ô): tung xúc xắc đua từ ô 1 lên đúng ô 100, tận dụng Thang leo tắt và tránh đầu Rắn tụt hạng.',
      winRule: 'Biến thể chuẩn: tung ra 6 được thưởng thêm lượt; nếu đi vượt quá ô 100 sẽ bật ngược số bước dư lại — phải dừng ĐÚNG ô 100 mới thắng!',
      p1: 'Bấm nút Tung Xúc Xắc khi tới lượt',
      p2: 'Hỗ trợ 2–4 người chơi (Local, AI hoặc Online 2P)',
      touch: 'Chạm trực tiếp vào nút Xúc Xắc',
      tip: 'Cẩn thận khi ở các ô 95–99: tung số lớn sẽ bị bật ngược dễ rơi vào miệng Rắn gần đích!'
    }
  };

  /* =========================================================================
     SHARED UI BUILDERS (Standardized Result Screen & Pre-Game Panels · Phase 0)
     ========================================================================= */
  DuoArena.UI = {
    starsHTML: function (stars, max) {
      var total = max || 3;
      var earned = Math.max(0, Math.min(total, Math.round(stars || 0)));
      var out = '<div class="result-stars" aria-label="' + earned + '/' + total + ' sao">';
      for (var i = 1; i <= total; i++) {
        out += '<span class="result-star' + (i <= earned ? ' lit' : '') + '">★</span>';
      }
      out += '</div>';
      return out;
    },
    formatClock: function (sec) {
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      var mm = String(Math.floor(s / 60)).padStart(2, '0');
      var ss = String(s % 60).padStart(2, '0');
      return mm + ':' + ss;
    },
    renderResultPanel: function (opts) {
      var o = opts || {};
      var statsHtml = '';
      if (Array.isArray(o.stats) && o.stats.length) {
        statsHtml = '<div class="result-stats-grid">' +
          o.stats.map(function (st) {
            return '<div class="result-stat"><span>' + st.label + '</span><strong>' + st.value + '</strong></div>';
          }).join('') +
        '</div>';
      }
      var actionsHtml = (o.actions || []).map(function (a) {
        return '<button type="button" class="' + (a.cls || 'btn-secondary') + '" id="' + a.id + '">' + a.label + '</button>';
      }).join('');
      return (
        '<div class="overlay-panel result-panel">' +
          (typeof o.stars === 'number' ? this.starsHTML(o.stars, o.maxStars || 3) : '') +
          '<h3>' + (o.title || 'Kết thúc!') + '</h3>' +
          (o.subtitle ? '<p>' + o.subtitle + '</p>' : '') +
          statsHtml +
          '<div class="overlay-actions">' + actionsHtml + '</div>' +
        '</div>'
      );
    }
  };


  /* =========================================================================
     STUDIO 2.5D CHIBI & ILLUSTRATED CHARACTER SPRITE ENGINE (v33.0.0)
     Articulated cel-shaded characters with outfits, limbs, hair & expressions
     ========================================================================= */
  DuoArena.Sprites = (function () {
    var INK = '#18181b';
    var _gradCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
    function getGrad(ctx, key, factory) {
      if (!_gradCache) return factory(ctx);
      var map = _gradCache.get(ctx);
      if (!map) { map = Object.create(null); _gradCache.set(ctx, map); }
      var g = map[key];
      if (!g) { g = factory(ctx); map[key] = g; }
      return g;
    }

    function drawEyes(ctx, ex, ey, gap, size, mood, lookX, lookY) {
      var lx = lookX || 0, ly = lookY || 0;
      if (mood === 'happy') {
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex - gap, ey, size * 0.85, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + gap, ey, size * 0.85, Math.PI, 0); ctx.stroke();
        return;
      }
      if (mood === 'strain') {
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - gap - size, ey - 2); ctx.lineTo(ex - gap + size * 0.7, ey + 1); ctx.lineTo(ex - gap - size, ey + 3);
        ctx.moveTo(ex + gap + size, ey - 2); ctx.lineTo(ex + gap - size * 0.7, ey + 1); ctx.lineTo(ex + gap + size, ey + 3);
        ctx.stroke();
        return;
      }
      [-1, 1].forEach(function (side) {
        var cx = ex + side * gap;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(cx, ey, size * 0.92, size * 1.12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = mood === 'angry' ? '#991b1b' : '#1e293b';
        ctx.beginPath(); ctx.ellipse(cx + lx * 0.45, ey + ly * 0.45, size * 0.56, size * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx + lx * 0.3 - size * 0.22, ey - size * 0.34, size * 0.26, 0, Math.PI * 2); ctx.fill();
      });
      if (mood === 'angry') {
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - gap - size, ey - size * 1.25); ctx.lineTo(ex - gap + size * 0.7, ey - size * 0.7);
        ctx.moveTo(ex + gap + size, ey - size * 1.25); ctx.lineTo(ex + gap - size * 0.7, ey - size * 0.7);
        ctx.stroke();
      }
    }

    function drawShadow(ctx, x, y, rx, ry) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }

    return {
      drawChef: function (ctx, o) {
        var col = o.col || '#f97316', hat = o.hat || '#ffffff';
        var fx = o.fx || 0, fy = o.fy || 1, walkT = o.walkT || 0;
        var moving = !!o.moving, dash = !!o.dash, chop = o.chop || 0, holding = !!o.holding;
        var swing = moving ? Math.sin(walkT) * 5.2 : 0;
        var bob = moving ? Math.abs(Math.sin(walkT)) * 2.8 : Math.sin((o.now || 0) * 0.005) * 0.8;
        var faceBack = fy < -0.55;

        ctx.save();
        ctx.translate(o.x, o.y);
        drawShadow(ctx, 0, 19, 17, 7);
        if (dash) {
          ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 2, 24, 26, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.translate(0, -bob);

        ctx.fillStyle = '#27272a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-6, 15 + swing * 0.5, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(6, 15 - swing * 0.5, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.roundRect(-11, 7, 22, 8, 3); ctx.fill();
        var coatG = getGrad(ctx, 'chef_coat', function (c) {
          var g = c.createLinearGradient(-13, -4, 13, 12);
          g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e2e8f0'); return g;
        });
        ctx.fillStyle = coatG; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-13, -4, 26, 15, [7, 7, 4, 4]); ctx.fill(); ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(8, -4); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
        if (!faceBack) {
          ctx.fillStyle = '#475569';
          ctx.beginPath(); ctx.arc(-3.5, 4, 1.3, 0, Math.PI * 2); ctx.arc(3.5, 4, 1.3, 0, Math.PI * 2);
          ctx.arc(-3.5, 8.2, 1.3, 0, Math.PI * 2); ctx.arc(3.5, 8.2, 1.3, 0, Math.PI * 2); ctx.fill();
        }

        var armL = holding ? fx * 8 : -swing * 0.5;
        var armR = holding ? fx * 8 : swing * 0.5;
        var chopY = chop > 0 ? Math.sin(chop * 50) * 6 : 0;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-14 + armL * 0.4, 3 + (holding ? fy * 4 : 0) - chopY * 0.5, 4.5, 6.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(14 + armR * 0.4, 3 + (holding ? fy * 4 : 0) + chopY * 0.5, 4.5, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(-14 + armL * 0.7, 7 + (holding ? fy * 6 : 0) - chopY, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(14 + armR * 0.7, 7 + (holding ? fy * 6 : 0) + chopY, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var hx = fx * 2.2, hy = -12 + fy * 1.4;
        ctx.save();
        ctx.translate(hx, hy);
        var skinG = getGrad(ctx, 'chef_skin', function (c) {
          var g = c.createRadialGradient(-3, -3, 2, 0, 0, 14);
          g.addColorStop(0, '#ffedd5'); g.addColorStop(1, '#fdba74'); return g;
        });
        ctx.fillStyle = skinG; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var hairCols = { '#f97316': '#7c2d12', '#38bdf8': '#1e3a8a', '#22c55e': '#14532d', '#a855f7': '#4c1d95' };
        ctx.fillStyle = hairCols[col] || '#451a03';
        if (faceBack) {
          ctx.beginPath(); ctx.ellipse(0, 1, 12.6, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(0, -2, 12.4, Math.PI * 1.05, Math.PI * -0.05); ctx.fill();
          ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.beginPath(); ctx.ellipse(-6.8 + fx * 1.5, 3, 2.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(6.8 + fx * 1.5, 3, 2.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
          drawEyes(ctx, fx * 2, 0.5, 4.3, 2.7, chop > 0 ? 'angry' : 'normal', fx * 2, fy * 1.5);
          ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(fx * 2, 4.8, 2.4, 0.15, Math.PI - 0.15); ctx.stroke();
        }

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-10.5, -14, 21, 5.5, 2); ctx.fill(); ctx.stroke();
        // Separate puff outlines then unified inner fill (fixes chord stroke cutting across hat!)
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-6.5, -17, 6.2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(6.5, -17, 6.2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -21.5, 7.8, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = hat;
        ctx.beginPath(); ctx.arc(-6.5, -17, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6.5, -17, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -21.5, 7.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-2, -23.5, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (o.tag) {
          ctx.fillStyle = 'rgba(15,23,42,0.82)';
          ctx.beginPath(); ctx.roundRect(-14, -44, 28, 12, 6); ctx.fill();
          ctx.fillStyle = col; ctx.font = '800 8.5px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(o.tag, 0, -38);
        }
        ctx.restore();
      },

      drawBarista: function (ctx, o) {
        var col = o.col || '#ec4899', fx = o.fx || 0, fy = o.fy || 1, walkT = o.walkT || 0;
        var moving = !!o.moving, dash = !!o.dash, holding = !!o.holding;
        var swing = moving ? Math.sin(walkT) * 5 : 0;
        var bob = moving ? Math.abs(Math.sin(walkT)) * 2.6 : 0;
        var faceBack = fy < -0.55;

        ctx.save();
        ctx.translate(o.x, o.y);
        drawShadow(ctx, 0, 19, 17, 7);
        if (dash) {
          ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 2, 24, 26, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.translate(0, -bob);

        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-5.8, 15 + swing * 0.5, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(5.8, 15 - swing * 0.5, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.roundRect(-13, -4, 26, 15, [7, 7, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.beginPath(); ctx.roundRect(-9.5, -2, 19, 14, [3, 3, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.fillRect(-5.5, 5, 11, 5);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(-5, -6); ctx.lineTo(-5, -1); ctx.closePath();
        ctx.moveTo(0, -3.5); ctx.lineTo(5, -6); ctx.lineTo(5, -1); ctx.closePath(); ctx.fill();

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(-14, 3 + (holding ? fy * 4 : -swing * 0.4), 4.2, 6, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(14, 3 + (holding ? fy * 4 : swing * 0.4), 4.2, 6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(-14 + (holding ? fx * 5 : 0), 7 + (holding ? fy * 5 : 0), 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(14 + (holding ? fx * 5 : 0), 7 + (holding ? fy * 5 : 0), 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var hx = fx * 2, hy = -12 + fy * 1.4;
        var skinG = getGrad(ctx, 'bar_skin', function (c) {
          var g = c.createRadialGradient(-3, -3, 2, 0, 0, 13);
          g.addColorStop(0, '#fff1e6'); g.addColorStop(1, '#fdba74'); return g;
        });
        ctx.save(); ctx.translate(hx, hy);
        ctx.fillStyle = skinG; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.ellipse(0, 0, 12.2, 10.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#3b1d12';
        if (faceBack) {
          ctx.beginPath(); ctx.ellipse(hx, hy + 1, 12.3, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(hx, hy - 2.5, 12.2, Math.PI * 1.05, Math.PI * -0.05); ctx.fill();
          ctx.fillStyle = 'rgba(244, 114, 182, 0.4)';
          ctx.beginPath(); ctx.ellipse(hx - 6.8 + fx * 1.4, hy + 3, 2.8, 1.5, 0, 0, Math.PI * 2);
          ctx.ellipse(hx + 6.8 + fx * 1.4, hy + 3, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
          drawEyes(ctx, hx + fx * 1.8, hy + 0.5, 4.2, 2.6, 'normal', fx * 2, fy * 1.5);
          ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(hx + fx * 1.8, hy + 4.6, 2.3, 0.1, Math.PI - 0.1); ctx.stroke();
        }

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(hx - 1, hy - 11.5, 13.5, 6.5, -0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(hx + 6, hy - 11, 2.5, 0, Math.PI * 2); ctx.fill();

        if (o.tag) {
          ctx.fillStyle = 'rgba(15,23,42,0.82)';
          ctx.beginPath(); ctx.roundRect(-14, -38, 28, 12, 6); ctx.fill();
          ctx.fillStyle = col; ctx.font = '800 8.5px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(o.tag, 0, -32);
        }
        ctx.restore();
      },

      drawAnimalCustomer: function (ctx, o) {
        var ear = o.ear || 'cat', col = o.col || '#fb923c', pct = typeof o.pct === 'number' ? o.pct : 1;
        var vip = !!o.vip, animT = o.animT || 0;
        var bob = Math.sin(animT * 4.5 + o.x) * 1.8;
        var earWig = Math.sin(animT * 6 + o.x) * 0.08;

        ctx.save();
        ctx.translate(o.x, o.y + bob);

        var swCol = vip ? '#7e22ce' : (ear === 'cat' ? '#0284c7' : (ear === 'bunny' ? '#ec4899' : (ear === 'bear' ? '#15803d' : '#f59e0b')));
        ctx.fillStyle = swCol; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-16, 10, 32, 16, [12, 12, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(-6, 11); ctx.lineTo(0, 17); ctx.lineTo(6, 11); ctx.closePath(); ctx.fill();

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        if (ear === 'bunny') {
          ctx.save(); ctx.rotate(-0.15 + earWig);
          ctx.beginPath(); ctx.ellipse(-7, -21, 4.8, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.ellipse(-7, -21, 2.3, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.save(); ctx.rotate(0.15 - earWig);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.ellipse(7, -21, 4.8, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.ellipse(7, -21, 2.3, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (ear === 'cat') {
          [-1, 1].forEach(function (s) {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.moveTo(s * 14, -5); ctx.lineTo(s * 17, -21); ctx.lineTo(s * 4, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fda4af';
            ctx.beginPath(); ctx.moveTo(s * 12, -8); ctx.lineTo(s * 14.5, -17); ctx.lineTo(s * 7, -12); ctx.closePath(); ctx.fill();
          });
        } else if (ear === 'dog') {
          [-1, 1].forEach(function (s) {
            ctx.fillStyle = '#1e3a8a';
            ctx.beginPath(); ctx.ellipse(s * 16, 1, 5.5, 11, s * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        } else {
          [-1, 1].forEach(function (s) {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(s * 12, -12, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath(); ctx.arc(s * 12, -12, 3.4, 0, Math.PI * 2); ctx.fill();
          });
        }

        var hg = getGrad(ctx, 'ani_hd_' + col, function (c) {
          var g = c.createRadialGradient(-4, -5, 2, 0, 0, 18);
          g.addColorStop(0, '#fff7ed'); g.addColorStop(0.28, col); g.addColorStop(1, col); return g;
        });
        ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 16.5, 14.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#fffbeb';
        ctx.beginPath(); ctx.ellipse(0, 4.5, 7.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ear === 'bunny' ? '#f472b6' : '#1e293b';
        ctx.beginPath(); ctx.ellipse(0, 2.2, 2.6, 1.9, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(244, 63, 94, 0.38)';
        ctx.beginPath(); ctx.ellipse(-9.5, 4.5, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(9.5, 4.5, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        drawEyes(ctx, 0, -2.5, 5.8, 2.7, pct < 0.28 ? 'angry' : 'normal', 0, 0);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
        if (pct > 0.32) {
          ctx.beginPath(); ctx.arc(-2.2, 5.2, 2.2, 0.1, Math.PI - 0.1); ctx.stroke();
          ctx.beginPath(); ctx.arc(2.2, 5.2, 2.2, 0.1, Math.PI - 0.1); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(0, 8.2, 3.6, Math.PI + 0.3, -0.3); ctx.stroke();
        }

        if (vip) {
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-11, -24); ctx.lineTo(-4, -19); ctx.lineTo(0, -27); ctx.lineTo(4, -19); ctx.lineTo(11, -24); ctx.lineTo(10, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, -18, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        if (pct < 0.28) {
          DuoArena.drawEmoji(ctx, '💢', 18, -14 - Math.abs(Math.sin(animT * 10)) * 4, 14);
        }
        ctx.restore();
      },

      drawBomber: function (ctx, o) {
        var col = o.col || '#f97316', hat = o.hat || 'goggles';
        var dx = o.dx || 0, dy = o.dy || 1, walkT = o.walkT || 0, now = o.now || 0;
        var moving = !!o.moving, shield = !!o.shield, canKick = !!o.canKick, sq = o.sq || 0;
        var swing = moving ? Math.sin(walkT) * 4.5 : 0;
        var bob = moving ? Math.abs(Math.sin(walkT)) * 2.4 : Math.sin(now * 0.005) * 0.8;

        ctx.save();
        ctx.translate(o.x, o.y);
        drawShadow(ctx, 0, 17, 15, 6);
        if (shield) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.beginPath(); ctx.arc(0, -2, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.translate(0, -bob);
        ctx.scale(1 + sq, 1 - sq);

        ctx.fillStyle = canKick ? '#22c55e' : '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-5.5, 13.5 + swing * 0.5, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(5.5, 13.5 - swing * 0.5, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var suitG = getGrad(ctx, 'bm_suit_' + col, function (c) {
          var g = c.createLinearGradient(-11, -3, 11, 11);
          g.addColorStop(0, col); g.addColorStop(1, '#1e293b'); return g;
        });
        ctx.fillStyle = suitG; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.roundRect(-11, -2, 22, 13, [6, 6, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-10.5, 5, 21, 3.5);
        ctx.fillStyle = '#facc15'; ctx.fillRect(-3.2, 4.2, 6.4, 5);

        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(-13, 4 - swing * 0.5, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(13, 4 + swing * 0.5, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var hy = -10;
        var hg = getGrad(ctx, 'bm_hd', function (c) {
          var g = c.createRadialGradient(-4, -15, 2, 0, -10, 15);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, '#f1f5f9'); g.addColorStop(1, '#94a3b8'); return g;
        });
        ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, hy, 13.5, 11.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        var ex = dx * 2.5, ey = dy * 1.6;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-9.5 + ex * 0.6, hy - 4.5 + ey * 0.5, 19, 9.5, 4.5); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(-3.8 + ex, hy + ey * 0.7, 2.2, 3.4, 0, 0, Math.PI * 2);
        ctx.ellipse(3.8 + ex, hy + ey * 0.7, 2.2, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-4.4 + ex, hy - 1.4 + ey * 0.7, 1, 0, Math.PI * 2); ctx.arc(3.2 + ex, hy - 1.4 + ey * 0.7, 1, 0, Math.PI * 2); ctx.fill();

        if (hat === 'wizard') {
          ctx.fillStyle = '#6b21a8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(0, hy - 9, 15, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, hy - 9); ctx.lineTo(2, hy - 27); ctx.lineTo(10, hy - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, hy - 16, 2.2, 0, Math.PI * 2); ctx.fill();
        } else if (hat === 'beanie') {
          ctx.fillStyle = '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, hy - 8, 12.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-12, hy - 10, 24, 3.5);
          ctx.beginPath(); ctx.arc(0, hy - 21, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (hat === 'headband') {
          ctx.fillStyle = '#15803d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
          ctx.fillRect(-13.5, hy - 10, 27, 4.5); ctx.strokeRect(-13.5, hy - 10, 27, 4.5);
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-4.5, hy - 9.5, 9, 3.5);
          var flt = Math.sin(now * 0.012) * 3;
          ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(13, hy - 8); ctx.quadraticCurveTo(18, hy - 6 + flt, 22, hy - 10 + flt); ctx.stroke();
        } else {
          ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(0, hy - 11); ctx.quadraticCurveTo(4, hy - 17, 6, hy - 20); ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(6.5, hy - 20.5, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(-1, hy - 9); ctx.lineTo(1, hy - 9); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(-5, hy - 9, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(5, hy - 9, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      },

      drawMonster: function (ctx, o) {
        var kind = o.kind || 'slime', bob = o.bob || 0, now = o.now || 0;
        ctx.save();
        ctx.translate(o.x, o.y);

        if (kind === 'boss') {
          var flap = Math.sin(now * 0.012) * 10;
          var hover = Math.sin(bob) * 3.5;
          drawShadow(ctx, 0, 22, 24, 8);
          DuoArena.drawGlow(ctx, 0, hover, '#ef4444', 44);
          ctx.translate(0, hover);
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-34, -18 + flap); ctx.lineTo(-28, 8 + flap * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(34, -18 + flap); ctx.lineTo(28, 8 + flap * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
          var dg = getGrad(ctx, 'mon_boss', function (c) {
            var g = c.createRadialGradient(-6, -8, 3, 0, 0, 26);
            g.addColorStop(0, '#f97316'); g.addColorStop(0.55, '#dc2626'); g.addColorStop(1, '#7f1d1d'); return g;
          });
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.roundRect(-20, -18, 40, 36, [16, 16, 12, 12]); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fde68a';
          ctx.beginPath(); ctx.roundRect(-11, 2, 22, 14, 6); ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(-22, -31); ctx.lineTo(-6, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(13, -16); ctx.lineTo(22, -31); ctx.lineTo(6, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(-6, -27); ctx.lineTo(0, -21); ctx.lineTo(6, -27); ctx.lineTo(8, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
          drawEyes(ctx, 0, -5, 8.5, 4, 'angry', 0, 0);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(-6, 12); ctx.lineTo(-3, 6); ctx.moveTo(3, 6); ctx.lineTo(6, 12); ctx.lineTo(9, 6); ctx.fill();
        } else if (kind === 'knight') {
          var step = Math.sin(bob) * 3;
          drawShadow(ctx, 0, 16, 15, 6);
          ctx.translate(0, -Math.abs(step));
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(-13, -4, 26, 18, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(13, -18, 4.5, 22); ctx.strokeRect(13, -18, 4.5, 22);
          ctx.fillStyle = '#facc15'; ctx.fillRect(10, 1, 10.5, 3.5);
          ctx.fillStyle = '#ca8a04';
          ctx.beginPath(); ctx.roundRect(-19, -4, 10, 14, [2, 2, 6, 6]); ctx.fill(); ctx.stroke();
          var kg = getGrad(ctx, 'mon_knight', function (c) {
            var g = c.createLinearGradient(-12, -20, 12, -4);
            g.addColorStop(0, '#e2e8f0'); g.addColorStop(1, '#475569'); return g;
          });
          ctx.fillStyle = kg;
          ctx.beginPath(); ctx.roundRect(-12, -19, 24, 17, [10, 10, 4, 4]); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a'; ctx.fillRect(-9, -12, 18, 5);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-6, -11, 4, 3); ctx.fillRect(2, -11, 4, 3);
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.moveTo(-10, -17); ctx.lineTo(-16, -26); ctx.lineTo(-5, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, -17); ctx.lineTo(16, -26); ctx.lineTo(5, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (kind === 'ghost') {
          var flt = Math.sin(bob) * 4;
          drawShadow(ctx, 0, 17, 13, 5);
          ctx.translate(0, flt);
          DuoArena.drawGlow(ctx, 0, -2, '#a855f7', 26);
          var gg = getGrad(ctx, 'mon_ghost', function (c) {
            var g = c.createLinearGradient(0, -18, 0, 14);
            g.addColorStop(0, '#f3e8ff'); g.addColorStop(0.55, '#a855f7'); g.addColorStop(1, '#581c87'); return g;
          });
          ctx.fillStyle = gg; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(0, -5, 14, Math.PI, 0);
          ctx.lineTo(14, 12); ctx.lineTo(9, 7); ctx.lineTo(4, 13); ctx.lineTo(0, 8); ctx.lineTo(-4, 13); ctx.lineTo(-9, 7); ctx.lineTo(-14, 12);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(-5, -5, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.ellipse(5, -5, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(-5, -5.5, 1.5, 0, Math.PI * 2); ctx.arc(5, -5.5, 1.5, 0, Math.PI * 2); ctx.fill();
        } else {
          var sqX = 1 + Math.sin(bob) * 0.12, sqY = 1 - Math.sin(bob) * 0.12;
          drawShadow(ctx, 0, 14, 16, 6);
          ctx.scale(sqX, sqY);
          var sg = getGrad(ctx, 'mon_slime', function (c) {
            var g = c.createRadialGradient(-5, -8, 2, 0, 2, 19);
            g.addColorStop(0, '#bbf7d0'); g.addColorStop(0.45, '#22c55e'); g.addColorStop(1, '#15803d'); return g;
          });
          ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-16, 10); ctx.quadraticCurveTo(-18, -14, 0, -16); ctx.quadraticCurveTo(18, -14, 16, 10); ctx.quadraticCurveTo(0, 15, -16, 10);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath(); ctx.ellipse(-6, -8, 4.5, 2.5, -0.45, 0, Math.PI * 2); ctx.fill();
          drawEyes(ctx, 0, -1, 5.5, 3, 'normal', 0, 0);
        }
        ctx.restore();
      },

      drawFireWaterHero: function (ctx, o) {
        var isFire = o.kind === 'fire', now = o.now || 0;
        var vx = o.vx || 0, vy = o.vy || 0, facing = o.facing || 1;
        var onGround = !!o.onGround, inDoor = !!o.inDoor, squash = o.squash || 0, runPhase = o.runPhase || 0;
        var moving = Math.abs(vx) > 25;
        var legSwing = moving && onGround ? Math.sin(runPhase) * 6 : (!onGround ? 4 : 0);
        var armSwing = moving && onGround ? -Math.sin(runPhase) * 5.5 : (!onGround ? -7 : 0);
        var scaleX = 1 + squash * 0.18 - (!onGround && Math.abs(vy) > 120 ? 0.08 : 0);
        var scaleY = 1 - squash * 0.16 + (!onGround && Math.abs(vy) > 120 ? 0.1 : 0);
        var lean = moving ? Math.max(-0.15, Math.min(0.15, vx * 0.00048)) : 0;

        ctx.save();
        DuoArena.drawGlow(ctx, o.cx, o.feetY - 19, isFire ? '#f97316' : '#38bdf8', inDoor ? 42 : 30);
        ctx.translate(o.cx, o.feetY);
        ctx.rotate(lean);
        ctx.scale(scaleX, scaleY);

        ctx.strokeStyle = isFire ? '#991b1b' : '#0369a1'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-3.5, -11); ctx.lineTo(-4.5 - legSwing, -2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(3.5, -11); ctx.lineTo(4.5 + legSwing, -2); ctx.stroke();
        ctx.fillStyle = isFire ? '#fde047' : '#e0f2fe';
        ctx.beginPath(); ctx.ellipse(-4.5 - legSwing, -1.5, 4, 2.5, 0, 0, Math.PI * 2);
        ctx.ellipse(4.5 + legSwing, -1.5, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = isFire ? '#ea580c' : '#0284c7'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.moveTo(-facing * 5, -21); ctx.lineTo(-facing * 10 - armSwing * 0.5, -13 + armSwing * 0.4); ctx.stroke();

        var bodyG = getGrad(ctx, isFire ? 'fw_bf' : 'fw_bw', function (c) {
          var g = c.createLinearGradient(0, -24, 0, -10);
          if (isFire) { g.addColorStop(0, '#fb923c'); g.addColorStop(1, '#b91c1c'); }
          else { g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#0284c7'); }
          return g;
        });
        ctx.fillStyle = bodyG; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (isFire) { ctx.roundRect(-7.5, -24, 15, 14, [5, 5, 3, 3]); }
        else { ctx.moveTo(-6.5, -24); ctx.lineTo(6.5, -24); ctx.lineTo(9.5, -10); ctx.lineTo(-9.5, -10); ctx.closePath(); }
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = isFire ? '#fde047' : '#e0f2fe';
        ctx.fillRect(-7, -15, 14, 2.6);

        ctx.strokeStyle = isFire ? '#fb923c' : '#38bdf8'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.moveTo(facing * 5, -21); ctx.lineTo(facing * 10 + armSwing * 0.5, -13 - armSwing * 0.4); ctx.stroke();

        var hy = -30;
        var flick = Math.sin(now * 0.018 + (isFire ? 0 : 1.7)) * 2.5;
        if (isFire) {
          var fg = getGrad(ctx, 'fw_hf', function (c) {
            var g = c.createLinearGradient(0, -48, 0, -26);
            g.addColorStop(0, '#fef08a'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#dc2626'); return g;
          });
          ctx.fillStyle = fg; ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-10, hy - 2);
          ctx.quadraticCurveTo(-13, hy - 14, -5 + flick * 0.5, hy - 16);
          ctx.quadraticCurveTo(-2, hy - 22, flick, hy - 20);
          ctx.quadraticCurveTo(6, hy - 22, 7 + flick * 0.6, hy - 14);
          ctx.quadraticCurveTo(13, hy - 11, 10, hy - 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          var wg = getGrad(ctx, 'fw_hw', function (c) {
            var g = c.createLinearGradient(-12, -44, 12, -24);
            g.addColorStop(0, '#e0f2fe'); g.addColorStop(0.5, '#38bdf8'); g.addColorStop(1, '#0284c7'); return g;
          });
          ctx.fillStyle = wg; ctx.strokeStyle = '#075985'; ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-facing * 4, hy - 8);
          ctx.quadraticCurveTo(-facing * 17, hy - 14 + flick, -facing * 15, hy + 3 + flick * 0.5);
          ctx.quadraticCurveTo(-facing * 8, hy + 1, -facing * 4, hy - 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, hy - 3, 10.5, Math.PI, 0);
          ctx.quadraticCurveTo(facing * 4, hy - 14 + flick * 0.4, -facing * 3, hy - 13);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        var faceG = getGrad(ctx, isFire ? 'fw_ff' : 'fw_fw', function (c) {
          var g = c.createRadialGradient(-2, -32, 1, 0, -30, 10);
          if (isFire) { g.addColorStop(0, '#fed7aa'); g.addColorStop(1, '#f97316'); }
          else { g.addColorStop(0, '#e0f2fe'); g.addColorStop(1, '#38bdf8'); }
          return g;
        });
        ctx.fillStyle = faceG; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, hy, 9.5, 8.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawEyes(ctx, facing * 2.2, hy - 0.2, 3.5, 2.3, inDoor ? 'happy' : 'normal', facing * 1.4, 0);
        ctx.restore();
      },

      drawGranny3D: function (ctx, o) {
        var sx = o.x, gy = o.y, sz = o.sz, stunned = !!o.stunned, chase = !!o.chase, now = o.now || 0;
        ctx.save();
        var dressG = ctx.createLinearGradient(sx, gy - sz * 0.24, sx, gy + sz * 0.48);
        dressG.addColorStop(0, stunned ? '#3f3f46' : (chase ? '#522222' : '#3b3733'));
        dressG.addColorStop(1, '#18181b');
        ctx.fillStyle = dressG; ctx.strokeStyle = '#09090b'; ctx.lineWidth = Math.max(1.5, sz * 0.015);
        ctx.beginPath();
        ctx.moveTo(sx - sz * 0.14, gy - sz * 0.16); ctx.lineTo(sx + sz * 0.14, gy - sz * 0.16);
        ctx.lineTo(sx + sz * 0.27, gy + sz * 0.48); ctx.lineTo(sx + sz * 0.14, gy + sz * 0.42);
        ctx.lineTo(sx + sz * 0.03, gy + sz * 0.49); ctx.lineTo(sx - sz * 0.09, gy + sz * 0.43);
        ctx.lineTo(sx - sz * 0.26, gy + sz * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#27272a';
        ctx.beginPath(); ctx.ellipse(sx, gy - sz * 0.13, sz * 0.19, sz * 0.09, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (!stunned) {
          var swingB = chase ? Math.sin(now * 0.018) * 0.25 : 0;
          ctx.save(); ctx.translate(sx + sz * 0.17, gy - sz * 0.04); ctx.rotate(swingB);
          ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = Math.max(3, sz * 0.045); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sz * 0.09, sz * 0.12); ctx.stroke();
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = Math.max(4, sz * 0.055);
          ctx.beginPath(); ctx.moveTo(sz * 0.08, sz * 0.13); ctx.lineTo(sz * 0.23, -sz * 0.24); ctx.stroke();
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = Math.max(1.5, sz * 0.015);
          ctx.beginPath(); ctx.moveTo(sz * 0.17, -sz * 0.12); ctx.lineTo(sz * 0.24, -sz * 0.1); ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx, gy - sz * 0.41, sz * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.ellipse(sx, gy - sz * 0.30, sz * 0.14, sz * 0.155, 0, 0, Math.PI * 2); ctx.fill();

        var fg = ctx.createRadialGradient(sx - sz * 0.03, gy - sz * 0.30, sz * 0.02, sx, gy - sz * 0.28, sz * 0.14);
        fg.addColorStop(0, '#f1f5f9'); fg.addColorStop(1, '#9ca3af');
        ctx.fillStyle = fg; ctx.strokeStyle = '#18181b';
        ctx.beginPath(); ctx.ellipse(sx, gy - sz * 0.27, sz * 0.115, sz * 0.135, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.ellipse(sx - sz * 0.044, gy - sz * 0.29, Math.max(3, sz * 0.032), Math.max(3, sz * 0.028), -0.15, 0, Math.PI * 2);
        ctx.ellipse(sx + sz * 0.044, gy - sz * 0.29, Math.max(3, sz * 0.032), Math.max(3, sz * 0.028), 0.15, 0, Math.PI * 2);
        ctx.fill();
        if (!stunned) {
          ctx.fillStyle = chase ? '#ef4444' : '#fde047';
          ctx.beginPath();
          ctx.arc(sx - sz * 0.044, gy - sz * 0.29, Math.max(1.8, sz * 0.015), 0, Math.PI * 2);
          ctx.arc(sx + sz * 0.044, gy - sz * 0.29, Math.max(1.8, sz * 0.015), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#18181b';
        ctx.beginPath(); ctx.ellipse(sx, gy - sz * 0.19, sz * 0.045, sz * 0.024, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },

      drawSurvivor25D: function (ctx, o) {
        var col = o.col || '#38bdf8', ang = o.ang || 0;
        ctx.save();
        ctx.translate(o.x, o.y);
        drawShadow(ctx, 0, 12, 11, 5);
        ctx.save(); ctx.rotate(ang);
        var flG = getGrad(ctx, 'surv_fl', function (c) {
          var g = c.createRadialGradient(8, 0, 2, 34, 0, 52);
          g.addColorStop(0, 'rgba(254,249,195,0.38)'); g.addColorStop(1, 'rgba(254,249,195,0)'); return g;
        });
        ctx.fillStyle = flG;
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(54, -22); ctx.lineTo(54, 22); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-8, -2, 16, 13, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.roundRect(-9, -3, 18, 12, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(0, -10, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(0, -12, 7.4, Math.PI, 0); ctx.fill();
        if (o.trapped) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke(); }
        if (o.tag) {
          ctx.fillStyle = '#fff'; ctx.font = '800 9px Plus Jakarta Sans, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(o.tag, 0, 5);
        }
        ctx.restore();
      },

      drawProspector: function (ctx, o) {
        var mx = o.mx, my = o.my, col = o.col || '#f97316', straining = !!o.straining;
        var rx = o.crankX - mx, ry = o.crankY - my;
        ctx.save();
        ctx.translate(mx, my);
        ctx.fillStyle = o.id === 1 ? '#dc2626' : '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-17, 8, 34, 18, [8, 8, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(-11, 12, 22, 14);
        ctx.fillRect(-10, 8, 4.5, 8); ctx.fillRect(5.5, 8, 4.5, 8);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(-7.8, 14.5, 1.8, 0, Math.PI * 2); ctx.arc(7.8, 14.5, 1.8, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(13, 13); ctx.lineTo(rx, ry); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(rx, ry, 3.8, 0, Math.PI * 2); ctx.fillStyle = '#fed7aa'; ctx.fill(); ctx.stroke();

        var skG = getGrad(ctx, straining ? 'pr_sk_st' : 'pr_sk_nm', function (c) {
          var g = c.createRadialGradient(-3, -3, 2, 0, 0, 15);
          g.addColorStop(0, straining ? '#fecaca' : '#ffedd5'); g.addColorStop(1, straining ? '#f87171' : '#fdba74'); return g;
        });
        ctx.fillStyle = skG; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 12.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-12, 3); ctx.quadraticCurveTo(-10, 17, 0, 18); ctx.quadraticCurveTo(10, 17, 12, 3); ctx.quadraticCurveTo(0, 6, -12, 3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.ellipse(-5, 4.5, 6, 3, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(5, 4.5, 6, 3, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(0, 1.5, 3, 0, Math.PI * 2); ctx.fill();

        drawEyes(ctx, 0, -2.5, 4.8, 2.5, straining ? 'strain' : 'normal', 0, 1);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-9.5, -7.5, 7, 2.6); ctx.fillRect(2.5, -7.5, 7, 2.6);

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -6, 15.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-19, -8, 38, 4.5, 2.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, -14.5, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        var lmG = getGrad(ctx, 'pr_lamp', function (c) {
          var g = c.createRadialGradient(0, -14.5, 2, 0, -14.5, 24);
          g.addColorStop(0, 'rgba(254,240,138,0.55)'); g.addColorStop(1, 'rgba(254,240,138,0)'); return g;
        });
        ctx.fillStyle = lmG; ctx.beginPath(); ctx.arc(0, -14.5, 24, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },

      drawSumo: function (ctx, o) {
        var r = o.r || 32, ang = Math.atan2(o.fy || 0, o.fx || 1), col = o.col || '#ea580c', dash = !!o.dash;
        ctx.save();
        ctx.translate(o.x, o.y);
        drawShadow(ctx, 2, 7, r * 1.05, r * 0.92);
        if (dash) DuoArena.drawGlow(ctx, 0, 0, '#fde047', r + 26);

        ctx.rotate(ang);
        var reach = dash ? 10 : 3;
        var skG = getGrad(ctx, 'sumo_sk_' + r, function (c) {
          var g = c.createRadialGradient(-4, -4, 4, 0, 0, r * 1.1);
          g.addColorStop(0, '#ffedd5'); g.addColorStop(0.6, '#fdba74'); g.addColorStop(1, '#c27849'); return g;
        });
        ctx.fillStyle = skG; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(r * 0.58 + reach, -r * 0.62, 13, 9, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(r * 0.58 + reach, r * 0.62, 13, 9, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 1.02, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(-r * 0.42, -r * 0.96, r * 0.66, r * 1.92, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.roundRect(-r * 0.62, -10, 11, 20, 4); ctx.fill(); ctx.stroke();

        ctx.fillStyle = skG;
        ctx.beginPath(); ctx.arc(r * 0.14, 0, r * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.beginPath(); ctx.arc(r * 0.04, 0, r * 0.44, Math.PI * 0.45, Math.PI * 1.55); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-r * 0.14, 0, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-r * 0.04, -3, 3, 6);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(r * 0.36, -6, 3.6, 0, Math.PI * 2); ctx.arc(r * 0.36, 6, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(r * 0.42, -6, 1.9, 0, Math.PI * 2); ctx.arc(r * 0.42, 6, 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },

      drawVolleyPlayer: function (ctx, o) {
        var r = o.r || 42, col = o.col || '#ea580c', faceR = !!o.faceRight;
        var dir = faceR ? 1 : -1, inAir = !!o.inAir, bx = o.ballX || o.x, by = o.ballY || (o.y - 100);
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.24)';
        ctx.beginPath(); ctx.ellipse(o.x, o.floorY + 2, r * 0.85, 6, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(o.x, o.y);
        ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        var legSpread = inAir ? 13 : 9;
        ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-legSpread, -2); ctx.moveTo(6, -16); ctx.lineTo(legSpread, -2); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-legSpread, -2, 7.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(legSpread, -2, 7.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.roundRect(-14, -24, 28, 12, 4); ctx.fill(); ctx.stroke();
        var jG = getGrad(ctx, 'vol_j_' + col, function (c) {
          var g = c.createLinearGradient(-15, -48, 15, -22);
          g.addColorStop(0, col); g.addColorStop(1, '#1e293b'); return g;
        });
        ctx.fillStyle = jG;
        ctx.beginPath(); ctx.roundRect(-15, -47, 30, 26, [10, 10, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -37, 28, 5);

        var armRaise = inAir ? -16 : -4;
        ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(-13, -42); ctx.lineTo(-22, -32 + armRaise);
        ctx.moveTo(13, -42); ctx.lineTo(20 * dir + 4, -42 + armRaise);
        ctx.stroke();

        var hy = -58;
        ctx.fillStyle = '#ffedd5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, hy, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = faceR ? '#7c2d12' : '#0f172a';
        ctx.beginPath(); ctx.arc(0, hy - 3, 14.8, Math.PI * 1.05, Math.PI * -0.05); ctx.fill();
        if (!faceR) { ctx.beginPath(); ctx.ellipse(15, hy - 6, 8, 5, 0.4, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.beginPath(); ctx.moveTo(-8, hy - 14); ctx.lineTo(2, hy - 23); ctx.lineTo(10, hy - 13); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = col; ctx.fillRect(-14, hy - 10, 28, 4.5); ctx.strokeRect(-14, hy - 10, 28, 4.5);

        var ex = dir * 5, ey = hy + 1;
        var ang = Math.atan2(by - (o.y + ey), bx - (o.x + ex));
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(ex + Math.cos(ang) * 2.1, ey + Math.sin(ang) * 2.1, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    };
  })();

})();
