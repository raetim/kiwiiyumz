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
    const E = 6; // 세로 두께 추가 (칸 가로:세로 = 4:3)
    const w = wt * 16, h = 16 + E;
    const c = cv(w, h), g = g2(c);
    const OUT = PX.lo(col, 0.72), H2 = PX.hi(col, 0.72), H1 = PX.hi(col, 0.38), B = col, M = PX.lo(col, 0.16), L = PX.lo(col, 0.38);
    const WEB = PX.lo(col, 0.26), BR = PX.hi(col, 0.28), BRS = PX.lo(col, 0.5);
    const f = (x, y, ww, hh, cc) => { g.fillStyle = cc; g.fillRect(x, y, ww, hh); };
    f(0, 0, w, 1, OUT);
    f(0, 1, w, 1, H2);
    f(0, 2, w, 1, H1);
    f(0, 3, w, 1, B);
    f(0, 4, w, 1, M);
    f(0, 5, w, 6 + E, WEB);
    f(0, 11 + E, w, 1, H1);
    f(0, 12 + E, w, 1, B);
    f(0, 13 + E, w, 1, M);
    f(0, 14 + E, w, 1, L);
    f(0, 15 + E, w, 1, OUT);
    for (let t = 0; t < wt; t++) {
      const x0 = t * 16;
      // 기둥
      f(x0, 5, 2, 6 + E, B);
      f(x0, 5, 1, 6 + E, H1);
      // X 브레이스
      for (let i = 0; i < 12; i++) {
        const x = x0 + 2 + i;
        const y1 = 5 + Math.floor((i * (5 + E)) / 11);
        const y2 = 10 + E - Math.floor((i * (5 + E)) / 11);
        f(x, y1, 1, 1, BR);
        f(x, y2, 1, 1, BR);
      }
      // 리벳
      f(x0 + 5, 2, 2, 2, L);
      f(x0 + 5, 2, 1, 1, H2);
      f(x0 + 12, 2, 2, 2, L);
      f(x0 + 12, 2, 1, 1, H2);
      f(x0 + 5, 12 + E, 2, 2, L);
      f(x0 + 5, 12 + E, 1, 1, H1);
      f(x0 + 12, 12 + E, 2, 2, L);
      f(x0 + 12, 12 + E, 1, 1, H1);
    }
    // 양끝 마감
    f(0, 0, 1, h, OUT);
    f(w - 1, 0, 1, h, OUT);
    g.clearRect(0, 0, 1, 1);
    g.clearRect(w - 1, 0, 1, 1);
    g.clearRect(0, h - 1, 1, 1);
    g.clearRect(w - 1, h - 1, 1, 1);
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
  SPR.LADDER_W = 30;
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
  SPR.PIPE_H = 44;
  const pipeCache = {};
  SPR.pipe = function (col) {
    col = col || PINK;
    if (pipeCache[col]) return pipeCache[col];
    const W = 48, H = 44;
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
    f(4, 16, 40, 28, col);
    f(4, 16, 40, 3, lo2);
    f(7, 19, 5, 25, hi);
    f(8, 19, 2, 25, hi2);
    f(33, 19, 8, 25, lo);
    f(37, 19, 4, 25, lo2);
    // 아랫단 그림자
    f(4, 42, 40, 2, lo);
    pipeCache[col] = PX.outline(c, PX.lo(col, 0.78));
    return pipeCache[col];
  };

  /* =======================================================
     키위 (코인 대체)
     ======================================================= */
  // 껍질 두께가 어느 쪽에서나 같도록 거리 기준으로 한 픽셀씩 칠함
  function kiwiFrame(sx) {
    const S = 18, c = cv(S, S), g = g2(c), cx = S / 2, cy = S / 2;
    const rings = [[1.9, '#fff6c4'], [3.0, '#e6ecb0'], [4.3, '#b9e04a'], [5.6, '#9fd02f'], [6.2, '#7fb320'], [7.0, '#a8691f'], [7.8, '#6b3f10']];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = (x + 0.5 - cx) / sx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
      const r = rings.find((q) => d < q[0]);
      if (!r) continue;
      g.fillStyle = r[1]; g.fillRect(x, y, 1, 1);
    }
    if (sx > 0.5) {
      g.fillStyle = '#1f150a';
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4 + Math.PI / 8;
        g.fillRect(Math.round(cx + Math.cos(ang) * 3.7 * sx - 0.5), Math.round(cy + Math.sin(ang) * 3.7 - 0.5), 1, 1);
      }
      g.fillStyle = '#f2ffc8';
      g.fillRect(Math.round(cx - 3.5 * sx), 5, 2, 1);
    }
    return PX.outline(c, '#2f1c06');
  }
  function kiwiBase() { return kiwiFrame(1); }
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
    M: ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'],
    O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
    V: ['X.X', 'X.X', 'X.X', 'X.X', '.X.'],
    J: ['..X', '..X', '..X', 'X.X', 'XXX'],
    U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'],
  };
  function microW(str) { return str.length * 4 - 1; }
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


  /* PLAYER PROFILE 창 (청록 테두리 / 레트로 게임 대화창) - 글자는 따로 그림 */
  SPR.panel = function (W, H) {
    const c = cv(W, H), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const T1 = '#24dfd9', T0 = '#8ff7f3', T2 = '#118c91', T3 = '#0b4f56';
    f(0, 0, W, H, '#020509');
    f(1, 1, W - 2, H - 2, T3);
    f(2, 2, W - 4, H - 4, T1);
    f(3, 3, W - 6, 1, T0);
    f(4, 4, W - 8, H - 8, T2);
    f(5, 5, W - 10, H - 10, '#04101a');
    // 제목 아래 가는 선 (제목 줄 색 칠하기 제거)
    f(12, 24, W - 24, 1, T2);
    // 이름 아래 구분선 (점선)
    for (let x = 12; x < W - 12; x += 4) f(x, 50, 2, 1, T2);
    // 사진 틀
    f(12, 76, 64, 80, T3);
    f(13, 77, 62, 78, T1);
    f(15, 79, 58, 74, '#071a26');
    // 모서리 장식
    for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) g.clearRect(x, y, 1, 1);
    return c;
  };


  /* =======================================================
     PORTFOLIO : 픽셀 모니터 / 실내 배경
     state: 0 = 평소, 1/2 = 선택됨(막대가 움직임)
     ======================================================= */
  const monCache = {};
  SPR.monitor = function (state) {
    if (monCache[state]) return monCache[state];
    const c = cv(64, 58), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const sel = state > 0;
    const edge = sel ? '#f42b83' : '#2b2d42';
    // 받침
    f(24, 46, 16, 6, '#8d8672'); f(24, 46, 3, 6, '#b3ab93'); f(37, 46, 3, 6, '#6c6652');
    f(12, 52, 40, 5, '#d9d2bd'); f(12, 52, 40, 1, '#f3eedd'); f(12, 56, 40, 1, '#2b2d42');
    f(11, 53, 1, 3, '#2b2d42'); f(52, 53, 1, 3, '#2b2d42');
    // 본체 테두리 (선택되면 색이 바뀜)
    f(0, 2, 64, 44, edge); f(2, 0, 60, 48, edge);
    if (sel) { f(2, 2, 60, 1, '#ffd1e6'); }
    f(3, 3, 58, 42, '#d9d2bd');
    f(3, 3, 58, 1, '#f3eedd'); f(3, 3, 1, 42, '#f3eedd');
    f(3, 44, 58, 1, '#aaa28a'); f(60, 3, 1, 42, '#aaa28a');
    // 화면
    f(7, 7, 50, 30, '#2b2d42');
    f(8, 8, 48, 28, sel ? '#0e2a3a' : '#0a1628');
    for (let y = 9; y < 36; y += 2) f(8, y, 48, 1, sel ? '#12384c' : '#0d1c34');
    // 막대(이퀄라이저)
    const H = state === 2 ? [18, 8, 22, 12, 20, 9, 16] : state === 1 ? [10, 20, 9, 22, 13, 19, 11] : [8, 14, 6, 16, 10, 15, 7];
    H.forEach((h, i) => {
      const x = 12 + i * 6;
      f(x, 34 - h, 4, h, sel ? '#24dfd9' : '#1b7c80');
      f(x, 34 - h, 4, 2, sel ? '#fff27a' : '#2aa3a8');
    });
    f(9, 9, 6, 1, sel ? '#8ff7f3' : '#3a6a86'); // 반사
    // 턱
    f(8, 40, 22, 2, '#aaa28a'); f(8, 40, 22, 1, '#8d8672');
    f(48, 40, 3, 3, sel ? '#f42b83' : '#2b2d42'); f(53, 40, 3, 3, '#2b2d42');
    g.clearRect(0, 2, 1, 1); g.clearRect(63, 2, 1, 1);
    return (monCache[state] = c);
  };

  SPR.room = function (g, W, H, floorY) {
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    f(0, 0, W, H, '#f6ebb8');
    for (let x = 0; x < W; x += 32) f(x, 0, 16, H, '#f2e4a6');
    // 천장
    f(0, 0, W, 14, '#d9bf70'); f(0, 14, W, 2, '#b99c52'); f(0, 12, W, 2, '#ecd790');
    // 벽 아랫부분 (판넬)
    const wy = floorY - 70;
    f(0, wy, W, floorY - wy, '#e9d48c'); f(0, wy, W, 3, '#c9ae5c'); f(0, wy + 3, W, 1, '#fff2c4');
    for (let x = 10; x < W; x += 48) { f(x, wy + 12, 36, 46, '#dfc77a'); f(x, wy + 12, 36, 1, '#c9ae5c'); f(x, wy + 12, 1, 46, '#c9ae5c'); f(x + 35, wy + 12, 1, 46, '#f6e6a8'); f(x, wy + 57, 36, 1, '#f6e6a8'); }
    // 창문
    for (const wx of [Math.round(W * 0.2), Math.round(W * 0.5), Math.round(W * 0.8)]) {
      const x = wx - 26, y = 36;
      f(x - 3, y - 3, 58, 78, '#a8843c'); f(x, y, 52, 72, '#8fd0f2'); f(x, y, 52, 20, '#b8e4fa');
      f(x + 24, y, 4, 72, '#a8843c'); f(x, y + 34, 52, 4, '#a8843c');
      f(x + 6, y + 6, 8, 3, '#ffffff'); f(x + 34, y + 44, 10, 3, '#ffffff');
      f(x - 6, y + 74, 64, 5, '#c9ae5c'); f(x - 6, y + 74, 64, 1, '#f6e6a8');
    }
    // 걸린 전등 (모니터 위치마다)
    for (let x = 200; x < W - 60; x += 130) {
      f(x - 1, 16, 2, 22, '#6b4b13');
      f(x - 14, 38, 28, 6, '#d94a3d'); f(x - 10, 34, 20, 4, '#d94a3d'); f(x - 14, 38, 28, 1, '#ff8a7a');
      f(x - 12, 44, 24, 3, '#fff6c4');
    }
    // 바닥 아래
    f(0, floorY + 22, W, H - floorY - 22, '#8a6a2a');
    for (let x = 0; x < W; x += 24) f(x, floorY + 22, 1, H - floorY - 22, '#6b4f1a');
    f(0, floorY + 22, W, 2, '#6b4f1a');
  };

  /* =======================================================
     미니맵 (작업 확인용) : 맵 전체를 작게 그린 정적 그림
     ======================================================= */
  const GLY = {
    A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], P: ['XX.', 'X.X', 'XX.', 'X..', 'X..'],
    C: ['XXX', 'X..', 'X..', 'X..', 'XXX'], '?': ['XX.', '..X', '.X.', '...', '.X.'],
    M: ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'], T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
    B: ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'], U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'],
    R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'], F: ['XXX', 'X..', 'XX.', 'X..', 'X..'], L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
    I: ['XXX', '.X.', '.X.', '.X.', 'XXX'], N: ['XXX', 'X.X', 'X.X', 'X.X', 'X.X'],
  };
  SPR.minimap = function (m, maxW, maxH) {
    const sc = Math.min(maxW / m.W, maxH / m.H);
    const w = Math.max(8, Math.round(m.W * sc)), h = Math.max(8, Math.round(m.H * sc));
    const c = cv(w + 4, h + 4), g = g2(c);
    const f = (x, y, ww, hh, cc) => { g.fillStyle = cc; g.fillRect(x, y, ww, hh); };
    // 배경 : 맵 테마에 맞춰 축소해서 그림
    const th = m.theme || 'black', iw = w, ih = h, rnd = PX.rng(7);
    const bf = (y0, y1, col) => f(2, 2 + Math.round(y0 * ih), iw, Math.max(1, Math.round((y1 - y0) * ih)), col);
    if (th === 'sky') {
      ['#2f64d0', '#3b78e0', '#4a88ea', '#5f9cf2', '#78b0f8', '#93c4fc'].forEach((col, i) => bf(i * 0.1, (i + 1) * 0.1 + 0.01, col));
      for (let n = 0; n < 6; n++) f(2 + Math.floor(rnd() * (iw - 12)), 2 + Math.floor(rnd() * ih * 0.5), 8 + Math.floor(rnd() * 6), 2, '#ffffff');
      bf(0.6, 0.78, '#2450b0'); bf(0.6, 0.62, '#9fc8ff');
      for (let x = 0; x < iw; x++) {
        const hh = Math.round(ih * (0.1 + 0.05 * Math.sin(x / 9) + 0.03 * Math.sin(x / 4.3)));
        f(2 + x, 2 + Math.round(ih * 0.78) - hh, 1, hh + 1, '#3d9970');
      }
      bf(0.78, 1, '#d9822b');
      for (let y = 0; y < Math.ceil(ih * 0.22); y += 2) for (let x = (y / 2) % 2 ? 0 : 2; x < iw; x += 4) f(2 + x, 2 + Math.round(ih * 0.78) + y, 2, 2, '#c26f1f');
      bf(0.78, 0.8, '#5cc03a');
    } else if (th === 'cave') {
      f(0, 0, w + 4, h + 4, '#2d1040');
      for (let y = 2; y < h + 2; y += 3) f(2, y, iw, 1, '#3a1650');
    } else if (th === 'room') {
      f(0, 0, w + 4, h + 4, '#f6ebb8');
      bf(0.88, 1, '#8a6429'); bf(0.55, 0.57, '#e2d08a');
    } else if (th === 'space') {
      f(0, 0, w + 4, h + 4, '#02020a');
      for (let n = 0; n < 22; n++) f(2 + Math.floor(rnd() * iw), 2 + Math.floor(rnd() * ih), 1, 1, rnd() < 0.3 ? '#bfe9ff' : '#ffffff');
    } else f(0, 0, w + 4, h + 4, '#000');
    f(0, 0, w + 4, 1, '#24dfd9'); f(0, h + 3, w + 4, 1, '#24dfd9'); f(0, 0, 1, h + 4, '#24dfd9'); f(w + 3, 0, 1, h + 4, '#24dfd9');
    const X = (x) => 2 + Math.round(x * sc), Y = (y) => 2 + Math.round(y * sc);
    const R = (x, y, ww, hh, cc) => f(X(x), Y(y), Math.max(1, Math.round(ww * sc)), Math.max(1, Math.round(hh * sc)), cc);
    // 실제 맵 모양을 그대로 축소 : 사다리 -> 발판 -> 파이프 순서
    m.ladders.forEach((l) => R(l.x - 15, l.top, 30, l.bottom - l.top, '#24dfd9'));
    (m.platformList || []).forEach((p) => { R(p.x, p.y, p.w, 34, '#f42b83'); R(p.x, p.y, p.w, 12, '#ff9cc8'); });
    (m.items || []).forEach((it) => { if (it.kind) R(it.x - 24, it.y - 49, 48, 49, '#24dfd9'); else R(it.x - 32, it.y - 57, 64, 50, '#d9d3b8'); });
    m.pipes.forEach((p) => {
      R(p.x, p.y - p.h, p.w, p.h, p.color || '#f42b83');
      R(p.x - 3, p.y - p.h, p.w + 6, 10, '#ffffff');
      if (p.id !== 'exit') {
        const word = String(p.label || '').toUpperCase();
        const tw = word.length * 4 - 1;
        let px = X(p.x + p.w / 2) - Math.floor(tw / 2);
        px = Math.max(2, Math.min(w + 2 - tw, px));
        const py = Math.max(1, Y(p.y - p.h) - 8);
        for (let k = 0; k < word.length; k++) {
          const gl = GLY[word[k]];
          if (!gl) continue;
          for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r][q] === 'X') {
            g.fillStyle = '#08041a'; g.fillRect(px + k * 4 + q - 1, py + r, 3, 1); g.fillRect(px + k * 4 + q, py + r - 1, 1, 3);
          }
        }
        g.fillStyle = '#ffffff';
        for (let k = 0; k < word.length; k++) {
          const gl = GLY[word[k]];
          if (!gl) continue;
          for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (gl[r][q] === 'X') g.fillRect(px + k * 4 + q, py + r, 1, 1);
        }
      }
    });
    c.sc = sc;
    return c;
  };


  /* =======================================================
     CONTACT : 레트로 통신 화면 / 연락 아이콘 (브랜드 로고 대신 일반 아이콘)
     ======================================================= */
  SPR.commScreen = function (W, H) {
    const c = cv(W, H), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    f(0, 0, W, H, '#1c1f3a'); f(1, 1, W - 2, H - 2, '#3a3f78'); f(2, 2, W - 4, H - 4, '#14162e');
    f(2, 2, W - 4, 1, '#6a70c4'); f(2, 2, 1, H - 4, '#6a70c4');
    f(8, 8, W - 16, H - 16, '#0a1a12');
    f(8, 8, W - 16, 1, '#1d5a3a'); f(8, 8, 1, H - 16, '#1d5a3a');
    for (let y = 10; y < H - 8; y += 3) f(9, y, W - 18, 1, '#0d2418'); // 주사선
    f(10, 10, 14, 2, '#2b7a52'); f(10, 10, 2, 8, '#2b7a52'); // 화면 반사
    f(W - 12, H - 6, 3, 2, '#f42b83'); f(W - 18, H - 6, 3, 2, '#24dfd9'); // 전원 표시등
    for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) g.clearRect(x, y, 1, 1);
    return c;
  };
  const iconCache = {};
  SPR.contactIcon = function (kind, state) {
    const key = kind + state; if (iconCache[key]) return iconCache[key];
    const c = cv(48, 48), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    const sel = state > 0, edge = sel ? '#f42b83' : '#24dfd9', body = '#0e1530', ink = sel ? '#fff27a' : '#8ff7f3';
    f(0, 2, 48, 44, edge); f(2, 0, 44, 48, edge);
    f(2, 2, 44, 44, '#2b3a78'); f(3, 3, 42, 42, body);
    f(3, 3, 42, 1, '#1d2a5e');
    if (kind === 'camera') {
      f(10, 14, 28, 22, ink); f(12, 16, 24, 18, body);          // 본체
      f(16, 10, 10, 5, ink);                                      // 윗부분
      f(18, 19, 12, 12, ink); f(20, 21, 8, 8, body); f(22, 23, 4, 4, ink); // 렌즈
      f(31, 18, 3, 2, ink);                                       // 플래시
    } else {
      f(8, 14, 32, 22, ink); f(10, 16, 28, 18, body);            // 봉투
      for (let i = 0; i < 14; i++) { f(10 + i * 2, 16 + Math.floor(i * 0.9), 2, 2, ink); f(36 - i * 2, 16 + Math.floor(i * 0.9), 2, 2, ink); }
    }
    g.clearRect(0, 2, 1, 1); g.clearRect(47, 2, 1, 1);
    return (iconCache[key] = c);
  };

  /* 조작 안내 표지판 : 왼쪽 = 방향키(이동) / 오른쪽 = 점프하는 캐릭터 + SPACE */
  SPR.sign = function () {
    const W = 96, BH = 58, H = 80; // 보드 높이 + 기둥
    const c = cv(W, H), g = g2(c);
    const f = (x, y, w, h, cc) => { g.fillStyle = cc; g.fillRect(x, y, w, h); };
    // 기둥
    for (const px of [16, 72]) {
      f(px, BH - 2, 8, H - BH + 2, '#8a5424');
      f(px, BH - 2, 2, H - BH + 2, '#bb8140');
      f(px + 6, BH - 2, 2, H - BH + 2, '#5e3714');
      f(px, H - 1, 8, 1, '#2f1a08');
    }
    // 보드 테두리
    f(0, 0, W, BH, '#2f1a08');
    f(1, 1, W - 2, BH - 2, '#bb8140');
    f(2, 2, W - 4, BH - 4, '#8a5424');
    f(4, 4, W - 8, BH - 8, '#2f1a08');
    // 안쪽 종이
    f(5, 5, W - 10, BH - 10, '#f6ead0');
    f(5, 5, W - 10, 1, '#fffaf0');
    f(5, BH - 6, W - 10, 1, '#e3d3ac');
    const rnd = PX.rng(5);
    for (let i = 0; i < 24; i++) f(6 + Math.floor(rnd() * (W - 12)), 6 + Math.floor(rnd() * (BH - 12)), 1, 1, '#ead9b4');
    for (const [nx, ny] of [[2, 2], [W - 4, 2], [2, BH - 4], [W - 4, BH - 4]]) f(nx, ny, 2, 2, '#e0c490');
    g.clearRect(0, 0, 1, 1); g.clearRect(W - 1, 0, 1, 1); g.clearRect(0, BH - 1, 1, 1); g.clearRect(W - 1, BH - 1, 1, 1);

    // ---- 왼쪽 : 방향키 (가운데 x = 24)
    const k = 11, gap = 2;
    const clusterW = k * 3 + gap * 2;
    const x0 = 24 - Math.floor(clusterW / 2), yTop = Math.floor((BH - (k * 2 + gap)) / 2), yBot = yTop + k + gap;
    keycap(g, x0 + k + gap, yTop, k, k);
    keycap(g, x0, yBot, k, k);
    keycap(g, x0 + k + gap, yBot, k, k);
    keycap(g, x0 + (k + gap) * 2, yBot, k, k);
    arrowGlyph(g, 'up', x0 + k + gap + 2, yTop + 1, '#2b2d42');
    arrowGlyph(g, 'left', x0 + 3, yBot + 1, '#2b2d42');
    arrowGlyph(g, 'down', x0 + k + gap + 2, yBot + 1, '#2b2d42');
    arrowGlyph(g, 'right', x0 + (k + gap) * 2 + 2, yBot + 1, '#2b2d42');

    // ---- 가운데 구분선 (실선)
    f(47, 10, 2, BH - 20, '#c9a96a');
    f(47, 10, 1, BH - 20, '#e3c88e');

    // ---- 오른쪽 : 작은 점프 그림 + SPACE (가운데 x = 72)
    const jp = SPR.miniJump();
    const kh = 11, gapJ = 3, top = Math.round((BH - (jp.height + gapJ + kh)) / 2);
    g.drawImage(jp, 72 - Math.floor(jp.width / 2), top);
    const sw = 33, sx = 72 - 16, sy = top + jp.height + gapJ;
    keycap(g, sx, sy, sw, kh);
    microText(g, 'SPACE', sx + Math.floor((sw - microW('SPACE')) / 2), sy + 2, '#2b2d42');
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

  SPR.player = {};
  SPR.playerAnchor = { x: 18, y: 48 };


  /* 키위새 (적) : 28x19 도트, 오른쪽을 봄 */
  function birdFrame(step, squish) {
    const W = 28, H = 19;
    const c = cv(W, H), g = g2(c);
    const ell = (cx, cy, rx, ry, x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
    const inS = (x, y) => ell(10, 9, 9.5, 7, x, y) || ell(19, 8, 4.2, 3.6, x, y);
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (inS(x, y)) {
        let col = '#8d5b2e';
        if (y >= 13) col = '#6d4423';
        else if ((x * 3 + y * 5) % 7 === 0 && y < 12) col = '#a8723a';
        else if ((x + y * 2) % 9 === 0) col = '#74491f';
        px(x, y, col);
      } else if (inS(x + 1, y) || inS(x - 1, y) || inS(x, y + 1) || inS(x, y - 1)) px(x, y, '#2e1b0c');
    }
    // 부리
    for (let x = 22; x <= 27; x++) px(x, 9, '#f0d38a');
    px(22, 10, '#f0d38a'); px(23, 10, '#d8b560'); px(24, 10, '#d8b560');
    px(27, 9, '#c79a45');
    // 눈
    px(20, 7, '#111'); px(19, 6, '#fff');
    // 다리
    const lx = step ? [7, 13] : [9, 15];
    for (const x of lx) { px(x, 16, '#f4a62b'); px(x, 17, '#f4a62b'); px(x + 1, 18, '#f4a62b'); px(x, 18, '#f4a62b'); px(x - 1, 18, '#f4a62b'); }
    if (!squish) return c;
    const d = cv(W + 6, 8), gd = g2(d);
    gd.drawImage(c, 0, 0, W, 16, 0, 2, W + 6, 6);
    return d;
  }
  SPR.buildBird = function () {
    const mk = (f) => ({ r: f, l: PX.flip(f) });
    SPR.bird = [mk(birdFrame(0)), mk(birdFrame(1))];
    SPR.birdDead = mk(birdFrame(0, true));
  };


  /* ? 블록 : 18x18 / 굵은 ? 를 가운데에 */
  const Q_GLYPH = ['.######.', '########', '###..###', '###..###', '.....###', '...####.', '..###...', '..###...', '........', '..###...', '..###...'];
  function qBlock(state, shade) {
    const c = cv(18, 18), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const hit = state === 'hit';
    const bodies = ['#f4b62a', '#ffd84e', '#e8a010'];
    const O = hit ? '#3a2a22' : '#5a2d0c', B = hit ? '#8a6d58' : bodies[shade || 0], HI = hit ? '#a78b74' : '#fff0a0', LO = hit ? '#6e533f' : '#c47d10';
    f(0, 0, 18, 18, O);
    f(1, 1, 16, 16, B);
    f(1, 1, 16, 1, HI); f(1, 1, 1, 16, HI);
    f(1, 16, 16, 1, LO); f(16, 1, 1, 16, LO);
    for (const [x, y] of [[2, 2], [15, 2], [2, 15], [15, 15]]) f(x, y, 1, 1, O);
    if (!hit) {
      const x0 = 5, y0 = 4;
      Q_GLYPH.forEach((row, j) => { for (let i = 0; i < 8; i++) if (row[i] === '#') for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) f(x0 + i + dx, y0 + j + dy, 1, 1, O); });
      Q_GLYPH.forEach((row, j) => { for (let i = 0; i < 8; i++) if (row[i] === '#') f(x0 + i, y0 + j, 1, 1, j < 3 ? '#ffffff' : '#fff6c8'); });
    }
    return c;
  }
  SPR.buildBlock = function () { SPR.qblockF = [0, 1, 2].map((n) => qBlock('idle', n)); SPR.qblock = SPR.qblockF[0]; SPR.qblockHit = qBlock('hit'); };


  /* 키위 파르페 / 키위 주스 아이템 */
  function kiwiSlice(g, cx, cy, r) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = x * x + y * y;
      if (d > r * r + 1) continue;
      g.fillStyle = d > (r - 1) * (r - 1) ? '#5fa22a' : d <= 2 ? '#f4f9d8' : '#9ad44a';
      g.fillRect(cx + x, cy + y, 1, 1);
    }
    g.fillStyle = '#1b2a10';
    for (const [x, y] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) if (r >= 3) g.fillRect(cx + x, cy + y, 1, 1);
  }
  function parfaitImg() {
    const c = cv(20, 28), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // 컵
    for (let y = 9; y <= 20; y++) {
      const ins = Math.floor((y - 9) / 4);
      const x1 = 2 + ins, x2 = 17 - ins;
      const col = y <= 11 ? '#fff4d6' : y <= 14 ? '#8fd14f' : y <= 17 ? '#fff4d6' : '#6fb83a';
      f(x1, y, x2 - x1 + 1, 1, col);
      f(x1, y, 1, 1, '#e8f7ff'); f(x2, y, 1, 1, '#e8f7ff');
    }
    f(2, 9, 16, 1, '#e8f7ff');
    f(9, 21, 2, 4, '#cfeaf5'); f(5, 25, 10, 2, '#cfeaf5');
    // 생크림 + 키위 슬라이스
    f(4, 6, 12, 3, '#fffaf0'); f(6, 4, 8, 3, '#fffaf0'); f(8, 3, 4, 2, '#ffffff');
    kiwiSlice(g, 10, 3, 3);
    f(3, 10, 1, 1, '#ffffff');
    return PX.outline(c, '#2e4a3a');
  }
  function juiceImg() {
    const c = cv(20, 28), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // 빨대
    f(11, 1, 2, 9, '#f42b83'); f(8, 1, 4, 2, '#f42b83'); f(11, 3, 2, 1, '#fff');
    // 컵
    for (let y = 8; y <= 25; y++) {
      const ins = Math.floor((y - 8) / 6);
      const x1 = 3 + ins, x2 = 16 - ins;
      f(x1, y, x2 - x1 + 1, 1, y <= 9 ? '#e8f7ff' : y <= 11 ? '#b8e86a' : '#8fd14f');
      f(x1, y, 1, 1, '#e8f7ff'); f(x2, y, 1, 1, '#e8f7ff');
    }
    f(3, 8, 14, 1, '#ffffff');
    f(5, 13, 2, 8, '#b8e86a');
    kiwiSlice(g, 15, 8, 3);
    return PX.outline(c, '#2e4a3a');
  }

  function bingsuImg() {
    const c = cv(24, 26), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // 얼음 산
    f(5, 9, 14, 5, '#f4fbff'); f(7, 6, 10, 4, '#ffffff'); f(9, 4, 6, 3, '#ffffff');
    f(6, 10, 3, 2, '#bfe9a0'); f(13, 9, 4, 3, '#a6dd78'); f(10, 6, 3, 2, '#bfe9a0'); f(8, 12, 8, 1, '#d6eeff');
    // 그릇
    for (let y = 13; y <= 20; y++) {
      const ins = Math.floor((y - 13) / 3);
      f(2 + ins, y, 20 - ins * 2, 1, y === 13 ? '#ffffff' : y <= 15 ? '#cfeaf5' : '#9fd0e6');
    }
    f(9, 21, 6, 2, '#9fd0e6'); f(6, 23, 12, 2, '#7fb8d2');
    // 키위 조각 + 숟가락
    kiwiSlice(g, 8, 8, 3); kiwiSlice(g, 16, 7, 3);
    f(20, 3, 2, 8, '#d8d8e0'); f(19, 1, 4, 3, '#eeeef4');
    return PX.outline(c, '#2e4a3a');
  }
  SPR.buildFood = function () { SPR.parfait = parfaitImg(); SPR.juice = juiceImg(); SPR.bingsu = bingsuImg(); };


  /* 바위너구리 + 거대 키위 공 */
  function hyraxFrame(step) {
    const c = cv(22, 14), g = g2(c);
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const ell = (cx, cy, rx, ry, x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 22; x++) {
      if (ell(9, 7, 7.5, 4.6, x, y)) px(x, y, y >= 9 ? '#c9a37a' : '#9a7350');
      else if (ell(16, 6, 3.6, 3.2, x, y)) px(x, y, x >= 17 && y >= 6 ? '#d8b78e' : '#a67f58');
    }
    px(14, 3, '#5a3b20'); px(15, 3, '#5a3b20'); // 귀
    px(17, 5, '#111'); px(19, 7, '#2a1a0c'); px(20, 7, '#2a1a0c'); // 눈 / 코
    const lx = step ? [5, 11] : [7, 13];
    for (const x of lx) { px(x, 11, '#5a3b20'); px(x + 1, 11, '#5a3b20'); px(x, 12, '#3a2512'); px(x + 1, 12, '#3a2512'); }
    return PX.outline(c, '#2a1a0c');
  }
  function bigKiwiFrame(n) {
    const S = 38, R = 17.5, c = cv(S, S), g = g2(c);
    const ph = (n / 6) * (Math.PI / 3);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2, r = Math.sqrt(dx * dx + dy * dy);
      if (r > R) continue;
      const th = Math.atan2(dy, dx) - ph;
      const st = Math.abs(Math.sin(3 * th));
      let col = '#9ad44a';
      if (r > 16) col = '#7a5a2a'; else if (r > 14.5) col = '#5fa22a';
      else if (r < 4.5) col = '#f4f9d8';
      else if (r < 6.5) col = '#d9f08c';
      else if (st < 0.14 && r > 5) col = '#d2f39a';
      else if (r > 12.5) col = '#86c43c';
      // 씨앗 (30도 간격)
      if (r > 8 && r < 11) {
        const a = ((th % (Math.PI / 6)) + Math.PI / 6) % (Math.PI / 6);
        const dist = Math.min(a, Math.PI / 6 - a) * r;
        if (dist < 1.2) col = '#1b2a10';
      }
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    }
    return PX.outline(c, '#2e1b0c');
  }
  SPR.buildHyrax = function () {
    const mk = (f) => ({ r: f, l: PX.flip(f) });
    SPR.hyrax = [mk(hyraxFrame(0)), mk(hyraxFrame(1))];
    SPR.bigKiwi = [0, 1, 2, 3, 4, 5].map(bigKiwiFrame);
  };


  /* 펠리컨 : 오른쪽을 봄 (날갯짓 2프레임) / 길고 큰 부리와 늘어진 주머니 */
  function pelicanFrame(up) {
    const W = 60, H = 34, c = cv(W, H), g = g2(c);
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const ell = (cx, cy, rx, ry, x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
    const tri = (ax, ay, bx, by, cx, cy, x, y) => {
      const d = (px1, py1, px2, py2, px3, py3) => (px1 - px3) * (py2 - py3) - (px2 - px3) * (py1 - py3);
      const d1 = d(x + 0.5, y + 0.5, ax, ay, bx, by), d2 = d(x + 0.5, y + 0.5, bx, by, cx, cy), d3 = d(x + 0.5, y + 0.5, cx, cy, ax, ay);
      return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
    };
    const cy0 = up ? 21 : 12;
    const hx = 34, hy = cy0 - 8; // 머리 중심
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (ell(18, cy0 + 2, 11, 5.5, x, y)) px(x, y, y > cy0 + 4 ? '#d9dad2' : '#f6f6ef');
      else if (ell(29, cy0 - 3, 3.2, 5.5, x, y)) px(x, y, '#f6f6ef');
      else if (ell(hx, hy, 4, 3.5, x, y)) px(x, y, '#fffdf2');
      else if (tri(8, cy0, 3, cy0 - 1, 8, cy0 + 5, x, y)) px(x, y, '#c9cac2');
      // 윗부리 : 길고 곧게 + 끝이 살짝 굽음
      else if (x >= 37 && x <= 57 && y >= hy + 1 && y <= hy + 2 + (x > 54 ? 1 : 0)) px(x, y, y === hy + 1 ? '#f7b648' : '#e08a22');
      // 아랫부리 주머니 : 움푹 패인 그릇 모양으로 늘어짐
      else if (x >= 37 && x <= 57) {
        const u = (x - 37) / 20;                               // 0(머리쪽) ~ 1(부리끝)
        const sag = 3 + Math.round(8 * Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.82) * (1 - u * 0.35)); // 아래로 늘어진 깊이
        const rim = hy + 3 + Math.round(1.6 * Math.sin(u * Math.PI));                                       // 입구(위쪽 테두리)가 가운데서 살짝 내려감
        if (y >= rim && y <= hy + sag) {
          const inner = y <= rim + 1 && u > 0.12 && u < 0.92;
          px(x, y, inner ? '#d8892a' : y >= hy + sag - 1 ? '#e6a93a' : y > hy + 6 ? '#f7d36a' : '#f9c94c');
        }
      }
    }
    px(hx + 1, hy - 1, '#111'); px(hx + 2, hy - 1, '#111');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const inW = up ? tri(11, cy0 + 1, 25, cy0 + 1, 5, 1, x, y) : tri(11, cy0 + 4, 25, cy0 + 4, 5, H - 2, x, y);
      if (!inW) continue;
      const tip = up ? y < 8 : y > H - 10;
      px(x, y, tip ? '#2b2b33' : y % 3 === 0 ? '#d9dad2' : '#eeeee6');
    }
    return PX.outline(c, '#2a2a30');
  }
  SPR.buildPelican = function () {
    const mk = (f) => ({ r: f, l: PX.flip(f) });
    SPR.pelican = [mk(pelicanFrame(true)), mk(pelicanFrame(false))];
  };


  /* 새똥 / 키위케이크 */
  function poopDrop() {
    const c = cv(16, 16), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const B = '#8a5a2b', D = '#6b4220', H = '#b27a3e';
    f(7, 0, 2, 2, B); f(6, 2, 4, 2, B);                 // 꼭대기
    f(4, 4, 8, 3, B); f(3, 7, 10, 3, B); f(1, 10, 14, 4, B); // 세 단 똥
    f(4, 4, 8, 1, H); f(3, 7, 10, 1, H); f(1, 10, 14, 1, H); // 단마다 윗면 하이라이트
    f(4, 6, 8, 1, D); f(3, 9, 10, 1, D); f(1, 13, 14, 1, D); // 단 아래 그림자
    return PX.outline(c, '#3a2412');
  }
  function poopSplat() {
    const c = cv(18, 9), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const B = '#8a5a2b', D = '#6b4220', H = '#b27a3e';
    f(7, 0, 4, 2, B); f(5, 2, 8, 2, B); f(2, 4, 14, 3, B); f(0, 7, 18, 1, B);
    f(5, 2, 8, 1, H); f(2, 4, 14, 1, H); f(0, 7, 18, 1, D); f(3, 6, 12, 1, D);
    return PX.outline(c, '#3a2412');
  }
  function kiwiCake() {
    const c = cv(24, 22), g = g2(c);
    const f = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    f(2, 18, 20, 2, '#e8e8f0');                    // 접시
    f(3, 13, 18, 5, '#f0cf8a'); f(3, 13, 18, 1, '#f9e0a8');   // 스펀지
    f(3, 10, 18, 3, '#fffaf0');                     // 크림
    f(3, 7, 18, 3, '#9ad44a'); f(3, 7, 18, 1, '#b8e86a');     // 키위 크림
    f(3, 4, 18, 3, '#fffaf0'); f(5, 3, 14, 1, '#ffffff');
    kiwiSlice(g, 8, 3, 3); kiwiSlice(g, 16, 3, 3);
    f(11, 0, 2, 3, '#e8344a'); f(12, 0, 1, 1, '#3d9a2a'); // 체리
    return PX.outline(c, '#2e4a3a');
  }
  SPR.buildDrops = function () { SPR.poopDrop = poopDrop(); SPR.poopSplat = poopSplat(); SPR.cake = kiwiCake(); };

  SPR.build = function () {
    SPR.kiwiBase = kiwiBase();
    SPR.kiwiIcon = SPR.kiwiBase;
    SPR.kiwi = [1, 0.66, 0.34, 0.66].map(kiwiFrame);
    SPR.sparkle = [0, 1, 2, 3].map(sparkle);
    SPR.spOn = SPR.speaker(true);
    SPR.spOff = SPR.speaker(false);
    SPR.arrow = SPR.downArrow();

    SPR.buildBird();
    SPR.buildBlock();
    SPR.buildHyrax();
    SPR.buildPelican();
    SPR.buildDrops();
    SPR.buildFood();
    SPR.buildPlayer();
    SPR.signImg = SPR.sign();
  };
})();
