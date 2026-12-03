(() => {
  // Tilted cards: [data-tilt] elements start leaning back and lie flat as they scroll into view
  const els = Array.from(document.querySelectorAll('[data-tilt]'));
  if (!els.length) return;
  // Reduced motion: leave the cards flat
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  // Ease-out so the card settles gently at the end
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    els.forEach((el) => {
      // Progress: 0 when the card top meets the viewport bottom, 1 when it reaches 35% of the viewport
      const top = el.getBoundingClientRect().top;
      const p = ease(clamp((vh - top) / (vh * 0.65)));
      el.style.setProperty('--tilt', p.toFixed(4));
    });
  }

  // Throttle scroll and resize to one update per frame
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();
