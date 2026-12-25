# LearnLattice art direction: "ink + wash"

One illustration language across the whole site, so every picture looks drawn by the same hand in the same lab
notebook. It grows the look the site already has (warm graph paper, Fraunces headings, Caveat notes, washi tape,
offset coloured shadows) and replaces emoji wherever they act as icons.

**See the whole family:** `/review/art/` (private, noindex): every icon and illustration, light and dark side by side.

![The four reference illustrations, light and dark](art/reference-spots.jpg)

*Reference set (`art/spots/`): mathematics, geometry, chemistry, labs. Match these.*

## The look in one sentence

A confident dark ink line (slightly wobbly, drawn twice, round caps) over flat watercolour washes that sit a little
off-register from the line, plus a few white highlights and dots. Colourful but calm: 2 to 3 wash colours per piece,
lots of paper showing.

![Do and don't](art/do-dont.png)

| Do | Don't |
|---|---|
| One bold, continuous outline per object; details in thinner single strokes | Hairline-only drawings, hatching, sketchy multi-stroke scribbles |
| 2-3 washes per piece, the subject colour first | Rainbow pieces, every object a different colour |
| Washes offset down-left so a sliver of paper shows inside the line | Washes exactly inside the line (flat clip art) or drifting far outside |
| Paper showing: glass, cards and sky stay mostly unpainted | Painted backgrounds, gradients, drop shadows, glows |
| Simple real objects (flask, protractor, microscope) in a believable arrangement | Faces, characters, logos, text, digits, emoji |
| Animation that a glance can miss (a bubble rising, a compass swaying) | Spinning, bouncing, anything that loops faster than ~3 s |

## The system

| Piece | Where | Made by |
|---|---|---|
| Icon sources (48x48) | `art/icons/*.py` (`science`, `maths`, `objects`, `ui`) | you |
| Icon sprites | `static/icons/v/core.svg` (menu icons), `static/icons/v/<id>.svg` (one per icon), `static/icons/ink.svg` (all, for scripts), `data/ink.json` | `python3 tools/gen_ink.py` |
| Spot sources | `art/spots/<name>.py` (320x240 default) | you |
| Spot partials | `layouts/partials/art/<name>.html` | `python3 tools/gen_ink.py` |
| Page pictures | `art/pages/maths.py`, `science.py` (shared parts in `_kit.py`) make `layouts/partials/page-art/<page slug>.html` | you, then `python3 tools/gen_ink.py --only pages` |
| Render a spot | `layouts/partials/art.html` | |
| Render an icon | `layouts/partials/icon.html` (unchanged API; legacy emoji map still works) | |
| Palette, dark mode, sizes, animations | `static/css/art.css` (per page, linked by `art.html`) | |
| Checks | `tools/check_art.py`, `tests/art.test.py` (CI) | |

Never edit generated files by hand: CI fails when they differ from `art/`.

### Calls

```go-html-template
{{ partial "art.html" (dict "name" "geometry" "page" .) }}                       {{/* decorative: aria-hidden */}}
{{ partial "art.html" (dict "name" "labs" "class" "art-md art-center" "title" "A school lab bench" "page" .) }}
{{ partial "icon.html" "flask" }}
{{ partial "icon.html" (dict "name" "flask" "class" "wash-amber") }}            {{/* needs art.css on the page */}}
```

- `name` (required): a file in `layouts/partials/art/`. A missing name is a build error.
- `class`: `art-sm` (160 px), `art-md` (240 px), `art-lg` (420 px), `art-center`, or your own. Default max 320 px,
  fluid below that.
- `title`: only when the picture carries meaning; it becomes `role="img"` + `<title>`. Otherwise the art is
  `aria-hidden="true"`. Never put the title text inside the drawing.
- **Several spots on one page** (hub tiles, galleries): `{{ partial "art-use.html" (dict "name" "number" "page" .) }}`
  takes the same arguments but draws the spot with `<use>` from a small fingerprinted file (`/art/<name>.<hash>.svg`,
  built by Hugo from the same partial), so the page stays inside its HTML budget. One hero picture: use `art.html`.
- **Subjects and maths branches**: `partial "subject-art.html" "Earth Science"` returns the spot's name for a subject key or
  title (`number-sense` -> `number`, `Statistics & Probability` -> `statistics`), or "" when there is none. The
  worksheet branches name theirs in `data/worksheet_branches.yaml` (`art:`).
- `page`: pass the page so `static/css/art.css` is linked once (non-blocking on pages with critical CSS). A layout
  can put `{{ partial "art-css.html" . }}` in its `head` block instead.
- Icons colour themselves from context: ink = `color` (default `--ink-pen`), wash = `--icon-wash`, else
  `--icon-accent`, else the ink colour at 26 % (`--icon-wash-o`). Set `--icon-accent` to the subject colour and the
  icon becomes a two-tone subject icon. Icons do not need `art.css`.
- Icon URLs: `{{ partial "icon.html" "beaker" }}` for a whole icon, or `<use href="{{ partialCached "icon-href.html" $id $id }}">`
  in hand-written markup. Never type `/icons/ink.svg#...` in a layout: that loads the 300 KB sprite with every icon;
  icon-href gives the menu's shared sprite or the icon's own small file, content-versioned and cached for a year.

## How to draw for LearnLattice

You draw **clean geometry**; `tools/gen_ink.py` adds the hand (seeded wobble, double pass, run-on ends,
off-register wash). Each shape's wobble is seeded from the art's name and that shape's own coordinates, so editing one
shape never changes the others, and two agents drawing the same thing get the same line.

### Three steps: a new spot illustration

1. Create `art/spots/<name>.py` with `SIZE = (320, 240)` and `def draw(a):` (copy `art/spots/chemistry.py`).
2. `python3 tools/gen_ink.py --only <name>` and look at it: `/review/art/` (hugo server) in light AND dark.
3. `python3 tools/check_art.py`, then use it: `{{ partial "art.html" (dict "name" "<name>" "page" .) }}`.

### Three steps: a new icon

1. Add `def <id>(a):` to the right file in `art/icons/` and list it in that file's `ICONS` dict. 48x48 canvas, keep
   ink inside 4..44.
2. `python3 tools/gen_ink.py --only icons`, check it at `/review/art/#icons` at 20, 28, 40 px, light and dark.
3. Use `{{ partial "icon.html" "<id>" }}`. If it replaces an emoji, update the baseline:
   `python3 tools/check_art.py --update-baseline`.

### Buttons

One family on every page: a pill with a 2 px ink edge and a hard 4 px shadow, no gradients. The main button is solid ink with a pink
shadow on hubs and solid subject colour with a yellow shadow on tasks and labs; every other button is white. On hover it lifts 2 px towards
the top left. Small labels above a title are white pills, never gradient ones.

### Add a picture for one page

Every resource page without a `summary_card` opens on `resource-hero.html`, which shows that page's own picture. Draw
what is in the task: its shapes, its numbers, its story (the Painting the Cube page shows a 3 by 3 by 3 painted cube).

1. Write `def name(a):` in `art/pages/maths.py` or `science.py` and add `"page-slug": name` to `PAGES`.
2. `python3 tools/gen_ink.py --only page:<slug>`, then look at it in light and dark.
3. `python3 tools/check_art.py` fails when a page has no picture, a picture has no page, or one is over 14 KB.

**On cards.** `gen_ink.py` also writes each page picture standing still, as `assets/page-art/<slug>.svg`. Cards on the grade
pages, the subject pages' Start here, the Students page and the resource listings show it (`layouts/partials/pick-pic.html`, `page-pic.html`).
A task whose page opens on an interactive can have a picture for its cards only: add it to `CARDS` in `art/pages/cards.py`
(worksheet generators are named `ws-` and the last part of their address). Without one, a card falls back to its scene.

**Make it move (optional).** Every page picture draws itself once (`layouts/partials/page-art-motion.html`). To show the
idea as well, wrap the part that matters: `with a.move("from", x=-88, y=34, o=0):`. Draw the part in its **final** place, so
the still picture is right for print and for people who turn motion off. Kinds: from, to, swing, spin, beat, pluck, trace,
turn (settings in the `move` docstring in `tools/gen_ink.py`). Keep `dl + du x n` under 5 seconds, and use true motion: the
long pendulum swings more slowly, a bounce half as high takes less time.

Dots in page pictures sit exactly on the point you give (`true_dots`), so plotted points land on their lines.

### The DSL (full reference: docstring at the top of `tools/gen_ink.py`)

Shapes: `line(x1,y1,x2,y2)`, `poly(points, closed=False)`, `curve(points, closed=False)` (smooth spline through the
points: liquids, leaves, blobs), `rect(x,y,w,h,r=0)`, `circle(cx,cy,r)`, `ellipse(cx,cy,rx,ry,rot=0)`,
`arc(cx,cy,r,a0,a1)` (degrees, 0 = east, 90 = down), `path("M L H V C Q Z")` (absolute only), `pts(shape)`.

Layers (paint order is fixed: paper, under-washes, washes, accents, highlights, ink, dots; groups last):

| Call | Use for |
|---|---|
| `a.wash(shape, tone, dx=, dy=, o=, under=, j=)` | colour fills. `under=True` = offset coloured shadow behind a card; `j=0.5` for thin bands |
| `a.ink(shape, w="main")` | outlines. `bold`/`main` are drawn twice, `fine`/`hair` once |
| `a.accent(shape, tone, w="fine")` | coloured lines: liquid surface, a plotted curve, angle marks |
| `a.hl(shape, w="hl")` | white glints on glass and plastic (1-2 per object) |
| `a.dot(x, y, r, tone="ink")` | vertices, pins, bubbles' glints (`"hl"`), plotted points (a tone) |
| `a.paper(shape)` | opaque paper fill: a card that must hide what is behind it |
| `with a.group("art-bubble art-d1"):` | idle animation group (see Animation) |

### The numbers (spot, viewBox 320x240; icon, 48x48)

| | Spot | Icon |
|---|---|---|
| `bold` (main outline of the hero object) | 3.0 | 2.4 |
| `main` (every other object outline) | 2.4 | 2.0 |
| `fine` (details: graduations, knobs, legs) | 1.6 | 1.4 |
| `hair` (ticks, grid, tiny marks) | 1.1 | 1.0 |
| `hl` (highlight) | 2.2 | 1.5 |
| Second pass width | 0.5 x first | 0.55 x first |
| Wobble (max sideways) | 0.75 | 0.45 |
| Wobble wavelengths | 110 and 46 | 26 and 9 |
| Second pass drift | up to 0.9 | up to 0.45 |
| Run-on past open ends | up to 2.2 | up to 0.9 |
| Wash offset (dx, dy) | (-3.5, +2.8): down-left | (-1.3, +1.3): down-left |
| Wash edge wobble | 2.2 | 0.7 |
| Size budget | 14 KB per `<svg>` | 2.5 KB per symbol |

Use the named weights, not numbers. Narrow parts (compass legs, pencils, tubes) take a smaller wash offset:
`dx=-1.8, dy=1.5`. A card's offset coloured shadow: `a.wash(card, "blue", dx=7, dy=7, under=True)` then `a.paper(card)`.

### Palette tokens (`static/css/art.css`, light / dark)

Tones: `blue purple green pink indigo amber orange teal brown yellow red slate`. Each has a wash
(`--wash-<tone>`, soft, multiplied on paper in light mode; deeper and lower lightness in dark so it glows softly) and
an accent ink (`--wash-<tone>-ink`, full strength, used by `accent()` and coloured dots). Plus `--art-ink`
(= `--ink-pen`), `--art-paper` (= `--paper`), `--art-hl` (highlight), `--wash-o` (wash opacity: .9 light, .86 dark).
Colours are written **only** in `art.css`; art files use the variables (CI enforces it).
Washes carry **no pen edge**: `gen_ink.py` writes them with `stroke:none` (the ink layer is the only outline), so the
off-register sliver of paper reads as watercolour, not as a second, thinner contour. In dark mode the warm tones
(yellow, amber, brown, orange) are kept a little lighter and redder, or the green-black paper turns them olive and muddy.

Subject colour first, then one or two supporting tones:

| Subject | Lead wash | Good partners |
|---|---|---|
| Maths (general) | blue | purple, yellow |
| Algebra | purple | blue, pink |
| Geometry | green | yellow, blue |
| Statistics | pink | blue, yellow |
| Physics | indigo / blue | yellow |
| Chemistry | amber / orange | teal, pink |
| Biology | green | pink, yellow |
| Ecology | teal | green, brown |
| Earth science | brown | teal, blue |
| Space | indigo | yellow |
| EAL | teal | yellow, pink |
| Labs (all sciences) | brown (bench) | blue, pink |

### Composition rules

1. **One hero object**, 50-65 % of the canvas height, drawn `bold`; 1-3 supporting objects in `main`.
2. **Ground it**: objects stand on a short bench line (`fine`, broken into 2 pieces) or a card; nothing floats
   except deliberate small signs/sparkles.
3. **Paper showing**: at most ~35 % of the canvas carries wash. Glass is mostly unpainted, with a liquid wash.
4. **2-3 wash tones**, plus accent lines/dots from the same tones. The labs scene uses 3 (brown, blue, pink).
5. **Margins**: keep ink 8+ units inside the viewBox (16+ for anything that animates).
6. **Highlights**: 1-2 white strokes per glass or plastic object, on the left, following its form.
7. **No text, digits, faces, logos or emoji.** Maths signs (+, x, =) are drawn as strokes, sparingly.
8. **Check both modes** at 320 px and at 160 px (`art-sm`); if a detail vanishes at 160 px, drop it.
9. Icons: one object, centred, ink within 4..44, one wash shape (or a few small ones), readable at 20 px.

### Animation (`static/css/art.css`)

Wrap layers in `with a.group("<class>", origin=(x, y)):`. Classes: `art-float` (up 4 px, 5.5 s), `art-sway`
(+/-2.5 deg about `origin`, 6 s), `art-bubble` (rise 22 px and fade, 3.6 s; add `art-d1`/`art-d2`/`art-d3` to stagger),
`art-orbit` (360 deg about `origin`, 6 s), `art-pulse` (opacity, 3.2 s), `art-blink` (4.8 s). At most one moving idea
per piece. All of it stops under `prefers-reduced-motion`.

## Rules CI enforces (`tools/check_art.py`)

Generated art current; every icon/spot has a viewBox, uses currentColor and wash variables, no hard-coded colours, no
`<text>`, within budget; all 63 original icon ids exist; every icon/art reference in layouts, content `art_icon`, and
`hugo.toml` resolves; emoji used as icons may only decrease (`tools/check_art_baseline.yaml`; rule text in
`tools/README-checks.md`).

## Resource card art and the resource page hero

**Listing cards** (`layouts/partials/resource-card.html`: /assessment/, tags, resource types, year levels, global
contexts, key concepts, topic pages) show a small ink + wash scene, never a pattern, and never text on the picture:
type, formula and title are HTML in the card body. `python3 tools/gen_card_art.py` draws one scene per subject +
icon set (the hero icon on a puddle of the lead wash, 1-2 companions on a bench line) into `assets/card-art/<key>.svg`
and maps each resource in `data/card_art.yaml`; the card draws it with `<use>` (`partial card-art-use.html`), so a
listing of 100 cards stays inside its HTML budget. A layout that shows cards links `art.css` in its head
(`{{ define "head" }}{{ partial "art-css.html" . }}{{ end }}`). Override the guess in front matter:

```yaml
card_art:
  subject: chemistry              # a TONES key in tools/gen_covers.py
  icons: [flask, testtube, atom]  # 1-3 sprite ids, the first is the hero
```

Re-run the tool after adding or retitling a resource (CI: `gen_card_art.py --check`).

**Resource pages** without a `summary_card` open on the same card as the packs (`partials/resource-hero.html`, styles in
`static/css/pack-card.css`): chips, title, lede, the pack buttons, and the subject's spot (or maths branch spot) in a
washi-taped figure. The content below is unchanged.

## Blog covers and share cards

**Blog covers** (`tools/gen_covers.py`): every post gets a 3:1 cover in this hand, made from its front matter, with the
title left as real HTML text.

```yaml
cover:
  subject: chemistry              # sets the 2-3 washes (TONES in tools/gen_covers.py)
  icons: [flask, funnel, magnet]  # 1-3 sprite ids; the first is the hero
  layout: card                    # optional: card | note | trio (default picked from the slug)
```

No `cover:`? The subject and icons are guessed from the tags and title, so a new post still gets one. Run
`python3 tools/gen_covers.py`; it writes `layouts/partials/covers/<slug>.html` (inline, follows dark mode),
`static/img/blog/<slug>.svg` (standalone, for feeds) and `data/blog_covers.yaml` (the blog list's card icons). Pages
show covers with `{{ partial "blog-cover.html" (dict "page" .) }}`: the post header and the blog list hero.

**Share cards** (`tools/gen_og.py`): 1200x630 PNG Open Graph images for the home page, hubs and the worksheet
generators, listed in `data/og_cards.yaml` (kicker, title, subject, and a spot or 1-3 icons). The title is set in
Fraunces, the kicker in Caveat, on graph paper, beside an ink + wash illustration; Playwright renders it, Pillow keeps
it under 120 KB. `seo.html` picks the card by URL (`prefix: true` covers every page below a path). After editing the
list or any art they use: `python3 tools/gen_og.py`. CI runs `--check` for both tools (no browser needed).
**Favicons and app icons** (`tools/gen_favicons.py`): the lattice logo in the brand blue on paper. `favicon.svg`
follows the browser's light/dark scheme; `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), `icon-192.png`,
`icon-512.png` (also the maskable icon) and `site.webmanifest` are drawn from the same SVG. Standalone pages link
`/favicon.svg`, `/favicon.ico` and `/apple-touch-icon.png` like baseof.html. CI runs `--check`.

**EAL unit icons**: `partial "eal/unit-icon.html"` maps a unit id to its ink icon (the emoji in `data/eal/units.yaml`
stay because the EAL Word packs hash every unit field).

## Ornaments: the delight layer

Small pieces in the same hand that decorate the page around the content. **Restraint is the point**: at most one
divider between big sections, one arrow per page, one corner doodle per group of cards, one or two marked words per
article. Never on worksheets, print, forms or inside tools. See them all, light and dark: `/review/ornaments/`.

| Ornament | Call | Where it is used now |
|---|---|---|
| Wavy rule | `{{ partial "orn.html" (dict "name" "rule-wave" "tone" "green" "page" .) }}` or `{{< divider >}}` | blog posts (before Share), generators (before Worked examples, branch colour, `"lite" true`) |
| Dotted path | `(dict "name" "rule-dots" ...)` or `{{< divider "dots" "pink" >}}` | labs hub (before "Built for real lessons"), hub pages (before Share) |
| Word marks | `{{< mark >}}word{{< /mark >}}` (highlighter), `{{< mark "underline" "pink" >}}`, `{{< mark "circle" >}}` | one blog post (command terms) |
| Bullets | class `orn-list` on a container: its direct `ul` lists get a wash dot with an inked tick (3 tones in turn) | blog post bodies |
| Arrow doodle | `(dict "name" "arrow" "class" "orn-flip" ...)` (`orn-flip` mirrors it) | labs hub "Find a lab" (desktop only) |
| Corner doodle | `(dict "name" "corner" ...)` inside a card with `position: relative` (class `orn-has-corner`) | labs hub "Support the labs" card |
| Spinner | `(dict "name" "spinner" ...)`; turns at 1.6 s, only a slow fade under reduced motion | /browse/ while every resource loads |
| Washi tape | `<span class="orn-tape orn-tape--stripes orn-tone-pink"></span>` (`--dots`, `--grid`, `--left`, `--right`) | pack idea diagram |
| Sticky note | `<div class="orn-note orn-tone-blue">` (`orn-note--tilt-r`) | available; not placed yet |
| Footer flourish | `(dict "name" "flourish" "width" 76)` (no page: ink + heart, needs no stylesheet) | every page's footer |

- Sources: `art/spots/orn-*.py` (drawn small so they show near 1:1 and keep the house line weight); generated with
  `python3 tools/gen_ink.py --only orn-<name>` into `layouts/partials/art/orn-*.html` like any spot (so CI checks them).
  Render them with `partial "orn.html"`, never `art.html`: it adds width/height (no layout jump before CSS), the tone
  class and `aria-hidden`, and links `art.css` + `static/css/art-ornaments.css` once (never critical CSS).
- Budgets: generator pages sit at their CSS budget, so they use `"lite" true` (only art.css; size and tone inline).
  Pack pages sit at their HTML budget: only the tape there (no arrow).
- Tone: ornaments are drawn in `blue`; `orn-tone-<tone>` swaps it (and colours tape and notes). Use the subject colour.
- Word marks stretch to the word (`preserveAspectRatio="none"`) with `vector-effect: non-scaling-stroke`, so the
  pen width stays even. Like every wash, the highlighter has no pen edge.
- Bullets are a CSS mask made from `orn-bullet`'s ink: after redrawing it run `python3 tools/orn_masks.py`
  (`tests/ornaments.test.py` fails while it is stale).

## Standalone pages

Hand-written pages in `static/` (interactives, games, worked examples, explainers, handouts) are copied into the
build as they are, so they cannot use the layouts. The **standalone kit** gives them the site's look in a few lines:

| Piece | File |
|---|---|
| Fonts (Fraunces, Atkinson Hyperlegible, Caveat, JetBrains Mono), tokens light + dark, header bar, footer, buttons, cards, inputs, tabs, notes, icon sizes, spot slot, the shared explainer widgets (`.ll-tabs`, `.ll-q`, `.ll-vt`, `.ll-dyk`), embed mode, print | `static/css/standalone.css` |
| Dark mode (same choice as the site: `html.dark`, `localStorage["ll-dark"]`; follows other tabs and the host page when embedded), `lls:theme` event and `LLS.color()` for canvases, light print | `static/js/standalone.js` |
| Fills the shell markers, inlines spot art, writes every `?v=` | `python3 tools/standalone.py` (`--check` in CI) |

### Copy-paste

```html
<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page title | LearnLattice</title>
<!--lls-head--><!--/lls-head-->                      <!-- add art="1" when the page has a spot slot -->
<style>/* page CSS: use the tokens below, never hex colours for paper, ink or accents */</style>
</head><body class="lls">
<!--lls-bar hub="/students/help/" label="Student help"--><!--/lls-bar-->
<main id="main" class="lls-main"><div class="lls-wrap">
  <header class="lls-head">
    <svg class="ink-icon lls-head-icon lls-tone-green" aria-hidden="true" focusable="false"><use href="/icons/v/cell.svg#cell"></use></svg>
    <div><p class="lls-kicker">Biology explainer</p><h1 class="lls-title">Inside a cell</h1><p class="lls-lead">One line on what to do.</p></div>
  </header>
  ...
</div></main>
<!--lls-foot hub="/students/help/" label="Student help"--><!--/lls-foot-->
</body></html>
```

Then run `python3 tools/standalone.py`: it fills the markers (head links and the dark-mode script, the header bar with
logo, hub link and dark toggle, the footer line) and versions every `/css/`, `/js/` and `/icons/v/` URL in the page.
Run it again whenever the kit, `art.css` or an icon changes. `hub`/`label` name the page the reader came from (a maths
branch, `/students/help/`, `/games/`...).

### Tokens (use these; the kit sets light and dark values)

`--paper` page, `--paper-deep` footer and quiet panels, `--card` cards and inputs, `--ink` text and outlines,
`--ink-muted` secondary text, `--rule` / `--rule-strong` borders, `--accent` (the site blue) with `--on-accent` for text
on it and `--accent-wash` for a tint, `--good` / `--bad` / `--amber` / `--purple` / `--pink` / `--blue` / `--green` /
`--teal` / `--orange` and their `-wash` tints, `--note` (sticky-note yellow), `--font`, `--serif`, `--hand`, `--mono`.
Washes for icons: `--wash-<tone>`. Never paint text in a bright hue on paper: use the token (they pass 4.5:1 in both modes).

### Components

- Buttons: `.lls-btn` (paper, ink outline, offset blue shadow), `.lls-btn--primary` (ink fill), `.lls-btn--quiet`.
- Cards: `.lls-card` (`--card-accent` changes the shadow colour), `.lls-card--flat`. Sticky note: `.lls-note`.
- Tabs: `.lls-tabs` > `button.lls-tab[aria-selected]` (or `.on`). Chips: `.lls-chip`. Inputs are styled inside `.lls`.
- Heading: `.lls-head` (`--center` for centred pages), `.lls-kicker` (Caveat), `.lls-title`, `.lls-lead`.
- Ink icons: `<svg class="ink-icon" aria-hidden="true" focusable="false"><use href="/icons/v/<id>.svg#<id>"></use></svg>`;
  sizes `lls-i-sm`, `lls-i-lg`, `lls-head-icon`; `lls-tone-<tone>` gives the two-tone subject wash. Scripts that build
  icons write the same URL with the `?v=` the tool stamped (copy it from the page's own markup).
- Spot art: `<div class="lls-spot"><!--lls-spot labs class="art-sm"--><!--/lls-spot--></div>` (any name in
  `layouts/partials/art/`; `title="..."` when the picture carries meaning) and `art="1"` on `lls-head`.
- Canvas drawings: read colours with `LLS.color("--ink")` when drawing, and redraw on `LLS.onTheme(fn)`.
- `.lls-noprint` hides a block on paper; `.lls-print-only` shows one only on paper. `.lls-sr` is screen-reader text.
- Embedded in an iframe (the `/students/...` tool pages) or opened with `?embed=1`, the bar and footer hide themselves.

### Games

The staged games in `static/games/` also link `/css/game-shell.css` after their own `<style>` and put `gs` on
`<body class="lls gs">` with `style="--g:var(--teal)"` (the subject tone). It styles the shared game chrome (title strip
with score, stage progress, stage and question cards, `.btn` / `.btn-go`, answer options, feedback, results, stars as
ink icons) in the kit look. Hub thumbnails in `static/img/games/<slug>.webp` (900 x 568) are mid-game screenshots of the
light page without the bar and footer, taken at 800 x 505 CSS px and 2x.

### Rules

Emoji never act as icons (use the sprite); no Google Fonts or other font families; no gradients, glows or neon on
navy: flat paper, ink outlines, offset coloured shadows. A game may keep its own playful palette **inside its play
area** (the board or canvas), but the chrome around it (header, buttons, panels, text) uses the kit. Check light and
dark at 1440 and 390 px with no horizontal scroll, and play the page through after a change.

## Warm-up games (`static/games/`)

- **Start screen.** Every game except Factor Frenzy opens on its own picture, name, one line, stages and a Play button. The words are in `data/game_covers.yaml`, the picture in `art/pages/games.py`; `python3 tools/standalone.py` writes both into the game between the `lls-cover` markers. The `/games/` page and every card use the same words and picture.
- **Shared look:** `static/css/game-shell.css` (`.gs` quiz games, `.gx` games with their own board, `.rv` the two review games). Each page sets `--g` (ink tone) and `--gw` (wash) on the body. No words under 13 px, answers at least 50 px tall, the button family above.
- **Shared feel:** `static/js/game-feel.js`: a small burst for a right answer, a shower for a stage with at least half right, dots for "Question 2 of 6". Nothing flies with "reduce motion". It only watches the page, so a game must keep its class names (`.fb-ok`, `.sd`, `.results`...).
- **Movement carries the idea:** particles that shake, slide or fly; a circuit that lights only if it works; a flag that makes the move; a tank where the thing floats or sinks. It plays after the answer whenever it would give the answer away.
- **No emoji.** Living things for food chains are drawn once in `art/pages/games.py` and shown by name from `static/icons/v/organisms.svg#rabbit`.
- **Rules a test guards** (`tests/games.test.py`): the right answer is never always first, every "put in order" question can be right, and the cell quiz never names the glowing part.
