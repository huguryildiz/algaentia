// Mission graphic: signal molecules in Brownian motion that drift together into clusters, then disperse
(function () {
  const svg = document.querySelector('[data-mol]');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const C = 200;                       // center of the 400x400 viewBox
  const RMAX = 178, RMIN = 34;         // keep molecules between the cell and the outer ring
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bond lines sit under the molecules
  const bonds = document.createElementNS(NS, 'path');
  bonds.setAttribute('class', 'm-bond');
  svg.appendChild(bonds);

  // Seeded random so the static (reduced-motion) frame is the same on every load
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Normal noise via Box-Muller
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());

  // Create molecules scattered in the ring band
  const kinds = ['m-mol', 'm-mol k2', 'm-mol k3'];
  const mols = [];
  for (let i = 0; i < 28; i++) {
    const a = rnd() * Math.PI * 2, r = RMIN + 10 + rnd() * (RMAX - RMIN - 20);
    const el = document.createElementNS(NS, 'circle');
    const size = 2.4 + rnd() * 2.8;
    el.setAttribute('r', size.toFixed(2));
    el.setAttribute('class', kinds[i % 3]);
    svg.appendChild(el);
    mols.push({ x: C + r * Math.cos(a), y: C + r * Math.sin(a), vx: 0, vy: 0, s: size, el });
  }

  // One physics step: noise + pairwise attraction (scaled by `pull`) + short-range repulsion + walls
  function step(pull, kick) {
    for (const m of mols) {
      // Brownian kick
      m.vx += gauss() * 0.22; m.vy += gauss() * 0.22;
      // Outward push from the cell when a cluster dissolves
      const dx = m.x - C, dy = m.y - C, r = Math.hypot(dx, dy) || 1;
      if (kick) { m.vx += (dx / r) * kick; m.vy += (dy / r) * kick; }
      // Soft walls: inner cell and outer ring
      if (r > RMAX) { m.vx -= (dx / r) * 0.3; m.vy -= (dy / r) * 0.3; }
      if (r < RMIN) { m.vx += (dx / r) * 0.3; m.vy += (dy / r) * 0.3; }
    }
    for (let i = 0; i < mols.length; i++) {
      for (let j = i + 1; j < mols.length; j++) {
        const a = mols[i], b = mols[j];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        let f = 0;
        // Attraction within a neighborhood, so nearby molecules gather into local clusters
        if (d < 80) f += pull * 0.012 * (1 - d / 80) * d / 10;
        // Contact repulsion so they touch but do not overlap
        const touch = a.s + b.s + 1.5;
        if (d < touch) f -= (touch - d) * 0.25;
        const fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
    }
    // Viscous damping, then move
    for (const m of mols) {
      m.vx *= 0.86; m.vy *= 0.86; m.x += m.vx; m.y += m.vy;
      // Hard limit just inside the outer ring
      const dx = m.x - C, dy = m.y - C, r = Math.hypot(dx, dy);
      if (r > RMAX + 6) { m.x = C + dx / r * (RMAX + 6); m.y = C + dy / r * (RMAX + 6); }
    }
  }

  // Draw molecules and bonds between close pairs
  function draw() {
    let d = '';
    for (let i = 0; i < mols.length; i++) {
      const a = mols[i];
      a.el.setAttribute('cx', a.x.toFixed(1)); a.el.setAttribute('cy', a.y.toFixed(1));
      for (let j = i + 1; j < mols.length; j++) {
        const b = mols[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) < a.s + b.s + 6) d += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }
    }
    bonds.setAttribute('d', d);
  }

  // Reduced motion: settle into a clustered state once and stop
  if (still) { for (let k = 0; k < 500; k++) step(1, 0); draw(); return; }

  // 14 s cycle: 11 s of gathering (pull ramps up), then 3 s release with a short outward kick
  const CYCLE = 14000, GATHER = 11000;
  let t0 = performance.now(), raf = 0;
  function frame(now) {
    const t = (now - t0) % CYCLE;
    const pull = t < GATHER ? Math.min(1, t / 6000) : 0;
    const kick = t >= GATHER && t < GATHER + 500 ? 0.35 : 0;
    step(pull, kick); draw();
    raf = requestAnimationFrame(frame);
  }

  // Run only while the graphic is on screen
  draw();
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) raf = requestAnimationFrame(frame);
    else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(svg);
})();
