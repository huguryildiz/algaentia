  // Lab section: load the live lab into its frame, shrink cards as the next one covers them, draw the closing wave
  (function () {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 861px)');
    const LAB = 'https://ioa-lab.algaentia.com';

    // Live lab: the full quorum-sensing tab on wide screens, the compact summary on phones
    const panel = document.querySelector('[data-lpanel]');
    const frame = panel && panel.querySelector('[data-lembed]');
    if (frame) {
      const load = () => {
        if (frame.src) return;
        frame.src = LAB + '/?embed=' + (wide.matches ? 'qs' : 'compact');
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

    // Draw the closing wave once when the statement comes into view
    const future = document.querySelector('.lfuture');
    if (future && 'IntersectionObserver' in window) {
      const fo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { future.classList.add('go'); fo.disconnect(); } }), { threshold: 0.4 });
      fo.observe(future);
    } else if (future) { future.classList.add('go'); }

    // Cards: each one shrinks as the next card slides over it (desktop only)
    const cards = Array.from(document.querySelectorAll('.lcard'));
    if (still || !cards.length) return;
    let ticking = false;
    function update() {
      ticking = false;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        let k = 0;
        if (next && wide.matches) {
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
