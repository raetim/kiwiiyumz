'use strict';
/* =========================================================
   GAME : 메인 루프 / 물리 / 렌더링
   - 논리 60Hz 고정, 화면은 정수 좌표로만 그림
   - 애니메이션은 전부 "프레임 끊기" 방식 (보간 / 이징 없음)
   ========================================================= */
(function () {
  const canvas = document.getElementById('view');
  const ctx = canvas.getContext('2d');
  let VW = 480, VH = 270, SDEV = 3;
  const hi = document.getElementById('hi'), hctx = hi.getContext('2d');

  /* ---------- 상수 ---------- */
  const SPEED = 1.5;
  const GRAV = 0.215;
  const JUMP_V = 5.0;
  const MAXFALL = 7;
  const CLIMB = 1.2;
  const HW = 8; // 히트박스 반폭
  const HSTAND = 44, HCROUCH = 20;
  const SINK = 44;
  const KIWI_RESPAWN = 60 * 25; // 키위가 다시 생기는 시간 (25초) // 파이프로 가라앉는 깊이
  const STEP = 1000 / 60;
  const KB_T = 52; // 넉백 지속 틱
  let aboutScroll = 0, aboutId = null;
  const birds = [];
  const blocks = [], pops = [], foods = [], ghosts = [], streaks = [], puffs = [], hyraxes = [], pelicans = [], drops = [];
  let hyraxTimer = 900, pelicanTimer = 600;
  let foodTimer = 600, foodMap = '';
  const BIG = 2, FOOD = { parfait: { cost: 30, ticks: 720 }, bingsu: { cost: 50, ticks: 720 }, juice: { cost: 10, ticks: 600 } };
  let blockTimer = 420, blockMap = '';
  let birdTimer = 240;

  /* ---------- 입력 ---------- */
  const keys = { left: false, right: false, up: false, down: false, jump: false };
  window.__keys = keys;
  const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'enter', ' ': 'jump', Spacebar: 'jump' };
  const latch = { up: false, enter: false };
  let prevJump = false, prevUp = false, prevEnter = false, selItem = null;

  /* ---------- 상태 ---------- */
  let mode = 'play'; // play | enter | wipeIn | wipeOut | leave
  let tick = 0;
  let kiwiCount = 0;
  const cam = { x: 0, y: 0 };
  const P = {
    x: 0, y: 0, vx: 0, vy: 0, face: 1, grounded: false, crouch: false,
    coyote: 0, jbuf: 0, climb: null, climbCd: 0, climbAnim: 0, walkT: 0,
    safe: { x: 0, y: 0 }, blink: 0, sink: 0, wasGrounded: false, kb: 0, kbvx: 0, big: 0, fast: 0, hijump: 0, slow: 0, fastMax: 1, hijumpMax: 1, toast: 0, toastTxt: '',
  };
  let needRelease = false; // 파이프에서 막 나왔을 때 ↓ 를 한 번 떼야 다시 들어감
  let activePipe = null;
  let wipe = { t: 0, dir: 1, color: '#f42b83' };
  const fx = []; // 스파클
  let hintPipe = null;

  window.__game = { drops, pelicans, spawnPelican, hyraxes, spawnHyrax, setKiwi(n) { kiwiCount = n; }, P, cam, foods, spawnFood, birds, spawnBird, blocks, spawnBlock, get mode() { return mode; }, get kiwi() { return kiwiCount; }, keys };

  /* ---------- 리사이즈 : 정수 배율(기기 픽셀 기준)로 꽉 채움 ---------- */
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const dw = window.innerWidth * dpr, dh = window.innerHeight * dpr;
    if (!(dw >= 40 && dh >= 40)) return; // 창 크기를 바꾸는 도중 0으로 잡히는 순간은 무시
    const sdev = Math.max(1, Math.round(Math.min(dw / 480, dh / 270)));
    VW = Math.ceil(dw / sdev);
    VH = Math.ceil(dh / sdev);
    SDEV = sdev;
    hi.width = VW * sdev; hi.height = VH * sdev;
    hi.style.width = (VW * sdev) / dpr + 'px';
    hi.style.height = (VH * sdev) / dpr + 'px';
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
    supports.length = 0;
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
        P.x = P.x < pp.x + pp.w / 2 ? pp.x - HW : pp.x + pp.w + HW;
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
      // ? 블록 윗면도 올라설 수 있음
      for (const b of blocks) {
        const bt = b.y - 18;
        if (P.x + HW - 3 > b.x - 9 && P.x - HW + 3 < b.x + 9 && prev <= bt + 0.001 && P.y >= bt) {
          if (!best || bt < best.y) best = { y: bt };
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

  /* ---------- 아래 점프 가능 여부 : 발 밑이 발판이고, 그 아래에 또 다른 발판이 있을 때 ---------- */
  function canDropDown() {
    let onPlat = false;
    for (const s of supports) {
      if (!s.pipe && Math.abs(P.y - s.y) < 1 && P.x + HW - 3 > s.x1 && P.x - HW + 3 < s.x2) onPlat = true;
    }
    if (!onPlat) return false;
    return supports.some((s) => !s.pipe && s.y > P.y + 4 && P.x + HW - 3 > s.x1 && P.x - HW + 3 < s.x2);
  }

  /* ---------- 파이프 ---------- */
  function pipeUnder() {
    if (!P.grounded) return null;
    for (const pp of World.pipes) {
      if (Math.abs(P.y - (pp.y - pp.h)) <= 1 && Math.abs(P.x - (pp.x + pp.w / 2)) <= pp.w / 2 - 5) return pp;
    }
    return null;
  }


  /* ---------- 키위새 (메인 맵에만 등장) ---------- */
  function spawnBird() {
    const cx = cam.x + VW / 2;
    const cands = [];
    for (const s of supports) {
      if (s.pipe || s.x2 - s.x1 < 70) continue;
      const lo = Math.max(s.x1 + 14, cam.x - 120), hi2 = Math.min(s.x2 - 14, cam.x + VW + 120);
      if (hi2 - lo < 30) continue;
      if (s.y < cam.y - 20 || s.y > cam.y + VH + 40) continue;
      cands.push({ s, lo, hi: hi2 });
    }
    if (!cands.length) return;
    for (let n = 0; n < 6; n++) {
      const c = cands[Math.floor(Math.random() * cands.length)];
      const x = c.lo + Math.random() * (c.hi - c.lo);
      if (Math.abs(x - P.x) < 110 && Math.abs(c.s.y - P.y) < 80) continue;
      birds.push({ x, y: c.s.y, x1: c.s.x1 + 12, x2: c.s.x2 - 12, dir: Math.random() < 0.5 ? -1 : 1, st: 'walk', t: 0, born: tick });
      fx.push({ x, y: c.s.y - 10, t: 0 });
      return;
    }
  }
  function updateBirds() {
    if (World.id !== 'main') { birds.length = 0; return; }
    if (--birdTimer <= 0) {
      birdTimer = 360 + Math.floor(Math.random() * 420);
      if (birds.length < 3) spawnBird();
    }
    const top = P.y - boxH();
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      b.t++;
      if (b.st === 'dead') { if (b.t > 40) birds.splice(i, 1); continue; }
      if (b.st === 'fly') {
        b.x += b.vx; b.y += b.vy; b.vy += 0.28;
        if (b.t > 110 || b.y > World.H + 60) birds.splice(i, 1);
        continue;
      }
      b.x += b.dir * 0.55;
      if (b.x < b.x1) { b.x = b.x1; b.dir = 1; } else if (b.x > b.x2) { b.x = b.x2; b.dir = -1; }
      for (const pp of World.pipes) {
        if (Math.abs(pp.y - pp.h - b.y) < 1 || Math.abs(pp.y - b.y) > 1) continue;
        if (b.x + 11 > pp.x && b.x - 11 < pp.x + pp.w) b.dir = b.x < pp.x + pp.w / 2 ? -1 : 1;
      }
      if (Math.abs(b.x - P.x) > VW * 1.6 || tick - b.born > 3600) { birds.splice(i, 1); continue; }
      const powered = P.big > 0 || P.fast > 0;
      if ((P.blink > 0 && !powered) || (P.climb && !powered) || b.t < 20) continue;
      const SCB = P.big > 0 ? BIG : 1;
      if (Math.abs(b.x - P.x) < HW * SCB + 10 && P.y > b.y - 17 && P.y - boxH() * SCB < b.y) {
        if (powered) {
          b.st = 'fly'; b.t = 0; b.vx = (b.x >= P.x ? 1 : -1) * (6 + Math.random() * 2); b.vy = -6 - Math.random() * 1.5;
          fx.push({ x: b.x, y: b.y - 8, t: 0 });
          Snd.stomp();
        } else if (P.vy > 0.3 && P.y < b.y - 5) {
          b.st = 'dead'; b.t = 0;
          P.vy = keys.jump ? -5 : -3.6; P.grounded = false; P.coyote = 0;
          fx.push({ x: b.x, y: b.y - 8, t: 0 });
          Snd.stomp();
        } else {
          const away = P.x >= b.x ? 1 : -1;
          P.kb = KB_T; P.kbvx = away * 5.6; P.vy = -3.6; P.grounded = false; P.climb = null;
          P.blink = 100; P.face = -away;
          Snd.hurt();
        }
      }
    }
  }



  /* ---------- 바위너구리 + 거대 키위 (메인 맵) ---------- */
  function spawnHyrax() {
    const cands = [];
    for (const s of supports) {
      if (s.pipe || s.x2 - s.x1 < 150) continue;
      if (s.y < cam.y - 20 || s.y > cam.y + VH + 40) continue;
      if (s.x2 < cam.x - 100 || s.x1 > cam.x + VW + 100) continue;
      cands.push(s);
    }
    if (!cands.length) return;
    const s = cands[Math.floor(Math.random() * cands.length)];
    const lo = Math.max(s.x1 + 30, cam.x - 60), hi2 = Math.min(s.x2 - 30, cam.x + VW + 60);
    if (hi2 - lo < 40) return;
    const x = lo + Math.random() * (hi2 - lo);
    if (Math.abs(x - P.x) < 120 && Math.abs(s.y - P.y) < 80) return;
    hyraxes.push({ x, y: s.y, x1: s.x1 + 22, x2: s.x2 - 22, ex1: s.x1 + 8, ex2: s.x2 - 8, dir: Math.random() < 0.5 ? -1 : 1, st: 'roll', t: 0, born: tick, rot: 0, vx: 0, vy: 0 });
    fx.push({ x, y: s.y - 20, t: 0 });
  }
  function burstKiwi(h) {
    for (let n = 0; n < 10; n++) { kiwiCount++; pops.push({ x: h.x, y: h.y - 18, vx: (Math.random() - 0.5) * 4, vy: -3 - Math.random() * 3, t: 0 }); }
    for (let n = 0; n < 3; n++) fx.push({ x: h.x + (n - 1) * 12, y: h.y - 18 - n * 4, t: 0 });
    Snd.kiwi(); Snd.stomp();
  }
  function updateHyrax() {
    if (World.id !== 'main') { hyraxes.length = 0; return; }
    if (--hyraxTimer <= 0) {
      hyraxTimer = 1500 + Math.floor(Math.random() * 1500);
      if (!hyraxes.length) spawnHyrax();
    }
    const powered = P.big > 0 || P.fast > 0;
    const SC = P.big > 0 ? BIG : 1;
    for (let i = hyraxes.length - 1; i >= 0; i--) {
      const h = hyraxes[i];
      h.t++;
      if (h.st === 'dead') { if (h.t > 40) hyraxes.splice(i, 1); continue; }
      if (h.st === 'fly') { h.x += h.vx; h.y += h.vy; h.vy += 0.28; if (h.t > 110 || h.y > World.H + 60) hyraxes.splice(i, 1); continue; }
      const sp = h.st === 'roll' ? 0.9 : 3.4;
      h.x += h.dir * sp;
      const a = h.st === 'roll' ? h.x1 : h.ex1, bnd = h.st === 'roll' ? h.x2 : h.ex2;
      if (h.x < a) { h.x = a; h.dir = 1; } else if (h.x > bnd) { h.x = bnd; h.dir = -1; }
      if (h.st === 'roll') h.rot += h.dir * 0.22;
      for (const pp of World.pipes) {
        if (Math.abs(pp.y - pp.h - h.y) < 1 || Math.abs(pp.y - h.y) > 1) continue;
        if (h.x + 18 > pp.x && h.x - 18 < pp.x + pp.w) h.dir = h.x < pp.x + pp.w / 2 ? -1 : 1;
      }
      if (Math.abs(h.x - P.x) > VW * 1.6 || tick - h.born > (h.st === 'roll' ? 5400 : 1500)) { hyraxes.splice(i, 1); continue; }
      if ((P.blink > 0 && !powered) || (P.climb && !powered) || h.t < 20) continue;
      const top = P.y - boxH() * SC;
      const roll = h.st === 'roll';
      const reach = (roll ? 17 : 8) + HW * SC;
      if (Math.abs(h.x - P.x) < reach && P.y > h.y - (roll ? 36 : 12) && top < h.y) {
        const away = P.x >= h.x ? 1 : -1;
        const stomp = P.vy > 0.3 && P.y < h.y - (roll ? 22 : 7);
        if (powered) {
          if (roll) burstKiwi(h);
          h.st = 'fly'; h.t = 0; h.vx = away * -1 * (6 + Math.random() * 2); h.vx = (h.x >= P.x ? 1 : -1) * (6 + Math.random() * 2); h.vy = -6.5;
          Snd.stomp();
        } else if (roll) {
          burstKiwi(h);
          h.st = 'panic'; h.t = 0; h.dir = away * -1 || 1; h.born = tick;
          if (stomp) { P.vy = keys.jump ? -5 : -3.6; P.grounded = false; P.coyote = 0; }
          else { P.kb = KB_T; P.kbvx = away * 5.6; P.vy = -3.6; P.grounded = false; P.climb = null; P.blink = 100; P.face = -away; Snd.hurt(); }
        } else if (stomp) {
          h.st = 'dead'; h.t = 0; P.vy = keys.jump ? -5 : -3.6; P.grounded = false; P.coyote = 0;
          fx.push({ x: h.x, y: h.y - 6, t: 0 }); Snd.stomp();
        } else {
          P.kb = KB_T; P.kbvx = away * 5.6; P.vy = -3.6; P.grounded = false; P.climb = null; P.blink = 100; P.face = -away; Snd.hurt();
        }
      }
    }
  }


  /* ---------- 펠리컨 (메인 맵 하늘, 가끔 키위를 낚아챔) ---------- */
  function spawnPelican() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const np = {
      x: dir > 0 ? cam.x - 40 : cam.x + VW + 40,
      y: 0, base: 0, dir, st: 'fly', t: 0, born: tick, vx: 0, vy: 0,
      ph: Math.random() * 6, dropKind: (() => { const q = Math.random(); return q < 0.175 ? 'cake' : q < 0.235 ? 'poop' : null; })(),
    };
    initPelican(np);
    pelicans.push(np);
  }
  function initPelican(p) {
    // 캐릭터를 따라다니지 않도록 생성 시점에 고도를 정해 둠 (3분의 1은 점프로 밟을 수 있는 높이)
    p.base = Math.random() < 0.35 ? P.y - 58 : cam.y + 30 + Math.random() * VH * 0.5;
    p.base = Math.max(cam.y + 28, Math.min(cam.y + VH - 70, p.base));
    p.y = p.base;
  }
  function updatePelicans() {
    if (World.id !== 'main') { pelicans.length = 0; return; }
    if (--pelicanTimer <= 0) {
      pelicanTimer = 600 + Math.floor(Math.random() * 600);
      if (pelicans.length < 3) spawnPelican();
    }
    const powered = P.big > 0 || P.fast > 0;
    const SC = P.big > 0 ? BIG : 1;
    for (let i = pelicans.length - 1; i >= 0; i--) {
      const p = pelicans[i];
      p.t++;
      if (p.st === 'dead' || p.st === 'blown') {
        p.x += p.vx; p.y += p.vy; p.vy += 0.28;
        if (p.t > 140 || p.y > World.H + 60) pelicans.splice(i, 1);
        continue;
      }
      p.x += p.dir * 1.25;
      p.y += (p.base + Math.sin(p.t / 55 + p.ph) * 16 - p.y) * 0.03;
      // 날아다니다 랜덤 아이템을 떨구고 감
      if (p.dropKind && p.t > 40 && p.x > cam.x + 40 && p.x < cam.x + VW - 40 && Math.random() < 0.012) {
        drops.push({ x: p.x, y: p.y + 6, vy: 0, kind: p.dropKind, landed: false, born: tick });
        p.dropKind = null;
      }
      if ((p.dir > 0 && p.x > cam.x + VW + 120) || (p.dir < 0 && p.x < cam.x - 120) || p.t > 1800) { pelicans.splice(i, 1); continue; }
      // 날개로 툭 치는 약한 넉백만 있음 : 위에서 밟히면 죽고, 거대화/스피드 상태에서 닿으면 날아감
      if (p.t < 20) continue;
      const top = P.y - boxH() * SC;
      if (Math.abs(p.x - P.x) < 15 + HW * SC && P.y > p.y - 9 && top < p.y + 8) {
        if (powered) {
          p.st = 'blown'; p.t = 0; p.vx = (p.x >= P.x ? 1 : -1) * (6 + Math.random() * 2); p.vy = -6;
          Snd.stomp();
        } else if (P.vy > -0.8 && P.y <= p.y + 5) {
          p.st = 'dead'; p.t = 0; p.vx = (Math.random() - 0.5) * 2; p.vy = -2;
          P.vy = keys.jump ? -5 : -3.8; P.grounded = false; P.coyote = 0;
          fx.push({ x: p.x, y: p.y, t: 0 }); Snd.stomp();
        } else if (P.blink <= 0) {
          // 날개로 툭 치는 약한 넉백 (키위새보다 훨씬 짧음)
          const away = P.x >= p.x ? 1 : -1;
          P.kb = 16; P.kbvx = away * 2.8; P.vy = -2.4; P.grounded = false; P.climb = null; P.blink = 45; P.face = -away;
          Snd.beep(260, 0.1, 0.05, 0, 130, 'sawtooth');
        }
      }
    }
  }

  /* ---------- 펠리컨이 떨군 아이템 (새똥 / 키위케이크) ---------- */
  function updateDrops() {
    if (World.id !== 'main') { drops.length = 0; return; }
    const SC = P.big > 0 ? BIG : 1;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      if (!d.landed) {
        const prev = d.y;
        d.vy = Math.min(d.vy + 0.22, 5); d.y += d.vy;
        let land = null;
        for (const s of supports) {
          if (d.x > s.x1 && d.x < s.x2 && prev <= s.y + 0.001 && d.y >= s.y && (!land || s.y < land.y)) land = s;
        }
        for (const b of blocks) {
          const bt = b.y - 18;
          if (d.x > b.x - 9 && d.x < b.x + 9 && prev <= bt + 0.001 && d.y >= bt && (!land || bt < land.y)) land = { y: bt };
        }
        if (land) { d.y = land.y; d.landed = true; d.t0 = tick; }
        else if (d.y > World.H + 60) { drops.splice(i, 1); continue; }
      } else if (tick - d.t0 > 900) { drops.splice(i, 1); continue; }
      if (Math.abs(d.x - P.x) < HW * SC + 9 && P.y > d.y - 16 && P.y - boxH() * SC < d.y + 4 && (d.landed || d.vy > 0)) {
        if (d.kind === 'poop') { P.slow = 360; Snd.deny(); fx.push({ x: d.x, y: d.y - 6, t: 0 }); }
        else { P.fast = P.fastMax = FOOD.juice.ticks * 2; P.hijump = P.hijumpMax = FOOD.parfait.ticks * 2; Snd.power(); fx.push({ x: d.x, y: d.y - 8, t: 0 }); }
        drops.splice(i, 1);
      }
    }
  }

  /* ---------- ? 블록 (어느 맵에서든 랜덤 등장) ---------- */
  function spawnBlock() {
    const cands = [];
    for (const s of supports) {
      if (s.pipe || s.x2 - s.x1 < 60) continue;
      const lo = Math.max(s.x1 + 20, cam.x + 20), hi2 = Math.min(s.x2 - 20, cam.x + VW - 20);
      if (hi2 - lo < 10) continue;
      if (s.y - 88 < 0 || s.y < cam.y + 40 || s.y > cam.y + VH + 20) continue;
      cands.push({ s, lo, hi: hi2 });
    }
    if (!cands.length) return;
    const c = cands[Math.floor(Math.random() * cands.length)];
    const x = c.lo + Math.random() * (c.hi - c.lo);
    blocks.push({ x, y: c.s.y - 70, st: 'idle', n: 0, t: 0, born: tick, bump: 0, lastTop: 1e9 });
    fx.push({ x, y: c.s.y - 79, t: 0 });
  }
  function updateBlocks() {
    if (blockMap !== World.id) { blockMap = World.id; blocks.length = 0; pops.length = 0; blockTimer = 300; }
    if (--blockTimer <= 0) {
      blockTimer = 600 + Math.floor(Math.random() * 600);
      if (!blocks.length && World.id !== 'about') spawnBlock();
    }
    const top = P.y - boxH();
    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i];
      b.t++;
      if (b.bump > 0) b.bump--;
      if (b.st === 'idle') {
        if (tick - b.born > 3000) { blocks.splice(i, 1); continue; }
        if (!P.climb && P.vy < 0 && Math.abs(b.x - P.x) < 9 + HW - 3 && b.lastTop >= b.y - 0.5 && top < b.y) {
          b.st = 'hit'; b.bump = 6; b.t = 0;
          P.y = b.y + boxH(); P.vy = 1.2;
        }
        b.lastTop = top;
      } else {
        if (b.n < 50) {
          b.n++; kiwiCount++;
          pops.push({ x: b.x, y: b.y - 9, vx: (Math.random() - 0.5) * 3, vy: -3 - Math.random() * 2.5, t: 0 });
          if (b.n % 2 === 1) Snd.kiwi();
        } else if (b.t > 70) {
          fx.push({ x: b.x, y: b.y + 9, t: 0 });
          blocks.splice(i, 1);
        }
      }
    }
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t++; p.x += p.vx; p.vy += 0.25; p.y += p.vy;
      if (p.t > 45) pops.splice(i, 1);
    }
  }


  /* ---------- 키위 파르페 / 키위 주스 (랜덤 등장, 키위를 내고 먹음) ---------- */
  function spawnFood() {
    const cands = [];
    for (const s of supports) {
      if (s.pipe || s.x2 - s.x1 < 50) continue;
      const lo = Math.max(s.x1 + 16, cam.x + 24), hi2 = Math.min(s.x2 - 16, cam.x + VW - 24);
      if (hi2 - lo < 10) continue;
      if (s.y < cam.y + 30 || s.y > cam.y + VH + 10) continue;
      cands.push({ s, lo, hi: hi2 });
    }
    if (!cands.length) return;
    for (let n = 0; n < 8; n++) {
      const c = cands[Math.floor(Math.random() * cands.length)];
      const x = c.lo + Math.random() * (c.hi - c.lo);
      if ((World.items || []).some((it) => Math.abs(it.x - x) < 44)) continue;
      foods.push({ x, y: c.s.y, kind: ['parfait', 'bingsu', 'juice'][Math.floor(Math.random() * 3)], born: tick, cd: 0 });
      fx.push({ x, y: c.s.y - 14, t: 0 });
      return;
    }
  }
  function updateFood() {
    if (foodMap !== World.id) { foodMap = World.id; foods.length = 0; foodTimer = 360; }
    if (P.big > 0) P.big--;
    if (P.fast > 0) P.fast--;
    if (P.hijump > 0) P.hijump--;
    if (P.slow > 0) P.slow--;
    for (let i = ghosts.length - 1; i >= 0; i--) { if (++ghosts[i].t > 16) ghosts.splice(i, 1); }
    for (let i = streaks.length - 1; i >= 0; i--) { if (++streaks[i].t > 12) streaks.splice(i, 1); }
    for (let k = puffs.length - 1; k >= 0; k--) { const p = puffs[k]; p.t++; p.x += p.vx; p.y += p.vy; p.vx *= 0.96; if (p.t > p.life) puffs.splice(k, 1); }
    if (P.fast > 0 && P.vx !== 0 && !P.climb && tick % 2 === 0) {
      puffs.push({ x: P.x - P.face * 9, y: P.y - 10 - Math.random() * 6, vx: -P.face * (0.5 + Math.random() * 0.6), vy: -0.35 - Math.random() * 0.3, t: 0, life: 26 + Math.floor(Math.random() * 10), r: 3 + Math.floor(Math.random() * 2) });
    }
    if (P.toast > 0) P.toast--;
    if (--foodTimer <= 0) {
      foodTimer = 900 + Math.floor(Math.random() * 600);
      if (!foods.length && World.id !== 'about') spawnFood();
    }
    const SC = P.big > 0 ? BIG : 1;
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (f.cd > 0) f.cd--;
      if (tick - f.born > 2400) { foods.splice(i, 1); continue; }
      if (Math.abs(f.x - P.x) < HW * SC + 10 && P.y > f.y - 26 && P.y - boxH() * SC < f.y) {
        const def = FOOD[f.kind];
        if (kiwiCount >= def.cost) {
          kiwiCount -= def.cost;
          if (f.kind === 'bingsu') P.big = def.ticks; else if (f.kind === 'parfait') { P.hijump = P.hijumpMax = def.ticks; } else { P.fast = P.fastMax = def.ticks; }
          fx.push({ x: f.x, y: f.y - 14, t: 0 });
          foods.splice(i, 1);
          Snd.power();
        } else if (f.cd === 0) {
          f.cd = 90;
          Snd.deny();
        }
      }
    }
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
        P.vx = dir * SPEED * (P.fast > 0 ? 1.8 : 1) * (P.slow > 0 ? 0.45 : 1);
        if (dir) P.face = dir;
        Snd.jump();
      } else if (P.y <= l.top) {
        P.y = l.top; P.climb = null; P.climbCd = 10; P.grounded = true;
      } else if (P.y >= l.bottom) {
        P.y = l.bottom; P.climb = null; P.climbCd = 10; P.grounded = true;
      }
      collectKiwis();
      return;
    }
    if (P.climbCd === 0) {
      if (U) {
        const l = ladderNear(false);
        if (l) { P.climb = l; P.x = l.x; P.vy = 0; P.crouch = false; collectKiwis(); return; }
      } else if (D) {
        const l = ladderNear(true);
        if (l) { P.climb = l; P.x = l.x; P.y = l.top + 3; P.vy = 0; P.crouch = false; return; }
      }
    }

    /* 파이프 들어가기 */
    if (!D) needRelease = false;
    if (D && P.grounded && !needRelease && !P.kb) {
      const pp = pipeUnder();
      if (pp) { startEnter(pp); return; }
    }

    P.crouch = P.grounded && D && !P.kb;
    let mv = P.crouch ? 0 : dir;
    P.vx = mv * SPEED * (P.fast > 0 ? 1.8 : 1) * (P.slow > 0 ? 0.45 : 1);
    if (mv) P.face = mv;
    if (P.kb > 0) { P.kb--; P.crouch = false; P.vx = P.kbvx * (0.35 + 0.65 * P.kb / KB_T); P.jbuf = 0; }

    /* 아래 점프 : ↓ + SPACE 로 발판 아래로 내려가기 (메이플 방식) */
    if (P.jbuf > 0 && D && P.grounded && canDropDown()) {
      P.jbuf = 0;
      P.y += 2;
      P.vy = 1.2;
      P.grounded = false;
      P.crouch = false;
      P.coyote = 0;
      return;
    }

    /* 점프 */
    if (P.grounded) P.coyote = 5; else if (P.coyote > 0) P.coyote--;
    if (P.jbuf > 0 && P.coyote > 0) {
      P.vy = -JUMP_V * (P.hijump > 0 ? 1.7 : 1);
      P.jbuf = 0;
      P.coyote = 0;
      P.grounded = false;
      P.crouch = false;
      Snd.jump();
    }
    P.vy = Math.min(P.vy + GRAV, MAXFALL);
    if (P.vx) moveX(P.vx);
    moveY(P.vy);

    if (P.vx && P.grounded) P.walkT += (P.fast > 0 ? 1.8 : 1) * (P.slow > 0 ? 0.45 : 1); else if (!P.vx) P.walkT = 0;

    /* 안전 위치 기록 / 낙하 복귀 */
    if (P.grounded) {
      for (const s of supports) {
        if (!s.pipe && Math.abs(P.y - s.y) < 1 && P.x > s.x1 + 20 && P.x < s.x2 - 20) { P.safe.x = P.x; P.safe.y = P.y; }
      }
    }
    if (P.y > World.H + 80) {
      // 떨어진 자리 아래에 발판이 없으면 가장 가까운 발판 쪽으로 옮겨서 무한 낙하 방지
      let bx = P.x, bd = 1e9;
      for (const s of supports) {
        if (s.pipe) continue;
        const cx = Math.max(s.x1 + 16, Math.min(s.x2 - 16, P.x)), d = Math.abs(cx - P.x);
        if (d < bd) { bd = d; bx = cx; }
      }
      P.x = bx;
      P.y = -60; P.vx = 0; P.vy = 4; P.kb = 0; P.blink = 60; P.climb = null; P.grounded = false;
      Snd.pop();
    }

    collectKiwis();
  }

  function collectKiwis() {
    const SC = P.big > 0 ? BIG : 1;
    const t = P.y - boxH() * SC;
    for (const k of World.kiwis) {
      if (k.got) {
        // 시간이 지나면 다시 자라남 (플레이어가 겹쳐 있지 않을 때)
        if (tick - k.at > KIWI_RESPAWN && !(Math.abs(k.x - P.x) < HW + 20 && k.y + 20 > t && k.y - 20 < P.y)) k.got = false;
        continue;
      }
      if (Math.abs(k.x - P.x) < HW * SC + 14 && k.y + 14 > t && k.y - 14 < P.y + 4) {
        k.got = true;
        k.at = tick;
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
    if (dt > 8) P.sink = Math.min(SINK, (dt - 8) * 2);
    if (P.sink >= SINK) {
      mode = 'wipeIn';
      wipe = { t: 0, dir: 1, color: activePipe.color };
    }
  }
  const WIPE_STEPS = 8, WIPE_TICKS = 4;
  function updateWipe() {
    wipe.t++;
    if (wipe.t >= WIPE_STEPS * WIPE_TICKS + 4) {
      if (wipe.dir === 1) switchMap(activePipe);
      else { mode = 'leave'; P.t0 = tick; Snd.pop(); }
    }
  }
  // 파이프를 타고 내려가면 새 맵이 열림 (창이 아니라 맵 전환)
  function switchMap(pp) {
    World.use(pp.to);
    buildSupports();
    const ap = World.pipes.find((p) => p.id === pp.arrive) || World.pipes[0];
    activePipe = ap;
    P.x = ap.x + ap.w / 2;
    P.y = ap.y - ap.h;
    P.vx = 0; P.vy = 0; P.sink = SINK; P.crouch = true; P.grounded = true; P.climb = null;
    P.safe = { x: P.x, y: P.y };
    needRelease = true;
    hintPipe = null;
    updateCamera(true);
    mode = 'wipeOut';
    wipe = { t: 0, dir: -1, color: ap.color };
  }
  function updateLeave() {
    const dt = tick - P.t0;
    P.sink = Math.max(0, SINK - dt * 2);
    if (P.sink <= 0) {
      mode = 'play';
      P.crouch = false;
      P.grounded = false; // 점프하면서 튀어나옴
      P.vy = -4.6;
      P.coyote = 0;
      activePipe = null;
      Snd.jump();
    }
  }

  function clearKeys() {
    for (const k in keys) keys[k] = false;
    prevJump = false;
  }

  /* ---------- 키보드 ---------- */
  window.addEventListener('wheel', (e) => { if (World.bodyH) aboutScroll += e.deltaY * 0.12; }, { passive: true });
  let tY = null;
  window.addEventListener('touchstart', (e) => { tY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (tY === null || !World.bodyH) return;
    const y = e.touches[0].clientY; aboutScroll -= (y - tY) / Math.max(1, SDEV); tY = y;
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (window.Tracks && Tracks.isOpen()) return;
    Snd.init();
    if (e.key === 'm' || e.key === 'M') { Snd.toggle(); return; }
    const k = KEYMAP[e.key] || (e.code === 'Space' ? 'jump' : null);
    if (!k) return;
    e.preventDefault();
    if (k === 'up' || k === 'enter') latch[k] = true;
    keys[k] = true;
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.key] || (e.code === 'Space' ? 'jump' : null);
    if (!k) return;
    e.preventDefault();
    keys[k] = false;
  });
  window.addEventListener('blur', clearKeys);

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
    const fy = P.y - 26;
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
    if (window.Tracks && Tracks.isOpen()) { /* 작품 창이 열린 동안 정지 */ }
    else if (mode === 'play') { updatePlayer(); updateBirds(); updateHyrax(); updatePelicans(); updateDrops(); updateBlocks(); updateFood(); }
    else if (mode === 'enter') updateEnter();
    else if (mode === 'wipeIn' || mode === 'wipeOut') updateWipe();
    else if (mode === 'leave') updateLeave();
    for (let i = fx.length - 1; i >= 0; i--) { fx[i].t++; if (fx[i].t >= 16) fx.splice(i, 1); }
    hintPipe = mode === 'play' ? pipeUnder() : null;
    // 작품 모니터 선택 / 상호작용
    selItem = null;
    if (mode === 'play' && World.items && P.grounded && !(window.Tracks && Tracks.isOpen())) {
      for (const it of World.items) if (Math.abs(P.x - it.x) <= 40 && Math.abs(P.y - it.y) <= 1) selItem = it;
      if (selItem && (latch.up || latch.enter)) { if (selItem.kind) { if (selItem.href) { if (/^mailto:/i.test(selItem.href)) location.href = selItem.href; else { const w = window.open(selItem.href, '_blank'); if (w) { try { w.opener = null; } catch (e) {} } else location.href = selItem.href; } } } else Tracks.open(selItem.index); clearKeys(); }
    }
    latch.up = false; latch.enter = false;
    updateCamera(false);
  }

  /* ---------- 렌더 ---------- */
  function playerFrame() {
    const A = SPR.player;
    const side = P.face > 0 ? 'r' : 'l';
    if (mode === 'enter' || mode === 'leave' || mode === 'wipeIn' || mode === 'wipeOut') return A.jump[0].r;
    if (P.climb) return A.climb[Math.floor(P.climbAnim / 7) % 4];
    if (!P.grounded) return A.jump[0][side];
    if (P.crouch) return A.prone[Math.floor(tick / 30) % 2][side];
    if (P.vx !== 0) return A.walk[Math.floor(P.walkT / 7) % 4][side];
    return A.idle[Math.floor(tick / 30) % 2];
  }

  function drawPipe(pp, sx, sy) {
    const img = SPR.pipe(pp.color);
    ctx.drawImage(img, pp.x - 1 - sx, pp.y - pp.h - 1 - sy);
  }

  // 픽셀 별 (칸마다 하나씩, 반짝임 / 카메라보다 느리게 움직임)
  function drawSpace(sx, sy) {
    ctx.fillStyle = '#02020a'; ctx.fillRect(0, 0, VW, VH);
    const CELL = 26, ox = Math.floor(sx * 0.4), oy = Math.floor(sy * 0.4);
    for (let cy = Math.floor(oy / CELL); cy <= Math.floor((oy + VH) / CELL); cy++) {
      for (let cx = Math.floor(ox / CELL); cx <= Math.floor((ox + VW) / CELL); cx++) {
        const h = (((cx * 73856093) ^ (cy * 19349663)) >>> 0) % 1000;
        if (h > 520) continue;
        const px = cx * CELL + (h * 7) % CELL - ox, py = cy * CELL + (h * 13) % CELL - oy;
        const ph = (tick + h * 3) % 120;
        const big = h < 70, col = h % 3 === 0 ? '#9fb4ff' : h % 3 === 1 ? '#fff6c4' : '#ffffff';
        if (ph > 100) { ctx.fillStyle = '#3a3f66'; ctx.fillRect(px, py, 1, 1); continue; }
        ctx.fillStyle = col; ctx.fillRect(px, py, 1, 1);
        if (big && ph < 60) { ctx.fillRect(px - 1, py, 3, 1); ctx.fillRect(px, py - 1, 1, 3); }
      }
    }
  }

  function render() {
    const sx = cam.x, sy = cam.y;
    if (World.theme === 'black') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); }
    else if (World.theme === 'space') drawSpace(sx, sy);
    else if (World.theme === 'room') { ctx.fillStyle = '#f6ebb8'; ctx.fillRect(0, 0, VW, VH); }
    else if (World.theme === 'cave') BG.drawCave(ctx, VW, VH, sx, sy, tick, World.accent);
    else BG.draw(ctx, VW, VH, sx, sy, tick);
    ctx.drawImage(World.back, sx, sy, VW, VH, 0, 0, VW, VH);

    // 파이프 (평소: 플레이어 뒤)
    const sinking = mode === 'enter' || mode === 'leave' || mode === 'wipeIn' || mode === 'wipeOut';
    World.pipes.forEach((pp) => { if (!(sinking && pp === activePipe)) drawPipe(pp, sx, sy); });

    // 작품 모니터
    (World.items || []).forEach((it) => {
      const sel = it === selItem;
      const st = sel ? 1 + (Math.floor(tick / 10) % 2) : 0;
      const img = it.kind ? SPR.contactIcon(it.kind, sel ? 1 : 0) : SPR.monitor(st);
      const mx = Math.round(it.x - (it.kind ? 24 : 32) - sx), my = Math.round(it.y - (it.kind ? 49 : 57) - sy);
      if (mx < -80 || mx > VW + 80) return;
      ctx.drawImage(img, mx, my);
      const sc = !it.kind && window.Tracks && Tracks.screenImg[it.index];
      if (sc && sc.complete && sc.naturalWidth) { ctx.drawImage(sc, mx + 8, my + 8); if (!sel) { ctx.fillStyle = 'rgba(10,22,40,0.25)'; ctx.fillRect(mx + 8, my + 8, 48, 28); } }
      PX.drawText(ctx, it.kind ? it.label : 'TRACK ' + String(it.index + 1).padStart(2, '0'), Math.round(it.x - sx), my - 24, { align: 'center', color: sel ? '#f42b83' : (it.kind ? '#ffffff' : '#6b4b13'), outline: it.kind ? '#02020a' : '#fff6c8', size: 16 });
      if (sel && Math.floor(tick / 30) % 2 === 0) PX.drawText(ctx, it.kind && !it.href ? 'COMING SOON' : 'PRESS UP', Math.round(it.x - sx), my - 44, { align: 'center', color: '#f42b83', outline: it.kind ? '#02020a' : '#fff6c8', size: 16 });
    });

    // 키위
    for (const k of World.kiwis) {
      if (k.got) continue;
      if (k.x < sx - 12 || k.x > sx + VW + 12 || k.y < sy - 12 || k.y > sy + VH + 12) continue;
      const img = SPR.kiwi[(Math.floor(tick / 8) + k.ph) % 4];
      ctx.drawImage(img, k.x - 9 - sx, k.y - 9 - sy);
    }
    for (const b of birds) {
      if (b.x < sx - 40 || b.x > sx + VW + 40 || b.y < sy - 30 || b.y > sy + VH + 30) continue;
      if (b.st === 'fly') {
        const im = SPR.bird[0].r, q = Math.floor(b.t / 3) % 4;
        ctx.save();
        ctx.translate(Math.round(b.x - sx), Math.round(b.y - 9 - sy));
        ctx.rotate((q * Math.PI) / 2);
        ctx.drawImage(im, -Math.floor(im.width / 2), -Math.floor(im.height / 2));
        ctx.restore();
        continue;
      }
      const side = b.dir > 0 ? 'r' : 'l';
      const img = b.st === 'dead' ? SPR.birdDead[side] : SPR.bird[Math.floor(b.t / 10) % 2][side];
      ctx.drawImage(img, Math.round(b.x - img.width / 2 - sx), Math.round(b.y - img.height - sy + 1));
    }
    for (const h of hyraxes) {
      if (h.x < sx - 60 || h.x > sx + VW + 60 || h.y < sy - 60 || h.y > sy + VH + 60) continue;
      const side = h.dir > 0 ? 'r' : 'l';
      if (h.st === 'roll') {
        const ball = SPR.bigKiwi[((Math.floor(h.rot * 6 / 1) % 6) + 6) % 6];
        ctx.drawImage(ball, Math.round(h.x - ball.width / 2 - sx), Math.round(h.y - ball.height + 1 - sy));
        const im = SPR.hyrax[Math.floor(h.t / 6) % 2][side];
        ctx.drawImage(im, Math.round(h.x - im.width / 2 - sx), Math.round(h.y - ball.height - im.height + 6 - sy));
      } else if (h.st === 'fly') {
        const im = SPR.hyrax[0].r, q = Math.floor(h.t / 3) % 4;
        ctx.save(); ctx.translate(Math.round(h.x - sx), Math.round(h.y - 7 - sy)); ctx.rotate((q * Math.PI) / 2);
        ctx.drawImage(im, -Math.floor(im.width / 2), -Math.floor(im.height / 2)); ctx.restore();
      } else if (h.st === 'dead') {
        const im = SPR.hyrax[0][side];
        ctx.drawImage(im, 0, 0, im.width, im.height, Math.round(h.x - im.width / 2 - 3 - sx), Math.round(h.y - 6 - sy), im.width + 6, 6);
      } else {
        const im = SPR.hyrax[Math.floor(h.t / 3) % 2][side];
        ctx.drawImage(im, Math.round(h.x - im.width / 2 - sx), Math.round(h.y - im.height + 1 - sy));
        if (Math.floor(h.t / 8) % 2 === 0) PX.drawText(ctx, '!', Math.round(h.x - sx), Math.round(h.y - im.height - 16 - sy), { align: 'center', color: '#f42b83', outline: '#fff', size: 12, thr: 100 });
      }
    }
    for (const d of drops) {
      if (d.x < sx - 20 || d.x > sx + VW + 20) continue;
      const im = d.kind === 'poop' ? (d.landed ? SPR.poopSplat : SPR.poopDrop) : SPR.cake;
      const blink = d.kind === 'cake' && d.landed && tick - d.t0 > 720 && Math.floor(tick / 6) % 2;
      if (!blink) ctx.drawImage(im, Math.round(d.x - im.width / 2 - sx), Math.round(d.y - im.height - sy + (d.kind === 'cake' && d.landed ? Math.round(Math.sin(tick / 12) * 1) : 0)));
    }
    for (const p of pelicans) {
      if (p.x < sx - 70 || p.x > sx + VW + 70 || p.y < sy - 50 || p.y > sy + VH + 50) continue;
      const side = p.dir > 0 ? 'r' : 'l';
      const fr = SPR.pelican[p.st === 'dead' ? 1 : Math.floor(p.t / (p.st === 'dive' ? 4 : 9)) % 2];
      if (p.st === 'dead' || p.st === 'blown') {
        const q = Math.floor(p.t / 3) % 4;
        ctx.save(); ctx.translate(Math.round(p.x - sx), Math.round(p.y - sy)); ctx.rotate((q * Math.PI) / 2);
        ctx.drawImage(fr[side], -Math.floor(fr[side].width / 2), -Math.floor(fr[side].height / 2)); ctx.restore();
        continue;
      }
      const bob = Math.round(Math.sin(p.t / 9) * 1);
      ctx.drawImage(fr[side], Math.round(p.x - (p.dir > 0 ? 20 : 40) - sx), Math.round(p.y - 18 - sy + bob));
    }
    for (const b of blocks) {
      const img = b.st === 'hit' ? SPR.qblockHit : SPR.qblockF[[0, 1, 1, 0, 2][Math.floor(tick / 7) % 5]];
      const bob = b.bump > 0 ? -Math.round(Math.sin((b.bump / 6) * Math.PI) * 5) : 0;
      ctx.drawImage(img, Math.round(b.x - 9 - sx), Math.round(b.y - 18 - sy + bob));
    }
    for (const f of foods) {
      if (f.x < sx - 30 || f.x > sx + VW + 30) continue;
      const img = SPR[f.kind], bob = Math.round(Math.sin(tick / 12) * 2);
      const fx0 = Math.round(f.x - img.width / 2 - sx), fy0 = Math.round(f.y - img.height - 3 - sy + bob);
      ctx.drawImage(img, fx0, fy0);
    }
    for (const p of puffs) {
      const k = p.t / p.life, rad = Math.max(1, Math.round(p.r * (0.6 + 1.1 * Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.5)) * (k > 0.7 ? 1 - (k - 0.7) : 1)));
      const cx0 = Math.round(p.x - sx), cy0 = Math.round(p.y - sy);
      ctx.globalAlpha = k < 0.5 ? 0.9 : 0.9 * (1 - (k - 0.5) / 0.5);
      for (const [rr, col] of [[rad, '#3f7a1f'], [Math.max(0, rad - 1), k < 0.5 ? '#8fd14f' : '#6fb83a']]) {
        for (let dy = -rr; dy <= rr; dy++) { const w = Math.floor(Math.sqrt(rr * rr - dy * dy + 0.5)); ctx.fillStyle = col; ctx.fillRect(cx0 - w, cy0 + dy, 2 * w + 1, 1); }
      }
      ctx.fillStyle = '#c6ee8a'; ctx.fillRect(cx0 - Math.floor(rad / 2), cy0 - Math.floor(rad / 2), 1, 1);
      ctx.globalAlpha = 1;
    }
    for (const p of pops) ctx.drawImage(SPR.kiwi[p.t >> 2 & 3], Math.round(p.x - 9 - sx), Math.round(p.y - 9 - sy));
    for (const f of fx) ctx.drawImage(SPR.sparkle[Math.min(3, Math.floor(f.t / 4))], f.x - 12 - sx, f.y - 12 - sy);

    // 플레이어 (고해상도 오버레이 캔버스)
    hctx.setTransform(1, 0, 0, 1, 0, 0);
    hctx.clearRect(0, 0, hi.width, hi.height);
    if (World.profile && SPR.playerImg) {
      const pr = World.profile, im = SPR.playerImg[pr.img];
      if (im && im.width) {
        const h = pr.h, w = (im.width * h) / im.height;
        hctx.setTransform(SDEV, 0, 0, SDEV, 0, 0);
        hctx.imageSmoothingEnabled = false; // 안티에일리어싱 금지
        hctx.drawImage(im, pr.x - sx - w / 2, pr.y - sy - h / 2, w, h);
      }
    }
    const fr = playerFrame();
    if (fr && fr.img && fr.img.width && !(P.blink > 0 && Math.floor(P.blink / 3) % 2 === 0)) {
      const SCD = P.big > 0 && !(P.big < 90 && Math.floor(P.big / 6) % 2) ? BIG : 1;
      const w = fr.img.width * SPR.PK * SCD, h = fr.img.height * SPR.PK * SCD;
      const cx = Math.round((P.x - sx) * SDEV) / SDEV;
      const by = Math.round((P.y - sy + (sinking && activePipe ? P.sink : 0) + 1) * SDEV) / SDEV;
      hctx.setTransform(SDEV, 0, 0, SDEV, 0, 0);
      hctx.imageSmoothingEnabled = false; // 안티에일리어싱 금지
      hctx.save();
      if (sinking && activePipe) { hctx.beginPath(); hctx.rect(0, 0, VW, activePipe.y - activePipe.h + 1 - sy); hctx.clip(); }
      hctx.translate(cx, by - h);
      if (fr.flip) { hctx.scale(-1, 1); hctx.drawImage(fr.img, -w / 2, 0, w, h); }
      else hctx.drawImage(fr.img, -w / 2, 0, w, h);
      hctx.restore();
    }
    if (sinking && activePipe) drawPipe(activePipe, sx, sy);

    ctx.drawImage(World.front, sx, sy, VW, VH, 0, 0, VW, VH);

    // 맵 글자 (섹션 맵)
    const bodyClip = World.panel && World.bodyH;
    if (World.id !== aboutId) { aboutId = World.id; aboutScroll = 0; }
    (World.labels || []).forEach((l) => {
      if (l.blink && Math.floor(tick / 40) % 2) return;
      if (l.body) return;
      PX.drawText(ctx, l.text, Math.round(l.x - sx), Math.round(l.y - sy), { align: l.align || 'center', color: l.color, outline: l.outline, size: l.size, thr: l.thr });
    });
    if (bodyClip) {
      const pn = World.panel, vh = pn.h - World.bodyTop - 8;
      const maxS = Math.max(0, World.bodyH - vh);
      aboutScroll = Math.max(0, Math.min(maxS, aboutScroll));
      const sc = Math.round(aboutScroll);
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.round(pn.x - sx) + 4, Math.round(pn.y - sy) + World.bodyTop - 2, pn.w - 8, vh + 2);
      ctx.clip();
      World.labels.forEach((l) => { if (l.body) PX.drawText(ctx, l.text, Math.round(l.x - sx), Math.round(l.y - sy) - sc, { align: l.align || 'center', color: l.color, outline: l.outline, size: l.size, thr: l.thr }); });
      ctx.restore();
      if (maxS > 0) {
        const bx = Math.round(pn.x - sx) + pn.w - 5, by0 = Math.round(pn.y - sy) + World.bodyTop, th = Math.max(8, Math.round(vh * vh / World.bodyH));
        ctx.fillStyle = '#0d3a44'; ctx.fillRect(bx, by0, 2, vh);
        ctx.fillStyle = '#24dfd9'; ctx.fillRect(bx, by0 + Math.round((vh - th) * aboutScroll / maxS), 2, th);
      }
    }

    // 파이프 라벨
    World.pipes.forEach((pp) => {
      const cx = pp.x + pp.w / 2 - sx;
      const top = pp.y - pp.h - sy;
      if (cx < -80 || cx > VW + 80 || top < -60 || top > VH + 20) return;
      if (pp.id !== 'exit') PX.drawText(ctx, pp.label, Math.round(cx), top - (pp === hintPipe ? 66 : 38), { align: 'center', color: '#ffffff', outline: '#3a0a28', size: 16 });
      const bob = Math.floor(tick / 24) % 2 ? 3 : 0;
      if (pp !== hintPipe) ctx.drawImage(SPR.arrow, Math.round(cx) - 5, top - 14 + bob);
    });
    if (hintPipe) {
      const cx = hintPipe.x + hintPipe.w / 2 - sx;
      const top = hintPipe.y - hintPipe.h - sy;
      if (Math.floor(tick / 30) % 2 === 0) PX.drawText(ctx, 'PRESS DOWN', Math.round(cx), top - (hintPipe.id === 'exit' ? 66 : 86), { align: 'center', color: '#fff27a', outline: '#3a0a28', size: 16 });
    }

    drawHUD();
    drawWipe();
  }

  function drawHUD() {
    ctx.drawImage(SPR.kiwiIcon, 6, 5);
    const n = String(kiwiCount).padStart(3, '0');
    PX.drawText(ctx, 'x ' + n, 28, 5, { color: '#ffffff', outline: '#1b0a30', size: 16 });
    // 효과 남은 시간 (글자 없이 막대만)
    let hy = 28;
    for (const [v, mx2, col] of [[P.big, FOOD.bingsu.ticks, '#f4b6d6'], [P.hijump, P.hijumpMax, '#ffd84e'], [P.fast, P.fastMax, '#9ad44a'], [P.slow, 360, '#8a5a2b']]) {
      if (v <= 0) continue;
      ctx.fillStyle = '#1b0a30'; ctx.fillRect(6, hy, 54, 7);
      ctx.fillStyle = col; ctx.fillRect(7, hy + 1, Math.round(52 * v / mx2), 5);
      hy += 10;
    }
    // 음소거
    const sp = Snd.muted ? SPR.spOff : SPR.spOn;
    const mx = VW - sp.width - 8, my = 8;
    ctx.drawImage(sp, mx, my);
    muteRect = { x: mx - 3, y: my - 3, w: sp.width + 6, h: sp.height + 6 };
    drawMinimap();
  }

  // 미니맵 (오른쪽 아래) : 맵 구조 + 내 위치
  const miniCache = {};

  const miniTrack = (m) => { if (!miniCache[m.id]) miniCache[m.id] = SPR.minimap(m, 132, 82); return miniCache[m.id]; };
  function drawMinimap() {
    if (World.id === "about") return;
    const mp = miniTrack(World);
    const x0 = VW - mp.width - 6, y0 = VH - mp.height - 6;
    ctx.drawImage(mp, x0, y0);
    const sc = mp.sc;
    // 지금 보이는 화면 범위
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    const vx = x0 + 2 + Math.round(cam.x * sc), vy = y0 + 2 + Math.round(cam.y * sc);
    ctx.strokeRect(vx + 0.5, vy + 0.5, Math.min(Math.round(VW * sc), mp.width - 4), Math.min(Math.round(VH * sc), mp.height - 4));
    // 내 위치 (깜빡임)
    if (Math.floor(tick / 15) % 2 === 0) {
      ctx.fillStyle = '#4dff2a';
      ctx.fillRect(x0 + 2 + Math.round(P.x * sc) - 1, y0 + 2 + Math.round((P.y - 20) * sc) - 1, 3, 3);
    }
  }

  // 모자이크 와이프 (블록 단위로 뚝뚝 끊기게)
  let wipeOrder = null;
  function drawWipe() {
    if (mode !== 'wipeIn' && mode !== 'wipeOut') return;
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
  // 오류가 나면 화면 왼쪽 아래에 작게 표시 (원인 확인용)
  let errBox = null;
  function showErr(e) {
    try {
      if (!errBox) {
        errBox = document.createElement('div');
        errBox.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:9;max-width:70vw;padding:3px 6px;background:rgba(0,0,0,.7);color:#ff8fb8;font:12px monospace;pointer-events:none';
        document.body.appendChild(errBox);
      }
      errBox.textContent = 'ERR: ' + (e && e.message ? e.message : e) + (e && e.stack ? ' @' + String(e.stack).split('\n')[0].slice(0, 80) : '');
    } catch (x) {}
  }
  function frame(t) {
    if (!last) last = t;
    let dt = t - last;
    last = t;
    if (dt > 100) dt = 100;
    acc += dt;
    // 한 번 오류가 나도 게임 루프가 멈추지 않도록 항상 다음 프레임을 먼저 예약
    requestAnimationFrame(frame);
    try { while (acc >= STEP) { update(); acc -= STEP; } } catch (e) { acc = 0; window.__lastErr = e; console.error(e); showErr(e); }
    try { if (VW > 0 && VH > 0) render(); } catch (e) { window.__lastErr = e; console.error(e); showErr(e); }
  }

  /* ---------- 시작 ---------- */
  function start() {
    PX.clearTextCache();
    SPR.build();
    BG.build();
    World.bake();
    World.use('main');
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
  Promise.all([Promise.race([fontReady.catch(() => {}), new Promise((r) => setTimeout(r, 2500))]), SPR.loadPlayer()]).then(start);
})();
