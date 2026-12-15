'use strict';
/* =========================================================
   PX : 도트 그래픽 유틸리티
   - 모든 그리기는 정수 좌표 + fillRect 기반 (안티에일리어싱 없음)
   - 텍스트도 알파 임계값 처리로 도트화
   ========================================================= */
(function () {
  const PX = (window.PX = {});

  PX.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').imageSmoothingEnabled = false;
    return c;
  };
  PX.g = function (c) {
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  };

  /* ---------- 색 ---------- */
  PX.hex2rgb = function (h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  PX.rgb2hex = function (r, g, b) {
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  };
  PX.mix = function (a, b, t) {
    const A = PX.hex2rgb(a), B = PX.hex2rgb(b);
    return PX.rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  // 도트 아트용 색조 이동 하이라이트(따뜻한 흰색) / 섀도(보라빛 어둠)
  PX.hi = (c, t) => PX.mix(c, '#fff3e4', t);
  PX.lo = (c, t) => PX.mix(c, '#2a0c3c', t);

  /* ---------- 난수 ---------- */
  PX.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------- 도형 ---------- */
  PX.fill = function (g, x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  PX.ellipse = function (g, cx, cy, rx, ry, col, clip) {
    g.fillStyle = col;
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    for (let y = y0; y <= y1; y++) {
      let run = -1;
      for (let x = x0; x <= x1 + 1; x++) {
        let inside = false;
        if (x <= x1) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          inside = dx * dx + dy * dy <= 1 && (!clip || clip(x, y));
        }
        if (inside) {
          if (run < 0) run = x;
        } else if (run >= 0) {
          g.fillRect(run, y, x - run, 1);
          run = -1;
        }
      }
    }
  };
  PX.line = function (g, x0, y0, x1, y1, col, t) {
    t = t || 1;
    g.fillStyle = col;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) {
      g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t);
    }
  };

  /* ---------- 4방향 외곽선 (스프라이트에 1px 여백 필요) ---------- */
  // (캔버스 픽셀을 읽지 않는 방식 : 사파리 노이즈로 외곽선이 깜빡이는 문제 방지)
  PX.outline = function (src, color) {
    const w = src.width, h = src.height;
    const tint = PX.canvas(w, h);
    const tg = PX.g(tint);
    tg.drawImage(src, 0, 0);
    tg.globalCompositeOperation = 'source-in';
    tg.fillStyle = color;
    tg.fillRect(0, 0, w, h);
    const out = PX.canvas(w, h);
    const og = PX.g(out);
    og.drawImage(tint, -1, 0);
    og.drawImage(tint, 1, 0);
    og.drawImage(tint, 0, -1);
    og.drawImage(tint, 0, 1);
    og.drawImage(src, 0, 0);
    return out;
  };

  PX.flip = function (src) {
    const c = PX.canvas(src.width, src.height);
    const g = PX.g(c);
    g.translate(src.width, 0);
    g.scale(-1, 1);
    g.drawImage(src, 0, 0);
    return c;
  };

  // 가로 폭만 바꾼 복사 (코인 회전 등) - 최근접 보간
  PX.hscale = function (src, w) {
    const c = PX.canvas(src.width, src.height);
    const g = PX.g(c);
    g.drawImage(src, 0, 0, src.width, src.height, Math.floor((src.width - w) / 2), 0, w, src.height);
    return c;
  };

  /* ---------- 도트 텍스트 ---------- */
  const tcache = {};
  PX.clearTextCache = function () {
    for (const k in tcache) delete tcache[k];
  };
  PX.text = function (str, opt) {
    opt = opt || {};
    const size = opt.size || 16;
    const color = opt.color || '#ffffff';
    const out = opt.outline === undefined ? '#1b0a30' : opt.outline;
    const shadow = opt.shadow || null;
    const key = [str, size, color, out, shadow, opt.smooth ? 's' : '', opt.thr || ''].join('|');
    if (tcache[key]) return tcache[key];

    const font = size + 'px RoundedFixedsys, DungGeunMo, monospace';
    const mg = PX.g(PX.canvas(8, 8));
    mg.font = font;
    const tw = Math.ceil(mg.measureText(str).width);
    const pad = 3;
    const w = tw + pad * 2, h = Math.ceil(size * 1.25) + pad * 2;
    if (opt.smooth) { // 작은 글자용 : 경계를 뭉개지 않고 폰트 그대로 그림 (윤곽선 없음)
      const sc2 = PX.canvas(w, h), sg = PX.g(sc2);
      sg.font = font; sg.textBaseline = 'top'; sg.fillStyle = color; sg.fillText(str, pad, pad);
      sc2.pad = pad; sc2.textW = tw; tcache[key] = sc2;
      return sc2;
    }
    const tmp = PX.canvas(w, h);
    const tg = PX.g(tmp);
    tg.font = font;
    tg.textBaseline = 'top';
    tg.fillStyle = '#000';
    tg.fillText(str, pad, pad);
    const d = tg.getImageData(0, 0, w, h).data;
    const m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] >= (opt.thr || 120) ? 1 : 0;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]);

    const c = PX.canvas(w, h);
    const g = PX.g(c);
    const id = g.createImageData(w, h);
    const put = (x, y, rgb) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = (y * w + x) * 4;
      id.data[i] = rgb[0]; id.data[i + 1] = rgb[1]; id.data[i + 2] = rgb[2]; id.data[i + 3] = 255;
    };
    const oc = out ? PX.hex2rgb(out) : null;
    const sc = shadow ? PX.hex2rgb(shadow) : null;
    const fc = PX.hex2rgb(color);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!at(x, y)) continue;
        if (sc) put(x + 1, y + 1, sc);
        if (oc) { put(x - 1, y, oc); put(x + 1, y, oc); put(x, y - 1, oc); put(x, y + 1, oc); put(x - 1, y - 1, oc); put(x + 1, y + 1, oc); put(x - 1, y + 1, oc); put(x + 1, y - 1, oc); }
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) put(x, y, fc);
    g.putImageData(id, 0, 0);
    c.pad = pad;
    c.textW = tw;
    tcache[key] = c;
    return c;
  };
  // 중앙 정렬 헬퍼: x는 텍스트 가운데
  PX.drawText = function (g, str, x, y, opt) {
    opt = opt || {};
    const t = PX.text(str, opt);
    let dx = x - t.pad;
    if (opt.align === 'center') dx = x - Math.floor(t.textW / 2) - t.pad;
    else if (opt.align === 'right') dx = x - t.textW - t.pad;
    g.drawImage(t, Math.round(dx), Math.round(y - t.pad));
    return t;
  };
})();
