// Directly opened copies use files on disk. The web host serves the clean paths.
if (location.protocol === "file:") {
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const route = link.getAttribute("href").match(/^\/(features|about|download)?([?#].*)?$/);
    if (route) link.href = (route[1] || "index") + ".html" + (route[2] || "");
  }
}

const viewer = document.querySelector(".photo-viewer");
const photo = viewer.querySelector("img");
const counter = viewer.querySelector("output");
const screenshots = [...document.querySelectorAll("a.enlarge")];
let gallery = [];
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + gallery.length) % gallery.length;
  const link = gallery[currentPhoto];
  photo.src = link.href;
  photo.alt = link.querySelector("img").alt;
  if (counter) counter.value = (currentPhoto + 1) + " / " + gallery.length;
}

for (const link of screenshots) {
  link.setAttribute("aria-haspopup", "dialog");
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // A boss image is eligible only after both disclosure controls are open.
    gallery = counter ? screenshots.filter(item => !item.closest("details:not([open])")) : [link];
    showPhoto(gallery.indexOf(link));
    viewer.showModal();
  });
}

if (counter) {
  for (const button of viewer.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => showPhoto(currentPhoto + Number(button.dataset.step)));
  }
  viewer.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === "ArrowRight" ? 1 : -1));
  });
  viewer.addEventListener("close", () => photo.removeAttribute("src"));
}

viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});

for (const spoiler of document.querySelectorAll(".boss-spoiler")) {
  spoiler.addEventListener("toggle", () => {
    if (!spoiler.open) spoiler.querySelector(".boss-spoiler-confirm").open = false;
  });
}
