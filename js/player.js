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

  // 원본 이미지에서 뽑은 색 (어두운 모자/머리/후드/바지)
  const PC = {
    hair: '#33251b', hairMid: '#46362a', hairHi: '#6b5440', hairLo: '#1b130d',
    skin: '#f0b88f', skinLo: '#cf8f68',
    cap: '#242424', capHi: '#44443f', capLo: '#0e0e0e',
    white: '#f6f6f8', grey: '#b9bccb', greyLo: '#7d8296', hem: '#dcdce2',
    glass: '#0d0c0b', glassHi: '#5b5a60',
    mask: '#2a2a22', maskHi: '#41443a', maskLo: '#15150f',
    navy: '#1b2b5c', navyHi: '#324a8e', navyLo: '#111b3c',
    pants: '#2f2f31', pantsHi: '#4a4a4d', pantsLo: '#1b1b1d',
    shoe: '#1a1a1a', shoeHi: '#5c5c60', sole: '#f1f1f1',
    out: '#08070a',
  };

  // 세로 배치 (원본 비율을 살리되 몸통/바지를 줄인 귀여운 버전)
  const TY = 29;        // 후드티 윗선
  const TH = 13;        // 후드티 몸통 높이
  const PT = TY + TH;   // 바지 윗선 (밑단 흰 띠가 덮음)
  const SY = 52;        // 신발 윗선
  const CW = 40, CH = 64, OX = 3, OY = 2;

  function tk(g) {
    return {
      R: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + OX, y + OY, w, h); },
      E: (cx, cy, rx, ry, c, clip) => PX.ellipse(g, cx + OX, cy + OY, rx, ry, c, clip ? (x, y) => clip(x - OX, y - OY) : null),
    };
  }
  function curlsOn(E, R, hd, list) {
    for (const [x, y, r] of list) E(x, y + hd, r, r, PC.hair);
    for (const [x, y, r] of list) { R(Math.round(x - 1), Math.round(y - r + 1) + hd, 2, 1, PC.hairHi); R(Math.round(x + 1), Math.round(y) + hd, 1, 1, PC.hairMid); }
  }
  // 모자 라벨 (글자 대신 작은 흰 블록 - 로고/문구는 넣지 않음)
  function capLabel(RH, x, y, w) {
    RH(x, y, w, 5, '#0a0a0a');
    for (let i = 0; i < w - 3; i += 3) RH(x + 2 + i, y + 1, 2, 3, PC.white);
    RH(x + 3, y + 2, 1, 1, '#0a0a0a'); RH(x + 9, y + 2, 1, 1, '#0a0a0a');
  }

  /* =======================================================
     정면 (대기 / 숙이기)
     ======================================================= */
  function buildFront(o) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E } = tk(g);
    const sq = !!o.squat;
    const hd = sq ? 8 : o.bob ? 1 : 0;
    const ty = TY + hd, H = sq ? 3 : TH - hd;

    // 바지 + 신발 (통 넓은 바지)
    if (sq) {
      R(2, SY - 9, 30, 9, PC.pants);
      R(2, SY - 9, 30, 1, PC.pantsHi);
      R(16, SY - 6, 2, 6, PC.pantsLo);
      R(8, SY - 7, 1, 7, PC.pantsLo); R(25, SY - 7, 1, 7, PC.pantsLo);
    } else {
      R(5, PT, 24, SY - PT, PC.pants);
      R(3, SY - 4, 28, 4, PC.pants);
      R(16, PT + 3, 2, SY - PT - 3, PC.pantsLo);
      R(5, PT, 1, SY - PT, PC.pantsHi);
      R(10, PT + 2, 1, SY - PT - 5, PC.pantsHi);
      R(24, PT + 2, 1, SY - PT - 5, PC.pantsLo);
      R(7, SY - 4, 4, 1, PC.pantsLo); R(23, SY - 4, 4, 1, PC.pantsLo);
    }
    for (const sx of [3, 18]) {
      R(sx, SY, 13, 3, PC.shoe);
      R(sx + 2, SY, 6, 1, PC.shoeHi);
      R(sx, SY + 3, 13, 1, PC.sole);
    }

    // 후드티 (어두운 네이비)
    R(6, ty, 22, H, PC.navy);
    E(17, ty + 3, 12, 4, PC.navy);
    R(6, ty + 3, 1, H - 3, PC.navyHi);
    R(23, ty + 3, 5, H - 3, PC.navyLo);
    R(9, ty - 1, 6, 3, PC.navyHi); R(19, ty - 1, 6, 3, PC.navyHi); // 후드 깃
    R(15, ty + 3, 4, 2, PC.skin); // 목 (V)
    R(17, ty + 3, 1, H - 3, PC.greyLo);
    if (!sq) {
      R(14, ty + 3, 1, 5, PC.greyLo); R(20, ty + 3, 1, 5, PC.greyLo);
      R(10, ty + H - 5, 14, 5, PC.navyLo);
      R(10, ty + H - 5, 14, 1, PC.navyHi);
    }
    // 소매 (흰 줄 세 개) - 손은 주머니 속
    const armLen = sq ? 2 : H - 2;
    for (const ax of [1, 28]) {
      R(ax, ty + 2, 5, armLen, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, ty + 2, 1, armLen, PC.white);
      R(ax, ty + 2 + armLen, 5, 1, PC.navyLo);
    }
    R(5, ty + H, 24, 3, PC.hem);
    R(5, ty + H + 3, 24, 1, PC.greyLo);

    // 머리
    const EH = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const RH = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    EH(17, 19, 15.5, 9.5, PC.hair);
    curlsOn(E, R, hd, [[3.5, 16, 3.4], [2.5, 21, 3.4], [4, 26, 3], [8, 28, 2.6], [30.5, 16, 3.4], [31.5, 21, 3.4], [30, 26, 3], [26, 28, 2.6]]);
    EH(17, 22, 10.5, 8, PC.skin);
    EH(8, 24, 3, 6, PC.hair);
    EH(26, 24, 3, 6, PC.hair);
    // 앞머리 (사이로 이마가 보임)
    RH(4, 14, 26, 4, PC.hair);
    for (const x of [10, 15, 19, 24]) RH(x, 17, 1, 1, PC.skin);
    RH(5, 18, 4, 1, PC.hair); RH(25, 18, 4, 1, PC.hair); RH(12, 18, 2, 1, PC.hair); RH(21, 18, 2, 1, PC.hair);
    for (const x of [6, 12, 20, 27]) RH(x, 15, 2, 1, PC.hairHi);
    RH(9, 16, 2, 1, PC.hairMid); RH(22, 16, 2, 1, PC.hairMid);
    // 선글라스 (큰 사각 렌즈)
    RH(4, 19, 26, 1, PC.glass);
    RH(5, 20, 11, 4, PC.glass);
    RH(18, 20, 11, 4, PC.glass);
    RH(16, 19, 2, 2, PC.glass);
    RH(7, 20, 4, 1, PC.glassHi); RH(7, 21, 1, 1, PC.glassHi);
    RH(20, 20, 4, 1, PC.glassHi); RH(20, 21, 1, 1, PC.glassHi);
    for (const x of [5, 15, 18, 28]) RH(x, 23, 1, 1, PC.skin);
    // 마스크 (올리브 블랙)
    EH(17, 27.5, 9.5, 4.2, PC.mask, (x, y) => y >= 24);
    RH(8, 24, 18, 1, PC.maskHi);
    RH(8, 26, 18, 1, PC.maskLo); RH(9, 28, 16, 1, PC.maskLo);
    RH(6, 23, 2, 2, PC.skin); RH(26, 23, 2, 2, PC.skin); // 귀
    // 모자 (큰 버킷형 돔 + 납작한 챙)
    EH(17, 9, 15.5, 9.5, PC.cap, (x, y) => y <= 12);
    EH(11, 4, 6, 2.5, PC.capHi, (x, y) => y <= 12);
    RH(17, 0, 1, 10, PC.capLo);
    RH(5, 10, 24, 1, PC.capLo);
    capLabel(RH, 9, 5, 16);
    RH(1, 12, 32, 3, PC.cap);
    RH(1, 12, 32, 1, PC.capHi);
    RH(2, 14, 30, 1, PC.capLo);
    RH(3, 15, 28, 1, PC.capLo);
    return PX.outline(c, PC.out);
  }

  /* =======================================================
     옆모습 (오른쪽 바라봄) : 걷기 / 점프
     ======================================================= */
  function buildSide(pose, raw) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E } = tk(g);
    const hd = pose.headDy || 0;
    const bk = pose.back || { dx: 0, dy: 0 }, fr = pose.front || { dx: 0, dy: 0 };
    const sw = pose.sw || 0;
    const ty = TY + hd, H = TH - hd;

    const leg = (px, pw, dx, dy, col, hi, sx, sw2) => {
      const h = Math.max(3, SY - PT + Math.min(0, dy));
      R(px + dx, PT, pw, h, col);
      R(px + dx, PT, 1, h, hi);
      R(px + dx - 1, PT + h - 3, pw + 2, 3, col);
      const sy = SY + dy;
      R(sx + dx, sy, sw2, 3, PC.shoe);
      R(sx + dx + 2, sy, 5, 1, PC.shoeHi);
      R(sx + dx, sy + 3, sw2, 1, PC.sole);
    };
    leg(7, 11, bk.dx, bk.dy, PC.pantsLo, PC.pants, 4, 13);
    leg(15, 12, fr.dx, fr.dy, PC.pants, PC.pantsHi, 13, 15);

    R(8, ty, 17, H, PC.navy);
    R(22, ty + 2, 3, H - 2, PC.navyLo);
    R(8, ty + 2, 1, H - 2, PC.navyHi);
    E(15, ty + 1, 8.5, 3.5, PC.navyHi);
    R(6, ty + H, 21, 3, PC.hem);
    R(6, ty + H + 3, 21, 1, PC.greyLo);
    const armSeg = (ax, y0, h) => {
      R(ax, y0, 5, h, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, y0, 1, h, PC.white);
    };
    armSeg(12, ty + 2, 4);
    armSeg(12 + Math.round(sw / 2), ty + 6, 3);
    E(14 + Math.round(sw / 2) + 2, ty + 11, 2.3, 2.3, PC.skin);

    const EH = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const RH = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    EH(14, 19, 13.5, 9.5, PC.hair);
    curlsOn(E, R, hd, [[3, 16, 3.4], [2.5, 21, 3.4], [4, 26, 3], [9, 28, 2.8], [15, 28, 2.4], [21, 14, 3]]);
    EH(21, 22, 7, 7.5, PC.skin);
    EH(13, 22, 3.4, 6.5, PC.hair);
    RH(11, 14, 13, 4, PC.hair);
    for (const x of [17, 21]) RH(x, 17, 1, 1, PC.skin);
    RH(13, 15, 2, 1, PC.hairHi); RH(19, 15, 2, 1, PC.hairHi);
    RH(4, 19, 26, 1, PC.glass);
    RH(16, 20, 13, 4, PC.glass);
    RH(28, 23, 1, 1, PC.skin);
    RH(18, 20, 4, 1, PC.glassHi); RH(18, 21, 1, 1, PC.glassHi);
    EH(20, 27.5, 8.5, 4.2, PC.mask, (x, y) => y >= 24);
    RH(13, 24, 15, 1, PC.maskHi);
    RH(13, 26, 14, 1, PC.maskLo); RH(13, 28, 13, 1, PC.maskLo);
    RH(8, 25, 7, 1, PC.maskLo);
    EH(14, 9, 14, 9.5, PC.cap, (x, y) => y <= 12);
    EH(9, 4, 6, 2.5, PC.capHi, (x, y) => y <= 12);
    RH(14, 0, 1, 10, PC.capLo);
    RH(3, 12, 14, 3, PC.cap); RH(3, 14, 14, 1, PC.capLo);
    RH(15, 12, 19, 3, PC.cap); RH(15, 12, 19, 1, PC.capHi); RH(15, 14, 19, 1, PC.capLo);
    capLabel(RH, 20, 5, 11);
    return raw ? c : PX.outline(c, PC.out);
  }

  /* =======================================================
     뒷모습 (사다리 오르기) : 번갈아 손/발을 올림
     ======================================================= */
  function buildBack(o) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E } = tk(g);
    const armUp = o.armUp || 'L', legUp = o.legUp || 'L';
    const ty = TY;

    const leg = (x, up) => {
      const h = up ? SY - PT - 5 : SY - PT;
      R(x, PT, 12, h, PC.pants);
      R(x, PT, 1, h, PC.pantsHi);
      R(x - 1, PT + h - 2, 14, 2, PC.pants);
      const sy = up ? SY - 5 : SY;
      R(x - 1, sy, 14, 3, PC.shoe);
      R(x + 1, sy, 5, 1, PC.shoeHi);
      R(x - 1, sy + 3, 14, 1, PC.sole);
    };
    leg(4, legUp === 'L');
    leg(18, legUp === 'R');
    R(16, PT + 1, 2, 5, PC.pantsLo);

    R(6, ty, 22, TH, PC.navy);
    E(17, ty + 3, 12, 4, PC.navy);
    R(6, ty + 3, 1, TH - 3, PC.navyHi);
    R(23, ty + 3, 5, TH - 3, PC.navyLo);
    E(17, ty + 2, 9, 4, PC.navyHi);
    R(17, ty + 5, 1, TH - 5, PC.navyLo);
    R(5, ty + TH, 24, 3, PC.hem);
    R(5, ty + TH + 3, 24, 1, PC.greyLo);

    E(17, 19, 15.5, 10.5, PC.hair);
    curlsOn(E, R, 0, [[3.5, 16, 3.5], [2.5, 21, 3.5], [4, 26, 3.3], [9, 29, 3.3], [17, 30, 3.3], [25, 29, 3.3], [30, 26, 3.3], [31.5, 21, 3.5], [30.5, 16, 3.5], [10, 24, 3], [24, 24, 3], [17, 25, 3]]);
    R(9, 21, 2, 1, PC.hairLo); R(23, 22, 2, 1, PC.hairLo); R(16, 28, 2, 1, PC.hairLo);
    E(17, 9, 15.5, 9.5, PC.cap, (x, y) => y <= 12);
    E(11, 4, 6, 2.5, PC.capHi, (x, y) => y <= 12);
    R(17, 0, 1, 11, PC.capLo);
    R(1, 12, 32, 3, PC.cap);
    R(1, 12, 32, 1, PC.capHi);
    R(2, 14, 30, 1, PC.capLo);
    R(13, 10, 8, 2, PC.capHi);
    R(16, 10, 2, 2, PC.capLo);

    const arm = (side, high) => {
      const ax = side === 'L' ? 0 : 29, hy = high ? 20 : 28;
      R(ax, hy, 5, ty + 5 - hy, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, hy, 1, ty + 5 - hy, PC.white);
      E(ax + 2.5, hy - 1.5, 2.6, 2.6, PC.skin);
    };
    arm('L', armUp === 'L');
    arm('R', armUp === 'R');
    return PX.outline(c, PC.out);
  }

  // 표지판용 작은 점프 그림 : 정확히 1/2 로 줄이고(블록 안에서 가장 많은 색 선택) 다시 외곽선
  SPR.miniJump = function () {
    const src = buildSide({ headDy: 0, back: { dx: -4, dy: -1 }, front: { dx: 4, dy: -4 }, sw: 5 }, true);
    const w = src.width >> 1, h = src.height >> 1;
    const out = cv(w + 2, h + 2), og = g2(out);
    og.imageSmoothingEnabled = false;
    og.drawImage(src, 0, 0, src.width, src.height, 1, 1, w, h);
    return PX.outline(out, PC.out);
  };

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
