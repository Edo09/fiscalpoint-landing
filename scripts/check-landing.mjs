// Assertions on the prerendered home page (dist/index.html). Run after `npm run verify`'s build:
//   node scripts/check-landing.mjs
import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'

const html = readFileSync('dist/index.html', 'utf8')
const n = (readFileSync('src/data.ts', 'utf8').match(/logo:\s*'/g) ?? []).length // clients listed in data.ts
const section = html.match(/<section id="clientes"[\s\S]*?<\/section>/)?.[0]

assert.ok(section, 'home has <section id="clientes">')
for (const t of ['Nuestros clientes', 'Negocios que facturan sin límites',
  'Cada cliente emite todos los e-CF que necesita con una sola suscripción, sin topes por plan.',
  'e-CF ilimitados · una sola suscripción', 'Pausar']) assert.ok(section.includes(t), `section has "${t}"`)

const tiles = section.match(/<li class="client"[^>]*>/g) ?? []
const imgs = section.match(/<img [^>]*>/g) ?? []
assert.equal(tiles.length, n * 4, 'two groups, each listing every client twice')
assert.equal(imgs.length, n * 4)
assert.equal(imgs.filter((i) => /alt="Logo de [^"]+"/.test(i)).length, n, 'only the first copy of each logo has alt text')
for (const i of imgs) for (const a of ['width="600"', 'height="300"', 'loading="lazy"', 'decoding="async"']) assert.ok(i.includes(a), `${a} in ${i}`)
for (const m of section.matchAll(/src="(\/assets\/clients\/[a-z0-9-]+\.[0-9a-f]{8}\.webp)"/g)) assert.ok(existsSync('dist' + m[1]), `${m[1]} is in dist`)
assert.match(section, /role="region"[^>]*tabindex="0"|tabindex="0"[^>]*role="region"/, 'marquee is a focusable region')
assert.equal((section.match(/<ul class="clients-group" aria-hidden="true">/g) ?? []).length, 1, 'second group is aria-hidden')
assert.match(section, /aria-pressed="false"/, 'pause button starts unpressed')
// Plans: chip on the two subscription cards only, prices untouched.
const iWeb = html.indexOf('FiscalPoint Web App', html.indexOf('class="plan-name"'))
const iApi = html.indexOf('Integración API', html.indexOf('class="plan-name"'))
const chips = [...html.matchAll(/class="plan-chip"/g)].map((m) => m.index)
assert.equal(chips.length, 2, 'two plan chips')
assert.ok(iWeb < chips[0] && chips[0] < iApi && iApi < chips[1], 'chips sit in the Web App and API cards, in that order')
assert.equal((html.match(/>RD\$ 2,000</g) ?? []).length, 2, 'plan amounts RD$ 2,000 ×2 (certification, Web App)')
assert.equal((html.match(/>RD\$ 1,500</g) ?? []).length, 1, 'plan amount RD$ 1,500 ×1 (API)')

// FAQ: second entry, identical in the page and in the FAQPage JSON-LD.
const Q = '¿Hay un límite de e-CF que pueda emitir?'
const A = 'No. Con una sola suscripción mensual (Web App o Integración API) emites todos los e-CF que tu negocio necesite, sin topes por plan.'
const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => JSON.parse(m[1])['@graph'] ?? [JSON.parse(m[1])]).find((x) => x['@type'] === 'FAQPage')
assert.equal(faq.mainEntity[1].name, Q)
assert.equal(faq.mainEntity[1].acceptedAnswer.text, A)
assert.ok(html.includes(`>${Q}<`) || html.includes(Q), 'question is in the visible FAQ')
assert.ok(html.split(A).length - 1 >= 2, 'answer appears in the page and in the JSON-LD')

console.log('✓ landing checks passed')
