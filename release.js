(() => {
  const time = document.querySelector('.launch-date time');
  const timer = document.querySelector('[data-countdown]');
  const digits = timer.querySelectorAll('span');
  const release = Date.parse(time.dateTime);
  if (!Number.isFinite(release)) return;

  // Keep the original Mountain time available, including without JavaScript.
  time.title = time.textContent;
  time.textContent = new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  }).format(release);

  function tick() {
    const remaining = release - Date.now();
    if (remaining <= 0) {
      // The deadline alone doesn't tell us if the game has been published.
      timer.hidden = true;
      time.parentElement.firstElementChild.textContent = 'Version 1.0';
      time.hidden = true;
      time.after('Open the launcher to check for updates.');
      const intro = document.querySelector('[data-intro]');
      if (intro) intro.textContent = 'Henry spent five days locked in Room 302. When the launcher offers Install or Update, it’s your turn.';
      const guide = document.querySelector('#setup-title');
      if (guide) guide.textContent = 'Before you play';
      const early = document.querySelector('[data-early]');
      if (early) early.hidden = true;
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const values = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
    values.forEach((value, i) => {
      const text = String(value).padStart(2, '0');
      if (digits[i].textContent !== text) digits[i].textContent = text;
    });
    timer.hidden = false;
    setTimeout(tick, (remaining - 1) % 1000 + 1);
  }
  tick();
})();
