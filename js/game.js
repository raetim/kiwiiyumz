'use strict';
/* =========================================================
   GAME : 메인 루프 / 물리 / 렌더링
   - 논리 60Hz 고정, 화면은 정수 좌표로만 그림
   - 애니메이션은 전부 "프레임 끊기" 방식 (보간 / 이징 없음)
   ========================================================= */
(function () {
  const canvas = document.getElementById('view');
  const ctx = canvas.getContext('2d');
  let VW = 480, VH = 270;

  /* ---------- 상수 ---------- */
  const SPEED = 1.5;
  const GRAV = 0.215;
  const JUMP_V = 5.0;
  const MAXFALL = 7;
  const CLIMB = 1.2;
  const HW = 7; // 히트박스 반폭
  const HSTAND = 40, HCROUCH = 26;
  const STEP = 1000 / 60;

  /* ---------- 입력 ---------- */
  const keys = { left: false, right: false, up: false, down: false, jump: false };
  window.__keys = keys;
  const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'jump', Spacebar: 'jump' };
  let prevJump = false;

  /* ---------- 상태 ---------- */
  let mode = 'play'; // play | enter | wipeIn | panel | wipeOut | leave
  let tick = 0;
  let kiwiCount = 0;
  const cam = { x: 0, y: 0 };
  const P = {
    x: 0, y: 0, vx: 0, vy: 0, face: 1, grounded: false, crouch: false,
    coyote: 0, jbuf: 0, climb: null, climbCd: 0, climbAnim: 0, walkT: 0,
    safe: { x: 0, y: 0 }, blink: 0, sink: 0, wasGrounded: false,
  };
  let activePipe = null;
  let wipe = { t: 0, dir: 1, color: '#f42b83' };
  const fx = []; // 스파클
  let hintPipe = null;

  window.__game = { P, cam, get mode() { return mode; }, get kiwi() { return kiwiCount; }, keys };

  /* ---------- 리사이즈 : 정수 배율(기기 픽셀 기준)로 꽉 채움 ---------- */
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const dw = window.innerWidth * dpr, dh = window.innerHeight * dpr;
    const sdev = Math.max(1, Math.round(Math.min(dw / 480, dh / 270)));
    VW = Math.ceil(dw / sdev);
    VH = Math.ceil(dh / sdev);
    canvas.width = VW;
    canvas.height = VH;
    canvas.style.width = (VW * sdev) / dpr + 'px';
    canvas.style.height = (VH * sdev) / dpr + 'px';
    ctx.imageSmoothingEnabled = false;
    BG.pattern = null;
    clampCam();
  }
  function clampCam() {
    cam.x = Math.max(0, Math.min(World.W - VW, cam.x));
    cam.y = Math.max(0, Math.min(World.H - VH, cam.y));
  }

  /* ---------- 충돌용 지지면 ---------- */
  const supports = [];
  function buildSupports() {
    World.platformList.forEach((p) => supports.push({ x1: p.x, x2: p.x + p.w, y: p.y }));
    World.pipes.forEach((p) => supports.push({ x1: p.x, x2: p.x + p.w, y: p.y - p.h, pipe: p }));
  }

  function boxH() { return P.crouch ? HCROUCH : HSTAND; }

  function moveX(dx) {
    P.x += dx;
    P.x = Math.max(HW, Math.min(World.W - HW, P.x));
    const t = P.y - boxH();
    for (const pp of World.pipes) {
      if (P.x + HW > pp.x && P.x - HW < pp.x + pp.w && P.y > pp.y - pp.h && t < pp.y) {
        if (dx > 0) P.x = pp.x - HW;
        else if (dx < 0) P.x = pp.x + pp.w + HW;
        else P.x = P.x < pp.x + pp.w / 2 ? pp.x - HW : pp.x + pp.w + HW;
      }
    }
  }

  function moveY(dy) {
    const prev = P.y;
    P.y += dy;
    P.grounded = false;
    if (dy >= 0) {
      let best = null;
      for (const s of supports) {
        if (P.x + HW - 3 > s.x1 && P.x - HW + 3 < s.x2 && prev <= s.y + 0.001 && P.y >= s.y) {
          if (!best || s.y < best.y) best = s;
        }
      }
      if (best) {
        if (P.vy > 2.5 && !P.climb) Snd.land();
        P.y = best.y;
        P.vy = 0;
        P.grounded = true;
      }
    }
  }

  /* ---------- 사다리 ---------- */
  function ladderNear(forDown) {
    for (const l of World.ladders) {
      if (Math.abs(P.x - l.x) > 9) continue;
      if (forDown) {
        if (P.grounded && Math.abs(P.y - l.top) <= 1) return l;
      } else if (P.y > l.top + 3 && P.y <= l.bottom + 1) return l;
    }
    return null;
  }

  /* ---------- 파이프 ---------- */
  function pipeUnder() {
    if (!P.grounded) return null;
    for (const pp of World.pipes) {
      if (Math.abs(P.y - (pp.y - pp.h)) <= 1 && Math.abs(P.x - (pp.x + pp.w / 2)) <= pp.w / 2 - 5) return pp;
    }
    return null;
  }

  /* ---------- 플레이어 업데이트 ---------- */
  function updatePlayer() {
    const L = keys.left, R = keys.right, U = keys.up, D = keys.down;
    if (keys.jump && !prevJump) P.jbuf = 6;
    prevJump = keys.jump;
    if (P.jbuf > 0) P.jbuf--;
    if (P.climbCd > 0) P.climbCd--;
    if (P.blink > 0) P.blink--;
    const dir = (R ? 1 : 0) - (L ? 1 : 0);

    /* 사다리 매달림 */
    if (P.climb) {
      const l = P.climb;
      P.x = l.x;
      P.vx = 0; P.vy = 0;
      const dy = (D ? 1 : 0) - (U ? 1 : 0);
      P.y += dy * CLIMB;
      if (dy !== 0) P.climbAnim++;
      if (P.jbuf > 0) {
        P.jbuf = 0;
        P.climb = null;
        P.climbCd = 14;
        P.vy = -3.4;
        P.vx = dir * SPEED;
        if (dir) P.face = dir;
        Snd.jump();
      } else if (P.y <= l.top) {
        P.y = l.top; P.climb = null; P.climbCd = 10; P.grounded = true;
      } else if (P.y >= l.bottom) {
        P.y = l.bottom; P.climb = null; P.climbCd = 10; P.grounded = true;
      }
      return;
    }
    if (P.climbCd === 0) {
      if (U) {
        const l = ladderNear(false);
        if (l) { P.climb = l; P.x = l.x; P.vy = 0; P.crouch = false; return; }
      } else if (D) {
        const l = ladderNear(true);
        if (l) { P.climb = l; P.x = l.x; P.y = l.top + 3; P.vy = 0; P.crouch = false; return; }
      }
    }

    /* 파이프 들어가기 */
    if (D && P.grounded) {
      const pp = pipeUnder();
      if (pp) { startEnter(pp); return; }
    }

    P.crouch = P.grounded && D;
    let mv = P.crouch ? 0 : dir;
    P.vx = mv * SPEED;
    if (mv) P.face = mv;

    /* 점프 */
    if (P.grounded) P.coyote = 5; else if (P.coyote > 0) P.coyote--;
    if (P.jbuf > 0 && P.coyote > 0) {
      P.vy = -JUMP_V;
      P.jbuf = 0;
      P.coyote = 0;
      P.grounded = false;
      P.crouch = false;
      Snd.jump();
    }
    P.vy = Math.min(P.vy + GRAV, MAXFALL);
    if (P.vx) moveX(P.vx);
    moveY(P.vy);

    if (P.vx && P.grounded) P.walkT++; else if (!P.vx) P.walkT = 0;

    /* 안전 위치 기록 / 낙하 복귀 */
    if (P.grounded) {
      for (const s of supports) {
        if (!s.pipe && Math.abs(P.y - s.y) < 1 && P.x > s.x1 + 20 && P.x < s.x2 - 20) { P.safe.x = P.x; P.safe.y = P.y; }
      }
    }
    if (P.y > World.H + 80) {
      P.x = P.safe.x; P.y = P.safe.y; P.vx = P.vy = 0; P.blink = 36;
      Snd.pop();
    }

    /* 키위 */
    const t = P.y - boxH();
    for (const k of World.kiwis) {
      if (k.got) continue;
      if (Math.abs(k.x - P.x) < HW + 7 && k.y + 7 > t && k.y - 7 < P.y) {
        k.got = true;
        kiwiCount++;
        fx.push({ x: k.x, y: k.y, t: 0 });
        Snd.kiwi();
      }
    }
  }

  /* ---------- 파이프 진입 / 복귀 시퀀스 ---------- */
  function startEnter(pp) {
    activePipe = pp;
    mode = 'enter';
    P.sink = 0; P.vx = 0; P.vy = 0;
    P.x = pp.x + pp.w / 2;
    P.crouch = true;
    P.t0 = tick;
    Snd.pipe();
  }
  function updateEnter() {
    const dt = tick - P.t0;
    if (dt > 8) P.sink = Math.min(52, (dt - 8) * 2);
    if (P.sink >= 52) {
      mode = 'wipeIn';
      wipe = { t: 0, dir: 1, color: activePipe.color };
    }
  }
  const WIPE_STEPS = 8, WIPE_TICKS = 4;
  function updateWipe() {
    wipe.t++;
    if (wipe.t >= WIPE_STEPS * WIPE_TICKS + 4) {
      if (wipe.dir === 1) { openPanel(activePipe); }
      else { mode = 'leave'; P.t0 = tick; Snd.pop(); }
    }
  }
  function updateLeave() {
    const dt = tick - P.t0;
    P.sink = Math.max(0, 52 - dt * 2);
    if (P.sink <= 0) {
      mode = 'play';
      P.crouch = false;
      P.grounded = true;
      P.vy = 0;
      activePipe = null;
    }
  }

  /* ---------- 패널(DOM) ---------- */
  const panel = document.getElementById('panel');
  const panelTitle = document.getElementById('panelTitle');
  const panelBody = document.getElementById('panelBody');
  const panelWin = panel.querySelector('.win');
  function openPanel(pp) {
    const s = (window.SECTIONS && window.SECTIONS[pp.id]) || { title: pp.label, html: '<p>준비 중이에요.</p>', color: pp.color };
    panelTitle.textContent = s.title;
    panelBody.innerHTML = s.html;
    panelWin.style.setProperty('--c', s.color || pp.color);
    panel.hidden = false;
    panelBody.scrollTop = 0;
    mode = 'panel';
    clearKeys();
  }
  function closePanel() {
    if (mode !== 'panel') return;
    panel.hidden = true;
    mode = 'wipeOut';
    wipe = { t: 0, dir: -1, color: activePipe ? activePipe.color : '#f42b83' };
  }
  document.getElementById('panelClose').addEventListener('click', closePanel);
  panel.addEventListener('pointerdown', (e) => { if (e.target === panel) closePanel(); });

  function clearKeys() {
    for (const k in keys) keys[k] = false;
    prevJump = false;
  }

  /* ---------- 키보드 ---------- */
  window.addEventListener('keydown', (e) => {
    Snd.init();
    if (e.key === 'Escape' || e.key === 'Esc') { closePanel(); return; }
    if (e.key === 'm' || e.key === 'M') { Snd.toggle(); return; }
    const k = KEYMAP[e.key] || (e.code === 'Space' ? 'jump' : null);
    if (!k) return;
    e.preventDefault();
    if (mode === 'panel') return;
    keys[k] = true;
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.key] || (e.code === 'Space' ? 'jump' : null);
    if (!k) return;
    e.preventDefault();
    keys[k] = false;
  });
  window.addEventListener('blur', clearKeys);

  /* ---------- 터치 버튼 (iPad 등) ---------- */
  const touch = document.getElementById('touch');
  const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (isTouch) touch.hidden = false;
  touch.querySelectorAll('button').forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => { e.preventDefault(); Snd.init(); if (mode !== 'panel') keys[k] = true; b.classList.add('on'); };
    const up = (e) => { e.preventDefault(); keys[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  /* ---------- 캔버스 클릭 : 음소거 아이콘 ---------- */
  let muteRect = { x: 0, y: 0, w: 0, h: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    Snd.init();
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) * VW) / r.width, y = ((e.clientY - r.top) * VH) / r.height;
    if (x >= muteRect.x && x <= muteRect.x + muteRect.w && y >= muteRect.y && y <= muteRect.y + muteRect.h) Snd.toggle();
  });

  /* ---------- 카메라 ---------- */
  function updateCamera(snap) {
    cam.x = Math.round(P.x - VW / 2);
    const fy = P.y - 18;
    if (snap) cam.y = Math.round(P.y - VH * 0.62);
    else {
      const top = cam.y + VH * 0.3, bot = cam.y + VH * 0.66;
      if (fy < top) cam.y = Math.round(fy - VH * 0.3);
      else if (fy > bot) cam.y = Math.round(fy - VH * 0.66);
    }
    clampCam();
  }

  /* ---------- 업데이트 ---------- */
  function update() {
    tick++;
    if (mode === 'play') updatePlayer();
    else if (mode === 'enter') updateEnter();
    else if (mode === 'wipeIn' || mode === 'wipeOut') updateWipe();
    else if (mode === 'leave') updateLeave();
    for (let i = fx.length - 1; i >= 0; i--) { fx[i].t++; if (fx[i].t >= 16) fx.splice(i, 1); }
    hintPipe = mode === 'play' ? pipeUnder() : null;
    updateCamera(false);
  }

  /* ---------- 렌더 ---------- */
  function playerFrame() {
    const A = SPR.player;
    if (mode === 'enter' || mode === 'leave' || mode === 'wipeIn' || mode === 'wipeOut' || mode === 'panel') return A.crouch[0][P.face > 0 ? 'r' : 'l'];
    if (P.climb) return A.climb[Math.floor(P.climbAnim / 8) % 2].r;
    const side = P.face > 0 ? 'r' : 'l';
    if (!P.grounded) return A.jump[0][side];
    if (P.crouch) return A.crouch[0][side];
    if (P.vx !== 0) return A.walk[Math.floor(P.walkT / 7) % 4][side];
    return A.idle[Math.floor(tick / 30) % 2][side];
  }

  function drawPipe(pp, sx, sy) {
    const img = SPR.pipe(pp.color);
    ctx.drawImage(img, pp.x - 1 - sx, pp.y - pp.h - 1 - sy);
  }

  function render() {
    const sx = cam.x, sy = cam.y;
    BG.draw(ctx, VW, VH, sx, sy, tick);
    ctx.drawImage(World.back, sx, sy, VW, VH, 0, 0, VW, VH);

    // 파이프 (평소: 플레이어 뒤)
    const sinking = mode === 'enter' || mode === 'leave' || mode === 'wipeIn' || mode === 'wipeOut' || mode === 'panel';
    World.pipes.forEach((pp) => { if (!(sinking && pp === activePipe)) drawPipe(pp, sx, sy); });

    // 키위
    for (const k of World.kiwis) {
      if (k.got) continue;
      if (k.x < sx - 12 || k.x > sx + VW + 12 || k.y < sy - 12 || k.y > sy + VH + 12) continue;
      const img = SPR.kiwi[(Math.floor(tick / 8) + k.ph) % 4];
      ctx.drawImage(img, k.x - 9 - sx, k.y - 9 - sy);
    }
    for (const f of fx) ctx.drawImage(SPR.sparkle[Math.min(3, Math.floor(f.t / 4))], f.x - 12 - sx, f.y - 12 - sy);

    // 플레이어
    const fr = playerFrame();
    const ax = SPR.playerAnchor.x, ay = SPR.playerAnchor.y;
    const px = Math.round(P.x) - ax - sx, py = Math.round(P.y) - ay - sy;
    if (!(P.blink > 0 && Math.floor(P.blink / 3) % 2 === 0)) {
      if (sinking && activePipe) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, VW, activePipe.y - sy);
        ctx.clip();
        ctx.drawImage(fr, px, py + P.sink);
        ctx.restore();
        drawPipe(activePipe, sx, sy);
      } else {
        ctx.drawImage(fr, px, py);
      }
    }

    ctx.drawImage(World.front, sx, sy, VW, VH, 0, 0, VW, VH);

    // 파이프 라벨
    World.pipes.forEach((pp) => {
      const cx = pp.x + pp.w / 2 - sx;
      const top = pp.y - pp.h - sy;
      if (cx < -80 || cx > VW + 80 || top < -60 || top > VH + 20) return;
      PX.drawText(ctx, pp.label, Math.round(cx), top - 38, { align: 'center', color: '#ffffff', outline: '#3a0a28', size: 16 });
      const bob = Math.floor(tick / 24) % 2 ? 3 : 0;
      ctx.drawImage(SPR.arrow, Math.round(cx) - 5, top - 14 + bob);
    });
    if (hintPipe) {
      const cx = hintPipe.x + hintPipe.w / 2 - sx;
      const top = hintPipe.y - hintPipe.h - sy;
      if (Math.floor(tick / 30) % 2 === 0) PX.drawText(ctx, 'PRESS DOWN', Math.round(cx), top - 60, { align: 'center', color: '#fff27a', outline: '#3a0a28', size: 16 });
    }

    drawHUD();
    drawWipe();
  }

  function drawHUD() {
    ctx.drawImage(SPR.kiwiIcon, 6, 5);
    const total = World.kiwis.length;
    const n = String(kiwiCount).padStart(3, '0');
    PX.drawText(ctx, 'x ' + n + ' / ' + String(total).padStart(3, '0'), 28, 5, { color: '#ffffff', outline: '#1b0a30', size: 16 });
    // 로고 라벨
    const lw = SPR.logo.width, lx = VW - lw - 6, ly = 6;
    ctx.drawImage(SPR.logo, lx, ly);
    PX.drawText(ctx, 'kiwiiyum', lx + Math.floor(lw / 2), ly + 5, { align: 'center', color: '#ffffff', outline: '#8a1405', size: 16 });
    // 음소거
    const sp = Snd.muted ? SPR.spOff : SPR.spOn;
    const mx = lx - sp.width - 6, my = ly + 6;
    ctx.drawImage(sp, mx, my);
    muteRect = { x: mx - 3, y: my - 3, w: sp.width + 6, h: sp.height + 6 };
  }

  // 모자이크 와이프 (블록 단위로 뚝뚝 끊기게)
  let wipeOrder = null;
  function drawWipe() {
    if (mode !== 'wipeIn' && mode !== 'wipeOut' && !(mode === 'panel')) return;
    if (mode === 'panel') return;
    const B = 20;
    const cols = Math.ceil(VW / B), rows = Math.ceil(VH / B);
    if (!wipeOrder || wipeOrder.length !== cols * rows) {
      const rnd = PX.rng(99);
      wipeOrder = [];
      for (let i = 0; i < cols * rows; i++) wipeOrder.push(rnd());
    }
    const step = Math.min(WIPE_STEPS, Math.floor(wipe.t / WIPE_TICKS));
    const frac = wipe.dir === 1 ? step / WIPE_STEPS : 1 - step / WIPE_STEPS;
    ctx.fillStyle = wipe.color;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (wipeOrder[r * cols + c] < frac) ctx.fillRect(c * B, r * B, B, B);
    if (frac >= 1) { ctx.fillRect(0, 0, VW, VH); }
  }

  /* ---------- 루프 ---------- */
  let last = 0, acc = 0;
  function frame(t) {
    if (!last) last = t;
    let dt = t - last;
    last = t;
    if (dt > 100) dt = 100;
    acc += dt;
    while (acc >= STEP) { update(); acc -= STEP; }
    render();
    requestAnimationFrame(frame);
  }

  /* ---------- 시작 ---------- */
  function start() {
    PX.clearTextCache();
    SPR.build();
    BG.build();
    World.bake();
    buildSupports();
    P.x = World.spawn.x; P.y = World.spawn.y;
    P.safe = { x: P.x, y: P.y };
    P.grounded = true;
    resize();
    updateCamera(true);
    // 파비콘 = 키위
    try {
      const f = PX.canvas(32, 32);
      PX.g(f).drawImage(SPR.kiwiIcon, 0, 0, 18, 18, 0, 0, 32, 32);
      const link = document.createElement('link');
      link.rel = 'icon';
      link.href = f.toDataURL('image/png');
      document.head.appendChild(link);
    } catch (e) { /* noop */ }
    document.getElementById('loading').hidden = true;
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', () => { resize(); updateCamera(true); });

  // 폰트가 나중에 도착하면 텍스트 캐시만 비워 다시 그림
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', () => PX.clearTextCache());
  }
  const fontReady = document.fonts && document.fonts.load ? document.fonts.load('16px RoundedFixedsys') : Promise.resolve();
  Promise.race([fontReady.catch(() => {}), new Promise((r) => setTimeout(r, 2500))]).then(start);
})();
