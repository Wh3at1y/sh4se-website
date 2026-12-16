(() => {
  const menu = document.getElementById('nav');
  const button = document.querySelector('.bar .toggle');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      button.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!button.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
})();
