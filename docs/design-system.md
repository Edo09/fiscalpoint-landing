# FiscalPoint — design system

How the site looks and why (2026-12): the home page, the blog, the 404, and the header and
footer every page shares. Values live in `src/styles.css` (tokens, keys, sheets, header,
footer), `src/home.css` (the home) and `src/blog.css` (blog, posts, 404). It is the app's
"sheets on a desk" look (the app's `docs/brand-theme.md`), without the app's navy frame.

## Principles

1. **Sheets on a desk.** The page is the app's pale desk tint or white. Whatever matters is a
   white sheet with a navy outline and a hard slate back-sheet, like the app's cards. No colour
   fields, no gradients, no glows, no soft shadows.
2. **Colour lives in objects.** Turquoise is the key you press; slate is the sheet behind.
   Everything else is navy ink on desk or white.
3. **No decoration without a job.** No eyebrows, pills, icon tiles, all-caps labels, arrows on
   links or scroll animations. Numbers appear only where the content really is a sequence (the steps).
4. **Few words.** One short sentence under a heading. Say what the product does, not how good it
   is. Buttons say what happens: "Escríbenos por WhatsApp", "Pedir demo".
5. **Every color has one job** (next table).

## Palette

The logo has three colors. The site uses them like this:

| Color | Hex | Job |
|---|---|---|
| Navy `--navy` | `#16244a` | Text, outlines, rules, key labels |
| Turquoise `--turquoise` | `#19b3c0` | The key you press (fill), link underlines, active chip, text selection. Hover `--turquoise-hover` `#3cc6d1` |
| Desk `--desk` | `#e8eff2` | The page: hero, clients, prices, contact, the whole blog and 404. The app's own desk tint |
| White | `#ffffff` | Sheets, the header and footer, the POS, steps and FAQ bands |
| Ink 2 `--ink-2` | `#4a5878` | Secondary text |
| Line `--line` | `#d3dfe4` | Hairlines |
| Slate `--slate` | `#a9c2ca` | The back-sheet: the logo's back sheet, the same shadow the app uses |

Turquoise is never text on a light surface (2.5:1 on white). The logo gold is not used: the
phone number is navy. There are no other colour tokens: `npm run check:style` fails on any
token that nothing reads and on any `var()` that points at nothing.

```css
:root {
  --navy: #16244a;
  --turquoise: #19b3c0;
  --turquoise-hover: #3cc6d1;
  --desk: #e8eff2;
  --line: #d3dfe4;
  --ink-2: #4a5878;
  --slate: #a9c2ca;
  --font-sans: "Libre Franklin Variable", "Helvetica Neue", Helvetica, "Segoe UI", Arial, system-ui, sans-serif;
  --font-mono: "SF Mono", ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace;
  --section-pad: clamp(64px, 9vw, 112px);
}
```

## Type

One family: **Libre Franklin** (variable weight, self-hosted through
`@fontsource-variable/libre-franklin`, 29 KB for Latin). It is the face of forms and
receipts, which is what this product prints.

| Role | Setting |
|---|---|
| Hero title | 800, `clamp(2.5rem, 5.6vw, 4.25rem)`, line-height 1, tracking −0.028em |
| Section title | 800, `clamp(2.125rem, 4vw, 3.25rem)`, line-height 1.02, tracking −0.024em |
| Blog title, post title | 800, `clamp(2rem, 4vw, 3rem)` / `clamp(2rem, 4.4vw, 2.75rem)`, tracking −0.024em |
| Lead | 400, `clamp(1.125rem, 1.6vw, 1.3125rem)`, `--ink-2` |
| Body, list text | 400, 1.0625–1.1875rem, `--ink-2`; post text is navy at 1.0625–1.125rem / 1.7 |
| Buttons, FAQ questions | 600–700, no tracking |
| Prices | 800, tabular figures |

Headlines use `text-wrap: balance`. Keep "e-CF" in a `.nw` span so it never breaks at the hyphen;
in the blog titles `NoBreak` (`src/blog/NoBreak.tsx`) does it, and `scripts/check-blog.mjs` checks it.

## Page

Order and backgrounds: header (white) → hero (**desk**) → clients (**desk**) → POS (white) →
prices (**desk**) → steps (white) → FAQ (white, hairline above) → contact (**desk**) → footer
(white). Sheets sit on the desk wherever the page allows it; lists and the self-framed POS
dialog sit on white.

- Content width 1120px (`.wrap`), 24px gutters, 20px under 600px.
- Two columns from 900px: copy and image (POS), copy and receipt (prices), sticky title
  and list (steps, FAQ), copy and form (contact).
- The hero is copy and a picture, and the picture is not a screenshot. `HeroVisual.tsx` draws a
  simplified app window as an inline SVG: a four-item menu, a search, the turquoise key, two receipt
  indicators and a bar chart. It is deliberately not the real dashboard (fewer options, fewer cards),
  so it shows what the program is without showing all of it. It is built from the site's own parts
  (navy outline, `--slate` back-sheet, torn-edge receipts, the key) and the page font, so it scales
  sharp and needs no image request. It is `role="img"` with a `<title>`, and every number in it is a
  demo one (RD$ 2,950.00, 1 e-CF), never a client's. Side by side with the copy from 1060px (copy
  34rem, picture 520px at the content width), stacked below that (copy on top, picture under it,
  560px at most). When the app's look changes, redraw it by hand to match. `scripts/check-landing.mjs`
  asserts the inline SVG and that the page neither links nor preloads the dashboard capture.
- The POS image is the payment dialog alone, on a transparent background, with the
  dialog's own outline and slate shadow baked in, so `.pos-shot` adds no frame.
- The POS screenshots are captures of the real app and POS (dev server, fake session, mocked
  API data), so they show the look of the day. Retake them when the app's UI changes
  (`assets-src/fp-pos-cobro.png`), then `npm run optimize:img`. `fp-pos-venta` and `fp-dashboard`
  are generated but not used on the page any more (the hero draws its own picture).
- Clients are a plain grid: 2, 3 or 6 columns, each logo a white tile with a 3px back-sheet. No carousel.
- The blog sits on the desk: breadcrumbs, a title, category chips and a grid of text sheets. A post is
  one white sheet (max 820px) on the desk, with its related posts below it at the full page width.
- The 404 is one sheet on the desk. `scripts/prerender.mjs` also writes it to `dist/404.html` (noindex, no
  canonical, absolute asset URLs), which Vercel serves with a 404 status for any path that matches no file, at any
  depth; without that file a wrong URL got Vercel's own black page. It stays out of the sitemap and of
  `getRoutes()`, and `scripts/check-landing.mjs` checks it.

## Components

- **Keys** (`.btn`). The app's key: 1.5px navy outline and a `0 2px 0` navy edge; on press it
  sinks 2px and the edge goes. 54px high (`.btn-sm`: 44px), 6px radius, 700. `.btn-primary` is
  turquoise with a navy label and is the only main call to action; `.btn-secondary` is white. The
  header button, the scroll-to-top button, the form submit and every call to action are keys.
- **Links.** `.link`: 600, navy, 2px turquoise underline.
- **Focus.** 3px navy ring with 3px offset, on desk and white alike. A focused post card puts the ring around the whole card.
- **Sheets** (`.sheet` and its grouped selectors in `styles.css`). White, 1.5px navy outline, 8px
  radius, back-sheet `box-shadow: var(--back, 5px) var(--back, 5px) 0 var(--slate)`. `--back` is 3px
  on client tiles, 5px on cards, 6px on the form, a post and the 404.
- **Stamp** (`.stamp`). The app's badge: 1.5px outline and text in one colour, 4px radius. Category
  labels and "Error 404".
- **Receipt** (`.receipt`). White, a 1.5px navy outline on top and sides, and a torn bottom edge (an
  inline SVG tooth row stroked in navy, matching the logo's receipt edge) whose back-sheet is a
  drop-shadow that follows the edge. Header with the icon and wordmark, lines with dotted
  leaders and the amount at the right, a dashed rule before the monthly lines, and a solid rule
  before the footer line. Under 480px the dotted leaders go away and "/ mes" moves under the amount.
  The amount is one text node (`RD$ 2,000`). A receipt reads as "pay every line", so the two monthly
  plans (Web App, Integración API) are marked as alternatives: the dashed rule carries "Cada mes" and a
  filled navy stamp "Elige una", and a bordered "o" (`.receipt-or`) sits between the two lines. The price
  copy says the same ("eliges una mensualidad"). `scripts/check-landing.mjs` keeps all three.
- **Steps.** An `<ol>`; the number is a CSS counter set in the title face.
- **FAQ.** Native `<details>`; "+" turns into "−" when open. Every question is also in
  the `FAQPage` JSON-LD, built from the same `FAQS` list in `src/data.ts`.
- **Form fields.** 52px, 1.5px `#7a8b9c` border (3.5:1), navy text, labels above.
- **Category chips.** White with a navy outline at 45%; the active one is turquoise with a full navy outline. 40px high, 6px radius.
- **Post cards.** A sheet with a stamp, a title (the title link stretches over the whole card), a
  description and a date and reading-time row under a hairline. No cover image: the covers are still
  generated for `og:image` and the JSON-LD, but the site does not show them.
- **Post text.** Navy, links as `.link`, a 2px navy rule between the header and the text, quotes with a 4px
  turquoise bar, code on the desk tint, tables and `pre` scroll sideways inside the sheet.

## Motion

None, except the key sinking and hover colour changes (.1s). Anchor links scroll smoothly (off
with `prefers-reduced-motion`). There are no entrance animations.

## Contrast (WCAG 2.2)

| Foreground | Background | Ratio |
|---|---|---|
| Navy | White / Desk / Turquoise | 15.2 / 13.0 / 6.0 |
| `--ink-2` | White / Desk | 7.1 / 6.1 |
| White | Navy (skip link) | 15.2 |
| Input border (`#7a8b9c`) | White | 3.5 |
| Turquoise as text | White | 2.5 (never) |

`npm run check:style` computes the navy, ink-2 and turquoise pairs from the tokens and fails below
7 (navy on desk) or 4.5 (the others).

## Guards

- `npm run check:style` (`scripts/check-style.mjs`): no gradients, no blurred shadows, no unread or
  dangling tokens, none of the old blue, royal or aqua values, no scroll reveal, and the contrast pairs
  above. Its parsers are unit-tested (`scripts/check-style.test.mjs`, run by `npm test`).
- `scripts/check-landing.mjs`: the prerendered home (sections, prices and their "choose one" cue, steps,
  FAQ, JSON-LD, contact) and the 404 page (`dist/404.html`).
- `scripts/check-blog.mjs`: the prerendered blog pages (text cards, one `<h1>`, `e-CF` unbroken, no cover
  on a post and no image preload, `og:image` and the JSON-LD image kept).
- `npm run verify` builds, prerenders and runs all three.
