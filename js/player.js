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

  // ---------- 옆모습 (오른쪽을 봄) : 직접 그린 측면 도트 ----------
  // 머리 : 앞/옆/뒤가 같은 크기(폭 18, 높이 17)가 되도록 정면 비율을 따름
  // 정면 도트처럼 색이 조금씩 섞이도록 (같은 자리는 항상 같은 색)
  const TEX = { n: ['N', 'B'], p: ['P', 'q'], h: ['k', 'H'], c: ['p', 'k'], P: ['k', 'c'], N: ['n', 'n'] };
  function texR(g, ox, oy) {
    return (x, y, w, h, col) => {
      const alt = TEX[col];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let cc = col;
        if (alt) { const v = (((x + i) * 73856093) ^ ((y + j) * 19349663)) & 15; if (v === 0) cc = alt[0]; else if (v === 1) cc = alt[1]; }
        g.fillStyle = PAL[cc]; g.fillRect(x + i + ox, y + j + oy, 1, 1);
      }
    };
  }

  function drawHead(R) {
    // 뒤통수 곱슬머리
    R(1, 8, 10, 9, 'h');
    R(0, 10, 2, 5, 'h'); R(2, 16, 3, 1, 'h'); R(6, 16, 3, 1, 'h');
    R(2, 9, 3, 1, 'H'); R(1, 12, 2, 1, 'H'); R(4, 14, 3, 1, 'H'); R(7, 11, 2, 1, 'H'); R(5, 16, 1, 1, 'H');
    R(3, 13, 1, 2, 'k'); R(8, 14, 1, 2, 'k'); R(6, 10, 1, 2, 'k');
    // 얼굴 옆 : 이마, 선글라스, 마스크
    R(11, 9, 5, 7, 's');
    R(10, 9, 6, 1, 'h');                                   // 앞머리
    R(9, 10, 8, 3, 'g'); R(10, 10, 4, 1, 'G');             // 선글라스
    R(4, 10, 5, 1, 'g');                                   // 다리
    R(17, 12, 1, 1, 's');                                  // 코
    R(9, 13, 8, 4, 'm'); R(10, 14, 5, 1, 'P'); R(9, 16, 6, 1, 'P'); // 마스크
    // 모자
    R(6, 0, 7, 1, 'c'); R(4, 1, 11, 1, 'c'); R(3, 2, 13, 5, 'c');
    R(6, 1, 5, 1, 'p'); R(5, 2, 3, 1, 'p');
    R(3, 6, 13, 1, 'P'); R(1, 7, 4, 2, 'k');               // 뒤쪽 챙
    R(11, 7, 10, 2, 'k'); R(12, 8, 8, 1, 'P');             // 앞으로 나온 챙
  }

  function drawTorso(R, a, free) {
    R(3, 17, 12, 14, 'n'); R(1, 17, 4, 5, 'N'); R(4, 17, 9, 1, 'B'); R(14, 18, 1, 13, 'N');
    if (free) {                                            // 손을 뺀 상태 : 소매 없이 몸통만
      R(3, 31, 13, 1, 'w'); R(3, 32, 13, 1, 'x');
      return;
    }
    // 소매 (주머니에 손) : 흰 줄 3개
    R(5 + a, 18, 7, 12, 'n'); R(5 + a, 18, 1, 12, 'N'); R(11 + a, 18, 1, 12, 'N');
    R(6 + a, 19, 1, 10, 'w'); R(8 + a, 19, 1, 10, 'w'); R(10 + a, 19, 1, 10, 'w');
    R(5 + a, 29, 7, 2, 'N');
    R(3, 31, 13, 1, 'w'); R(3, 32, 13, 1, 'x');            // 밑단 띠
  }

  function drawLeg(R, x, w, dx, lift, dark) {
    for (let y = 33; y <= 44; y++) {
      const sh = Math.round(dx * (y - 33) / 14);
      R(x + sh, y, w, 1, dark ? 'P' : 'p');
      R(x + sh, y, 1, 1, dark ? 'c' : 'q');
      if (y >= 42) { R(x + sh - 1, y, 1, 1, dark ? 'P' : 'p'); R(x + sh + w, y, 1, 1, dark ? 'P' : 'p'); }
      if (y === 40) R(x + sh + 2, y, w - 4, 1, 'P');
    }
    const sx = dx, sy = lift;
    R(x + sx - 2, 45 + sy, w + 5, 3, 'k');
    R(x + sx - 1, 45 + sy, 4, 1, 'q');
    R(x + sx - 2, 47 + sy, w + 5, 1, 'o');
  }

  function buildSide(o) {
    const [c, g] = newC();
    const B = o.bob || 0;
    const R0 = texR(g, OX, PADY), RB = texR(g, OX, PADY + B);
    R0(3, 33, 12, 3, 'p');
    drawLeg(R0, 3, 8, o.bx, o.by, true);
    drawLeg(R0, 7, 8, o.fx, o.fy, false);
    drawTorso(RB, o.arm || 0, o.free);
    if (o.free) {                                          // 점프 : 손을 주머니에서 빼고 팔을 휘젓는 모습
      const stripe = (x, y, w, h) => RB(x, y, w, h, 'w');
      RB(9, 17, 9, 4, 'n'); RB(9, 17, 9, 1, 'B'); RB(9, 20, 9, 1, 'N'); stripe(10, 18, 7, 1); stripe(10, 19, 7, 1);
      RB(18, 17, 3, 4, 's'); RB(18, 20, 3, 1, 'P');       // 앞으로 뻗은 팔 + 손
      RB(0, 20, 7, 4, 'N'); RB(0, 20, 7, 1, 'n'); stripe(1, 21, 6, 1); stripe(1, 22, 6, 1);
      RB(-3, 21, 3, 4, 's'); RB(-3, 24, 3, 1, 'P');       // 뒤로 젖힌 팔 + 손
    }
    drawHead(RB);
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
    const arm = (x, top, dir) => {
      const X = x + OX, T = top + PADY, L = 24 - top;
      g.fillStyle = PAL.n; g.fillRect(X, T, 4, L);
      g.fillStyle = PAL.N; g.fillRect(dir > 0 ? X : X + 3, T, 1, L);
      g.fillStyle = PAL.x; g.fillRect(dir > 0 ? X + 3 : X, T + 2, 1, L - 2);
      g.fillStyle = PAL.B; g.fillRect(X + 1, T + 1, 2, 1);
      g.fillStyle = PAL.n; g.fillRect(dir > 0 ? X + 3 : X - 2, 17 + PADY, 3, 4);   // 어깨 연결
      g.fillStyle = PAL.s; g.fillRect(X, T - 3, 4, 3);                              // 사다리를 잡은 손
      g.fillStyle = PAL.P; g.fillRect(X, T - 1, 4, 1);
    };
    arm(-1, o.al, 1); arm(15, o.ar, -1);
    return ol(c);
  }

  // ---------- 엎드리기 (옆모습, 오른쪽을 봄) ----------
  function buildProne() {
    // 엎드린 모습(옆에서 본 모습) : 몸은 수평, 머리는 바닥에 가깝게 앞을 봄
    const [c, g] = newC();
    const ox = 3, G = PADY + H - 12;               // G : 몸 윗면
    const R = texR(g, ox, G);
    // 신발 (밑창이 위를 향함)
    R(0, 1, 7, 10, 'k'); R(0, 1, 1, 10, 'o'); R(1, 2, 4, 1, 'q');
    // 바지
    R(7, 0, 15, 12, 'p'); R(7, 0, 15, 1, 'q'); R(7, 6, 15, 1, 'P'); R(14, 7, 1, 5, 'P'); R(10, 2, 1, 4, 'P');
    // 밑단 띠
    R(22, 0, 2, 12, 'w'); R(23, 0, 1, 12, 'x');
    // 후드 몸통 + 소매 (줄 3개가 몸 방향으로)
    R(24, 0, 12, 12, 'n'); R(24, 0, 12, 1, 'B'); R(24, 11, 12, 1, 'N');
    R(26, 2, 9, 1, 'w'); R(26, 4, 9, 1, 'w'); R(26, 6, 9, 1, 'w');
    R(26, 7, 9, 4, 'N'); R(26, 8, 8, 3, 'n');
    // 머리 : 몸과 일직선으로 앞을 봄 (목이 꺾이지 않게 낮게)
    const H0 = 36;
    const Rh = texR(g, H0 + ox - 4, G - 1);
    Rh(1, 6, 10, 9, 'h'); Rh(0, 8, 2, 5, 'h'); Rh(2, 9, 3, 1, 'H'); Rh(4, 12, 3, 1, 'H');
    Rh(11, 6, 5, 7, 's'); Rh(10, 6, 6, 1, 'h');
    Rh(9, 7, 8, 3, 'g'); Rh(10, 7, 4, 1, 'G'); Rh(17, 9, 1, 1, 's');
    Rh(9, 10, 8, 3, 'm'); Rh(10, 11, 5, 1, 'P');
    Rh(3, 0, 13, 6, 'c'); Rh(5, 0, 8, 1, 'p'); Rh(3, 5, 13, 1, 'P'); Rh(1, 4, 3, 2, 'k');
    Rh(11, 5, 9, 2, 'k');
    return ol(c);
  }

  // 표지판용 작은 점프 그림 : 점프 프레임을 1/2 로 줄임
  SPR.miniJump = function () {
    const src = buildSide({ bx: -3, by: -2, fx: 3, fy: -3, bob: 0, free: true });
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
