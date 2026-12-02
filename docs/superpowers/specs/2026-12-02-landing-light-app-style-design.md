# Landing: light, app-style (home, blog, 404) — design

2026-12-02. Status: **awaiting approval**. Size: a small change, mostly CSS across about ten files.

## Intent

The landing should read as one product with the app. The Dec 1 redesign (29216a3) carried the app's pieces
(Libre Franklin, navy ink, turquoise, screenshots on a sheet with the slate shadow, the torn-edge receipt) but
set them on big flat colour fields (royal blue, aqua), and the blog and the 404 are still on the old warm/blue
theme. The owner does not like the solid colour backgrounds and chose **light, app-style**: the app's desk and
sheets instead of colour fields.

## Goals

- No colour fields anywhere on the site. Backgrounds are the app's desk tint (`#e8eff2`) or white.
- Structure comes from the app's parts: **sheets** (1.5px navy outline + hard slate back-sheet, the app's `.card`),
  **receipts** (torn bottom edge, the app's `.kpi`), **keys** (navy outline + 2px bottom edge that sinks, the app's `.btn`).
- One theme. The blog and the 404 use the same tokens and parts as the home; the legacy warm/blue theme is deleted.
- Keep the copy, the section order and ids, the SEO and JSON-LD, the prerender, and every assertion in
  `scripts/check-landing.mjs`.

## Non-goals

- No new content or sections, no reordering, no dark mode, no new dependency.
- Header, footer and nav stay white; the only change there is the header's WhatsApp button becoming a key.
- Screenshots are not retaken; the app is not touched.

## Anti-goals (this would be a failure even if it works)

- Any gradient, glow, soft shadow or scroll animation. The only motion is the key sinking.
- Any blue left over (links, chips, buttons) or any gold/turquoise text on a light surface.
- A flat grey page with no structure: sheets must carry the layout.

## Approaches

Direction (the owner's pick, 2026-12-02): **light, app-style** over "one bold navy field with depth" (more punch, but
brings back texture the design doc ruled out and the app has none). Photos behind the headline were dropped: no imagery exists.

Build (my call): (a) remap the legacy tokens to navy/turquoise and keep the old classes: fast, but leaves two
systems and the old shadows; (b) restyle the blog and 404 on the home's tokens and delete the legacy theme: chosen,
because "finish" means one system.

## The look

**Tokens.** Add `--desk: #e8eff2` (replaces `--mist`). Remove `--royal`, `--aqua`, `--on-royal-2`, `--gold-bright`
and the whole legacy set (`--accent*`, `--bg*`, `--surface*`, `--border*`, `--text*`, `--gold-*`, gradients, `--sh-*`).
Contrast (computed): navy on desk 13.0:1, `--ink-2` on desk 6.1:1, navy on turquoise 6.0:1.

**Home backgrounds** (sheets sit on the desk; lists and the self-framed POS dialog sit on white):

| Header | Hero | Clients | POS | Prices | Steps | FAQ | Contact | Footer |
|---|---|---|---|---|---|---|---|---|
| white | desk | desk | white | desk | white | white | desk | white |

- Hero: navy headline, `--ink-2` lead, the dashboard keeps its sheet, primary key.
- Clients: white tiles with the navy outline and a 3px slate back-sheet.
- Prices: the receipt gets the app's outline (top and sides), the torn edge drawn with a navy stroke, and the back-sheet as a drop-shadow that follows the edge.
- Contact: copy on the desk, phone number in navy 800 (gold cannot be text on light), the form is a sheet with a 6px back-sheet.
- Keys: **one primary key** everywhere (turquoise, navy label, navy outline, 2px edge); it replaces the navy `.btn-solid`
  and the blue `.btn-primary`. Secondary key: white with the outline (404, post CTA, scroll-to-top).

**Blog.**
- Page on the desk. List cards are sheets (outline, 5px back-sheet): category as a stamp (text and outline in one colour), title 800, description, date and reading time.
- Cover images are no longer shown in cards or on posts (they are dark gradients and repeat the title). The files are still generated for the share image (og:image).
- Category chips as in the app: active = turquoise, others white with the outline. The gold "BLOG" eyebrow goes.
- A post is one white sheet on the desk (max 820px, 6px back-sheet). Body navy at 17–18px / 1.7, links navy with a 2px turquoise underline, quotes with a thick turquoise bar, code on the desk tint.
- Closing CTA is a sheet with a primary and a secondary key; related posts reuse the cards. Breadcrumbs in `--ink-2`, current page navy.

**404.** A sheet on the desk, same type, two keys.

**Removed.** Scroll reveal (the hook in `motion.ts`, the `.reveal` CSS, the call in `Shell`), the unused `Testimonios.tsx`
and `ValueProps.tsx`, and all CSS for the legacy theme.

## Constraints

- `npm run verify` passes (tsc, client build, SSR build, prerender, `check-landing`).
- WCAG AA on every new pair; keys at least 44px high on touch; no sideways scroll at 375px.
- The prerendered HTML hydrates: no markup differences between server and client.

## Verification

`npm run verify`, then look at the home, `/blog`, a post, a category page and the 404 at 1280 and 375px. Update
`docs/design-system.md` (principles, palette, page, components; drop the "Legacy theme" section) and the colours line in `README.md`.

## Left to the builder

Exact spacing and type sizes, the torn-edge SVG details, small-screen tweaks, and whether the blog styles move to their own `blog.css`.

## Calls I made (please check)

1. The background map above (which bands are desk and which are white).
2. One primary key style site-wide: the navy buttons become turquoise, including the header's.
3. Cover images dropped from cards and posts; the share image stays and is not restyled in this change.
4. Contact phone number navy instead of gold.
5. Deleting the legacy theme, the two unused components and the scroll reveal.
6. Header and footer stay white.
