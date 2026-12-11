(() => {
  if (!('IntersectionObserver' in window) || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('feature-arrived');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('.feature-chapter > h2, .update-feature h3')
    .forEach((heading) => observer.observe(heading));
})();
