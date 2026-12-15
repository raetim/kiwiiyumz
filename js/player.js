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

  const VIEW = {
  "walk0": [
   "....PPPkPPP.......",
   "..PPqqqkPPPPP.....",
   ".PPqqqqqPPPPPP....",
   ".PPPqqqkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   "..PPPPPkPPPPP.....",
   "PP.PPPPPPPPPPPPPPP",
   "hPhhhhhhhPPPPPPPPP",
   "hhhkhhhhhhhsss....",
   "hhHHhhhhhhGHHgg...",
   "hHHHhhhgkgggggg...",
   "hhhhkhhHhhhhhhg...",
   "hhhhHHhHhmmmmmm...",
   "hhHHHHhhhmmmmmm...",
   "hhhhhhkhhmppmmm...",
   "hhhhhhhhhhmmmm....",
   "..NhhhhhhhnnBB....",
   "..NNNNnxnnxnnn....",
   "..NNNNnonxwnnB....",
   "..NNNNnonwonnn....",
   "....nnnonxonnn....",
   "....nnnnnwonnn....",
   "....nnnnnxnnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnNNNNNNnn....",
   "....nnNNNNNNnn....",
   "....oooooooooo....",
   "....oooooooooo....",
   "....xxxxxxxxxx....",
   "....pppppppppp....",
   "....pPPPGppppp....",
   "...kpPPPPppppp....",
   "...pPPPPPGpppp....",
   "...pPPPPPqppppp...",
   "...pPPPPPGppppp...",
   "..cpPPPP.Pppppp...",
   "..kPPPkP.pGppppP..",
   "..pPPPPP.PGPpppp..",
   ".PPPPPPP..PPPppp..",
   ".PPPPkPP..PpPppp..",
   ".PPPPPPP..cPPpppP.",
   "kkkkkkkk.kkkkkkkkk",
   "kkkkkkkkkkkkkkkkkk",
   "PPPPPPPPPPPPPPPPPP"
  ],
  "walk1": [
   "..................",
   "...PPPPkPPPP......",
   "..PqqqqpPPPPP.....",
   ".PPqqqqpPPPPPP....",
   ".PPPPqPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   "..PPPPPkPPPPP.....",
   "...PPPPkPPPPPpPc..",
   "PP..hPPPPPPPPPPPP.",
   "hhhhhhhhhhPssP....",
   "hhhkhhhhhhssss....",
   "hhHHgggggkGGGgg...",
   "hHHHhhhHhgggggg...",
   "hhhhkhhHhmmmmmm...",
   "hhkhHHhhhmmmmmm...",
   "hhHHhHhhhmmmmmm...",
   "hhhhhhhhhmppmm....",
   ".hhhhhhhhhBBBB....",
   "..Nhhhhhnnnnnn....",
   "..NNNNnxnownnn....",
   "..NNNNnonxxnnn....",
   "...NNnnonxonnn....",
   "....nnnnnxonnn....",
   "....nnnnnxnnnn....",
   "....nnnnnonnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnNNNNNNnn....",
   "....nnNNNNNNnn....",
   "....oooooooooo....",
   "....oooooooooo....",
   "....xxxxxxxxxx....",
   "....pppppppppp....",
   "....pPPPqpppp.....",
   "....pPPPqpppp.....",
   "....kPPPqpppp.....",
   "....pPPPqppppp....",
   "....pPPPqppppp....",
   "....pPPPGpcppp....",
   "....cPkPGpPppp....",
   "....cPPpGpPppp....",
   "....cPPPqpPppp....",
   "....pPPpppPppp....",
   "....PPPPPPPcpP....",
   "....pPkkkkkkkkk...",
   "...PPPkkkkkkkkkkk.",
   "...kPPPPPPPPPPPPP."
  ],
  "walk2": [
   "....PPPkPPP.......",
   "..PPqqqkPPPPP.....",
   ".PPqqqqqPPPPPP....",
   ".PPPqqqkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   "..PPPPPkPPPPP.....",
   "PP.PPPPPPPPPPPPPPP",
   "hPhhhhhhhPPPPPPPPP",
   "hhhkhhhhhhhsss....",
   "hhHHhhhhhhGHHgg...",
   "hHHHhhhgkgggggg...",
   "hhhhkhhHhhhhhhg...",
   "hhhhHHhHhmmmmmm...",
   "hhHHHHhhhmmmmmm...",
   "hhhhhhkhhmppmmm...",
   "hhhhhhhhhhmmmm....",
   "..NhhhhhhhnnBB....",
   "..NNNNnxnnxnnn....",
   "..NNNNnonxwnnn....",
   "..NNNNnonwonnn....",
   "....nnnonxonnn....",
   "....nnnnnwonnn....",
   "....nnnnnxnnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnNNNNNNnn....",
   "....nnNNNNNNnn....",
   "....oooooooooo....",
   "....oooooooooo....",
   "....xxxxxxxxxx....",
   "....pppppppppp....",
   "....pPPpGpppp.....",
   ".....pPpppppp.....",
   ".....pPGppppp.....",
   ".....pPqppppp.....",
   ".....ppGpppp......",
   ".....Ppppppp......",
   ".....PqpppPp......",
   "......Pppppp......",
   ".....PpppPpp......",
   ".....Ppppppp......",
   ".....cppPPpPP.....",
   "....kkkkkkkkkk....",
   "....kkkkkkkkkkkk..",
   "....PPPPPPPPPPPP.."
  ],
  "walk3": [
   "..................",
   "...PPPPkPPPP......",
   "..PqqqqpPPPPP.....",
   ".PPqqqqpPPPPPP....",
   ".PPPPqPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   "..PPPPPkPPPPP.....",
   "...PPPPkPPPPPpPc..",
   "PP..hPPPPPPPPPPPP.",
   "hhhhhhhhhhPssP....",
   "hhhkhhhhhhssss....",
   "hhHHgggggkGGGgg...",
   "hHHHhhhHhgggggg...",
   "hhhhkhhHhmmmmmm...",
   "hhkhHHhhhmmmmmm...",
   "hhHHhHhhhmmmmmm...",
   "hhhhhhhhhmppmm....",
   ".hhhhhhhhhBBBB....",
   "..Nhhhhhnnnnnn....",
   "..NNNNnxnownnn....",
   "..NNNNnonxxnnn....",
   "...NNnnonxonnn....",
   "....nnnnnxonnn....",
   "....nnnnnxnnnn....",
   "....nnnnnonnnn....",
   "....nnnnnBnnnn....",
   "....nnnnnBnnnn....",
   "....nnNNNNNNnn....",
   "....nnNNNNNNnn....",
   "....oooooooooo....",
   "....oooooooooo....",
   "....xxxxxxxxxx....",
   "....pppppppppp....",
   "....pPPPGpppp.....",
   "....PPPPqpppp.....",
   "....pPPPqpppp.....",
   "....pPPPqppppp....",
   "....pPPPqppppp....",
   "....cPPPqppppp....",
   "....cPPPGppppp....",
   "....cPPPGppppp....",
   "....pPPpGppppp....",
   "....pPPpGppppp....",
   "....PPPPppPPpp....",
   "...kkkkkqpPppP....",
   "...kkkkkpppppP....",
   "...PPPkkPPkkkk...."
  ],
  "jump": [
   "....PPPkPPP.......",
   "..PPqqqkPPPPP.....",
   ".PPqqqqqPPPPPP....",
   ".PPPqqqkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   ".PPPPPPkPPPPPP....",
   "..PPPPPkPPPPP.....",
   "PP.PPPPPPPPPPPPPPP",
   "hPhhhhhhhPPPPPPPPP",
   "hhhkhhhhhhhsss....",
   "hhHHhhhhhhGHHgg...",
   "hHHHhhhgkgggggg...",
   "hhhhkhhHhhhhhhg...",
   "hhhhHHhHhmmmmmm...",
   "hhHHHHhhhmmmmmm...",
   "hhhhhhkhhmppmmm...",
   "hhhhhhhhhhmmmm....",
   "..NhhhhhhhBBBB....",
   "..NNNNNnnnnBnn....",
   "..NNNNNnnnnwBB....",
   "..NNNNnnnnBBwBw...",
   "..wNnnnnnnnnwBnwB.",
   ".wnxnnnnnnnnnwBxss",
   "wwnxnnnnnnnnnnxsss",
   "sww.nnnnnnnnnn.sss",
   "sn..nnnnnnnnnn....",
   "....nnnnnnnnnn....",
   "....nnnnnnnnnn....",
   "....nnnnnnnnnn....",
   "....oooooooooo....",
   "....oooooooooo....",
   "....xxxxxxxxxx....",
   "....pppppppppp....",
   "...PpPPPpppppp....",
   "...pPPPPPGppcp....",
   "...pPPPPPGppppp...",
   "..ppPPPP.Pppppp...",
   "..pPPPPP.ppppppp..",
   "..pPPPPP.pqPPppp..",
   ".PPPPPPP..PPPPpP..",
   ".pPPPkP...PPppppk.",
   "kPPPkPP..kqqqkkkkk",
   "kqqkkkkkkooPPPPPPP",
   "kkkkkkkkkpP.......",
   "PPPPPPPPPP........",
   "..................",
   ".................."
  ],
  "climb0": [
   ".....PPPPPPPPP....",
   "...PPgqqPPPPPPP...",
   "..PPqqqqqqPPPPPP..",
   ".PPPPqqqqcPPPPPPP.",
   ".PPPPPPPPPPPPPPPP.",
   ".PPPPPPPPPPPPPPPP.",
   ".kPPPPPPPPPPPPPPP.",
   "..PPPPPPPPPPPPPP..",
   "ssskkkkkkkkkkkkk..",
   "sss.khhkkkkkhk....",
   "ssshhhhhhhhhhhhhh.",
   "nBxhkhhhhhhhhhhhh.",
   "hxohHHhhhhhhhhHhh.",
   "BBBoHHhhhhhHhhHHhh",
   "hxxxhhhkhhHHhhhhss",
   "hBBBhhhkHHhhhhhhss",
   "hwxxhhhhHHhhhhhnss",
   ".nxwhhhhhhhhhhnnxn",
   ".BBBonNhhhhNnhwwBn",
   "..wxxNNNhhNNNnnBn.",
   "..BnnnNNNnNNnnnB..",
   "..nnnnnNNNNnnnnn..",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnBn...",
   "...nnnnnnnnnnnn...",
   "...oooooooooooo...",
   "...oooooooooooo...",
   "...xxxxxxxxxxxx...",
   "....pppppppppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "...pqpppPGpppp....",
   "...PqppppGpppp....",
   "...PPPPPPPppppP...",
   "...kkkkkkqppppp...",
   "...kkkkkppppppP...",
   "...PPPPPkkkkkkk...",
   "........kkkkkkk...",
   "........PPPPPPP..."
  ],
  "climb1": [
   ".....PPPPPPPPP....",
   "...PPgqqPPPPPPP...",
   "..PPqqqqqqPPPPPP..",
   ".PPPPqqqqcPPPPPPP.",
   ".PPPPPPPPPPPPPPPP.",
   ".PPPPPPPPPPPPPPPP.",
   ".kPPPPPPPPPPPPPPP.",
   "..PPPPPPPPPPPPPP..",
   "..kkkkkkkkkkkkkkss",
   "....khhkkkkkhk.sss",
   ".hhhhhhhhhhhhhhsss",
   ".hhhkhhhhhhhhhhnBn",
   ".hhhHHhhhhhhhhnxxn",
   "hhhhHHhhhhhHhhHBBn",
   "sshhhhhkhhHHhhwxwh",
   "ssHHhhhkHHhhhhBBBh",
   "ssnhhhhhHHhhhkoxxh",
   "nxwnhhhhhhhhhhnwn.",
   ".BwwhnNhhhhNnwBBB.",
   ".wBwnNNNhhNNNxxx..",
   "..BnnnNNNNNNnnnn..",
   "..nnnnnNNNnnnnnn..",
   "...nnnBnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...nnnnnnnnnnnn...",
   "...oooooooooooo...",
   "...oooooooooooo...",
   "...xxxxxxxxxxxx...",
   "....pppppppppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppGpppp....",
   "....PppppPppppp...",
   "....PppppPppppP...",
   "...pqpppPPPPPPP...",
   "...pqpppkkkkkkk...",
   "...Pppppkkkkkkk...",
   "...kkkkkooPPPPP...",
   "...kkkkkkk........",
   "...PPPPPPP........"
  ],
  "prone": [
   "....................................PPPkPPP.....",
   "..................................PPPqqkPPPPP...",
   ".................................PPqqqqqPPPPPk..",
   ".................................PPqqqqkPPPPPP..",
   ".................................PPPPPPkPPPPPP..",
   ".................................PPPPPPkPPPPPP..",
   ".................................PPPPPPkPPPPPP..",
   "..................................PPPPPkPPPPP...",
   "................................PP.PPPPPPPPPPPPP",
   "PgggPPPPPPPPPPPPPPPPPPPBBBBBBBBBhPhhhhhhhPPPPPPP",
   "PkkkPpqGGpGpGqppGGGGoxxnnnnnnnnnhhhkhhhhhhhsss..",
   "PkkkpppppppppppPppppoxGnwwwwwwwnhhHHhhhhhkGHHgg.",
   "PkkkppppppppppppppppoxGnnnnnnnnnhHHHhhhgggggggg.",
   "PkkkppppppppppppppppoxGnnnnnnnnnhhhhkhhHhhhhhhg.",
   "PkkkppppppPpppcpppppoxGnoooooooxhhhhHHhhhmmmmmm.",
   "PkkkppppppppppppppppoxGnNNNNNNNNhhHHhHhhhmmmmmm.",
   "PkkkppppppppppppppppoxGnNNNNNNNNhhhhhhkhhmppmmm.",
   "PkkkppppppppppppppppPPPnNNNNNNNNhhhhhhhhhhmPkm.."
  ]
};

  // 크게 그린 옆/뒷/엎드린 그림을 정면과 같은 과정으로 줄인 도트 (정면과 같은 질감)
  function fromGrid(rows, cx, bottom) {
    const [c, g] = newC();
    const w = rows[0].length, h = rows.length;
    const ox = cx - (w >> 1), oy = bottom - h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x]; if (ch === '.') continue;
      g.fillStyle = PAL[ch]; g.fillRect(x + ox, y + oy, 1, 1);
    }
    return ol(c);
  }
  const CX = OX + (W >> 1), BOT = PADY + H;
  const sideF = (k) => both(fromGrid(VIEW[k], CX, BOT));
  const backF = (k) => fromGrid(VIEW[k], CX, BOT);
  const proneF = () => both(fromGrid(VIEW.prone, CWD >> 1, BOT));

  // 표지판용 작은 점프 그림 : 점프 프레임을 1/2 로 줄임
  SPR.miniJump = function () {
    const src = fromGrid(VIEW.jump, CX, BOT);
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
    P.prone = [proneF()];
    P.walk = ['walk0', 'walk1', 'walk2', 'walk3'].map(sideF);
    P.jump = [sideF('jump')];
    P.climb = [backF('climb0'), backF('climb1')];
    SPR.playerAnchor = { x: OX + (W >> 1), y: PADY + H };
  };
})();
