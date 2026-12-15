'use strict';
/* =========================================================
   World : 맵 데이터 + 정적 레이어 굽기
   좌표 단위는 px (타일 = 16px)
   ========================================================= */
(function () {
  const T = 16;
  const World = (window.World = {});
  World.T = T;
  World.W = 136 * T;
  World.H = 70 * T;

  const plat = (tx, ty, w) => ({ x: tx * T, y: ty * T, w: w * T, h: T });
  const lad = (tx, ty1, ty2) => ({ x: tx * T + T / 2, top: ty1 * T, bottom: ty2 * T });

  /* ---------- 발판 (위에서만 착지하는 철제 발판) ---------- */
  World.platforms = {
    A1: plat(16, 18, 25), //   ABOUT 구역
    A2: plat(33, 27, 30), //   ABOUT 아래 중간 발판
    S1: plat(44, 36, 18), //   첫 화면 (튜토리얼 표지판)
    S2: plat(65, 36, 40), //   첫 화면 오른쪽
    P2: plat(97, 25, 25), //   PORTFOLIO 아래 발판
    P1: plat(85, 16, 36), //   PORTFOLIO 구역
    L: plat(26, 48, 81), //    가운데 긴 발판
    Q1: plat(15, 59, 26), //   ??? 구역
    C1: plat(62, 59, 55), //   CONTACT 구역
  };
  World.platformList = Object.keys(World.platforms).map((k) => World.platforms[k]);

  /* ---------- 사다리 (청록 철제) ---------- */
  World.ladders = [
    lad(36, 18, 27), //  A1 <-> A2
    lad(47, 27, 36), //  A2 <-> S1
    lad(60, 36, 48), //  S1 <-> L
    lad(99, 25, 36), //  P2 <-> S2
    lad(108, 16, 25), // P1 <-> P2
    lad(31, 48, 59), //  L  <-> Q1
    lad(92, 48, 59), //  L  <-> C1
  ];

  /* ---------- 파이프 (섹션 입구) : 색은 나중에 구역별로 바꿀 수 있음 ---------- */
  const PW = 48, PH = 40;
  World.pipes = [
    { id: 'about', label: 'ABOUT', x: 22 * T, y: 18 * T, w: PW, h: PH, color: '#f42b83' },
    { id: 'portfolio', label: 'PORTFOLIO', x: 93 * T, y: 16 * T, w: PW, h: PH, color: '#f42b83' },
    { id: 'contact', label: 'CONTACT', x: 104 * T, y: 59 * T, w: PW, h: PH, color: '#f42b83' },
    { id: 'secret', label: '???', x: 19 * T, y: 59 * T, w: PW, h: PH, color: '#f42b83' },
  ];

  World.spawn = { x: 50 * T + 8, y: 36 * T };
  World.sign = { x: 53 * T, y: 36 * T }; // 왼쪽 아래 기준

  /* ---------- 키위 배치 ---------- */
  World.kiwis = [];
  const addK = (x, y) => World.kiwis.push({ x: Math.round(x), y: Math.round(y), got: false, ph: World.kiwis.length % 4 });
  const kLine = (x1, x2, y, n) => { for (let i = 0; i < n; i++) addK(n === 1 ? x1 : x1 + ((x2 - x1) * i) / (n - 1), y); };
  const kArc = (x1, x2, y, h, n) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); addK(x1 + (x2 - x1) * t, y - Math.sin(Math.PI * t) * h); } };
  const kVert = (x, y1, y2, n) => { for (let i = 0; i < n; i++) addK(x, n === 1 ? y1 : y1 + ((y2 - y1) * i) / (n - 1)); };
  (function placeKiwis() {
    // A1 (ABOUT)
    kLine(450, 550, 266, 5);
    kLine(322, 322, 266, 1);
    kLine(430, 430, 266, 1);
    kVert(584, 336, 400, 3);
    // A2
    kLine(650, 720, 410, 3);
    kLine(810, 950, 410, 4);
    kVert(760, 470, 540, 3);
    // S1 (첫 화면)
    kLine(722, 760, 554, 2);
    kArc(1000, 1048, 562, 44, 4);
    kVert(968, 612, 732, 4);
    // S2
    kLine(1080, 1360, 554, 5);
    kVert(1592, 440, 540, 4);
    // P2
    kLine(1640, 1900, 378, 5);
    kVert(1736, 300, 360, 3);
    // P1 (PORTFOLIO)
    kLine(1400, 1450, 234, 2);
    kLine(1462, 1462, 234, 1);
    kLine(1562, 1562, 234, 1);
    kLine(1600, 1700, 234, 4);
    kLine(1800, 1900, 234, 3);
    // L (가운데 긴 발판)
    kLine(460, 1660, 746, 10);
    // 아래 구역
    kVert(504, 808, 910, 4);
    kVert(1480, 808, 910, 4);
    kLine(390, 470, 922, 4);
    kLine(282, 282, 922, 1);
    kLine(372, 372, 922, 1);
    kLine(550, 640, 922, 4);
    kLine(1010, 1400, 922, 6);
    kLine(1540, 1620, 922, 3);
    kLine(1640, 1640, 922, 1);
    kLine(1738, 1738, 922, 1);
    kLine(1780, 1850, 922, 3);
  })();

  /* ---------- 정적 레이어 굽기 ---------- */
  World.back = null;
  World.front = null;

  World.bake = function () {
    const W = World.W, H = World.H;
    const back = PX.canvas(W, H), front = PX.canvas(W, H);
    const bg = PX.g(back), fg = PX.g(front);
    const rnd = PX.rng(20261211);

    // 데코가 피해야 할 구간
    const keepouts = [];
    World.ladders.forEach((l) => keepouts.push([l.x - 20, l.x + 20]));
    World.pipes.forEach((p) => keepouts.push([p.x - 14, p.x + p.w + 14]));
    keepouts.push([World.sign.x - 12, World.sign.x + 112]);
    keepouts.push([World.spawn.x - 30, World.spawn.x + 30]);
    const blocked = (x1, x2) => keepouts.some((k) => x2 > k[0] && x1 < k[1]);
    // 작은 데코(꽃/풀)는 사다리/파이프/표지판만 피함
    const smallKeep = [];
    World.ladders.forEach((l) => smallKeep.push([l.x - 12, l.x + 12]));
    World.pipes.forEach((p) => smallKeep.push([p.x - 6, p.x + p.w + 6]));
    smallKeep.push([World.sign.x - 4, World.sign.x + 104]);
    const blockedSmall = (x1, x2) => smallKeep.some((k) => x2 > k[0] && x1 < k[1]);

    const drawAt = (g, img, cx, bottom, offY) => g.drawImage(img, Math.round(cx - img.width / 2), Math.round(bottom - img.height + 1 + (offY || 0)));

    const trees = [SPR.tree(true), SPR.tree(false)];
    const palm = SPR.palm();
    const bushes = [SPR.bush(0), SPR.bush(1), SPR.bush(2)];
    const flowers = [SPR.flower(0), SPR.flower(1), SPR.flower(2)];
    const grass = [SPR.grass(0), SPR.grass(1)];

    // 1) 뒤쪽 데코 + 앞쪽 데코 흩뿌리기
    World.platformList.forEach((p) => {
      let x = p.x + 18 + Math.floor(rnd() * 30);
      while (x < p.x + p.w - 18) {
        const r = rnd();
        let img, layer, w, small = false;
        if (r < 0.1) { img = trees[0]; layer = bg; }
        else if (r < 0.2) { img = trees[1]; layer = bg; }
        else if (r < 0.34) { img = palm; layer = bg; }
        else if (r < 0.52) { img = bushes[Math.floor(rnd() * 3)]; layer = bg; }
        else if (r < 0.76) { img = flowers[Math.floor(rnd() * 3)]; layer = fg; small = true; }
        else { img = grass[Math.floor(rnd() * 2)]; layer = fg; small = true; }
        w = img.width;
        const x1 = x - w / 2, x2 = x + w / 2;
        if (x1 < p.x + 6 || x2 > p.x + p.w - 6 || (small ? blockedSmall(x1, x2) : blocked(x1, x2))) { x += 12; continue; }
        drawAt(layer, img, x, p.y);
        x += w / 2 + 18 + Math.floor(rnd() * 70);
      }
    });

    // 2) 발판
    World.platformList.forEach((p) => bg.drawImage(SPR.platform(p.w / T), p.x, p.y));

    // 3) 사다리
    World.ladders.forEach((l) => {
      const img = SPR.ladder(l.bottom - l.top);
      bg.drawImage(img, Math.round(l.x - (SPR.LADDER_W + 2) / 2), l.top - SPR.LADDER_EXT - 1);
    });

    // 4) 튜토리얼 표지판
    bg.drawImage(SPR.signImg, World.sign.x, World.sign.y - SPR.signImg.height);

    World.back = back;
    World.front = front;
  };
})();
