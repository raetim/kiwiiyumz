'use strict';
/* =========================================================
   PLAYER : kiwiiyum 도트 캐릭터 (4번째 참고 이미지 기준)
   - 정면(대기/숙이기) / 옆모습(걷기/점프) / 뒷모습(사다리)
   - 모든 면은 fillRect / 정수 타원 → 안티에일리어싱 없음
   - 브랜드 로고/글자는 넣지 않았어요 (모자 라벨은 일반 흰 줄)
   ========================================================= */
(function () {
  const SPR = window.SPR;
  const cv = PX.canvas, g2 = PX.g;

  const PC = {
    hair: '#4a2f1c', hairHi: '#7a5236', hairLo: '#2a1709',
    skin: '#f4cfa8', skinLo: '#d6a47c',
    cap: '#25252d', capHi: '#4a4a58', capLo: '#121218',
    white: '#f7f7f7', grey: '#c4c8d8', greyLo: '#8e94b0',
    glass: '#08080e', glassHi: '#7f94cc',
    mask: '#27322d', maskHi: '#43554c', maskLo: '#141c18',
    navy: '#1f2f78', navyHi: '#3a52b4', navyLo: '#141d4e',
    pants: '#2b2b34', pantsHi: '#4a4a58', pantsLo: '#16161c',
    shoe: '#1a1a20', shoeHi: '#3f3f4d', sole: '#f1f1f1',
    out: '#0a0912',
  };
  const D = 6; // 다리 길이 추가 (원본 이미지 비율에 가깝게)
  const CW = 40, CH = 66 + D, OX = 3, OY = 2;

  function tk(g) {
    return {
      R: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + OX, y + OY, w, h); },
      E: (cx, cy, rx, ry, c, clip) => PX.ellipse(g, cx + OX, cy + OY, rx, ry, c, clip ? (x, y) => clip(x - OX, y - OY) : null),
      L: (x0, y0, x1, y1, c, t) => PX.line(g, x0 + OX, y0 + OY, x1 + OX, y1 + OY, c, t),
    };
  }

  /* ---------- 머리 공통 조각 ---------- */
  function curlsOn(E, R, hd, list) {
    for (const [x, y, r] of list) E(x, y + hd, r, r, PC.hair);
    for (const [x, y, r] of list) R(Math.round(x - 1), Math.round(y - r + 1) + hd, 2, 1, PC.hairHi);
  }

  /* =======================================================
     정면 (대기 / 숙이기)
     ======================================================= */
  function buildFront(o) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E, L } = tk(g);
    const sq = !!o.squat;
    const hd = sq ? 12 : o.bob ? 1 : 0;
    const ty = 28 + hd, H = sq ? 6 : 14 - hd;

    // 바지 + 신발
    if (sq) {
      R(3, 47, 28, 9 + D, PC.pants);
      R(3, 47, 28, 1, PC.pantsHi);
      R(16, 50, 2, 6 + D, PC.pantsLo);
      R(8, 49, 1, 6 + D, PC.pantsLo);
      R(25, 49, 1, 6 + D, PC.pantsLo);
    } else {
      R(6, 45, 22, 6, PC.pants);
      R(5, 51, 11, 5 + D, PC.pants);
      R(18, 51, 11, 5 + D, PC.pants);
      R(3, 54 + D, 13, 2, PC.pants);
      R(18, 54 + D, 13, 2, PC.pants);
      R(16, 49, 2, 8 + D, PC.pantsLo);
      R(6, 45, 1, 11 + D, PC.pantsHi);
      R(11, 47, 1, 8 + D, PC.pantsHi);
      R(23, 47, 1, 8 + D, PC.pantsLo);
      R(10, 56, 3, 1, PC.pantsLo);
      R(21, 56, 3, 1, PC.pantsHi);
      R(8, 60, 3, 1, PC.pantsLo);
      R(23, 61, 3, 1, PC.pantsHi);
    }
    for (const sx of [3, 18]) {
      R(sx, 56 + D, 13, 3, PC.shoe);
      R(sx + 1, 56 + D, 5, 1, PC.shoeHi);
      R(sx, 59 + D, 13, 1, PC.sole);
    }

    // 후드티
    R(7, ty, 20, H, PC.navy);
    E(17, ty + 3, 11, 4, PC.navy);
    R(7, ty + 3, 1, H - 3, PC.navyHi);
    R(23, ty + 3, 4, H - 3, PC.navyLo);
    R(11, ty - 1, 12, 3, PC.navyHi);
    R(15, ty - 1, 4, 2, PC.skin);
    R(17, ty + 2, 1, H - 2, PC.grey);
    if (!sq) {
      R(14, ty + 2, 1, 6, PC.greyLo); R(20, ty + 2, 1, 6, PC.greyLo);
      R(10, ty + 9, 14, 4, PC.navyLo);
      R(10, ty + 9, 14, 1, PC.navyHi);
    }
    // 소매 (흰 줄 두 개) - 손은 주머니 속
    const armH = sq ? 3 : 10;
    L(5, ty + 2, 5 + (sq ? 1 : 3), ty + 2 + armH, PC.navy, 5);
    L(28, ty + 2, 28 - (sq ? 1 : 3), ty + 2 + armH, PC.navy, 5);
    L(4, ty + 2, 4 + (sq ? 1 : 3), ty + 2 + armH, PC.white, 1);
    L(6, ty + 2, 6 + (sq ? 1 : 3), ty + 2 + armH, PC.white, 1);
    L(31, ty + 2, 31 - (sq ? 1 : 3), ty + 2 + armH, PC.white, 1);
    L(29, ty + 2, 29 - (sq ? 1 : 3), ty + 2 + armH, PC.white, 1);
    // 밑단
    R(6, ty + H, 22, 3, PC.white);
    R(6, ty + H + 3, 22, 1, PC.grey);

    // 머리
    const EH = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const RH = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    EH(17, 16, 14, 9.5, PC.hair);
    curlsOn(E, R, hd, [[3.5, 12, 3.2], [2.5, 17, 3.4], [3.5, 22, 3.2], [7, 25, 3], [30.5, 12, 3.2], [31.5, 17, 3.4], [30.5, 22, 3.2], [27, 25, 3]]);
    EH(17, 19, 9, 7.5, PC.skin);
    EH(7.5, 20, 2.8, 6, PC.hair);
    EH(26.5, 20, 2.8, 6, PC.hair);
    RH(6, 11, 22, 3, PC.hair);
    RH(8, 14, 3, 1, PC.hair); RH(13, 14, 2, 1, PC.hair); RH(19, 14, 2, 1, PC.hair); RH(24, 14, 3, 1, PC.hair);
    RH(9, 12, 2, 1, PC.hairHi); RH(20, 12, 3, 1, PC.hairHi);
    // 선글라스
    RH(4, 14, 26, 2, PC.glass);
    RH(5, 16, 11, 4, PC.glass);
    RH(18, 16, 11, 4, PC.glass);
    RH(16, 14, 2, 4, PC.glass);
    for (const x of [5, 15, 18, 28]) RH(x, 19, 1, 1, PC.skin);
    RH(7, 16, 2, 1, PC.glassHi); RH(20, 16, 2, 1, PC.glassHi);
    // 마스크
    EH(17, 23.5, 9.5, 5, PC.mask, (x, y) => y >= 20);
    RH(9, 20, 16, 1, PC.maskHi);
    RH(9, 23, 16, 1, PC.maskLo); RH(9, 25, 16, 1, PC.maskLo); RH(10, 27, 14, 1, PC.maskLo);
    RH(6, 21, 3, 1, PC.maskLo); RH(26, 21, 3, 1, PC.maskLo);
    // 모자
    EH(17, 7, 13.5, 7.5, PC.cap, (x, y) => y <= 10);
    EH(12, 3.5, 5, 2, PC.capHi, (x, y) => y <= 10);
    RH(17, 1, 1, 8, PC.capLo);
    RH(3, 10, 28, 2, PC.cap);
    RH(3, 10, 28, 1, PC.capHi);
    RH(3, 12, 28, 1, PC.capLo);
    RH(5, 13, 24, 1, PC.capLo);
    RH(9, 3, 16, 5, PC.capLo);
    for (const x of [10, 13, 16, 19, 22]) { RH(x, 4, 2, 3, PC.white); }
    RH(11, 5, 1, 1, PC.capLo); RH(17, 5, 1, 1, PC.capLo); RH(23, 4, 1, 1, PC.capLo); RH(14, 6, 1, 1, PC.capLo); RH(20, 4, 1, 1, PC.capLo);
    return PX.outline(c, PC.out);
  }

  /* =======================================================
     옆모습 (오른쪽 바라봄) : 걷기 / 점프
     ======================================================= */
  function buildSide(pose) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E, L } = tk(g);
    const hd = pose.headDy || 0;
    const bk = pose.back || { dx: 0, dy: 0 }, fr = pose.front || { dx: 0, dy: 0 };
    const sw = pose.sw || 0;
    const ty = 28 + hd;

    const leg = (px, pw, dx, dy, col, hi, sx, sw2) => {
      const h = Math.max(3, 11 + D + Math.min(0, dy));
      R(px + dx, 45, pw, h, col);
      R(px + dx, 45, 1, h, hi);
      R(px + dx - 1, 45 + h - 3, pw + 2, 3, col);
      R(px + dx - 1, 45 + h - 3, 1, 3, hi);
      const sy = 56 + D + dy;
      R(sx + dx, sy, sw2, 3, PC.shoe);
      R(sx + dx + 1, sy, 5, 1, PC.shoeHi);
      R(sx + dx, sy + 3, sw2, 1, PC.sole);
    };
    leg(8, 10, bk.dx, bk.dy, PC.pantsLo, PC.pants, 5, 13);
    leg(15, 11, fr.dx, fr.dy, PC.pants, PC.pantsHi, 14, 14);

    // 후드티
    R(8, ty, 16, 14 - hd, PC.navy);
    R(21, ty + 2, 3, 12 - hd, PC.navyLo);
    R(8, ty + 2, 1, 12 - hd, PC.navyHi);
    E(15, ty + 1, 8, 3.5, PC.navyHi);
    R(6, ty + 14 - hd, 20, 3, PC.white);
    R(6, ty + 17 - hd, 20, 1, PC.grey);
    // 앞쪽 팔 (소매 흰 줄 두 개)
    L(14, ty + 3, 14 + sw, ty + 13, PC.navy, 5);
    L(13, ty + 3, 13 + sw, ty + 13, PC.white, 1);
    L(15, ty + 3, 15 + sw, ty + 13, PC.white, 1);
    E(16 + sw, ty + 15, 2.3, 2.3, PC.skin);

    // 머리
    const EH = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const RH = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    EH(14, 16, 12.5, 9.5, PC.hair);
    curlsOn(E, R, hd, [[3, 12, 3.2], [2.5, 17, 3.4], [3.5, 22, 3.2], [8, 25, 3.2], [14, 26, 2.6], [20, 10, 3]]);
    EH(21, 19, 6.5, 7, PC.skin);
    EH(12.5, 18, 3.2, 6.5, PC.hair);
    RH(14, 11, 13, 3, PC.hair);
    RH(17, 14, 2, 1, PC.hair); RH(22, 14, 2, 1, PC.hair);
    RH(16, 12, 2, 1, PC.hairHi);
    // 선글라스
    RH(4, 14, 26, 2, PC.glass);
    RH(16, 16, 13, 4, PC.glass);
    RH(28, 19, 1, 1, PC.skin);
    RH(18, 16, 2, 1, PC.glassHi);
    // 마스크
    EH(20, 23.5, 8, 5, PC.mask, (x, y) => y >= 20);
    RH(14, 20, 14, 1, PC.maskHi);
    RH(14, 23, 13, 1, PC.maskLo); RH(14, 25, 13, 1, PC.maskLo);
    RH(6, 21, 9, 1, PC.maskLo);
    // 모자
    EH(14, 7, 12.5, 7.5, PC.cap, (x, y) => y <= 10);
    EH(10, 3.5, 5, 2, PC.capHi, (x, y) => y <= 10);
    RH(14, 1, 1, 8, PC.capLo);
    RH(3, 10, 12, 2, PC.cap); RH(3, 12, 12, 1, PC.capLo);
    RH(15, 10, 17, 2, PC.cap); RH(15, 10, 17, 1, PC.capHi); RH(15, 12, 17, 1, PC.capLo);
    RH(19, 3, 9, 5, PC.capLo); RH(20, 4, 2, 3, PC.white); RH(23, 4, 2, 3, PC.white); RH(21, 5, 1, 1, PC.capLo);
    return PX.outline(c, PC.out);
  }

  /* =======================================================
     뒷모습 (사다리 오르기) : 번갈아 손/발을 올림
     ======================================================= */
  function buildBack(o) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E, L } = tk(g);
    const armUp = o.armUp || 'L', legUp = o.legUp || 'L';
    const ty = 28;

    // 다리 (한쪽은 무릎을 올림)
    const leg = (x, up) => {
      const h = up ? 6 + D : 11 + D;
      R(x, 45, 11, h, PC.pants);
      R(x, 45, 1, h, PC.pantsHi);
      R(x - 1, 45 + h - 2, 13, 2, PC.pants);
      const sy = up ? 51 + D : 56 + D;
      R(x - 1, sy, 13, 3, PC.shoe);
      R(x, sy, 5, 1, PC.shoeHi);
      R(x - 1, sy + 3, 13, 1, PC.sole);
    };
    leg(5, legUp === 'L');
    leg(18, legUp === 'R');
    R(16, 46, 2, 5, PC.pantsLo);

    // 후드티 (뒷면)
    R(7, ty, 20, 14, PC.navy);
    E(17, ty + 3, 11, 4, PC.navy);
    R(7, ty + 3, 1, 11, PC.navyHi);
    R(23, ty + 3, 4, 11, PC.navyLo);
    E(17, ty + 2, 8, 4, PC.navyHi);
    R(17, ty + 5, 1, 7, PC.navyLo);
    R(6, ty + 14, 22, 3, PC.white);
    R(6, ty + 17, 22, 1, PC.grey);

    // 머리 (뒤통수)
    EH_back(E, R);
    // 팔 (머리 옆으로 쭉 뻗어 사다리를 잡음)
    const arm = (side, high) => {
      const sx = side === 'L' ? 6 : 28;
      const dir = side === 'L' ? -1 : 1;
      const hx = sx + dir * (high ? 3 : 4), hy = high ? 18 : 27;
      L(sx, ty + 3, hx, hy, PC.navy, 4);
      L(sx - 1, ty + 3, hx - 1, hy, PC.white, 1);
      L(sx + 1, ty + 3, hx + 1, hy, PC.white, 1);
      E(hx + 1.5, hy - 2, 2.4, 2.4, PC.skin);
    };
    arm('L', armUp === 'L');
    arm('R', armUp === 'R');
    return PX.outline(c, PC.out);
  }
  function EH_back(E, R) {
    E(17, 16, 14.5, 10, PC.hair);
    curlsOn(E, R, 0, [[3.5, 11, 3.4], [2.5, 17, 3.5], [3.5, 23, 3.3], [8, 26, 3.3], [17, 27, 3.3], [26, 26, 3.3], [30.5, 23, 3.3], [31.5, 17, 3.5], [30.5, 11, 3.4], [10, 20, 3], [24, 20, 3], [17, 21, 3]]);
    R(9, 17, 2, 1, PC.hairLo); R(23, 18, 2, 1, PC.hairLo); R(16, 24, 2, 1, PC.hairLo);
    E(17, 7, 13.5, 7.5, PC.cap, (x, y) => y <= 10);
    E(12, 3.5, 5, 2, PC.capHi, (x, y) => y <= 10);
    R(17, 1, 1, 9, PC.capLo);
    R(3, 10, 28, 2, PC.cap);
    R(3, 10, 28, 1, PC.capHi);
    R(4, 12, 26, 1, PC.capLo);
    R(13, 9, 8, 2, PC.capHi);
    R(16, 9, 2, 2, PC.capLo);
  }

  SPR.playerAnchor = { x: 17 + OX, y: 60 + D + OY };

  SPR.buildPlayer = function () {
    const both = (cvs) => ({ r: cvs, l: PX.flip(cvs) });
    const N = { dx: 0, dy: 0 };
    const P = (SPR.player = {});
    P.idle = [buildFront({ bob: 0 }), buildFront({ bob: 1 })];
    P.crouch = [buildFront({ squat: true })];
    P.walk = [
      { headDy: 0, back: N, front: N, sw: 0 },
      { headDy: 1, back: { dx: -4, dy: 0 }, front: { dx: 4, dy: -2 }, sw: 3 },
      { headDy: 0, back: N, front: N, sw: 0 },
      { headDy: 1, back: { dx: 4, dy: -2 }, front: { dx: -4, dy: 0 }, sw: -3 },
    ].map(buildSide).map(both);
    P.jump = [buildSide({ headDy: 0, back: { dx: -4, dy: -1 }, front: { dx: 4, dy: -4 }, sw: 5 })].map(both);
    P.climb = [buildBack({ armUp: 'L', legUp: 'R' }), buildBack({ armUp: 'R', legUp: 'L' })];
  };
})();
