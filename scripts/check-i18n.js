/* npm run test:i18n: the language files and the pages must agree. Node only, no dependencies.
   It fails (and names the keys) when:
     - a key is in one of i18n/fr.json, en.json, nl.json but not in the others;
     - a data-i18n / data-i18n-html / data-i18n-attr key in index.html or boutique.html, or an
       i18n.t("...") / plural("...") key in scripts/*.js, has no message in fr.json;
     - a message is empty, a plural group has no "other" form, or a {placeholder} is missing in a language. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const LOCALES = ["fr", "en", "nl"];
const PAGES = ["index.html", "boutique.html", "confidentialite.html"];

const flatten = (obj, prefix = "", out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object") flatten(v, `${prefix}${k}.`, out);
    else out[prefix + k] = v;
  }
  return out;
};

const problems = [];
const fail = (msg) => problems.push(msg);

const messages = {};
for (const l of LOCALES) {
  try {
    messages[l] = flatten(JSON.parse(fs.readFileSync(path.join(ROOT, "i18n", `${l}.json`), "utf8")));
  } catch (err) {
    fail(`i18n/${l}.json cannot be read: ${err.message}`);
    messages[l] = {};
  }
}
const fr = messages.fr;

// (a) the same keys in every language
for (const l of LOCALES.filter((x) => x !== "fr")) {
  for (const k of Object.keys(fr)) if (!(k in messages[l])) fail(`${l}.json is missing "${k}"`);
  for (const k of Object.keys(messages[l])) if (!(k in fr)) fail(`${l}.json has "${k}", which fr.json does not`);
}

// (c) nothing empty, plural groups complete, placeholders kept
const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
for (const l of LOCALES) {
  for (const [k, v] of Object.entries(messages[l])) {
    if (typeof v !== "string" || v.trim() === "") fail(`${l}.json: "${k}" is empty`);
    else if (k in fr && typeof fr[k] === "string" && holes(v) !== holes(fr[k])) fail(`${l}.json: "${k}" has placeholders {${holes(v)}} but fr.json has {${holes(fr[k])}}`);
    const m = k.match(/^(.*)\.(zero|one|two|few|many)$/);
    if (m && !(`${m[1]}.other` in messages[l])) fail(`${l}.json: "${m[1]}" has "${k.split(".").pop()}" but no "other"`);
  }
}

// (b) every key the pages and scripts use exists
const used = new Map(); // key -> where
const use = (key, where) => { if (!used.has(key)) used.set(key, where); };
for (const page of PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), "utf8");
  for (const m of html.matchAll(/\sdata-i18n(?:-html)?="([^"]+)"/g)) use(m[1], page);
  for (const m of html.matchAll(/\sdata-i18n-attr="([^"]+)"/g)) {
    for (const pair of m[1].split(";")) {
      const i = pair.indexOf(":");
      if (i < 1) fail(`${page}: data-i18n-attr "${pair}" is not attribute:key`);
      else use(pair.slice(i + 1).trim(), page);
    }
  }
}
const groups = new Set(Object.keys(fr).map((k) => k.split(".")[0]));
const FILE = /\.(html?|js|json|css|svg|png|jpe?g|webp|txt)$/i;
for (const file of fs.readdirSync(path.join(ROOT, "scripts")).filter((f) => f.endsWith(".js") && f !== "check-i18n.js")) {
  const src = fs.readFileSync(path.join(ROOT, "scripts", file), "utf8");
  const where = `scripts/${file}`;
  for (const m of src.matchAll(/\b(?:t|plural)\(\s*["'`]([\w.]+)["'`]/g)) use(m[1], where);
  // keys kept in tables, such as the checkout's error map
  for (const m of src.matchAll(/["']([A-Za-z]+\.[\w.]+)["']/g)) {
    if (groups.has(m[1].split(".")[0]) && !FILE.test(m[1])) use(m[1], where);
  }
}
for (const [key, where] of used) {
  if (!(key in fr) && !(`${key}.other` in fr)) fail(`${where} uses "${key}", which has no message in fr.json`);
}

// (d) server.js: every error code passed to HttpError has errors.<code> in every language,
//     and the shop settings it ships with equal their fr.json twins (the browser compares against fr.json)
const server = fs.readFileSync(path.join(ROOT, "server.js"), "utf8");
const codes = new Set();
const STR = String.raw`(?:"(?:[^"\\]|\\.)*"|\`[^\`]*\`)`;
for (const m of server.matchAll(new RegExp(String.raw`new HttpError\(\s*\d+\s*,\s*${STR}\s*,\s*"([\w.]+)"`, "g"))) codes.add(m[1]);
if (codes.size === 0) fail("server.js: found no coded HttpError calls; check-i18n's pattern is out of date");
for (const code of codes) {
  for (const l of LOCALES) if (!(`errors.${code}` in messages[l])) fail(`${l}.json is missing "errors.${code}" (server.js sends the code "${code}")`);
}
for (const key of ["shopIntro", "paymentNote", "pickupNote"]) {
  const m = server.match(new RegExp(String.raw`^\s*${key}:\s*("(?:[^"\\]|\\.)*")`, "m"));
  if (!m) fail(`server.js: DEFAULT_SETTINGS.${key} not found`);
  else if (JSON.parse(m[1]) !== fr[`shopDefaults.${key}`]) fail(`server.js DEFAULT_SETTINGS.${key} differs from fr.json "shopDefaults.${key}"`);
}

if (problems.length) {
  console.error(`i18n check failed (${problems.length}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`i18n check passed: ${Object.keys(fr).length} messages in ${LOCALES.join(", ")}; ${used.size} keys used by the pages and scripts.`);
