/* Scene 2: light ASCII fireworks, snow, name and greeting */
window.RomisaaApp = window.RomisaaApp || {};
(function () {
  const TAU = Math.PI * 2, cl = (v) => Math.max(0, Math.min(1, v)), rnd = Math.random, cache = {};
  function G(ctx, ch, color, x, y, size, alpha) {
    if (alpha <= 0.03) return;
    let s = cache[ch + color];
    if (!s) {
      s = cache[ch + color] = document.createElement('canvas'); s.width = s.height = 32;
      const q = s.getContext('2d'); q.font = 'bold 28px monospace'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = color; q.fillText(ch, 16, 16);
    }
    ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(s, x - size / 2, y - size / 2, size, size);
  }
  const dir = () => {
    const z = rnd() * 2 - 1, t = rnd() * TAU, r = Math.sqrt(1 - z * z), x = r * Math.cos(t), y = r * Math.sin(t);
    return { x, y, v: 0.92 + rnd() * 0.14, ch: ['-', '\\', '|', '/'][Math.round(Math.atan2(y, x) / (Math.PI / 4) + 4) % 4] };
  };
  const RAYS = Array.from({ length: 84 }, dir), BALL = Array.from({ length: 11 }, dir);
  const DUST = Array.from({ length: 55 }, () => ({ x: (rnd() - 0.5) * 1.8, y: (rnd() - 0.5) * 1.5, v: 0.6 + rnd() }));
  const SNOW = Array.from({ length: 80 }, () => ({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 1.8, v: 0.025 + rnd() * 0.04, p: rnd() * TAU }));

  window.RomisaaApp.Scene2Fireworks = class {
    constructor(sound) {
      this.sound = sound; this.seen = 0; this.bg = null;
      addEventListener('pointerdown', (e) => {
        if (performance.now() - this.seen < 150 && !e.target.closest('button')) this.launch(e.clientX, e.clientY);
      });
      this.reset();
    }
    reset() {
      this.rockets = []; this.bursts = []; this.clock = 0; this.next = 0.3; this.name = 99; this.first = true; this.footerShown = false;
      document.getElementById('scene2-footer')?.classList.add('hidden');
    }
    launch(x, y) {
      if (this.rockets.length < 8) this.rockets.push({ x, y: Math.max(60, Math.min(y, innerHeight * 0.68)), k: 0 });
    }
    update(dt) {
      this.clock += dt; this.name += dt;
      if (this.clock > this.next) {
        this.launch(innerWidth * (this.first ? 0.5 : 0.2 + rnd() * 0.6), innerHeight * (this.first ? 0.32 : 0.18 + rnd() * 0.25));
        this.first = false; this.next = this.clock + 9;
      }
      for (const r of this.rockets) r.k += dt / 1.1;
      for (const r of this.rockets.filter((r) => r.k >= 1)) {
        this.bursts.push({ x: r.x, y: r.y, age: 0, color: ['#ff3b6a', '#3fe0a0', '#4a9cff', '#b46cff', '#ffb02e'][(rnd() * 5) | 0] });
        this.name = this.name < 5 ? 0.3 : 0; this.next = this.clock + 9; this.sound.playFireworkPop();
      }
      this.rockets = this.rockets.filter((r) => r.k < 1);
      for (const b of this.bursts) b.age += dt;
      this.bursts = this.bursts.filter((b) => b.age < 3.4).slice(-5);
      if (this.clock > 4 && !this.footerShown) { this.footerShown = true; document.getElementById('scene2-footer')?.classList.remove('hidden'); }
    }
    // sky, bridges and city are drawn once per screen size
    buildBackground(w, h) {
      const d = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas');
      c.width = w * d; c.height = h * d;
      const x = c.getContext('2d'); x.scale(d, d);
      const hy = h * 0.82, sky = x.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#02030a'); sky.addColorStop(0.82, '#0a1024'); sky.addColorStop(1, '#02030a');
      x.fillStyle = sky; x.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 6000; i++) G(x, rnd() > 0.9 ? '+' : '.', '#9fb0d8', rnd() * w, rnd() * hy * 0.9, 7 + rnd() * 7, 0.25 + rnd() * 0.45);
      for (let px = 0; px < w; px += 17) {
        const tall = 8 + rnd() * 34;
        for (let y = hy; y > hy - tall; y -= 6) G(x, ':', '#4b668c', px, y, 10, 0.6);
        if (tall > 34) G(x, '•', '#ff3b3b', px, hy - tall - 4, 13, 0.9);
      }
      const th = Math.min(110, h * 0.13), span = Math.min(190, w * 0.17);
      for (const tx of [w * 0.17, w * 0.83]) {
        for (let y = hy - th; y < hy; y += 5) G(x, '|', '#a8cdf0', tx, y, 11, 0.9);
        G(x, '•', '#ff3030', tx, hy - th - 6, 20, 1);
        for (const side of [-1, 1]) for (let i = 1; i <= 8; i++) for (let k = 1; k <= 14; k++) {
          const u = k / 14, top = hy - th + i * 3;
          G(x, '.', '#6f9fd4', tx + (side * i * span * u) / 8, top + (hy - top) * u - 3, 11, 0.75);
        }
      }
      for (let px = 0; px < w; px += 6) G(x, '•', rnd() > 0.8 ? '#ffc56a' : rnd() > 0.5 ? '#7fb0e8' : '#dfeaff', px, hy + rnd() * 3, 10, 0.4 + rnd() * 0.6);
      this.bg = c; this.bgKey = w + 'x' + h;
    }
    render(ctx, w, h, time) {
      this.seen = performance.now();
      if (this.bgKey !== w + 'x' + h) this.buildBackground(w, h);
      ctx.save();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(this.bg, 0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const hy = h * 0.82, step = Math.max(13, w / 90), newest = this.bursts[this.bursts.length - 1];
      for (let y = hy + 9, row = 0; y < h; y += 10, row++) for (let x = (row % 2) * 6; x < w; x += step) {
        const wave = Math.sin(time * 2 + x * 0.07 + row);
        const glow = newest ? cl(1 - newest.age / 3) * Math.exp(-(((x - newest.x) / 90) ** 2)) : 0;
        G(ctx, wave > 0 ? '-' : '~', glow > 0.2 ? '#f2d9a0' : '#5f80aa', x + wave * 3, y, 12, 0.18 + 0.12 * wave + glow * 0.8);
      }
      const R = Math.min(w, h) * 0.24;
      for (const r of this.rockets) {
        const y = hy - (hy - r.y) * (1 - (1 - r.k) ** 2);
        for (let i = 8; i > 0; i--) G(ctx, i < 4 ? '|' : ':', i < 4 ? '#fff1c8' : '#c89440', r.x, y + i * 7, 13, 1 - i / 9);
        G(ctx, '•', '#ffffff', r.x, y, 22, 1);
      }
      for (const b of this.bursts) {
        const a = b.age;
        if (a < 2.3) for (const p of RAYS) for (let k = 5; k >= 0; k--) {
          const t = a - k * 0.06; if (t < 0) continue;
          const r = R * (1 - Math.exp(-2.2 * t)) * p.v;
          G(ctx, k ? p.ch : '•', !k ? '#fff7e0' : k < 3 ? '#f0d49a' : '#a8732c', b.x + p.x * r, b.y + p.y * r + 10 * t * t, k ? 10 : 17, cl((2.3 - a) / 1.1) * (1 - k / 7));
        }
        if (a > 0.25 && a < 2) for (let n = 0; n < 5; n++) for (const p of BALL) {
          const an = n * 1.26 + 0.5, s = R * 0.38 * cl(a);
          G(ctx, '•', b.color, b.x + Math.cos(an) * s + p.x * R * 0.11, b.y + Math.sin(an) * s + p.y * R * 0.11, 12, cl((2 - a) / 0.6));
        }
        if (a > 1.2) for (const p of DUST) for (let k = 0; k < 4; k++) {
          const t = a - 1.2;
          G(ctx, k ? '|' : '•', ['#fff1c8', '#d9a94e', '#a8702c', '#6e341c'][k], b.x + p.x * R, b.y + p.y * R + 22 * t * t * p.v + 10 * t - k * 8, k ? 10 : 13, cl((3.4 - a) / 1.1) * cl(t * 2) * (0.6 + 0.4 * Math.sin(time * 17 + p.x * 40)));
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fff';
      for (const s of SNOW) {
        ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.arc(s.x * w + Math.sin(time * 0.8 + s.p) * 14, ((s.y + time * s.v) % 1) * h, s.r, 0, TAU); ctx.fill();
      }
      // name and greeting show for five seconds after each burst
      const n = this.name, alpha = n < 0.3 ? n / 0.3 : cl(1 - (n - 5) / 0.5);
      if (alpha > 0.01) {
        const size = Math.min(w * 0.16, 84), cx = w / 2, cy = h * 0.32;
        ctx.globalAlpha = alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.shadowColor = '#000'; ctx.shadowBlur = 18; ctx.fillStyle = '#fff6cf';
        ctx.font = `700 ${size}px 'Fira Code', monospace`; ctx.fillText('Romisaa', cx, cy);
        ctx.fillStyle = '#ffc2cf'; ctx.font = `700 ${size * 0.4}px 'Fira Code', monospace`; ctx.fillText('Happy New Year', cx, cy + size * 0.78);
        ctx.shadowBlur = 0; ctx.font = `${size * 0.42}px serif`;
        const rx = Math.min(w / 2 - size * 0.28, size * 3.1);
        for (let i = 0; i < 12; i++) {
          const an = (i / 12) * TAU;
          ctx.fillText(i % 2 ? '🎁' : '🎄', cx + Math.cos(an) * rx, cy + size * 0.3 + Math.sin(an) * size * 1.35 + Math.sin(time * 3 + i) * 3);
        }
      }
      ctx.restore();
    }
  };
})();
