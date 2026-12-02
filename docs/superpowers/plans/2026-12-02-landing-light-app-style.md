# Landing: light, app-style — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the landing's colour fields with the app's desk and sheets, and bring the blog and the 404 into the same single theme.

**Architecture:** Two guard scripts go in first and start red (`check-style` for the design rules, `check-blog` for the prerendered blog). Shared parts (tokens, keys, sheets, stamps) are defined once in `src/styles.css`; the home restyle consumes them in `src/home.css`; the blog and 404 get their own `src/blog.css`; the legacy theme is deleted last, which turns the guards green.

**Tech Stack:** Vite 6 + React 18 + TypeScript (strict, `noUnusedLocals`), plain CSS, prerender SSG, Node scripts. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-02-landing-light-app-style-design.md` (approved 2026-12-02). Read it with this plan.

## Global Constraints

- **Do not commit or push** unless the owner asks. Leave the tree dirty and say so at the end.
- Backgrounds are the desk tint `#e8eff2` or white. No colour fields, no gradients, no glows, no soft shadows (every shadow has blur 0), no scroll animations. The only motion is the key sinking (`translateY(2px)`).
- Sheets = `1.5px solid var(--navy)` outline + hard back-sheet `box-shadow: Npx Npx 0 var(--slate)` (the app's `.card`). Keys = navy outline + `0 2px 0 var(--navy)` edge (the app's `.btn`). Primary key = turquoise with navy label.
- No blue anywhere. No gold or turquoise text on a light surface. Keys at least 44px high; no sideways scroll at 375px.
- Keep copy, section order and ids, SEO and JSON-LD, the prerender, and every assertion in `scripts/check-landing.mjs`. That script needs: `<li>` tiles with no attributes, `.line-name` and `.price` spans, `<ol class="steps-list">`, `<details class="qa"`, the `name="_honey"` field, the preloaded home hero image.
- `tsconfig` has `noUnusedLocals`: remove every import you orphan.
- `npm run verify` must pass at the end (tsc, client build, SSR build, prerender, `check-landing`, `check-blog`, `check-style`).

## Review Focus

Inputs and conditions the spec implies that no single design step exercises, most likely first:

1. A long post on a phone: long words, URLs, and (later) `pre`, tables or images inside `.post-body` must not cause sideways scroll. Pinned in Task 4.
2. A very long title (100+ characters, a 30-character word) in a card and in a post header must wrap, not clip or overflow. Pinned in Task 4.
3. The prerendered HTML must hydrate with no console warnings, since markup and hooks change. Pinned in Task 6.
4. Keyboard focus must be visible on keys, chips and card links, on both desk and white. Pinned in Tasks 2 and 4.
5. A category with one post, an unknown category (NotFound) and chips wrapping at 375px. Pinned in Task 4.

## File Structure

| File | Change | Responsibility |
|---|---|---|
| `scripts/check-style.mjs` | create | Design-rule guard over `src` (rules in Task 1) |
| `scripts/check-blog.mjs` | create | Assertions on prerendered blog pages |
| `package.json` | modify | `check:style` script; `verify` runs both guards at the end |
| `src/styles.css` | modify | Tokens, base, header/footer, keys, `.sheet`, `.stamp`; legacy deleted in Task 5 |
| `src/home.css` | modify | Home bands, receipt, tiles, form, contact |
| `src/blog.css` | create | Blog, post and 404 styles |
| `src/main.tsx` | modify | Import `./blog.css` after `./home.css` |
| `src/components/{Nav,ScrollTop,Hero,Pos,Precios,Contacto,Shell}.tsx` | modify | Key classes; drop the reveal hook |
| `src/blog/{PostCard,BlogPost,BlogIndex,CategoryPage}.tsx`, `src/pages/NotFound.tsx` | modify | New markup, no covers, no legacy classes |
| `src/seo.ts` | modify | No `preloadImage` on post pages |
| `src/motion.ts`, `src/components/{Testimonios,ValueProps}.tsx` | delete | Unused after Task 4 |
| `docs/design-system.md`, `README.md` | modify | Match the new theme |

---

### Task 1: Guards (start red)

**Files:**
- Create: `scripts/check-style.mjs`, `scripts/check-blog.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces: `npm run check:style` and `node scripts/check-blog.mjs` (needs `dist/`); both exit 1 on any violation and print one `[rule] file:line detail` line each; `check-style` also prints the contrast ratios. `verify` ends with both.

- [ ] **Step 1: Write `scripts/check-style.mjs`.** Read every `src/**/*.css` (comments stripped) and `src/**/*.{ts,tsx}`. Rules, by these names:
  - `no-gradients`: no `linear-gradient(`, `radial-gradient(` or `conic-gradient(` in CSS.
  - `no-soft-shadows`: every shadow in `box-shadow`, `filter: drop-shadow(...)` and `text-shadow` has blur 0 (no third length, or `0`).
  - `tokens`: every custom property defined in CSS is read by some `var(--x` in CSS or TS/TSX; every `var(--x)` without a fallback has a definition.
  - `no-blue`: none of `#2a6fdb #2462c2 #1f56ac #eaf1fc #dbe8fa #3a7ee6 #9cc0ff #3a58a8 #5fd6df #e3e9f7` or `rgba(42, 111, 219` (case-insensitive) in CSS or TSX.
  - `no-scroll-reveal`: no `IntersectionObserver` in TS/TSX; no `.reveal` or `motion-ok` in CSS.
  - `contrast`: parse `--navy --desk --ink-2 --turquoise` from `:root` in `src/styles.css` (a missing one is a violation); WCAG ratio at least 7 for navy on desk, at least 4.5 for ink-2 on desk, ink-2 on `#fff` and navy on turquoise; print each ratio.
- [ ] **Step 2: Run it red.** `node scripts/check-style.mjs`. Expected: exit 1, with violations for at least `no-gradients` (`--navy-grad`, `.btn-primary`), `no-soft-shadows` (`--sh-*` users), `tokens`, `no-blue`, `no-scroll-reveal` (`motion.ts`, `.reveal`) and `contrast` (`--desk` missing).
- [ ] **Step 3: Write `scripts/check-blog.mjs`.** Read `dist/blog/index.html`, every `dist/blog/categoria/*/index.html` and every `dist/blog/<slug>/index.html` (the directories under `dist/blog` other than `categoria`). Assert: (a) no `<img` inside any `<article class="post-card`; (b) exactly one `<h1`; on post pages also (c) no `class="post-cover"`, (d) no `<link rel="preload" as="image"`, (e) `<meta property="og:image"` content ends with `/assets/blog/<slug>.webp`, (f) the `BlogPosting` JSON-LD has an `image`.
- [ ] **Step 4: Wire `package.json`.** Add `"check:style": "node scripts/check-style.mjs"`; append `&& node scripts/check-blog.mjs && node scripts/check-style.mjs` to `verify`.
- [ ] **Step 5: Run `npm run verify`.** Expected: tsc, builds, prerender and `check-landing` pass; `check-blog` fails on (a), (c) and (d).

---

### Task 2: Tokens, keys and shared chrome

**Files:**
- Modify: `src/styles.css`, `src/components/Nav.tsx`, `src/components/ScrollTop.tsx`

**Interfaces:**
- Produces (later tasks rely on these exact names): tokens `--desk: #e8eff2`, `--turquoise-hover: #3cc6d1`; classes `.btn` (white key), `.btn-primary` (turquoise), `.btn-secondary` (white), `.btn-sm` (44px), `.sheet`, `.stamp`; custom property `--back` (back-sheet size, default 5px).

- [ ] **Step 1: Add the tokens to `:root`** (keep the legacy ones until Task 5). Set `body` and `.page` background to `var(--desk)` and `body` colour to `var(--navy)`.
- [ ] **Step 2: Rewrite the key family** (replace the legacy `.btn`, `.btn-lg`, `.btn-primary`; keep `.btn-ghost` until Task 5):
  ```css
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 54px; padding: 0 26px;
    border: 1.5px solid var(--navy); border-radius: 6px; background: #fff; color: var(--navy); box-shadow: 0 2px 0 var(--navy);
    font: inherit; font-size: 1.0625rem; font-weight: 700; cursor: pointer; transition: background .1s, box-shadow .06s, transform .06s; }
  .btn:hover { background: var(--desk); }
  .btn:active { transform: translateY(2px); box-shadow: none; }
  .btn:disabled { opacity: .45; box-shadow: none; pointer-events: none; }
  .btn-secondary { background: #fff; }
  .btn-primary { background: var(--turquoise); }
  .btn-primary:hover { background: var(--turquoise-hover); }
  .btn-sm { min-height: 44px; padding: 0 16px; font-size: .9375rem; }
  ```
- [ ] **Step 3: Add the sheet and stamp parts** (the grouped selectors are deliberate: the clients' `<li>` must stay attribute-free):
  ```css
  .sheet, .clients-grid li, .form, .post-card, .post-cta-band { background: #fff; border: 1.5px solid var(--navy); border-radius: 8px; box-shadow: var(--back, 5px) var(--back, 5px) 0 var(--slate); }
  .stamp { display: inline-block; padding: 1px 8px; border: 1.5px solid currentColor; border-radius: 4px; font-size: .8125rem; font-weight: 700; line-height: 1.5; color: var(--navy); }
  ```
- [ ] **Step 4: Header and scroll-top become keys.** In `Nav.tsx` change the WhatsApp link's class to `btn btn-primary btn-sm`; delete the `.header-wa` rules. In `ScrollTop.tsx` use `btn btn-secondary scroll-top` (plus `is-visible`); rewrite `.scroll-top` as `position: fixed; right: 22px; bottom: 22px; z-index: 60; width: 46px; min-height: 46px; padding: 0; opacity: 0; visibility: hidden;` with `.is-visible { opacity: 1; visibility: visible; }` and no transform or transition.
- [ ] **Step 5: Verify.** `npx tsc --noEmit -p tsconfig.json` passes; `node scripts/check-style.mjs` still fails but the `contrast` rule now passes and prints about 13.0 (navy on desk), 6.1 (ink-2 on desk), 6.0 (navy on turquoise). In the pane at `http://localhost:5173/`, run `getComputedStyle(document.querySelector('.site-header .btn'))` and expect `background-color: rgb(25, 179, 192)`, `box-shadow` starting `rgb(22, 36, 74) 0px 2px 0px`, height 44px. Press Tab until the WhatsApp key is focused (Review Focus 4): a 3px navy ring is visible around it.

---

### Task 3: Home

**Files:**
- Modify: `src/home.css`, `src/styles.css` (tokens only), `src/components/{Hero,Pos,Precios,Contacto}.tsx`

**Interfaces:**
- Consumes: Task 2's `.btn`, `.btn-primary`, `.sheet` group, `--desk`, `--back`.
- Produces: the home with no colour fields; `--royal`, `--aqua`, `--on-royal-2`, `--gold-bright`, `--mist` no longer exist.

- [ ] **Step 1: Section backgrounds, explicit on each rule:** `.hero`, `.clients`, `.prices`, `.contact` → `var(--desk)`; `.pos`, `.steps`, `.faq` → `#fff`. Hero and contact text move to navy: `.hero { color: var(--navy) }`, `.hero h1` navy, `.hero .lead` and `.contact-copy > p` and `.contact-lines span` in `var(--ink-2)`, `.hero .link` navy; delete the `--focus: #fff` lines on `.hero` and `.contact`.
- [ ] **Step 2: Buttons.** Replace `btn-teal` and `btn-solid` with `btn btn-primary` in `Hero` (WhatsApp), `Pos` (Pedir demo), `Precios` (WhatsApp), and in `Contacto` (WhatsApp, "Abrir WhatsApp", and the form's submit). Delete the `.btn-solid`, `.btn-teal` rules and fold their selectors (`.pos-copy .btn-solid`, `.prices-copy .btn-solid`, `.contact-copy .btn-teal`, `.form .btn-solid`) into `.btn`.
- [ ] **Step 3: Sheets.** In `home.css`: `.clients-grid li { --back: 3px }` (drop its own border and radius); `.form { --back: 6px; padding: clamp(24px, 4vw, 36px); display: grid; gap: 18px }` (drop its own background, radius and `--focus`).
- [ ] **Step 4: The receipt takes the app's outline.** `.receipt { border: 1.5px solid var(--navy); border-bottom: 0; border-radius: 8px 8px 0 0; filter: drop-shadow(5px 5px 0 var(--slate)); }` and `.receipt::after { left: -1.5px; right: -1.5px; }` with the tooth SVG redrawn as `M0 0 12 11 24 0` with `fill='%23fff' stroke='%2316244a' stroke-width='1.5' stroke-linejoin='miter'`, tile `24px 12px`, anchored `0 0`.
- [ ] **Step 5: Contact details.** `.contact-phone` colour `var(--navy)`; `.contact-mail` colour navy with `text-decoration-color: var(--turquoise)` (hover: navy).
- [ ] **Step 6: Delete the five tokens** from `:root`. (`--mist`'s only user, `.pos`, is already white from step 1.)
- [ ] **Step 7: Verify.** `npm run verify`: everything up to and including `check-landing` passes; `check-blog` still fails. In the pane, evaluate `[...document.querySelectorAll('.site-header, main > section, .site-footer')].map(s => s.className.split(' ')[0] + ':' + getComputedStyle(s).backgroundColor)`. Expected: `site-header`, `pos`, `steps`, `faq`, `site-footer` → `rgb(255, 255, 255)`; `hero`, `clients`, `prices`, `contact` → `rgb(232, 239, 242)`. At 1280 and 375px, `document.documentElement.scrollWidth <= document.documentElement.clientWidth` is `true`. Look at a screenshot of each section: the receipt has a navy outline and a visible slate back-sheet along its torn edge; the form and the six tiles read as sheets.

---

### Task 4: Blog and 404

**Files:**
- Create: `src/blog.css`
- Modify: `src/main.tsx`, `src/blog/{PostCard,BlogPost,BlogIndex,CategoryPage}.tsx`, `src/pages/NotFound.tsx`, `src/seo.ts`, `src/styles.css` (delete the "Blog" block, lines from the `Blog` banner to `.back-link:hover`)

**Interfaces:**
- Consumes: Task 2's `.btn*`, `.sheet`, `.stamp`, `--back`; the home's `.wrap`, `.display`, `.display-2`, `.lead`, `.link`, `.actions`.
- Produces: classes `blog-wrap blog-head blog-h1 blog-lead cat-chips cat-chip is-active cat-count post-grid post-card post-card-cat post-card-title post-card-desc post-card-meta post-col post post-header post-cat post-title post-lead post-byline post-updated post-body post-cta-band related related-title back-link back-link-row notfound`.

- [ ] **Step 1: `main.tsx`** imports `./blog.css` right after `./home.css`.
- [ ] **Step 2: Markup.**
  - `PostCard`: delete the cover `<Link><picture>` block; the category link gets `className="stamp post-card-cat"`; the article is `post-card` (drop `card-lift`).
  - `BlogIndex`, `CategoryPage`: `<section className="wrap blog-wrap">`; delete the `eyebrow` spans; the category page's inline-styled "Volver" paragraph becomes `className="back-link-row"`.
  - `BlogPost`: delete the cover `<picture>` and the `fallback` const. New structure: `div.wrap.blog-wrap` containing `div.post-col` (breadcrumbs, then `article.post.sheet` holding the header, the "Última actualización" line, `.post-body` and the CTA `aside.post-cta-band` with `btn btn-primary` and `btn btn-secondary` for "Ver planes"), then `<RelatedPosts>` outside `.post-col`. The category link in the header is `stamp post-cat`.
  - `NotFound`: `section.wrap.notfound` > `div.sheet` with a `stamp` reading "Error 404", `h1.display.display-2` "Página no encontrada", `p.lead` (same copy), and `div.actions` with `btn btn-primary` "Ir al inicio" and `btn btn-secondary` "Ver el blog". No inline styles.
- [ ] **Step 3: `seo.ts`.** Remove `preloadImage: post.cover` from the post head; keep `image` and `imageAlt`.
- [ ] **Step 4: Write `src/blog.css`** with these decisions: `.blog-wrap { padding-block: 40px 88px }`; breadcrumbs `--ink-2`, current page navy, separator `rgba(22, 36, 74, .35)`; `.blog-h1`, `.post-title` weight 800, tracking -0.024em, `text-wrap: balance`, `overflow-wrap: anywhere`; `.cat-chips { display: flex; flex-wrap: wrap; gap: 10px }`, `.cat-chip` white, `1.5px solid` navy at 45% (`color-mix(in oklab, var(--navy) 45%, transparent)`), radius 6px, weight 600, `min-height: 40px`; `.cat-chip.is-active` turquoise with a full navy border; `.post-grid { display: grid; gap: 26px; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)) }`; `.post-card` padding 22px, title 800 at 1.25rem with `overflow-wrap: anywhere`, meta row separated by a `1px solid var(--line)` rule; `.post-col { max-width: 820px; margin-inline: auto }`; `.post { --back: 6px; padding: clamp(24px, 5vw, 48px) }`; `.post-body` navy, `1.0625rem` to `1.125rem`, line-height 1.7, `overflow-wrap: anywhere`, `h2`/`h3` weight 800, links as `.link` (navy, 2px turquoise underline), `blockquote` with a 4px turquoise left bar, `code` on `var(--desk)` with a `1px solid var(--line)` border, `pre { overflow-x: auto }`, `table { display: block; overflow-x: auto }`, `img { max-width: 100%; height: auto }`; `.post-cta-band` padding 28px with `--back: 5px`; `.related { margin-top: 56px }` with its grid at the `.wrap` width; `.notfound { padding-block: var(--section-pad) }` with `.notfound .sheet { --back: 6px; max-width: 40rem; margin-inline: auto; padding: clamp(24px, 5vw, 48px) }`. Delete the old blog block from `styles.css`.
- [ ] **Step 5: Verify.** `npm run verify`: `check-blog` now passes (a) to (f); only `check-style` can still fail. In the pane check `/blog`, one post, both category pages, an unknown path and `/blog/categoria/zzz`:
  - at 1280 and 375px, `scrollWidth <= clientWidth` on every page (Review Focus 1);
  - paste a 120-character string with a 40-character word into `.post-card-title a` and into `.post-title` via `textContent`; the page still has no sideways scroll and the text wraps (Review Focus 2);
  - the single-post category page and the NotFound page render as one sheet each (Review Focus 5);
  - Tab to a chip and to a card link: a 3px navy ring shows on desk and on white (Review Focus 4);
  - a screenshot of `/blog` and a post shows no blue, no gradient and no image on cards.

---

### Task 5: Delete the legacy

**Files:**
- Modify: `src/styles.css`, `src/components/Shell.tsx`
- Delete: `src/motion.ts`, `src/components/Testimonios.tsx`, `src/components/ValueProps.tsx`

- [ ] **Step 1:** In `Shell.tsx` remove the `useScrollReveal` import and call and the now-unused `useLocation` import. Delete the three files.
- [ ] **Step 2:** In `styles.css` delete every token and class nothing reads any more: the legacy colour, shadow, radius, gradient and easing tokens, `--gold`, `.container`, `.section*`, `.eyebrow`, `.hero-actions`, `.btn-ghost`, `.grid-cards`, `.card*`, `.feature-*`, `.quote*`, `.avatar`, `.stars`, `.reveal` and `.motion-ok` rules, and the hover-only media block. The final `:root` holds exactly `--navy --turquoise --turquoise-hover --desk --line --ink-2 --slate --section-pad --font-sans --font-mono`. If `check-style` reports a dangling `var(--x)` to a deleted token, point it at the matching token from that list (text → `--navy` or `--ink-2`, page → `--desk`, borders → `--line`).
- [ ] **Step 3: Verify.** `npm run check:style` prints `✓ style checks passed` and the three ratios. `npm run verify` passes end to end.

---

### Task 6: Docs and final verification

**Files:**
- Modify: `docs/design-system.md`, `README.md`

- [ ] **Step 1: `docs/design-system.md`.** Rewrite Principles, Palette (desk and white instead of royal, aqua, mist and gold), Page (the background map from the spec), Components (keys, sheets, stamp, receipt outline, blog parts) and Motion (only the key sinking). Delete "Legacy theme (blog, 404)". Update the intro line that says the blog and 404 still use the earlier theme. In `README.md` fix the colours line and the "Estructura" comment for `styles.css`/`home.css`/`blog.css`.
- [ ] **Step 2: Hydration (Review Focus 3).** `npm run verify`, then `npm run preview` and open `/`, `/blog`, one post and one category in the pane: the console has no errors or hydration warnings on any of them.
- [ ] **Step 3: Final look.** At 1280 and 375px take a screenshot of the home (top, prices, contact), `/blog`, a post and the 404, and check them against the spec's Goals and Anti-goals. Stop the preview server; leave the dev server on 5173 running for the owner.
- [ ] **Step 4: Report** what changed, what was verified and what was not, and that nothing is committed.
