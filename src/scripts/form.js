  // Collaboration form: check fields, send the inquiry, fall back to an e-mail link on failure
  (() => {
    const form = document.querySelector('[data-cf]');
    const done = form.querySelector('[data-done]');
    const sent = document.querySelector('[data-sent]');
    const btn = form.querySelector('[data-submit]');
    const label = btn.querySelector('[data-label]');
    // Panel heading and intro, hidden together with the form after a successful send
    const panel = form.closest('.cf-panel');
    const intro = [panel.querySelector(':scope > h3'), panel.querySelector(':scope > .cf-sub')];
    let text = '';
    let busy = false;
    // The button starts disabled so a page without this script never submits the form
    btn.disabled = false;
    // Show or hide the error line of a field
    const mark = (el, bad) => { const box = el.closest('.cf-f'); if (box) box.classList.toggle('bad', bad); el.setAttribute('aria-invalid', String(bad)); };
    // Any edit clears that field's error and hides earlier results, which no longer match the form
    form.addEventListener('input', (e) => { mark(e.target, false); if (e.target.name === 'privacy') form.querySelector('[data-privacy-err]').classList.remove('show'); done.hidden = true; });
    // Prepare the fallback e-mail link and copy text from the form values
    const prepare = (d) => {
      const inquiry = d.get('inquiry');
      const subject = '[Algaentia – ' + inquiry + '] New Inquiry';
      text = ['Full Name: ' + d.get('name'), 'Professional E-mail: ' + d.get('email'), 'Institution / Organization: ' + d.get('org'), 'Position / Title: ' + (d.get('position') || '-'), 'Nature of Inquiry: ' + inquiry, 'Area of Interest: ' + (d.get('area') || '-'), '', d.get('message')].join('\n');
      const to = 'info' + '@' + 'algaentia.com';
      form.querySelector('[data-mailto]').href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      text = 'To: ' + to + '\nSubject: ' + subject + '\n\n' + text;
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      let ok = true;
      for (const n of ['name', 'email', 'org', 'message']) {
        const el = form.elements[n];
        const bad = !el.value.trim() || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        mark(el, bad); if (bad) ok = false;
      }
      const priv = form.elements.privacy;
      form.querySelector('[data-privacy-err]').classList.toggle('show', !priv.checked); priv.setAttribute('aria-invalid', String(!priv.checked)); if (!priv.checked) ok = false;
      // Focus the first invalid control, the privacy box included; hide earlier results
      if (!ok) { done.hidden = true; const first = form.querySelector('.bad input, .bad textarea') || (priv.checked ? null : priv); if (first) first.focus(); return; }
      // A filled honeypot means a bot: do nothing
      if (form.elements.cf_hp.value) return;
      const d = new FormData(form);
      // Lock the button while the request runs
      busy = true; btn.disabled = true; label.textContent = 'Sending…'; done.hidden = true;
      let delivered = false;
      try {
        const r = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // Longer than the server's two mail calls together, so a slow send is not reported as failed
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({ name: d.get('name'), email: d.get('email'), org: d.get('org'), position: d.get('position'), inquiry: d.get('inquiry'), area: d.get('area'), message: d.get('message'), cf_hp: d.get('cf_hp'), privacy: priv.checked }),
        });
        delivered = r.ok && (await r.json()).ok === true;
      } catch { delivered = false; }
      busy = false; btn.disabled = false; label.textContent = 'Send inquiry';
      if (delivered) {
        // Swap the form for the thank-you panel, naming the address that gets the confirmation
        sent.querySelector('[data-sent-email]').textContent = d.get('email');
        form.reset();
        form.hidden = true; intro.forEach((el) => { el.hidden = true; });
        sent.hidden = false;
        panel.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        sent.querySelector('[data-sent-title]').focus({ preventScroll: true });
      } else {
        // Offer the visitor's own e-mail program instead
        prepare(d);
        done.hidden = false;
        done.scrollIntoView({ block: 'nearest' });
      }
    });
    // Bring back an empty form for a new inquiry
    sent.querySelector('[data-again]').addEventListener('click', () => {
      sent.hidden = true;
      form.hidden = false; intro.forEach((el) => { el.hidden = false; });
      form.elements.name.focus();
    });
    // Copy the prepared message as a fallback to the e-mail link
    form.querySelector('[data-copy-msg]').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(text); b.textContent = 'Copied ✓'; } catch { b.textContent = 'Copy failed'; }
      setTimeout(() => { b.textContent = 'Copy message'; }, 1800);
    });
  })();
