(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});
  const W = 1280;
  const H = 840;
  const THEMES = [
    { name: 'Đền Cổ',        bg1: '#141926', bg2: '#0b0f19', stone: '#2d3748', stoneHi: '#475569', stoneLo: '#1a202c', glow: '#f97316' },
    { name: 'Đền Băng & Gió', bg1: '#0c1c2c', bg2: '#07101c', stone: '#2a4358', stoneHi: '#4a708b', stoneLo: '#162736', glow: '#38bdf8' },
    { name: 'Đền Không Gian', bg1: '#171029', bg2: '#0b0816', stone: '#362b52', stoneHi: '#594885', stoneLo: '#1f1833', glow: '#a855f7' },
    { name: 'Đại Đền Thờ',   bg1: '#1f1620', bg2: '#0e0a12', stone: '#3d303c', stoneHi: '#624d5e', stoneLo: '#221922', glow: '#fbbf24' }
  ];

  const LEVELS = [{"name": "Cổng Khởi Nguyên", "theme": 0, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [1000, 720, 120, 40], [1120, 640, 120, 40], [40, 560, 1000, 40], [160, 480, 120, 40], [40, 400, 120, 40], [240, 320, 1000, 40]], "pools": [{"x": 360, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 640, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 520, "y": 554, "w": 80, "h": 14, "kind": "toxic"}, {"x": 600, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 800, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 700, "y": 740, "kind": "water"}, {"x": 820, "y": 500, "kind": "fire"}, {"x": 380, "y": 500, "kind": "water"}, {"x": 660, "y": 260, "kind": "fire"}, {"x": 860, "y": 260, "kind": "water"}], "levers": [{"x": 726, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}], "buttons": [], "gates": [{"id": "g1", "x": 400, "y": 440, "w": 40, "h": 120, "x0": 400, "y0": 440, "x1": 400, "y1": 320, "color": "#facc15"}], "boxes": [], "fans": [], "bounces": [], "ices": [], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1044, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Thang Đá Cổ", "theme": 0, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 1000, 40], [200, 480, 120, 40], [40, 400, 120, 40], [240, 320, 1000, 40]], "pools": [{"x": 400, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 680, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 640, "y": 554, "w": 120, "h": 14, "kind": "fire"}, {"x": 360, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 560, "y": 314, "w": 80, "h": 14, "kind": "toxic"}], "gems": [{"x": 460, "y": 740, "kind": "water"}, {"x": 740, "y": 740, "kind": "fire"}, {"x": 700, "y": 500, "kind": "fire"}, {"x": 420, "y": 500, "kind": "water"}, {"x": 460, "y": 260, "kind": "fire"}, {"x": 740, "y": 260, "kind": "water"}, {"x": 940, "y": 260, "kind": "fire"}, {"x": 1020, "y": 260, "kind": "water"}], "levers": [{"x": 926, "y": 772, "w": 28, "h": 28, "target": "e1", "color": "#facc15"}], "buttons": [{"x": 884, "y": 548, "w": 32, "h": 12, "target": "e1", "color": "#facc15"}, {"x": 364, "y": 308, "w": 32, "h": 12, "target": "g2", "color": "#38bdf8"}], "gates": [{"id": "e1", "x": 1080, "y": 760, "w": 120, "h": 40, "x0": 1080, "y0": 760, "x1": 1080, "y1": 560, "color": "#facc15"}, {"id": "g2", "x": 840, "y": 200, "w": 40, "h": 120, "x0": 840, "y0": 200, "x1": 840, "y1": 80, "color": "#38bdf8"}], "boxes": [{"x": 484, "y": 286, "w": 32, "h": 34}], "fans": [], "bounces": [], "ices": [], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1044, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Khối Đá Giữ Nút", "theme": 0, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [960, 720, 120, 40], [1120, 640, 120, 40], [40, 560, 1000, 40], [200, 480, 120, 40], [40, 400, 120, 40], [240, 320, 1000, 40]], "pools": [{"x": 360, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 560, "y": 794, "w": 80, "h": 14, "kind": "toxic"}, {"x": 760, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 480, "y": 554, "w": 120, "h": 14, "kind": "water"}, {"x": 760, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 480, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 680, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 820, "y": 740, "kind": "water"}, {"x": 540, "y": 500, "kind": "water"}, {"x": 820, "y": 500, "kind": "fire"}, {"x": 540, "y": 260, "kind": "fire"}, {"x": 740, "y": 260, "kind": "water"}, {"x": 940, "y": 260, "kind": "fire"}, {"x": 1020, "y": 260, "kind": "water"}], "levers": [], "buttons": [{"x": 324, "y": 548, "w": 32, "h": 12, "target": "g1", "color": "#38bdf8"}, {"x": 884, "y": 308, "w": 32, "h": 12, "target": "g2", "color": "#facc15"}], "gates": [{"id": "g1", "x": 160, "y": 440, "w": 40, "h": 120, "x0": 160, "y0": 440, "x1": 160, "y1": 320, "color": "#38bdf8"}, {"id": "g2", "x": 1000, "y": 200, "w": 40, "h": 120, "x0": 1000, "y0": 200, "x1": 1000, "y1": 80, "color": "#facc15"}], "boxes": [{"x": 684, "y": 526, "w": 32, "h": 34}, {"x": 404, "y": 286, "w": 32, "h": 34}], "fans": [], "bounces": [], "ices": [], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1084, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1164, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Hai Ngã Song Hành", "theme": 0, "fire": {"x": 88, "y": 760}, "water": {"x": 1128, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [560, 720, 160, 40], [440, 640, 120, 40], [720, 640, 120, 40], [40, 560, 480, 40], [760, 560, 480, 40], [40, 480, 120, 40], [160, 400, 120, 40], [1120, 480, 120, 40], [1000, 400, 120, 40], [280, 320, 720, 40]], "pools": [{"x": 240, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 920, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 280, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 920, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 440, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 760, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 300, "y": 740, "kind": "fire"}, {"x": 980, "y": 740, "kind": "water"}, {"x": 340, "y": 500, "kind": "water"}, {"x": 980, "y": 500, "kind": "fire"}, {"x": 500, "y": 260, "kind": "fire"}, {"x": 820, "y": 260, "kind": "water"}, {"x": 620, "y": 260, "kind": "fire"}, {"x": 660, "y": 260, "kind": "water"}], "levers": [{"x": 406, "y": 532, "w": 28, "h": 28, "target": "b1", "color": "#facc15"}, {"x": 846, "y": 532, "w": 28, "h": 28, "target": "b2", "color": "#38bdf8"}], "buttons": [], "gates": [{"id": "b1", "x": 520, "y": 720, "w": 120, "h": 40, "x0": 520, "y0": 720, "x1": 520, "y1": 560, "color": "#facc15"}, {"id": "b2", "x": 640, "y": 720, "w": 120, "h": 40, "x0": 640, "y0": 720, "x1": 640, "y1": 560, "color": "#38bdf8"}], "boxes": [], "fans": [], "bounces": [], "ices": [], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 564, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 644, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Cơn Lốc Nguyên Tố", "theme": 1, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 1000, 40], [240, 320, 1000, 40]], "pools": [{"x": 360, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 680, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 520, "y": 554, "w": 120, "h": 14, "kind": "toxic"}, {"x": 520, "y": 314, "w": 120, "h": 14, "kind": "water"}, {"x": 800, "y": 314, "w": 120, "h": 14, "kind": "fire"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 740, "y": 740, "kind": "water"}, {"x": 1140, "y": 620, "kind": "fire"}, {"x": 1140, "y": 540, "kind": "water"}, {"x": 140, "y": 380, "kind": "fire"}, {"x": 140, "y": 300, "kind": "water"}, {"x": 580, "y": 260, "kind": "water"}, {"x": 860, "y": 260, "kind": "fire"}], "levers": [], "buttons": [], "gates": [], "boxes": [], "fans": [{"x": 1080, "y": 520, "w": 120, "h": 280, "baseY": 800, "power": 890}, {"x": 80, "y": 280, "w": 120, "h": 280, "baseY": 560, "power": 890}], "bounces": [], "ices": [{"x": 240, "y": 556, "w": 240, "h": 8}, {"x": 680, "y": 556, "w": 280, "h": 8}], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1044, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Sân Băng Lò Xo", "theme": 1, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 960, 40], [280, 320, 960, 40]], "pools": [{"x": 440, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 720, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 600, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 360, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 560, "y": 314, "w": 80, "h": 14, "kind": "toxic"}], "gems": [{"x": 500, "y": 740, "kind": "water"}, {"x": 780, "y": 740, "kind": "fire"}, {"x": 1100, "y": 580, "kind": "fire"}, {"x": 1100, "y": 500, "kind": "water"}, {"x": 660, "y": 500, "kind": "fire"}, {"x": 420, "y": 500, "kind": "water"}, {"x": 500, "y": 260, "kind": "fire"}, {"x": 740, "y": 260, "kind": "water"}], "levers": [{"x": 486, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#38bdf8"}], "buttons": [], "gates": [{"id": "g1", "x": 880, "y": 200, "w": 40, "h": 120, "x0": 880, "y0": 200, "x1": 880, "y1": 80, "color": "#38bdf8"}], "boxes": [], "fans": [], "bounces": [{"x": 1040, "y": 786, "w": 120, "h": 14, "power": 950}, {"x": 120, "y": 546, "w": 120, "h": 14, "power": 950}], "ices": [{"x": 240, "y": 796, "w": 160, "h": 8}, {"x": 560, "y": 796, "w": 120, "h": 8}, {"x": 720, "y": 556, "w": 200, "h": 8}, {"x": 320, "y": 316, "w": 200, "h": 8}], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1044, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Lốc Đẩy Khối Băng", "theme": 1, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 960, 40], [240, 320, 1000, 40]], "pools": [{"x": 360, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 600, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 400, "y": 554, "w": 120, "h": 14, "kind": "toxic"}, {"x": 720, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 600, "y": 314, "w": 80, "h": 14, "kind": "water"}, {"x": 800, "y": 314, "w": 80, "h": 14, "kind": "fire"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 660, "y": 740, "kind": "water"}, {"x": 460, "y": 460, "kind": "fire"}, {"x": 780, "y": 500, "kind": "water"}, {"x": 660, "y": 260, "kind": "water"}, {"x": 860, "y": 260, "kind": "fire"}, {"x": 380, "y": 260, "kind": "fire"}, {"x": 980, "y": 260, "kind": "water"}], "levers": [], "buttons": [{"x": 884, "y": 788, "w": 32, "h": 12, "target": "g1", "color": "#facc15"}, {"x": 444, "y": 308, "w": 32, "h": 12, "target": "g2", "color": "#38bdf8"}], "gates": [{"id": "g1", "x": 960, "y": 440, "w": 40, "h": 120, "x0": 960, "y0": 440, "x1": 960, "y1": 320, "color": "#facc15"}, {"id": "g2", "x": 1000, "y": 200, "w": 40, "h": 120, "x0": 1000, "y0": 200, "x1": 1000, "y1": 80, "color": "#38bdf8"}], "boxes": [{"x": 764, "y": 766, "w": 32, "h": 34}, {"x": 324, "y": 286, "w": 32, "h": 34}], "fans": [{"x": 1080, "y": 520, "w": 120, "h": 280, "baseY": 800, "power": 890}], "bounces": [{"x": 80, "y": 546, "w": 120, "h": 14, "power": 950}], "ices": [{"x": 560, "y": 556, "w": 120, "h": 8}, {"x": 480, "y": 316, "w": 80, "h": 8}], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 1084, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1164, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Đỉnh Băng Tuyết", "theme": 1, "fire": {"x": 88, "y": 760}, "water": {"x": 1128, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 440, 40], [800, 560, 440, 40], [280, 320, 720, 40]], "pools": [{"x": 280, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 920, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 200, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 1000, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 440, "y": 314, "w": 80, "h": 14, "kind": "toxic"}, {"x": 760, "y": 314, "w": 80, "h": 14, "kind": "toxic"}], "gems": [{"x": 340, "y": 740, "kind": "fire"}, {"x": 980, "y": 740, "kind": "water"}, {"x": 580, "y": 620, "kind": "fire"}, {"x": 700, "y": 620, "kind": "water"}, {"x": 260, "y": 500, "kind": "water"}, {"x": 1060, "y": 500, "kind": "fire"}, {"x": 500, "y": 260, "kind": "fire"}, {"x": 820, "y": 260, "kind": "water"}], "levers": [{"x": 366, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}, {"x": 886, "y": 532, "w": 28, "h": 28, "target": "g2", "color": "#38bdf8"}], "buttons": [], "gates": [{"id": "g1", "x": 400, "y": 200, "w": 40, "h": 120, "x0": 400, "y0": 200, "x1": 400, "y1": 80, "color": "#facc15"}, {"id": "g2", "x": 840, "y": 200, "w": 40, "h": 120, "x0": 840, "y0": 200, "x1": 840, "y1": 80, "color": "#38bdf8"}], "boxes": [], "fans": [{"x": 560, "y": 520, "w": 160, "h": 280, "baseY": 800, "power": 890}], "bounces": [{"x": 80, "y": 546, "w": 80, "h": 14, "power": 950}, {"x": 1120, "y": 546, "w": 80, "h": 14, "power": 950}], "ices": [{"x": 120, "y": 796, "w": 120, "h": 8}, {"x": 1040, "y": 796, "w": 120, "h": 8}, {"x": 560, "y": 316, "w": 160, "h": 8}], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 564, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 644, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Cánh Cổng Thời Không", "theme": 2, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 1200, 40], [40, 320, 1200, 40]], "pools": [{"x": 400, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 720, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 480, "y": 554, "w": 120, "h": 14, "kind": "water"}, {"x": 800, "y": 554, "w": 120, "h": 14, "kind": "fire"}, {"x": 560, "y": 314, "w": 120, "h": 14, "kind": "toxic"}], "gems": [{"x": 460, "y": 740, "kind": "fire"}, {"x": 780, "y": 740, "kind": "water"}, {"x": 540, "y": 500, "kind": "water"}, {"x": 860, "y": 500, "kind": "fire"}, {"x": 380, "y": 260, "kind": "fire"}, {"x": 820, "y": 260, "kind": "water"}, {"x": 620, "y": 220, "kind": "fire"}, {"x": 660, "y": 220, "kind": "water"}], "levers": [{"x": 1006, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#a855f7"}], "buttons": [], "gates": [{"id": "g1", "x": 960, "y": 200, "w": 40, "h": 120, "x0": 960, "y0": 200, "x1": 960, "y1": 80, "color": "#a855f7"}], "boxes": [], "fans": [], "bounces": [], "ices": [], "portals": [{"x1": 1140, "y1": 772, "x2": 140, "y2": 532, "color": "#a855f7"}, {"x1": 1140, "y1": 532, "x2": 140, "y2": 292, "color": "#38bdf8"}], "barriers": [], "movers": [], "doors": [{"x": 1044, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Màn Chắn Nguyên Tố", "theme": 2, "fire": {"x": 528, "y": 760}, "water": {"x": 728, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 480, 40], [760, 560, 480, 40], [240, 320, 800, 40]], "pools": [{"x": 240, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 960, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 240, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 960, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 600, "y": 314, "w": 80, "h": 14, "kind": "toxic"}], "gems": [{"x": 180, "y": 740, "kind": "fire"}, {"x": 1100, "y": 740, "kind": "water"}, {"x": 300, "y": 500, "kind": "fire"}, {"x": 1020, "y": 500, "kind": "water"}, {"x": 420, "y": 260, "kind": "fire"}, {"x": 860, "y": 260, "kind": "water"}], "levers": [{"x": 126, "y": 772, "w": 28, "h": 28, "target": "g2", "color": "#fb7185"}, {"x": 1126, "y": 772, "w": 28, "h": 28, "target": "g1", "color": "#38bdf8"}], "buttons": [], "gates": [{"id": "g1", "x": 360, "y": 440, "w": 40, "h": 120, "x0": 360, "y0": 440, "x1": 360, "y1": 320, "color": "#38bdf8"}, {"id": "g2", "x": 880, "y": 440, "w": 40, "h": 120, "x0": 880, "y0": 440, "x1": 880, "y1": 320, "color": "#fb7185"}], "boxes": [], "fans": [{"x": 560, "y": 520, "w": 160, "h": 280, "baseY": 800, "power": 890}], "bounces": [{"x": 80, "y": 546, "w": 120, "h": 14, "power": 950}, {"x": 1080, "y": 546, "w": 120, "h": 14, "power": 950}], "ices": [], "portals": [], "barriers": [{"x": 414, "y": 600, "w": 12, "h": 200, "kind": "fire"}, {"x": 854, "y": 600, "w": 12, "h": 200, "kind": "water"}, {"x": 494, "y": 80, "w": 12, "h": 240, "kind": "fire"}, {"x": 774, "y": 80, "w": 12, "h": 240, "kind": "water"}], "movers": [], "doors": [{"x": 324, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 884, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Bệ Bay Hư Không", "theme": 2, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 400, 40], [840, 560, 400, 40], [40, 320, 400, 40], [840, 320, 400, 40]], "pools": [{"x": 440, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 680, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 200, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 960, "y": 554, "w": 80, "h": 14, "kind": "fire"}], "gems": [{"x": 500, "y": 740, "kind": "fire"}, {"x": 740, "y": 740, "kind": "water"}, {"x": 580, "y": 500, "kind": "fire"}, {"x": 700, "y": 500, "kind": "water"}, {"x": 580, "y": 260, "kind": "water"}, {"x": 700, "y": 260, "kind": "fire"}, {"x": 1020, "y": 260, "kind": "fire"}, {"x": 1100, "y": 260, "kind": "water"}], "levers": [], "buttons": [], "gates": [], "boxes": [], "fans": [], "bounces": [], "ices": [], "portals": [{"x1": 1140, "y1": 772, "x2": 1140, "y2": 532, "color": "#a855f7"}, {"x1": 140, "y1": 532, "x2": 140, "y2": 292, "color": "#38bdf8"}], "barriers": [], "movers": [{"x": 480, "y": 560, "w": 120, "h": 20, "x0": 480, "y0": 560, "x1": 680, "y1": 560, "speed": 110}, {"x": 480, "y": 320, "w": 120, "h": 20, "x0": 480, "y0": 320, "x1": 680, "y1": 320, "speed": 120}], "doors": [{"x": 1004, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Mê Cung Dịch Chuyển", "theme": 2, "fire": {"x": 88, "y": 760}, "water": {"x": 1128, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 520, 40], [720, 560, 520, 40], [240, 320, 800, 40]], "pools": [{"x": 320, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 840, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 240, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 960, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 600, "y": 314, "w": 80, "h": 14, "kind": "toxic"}], "gems": [{"x": 380, "y": 740, "kind": "fire"}, {"x": 900, "y": 740, "kind": "water"}, {"x": 300, "y": 500, "kind": "water"}, {"x": 1020, "y": 500, "kind": "fire"}, {"x": 420, "y": 260, "kind": "fire"}, {"x": 860, "y": 260, "kind": "water"}, {"x": 540, "y": 260, "kind": "fire"}, {"x": 740, "y": 260, "kind": "water"}], "levers": [{"x": 446, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}, {"x": 806, "y": 532, "w": 28, "h": 28, "target": "g2", "color": "#38bdf8"}], "buttons": [], "gates": [{"id": "g1", "x": 440, "y": 200, "w": 40, "h": 120, "x0": 440, "y0": 200, "x1": 440, "y1": 80, "color": "#facc15"}, {"id": "g2", "x": 800, "y": 200, "w": 40, "h": 120, "x0": 800, "y0": 200, "x1": 800, "y1": 80, "color": "#38bdf8"}], "boxes": [], "fans": [], "bounces": [], "ices": [], "portals": [{"x1": 580, "y1": 772, "x2": 180, "y2": 532, "color": "#a855f7"}, {"x1": 700, "y1": 772, "x2": 1100, "y2": 532, "color": "#ec4899"}, {"x1": 100, "y1": 532, "x2": 340, "y2": 292, "color": "#38bdf8"}], "barriers": [{"x": 534, "y": 80, "w": 12, "h": 240, "kind": "fire"}, {"x": 734, "y": 80, "w": 12, "h": 240, "kind": "water"}], "movers": [{"x": 1080, "y": 520, "w": 120, "h": 20, "x0": 1080, "y0": 520, "x1": 1080, "y1": 320, "speed": 105}], "doors": [{"x": 484, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 764, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Băng Lửa Giao Tranh", "theme": 3, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 960, 40], [280, 320, 960, 40]], "pools": [{"x": 360, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 640, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 400, "y": 554, "w": 80, "h": 14, "kind": "toxic"}, {"x": 680, "y": 554, "w": 120, "h": 14, "kind": "fire"}, {"x": 480, "y": 314, "w": 80, "h": 14, "kind": "water"}, {"x": 720, "y": 314, "w": 80, "h": 14, "kind": "fire"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 700, "y": 740, "kind": "water"}, {"x": 460, "y": 500, "kind": "fire"}, {"x": 740, "y": 500, "kind": "water"}, {"x": 540, "y": 260, "kind": "water"}, {"x": 780, "y": 260, "kind": "fire"}, {"x": 940, "y": 260, "kind": "fire"}, {"x": 1020, "y": 260, "kind": "water"}], "levers": [{"x": 886, "y": 772, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}], "buttons": [{"x": 324, "y": 548, "w": 32, "h": 12, "target": "g2", "color": "#38bdf8"}], "gates": [{"id": "g1", "x": 600, "y": 440, "w": 40, "h": 120, "x0": 600, "y0": 440, "x1": 600, "y1": 320, "color": "#facc15"}, {"id": "g2", "x": 960, "y": 200, "w": 40, "h": 120, "x0": 960, "y0": 200, "x1": 960, "y1": 80, "color": "#38bdf8"}], "boxes": [{"x": 844, "y": 526, "w": 32, "h": 34}], "fans": [{"x": 1080, "y": 520, "w": 120, "h": 280, "baseY": 800, "power": 890}], "bounces": [{"x": 80, "y": 546, "w": 120, "h": 14, "power": 950}], "ices": [{"x": 520, "y": 556, "w": 120, "h": 8}, {"x": 600, "y": 316, "w": 80, "h": 8}], "portals": [], "barriers": [{"x": 1094, "y": 80, "w": 12, "h": 240, "kind": "water"}], "movers": [], "doors": [{"x": 1004, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Tháp Hộ Pháp", "theme": 3, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 440, 40], [760, 560, 480, 40], [40, 320, 440, 40], [760, 320, 480, 40]], "pools": [{"x": 400, "y": 794, "w": 80, "h": 14, "kind": "fire"}, {"x": 600, "y": 794, "w": 80, "h": 14, "kind": "toxic"}, {"x": 800, "y": 794, "w": 80, "h": 14, "kind": "water"}, {"x": 200, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 960, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 200, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 920, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 460, "y": 740, "kind": "fire"}, {"x": 860, "y": 740, "kind": "water"}, {"x": 260, "y": 500, "kind": "water"}, {"x": 1020, "y": 500, "kind": "fire"}, {"x": 580, "y": 500, "kind": "fire"}, {"x": 660, "y": 500, "kind": "water"}, {"x": 580, "y": 260, "kind": "water"}, {"x": 660, "y": 260, "kind": "fire"}], "levers": [{"x": 366, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}], "buttons": [{"x": 364, "y": 308, "w": 32, "h": 12, "target": "g2", "color": "#a855f7"}], "gates": [{"id": "g1", "x": 840, "y": 440, "w": 40, "h": 120, "x0": 840, "y0": 440, "x1": 840, "y1": 320, "color": "#facc15"}, {"id": "g2", "x": 1000, "y": 200, "w": 40, "h": 120, "x0": 1000, "y0": 200, "x1": 1000, "y1": 80, "color": "#a855f7"}], "boxes": [{"x": 124, "y": 286, "w": 32, "h": 34}], "fans": [{"x": 1080, "y": 520, "w": 120, "h": 280, "baseY": 800, "power": 890}], "bounces": [], "ices": [{"x": 840, "y": 556, "w": 80, "h": 8}], "portals": [{"x1": 100, "y1": 532, "x2": 100, "y2": 292, "color": "#38bdf8"}], "barriers": [], "movers": [{"x": 480, "y": 560, "w": 120, "h": 20, "x0": 480, "y0": 560, "x1": 640, "y1": 560, "speed": 115}, {"x": 480, "y": 320, "w": 120, "h": 20, "x0": 480, "y0": 320, "x1": 640, "y1": 320, "speed": 120}], "doors": [{"x": 1084, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1164, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Nhịp Đập Song Sinh", "theme": 3, "fire": {"x": 88, "y": 760}, "water": {"x": 1128, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 480, 40], [760, 560, 480, 40], [240, 320, 800, 40]], "pools": [{"x": 240, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 920, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 200, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 1000, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 400, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 800, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 300, "y": 740, "kind": "fire"}, {"x": 980, "y": 740, "kind": "water"}, {"x": 260, "y": 500, "kind": "water"}, {"x": 1060, "y": 500, "kind": "fire"}, {"x": 460, "y": 260, "kind": "fire"}, {"x": 860, "y": 260, "kind": "water"}, {"x": 580, "y": 220, "kind": "fire"}, {"x": 700, "y": 220, "kind": "water"}], "levers": [{"x": 406, "y": 532, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}, {"x": 846, "y": 532, "w": 28, "h": 28, "target": "g2", "color": "#38bdf8"}], "buttons": [{"x": 324, "y": 308, "w": 32, "h": 12, "target": "g3", "color": "#a855f7"}], "gates": [{"id": "g1", "x": 400, "y": 200, "w": 40, "h": 120, "x0": 400, "y0": 200, "x1": 400, "y1": 80, "color": "#facc15"}, {"id": "g2", "x": 840, "y": 200, "w": 40, "h": 120, "x0": 840, "y0": 200, "x1": 840, "y1": 80, "color": "#38bdf8"}, {"id": "g3", "x": 720, "y": 200, "w": 40, "h": 120, "x0": 720, "y0": 200, "x1": 720, "y1": 80, "color": "#a855f7"}], "boxes": [{"x": 484, "y": 286, "w": 32, "h": 34}], "fans": [{"x": 560, "y": 520, "w": 160, "h": 280, "baseY": 800, "power": 890}, {"x": 80, "y": 280, "w": 80, "h": 280, "baseY": 560, "power": 890}, {"x": 1120, "y": 280, "w": 80, "h": 280, "baseY": 560, "power": 890}], "bounces": [], "ices": [{"x": 560, "y": 316, "w": 160, "h": 8}], "portals": [], "barriers": [], "movers": [], "doors": [{"x": 564, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 644, "y": 256, "w": 46, "h": 64, "kind": "water"}]}, {"name": "Đại Đền Thờ Tối Thượng", "theme": 3, "fire": {"x": 88, "y": 760}, "water": {"x": 168, "y": 760}, "solids": [[0, 0, 1280, 40], [0, 800, 1280, 40], [0, 40, 40, 760], [1240, 40, 40, 760], [40, 560, 400, 40], [600, 560, 400, 40], [240, 320, 1000, 40]], "pools": [{"x": 360, "y": 794, "w": 120, "h": 14, "kind": "fire"}, {"x": 600, "y": 794, "w": 80, "h": 14, "kind": "toxic"}, {"x": 800, "y": 794, "w": 120, "h": 14, "kind": "water"}, {"x": 240, "y": 554, "w": 80, "h": 14, "kind": "water"}, {"x": 760, "y": 554, "w": 80, "h": 14, "kind": "fire"}, {"x": 440, "y": 314, "w": 80, "h": 14, "kind": "fire"}, {"x": 640, "y": 314, "w": 80, "h": 14, "kind": "toxic"}, {"x": 840, "y": 314, "w": 80, "h": 14, "kind": "water"}], "gems": [{"x": 420, "y": 740, "kind": "fire"}, {"x": 860, "y": 740, "kind": "water"}, {"x": 300, "y": 500, "kind": "water"}, {"x": 820, "y": 500, "kind": "fire"}, {"x": 500, "y": 260, "kind": "fire"}, {"x": 900, "y": 260, "kind": "water"}, {"x": 700, "y": 220, "kind": "fire"}, {"x": 740, "y": 220, "kind": "water"}, {"x": 1020, "y": 260, "kind": "fire"}, {"x": 1140, "y": 260, "kind": "water"}], "levers": [{"x": 926, "y": 772, "w": 28, "h": 28, "target": "g1", "color": "#facc15"}, {"x": 686, "y": 532, "w": 28, "h": 28, "target": "g2", "color": "#38bdf8"}], "buttons": [{"x": 364, "y": 308, "w": 32, "h": 12, "target": "g3", "color": "#a855f7"}], "gates": [{"id": "g1", "x": 440, "y": 720, "w": 160, "h": 40, "x0": 440, "y0": 720, "x1": 440, "y1": 560, "color": "#facc15"}, {"id": "g2", "x": 560, "y": 200, "w": 40, "h": 120, "x0": 560, "y0": 200, "x1": 560, "y1": 80, "color": "#38bdf8"}, {"id": "g3", "x": 960, "y": 200, "w": 40, "h": 120, "x0": 960, "y0": 200, "x1": 960, "y1": 80, "color": "#a855f7"}], "boxes": [{"x": 524, "y": 286, "w": 32, "h": 34}], "fans": [{"x": 1080, "y": 520, "w": 120, "h": 280, "baseY": 800, "power": 890}], "bounces": [{"x": 80, "y": 546, "w": 120, "h": 14, "power": 950}], "ices": [{"x": 720, "y": 316, "w": 80, "h": 8}], "portals": [{"x1": 980, "y1": 532, "x2": 340, "y2": 532, "color": "#a855f7"}], "barriers": [{"x": 1094, "y": 80, "w": 12, "h": 240, "kind": "water"}], "movers": [], "doors": [{"x": 1004, "y": 256, "w": 46, "h": 64, "kind": "fire"}, {"x": 1124, "y": 256, "w": 46, "h": 64, "kind": "water"}]}];

  function cloneLevel(idx) {
    return JSON.parse(JSON.stringify(LEVELS[idx]));
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem('duoarena_fw_done') || '{}'); }
    catch (e) { return {}; }
  }

  function saveProgress(idx) {
    try {
      var d = loadProgress();
      d[idx] = true;
      localStorage.setItem('duoarena_fw_done', JSON.stringify(d));
    } catch (e) {}
  }

  DuoArena.createFireWaterGame = function (container, options) {
    var mode = options.mode || 'local'; // 'local' | 'online'
    var netRole = options.netRole || null; // 'host' | 'guest'
    var isGuest = mode === 'online' && netRole === 'guest';
    var isHost = mode === 'online' && netRole === 'host';

    var lvIdx = 0;
    var lv = null;
    var fire = null, water = null;
    var particles = [];
    var timer = 0;
    var state = 'playing'; // 'playing' | 'won' | 'dead' | 'levels'
    var deadTimer = 0;
    var rafId = 0;
    var lastTime = 0;
    var accum = 0;
    var netTick = 0;
    var destroyed = false;

    // Static offscreen cache for crisp 60-144 FPS
    var bgCache = document.createElement('canvas');
    bgCache.width = W;
    bgCache.height = H;
    var bgCtx = bgCache.getContext('2d');

    var keys = {};
    var remoteInput = { l: false, r: false, u: false, d: false, x: null, y: null, f: 1 };
    var fwDelta = DuoArena.createDeltaTracker(35);
    var touchState = { fl: false, fr: false, fu: false, wl: false, wr: false, wu: false };

    container.innerHTML =
      '<div class="game-shell">' +
        '<div class="game-subbar">' +
          '<div class="subbar-group">' +
            '<span class="pill-stat" id="fw-lv-label">Màn 1/16</span>' +
            '<span class="pill-stat">Ngọc: <strong id="fw-gems">0/0</strong></span>' +
            '<span class="pill-stat">Thời gian: <strong id="fw-time">00:00</strong></span>' +
          '</div>' +
          '<div class="subbar-group">' +
            (mode === 'online'
              ? '<span class="status-banner ' + (isHost ? 'p1' : 'p2') + '">' +
                  (isHost ? 'Bạn: Lửa (← → ↑) · Phòng ' : 'Bạn: Nước (A D W / ← → ↑) · Phòng ') + (options.roomCode || '') +
                '</span>'
              : '<span class="status-banner">Lửa: ← → ↑ · Nước: A D W</span>') +
            '<button type="button" class="btn-sm" id="fw-btn-levels">Chọn màn (16)</button>' +
            '<button type="button" class="btn-sm" id="fw-btn-prev" title="Màn trước ([)">◀</button>' +
            '<button type="button" class="btn-sm" id="fw-btn-next" title="Màn sau (])">▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="canvas-wrap" id="fw-canvas-wrap">' +
          '<canvas id="fw-canvas"></canvas>' +
          '<div class="canvas-overlay hidden" id="fw-overlay"></div>' +
        '</div>' +
        (mode === 'local'
          ? '<div class="touch-controls">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn water" data-tk="wl">◀</button>' +
                '<button type="button" class="touch-btn water" data-tk="wu">▲</button>' +
                '<button type="button" class="touch-btn water" data-tk="wr">▶</button>' +
              '</div>' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn fire" data-tk="fl">◀</button>' +
                '<button type="button" class="touch-btn fire" data-tk="fu">▲</button>' +
                '<button type="button" class="touch-btn fire" data-tk="fr">▶</button>' +
              '</div>' +
            '</div>'
          : '<div class="touch-controls single-player">' +
              '<div class="touch-pad">' +
                '<button type="button" class="touch-btn ' + (isHost ? 'fire' : 'water') + '" data-tk="' + (isHost ? 'fl' : 'wl') + '">◀</button>' +
                '<button type="button" class="touch-btn ' + (isHost ? 'fire' : 'water') + '" data-tk="' + (isHost ? 'fr' : 'wr') + '">▶</button>' +
              '</div>' +
              '<button type="button" class="touch-action-big ' + (isHost ? '' : 'cyan') + '" data-tk="' + (isHost ? 'fu' : 'wu') + '">▲ NHẢY</button>' +
            '</div>') +
      '</div>';

    var canvas = container.querySelector('#fw-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = container.querySelector('#fw-overlay');
    var lvLabelEl = container.querySelector('#fw-lv-label');
    var gemsEl = container.querySelector('#fw-gems');
    var timeEl = container.querySelector('#fw-time');

    function resizeCanvas() {
      DuoArena.fitCanvas(canvas, ctx, container.querySelector('#fw-canvas-wrap'), W, H, { hasControls: true, maxScale: 1.35 });
    }

    function makePlayer(sp, kind) {
      return {
        x: sp.x, y: sp.y, w: 24, h: 38,
        vx: 0, vy: 0, kind: kind,
        onGround: false, onIce: false,
        coyote: 0, jumpBuf: 0,
        portalCd: 0, facing: 1,
        alive: true, inDoor: false
      };
    }

    function bakeStaticBg() {
      var th = THEMES[lv.theme] || THEMES[0];
      var g = bgCtx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, th.bg1);
      g.addColorStop(1, th.bg2);
      bgCtx.fillStyle = g;
      bgCtx.fillRect(0, 0, W, H);

      // Subtle architectural temple grid
      bgCtx.strokeStyle = 'rgba(255,255,255,0.032)';
      bgCtx.lineWidth = 1;
      for (var gx = 40; gx < W; gx += 40) {
        bgCtx.beginPath(); bgCtx.moveTo(gx, 0); bgCtx.lineTo(gx, H); bgCtx.stroke();
      }
      for (var gy = 40; gy < H; gy += 40) {
        bgCtx.beginPath(); bgCtx.moveTo(0, gy); bgCtx.lineTo(W, gy); bgCtx.stroke();
      }

      // Draw crisp chamfered temple stone blocks
      lv.solids.forEach(function (s) {
        var x = s[0], y = s[1], w = s[2], h = s[3];
        bgCtx.fillStyle = th.stone;
        bgCtx.fillRect(x, y, w, h);
        // Bevel highlights
        bgCtx.fillStyle = th.stoneHi;
        bgCtx.fillRect(x, y, w, 4);
        bgCtx.fillStyle = th.stoneLo;
        bgCtx.fillRect(x, y + h - 4, w, 4);
        // Brick seams per 40px tile
        bgCtx.strokeStyle = 'rgba(0,0,0,0.28)';
        bgCtx.lineWidth = 1;
        for (var tx = x; tx < x + w; tx += 40) {
          for (var ty = y; ty < y + h; ty += 40) {
            bgCtx.strokeRect(tx + 0.5, ty + 0.5, Math.min(40, x + w - tx) - 1, Math.min(40, y + h - ty) - 1);
          }
        }
      });

      // Ice surfaces
      lv.ices.forEach(function (ic) {
        bgCtx.fillStyle = '#7dd3fc';
        bgCtx.fillRect(ic.x, ic.y, ic.w, ic.h);
        bgCtx.fillStyle = '#e0f2fe';
        bgCtx.fillRect(ic.x, ic.y, ic.w, 3);
      });
    }

    function loadLevel(idx, broadcast) {
      lvIdx = (idx + LEVELS.length) % LEVELS.length;
      lv = cloneLevel(lvIdx);
      lv.levers.forEach(function (l) {
        l.on = false;
        l.inFire = false;
        l.inWater = false;
        l.cd = 0;
      });
      lv.buttons.forEach(function (b) {
        b.pressed = false;
        b.holdTimer = 0;
      });
      lv.gates.forEach(function (g) {
        g.x = g.x0; g.y = g.y0; g.dx = 0; g.dy = 0;
      });
      lv.movers.forEach(function (m) {
        m.t = 0; m.dir = 1; m.dx = 0; m.dy = 0;
      });
      lv.boxes.forEach(function (b) {
        b.vx = 0; b.vy = 0; b.portalCd = 0;
      });
      lv.gems.forEach(function (gm) { gm.taken = false; });

      fire = makePlayer(lv.fire, 'fire');
      water = makePlayer(lv.water, 'water');
      particles = [];
      timer = 0;
      deadTimer = 0;
      state = 'playing';
      overlay.classList.add('hidden');
      bakeStaticBg();
      updateHUD(true);

      remoteInput.x = null; remoteInput.y = null;
      fwDelta.reset();
      if (broadcast && isHost) {
        DuoArena.Net.send({ type: 'fw_level', idx: lvIdx });
      }
    }

    var lastHudLv = -1, lastHudGems = -1, lastHudSec = -1;
    function updateHUD(force) {
      if (force || lvIdx !== lastHudLv) {
        lastHudLv = lvIdx;
        var th = THEMES[lv.theme] || THEMES[0];
        lvLabelEl.textContent = 'Màn ' + (lvIdx + 1) + '/' + LEVELS.length + ' · ' + lv.name + ' (' + th.name + ')';
      }
      var taken = 0;
      for (var i = 0; i < lv.gems.length; i++) if (lv.gems[i].taken) taken++;
      if (force || taken !== lastHudGems) {
        lastHudGems = taken;
        gemsEl.textContent = taken + '/' + lv.gems.length;
      }
      var s = Math.floor(timer);
      if (force || s !== lastHudSec) {
        lastHudSec = s;
        var mm = String(Math.floor(s / 60)).padStart(2, '0');
        var ss = String(s % 60).padStart(2, '0');
        timeEl.textContent = mm + ':' + ss;
      }
    }

    function spawnBurst(x, y, color, count) {
      for (var i = 0; i < (count || 14); i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 60 + Math.random() * 190;
        particles.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          r: 2.5 + Math.random() * 3.5,
          color: color
        });
      }
    }

    function getAllSolids(forKind) {
      var list = [];
      for (var i = 0; i < lv.solids.length; i++) {
        var s = lv.solids[i];
        list.push({ x: s[0], y: s[1], w: s[2], h: s[3], dx: 0, dy: 0 });
      }
      for (var j = 0; j < lv.gates.length; j++) {
        var g = lv.gates[j];
        list.push({ x: g.x, y: g.y, w: g.w, h: g.h, dx: g.dx || 0, dy: g.dy || 0, isGate: true });
      }
      for (var k = 0; k < lv.movers.length; k++) {
        var m = lv.movers[k];
        list.push({ x: m.x, y: m.y, w: m.w, h: m.h, dx: m.dx || 0, dy: m.dy || 0, isMover: true });
      }
      // Elemental barriers block the opposite element
      if (forKind) {
        for (var b = 0; b < lv.barriers.length; b++) {
          var br = lv.barriers[b];
          if (br.kind !== forKind) {
            list.push({ x: br.x, y: br.y, w: br.w, h: br.h, dx: 0, dy: 0 });
          }
        }
      }
      return list;
    }

    function isInsideStaticWall(rect) {
      for (var i = 0; i < lv.solids.length; i++) {
        var s = lv.solids[i];
        if (rect.x < s[0] + s[2] && rect.x + rect.w > s[0] && rect.y < s[1] + s[3] && rect.y + rect.h > s[1]) {
          return true;
        }
      }
      return false;
    }

    function updateGatesAndMovers(dt) {
      // Determine target activation for each gate id
      var activeMap = {};
      lv.levers.forEach(function (l) {
        if (l.on) activeMap[l.target] = true;
      });
      lv.buttons.forEach(function (b) {
        if (b.pressed) activeMap[b.target] = true;
      });

      var actors = [fire, water].concat(lv.boxes);

      // Update Gates / Elevators with ANTI-CRUSH protection
      lv.gates.forEach(function (g) {
        var active = !!activeMap[g.id];
        var tx = active ? g.x1 : g.x0;
        var ty = active ? g.y1 : g.y0;
        var spd = 165 * dt;
        var dx = tx - g.x;
        var dy = ty - g.y;
        var dist = Math.hypot(dx, dy);
        var stepX = 0, stepY = 0;
        if (dist > 0.5) {
          var ratio = Math.min(1, spd / dist);
          stepX = dx * ratio;
          stepY = dy * ratio;
        }

        // Anti-crush check: if moving gate would push an actor into a static wall, pause this step
        var nextGate = { x: g.x + stepX, y: g.y + stepY, w: g.w, h: g.h };
        var blocked = false;
        for (var a = 0; a < actors.length; a++) {
          var act = actors[a];
          if (act.alive === false) continue;
          // Actor standing ON TOP of elevator rides smoothly with it
          var standingOn =
            act.x + act.w > g.x + 2 && act.x < g.x + g.w - 2 &&
            Math.abs((act.y + act.h) - g.y) <= 5;
          if (standingOn) {
            var testRide = { x: act.x + stepX, y: act.y + stepY, w: act.w, h: act.h };
            if (isInsideStaticWall(testRide)) { blocked = true; break; }
          } else if (aabb(nextGate, act)) {
            var pushed = { x: act.x + stepX, y: act.y + stepY, w: act.w, h: act.h };
            if (isInsideStaticWall(pushed)) { blocked = true; break; }
          }
        }

        if (blocked) {
          g.dx = 0; g.dy = 0;
        } else {
          // Carry riding actors
          for (var a2 = 0; a2 < actors.length; a2++) {
            var act2 = actors[a2];
            if (act2.alive === false) continue;
            var onTop =
              act2.x + act2.w > g.x + 2 && act2.x < g.x + g.w - 2 &&
              Math.abs((act2.y + act2.h) - g.y) <= 5;
            if (onTop) {
              act2.x += stepX;
              act2.y += stepY;
            }
          }
          g.x += stepX;
          g.y += stepY;
          g.dx = stepX;
          g.dy = stepY;
        }
      });

      // Update auto moving platforms
      lv.movers.forEach(function (m) {
        var totalDist = Math.hypot(m.x1 - m.x0, m.y1 - m.y0) || 1;
        m.t += (m.dir * m.speed * dt) / totalDist;
        if (m.t >= 1) { m.t = 1; m.dir = -1; }
        if (m.t <= 0) { m.t = 0; m.dir = 1; }
        var nx = m.x0 + (m.x1 - m.x0) * m.t;
        var ny = m.y0 + (m.y1 - m.y0) * m.t;
        var stepX = nx - m.x;
        var stepY = ny - m.y;

        for (var a = 0; a < actors.length; a++) {
          var act = actors[a];
          if (act.alive === false) continue;
          var onTop =
            act.x + act.w > m.x + 2 && act.x < m.x + m.w - 2 &&
            Math.abs((act.y + act.h) - m.y) <= 6;
          if (onTop) {
            var test = { x: act.x + stepX, y: act.y + stepY, w: act.w, h: act.h };
            if (!isInsideStaticWall(test)) {
              act.x += stepX;
              act.y += stepY;
            }
          }
        }
        m.x = nx; m.y = ny; m.dx = stepX; m.dy = stepY;
      });
    }

    function updateBoxes(dt) {
      var solids = getAllSolids(null);
      lv.boxes.forEach(function (b) {
        if (b.portalCd > 0) b.portalCd -= dt;
        // Fans lift boxes too
        lv.fans.forEach(function (f) {
          if (aabb(b, f)) b.vy -= f.power * 1.4 * dt;
        });
        b.vy = Math.min(b.vy + 1700 * dt, 760);
        b.vx *= Math.pow(0.08, dt);

        // X move
        b.x += b.vx * dt;
        for (var i = 0; i < solids.length; i++) {
          if (aabb(b, solids[i])) {
            if (b.vx > 0) b.x = solids[i].x - b.w;
            else if (b.vx < 0) b.x = solids[i].x + solids[i].w;
            b.vx = 0;
          }
        }
        // Y move
        b.y += b.vy * dt;
        for (var j = 0; j < solids.length; j++) {
          if (aabb(b, solids[j])) {
            if (b.vy > 0) b.y = solids[j].y - b.h;
            else if (b.vy < 0) b.y = solids[j].y + solids[j].h;
            b.vy = 0;
          }
        }
        // Bounce pads
        lv.bounces.forEach(function (bp) {
          if (aabb(b, bp)) { b.vy = -bp.power * 0.85; DuoArena.SFX.bounce(); }
        });
        // Portals
        checkPortals(b);
      });
    }

    function checkPortals(ent) {
      if (ent.portalCd > 0) return;
      for (var i = 0; i < lv.portals.length; i++) {
        var p = lv.portals[i];
        var cx = ent.x + ent.w / 2;
        var cy = ent.y + ent.h / 2;
        if (Math.hypot(cx - p.x1, cy - p.y1) < 26) {
          ent.x = p.x2 - ent.w / 2;
          ent.y = p.y2 - ent.h / 2;
          ent.portalCd = 0.72;
          DuoArena.SFX.portal();
          spawnBurst(p.x2, p.y2, p.color, 14);
          return;
        }
        if (Math.hypot(cx - p.x2, cy - p.y2) < 26) {
          ent.x = p.x1 - ent.w / 2;
          ent.y = p.y1 - ent.h / 2;
          ent.portalCd = 0.72;
          DuoArena.SFX.portal();
          spawnBurst(p.x1, p.y1, p.color, 14);
          return;
        }
      }
    }

    function updatePlayer(p, inp, dt) {
      if (!p.alive) return;
      if (p.portalCd > 0) p.portalCd -= dt;

      var solids = getAllSolids(p.kind);

      // Check ice underfoot
      p.onIce = false;
      if (p.onGround) {
        var foot = { x: p.x + 2, y: p.y + p.h, w: p.w - 4, h: 6 };
        for (var ic = 0; ic < lv.ices.length; ic++) {
          if (aabb(foot, lv.ices[ic])) { p.onIce = true; break; }
        }
      }

      var maxSpd = 290;
      var accel = p.onGround ? (p.onIce ? 560 : 2400) : 1650;
      var decel = p.onGround ? (p.onIce ? 210 : 2500) : 520;
      var dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);

      if (dir !== 0) {
        p.facing = dir;
        p.vx += dir * accel * dt;
        if (Math.abs(p.vx) > maxSpd) p.vx = dir * maxSpd;
      } else {
        if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * decel * dt;
      }

      // Jump buffer & Coyote time
      if (inp.u) p.jumpBuf = 0.11;
      else if (p.jumpBuf > 0) p.jumpBuf -= dt;

      if (p.onGround) p.coyote = 0.1;
      else if (p.coyote > 0) p.coyote -= dt;

      if (p.jumpBuf > 0 && p.coyote > 0) {
        p.vy = -650;
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        DuoArena.SFX.jump();
        if (!DuoArena.Perf.lowFx) spawnBurst(p.x + p.w / 2, p.y + p.h, p.kind === 'fire' ? '#fb923c' : '#38bdf8', 5);
      }
      if (!DuoArena.Perf.lowFx && Math.abs(p.vx) > 150 && Math.random() < dt * 16) {
        particles.push({
          x: p.x + p.w / 2 + (Math.random() - 0.5) * 10,
          y: p.y + p.h - 4,
          vx: -p.vx * 0.15 + (Math.random() - 0.5) * 30,
          vy: -25 - Math.random() * 45,
          life: 0.28 + Math.random() * 0.16,
          col: p.kind === 'fire' ? '#fb923c' : '#38bdf8',
          r: 2.2 + Math.random() * 1.8
        });
      }
      // Variable jump height (release early -> crisp short hop)
      if (!inp.u && p.vy < -220) {
        p.vy *= Math.pow(0.28, dt * 10);
      }

      // Fans updraft
      var inFan = false;
      lv.fans.forEach(function (f) {
        if (aabb(p, f)) {
          inFan = true;
          p.vy -= f.power * 2.55 * dt;
          if (p.vy < -440) p.vy = -440;
        }
      });

      // Asymmetric gravity
      if (!inFan) {
        var grav = p.vy < 0 ? 1520 : 2150;
        p.vy = Math.min(p.vy + grav * dt, 820);
      }

      // Horizontal move + push boxes
      p.x += p.vx * dt;
      for (var bi = 0; bi < lv.boxes.length; bi++) {
        var bx = lv.boxes[bi];
        if (aabb(p, bx)) {
          if (p.vx > 0 && p.y + p.h > bx.y + 8) {
            bx.vx = Math.max(bx.vx, 155);
            p.x = bx.x - p.w;
          } else if (p.vx < 0 && p.y + p.h > bx.y + 8) {
            bx.vx = Math.min(bx.vx, -155);
            p.x = bx.x + bx.w;
          }
        }
      }
      for (var si = 0; si < solids.length; si++) {
        if (aabb(p, solids[si])) {
          if (p.vx > 0) p.x = solids[si].x - p.w;
          else if (p.vx < 0) p.x = solids[si].x + solids[si].w;
          p.vx = 0;
        }
      }

      // Vertical move (stand on solids + boxes)
      p.y += p.vy * dt;
      p.onGround = false;
      for (var sj = 0; sj < solids.length; sj++) {
        if (aabb(p, solids[sj])) {
          if (p.vy > 0) {
            p.y = solids[sj].y - p.h;
            p.vy = 0;
            p.onGround = true;
          } else if (p.vy < 0) {
            p.y = solids[sj].y + solids[sj].h;
            p.vy = 0;
          }
        }
      }
      for (var bj = 0; bj < lv.boxes.length; bj++) {
        var bx2 = lv.boxes[bj];
        if (aabb(p, bx2)) {
          if (p.vy > 0 && (p.y + p.h - p.vy * dt) <= bx2.y + 10) {
            p.y = bx2.y - p.h;
            p.vy = 0;
            p.onGround = true;
          }
        }
      }

      // Bounce pads
      lv.bounces.forEach(function (bp) {
        if (aabb(p, bp) && p.vy >= -40) {
          p.vy = -bp.power;
          p.onGround = false;
          DuoArena.SFX.bounce();
          spawnBurst(bp.x + bp.w / 2, bp.y, '#34d399', 10);
        }
      });

      // Portals
      checkPortals(p);

      // Safety bounds guard (never vanish)
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 10 || p.x > W - 10 || p.y < 10 || p.y > H - 10) {
        var sp = p.kind === 'fire' ? lv.fire : lv.water;
        p.x = sp.x; p.y = sp.y; p.vx = 0; p.vy = 0;
      }

      // Pools hazard check (forgiving 6px side inset)
      for (var pi = 0; pi < lv.pools.length; pi++) {
        var pl = lv.pools[pi];
        var haz = { x: pl.x + 6, y: pl.y + 2, w: Math.max(8, pl.w - 12), h: pl.h };
        if (aabb(p, haz)) {
          var deadly = pl.kind === 'toxic' || (pl.kind !== p.kind);
          if (deadly) {
            p.alive = false;
            state = 'dead';
            deadTimer = 0.58;
            DuoArena.SFX.die();
            spawnBurst(p.x + p.w / 2, p.y + p.h / 2, p.kind === 'fire' ? '#fb923c' : '#38bdf8', 22);
            return;
          }
        }
      }

      // Collect matching gems
      for (var gi = 0; gi < lv.gems.length; gi++) {
        var gm = lv.gems[gi];
        if (!gm.taken && gm.kind === p.kind) {
          if (Math.hypot((p.x + p.w / 2) - gm.x, (p.y + p.h / 2) - gm.y) < 25) {
            gm.taken = true;
            DuoArena.SFX.gem();
            spawnBurst(gm.x, gm.y, gm.kind === 'fire' ? '#fb7185' : '#38bdf8', 12);
          }
        }
      }

      // Check door
      p.inDoor = false;
      for (var di = 0; di < lv.doors.length; di++) {
        var dr = lv.doors[di];
        if (dr.kind === p.kind) {
          var cx = p.x + p.w / 2;
          if (cx > dr.x + 6 && cx < dr.x + dr.w - 6 && Math.abs((p.y + p.h) - (dr.y + dr.h)) < 12) {
            p.inDoor = true;
          }
        }
      }
    }

    function updateSwitches(dt, fInp, wInp) {
      // HYSTERESIS LEVERS (never flicker when standing on them!)
      lv.levers.forEach(function (l) {
        if (l.cd > 0) l.cd -= dt;
        var enterBox = { x: l.x - 2, y: l.y - 2, w: l.w + 4, h: l.h + 4 };
        var exitBox  = { x: l.x - 16, y: l.y - 12, w: l.w + 32, h: l.h + 20 };

        var fEnter = fire.alive && aabb(fire, enterBox);
        var fStay  = fire.alive && aabb(fire, exitBox);
        if (fEnter && !l.inFire && l.cd <= 0) {
          l.on = !l.on; l.inFire = true; l.cd = 0.36; DuoArena.SFX.lever();
        } else if (fEnter && fInp.d && l.cd <= 0) {
          l.on = !l.on; l.cd = 0.36; DuoArena.SFX.lever();
        }
        if (!fStay) l.inFire = false;

        var wEnter = water.alive && aabb(water, enterBox);
        var wStay  = water.alive && aabb(water, exitBox);
        if (wEnter && !l.inWater && l.cd <= 0) {
          l.on = !l.on; l.inWater = true; l.cd = 0.36; DuoArena.SFX.lever();
        } else if (wEnter && wInp.d && l.cd <= 0) {
          l.on = !l.on; l.cd = 0.36; DuoArena.SFX.lever();
        }
        if (!wStay) l.inWater = false;
      });

      // DEBOUNCED BUTTONS (80ms grace)
      var pressers = [fire, water].concat(lv.boxes);
      lv.buttons.forEach(function (b) {
        var hit = false;
        var zone = { x: b.x - 2, y: b.y - 6, w: b.w + 4, h: b.h + 8 };
        for (var i = 0; i < pressers.length; i++) {
          var pr = pressers[i];
          if (pr.alive === false) continue;
          if (aabb(pr, zone)) { hit = true; break; }
        }
        if (hit) {
          if (!b.pressed) DuoArena.SFX.lever();
          b.pressed = true;
          b.holdTimer = 0.08;
        } else {
          if (b.holdTimer > 0) b.holdTimer -= dt;
          else b.pressed = false;
        }
      });
    }

    function readInputs() {
      var fInp, wInp;
      if (mode === 'local') {
        fInp = {
          l: !!(keys['ArrowLeft'] || touchState.fl),
          r: !!(keys['ArrowRight'] || touchState.fr),
          u: !!(keys['ArrowUp'] || touchState.fu),
          d: !!keys['ArrowDown']
        };
        wInp = {
          l: !!(keys['KeyA'] || touchState.wl),
          r: !!(keys['KeyD'] || touchState.wr),
          u: !!(keys['KeyW'] || touchState.wu),
          d: !!keys['KeyS']
        };
      } else if (isHost) {
        fInp = {
          l: !!(keys['ArrowLeft'] || keys['KeyA'] || touchState.fl || touchState.wl),
          r: !!(keys['ArrowRight'] || keys['KeyD'] || touchState.fr || touchState.wr),
          u: !!(keys['ArrowUp'] || keys['KeyW'] || touchState.fu || touchState.wu),
          d: !!(keys['ArrowDown'] || keys['KeyS'])
        };
        wInp = remoteInput;
      } else {
        // Guest sends its controls to host
        wInp = {
          l: !!(keys['ArrowLeft'] || keys['KeyA'] || touchState.fl || touchState.wl),
          r: !!(keys['ArrowRight'] || keys['KeyD'] || touchState.fr || touchState.wr),
          u: !!(keys['ArrowUp'] || keys['KeyW'] || touchState.fu || touchState.wu),
          d: !!(keys['ArrowDown'] || keys['KeyS'])
        };
        fInp = { l: false, r: false, u: false, d: false };
      }
      return { f: fInp, w: wInp };
    }

    function stepPhysics(dt) {
      // Particles always animate
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 420 * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      if (isGuest) {
        if (!stepPhysics.sendPose) stepPhysics.sendPose = DuoArena.createPoseSender('fw_input');
        var inp = readInputs().w;
        if (state === 'playing' && water.alive) updatePlayer(water, inp, dt);
        var kSig = (inp.l ? 1 : 0) + '' + (inp.r ? 1 : 0) + '' + (inp.u ? 1 : 0) + '' + (inp.d ? 1 : 0);
        stepPhysics.sendPose({
          l: inp.l ? 1 : 0, r: inp.r ? 1 : 0, u: inp.u ? 1 : 0, d: inp.d ? 1 : 0,
          x: Math.round(water.x), y: Math.round(water.y), f: water.facing
        }, kSig, water.x, water.y);
        if (typeof fire.tx === 'number') {
          if (Math.hypot(fire.tx - fire.x, fire.ty - fire.y) > 180) { fire.x = fire.tx; fire.y = fire.ty; }
          else {
            fire.x = DuoArena.smoothVel(fire.x, fire.tx, fire.tvx || 0, dt, 22, 180);
            fire.y = DuoArena.smoothVel(fire.y, fire.ty, fire.tvy || 0, dt, 22, 180);
          }
        }
        lv.gates.forEach(function (g) {
          if (typeof g.tx === 'number') { g.x = DuoArena.smooth(g.x, g.tx, dt, 22); g.y = DuoArena.smooth(g.y, g.ty, dt, 22); }
        });
        lv.movers.forEach(function (m) {
          if (typeof m.tx === 'number') { m.x = DuoArena.smooth(m.x, m.tx, dt, 22); m.y = DuoArena.smooth(m.y, m.ty, dt, 22); }
        });
        lv.boxes.forEach(function (b) {
          if (typeof b.tx === 'number') { b.x = DuoArena.smooth(b.x, b.tx, dt, 22); b.y = DuoArena.smooth(b.y, b.ty, dt, 22); }
        });
        return;
      }

      if (state === 'dead') {
        deadTimer -= dt;
        if (deadTimer <= 0) loadLevel(lvIdx, true);
        return;
      }
      if (state !== 'playing') return;

      timer += dt;
      var inps = readInputs();
      updateSwitches(dt, inps.f, inps.w);
      updateGatesAndMovers(dt);
      updateBoxes(dt);
      updatePlayer(fire, inps.f, dt);
      updatePlayer(water, inps.w, dt);
      if (isHost && water.alive && state === 'playing' && typeof remoteInput.x === 'number') {
        DuoArena.applyClientPos(water, remoteInput.x, remoteInput.y, dt, 160);
        if (remoteInput.f) water.facing = remoteInput.f;
      }

      if (fire.alive && water.alive && fire.inDoor && water.inDoor) {
        state = 'won';
        saveProgress(lvIdx);
        DuoArena.SFX.win();
        showWinOverlay();
        if (isHost) DuoArena.Net.send({ type: 'fw_won', lvIdx: lvIdx, timer: timer });
      }

      if (isHost) {
        netTick += dt;
        var netRate = DuoArena.Net.isP2P() ? 0.022 : 0.036;
        if (netTick >= netRate) {
          netTick = 0;
          var hb = fwDelta.tick();
          var lArr = lv.levers.map(function (l) { return l.on ? 1 : 0; });
          var btArr = lv.buttons.map(function (b) { return b.pressed ? 1 : 0; });
          var gmArr = lv.gems.map(function (gm) { return gm.taken ? 1 : 0; });
          var pkt = {
            type: 'fw_state',
            lvIdx: lvIdx,
            timer: Math.round(timer * 10) / 10,
            f: [Math.round(fire.x), Math.round(fire.y), fire.facing, fire.alive ? 1 : 0, Math.round(fire.vx), Math.round(fire.vy)],
            w: [Math.round(water.x), Math.round(water.y), water.facing, water.alive ? 1 : 0],
            g: lv.gates.map(function (g) { return [Math.round(g.x), Math.round(g.y)]; }),
            m: lv.movers.map(function (m) { return [Math.round(m.x), Math.round(m.y)]; }),
            b: lv.boxes.map(function (b) { return [Math.round(b.x), Math.round(b.y)]; })
          };
          if (hb || fwDelta.changed('l', lArr)) pkt.l = lArr;
          if (hb || fwDelta.changed('bt', btArr)) pkt.bt = btArr;
          if (hb || fwDelta.changed('gm', gmArr)) pkt.gm = gmArr;
          DuoArena.Net.send(pkt);
        }
      }
    }

    function drawCharacter(p, now) {
      if (!p.alive) return;
      var isFire = p.kind === 'fire';
      var cx = p.x + p.w / 2;
      var bob = Math.sin(now * 0.012 + (isFire ? 0 : 2)) * 1.5;

      ctx.save();
      DuoArena.drawGlow(ctx, cx, p.y + p.h * 0.5, isFire ? '#f97316' : '#38bdf8', 28);

      // Body teardrop / flame shape
      var grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      if (isFire) {
        grad.addColorStop(0, '#fde047');
        grad.addColorStop(0.45, '#f97316');
        grad.addColorStop(1, '#dc2626');
      } else {
        grad.addColorStop(0, '#e0f2fe');
        grad.addColorStop(0.45, '#38bdf8');
        grad.addColorStop(1, '#0284c7');
      }

      var sway = Math.sin(now * 0.018 + (isFire ? 0 : 1.7)) * 2.4 - (p.vx || 0) * 0.012;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx + sway, p.y - (isFire ? 8 : 5) + bob);
      ctx.quadraticCurveTo(p.x + p.w + 4, p.y + 15, p.x + p.w, p.y + p.h - 4);
      ctx.quadraticCurveTo(cx, p.y + p.h + 3, p.x, p.y + p.h - 4);
      ctx.quadraticCurveTo(p.x - 4, p.y + 15, cx + sway, p.y - (isFire ? 8 : 5) + bob);
      ctx.fill();
      if (isFire) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(cx + sway * 1.1, p.y - 2 + bob);
        ctx.quadraticCurveTo(cx + 6, p.y + 12, cx, p.y + 22);
        ctx.quadraticCurveTo(cx - 6, p.y + 12, cx + sway * 1.1, p.y - 2 + bob);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(224,242,254,0.55)';
        ctx.beginPath();
        ctx.ellipse(cx - 4, p.y + 10 + bob * 0.5, 3.2, 6, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Eyes
      var ex = cx + p.facing * 2.5;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - 4, p.y + 18, 3.2, 0, Math.PI * 2);
      ctx.arc(ex + 4, p.y + 18, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex - 4 + p.facing * 1.1, p.y + 18, 1.5, 0, Math.PI * 2);
      ctx.arc(ex + 4 + p.facing * 1.1, p.y + 18, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function render(now) {
      ctx.drawImage(bgCache, 0, 0);

      // Fans (animated vertical air streaks)
      lv.fans.forEach(function (f) {
        var grad = ctx.createLinearGradient(f.x, f.baseY, f.x, f.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
        ctx.fillStyle = grad;
        ctx.fillRect(f.x, f.y, f.w, f.h);
        // Fan base grate
        ctx.fillStyle = '#475569';
        ctx.fillRect(f.x, f.baseY - 10, f.w, 10);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(f.x + 6, f.baseY - 7, f.w - 12, 4);
        // Rising wind lines
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.lineWidth = 2;
        for (var i = 0; i < 4; i++) {
          var lx = f.x + 14 + (i * (f.w - 28)) / 3;
          var prog = ((now * 0.0016 + i * 0.27) % 1);
          var ly = f.baseY - 12 - prog * (f.h - 24);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx, ly - 24);
          ctx.stroke();
        }
      });

      // Ambient temple motes
      var thGlow = (THEMES[lv.theme] || THEMES[0]).glow;
      ctx.save();
      ctx.fillStyle = thGlow;
      for (var am = 0; am < 14; am++) {
        var mx = ((am * 197 + now * 0.014) % (W - 80)) + 40;
        var my = ((am * 131 - now * 0.018) % (H - 80) + (H - 80)) % (H - 80) + 40;
        ctx.globalAlpha = 0.16 + 0.12 * Math.sin(now * 0.003 + am);
        ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Doors (illuminate when matching character enters)
      lv.doors.forEach(function (d) {
        var col = d.kind === 'fire' ? '#f97316' : '#38bdf8';
        var lit = (d.kind === 'fire' && fire && fire.inDoor) || (d.kind === 'water' && water && water.inDoor);
        ctx.save();
        if (lit) DuoArena.drawGlow(ctx, d.x + d.w / 2, d.y + d.h / 2, col, 38);
        ctx.fillStyle = lit ? (d.kind === 'fire' ? '#5c1f12' : '#0c3b59') : (d.kind === 'fire' ? '#2c1210' : '#0b2233');
        ctx.strokeStyle = col;
        ctx.lineWidth = lit ? 4 : 3;
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, [12, 12, 0, 0]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = lit ? '#fde047' : col;
        ctx.beginPath();
        ctx.arc(d.x + d.w / 2, d.y + 28, lit ? 9 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Portals
      lv.portals.forEach(function (p) {
        [[p.x1, p.y1], [p.x2, p.y2]].forEach(function (pt) {
          ctx.save();
          ctx.translate(pt[0], pt[1]);
          ctx.rotate(now * 0.004);
          DuoArena.drawGlow(ctx, 0, 0, p.color, 26);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      });

      // Elemental Barriers
      lv.barriers.forEach(function (br) {
        var col = br.kind === 'fire' ? 'rgba(249,115,22,0.55)' : 'rgba(56,189,248,0.55)';
        var rim = br.kind === 'fire' ? '#fdba74' : '#7dd3fc';
        ctx.fillStyle = col;
        ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.strokeStyle = rim;
        ctx.lineWidth = 2;
        ctx.strokeRect(br.x, br.y, br.w, br.h);
      });

      // Pools (dynamic wavy liquid surface + glowing bubbles)
      lv.pools.forEach(function (pl) {
        var col = pl.kind === 'fire' ? '#f97316' : (pl.kind === 'water' ? '#0ea5e9' : '#22c55e');
        var hi  = pl.kind === 'fire' ? '#fde047' : (pl.kind === 'water' ? '#bae6fd' : '#bbf7d0');
        ctx.fillStyle = col;
        ctx.fillRect(pl.x, pl.y + 2, pl.w, pl.h - 2);
        ctx.strokeStyle = hi; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        for (var wx = 0; wx <= pl.w; wx += 10) {
          var wy = pl.y + 2 + Math.sin(now * 0.007 + (pl.x + wx) * 0.09) * 2.2;
          if (wx === 0) ctx.moveTo(pl.x + wx, wy); else ctx.lineTo(pl.x + wx, wy);
        }
        ctx.stroke();
        var bx = pl.x + ((now * 0.02 + pl.x) % Math.max(16, pl.w - 12)) + 6;
        var bLift = (Math.sin(now * 0.005 + pl.x) * 0.5 + 0.5) * 7;
        ctx.fillStyle = hi; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.arc(bx, pl.y - bLift, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Bounce pads
      lv.bounces.forEach(function (bp) {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(bp.x, bp.y + 5, bp.w, bp.h - 5);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(bp.x + 2, bp.y, bp.w - 4, 6);
      });

      // Gates / Elevators
      lv.gates.forEach(function (g) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(g.x + 1.5, g.y + 1.5, g.w - 3, g.h - 3);
      });

      // Moving platforms
      lv.movers.forEach(function (m) {
        ctx.fillStyle = '#312e81';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(m.x, m.y, m.w, m.h, 6);
        ctx.fill();
        ctx.stroke();
      });

      // Levers
      lv.levers.forEach(function (l) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(l.x + 2, l.y + l.h - 7, l.w - 4, 7);
        var cx = l.x + l.w / 2;
        var cy = l.y + l.h - 7;
        var ang = l.on ? 0.55 : -0.55;
        ctx.strokeStyle = l.color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.sin(ang) * 22, cy - Math.cos(ang) * 22);
        ctx.stroke();
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(ang) * 22, cy - Math.cos(ang) * 22, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Buttons
      lv.buttons.forEach(function (b) {
        var h = b.pressed ? 5 : 11;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y + (b.h - h), b.w, h);
        ctx.fillStyle = '#334155';
        ctx.fillRect(b.x - 3, b.y + b.h - 3, b.w + 6, 4);
      });

      // Boxes
      lv.boxes.forEach(function (b) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        ctx.beginPath();
        ctx.moveTo(b.x + 4, b.y + 4); ctx.lineTo(b.x + b.w - 4, b.y + b.h - 4);
        ctx.moveTo(b.x + b.w - 4, b.y + 4); ctx.lineTo(b.x + 4, b.y + b.h - 4);
        ctx.stroke();
      });

      // Gems
      lv.gems.forEach(function (gm) {
        if (gm.taken) return;
        var y = gm.y + Math.sin(now * 0.005 + gm.x) * 3;
        ctx.save();
        ctx.translate(gm.x, y);
        var gCol = gm.kind === 'fire' ? '#fb7185' : '#38bdf8';
        DuoArena.drawGlow(ctx, 0, 0, gCol, 18);
        ctx.fillStyle = gCol;
        ctx.beginPath();
        ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(0, 11); ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(5, -2); ctx.lineTo(0, 2); ctx.lineTo(-5, -2); ctx.closePath(); ctx.fill();
        var spk = Math.max(0, Math.sin(now * 0.006 + gm.x) - 0.45) * 1.8;
        if (spk > 0.1 && DuoArena.FX) DuoArena.FX.drawSparkle(ctx, -4, -6, 6 * spk, '#ffffff', spk);
        ctx.restore();
      });

      // Players
      drawCharacter(fire, now);
      drawCharacter(water, now);

      // Particles
      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function showWinOverlay() {
      var taken = lv.gems.filter(function (g) { return g.taken; }).length;
      var isLast = lvIdx >= LEVELS.length - 1;
      overlay.innerHTML =
        '<div class="overlay-panel">' +
          '<h3>Hoàn thành Màn ' + (lvIdx + 1) + '!</h3>' +
          '<p>' + lv.name + ' · Ngọc thu thập: <strong>' + taken + '/' + lv.gems.length + '</strong> · Thời gian: <strong>' + timeEl.textContent + '</strong></p>' +
          (isGuest
            ? '<p style="color:#7dd3fc;margin-bottom:0;">Đang chờ chủ phòng chọn màn tiếp theo...</p>'
            : '<div class="overlay-actions">' +
                '<button type="button" class="btn-secondary" id="fw-ov-replay">Chơi lại (R)</button>' +
                (isLast ? '' : '<button type="button" class="btn-primary" id="fw-ov-next">Màn tiếp theo ▶</button>') +
                '<button type="button" class="btn-secondary" id="fw-ov-list">Chọn màn</button>' +
              '</div>') +
        '</div>';
      overlay.classList.remove('hidden');
      if (!isGuest) {
        overlay.querySelector('#fw-ov-replay').onclick = function () { loadLevel(lvIdx, true); };
        var nx = overlay.querySelector('#fw-ov-next');
        if (nx) nx.onclick = function () { loadLevel(lvIdx + 1, true); };
        overlay.querySelector('#fw-ov-list').onclick = showLevelPicker;
      }
    }

    function showLevelPicker() {
      state = 'levels';
      var done = loadProgress();
      var html = '<div class="overlay-panel"><h3>Chọn màn chơi (16 màn)</h3><div class="fw-level-grid">';
      LEVELS.forEach(function (item, i) {
        var cls = 'fw-lv-btn' + (i === lvIdx ? ' active' : '') + (done[i] ? ' done' : '');
        html += '<button type="button" class="' + cls + '" data-lv="' + i + '"><strong>Màn ' + (i + 1) + '</strong><span>' + THEMES[item.theme].name + '</span></button>';
      });
      html += '</div><div class="overlay-actions"><button type="button" class="btn-secondary" id="fw-ov-close">Đóng</button></div></div>';
      overlay.innerHTML = html;
      overlay.classList.remove('hidden');
      overlay.querySelectorAll('[data-lv]').forEach(function (btn) {
        btn.onclick = function () {
          if (isGuest) {
            DuoArena.toast('Chủ phòng là người chọn màn chơi.');
            overlay.classList.add('hidden');
            state = 'playing';
            return;
          }
          loadLevel(Number(btn.dataset.lv), true);
        };
      });
      overlay.querySelector('#fw-ov-close').onclick = function () {
        overlay.classList.add('hidden');
        state = 'playing';
      };
    }

    // Online message handler
    if (mode === 'online') {
      DuoArena.Net.onMessage(function (msg) {
        if (!msg) return;
        if (isHost && msg.type === 'fw_req_restart') {
          loadLevel(lvIdx, true);
          DuoArena.toast('🔄 Khách đã yêu cầu chơi lại màn ' + (lvIdx + 1) + '!');
        } else if (isHost && msg.type === 'fw_input') {
          remoteInput = {
            l: !!msg.l, r: !!msg.r, u: !!msg.u, d: !!msg.d,
            x: typeof msg.x === 'number' ? msg.x : remoteInput.x,
            y: typeof msg.y === 'number' ? msg.y : remoteInput.y,
            f: msg.f || remoteInput.f
          };
        } else if (isGuest && msg.type === 'fw_level') {
          loadLevel(msg.idx, false);
        } else if (isGuest && msg.type === 'fw_won') {
          state = 'won';
          DuoArena.SFX.win();
          showWinOverlay();
        } else if (isGuest && msg.type === 'fw_state') {
          var changedLv = msg.lvIdx !== lvIdx;
          if (changedLv) loadLevel(msg.lvIdx, false);
          timer = msg.timer || 0;
          var wasFAlive = fire.alive, wasWAlive = water.alive;
          fire.tx = msg.f[0]; fire.ty = msg.f[1]; fire.facing = msg.f[2]; fire.alive = !!msg.f[3];
          fire.tvx = msg.f[4] || 0; fire.tvy = msg.f[5] || 0;
          water.tx = msg.w[0]; water.ty = msg.w[1]; water.alive = !!msg.w[3];
          if (changedLv || (!wasFAlive && fire.alive)) { fire.x = fire.tx; fire.y = fire.ty; }
          if (changedLv || (!wasWAlive && water.alive) || Math.hypot(water.tx - water.x, water.ty - water.y) > 220) {
            water.x = water.tx; water.y = water.ty; water.vx = 0; water.vy = 0;
          }
          if ((wasFAlive && !fire.alive) || (wasWAlive && !water.alive)) DuoArena.SFX.die();
          (msg.g || []).forEach(function (p, i) { if (lv.gates[i]) { lv.gates[i].tx = p[0]; lv.gates[i].ty = p[1]; if (changedLv) { lv.gates[i].x = p[0]; lv.gates[i].y = p[1]; } } });
          (msg.m || []).forEach(function (p, i) { if (lv.movers[i]) { lv.movers[i].tx = p[0]; lv.movers[i].ty = p[1]; if (changedLv) { lv.movers[i].x = p[0]; lv.movers[i].y = p[1]; } } });
          (msg.b || []).forEach(function (p, i) { if (lv.boxes[i]) { lv.boxes[i].tx = p[0]; lv.boxes[i].ty = p[1]; if (changedLv) { lv.boxes[i].x = p[0]; lv.boxes[i].y = p[1]; } } });
          var leverHit = false, gemHit = false;
          if (msg.l) msg.l.forEach(function (v, i) { if (lv.levers[i] && lv.levers[i].on !== !!v) { lv.levers[i].on = !!v; leverHit = true; } });
          if (msg.bt) msg.bt.forEach(function (v, i) { if (lv.buttons[i]) lv.buttons[i].pressed = !!v; });
          if (msg.gm) msg.gm.forEach(function (v, i) { if (lv.gems[i] && !lv.gems[i].taken && !!v) { lv.gems[i].taken = true; gemHit = true; } else if (lv.gems[i]) lv.gems[i].taken = !!v; });
          if (gemHit) DuoArena.SFX.gem();
          else if (leverHit) DuoArena.SFX.lever();
        }
      });
    }

    // Events (Unikey / Vietnamese IME safe)
    var keyCtrl = DuoArena.createKeyInput(keys, {
      onDown: function (code) {
        if (code === 'BracketLeft' && !isGuest) loadLevel(lvIdx - 1, true);
        if (code === 'BracketRight' && !isGuest) loadLevel(lvIdx + 1, true);
      }
    });
    window.addEventListener('resize', resizeCanvas);

    container.querySelector('#fw-btn-levels').onclick = function (e) { e.currentTarget.blur(); showLevelPicker(); };
    container.querySelector('#fw-btn-prev').onclick = function (e) { e.currentTarget.blur(); if (!isGuest) loadLevel(lvIdx - 1, true); };
    container.querySelector('#fw-btn-next').onclick = function (e) { e.currentTarget.blur(); if (!isGuest) loadLevel(lvIdx + 1, true); };

    // Touch buttons (anti-stick)
    var fwTouchCleanups = [];
    container.querySelectorAll('[data-tk]').forEach(function (btn) {
      var k = btn.dataset.tk;
      fwTouchCleanups.push(DuoArena.bindHoldButton(btn, function () { touchState[k] = true; }, function () { touchState[k] = false; }));
    });

    function loop(now) {
      if (destroyed) return;
      if (!lastTime) lastTime = now;
      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      accum += dt;
      var fixed = 1 / 60;
      while (accum >= fixed) {
        stepPhysics(fixed);
        accum -= fixed;
      }
      updateHUD();
      render(now);
      rafId = requestAnimationFrame(loop);
    }

    resizeCanvas();
    loadLevel(0, false);
    rafId = requestAnimationFrame(loop);

    return {
      restart: function () {
        if (!isGuest) loadLevel(lvIdx, true);
        else {
          DuoArena.Net.send({ type: 'fw_req_restart', force: 1 });
          DuoArena.toast('🔄 Đã gửi yêu cầu chơi lại màn tới chủ phòng!');
        }
      },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        fwTouchCleanups.forEach(function (fn) { fn(); });
        keyCtrl.destroy();
        window.removeEventListener('resize', resizeCanvas);
      }
    };
  };
})();
