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
  const PW = 48, PH = 44;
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

  /* =======================================================
     ABOUT : 검은 배경 / 왼쪽 2층 발판 + 사다리 / 오른쪽 PLAYER PROFILE 창
     - 소개 문구는 아래 ABOUT_HEAD / ABOUT_PARAS 를 고치면 됩니다 (자동 줄바꿈)
     ======================================================= */
  const ABOUT_HEAD = ['Fresh Sounds.', 'Endless Flavors.'];
  const ABOUT_PARAS = [
    '다채로운 음악적 취향과 끊임없는 호기심을 원동력으로, K-POP을 중심으로 장르의 경계를 넘나드는 음악 프로듀서.',
    '대중적인 감각에 독창적인 아이디어를 더하며, 서로 다른 사운드를 나만의 방식으로 재해석합니다.',
    '음악과 비주얼, 콘셉트를 유기적으로 연결해 아티스트의 고유한 색깔을 살리고, 기억에 남을 만큼 신선한 음악을 만들어갑니다.',
  ];
  // 12px 글자 폭 추정(한글 12 / 영문·기호 6)으로 띄어쓰기 단위 줄바꿈
  const cw = (ch) => (ch.charCodeAt(0) >= 0x1100 ? 12 : 6);
  const tw = (s) => Array.from(s).reduce((n, ch) => n + cw(ch), 0);
  function wrapText(s, maxW) {
    const out = []; let line = '';
    for (const word of s.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (line && tw(t) > maxW) { out.push(line); line = word; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }
  function defineAbout() {
    const kiwis = [];
    const K = kiwiTools(kiwis);
    const F1 = 15, F2 = 7;
    const platforms = { G: plat(0, F1, 30), U: plat(0, F2, 11) };
    K.line(110, 200, F1 * T - 24, 3);
    K.line(30, 150, F2 * T - 24, 4);
    const panel = { x: 190, y: 18, w: 286, h: 222 };
    const tx = panel.x, ty = panel.y;
    const L = (text, x, y, color, opt) => Object.assign({ text, x: tx + x, y: ty + y, size: 16, color, align: 'left' }, opt || {});
    const labels = [
      L('PLAYER PROFILE', panel.w / 2, 4, '#24dfd9', { align: 'center' }),
      L('NAME', 68, 36, '#24dfd9'),
      L('kiwiiyum', 116, 36, '#ffffff'),
    ];
    const BODY0 = 86;
    let by = BODY0 + 2;
    const B = (text, x, y, color, opt) => Object.assign(L(text, x, y, color, opt), { body: true });
    ABOUT_HEAD.forEach((h) => { labels.push(B(h, 12, by, '#8ff7f3')); by += 17; });
    by += 5;
    ABOUT_PARAS.forEach((p) => {
      wrapText(p, panel.w - 24).forEach((ln) => { labels.push(B(ln, 12, by, '#e8fffe', { size: 12, thr: 100 })); by += 13; });
      by += 5;
    });
    const bodyH = by - BODY0;
    maps.about = {
      id: 'about', theme: 'black', accent: PINK, W: 30 * T, H: 18 * T,
      platforms,
      ladders: [lad(9, F2, F1)],
      pipes: [pipe('exit', 'EXIT', 2, F1, PINK, 'main', 'about')],
      spawn: { x: 2 * T + 24, y: F1 * T },
      sign: null, kiwis, labels, decor: false,
      panel, bodyTop: BODY0, bodyH,
      profile: { img: 'f0', x: tx + 12 + 24, y: ty + 28 + 24, h: 40 }, // 사진 틀 가운데
    };
  }

  /* =======================================================
     PORTFOLIO : 연노랑 실내 / 철제 바닥 1층 + 작품별 발판 위 픽셀 모니터
     - 작품 내용은 js/tracks.js 에서 고칩니다
     ======================================================= */
  function definePortfolio() {
    const kiwis = [];
    const K = kiwiTools(kiwis);
    const F = 15;
    const items = [];
    const platforms = { G: plat(0, F, 50) };
    for (let i = 0; i < 5; i++) {
      const cx = 200 + i * 130;
      platforms['P' + i] = plat(Math.round((cx - 48) / T), F - 2, 6);
      items.push({ index: i, x: Math.round((cx - 48) / T) * T + 48, y: (F - 2) * T });
    }
    K.line(100, 150, F * T - 24, 2);
    K.arc(240, 300, F * T - 60, 30, 3);
    K.arc(370, 430, F * T - 60, 30, 3);
    K.arc(500, 560, F * T - 60, 30, 3);
    K.line(740, 780, F * T - 24, 2);
    maps.portfolio = {
      id: 'portfolio', theme: 'room', accent: PINK, W: 50 * T, H: 18 * T,
      platforms, ladders: [],
      pipes: [pipe('exit', 'EXIT', 2, F, PINK, 'main', 'portfolio')],
      spawn: { x: 2 * T + 24, y: F * T },
      sign: null, kiwis, labels: [], decor: false, room: { floorY: F * T },
      items,
    };
  }

  /* =======================================================
     CONTACT : 검은 우주 + 레트로 통신 화면
     - 인스타그램 / 이메일 정보는 아래 CONTACT 를 고치면 됩니다
       text : 화면에 보이는 글자,  url : 누르면 이동할 주소 (비우면 COMING SOON)
       이메일은 url 을 'mailto:주소' 로 쓰면 메일 앱이 열립니다
     ======================================================= */
  const CONTACT = {
    instagram: { text: '@goldkiwiiclub.zip', url: 'https://instagram.com/goldkiwiiclub.zip' },
    email: { text: 'kiwiiyumyum@gmail.com', url: 'mailto:kiwiiyumyum@gmail.com' },
  };
  function defineContact() {
    const kiwis = [];
    const K = kiwiTools(kiwis);
    const F = 15;
    const platforms = { G: plat(0, F, 30), A: plat(8, F - 1, 6), B: plat(18, F - 1, 6) };
    K.line(60, 110, F * T - 24, 2);
    K.line(380, 440, F * T - 24, 3);
    K.arc(60, 420, 150, 18, 6);
    const items = [
      { index: 0, kind: 'camera', label: 'INSTAGRAM', href: CONTACT.instagram.url, x: 8 * T + 48, y: (F - 1) * T },
      { index: 1, kind: 'mail', label: 'E-MAIL', href: CONTACT.email.url, x: 18 * T + 48, y: (F - 1) * T },
    ];
    const panel = { x: 64, y: 24, w: 352, h: 104 };
    const tx = panel.x, ty = panel.y;
    const L = (text, x, y, color, opt) => Object.assign({ text, x: tx + x, y: ty + y, size: 16, color, align: 'left' }, opt || {});
    const labels = [
      L('SIGNAL CONNECTED', panel.w / 2, 5, '#5cff9a', { align: 'center', blink: true }),
      L('INSTAGRAM', 100, 26, '#24dfd9'),
      L(CONTACT.instagram.text, 100, 44, '#e8fffe', { size: 12, thr: 100 }),
      L('E-MAIL', 100, 62, '#24dfd9'),
      L(CONTACT.email.text, 100, 80, '#e8fffe', { size: 12, thr: 100 }),
    ];
    maps.contact = {
      id: 'contact', theme: 'space', accent: PINK, W: 30 * T, H: 18 * T,
      platforms, ladders: [],
      pipes: [pipe('exit', 'EXIT', 2, F, PINK, 'main', 'contact')],
      spawn: { x: 2 * T + 24, y: F * T },
      sign: null, kiwis, labels, decor: false, comm: panel, items,
      profile: { img: 'f0', x: tx + 16 + 32, y: ty + 24 + 38, h: 56 },
    };
  }
  defineAbout();
  definePortfolio();
  defineContact();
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

    if (m.room) SPR.room(bg, W, H, m.room.floorY);
    // 발판
    m.platformList.forEach((p) => bg.drawImage(SPR.platform(p.w / T), p.x, p.y));
    // 사다리
    m.ladders.forEach((l) => {
      const img = SPR.ladder(l.bottom - l.top);
      bg.drawImage(img, Math.round(l.x - (SPR.LADDER_W + 2) / 2), l.top - SPR.LADDER_EXT - 1);
    });
    if (m.room) {
      // 실내 배경은 가장 먼저 (발판 아래)
    }
    if (m.comm) {
      bg.drawImage(SPR.commScreen(m.comm.w, m.comm.h), m.comm.x, m.comm.y);
      // 사진 틀
      bg.fillStyle = '#1d5a3a'; bg.fillRect(m.comm.x + 14, m.comm.y + 22, 68, 76);
      bg.fillStyle = '#0a1a12'; bg.fillRect(m.comm.x + 16, m.comm.y + 24, 64, 72);
    }
    // PLAYER PROFILE 창
    if (m.panel) bg.drawImage(SPR.panel(m.panel.w, m.panel.h), m.panel.x, m.panel.y);
    // 튜토리얼 표지판
    if (m.sign) bg.drawImage(SPR.signImg, m.sign.x, m.sign.y - SPR.signImg.height);

    m.back = back;
    m.front = front;
  }

  World.bake = function () {
    Object.keys(maps).forEach((k) => bakeMap(maps[k]));
  };

  /* 현재 맵 전환 : World.xxx 를 그 맵 값으로 교체 */
  const FIELDS = ['id', 'theme', 'accent', 'W', 'H', 'platforms', 'platformList', 'ladders', 'pipes', 'spawn', 'sign', 'kiwis', 'labels', 'panel', 'bodyTop', 'bodyH', 'comm', 'profile', 'items', 'back', 'front'];
  World.use = function (id) {
    const m = maps[id];
    FIELDS.forEach((f) => { World[f] = m[f]; });
    return m;
  };
  World.totalKiwis = function () {
    return Object.keys(maps).reduce((a, k) => a + maps[k].kiwis.length, 0);
  };
})();
