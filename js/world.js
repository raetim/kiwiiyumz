'use strict';
/* =========================================================
   World : 맵 데이터 + 정적 레이어 굽기
   - 좌표 단위는 px (타일 = 16px)
   - 맵은 여러 개: main(첫 화면) + 파이프로 들어가는 섹션 맵 4개
   - World.use('id') 로 현재 맵을 바꾸면 World.platforms / ladders / pipes / kiwis ... 가 그 맵 것으로 바뀜
   - 파이프: to = 들어갈 맵 id, arrive = 그 맵에서 나올 파이프 id
   ========================================================= */
(function () {
  const T = 16;
  const World = (window.World = {});
  World.T = T;
  const PINK = '#f42b83';

  const plat = (tx, ty, w) => ({ x: tx * T, y: ty * T, w: w * T, h: T });
  const lad = (tx, ty1, ty2) => ({ x: tx * T + T / 2, top: ty1 * T, bottom: ty2 * T });
  const PW = 48, PH = 56;
  const pipe = (id, label, tx, ty, color, to, arrive) => ({ id, label, x: tx * T, y: ty * T, w: PW, h: PH, color, to, arrive });

  const maps = (World.maps = {});

  function kiwiTools(list) {
    const add = (x, y) => list.push({ x: Math.round(x), y: Math.round(y), got: false, ph: list.length % 4 });
    return {
      line: (x1, x2, y, n) => { for (let i = 0; i < n; i++) add(n === 1 ? x1 : x1 + ((x2 - x1) * i) / (n - 1), y); },
      arc: (x1, x2, y, h, n) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); add(x1 + (x2 - x1) * t, y - Math.sin(Math.PI * t) * h); } },
      vert: (x, y1, y2, n) => { for (let i = 0; i < n; i++) add(x, n === 1 ? y1 : y1 + ((y2 - y1) * i) / (n - 1)); },
    };
  }

  /* =======================================================
     MAIN : 첫 화면 맵
     ======================================================= */
  (function defineMain() {
    const kiwis = [];
    const K = kiwiTools(kiwis);
    // A1 (ABOUT)
    K.line(450, 550, 266, 5); K.line(322, 322, 266, 1); K.line(430, 430, 266, 1); K.vert(584, 336, 400, 3);
    // A2
    K.line(650, 720, 410, 3); K.line(810, 950, 410, 4); K.vert(760, 470, 540, 3);
    // S1 (첫 화면)
    K.line(722, 760, 554, 2); K.arc(1000, 1048, 562, 44, 4); K.vert(968, 612, 732, 4);
    // S2
    K.line(1080, 1360, 554, 5); K.vert(1592, 440, 540, 4);
    // P2
    K.line(1640, 1900, 378, 5); K.vert(1736, 300, 360, 3);
    // P1 (PORTFOLIO)
    K.line(1400, 1450, 234, 2); K.line(1462, 1462, 234, 1); K.line(1562, 1562, 234, 1); K.line(1600, 1700, 234, 4); K.line(1800, 1900, 234, 3);
    // L (가운데 긴 발판)
    K.line(460, 1660, 746, 10);
    // 아래 구역
    K.vert(504, 808, 910, 4); K.vert(1480, 808, 910, 4);
    K.line(390, 470, 922, 4); K.line(282, 282, 922, 1); K.line(372, 372, 922, 1); K.line(550, 640, 922, 4);
    K.line(1010, 1400, 922, 6); K.line(1540, 1620, 922, 3); K.line(1640, 1640, 922, 1); K.line(1738, 1738, 922, 1); K.line(1780, 1850, 922, 3);

    const platforms = {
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
    maps.main = {
      id: 'main',
      theme: 'sky',
      W: 136 * T,
      H: 70 * T,
      platforms,
      ladders: [lad(36, 18, 27), lad(47, 27, 36), lad(60, 36, 48), lad(99, 25, 36), lad(108, 16, 25), lad(31, 48, 59), lad(92, 48, 59)],
      pipes: [
        pipe('about', 'ABOUT', 22, 18, PINK, 'about', 'exit'),
        pipe('portfolio', 'PORTFOLIO', 93, 16, PINK, 'portfolio', 'exit'),
        pipe('contact', 'CONTACT', 104, 59, PINK, 'contact', 'exit'),
        pipe('secret', '???', 19, 59, PINK, 'secret', 'exit'),
      ],
      spawn: { x: 49 * T + 2, y: 36 * T },
      sign: { x: 832, y: 36 * T },
      kiwis,
      labels: [],
      decor: true,
    };
  })();

  /* =======================================================
     섹션 맵 (파이프 안쪽 방) - 지금은 빈 틀 / 내용은 나중에 채움
     ======================================================= */
  function defineSection(id, title, color) {
    const kiwis = [];
    const K = kiwiTools(kiwis);
    const GY = 22; // 바닥 타일 y
    const platforms = {
      G: plat(0, GY, 96),
      A: plat(18, 17, 12),
      B: plat(38, 13, 14),
      C: plat(62, 17, 12),
    };
    const gTop = GY * T;
    K.line(120, 260, gTop - 24, 4);
    K.line(330, 420, gTop - 24, 3);
    K.line(300, 400, 17 * T - 24, 4);
    K.line(640, 740, gTop - 24, 4);
    K.arc(520, 620, gTop - 24, 36, 5);
    K.line(38 * T + 30, 52 * T - 30, 13 * T - 24, 5);
    K.line(62 * T + 30, 74 * T - 30, 17 * T - 24, 4);
    K.line(1200, 1400, gTop - 24, 5);
    maps[id] = {
      id,
      theme: 'cave',
      accent: color,
      W: 96 * T,
      H: 30 * T,
      platforms,
      ladders: [lad(20, 17, GY), lad(40, 13, GY), lad(64, 17, GY)],
      pipes: [pipe('exit', 'EXIT', 4, GY, color, 'main', id)],
      spawn: { x: 4 * T + 24, y: GY * T },
      sign: null,
      kiwis,
      labels: [
        { text: title, x: 11 * T, y: 11 * T, size: 32, color: '#ffffff', outline: '#3a0a28' },
        { text: 'COMING SOON', x: 11 * T, y: 14 * T + 4, size: 16, color: '#fff27a', outline: '#3a0a28' },
      ],
      decor: false,
    };
  }
  defineSection('about', 'ABOUT', PINK);
  defineSection('portfolio', 'PORTFOLIO', PINK);
  defineSection('contact', 'CONTACT', PINK);
  defineSection('secret', '? ? ?', PINK);

  /* =======================================================
     정적 레이어 굽기
     ======================================================= */
  function bakeMap(m) {
    const W = m.W, H = m.H;
    const back = PX.canvas(W, H), front = PX.canvas(W, H);
    const bg = PX.g(back), fg = PX.g(front);
    const rnd = PX.rng(20261211);
    m.platformList = Object.keys(m.platforms).map((k) => m.platforms[k]);

    if (m.decor) {
      // 데코가 피해야 할 구간
      const keepouts = [];
      m.ladders.forEach((l) => keepouts.push([l.x - 20, l.x + 20]));
      m.pipes.forEach((p) => keepouts.push([p.x - 14, p.x + p.w + 14]));
      if (m.sign) keepouts.push([m.sign.x - 12, m.sign.x + SPR.signImg.width + 12]);
      keepouts.push([m.spawn.x - 30, m.spawn.x + 30]);
      const blocked = (x1, x2) => keepouts.some((k) => x2 > k[0] && x1 < k[1]);
      const smallKeep = [];
      m.ladders.forEach((l) => smallKeep.push([l.x - 12, l.x + 12]));
      m.pipes.forEach((p) => smallKeep.push([p.x - 6, p.x + p.w + 6]));
      if (m.sign) smallKeep.push([m.sign.x - 4, m.sign.x + SPR.signImg.width + 4]);
      const blockedSmall = (x1, x2) => smallKeep.some((k) => x2 > k[0] && x1 < k[1]);

      const drawAt = (g, img, cx, bottom, offY) => g.drawImage(img, Math.round(cx - img.width / 2), Math.round(bottom - img.height + 1 + (offY || 0)));
      const trees = [SPR.tree(true), SPR.tree(false)];
      const palm = SPR.palm();
      const bushes = [SPR.bush(0), SPR.bush(1), SPR.bush(2)];
      const flowers = [SPR.flower(0), SPR.flower(1), SPR.flower(2)];
      const grass = [SPR.grass(0), SPR.grass(1)];

      m.platformList.forEach((p) => {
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
    }

    // 발판
    m.platformList.forEach((p) => bg.drawImage(SPR.platform(p.w / T), p.x, p.y));
    // 사다리
    m.ladders.forEach((l) => {
      const img = SPR.ladder(l.bottom - l.top);
      bg.drawImage(img, Math.round(l.x - (SPR.LADDER_W + 2) / 2), l.top - SPR.LADDER_EXT - 1);
    });
    // 튜토리얼 표지판
    if (m.sign) bg.drawImage(SPR.signImg, m.sign.x, m.sign.y - SPR.signImg.height);

    m.back = back;
    m.front = front;
  }

  World.bake = function () {
    Object.keys(maps).forEach((k) => bakeMap(maps[k]));
  };

  /* 현재 맵 전환 : World.xxx 를 그 맵 값으로 교체 */
  const FIELDS = ['id', 'theme', 'accent', 'W', 'H', 'platforms', 'platformList', 'ladders', 'pipes', 'spawn', 'sign', 'kiwis', 'labels', 'back', 'front'];
  World.use = function (id) {
    const m = maps[id];
    FIELDS.forEach((f) => { World[f] = m[f]; });
    return m;
  };
  World.totalKiwis = function () {
    return Object.keys(maps).reduce((a, k) => a + maps[k].kiwis.length, 0);
  };
})();
