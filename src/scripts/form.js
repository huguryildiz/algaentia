  // Collaboration form: check fields, then prepare the e-mail
  (() => {
    const form = document.querySelector('[data-cf]');
    const done = form.querySelector('[data-done]');
    let text = '';
    // Show or hide the error line of a field
    const mark = (el, bad) => { const box = el.closest('.cf-f'); if (box) box.classList.toggle('bad', bad); el.setAttribute('aria-invalid', String(bad)); };
    // Any edit clears that field's error and withdraws a prepared e-mail, which no longer matches the form
    form.addEventListener('input', (e) => { mark(e.target, false); if (e.target.name === 'privacy') form.querySelector('[data-privacy-err]').classList.remove('show'); done.hidden = true; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      for (const n of ['name', 'email', 'org', 'message']) {
        const el = form.elements[n];
        const bad = !el.value.trim() || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        mark(el, bad); if (bad) ok = false;
      }
      const priv = form.elements.privacy;
      form.querySelector('[data-privacy-err]').classList.toggle('show', !priv.checked); priv.setAttribute('aria-invalid', String(!priv.checked)); if (!priv.checked) ok = false;
      // Focus the first invalid control, the privacy box included; hide any earlier prepared e-mail
      if (!ok) { done.hidden = true; const first = form.querySelector('.bad input, .bad textarea') || (priv.checked ? null : priv); if (first) first.focus(); return; }
      if (form.elements.website.value) return;
      const d = new FormData(form);
      const inquiry = d.get('inquiry');
      const subject = '[Algaentia \u2013 ' + inquiry + '] New Inquiry';
      text = ['Full Name: ' + d.get('name'), 'Professional E-mail: ' + d.get('email'), 'Institution / Organisation: ' + d.get('org'), 'Position / Title: ' + (d.get('position') || '-'), 'Nature of Inquiry: ' + inquiry, 'Area of Interest: ' + (d.get('area') || '-'), '', d.get('message')].join('\n');
      const to = 'info' + '@' + 'algaentia.com';
      form.querySelector('[data-mailto]').href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      text = 'To: ' + to + '\nSubject: ' + subject + '\n\n' + text;
      done.hidden = false;
      done.scrollIntoView({ block: 'nearest' });
    });
    // Copy the prepared message as a fallback to the e-mail link
    form.querySelector('[data-copy-msg]').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(text); b.textContent = 'Copied \u2713'; } catch { b.textContent = 'Copy failed'; }
      setTimeout(() => { b.textContent = 'Copy message'; }, 1800);
    });
  })();
