// Assertions on the prerendered blog pages (dist/blog/**). Run after `npm run verify`'s build:
//   node scripts/check-blog.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const blog = 'dist/blog'
const dirs = (p) => readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory())

const pages = [{ kind: 'index', file: join(blog, 'index.html') }]
for (const c of dirs(join(blog, 'categoria'))) pages.push({ kind: 'category', file: join(blog, 'categoria', c, 'index.html') })
for (const s of dirs(blog).filter((n) => n !== 'categoria')) pages.push({ kind: 'post', slug: s, file: join(blog, s, 'index.html') })

const problems = []
const check = (ok, page, what) => {
  if (!ok) problems.push(`${page.file}: ${what}`)
}

for (const page of pages) {
  const html = readFileSync(page.file, 'utf8')

  // (a) Cards are text sheets: no cover image inside any of them.
  const cards = html.match(/<article class="post-card[\s\S]*?<\/article>/g) ?? []
  check(cards.every((c) => !c.includes('<img')), page, '(a) a post card still has an <img')
  // (b) One h1 per page.
  check((html.match(/<h1[\s>]/g) ?? []).length === 1, page, '(b) not exactly one <h1')
  // (g) "e-CF" never breaks at its hyphen in a title: inside an h1 or a card title it sits in <span class="nw">.
  const titles = [...(html.match(/<h1[\s\S]*?<\/h1>/g) ?? []), ...(html.match(/<h[23] class="post-card-title"[\s\S]*?<\/h[23]>/g) ?? [])]
  check(titles.every((t) => !t.replace(/<span class="nw">e-CF<\/span>/g, '').includes('e-CF')), page, '(g) a title has "e-CF" outside <span class="nw">')

  if (page.kind !== 'post') continue
  // (c) The post no longer shows its cover, (d) so the head must not preload it.
  check(!html.includes('class="post-cover"'), page, '(c) the post still shows its cover')
  check(!/<link rel="preload" as="image"/.test(html), page, '(d) the head still preloads an image')
  // (e) The share image stays: og:image still points at the generated cover.
  const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  check(og?.endsWith(`/assets/blog/${page.slug}.webp`), page, `(e) og:image is ${og}`)
  // (f) And so does the image in the BlogPosting JSON-LD.
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const j = JSON.parse(m[1])
    return j['@graph'] ?? [j]
  })
  check(Boolean(ld.find((x) => x['@type'] === 'BlogPosting')?.image), page, '(f) the BlogPosting JSON-LD has no image')
}

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`✗ ${problems.length} blog check(s) failed`)
  process.exit(1)
}
console.log(`✓ blog checks passed (${pages.length} pages)`)
