  // Copy a publication's citation and confirm on the button
  document.querySelectorAll('.pcite').forEach((b) => {
    b.addEventListener('click', async () => {
      const lbl = b.querySelector('.lbl'); const text = b.dataset.cite;
      // Fallback copy through a hidden text area
      const legacy = () => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; };
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = legacy(); }
      lbl.textContent = ok ? 'Copied ✓' : 'Copy failed';
      b.classList.add('done');
      setTimeout(() => { lbl.textContent = 'Copy citation'; b.classList.remove('done'); }, 1800);
    });
  });
