(() => {
  const $ = selector => document.querySelector(selector);
  const watch = $('.trailer-button');
  const modal = $('dialog');
  const direct = $('.dialog-bar a');
  const movie = $('.movie');
  function play(e){
    if(e.button!==0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || location.protocol==='file:')return;
    const id = new URL(watch.href).pathname.slice(1);
    if(!/^[\w-]{11}$/.test(id))return;
    e.preventDefault();
    const player=document.createElement('iframe');
    player.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';
    player.className='trailer-player';
    player.title=watch.textContent;
    player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen=true;
    player.referrerPolicy='strict-origin-when-cross-origin';
    direct.href=watch.href;
    movie.replaceChildren(player);
    modal.showModal();
  }
  watch.addEventListener('click',play);
  $('.dialog-bar button').onclick=()=>modal.close();
  modal.onclose=()=>movie.replaceChildren();
  modal.addEventListener('click', e=>{if(e.target===modal)modal.close()});
})();

for (const poster of document.querySelectorAll(".trailer-poster[data-video-id]")) {
  poster.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const player = document.createElement("iframe");
    player.className = "trailer-player";
    player.src = `https://www.youtube-nocookie.com/embed/${poster.dataset.videoId}?autoplay=1`;
    player.title = poster.getAttribute("aria-label");
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    poster.replaceWith(player);
    player.focus({ preventScroll: true });
  });
}
