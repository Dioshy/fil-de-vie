"use strict";
/* Fil de vie: the site's small server. No dependencies, just Node 18+.
   It serves the pages, the shop's data, the contact form and Nathalie's admin.
   Everything it stores lives in data/ (JSON files and uploaded photos). */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const DATA = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
const UPLOADS = path.join(DATA, "uploads");
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "127.0.0.1";
const TRUST_PROXY = process.env.TRUST_PROXY === "1";
const SESSION_DAYS = 14;
const COOKIE = "fdv_admin";

/* ---------- storage ---------- */

fs.mkdirSync(UPLOADS, { recursive: true });

function load(name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA, name + ".json"), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw new Error(`data/${name}.json est illisible (${err.message}). Corrigez ou retirez ce fichier.`);
  }
}
// Write to a temp file then rename, so a crash never leaves a half-written file
function save(name) {
  const file = path.join(DATA, name + ".json");
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db[name], null, 1));
  fs.renameSync(tmp, file);
}

const DEFAULT_SETTINGS = {
  contactEmail: "nath.fildevie@gmail.com",
  shopIntro: "Entre deux accompagnements, je fabrique pour le plaisir : des bijoux, des pièces de verre serties de cuivre. Chaque pièce est faite à la main, à l'atelier.",
  paymentNote: "Aucun paiement en ligne. Je vous écris pour confirmer la commande et vous indiquer comment régler (virement ou sur place).",
  pickupEnabled: true,
  pickupNote: "Retrait à l'atelier, sur rendez-vous",
  shippingEnabled: true,
  shippingFee: 690,
};

const db = {
  products: load("products", null),
  orders: load("orders", []),
  messages: load("messages", []),
  settings: { ...DEFAULT_SETTINGS, ...load("settings", {}) },
  admin: load("admin", null),
};

if (!db.products) {
  // First start: a few example pieces so the shop is not empty. Nathalie replaces them in the admin.
  const now = new Date().toISOString();
  db.products = JSON.parse(fs.readFileSync(path.join(ROOT, "seed", "products.json"), "utf8"))
    .map((p) => ({ ...p, id: newId(), createdAt: now, updatedAt: now }));
  save("products");
}

// The three example pieces of the first version are not Nathalie's: never for sale while they still carry
// their example text. They stay in the admin as drafts, where she can delete them.
{
  const examples = new Set(["Pendentif goutte, verre ambre", "Petit vitrail à suspendre, feuille", "Boucles d'oreilles, verre bleu nuit"]);
  const shown = db.products.filter((p) => p.status === "published" && examples.has(p.name) && /Exemple à remplacer/.test(p.description));
  for (const p of shown) { p.status = "draft"; p.featured = false; }
  if (shown.length) save("products");
}

/* ---------- admin password and sessions ---------- */

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString("hex");

function setPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  db.admin = { salt, hash: hashPw(pw, salt) };
  save("admin");
}
function checkPassword(pw) {
  if (process.env.ADMIN_PASSWORD) return safeEq(pw, process.env.ADMIN_PASSWORD);
  return safeEq(hashPw(pw, db.admin.salt), db.admin.hash);
}

let firstPassword = null;
if (!process.env.ADMIN_PASSWORD && !db.admin) {
  firstPassword = crypto.randomBytes(9).toString("base64url");
  setPassword(firstPassword);
}

const sessions = new Map(); // token -> expiry (ms)
function sessionOf(req) {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`).exec(req.headers.cookie || "");
  if (!m) return null;
  const exp = sessions.get(m[1]);
  if (!exp || exp < Date.now()) { sessions.delete(m[1]); return null; }
  return m[1];
}
function cookieFor(req, token, maxAge) {
  const secure = req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

/* ---------- small helpers ---------- */

class HttpError extends Error {
  // code (and params) are optional: a stable name the browser maps to the visitor's language; the French message stays the fallback
  constructor(status, message, code, params) { super(message); this.status = status; if (code) this.code = code; if (params) this.params = params; }
}
function newId() { return crypto.randomBytes(8).toString("hex"); }

function send(res, status, body, headers = {}) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  res.end(json);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, "C'est trop volumineux.", "request.tooLarge")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJson(req) {
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) throw new HttpError(415, "Format inattendu.", "request.badFormat");
  let body;
  try { body = JSON.parse((await readBody(req, 200_000)).toString("utf8")); } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "Données illisibles.", "request.unreadable");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Données illisibles.", "request.unreadable");
  return body;
}

const str = (v, max) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const int = (v, min, max, fallback = min) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function ipOf(req) {
  if (TRUST_PROXY && req.headers["x-forwarded-for"]) return String(req.headers["x-forwarded-for"]).split(",")[0].trim();
  return req.socket.remoteAddress || "?";
}
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  const over = recent.length >= max;
  if (!over) recent.push(now);
  hits.set(key, recent);
  return over;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (!v.some((t) => now - t < 3_600_000)) hits.delete(k);
  for (const [k, exp] of sessions) if (exp < now) sessions.delete(k);
}, 600_000).unref();

/* ---------- products ---------- */

const UPLOAD_URL = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/;

function cleanProduct(input, prev) {
  const name = str(input.name, 120);
  if (!name) throw new HttpError(400, "Donnez un nom à la pièce.");
  const details = (Array.isArray(input.details) ? input.details : [])
    .slice(0, 30)
    .map((d) => ({ label: str(d && d.label, 60), value: str(d && d.value, 300) }))
    .filter((d) => d.label && d.value);
  const images = (Array.isArray(input.images) ? input.images : [])
    .filter((u) => typeof u === "string" && UPLOAD_URL.test(u))
    .slice(0, 12);
  const unique = input.unique !== false;
  const now = new Date().toISOString();
  return {
    id: prev ? prev.id : newId(),
    name,
    category: str(input.category, 60),
    price: int(input.price, 0, 10_000_000),
    description: str(input.description, 5000),
    details,
    images,
    unique,
    stock: unique ? int(input.stock, 0, 1, 1) : int(input.stock, 0, 9999, 1),
    status: input.status === "published" ? "published" : "draft",
    featured: input.featured === true,
    createdAt: prev ? prev.createdAt : now,
    updatedAt: now,
  };
}
const publicProduct = ({ id, name, category, price, description, details, images, stock, unique, featured }) =>
  ({ id, name, category, price, description, details, images, stock, unique, featured });

function publicSettings() {
  const s = db.settings;
  return {
    contactEmail: s.contactEmail, shopIntro: s.shopIntro, paymentNote: s.paymentNote,
    pickupEnabled: s.pickupEnabled, pickupNote: s.pickupNote,
    shippingEnabled: s.shippingEnabled, shippingFee: s.shippingFee,
  };
}

function removeUnusedUploads(urls) {
  const used = new Set(db.products.flatMap((p) => p.images));
  for (const url of urls) {
    if (used.has(url) || !UPLOAD_URL.test(url)) continue;
    fs.rm(path.join(UPLOADS, path.basename(url)), { force: true }, () => {});
  }
}

/* ---------- orders ---------- */

const ORDER_STATUSES = ["nouvelle", "confirmee", "payee", "expediee", "annulee"];

function createOrder(body) {
  const customer = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 40),
    address: str(body.address, 300),
    postal: str(body.postal, 20),
    city: str(body.city, 120),
    country: str(body.country, 80),
  };
  if (!customer.name) throw new HttpError(400, "Indiquez votre nom.", "order.nameMissing");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) throw new HttpError(400, "L'adresse e-mail semble incomplète.", "order.emailInvalid");

  const s = db.settings;
  const delivery = body.delivery === "shipping" ? "shipping" : "pickup";
  if (delivery === "shipping" && !s.shippingEnabled) throw new HttpError(400, "L'envoi n'est pas proposé pour le moment.", "order.shippingOff");
  if (delivery === "pickup" && !s.pickupEnabled) throw new HttpError(400, "Le retrait à l'atelier n'est pas proposé pour le moment.", "order.pickupOff");
  if (delivery === "shipping" && !(customer.address && customer.postal && customer.city)) {
    throw new HttpError(400, "Il manque l'adresse d'envoi.", "order.addressMissing");
  }

  // Merge duplicate lines, then check every piece against what is really in stock
  const wanted = new Map();
  for (const it of Array.isArray(body.items) ? body.items.slice(0, 50) : []) {
    const id = str(it && it.id, 40);
    if (id) wanted.set(id, (wanted.get(id) || 0) + int(it.qty, 1, 99, 1));
  }
  if (!wanted.size) throw new HttpError(400, "Le panier est vide.", "order.cartEmpty");

  const items = [];
  const missing = [];
  for (const [id, qty] of wanted) {
    const p = db.products.find((x) => x.id === id && x.status === "published");
    if (!p || p.stock < qty) missing.push(p ? p.name : "une pièce retirée de la boutique");
    else items.push({ id, name: p.name, price: p.price, qty });
  }
  if (missing.length) {
    throw new HttpError(409, `Désolée, ce n'est plus disponible : ${missing.join(", ")}. Le panier a été mis à jour.`, "order.unavailable", { items: missing.join(", ") });
  }

  for (const it of items) db.products.find((p) => p.id === it.id).stock -= it.qty;
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const shipping = delivery === "shipping" ? s.shippingFee : 0;
  const seq = db.orders.reduce((m, o) => Math.max(m, o.seq || 0), 0) + 1;
  const order = {
    id: newId(),
    seq,
    number: `FV-${String(seq).padStart(4, "0")}`,
    createdAt: new Date().toISOString(),
    status: "nouvelle",
    customer, delivery, items, subtotal, shipping,
    total: subtotal + shipping,
    note: str(body.note, 2000),
    adminNote: "",
    restocked: false,
  };
  db.orders.unshift(order);
  save("products");
  save("orders");
  return order;
}

// Cancelling an order puts its pieces back on the shelf; un-cancelling takes them again
function setOrderStatus(order, status) {
  if (!ORDER_STATUSES.includes(status) || status === order.status) return;
  const shift = (sign) => {
    for (const it of order.items) {
      const p = db.products.find((x) => x.id === it.id);
      if (p) p.stock = Math.max(0, Math.min(p.unique ? 1 : 9999, p.stock + sign * it.qty));
    }
    save("products");
  };
  if (status === "annulee" && !order.restocked) { shift(1); order.restocked = true; }
  else if (order.status === "annulee" && order.restocked) { shift(-1); order.restocked = false; }
  order.status = status;
}

/* ---------- API ---------- */

function requireAdmin(req) {
  if (!sessionOf(req)) throw new HttpError(401, "Connexion requise.");
  if (req.method !== "GET") {
    // The cookie is SameSite=Strict; this is a second lock against requests coming from another site
    const origin = req.headers.origin;
    if (origin) {
      let host = "";
      try { host = new URL(origin).host; } catch { /* not a URL */ }
      if (host !== req.headers.host) throw new HttpError(403, "Origine refusée.");
    }
  }
}

function sniffImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

async function api(req, res, url) {
  const { pathname } = url;
  const method = req.method;
  const ip = ipOf(req);
  let m;

  /* ----- public ----- */

  if (pathname === "/api/shop" && method === "GET") {
    return send(res, 200, {
      products: db.products.filter((p) => p.status === "published").map(publicProduct),
      settings: publicSettings(),
    });
  }

  if (pathname === "/api/messages" && method === "POST") {
    const body = await readJson(req);
    if (str(body.website, 100)) return send(res, 200, { ok: true }); // honeypot: bots fill it, people never see it
    if (limited(`msg:${ip}`, 5, 600_000)) throw new HttpError(429, "Trop de messages d'un coup. Réessayez dans quelques minutes.", "message.rateLimited");
    const msg = {
      id: newId(),
      createdAt: new Date().toISOString(),
      name: str(body.name, 120),
      contact: str(body.contact, 200),
      text: str(body.message, 5000),
      read: false,
    };
    if (!msg.name) throw new HttpError(400, "Laissez au moins votre prénom.", "message.nameMissing");
    if (!msg.contact) throw new HttpError(400, "Laissez un e-mail ou un numéro, pour que je puisse vous répondre.", "message.contactMissing");
    db.messages.unshift(msg);
    save("messages");
    return send(res, 201, { ok: true });
  }

  if (pathname === "/api/orders" && method === "POST") {
    const body = await readJson(req);
    if (str(body.website, 100)) return send(res, 200, { ok: true });
    if (limited(`order:${ip}`, 10, 3_600_000)) throw new HttpError(429, "Trop de commandes d'un coup. Réessayez plus tard.", "order.rateLimited");
    const order = createOrder(body);
    return send(res, 201, { ok: true, number: order.number, total: order.total });
  }

  /* ----- session ----- */

  if (pathname === "/api/admin/session" && method === "GET") {
    return send(res, 200, { admin: Boolean(sessionOf(req)) });
  }
  if (pathname === "/api/admin/login" && method === "POST") {
    if (limited(`login:${ip}`, 10, 900_000)) throw new HttpError(429, "Trop d'essais. Réessayez dans un quart d'heure.");
    const body = await readJson(req);
    if (!checkPassword(str(body.password, 200))) throw new HttpError(401, "Ce n'est pas le bon mot de passe.");
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, Date.now() + SESSION_DAYS * 86_400_000);
    return send(res, 200, { ok: true }, { "Set-Cookie": cookieFor(req, token, SESSION_DAYS * 86_400) });
  }
  if (pathname === "/api/admin/logout" && method === "POST") {
    const token = sessionOf(req);
    if (token) sessions.delete(token);
    return send(res, 200, { ok: true }, { "Set-Cookie": cookieFor(req, "", 0) });
  }

  if (!pathname.startsWith("/api/admin/")) throw new HttpError(404, "Introuvable.");
  requireAdmin(req);

  /* ----- admin: everything at once ----- */

  if (pathname === "/api/admin/all" && method === "GET") {
    return send(res, 200, {
      products: db.products, orders: db.orders, messages: db.messages, settings: db.settings,
      passwordLocked: Boolean(process.env.ADMIN_PASSWORD),
    });
  }

  /* ----- admin: products ----- */

  if (pathname === "/api/admin/products" && method === "POST") {
    const product = cleanProduct(await readJson(req), null);
    db.products.unshift(product);
    save("products");
    return send(res, 201, product);
  }
  if (pathname === "/api/admin/products/order" && method === "PUT") {
    const ids = (await readJson(req)).ids;
    if (!Array.isArray(ids)) throw new HttpError(400, "Ordre illisible.");
    const rank = new Map(ids.map((id, i) => [id, i]));
    db.products.sort((a, b) => (rank.get(a.id) ?? 1e9) - (rank.get(b.id) ?? 1e9));
    save("products");
    return send(res, 200, { ok: true });
  }
  if ((m = /^\/api\/admin\/products\/([a-f0-9]{16})$/.exec(pathname))) {
    const i = db.products.findIndex((p) => p.id === m[1]);
    if (i < 0) throw new HttpError(404, "Cette pièce n'existe plus.");
    const before = db.products[i].images;
    if (method === "PUT") {
      db.products[i] = cleanProduct(await readJson(req), db.products[i]);
      save("products");
      removeUnusedUploads(before);
      return send(res, 200, db.products[i]);
    }
    if (method === "DELETE") {
      db.products.splice(i, 1);
      save("products");
      removeUnusedUploads(before);
      return send(res, 200, { ok: true });
    }
  }
  if (pathname === "/api/admin/upload" && method === "POST") {
    const buf = await readBody(req, 12_000_000);
    const ext = sniffImage(buf);
    if (!ext) throw new HttpError(400, "Ce fichier n'est pas une photo (JPEG, PNG ou WebP).");
    const name = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS, name), buf);
    return send(res, 201, { url: `/uploads/${name}` });
  }

  /* ----- admin: orders ----- */

  if ((m = /^\/api\/admin\/orders\/([a-f0-9]{16})$/.exec(pathname))) {
    const i = db.orders.findIndex((o) => o.id === m[1]);
    if (i < 0) throw new HttpError(404, "Cette commande n'existe plus.");
    if (method === "PUT") {
      const body = await readJson(req);
      if (typeof body.status === "string") setOrderStatus(db.orders[i], body.status);
      if (typeof body.adminNote === "string") db.orders[i].adminNote = str(body.adminNote, 2000);
      save("orders");
      return send(res, 200, { order: db.orders[i], products: db.products });
    }
    if (method === "DELETE") {
      db.orders.splice(i, 1);
      save("orders");
      return send(res, 200, { ok: true });
    }
  }

  /* ----- admin: messages ----- */

  if ((m = /^\/api\/admin\/messages\/([a-f0-9]{16})$/.exec(pathname))) {
    const i = db.messages.findIndex((x) => x.id === m[1]);
    if (i < 0) throw new HttpError(404, "Ce message n'existe plus.");
    if (method === "PUT") {
      db.messages[i].read = (await readJson(req)).read !== false;
      save("messages");
      return send(res, 200, db.messages[i]);
    }
    if (method === "DELETE") {
      db.messages.splice(i, 1);
      save("messages");
      return send(res, 200, { ok: true });
    }
  }

  /* ----- admin: settings and password ----- */

  if (pathname === "/api/admin/settings" && method === "PUT") {
    const b = await readJson(req);
    db.settings = {
      contactEmail: str(b.contactEmail, 200),
      shopIntro: str(b.shopIntro, 1000),
      paymentNote: str(b.paymentNote, 1000),
      pickupEnabled: b.pickupEnabled !== false,
      pickupNote: str(b.pickupNote, 200),
      shippingEnabled: b.shippingEnabled !== false,
      shippingFee: int(b.shippingFee, 0, 100_000),
    };
    if (!db.settings.pickupEnabled && !db.settings.shippingEnabled) db.settings.pickupEnabled = true;
    save("settings");
    return send(res, 200, db.settings);
  }
  if (pathname === "/api/admin/password" && method === "POST") {
    if (process.env.ADMIN_PASSWORD) throw new HttpError(400, "Le mot de passe est fixé par l'hébergement (ADMIN_PASSWORD).");
    const b = await readJson(req);
    if (!checkPassword(str(b.current, 200))) throw new HttpError(401, "Le mot de passe actuel n'est pas le bon.");
    const next = typeof b.next === "string" ? b.next : "";
    if (next.length < 10 || next.length > 200) throw new HttpError(400, "Choisissez au moins 10 caractères.");
    setPassword(next);
    const mine = sessionOf(req);
    for (const token of sessions.keys()) if (token !== mine) sessions.delete(token);
    return send(res, 200, { ok: true });
  }

  throw new HttpError(404, "Introuvable.");
}

/* ---------- static files ---------- */

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8", ".ico": "image/x-icon",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json",
};
// Only these are ever sent. data/, server.js, the workshop notes and dotfiles stay private.
const PUBLIC_FILES = new Set(["/index.html", "/boutique.html", "/confidentialite.html", "/favicon.svg", "/robots.txt"]);
const PUBLIC_DIRS = ["/styles/", "/scripts/", "/i18n/", "/assets/", "/admin/"];
const ADMIN_CSP = "default-src 'self'; img-src 'self' blob: data:; style-src 'self' https://fonts.googleapis.com; " +
  "font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";

function serveFile(req, res, file, headers) {
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Page introuvable.");
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      ...headers,
    });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).on("error", () => res.destroy()).pipe(res);
  });
}

function serveStatic(req, res, url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { pathname = "\0"; }
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/boutique") pathname = "/boutique.html";
  if (pathname === "/admin") { res.writeHead(302, { Location: "/admin/" }); return res.end(); }
  if (pathname === "/admin/") pathname = "/admin/index.html";

  if (pathname.startsWith("/uploads/")) {
    if (!UPLOAD_URL.test(pathname)) pathname = "\0";
    else return serveFile(req, res, path.join(UPLOADS, path.basename(pathname)), { "Cache-Control": "public, max-age=31536000, immutable" });
  }

  const allowed = PUBLIC_FILES.has(pathname) || PUBLIC_DIRS.some((d) => pathname.startsWith(d));
  const file = path.join(ROOT, pathname);
  const safe = allowed && !pathname.includes("\0") && !/(^|\/)\./.test(pathname) && file.startsWith(ROOT + path.sep);
  if (!safe) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Page introuvable.");
  }
  const headers = { "Cache-Control": "no-cache" };
  if (pathname.startsWith("/admin/")) {
    headers["Content-Security-Policy"] = ADMIN_CSP;
    headers["X-Frame-Options"] = "DENY";
    headers["X-Robots-Tag"] = "noindex";
  }
  serveFile(req, res, file, headers);
}

/* ---------- server ---------- */

/* ---------- private preview ----------
   While SITE_PASSWORD is set, every page asks for it (any username works).
   Remove the variable on the host to open the site to everyone. */
const SITE_PASSWORD = process.env.SITE_PASSWORD || "";
/* While NOINDEX is set, search engines are asked not to list the site (header on every response).
   Remove the variable on the host when the site is ready to be found. */
const NOINDEX = Boolean(process.env.NOINDEX);
/* While LEGAL_PASSWORD is set, the privacy / legal page asks for it (any username works).
   Remove the variable on the host once the page is final. */
const LEGAL_PASSWORD = process.env.LEGAL_PASSWORD || "";
const LEGAL_PATHS = new Set(["/confidentialite.html", "/confidentialite"]);
function legalUnlocked(req) {
  const m = /^Basic\s+(.+)$/i.exec(req.headers.authorization || "");
  if (!m) return false;
  const decoded = Buffer.from(m[1], "base64").toString("utf8");
  return safeEq(decoded.slice(decoded.indexOf(":") + 1), LEGAL_PASSWORD);
}
function siteUnlocked(req) {
  if (!SITE_PASSWORD) return true;
  const m = /^Basic\s+(.+)$/i.exec(req.headers.authorization || "");
  if (!m) return false;
  const decoded = Buffer.from(m[1], "base64").toString("utf8");
  return safeEq(decoded.slice(decoded.indexOf(":") + 1), SITE_PASSWORD);
}

const server = http.createServer(async (req, res) => {
  if (NOINDEX) res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!siteUnlocked(req)) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="Fil de vie", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    });
    return res.end("Site en préparation.");
  }
  if (LEGAL_PASSWORD && LEGAL_PATHS.has(new URL(req.url, "http://localhost").pathname) && !legalUnlocked(req)) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="Fil de vie - page en preparation", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    });
    return res.end("Cette page est en préparation.");
  }
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "Méthode refusée.", "request.methodRefused");
    serveStatic(req, res, url);
  } catch (err) {
    if (res.headersSent) return res.destroy();
    if (err instanceof HttpError) return send(res, err.status, { error: err.message, ...(err.code && { code: err.code }), ...(err.params && { params: err.params }) });
    console.error(err);
    send(res, 500, { error: "Quelque chose s'est mal passé. Réessayez dans un instant.", code: "server.generic" });
  }
});

server.listen(PORT, HOST, () => {
  const shown = HOST === "0.0.0.0" || HOST === "::" ? "localhost" : HOST;
  console.log(`Fil de vie est en ligne : http://${shown}:${PORT}`);
  console.log(`L'espace de Nathalie    : http://${shown}:${PORT}/admin/`);
  if (firstPassword) {
    console.log(`\nPremier démarrage. Mot de passe de l'espace Nathalie : ${firstPassword}`);
    console.log("Notez-le, puis changez-le dans Réglages. Il ne sera plus affiché.\n");
  }
});
