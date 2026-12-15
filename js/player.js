'use strict';
/* =========================================================
   PLAYER : 보내주신 캐릭터 이미지를 그대로 사용 (img/p_*.png)
   - 별도의 고해상도 캔버스에 그려서 화질이 줄지 않습니다
   ========================================================= */
(function () {
  const SPR = window.SPR;
  const K = 0.2; // 원본 1px = 게임 0.2px (키 약 48)
  const names = ['f0', 'f1', 'wA', 'wB', 'jump', 'back', 'prone', 'cA', 'cB'];
  const IM = {};
  SPR.loadPlayer = function () {
    return Promise.all(names.map((n) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(res); };
      im.onerror = () => res();
      im.src = 'img/p_' + n + '.png?v=82';
      IM[n] = im;
    })));
  };
  SPR.PK = K;
  SPR.playerImg = IM;
  const f = (n, flip) => ({ img: IM[n], flip: !!flip });
  const MJ = [".............rrrr............","..........rrrlhhhrrr.........","........hea5aaehbhkhhr.......","......r555959aa55aahhhhr.....","......r55555aah555555ehk.....",".....rh555555ahh99a9akhkr....",".....rh5355aa5kcbbeebhkkk....","....r005555aabh5abeeehlkk....","....r0000000000kbbbbehlkkrmr.","....rkkkhhhhc0hkcccebekklrm..","...rrrrrrrrheehkcccbehkhrfii.","..reeeeebbahkrrrhhhrrr8f888m.",".reeeeeeebachlrr8f24488f2848.","rceeeeeeecarrrr22f842822f48ir","rrrrrrrrrrr000m282ff2242f8frr","..q004r1hkll0rrr82222288mfq..","..r008rhllmrr000442f444f8lif.","..r00qrklmmr00004f2i4iff4frr.","...0mmgrrrr44rf4f8ifm88ffmi..","...r00ro4422244488oii8ff.r...","....r0d6444448grrnjprmo......","......ddjrrrr0onnn60no.......",".......rrnnjnnnodd6000.......","...........rdj66666600r......","...........rd1d066d600r......","...........rd1606dddd00r.....","...........rd3666dd6600r.....","........rrrrp3dddddd000......","......rr5555550njnn000r......","......r555555590000q00.......","......rh5555e5b55000rr.......","......rkoo5ekkg335ehr........",".......0000rhmk55559h........",".......rgg00he555555br.......","........kge00e555555he.......",".........59900e55555ehr......","..........el1rre555e5e2r.....","...........rr.r9beh9br1r.....","...............r5559rr1......","...............rrrere0r......","................rrrhh0r......","................r9hg00.......","................rg000r.......",".................rrrr........"];
  const MJP = ["#f8f6f4", "#a29da5", "#6f605c", "#585c6c", "#605455", "#54515a", "#3b548a", "#45506e", "#594945", "#504c56", "#4e4c57", "#4d4853", "#4a4855", "#354876", "#48454e", "#4d3c38", "#443c43", "#403e48", "#3e3437", "#333a56", "#35333a", "#312b30", "#2d2123", "#1e2b4a", "#130f1c", "#050013", "#0c0000", "#000000"];
  SPR.miniJump = function () {
    const rows = MJ, w = rows[0].length, h = rows.length;
    const c = PX.canvas(w, h), g = PX.g(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x]; if (ch === '.') continue;
      g.fillStyle = MJP[parseInt(ch, 32)]; g.fillRect(x, y, 1, 1);
    }
    const t = PX.canvas(w + 2, h + 2); PX.g(t).drawImage(c, 1, 1);
    const out = PX.outline(t, '#08070a');
    // 표지판 크기에 맞게 1/2 로 줄임
    const hw = (w + 2) >> 1, hh = (h + 2) >> 1, r = PX.canvas(hw, hh), rg = PX.g(r);
    rg.imageSmoothingEnabled = false; rg.drawImage(out, 0, 0, w + 2, h + 2, 0, 0, hw, hh);
    return r;
  };

  SPR.buildPlayer = function () {
    const P = (SPR.player = {});
    P.idle = [f('f0'), f('f1')];
    // 시트의 옆모습은 모두 왼쪽을 봄 : l 은 원본, r 은 좌우반전
        const left = (n) => ({ l: f(n, false), r: f(n, true) });
    const a = left('wA'), b = left('wB');
    P.walk = [a, b, a, b];
    P.jump = [left('jump'), left('jump')];
    P.prone = [left('prone'), left('prone')];
    P.climb = [f('cA'), f('back'), f('cB'), f('back')];
    SPR.playerAnchor = { x: 0, y: 0 };
  };
})();
