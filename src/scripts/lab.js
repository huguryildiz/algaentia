  // Lab section: load the live lab into its frame, shrink cards as the next one covers them, draw the closing wave
  (function () {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 861px)');
    const LAB = 'https://ioa-lab.algaentia.com';

    // Live lab on wide screens; phones play the looping recording only while it is on screen
    const panel = document.querySelector('[data-lpanel]');
    const frame = panel && panel.querySelector('[data-lembed]');
    const demo = panel && panel.querySelector('[data-ldemo]');
    if (demo && !wide.matches) {
      if (!still && 'IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { if (e.isIntersecting) demo.play().catch(() => {}); else demo.pause(); }, { threshold: 0.25 }).observe(demo);
      }
    } else if (frame) {
      const load = () => {
        if (frame.src) return;
        frame.src = LAB + '/?embed=qs';
        frame.addEventListener('load', () => panel.classList.add('ready'), { once: true });
      };
      // The embed reports its content height; size the frame to it so it never scrolls inside
      window.addEventListener('message', (e) => {
        if (e.origin !== LAB || !e.data || e.data.type !== 'ioa-embed-height') return;
        const h = Math.round(Number(e.data.height));
        if (h > 0 && h < 4000) frame.style.height = h + 'px';
      });
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '400px 0px' });
        io.observe(panel);
      } else { load(); }
    }

    // Closing wave: a pen dot draws the green wave, then the blue digital signal, holds, fades and repeats
    const future = document.querySelector('.lfuture');
    const wave = future && future.querySelector('.lwave');
    if (wave && !still && 'IntersectionObserver' in window) {
      const bio = wave.querySelector('.lw-bio');
      const dig = wave.querySelector('.lw-dig');
      const dot = wave.querySelector('.lw-dot');
      const bioLen = bio.getTotalLength();
      const digLen = dig.getTotalLength();
      // Phase lengths in ms: draw wave, draw digital, hold, fade out, pause
      const T1 = 1600, T2 = 1500, HOLD = 1800, FADE = 500, GAP = 400;
      const CYCLE = T1 + T2 + HOLD + FADE + GAP;
      const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      let start = 0, raf = 0;
      // Start blank so the first view shows the line being drawn
      bio.style.strokeDashoffset = 1; dig.style.strokeDashoffset = 1; dot.setAttribute('cx', 0);
      // Place the dot on a path at fraction f
      const tip = (path, len, f) => { const p = path.getPointAtLength(len * f); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); };
      function frame(now) {
        if (!start) start = now;
        const t = (now - start) % CYCLE;
        // Drawn fraction of each stroke
        const a = Math.min(1, t / T1), b = Math.min(1, Math.max(0, (t - T1) / T2));
        const ea = ease(a), eb = ease(b);
        bio.style.strokeDashoffset = 1 - ea;
        dig.style.strokeDashoffset = 1 - eb;
        if (t < T1) tip(bio, bioLen, ea); else tip(dig, digLen, eb);
        // Fade the whole line out at the end of the cycle
        const f = t - T1 - T2 - HOLD;
        wave.style.opacity = f <= 0 ? 1 : Math.max(0, 1 - f / FADE);
        raf = requestAnimationFrame(frame);
      }
      // Run only while the statement is on screen, restarting from a blank line
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) { start = 0; raf = requestAnimationFrame(frame); }
      }, { threshold: 0.3 }).observe(future);
    }

    // Cards: each one shrinks as the next card slides over it
    const cards = Array.from(document.querySelectorAll('.lcard'));
    if (still || !cards.length) return;
    let ticking = false;
    function update() {
      ticking = false;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        let k = 0;
        if (next) {
          const a = c.getBoundingClientRect();
          const b = next.getBoundingClientRect();
          k = Math.min(Math.max(1 - (b.top - a.top) / a.height, 0), 1);
        }
        c.style.setProperty('--k', k.toFixed(3));
      });
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();
