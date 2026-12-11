(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches) return;

  // Start a one-shot entrance on arrival. Nothing is hidden while waiting for JS.
  const observer = new IntersectionObserver((entries) => {
    const rows = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      observer.unobserve(item);
      const top = Math.round(entry.boundingClientRect.top);
      // Leave anchored content, keyboard focus, and restored scroll positions steady.
      if (!motion.matches || top < 72 || item.matches(':target, :focus-within')) continue;

      // Only stagger neighbors entering on the same line, never an entire chapter.
      const column = rows.get(top) || 0;
      rows.set(top, column + 1);
      if (column) item.style.setProperty('--arrival-delay', Math.min(column, 2) * 75 + 'ms');
      item.classList.add('feature-arrived');
    }
  });

  document.querySelectorAll([
    '.feature-chapter > h2', '.chapter-intro', '.chapter-caption', '.boss-group > h3',
    '.feature-item:not(.update-feature)', '.update-copy', '#eileen-choice',
    '.update-details', '.upcoming-fights', '.upcoming-list', '.shot > .enlarge'
  ].join(', ')).forEach(item => observer.observe(item));

  motion.addEventListener('change', () => {
    observer.disconnect();
    document.querySelectorAll('.feature-arrived').forEach(item => item.classList.remove('feature-arrived'));
  }, { once: true });
})();

// Section navigation also works with motion disabled. Without JS the index stays expanded.
(() => {
  const nav = document.querySelector('.chapter-nav');
  if (!nav) return;
  const toggle = nav.querySelector('.chapter-toggle');
  const label = toggle.querySelector('span');
  const list = nav.querySelector('.chapter-links');
  const tools = nav.querySelector('.chapter-tools');
  const chapters = document.querySelector('.chapters');
  const sections = Array.from(list.querySelectorAll('a'), link => ({
    link, section: document.getElementById(link.hash.slice(1))
  }));
  const mobile = matchMedia('(max-width: 700px)');
  let current;

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    list.hidden = mobile.matches;
  }

  function keepLinkVisible() {
    if (list.hidden || list.scrollHeight <= list.clientHeight) return;
    const item = current.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top;
    if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom;
  }

  function updateLocation() {
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const threshold = Math.max(72, Math.min(120, innerHeight * .2));
    let active = mobile.matches ? null : sections[0].link;
    for (const { link, section } of sections) {
      if (!atEnd && section.getBoundingClientRect().top > threshold) break;
      active = link;
    }
    // The thin line under the index tracks the whole article, including expanded posts.
    const bounds = chapters.getBoundingClientRect();
    const range = Math.max(1, bounds.height - innerHeight + threshold);
    const progress = Math.min(1, Math.max(0, (threshold - bounds.top) / range));
    tools.style.setProperty('--reading-progress', progress.toFixed(4));
    if (current === active) return;
    current?.removeAttribute('aria-current');
    current = active;
    if (!current) {
      label.textContent = 'On this page';
      toggle.removeAttribute('aria-label');
      return;
    }
    current.setAttribute('aria-current', 'location');
    label.textContent = current.textContent.trim();
    toggle.setAttribute('aria-label', 'On this page, ' + label.textContent);
    if (!mobile.matches && !list.contains(document.activeElement)) keepLinkVisible();
  }

  toggle.addEventListener('click', () => {
    if (!list.hidden) return closeMenu();
    toggle.setAttribute('aria-expanded', 'true');
    list.hidden = false;
    // The first time the index comes into view it may be near the foot of the screen.
    if (list.getBoundingClientRect().bottom > innerHeight) nav.scrollIntoView({ block: 'start' });
    if (current) keepLinkVisible();
    else list.scrollTop = 0;
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobile.matches || list.hidden) return;
    closeMenu();
    toggle.focus({ preventScroll: true });
  });
  function dismissOutside(event) {
    if (mobile.matches && !list.hidden && !nav.contains(event.target)) closeMenu();
  }
  document.addEventListener('pointerdown', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
  mobile.addEventListener('change', closeMenu);
  document.documentElement.classList.add('has-chapter-menu');
  closeMenu();
  updateLocation();

  let pending = false;
  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      updateLocation();
    });
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleUpdate).observe(chapters);
  }
})();
