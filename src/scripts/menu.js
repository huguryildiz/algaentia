  // Phone menu: open/close the full-screen sheet and lock page scroll while open
  (() => {
    const btn = document.querySelector('.mn-btn');
    const nav = document.getElementById('mn-nav');
    const top = document.getElementById('top');
    if (!btn || !nav) return;
    // Everything outside the header is made inert while the sheet covers it
    const rest = [...document.body.children].filter((el) => el !== top && el.tagName !== 'SCRIPT');
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    const setMenu = (open, refocus) => {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
      top.classList.toggle('mn-open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      rest.forEach((el) => { el.inert = open; });
      // Move focus into the sheet on open; return it to the button when asked
      if (open) { const a = nav.querySelector('a'); if (a) a.focus(); } else if (refocus) btn.focus();
    };
    btn.addEventListener('click', () => setMenu(!isOpen()));
    // Close on link tap, on Esc, and when the screen grows past the phone layout
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) setMenu(false, true); });
    matchMedia('(min-width: 761px)').addEventListener('change', (m) => { if (m.matches && isOpen()) setMenu(false); });
    // Logo: close the menu if open, then go to the very top of the page
    const brand = top.querySelector('.brand');
    if (brand) brand.addEventListener('click', (e) => {
      // On other pages the logo is a plain link to the home page
      if (brand.getAttribute('href') !== '#top') return;
      e.preventDefault();
      if (isOpen()) setMenu(false);
      // Jump straight to the top; a smooth scroll over the long hero takes seconds
      window.scrollTo({ top: 0, behavior: 'instant' });
      // Drop any section hash from the address bar
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    });
  })();
