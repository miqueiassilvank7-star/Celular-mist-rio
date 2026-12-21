(() => {
  const overlay = document.querySelector('#bouquet');
  const canvas = document.querySelector('#bouquetCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const openButton = document.querySelector('#bouquetBtn');
  const closeButton = document.querySelector('#bouquetClose');

  const flowerAngles = [-35, -26, -18, -9, 0, 9, 18, 26, 35].map(deg => deg * Math.PI / 180);
  const flowerLengths = [.36, .43, .51, .39, .55, .42, .49, .37, .46];
  const flowers = flowerAngles.map((angle, i) => ({ angle, length: flowerLengths[i], delay: i * .38 }));
  const leaves = [
    { stem: 0, at: .25, side: -1 }, { stem: 1, at: .37, side: 1 },
    { stem: 2, at: .23, side: -1 }, { stem: 6, at: .31, side: 1 },
    { stem: 7, at: .39, side: -1 }, { stem: 8, at: .26, side: 1 }
  ];
  let raf = 0, started = 0, width = 1, height = 1, dpr = 1;
  let petals = [], dust = [];
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp01 = n => Math.max(0, Math.min(1, n));
  const ease = n => { n = clamp01(n); return n * n * (3 - 2 * n); };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width || window.innerWidth);
    height = Math.max(1, rect.height || window.innerHeight * .74);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedParticles() {
    petals = Array.from({ length: 20 }, () => ({ x: rand(.2, .8), y: rand(-1, 1), speed: rand(18, 42), phase: rand(0, 7), size: rand(15, 19) }));
    dust = Array.from({ length: 30 }, () => ({ x: rand(.12, .88), y: rand(.05, .95), phase: rand(0, 7), size: rand(13, 18) }));
  }

  function glyph(value, x, y, size, color, alpha = 1, glow = 0) {
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${Math.max(16, size)}px ui-monospace, "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.fillText(value, x, y);
    ctx.shadowBlur = 0;
  }

  function pointOnStem(stem, t) {
    const u = 1 - t;
    return {
      x: u * u * stem.knot.x + 2 * u * t * stem.control.x + t * t * stem.tip.x,
      y: u * u * stem.knot.y + 2 * u * t * stem.control.y + t * t * stem.tip.y
    };
  }

  function createStems(knot) {
    const unit = height;
    return flowers.map(flower => {
      const length = flower.length * unit;
      const tip = { x: knot.x + Math.sin(flower.angle) * length, y: knot.y - Math.cos(flower.angle) * length };
      return { knot, tip, control: { x: knot.x + Math.sin(flower.angle) * length * .25, y: knot.y - length * .62 } };
    });
  }

  function drawStem(stem, progress) {
    const steps = 24;
    const visible = Math.max(1, Math.round(steps * progress));
    for (let i = 0; i <= visible; i++) {
      const p = pointOnStem(stem, i / steps);
      glyph(i % 4 === 0 ? ':' : '|', p.x, p.y, Math.min(19, width * .038), '#8fd16a', .94);
    }
  }

  function drawLeaf(stem, leaf, time) {
    const root = pointOnStem(stem, leaf.at);
    const side = leaf.side;
    const reach = Math.max(20, Math.min(width * .08, height * .075));
    const sway = Math.sin(time * .8 + leaf.at * 9) * 3;
    for (let i = 0; i < 5; i++) {
      const f = i / 4;
      glyph(i % 2 ? ',' : ';', root.x + side * reach * f + sway * f,
        root.y - reach * .48 * f - Math.sin(f * Math.PI) * 5,
        Math.min(19, width * .038), i % 2 ? '#8fd16a' : '#a6e27b', .95);
    }
  }

  function drawFlower(stem, scale, time, index) {
    if (scale <= 0) return;
    const tip = stem.tip;
    const centerX = tip.x + Math.sin(time * .55 + index) * 1.5;
    const centerY = tip.y;
    const breathe = 1 + .05 * Math.sin(time * 1.8 + index * .7);
    const size = Math.max(16, Math.min(26, width * .047)) * scale;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale * breathe, scale);
    const rows = 3;
    const forms = ['(@)', '(o)', ';@;', '(;)', '(@)'];
    for (let row = 0; row < rows; row++) {
      const y = -row * size * .34;
      const spread = (row + 1) * size * .30;
      glyph(row === 0 ? ';' : '(', -spread, y, size, row === 1 ? '#ffd1e0' : '#ff6fa5', .98, 12);
      glyph(row === 0 ? '@' : 'o', 0, y - size * .03, size, '#ff6fa5', 1, 15);
      glyph(row === 0 ? ';' : ')', spread, y, size, '#ffd1e0', .98, 12);
      if (row === 1) glyph(forms[index % forms.length], 0, y - size * .2, size * .72, '#ff6fa5', .9, 10);
    }
    glyph('v', 0, size * .43, size * .8, '#ff6fa5', 1, 10);
    ctx.restore();
  }

  function drawWrapper(knot, time) {
    const top = knot.y + 10;
    const base = Math.min(height * .97, top + height * .27);
    const half = Math.min(width * .22, height * .19);
    const rows = 9;
    for (let row = 0; row < rows; row++) {
      const f = row / (rows - 1);
      const y = top + (base - top) * f;
      const span = half * f;
      const count = Math.max(1, Math.floor(span / 10));
      for (let col = -count; col <= count; col++) {
        glyph((row + col) % 3 === 0 ? '=' : ':', knot.x + col * 10, y, 16, '#f5deb3', .92);
      }
    }
    const bowY = top + 9;
    glyph('=', knot.x - 17, bowY, 20, '#ff6fa5', 1, 12);
    glyph('-', knot.x, bowY, 19, '#ffd1e0', 1, 10);
    glyph('=', knot.x + 17, bowY, 20, '#ff6fa5', 1, 12);
    glyph('-', knot.x, bowY + 13, 18, '#ff6fa5', .95, 9);
    glyph('=', knot.x, bowY + 25, 18, '#ffd1e0', .95, 9);
    void time;
  }

  function drawParticles(time, dt) {
    for (const petal of petals) {
      petal.y += petal.speed * dt / height;
      if (petal.y > 1.08) { petal.y = -.08; petal.x = rand(.18, .82); }
      glyph('~', petal.x * width + Math.sin(time + petal.phase) * 13, petal.y * height,
        petal.size, '#ff9cbd', .65 + .25 * Math.sin(time + petal.phase), 5);
    }
    for (const sparkle of dust) {
      const alpha = .24 + .7 * (.5 + .5 * Math.sin(time * 2 + sparkle.phase));
      glyph(sparkle.phase % 2 < 1 ? '*' : '+', sparkle.x * width, sparkle.y * height,
        sparkle.size, '#f5deb3', alpha, 8);
    }
  }

  function frame(now) {
    const time = (now - started) / 1000;
    const dt = Math.min(.05, Math.max(0, (now - (frame.last || now)) / 1000));
    frame.last = now;
    ctx.fillStyle = '#0b0810';
    ctx.fillRect(0, 0, width, height);
    const knot = { x: width / 2, y: height * .70 };
    const stems = createStems(knot);
    const sway = Math.sin(time * 1.15) * Math.PI / 90;
    ctx.save();
    ctx.translate(knot.x, knot.y);
    ctx.rotate(sway);
    ctx.translate(-knot.x, -knot.y);
    stems.forEach((stem, i) => {
      drawStem(stem, ease((time - flowers[i].delay) / 1.25));
    });
    leaves.forEach(leaf => drawLeaf(stems[leaf.stem], leaf, time));
    drawWrapper(knot, time);
    stems.forEach((stem, i) => {
      const growth = ease((time - flowers[i].delay) / 4);
      drawFlower(stem, growth, time, i);
    });
    ctx.restore();
    drawParticles(time, dt);
    raf = requestAnimationFrame(frame);
  }

  function open() {
    cancelAnimationFrame(raf);
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      resize();
      seedParticles();
      started = performance.now();
      frame.last = started;
      overlay.classList.add('open');
      raf = requestAnimationFrame(frame);
    });
  }

  function close() {
    cancelAnimationFrame(raf);
    raf = 0;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => { if (!overlay.classList.contains('open')) overlay.hidden = true; }, 680);
  }

  openButton.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) close(); });
  window.addEventListener('resize', () => { if (!overlay.hidden) resize(); }, { passive: true });
})();
