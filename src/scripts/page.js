  // Respect the visitor's reduced-motion setting
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('top');
  const fill = document.getElementById('fill');
  const proc = document.getElementById('process');
  const steps = Array.from(document.querySelectorAll('.step'));

  // Elements below the fold start slightly lowered and settle when they enter view
  const rises = Array.from(document.querySelectorAll('.rise'));
  if (!still && 'IntersectionObserver' in window) {
    rises.forEach((el) => { if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add('pre'); });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rises.forEach((el) => io.observe(el));
  }

  // One scroll handler drives the header border and process line
  let ticking = false;
  function update() {
    ticking = false;
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    if (still) return;
    // Process: fill the line between 85% and 35% of the viewport
    const r = proc.getBoundingClientRect();
    const vh = window.innerHeight;
    const q = Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.5), 0), 1);
    fill.style.setProperty('--p', q);
    steps.forEach((s, i) => s.classList.toggle('on', q >= i / (steps.length - 1) - 0.02));
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // Build the e-mail address from parts so it is not plain text in the page source
  const email = document.getElementById('email');
  const addr = email.dataset.u + '@' + email.dataset.d;
  email.textContent = addr;
  email.href = 'mailto:' + addr;
  // Copy the address; fall back to selecting it if the clipboard is refused
  document.getElementById('copyBtn').addEventListener('click', () => {
    const done = () => { const c = document.getElementById('copied'); c.hidden = false; setTimeout(() => { c.hidden = true; }, 1800); };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addr).then(done).catch(() => window.getSelection().selectAllChildren(email));
    } else {
      window.getSelection().selectAllChildren(email);
    }
  });
