// Without the controls, all figures remain available in reading order.
for (const section of document.querySelectorAll(".work-process")) {
  const figures = [...section.querySelectorAll(".process-plates > figure")];
  const steps = section.querySelector(".process-steps");
  const compare = section.querySelector(".process-compare");
  const checkbox = compare.querySelector("input");
  const heading = section.querySelector("h3");
  const select = document.createElement("select");
  select.setAttribute("aria-labelledby", heading.id);
  steps.after(select);
  let current = 0;

  const buttons = figures.map((figure, index) => {
    const caption = figure.querySelector("figcaption > span");
    const button = document.createElement("button");
    button.type = "button";
    const folio = document.createElement("small");
    folio.textContent = String(index + 1).padStart(2, "0");
    const label = caption.cloneNode(true);
    label.removeAttribute("id");
    button.append(folio, label);
    steps.append(button);
    const option = new Option(caption.textContent, String(index));
    option.dataset.i18n = caption.dataset.i18n;
    select.add(option);
    button.addEventListener("click", () => activate(index));
    return button;
  });

  function render() {
    const revision = figures[current].hasAttribute("data-revision")
      ? current : figures[current + 1]?.hasAttribute("data-revision") ? current + 1 : -1;
    const paired = revision >= 0 && checkbox.checked;
    compare.hidden = revision < 0;
    for (const review of section.querySelectorAll(".process-review")) {
      review.hidden = !figures[revision >= 0 ? revision : current].contains(document.getElementById(review.dataset.reviewFor));
    }
    section.classList.toggle("is-comparing", paired);
    figures.forEach((figure, index) => {
      figure.hidden = paired ? index !== revision && index !== revision - 1 : index !== current;
      buttons[index].setAttribute("aria-pressed", String(index === current));
    });
    select.value = String(current);
  }
  function activate(index) {
    current = index;
    checkbox.checked = false;
    render();
  }
  select.addEventListener("change", () => activate(select.selectedIndex));
  checkbox.addEventListener("change", render);
  section.querySelector(".process-controls").hidden = false;
  render();

  const type = section.closest(".detail")?.querySelector(".detail-info .type");
  if (!type) continue;
  const shortcut = document.createElement("button");
  shortcut.type = "button";
  shortcut.className = "process-jump";
  const text = document.createElement("span");
  text.dataset.i18n = heading.dataset.i18n;
  text.textContent = heading.textContent;
  shortcut.append(text, " ↓");
  type.after(shortcut);
  heading.tabIndex = -1;
  shortcut.addEventListener("click", () => {
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  });
}
