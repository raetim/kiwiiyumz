'use strict';
/* 8비트 효과음 (WebAudio 사각파) - 파일 없이 코드로 생성 */
(function () {
  const Snd = (window.Snd = {
    ctx: null,
    muted: false,
    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        this.ctx = null;
      }
    },
    beep(freq, dur, vol, when, slideTo, type) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime + (when || 0);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol || 0.05, t);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    jump() { this.beep(300, 0.14, 0.045, 0, 640); },
    kiwi() { this.beep(988, 0.07, 0.04); this.beep(1319, 0.13, 0.04, 0.07); },
    pipe() { this.beep(520, 0.32, 0.05, 0, 110); },
    pop() { this.beep(160, 0.28, 0.05, 0, 620); },
    stomp() { this.beep(420, 0.08, 0.05, 0, 120); this.beep(220, 0.1, 0.04, 0.05, 90); },
    hurt() { this.beep(260, 0.3, 0.06, 0, 60, 'sawtooth'); },
    power() { [523, 659, 784, 1047].forEach((f, i) => this.beep(f, 0.1, 0.045, i * 0.06)); },
    deny() { this.beep(180, 0.12, 0.05, 0, 120, 'square'); },
    land() { this.beep(120, 0.05, 0.03, 0, 80, 'triangle'); },
    toggle() { this.muted = !this.muted; return this.muted; },
  });
})();
