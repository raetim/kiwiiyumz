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
      if (edge && y <= HEAD_END && 'woxGq'.includes(ch)) o += 'h';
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

  // ---------- 옆모습 : 정면 도트를 좁혀서(2/3 폭) 같은 질감으로 만든 데이터 ----------
  const SIDE = [
    '....hpPm........',
    '..phppcmgg......',
    '..PpPPmmmP......',
    '..gPppmmmkk.....',
    '..cgggggPPk.....',
    '.gcgwwwgPPgg....',
    '.gkkkkkkkkgg....',
    '.ggpcmPkkkkkkkkk',
    'mmggggPPgPPPPPPP',
    'gggkkkhhhgkg....',
    'hhhHHHHhhhhh....',
    'hhhmmmHssHhh....',
    'hhgPPPggPPhh....',
    'hhhgggghgkhh....',
    'hhhhhhmcmPHh....',
    'hhggggmmmPHg....',
    'hhggggmmmkgg....',
    'NNwNgsggNGN.....',
    '..xxnssNGG......',
    '..nnNNNNnGN.....',
    '.NnnnNnnnGN.....',
    '.NnnnnnnnxN.....',
    'NGNnnnnnnNN.....',
    'NxNNnnnnNNxN....',
    'NxggnnnnNNxN....',
    'NxwNnNNnNGGk....',
    'NwwNnnnnwwgg....',
    'NNGnnnnnNNN.....',
    '..NNNNNNgg......',
    '..NkNNNNkN......',
    '..NNNNNNxx......',
    '..owwwwwww......',
    '..qPwwwokg......',
    '..cpckPcpP......',
    '..pppcpppP......',
    '..pppcpppP......',
    '..mppPpppP......',
    '..mppPppcP......',
    '.kppcPppcP......',
    '.kppPPppmP......',
    '.kppPPcppPk.....',
    '.kpppPpppck.....',
    '.ppkccPPPPP.....',
    '.cppckPppcP.....',
    '.PPpPPPpkkg.....',
    '.kggPPggPPgkkk..',
    '..PPkkkPggkkkk..',
    '..Pmggggggoooo..'
  ];
  const SW = SIDE[0].length, SOX = (CWD - SW) >> 1;
  function buildSide(o) {
    const [c, g] = newC();
    const B = o.bob || 0;
    const put = (x0, x1, y0, y1, dx, dy) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const ch = SIDE[y][x]; if (!ch || ch === '.') continue;
        g.fillStyle = PAL[ch]; g.fillRect(x + dx + SOX, y + dy + PADY, 1, 1);
      }
    };
    const SM = 7;
    put(0, SW - 1, 0, LEG_A - 1, 0, B);                 // 머리+몸통
    put(0, SM, LEG_A, H - 1, o.bx, o.by);               // 뒷다리
    put(SM + 1, SW - 1, LEG_A, H - 1, o.fx, o.fy);      // 앞다리
    return ol(c);
  }

  // ---------- 뒷모습 (사다리) : 정면 도트에서 앞면 요소를 지우고 팔을 올림 ----------
  const BACK = ROWS.map((r, y) => {
    let o = '';
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (y <= 8 && 'woxG'.includes(ch)) o += 'c';
      else if (y >= 9 && y <= HEAD_END && x >= 3 && x <= 14 && ch !== '.' && ch !== 'k') o += ((x * 13 + y * 7) % 9 === 0 ? 'H' : 'h');
      else if (y > HEAD_END && y < HEM_A && (x <= 2 || x >= 15)) o += '.';   // 주머니 팔 제거
      else if (y > HEAD_END && y < HEM_A && ch !== '.' && !'nNB'.includes(ch)) o += ((x * 5 + y) % 7 === 0 ? 'N' : 'n');
      else o += ch;
    }
    return o;
  });
  function buildBack(o) {
    const c = compose(BACK, [
      [0, W - 1, 0, HEAD_END + 0, 0, 0],
      [0, W - 1, ARM_A, HEM_B, 0, 0],
      [0, MID, LEG_A, H - 1, 0, o.ll],
      [MID + 1, W - 1, LEG_A, H - 1, 0, o.lr],
    ]);
    const g = c.getContext('2d');
    const arm = (x, top) => {
      g.fillStyle = PAL.n; g.fillRect(x + OX, top + PADY, 3, 24 - top);
      g.fillStyle = PAL.w; g.fillRect(x + OX, top + PADY, 1, 24 - top); g.fillRect(x + 2 + OX, top + PADY, 1, 24 - top);
      g.fillStyle = PAL.s; g.fillRect(x + OX, top - 2 + PADY, 3, 2);
    };
    arm(0, o.al); arm(15, o.ar);
    return ol(c);
  }

  // ---------- 엎드리기 (옆모습, 오른쪽을 봄) ----------
  function buildProne() {
    // 정면 도트를 옆으로 눕혀서(머리가 오른쪽) 같은 질감으로 사용
    const [c, g] = newC();
    const ox = (CWD - H) >> 1, oy = PADY + H - W;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = ROWS[y][x]; if (ch === '.') continue;
      g.fillStyle = PAL[ch]; g.fillRect(H - 1 - y + ox, x + oy, 1, 1);
    }
    return ol(c);
  }

  // 표지판용 작은 점프 그림 : 점프 프레임을 1/2 로 줄임
  SPR.miniJump = function () {
    const src = buildSide({ bx: -3, by: -1, fx: 3, fy: -4, arm: 1, bob: 0 });
    const sx = OX - 2, sw = 22, sh = 52;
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
      Object.assign({}, N, { arm: 0, bob: 0 }),
      { bx: -3, by: 0, fx: 2, fy: -1, arm: 1, bob: 1 },
      Object.assign({}, N, { arm: 0, bob: 0 }),
      { bx: 2, by: -1, fx: -3, fy: 0, arm: -1, bob: 1 },
    ].map((o) => both(buildSide(o)));
    P.jump = [both(buildSide({ bx: -3, by: -1, fx: 3, fy: -4, arm: 1, bob: 0 }))];
    P.climb = [buildBack({ al: 6, ar: 12, ll: -2, lr: 0 }), buildBack({ al: 12, ar: 6, ll: 0, lr: -2 })];
    SPR.playerAnchor = { x: OX + (W >> 1), y: PADY + H };
  };
})();
