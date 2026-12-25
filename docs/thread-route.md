# The thread's route: knots and detours

Motion spec for `scripts/thread.js` on the home page. Written by Ripple for Glide (implementation) and Gauge (review).
It extends the engine described in the header comment of `thread.js`; nothing here replaces it.
Glyph reference, drawn at real sizes: [`thread-route-knots.svg`](thread-route-knots.svg).

Measurements were taken on `main` (`f0fb98c`) at 1280 × 800, 820 × 800 and 390 × 800 with `?fil` (FR and NL).
They appear in the text as **examples**, so you can check the formulas. Boxes move by up to about 230 px between
languages, so the build must always measure. **Never hard-code a number from this page.**

---

## 1. Concept

The thread is the visitor's own story, held in someone's hands. It is tied at the start, so nothing slips (K1, at the
name). It passes beside Nathalie and is knotted there by the one who ties (K2). It goes once round the three gestures,
*accueillir, honorer, transformer*, and brings the eye back home: one bundle, read left to right. It walks down the
accompaniment's steps as before. Then it crosses the page at the one turning point to tie the only figure-eight, the
memory "noué dedans" (K3). It leans towards the workshop table (the contact photo), closes round the send button
(K4: what you write is entrusted), and is finished off with a stopper knot at the end (K5: nothing comes undone).
**A detour means "these belong together, look here". A knot means "something is held here".** Between them, the
thread rests in the gutter for long, quiet stretches (souhaits, ateliers, rituels, boutique), so the five knots keep
their weight. Every move is slow, mid-screen and drawn by the reader's own scrolling. Nothing loops, flashes or
plays on its own.

### Cast (choreography)

| Element | Role | Treatment |
| --- | --- | --- |
| The drawn tip of the line | Lead | Follows the 60% reading line; the only thing that moves while scrolling |
| A knot being tied (K1–K5) | Lead, locally | Draws slower than the line (eased), then one cinch when it closes |
| Section-label knot icons | Decoration | Become beads; their existing tug stays, and they get no new motion |
| `data-fade-after` followers | Support | Unchanged: appear once their knot is tied (K3 → `.cqr-b`) |
| Photos, titles, pillars, form | Static | Never move; the line goes round them |

Relationships: knot → follower is a **sequence** (cause, then effect; already built). Detour legs and the knots on
them are **one gesture**: the knot window nests inside the detour window (§4). Two knots are never on screen
being tied at the same time: they are more than one viewport apart on every width (closest pair: K4 → K5, ≈ 1 170 px at 1280).

---

## 2. Route at 1280 px, section by section

Terms: **rail** = the gutter centre (`.rail-probe`, x ≈ 190 at 1280; text column starts at x ≈ 252, so the plain
gutter line is about 50–62 px from text). **Clear** = the minimum distance from any sample of the line (stroke
centre) to an obstacle box. **Text clearance is 24 px** (headings, paragraphs, list items, quotes, captions, labels,
inputs, textarea, buttons, links). **Picture clearance is 8 px** (figures and photo slots: the line may pass close
to a picture, never over it). The viewport edge needs 8 px (no horizontal scroll).

| # | Section | Where the line runs | Leaves rail | Rejoins rail | Clearance (1280 FR example) |
|---|---|---|---|---|---|
| 0 | hero | Rail from the page top. **K1** overhand, 44 px, tied on the rail at the centre of `.hero-knot`. | n/a | n/a | knot body x 168–212 vs `h1` left 248 → **36 px** |
| 1 | nathalie | Rail beside the label, title and three paragraphs. **Detour D1** down the **left** side of `.nat-photo`, with **K2** (overhand, 48 px) tied on that leg at the photo's mid-height. | `y = max(lastTextAbove.b + 24, photo.t − 64)` (≈ 2186) | by `min(photo.b + 48, nextTextBelow.t − 24)` (≈ 2744), starting the return at `photo.b − 0.25·photo.h` | Leg x = `photo.l − 8 − bodyRight` = 552 − 8 − 24 ≈ **520**. Free zone x 214–544, y 2182–2764 holds no text. Paragraphs above end at 2158 (≥ 28 px). `.nat-hands-title` at 2788 (≥ 44 px). Photo ≥ 8 px. |
| 2 | piliers | Rail beside the label, title and intro. **Detour D2** encloses `.pil-list`: over the top of the three pillars, left to right; down past the right of pillar 3; back under them, right to left; home to the rail. | `y = topRun − 48`, curving onto the top run | at the end of the bottom run, then down the rail past `.pil-manifeste` | Top run y = `li.t − 40` (40 px from the pillars, ≥ 90 px from `.sec-intro`). Right leg x = `li3.r + 40` = **1168** (≥ 104 px from the viewport edge). Bottom run y = `li.b + min(40, gap/2)` where gap = `manifeste.t − li.b` (FR 80 → 40/40; NL 92 → 40/52). Corners rounded, radius ≈ 40. |
| 3 | accompagnement | **Unchanged.** Rail down to the steps; the existing held staircase (`data-thread-hold`) strings the four `.acc-knot` icons, then returns to the rail. | existing | existing | Held line at step 3 runs ≈ 42 px left of `.acc-when` and `.acc-photo` (452). |
| 4 | souhaits | Rail. Rest. | n/a | n/a | ≥ 50 px |
| 5 | ateliers | Rail. Rest. No detour: `.at-row` scrolls sideways and runs to the viewport edge, so the line cannot go round it. | n/a | n/a | ≥ 50 px |
| 6 | ce-qui-reste | The existing crossing (`data-thread-span=".cqr-tie"`), **refined**: the in-leg runs right through the gap between `.cqr-a` and `.cqr-b`, turns down into **K3** (figure-eight, the only one) centred on `#knot-cqr`, and the out-leg runs back left lower in the same gap. | `y = span.t + 24`, turning right | by `span.b − 24` | The gap (`.cqr-tie`) is ≈ 180 px. Legs at ≥ 24 px from both title lines. Today the legs sit on `span.t` and `span.b`, i.e. 0 px from the title lines. **Fix that.** K3 size from §3. |
| 7 | rituels | Rail. Rest. | n/a | n/a | ≥ 50 px |
| 8 | boutique | Rail. Rest. `.bq-list` renders late → `FDV.rebuildThread()` (unchanged). | n/a | n/a | ≥ 50 px |
| 9 | contact | **Detour D3** down the **left** side of `.ct-photo` and its caption, then home before the title. Then the rail beside the intro and the form, then the **wrap** round the button with **K4** (overhand, 40 px) tied where the wrap closes, left of the button. | `y = photo.t − 64` | by `ctTitle.t − 24` | Leg x = `photo.l − 28` = **324**: 28 px from the photo and from `.ct-caption` (both start at 352). Caption-to-title gap ≈ 144 px for the return. K4: §3. |
| 10 | footer | Rail down to `.ft-knot`. **K5** overhand stopper, 40 px, centred on `.ft-knot`. The line ends in a short tail `12·k` px below the knot body. | n/a | n/a | Knot body x ≈ 171–211; nearest text (footer `p`) is ≥ 240 px above. |

Departures from the rail at 1280: D1, D2, steps (existing), K3 crossing (existing, refined), D3, wrap (existing) =
**6**, of which 3 are new (D1, D2, D3). The line never re-enters a box it has passed and never goes back up the page
(the existing `b.t < lastY − 1` guard stays). D2's top run goes rightward and its bottom run leftward, but both are
below `lastY` when they start.

### How a detour is shaped (all three use this)

- **Leave:** a Hermite point on the rail at the leave y (`v: true`), then one free point a third of the way across,
  then the side leg's first point (`v: true`). This makes the same soft S as the existing crossing to `#knot-cqr`.
- **Side leg:** vertical points (`v: true`) every ≤ `STEP` px, with the gutter's `lean()` scaled by 0.35 (the same
  damping the held steps use), so the leg still looks hand-drawn.
- **Runs (D2 only):** points every ≤ `STEP` px along the run, with the y jitter `jitter(n)·3` px; corners are three
  points on a radius-40 quarter-circle.
- **Return:** the mirror of the leave.

---

## 3. The knots (5)

All are drawn **by the line itself** as fixed cubic segments, inserted into the path in place of the through-points.
They are not Hermite points, which smooth knots into blobs (tried and rejected while prototyping). Unit glyphs,
travelling downward, origin at the knot centre, entry `(0,−28)` and exit `(0,28)` with vertical tangents, so they
join the Hermite line with no kink (mark the entry and exit points `v: true`):

```text
overhand  M0 -28 C 0 -19,-12 -17,-12 -6 C -12 6,4 11,10 4 C 15 -2,11 -14,1 -13 C -7 -12,-8 -3,-3 3 C 0 8,0 15,0 28
          body box x −12…12.2, y −19…11.2 · one crossing at (−1.5, 6.7) · length 126 units incl. legs
figure8   M0 -28 C 0 -20,13 -21,13 -12 C 13 -3,-13 -2,-13 8 C -13 18,13 18,13 8 C 13 -2,-12 -4,-12 -12 C -12 -20,-2 -20,0 -12 C 2 -2,0 12,0 28
          body box x −13…13, y −21…15.5 · crossings at (0.8, −2.7) and (0.4, 15.5) · length 182 units incl. legs
```

Scale `k = S / bodyWidth` (overhand 24.2, figure-eight 26), where **S** is the knot size in px (40–70). The stroke
stays `--thread-w` (the glyph is part of the one path, so this is automatic). Sample the glyph's segments with `SUB`
like every other segment, so `lens`, dash and pulse stay consistent.

| Knot | Anchor (tie target) | Glyph, S at 1280 | Meaning | Existing icon |
|---|---|---|---|---|
| **K1**, start | `.hero-knot` | overhand, 44 | The first knot, the one that holds: the story is in someone's hands from the first word. | **Goes** visually: its `<g>` is hidden under `html.thread-live`; the element stays as anchor and tie target. No-JS shows it as today. |
| **K2**, Nathalie | `.nat-photo` (no icon; the figure is the tie target) | overhand, 48 | The hands that tie: tied beside her portrait, the moment you meet the person who does this with you. | `#nathalie > .knot` (section label) **becomes a bead**. |
| **K3**, turning point | `#knot-cqr` (**id kept**, `data-fade-after="knot-cqr"` on `.cqr-b` unchanged) | **figure-eight**, `S = min(64, 26·(gap/2 − 24 − 16)/28)` → **≈ 46–52** for the 180–192 px gap | "Le souvenir, noué dedans": the object and the memory tied together. The only figure-eight on the page, and the largest (≈ 65 px tall; the other knots are ≤ 60 px tall). | **Goes** visually (`<g>` hidden under `thread-live`); element, id, tie state and followers stay. |
| **K4**, contact | `.ct-tie [data-thread-knot]` (`.ct-knot`) | overhand, 40 | Sending is entrusting: the wrap round "Envoyer à Nathalie" is closed by a real knot. | **Goes** visually; the element stays as tie target and pulse origin. Its CSS position may stay as it is: the line-drawn knot is placed by formula, not on the icon's box. |
| **K5**, end | `.ft-knot` (`data-thread="end"`) | overhand stopper, 40 | Finished off: nothing comes undone. | **Goes** visually under `thread-live` (it is the no-JS stopper glyph). |

The remaining knot icons: `#piliers`, `#souhaits`, `#rituels`, `#boutique` `> .knot` and `.at-knot` **become beads**
(path hidden, their existing `<circle>` stays, so the line passes through a small bead at each section label; the tie,
glow and tug are unchanged). The four `.acc-knot` icons **stay as they are**: they carry the falling `.acc-piece` and
mark the steps.

Placement rules (1280; §5 for narrow):

- **K1**: knot centre = `.hero-knot` centre (x on the rail, ≈ 190, y ≈ 273). Body x ≈ 168–212 vs the `h1` at 248:
  36 px from it.
- **K2**: on D1's leg, centre y = photo mid-height, centre x = leg x. Leg x = `photo.l − 8 − 12.2·k` (body right ≥ 8 px
  from the photo). Body left at 1280 ≈ 496: a long way from text.
- **K3**: centre = `#knot-cqr` centre. S is the largest value ≤ 64 such that the glyph's entry/exit (±28·k) plus a
  16 px turn from the horizontal leg fits the gap with 24 px each side: `28·k + 16 + 24 ≤ gap/2` (formula in the table). If that gives S < 40, use the overhand at 40; if
  that still doesn't fit, the crossing stays as today, but with the legs moved 24 px inside the gap.
- **K4**: replace the wrap's last point (`L − p·1.15, M + 3`) with the glyph, centre `(btn.l − 24 − 12.2·k, M)`, then
  down to the rail as today. At 1280: centre ≈ 220, body ≈ 200–240, 24 px from the button. The glyph stays **inside**
  `wrapAt.s … wrapAt.e`, so the loop untwist straightens the knot too and ties it again on reset.
- **K5**: centre = `.ft-knot` centre; the path ends `12·k` px below the glyph's exit point (y 28·k is not drawn: the
  tail is cut at 11.2·k + 12·k).

---

## 4. Draw pacing

Tokens (new constants in `thread.js`; fractions of the cached `vh` except `DETOUR_RATE`, a ratio):

| Token | Value | Meaning |
|---|---|---|
| `READ` | 0.6 (unchanged) | The reading line |
| `KNOT_PRE` / `KNOT_POST` | 0.15 / 0.15 | A knot draws over its own height **+ 0.30 vh** of scroll |
| `DETOUR_MIN` | 0.25 | A detour draws over at least its own descent **+ 0.25 vh** of scroll |
| `DETOUR_RATE` | 2 | …and at most **2 px of line per px of scroll** (see below) |
| `DETOUR_LEAD` / `DETOUR_LAG` | 0.35 / 0.50 | How far the tip may run ahead of / fall behind the reading line around a detour |
| `TIP_BAND` | 0.10 – 0.95 | The drawn tip must stay within this band of the screen during a detour |
| `CINCH_MS` | 700 | The knot pulls tight once, when tied |
| `D` (flat-stretch spread) | 0.15 (unchanged) | Still used for any non-descending stretch outside a knot or detour window |

**Reach windows** (replace the generic flat-stretch spread for samples inside a knot or detour; keep it elsewhere):

- **Knot**, samples `i0…i1` (glyph entry → exit): window `[entry.y − KNOT_PRE·vh, exit.y + KNOT_POST·vh]`. Map the
  draw fraction with the **existing `easeArrive`**: for a sample at length fraction `u`, scroll fraction
  `s = easeArrive⁻¹(u)` = `u < .5 ? √(u/2) : 1 − √((1−u)/2)`, and `reach = w0 + s·(w1 − w0)`. The knot starts slowly,
  crosses, and slows into the closing as if pulled. At 800 px vh an overhand 48 (≈ 250 px of path, legs included) draws over
  ≈ 300 px of scroll (≈ 0.8 px of line per px of scroll; a plain gutter stretch is 1:1 vertically but its tip moves
  faster on screen). The tie lands when the knot centre is ≈ 0.15 vh above the reading line, i.e. at ≈ 45 % of the
  screen.
- **Detour**, from leave `L` (page y where it leaves the rail) to return `B`, arc length `A`, descent `B − L`: one
  window `[Ws, We]`, **linear in arc length** (it is travel: an even pull reads as one gesture; no new easing).
  - **Span:** `We − Ws ≥ max(B − L + DETOUR_MIN·vh, A / DETOUR_RATE)`.
  - **Why 2:** on a plain gutter the tip sits still at 60 % of the screen and the line grows 1 px per px of scroll.
    On a detour's horizontal run at rate `r`, the tip travels sideways at `r` px per px of scroll and, because its
    page y is fixed, rises on screen at 1 px per px; its on-screen speed is `√(r² + 1)`: 2.2× scroll at `r = 2`,
    against 4.4× at the old ≈ 4.3. Twice the gutter's growth still reads as the pull quickening a little, not a
    sprint. 1.5 is not workable for a long run: each horizontal run then takes `run / 1.5` of scroll, and the tip
    rises that far on screen, more than the band allows (D2's two runs are ≈ 880 px each at 1280).
  - **Ramps, not jumps:** the gutter on each side meets the window at a constant 2 px of line per px of scroll, so
    the pace never steps. Lead-in: gutter samples from `P = 2·Ws − L` to `L` map linearly to reach `[P, Ws]`.
    Catch-up: samples from `B` to `Q = 2·We − B` map to reach `[We, Q]`. Outside `[P, Q]` the gutter is 1:1 as now.
  - **Limits:** `Ws ≥ L − DETOUR_LEAD·vh` (the leave point is already on screen, at most 0.35 vh below the reading
    line, when the window opens: the line never draws where it can't be seen), `We ≤ B + DETOUR_LAG·vh`, and the
    tip (`READ·vh + y − reach`) stays inside `TIP_BAND` for every sample of the detour.
  - **Placement (at build, cached `vh`):** search the lowest rate first, then the `Ws` that centres the window on
    the detour, keeping every limit. ≈ 150 samples × a few hundred candidates, once per `build()`: negligible.
  - **Conflicts, in this order:** (1) if `Q` would run into the next anchor's window (a knot or detour; a bead is
    not a window), slide the window earlier, never past `Ws = L − DETOUR_LEAD·vh`; same for `P` against the previous
    window, sliding later. (2) If the rate cap and the tip band cannot both hold, **visibility wins**: shorten the
    span to the lowest rate that keeps the tip in the band. (3) If that rate is above 3, the detour does not fit this
    viewport: draw it as the plain gutter, exactly like below its `data-thread-min`.
  - **Resulting numbers at 1280 × 800** (measured from the live boxes, `?fil`, both locales):

    | | `L` → `B` | `A` | span | rate | `Ws` → `We` | tip | ramps `P` / `Q` |
    |---|---|---|---|---|---|---|---|
    | D2 FR | 4156 → 4514 | 2221 | 1009 | **2.2** | 3888 → 4898 | 0.11–0.95 vh | 3620 / 5282 |
    | D2 NL | 4153 → 4538 | 2248 | 1022 | **2.2** | 3885 → 4907 | 0.12–0.95 vh | 3617 / 5276 |

    At 800 vh the cap of 2 cannot hold (a 1110 px span pushes the tip off screen wherever it sits), so rule (2)
    settles D2 at 2.2 px/px, about half the old ≈ 4.3. It meets the cap from ≈ 1000 vh (1.9) and is 1.75 at
    1100 vh. `Q` ends ≈ 1 000 px before even the next anchor (the first `.acc-knot` bead, 6300 / 6338; the next window, K3, is far later), so rule (1) is not
    needed; the lead-in passes the `#piliers .knot` bead (3794), which therefore ties ≈ 0.1 vh (87 px) earlier. Getting
    D2 to ≤ 2 at 800 vh would need a shorter route (e.g. a top run that starts further right), which is a shape
    change and not part of this pacing rule.
  - **D1 and D3 are unaffected:** their spans stay `B − L + 0.25 vh`, because `A / 2` is shorter (D1: 762 vs 534,
    rate 1.40, tip 0.47–0.73 vh; D3: 743 vs 367, rate 0.99, tip 0.47–0.72 vh, both locales). The only change for
    them is where the window sits: the old fixed split (0.10 vh before, 0.15 vh after) becomes the centred
    placement, which differs by ≈ 0.025 vh, invisible.
- **Nesting:** a knot inside a detour (K2 in D1) keeps its own eased window. The detour's linear map applies to the
  samples before and after it.
- **Monotonic:** after windows are applied, enforce `reach[k] ≥ reach[k−1]` going down (around a knot, samples after
  its window are clamped up to its end; around a detour, the ramps above already keep it monotonic) and `reach[k] ≤ windowStart` for samples before it.
  `scrollLength()`'s binary search needs this.
- **Opening draw** (`arrive`, 1.6 s `easeArrive`) is unchanged. K1 sits in the first screen (reach end ≈ 453 < 480 at
  800 vh), so it is tied as the page opens.

**Cinch** (the line-drawn version of the existing tug; same 700 ms, same curve, no new easing). When a line-drawn knot
becomes tied for the first time, it plays one cinch:

- Overlay path `.thread-cinch` (like `.thread-sway`): the knot's samples, with a dash gap in the main path, exactly as
  sway and the loop already do.
- Each sample `p' = c + (p − c)·scale(t)`, weighted by `w`: `w = 1` on the glyph body, falling with a cosine to 0 over
  the outer 25 % of the glyph's length at each end, so the legs stay pinned and the line never breaks.
- `scale(t)` uses the **keyframes of `thread-tie` inverted**: 0 % → 1, 35 % → 0.90, 65 % → 1.03, 100 % → 1. Each segment
  is eased with `cubic-bezier(.34, 1.3, .64, 1)`, evaluated in JS with a small Newton solver (≈ 12 lines, no
  dependency). That is the same model CSS uses for keyframes with a timing function, so it is the existing token, not
  a new curve. The knot is pulled tight, overshoots a hair, and rests.
- It plays only if the knot centre is inside `[sy, sy + vh]` (cached values) when it becomes tied; otherwise it is
  marked tugged silently (a jump link should not trigger off-screen motion).
- The knot icon's own CSS tug still fires (`is-tying`). Its `<g>` is hidden, so it is invisible, which is harmless.
  **Scope the tug and glow CSS to `svg[data-knot]`**, because K2's tie target is a `<figure>`: `[data-knot].is-tying`
  would scale the photo.

---

## 5. Phone and tablet fallback

Every new anchor has a minimum width; below it, the anchor is ignored and the line stays on the rail. On top of
that, **every detour and every knot is validated in `build()`** (§6, `clearance check`). If any sample breaks a
clearance, the detour collapses to the rail and its knot falls back as listed below. This is what keeps FR, EN and NL
safe without per-language rules.

| Item | ≥ 1024 (desktop) | 768–1023 (820 tablet) | < 768 (390 phone) |
|---|---|---|---|
| K1 hero | rail, 44 | rail, 44. At 820, `.hero-knot` centre x ≈ 50, `h1` at 77: body ≈ 28–72 is too close, so it **slides up** (rule below). | rail, 40, **slides up** above the `h1` (centre ≈ 112 at 390; the `h1` starts at 152). |
| D1 + K2 | detour left of the photo, K2 48 | **kept**: the photo is at x 432–784 and the zone x 80–408 is free → leg x ≈ 400, K2 48 | **collapses**: the photo is full width. K2 is tied **on the rail** at the photo's mid-height, S 40 (body ≈ 16–52; photo at 64 → ≥ 8 px picture clearance ✓) |
| D2 pillars | enclose | **collapses** (the pillars stack) | **collapses** |
| steps | existing hold | existing | existing |
| K3 cqr | figure-eight in the gap | figure-eight in the gap (gap ≈ 180, `#knot-cqr` centre x ≈ 390) | figure-eight in the gap (`#knot-cqr` centre x ≈ 199, body ±≈ 24 px) |
| D3 contact photo | detour left of the photo | **collapses** (the photo starts at the text column) | **collapses** |
| K4 button | overhand 40 left of the button | overhand 40, centre ≈ `btn.l − 24 − 12` ≈ 50 (on the rail) | overhand 40, centre ≈ 34 (on the rail; body ≈ 16–52, ≥ 8 px from the viewport edge ✓, 24 px from the button ✓) |
| K5 end | stopper 40 | stopper 40 | stopper 40 |

**Knot slide rule** (any knot that sits on the rail): if the knot fails its clearance, move its centre up the rail
in 8 px steps, up to 120 px, then down, up to 120 px. Take the first position that passes. If none passes, draw no
knot: the line passes straight through and the icon (if any) is shown as a bead. Knot sizes never go below 40 px.

**Resize and language:** `build()` already runs on `resize`, `load`, `fonts.ready` and the body's `ResizeObserver`.
**Add `document.addEventListener("fildevie:locale-changed", scheduleBuild)`** (fired by `scripts/i18n.js:131`). A
language swap can move boxes without changing the body's height, and the `ResizeObserver` would then miss it.
Every value above is recomputed from boxes on each build.

---

## 6. HTML attribute API

This extends the existing `data-thread*` scheme. Glide adds the attributes to `index.html`; the copy is untouched.

### New kind: `data-thread="around"`, on the element to go round

| Attribute | Values (default) | Meaning |
|---|---|---|
| `data-thread="around"` | | The line leaves the rail and goes round this element's box, then returns. |
| `data-thread-side` | `left` (default) · `right` · `enclose` | `left`/`right`: a vertical leg along that side. `enclose`: over the top left → right, down the right, back under right → left (D2). |
| `data-thread-clear` | px, default `28`, never < 24 | Gap from the element's box to the leg or run. |
| `data-thread-min` | px, default `1024` | Minimum `root.clientWidth` to draw the detour; below it the element is ignored (or its knot falls back, see below). |
| `data-thread-tie` | `overhand` · `figure8` (none) | Tie a knot on the side leg at the element's mid-height. The element is the tie target. |
| `data-thread-knot-size` | px 40–70, default `48` | S at ≥ `data-thread-min`. |
| `data-thread-knot-size-narrow` | px 40–70 (none) | S below `data-thread-min`. |
| `data-thread-tie-narrow` | `rail` · `none` (default `none`) | Below `data-thread-min`: tie the knot on the rail at the element's mid-height (`rail`), or drop it. |

### Additions to existing kinds

| On | Attribute | Meaning |
|---|---|---|
| `data-thread="knot"` | `data-thread-tie="overhand"\|"figure8"` + `data-thread-knot-size` (+ `-narrow`) | The line ties that glyph centred on this element; the element's `<g>` is hidden under `html.thread-live`. With `data-thread-span`, K3's size comes from the span (§3) and the attribute is a maximum. |
| `data-thread="knot"` | `data-thread-bead` | Hide the icon's path under `html.thread-live`; keep its circle. Tie, glow and tug unchanged. |
| `data-thread="wrap"` | `data-thread-tie="overhand"` + `data-thread-knot-size` | Close the wrap with that glyph left of the button (§3 K4). |
| `data-thread="end"` | `data-thread-tie="overhand"` + `data-thread-knot-size` | Stopper knot centred on the end anchor, then a 12·k px tail. |

### Exact markup changes

```html
<!-- hero -->           <svg class="hero-knot" … data-thread="knot" data-thread-tie="overhand" data-thread-knot-size="44" data-thread-knot-size-narrow="40">
<!-- section labels --> <svg class="knot" … data-thread="knot" data-thread-bead>          (nathalie, piliers, souhaits, rituels, boutique)
                        <svg class="at-knot" … data-thread="knot" data-thread-bead>
<!-- nathalie -->       <figure class="nat-photo" … data-thread="around" data-thread-side="left" data-thread-clear="8"
                                data-thread-min="768" data-thread-tie="overhand" data-thread-knot-size="48"
                                data-thread-knot-size-narrow="40" data-thread-tie-narrow="rail">
<!-- piliers -->        <ol class="pil-list" data-thread="around" data-thread-side="enclose" data-thread-clear="40">
<!-- ce qui reste -->   <svg class="cqr-knot" id="knot-cqr" … data-thread="knot" data-thread-span=".cqr-tie" data-thread-tie="figure8" data-thread-knot-size="64">
<!-- contact photo -->  <div class="ct-photo" … data-thread="around" data-thread-side="left" data-thread-clear="28">
<!-- send button -->    <span class="ct-tie" data-thread="wrap" data-thread-tie="overhand" data-thread-knot-size="40">
<!-- footer -->         <svg class="ft-knot" … data-thread="end" data-thread-tie="overhand" data-thread-knot-size="40">
```

For `.nat-photo`, `data-thread-clear="8"` is measured from the **knot body**, not the leg (picture clearance, §3 K2).
For `.pil-list`, the enclosed box is the **union of its `li` boxes** (the `li` overflow the `ol` by ≈ 12 px); the bottom
run uses `min(clear, gap/2)` as in §2.

### Clearance check (in `build()`, reads happen with the other reads)

- **Obstacles** = in the same `<section>` as the anchor, every visible box of
  `h1,h2,h3,p,li,blockquote,figcaption,label,input,textarea,select,button,a` (text, 24 px) and of
  `figure,[data-slot="photo"]` (pictures, 8 px). Inside an `around` element, use only the element's own box, as a
  picture or text as it is.
- For every sample of a detour or knot: the distance to each obstacle box is ≥ its clearance, and `8 ≤ x ≤ W − 8`.
  Use point-to-box distance; ≈ 100 samples × ≈ 30 boxes per anchor is negligible, and it runs only in `build()`.
- On failure: a detour collapses to the rail (its knot follows `data-thread-tie-narrow`), a rail knot slides (§5),
  and K3 shrinks, then becomes an overhand, then the plain crossing (§3).
- In `?fil` (or a `?fil=debug` variant if you like), log one line per collapsed item, so Gauge can see why.

### Interaction rules for the new geometry

- **Sway:** `pluck()` returns if `i0…i1` overlaps any knot's samples (same test as the loop's). Knots are rigid;
  detour legs and runs sway like the rail.
- **Glow:** unchanged, on icons only (`svg[data-knot]`); line-drawn knots have no glow (no filter anywhere on the page
  SVG or its children).
- **Interruption:** scrolling back up un-draws knots and detours (`drawn` already follows the reader); tie state goes
  back to `waiting`; the cinch plays **once per page view** (reuse `tugged`). A `build()` during a cinch ends it
  (`scale = 1`), like `endSway()`. A jump (anchor link) ties everything it passes, without cinching off-screen knots.
- **Repeat visits:** same seeded `jitter`, so the same route every time.

---

## 7. What must not change

- **Reading line and drawing:** `READ = 0.6`, the opening `arrive` (1.6 s `easeArrive`), the page end tying
  everything (`sy + vh ≥ docH − 2`).
- **Ties and followers:** `data-knot="waiting|tied"`, the one-time tug (`thread-tie`, 700 ms
  `cubic-bezier(.34,1.3,.64,1)`), `data-fade-after`. **`id="knot-cqr"` stays** on the element that is K3's tie target.
- **Sway and pluck:** spring constants (`OMEGA`, `ZETA`, `V_MAX`, `SWAY_PEAK`, `SWAY_R`), the proximity grid, touch pluck.
- **The message pulse:** `fildevie:message-sent` → the light leaves K4's tie and travels to the page top in
  `PULSE_MS` 4000 with `easePulse`. The path is longer now (≈ +3 000 px at 1280), so the light moves faster; that is
  accepted: the duration is the token. It runs through the knots' loops, which is welcome.
- **The loop round the button:** untwists after the pulse leaves (900 ms `easeLoop`) and ties again on
  `fildevie:message-reset`. K4's glyph is inside the loop's stretch, so the knot undoes and reties with it. Keep
  `sentFloor`, `formGone()`.
- **`?fil`:** whole route, all knots and detours, still.
- **Reduced motion (live switch included):** `still = true` → full route with every knot and detour, no `arrive`, no
  sway, no pulse, no cinch, no tug. Switching to reduce mid-cinch ends it at `scale = 1`. The route geometry does
  **not** depend on motion mode.
- **No JS:** the per-section fallback threads and the knot glyphs are untouched; every new rule is scoped to
  `html.thread-live`.
- **Performance:** frames never read layout (all boxes in `build()`); no filter on `.page-thread` or anything inside
  it; no new dependency; one rAF clock (cinch frames join `tick()` and keep it awake only while a cinch runs).
- **`FDV.rebuildThread`** after the shop renders.

---

## Feel check (what code can't settle; Gauge, scrub these)

1. **K3 at 1280:** scroll slowly through "Ce qui reste". The figure-eight should read as *being tied* (slow in,
   crossing, slow close, one small pull). It should not read as a drawing appearing. If it feels rushed, raise
   `KNOT_PRE` to 0.20 before touching anything else.
2. **D2:** the run over the pillars should feel like one pull across, not a sprint: at 1280 × 800 it draws at
   ≈ 2.2 px of line per px of scroll, and the tip must never leave the screen (watch the top run near 10 % and the
   catch-up near 95 %). If it still feels hurried, lower `DETOUR_RATE` only on a viewport ≥ 1000 px tall, where the
   band allows it; at 800 the band, not the token, sets the pace. The ramps in and out should be felt as the line
   leaning ahead and then settling, with no step in speed.
3. **The cinch** at 0.25× speed (DevTools animation speed won't slow rAF, so temporarily scale `CINCH_MS`): the legs
   must not move, only the loop.
4. **Language swap FR → NL at 1280:** D2's bottom run must sit between the pillars and the manifesto in both. In NL
   the gap is 92 px vs 80 in FR.
