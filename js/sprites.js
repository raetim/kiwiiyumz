'use strict';
/* =========================================================
   SPR : 모든 스프라이트를 코드로 생성 (도트 / 안티에일리어싱 없음)
   ========================================================= */
(function () {
  const SPR = (window.SPR = {});
  const cv = PX.canvas, g2 = PX.g;
  const PINK = '#f42b83';
  const TEAL = '#24dfd9';
  SPR.PINK = PINK;
  SPR.TEAL = TEAL;

  /* =======================================================
     발판 : 핫핑크 철제 거더
     ======================================================= */
  const platCache = {};
  SPR.platform = function (wt, col) {
    col = col || PINK;
    const key = wt + col;
    if (platCache[key]) return platCache[key];
    const w = wt * 16, h = 16;
    const c = cv(w, h), g = g2(c);
    const OUT = PX.lo(col, 0.72), H2 = PX.hi(col, 0.72), H1 = PX.hi(col, 0.38), B = col, M = PX.lo(col, 0.16), L = PX.lo(col, 0.38);
    const WEB = PX.lo(col, 0.26), BR = PX.hi(col, 0.28), BRS = PX.lo(col, 0.5);
    const f = (x, y, ww, hh, cc) => { g.fillStyle = cc; g.fillRect(x, y, ww, hh); };
    f(0, 0, w, 1, OUT);
    f(0, 1, w, 1, H2);
    f(0, 2, w, 1, H1);
    f(0, 3, w, 1, B);
    f(0, 4, w, 1, M);
    f(0, 5, w, 6, WEB);
    f(0, 11, w, 1, H1);
    f(0, 12, w, 1, B);
    f(0, 13, w, 1, M);
    f(0, 14, w, 1, L);
    f(0, 15, w, 1, OUT);
    for (let t = 0; t < wt; t++) {
      const x0 = t * 16;
      // 기둥
      f(x0, 5, 2, 6, B);
      f(x0, 5, 1, 6, H1);
      // X 브레이스
      for (let i = 0; i < 12; i++) {
        const x = x0 + 2 + i;
        const y1 = 5 + Math.floor((i * 5) / 11);
        const y2 = 10 - Math.floor((i * 5) / 11);
        f(x, y1, 1, 1, BR);
        f(x, y2, 1, 1, BR);
      }
      // 리벳
      f(x0 + 5, 2, 2, 2, L);
      f(x0 + 5, 2, 1, 1, H2);
      f(x0 + 12, 2, 2, 2, L);
      f(x0 + 12, 2, 1, 1, H2);
      f(x0 + 5, 12, 2, 2, L);
      f(x0 + 5, 12, 1, 1, H1);
      f(x0 + 12, 12, 2, 2, L);
      f(x0 + 12, 12, 1, 1, H1);
    }
    // 양끝 마감
    f(0, 0, 1, 16, OUT);
    f(w - 1, 0, 1, 16, OUT);
    g.clearRect(0, 0, 1, 1);
    g.clearRect(w - 1, 0, 1, 1);
    g.clearRect(0, 15, 1, 1);
    g.clearRect(w - 1, 15, 1, 1);
    f(1, 0, 1, 1, OUT);
    f(w - 2, 0, 1, 1, OUT);
    f(0, 1, 1, 1, OUT);
    f(w - 1, 1, 1, 1, OUT);
    platCache[key] = c;
    return c;
  };

  /* =======================================================
     사다리 : 청록 철제
     ======================================================= */
  SPR.LADDER_W = 20;
  SPR.LADDER_EXT = 7; // 발판 위로 튀어나온 높이
  SPR.ladder = function (hpx, col) {
    col = col || TEAL;
    const ext = SPR.LADDER_EXT;
    const W = SPR.LADDER_W, H = hpx + ext;
    const c = cv(W + 2, H + 2), g = g2(c);
    const hi = PX.hi(col, 0.62), lo = PX.lo(col, 0.32), lo2 = PX.lo(col, 0.55);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x + 1, y + 1, w, h); };
    // 레일 (왼/오른)
    for (const rx of [1, W - 5]) {
      f(rx, 0, 1, H, hi);
      f(rx + 1, 0, 2, H, col);
      f(rx + 3, 0, 1, H, lo);
    }
    // 가로대
    for (let y = ext + 2; y < H - 1; y += 8) {
      f(5, y, W - 10, 1, hi);
      f(5, y + 1, W - 10, 2, col);
      f(5, y + 3, W - 10, 1, lo2);
    }
    // 위쪽 끝 캡
    f(1, 0, 4, 2, hi);
    f(W - 5, 0, 4, 2, hi);
    return PX.outline(c, PX.lo(col, 0.78));
  };

  /* =======================================================
     파이프 : 마리오풍 워프 파이프 (색 파라미터)
     ======================================================= */
  SPR.PIPE_W = 48;
  SPR.PIPE_H = 40;
  const pipeCache = {};
  SPR.pipe = function (col) {
    col = col || PINK;
    if (pipeCache[col]) return pipeCache[col];
    const W = 48, H = 40;
    const c = cv(W + 2, H + 2), g = g2(c);
    const hi = PX.hi(col, 0.42), hi2 = PX.hi(col, 0.78), lo = PX.lo(col, 0.3), lo2 = PX.lo(col, 0.55);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x + 1, y + 1, w, h); };
    // 림
    f(0, 0, 48, 16, col);
    f(0, 0, 48, 2, hi);
    f(0, 14, 48, 2, lo);
    f(3, 2, 5, 12, hi);
    f(4, 2, 2, 12, hi2);
    f(37, 2, 8, 12, lo);
    f(41, 2, 4, 12, lo2);
    g.clearRect(1, 1, 1, 1);
    g.clearRect(48, 1, 1, 1);
    g.clearRect(1, 16, 1, 1);
    g.clearRect(48, 16, 1, 1);
    // 몸통
    f(4, 16, 40, 24, col);
    f(4, 16, 40, 3, lo2);
    f(7, 19, 5, 21, hi);
    f(8, 19, 2, 21, hi2);
    f(33, 19, 8, 21, lo);
    f(37, 19, 4, 21, lo2);
    // 아랫단 그림자
    f(4, 38, 40, 2, lo);
    pipeCache[col] = PX.outline(c, PX.lo(col, 0.78));
    return pipeCache[col];
  };

  /* =======================================================
     키위 (코인 대체)
     ======================================================= */
  function kiwiBase() {
    const S = 18;
    const c = cv(S, S), g = g2(c);
    const cx = 9, cy = 9;
    PX.ellipse(g, cx, cy, 7.8, 7.8, '#6b3f10');
    PX.ellipse(g, cx - 0.6, cy - 0.6, 7.4, 7.4, '#a8691f');
    PX.ellipse(g, cx - 1, cy - 1, 6.0, 6.0, '#8fc22a');
    PX.ellipse(g, cx, cy, 5.6, 5.6, '#9fd02f');
    PX.ellipse(g, cx, cy, 4.2, 4.2, '#b9e04a');
    PX.ellipse(g, cx, cy, 3.1, 3.1, '#e6ecb0');
    PX.ellipse(g, cx, cy, 2.2, 2.2, '#fff6c4');
    // 방사 줄무늬 느낌
    g.fillStyle = '#7fb320';
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4 + Math.PI / 8;
      g.fillRect(Math.round(cx + Math.cos(ang) * 5.2 - 0.5), Math.round(cy + Math.sin(ang) * 5.2 - 0.5), 1, 1);
    }
    // 씨앗
    g.fillStyle = '#1f150a';
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      g.fillRect(Math.round(cx + Math.cos(ang) * 4.1 - 0.5), Math.round(cy + Math.sin(ang) * 4.1 - 0.5), 1, 1);
    }
    // 하이라이트
    g.fillStyle = '#f2ffc8';
    g.fillRect(4, 4, 2, 1);
    g.fillRect(4, 5, 1, 1);
    return PX.outline(c, '#2f1c06');
  }
  SPR.kiwiBase = null;
  SPR.kiwi = [];
  SPR.kiwiIcon = null;

  /* 스파클 (키위 획득) */
  function sparkle(frame) {
    const c = cv(24, 24), g = g2(c);
    const cx = 12, cy = 12;
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(cx + x, cy + y, w, h); };
    const Y = '#fff27a', W = '#ffffff', G = '#b7f04a';
    if (frame === 0) {
      f(-1, -3, 2, 6, Y); f(-3, -1, 6, 2, Y); f(-1, -1, 2, 2, W);
    } else if (frame === 1) {
      f(-1, -6, 2, 12, Y); f(-6, -1, 12, 2, Y); f(-2, -2, 4, 4, W);
      f(-4, -4, 1, 1, G); f(3, -4, 1, 1, G); f(-4, 3, 1, 1, G); f(3, 3, 1, 1, G);
    } else if (frame === 2) {
      f(-1, -8, 2, 3, Y); f(-1, 5, 2, 3, Y); f(-8, -1, 3, 2, Y); f(5, -1, 3, 2, Y);
      f(-6, -6, 2, 2, G); f(4, -6, 2, 2, G); f(-6, 4, 2, 2, G); f(4, 4, 2, 2, G);
    } else {
      f(-1, -10, 1, 1, W); f(0, 9, 1, 1, W); f(-10, 0, 1, 1, W); f(9, -1, 1, 1, W);
      f(-7, -7, 1, 1, Y); f(6, -7, 1, 1, Y); f(-7, 6, 1, 1, Y); f(6, 6, 1, 1, Y);
    }
    return c;
  }
  SPR.sparkle = [];

  /* =======================================================
     나무 / 야자수 / 덤불 / 꽃 / 풀
     ======================================================= */
  SPR.tree = function (big) {
    const W = big ? 66 : 46, H = big ? 78 : 56;
    const c = cv(W + 2, H + 2), g = g2(c);
    g.translate(1, 1);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const cx = Math.round(W / 2);
    const trunkW = big ? 10 : 8, trunkH = big ? 34 : 24;
    const tx = cx - Math.floor(trunkW / 2), ty = H - trunkH;
    f(tx, ty, trunkW, trunkH, '#8a5424');
    f(tx, ty, 2, trunkH, '#bb8140');
    f(tx + trunkW - 2, ty, 2, trunkH, '#5e3714');
    f(tx - 2, H - 4, trunkW + 4, 4, '#8a5424');
    f(tx - 2, H - 4, 2, 4, '#bb8140');
    f(tx + trunkW, H - 4, 2, 4, '#5e3714');
    f(tx + 3, ty + 6, 1, 3, '#5e3714');
    f(tx + 5, ty + 14, 1, 3, '#bb8140');
    const circles = big
      ? [[cx, 26, 20], [cx - 16, 38, 14], [cx + 16, 38, 14], [cx, 42, 14], [cx - 9, 17, 12], [cx + 10, 16, 12]]
      : [[cx, 19, 14], [cx - 10, 28, 10], [cx + 10, 28, 10], [cx, 30, 10]];
    for (const [x, y, r] of circles) PX.ellipse(g, x, y, r, r, '#2a7d35');
    for (const [x, y, r] of circles) PX.ellipse(g, x - 1.5, y - 1.5, r - 2.5, r - 2.5, '#3fae45');
    for (const [x, y, r] of circles) if (r - 6 > 2) PX.ellipse(g, x - 3, y - 4, r - 6, r - 6, '#68cf4e');
    const rnd = PX.rng(big ? 11 : 7);
    for (let i = 0; i < (big ? 34 : 18); i++) {
      const [x, y, r] = circles[Math.floor(rnd() * circles.length)];
      const px = Math.round(x + (rnd() - 0.5) * r * 1.3), py = Math.round(y + (rnd() - 0.5) * r * 1.3);
      f(px, py, 2, 1, rnd() < 0.5 ? '#a6ef72' : '#2a7d35');
    }
    return PX.outline(c, '#0f4220');
  };

  SPR.palm = function () {
    const W = 76, H = 100;
    const c = cv(W + 2, H + 2), g = g2(c);
    g.translate(1, 1);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const curve = (t) => 30 + 9 * t + Math.sin(t * Math.PI) * 5;
    const topY = 34;
    let tipX = 0;
    for (let y = H - 2; y > topY; y -= 5) {
      const t = (H - 2 - y) / (H - 2 - topY);
      const x = Math.round(curve(t));
      const wd = Math.round(10 - 3 * t);
      const alt = Math.floor((H - 2 - y) / 5) % 2 === 0;
      f(x - Math.floor(wd / 2), y - 4, wd, 5, alt ? '#c98c3f' : '#a96d27');
      f(x - Math.floor(wd / 2), y - 4, 2, 5, alt ? '#e5b46f' : '#c98c3f');
      f(x + Math.ceil(wd / 2) - 2, y - 4, 2, 5, '#7a4a18');
      tipX = x;
    }
    // 잎
    const tx = tipX, ty = topY;
    const fronds = [[-170, 30, 0.9], [-143, 31, 0.55], [-108, 24, 0.3], [-72, 24, 0.3], [-38, 31, 0.55], [-10, 30, 0.9]];
    for (const [deg, len, droop] of fronds) {
      const a = (deg * Math.PI) / 180;
      let prev = null;
      for (let s = 0; s <= 1.0001; s += 1 / (len * 1.4)) {
        const x = tx + Math.cos(a) * s * len;
        const y = ty + Math.sin(a) * s * len + droop * s * s * len * 0.95;
        const th = s < 0.15 ? 3 : s > 0.8 ? 2 : 4;
        f(Math.round(x), Math.round(y) + 1, th, 1, '#1f7a2e');
        f(Math.round(x), Math.round(y), th, 1, '#34ae44');
        if (th >= 3) f(Math.round(x), Math.round(y) - 1, th - 1, 1, '#79e05a');
        prev = [x, y];
      }
    }
    PX.ellipse(g, tx - 2, ty + 4, 2.3, 2.3, '#6b3f10');
    PX.ellipse(g, tx + 2, ty + 5, 2.3, 2.3, '#8a5424');
    return PX.outline(c, '#17381a');
  };

  SPR.bush = function (n) {
    const W = n === 2 ? 52 : n === 1 ? 38 : 28;
    const H = n === 2 ? 24 : n === 1 ? 19 : 15;
    const c = cv(W + 2, H + 2), g = g2(c);
    g.translate(1, 1);
    const spec = n === 2 ? [[12, 13, 11], [26, 10, 12], [40, 13, 11], [26, 16, 9]] : n === 1 ? [[10, 11, 9], [22, 9, 10], [31, 12, 8]] : [[8, 8, 7], [19, 7, 8]];
    for (const [x, y, r] of spec) PX.ellipse(g, x, y, r, r, '#2a7d35', (px, py) => py <= H - 1);
    for (const [x, y, r] of spec) PX.ellipse(g, x - 1, y - 1, r - 2, r - 2, '#3fae45', (px, py) => py <= H - 1);
    for (const [x, y, r] of spec) if (r - 5 > 1) PX.ellipse(g, x - 2, y - 3, r - 5, r - 5, '#6fd352');
    g.fillStyle = '#2a7d35';
    g.fillRect(0, H - 2, W, 2);
    return PX.outline(c, '#0f4220');
  };

  SPR.flower = function (kind) {
    const pal = [
      ['#ff5fae', '#ffd23f'],
      ['#b583ff', '#fff3a8'],
      ['#ffffff', '#ffb02e'],
    ][kind % 3];
    const c = cv(22, 16), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const one = (x, y) => {
      f(x + 1, y + 4, 1, 12 - y - 4 + 4, '#2d8a3a');
      f(x - 1, y + 7, 2, 1, '#3fae45');
      f(x + 2, y + 9, 2, 1, '#3fae45');
      f(x, y + 1, 3, 3, pal[0]);
      f(x - 1, y + 2, 5, 1, pal[0]);
      f(x + 1, y, 1, 5, pal[0]);
      f(x + 1, y + 2, 1, 1, pal[1]);
    };
    one(3, 3);
    one(10, 1);
    one(16, 4);
    return PX.outline(c, '#1d4d25');
  };

  SPR.grass = function (n) {
    const W = n ? 16 : 12, H = n ? 9 : 7;
    const c = cv(W + 2, H + 2), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x + 1, y + 1, w, h); };
    const blades = n ? [[1, 4], [4, 7], [7, 9], [10, 6], [13, 4]] : [[1, 4], [4, 6], [7, 7], [9, 4]];
    for (const [x, h] of blades) {
      f(x, H - h, 2, h, '#3fae45');
      f(x, H - h, 1, h, '#7fe05a');
    }
    return PX.outline(c, '#1d4d25');
  };

  /* =======================================================
     표지판 (조작 안내 - 새로 제작한 도트 이미지)
     ======================================================= */
  const MICRO = {
    S: ['XXX', 'X..', 'XXX', '..X', 'XXX'],
    P: ['XXX', 'X.X', 'XXX', 'X..', 'X..'],
    A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'],
    C: ['XXX', 'X..', 'X..', 'X..', 'XXX'],
    E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'],
  };
  function microText(g, str, x, y, col) {
    g.fillStyle = col;
    for (let i = 0; i < str.length; i++) {
      const gl = MICRO[str[i]];
      for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r][q] === 'X') g.fillRect(x + i * 4 + q, y + r, 1, 1);
    }
  }
  function arrowGlyph(g, dir, x, y, col) {
    const base = ['...X...', '..XXX..', '.XXXXX.', '...X...', '...X...', '...X...'];
    const rows = base.length, cols = base[0].length;
    g.fillStyle = col;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        if (base[r][q] !== 'X') continue;
        let px, py;
        if (dir === 'up') { px = q; py = r; }
        else if (dir === 'down') { px = q; py = rows - 1 - r; }
        else if (dir === 'left') { px = r; py = q; }
        else { px = rows - 1 - r; py = q; }
        g.fillRect(x + px, y + py, 1, 1);
      }
    }
  }
  function keycap(g, x, y, w, h) {
    g.fillStyle = '#2b2d42'; g.fillRect(x, y, w, h);
    g.fillStyle = '#aeb6cf'; g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1, w - 2, h - 4);
    g.fillStyle = '#e4e8f5'; g.fillRect(x + 2, y + h - 4, w - 4, 1);
    g.clearRect(x, y, 1, 1); g.clearRect(x + w - 1, y, 1, 1); g.clearRect(x, y + h - 1, 1, 1); g.clearRect(x + w - 1, y + h - 1, 1, 1);
  }
  // 표지판용 미니 캐릭터 (점프)
  const MINI = [
    '....KKKKKK....',
    '...KcccccccK..',
    '..KccccccccKK.',
    '..KKKKKKKKKKKK',
    '..KhBBhBBBBhK.',
    '..KhhMMMMMhK..',
    '...KKMMMMKK...',
    '..KnKnnnnKnK..',
    '.KnnKnnnnKnnK.',
    '.KnK.nnnn.KnK.',
    '..K..nnnn..K..',
    '.....wwww.....',
    '....KppppK....',
    '...KppKKppK...',
    '..KppK..KppK..',
    '.KOOOK..KOOOK.',
  ];
  const MINI_PAL = { K: '#0a0912', c: '#2b2b35', h: '#5a3a24', B: '#0b0b12', M: '#222d29', n: '#2f4cb0', w: '#f7f7f7', p: '#2a2a33', O: '#f1f1f1' };
  function miniChar(g, x, y) {
    for (let r = 0; r < MINI.length; r++)
      for (let q = 0; q < MINI[r].length; q++) {
        const ch = MINI[r][q];
        if (ch === '.') continue;
        g.fillStyle = MINI_PAL[ch];
        g.fillRect(x + q, y + r, 1, 1);
      }
  }

  SPR.signSize = { w: 100, h: 86 };
  SPR.sign = function () {
    const W = 100, H = 86;
    const c = cv(W, H), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    // 기둥
    for (const px of [20, 72]) {
      f(px, 60, 8, 26, '#8a5424');
      f(px, 60, 2, 26, '#bb8140');
      f(px + 6, 60, 2, 26, '#5e3714');
      f(px, 85, 8, 1, '#2f1a08');
    }
    // 보드 테두리
    f(0, 0, 100, 62, '#2f1a08');
    f(1, 1, 98, 60, '#bb8140');
    f(2, 2, 96, 58, '#8a5424');
    f(4, 4, 92, 54, '#2f1a08');
    // 안쪽 패널
    f(5, 5, 90, 52, '#f6ead0');
    f(5, 5, 90, 1, '#fffaf0');
    f(5, 56, 90, 1, '#e3d3ac');
    const rnd = PX.rng(5);
    for (let i = 0; i < 26; i++) f(6 + Math.floor(rnd() * 88), 6 + Math.floor(rnd() * 50), 1, 1, '#ead9b4');
    // 모서리 못
    for (const [nx, ny] of [[2, 2], [96, 2], [2, 58], [96, 58]]) { f(nx, ny, 2, 2, '#e0c490'); }
    g.clearRect(0, 0, 1, 1); g.clearRect(99, 0, 1, 1); g.clearRect(0, 61, 1, 1); g.clearRect(99, 61, 1, 1);
    // 방향키
    const k = 13, gap = 2, x0 = 8, yTop = 13, yBot = yTop + k + gap;
    keycap(g, x0 + k + gap, yTop, k, k);
    keycap(g, x0, yBot, k, k);
    keycap(g, x0 + k + gap, yBot, k, k);
    keycap(g, x0 + (k + gap) * 2, yBot, k, k);
    arrowGlyph(g, 'up', x0 + k + gap + 3, yTop + 2, '#2b2d42');
    arrowGlyph(g, 'left', x0 + 2, yBot + 3, '#2b2d42');
    arrowGlyph(g, 'down', x0 + k + gap + 3, yBot + 2, '#2b2d42');
    arrowGlyph(g, 'right', x0 + (k + gap) * 2 + 2, yBot + 3, '#2b2d42');
    // 구분 점선
    for (let y = 9; y < 54; y += 5) f(49, y, 2, 3, '#8a5424');
    // 점프 캐릭터
    miniChar(g, 62, 8);
    // 점프 이펙트
    f(66, 28, 1, 4, '#d33f6c');
    f(72, 28, 1, 4, '#d33f6c');
    f(63, 33, 11, 1, '#d33f6c');
    // 스페이스바
    keycap(g, 54, 38, 38, 14);
    microText(g, 'SPACE', 54 + 10, 38 + 4, '#2b2d42');
    return c;
  };

  /* =======================================================
     HUD 소품
     ======================================================= */
  SPR.logoPill = function () {
    // 키위얌 스티커풍 라벨 (빨강/노랑/초록 테두리)
    const W = 84, H = 28;
    const c = cv(W, H), g = g2(c);
    const rr = (x, y, w, h, col, r) => {
      g.fillStyle = col;
      g.fillRect(x + r, y, w - r * 2, h);
      g.fillRect(x, y + r, w, h - r * 2);
      g.fillRect(x + 1, y + 1, w - 2, h - 2);
    };
    rr(0, 0, W, H, '#ffffff', 3);
    rr(1, 1, W - 2, H - 2, '#7cc52b', 3);
    rr(3, 3, W - 6, H - 6, '#ffb71a', 3);
    rr(5, 5, W - 10, H - 10, '#e8310f', 3);
    g.fillStyle = '#ff6a3c';
    g.fillRect(8, 6, W - 16, 2);
    g.clearRect(0, 0, 1, 1); g.clearRect(W - 1, 0, 1, 1); g.clearRect(0, H - 1, 1, 1); g.clearRect(W - 1, H - 1, 1, 1);
    return c;
  };
  SPR.speaker = function (on) {
    const c = cv(14, 12), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    f(1, 4, 3, 4, '#ffffff');
    f(4, 3, 1, 6, '#ffffff');
    f(5, 2, 1, 8, '#ffffff');
    f(6, 1, 1, 10, '#ffffff');
    if (on) {
      f(9, 4, 1, 4, '#ffffff');
      f(11, 2, 1, 8, '#ffffff');
    } else {
      f(9, 3, 1, 1, '#ff6b8a'); f(10, 4, 1, 1, '#ff6b8a'); f(11, 5, 1, 2, '#ff6b8a'); f(10, 7, 1, 1, '#ff6b8a'); f(9, 8, 1, 1, '#ff6b8a');
      f(11, 3, 1, 1, '#ff6b8a'); f(11, 8, 1, 1, '#ff6b8a');
    }
    return PX.outline(padCanvas(c), '#1b0a30');
  };
  function padCanvas(c) {
    const n = cv(c.width + 2, c.height + 2);
    g2(n).drawImage(c, 1, 1);
    return n;
  }
  SPR.downArrow = function () {
    const c = cv(11, 8), g = g2(c);
    g.fillStyle = '#ffe44d';
    const rows = [9, 7, 5, 3, 1];
    rows.forEach((w, i) => g.fillRect(1 + (9 - w) / 2, 1 + i, w, 1));
    return PX.outline(c, '#4a0a2c');
  };

  /* =======================================================
     플레이어 (4번째 이미지 참고 / 메이플풍 도트 캐릭터)
     ======================================================= */
  const PC = {
    hair: '#3a2417', hairHi: '#6a4630', hairLo: '#22130b',
    skin: '#f2c7a0', skinLo: '#d39f78',
    cap: '#2b2b35', capHi: '#4a4a5a', capLo: '#16161d',
    white: '#f7f7f7', grey: '#c4c8d8', greyLo: '#9298b0',
    glass: '#0b0b12', glassHi: '#8fa4d8',
    mask: '#222d29', maskHi: '#3a4b44', maskLo: '#131b18',
    navy: '#22337a', navyHi: '#3c55b8', navyLo: '#161f50',
    pants: '#2a2a33', pantsHi: '#454552', pantsLo: '#1a1a21',
    shoe: '#1b1b22', shoeHi: '#3d3d4b', sole: '#f1f1f1', soleLo: '#b4b8c8',
    out: '#0a0912',
  };
  const CW = 36, CH = 50, OX = 2, OY = 2;

  function toolkit(g) {
    return {
      R: (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x + OX, y + OY, w, h); },
      E: (cx, cy, rx, ry, col, clip) => PX.ellipse(g, cx + OX, cy + OY, rx, ry, col, clip ? (x, y) => clip(x - OX, y - OY) : null),
    };
  }

  // 옆모습 (오른쪽 바라봄)
  function buildSide(pose) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E } = toolkit(g);
    const hd = pose.headDy || 0, sq = !!pose.squat;
    const bk = pose.back || { dx: 0, dy: 0 }, fr = pose.front || { dx: 0, dy: 0 };
    const pantsTop = 33;

    // ---- 다리 (와이드 팬츠 + 두툼한 신발)
    const leg = (px, pw, dx, dy, pc, ph, sx, sw) => {
      if (!sq) {
        const h = Math.max(2, 9 + Math.min(0, dy));
        R(px + dx, pantsTop, pw, h, pc);
        R(px + dx, pantsTop, 1, h, ph);
        R(px + dx - 1, pantsTop + h - 3, pw + 2, 3, pc);
        R(px + dx - 1, pantsTop + h - 3, 1, 3, ph);
      }
      const sy = 41 + dy;
      R(sx + dx, sy, sw, 3, PC.shoe);
      R(sx + dx + 1, sy, 4, 1, PC.shoeHi);
      R(sx + dx, sy + 3, sw, 1, PC.sole);
      R(sx + dx + sw - 3, sy + 3, 3, 1, PC.soleLo);
    };
    leg(8, 9, bk.dx, bk.dy, PC.pantsLo, PC.pants, 6, 12);
    leg(14, 12, fr.dx, fr.dy, PC.pants, PC.pantsHi, 14, 15);
    if (sq) {
      R(6, 34, 22, 8, PC.pants);
      R(6, 34, 22, 1, PC.pantsHi);
      R(25, 35, 3, 7, PC.pantsLo);
      R(7, 38, 20, 1, PC.pantsLo);
    } else {
      R(18, 35, 1, 3, PC.pantsHi);
      R(19, 38, 1, 2, PC.pantsHi);
      R(11, 36, 1, 2, PC.pantsLo);
    }

    // ---- 후드티 (네이비 + 소매 줄무늬 2줄 + 흰 밑단)
    const ty = 21 + hd, mainH = sq ? 4 : 9, hemH = sq ? 2 : 3;
    E(16, ty + 3, 10.5, 4, PC.navy);
    R(6, ty + 3, 20, mainH - 2, PC.navy);
    R(23, ty + 3, 3, mainH - 2, PC.navyLo);
    R(7, ty + 3, 1, mainH - 2, PC.navyHi);
    R(17, ty + 3, 1, mainH - 2, PC.navyHi);
    if (!sq) {
      R(14, ty + 3, 1, 5, PC.grey); R(14, ty + 7, 1, 2, PC.white);
      R(20, ty + 3, 1, 5, PC.grey); R(20, ty + 7, 1, 2, PC.white);
      R(11, ty + mainH - 4, 11, 4, PC.navyLo);
      R(11, ty + mainH - 4, 11, 1, PC.navy);
    }
    R(4, ty + 3, 6, mainH + (sq ? 1 : 3), PC.navy);
    R(9, ty + 4, 1, mainH + (sq ? 0 : 2), PC.navyLo);
    R(5, ty + 4, 1, mainH + (sq ? 0 : 2), PC.white);
    R(7, ty + 4, 1, mainH + (sq ? 0 : 2), PC.white);
    R(5, ty + mainH + 1, 22, hemH, PC.white);
    R(5, ty + mainH + hemH, 22, 1, PC.grey);

    // ---- 머리
    const Eh = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const Rh = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    Eh(13, 14, 11.5, 9.5, PC.hair);
    const curls = [[3, 9, 3.2], [2, 14, 3.4], [3, 19, 3.2], [7, 22, 3.2], [13, 23, 2.8], [19, 22, 2.4], [5, 5, 3]];
    for (const [x, y, r] of curls) Eh(x, y, r, r, PC.hair);
    for (const [x, y, r] of curls) Rh(Math.round(x - 1.5), Math.round(y - r + 1), 2, 1, PC.hairHi);
    Rh(9, 20, 1, 2, PC.hairLo);
    Rh(4, 16, 1, 2, PC.hairLo);
    Rh(6, 11, 1, 1, PC.hairHi);
    Eh(17, 14, 7.5, 7.5, PC.skin);
    Eh(11, 16, 2.6, 5, PC.hair);
    Rh(9, 14, 1, 1, PC.hairHi);
    // 마스크
    Eh(18.5, 19, 7.5, 4.2, PC.mask, (x, y) => y >= 16);
    Rh(13, 16, 13, 1, PC.maskHi);
    Rh(13, 19, 13, 1, PC.maskLo);
    Rh(13, 21, 13, 1, PC.maskLo);
    Rh(9, 18, 4, 1, PC.maskLo);
    Rh(6, 16, 3, 1, PC.maskLo);
    Rh(18, 13, 1, 3, PC.mask);
    // 선글라스
    Rh(9, 10, 19, 1, PC.glass);
    Rh(10, 11, 8, 5, PC.glass);
    Rh(19, 11, 8, 5, PC.glass);
    Rh(18, 11, 1, 2, PC.glass);
    for (const cx of [10, 17, 19, 26]) g.clearRect(OX + cx, OY + 15 + hd, 1, 1);
    Rh(11, 12, 2, 1, PC.glassHi); Rh(11, 13, 1, 1, PC.glassHi);
    Rh(20, 12, 2, 1, PC.glassHi); Rh(20, 13, 1, 1, PC.glassHi);
    Rh(5, 11, 5, 1, PC.glass);
    // 모자 (플랫 브림 캡)
    Eh(14, 8, 10.5, 8, PC.cap, (x, y) => y <= 9);
    Eh(11, 4, 5, 2, PC.capHi, (x, y) => y <= 9);
    Rh(13, 2, 1, 7, PC.capLo);
    Rh(14, 0, 2, 1, PC.capHi);
    Rh(3, 9, 12, 1, PC.capLo);
    Rh(12, 9, 17, 1, PC.capHi);
    Rh(13, 10, 15, 1, PC.cap);
    Rh(16, 11, 10, 1, PC.capLo);
    Rh(28, 10, 1, 1, PC.capLo);
    // 모자 라벨 (글자 느낌의 흰색 점선 - 로고 자체는 사용하지 않음)
    Rh(18, 3, 3, 1, PC.white); Rh(22, 3, 3, 1, PC.white);
    Rh(18, 5, 2, 1, PC.white); Rh(21, 5, 4, 1, PC.white);
    return PX.outline(c, PC.out);
  }

  // 정면 (사다리 오르기)
  function buildFront(pose) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E } = toolkit(g);
    const up = pose.armUp || 'L';
    const legUp = pose.legUp || 'L';
    const pantsTop = 33;
    const legF = (x, off) => {
      const h = Math.max(2, 9 + off);
      R(x, pantsTop, 10, h, PC.pants);
      R(x, pantsTop, 1, h, PC.pantsHi);
      R(x - 1, pantsTop + h - 3, 12, 3, PC.pants);
      R(x - 1, 41 + off, 12, 3, PC.shoe);
      R(x, 41 + off, 4, 1, PC.shoeHi);
      R(x - 1, 44 + off, 12, 1, PC.sole);
    };
    legF(6, legUp === 'L' ? -2 : 0);
    legF(16, legUp === 'R' ? -2 : 0);
    const ty = 21;
    E(16, ty + 3, 10.5, 4, PC.navy);
    R(6, ty + 3, 20, 7, PC.navy);
    R(23, ty + 3, 3, 7, PC.navyLo);
    R(7, ty + 3, 1, 7, PC.navyHi);
    R(16, ty + 3, 1, 7, PC.navyHi);
    R(13, ty + 3, 1, 5, PC.grey); R(19, ty + 3, 1, 5, PC.grey);
    R(10, ty + 6, 12, 4, PC.navyLo);
    R(5, ty + 10, 22, 3, PC.white);
    R(5, ty + 13, 22, 1, PC.grey);
    // 머리
    E(16, 14, 12, 9.5, PC.hair);
    const curls = [[4, 9, 3.2], [28, 9, 3.2], [3, 15, 3.4], [29, 15, 3.4], [4, 20, 3], [28, 20, 3], [8, 22, 3.2], [24, 22, 3.2], [16, 23, 3], [7, 5, 3], [25, 5, 3]];
    for (const [x, y, r] of curls) E(x, y, r, r, PC.hair);
    for (const [x, y, r] of curls) R(Math.round(x - 1.5), Math.round(y - r + 1), 2, 1, PC.hairHi);
    E(16, 14, 8, 8, PC.skin);
    E(8.5, 16, 2.4, 5, PC.hair);
    E(23.5, 16, 2.4, 5, PC.hair);
    E(16, 19, 7.5, 4.2, PC.mask, (x, y) => y >= 16);
    R(9, 16, 14, 1, PC.maskHi);
    R(9, 19, 14, 1, PC.maskLo);
    R(9, 21, 14, 1, PC.maskLo);
    R(7, 10, 18, 1, PC.glass);
    R(8, 11, 7, 5, PC.glass);
    R(17, 11, 7, 5, PC.glass);
    R(15, 11, 2, 2, PC.glass);
    R(15, 13, 2, 3, PC.mask);
    for (const cx of [8, 14, 17, 23]) g.clearRect(OX + cx, OY + 15, 1, 1);
    R(9, 12, 2, 1, PC.glassHi); R(18, 12, 2, 1, PC.glassHi);
    E(16, 8, 11, 8, PC.cap, (x, y) => y <= 9);
    E(12, 4, 5, 2, PC.capHi, (x, y) => y <= 9);
    R(4, 9, 24, 1, PC.capLo);
    R(7, 9, 18, 1, PC.capHi);
    R(8, 10, 16, 1, PC.cap);
    R(10, 11, 12, 1, PC.capLo);
    R(13, 3, 3, 1, PC.white); R(17, 3, 3, 1, PC.white);
    R(13, 5, 2, 1, PC.white); R(16, 5, 4, 1, PC.white);
    // 팔 (머리 앞으로 - 한쪽은 사다리를 잡고 위로, 한쪽은 아래로)
    const armDown = (x) => {
      R(x, ty + 3, 5, 11, PC.navy);
      R(x + 1, ty + 4, 1, 10, PC.white);
      R(x + 3, ty + 4, 1, 10, PC.white);
    };
    const armUpDraw = (side) => {
      const sx = side === 'L' ? 6 : 26, hx = side === 'L' ? 3 : 29;
      PX.line(g, sx + OX, ty + 6 + OY, hx + OX, 14 + OY, PC.navy, 4);
      PX.line(g, sx + OX + 1, ty + 6 + OY, hx + OX + 1, 14 + OY, PC.white, 1);
      PX.ellipse(g, hx + OX + 2, 12 + OY, 2.6, 2.6, PC.skin);
    };
    if (up === 'L') { armUpDraw('L'); armDown(26); } else { armUpDraw('R'); armDown(1); }
    return PX.outline(c, PC.out);
  }

  SPR.player = {};
  SPR.playerAnchor = { x: 18, y: 48 };

  SPR.build = function () {
    SPR.kiwiBase = kiwiBase();
    SPR.kiwiIcon = SPR.kiwiBase;
    SPR.kiwi = [18, 12, 6, 12].map((w) => PX.hscale(SPR.kiwiBase, w));
    SPR.sparkle = [0, 1, 2, 3].map(sparkle);
    SPR.signImg = SPR.sign();
    SPR.logo = SPR.logoPill();
    SPR.spOn = SPR.speaker(true);
    SPR.spOff = SPR.speaker(false);
    SPR.arrow = SPR.downArrow();

    const both = (cvs) => ({ r: cvs, l: PX.flip(cvs) });
    const P = SPR.player;
    P.idle = [buildSide({ headDy: 0 }), buildSide({ headDy: 1 })].map(both);
    const N = { dx: 0, dy: 0 };
    P.walk = [
      { headDy: 0, back: N, front: N },
      { headDy: 1, back: { dx: -3, dy: 0 }, front: { dx: 3, dy: -1 } },
      { headDy: 0, back: N, front: N },
      { headDy: 1, back: { dx: 3, dy: -1 }, front: { dx: -3, dy: 0 } },
    ].map(buildSide).map(both);
    P.jump = [buildSide({ headDy: 0, back: { dx: -3, dy: 0 }, front: { dx: 3, dy: -3 } })].map(both);
    P.crouch = [buildSide({ headDy: 7, squat: true })].map(both);
    const f0 = buildFront({ armUp: 'L', legUp: 'L' });
    P.climb = [{ r: f0, l: f0 }, { r: PX.flip(f0), l: PX.flip(f0) }];
  };
})();
