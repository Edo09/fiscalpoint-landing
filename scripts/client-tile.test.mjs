import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { slugFromFileName, renderTile, tileFileName, manifestSource } from './lib/client-tile.mjs'

// bg-coloured canvas (w×h) with an rw×rh rectangle of fg in the middle, as PNG.
async function logo(bg, w, h, fg, rw, rh) {
  const rect = await sharp({ create: { width: rw, height: rh, channels: 3, background: fg } }).png().toBuffer()
  return sharp({ create: { width: w, height: h, channels: 4, background: bg } })
    .composite([{ input: rect, gravity: 'center' }]).png().toBuffer()
}
// Bounding box of the pixels that are not near-white, plus its centre.
async function ink(webp) {
  const { data, info } = await sharp(webp).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3
    if (Math.min(data[i], data[i + 1], data[i + 2]) < 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  }
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }
}
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`)
async function tile(buf, bleed = false) {
  const out = await renderTile(buf, { bleed })
  const m = await sharp(out).metadata()
  assert.deepEqual([m.format, m.width, m.height], ['webp', 600, 300])
  return out
}

test('slugFromFileName reads the slug and the .tile marker', () => {
  assert.deepEqual(slugFromFileName('gratex.png'), { slug: 'gratex', bleed: false })
  assert.deepEqual(slugFromFileName('ferreteria-qf-variedades.tile.jpg'), { slug: 'ferreteria-qf-variedades', bleed: true })
})
test('slugFromFileName rejects names that are not lowercase slugs', () => {
  assert.throws(() => slugFromFileName('Gratex Logo.png'), /slug/)
  assert.throws(() => slugFromFileName('gratex.gif'), /slug/)
})
test('renderTile fits a very wide logo inside the box, centred', async () => {
  const b = await ink(await tile(await logo('#ffffff', 3200, 300, '#cc0000', 3000, 100)))
  near(b.w, 520, 5); near(b.h, 17, 3); near(b.cx, 299.5, 1.5); near(b.cy, 149.5, 1.5)
})
test('renderTile fits a very tall logo inside the box, centred', async () => {
  const b = await ink(await tile(await logo('#ffffff', 300, 1200, '#000000', 100, 1000)))
  near(b.h, 240, 4); near(b.w, 24, 3); near(b.cx, 299.5, 1.5); near(b.cy, 149.5, 1.5)
})
test('renderTile trims transparent margins and enlarges to the box', async () => {
  const b = await ink(await tile(await logo({ r: 0, g: 0, b: 0, alpha: 0 }, 1000, 1000, '#1a3fb0', 100, 100)))
  near(b.w, 240, 4); near(b.h, 240, 4); near(b.cx, 299.5, 1.5); near(b.cy, 149.5, 1.5)
})
test('renderTile trims near-white JPEG-style margins', async () => {
  const b = await ink(await tile(await logo('#fefefe', 800, 400, '#000000', 200, 100)))
  near(b.w, 480, 4); near(b.h, 240, 4)
})
test('renderTile fills the whole tile for a .tile master', async () => {
  const dark = await sharp({ create: { width: 1200, height: 600, channels: 3, background: '#0e0e0f' } }).png().toBuffer()
  const { data, info } = await sharp(await tile(dark, true)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  for (const [x, y] of [[0, 0], [info.width - 1, 0], [0, info.height - 1], [info.width - 1, info.height - 1]]) {
    assert.ok(data[(y * info.width + x) * 3] < 40, `corner ${x},${y} is dark`)
  }
})
test('tileFileName keeps the slug and changes with the content', () => {
  const a = tileFileName('gratex', Buffer.from('one'))
  assert.match(a, /^gratex\.[0-9a-f]{8}\.webp$/)
  assert.equal(a, tileFileName('gratex', Buffer.from('one')))
  assert.notEqual(a, tileFileName('gratex', Buffer.from('two')))
})
test('manifestSource lists slugs sorted, as a union type and a lookup', () => {
  const src = manifestSource({ 'b-two': 'b-two.11111111.webp', 'a-one': 'a-one.22222222.webp' })
  assert.ok(src.includes("export type ClientSlug = 'a-one' | 'b-two'"))
  assert.ok(src.includes('export const CLIENT_LOGO_FILES: Record<ClientSlug, string> = {'))
  assert.ok(src.includes("'a-one': 'a-one.22222222.webp'"))
})
test('renderTile refuses a white logo on a transparent background (it would be a blank tile)', async () => {
  const whiteOnClear = await logo({ r: 0, g: 0, b: 0, alpha: 0 }, 800, 400, '#ffffff', 300, 150)
  await assert.rejects(renderTile(whiteOnClear, { bleed: false }), /blank/)
})
test('renderTile refuses an all-white master, normal or .tile', async () => {
  const white = await sharp({ create: { width: 600, height: 300, channels: 3, background: '#ffffff' } }).png().toBuffer()
  await assert.rejects(renderTile(white, { bleed: false }), /blank/)
  await assert.rejects(renderTile(white, { bleed: true }), /blank/)
})
