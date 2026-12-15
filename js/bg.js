'use strict';
/* =========================================================
   BG : 하늘 / 구름 / 바다 / 언덕 (소닉 에메랄드 힐 풍 색감)
   - 전부 fillRect 기반 + 정수 시차 → 안티에일리어싱 없음
   ========================================================= */
(function () {
  const BG = (window.BG = {});
  const cv = PX.canvas, g2 = PX.g;

  const SKY = ['#1f50c4', '#2459cf', '#2c63d9', '#356ee3', '#407ae9', '#4e88ef', '#5e97f3', '#71a7f6', '#85b8f9', '#99c9fb', '#addaff', '#c3e8ff'];
  const BAND = 26;

  /* ---- 하늘 : 밴드 + 체커 디더 ---- */
  function buildSky() {
    const H = 720;
    const c = cv(2, H), g = g2(c);
    const cells = [[0, 0], [1, 1], [1, 0], [0, 1]]; // 디더 채움 순서
    const colorAt = (i) => SKY[Math.min(i, SKY.length - 1)];
    for (let y = 0; y < H; y++) {
      const i = Math.floor(y / BAND), r = y % BAND;
      const cur = colorAt(i), prev = colorAt(i - 1);
      let level = 4;
      if (i > 0) {
        if (r < 2) level = 1; else if (r < 4) level = 2; else if (r < 6) level = 3;
      }
      for (let x = 0; x < 2; x++) {
        let isNew = true;
        if (level < 4) {
          isNew = false;
          for (let k = 0; k < level; k++) if (cells[k][0] === x && cells[k][1] === (y & 1)) isNew = true;
        }
        g.fillStyle = isNew ? cur : prev;
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  /* ---- 구름 ---- */
  function drawCloud(g, x, y, w, h, seed) {
    const rnd = PX.rng(seed);
    const baseY = y + h;
    const n = Math.max(3, Math.round(w / 20));
    const tmp = cv(Math.ceil(w) + 8, Math.ceil(h) + 8);
    const tg = g2(tmp);
    const ox = 4, oy = 4, by = h + oy;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const r = h * (0.38 + 0.42 * Math.sin(Math.PI * t)) * (0.85 + rnd() * 0.25);
      PX.ellipse(tg, ox + t * w, by - r * 0.8, r * 1.05, r, '#ffffff', (px, py) => py <= by - 1);
    }
    tg.fillStyle = '#ffffff';
    tg.fillRect(ox + 4, by - 7, w - 8, 7);
    tg.globalCompositeOperation = 'source-atop';
    tg.fillStyle = '#dcedff';
    tg.fillRect(0, by - 6, tmp.width, 3);
    tg.fillStyle = '#b4d4f7';
    tg.fillRect(0, by - 3, tmp.width, 3);
    tg.fillStyle = '#8fb9ee';
    tg.fillRect(0, by - 1, tmp.width, 1);
    tg.globalCompositeOperation = 'source-over';
    g.drawImage(tmp, Math.round(x - ox), Math.round(y - oy));
  }
  function buildClouds(P, list) {
    const c = cv(P, 190), g = g2(c);
    list.forEach((it, i) => drawCloud(g, it[0], it[1], it[2], it[3], 100 + i * 17));
    return c;
  }

  /* ---- 바다 (2프레임 반짝임) ---- */
  function buildOcean(frame) {
    const W = 480, H = 80;
    const c = cv(W, H), g = g2(c);
    const rows = [[0, 1, '#bcdcfd'], [1, 2, '#78aaf0'], [3, 3, '#3f74d6']];
    for (const [y, h, col] of rows) { g.fillStyle = col; g.fillRect(0, y, W, h); }
    for (let y = 6; y < H; y += 6) {
      g.fillStyle = (y / 6) % 2 ? '#2a5bc8' : '#2553bd';
      g.fillRect(0, y, W, 6);
    }
    g.fillStyle = '#1f4aa8';
    g.fillRect(0, 48, W, H - 48);
    const rnd = PX.rng(777 + frame * 31);
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(rnd() * W), y = 4 + Math.floor(rnd() * 56);
      g.fillStyle = rnd() < 0.55 ? '#5d93ea' : '#dcefff';
      g.fillRect(x, y, 2 + Math.floor(rnd() * 3), 1);
    }
    return c;
  }

  /* ---- 먼 언덕 ---- */
  function buildFarHills() {
    const P = 960, H = 100;
    const c = cv(P, H), g = g2(c);
    const top = (x) => Math.round(34 + 14 * Math.sin((2 * Math.PI * 2 * x) / P + 0.5) + 8 * Math.sin((2 * Math.PI * 5 * x) / P + 1.3) + 4 * Math.sin((2 * Math.PI * 11 * x) / P));
    for (let x = 0; x < P; x++) {
      const t = top(x);
      g.fillStyle = '#3aa27a';
      g.fillRect(x, t, 1, H - t);
      g.fillStyle = '#62c493';
      g.fillRect(x, t, 1, 2);
      g.fillStyle = '#2d8a6b';
      g.fillRect(x, t + 24, 1, H - t - 24);
      // 디더 경계
      if ((x & 1) === 0) { g.fillStyle = '#2d8a6b'; g.fillRect(x, t + 21, 1, 1); g.fillRect(x, t + 23, 1, 1); }
      else { g.fillStyle = '#2d8a6b'; g.fillRect(x, t + 22, 1, 1); }
    }
    return c;
  }

  /* ---- 가까운 절벽 (체커 + 폭포, 2프레임) ---- */
  function buildCliff(frame) {
    const P = 960, H = 220;
    const c = cv(P, H), g = g2(c);
    const top = (x) => Math.round(26 + 10 * Math.sin((2 * Math.PI * 3 * x) / P) + 6 * Math.sin((2 * Math.PI * 8 * x) / P + 1));
    const falls = [[210, 30], [640, 30]];
    const inFall = (x) => falls.some((f) => x >= f[0] && x < f[0] + f[1]);
    for (let x = 0; x < P; x++) {
      const t = top(x);
      // 체커 흙
      for (let y = t + 9; y < H; y += 8) {
        const k = (Math.floor(x / 8) + Math.floor((y - t) / 8)) & 1;
        const deep = y - t > 70;
        g.fillStyle = deep ? (k ? '#8c4a12' : '#72390c') : k ? '#d9822b' : '#b8641a';
        g.fillRect(x, y, 1, Math.min(8, H - y));
      }
      // 풀 윗면
      g.fillStyle = '#a8e04a'; g.fillRect(x, t, 1, 2);
      g.fillStyle = '#5fc238'; g.fillRect(x, t + 2, 1, 3);
      g.fillStyle = '#2f8f2a'; g.fillRect(x, t + 5, 1, 4);
      if ((x & 7) === 3 || (x & 7) === 4) { g.fillStyle = '#2f8f2a'; g.fillRect(x, t + 9, 1, 2); }
    }
    // 폭포
    falls.forEach(([fx, fw]) => {
      const t = top(fx + 15);
      g.fillStyle = '#69aef0';
      g.fillRect(fx, t + 9, fw, H - t - 9);
      for (let i = 0; i < fw; i += 6) {
        for (let y = t + 9 + ((frame * 6) % 12) - 12; y < H; y += 12) {
          g.fillStyle = '#f4fbff';
          g.fillRect(fx + i + 1, Math.max(t + 9, y), 3, 6);
          g.fillStyle = '#b6dcfb';
          g.fillRect(fx + i + 4, Math.max(t + 9, y + 3), 1, 6);
        }
      }
      g.fillStyle = '#2f8f2a';
      g.fillRect(fx, t + 5, fw, 4);
      g.fillStyle = '#1b5e8a';
      g.fillRect(fx - 1, t + 9, 1, H);
      g.fillRect(fx + fw, t + 9, 1, H);
    });
    return c;
  }

  BG.build = function () {
    BG.skyCanvas = buildSky();
    BG.cloudFar = buildClouds(960, [[40, 40, 90, 22], [310, 20, 110, 26], [560, 70, 80, 20], [760, 30, 120, 28]]);
    BG.cloudNear = buildClouds(960, [[120, 90, 150, 34], [520, 110, 130, 30], [820, 80, 100, 26]]);
    BG.ocean = [buildOcean(0), buildOcean(1)];
    BG.farHills = buildFarHills();
    BG.cliff = [buildCliff(0), buildCliff(1)];
    BG.pattern = null;
  };

  function tileX(g, img, pfx, camX, y, VW) {
    const w = img.width;
    let x = -(Math.floor(camX * pfx) % w);
    if (x > 0) x -= w;
    for (; x < VW; x += w) g.drawImage(img, x, y);
  }

  BG.draw = function (g, VW, VH, camX, camY, tick) {
    if (!BG.pattern) BG.pattern = g.createPattern(BG.skyCanvas, 'repeat-x');
    // 하늘
    const skyShift = Math.floor(camY * 0.1);
    g.save();
    g.translate(0, -skyShift);
    g.fillStyle = BG.pattern;
    g.fillRect(0, skyShift, VW, VH);
    g.restore();
    // 구름 (계단식으로 천천히 흐름)
    const drift = Math.floor(tick / 45);
    tileX(g, BG.cloudFar, 0.05, camX - drift * 0.5, 6 - Math.floor(camY * 0.07), VW);
    tileX(g, BG.cloudNear, 0.12, camX - drift, 14 - Math.floor(camY * 0.12), VW);
    // 수평선
    const hy = 205 - Math.floor(camY * 0.12);
    const wf = Math.floor(tick / 30) & 1;
    if (hy < VH) {
      tileX(g, BG.ocean[wf], 0.08, camX, hy, VW);
      g.fillStyle = '#1f4aa8';
      g.fillRect(0, hy + 80, VW, Math.max(0, VH - hy - 80));
      tileX(g, BG.farHills, 0.18, camX, hy + 18 - Math.floor(camY * 0.03), VW);
      const cy = hy + 60 - Math.floor(camY * 0.03);
      tileX(g, BG.cliff[wf], 0.4, camX, cy, VW);
      g.fillStyle = '#72390c';
      g.fillRect(0, cy + 220, VW, Math.max(0, VH - cy - 220));
    }
  };

  /* ---- 섹션 맵 배경 : 지하 벽돌 (파이프로 들어간 방) ---- */
  const caveTiles = {};
  function caveTile(accent) {
    if (caveTiles[accent]) return caveTiles[accent];
    const W = 64, H = 32;
    const c = cv(W, H), g = g2(c);
    const base = PX.mix(accent, '#120a30', 0.86), line = PX.mix(accent, '#0a0620', 0.8), hi = PX.mix(accent, '#120a30', 0.72);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let row = 0; row < 2; row++) {
      const y = row * 16, off = row ? 16 : 0;
      g.fillStyle = line;
      g.fillRect(0, y, W, 1);
      for (let x = off; x < W + 32; x += 32) g.fillRect(x % W, y, 1, 16);
      g.fillStyle = hi;
      for (let x = off; x < W + 32; x += 32) g.fillRect((x + 2) % W, y + 2, 12, 1);
    }
    caveTiles[accent] = c;
    return c;
  }
  BG.drawCave = function (g, VW, VH, camX, camY, tick, accent) {
    const t = caveTile(accent || '#f42b83');
    const ox = -(Math.floor(camX * 0.5) % 64), oy = -(Math.floor(camY * 0.5) % 32);
    g.fillStyle = PX.mix(accent || '#f42b83', '#120a30', 0.86);
    g.fillRect(0, 0, VW, VH);
    for (let y = oy - 32; y < VH; y += 32) for (let x = ox - 64; x < VW; x += 64) g.drawImage(t, x, y);
  };
})();
