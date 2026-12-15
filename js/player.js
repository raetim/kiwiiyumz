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
    hair: '#7a4d2c', hairHi: '#b27a4a', hairLo: '#4d2d19',
    skin: '#f7d3b0', skinLo: '#d9a67e',
    cap: '#2c2c36', capHi: '#55556a', capLo: '#17171f',
    white: '#fafafa', grey: '#cfd3e4', greyLo: '#8e94b0',
    glass: '#15151d', glassMid: '#2e2e3e', glassHi: '#d3dcf7',
    mask: '#33453a', maskHi: '#56705f', maskLo: '#1d2922',
    navy: '#243a8c', navyHi: '#4465ca', navyLo: '#16235f',
    pants: '#3a3a45', pantsHi: '#5d5d70', pantsLo: '#22222b',
    shoe: '#1d1d25', shoeHi: '#454556', sole: '#f4f4f4',
    out: '#0a0912',
  };

  // 세로 배치 (귀여운 2.2등신 느낌: 큰 머리 + 짧은 몸)
  const TH = 8;   // 후드티 몸통 높이
  const PT = 37;  // 바지 윗선
  const SY = 48;  // 신발 윗선
  const CW = 40, CH = 58, OX = 3, OY = 2;

  function tk(g) {
    return {
      R: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + OX, y + OY, w, h); },
      E: (cx, cy, rx, ry, c, clip) => PX.ellipse(g, cx + OX, cy + OY, rx, ry, c, clip ? (x, y) => clip(x - OX, y - OY) : null),
      L: (x0, y0, x1, y1, c, t) => PX.line(g, x0 + OX, y0 + OY, x1 + OX, y1 + OY, c, t),
    };
  }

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
    const hd = sq ? 8 : o.bob ? 1 : 0;
    const ty = 28 + hd, H = sq ? 3 : TH - hd;

    // 바지 + 신발
    if (sq) {
      R(3, SY - 8, 28, 8, PC.pants);
      R(3, SY - 8, 28, 1, PC.pantsHi);
      R(16, SY - 5, 2, 5, PC.pantsLo);
      R(8, SY - 6, 1, 6, PC.pantsLo);
      R(25, SY - 6, 1, 6, PC.pantsLo);
    } else {
      R(6, PT, 22, SY - PT, PC.pants);
      R(3, SY - 3, 13, 3, PC.pants);
      R(18, SY - 3, 13, 3, PC.pants);
      R(16, PT + 3, 2, SY - PT - 3, PC.pantsLo);
      R(6, PT, 1, SY - PT, PC.pantsHi);
      R(11, PT + 2, 1, SY - PT - 4, PC.pantsHi);
      R(23, PT + 2, 1, SY - PT - 4, PC.pantsLo);
      R(8, PT + 6, 3, 1, PC.pantsLo);
      R(22, PT + 7, 3, 1, PC.pantsHi);
    }
    for (const sx of [3, 18]) {
      R(sx, SY, 13, 3, PC.shoe);
      R(sx + 1, SY, 5, 1, PC.shoeHi);
      R(sx, SY + 3, 13, 1, PC.sole);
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
      R(14, ty + 2, 1, 4, PC.greyLo); R(20, ty + 2, 1, 4, PC.greyLo);
      R(11, ty + H - 3, 12, 2, PC.navyLo);
      R(11, ty + H - 3, 12, 1, PC.navyHi);
    }
    // 소매 (흰 줄 세 개) - 손은 주머니 속
    const armLen = sq ? 2 : 6;
    for (const ax of [2, 27]) {
      R(ax, ty + 2, 5, armLen, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, ty + 2, 1, armLen, PC.white);
      R(ax, ty + 2 + armLen, 5, 1, PC.navyLo);
    }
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
    RH(5, 11, 7, 4, PC.hair); RH(22, 11, 7, 4, PC.hair);
    RH(12, 11, 10, 1, PC.hair);
    RH(13, 12, 2, 2, PC.hair); RH(18, 12, 3, 2, PC.hair);
    RH(7, 12, 2, 1, PC.hairHi); RH(24, 12, 2, 1, PC.hairHi); RH(13, 11, 2, 1, PC.hairHi);
    // 선글라스
    RH(5, 15, 24, 1, PC.glass);
    RH(5, 16, 11, 4, PC.glass);
    RH(18, 16, 11, 4, PC.glass);
    RH(16, 15, 2, 2, PC.glass);
    RH(5, 18, 11, 2, PC.glassMid); RH(18, 18, 11, 2, PC.glassMid);
    for (const x of [5, 15, 18, 28]) RH(x, 19, 1, 1, PC.skin);
    RH(7, 16, 3, 1, PC.glassHi); RH(7, 17, 1, 1, PC.glassHi);
    RH(20, 16, 3, 1, PC.glassHi); RH(20, 17, 1, 1, PC.glassHi);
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
    for (const x of [10, 13, 16, 19, 22]) RH(x, 4, 2, 3, PC.white);
    RH(11, 5, 1, 1, PC.capLo); RH(17, 5, 1, 1, PC.capLo); RH(23, 4, 1, 1, PC.capLo); RH(14, 6, 1, 1, PC.capLo); RH(20, 4, 1, 1, PC.capLo);
    return PX.outline(c, PC.out);
  }

  /* =======================================================
     옆모습 (오른쪽 바라봄) : 걷기 / 점프
     ======================================================= */
  function buildSide(pose, raw) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E, L } = tk(g);
    const hd = pose.headDy || 0;
    const bk = pose.back || { dx: 0, dy: 0 }, fr = pose.front || { dx: 0, dy: 0 };
    const sw = pose.sw || 0;
    const ty = 28 + hd, H = TH - hd;

    const leg = (px, pw, dx, dy, col, hi, sx, sw2) => {
      const h = Math.max(3, SY - PT + Math.min(0, dy));
      R(px + dx, PT, pw, h, col);
      R(px + dx, PT, 1, h, hi);
      R(px + dx - 1, PT + h - 3, pw + 2, 3, col);
      R(px + dx - 1, PT + h - 3, 1, 3, hi);
      const sy = SY + dy;
      R(sx + dx, sy, sw2, 3, PC.shoe);
      R(sx + dx + 1, sy, 5, 1, PC.shoeHi);
      R(sx + dx, sy + 3, sw2, 1, PC.sole);
    };
    leg(8, 10, bk.dx, bk.dy, PC.pantsLo, PC.pants, 5, 13);
    leg(15, 11, fr.dx, fr.dy, PC.pants, PC.pantsHi, 14, 14);

    // 후드티
    R(8, ty, 16, H, PC.navy);
    R(21, ty + 2, 3, H - 2, PC.navyLo);
    R(8, ty + 2, 1, H - 2, PC.navyHi);
    E(15, ty + 1, 8, 3.5, PC.navyHi);
    R(6, ty + H, 20, 3, PC.white);
    R(6, ty + H + 3, 20, 1, PC.grey);
    // 앞쪽 팔 (소매 흰 줄 세 개) - 위/아래를 나눠 세로 줄이 깨지지 않게
    const armSeg = (ax, y0, h) => {
      R(ax, y0, 5, h, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, y0, 1, h, PC.white);
    };
    armSeg(12, ty + 2, 3);
    armSeg(12 + Math.round(sw / 2), ty + 5, 2);
    E(14 + Math.round(sw / 2) + 2, ty + 9, 2.3, 2.3, PC.skin);

    // 머리
    const EH = (cx, cy, rx, ry, col, clip) => E(cx, cy + hd, rx, ry, col, clip ? (x, y) => clip(x, y - hd) : null);
    const RH = (x, y, w, h, col) => R(x, y + hd, w, h, col);
    EH(14, 16, 12.5, 9.5, PC.hair);
    curlsOn(E, R, hd, [[3, 12, 3.2], [2.5, 17, 3.4], [3.5, 22, 3.2], [8, 25, 3.2], [14, 26, 2.6], [20, 10, 3]]);
    EH(21, 19, 6.5, 7, PC.skin);
    EH(12.5, 18, 3.2, 6.5, PC.hair);
    RH(13, 11, 7, 4, PC.hair);
    RH(20, 11, 3, 1, PC.hair); RH(21, 12, 2, 2, PC.hair);
    RH(15, 12, 2, 1, PC.hairHi);
    RH(4, 15, 26, 1, PC.glass);
    RH(16, 16, 13, 4, PC.glass);
    RH(16, 18, 13, 2, PC.glassMid);
    RH(28, 19, 1, 1, PC.skin);
    RH(18, 16, 3, 1, PC.glassHi); RH(18, 17, 1, 1, PC.glassHi);
    EH(20, 23.5, 8, 5, PC.mask, (x, y) => y >= 20);
    RH(14, 20, 14, 1, PC.maskHi);
    RH(14, 23, 13, 1, PC.maskLo); RH(14, 25, 13, 1, PC.maskLo);
    RH(6, 21, 9, 1, PC.maskLo);
    EH(14, 7, 12.5, 7.5, PC.cap, (x, y) => y <= 10);
    EH(10, 3.5, 5, 2, PC.capHi, (x, y) => y <= 10);
    RH(14, 1, 1, 8, PC.capLo);
    RH(3, 10, 12, 2, PC.cap); RH(3, 12, 12, 1, PC.capLo);
    RH(15, 10, 17, 2, PC.cap); RH(15, 10, 17, 1, PC.capHi); RH(15, 12, 17, 1, PC.capLo);
    RH(19, 3, 9, 5, PC.capLo); RH(20, 4, 2, 3, PC.white); RH(23, 4, 2, 3, PC.white); RH(21, 5, 1, 1, PC.capLo);
    return raw ? c : PX.outline(c, PC.out);
  }

  /* =======================================================
     뒷모습 (사다리 오르기) : 번갈아 손/발을 올림
     ======================================================= */
  function buildBack(o) {
    const c = cv(CW, CH), g = g2(c);
    const { R, E, L } = tk(g);
    const armUp = o.armUp || 'L', legUp = o.legUp || 'L';
    const ty = 28;

    const leg = (x, up) => {
      const h = up ? SY - PT - 5 : SY - PT;
      R(x, PT, 11, h, PC.pants);
      R(x, PT, 1, h, PC.pantsHi);
      R(x - 1, PT + h - 2, 13, 2, PC.pants);
      const sy = up ? SY - 5 : SY;
      R(x - 1, sy, 13, 3, PC.shoe);
      R(x, sy, 5, 1, PC.shoeHi);
      R(x - 1, sy + 3, 13, 1, PC.sole);
    };
    leg(5, legUp === 'L');
    leg(18, legUp === 'R');
    R(16, PT + 1, 2, 5, PC.pantsLo);

    R(7, ty, 20, TH, PC.navy);
    E(17, ty + 3, 11, 4, PC.navy);
    R(7, ty + 3, 1, TH - 3, PC.navyHi);
    R(23, ty + 3, 4, TH - 3, PC.navyLo);
    E(17, ty + 2, 8, 4, PC.navyHi);
    R(17, ty + 5, 1, TH - 5, PC.navyLo);
    R(6, ty + TH, 22, 3, PC.white);
    R(6, ty + TH + 3, 22, 1, PC.grey);

    // 머리 (뒤통수)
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

    // 팔 (머리 옆으로 쭉 뻗어 사다리를 잡음)
    const arm = (side, high) => {
      const ax = side === 'L' ? 1 : 28, hy = high ? 16 : 24;
      R(ax, hy, 5, ty + 5 - hy, PC.navy);
      for (const dx of [0, 2, 4]) R(ax + dx, hy, 1, ty + 5 - hy, PC.white);
      E(ax + 2.5, hy - 1.5, 2.6, 2.6, PC.skin);
    };
    arm('L', armUp === 'L');
    arm('R', armUp === 'R');
    return PX.outline(c, PC.out);
  }

  SPR.playerAnchor = { x: 17 + OX, y: SY + 4 + OY };
  SPR.playerH = { stand: SY + 4, crouch: SY + 4 - 8 };

  // 표지판용 작은 점프 그림 : 정확히 1/2 로 줄이고(블록 안에서 가장 많은 색 선택) 다시 외곽선
  SPR.miniJump = function () {
    const src = buildSide({ headDy: 0, back: { dx: -4, dy: -1 }, front: { dx: 4, dy: -4 }, sw: 5 }, true);
    const w = src.width >> 1, h = src.height >> 1;
    const sd = PX.g(src).getImageData(0, 0, src.width, src.height).data;
    const out = cv(w + 2, h + 2), og = g2(out);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cnt = {};
        let n = 0;
        for (let k = 0; k < 4; k++) {
          const px = x * 2 + (k & 1), py = y * 2 + (k >> 1), i = (py * src.width + px) * 4;
          if (sd[i + 3] < 128) continue;
          n++;
          const key = sd[i] + ',' + sd[i + 1] + ',' + sd[i + 2];
          cnt[key] = (cnt[key] || 0) + 1;
        }
        if (n < 2) continue;
        let best = null;
        for (const k2 in cnt) if (!best || cnt[k2] > cnt[best]) best = k2;
        og.fillStyle = 'rgb(' + best + ')';
        og.fillRect(x + 1, y + 1, 1, 1);
      }
    }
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
