// Reads the master logos in assets-src/clients/, fits each into one 600×300 WebP tile
// (public/assets/clients/<slug>.<hash>.webp) and writes the typed manifest
// src/content/clients.generated.ts that src/data.ts and the Clientes component import.
// Runs on predev and build (see package.json); both outputs are gitignored.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { manifestSource, renderTile, slugFromFileName, tileFileName } from './lib/client-tile.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const mastersDir = join(root, 'assets-src', 'clients')
const outDir = join(root, 'public', 'assets', 'clients')
const manifestFile = join(root, 'src', 'content', 'clients.generated.ts')

const IMAGE = /\.(png|jpe?g|webp)$/i

async function run() {
  const masters = readdirSync(mastersDir).filter((f) => IMAGE.test(f)).sort()
  if (masters.length === 0) throw new Error(`no logo masters found in ${mastersDir}`)

  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const files = {}
  for (const name of masters) {
    const { slug, bleed } = slugFromFileName(name)
    if (files[slug]) throw new Error(`two masters share the slug "${slug}" (${name})`)
    let webp
    try {
      webp = await renderTile(join(mastersDir, name), { bleed })
    } catch (err) {
      throw new Error(`${name}: ${err.message}`)
    }
    const file = tileFileName(slug, webp)
    writeFileSync(join(outDir, file), webp)
    files[slug] = file
  }

  mkdirSync(dirname(manifestFile), { recursive: true })
  writeFileSync(manifestFile, manifestSource(files))
  console.log(`✓ built ${masters.length} client logo(s) → public/assets/clients/`)
}

run().catch((err) => {
  console.error('build-clients failed:', err.message)
  process.exit(1)
})
