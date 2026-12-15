'use strict';
/* =========================================================
   PLAYER : kiwiiyum 도트 캐릭터
   - 보내주신 원본 이미지를 그대로 도트로 줄인 데이터입니다 (비율/두께/생김새 유지)
   - 브랜드 글자/로고는 지웠습니다 (모자 라벨은 흰 줄, 후드 가슴 로고는 없음)
   - 앞모습 한 장을 기준으로 걷기/점프/사다리(뒷모습) 프레임을 조합합니다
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
  const PRI = 'sHwoBhxGnNmqpcPgk';
  const RAW = [
    '.............pp............',
    '........qqpcmPcPPmmG.......',
    '.......mppppmcccmmmPg......',
    '......PpppmckcmmmmmPkk.....',
    '.....PkmPPppccPPmmmPPPg....',
    '....gkcpPPkPkmmmmmkPkPkg...',
    '....gPcgggggggggggkPkkkg...',
    '....gccgggwwwwwxggkPPgkg...',
    '....gccgggpppppgggkPPgkkG..',
    '...gPcPkkkkkkkkPPkkPkgkkg..',
    '...gggPkpccmkPggggPkkgkkg..',
    '...kkpppcpcmcmmPPPggggkgg..',
    '..kmcpppcccccPPPPPPkgggkg..',
    '.kmpgggggkgkggggmckkkkggg..',
    '.xggkgkPhhhhhhhkPggPggkkgx.',
    '.xhkkhPHHhhhhhhHhhkgkkkhcw.',
    'whhhhhkHHHHHHHHHHHhkhPkhhG.',
    'xhPhkhkkmmkxsssmmkkghhhkhxx',
    'wGkhPhPmkgggkgpqkkgghhhghhx',
    '.hkhhggkggggsskPkkgghhkkhgx',
    'hxhkhhkggggghhgkgggkhhgkghx',
    'hGhhghhhmmmcpmmmPhHHhgkkwxG',
    'xqhkkgkHmmmmmmmPPPskhgkhgwx',
    '.xkhkhgkPkmmmmPPPkkghgkhgh.',
    '.oxkhggggmmmmmmmkkgkgkkPo..',
    '..oxgwgNgggkkkkggggkkkhkw..',
    '.....mNNnnggssggNnNNw......',
    '......kNNnnHssHNnNNkG......',
    '.....GxNNkNNNxNNNNNqxp.....',
    '....qwnnnnNNNNNkNNnnNGG....',
    '....wnnnnnnNNGcNnnnNNxG....',
    '...xwnNnnnnpNNpnnnnNNwGG...',
    '...xwNNnnnnnnppnnnnnNnxx...',
    '...xwNNnnnnnNncnnnnnNNxx...',
    '..GGoNNNnnnnNnNnnnnNNNGqG..',
    '..xxNNNNNnnnNnNnnnNNNNNxG..',
    '.GxxNNgNNnnnNnnnnnNgNNxxk..',
    '.GxxwNNgNnnnNnnnnnNkNNxqx..',
    '.GwxwnnNNnNnNNnNnnkNNwGGn..',
    '..GwwwxNNnnnNnnnnnNNwGxNg..',
    '..xNwGNNnnnnNnnnnnNNwxxNq..',
    '...pNxNNnnnnNNnnnnNNNNNG...',
    '....kkgNNNNNNpNnnNNNgkw....',
    '....xNkNNNNNNNNNNNNkkk.....',
    '.....NNkggNNkNNNNkgkNx.....',
    '.....xNNNNNNNNNNNNNNxx.....',
    '.....owwwxNNNNNNNxwwxx.....',
    '.....qoowwwwoxwwwwowwG.....',
    '.....qkxwowwwwwoooowkg.....',
    '.....cmcpPkkkkkkkPPPkx.....',
    '.....cPpppPkkPPkPppPPx.....',
    '....xPpppppPkcPppppcPk.....',
    '....kcpppppPPcPppppcPPw....',
    '....kcpppppcPkcpppppPPw....',
    '....kmpppppmPkcppppcPPw....',
    '....kmppppcmPPpppppcPPw....',
    '....gcppppmPPPpppppcPPw....',
    '....qcpppcmPPkppppcmPkx....',
    '....kPpppPPPPkppppmmPPk....',
    '....kppppPmPPkcpppPmPPg....',
    '....pppppmPPPkccpppPPPk....',
    '....kmppppPPPkPmppppPPP....',
    '....cppppppPPkPppccpcPP....',
    '...GppkkPPmckkcpPPPPkmPk...',
    '...pckkkcPkPPPPkPpkPPPPk...',
    '...xmkcppcmkkkPPpppcPkkx...',
    '...wPcpPkkmPkkPcPmkPmPg....',
    '...xcPppppPkkPkppppckkk....',
    '...xPPgkPkgPkkPmgPgkPPk....',
    '....qPxxwPkkkxkxqwPkGkx....',
    '.....qPgPkgk..xGgPkgpG.....',
    '......GqGpcG...xGqmpg......'
  ];
  // 원본 가장자리의 흰/회색 번짐 픽셀 정리 (머리는 갈색, 몸은 남색으로)
  const ROWS = RAW.map((r, y) => {
    if (y >= 46 && y < 49) return r;
    let o = '';
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      const edge = ch !== '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const rr = RAW[y + dy]; return !rr || !rr[x + dx] || rr[x + dx] === '.';
      });
      if (edge && y <= 24 && 'wox GqG'.includes(ch) && ch !== ' ') o += 'h';
      else if (edge && y > 24 && y < 49 && 'xGq'.includes(ch)) o += 'N';
      else if (edge && y >= 49 && 'wxGqo'.includes(ch)) o += 'P';
      else o += ch;
    }
    return o;
  });
  const W = ROWS[0].length, H = ROWS.length, PAD = 2;
  const HEAD_END = 24, ARM_A = 24, ARM_B = 45, LEG_A = 49;
  const MID = 13;

  // parts: [x0, x1, y0, y1, dx, dy] 영역을 원본에서 떼어 옮겨 그림 (끝값 포함)
  function compose(rows, parts) {
    const c = cv(W + PAD * 2, H + PAD * 2), g = g2(c);
    for (const [x0, x1, y0, y1, dx, dy] of parts) {
      for (let y = y0; y <= y1; y++) {
        const r = rows[y]; if (!r) continue;
        for (let x = x0; x <= x1; x++) {
          const ch = r[x]; if (!ch || ch === '.') continue;
          g.fillStyle = PAL[ch];
          g.fillRect(x + dx + PAD, y + dy + PAD, 1, 1);
        }
      }
    }
    return c;
  }
  const full = (dy) => [0, W - 1, 0, H - 1, 0, dy];

  function backRows() {
    return ROWS.map((r, y) => {
      let o = '';
      for (let x = 0; x < r.length; x++) {
        const ch = r[x];
        if (y <= 12 && 'woxG'.includes(ch)) o += 'c';                      // 뒤에는 모자 라벨 없음
        else if (y >= 13 && y <= 24 && x >= 5 && x <= 21 && 'gGmswxqpcP'.includes(ch)) o += ((x * 13 + y * 7) % 11 === 0 ? 'H' : 'h');
        else if (y >= 25 && y <= 28 && x >= 7 && x <= 19 && ch === 's') o += 'N'; // 뒷목은 후드로 덮기
        else if (y >= 25 && y <= 45 && x >= 6 && x <= 20 && ch !== '.' && !'nNB'.includes(ch)) o += ((x * 5 + y) % 7 === 0 ? 'N' : 'n'); // 지퍼/주머니 없음
        else o += ch;
      }
      return o;
    });
  }

  // 2x2 블록에서 가장 많은 색(동률이면 눈에 띄는 색) 선택 → 표지판용 작은 그림
  function pool2(rows) {
    const out = [];
    for (let y = 0; y + 1 < rows.length; y += 2) {
      let line = '';
      for (let x = 0; x + 1 < rows[0].length; x += 2) {
        const cnt = {};
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const ch = rows[y + dy][x + dx]; if (ch !== '.') cnt[ch] = (cnt[ch] || 0) + 1;
        }
        const tot = Object.values(cnt).reduce((a, b) => a + b, 0);
        if (tot < 2) { line += '.'; continue; }
        const best = Math.max(...Object.values(cnt));
        const cs = Object.keys(cnt).filter((k) => cnt[k] === best);
        cs.sort((a, b) => PRI.indexOf(a) - PRI.indexOf(b));
        line += cs[0];
      }
      out.push(line);
    }
    return out;
  }

  const jumpParts = () => [
    [0, W - 1, 0, LEG_A - 1, 0, 3],
    [0, MID, LEG_A, H - 1, 0, -2],
    [MID + 1, W - 1, LEG_A, H - 1, 0, 0],
  ];

  SPR.miniJump = function () {
    const small = pool2(ROWS);
    const w = small[0].length, h = small.length;
    const c = cv(w + 4, h + 4), g = g2(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = small[y][x]; if (ch === '.') continue;
      g.fillStyle = PAL[ch]; g.fillRect(x + 2, y + 2, 1, 1);
    }
    return PX.outline(c, OUT);
  };

  SPR.buildPlayer = function () {
    const ol = (c) => PX.outline(c, OUT);
    const both = (c) => ({ r: c, l: PX.flip(c) });
    const P = (SPR.player = {});
    P.idle = [ol(compose(ROWS, [full(0)])),
              ol(compose(ROWS, [[0, W - 1, 0, 45, 0, 1], [0, W - 1, 46, H - 1, 0, 0]]))];
    // 숙이기 : 바지 중간을 접어 키를 줄임
    const sq = ROWS.slice(0, 34).concat(ROWS.slice(42, 53), ROWS.slice(67));
    P.crouch = [ol(compose(sq, [[0, W - 1, 0, sq.length - 1, 0, H - sq.length]]))];
    const walk = (up, bob) => {
      const parts = [[0, W - 1, 0, LEG_A - 1, 0, bob]];
      parts.push([0, MID, LEG_A, H - 1, 0, up === 'L' ? -2 : 0]);
      parts.push([MID + 1, W - 1, LEG_A, H - 1, 0, up === 'R' ? -2 : 0]);
      return both(ol(compose(ROWS, parts)));
    };
    P.walk = [walk(null, 0), walk('L', 0), walk(null, 0), walk('R', 0)];
    P.jump = [both(ol(compose(ROWS, jumpParts())))];
    const BR = backRows();
    const climb = (armL, legL) => ol(compose(BR, [
      [0, W - 1, 0, ARM_A - 1, 0, 0],
      [5, W - 6, ARM_A, LEG_A - 1, 0, 0],
      [0, 4, ARM_A, ARM_B, 0, armL ? -3 : 0],
      [W - 5, W - 1, ARM_A, ARM_B, 0, armL ? 0 : -3],
      [0, MID, LEG_A, H - 1, 0, legL ? -3 : 0],
      [MID + 1, W - 1, LEG_A, H - 1, 0, legL ? 0 : -3],
    ]));
    P.climb = [climb(true, false), climb(false, true)];
    SPR.playerAnchor = { x: PAD + 13, y: PAD + H };
  };
})();
