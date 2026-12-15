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

  // ---------- 옆모습 (오른쪽을 봄) : 정면과 같은 폭/두께 ----------
  function buildSide(o) {
    const [c, g] = newC();
    const B = o.bob || 0;
    const R = (x, y, w, h, col) => { g.fillStyle = PAL[col]; g.fillRect(x + OX, y + PADY, w, h); };
    const leg = (x, w, dy, dark) => {
      R(x, LEG_A + dy, w, 12, dark ? 'P' : 'p');
      R(x, LEG_A + dy, 1, 12, dark ? 'c' : 'q');
      R(x + 4, LEG_A + 4 + dy, 1, 7, dark ? 'k' : 'P');
      R(x - 1, 45 + dy, w + 2, 3, 'k'); R(x - 1, 45 + dy, 5, 1, 'q'); R(x - 1, 47 + dy, w + 2, 1, 'o');
    };
    R(2, LEG_A, 14, 3, 'p');
    leg(2 + o.bx, 9, o.by, true);
    leg(6 + o.fx, 10, o.fy, false);
    // 몸통
    R(2, 17 + B, 14, 14 - B, 'n'); R(1, 17 + B, 3, 5, 'N'); R(3, 17 + B, 11, 1, 'B');
    R(2, 31, 14, 1, 'w'); R(2, 32, 14, 1, 'x');
    // 팔 (주머니에 손) : 흰 줄 3개
    const a = o.arm || 0;
    R(5 + a, 18 + B, 8, 12, 'n');
    R(5 + a, 18 + B, 1, 12, 'w'); R(8 + a, 18 + B, 1, 12, 'w'); R(11 + a, 18 + B, 1, 12, 'w');
    R(7 + a, 28 + B, 4, 2, 'N');
    // 머리 : 뒤로 풍성한 곱슬머리
    R(0, 8 + B, 11, 9, 'h');
    R(0, 11 + B, 3, 1, 'H'); R(2, 14 + B, 4, 1, 'H'); R(4, 9 + B, 4, 1, 'H'); R(7, 13 + B, 3, 1, 'H');
    // 얼굴 옆 : 선글라스 / 마스크
    R(10, 9 + B, 6, 8, 's');
    R(9, 9 + B, 8, 3, 'g'); R(10, 9 + B, 4, 1, 'G');
    R(3, 10 + B, 7, 1, 'g');
    R(16, 12 + B, 1, 1, 's');
    R(8, 12 + B, 8, 5, 'm'); R(9, 13 + B, 5, 1, 'P');
    R(9, 9 + B, 6, 1, 'h');
    // 모자 : 큰 둥근 모자 + 앞으로 나온 챙
    R(3, 0 + B, 11, 1, 'c'); R(1, 1 + B, 14, 6, 'c'); R(4, 1 + B, 6, 1, 'p');
    R(0, 6 + B, 3, 2, 'k');
    R(11, 7 + B, 9, 2, 'k'); R(12, 7 + B, 7, 1, 'P');
    return ol(c);
  }

  // ---------- 뒷모습 (사다리) : 팔을 위로 올려 잡음 ----------
  function buildBack(o) {
    const [c, g] = newC();
    const R = (x, y, w, h, col) => { g.fillStyle = PAL[col]; g.fillRect(x + OX, y + PADY, w, h); };
    R(2, 33, 14, 3, 'p');
    R(2, 33 + o.ll, 7, 12, 'p'); R(2, 33 + o.ll, 1, 12, 'q');
    R(1, 45 + o.ll, 8, 3, 'k'); R(1, 47 + o.ll, 8, 1, 'o');
    R(9, 33 + o.lr, 7, 12, 'p'); R(15, 33 + o.lr, 1, 12, 'P');
    R(9, 45 + o.lr, 8, 3, 'k'); R(9, 47 + o.lr, 8, 1, 'o');
    R(8, 36, 2, 8, 'P');
    R(2, 17, 14, 14, 'n'); R(5, 17, 8, 3, 'N'); R(3, 17, 12, 1, 'B');
    R(2, 31, 14, 1, 'w'); R(2, 32, 14, 1, 'x');
    const arm = (x, top) => {
      R(x, top, 3, 24 - top, 'n');
      R(x, top, 1, 24 - top, 'w'); R(x + 2, top, 1, 24 - top, 'w');
      R(x, top - 2, 3, 2, 's');
    };
    arm(0, o.al); arm(15, o.ar);
    R(1, 8, 16, 9, 'h');
    R(4, 12, 2, 1, 'H'); R(11, 10, 3, 1, 'H'); R(7, 14, 3, 1, 'H'); R(14, 13, 2, 1, 'H'); R(3, 15, 3, 1, 'H');
    R(3, 0, 12, 1, 'c'); R(2, 1, 14, 7, 'c'); R(9, 0, 1, 7, 'P'); R(4, 1, 4, 1, 'p');
    R(1, 7, 16, 1, 'k');
    return ol(c);
  }

  // ---------- 엎드리기 (옆모습, 오른쪽을 봄) ----------
  function buildProne() {
    const [c, g] = newC();
    const ox = (CWD - 44) >> 1, oy = PADY + H - 16;
    const R = (x, y, w, h, col) => { g.fillStyle = PAL[col]; g.fillRect(x + ox, y + oy, w, h); };
    // 신발
    R(0, 10, 7, 5, 'k'); R(0, 10, 3, 1, 'q'); R(0, 14, 7, 1, 'o');
    // 바지
    R(6, 5, 12, 10, 'p'); R(6, 5, 12, 1, 'q'); R(6, 9, 12, 1, 'P'); R(12, 10, 1, 5, 'P');
    // 후드 밑단 (흰 띠)
    R(18, 4, 2, 11, 'w'); R(19, 4, 1, 11, 'x');
    // 상체
    R(20, 3, 12, 12, 'n'); R(20, 3, 12, 1, 'B');
    R(21, 8, 10, 1, 'w'); R(21, 10, 10, 1, 'w'); R(21, 12, 10, 1, 'w'); // 소매 줄
    // 머리 : 머리카락 + 모자 + 선글라스 + 마스크
    R(31, 4, 9, 10, 'h'); R(33, 5, 3, 1, 'H'); R(32, 11, 3, 1, 'H');
    R(36, 6, 6, 3, 'g'); R(37, 6, 3, 1, 'G');
    R(35, 9, 7, 5, 'm'); R(37, 10, 3, 1, 'P');
    R(42, 8, 1, 1, 's'); R(36, 9, 1, 2, 's');
    R(30, 0, 11, 6, 'c'); R(32, 1, 5, 1, 'p'); R(29, 4, 3, 2, 'k');
    R(38, 5, 6, 2, 'k');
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
