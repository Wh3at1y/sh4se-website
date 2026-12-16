(() => {
  if (!['http:', 'https:'].includes(location.protocol)) return;

  // Native fragments remain a fallback without JS. Copy, middle-click and new
  // tabs carry the destination too, even when the jump crosses pages.
  for (const link of document.querySelectorAll('a[href*="#"]')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.hash || link.hasAttribute('download')) continue;
    url.searchParams.set('section', url.hash.slice(1));
    url.hash = '';
    link.href = url.href;
  }

  function moveTo(target) {
    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const id = url.searchParams.get('section');
    const target = id && document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    // Keep a separate scroll position in the browser's Back/Forward history.
    history.pushState(null, '', location.pathname + location.search);
    moveTo(target);
  });

  function followIncomingLink() {
    const url = new URL(location.href);
    const id = url.hash.slice(1) || url.searchParams.get('section');
    const target = id && document.getElementById(id);
    if (!target) return;
    if (url.hash) url.hash = '';
    else url.searchParams.delete('section');
    history.replaceState(history.state, '', url.href);
    moveTo(target);
  }

  // Wait until the layout is stable on a fresh visit. History restores its
  // own scroll position when a page comes back from the browser cache.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) followIncomingLink();
  });
  window.addEventListener('hashchange', followIncomingLink);
})();
