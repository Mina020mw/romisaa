/* glow, floating light orbs and chapter titles */
(function () {
  const layer = (z) => { const c = document.createElement('canvas'); c.className = 'fx-layer'; c.style.zIndex = z; return c; };
  const base = document.getElementById('canvas-2d'), bloom = layer(1), air = layer(3);
  base.after(bloom); document.body.appendChild(air);
  bloom.style.filter = 'blur(10px)'; if (innerWidth < 740) bloom.style.display = 'none'; bloom.style.opacity = '.7';
  const b = bloom.getContext('2d'), a = air.getContext('2d');
  const sprite = (color) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  };
  const sprites = ['#ff3b5f', '#ffb35c', '#ff8fa3'].map(sprite);
  const orbs = Array.from({ length: innerWidth < 740 ? 12 : 30 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: 6 + Math.random() ** 3 * 60, v: 0.008 + Math.random() * 0.02, p: Math.random() * 6.28, c: sprites[i % 3] }));
  (function tick(ms) {
    requestAnimationFrame(tick);
    const w = innerWidth, h = innerHeight, t = ms / 1000;
    if (air.width !== w || air.height !== h) { air.width = w; air.height = h; bloom.width = w / 5; bloom.height = h / 5; }
    b.clearRect(0, 0, bloom.width, bloom.height);
    if (innerWidth >= 740 && base.style.opacity !== '0') b.drawImage(base, 0, 0, bloom.width, bloom.height);
    a.clearRect(0, 0, w, h);
    for (const o of orbs) {
      const y = (((o.y - t * o.v) % 1) + 1) % 1;
      a.globalAlpha = 0.14 + 0.12 * Math.sin(t * 1.3 + o.p);
      a.drawImage(o.c, o.x * w + Math.sin(t * 0.4 + o.p) * 30, y * h, o.s, o.s);
    }
  })(0);
  // Scene 3: breathing halo that flares when the Earth is touched
  const s3 = window.RomisaaApp.Scene3Globe.prototype, init = s3.init, loop = s3.loop;
  s3.init = function () {
    if (this.renderer) return;
    init.call(this);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sprite('#ff9a4d')), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    this.halo.scale.setScalar(4.4); this.halo.position.z = -1.3; this.scene.add(this.halo);
    this.boost = 0; this.tick = 0;
    this.container.addEventListener('pointerdown', () => (this.boost = 1));
  };
  s3.loop = function () {
    if (this.active) {
      this.tick++; this.boost *= 0.95;
      this.halo.material.opacity = 0.34 + 0.14 * Math.sin(this.tick * 0.03) + this.boost * 0.6;
    }
    loop.call(this);
  };
})();
