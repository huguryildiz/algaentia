  // Profile e-mail links: build each address from its parts so it is not plain text in the page source
  document.querySelectorAll('.p-mail[data-u]').forEach((a) => {
    const addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.querySelector('span').textContent = addr;
  });

  // Team cards morph into a profile panel where View Transitions exist
  (() => {
    const NAMES = [['', 'member-card'], ['[data-photo]', 'member-photo']];
    const canMorph = () => 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Give or clear the shared names on a card or a panel
    const tag = (root, on) => { for (const [sel, name] of NAMES) { const el = sel ? root.querySelector(sel) : root; if (el) el.style.viewTransitionName = on ? name : ''; } };
    let origin = null;
    // Open a panel from its card
    const open = (card, dlg) => {
      if (dlg.open) return;
      origin = card;
      if (!canMorph()) { dlg.showModal(); return; }
      tag(card, true);
      const t = document.startViewTransition(() => { tag(card, false); tag(dlg, true); dlg.showModal(); });
      t.finished.finally(() => tag(dlg, false));
    };
    // Close a panel back into its card
    const close = (dlg) => {
      const card = origin;
      if (!canMorph() || !card) { dlg.close(); if (card) card.focus(); return; }
      tag(dlg, true);
      const t = document.startViewTransition(() => { tag(dlg, false); dlg.close(); tag(card, true); });
      t.finished.finally(() => { tag(card, false); card.focus(); });
    };
    document.querySelectorAll('[data-open]').forEach((card) => {
      const dlg = document.getElementById(card.dataset.open);
      card.addEventListener('click', () => open(card, dlg));
    });
    // Close on the button, a click outside, or Escape
    document.querySelectorAll('dialog.profile').forEach((dlg) => {
      dlg.querySelector('[data-close]').addEventListener('click', () => close(dlg));
      dlg.addEventListener('click', (e) => { if (e.target === dlg) close(dlg); });
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(dlg); });
    });
  })();
