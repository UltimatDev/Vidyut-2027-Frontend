// Direct-canvas ES module extracted from BE_THE_CHANGE_GAME_v2.html (no iframe, externally stepped)

export const GAME_W = 480;
export const GAME_H = 272;
export const GOAL_TRASH = 12;
export const GOAL_TREES = 5;

const W = GAME_W;
const H = GAME_H;
const OUTLINE = '#1e1a1c';
const SPEED = 72;
const FEST_DATES = '22, 23 & 24 JANUARY 2027';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rng(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(h) {
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}

function mix(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function css(c, k = 1) {
  return (
    'rgb(' +
    clamp(Math.round(c[0] * k), 0, 255) +
    ',' +
    clamp(Math.round(c[1] * k), 0, 255) +
    ',' +
    clamp(Math.round(c[2] * k), 0, 255) +
    ')'
  );
}

function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function pixelCircle(g, cx, cy, r) {
  r = Math.round(r);
  cx = Math.round(cx);
  cy = Math.round(cy);
  if (r <= 0) {
    g.fillRect(cx, cy, 1, 1);
    return;
  }
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.round(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function pixelEllipse(g, cx, cy, rx, ry) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  rx = Math.max(1, Math.round(rx));
  ry = Math.max(1, Math.round(ry));
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)));
    g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const fmtTime = (t) =>
  Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

/* ---------------- Pixel Font (5x7) ---------------- */
const FONT_SRC = {
  A: '0E 11 11 1F 11 11 11', B: '1E 11 11 1E 11 11 1E', C: '0E 11 10 10 10 11 0E',
  D: '1E 11 11 11 11 11 1E', E: '1F 10 10 1E 10 10 1F', F: '1F 10 10 1E 10 10 10',
  G: '0E 11 10 17 11 11 0F', H: '11 11 11 1F 11 11 11', I: '0E 04 04 04 04 04 0E',
  J: '07 02 02 02 02 12 0C', K: '11 12 14 18 14 12 11', L: '10 10 10 10 10 10 1F',
  M: '11 1B 15 15 11 11 11', N: '11 11 19 15 13 11 11', O: '0E 11 11 11 11 11 0E',
  P: '1E 11 11 1E 10 10 10', Q: '0E 11 11 11 15 12 0D', R: '1E 11 11 1E 14 12 11',
  S: '0F 10 10 0E 01 01 1E', T: '1F 04 04 04 04 04 04', U: '11 11 11 11 11 11 0E',
  V: '11 11 11 11 11 0A 04', W: '11 11 11 15 15 15 0A', X: '11 11 0A 04 0A 11 11',
  Y: '11 11 0A 04 04 04 04', Z: '1F 01 02 04 08 10 1F',
  0: '0E 11 13 15 19 11 0E', 1: '04 0C 04 04 04 04 0E', 2: '0E 11 01 02 04 08 1F',
  3: '1F 02 04 02 01 11 0E', 4: '02 06 0A 12 1F 02 02', 5: '1F 10 1E 01 01 11 0E',
  6: '06 08 10 1E 11 11 0E', 7: '1F 01 02 04 08 08 08', 8: '0E 11 11 0E 11 11 0E',
  9: '0E 11 11 0F 01 02 0C',
  ' ': '00 00 00 00 00 00 00', ':': '00 0C 0C 00 0C 0C 00', '/': '01 01 02 04 08 10 10',
  '.': '00 00 00 00 00 0C 0C', ',': '00 00 00 00 0C 04 08', '!': '04 04 04 04 04 00 04',
  '-': '00 00 00 1F 00 00 00', '+': '00 04 04 1F 04 04 00', "'": '04 04 08 00 00 00 00',
  '|': '04 04 04 04 04 04 04', '%': '19 19 02 04 08 13 13', '&': '0C 12 14 08 15 12 0D',
  '?': '0E 11 01 02 04 00 04',
};
const FONT = {};
for (const k in FONT_SRC) {
  FONT[k] = FONT_SRC[k].split(' ').map((h) => parseInt(h, 16));
}

/* ---------------- Palette: polluted -> vibrant ---------------- */
const PAL_DEF = {
  grass: ['#6d6b58', '#58b043'], grassDark: ['#5d5b4a', '#3f8d36'], grassLight: ['#7b7964', '#86d45a'],
  deadPatch: ['#5e5040', '#58b043'], stain: ['#4a3f33', '#58b043'], dirt: ['#5b4b3b', '#8c5b33'],
  road: ['#4b4846', '#575c66'], roadEdge: ['#5e5a55', '#c9c3b4'], roadLine: ['#6f6b60', '#f4d35e'],
  crack: ['#383634', '#575c66'], water: ['#4c4e33', '#3aa6e0'], waterLight: ['#62653f', '#a8e6ff'],
  waterDeep: ['#3c3e29', '#2a7fc0'], shore: ['#57503f', '#d8c48a'],
  wallA: ['#7a7369', '#f2dcaa'], wallB: ['#706a63', '#e4ecf0'], wallC: ['#77706a', '#f6c6a0'],
  roofA: ['#5a4c47', '#d04a3a'], roofB: ['#4c4a51', '#3b72c8'], roofC: ['#5b5145', '#e8902c'],
  roofD: ['#504b4c', '#8f52b4'], door: ['#4a3c32', '#8a4f2a'], window: ['#3a3b3e', '#ffd76a'],
  trunk: ['#4b3c30', '#7c4b27'], leaf: ['#4a5a38', '#2e9b45'], leafLight: ['#5d6b44', '#72d65c'],
  leafDark: ['#36432c', '#1f7236'], factory: ['#5c5956', '#c7c0ae'],
  factoryRoof: ['#46423f', '#5e9d4a'], chimney: ['#4f4743', '#b54a3a'],
};
const PAL_A = {};
const PAL_B = {};
for (const k in PAL_DEF) {
  PAL_A[k] = hex(PAL_DEF[k][0]);
  PAL_B[k] = hex(PAL_DEF[k][1]);
}
const palCache = {};
function palette(t) {
  const key = t.toFixed(3);
  if (palCache[key]) return palCache[key];
  const p = {};
  for (const k in PAL_A) p[k] = mix(PAL_A[k], PAL_B[k], t);
  return (palCache[key] = p);
}

/* ---------------- Map & Decoration Data ---------------- */
const HOUSES = [
  { x: 24, y: 64, roof: 'roofA', wall: 'wallA', chim: true },
  { x: 136, y: 24, roof: 'roofB', wall: 'wallB' },
  { x: 288, y: 24, roof: 'roofC', wall: 'wallC', chim: true },
  { x: 400, y: 24, roof: 'roofD', wall: 'wallA' },
  { x: 24, y: 188, roof: 'roofC', wall: 'wallB' },
  { x: 416, y: 186, roof: 'roofA', wall: 'wallC', chim: true },
];
const FACTORY = { x: 300, y: 186, w: 80, h: 48 };
const PONDS = [
  { x: 112, y: 196, w: 48, h: 30 },
  { x: 252, y: 94, w: 36, h: 30 },
  { x: 420, y: 98, w: 48, h: 30 },
];
const TRASH_DEF = [
  { x: 95, y: 85, type: 0 }, { x: 170, y: 112, type: 1 }, { x: 370, y: 60, type: 2 },
  { x: 300, y: 120, type: 3 }, { x: 96, y: 246, type: 1 }, { x: 150, y: 160, type: 2 },
  { x: 275, y: 245, type: 0 }, { x: 398, y: 215, type: 3 },
];
const SPOT_DEF = [
  { x: 110, y: 128 }, { x: 360, y: 124 }, { x: 262, y: 58 },
  { x: 185, y: 240 }, { x: 258, y: 205 },
];
const DEAD_TREES = [{ x: 14, y: 124 }, { x: 196, y: 24 }, { x: 472, y: 246 }];

const SOLIDS = [];
for (const h of HOUSES) SOLIDS.push({ x: h.x, y: h.y + 4, w: 48, h: 44 });
SOLIDS.push({ x: FACTORY.x, y: FACTORY.y + 6, w: FACTORY.w, h: FACTORY.h - 6 });
SOLIDS.push({ x: FACTORY.x + 59, y: FACTORY.y - 4, w: 12, h: 12 });
for (const p of PONDS) SOLIDS.push({ x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 });

const BUSHES = [];
HOUSES.forEach((h, i) => {
  BUSHES.push({ x: h.x + 6, y: h.y + 53, th: 0.3 + i * 0.07 });
  BUSHES.push({ x: h.x + 42, y: h.y + 53, th: 0.34 + i * 0.07 });
});

const FILTER_SPOT = { x: 340, y: 246 };
const CHIMNEY = { x: FACTORY.x + 65, y: FACTORY.y - 24 };
const TUNE = {
  polStart: 0.5,
  riseBase: 0.0035,
  risePerTrash: 0.0011,
  riseCloud: 0.005,
  cloudOnPlayer: 0.03,
  treeRelief: 0.0014,
  trashRelief: 0.03,
  treeRelief1: 0.06,
  spawnStart: 6.5,
  spawnMin: 3.8,
  maxAlive: 11,
  holdTree: 1.1,
  holdFilter: 3.0,
  sourceMult: 1.25,
};

const R = rng(20261127);
const TUFTS = [];
for (let i = 0; i < 520; i++) TUFTS.push({ x: (R() * W) | 0, y: (R() * H) | 0, c: R() < 0.5 ? 0 : 1 });

const PATCHES = [
  [150, 92, 11], [330, 98, 10], [190, 200, 9], [462, 84, 8], [88, 136, 9], [285, 250, 9],
].map(([cx, cy, r]) => {
  const px = [];
  for (let y = -r; y <= r; y++) {
    for (let x = -r - 4; x <= r + 4; x++) {
      const d = Math.hypot(x / 1.35, y) / r;
      if (d < 0.72 + R() * 0.35) px.push([cx + x, cy + y, R() < 0.14 ? 1 : 0]);
    }
  }
  return px;
});

const CRACKS = [];
for (let i = 0; i < 12; i++) {
  let x, y;
  if (i % 2) {
    x = (R() * W) | 0;
    y = 146 + ((R() * 26) | 0);
  } else {
    x = 210 + ((R() * 26) | 0);
    y = (R() * H) | 0;
  }
  const pts = [];
  for (let s = 0; s < 7; s++) {
    pts.push([x, y]);
    x += R() < 0.5 ? 1 : -1;
    y += R() < 0.6 ? 1 : 0;
  }
  CRACKS.push(pts);
}

const inRect = (x, y, r, pad = 0) =>
  x >= r.x - pad && x < r.x + r.w + pad && y >= r.y - pad && y < r.y + r.h + pad;

const FLOWER_COLORS = ['#ff6b8a', '#ffd54a', '#ffffff', '#c77dff', '#ff8c42'];
const FLOWERS = [];
{
  const blockers = HOUSES.map((h) => ({ x: h.x, y: h.y - 6, w: 48, h: 54 })).concat(
    [
      { x: FACTORY.x, y: FACTORY.y - 24, w: FACTORY.w, h: FACTORY.h + 24 },
      { x: 340, y: 0, w: 60, h: 40 },
    ],
    PONDS
  );
  let tries = 0;
  while (FLOWERS.length < 72 && tries < 6000) {
    tries++;
    const x = (4 + R() * (W - 8)) | 0;
    const y = (6 + R() * (H - 14)) | 0;
    if ((x > 200 && x < 248) || (y > 137 && y < 183)) continue;
    if (x < 142 && y < 66) continue;
    if (y > 254) continue;
    if (blockers.some((b) => inRect(x, y, b, 4))) continue;
    if (TRASH_DEF.concat(SPOT_DEF).some((o) => Math.hypot(o.x - x, o.y - y) < 13)) continue;
    if (DEAD_TREES.some((o) => Math.hypot(o.x - x, o.y - y) < 10)) continue;
    if (FLOWERS.some((f) => Math.hypot(f.x - x, f.y - y) < 7)) continue;
    FLOWERS.push({
      x,
      y,
      c: FLOWER_COLORS[(R() * FLOWER_COLORS.length) | 0],
      th: 0.12 + R() * 0.85,
    });
  }
}

const BUTTERFLIES = [
  { cx: 170, cy: 70, sx: 1.1, sy: 1.7, p: 0.0, c: '#ffd54a' },
  { cx: 350, cy: 92, sx: 0.9, sy: 1.4, p: 1.3, c: '#ff8ac0' },
  { cx: 100, cy: 160, sx: 1.3, sy: 1.9, p: 2.1, c: '#ffffff' },
  { cx: 270, cy: 190, sx: 1.0, sy: 1.5, p: 3.4, c: '#9fd8ff' },
  { cx: 440, cy: 150, sx: 1.2, sy: 1.2, p: 4.2, c: '#ffb347' },
];
const SMOG = [
  { x: 40, y: 60, r: 28, s: 5 },
  { x: 250, y: 118, r: 36, s: 3.5 },
  { x: 420, y: 210, r: 30, s: 4.5 },
  { x: 150, y: 228, r: 24, s: 4 },
  { x: 360, y: 40, r: 26, s: 3 },
];
const BRANCHES = [
  [-1, -14], [-2, -15], [-3, -16], [-4, -17], [-5, -17], [1, -13], [2, -14], [3, -15],
  [4, -16], [4, -17], [0, -15], [0, -16], [0, -17], [-1, -18], [1, -18], [1, -19],
  [-6, -18], [5, -18],
];

const PCOL = {
  R: '#e0533d', r: '#a8392b', H: '#3b2a20', S: '#f2c08e', E: '#1e1a1c',
  G: '#3d9bd6', g: '#2b6f9e', B: '#34416e', K: '#231c18',
};
const P_DOWN = [
  '..RRRRRR..', '.RRRRRRRR.', '.rrrrrrrr.', '.HSSSSSSH.', '.SESSSSES.', '.SSSSSSSS.',
  '..GGGGGG..', '.GGGGGGGG.', 'SGGGGGGGGS', '.gGGGGGGg.', '.BBBBBBBB.',
];
const P_UP = [
  '..RRRRRR..', '.RRRRRRRR.', '.RRRRRRRR.', '.HHHHHHHH.', '.HHHHHHHH.', '.SHHHHHHS.',
  '..GGGGGG..', '.GGGGGGGG.', 'SGGGGGGGGS', '.gGGGGGGg.', '.BBBBBBBB.',
];
const P_SIDE = [
  '..RRRRRR..', '.RRRRRRRRR', '.HHHrrrrrr', '.HHSSSSS..', '.HSSSSES..', '..SSSSSS..',
  '..GGGGG...', '..GGGGGG..', '..GGSGGG..', '..gGGGGg..', '..BBBBBB..',
];

function makeSprite(rows, cols, outline) {
  const h = rows.length;
  const w = rows[0].length;
  const c = makeCanvas(w + 2, h + 2);
  const g = c.getContext('2d');
  if (outline) {
    g.fillStyle = outline;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] !== '.') {
          g.fillRect(x, y + 1, 1, 1);
          g.fillRect(x + 2, y + 1, 1, 1);
          g.fillRect(x + 1, y, 1, 1);
          g.fillRect(x + 1, y + 2, 1, 1);
        }
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch !== '.') {
        g.fillStyle = cols[ch];
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    }
  }
  return c;
}

export function createBeTheChangeGame(canvas, { onStateChange } = {}) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const textCache = new Map();
  function textCanvas(str, color, scale) {
    const key = str + '|' + color + '|' + scale;
    let c = textCache.get(key);
    if (c) return c;
    const w = Math.max(1, str.length * 6 - 1) * scale;
    const h = 7 * scale;
    c = makeCanvas(w, h);
    const g = c.getContext('2d');
    g.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT[str[i]] || FONT['?'];
      for (let r = 0; r < 7; r++) {
        const row = glyph[r];
        for (let b = 0; b < 5; b++) {
          if (row & (16 >> b)) g.fillRect((i * 6 + b) * scale, r * scale, scale, scale);
        }
      }
    }
    if (textCache.size > 400) textCache.clear();
    textCache.set(key, c);
    return c;
  }

  const textWidth = (str, scale = 1) => (str.length * 6 - 1) * scale;
  function drawText(str, x, y, o = {}) {
    str = String(str).toUpperCase();
    const scale = o.scale || 1;
    const color = o.color || '#ffffff';
    const align = o.align || 'left';
    const shadow = o.shadow === undefined ? '#16121c' : o.shadow;
    const w = textWidth(str, scale);
    let dx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    dx = Math.round(dx);
    y = Math.round(y);
    if (shadow) ctx.drawImage(textCanvas(str, shadow, scale), dx + scale, y + scale);
    ctx.drawImage(textCanvas(str, color, scale), dx, y);
  }

  const smogDither = makeCanvas(W, H);
  {
    const g = smogDither.getContext('2d');
    const img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if ((x + y) % 2 === 0) {
          const i = (y * W + x) * 4;
          img.data[i] = 122;
          img.data[i + 1] = 112;
          img.data[i + 2] = 94;
          img.data[i + 3] = 255;
        }
      }
    }
    g.putImageData(img, 0, 0);
  }
  const smogLayer = makeCanvas(W, H);
  const smogCtx = smogLayer.getContext('2d');

  const TRASH_IMG = [
    makeSprite(
      ['......oo', '.....olo', '....ogo.', '...oggo.', '..ogglo.', '.ogggo..', '.oggo...', '..oo....'],
      { o: '#1f4a2a', g: '#3f8f4f', l: '#a6e6ae' },
      OUTLINE
    ),
    makeSprite(
      ['.ssss.', 'srrrrs', 'rwwrrr', 'rrrrrr', 'rrrwwr', 'rrrrrr', 'srrrrs', '.ssss.'],
      { s: '#9aa0a6', r: '#c8403a', w: '#f0e6d8' },
      OUTLINE
    ),
    makeSprite(
      ['..o..o..', '.o.oo.o.', '.o....o.', 'owwwwwwo', 'owwlwwwo', 'owwwwwwo', 'owwwwwlo', '.oooooo.'],
      { o: '#8a857c', w: '#d4cfc4', l: '#ffffff' },
      OUTLINE
    ),
    makeSprite(
      ['..oooo..', '.owwpwo.', 'owpwwwwo', 'owwwpwwo', 'owwpwwo.', '.oowwo..', '...oo...'],
      { o: '#7a7468', w: '#e8e2d0', p: '#b0a894' },
      OUTLINE
    ),
  ];

  const bg = makeCanvas(W, H);
  const bgx = bg.getContext('2d');
  let bgKey = -1;

  function drawHouse(g, h, P) {
    const x = h.x, y = h.y, roof = P[h.roof], wall = P[h.wall];
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x + 4, y + 47, 46, 3);
    rect(g, x + 2, y + 18, 44, 30, OUTLINE);
    rect(g, x + 3, y + 19, 42, 28, css(wall));
    g.fillStyle = css(wall, 0.92);
    for (let yy = y + 25; yy < y + 47; yy += 4) g.fillRect(x + 3, yy, 42, 1);
    g.fillStyle = css(wall, 0.75);
    g.fillRect(x + 3, y + 19, 42, 3);
    rect(g, x + 19, y + 32, 10, 16, OUTLINE);
    rect(g, x + 20, y + 33, 8, 15, css(P.door));
    g.fillStyle = css(P.door, 0.8);
    g.fillRect(x + 20, y + 33, 8, 1);
    g.fillRect(x + 23, y + 34, 2, 13);
    g.fillStyle = '#e8c860';
    g.fillRect(x + 26, y + 41, 1, 1);
    for (const wx of [x + 7, x + 32]) {
      rect(g, wx, y + 27, 9, 9, OUTLINE);
      rect(g, wx + 1, y + 28, 7, 7, css(P.window));
      g.fillStyle = css(P.window, 1.25);
      g.fillRect(wx + 1, y + 28, 3, 1);
      g.fillRect(wx + 1, y + 29, 1, 2);
      g.fillStyle = OUTLINE;
      g.fillRect(wx + 4, y + 28, 1, 7);
      g.fillRect(wx + 1, y + 31, 7, 1);
      g.fillStyle = css(wall, 0.7);
      g.fillRect(wx - 1, y + 36, 11, 1);
    }
    g.fillStyle = OUTLINE;
    for (let r = 0; r < 20; r++) {
      const inset = Math.max(0, 8 - r);
      g.fillRect(x - 2 + inset, y + r, 52 - inset * 2, 1);
    }
    for (let r = 1; r < 19; r++) {
      const inset = Math.max(0, 8 - r) + 1;
      g.fillStyle = css(roof, r % 4 === 0 ? 0.78 : 1);
      g.fillRect(x - 2 + inset, y + r, 52 - inset * 2, 1);
    }
    g.fillStyle = css(roof, 1.25);
    g.fillRect(x + 8, y + 1, 32, 1);
    g.fillStyle = css(roof, 0.6);
    g.fillRect(x - 1, y + 18, 50, 1);
    if (h.chim) {
      rect(g, x + 34, y - 6, 8, 12, OUTLINE);
      rect(g, x + 35, y - 5, 6, 10, css(P.chimney));
      g.fillStyle = css(P.chimney, 0.7);
      g.fillRect(x + 35, y - 5, 6, 2);
    }
  }

  function drawFactory(g, P) {
    const { x, y, w, h } = FACTORY;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x + 4, y + h - 1, w, 3);
    rect(g, x, y + 10, w, h - 10, OUTLINE);
    rect(g, x + 1, y + 11, w - 2, h - 12, css(P.factory));
    g.fillStyle = css(P.factory, 0.86);
    for (let yy = y + 14, n = 0; yy < y + h - 1; yy += 4, n++) {
      g.fillRect(x + 1, yy, w - 2, 1);
      for (let xx = x + (n % 2 ? 3 : 7); xx < x + w - 1; xx += 8) g.fillRect(xx, yy + 1, 1, 3);
    }
    for (let i = 0; i < 3; i++) {
      const tx = x + i * 27 - (i === 2 ? 1 : 0);
      g.fillStyle = OUTLINE;
      for (let r = 0; r < 11; r++) {
        const wO = Math.round((r + 1) * 2.45) + 1;
        g.fillRect(tx + 27 - wO, y + r, wO, 1);
      }
      for (let r = 1; r < 11; r++) {
        const wF = Math.round(r * 2.45) - 1;
        if (wF > 0) {
          g.fillStyle = css(P.factoryRoof, r < 3 ? 1.25 : 1);
          g.fillRect(tx + 26 - wF, y + r, wF, 1);
        }
      }
      g.fillStyle = css(P.window, 0.9);
      g.fillRect(tx + 24, y + 3, 2, 7);
    }
    for (const wx of [x + 6, x + 19, x + 50, x + 64]) {
      rect(g, wx, y + 18, 10, 7, OUTLINE);
      rect(g, wx + 1, y + 19, 8, 5, css(P.window));
      g.fillStyle = OUTLINE;
      g.fillRect(wx + 5, y + 19, 1, 5);
    }
    rect(g, x + 33, y + 28, 14, 20, OUTLINE);
    rect(g, x + 34, y + 29, 12, 19, css(P.factory, 0.72));
    g.fillStyle = css(P.factory, 0.58);
    for (let yy = y + 30; yy < y + 47; yy += 2) g.fillRect(x + 34, yy, 12, 1);
    rect(g, x + 31, y + 20, 18, 6, OUTLINE);
    rect(g, x + 32, y + 21, 16, 4, css(P.factory, 1.15));
    rect(g, x + 59, y - 23, 12, 36, OUTLINE);
    rect(g, x + 60, y - 22, 10, 34, css(P.chimney));
    g.fillStyle = css(P.chimney, 0.7);
    g.fillRect(x + 60, y - 22, 10, 3);
    g.fillStyle = css(P.chimney, 1.3);
    g.fillRect(x + 60, y - 14, 10, 2);
    g.fillRect(x + 60, y - 6, 10, 2);
    g.fillStyle = css(P.chimney, 0.8);
    g.fillRect(x + 68, y - 19, 2, 31);
  }

  function renderBackground(t) {
    const P = palette(t), g = bgx;
    rect(g, 0, 0, W, H, css(P.grass));
    const cPatch = css(P.deadPatch), cStain = css(P.stain);
    for (const pt of PATCHES) {
      for (const [x, y, s] of pt) {
        g.fillStyle = s ? cStain : cPatch;
        g.fillRect(x, y, 1, 1);
      }
    }
    const cGL = css(P.grassLight), cGD = css(P.grassDark);
    for (const tf of TUFTS) {
      g.fillStyle = tf.c ? cGL : cGD;
      g.fillRect(tf.x, tf.y + 1, 1, 1);
      g.fillRect(tf.x + 1, tf.y, 1, 1);
      g.fillRect(tf.x + 2, tf.y + 1, 1, 1);
    }
    const cEdge = css(P.roadEdge), cRoad = css(P.road);
    rect(g, 0, 141, W, 38, cEdge);
    rect(g, 205, 0, 38, H, cEdge);
    rect(g, 0, 144, W, 32, cRoad);
    rect(g, 208, 0, 32, H, cRoad);
    g.fillStyle = css(P.roadEdge, 0.82);
    for (let x = 0; x < W; x += 8) {
      if (x > 202 && x < 244) continue;
      g.fillRect(x, 141, 1, 3);
      g.fillRect(x, 176, 1, 3);
    }
    for (let y = 0; y < H; y += 8) {
      if (y > 138 && y < 180) continue;
      g.fillRect(205, y, 3, 1);
      g.fillRect(240, y, 3, 1);
    }
    g.fillStyle = css(P.roadLine);
    for (let x = 4; x < W; x += 16) {
      if (x + 8 > 192 && x < 256) continue;
      g.fillRect(x, 159, 8, 2);
    }
    for (let y = 4; y < H; y += 16) {
      if (y + 8 > 128 && y < 190) continue;
      g.fillRect(223, y, 2, 8);
    }
    g.fillStyle = css(P.roadEdge, 1.05);
    for (let i = 0; i < 5; i++) {
      g.fillRect(210 + i * 6, 132, 3, 8);
      g.fillRect(210 + i * 6, 180, 3, 8);
      g.fillRect(195, 146 + i * 6, 8, 3);
      g.fillRect(245, 146 + i * 6, 8, 3);
    }
    g.fillStyle = css(P.crack);
    for (const c of CRACKS) for (const [x, y] of c) g.fillRect(x, y, 1, 1);
    for (const h of HOUSES) drawHouse(g, h, P);
    drawFactory(g, P);
  }

  /* ---------------- Audio ---------------- */
  let actx = null;
  function initAudio() {
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) actx = new AC();
      }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch {
      actx = null;
    }
  }
  function tone(f, start, dur, type = 'square', vol = 0.05, f2 = null) {
    if (!actx) return;
    const t0 = actx.currentTime + start;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(actx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }
  const sfxStart = () => { tone(392, 0, 0.08); tone(523, 0.08, 0.12); };
  const sfxCollect = (c = 1) => {
    const m = Math.pow(1.07, c - 1);
    tone(880 * m, 0, 0.07);
    tone(1320 * m, 0.06, 0.12);
  };
  const sfxSpawn = () => tone(150, 0, 0.1, 'square', 0.04, 90);
  const sfxCloud = () => tone(110, 0, 0.45, 'sawtooth', 0.05, 55);
  const sfxCough = () => tone(140, 0, 0.12, 'square', 0.05, 80);
  const sfxClear = () => {
    tone(660, 0, 0.08, 'triangle', 0.08);
    tone(990, 0.07, 0.14, 'triangle', 0.08);
  };
  const sfxTick = (p) => tone(300 + p * 500, 0, 0.05, 'square', 0.03);
  const sfxWarn = () => {
    tone(220, 0, 0.1, 'square', 0.06);
    tone(196, 0.12, 0.1, 'square', 0.06);
  };
  const sfxAlarm = () => [440, 554, 659].forEach((f, i) => tone(f, i * 0.12, 0.14, 'square', 0.05));
  const sfxLose = () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.22, 'triangle', 0.1));
  const sfxPlant = () => {
    tone(196, 0, 0.12, 'triangle', 0.12, 392);
    tone(523, 0.08, 0.1);
    tone(784, 0.17, 0.16);
  };
  const sfxComplete = () => {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, i * 0.13, i === 5 ? 0.5 : 0.14, 'square', 0.05)
    );
    [131, 196, 262].forEach((f, i) => tone(f, i * 0.26, 0.3, 'triangle', 0.1));
  };

  /* ---------------- Runtime State ---------------- */
  let state = 'start';
  let trash, spots, trees, player, score, collected, planted;
  let particles = [], smoke = [], floaters = [];
  let toast = { text: '', t: 0, max: 2.4 };
  let vp = 0, vpTarget = 0, veilP = 0, time = 0, completeT = 0, endT = 0, scoreFlash = 0, smokeAcc = 0;
  let currentTarget = null;
  let pol = TUNE.polStart, combo = 0, bestCombo = 0, comboT = 0, shake = 0;
  let holdP = 0, holdObj = null, holdTick = 0;
  let spawnT = 0, cloudT = 0, playT = 0, phase = 'clean', clouds = [], lostT = 0;
  let inCloud = false, coughT = 0, lowT = 0;
  let paused = false;
  let lastEmitSig = '';
  let SPAWNS = null;

  const keys = {};
  const virtualDir = { up: false, down: false, left: false, right: false };
  let virtualAct = false;
  const mouse = { x: -1, y: -1 };
  const retryBtn = { x: 165, y: 166, w: 150, h: 24, label: 'TRY AGAIN' };
  const againBtn = { x: 165, y: 196, w: 150, h: 24, label: 'PLAY AGAIN' };

  const inBtn = (b, x = mouse.x, y = mouse.y) =>
    x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;

  function vibrate(p) {
    try {
      if (navigator.vibrate) navigator.vibrate(p);
    } catch {
      // Ignore
    }
  }

  function emitState(force = false) {
    if (!onStateChange) return;
    const airPct = Math.round(clamp(1 - pol, 0, 1) * 100);
    const factoryFixed = state === 'complete' || state === 'end';
    const trashClamped = Math.min(collected, GOAL_TRASH);
    const cleanRatio = factoryFixed
      ? 1
      : clamp((trashClamped / GOAL_TRASH) * 0.5 + (planted / GOAL_TREES) * 0.4 + (phase === 'source' ? 0.05 : 0), 0, 0.95);
    const sig = `${state}|${trashClamped}|${planted}|${phase}|${Math.round(airPct / 5)}|${factoryFixed}`;
    if (!force && sig === lastEmitSig) return;
    lastEmitSig = sig;
    onStateChange({
      state,
      trash: trashClamped,
      totalTrash: GOAL_TRASH,
      trees: planted,
      totalTrees: GOAL_TREES,
      phase,
      air: airPct,
      score,
      factoryFixed,
      cleanRatio,
      targetKind: currentTarget?.kind || null,
    });
  }

  function resetGame() {
    trash = TRASH_DEF.map((t) => ({ ...t, alive: true }));
    spots = SPOT_DEF.map((s) => ({ ...s, planted: false }));
    trees = [];
    clouds = [];
    player = { x: 224, y: 168, dir: 'down', moving: false, anim: 0 };
    score = 0;
    collected = 0;
    planted = 0;
    particles = [];
    floaters = [];
    vp = veilP * 0.5;
    vpTarget = vp;
    completeT = 0;
    endT = 0;
    scoreFlash = 0;
    lostT = 0;
    currentTarget = null;
    toast = { text: '', t: 0, max: 2.4 };
    pol = TUNE.polStart;
    combo = 0;
    bestCombo = 0;
    comboT = 0;
    shake = 0;
    holdP = 0;
    holdObj = null;
    holdTick = 0;
    spawnT = 5;
    cloudT = 14;
    playT = 0;
    phase = 'clean';
    inCloud = false;
    coughT = 0;
    lowT = 0;
  }

  function showToast(text, dur = 2.4) {
    toast = { text, t: dur, max: dur };
  }

  function start() {
    initAudio();
    paused = false;
    resetGame();
    state = 'play';
    vp = vpTarget = 1 - pol;
    showToast('KEEP THE AIR CLEAN!', 3);
    sfxStart();
    emitState(true);
  }

  function goEnd() {
    state = 'end';
    endT = 0;
    vp = vpTarget = 1;
    emitState(true);
  }

  function loseGame() {
    state = 'lost';
    lostT = 0;
    vpTarget = 0;
    shake = 0.6;
    currentTarget = null;
    holdP = 0;
    holdObj = null;
    virtualAct = false;
    sfxLose();
    vibrate([80, 40, 140]);
    emitState(true);
  }

  function blocked(x, y) {
    if (x - 4 < 2 || x + 4 > W - 2 || y - 14 < 0 || y > 256) return true;
    const hb = { x: x - 4, y: y - 4, w: 8, h: 4 };
    for (const s of SOLIDS) {
      if (hb.x < s.x + s.w && hb.x + hb.w > s.x && hb.y < s.y + s.h && hb.y + hb.h > s.y) return true;
    }
    return false;
  }

  function findTarget() {
    const px = player.x, py = player.y - 3;
    if (phase === 'source' && Math.hypot(FILTER_SPOT.x - px, FILTER_SPOT.y - py) < 24) {
      return { kind: 'filter', obj: FILTER_SPOT };
    }
    let best = null, bd = 20;
    for (const t of trash) {
      if (t.alive) {
        const d = Math.hypot(t.x - px, t.y - py);
        if (d < bd) { bd = d; best = { kind: 'trash', obj: t }; }
      }
    }
    for (const s of spots) {
      if (!s.planted) {
        const d = Math.hypot(s.x - px, s.y - py);
        if (d < bd) { bd = d; best = { kind: 'spot', obj: s }; }
      }
    }
    return best;
  }

  function buildSpawns() {
    SPAWNS = [];
    for (let y = 22; y < 250; y += 10) {
      for (let x = 14; x < W - 14; x += 10) {
        if (blocked(x, y) || blocked(x - 6, y) || blocked(x + 6, y) || blocked(x, y - 6) || blocked(x, y + 3)) continue;
        if (x > 335 && x < 405 && y < 44) continue;
        if (SPOT_DEF.some((o) => Math.hypot(o.x - x, o.y - y) < 16)) continue;
        if (DEAD_TREES.some((o) => Math.hypot(o.x - x, o.y - y) < 10)) continue;
        if (Math.hypot(FILTER_SPOT.x - x, FILTER_SPOT.y - y) < 22) continue;
        SPAWNS.push({ x, y });
      }
    }
  }

  function burst(x, y, colors, n, speed = 45, grav = 70) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() * 2 - 1) * speed,
        vy: -Math.random() * speed - 10,
        life: 0,
        max: 0.45 + Math.random() * 0.5,
        c: colors[i % colors.length],
        s: Math.random() < 0.3 ? 2 : 1,
        g: grav,
      });
    }
  }

  function addFloater(x, y, text, color) {
    floaters.push({ x, y, text, color, t: 0 });
  }

  function spawnTrash() {
    if (!SPAWNS) buildSpawns();
    for (let n = 0; n < 40; n++) {
      const p = SPAWNS[(Math.random() * SPAWNS.length) | 0];
      if (Math.hypot(p.x - player.x, p.y - player.y) < 40) continue;
      if (trash.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < 16)) continue;
      if (trees.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < 14)) continue;
      trash.push({ x: p.x, y: p.y, type: (Math.random() * 4) | 0, alive: true });
      burst(p.x, p.y - 2, ['#8a8478', '#5e584e', '#c9bfa0'], 8, 24, 20);
      sfxSpawn();
      return;
    }
  }

  function spawnCloud() {
    clouds.push({
      x: CHIMNEY.x,
      y: CHIMNEY.y,
      r: 4,
      rMax: 10 + Math.random() * 3,
      seed: Math.random() * 6.28,
      life: 0,
    });
    burst(CHIMNEY.x, CHIMNEY.y, ['#5a554c', '#7a7468'], 10, 26, -10);
    sfxCloud();
  }

  function checkProgress() {
    if (phase !== 'clean') return;
    if (collected >= GOAL_TRASH && planted >= GOAL_TREES) {
      phase = 'source';
      cloudT = 1.5;
      holdP = 0;
      holdObj = null;
      showToast('NOW FIX THE SOURCE: THE FACTORY!', 4.5);
      sfxAlarm();
      shake = 0.35;
      vibrate([60, 40, 60]);
      emitState(true);
      return;
    }
    if (collected === GOAL_TRASH && planted < GOAL_TREES) showToast('TRASH GOAL DONE! PLANT THE TREES!');
    else if (planted === GOAL_TREES && collected < GOAL_TRASH) showToast('ALL TREES PLANTED! KEEP CLEANING!');
  }

  function collectTrash(o) {
    o.alive = false;
    trash = trash.filter((t) => t !== o);
    collected++;
    combo = comboT > 0 ? Math.min(5, combo + 1) : 1;
    comboT = 2.4;
    bestCombo = Math.max(bestCombo, combo);
    const pts = 10 * combo;
    score += pts;
    pol = Math.max(0, pol - (TUNE.trashRelief + 0.004 * (combo - 1)));
    addFloater(o.x, o.y - 10, '+' + pts + (combo > 1 ? ' X' + combo : ''), combo > 1 ? '#ffb347' : '#ffe27a');
    burst(o.x, o.y, ['#ffffff', '#ffe27a', '#bff0ff'], 14);
    sfxCollect(combo);
    vibrate(12);
    scoreFlash = 0.4;
    checkProgress();
    emitState(true);
  }

  function plantTree(o) {
    o.planted = true;
    planted++;
    score += 20;
    holdP = 0;
    holdObj = null;
    pol = Math.max(0, pol - TUNE.treeRelief1);
    trees.push({ x: o.x, y: o.y, g: 0 });
    addFloater(o.x, o.y - 30, '+20', '#9be86a');
    burst(o.x, o.y - 6, ['#72d65c', '#2e9b45', '#8c5b33', '#ffe27a'], 20, 50);
    sfxPlant();
    vibrate(30);
    scoreFlash = 0.4;
    shake = Math.max(shake, 0.15);
    checkProgress();
    emitState(true);
  }

  function completeGame() {
    state = 'complete';
    completeT = 0;
    vpTarget = 1;
    pol = 0;
    toast.t = 0;
    currentTarget = null;
    clouds = [];
    shake = 0.6;
    virtualAct = false;
    sfxComplete();
    vibrate([40, 30, 40, 30, 120]);
    for (let i = 0; i < 4; i++) {
      burst(player.x, player.y - 8, ['#ffffff', '#ffe27a', '#9be86a', '#9fd8ff'], 16, 80, 40);
    }
    emitState(true);
  }

  function installFilter() {
    score += 100 + Math.round((1 - pol) * 100);
    addFloater(FILTER_SPOT.x, FILTER_SPOT.y - 24, 'FILTER ON!', '#9be86a');
    holdP = 0;
    holdObj = null;
    completeGame();
  }

  function actionPress() {
    if (state === 'play') {
      const tg = findTarget();
      if (tg && tg.kind === 'trash') collectTrash(tg.obj);
    } else if (state === 'complete' && completeT > 2.5) {
      goEnd();
    } else if ((state === 'end' && endT > 0.6) || (state === 'lost' && lostT > 0.8)) {
      start();
    }
  }

  /* ---------------- Update ---------------- */
  function update(dt) {
    time += dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 1.6);

    if (state === 'start') {
      vpTarget = veilP * 0.5;
      vp += (vpTarget - vp) * Math.min(1, dt * 6);
    } else if (state === 'end') {
      vp = vpTarget = 1;
      endT += dt;
    } else {
      const rate = state === 'complete' ? 0.9 : 2.2;
      vp += (vpTarget - vp) * Math.min(1, dt * rate);
      if (Math.abs(vpTarget - vp) < 0.004) vp = vpTarget;
    }

    if (state === 'play') {
      playT += dt;
      let dx =
        (keys.arrowright || keys.d || virtualDir.right ? 1 : 0) -
        (keys.arrowleft || keys.a || virtualDir.left ? 1 : 0);
      let dy =
        (keys.arrowdown || keys.s || virtualDir.down ? 1 : 0) -
        (keys.arrowup || keys.w || virtualDir.up ? 1 : 0);
      if (dx || dy) {
        const l = Math.hypot(dx, dy);
        dx /= l;
        dy /= l;
      }
      player.moving = !!(dx || dy);

      inCloud = false;
      for (const c of clouds) {
        if (Math.hypot(c.x - player.x, c.y - (player.y - 6)) < c.r + 3) {
          inCloud = true;
          break;
        }
      }

      if (player.moving) {
        const sp = SPEED * dt * (inCloud ? 0.5 : 1);
        const nx = player.x + dx * sp;
        const ny = player.y + dy * sp;
        if (!blocked(nx, player.y)) player.x = nx;
        if (!blocked(player.x, ny)) player.y = ny;
        player.dir = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : dx < 0 ? 'left' : 'right';
        player.anim += dt * 8 * (inCloud ? 0.6 : 1);
      }
      currentTarget = findTarget();

      const act = !!(keys[' '] || virtualAct);
      const tg = currentTarget;
      if (act && tg && tg.kind !== 'trash') {
        if (holdObj !== tg.obj) {
          holdObj = tg.obj;
          holdP = 0;
        }
        const need = tg.kind === 'filter' ? TUNE.holdFilter : TUNE.holdTree;
        if (player.moving || inCloud) holdP = Math.max(0, holdP - dt * 1.5);
        else holdP += dt / need;
        holdTick += dt;
        if (holdTick > 0.18 && holdP > 0) {
          holdTick = 0;
          sfxTick(holdP);
        }
        if (holdP >= 1) {
          if (tg.kind === 'filter') installFilter();
          else plantTree(tg.obj);
        }
      } else {
        holdP = Math.max(0, holdP - dt * 2);
        if (holdP === 0) holdObj = null;
      }

      if (comboT > 0) {
        comboT -= dt;
        if (comboT <= 0) combo = 0;
      }

      if (phase === 'clean') {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = Math.max(TUNE.spawnMin, TUNE.spawnStart - playT * 0.04);
          if (trash.length < TUNE.maxAlive) spawnTrash();
        }
      }

      cloudT -= dt;
      const maxClouds =
        phase === 'source'
          ? 4
          : (playT > 20 ? 1 : 0) + (playT > 50 ? 1 : 0) + (playT > 85 ? 1 : 0);
      if (cloudT <= 0) {
        cloudT = phase === 'source' ? 3.6 : 11;
        if (clouds.length < maxClouds) spawnCloud();
      }

      const cs = 20 + Math.min(10, playT * 0.05);
      for (const c of clouds) {
        c.life += dt;
        c.r = Math.min(c.rMax, c.r + dt * 5);
        const ang = Math.atan2(player.y - 6 - c.y, player.x - c.x) + Math.sin(time * 0.8 + c.seed) * 0.9;
        c.x += Math.cos(ang) * cs * dt;
        c.y += Math.sin(ang) * cs * dt;
        for (const tr of trees) {
          if (Math.hypot(tr.x - c.x, tr.y - 10 - c.y) < 34) {
            c.r -= dt * 8;
            break;
          }
        }
        if (phase === 'source' && Math.hypot(FILTER_SPOT.x - c.x, FILTER_SPOT.y - 6 - c.y) < 36) {
          c.r -= dt * 8;
        }
        if (c.life > 40) c.r -= dt * 2;
        if (c.r <= 3 && c.life > 1.5) {
          c.dead = true;
          score += 15;
          burst(c.x, c.y, ['#72d65c', '#bff5a0', '#ffffff'], 10, 30, 10);
          addFloater(c.x, c.y - 8, 'CLEARED +15', '#9be86a');
          sfxClear();
        }
      }
      clouds = clouds.filter((c) => !c.dead);

      if (inCloud) {
        coughT -= dt;
        if (coughT <= 0) {
          coughT = 0.55;
          shake = Math.max(shake, 0.2);
          sfxCough();
          vibrate(20);
          burst(player.x, player.y - 12, ['#6a655b', '#8a8478'], 5, 18, 10);
        }
      }

      let rise =
        TUNE.riseBase +
        TUNE.risePerTrash * trash.length +
        TUNE.riseCloud * clouds.length -
        TUNE.treeRelief * planted;
      rise = Math.max(0.0015, rise);
      if (phase === 'source') rise *= TUNE.sourceMult;
      if (inCloud) rise += TUNE.cloudOnPlayer;
      pol = clamp(pol + rise * dt, 0, 1);
      vpTarget = 1 - pol;
      if (pol > 0.82) {
        lowT -= dt;
        if (lowT <= 0) {
          lowT = 1.0 - (pol - 0.82) * 2.5;
          sfxWarn();
        }
      }
      if (pol >= 1) loseGame();
    } else {
      player.moving = false;
    }

    if (state === 'lost') lostT += dt;
    if (state === 'complete') {
      completeT += dt;
      if (completeT > 8.5) goEnd();
    }
    if (state === 'complete' || state === 'end') {
      if (Math.random() < dt * 14) {
        particles.push({
          x: Math.random() * W,
          y: 10 + Math.random() * (H - 30),
          vx: 0,
          vy: -8,
          life: 0,
          max: 0.9,
          c: ['#ffffff', '#ffe27a', '#bff5a0'][(Math.random() * 3) | 0],
          s: Math.random() < 0.4 ? 2 : 1,
          g: 0,
        });
      }
    }

    for (const t of trees) t.g += dt;
    for (const p of particles) {
      p.life += dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    particles = particles.filter((p) => p.life < p.max);
    for (const f of floaters) {
      f.t += dt;
      f.y -= 16 * dt;
    }
    floaters = floaters.filter((f) => f.t < 1);

    smokeAcc += dt * (1 - vp) * 7;
    while (smokeAcc > 1) {
      smokeAcc -= 1;
      let sx, sy;
      if (Math.random() < 0.65) {
        sx = FACTORY.x + 65;
        sy = FACTORY.y - 24;
      } else {
        const hs = HOUSES.filter((h) => h.chim);
        const h = hs[(Math.random() * hs.length) | 0];
        sx = h.x + 38;
        sy = h.y - 7;
      }
      smoke.push({
        x: sx + (Math.random() * 4 - 2),
        y: sy,
        vx: 4 + Math.random() * 6,
        vy: -9 - Math.random() * 6,
        life: 0,
        max: 2 + Math.random(),
      });
    }
    for (const s of smoke) {
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    smoke = smoke.filter((s) => s.life < s.max);

    if (toast.t > 0) toast.t -= dt;
    if (scoreFlash > 0) scoreFlash -= dt;
    emitState(false);
  }

  /* ---------------- Drawing ---------------- */
  function drawPond(p, P) {
    const cx = p.x + (p.w >> 1), cy = p.y + (p.h >> 1), rx = p.w >> 1, ry = p.h >> 1;
    ctx.fillStyle = css(P.shore, 0.6);
    pixelEllipse(ctx, cx, cy + 1, rx + 1, ry);
    ctx.fillStyle = css(P.shore);
    pixelEllipse(ctx, cx, cy, rx, ry);
    ctx.fillStyle = css(P.waterDeep);
    pixelEllipse(ctx, cx, cy + 1, rx - 3, ry - 3);
    ctx.fillStyle = css(P.water);
    pixelEllipse(ctx, cx, cy, rx - 4, ry - 5);
    ctx.fillStyle = css(P.waterLight);
    const span = rx * 2 - 18;
    for (let i = 0; i < 3; i++) {
      const sx = cx - rx + 8 + Math.floor((time * 6 + i * 11 + p.x) % span);
      ctx.fillRect(sx, cy - ry + 7 + i * 5, 4, 1);
    }
    if (vp < 0.6) {
      const a = 1 - vp / 0.6;
      for (let i = 0; i < 3; i++) {
        const ph = (time * 0.6 + i * 0.33 + p.x * 0.013) % 1;
        if (ph < a * 0.5) {
          const bx = cx - 8 + i * 7, by = cy - 2 + (i % 2) * 4;
          ctx.fillStyle = '#6e6a3c';
          ctx.fillRect(bx, by, 2, 2);
          ctx.fillStyle = '#8f8a58';
          ctx.fillRect(bx, by, 1, 1);
        }
      }
      if (vp < 0.45) {
        const tx = Math.round(cx + rx / 2 - 3);
        ctx.fillStyle = '#1f1d1c';
        pixelEllipse(ctx, tx, cy + 1, 4, 2);
        ctx.fillStyle = css(P.water, 0.8);
        ctx.fillRect(tx - 2, cy + 1, 5, 1);
      }
    }
    if (vp > 0.72) {
      const lx = Math.round(cx - rx / 2);
      ctx.fillStyle = '#2f8a33';
      pixelEllipse(ctx, lx, cy + 2, 3, 1);
      pixelEllipse(ctx, cx + 5, cy - 3, 2, 1);
      ctx.fillStyle = '#56c04a';
      ctx.fillRect(lx - 2, cy + 1, 3, 1);
      ctx.fillRect(cx + 4, cy - 4, 2, 1);
      if (vp > 0.97) {
        ctx.fillStyle = '#ff9ec4';
        ctx.fillRect(lx, cy + 1, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx + 1, cy, 1, 1);
      }
    }
  }

  function drawFlowers() {
    for (const f of FLOWERS) {
      if (vp < f.th) continue;
      const sw = Math.sin(time * 2 + f.x * 0.3) > 0.6 ? 1 : 0;
      const x = f.x + sw, y = f.y;
      ctx.fillStyle = '#2f7d2c';
      ctx.fillRect(f.x, y + 1, 1, 2);
      ctx.fillStyle = f.c;
      ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x, y + 1, 1, 1);
      ctx.fillStyle = f.c === '#ffd54a' ? '#ff8c42' : '#ffe27a';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function drawSpot(s, P) {
    const { x, y } = s;
    ctx.fillStyle = css(P.dirt, 0.6);
    pixelEllipse(ctx, x, y, 8, 4);
    ctx.fillStyle = css(P.dirt);
    pixelEllipse(ctx, x, y - 1, 7, 3);
    ctx.fillStyle = css(P.dirt, 1.25);
    ctx.fillRect(x - 5, y - 3, 3, 1);
    ctx.fillRect(x + 2, y - 3, 2, 1);
    ctx.fillStyle = css(P.dirt, 0.42);
    pixelEllipse(ctx, x, y - 1, 2, 1);
    ctx.fillStyle = '#5a3e26';
    ctx.fillRect(x + 10, y - 11, 1, 10);
    rect(ctx, x + 7, y - 15, 7, 5, OUTLINE);
    rect(ctx, x + 8, y - 14, 5, 3, '#e9dfc4');
    ctx.fillStyle = '#4fa83d';
    ctx.fillRect(x + 10, y - 14, 1, 3);
    ctx.fillRect(x + 9, y - 13, 3, 1);
    if (Math.floor(time * 2.5 + x) % 4 === 0) {
      ctx.fillStyle = '#d6ffb8';
      ctx.fillRect(x, y - 6, 1, 1);
      ctx.fillRect(x - 1, y - 5, 3, 1);
      ctx.fillRect(x, y - 4, 1, 1);
    }
  }

  function drawTrash(t) {
    const img = TRASH_IMG[t.type];
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    pixelEllipse(ctx, t.x, t.y + 4, 4, 1);
    ctx.drawImage(img, Math.round(t.x - img.width / 2), Math.round(t.y - img.height / 2));
    const ph = (time * 0.45 + t.x * 0.037) % 1;
    if (ph < 0.08) {
      const gx = Math.round(t.x + 3), gy = Math.round(t.y - 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx, gy - 1, 1, 3);
      ctx.fillRect(gx - 1, gy, 3, 1);
    }
  }

  function drawCrown(cx, cy, r, pal, blossom) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    ctx.fillStyle = '#1c2a1e';
    pixelCircle(ctx, cx, cy + 1, r + 1);
    if (r >= 6) {
      pixelCircle(ctx, cx - r * 0.55, cy + r * 0.3 + 1, r * 0.5 + 1);
      pixelCircle(ctx, cx + r * 0.55, cy + r * 0.25 + 1, r * 0.5 + 1);
    }
    ctx.fillStyle = css(pal.leafDark);
    pixelCircle(ctx, cx, cy, r);
    if (r >= 6) {
      pixelCircle(ctx, cx - r * 0.55, cy + r * 0.3, r * 0.5);
      pixelCircle(ctx, cx + r * 0.55, cy + r * 0.25, r * 0.5);
    }
    if (r >= 3) {
      ctx.fillStyle = css(pal.leaf);
      pixelCircle(ctx, cx - 1, cy - 1, r - 2);
    }
    if (r >= 5) {
      ctx.fillStyle = css(pal.leafLight);
      pixelCircle(ctx, cx - Math.round(r * 0.35), cy - Math.round(r * 0.4), Math.round(r * 0.35));
    }
    if (r >= 6) {
      ctx.fillStyle = css(pal.leafDark);
      ctx.fillRect(cx + 2, cy + 1, 1, 1);
      ctx.fillRect(cx - 3, cy + 3, 1, 1);
      ctx.fillRect(cx + 4, cy - 3, 1, 1);
    }
    if (blossom && r >= 6) {
      ctx.fillStyle = '#ff9ec4';
      ctx.fillRect(cx - 4, cy - 2, 1, 1);
      ctx.fillRect(cx + 3, cy - 4, 1, 1);
      ctx.fillRect(cx + 5, cy + 2, 1, 1);
      ctx.fillRect(cx - 1, cy + 4, 1, 1);
    }
  }

  function drawTree(tr) {
    const pal = palette(Math.max(0.82, Math.round(vp * 20) / 20));
    const g = tr.g;
    const s = g < 0.55 ? Math.max(0.05, easeOutBack(g / 0.55)) : 1;
    const x = tr.x, y = tr.y;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    pixelEllipse(ctx, x, y, Math.max(2, 10 * s), Math.max(1, 3 * s));
    const th = Math.max(2, Math.round(10 * s));
    ctx.fillStyle = css(pal.trunk);
    ctx.fillRect(x - 2, y - th, 4, th);
    ctx.fillStyle = css(pal.trunk, 0.7);
    ctx.fillRect(x + 1, y - th, 1, th);
    ctx.fillStyle = css(pal.trunk, 1.25);
    ctx.fillRect(x - 2, y - th, 1, th);
    const r = Math.round(10 * s);
    const sway = Math.round(Math.sin(time * 1.3 + x * 0.1) * 0.8);
    drawCrown(x + sway, y - th - r + 4, r, pal, vp > 0.97);
  }

  function drawDeadTree(d, P) {
    const { x, y } = d;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    pixelEllipse(ctx, x, y, 7, 2);
    ctx.fillStyle = css(P.trunk, 0.95);
    ctx.fillRect(x - 2, y - 14, 4, 14);
    for (const [bx, by] of BRANCHES) ctx.fillRect(x + bx, y + by, 1, 1);
    ctx.fillStyle = css(P.trunk, 0.65);
    ctx.fillRect(x + 1, y - 14, 1, 14);
    const k = clamp((vp - 0.25) / 0.65, 0, 1);
    if (k > 0) {
      const sway = Math.round(Math.sin(time * 1.2 + x) * 0.8);
      drawCrown(x + sway, y - 18, Math.round(2 + 8 * k), P, vp > 0.97);
    }
  }

  function drawBush(b) {
    const k = clamp((vp - b.th) / 0.1, 0, 1);
    if (k <= 0) return;
    const pal = palette(Math.max(0.8, Math.round(vp * 20) / 20));
    const r = Math.max(1, Math.round(4 * k));
    ctx.fillStyle = '#1c2a1e';
    pixelCircle(ctx, b.x, b.y + 1, r + 1);
    ctx.fillStyle = css(pal.leafDark);
    pixelCircle(ctx, b.x, b.y, r);
    if (r >= 3) {
      ctx.fillStyle = css(pal.leaf);
      pixelCircle(ctx, b.x - 1, b.y - 1, r - 2);
      ctx.fillStyle = css(pal.leafLight);
      ctx.fillRect(b.x - 2, b.y - 2, 2, 1);
    }
    if (vp > 0.97 && r >= 4) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x + 1, b.y - 1, 1, 1);
      ctx.fillStyle = '#ff6b8a';
      ctx.fillRect(b.x - 2, b.y + 1, 1, 1);
    }
  }

  function drawPlayer() {
    const px = Math.round(player.x), py = Math.round(player.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    pixelEllipse(ctx, px, py, 5, 2);
    const moving = player.moving;
    const f = moving ? Math.floor(player.anim) % 2 : 0;
    const bob = moving && f === 1 ? -1 : 0;
    const headBob = !moving && Math.floor(time * 1.6) % 2 ? 1 : 0;
    const dir = player.dir;
    const rows = dir === 'up' ? P_UP : dir === 'down' ? P_DOWN : P_SIDE;
    const flip = dir === 'left';
    const ox = px - 5, oy = py - 15;
    let legs;
    if (dir === 'left' || dir === 'right') {
      legs = moving && f === 0 ? [[2, 0], [6, 0]] : [[3, moving ? 1 : 0], [5, 0]];
    } else {
      legs = moving ? (f === 0 ? [[2, 1], [6, 0]] : [[2, 0], [6, 1]]) : [[2, 0], [6, 0]];
    }
    for (const [lc, lift] of legs) {
      const col = flip ? 8 - lc : lc;
      ctx.fillStyle = PCOL.B;
      ctx.fillRect(ox + col, oy + 11 - lift, 2, 3);
      ctx.fillStyle = PCOL.K;
      ctx.fillRect(ox + col, oy + 14 - lift, 2, 1);
    }
    for (let r = 0; r < 11; r++) {
      const row = rows[r];
      const yy = oy + r + bob + (r < 6 ? headBob : 0);
      for (let c = 0; c < 10; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        ctx.fillStyle = PCOL[ch];
        ctx.fillRect(ox + (flip ? 9 - c : c), yy, 1, 1);
      }
    }
  }

  function drawSmoke() {
    for (const s of smoke) {
      const k = s.life / s.max;
      const size = 2 + Math.floor(k * 4);
      ctx.globalAlpha = 0.55 * (1 - k);
      ctx.fillStyle = css(mix([70, 66, 60], [140, 134, 122], k));
      ctx.fillRect(Math.round(s.x - size / 2), Math.round(s.y - size / 2), size, size);
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.globalAlpha = clamp(1 - Math.pow(p.life / p.max, 2), 0, 1);
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  function drawCritters() {
    if (vp > 0.55) {
      for (const b of BUTTERFLIES) {
        const x = Math.round(b.cx + Math.sin(time * b.sx + b.p) * 26);
        const y = Math.round(b.cy + Math.sin(time * b.sy + b.p * 2) * 12);
        const wing = Math.floor(time * 10 + b.p) % 2;
        ctx.fillStyle = b.c;
        if (wing) {
          ctx.fillRect(x - 2, y - 1, 2, 2);
          ctx.fillRect(x + 1, y - 1, 2, 2);
        } else {
          ctx.fillRect(x - 1, y - 2, 1, 3);
          ctx.fillRect(x + 1, y - 2, 1, 3);
        }
        ctx.fillStyle = '#2a2230';
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    if (vp > 0.95) {
      ctx.fillStyle = '#2a2a3a';
      for (let i = 0; i < 3; i++) {
        const x = Math.round(((time * 28 + i * 190) % 600) - 60);
        const y = Math.round(28 + i * 16 + Math.sin(time * 2 + i) * 3);
        if (Math.floor(time * 6 + i) % 2) {
          ctx.fillRect(x - 3, y - 2, 1, 1);
          ctx.fillRect(x - 2, y - 1, 1, 1);
          ctx.fillRect(x - 1, y, 2, 1);
          ctx.fillRect(x + 1, y - 1, 1, 1);
          ctx.fillRect(x + 2, y - 2, 1, 1);
        } else {
          ctx.fillRect(x - 3, y, 7, 1);
          ctx.fillRect(x - 1, y + 1, 2, 1);
        }
      }
    }
  }

  function drawPollutionOverlay() {
    const pAmt = 1 - vp;
    if (pAmt <= 0.01) return;
    ctx.globalAlpha = 0.16 * pAmt;
    ctx.fillStyle = '#3c3426';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.2 * pAmt;
    ctx.drawImage(smogDither, 0, 0);
    smogCtx.clearRect(0, 0, W, H);
    smogCtx.fillStyle = '#8b8373';
    for (const b of SMOG) {
      const x = ((b.x + time * b.s) % (W + 120)) - 60;
      pixelCircle(smogCtx, x, b.y, b.r);
      pixelCircle(smogCtx, x + b.r * 0.8, b.y + 4, b.r * 0.7);
      pixelCircle(smogCtx, x - b.r * 0.75, b.y + 3, b.r * 0.6);
    }
    ctx.globalAlpha = 0.18 * pAmt;
    ctx.drawImage(smogLayer, 0, 0);
    ctx.globalAlpha = 1;
  }

  function drawBillboard() {
    const x = 342, y = 3, w = 56, h = 24;
    const lit = clamp(vp, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 8, y + h + 9, w - 12, 2);
    rect(ctx, x + 10, y + h, 3, 10, OUTLINE);
    rect(ctx, x + w - 13, y + h, 3, 10, OUTLINE);
    rect(ctx, x + 11, y + h, 1, 10, '#6b5a48');
    rect(ctx, x + w - 12, y + h, 1, 10, '#6b5a48');
    rect(ctx, x - 1, y - 1, w + 2, h + 2, OUTLINE);
    rect(ctx, x, y, w, h, css(mix([70, 66, 62], [40, 30, 70], lit)));
    rect(ctx, x + 1, y + 1, w - 2, 1, css(mix([96, 90, 84], [190, 120, 255], lit)));
    const blink = lit > 0.97 && Math.floor(time * 3) % 2 === 0;
    const txt = css(mix([120, 114, 104], [255, 226, 122], lit));
    drawText('VIDYUT', x + w / 2, y + 4, { color: txt, align: 'center', shadow: '#16121c' });
    drawText('2027', x + w / 2, y + 14, {
      color: blink ? '#ffffff' : css(mix([110, 106, 98], [155, 232, 106], lit)),
      align: 'center',
      shadow: '#16121c',
    });
    if (lit > 0.5) {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = (Math.floor(time * 4) + i) % 2 ? '#ffe27a' : '#8a7a40';
        ctx.fillRect(x + 4 + i * 10, y + h - 2, 2, 1);
      }
    }
  }

  function panel(x, y, w, h, alpha = 0.82, border = '#e9dfc4') {
    ctx.fillStyle = 'rgba(18,16,24,' + alpha + ')';
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = border;
    ctx.fillRect(x + 1, y, w - 2, 1);
    ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
    ctx.fillRect(x, y + 1, 1, h - 2);
    ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  }

  function drawClouds() {
    for (const c of clouds) {
      const x = Math.round(c.x), y = Math.round(c.y), r = Math.max(2, Math.round(c.r));
      const wob = Math.round(Math.sin(time * 3 + c.seed));
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#2b2826';
      pixelCircle(ctx, x, y, r + 1);
      ctx.fillStyle = '#4b4743';
      pixelCircle(ctx, x, y, r);
      ctx.fillStyle = '#5f5a54';
      pixelCircle(ctx, x - Math.round(r * 0.5) + wob, y - Math.round(r * 0.4), Math.max(1, Math.round(r * 0.55)));
      pixelCircle(ctx, x + Math.round(r * 0.6), y + Math.round(r * 0.2) - wob, Math.max(1, Math.round(r * 0.5)));
      if (r > 6) {
        ctx.fillStyle = '#16121c';
        ctx.fillRect(x - 5, y - 3, 4, 1);
        ctx.fillRect(x + 2, y - 3, 4, 1);
        ctx.fillStyle = '#ff5a3c';
        ctx.fillRect(x - 4, y - 2, 2, 2);
        ctx.fillRect(x + 3, y - 2, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawFilterSpot() {
    const x = FILTER_SPOT.x, y = FILTER_SPOT.y;
    const pulse = (Math.sin(time * 4) + 1) / 2;
    ctx.fillStyle = '#9be86a';
    ctx.globalAlpha = 0.12 + pulse * 0.1;
    ctx.fillRect(x - 6, y - 96, 12, 94);
    ctx.globalAlpha = 0.25;
    ctx.fillRect(x - 2, y - 96, 4, 94);
    ctx.globalAlpha = 0.25 + pulse * 0.25;
    pixelEllipse(ctx, x, y + 1, 15, 5);
    ctx.globalAlpha = 1;
    rect(ctx, x - 9, y - 13, 18, 13, OUTLINE);
    rect(ctx, x - 8, y - 12, 16, 11, '#3a4a44');
    rect(ctx, x - 8, y - 12, 16, 2, '#6a8a7a');
    rect(ctx, x - 5, y - 8, 10, 5, '#16121c');
    rect(ctx, x - 4, y - 7, 3, 3, pulse > 0.5 ? '#9be86a' : '#3f7a34');
    rect(ctx, x + 1, y - 7, 3, 3, pulse > 0.5 ? '#3f7a34' : '#9be86a');
  }

  function drawHUD() {
    panel(4, 4, 138, 72);
    drawText('BE THE CHANGE', 10, 9, { color: '#9be86a' });
    drawText("V'27", 136, 9, { color: '#ffe27a', align: 'right' });
    ctx.fillStyle = '#4a4458';
    ctx.fillRect(10, 19, 126, 1);
    drawText('TRASH: ' + Math.min(collected, GOAL_TRASH) + '/' + GOAL_TRASH, 10, 23, {
      color: collected >= GOAL_TRASH ? '#9be86a' : '#efe6cf',
    });
    drawText('TREES: ' + planted + '/' + GOAL_TREES, 10, 33, {
      color: planted >= GOAL_TREES ? '#9be86a' : '#efe6cf',
    });
    drawText('SCORE: ' + score, 10, 43, { color: scoreFlash > 0 ? '#ffe27a' : '#efe6cf' });
    if (combo > 1) {
      drawText('X' + combo, 136, 43, { color: '#ffb347', align: 'right' });
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(136 - Math.round((20 * comboT) / 2.4), 51, Math.round((20 * comboT) / 2.4), 1);
    }
    const air = clamp(1 - pol, 0, 1);
    const danger = pol > 0.8;
    const flash = danger && Math.floor(time * 5) % 2 === 0;
    drawText('AIR ' + Math.round(air * 100) + '%', 10, 53, {
      color: flash ? '#ff6b5a' : danger ? '#ff9a7a' : '#efe6cf',
    });
    ctx.fillStyle = '#16121c';
    ctx.fillRect(9, 63, 124, 8);
    ctx.fillStyle = '#3a3546';
    ctx.fillRect(10, 64, 122, 6);
    ctx.fillStyle = css(mix(hex('#e0503a'), hex('#6fd65a'), air));
    ctx.fillRect(10, 64, Math.round(122 * air), 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(10, 64, Math.round(122 * air), 1);
    if (phase === 'source' && state === 'play' && Math.floor(time * 2) % 2 === 0) {
      const t = 'INSTALL THE FILTER AT THE FACTORY!';
      const w = textWidth(t) + 12;
      panel(Math.round(W / 2 + 70 - w / 2), 26, w, 13, 0.88, '#ff9a7a');
      drawText(t, W / 2 + 70, 29, { color: '#ffd0b8', align: 'center' });
    }
  }

  function drawBottomBar() {
    ctx.fillStyle = 'rgba(18,16,24,0.82)';
    ctx.fillRect(0, 259, W, 13);
    ctx.fillStyle = '#4a4458';
    ctx.fillRect(0, 259, W, 1);
    drawText('VIDYUT 2027', 5, 262, { color: '#ffe27a' });
    drawText('MOVE: D-PAD / WASD  |  ACT: A / SPACE', 240, 262, { color: '#efe6cf', align: 'center' });
    drawText('R: RESET', 475, 262, { color: '#8a8298', align: 'right' });
  }

  function drawPrompt() {
    const tg = currentTarget;
    if (!tg) return;
    const o = tg.obj;
    const bob = Math.round(Math.sin(time * 6) * 1.5);
    const ay = (tg.kind === 'trash' ? o.y - 9 : tg.kind === 'filter' ? o.y - 24 : o.y - 18) + bob;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(o.x - 3, ay - 5, 7, 2);
    ctx.fillRect(o.x - 2, ay - 3, 5, 1);
    ctx.fillRect(o.x - 1, ay - 2, 3, 1);
    ctx.fillRect(o.x, ay - 1, 1, 1);
    ctx.fillStyle = '#ffe27a';
    ctx.fillRect(o.x - 2, ay - 4, 5, 1);
    ctx.fillRect(o.x - 1, ay - 3, 3, 1);
    ctx.fillRect(o.x, ay - 2, 1, 1);
    const label =
      tg.kind === 'trash'
        ? 'A / SPACE: PICK UP'
        : tg.kind === 'spot'
        ? 'HOLD A / SPACE: PLANT'
        : 'HOLD A / SPACE: FILTER';
    const w = textWidth(label) + 8, h = 13;
    const bx = clamp(Math.round(o.x - w / 2), 2, W - w - 2);
    const by = Math.max(2, ay - 20);
    panel(bx, by, w, h, 0.88, '#ffe27a');
    drawText(label, bx + 4, by + 3, { color: '#ffffff' });
    if (holdP > 0.01 && holdObj === o) {
      const cx = o.x, cy = tg.kind === 'spot' ? o.y - 6 : o.y - 5, N = 28;
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
        ctx.fillStyle = i / N < holdP ? '#ffe27a' : 'rgba(30,26,28,0.7)';
        ctx.fillRect(Math.round(cx + Math.cos(a) * 12), Math.round(cy + Math.sin(a) * 12), 2, 2);
      }
    }
  }

  function drawButton(b) {
    const hover = inBtn(b);
    const y = b.y + (hover ? 1 : 0);
    rect(ctx, b.x - 1, y - 1, b.w + 2, b.h + 2, OUTLINE);
    rect(ctx, b.x, y, b.w, b.h, hover ? '#7ad957' : '#58b043');
    rect(ctx, b.x, y + b.h - 3, b.w, 3, '#2f7d2c');
    rect(ctx, b.x, y, b.w, 1, '#b4f08a');
    drawText(b.label, b.x + b.w / 2, y + Math.round((b.h - 3 - 14) / 2), {
      scale: 2,
      color: '#ffffff',
      align: 'center',
      shadow: '#1f4a2a',
    });
  }

  function drawLostScreen() {
    const a = clamp(lostT / 0.6, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(24,10,8,0.58)';
    ctx.fillRect(0, 0, W, H);
    panel(90, 50, 300, 150, 0.92, '#ff9a7a');
    drawText('THE TOWN WAS LOST', W / 2, 62, { scale: 2, color: '#ff6b5a', align: 'center', shadow: '#0e0c12' });
    drawText('THE AIR TURNED TOXIC.', W / 2, 90, { color: '#efe6cf', align: 'center' });
    drawText('CHANGE NEEDS SPEED. TRY AGAIN!', W / 2, 102, { color: '#ffe27a', align: 'center' });
    drawText('SCORE ' + score + '  -  TRASH ' + collected + '  -  TREES ' + planted, W / 2, 124, { color: '#b9b0c8', align: 'center' });
    drawText('SURVIVED ' + fmtTime(playT) + '  -  BEST COMBO X' + bestCombo, W / 2, 136, { color: '#b9b0c8', align: 'center' });
    drawButton(retryBtn);
    ctx.globalAlpha = 1;
  }

  function drawToast() {
    if (toast.t <= 0 || !toast.text) return;
    const a = clamp(Math.min(toast.t / 0.4, (toast.max - toast.t) / 0.25), 0, 1);
    ctx.globalAlpha = a;
    const w = textWidth(toast.text) + 16;
    const x = Math.round(W / 2 + 70 - w / 2), y = 8 - Math.round((1 - a) * 6);
    panel(x, y, w, 15, 0.86, '#9be86a');
    drawText(toast.text, x + 8, y + 4, { color: '#ffffff' });
    ctx.globalAlpha = 1;
  }

  function drawCompletionRing() {
    if (completeT < 1.8) {
      const r = completeT * 300;
      ctx.globalAlpha = clamp(1 - completeT / 1.8, 0, 1);
      ctx.fillStyle = '#bff5a0';
      const n = Math.max(24, Math.floor(r * 1.5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.fillRect(Math.round(player.x + Math.cos(a) * r), Math.round(player.y - 6 + Math.sin(a) * r), 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawCompletion() {
    if (completeT > 1.2) {
      const a = clamp((completeT - 1.2) / 0.6, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(14,22,16,0.82)';
      ctx.fillRect(0, 62, W, 144);
      ctx.fillStyle = '#9be86a';
      ctx.fillRect(0, 62, W, 1);
      ctx.fillRect(0, 205, W, 1);
      const pop = Math.round((1 - a) * 6);
      drawText('BE THE CHANGE.', W / 2, 74 + pop, { scale: 5, color: '#7ad957', align: 'center', shadow: '#0b140d' });
      const b = clamp((completeT - 2.1) / 0.6, 0, 1);
      ctx.globalAlpha = a * b;
      drawText("YOU DIDN'T CHANGE THE WORLD.", W / 2, 120, { color: '#ffffff', align: 'center' });
      drawText('YOU CHANGED YOUR CORNER OF IT.', W / 2, 131, { color: '#ffe27a', align: 'center' });
      ctx.fillStyle = '#4a6a4a';
      ctx.fillRect(W / 2 - 90, 146, 180, 1);
      const c = clamp((completeT - 2.9) / 0.6, 0, 1);
      ctx.globalAlpha = a * c;
      drawText('VIDYUT 2027', W / 2, 154, { scale: 2, color: '#ffffff', align: 'center' });
      drawText(FEST_DATES, W / 2, 174, { color: '#ffe27a', align: 'center' });
      if (completeT > 3.6 && Math.floor(time * 2) % 2 === 0) {
        drawText('PRESS A OR SPACE TO CONTINUE', W / 2, 190, { color: '#b9b0c8', align: 'center' });
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawEndScreen() {
    const a = clamp(endT / 0.5, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,16,12,0.5)';
    ctx.fillRect(0, 0, W, H);
    drawText('BE THE CHANGE', W / 2, 18, { scale: 4, color: '#7ad957', align: 'center', shadow: '#0e0c12' });
    panel(76, 56, 328, 174, 0.92, '#9be86a');
    drawText('TOWN RESTORED!', W / 2, 70, { scale: 2, color: '#9be86a', align: 'center' });
    drawText('FINAL SCORE', W / 2, 92, { color: '#d8d0b8', align: 'center' });
    drawText(String(score), W / 2, 104, { scale: 4, color: '#ffe27a', align: 'center' });
    drawText('TRASH ' + collected + '  -  TREES ' + planted + '  -  TIME ' + fmtTime(playT), W / 2, 140, { color: '#efe6cf', align: 'center' });
    drawText('SEE YOU AT VIDYUT  |  ' + FEST_DATES, W / 2, 156, { color: '#9be86a', align: 'center' });
    ctx.fillStyle = '#3e5a3e';
    ctx.fillRect(92, 174, 296, 1);
    drawText('SMALL ACTIONS. BIG CHANGES.', W / 2, 182, { color: '#b9b0c8', align: 'center' });
    drawButton(againBtn);
    ctx.globalAlpha = 1;
  }

  function drawWorld() {
    const t = Math.round(vp * 20) / 20;
    const P = palette(t);
    if (bgKey !== t) {
      renderBackground(t);
      bgKey = t;
    }
    ctx.drawImage(bg, 0, 0);
    for (const p of PONDS) drawPond(p, P);
    drawFlowers();
    for (const s of spots) if (!s.planted) drawSpot(s, P);
    drawBillboard();
    if (vp > 0.97) {
      const sx = FACTORY.x + 38, sy = FACTORY.y + 21;
      ctx.fillStyle = '#2e9b45';
      ctx.fillRect(sx, sy + 1, 4, 2);
      ctx.fillRect(sx + 1, sy, 2, 4);
    }
    const ents = [];
    for (const tr of trash) if (tr.alive) ents.push({ y: tr.y + 3, f: () => drawTrash(tr) });
    for (const d of DEAD_TREES) ents.push({ y: d.y, f: () => drawDeadTree(d, P) });
    for (const b of BUSHES) ents.push({ y: b.y + 3, f: () => drawBush(b) });
    for (const tr of trees) ents.push({ y: tr.y, f: () => drawTree(tr) });
    if (phase === 'source' && state === 'play') ents.push({ y: FILTER_SPOT.y, f: drawFilterSpot });
    ents.push({ y: player.y, f: drawPlayer });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) e.f();
    drawClouds();
    drawSmoke();
    drawPollutionOverlay();
    drawParticles();
    drawCritters();
    for (const f of floaters) {
      ctx.globalAlpha = clamp(1 - f.t, 0, 1);
      drawText(f.text, f.x, f.y, { color: f.color, align: 'center' });
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    const ox = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 8) : 0;
    const oy = shake > 0 ? Math.round((Math.random() - 0.5) * shake * 8) : 0;
    ctx.setTransform(1, 0, 0, 1, ox, oy);
    drawWorld();
    if (state === 'play') drawPrompt();
    if (state === 'complete') drawCompletionRing();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (state === 'play') {
      drawHUD();
      drawBottomBar();
      drawToast();
    } else if (state === 'complete') {
      drawHUD();
      drawCompletion();
    } else if (state === 'lost') {
      drawLostScreen();
    } else if (state === 'end') {
      drawEndScreen();
    }
  }

  /* ---------------- Canvas Click Support for Retry / Play Again ---------------- */
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const handleMouseMove = (e) => {
    const p = toCanvas(e);
    mouse.x = p.x;
    mouse.y = p.y;
    const hot = (state === 'end' && inBtn(againBtn)) || (state === 'lost' && inBtn(retryBtn));
    canvas.style.cursor = hot ? 'pointer' : 'default';
  };

  const handleCanvasClick = (e) => {
    initAudio();
    const p = toCanvas(e);
    if (state === 'end' && endT > 0.3 && inBtn(againBtn, p.x, p.y)) start();
    else if (state === 'lost' && lostT > 0.6 && inBtn(retryBtn, p.x, p.y)) start();
    else if (state === 'complete' && completeT > 2.5) goEnd();
  };

  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('click', handleCanvasClick);

  // Immediately render the polluted first frame (zero black first frame!)
  resetGame();
  render();
  emitState(true);

  return {
    step(dt) {
      if (paused) return;
      update(Math.min(0.05, dt));
      render();
    },
    setVeil(p) {
      veilP = clamp(Number(p) || 0, 0, 1);
      if (state === 'start' && paused) {
        vp = vpTarget = veilP * 0.5;
        render();
      }
    },
    start,
    pause() {
      paused = true;
      for (const k in keys) keys[k] = false;
      virtualDir.up = virtualDir.down = virtualDir.left = virtualDir.right = false;
      virtualAct = false;
      if (actx && actx.state === 'running') actx.suspend().catch(() => {});
    },
    resume() {
      paused = false;
      if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    },
    setKey(k, down) {
      const lower = k.toLowerCase();
      keys[lower] = down;
      if (down) {
        initAudio();
        if (lower === ' ') actionPress();
        else if (lower === 'r' && (state === 'play' || state === 'lost' || state === 'end')) start();
        else if (lower === 'enter' && state !== 'play') actionPress();
      }
    },
    setVirtualDir(dir, down) {
      if (dir in virtualDir) virtualDir[dir] = down;
      if (down) initAudio();
    },
    setVirtualAction(down) {
      virtualAct = down;
      if (down) {
        initAudio();
        actionPress();
      }
    },
    getState() {
      return {
        state,
        phase,
        vp,
        factoryFixed: state === 'complete' || state === 'end',
      };
    },
    destroy() {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleCanvasClick);
      if (actx) actx.close().catch(() => {});
    },
  };
}