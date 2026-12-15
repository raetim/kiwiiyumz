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

  // ---------- 옆모습 (오른쪽을 봄) ----------
  function buildSide(o) {
    const [c, g] = newC();
    const bob = o.bob || 0;
    const R = (x, y, w, h, col, dy) => { g.fillStyle = PAL[col]; g.fillRect(x + OX, y + PADY + (dy || 0), w, h); };
    // 뒷다리 -> 앞다리 순서
    const leg = (dx, dy, dark) => {
      const pc = dark ? 'P' : 'p';
      R(4 + dx, LEG_A + dy, 8, 12, pc);
      R(4 + dx, LEG_A + dy, 1, 12, dark ? 'c' : 'q');
      R(8 + dx, LEG_A + 4 + dy, 1, 7, dark ? 'k' : 'P');
      R(3 + dx, 45 + dy, 11, 3, 'k');
      R(3 + dx, 45 + dy, 5, 1, 'q');
      R(3 + dx, 47 + dy, 11, 1, 'o');
    };
    R(3, LEG_A, 10, 3, 'p');
    leg(o.bx, o.by, true);
    leg(o.fx, o.fy, false);
    // 몸통 (bob 만큼 내려감)
    const B = bob;
    R(3, 17 + B, 10, 14 - B, 'n');
    R(2, 17 + B, 3, 4, 'N');             // 후드 뒤
    R(4, 17 + B, 8, 1, 'B');
    R(3, 31, 11, 1, 'w'); R(3, 32, 11, 1, 'x'); R(3, 31, 1, 2, 'x');
    // 팔 (주머니에 손) : 흰 줄 3개
    const a = o.arm || 0;
    R(6 + a, 18 + B, 5, 12, 'n');
    R(6 + a, 18 + B, 1, 12, 'w'); R(8 + a, 18 + B, 1, 12, 'w'); R(10 + a, 18 + B, 1, 12, 'w');
    R(7 + a, 28 + B, 3, 2, 'N');
    // 머리 : 뒤통수 머리카락
    R(1, 8 + B, 9, 9, 'h');
    R(1, 11 + B, 3, 1, 'H'); R(2, 14 + B, 4, 1, 'H'); R(4, 9 + B, 3, 1, 'H');
    R(0, 12 + B, 2, 4, 'h');
    // 얼굴 옆
    R(9, 9 + B, 5, 8, 's');
    R(8, 9 + B, 7, 3, 'g'); R(9, 9 + B, 3, 1, 'G');  // 선글라스
    R(3, 10 + B, 6, 1, 'g');                         // 다리
    R(14, 12 + B, 1, 1, 's');                        // 코
    R(7, 12 + B, 7, 5, 'm'); R(8, 13 + B, 4, 1, 'P'); // 마스크
    R(8, 9 + B, 5, 1, 'h');                          // 앞머리
    // 모자 : 둥근 머리 + 앞으로 튀어나온 챙
    R(3, 0 + B, 9, 1, 'c'); R(2, 1 + B, 11, 6, 'c'); R(4, 1 + B, 5, 1, 'p');
    R(1, 6 + B, 3, 2, 'k');
    R(10, 7 + B, 8, 2, 'k'); R(11, 7 + B, 6, 1, 'P');
    return ol(c);
  }

  // ---------- 뒷모습 (사다리) : 팔을 위로 올려 잡음 ----------
  function buildBack(o) {
    const [c, g] = newC();
    const R = (x, y, w, h, col) => { g.fillStyle = PAL[col]; g.fillRect(x + OX, y + PADY, w, h); };
    const legs = (lx, ly) => {
      R(3 + lx, 33 + ly, 6, 12, 'p'); R(3 + lx, 33 + ly, 1, 12, 'q');
      R(2 + lx, 45 + ly, 7, 3, 'k'); R(2 + lx, 47 + ly, 7, 1, 'o');
    };
    R(3, 33, 12, 3, 'p');
    legs(0, o.ll);
    R(9, 33 + o.lr, 6, 12, 'p'); R(14, 33 + o.lr, 1, 12, 'P');
    R(9, 45 + o.lr, 7, 3, 'k'); R(9, 47 + o.lr, 7, 1, 'o');
    R(8, 36, 2, 8, 'P');
    R(3, 17, 12, 14, 'n'); R(6, 17, 6, 3, 'N'); R(4, 17, 10, 1, 'B');
    R(3, 31, 12, 1, 'w'); R(3, 32, 12, 1, 'x');
    // 올린 팔 (흰 줄 3개) + 손
    const arm = (x, top) => {
      R(x, top, 3, 24 - top, 'n');
      R(x, top, 1, 24 - top, 'w'); R(x + 2, top, 1, 24 - top, 'w');
      R(x, top - 2, 3, 2, 's');
    };
    arm(0, o.al); arm(15, o.ar);
    // 머리 : 뒤통수 머리카락 + 모자
    R(2, 8, 14, 9, 'h');
    R(4, 12, 2, 1, 'H'); R(10, 10, 3, 1, 'H'); R(7, 14, 3, 1, 'H'); R(13, 13, 2, 1, 'H'); R(3, 15, 3, 1, 'H');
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
