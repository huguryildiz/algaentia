  // Contact band background: particles drifting along a slowly changing noise flow field.
  // Adapted from "Flow Field with Particle Trails" in Radiant by Paul Bakaus, MIT License (c) 2026 Paul Bakaus.
  (() => {
    const band = document.getElementById('contact');
    const cv = band && band.querySelector('.cflow');
    if (!cv) return;
    const ctx = cv.getContext('2d');

    // Compact 3D simplex noise (after Stefan Gustavson), seeded for a repeatable field
    const grad = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    const perm = new Uint8Array(512), pm12 = new Uint8Array(512);
    (() => {
      const p = new Uint8Array(256); let s = 42;
      for (let i = 0; i < 256; i++) p[i] = i;
      for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
      for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; }
    })();
    const F3 = 1 / 3, G3 = 1 / 6;
    // One corner's contribution to the noise sum
    const corner = (x, y, z, gi) => { let t = 0.6 - x * x - y * y - z * z; if (t < 0) return 0; t *= t; const g = grad[gi]; return t * t * (g[0] * x + g[1] * y + g[2] * z); };
    const noise3 = (xin, yin, zin) => {
      const s = (xin + yin + zin) * F3;
      const i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
      const t = (i + j + k) * G3;
      const x0 = xin - i + t, y0 = yin - j + t, z0 = zin - k + t;
      // Pick the simplex the point lies in
      let i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) {
        if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
        else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
        else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
      } else {
        if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
        else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
        else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      }
      const ii = i & 255, jj = j & 255, kk = k & 255;
      return 32 * (
        corner(x0, y0, z0, pm12[ii + perm[jj + perm[kk]]]) +
        corner(x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, pm12[ii + i1 + perm[jj + j1 + perm[kk + k1]]]) +
        corner(x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, pm12[ii + i2 + perm[jj + j2 + perm[kk + k2]]]) +
        corner(x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, pm12[ii + 1 + perm[jj + 1 + perm[kk + 1]]]));
    };

    // Brand-tinted palette: lagoon blue, signal teal, leaf green, pale leaf
    const PAL = [[110, 180, 235], [150, 226, 214], [121, 192, 67], [185, 229, 154]];
    const colorAt = (n) => {
      const f = (n + 1) * 0.5 * (PAL.length - 1), i = Math.min(Math.floor(f), PAL.length - 2), u = f - i;
      const a = PAL[i], b = PAL[i + 1];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u].map(Math.round).join(',');
    };

    const SCALE = 0.0022;   // noise zoom: smaller means wider swirls
    const SPEED = 0.9;      // base step in CSS pixels per frame
    const FADE = 0.05;      // share of the old trail erased each frame
    let W = 0, H = 0, parts = [], t = 0;

    // Size the canvas to the band and reseed the particles
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = band.clientWidth; H = band.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Particle count follows the band area, with a lower ceiling on phones
      const n = Math.min(W < 760 ? 700 : 1400, Math.round(W * H / 700));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.4 + Math.random(), a: 0.12 + Math.random() * 0.33, w: 0.5 + Math.random() * 1.2 }));
    };

    // Advance every particle one step and draw its trail segment
    const step = () => {
      // Erase part of the previous frame so trails fade into the band gradient
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${FADE})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      t += 0.0008;
      for (const p of parts) {
        const nx = p.x * SCALE, ny = p.y * SCALE;
        const ang = noise3(nx, ny, t) * Math.PI * 2;
        const x0 = p.x, y0 = p.y;
        p.x += Math.cos(ang) * p.v * SPEED;
        p.y += Math.sin(ang) * p.v * SPEED;
        ctx.strokeStyle = `rgba(${colorAt(noise3(nx * 1.5 + 100, ny * 1.5 + 100, t * 0.5))},${p.a})`;
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(p.x, p.y); ctx.stroke();
        // Respawn particles that leave the band
        if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) { p.x = Math.random() * W; p.y = Math.random() * H; }
      }
    };

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false, running = false;
    // Animation loop runs only while the band is on screen
    const loop = () => {
      if (!visible) { running = false; return; }
      step();
      requestAnimationFrame(loop);
    };
    const start = () => { if (!running && visible && !reduce) { running = true; requestAnimationFrame(loop); } };
    // Reduced motion: draw a settled still frame once
    const still = () => { ctx.clearRect(0, 0, W, H); for (let k = 0; k < 160; k++) step(); };

    resize();
    if (reduce) still();
    new ResizeObserver(() => { const w = band.clientWidth, h = band.clientHeight; if (w !== W || h !== H) { resize(); if (reduce) still(); } }).observe(band);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }, { rootMargin: '100px 0px' }).observe(band);
  })();
