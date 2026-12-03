  // Keep the hero stage just under the sticky header, whatever its height
  const setTop = () => document.documentElement.style.setProperty('--sh-top', document.getElementById('top').offsetHeight + 'px');
  setTop();
  window.addEventListener('resize', setTop);

  // Two frame sets: full width for landscape screens, a center crop for phones
  const SETS = {
    d: { dir: '/hero/d', iw: 1280, x0: 0 },
    m: { dir: '/hero/m', iw: 820, x0: 240 },
  };
  const N = 142;                       // frames per set
  const FW = 1280, FH = 548;           // full frame size; cluster positions use this space

  // Scroll map: [progress, frame index]; the waterline crossing (74&#8211;89) gets extra scroll length
  const FRAME_MAP = [[0.05, 0], [0.2, 58], [0.27, 74], [0.4, 89], [0.47, 107], [0.55, 141]];
  // Quorum-sensing phase runs over this progress window
  const QS_START = 0.56, QS_END = 0.96;

  // Algae clusters on the last frame; w = relative population density (bigger clusters release more)
  const CLUSTERS = [
    { x: 690, y: 272, r: 34, w: 1.2 },  // center, the first sender
    { x: 562, y: 188, r: 24, w: 0.8 },  // top small
    { x: 855, y: 245, r: 24, w: 0.8 },  // right small
    { x: 672, y: 398, r: 22, w: 1.0 },  // lower mid
    { x: 545, y: 432, r: 22, w: 0.8 },  // lower center small
    { x: 968, y: 352, r: 52, w: 1.4 },  // right big
    { x: 1110, y: 205, r: 46, w: 1.1 }, // upper right
    { x: 270, y: 430, r: 52, w: 1.4 },  // lower left big
    { x: 215, y: 240, r: 56, w: 1.4 },  // upper left big
  ];

  // Diffusion in display units: puff concentration c = w&#183;Q/(4&#960;D&#964;)&#183;exp(&#8722;r&#178;/4D&#964;)&#183;exp(&#8722;&#948;&#964;)
  const D = 22000;       // diffusion coefficient (px&#178; per unit time)
  const DELTA = 0.7;     // decay rate of the signal molecules
  const Q = 1;           // molecules released per unit density
  const THETA = Q / (Math.PI * 245 * 245 * Math.E) * 0.95;  // one average puff reaches it at about 245 px
  const PUFF_GAP = 0.2;  // a responding cluster releases a second puff after this delay

  // Small helpers
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  // Concentration at (x, y) and time t from every puff released before t
  function conc(x, y, t, act) {
    let c = 0;
    CLUSTERS.forEach((k, i) => {
      if (act[i] === Infinity) return;
      for (const t0 of [act[i], act[i] + PUFF_GAP]) {
        const tau = t - t0;
        if (tau <= 1e-4) continue;
        const r2 = (x - k.x) ** 2 + (y - k.y) ** 2;
        c += k.w * Q / (4 * Math.PI * D * tau) * Math.exp(-r2 / (4 * D * tau)) * Math.exp(-DELTA * tau);
      }
    });
    return c;
  }

  // Precompute when each cluster crosses its threshold and which sender pushed it over
  const act = CLUSTERS.map(() => Infinity);
  const parent = CLUSTERS.map(() => -1);
  act[0] = 0.02;
  for (let t = 0.02; t <= 1; t += 0.002) {
    CLUSTERS.forEach((k, i) => {
      if (act[i] !== Infinity || conc(k.x, k.y, t, act) < THETA) return;
      act[i] = t;
      // The sender with the largest share at this moment becomes the link's source
      let best = -1, bestC = 0;
      CLUSTERS.forEach((_, j) => {
        if (j === i || act[j] >= t) return;
        const cj = conc(k.x, k.y, t, act.map((a, m) => (m === j ? a : Infinity)));
        if (cj > bestC) { bestC = cj; best = j; }
      });
      parent[i] = best;
    });
  }

  // Each puff is a soft cloud of a few overlapping lumps, so its edge is irregular
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const puffs = [];
  CLUSTERS.forEach((_, i) => {
    [0, PUFF_GAP].forEach((lag) => {
      const lumps = Array.from({ length: 5 }, (_, n) => ({
        gx: n === 0 ? 0 : gauss() * 0.45, gy: n === 0 ? 0 : gauss() * 0.35,
        rf: 0.8 + rnd() * 0.5, ph: rnd() * 6.28,
      }));
      puffs.push({ i, lag, lumps });
    });
  });

  // Each puff also carries single molecules: fixed Gaussian offsets that scale with the cloud width
  puffs.forEach((pf) => {
    pf.mols = Array.from({ length: 56 }, () => ({ ux: gauss(), uy: gauss(), ph: rnd() * 6.28, f: 0.5 + rnd() }));
  });
  // Ambient release once the network is up: each cluster keeps emitting small molecule bursts
  const AMB_P = 3.4;     // seconds between bursts of one cluster
  const AMB_D = 900;     // display diffusion for the ambient bursts (px² per second)
  const amb = CLUSTERS.map(() => Array.from({ length: 40 }, () => ({ ux: gauss(), uy: gauss(), ph: rnd() * 6.28, f: 0.5 + rnd() })));

  const track = document.querySelector('[data-sh]');
  if (track) {
    const cv = track.querySelector('canvas');
    const ctx = cv.getContext('2d');
    // Offscreen layer for the soft signal clouds, drawn at quarter size
    const cloud = document.createElement('canvas');
    const cctx = cloud.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) track.classList.add('sh-still');

    // Pick the frame set once, from the screen shape at load
    const set = innerHeight > innerWidth || innerWidth < 720 ? SETS.m : SETS.d;
    const frames = new Array(N).fill(null);
    const want = new Set();             // frames requested or loaded
    const queue = [];                   // frames waiting for a free slot
    let inflight = 0;
    const MAX_INFLIGHT = 6;             // parallel image requests
    // Start queued requests while slots are free
    const pump = () => {
      while (inflight < MAX_INFLIGHT && queue.length) {
        const i = queue.shift();
        if (want.has(i)) continue;
        want.add(i); inflight++;
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => { frames[i] = im; dirty = true; inflight--; pump(); };
        im.onerror = () => { inflight--; pump(); };
        im.src = `${set.dir}/f${String(i + 1).padStart(3, '0')}.jpg`;
      }
    };
    // Queue a frame; near frames go first so scrubbing stays sharp
    const request = (i, urgent) => {
      if (i < 0 || i >= N || want.has(i)) return;
      const at = queue.indexOf(i);
      if (at >= 0) { if (!urgent) return; queue.splice(at, 1); }
      if (urgent) queue.unshift(i); else queue.push(i);
    };
    // Data saver on: load only what the scroll position needs
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    // First load: first and last frame, then every 16th as a coarse fallback (about 11 frames)
    if (reduce) request(N - 1);
    else {
      request(0); request(N - 1);
      for (let i = 16; i < N - 1; i += 16) request(i);
    }
    pump();
    // The rest fills in coarse to fine only after the visitor starts scrolling through the hero
    let filled = reduce || saveData;
    const fill = () => {
      if (filled) return;
      filled = true;
      for (const step of [8, 4, 2, 1]) for (let i = step; i < N - 1; i += step) request(i);
      pump();
    };
    // Later loads follow the scroll: frames near the current one (fewer with data saver on)
    const AHEAD = saveData ? 4 : 12;
    const prefetch = (fi) => {
      if (reduce) return;
      const c = Math.round(fi);
      for (let d = AHEAD; d >= 0; d--) { request(c + d, true); request(c - d, true); }
      pump();
    };

    // Nearest loaded frame to a wanted index
    const frameAt = (idx) => {
      for (let d = 0; d < N; d++) {
        if (frames[idx - d]) return frames[idx - d];
        if (frames[idx + d]) return frames[idx + d];
      }
      return null;
    };

    // Scroll progress to fractional frame index
    const frameIndex = (p) => {
      if (p <= FRAME_MAP[0][0]) return 0;
      for (let k = 1; k < FRAME_MAP.length; k++) {
        const [p0, f0] = FRAME_MAP[k - 1], [p1, f1] = FRAME_MAP[k];
        if (p <= p1) return f0 + (f1 - f0) * (p - p0) / (p1 - p0);
      }
      return N - 1;
    };

    // Canvas size and the frame-to-screen transform
    let W = 0, H = 0, DPR = 1, view = { s: 1, ox: 0, oy: 0 };
    const resize = () => {
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      dirty = true;
    };
    const fit = (zoom) => {
      const portrait = H > W;
      // Landscape covers the stage; portrait shows about half the frame width, placed high
      // The phone set is a center crop; in landscape it must cover the stage on its own width
      const cropW = set === SETS.m ? set.iw : FW;
      let s = portrait ? W / (FW * 0.5) : Math.max(W / cropW, H / FH);
      s *= zoom;
      const cx = portrait ? FW * 0.52 : (set === SETS.m ? set.x0 + set.iw / 2 : FW / 2);
      const cy = portrait ? H * 0.38 : H / 2;
      view = { s, ox: W / 2 - cx * s, oy: cy - FH / 2 * s };
    };

    // Draw the frame, scrims and the overlay for progress p
    const draw = (p, now) => {
      const fi = reduce ? N - 1 : frameIndex(p);
      const qsT = reduce ? 1 : clamp((p - QS_START) / (QS_END - QS_START), 0, 1);
      fit(1 + 0.05 * (reduce ? 1 : smooth(QS_START, 1, p)));
      const { s, ox, oy } = view;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.fillStyle = '#0a2a33'; ctx.fillRect(0, 0, W, H);

      // Blend two neighboring frames for smoother scrubbing
      const a = frameAt(Math.floor(fi)), b = frameAt(Math.min(N - 1, Math.ceil(fi)));
      const put = (im, alpha) => {
        if (!im) return;
        ctx.globalAlpha = alpha;
        ctx.drawImage(im, ox + set.x0 * s, oy, set.iw * s, FH * s);
      };
      put(a, 1);
      if (b && b !== a) put(b, fi - Math.floor(fi));
      ctx.globalAlpha = 1;

      // Portrait: fade the frame edges into the stage color
      if (H > W) {
        const top = oy, bot = oy + FH * s;
        let g = ctx.createLinearGradient(0, top, 0, top + 60);
        g.addColorStop(0, '#0a2a33'); g.addColorStop(1, 'rgba(10,42,51,0)');
        ctx.fillStyle = g; ctx.fillRect(0, top - 1, W, 61);
        g = ctx.createLinearGradient(0, bot - 60, 0, bot);
        g.addColorStop(0, 'rgba(10,42,51,0)'); g.addColorStop(1, '#0a2a33');
        ctx.fillStyle = g; ctx.fillRect(0, bot - 60, W, 61);
      }

      // Darken slightly once under water so the text stays readable
      const shade = 0.28 * (reduce ? 1 : smooth(0.4, 0.5, p));
      if (shade > 0) { ctx.fillStyle = `rgba(4,20,26,${shade})`; ctx.fillRect(0, 0, W, H); }

      if (qsT > 0) drawQS(qsT, now);

      // Scrim behind the text column
      const scrim = reduce ? 1 : smooth(0.4, 0.5, p);
      if (scrim > 0) {
        const g = W > H ? ctx.createLinearGradient(0, 0, W * 0.6, 0) : ctx.createLinearGradient(0, H, 0, H * 0.45);
        g.addColorStop(0, `rgba(4,20,26,${0.62 * scrim})`); g.addColorStop(1, 'rgba(4,20,26,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
    };

    // Quorum-sensing overlay at simulation time t (0..1)
    const drawQS = (t, now) => {
      const { s, ox, oy } = view;
      const X = (x) => ox + x * s, Y = (y) => oy + y * s;
      const fadeIn = smooth(0, 0.04, t);
      const wob = now / 1000;

      // Links appear when a receiver crosses its threshold, from the sender that pushed it over
      ctx.lineCap = 'round';
      ctx.setLineDash([3, 5]);
      CLUSTERS.forEach((k, i) => {
        const j = parent[i];
        if (j < 0 || t < act[i]) return;
        const g = smooth(act[i], act[i] + 0.06, t);
        const s0 = CLUSTERS[j];
        // Links stay faint; the molecules carry the message
        ctx.strokeStyle = `rgba(212,240,138,${0.38 * (1 - 0.55 * smooth(0.8, 1, t)) * fadeIn})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(X(s0.x), Y(s0.y));
        ctx.lineTo(X(s0.x + (k.x - s0.x) * g), Y(s0.y + (k.y - s0.y) * g)); ctx.stroke();
      });
      ctx.setLineDash([]);

      // Signal clouds: width &#963; = &#8730;(2D&#964;); brightness falls as the cloud spreads and decays
      const Q4 = 4;
      const cw = Math.ceil(W / Q4), ch = Math.ceil(H / Q4);
      if (cloud.width !== cw || cloud.height !== ch) { cloud.width = cw; cloud.height = ch; }
      cctx.clearRect(0, 0, cw, ch);
      cctx.globalCompositeOperation = 'lighter';
      const endFade = 1 - smooth(0.82, 1, t);
      let any = false;
      puffs.forEach((pf) => {
        const k = CLUSTERS[pf.i];
        const tau = t - (act[pf.i] + pf.lag);
        if (tau <= 0) return;
        const sig = Math.sqrt(2 * D * tau);
        const life = Math.exp(-DELTA * tau) * smooth(0, 0.04, tau) * (1 - smooth(0.9, 1.5, tau));
        const a = 0.05 * k.w * life * Math.min(1, 55 / sig) * fadeIn * endFade;
        if (a < 0.003) return;
        any = true;
        pf.lumps.forEach((l) => {
          // Slow drift so the cloud does not freeze when scrolling stops
          const dx = l.gx + 0.06 * Math.sin(wob * 0.5 + l.ph), dy = l.gy + 0.06 * Math.cos(wob * 0.4 + l.ph);
          const cx = X(k.x + dx * sig) / Q4, cy = Y(k.y + dy * sig) / Q4;
          const R = 2.1 * sig * l.rf * s / Q4;
          const g = cctx.createRadialGradient(cx, cy, 0, cx, cy, R);
          g.addColorStop(0, `rgba(150,226,214,${a})`);
          g.addColorStop(0.4, `rgba(150,226,214,${a * 0.7})`);
          g.addColorStop(0.72, `rgba(150,226,214,${a * 0.25})`);
          g.addColorStop(1, 'rgba(150,226,214,0)');
          cctx.fillStyle = g;
          cctx.beginPath(); cctx.arc(cx, cy, R, 0, 6.283); cctx.fill();
        });
      });
      if (any) {
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(cloud, 0, 0, cw * Q4, ch * Q4);
        ctx.globalCompositeOperation = 'source-over';
      }

      // Molecules: dots spread like the cloud, with a little Brownian jitter
      const dot = Math.max(1, 1.5 * s);
      // Draw a set of molecules around (x0, y0) with spread sig, rotated by rot
      const molecules = (k, list, n, sig, rot, alpha) => {
        if (alpha < 0.02) return;
        const cr = Math.cos(rot), sr = Math.sin(rot);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let m = 0; m < n; m++) {
          const q = list[m];
          // Jitter: each molecule wanders a little around its sampled place
          const jx = q.ux + 0.14 * Math.sin(wob * q.f * 1.7 + q.ph), jy = q.uy + 0.14 * Math.cos(wob * q.f * 1.3 + q.ph);
          const x = X(k.x + (jx * cr - jy * sr) * sig), y = Y(k.y + (jx * sr + jy * cr) * sig);
          ctx.moveTo(x + dot, y); ctx.arc(x, y, dot, 0, 6.283);
        }
        ctx.fill();
      };
      ctx.fillStyle = 'rgb(200,244,230)';
      // Scroll-driven puffs: molecule spread follows σ = √(2Dτ), fewer survive as the signal decays
      puffs.forEach((pf) => {
        const k = CLUSTERS[pf.i];
        const tau = t - (act[pf.i] + pf.lag);
        if (tau <= 0) return;
        const sig = 0.8 * Math.sqrt(2 * D * tau);
        const life = Math.exp(-DELTA * tau) * smooth(0, 0.015, tau) * (1 - smooth(0.5, 1.1, tau));
        const n = Math.round(pf.mols.length * Math.min(1, 0.6 * k.w) * (0.4 + 0.6 * life));
        molecules(k, pf.mols, n, sig, 0, 0.85 * life * fadeIn * endFade);
      });
      // Ambient bursts keep the finished network alive (not under reduced motion)
      const ambOn = reduce ? 0 : smooth(0.76, 0.9, t);
      if (ambOn > 0) {
        CLUSTERS.forEach((k, i) => {
          if (t < act[i]) return;
          const clock = wob + i * 1.13;
          const age = clock % AMB_P, cycle = Math.floor(clock / AMB_P);
          const sig = Math.sqrt(2 * AMB_D * k.w * age) + 2;
          const a = (1 - age / AMB_P) ** 1.6 * smooth(0, 0.2, age);
          const n = Math.round(amb[i].length * Math.min(1, 0.7 * k.w));
          molecules(k, amb[i], n, sig, cycle * 2.4, 0.8 * a * ambOn * fadeIn);
        });
      }
      ctx.globalAlpha = 1;

      // Clusters: a threshold ring fills with the local level, then the cluster lights up
      CLUSTERS.forEach((k, i) => {
        const on = t >= act[i];
        const level = on ? 1 : clamp(conc(k.x, k.y, t, act) / THETA, 0, 1);
        const cx = X(k.x), cy = Y(k.y), R = (k.r + 8) * s;
        ctx.strokeStyle = `rgba(255,255,255,${(on ? 0.3 : 0.12) * fadeIn})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.stroke();
        if (level > 0.01) {
          ctx.strokeStyle = on ? `rgba(212,240,138,${0.95 * fadeIn})` : `rgba(255,255,255,${0.85 * fadeIn})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + level * 6.283); ctx.stroke();
        }
        if (on) {
          // Glow, with a short flash at the moment the cluster switches
          const flash = 1 - smooth(0, 0.08, t - act[i]);
          const breathe = 0.85 + 0.15 * Math.sin(wob * 2 + i);
          const RG = R * (1.6 + flash * 1.2);
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, RG);
          g.addColorStop(0, `rgba(212,240,138,${(0.42 * breathe + 0.4 * flash) * fadeIn})`);
          g.addColorStop(1, 'rgba(212,240,138,0)');
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, RG, 0, 6.283); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
      });
    };

    // Text beats fade in and out by progress
    const beats = [...track.querySelectorAll('.sh-beat')].map((el) => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
    const legend = track.querySelector('.sh-legend');
    const cue = track.querySelector('.sh-cue');
    const rail = track.querySelector('.sh-rail b');
    const updateText = (p) => {
      beats.forEach(({ el, a, b }) => {
        const o = a === 0 ? 1 - smooth(b - 0.04, b, p) : smooth(a, a + 0.03, p) * (1 - smooth(b - 0.03, b, p));
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((1 - o) * 14).toFixed(1)}px)`;
      });
      legend.style.opacity = (smooth(0.58, 0.62, p) * (1 - smooth(0.82, 0.86, p))).toFixed(3);
      cue.style.opacity = (1 - smooth(0.01, 0.04, p)).toFixed(3);
      rail.style.height = `${(p * 100).toFixed(1)}%`;
    };

    // Scroll target, eased current value, and a redraw only when something changes
    let target = 0, cur = 0, dirty = true, visible = true;
    const readScroll = () => {
      const r = track.getBoundingClientRect();
      target = clamp(-r.top / (r.height - innerHeight), 0, 1);
      dirty = true;
      // Scrolling inside the hero starts the background fill of the remaining frames
      if (target > 0 && target < 1) fill();
    };
    const qp = new URLSearchParams(location.search).get('p');   // ?p=0.7 freezes a progress for checks
    const forced = qp === null ? null : +qp;
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!visible) return;
      const easing = Math.abs(target - cur) > 1e-4;
      if (easing) cur += (target - cur) * 0.3; else cur = target;
      const p = forced ?? cur;
      prefetch(frameIndex(p));
      // The overlay animates on its own while it is on screen, so keep drawing then (not under reduced motion)
      const live = !reduce && p > QS_START;
      if (!easing && !dirty && !live) return;
      dirty = false;
      draw(p, now);
      if (!reduce) updateText(p);
    };

    // Pause drawing while the hero is off screen
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }).observe(track);
    addEventListener('scroll', readScroll, { passive: true });
    addEventListener('resize', () => { resize(); readScroll(); });
    resize(); readScroll();
    requestAnimationFrame(loop);
  }
