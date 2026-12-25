/* The sentences underlined by the thread (.branch): "L'objet reste petit" ends in a heart,
   "Le lien continue, autrement" in a knot. Each line branches off the thread that runs down the page.
   The branch point is read from the real thread, so it stays joined at every width and in every language.
   The line then draws itself once, when the thread has come down to it. Without script the heart is simply there. */
(() => {
  const thread = document.querySelector(".page-thread .thread-line");
  if (!thread) return;
  document.querySelectorAll(".branch").forEach((box) => {
  const heart = box.querySelector("path");
  const svg = heart.ownerSVGElement;
  const REST = heart.getAttribute("d").replace(/^M2 47/, "");
  const WIDTH = 460; // the heart's own drawing width (its viewBox)
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The thread's point at a given height of the page
  function threadAt(y) {
    let lo = 0, hi = thread.getTotalLength();
    if (!hi) return null;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (thread.getPointAtLength(mid).y < y) lo = mid; else hi = mid;
    }
    return thread.getPointAtLength(hi);
  }

  function join() {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const k = r.width / WIDTH;
    const left = r.left + scrollX, top = r.top + scrollY;
    const drop = 34; // it leaves the thread a little above the line, and bends into it
    const p = threadAt(top + 47 * k - drop);
    if (!p || p.x >= left || left - p.x > 160) return;
    const x = (p.x - left) / k, y = (p.y - top) / k;
    const n = (v) => v.toFixed(1);
    heart.setAttribute("d", `M${n(x)} ${n(y)} C ${n(x)} ${n(y + (drop / k) * 0.7)}, ${n(x * 0.55)} 49.5, 2 47${REST}`);
    heart.style.vectorEffect = "none";
    heart.style.strokeWidth = `calc(var(--thread-w) / ${k.toFixed(3)})`;
    const len = heart.getTotalLength();
    heart.style.setProperty("--len", len.toFixed(1));
    if (!reduce) heart.classList.add("draws");
  }

  let queued = 0;
  const queue = () => { clearTimeout(queued); queued = setTimeout(join, 120); };
  new MutationObserver(queue).observe(thread, { attributes: true, attributeFilter: ["d"] });
  new ResizeObserver(queue).observe(box);
  addEventListener("load", queue);
  document.fonts?.ready.then(queue);
  document.addEventListener("fildevie:locale-changed", queue);
  queue();

  if (reduce || !("IntersectionObserver" in window)) { heart.classList.add("is-drawn"); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    heart.classList.add("is-drawn");
    io.disconnect();
  }, { rootMargin: "0px 0px -42% 0px" });
  io.observe(svg);
  });
})();
