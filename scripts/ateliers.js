/* ateliers: the arrows on a card turn its photographs. */
(() => {
  const root = document.querySelector('[data-ws="ateliers"]');
  if (!root) return;

// Several photos on a card: the two arrows turn them, round and round
root.querySelectorAll("[data-gallery]").forEach((box) => {
  const imgs = [...box.querySelectorAll(":scope > img")];
  const count = box.querySelector(".at-gal-n");
  let i = 0;
  box.querySelectorAll("[data-gal]").forEach((b) => b.addEventListener("click", () => {
    imgs[i].classList.remove("is-on");
    i = (i + Number(b.dataset.gal) + imgs.length) % imgs.length;
    imgs[i].loading = "eager";
    imgs[i].classList.add("is-on");
    count.textContent = `${i + 1} / ${imgs.length}`;
  }));
});

})();
