  // Lab showcase: tilt the stage in, shrink cards as the next one covers them, play the demo only in view
  (function () {
    const stage = document.querySelector('[data-lstage]');
    if (!stage) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const video = stage.querySelector('[data-ldemo]');
    const cards = Array.from(document.querySelectorAll('.lcard'));
    const future = document.querySelector('.lfuture');
    const wide = window.matchMedia('(min-width: 861px)');

    // Play the recording only while it is on screen; reduced motion keeps the poster
    if (video && !still && 'IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { video.play().catch(() => {}); } else { video.pause(); }
      }), { threshold: 0.25 }).observe(video);
    }

    // Draw the closing wave once when the statement comes into view
    if (future && 'IntersectionObserver' in window) {
      const fo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { future.classList.add('go'); fo.disconnect(); } }), { threshold: 0.4 });
      fo.observe(future);
    } else if (future) { future.classList.add('go'); }

    if (still) return;
    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight;
      // Stage: flat once its top reaches 35% of the viewport, tilted while it is lower
      const r = stage.getBoundingClientRect();
      const t = Math.min(Math.max((vh - r.top) / (vh * 0.65), 0), 1);
      stage.style.setProperty('--t', t.toFixed(3));
      // Cards: each one shrinks as the next card slides over it (desktop only)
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
