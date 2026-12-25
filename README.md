# Fil de vie

Nathalie's site: who she is, what she makes in memory of someone ("son dernier souhait"), the workshops, a contact form, and a shop for her jewellery and glass pieces set in copper. Nathalie manages it all from her own admin space.

It is plain HTML, CSS and JavaScript, plus a small Node server (`server.js`) with no dependencies. The server stores the shop, the orders and the messages.

## Run it

```sh
npm start          # Node 18 or later
```

- The site: http://127.0.0.1:4173
- The shop: http://127.0.0.1:4173/boutique.html
- Nathalie's admin: http://127.0.0.1:4173/admin/

**The admin password.** On the very first start, the server prints a password in the console once. Note it down, then change it in the admin under Réglages → Mot de passe. You can also set the password through the hosting with `ADMIN_PASSWORD=…`. In that case it can't be changed from the admin.

## What the admin does

- **Pièces**: add, edit, duplicate, reorder, put online or take offline, and delete pieces. Each piece has a name, a family, a price, a description and up to 12 photos (resized in the browser, and the first one is the cover). It can also have as many detail lines as Nathalie likes (material, dimensions, care…), and be a one-off or a small series with its stock. Pieces marked "mise en avant" appear on the home page (the first three).
- **Commandes**: orders sent from the shop. There is **no online payment**. Nathalie writes to the person, then moves the status forward (nouvelle → confirmée → payée → envoyée). Cancelling an order puts the pieces back in stock.
- **Messages**: what people send through "Écrire à Nathalie".
- **Réglages**: the email shown on the site, the shop's intro text, the payment text, pickup at the workshop and shipping by post (with its fee), and the password.

## Where things are

- `index.html`, `boutique.html`, `confidentialite.html` (privacy and legal notice): the pages. `admin/`: the admin space.
- `styles/`: `base.css` (colours, fonts, spacing) and one file per section. `shop.css` is for the shop.
- `scripts/thread.js`: the red thread that runs through the whole page from section to section. It is drawn from the `data-thread` markers.
- `scripts/boutique.js`, `scripts/shop.js`: the shop, and the home page's preview of it.
- `seed/products.json`: pieces put in on the first start (none: Nathalie adds them from the admin). The list of articles by material on both pages is in the HTML (`.cat`).
- Elements marked `data-fill` hold stand-in text (address, legal notices, some wording) to replace with the real facts.

## Data and backups

Everything the site stores is in `data/` (pieces, orders, messages, settings, password, and photos in `data/uploads/`). **That folder is the one to back up.** It is left out of git.

## Hosting

The site needs a host that can run Node (a small VPS, Render, Railway, Fly.io, an Infomaniak or OVH Node hosting…). It can't go on purely static hosting, because the shop and the admin need the server.

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | listening port | `4173` |
| `HOST` | listening address (`0.0.0.0` to accept outside connections) | `127.0.0.1` |
| `DATA_DIR` | where the data is stored | `./data` |
| `ADMIN_PASSWORD` | sets the admin password | (none) |
| `TRUST_PROXY` | `1` if the site runs behind a proxy (nginx, Caddy, a hosting platform) | (none) |

Serve the site over HTTPS. The login cookie is then marked `Secure`.
