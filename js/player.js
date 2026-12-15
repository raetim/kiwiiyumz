'use strict';
/* =========================================================
   PLAYER : kiwiiyum 도트 캐릭터 (원본 이미지 기준, 2/3 크기)
   - 대기 : 원본 이미지를 그대로 도트로 줄인 정면 데이터
   - 걷기/점프 : 확실한 옆모습 / 사다리 : 뒷모습 + 팔 올림 / 아래키 : 엎드리기
   - 브랜드 글자/로고는 넣지 않았습니다
   ========================================================= */
(function () {
  const SPR = window.SPR;
  const cv = PX.canvas, g2 = PX.g;
  const PAL = {
    k: '#121214', c: '#2c2c2e', h: '#36281e', H: '#684e38', s: '#f0b88f',
    g: '#0a0a0a', G: '#5c5c62', m: '#282a22', n: '#182450', N: '#0e1634', B: '#344c8c',
    w: '#e4e4ea', x: '#96969e', p: '#343436', P: '#222224', q: '#4e4e52', o: '#ececf0',
  };
  const OUT = '#08070a';
  // 정면 도트처럼 색이 섞이도록 (같은 자리는 항상 같은 색)
  const hv = (x, y) => ((((x * 73856093) ^ (y * 19349663) ^ (x * y * 83492791)) >>> 0) % 100);
  const texNavy = (x, y) => { const v = hv(x, y); return v < 48 ? 'N' : v < 96 ? 'n' : 'k'; };
  const texHair = (x, y) => { const v = hv(x, y); return v < 45 ? 'h' : v < 80 ? 'k' : v < 90 ? 'g' : 'H'; };
  const RAW = [
    '......qpPkPm......',
    '....pqppcccmmg....',
    '...PPpPPPmmmmPk...',
    '...gkPPpcmmmmkkk..',
    '...kcgggggggkPkk..',
    '..gkcggwwwggkPkkg.',
    '..gkkkkkkkkkkkkkg.',
    '..ggppccmPPgkgkgg.',
    '.mmpgggggPPPkggkg.',
    'kgggkkhhkhggkkgkg.',
    'xhkhkHHhkhhhkhkhwG',
    'qhhhkmkHssmHkhhkhx',
    'wkhgPkgggkPkghhkhx',
    'wkhhkggghgkkghhkhG',
    'hhkhhmmccmPPHhkkwG',
    'phkggkmmmmPkHkgkgx',
    '.xkgggkmmmkkggkko.',
    '.GwwNNggsgggNNGx..',
    '...GxNnNssNNkGx...',
    '...GnnNNNNNNnNGG..',
    '..qnNnnNNcnnnNGG..',
    '..GnNnnnnpnnnNxG..',
    '.GGNNnnnNnnnnNNG..',
    '.GxNNNnnNNnnNNNxG.',
    '.xxNgNnnNnnnNNNxx.',
    '.GxwNNnNNNNnNNGGk.',
    '.GwwNNnnNnnnNwxNg.',
    '.xNGNnnnNnnnNNNN..',
    '...kNNNNNNNNNgk...',
    '...NkkNNNNNNkkx...',
    '...wNNNNNNNNNxx...',
    '...oowwwwxwwwwG...',
    '...qkPowwwookkg...',
    '...ccpckkPkcpPx...',
    '...PpppPcPpppPk...',
    '...cpppckPpppPw...',
    '...mpppPPcpppPw...',
    '...mpppPPpppcPw...',
    '..kcppcPPpppcPk...',
    '..kpppPPPcppmPP...',
    '..kpppPPPPcppPPk..',
    '..kppppPPPpppcPk..',
    '..ppkkPckPPkPPPP..',
    '..ckpcckkPkppckP..',
    '..PPPpkPkPPpkkkg..',
    '..kPgPkPkkggkPkg..',
    '...qPPkkkkkPPgk...',
    '...GGmgg.Ggggg....'
  ];
  const W = RAW[0].length, H = RAW.length;
  const CWD = 52, CHT = 52, PADY = 2, OX = (CWD - W) >> 1;   // 모든 프레임 공통 캔버스
  const HEAD_END = 16, ARM_A = 17, ARM_B = 30, HEM_A = 31, HEM_B = 32, LEG_A = 33, MID = 8;

  // 원본 가장자리의 흰/회색 번짐 정리
  const ROWS = RAW.map((r, y) => {
    if (y >= HEM_A && y <= HEM_B) return r;
    let o = '';
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      const edge = ch !== '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const rr = RAW[y + dy]; return !rr || !rr[x + dx] || rr[x + dx] === '.';
      });
      const lite = 'woxGqo'.includes(ch);
      if (lite && y >= 9 && y <= HEAD_END && (x <= 1 || x >= W - 2)) o += 'h';           // 머리 옆 흰점 제거
      else if (lite && y >= 1 && y <= 8 && (x <= 2 || x >= W - 3)) o += 'c';
      else if (lite && y >= 17 && y <= 18 && (x <= 2 || x >= W - 3)) o += 'N';
      else if (edge && y <= HEAD_END && 'woxGq'.includes(ch)) o += 'h';
      else if (edge && y > HEAD_END && y < HEM_A && 'xGqwo'.includes(ch)) o += 'N';
      else if (edge && y >= LEG_A && 'wxGqo'.includes(ch)) o += 'P';
      else o += ch;
    }
    return o;
  });

  function newC() { const c = cv(CWD, CHT); return [c, g2(c)]; }
  const ol = (c) => PX.outline(c, OUT);
  const both = (c) => ({ r: c, l: PX.flip(c) });

  // 정면 데이터에서 영역을 떼어 옮겨 그림
  function compose(rows, parts) {
    const [c, g] = newC();
    for (const [x0, x1, y0, y1, dx, dy] of parts) {
      for (let y = y0; y <= y1; y++) {
        const r = rows[y]; if (!r) continue;
        for (let x = x0; x <= x1; x++) {
          const ch = r[x]; if (!ch || ch === '.') continue;
          g.fillStyle = PAL[ch];
          g.fillRect(x + dx + OX, y + dy + PADY, 1, 1);
        }
      }
    }
    return c;
  }

  // ---------- 옆모습 : 정면과 같은 폭/질감, 얼굴만 오른쪽으로 돌리고 챙을 앞으로 ----------
  const SIDE = (() => {
    const pad = 4;
    const rows = ROWS.map((r) => r.split('').concat(Array(pad).fill('.')));
    for (let y = 9; y <= HEAD_END; y++) {                      // 얼굴(이마/선글라스/마스크)을 오른쪽으로 3칸
      const blk = rows[y].slice(3, 12);
      for (let x = 3; x < 6; x++) rows[y][x] = (rows[y][2] !== '.' ? rows[y][2] : 'h');
      for (let i = 0; i < blk.length; i++) rows[y][6 + i] = blk[i];
    }
    for (let y = 3; y <= 8; y++) {                             // 모자도 앞쪽으로 약간
      const blk = rows[y].slice(3, 14);
      for (let i = 0; i < blk.length; i++) rows[y][5 + i] = blk[i];
    }
    for (let y = 3; y <= 8; y++) {                             // 모자 라벨은 얼굴을 따라 앞쪽(오른쪽) 가장자리로
      const xs = [];
      for (let x = 0; x < rows[y].length; x++) if (rows[y][x] === 'w' || rows[y][x] === 'o') xs.push(x);
      xs.forEach((x) => { rows[y][x] = 'g'; });
      xs.slice(0, 3).forEach((x) => { if (rows[y][x + 4] && rows[y][x + 4] !== '.') rows[y][x + 4] = 'w'; });
    }
    for (let x = 14; x < W + pad; x++) { rows[7][x] = 'k'; rows[8][x] = x > 15 ? 'P' : rows[8][x]; }  // 챙
    for (let y = 45; y < H; y++) {                             // 신발 앞코
      let lc = rows[y].length - 1; while (lc > 0 && rows[y][lc] === '.') lc--;
      for (let x = lc + 1; x <= lc + 3 && x < rows[y].length; x++) rows[y][x] = y === H - 1 ? 'o' : 'k';
    }
    return rows.map((r) => r.join(''));
  })();
  const SIDE_FREE = SIDE.map((r, y) => (y >= 17 && y <= 30)
    ? r.split('').map((ch, x) => {
      if (ch === '.') return ch;
      if (x <= 2 || (x >= 15 && x < W)) return '.';                         // 몸 옆에 붙은 팔은 완전히 지움 (덮지 않음)
      return 'wxGqo'.includes(ch) ? texNavy(x, y) : ch;                     // 몸통 안쪽 흰 줄도 지움
    }).join('') : r);
  const SW = SIDE[0].length, SOX = (CWD - SW) >> 1;
  function buildSide(o) {
    const [c, g] = newC();
    const B = o.bob || 0;
    const put = (src, x0, x1, y0, y1, dx, dy, shear, lift, ox) => {
      for (let y = y0; y <= y1; y++) {
        const t = shear ? (y - LEG_A) / (H - 1 - LEG_A) : 0;
        const sx = Math.round(shear * t);
        const ly = (lift && y >= 45) ? lift : 0;
        for (let x = x0; x <= x1; x++) {
          const ch = src[y][x]; if (!ch || ch === '.') continue;
          g.fillStyle = PAL[ch]; g.fillRect(x + dx + sx + ox, y + dy + ly + PADY, 1, 1);
        }
      }
    };
    // 머리 + 몸통 + 엉덩이 (위쪽은 한 덩어리)
    put(o.free ? SIDE_FREE : SIDE, 0, SW - 1, 0, LEG_A + 1, 0, B, 0, 0, SOX);
    if (o.free) {                                              // 점프 : 스타듀밸리처럼 어깨에서 내려오는 팔 + 손 (주머니에서 뺌)
      const P1 = (x, y, ch) => { g.fillStyle = PAL[ch]; g.fillRect(x + SOX, y + PADY + B, 1, 1); };
      const limb = (x0, dirx) => {
        let hx = x0;
        for (let k = 0; k < 10; k++) {
          const x = x0 + dirx * Math.floor(k / 3), y = 18 + k;
          P1(x, y, hv(x, y) < 25 ? 'x' : 'w'); P1(x + 1, y, texNavy(x + 1, y)); P1(x + 2, y, hv(x + 2, y) < 25 ? 'x' : 'w');
          hx = x;
        }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) P1(hx + i, 28 + j, (j === 2 && i !== 1) ? 'P' : 's');
      };
      limb(11, 1);                                             // 앞쪽 팔 (앞으로 약간)
      limb(3, -1);                                             // 뒤쪽 팔 (뒤로 약간)
    }
    // 다리 : 엉덩이에서 발끝으로 갈수록 휘어지는 두 다리 (뒷다리 -> 앞다리)
    put(ROWS, 2, 8, LEG_A + 2, H - 1, 0, 0, o.bx, o.by, SOX);
    const toe = (x0) => {
      for (let y = 45; y < H; y++) {
        for (let k = 0; k < 3; k++) {
          g.fillStyle = PAL[y === H - 1 ? 'o' : 'k'];
          g.fillRect(x0 + k + SOX + o.fx, y + (o.fy || 0) + PADY, 1, 1);
        }
      }
    };
    put(ROWS, 9, 15, LEG_A + 2, H - 1, 0, 0, o.fx, o.fy, SOX);
    toe(16);
    return ol(c);
  }

  // ---------- 뒷모습 (사다리) : 정면 도트에서 앞면 요소를 지우고 팔을 올림 ----------
  const BACK = ROWS.map((r, y) => {
    let o = '';
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (y >= 31 && y <= 32 && x >= 3 && x <= 14) o += (y === 32 && (x === 3 || x === 14)) ? 'x' : 'w';   // 밑단 띠 : 좌우 똑같이
      else if (y >= 6 && y <= 8 && ch !== '.' && 'kPgGp'.includes(ch)) o += 'c';             // 챙 그림자 제거
      else if (y <= 8 && 'woxG'.includes(ch)) o += 'c';
      else if (y >= 17 && y < HEM_A && x >= 3 && x <= 14 && ch !== '.') o += texNavy(x, y);   // 지퍼/주머니 없이 정면 후드 질감
      else if (y >= 9 && y <= HEAD_END && x >= 3 && x <= 14 && ch !== '.') o += texHair(x, y);
      else if (y > HEAD_END && y < HEM_A && (x <= 2 || x >= 15)) o += '.';   // 주머니 팔 제거
      else if (y > HEAD_END && y < HEM_A && ch !== '.' && !'nNB'.includes(ch)) o += texNavy(x, y);
      else o += ch;
    }
    return o;
  });
  function buildBack(o) {
    const c = compose(BACK, [
      [0, W - 1, LEG_A, LEG_A + 1, 0, 0],             // 엉덩이는 고정
      [0, MID, LEG_A + 2, H - 1, 0, o.ll],            // 다리 (들어올려도 밑단 띠를 가리지 않게 먼저 그림)
      [MID + 1, W - 1, LEG_A + 2, H - 1, 0, o.lr],
      [0, W - 1, ARM_A, HEM_B, 0, 0],                 // 상의 + 밑단 흰 띠 (항상 좌우 똑같이)
      [0, W - 1, 0, HEAD_END + 0, 0, 0],
    ]);
    const g = c.getContext('2d');
    const arm = (x, top, dir) => {
      const L = 22 - top;
      const px = (xx, yy, ch) => { g.fillStyle = PAL[ch]; g.fillRect(xx + OX, yy + PADY, 1, 1); };
      for (let yy = top; yy < top + L; yy++) for (let xx = x; xx < x + 4; xx++) {
        const edge = (xx === x || xx === x + 3) && yy > top;
        px(xx, yy, edge ? (hv(xx, yy) < 22 ? 'x' : 'w') : texNavy(xx, yy));          // 양쪽 흰 줄 + 후드 질감
      }
      for (let yy = 17; yy < 21; yy++) for (let k = 0; k < 3; k++) px(dir > 0 ? x + 3 + k : x - 2 + k, yy, texNavy(x + k, yy));
      for (let k = 0; k < 4; k++) { px(x + k, top - 3, 's'); px(x + k, top - 2, 's'); px(x + k, top - 1, k === 0 || k === 3 ? 'P' : 's'); }
    };
    arm(-1, o.al, 1); arm(15, o.ar, -1);
    return ol(c);
  }

  // ---------- 엎드리기 (옆모습, 오른쪽을 봄) ----------
  function buildProne() {
    // 엎드린 모습 : 등을 위로, 척추가 일직선. 팔은 몸 옆에 붙이고(몸통 두께 18), 머리는 옆모습을 눕혀 이어 붙임
    const [c, g] = newC();
    const ox = (CWD - H) >> 1, base = PADY + H;
    for (let y = 17; y < H; y++) for (let x = 0; x < W; x++) {
      let ch = BACK[y][x];
      if (ch === '.' && y >= 17 && y <= 30 && x >= 0 && x < W) ch = texNavy(x, y);   // 팔 자리를 몸통으로 채움
      if (ch === '.') continue;
      g.fillStyle = PAL[ch]; g.fillRect(ox + (H - 1 - y), base - W + x, 1, 1);
    }
    const HH = HEAD_END + 1, HW = 19;                              // 머리 : 챙 끝은 잘라서 몸과 같은 두께
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const ch = SIDE[y][x]; if (!ch || ch === '.') continue;
      g.fillStyle = PAL[ch]; g.fillRect(ox + (H - 1 - 17) + 1 + (HH - 1 - y), base - HW + x, 1, 1);
    }
    return ol(c);
  }

  // 표지판용 작은 점프 그림 : 점프 프레임을 1/2 로 줄임
  SPR.miniJump = function () {
    const src = buildSide({ bx: -3, by: -2, fx: 3, fy: -3, bob: 0, free: true });
    const sx = OX - 8, sw = 34, sh = 52;
    const out = cv(sw >> 1, sh >> 1), og = g2(out);
    og.imageSmoothingEnabled = false;
    og.drawImage(src, sx, 0, sw, sh, 0, 0, sw >> 1, sh >> 1);
    return out;
  };

  SPR.buildPlayer = function () {
    const P = (SPR.player = {});
    P.idle = [ol(compose(ROWS, [[0, W - 1, 0, H - 1, 0, 0]])),
              ol(compose(ROWS, [[0, W - 1, 0, 30, 0, 1], [0, W - 1, 31, H - 1, 0, 0]]))];
    P.prone = [both(buildProne())];
    const N = { bx: 0, by: 0, fx: 0, fy: 0 };
    P.walk = [
      { bx: -3, by: 0, fx: 3, fy: 0, bob: 0 },
      { bx: 0, by: -2, fx: 0, fy: 0, bob: 1 },
      { bx: 3, by: 0, fx: -3, fy: 0, bob: 0 },
      { bx: 0, by: 0, fx: 0, fy: -2, bob: 1 },
    ].map((o) => both(buildSide(o)));
    P.jump = [both(buildSide({ bx: -3, by: -2, fx: 3, fy: -3, bob: 0, free: true }))];
    P.climb = [buildBack({ al: 6, ar: 12, ll: -2, lr: 0 }), buildBack({ al: 12, ar: 6, ll: 0, lr: -2 })];
    SPR.playerAnchor = { x: OX + (W >> 1), y: PADY + H };
  };
})();
