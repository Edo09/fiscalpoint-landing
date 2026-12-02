// Assertions on the prerendered home page (dist/index.html) and the 404 page (dist/404.html). Run after
// `npm run verify`'s build:
//   node scripts/check-landing.mjs
import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'

const html = readFileSync('dist/index.html', 'utf8')
const n = (readFileSync('src/data.ts', 'utf8').match(/logo:\s*'/g) ?? []).length // clients listed in data.ts
const section = (id) => html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))?.[0]

// One h1, with the two words people search for.
const h1s = html.match(/<h1[\s\S]*?<\/h1>/g) ?? []
assert.equal(h1s.length, 1, 'home has exactly one <h1>')
assert.ok(h1s[0].includes('e-CF') && h1s[0].includes('DGII'), 'the h1 mentions e-CF and DGII')

// Every block the header, the footer and the blog link to (#planes, #faq) exists.
for (const id of ['clientes', 'pos', 'planes', 'proceso', 'faq', 'contacto']) {
  assert.ok(section(id), `home has <section id="${id}">`)
}

// Clients: a plain grid, one tile per client, every logo with alt text and a built file.
const clients = section('clientes')
const imgs = clients.match(/<img [^>]*>/g) ?? []
assert.equal(clients.match(/<li>/g)?.length, n, 'one tile per client')
assert.equal(imgs.length, n, 'one logo per client')
for (const i of imgs) {
  assert.ok(/alt="Logo de [^"]+"/.test(i), `logo has alt text: ${i}`)
  for (const a of ['width="600"', 'height="300"', 'loading="lazy"', 'decoding="async"']) assert.ok(i.includes(a), `${a} in ${i}`)
}
for (const m of clients.matchAll(/src="(\/assets\/clients\/[a-z0-9-]+\.[0-9a-f]{8}\.webp)"/g)) assert.ok(existsSync('dist' + m[1]), `${m[1]} is in dist`)
assert.equal([...clients.matchAll(/src="\/assets\/clients\//g)].length, n, 'every logo points at a built tile')

// Prices: three lines, in this order, amounts untouched.
const lines = [...section('planes').matchAll(/<span class="line-name">([^<]+)<\/span>[\s\S]*?<span class="price">([^<]+)<\/span>/g)].map((m) => [m[1], m[2]])
assert.deepEqual(lines, [['Certificación DGII', 'RD$ 2,000'], ['Web App', 'RD$ 2,000'], ['Integración API', 'RD$ 1,500']])
assert.equal((html.match(/>RD\$ 2,000</g) ?? []).length, 2, 'plan amounts RD$ 2,000 ×2 (certification, Web App)')
assert.equal((html.match(/>RD\$ 1,500</g) ?? []).length, 1, 'plan amount RD$ 1,500 ×1 (API)')
assert.ok(section('planes').includes('Sin límite de e-CF'), 'prices say there is no e-CF limit')

// The two monthly lines are alternatives, not a sum. People read a receipt as "pay every line", so the monthly part says
// to choose one and an "o" divider sits between the Web App and API lines.
const planes = section('planes')
assert.ok(planes.includes('>Elige una<'), 'the monthly part says to choose one')
assert.ok(/Web App[\s\S]*?class="receipt-or"[\s\S]*?Integración API/.test(planes), 'an "o" divider sits between the Web App and API lines')
assert.ok(planes.includes('eliges una mensualidad'), 'the price copy says you pick one monthly plan')

// Steps: a real ordered list.
assert.ok(/<ol class="steps-list">(?:[\s\S]*?<li>){4}/.test(section('proceso')), 'four steps in an <ol>')

// FAQ: every question is in the page and in the FAQPage JSON-LD, and the second one is identical in both.
const Q = '¿Hay un límite de e-CF que pueda emitir?'
const A = 'No. Con una sola suscripción mensual (Web App o Integración API) emites todos los e-CF que tu negocio necesite, sin topes por plan.'
const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => JSON.parse(m[1])['@graph'] ?? [JSON.parse(m[1])]).find((x) => x['@type'] === 'FAQPage')
assert.equal(faq.mainEntity.length, section('faq').match(/<details class="qa"/g)?.length, 'same number of questions in the page and in the JSON-LD')
assert.equal(faq.mainEntity[1].name, Q)
assert.equal(faq.mainEntity[1].acceptedAnswer.text, A)
assert.ok(html.includes(`>${Q}<`), 'question is in the visible FAQ')
assert.ok(html.split(A).length - 1 >= 2, 'answer appears in the page and in the JSON-LD')

// The hero picture is a simplified inline illustration, not a screenshot of the whole app: an <svg role="img">
// with a title, and nothing preloads or links the dashboard screenshot.
const hero = html.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0]
assert.ok(hero, 'home has a hero')
// (The button's WhatsApp icon is also an <svg>, but decorative: aria-hidden, no role.)
assert.ok(/<svg[^>]*role="img"[^>]*>/.test(hero), 'the hero picture is an inline <svg role="img">')
assert.ok(/<svg[^>]*role="img"[^>]*>\s*<title[^>]*>[^<]+<\/title>/.test(hero), 'the hero picture has a <title>')
assert.ok(!html.includes('fp-dashboard'), 'the page does not use the dashboard screenshot')
assert.ok(!/<link rel="preload" as="image"/.test(html), 'no image preload is left on the home')

// Contact: WhatsApp is the main call to action; the form keeps its honeypot.
assert.ok(html.includes('href="https://wa.me/18494011017"'), 'WhatsApp link is present')
assert.ok(section('contacto').includes('name="_honey"'), 'contact form has its honeypot')

// The 404 page is prerendered to dist/404.html: static hosts (Vercel) serve it, with a 404 status, for any path that
// matches no file. Without it a wrong URL gets the host's own black page instead of the site's. It is the app's
// NotFound page (the client hydrates the same markup at any URL), noindex, and its asset URLs are absolute so it
// works at any depth (/a/b/c).
assert.ok(existsSync('dist/404.html'), 'dist/404.html exists (hosts serve it for unknown paths)')
const nf = readFileSync('dist/404.html', 'utf8')
assert.ok(/<h1[^>]*>Página no encontrada<\/h1>/.test(nf), '404.html shows the not-found page')
assert.ok(nf.includes('<title>Página no encontrada | FiscalPoint</title>'), '404.html has its own title')
assert.ok(/<meta name="robots" content="noindex/.test(nf), '404.html is noindex')
assert.ok(!/rel="canonical"/.test(nf), '404.html has no canonical link')
assert.ok(!readFileSync('dist/sitemap.xml', 'utf8').includes('404'), 'the sitemap does not list the 404 page')
assert.ok(/<link rel="stylesheet"[^>]*href="\/assets\/index-[\w-]+\.css"/.test(nf), '404.html links the site stylesheet')
const nfUrls = [...nf.matchAll(/<(?:link|script|img)\b[^>]*?\b(?:href|src)="([^"]+)"/g)].map((m) => m[1])
assert.ok(nfUrls.some((u) => u.endsWith('.js')), '404.html loads the site script')
for (const u of nfUrls) assert.ok(/^(\/|https?:\/\/)/.test(u), `404.html URL is absolute, so it works at any depth: ${u}`)

console.log('✓ landing checks passed')
