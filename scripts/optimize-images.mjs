// Generates optimized, correctly-sized brand assets + favicon set from the
// source artwork in assets-src. Run automatically before `vite build`
// (see package.json) and committed so the repo always ships small images.
//
// Source images (kept out of public/ so the heavy originals never ship):
//   assets-src/fp-icon.svg / fp-icon-small.svg   invoice mark
//   assets-src/fp-logo.svg   compact horizontal lockup
//   assets-src/fp-dashboard.png 1348x595 app screenshot
//   assets-src/fp-pos-venta.png 1907x907 POS screenshot
//   assets-src/fp-pos-cobro.png the POS payment dialog alone, on a transparent
//     background and with its hard slate "sheet behind" shadow (653x691)
//
// The three screenshots are captures of the real app and POS (dev server) with a
// fake session and mocked API data, so they carry the current look; retake them
// when the app's UI changes.
//
// The logo sources are a compact vector adaptation of the supplied reference.

import sharp from 'sharp'
import { copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const pub = join(root, 'public')
const assets = join(pub, 'assets')
const src = join(root, 'assets-src')

const ICON = join(src, 'fp-icon.svg')
const SMALL_ICON = join(src, 'fp-icon-small.svg')
const LOGO = join(src, 'fp-logo.svg')
const DASH = join(src, 'fp-dashboard.png')

const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }
const OG_BACKGROUND = { r: 247, g: 245, b: 241, alpha: 1 }

async function run() {
  // ---- Favicon set --------------------------------------------------------
  await copyFile(SMALL_ICON, join(pub, 'favicon.svg'))
  // 48/96 are what Google needs for the search-result favicon (square, >=48px).
  for (const [size, source] of [[16, SMALL_ICON], [32, SMALL_ICON], [48, ICON], [96, ICON]]) {
    await sharp(source)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(join(pub, `favicon-${size}.png`))
  }

  // PWA icons (transparent)
  for (const size of [192, 512]) {
    await sharp(ICON)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(join(pub, `icon-${size}.png`))
  }

  // Maskable icon: white background + safe-zone padding (~12%)
  const maskSize = 512
  const inner = Math.round(maskSize * 0.76)
  await sharp(ICON)
    .resize(inner, inner, { fit: 'contain', background: WHITE })
    .extend({
      top: (maskSize - inner) >> 1,
      bottom: maskSize - inner - ((maskSize - inner) >> 1),
      left: (maskSize - inner) >> 1,
      right: maskSize - inner - ((maskSize - inner) >> 1),
      background: WHITE,
    })
    .flatten({ background: WHITE })
    .png({ compressionLevel: 9 })
    .toFile(join(pub, 'icon-maskable-512.png'))

  // Apple touch icon (no transparency on iOS): white bg, slight inset
  const appleSize = 180
  const appleInner = Math.round(appleSize * 0.82)
  await sharp(ICON)
    .resize(appleInner, appleInner, { fit: 'contain', background: WHITE })
    .extend({
      top: (appleSize - appleInner) >> 1,
      bottom: appleSize - appleInner - ((appleSize - appleInner) >> 1),
      left: (appleSize - appleInner) >> 1,
      right: appleSize - appleInner - ((appleSize - appleInner) >> 1),
      background: WHITE,
    })
    .flatten({ background: WHITE })
    .png({ compressionLevel: 9 })
    .toFile(join(pub, 'apple-touch-icon.png'))

  // ---- Nav / footer logo --------------------------------------------------
  await sharp(ICON)
    .resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(join(assets, 'fp-icon-160.png'))
  await sharp(ICON)
    .resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(join(assets, 'fp-icon-160.webp'))

  // ---- Open Graph / social share image (1200x630) -----------------------
  const ogW = 1200
  const ogH = 630
  const logoOnOg = await sharp(LOGO)
    .resize(880, null, { fit: 'inside' })
    .png()
    .toBuffer()
  await sharp({
    create: { width: ogW, height: ogH, channels: 4, background: OG_BACKGROUND },
  })
    .composite([{ input: logoOnOg, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(join(pub, 'og-image.png'))

  // ---- Dashboard screenshot (optimized png + webp) ----------------------
  await sharp(DASH)
    .resize(1280, null, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9, quality: 82 })
    .toFile(join(assets, 'fp-dashboard-opt.png'))
  await sharp(DASH)
    .resize(1280, null, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(join(assets, 'fp-dashboard.webp'))

  // ---- POS screenshots (optimized png + webp) ----------------------------
  const POS_VENTA = join(src, 'fp-pos-venta.png')
  await sharp(POS_VENTA)
    .resize(1280, null, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9, quality: 82 })
    .toFile(join(assets, 'fp-pos-venta-opt.png'))
  await sharp(POS_VENTA)
    .resize(1280, null, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(join(assets, 'fp-pos-venta.webp'))

  // Checkout: the source is already just the payment dialog on a transparent
  // background (its own outline and shadow included), so it only needs encoding.
  const POS_COBRO = join(src, 'fp-pos-cobro.png')
  await sharp(POS_COBRO)
    .png({ compressionLevel: 9, quality: 82 })
    .toFile(join(assets, 'fp-pos-cobro-opt.png'))
  await sharp(POS_COBRO)
    .webp({ quality: 82, alphaQuality: 100 })
    .toFile(join(assets, 'fp-pos-cobro.webp'))

  console.log('✓ optimized images generated in public/')
}

run().catch((err) => {
  console.error('image optimization failed:', err)
  process.exit(1)
})
