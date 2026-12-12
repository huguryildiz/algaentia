  // Keep the original label even when copy is pressed repeatedly.
  document.querySelectorAll('.pcite').forEach((button) => {
    const label = button.querySelector('.lbl');
    const original = label.textContent;
    let reset;
    button.addEventListener('click', async () => {
      const text = button.dataset.cite;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        const field = document.createElement('textarea');
        field.value = text;
        field.readOnly = true;
        field.style.cssText = 'position:fixed;top:0;opacity:0';
        document.body.append(field);
        try {
          field.select();
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        } finally {
          field.remove();
          button.focus({ preventScroll: true });
        }
      }
      clearTimeout(reset);
      label.textContent = ok ? 'Copied ✓' : 'Copy failed';
      button.classList.toggle('done', ok);
      reset = setTimeout(() => {
        label.textContent = original;
        button.classList.remove('done');
      }, 1800);
    });
  });

  // Close the paper list after navigation, outside clicks or Escape.
  document.querySelectorAll('.rpapers').forEach((list) => {
    document.addEventListener('click', (event) => {
      if (!list.contains(event.target) || event.target.closest('a')) list.open = false;
    });
    list.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && list.open) {
        list.open = false;
        list.querySelector('summary').focus();
      }
    });
  });
