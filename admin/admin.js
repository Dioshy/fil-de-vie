/* Nathalie's workshop: pieces, orders, messages and settings.
   Served under a strict CSP: no inline scripts, no style attributes. */
(() => {
  const { api, price } = window.FDV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls = "", text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const btn = (label, cls, onClick, title) => {
    const b = el("button", `a-btn a-sm ${cls || ""}`.trim(), label);
    b.type = "button";
    if (title) { b.title = title; b.setAttribute("aria-label", title); }
    b.addEventListener("click", onClick);
    return b;
  };
  const date = (iso) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const euros = (cents) => ((Number(cents) || 0) / 100).toFixed(2).replace(".", ",");
  const toCents = (v) => {
    const s = String(v || "").replace(/\s|€/g, "").replace(",", ".");
    if (!s) return 0;
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
  };

  const STATUS = { nouvelle: "Nouvelle", confirmee: "Confirmée", payee: "Payée", expediee: "Envoyée ou remise", annulee: "Annulée" };
  const CHIPS = ["Matière", "Dimensions", "Couleur", "Poids", "Entretien", "Délai"];

  let state = { products: [], orders: [], messages: [], settings: {}, passwordLocked: false };

  /* ---------- feedback ---------- */
  function toast(text, isError = false) {
    const t = el("p", `toast${isError ? " is-error" : ""}`, text);
    $("#toasts").append(t);
    setTimeout(() => t.remove(), isError ? 6000 : 3200);
  }
  async function run(fn, button) {
    if (button) { button.disabled = true; button.setAttribute("aria-busy", "true"); }
    try { return await fn(); }
    catch (err) {
      if (err.status === 401) { showLogin(); toast("La session a expiré : reconnectez-vous.", true); }
      else toast(err.message || "Quelque chose n'a pas marché.", true);
      return undefined;
    } finally {
      if (button) { button.disabled = false; button.removeAttribute("aria-busy"); }
    }
  }

  function picture(p, src) {
    const box = el("span", "piece-img");
    if (src) { const img = el("img"); img.src = src; img.alt = ""; img.loading = "lazy"; box.append(img); }
    else box.append(el("span", "piece-ph", ((p && p.name) || "?").trim().charAt(0) || "?"));
    return box;
  }

  /* ---------- signing in ---------- */
  function showLogin() {
    $("#app").hidden = true;
    $("#login").hidden = false;
    $("#pw").focus();
  }
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $(".login-err");
    err.textContent = "";
    const b = e.submitter || $("#login-form button");
    b.disabled = true;
    try {
      await api("/api/admin/login", { method: "POST", body: { password: $("#pw").value } });
      $("#pw").value = "";
      await start();
    } catch (x) {
      err.textContent = x.status === 429 ? x.message : (x.message || "Ce n'est pas le bon mot de passe.");
    } finally { b.disabled = false; }
  });
  $("#logout").addEventListener("click", async () => {
    if (!leaveOk()) return;
    dirty = false;
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    showLogin();
  });

  async function load() {
    state = await api("/api/admin/all");
  }
  async function start() {
    await load();
    $("#login").hidden = true;
    $("#app").hidden = false;
    route();
  }

  /* ---------- routing ---------- */
  let current = "";
  function route() {
    const h = location.hash.slice(1) || "pieces";
    const [name, arg] = h.split("/");
    const view = name === "piece" ? "piece" : (["pieces", "commandes", "messages", "reglages"].includes(name) ? name : "pieces");
    $$(".view").forEach((v) => { v.hidden = v.dataset.view !== view; });
    $$(".tabs a").forEach((a) => {
      const on = a.dataset.tab === view || (view === "piece" && a.dataset.tab === "pieces");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    current = view;
    if (view === "pieces") renderPieces();
    if (view === "piece") openEditor(arg);
    if (view === "commandes") renderOrders();
    if (view === "messages") renderMessages();
    if (view === "reglages") renderSettings();
    renderBadges();
    scrollTo(0, 0);
  }
  let lastHash = location.hash;
  addEventListener("hashchange", () => {
    if (current === "piece" && dirty && !confirm("Les changements de cette pièce ne sont pas enregistrés. Les abandonner ?")) {
      history.replaceState(null, "", lastHash);
      return;
    }
    dirty = false;
    lastHash = location.hash;
    route();
  });

  function renderBadges() {
    const n = state.orders.filter((o) => o.status === "nouvelle").length;
    const m = state.messages.filter((x) => !x.read).length;
    const set = (k, v) => { const b = $(`[data-badge="${k}"]`); b.hidden = !v; b.textContent = v; };
    set("orders", n); set("messages", m);
  }

  /* ---------- pieces: the list ---------- */
  const isOut = (p) => p.stock <= 0;
  $("#p-search").addEventListener("input", renderPieces);
  $("#p-filter").addEventListener("change", renderPieces);

  function renderPieces() {
    const q = $("#p-search").value.trim().toLowerCase();
    const f = $("#p-filter").value;
    const list = state.products.filter((p) =>
      (!q || `${p.name} ${p.category}`.toLowerCase().includes(q)) &&
      (!f || (f === "published" && p.status === "published") || (f === "draft" && p.status !== "published") ||
        (f === "out" && isOut(p)) || (f === "featured" && p.featured)));
    const canMove = !q && !f;
    $("#plist").replaceChildren(...list.map((p) => pieceRow(p, canMove)));
    $("#p-empty").hidden = list.length > 0;
    $("#p-empty").textContent = state.products.length ? "Aucune pièce ne correspond." : "Pas encore de pièce. Commencez par « + Nouvelle pièce ».";
  }

  function pieceRow(p, canMove) {
    const li = el("li", "prow");
    li.append(picture(p, p.images[0]));
    const text = el("div");
    const a = el("a", "p-name", p.name);
    a.href = `#piece/${p.id}`;
    const meta = el("p", "p-meta");
    meta.append(el("span", "", price(p.price)));
    if (p.category) meta.append(el("span", "", p.category));
    meta.append(el("span", "", p.unique ? "Pièce unique" : `${p.stock} en stock`));
    if (p.status !== "published") meta.append(el("span", "tag tag-draft", "Brouillon"));
    if (isOut(p)) meta.append(el("span", "tag tag-out", p.unique ? "Partie" : "Épuisée"));
    if (p.featured) meta.append(el("span", "tag tag-star", "Mise en avant"));
    text.append(a, meta);

    const act = el("div", "p-act");
    const sw = el("label", "switch");
    const box = el("input");
    box.type = "checkbox";
    box.checked = p.status === "published";
    box.addEventListener("change", () => run(async () => {
      const saved = await api(`/api/admin/products/${p.id}`, { method: "PUT", body: { ...p, status: box.checked ? "published" : "draft" } });
      Object.assign(p, saved);
      toast(box.checked ? `« ${p.name} » est en ligne.` : `« ${p.name} » est retirée de la boutique.`);
      renderPieces();
    }).then((r) => { if (r === undefined) box.checked = !box.checked; }));
    sw.append(box, document.createTextNode("En ligne"));
    act.append(sw);

    if (canMove) {
      const i = state.products.indexOf(p);
      const up = btn("↑", "a-icon", () => move(i, -1), "Monter dans la boutique");
      const down = btn("↓", "a-icon", () => move(i, 1), "Descendre dans la boutique");
      up.disabled = i === 0;
      down.disabled = i === state.products.length - 1;
      act.append(up, down);
    }
    act.append(btn("Dupliquer", "", (e) => duplicate(p, e.currentTarget)));
    const edit = el("a", "a-btn a-sm a-btn-ink", "Modifier");
    edit.href = `#piece/${p.id}`;
    act.append(edit);
    li.append(text, act);
    return li;
  }

  async function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= state.products.length) return;
    const list = state.products;
    [list[i], list[j]] = [list[j], list[i]];
    renderPieces();
    const ok = await run(() => api("/api/admin/products/order", { method: "PUT", body: { ids: list.map((p) => p.id) } }));
    if (!ok) { [list[i], list[j]] = [list[j], list[i]]; renderPieces(); }
  }

  async function duplicate(p, b) {
    const copy = await run(() => api("/api/admin/products", {
      method: "POST",
      body: { ...p, name: `${p.name} (copie)`, status: "draft", featured: false, images: [...p.images] },
    }), b);
    if (!copy) return;
    state.products.unshift(copy);
    toast("Copie créée en brouillon. Modifiez-la puis mettez-la en ligne.");
    location.hash = `#piece/${copy.id}`;
  }

  /* ---------- pieces: the editor ---------- */
  const form = $("#editor");
  const F = form.elements;
  let editing = null;   // the product being edited, or null for a new one
  let photos = [];      // [{url}] or [{loading:true, key}]
  let dirty = false;

  function setDirty(on) {
    dirty = on;
    const d = $("#dirty");
    d.textContent = on ? "Changements non enregistrés" : (editing ? "Tout est enregistré" : "");
    d.classList.toggle("is-dirty", on);
  }
  const leaveOk = () => !(current === "piece" && dirty) || confirm("Les changements de cette pièce ne sont pas enregistrés. Les abandonner ?");
  addEventListener("beforeunload", (e) => { if (current === "piece" && dirty) { e.preventDefault(); e.returnValue = ""; } });

  function openEditor(id) {
    const p = id && id !== "new" ? state.products.find((x) => x.id === id) : null;
    if (id && id !== "new" && !p) { toast("Cette pièce n'existe plus.", true); location.hash = "#pieces"; return; }
    editing = p;
    form.reset();
    $("#ed-title").textContent = p ? p.name : "Nouvelle pièce";
    $("#ed-delete").hidden = !p;
    const v = p || { name: "", category: "", price: 0, description: "", details: [], images: [], unique: true, stock: 1, status: "draft", featured: false };
    F.name.value = v.name;
    F.category.value = v.category;
    F.price.value = p ? euros(v.price) : "";
    F.description.value = v.description;
    $$('input[name="unique"]', form).forEach((r) => { r.checked = r.value === (v.unique ? "1" : "0"); });
    F.stock.value = v.stock || 1;
    F.sold.checked = Boolean(p) && v.stock <= 0;
    F.published.checked = v.status === "published";
    F.featured.checked = v.featured;
    photos = v.images.map((url) => ({ url }));
    $("#details").replaceChildren(...v.details.map((d) => detailRow(d.label, d.value)));
    $("#cats").replaceChildren(...[...new Set(["Bijoux", "Verre et cuivre", ...state.products.map((x) => x.category)].filter(Boolean))]
      .map((c) => { const o = el("option"); o.value = c; return o; }));
    F.name.removeAttribute("aria-invalid");
    F.price.removeAttribute("aria-invalid");
    syncStock();
    renderPhotos();
    renderChips();
    renderPreview();
    setDirty(false);
    if (!p) F.name.focus();
  }

  function syncStock() {
    const unique = $('input[name="unique"]:checked', form)?.value !== "0";
    const field = $(".f-stock");
    field.hidden = unique;
    F.stock.disabled = F.sold.checked;
    F.sold.closest("label").lastChild.textContent = unique
      ? " Déjà vendue (elle reste visible, marquée «\u00a0partie\u00a0»)"
      : " Épuisée pour l'instant (elle reste visible)";
  }

  function readEditor() {
    const unique = $('input[name="unique"]:checked', form)?.value !== "0";
    const stockN = Math.max(0, Math.min(9999, parseInt(F.stock.value, 10) || 0));
    return {
      name: F.name.value.trim(),
      category: F.category.value.trim(),
      price: toCents(F.price.value),
      description: F.description.value.trim(),
      details: $$(".drow", $("#details")).map((r) => ({ label: $(".d-label", r).value.trim(), value: $(".d-value", r).value.trim() }))
        .filter((d) => d.label && d.value),
      images: photos.filter((x) => x.url).map((x) => x.url),
      unique,
      stock: F.sold.checked ? 0 : (unique ? 1 : stockN),
      status: F.published.checked ? "published" : "draft",
      featured: F.featured.checked,
    };
  }

  form.addEventListener("input", (e) => {
    if (e.target.name === "unique" || e.target.name === "sold") syncStock();
    if (e.target.name === "name" || e.target.name === "price") e.target.removeAttribute("aria-invalid");
    setDirty(true);
    renderPreview();
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "unique" || e.target.name === "sold") { syncStock(); setDirty(true); renderPreview(); }
  });

  form.addEventListener("submit", (e) => { e.preventDefault(); save(); });
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && current === "piece") { e.preventDefault(); save(); }
  });

  async function save() {
    const body = readEditor();
    if (!body.name) { F.name.setAttribute("aria-invalid", "true"); F.name.focus(); toast("Donnez un nom à la pièce.", true); return; }
    if (Number.isNaN(body.price)) { F.price.setAttribute("aria-invalid", "true"); F.price.focus(); toast("Le prix n'est pas lisible : écrivez par exemple 38 ou 38,50.", true); return; }
    if (photos.some((x) => x.loading)) { toast("Attendez la fin de l'envoi des photos.", true); return; }
    const saved = await run(() => editing
      ? api(`/api/admin/products/${editing.id}`, { method: "PUT", body })
      : api("/api/admin/products", { method: "POST", body }), $("#ed-save"));
    if (!saved) return;
    if (editing) Object.assign(editing, saved); else state.products.unshift(saved);
    const wasNew = !editing;
    editing = state.products.find((x) => x.id === saved.id);
    $("#ed-title").textContent = saved.name;
    $("#ed-delete").hidden = false;
    setDirty(false);
    toast(saved.status === "published" ? "Enregistrée. Elle est en ligne." : "Enregistrée en brouillon.");
    if (wasNew) { history.replaceState(null, "", `#piece/${saved.id}`); lastHash = location.hash; }
  }

  $("#ed-delete").addEventListener("click", async (e) => {
    if (!editing || !confirm(`Supprimer « ${editing.name} » ? Ses photos seront effacées aussi.`)) return;
    const ok = await run(() => api(`/api/admin/products/${editing.id}`, { method: "DELETE" }), e.currentTarget);
    if (!ok) return;
    state.products = state.products.filter((x) => x.id !== editing.id);
    setDirty(false);
    toast("Pièce supprimée.");
    location.hash = "#pieces";
  });

  /* details */
  function detailRow(label = "", value = "") {
    const li = el("li", "drow");
    const l = el("input", "d-label"); l.value = label; l.placeholder = "Matière"; l.maxLength = 60; l.setAttribute("aria-label", "Intitulé");
    const v = el("input", "d-value"); v.value = value; v.placeholder = "Verre ambre, fil de cuivre"; v.maxLength = 300; v.setAttribute("aria-label", "Valeur");
    const act = el("div", "d-act");
    const shift = (dir) => {
      const sib = dir < 0 ? li.previousElementSibling : li.nextElementSibling;
      if (!sib) return;
      if (dir < 0) sib.before(li); else sib.after(li);
      setDirty(true); renderPreview();
    };
    act.append(
      btn("↑", "a-icon", () => shift(-1), "Monter la ligne"),
      btn("↓", "a-icon", () => shift(1), "Descendre la ligne"),
      btn("×", "a-icon a-danger", () => { li.remove(); setDirty(true); renderChips(); renderPreview(); }, "Retirer la ligne"),
    );
    li.append(l, v, act);
    l.addEventListener("input", renderChips);
    return li;
  }
  function renderChips() {
    const used = new Set($$(".d-label", $("#details")).map((i) => i.value.trim().toLowerCase()));
    $("#chips").replaceChildren(...CHIPS.filter((c) => !used.has(c.toLowerCase())).map((c) => {
      const b = el("button", "", `+ ${c}`);
      b.type = "button";
      b.addEventListener("click", () => addDetail(c));
      return b;
    }));
  }
  function addDetail(label = "") {
    const row = detailRow(label, "");
    $("#details").append(row);
    (label ? $(".d-value", row) : $(".d-label", row)).focus();
    setDirty(true);
    renderChips();
  }
  $("#add-detail").addEventListener("click", () => addDetail());

  /* photos */
  function renderPhotos() {
    $("#photos").replaceChildren(...photos.map((ph, i) => {
      const li = el("li", `photo${i === 0 ? " is-cover" : ""}${ph.loading ? " is-loading" : ""}`);
      li.append(picture(null, ph.url || ph.preview));
      if (i === 0) li.append(el("span", "ph-cover", "Couverture"));
      if (!ph.loading) {
        const act = el("div", "ph-act");
        const mv = (dir) => () => {
          const j = i + dir;
          [photos[i], photos[j]] = [photos[j], photos[i]];
          setDirty(true); renderPhotos(); renderPreview();
        };
        const l = btn("←", "a-icon", mv(-1), "Avancer la photo");
        const r = btn("→", "a-icon", mv(1), "Reculer la photo");
        l.disabled = i === 0; r.disabled = i === photos.length - 1;
        act.append(l, r, btn("×", "a-icon a-danger", () => { photos.splice(i, 1); setDirty(true); renderPhotos(); renderPreview(); }, "Retirer la photo"));
        li.append(act);
      }
      return li;
    }));
  }

  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 1600;
        const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k);
        c.height = Math.round(img.naturalHeight * k);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error("Photo illisible."))), "image/jpeg", 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`« ${file.name} » n'est pas une photo lisible.`)); };
      img.src = url;
    });
  }

  async function addFiles(files) {
    const list = [...files].filter((f) => /^image\//.test(f.type));
    if (!list.length) { toast("Choisissez des photos (JPEG, PNG ou WebP).", true); return; }
    const room = 12 - photos.length;
    if (room <= 0) { toast("12 photos au plus par pièce.", true); return; }
    if (list.length > room) toast(`Seules les ${room} premières photos sont ajoutées (12 au plus).`, true);
    await Promise.all(list.slice(0, room).map(async (file) => {
      const ph = { loading: true, preview: URL.createObjectURL(file) };
      photos.push(ph);
      renderPhotos();
      try {
        const blob = await shrink(file);
        const res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw Object.assign(new Error(data.error || "L'envoi n'a pas marché."), { status: res.status });
        ph.url = data.url;
        ph.loading = false;
        setDirty(true);
      } catch (err) {
        photos.splice(photos.indexOf(ph), 1);
        toast(err.message, true);
        if (err.status === 401) showLogin();
      } finally {
        URL.revokeObjectURL(ph.preview);
        delete ph.preview;
        renderPhotos();
        renderPreview();
      }
    }));
  }
  $("#files").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("is-over")));
  drop.addEventListener("drop", (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });
  // A photo dropped beside the box should not open in the tab and lose the work
  addEventListener("dragover", (e) => { if (current === "piece") e.preventDefault(); });
  addEventListener("drop", (e) => { if (current === "piece") e.preventDefault(); });

  /* preview */
  function renderPreview() {
    const v = readEditor();
    const card = el("div", "pv-card");
    const pic = picture(v, v.images[0]);
    if (v.stock <= 0) pic.append(el("span", "c-tag", "Partie"));
    else if (v.unique) pic.append(el("span", "c-tag", "Pièce unique"));
    card.append(pic, el("p", "pv-name", v.name || "Nom de la pièce"));
    card.append(el("p", "pv-meta", [v.category, Number.isNaN(v.price) ? "prix ?" : price(v.price)].filter(Boolean).join(" · ")));
    const out = [card];
    if (v.description) {
      const d = el("div", "pv-desc");
      v.description.split(/\n\s*\n/).forEach((para) => d.append(el("p", "", para.trim())));
      out.push(d);
    }
    if (v.details.length) {
      const dl = el("dl");
      v.details.forEach((x) => dl.append(el("dt", "", x.label), el("dd", "", x.value)));
      out.push(dl);
    }
    const s = [];
    s.push(v.status === "published" ? "En ligne" : "Brouillon : invisible dans la boutique");
    if (v.featured) s.push("sur la page d'accueil");
    if (!v.unique && v.stock > 0) s.push(`${v.stock} en stock`);
    out.push(el("p", "pv-state", s.join(" · ")));
    $("#preview").replaceChildren(...out);
  }

  /* ---------- orders ---------- */
  $("#o-filter").addEventListener("change", renderOrders);
  function renderOrders() {
    const f = $("#o-filter").value;
    const list = state.orders
      .filter((o) => (f === "open" ? ["nouvelle", "confirmee", "payee"].includes(o.status) : !f || o.status === f))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    $("#olist").replaceChildren(...list.map(orderRow));
    $("#o-empty").hidden = list.length > 0;
    $("#o-empty").textContent = f === "open" ? "Rien à traiter pour l'instant." : "Aucune commande ici.";
  }

  function orderRow(o) {
    const li = el("li", `orow${o.status === "nouvelle" ? " is-new" : ""}${["expediee", "annulee"].includes(o.status) ? " is-done" : ""}`);
    const head = el("div", "o-head");
    head.append(el("span", "o-num", o.number), el("span", "o-date", date(o.createdAt)), el("span", "o-total", price(o.total)));
    const c = o.customer || {};

    const cols = el("div", "o-cols");
    const who = el("div", "o-block");
    who.append(el("h3", "", "Qui"), el("p", "", c.name));
    const mail = el("a", "text-link", c.email);
    mail.href = `mailto:${c.email}?subject=${encodeURIComponent(`Votre commande ${o.number} · Fil de vie`)}&body=${encodeURIComponent(`Bonjour ${c.name},\n\nMerci pour votre commande ${o.number}.\n\n`)}`;
    const pm = el("p"); pm.append(mail); who.append(pm);
    if (c.phone) { const t = el("a", "text-link", c.phone); t.href = `tel:${c.phone.replace(/[^\d+]/g, "")}`; const pp = el("p"); pp.append(t); who.append(pp); }

    const how = el("div", "o-block");
    how.append(el("h3", "", o.delivery === "shipping" ? "Envoi par la poste" : "Retrait à l'atelier"));
    if (o.delivery === "shipping") {
      how.append(el("p", "", c.address), el("p", "", `${c.postal || ""} ${c.city || ""}`.trim()), el("p", "", c.country));
    }
    if (o.note) how.append(el("p", "o-note", o.note));

    const what = el("div", "o-block");
    what.append(el("h3", "", "Pièces"));
    const ul = el("ul");
    o.items.forEach((it) => ul.append(el("li", "", `${it.qty} × ${it.name} · ${price(it.price * it.qty)}`)));
    what.append(ul);
    if (o.shipping) what.append(el("p", "o-sub", `Envoi ${price(o.shipping)}`));
    cols.append(who, how, what);

    const note = el("label", "f o-admin", "Note pour vous (la personne ne la voit pas)");
    const ta = el("textarea"); ta.rows = 2; ta.maxLength = 2000; ta.value = o.adminNote || "";
    ta.addEventListener("change", () => run(async () => {
      const r = await api(`/api/admin/orders/${o.id}`, { method: "PUT", body: { adminNote: ta.value } });
      Object.assign(o, r.order);
      toast("Note enregistrée.");
    }));
    note.append(ta);

    const foot = el("div", "o-foot");
    const lab = el("label", "", "Statut ");
    const sel = el("select");
    Object.entries(STATUS).forEach(([k, label]) => { const op = el("option", "", label); op.value = k; op.selected = o.status === k; sel.append(op); });
    sel.addEventListener("change", () => {
      if (sel.value === "annulee" && !confirm(`Annuler la commande ${o.number} ? Les pièces reviennent en stock.`)) { sel.value = o.status; return; }
      run(async () => {
        const r = await api(`/api/admin/orders/${o.id}`, { method: "PUT", body: { status: sel.value } });
        Object.assign(o, r.order);
        state.products = r.products;
        toast(`${o.number} : ${STATUS[o.status]}.`);
        renderOrders(); renderBadges();
      }).then((r) => { if (r === undefined) sel.value = o.status; });
    });
    lab.append(sel);
    const del = btn("Supprimer", "a-danger o-del", async (e) => {
      if (!confirm(`Supprimer définitivement la commande ${o.number} ? (Le stock n'est pas modifié.)`)) return;
      const ok = await run(() => api(`/api/admin/orders/${o.id}`, { method: "DELETE" }), e.currentTarget);
      if (!ok) return;
      state.orders = state.orders.filter((x) => x.id !== o.id);
      renderOrders(); renderBadges();
    });
    const reply = el("a", "a-btn a-sm", "Écrire");
    reply.href = mail.href;
    foot.append(lab, reply, del);
    li.append(head, cols, note, foot);
    return li;
  }

  /* ---------- messages ---------- */
  function renderMessages() {
    const list = [...state.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    $("#mlist").replaceChildren(...list.map((m) => {
      const li = el("li");
      const d = el("details", `mrow${m.read ? "" : " is-unread"}`);
      const s = el("summary");
      s.append(el("span", "m-who", m.name || "Sans nom"), el("span", "m-date", date(m.createdAt)), el("span", "m-peek", m.text));
      const body = el("div", "m-body");
      body.append(el("p", "m-text", m.text));
      const contact = el("p", "m-contact");
      contact.append(document.createTextNode("Pour répondre : "), el("b", "", m.contact));
      const act = el("div", "m-act");
      const isMail = /@/.test(m.contact);
      const digits = m.contact.replace(/[^\d+]/g, "");
      if (isMail) {
        const a = el("a", "a-btn a-sm a-btn-ink", "Répondre par e-mail");
        a.href = `mailto:${m.contact}?subject=${encodeURIComponent("Votre message · Fil de vie")}&body=${encodeURIComponent(`Bonjour ${m.name},\n\n`)}`;
        act.append(a);
      } else if (digits.length >= 6) {
        const a = el("a", "a-btn a-sm a-btn-ink", "Appeler");
        a.href = `tel:${digits}`;
        act.append(a);
      }
      act.append(
        btn("Marquer non lu", "", () => setRead(m, false)),
        btn("Supprimer", "a-danger", async (e) => {
          if (!confirm(`Supprimer le message de ${m.name} ?`)) return;
          const ok = await run(() => api(`/api/admin/messages/${m.id}`, { method: "DELETE" }), e.currentTarget);
          if (!ok) return;
          state.messages = state.messages.filter((x) => x.id !== m.id);
          renderMessages(); renderBadges();
        }),
      );
      body.append(contact, act);
      d.append(s, body);
      d.addEventListener("toggle", () => { if (d.open && !m.read) setRead(m, true, d); });
      li.append(d);
      return li;
    }));
    $("#m-empty").hidden = list.length > 0;
  }
  async function setRead(m, read, d) {
    const r = await run(() => api(`/api/admin/messages/${m.id}`, { method: "PUT", body: { read } }));
    if (!r) return;
    m.read = r.read;
    if (d) d.classList.toggle("is-unread", !m.read); else renderMessages();
    renderBadges();
  }

  /* ---------- settings ---------- */
  const sf = $("#settings");
  function renderSettings() {
    const s = state.settings;
    sf.contactEmail.value = s.contactEmail || "";
    sf.shopIntro.value = s.shopIntro || "";
    sf.paymentNote.value = s.paymentNote || "";
    sf.pickupEnabled.checked = s.pickupEnabled !== false;
    sf.pickupNote.value = s.pickupNote || "";
    sf.shippingEnabled.checked = s.shippingEnabled !== false;
    sf.shippingFee.value = euros(s.shippingFee);
    const pf = $("#password");
    $("#pw-locked").hidden = !state.passwordLocked;
    $$("input, button", pf).forEach((x) => { x.disabled = state.passwordLocked; });
  }
  sf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fee = toCents(sf.shippingFee.value);
    if (Number.isNaN(fee)) { toast("Les frais d'envoi ne sont pas lisibles : écrivez par exemple 6,50.", true); sf.shippingFee.focus(); return; }
    if (!sf.pickupEnabled.checked && !sf.shippingEnabled.checked) { toast("Gardez au moins une façon de recevoir les pièces.", true); return; }
    const saved = await run(() => api("/api/admin/settings", {
      method: "PUT",
      body: {
        contactEmail: sf.contactEmail.value.trim(), shopIntro: sf.shopIntro.value.trim(), paymentNote: sf.paymentNote.value.trim(),
        pickupEnabled: sf.pickupEnabled.checked, pickupNote: sf.pickupNote.value.trim(),
        shippingEnabled: sf.shippingEnabled.checked, shippingFee: fee,
      },
    }), e.submitter);
    if (!saved) return;
    state.settings = saved;
    renderSettings();
    toast("Réglages enregistrés. Le site les montre déjà.");
  });
  $("#password").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (f.next.value.length < 10) { toast("Choisissez au moins 10 caractères.", true); f.next.focus(); return; }
    const ok = await run(() => api("/api/admin/password", { method: "POST", body: { current: f.current.value, next: f.next.value } }), e.submitter);
    if (!ok) return;
    f.reset();
    toast("Mot de passe changé. Les autres appareils connectés sont déconnectés.");
  });

  /* ---------- go ---------- */
  api("/api/admin/session")
    .then((r) => (r.admin ? start() : showLogin()))
    .catch(() => { showLogin(); $(".login-err").textContent = "Le serveur ne répond pas. Le site est-il bien lancé ?"; });
})();
