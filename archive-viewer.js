(() => {
  const photos = Array.from(document.querySelectorAll(".project-photos a:has(img)"));
  if (!photos.length || typeof HTMLDialogElement === "undefined") return;

  const viewer = document.createElement("dialog");
  viewer.className = "archive-viewer";
  viewer.setAttribute("aria-label", "Просмотр фотографий");
  viewer.innerHTML = `
    <header class="viewer-actions">
      <button type="button" data-viewer="back" aria-label="Предыдущий кадр">←</button>
      <span data-viewer="position" aria-live="polite"></span>
      <button type="button" data-viewer="next" aria-label="Следующий кадр">→</button>
      <button type="button" data-viewer="warm" aria-pressed="true">Тёплый тон</button>
      <button type="button" data-viewer="evening" aria-pressed="false" hidden>Вечернее небо</button>
      <button type="button" data-viewer="close">Закрыть</button>
    </header>
    <figure>
      <img data-viewer="image" alt="">
      <figcaption data-viewer="caption"></figcaption>
    </figure>
    <a data-viewer="original" target="_blank" rel="noopener">Открыть файл ↗</a>
  `;
  document.body.append(viewer);

  const node = (key) => viewer.querySelector(`[data-viewer="${key}"]`);
  const image = node("image");
  let current = 0;
  let warm = true;
  let evening = false;
  let returnTo = null;
  let imageLoad = null;

  function refreshImage() {
    const link = photos[current];
    const thumb = link.querySelector("img");
    const description = thumb.alt;
    const url = evening ? link.dataset.evening : link.href;
    if (imageLoad) imageLoad.onload = null;
    image.src = thumb.getAttribute("src");
    image.alt = description;
    imageLoad = new Image();
    imageLoad.onload = () => { image.src = url; };
    imageLoad.onerror = () => {
      if (evening) {
        evening = false;
        refreshImage();
      }
    };
    imageLoad.src = url;
    node("caption").textContent = evening ? description+" · художественная ретушь" : description;
    node("original").href = link.href;
    node("position").textContent = `${current+1} / ${photos.length}`;
    node("warm").hidden = link.dataset.archiveDocument === "true" || evening;
    node("evening").hidden = !link.dataset.evening;
    node("evening").setAttribute("aria-pressed", String(evening));
    viewer.classList.toggle("is-warm", warm && !node("warm").hidden);
  }

  function show(index) {
    current = (index + photos.length) % photos.length;
    evening = false;
    refreshImage();
  }

  photos.forEach((link,index) => {
    link.addEventListener("click",(event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      returnTo = link;
      show(index);
      viewer.showModal();
      node("close").focus();
    });
  });
  node("back").addEventListener("click",() => show(current-1));
  node("next").addEventListener("click",() => show(current+1));
  node("warm").addEventListener("click",() => {
    warm = !warm;
    node("warm").setAttribute("aria-pressed",String(warm));
    viewer.classList.toggle("is-warm",warm);
  });
  node("evening").addEventListener("click",() => {
    evening = !evening;
    refreshImage();
  });
  node("close").addEventListener("click",() => viewer.close());
  viewer.addEventListener("close",() => returnTo?.focus());
  viewer.addEventListener("keydown",(event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current+(event.key === "ArrowRight" ? 1 : -1));
    }
  });
})();
