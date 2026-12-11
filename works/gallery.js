(() => {
  const gallery = document.querySelector(".works-gallery");
  const records = document.querySelector(".work-records");
  const tiles = [...gallery.querySelectorAll(".gallery-tile")];

  // Keep the newest works first across the page, including when translated titles wrap.
  const rowHeight = 4;
  const sizeTile = (tile, height) => {
    tile.style.gridRowEnd = "span " + Math.ceil(height / rowHeight);
  };
  if (window.ResizeObserver) {
    gallery.classList.add("is-masonry");
    gallery.style.gridAutoRows = rowHeight + "px";
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) sizeTile(entry.target, entry.target.offsetHeight);
    });
    for (const tile of tiles) {
      sizeTile(tile, tile.offsetHeight);
      observer.observe(tile);
    }
  }

  for (const gate of records.querySelectorAll(".sensitive-work")) {
    gate.addEventListener("toggle", () => {
      if (!gate.open) return;
      const image = gate.querySelector("[data-preview-src]");
      if (!image.hasAttribute("src")) image.src = image.dataset.previewSrc;
      image.hidden = false;
    });
  }

  if (typeof HTMLDialogElement === "undefined") return;
  const dialog = document.createElement("dialog");
  dialog.className = "work-dialog";
  dialog.id = "work-detail";
  dialog.innerHTML = `
    <div class="work-dialog-bar">
      <button type="button" autofocus><span data-i18n="imageViewerClose">Close</span><span aria-hidden="true">×</span></button>
    </div>`;
  records.before(dialog);
  dialog.append(records);

  const closeButton = dialog.querySelector("button");
  const works = new Map();
  for (const tile of tiles) {
    const article = document.getElementById(tile.hash.slice(1));
    const title = article.querySelector("h2");
    title.id = article.id + "-title";
    article.hidden = true;
    tile.setAttribute("aria-haspopup", "dialog");
    tile.setAttribute("aria-controls", dialog.id);
    works.set(tile.hash, { tile, article, title });
  }

  let current;
  function sync() {
    const next = works.get(location.hash);
    if (next === current) return;
    if (current) {
      for (const gate of current.article.querySelectorAll(".sensitive-work[open]")) gate.open = false;
      current.article.hidden = true;
    }
    const previous = current;
    current = next;
    if (!next) {
      dialog.close();
      document.documentElement.classList.remove("work-detail-open");
      previous.tile.focus({ preventScroll: true });
      return;
    }
    next.article.hidden = false;
    dialog.setAttribute("aria-labelledby", next.title.id);
    document.documentElement.classList.add("work-detail-open");
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  gallery.addEventListener("click", event => {
    const tile = event.target.closest(".gallery-tile");
    if (!tile || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({ workGallery: true }, "", tile.hash);
    sync();
  });

  function dismiss() {
    if (history.state?.workGallery) {
      history.back();
    } else {
      history.replaceState(history.state, "", location.pathname + location.search);
      sync();
    }
  }
  closeButton.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss();
  });
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
  if (works.has(location.hash)) works.get(location.hash).tile.scrollIntoView({ block: "center" });
  sync();
})();
