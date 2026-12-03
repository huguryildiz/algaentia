  // Analytics consent: Consent Mode v2 defaults are denied; Tag Manager loads only after the visitor accepts
  (() => {
    const KEY = 'algaentia-consent';
    window.dataLayer = window.dataLayer || [];
    // Standard gtag helper that queues commands for Tag Manager
    function gtag() { window.dataLayer.push(arguments); }
    // Nothing is stored until the visitor decides
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

    // Load the Tag Manager container once
    let loaded = false;
    const load = () => {
      if (loaded || !window.GTM_ID) return;
      loaded = true;
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(window.GTM_ID);
      document.head.appendChild(s);
    };

    // Stored choice: 'granted', 'denied' or null; storage can be blocked, so guard every access
    const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* choice lasts for this page only */ } };

    // Remove Google Analytics cookies (_ga, _ga_*) on this host and its parent domain
    const clearGa = () => {
      const host = location.hostname;
      const domains = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
      document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^_ga/.test(n)).forEach((n) => {
        domains.forEach((d) => { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
      });
    };

    // Apply a choice: accept loads analytics, decline keeps it off and clears its cookies
    const apply = (v) => {
      if (v === 'granted') { gtag('consent', 'update', { analytics_storage: 'granted' }); load(); }
      else { gtag('consent', 'update', { analytics_storage: 'denied' }); clearGa(); }
    };

    // A returning visitor who accepted gets analytics straight away
    const stored = read();
    if (stored === 'granted') apply('granted');

    // A choice made in another tab of this site applies here too
    window.addEventListener('storage', (e) => {
      if (e.key !== KEY) return;
      if (e.newValue === 'granted') { apply('granted'); return; }
      apply('denied');
      // Stop a container that already runs in this tab
      if (loaded) location.reload();
    });

    // Wire the banner once the page is parsed
    document.addEventListener('DOMContentLoaded', () => {
      const bar = document.getElementById('consent');
      if (!bar) return;
      let opener = null;
      // Open from Cookie settings: move focus to the banner itself, not to either choice
      const show = (e) => { opener = e && e.currentTarget; bar.hidden = false; bar.focus({ preventScroll: true }); };
      // Close: return focus to the control that opened it; after a first-visit choice, move it to the header logo instead of the footer
      const hide = () => {
        const inside = bar.contains(document.activeElement);
        bar.hidden = true;
        const back = opener || (inside ? document.querySelector('#top .brand') : null);
        if (back) back.focus({ preventScroll: true });
        opener = null;
      };
      // First visit: ask
      if (stored !== 'granted' && stored !== 'denied') bar.hidden = false;
      bar.querySelector('[data-consent="accept"]').addEventListener('click', () => { save('granted'); apply('granted'); hide(); });
      bar.querySelector('[data-consent="decline"]').addEventListener('click', () => {
        save('denied'); apply('denied'); hide();
        // Withdrawing after the container already loaded: reload so it stops running
        if (loaded) location.reload();
      });
      // "Cookie settings" in the footer reopens the banner
      document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', show));
    });
  })();
