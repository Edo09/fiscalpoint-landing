# FiscalPoint — design system

How the home page looks and why (2026-11), plus the header and footer every page
shares. Values live in the `:root` block of `src/styles.css`; the home blocks are in
`src/home.css`. The blog and the 404 still use the earlier warm/blue theme (last section).

## Principles

1. **Paper and ink.** White page, navy text. Cool `--mist` is the only other neutral.
   No cream, no gradients, no glows, no soft shadows. The one hard shadow is the
   screenshots' "sheet behind" (see Page).
2. **One bold field.** The prices sit on a flat aqua band, printed as a receipt with
   the torn edge from the logo. Everything else stays quiet. The blue hero keeps the
   top of the page apart from the white header.
3. **No decoration without a job.** No eyebrows, pills, icon tiles, card grids,
   all-caps labels, arrows on links or scroll animations. Numbers appear only where the
   content really is a sequence (the steps).
4. **Few words.** One short sentence under a heading. Say what the product does, not
   how good it is. Buttons say what happens: "Escríbenos por WhatsApp", "Pedir demo".
5. **Every color has one job** (next table).

## Palette

The logo has three colors. The page uses them like this:

| Color | Hex | Job |
|---|---|---|
| Navy `--navy` | `#16244a` | Text, buttons, rules |
| Royal `--royal` | `#3a58a8` | The hero and the contact band. A lighter blue than the navy, so the big fields don't feel heavy |
| Turquoise `--turquoise` | `#19b3c0` | The button on royal (hero, contact), link underlines, text selection |
| Aqua `--aqua` | `#5fd6df` | The price band. Same hue as the turquoise but lighter, so navy text on it reads at 8.8:1 |
| Gold `--gold-bright` | `#f0c46e` | The phone number on royal. The logo gold (`--gold`, `#c89b33`) is only 2.6:1 there. Nothing else |
| White | `#ffffff` | The page, the receipt, the form |
| Mist `--mist` | `#eef4f6` | The POS band. Comes from the logo's folded corner (`#dce8ec`) |
| Ink 2 `--ink-2` | `#4a5878` | Secondary text |
| Line `--line` | `#d3dfe4` | Hairlines and tile borders |
| Slate `--slate` | `#a9c2ca` | The hard shadow behind the screenshots: the logo's back sheet (the app uses it too) |

Turquoise and gold are never text on light surfaces (2.5:1 on white). Text on the aqua
band is navy; white text on turquoise fails (2.5:1), so the band was lightened instead.

```css
:root {
  --navy: #16244a;
  --turquoise: #19b3c0;
  --aqua: #5fd6df;
  --royal: #3a58a8;
  --on-royal-2: #e3e9f7;     /* secondary text on royal */
  --gold: #c89b33;           /* logo gold; the old --gold-text/-soft/-bright stay for the blog */
  --mist: #eef4f6;
  --line: #d3dfe4;
  --ink-2: #4a5878;
  --slate: #a9c2ca;          /* the sheet behind the screenshots */
  --section-pad: clamp(64px, 9vw, 112px);
  --font-sans: "Libre Franklin Variable", "Helvetica Neue", Helvetica, "Segoe UI", Arial, system-ui, sans-serif;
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
| Lead | 400, `clamp(1.125rem, 1.6vw, 1.3125rem)`, `--ink-2` |
| Body, list text | 400, 1.0625–1.1875rem, `--ink-2` |
| Buttons, FAQ questions | 600–700, no tracking |
| Prices | 800, tabular figures |

Headlines use `text-wrap: balance`. Keep "e-CF" in a `.nw` span so it never breaks at
the hyphen.

## Page

Order and backgrounds: header (white) → hero (**royal**) → clients (white) → POS (mist)
→ prices (**aqua**) → steps (white) → FAQ (white, hairline above) → contact (**royal**) →
footer (white).

- Content width 1120px (`.wrap`), 24px gutters, 20px under 600px.
- Two columns from 900px: copy and image (POS), copy and receipt (prices), sticky title
  and list (steps, FAQ), copy and form (contact).
- The hero is a flat royal field. It shows the dashboard at actual size and the edge of
  the screen crops it (from 1180px). Under that it stacks and the screenshot fits the
  width. The screenshot is a sheet like the ones in the app: 2px navy outline, 10px
  radius and a hard `--slate` shadow down and to the left (6–12px, no blur) that peeks
  out like the back sheet of the logo.
- The POS image is the payment dialog alone, on a transparent background, with the
  dialog's own outline and slate shadow baked in, so `.pos-shot` adds no frame.
- Screenshots are captures of the real app and POS (dev server, fake session, mocked
  API data), so they always show the current look. Retake them when the app's UI changes
  (`assets-src/fp-dashboard.png`, `fp-pos-venta.png`, `fp-pos-cobro.png`), then
  `npm run optimize:img`. `fp-pos-venta` is generated but not used on the page.
- Clients are a plain grid: 2, 3 or 6 columns. No carousel.

## Components

- **Buttons.** `.btn-solid` (navy, white text) on light surfaces, `.btn-teal`
  (turquoise, navy text) on royal. 54px high, 6px radius, 700. No shadow or gradient;
  hover only changes the color. In the header: `.header-wa`, 42px, navy. In the hero the
  main button is `.btn-teal`.
- **Links.** `.link`: 600, navy, 2px turquoise underline.
- **Focus.** 3px navy ring with 3px offset (white on royal: the hero and the contact band).
- **Receipt** (`.receipt`). White, square top, torn bottom edge (an inline SVG tooth row
  that matches the logo's receipt edge). Header with the icon and wordmark, lines with
  dotted leaders and the amount at the right, a dashed rule before the monthly lines,
  and a solid rule before the footer line. Under 480px the dotted leaders go away and
  "/ mes" moves under the amount. The amount is one text node (`RD$ 2,000`).
- **Steps.** An `<ol>`; the number is a CSS counter set in the title face.
- **FAQ.** Native `<details>`; "+" turns into "−" when open. Every question is also in
  the `FAQPage` JSON-LD, built from the same `FAQS` list in `src/data.ts`.
- **Form fields.** 52px, 1.5px `#7a8b9c` border (3.5:1), navy text, labels above.

## Motion

None. The only transitions are hover color changes (.15s). Anchor links scroll smoothly
(off with `prefers-reduced-motion`). The blog's post cards still fade in as they scroll
into view (`useScrollReveal`).

## Contrast (WCAG 2.2)

| Foreground | Background | Ratio |
|---|---|---|
| Navy | White / Mist / Aqua / Turquoise | 15.2 / 13.6 / 8.8 / 6.0 |
| `--ink-2` | White / Mist | 7.1 / 6.4 |
| White | Navy / Royal | 15.2 / 6.7 |
| `--on-royal-2` (`#e3e9f7`) | Royal | 5.5 |
| `--gold-bright` (`#f0c46e`) | Royal | 4.1 (large text only) |
| Turquoise button edge | Royal | 2.6 (the label inside is navy on turquoise, 6.0) |
| Turquoise or gold as text | White | 2.5 (never) |
| Input border (`#7a8b9c`) | White | 3.5 |

## Legacy theme (blog, 404)

The earlier warm/blue theme is still in `:root` and drives the blog, the 404 and the
unused `Testimonios` / `ValueProps` components: `--accent*` (blue), `--bg` (paper),
`--bg-sand`, `--surface*`, `--border*`, `--text*`, `--gold-text` / `-soft` / `-bright`
and the semantic colors, plus `.btn-primary`, `.btn-ghost`, `.eyebrow` and the blog
classes. Blog links, chips and buttons are therefore still blue. To bring them in line
with the home page, remap `--accent*` in `:root` to navy and turquoise.

| Foreground | White | Paper | Sand |
|---|---|---|---|
| `--text` | 16.9 | 15.5 | 13.8 |
| `--text-2` | 7.0 | 6.4 | 5.7 |
| `--text-3` | 5.8 | 5.3 | 4.7 |
| `--accent-text` | 7.0 | 6.5 | 5.8 |
| `--gold-text` | 5.9 | 5.4 | 4.9 |
| `--accent` (as text) | 4.8 | 4.4 ⚠ | 3.9 ⚠ |

Rule: blue text under 18px uses `--accent-text`, not `--accent`.
