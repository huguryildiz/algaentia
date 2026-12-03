(() => {
  // Vision section: rail progress, chapter index and word-by-word fill driven by scroll
  const sec = document.querySelector('[data-vis]');
  if (!sec) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = Array.from(sec.querySelectorAll('[data-vstep]'));
  const marks = Array.from(sec.querySelectorAll('.vis-index li'));

  // Split each statement into word spans, keeping the spaces as plain text
  const words = steps.map((st) => {
    const t = st.querySelector('.vis-t');
    const parts = t.textContent.trim().split(/\s+/);
    t.textContent = '';
    return parts.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      t.appendChild(s);
      if (i < parts.length - 1) t.appendChild(document.createTextNode(' '));
      return s;
    });
  });

  // Reduced motion: show everything at full ink and stop here
  if (still) { words.flat().forEach((w) => w.classList.add('on')); return; }

  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  // Last lit count per statement, so the DOM changes only when the count does
  const lit = steps.map(() => -1);
  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    // Section progress: 0 when its top meets the viewport bottom, 1 when its bottom meets the viewport middle
    const r = sec.getBoundingClientRect();
    sec.style.setProperty('--vp', clamp((vh - r.top) / (r.height + vh * 0.5)).toFixed(4));
    let active = -1;
    steps.forEach((st, k) => {
      const b = st.getBoundingClientRect();
      // Statement progress: words fill while it moves from 85% to 40% of the viewport height
      const p = clamp((vh * 0.85 - b.top) / (vh * 0.45 + b.height * 0.5));
      const n = Math.round(p * words[k].length);
      if (n !== lit[k]) {
        words[k].forEach((w, i) => w.classList.toggle('on', i < n));
        lit[k] = n;
      }
      // Active chapter: the last statement whose top passed 60% of the viewport
      if (b.top < vh * 0.6) active = k;
    });
    marks.forEach((m, k) => m.classList.toggle('on', k === active));
  }

  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
