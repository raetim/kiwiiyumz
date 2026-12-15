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
      im.onload = () => res(); im.onerror = () => res();
      im.src = 'img/p_' + n + '.png?v=28';
      IM[n] = im;
    })));
  };
  SPR.PK = K;
  const f = (n, flip) => ({ img: IM[n], flip: !!flip });
  SPR.miniJump = function () {
    const c = PX.canvas(16, 24), g = PX.g(c);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const im = IM.jump; if (im && im.width) g.drawImage(im, 0, 0, 16, Math.round(16 * im.height / im.width));
    return c;
  };
  SPR.buildPlayer = function () {
    const P = (SPR.player = {});
    P.idle = [f('f0'), f('f1')];
    // 걷기 원본은 오른쪽, 점프/엎드림 원본은 왼쪽을 봄
    const walk = (n) => ({ r: f(n, false), l: f(n, true) });
    const left = (n) => ({ l: f(n, false), r: f(n, true) });
    const a = walk('wA'), b = walk('wB');
    P.walk = [a, b, a, b];
    P.jump = [left('jump'), left('jump')];
    P.prone = [left('prone'), left('prone')];
    P.climb = [f('cA'), f('back'), f('cB'), f('back')];
    SPR.playerAnchor = { x: 0, y: 0 };
  };
})();
