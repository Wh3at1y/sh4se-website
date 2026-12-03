const wishHousePoster = document.querySelector("#wish-house-woods .trailer-poster");

wishHousePoster.addEventListener("click", event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();

  const player = document.createElement("iframe");
  player.className = "trailer-player";
  player.src = "https://www.youtube-nocookie.com/embed/jRpalcIgmeI?autoplay=1";
  player.title = "Silent Hill 4 – Sacrament Edition | Wish House Woods reveal";
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  wishHousePoster.replaceWith(player);
  player.focus({ preventScroll: true });
});
