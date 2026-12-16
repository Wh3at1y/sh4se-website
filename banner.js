(() => {
  const banner = document.querySelector(".banner");
  const photo = banner.querySelector(".banner-photo");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");

  function center() {
    photo.style.removeProperty("--door-offset");
  }

  banner.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !motion.matches) return;
    const rect = banner.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
    photo.style.setProperty("--door-offset", `${x.toFixed(2)}px, ${y.toFixed(2)}px`);
  });
  banner.addEventListener("pointerleave", center);
  banner.addEventListener("pointercancel", center);
  window.addEventListener("blur", center);
  motion.addEventListener("change", center);
})();
