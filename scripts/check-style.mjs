// Design-rule guard for the landing's styles (spec: docs/superpowers/specs/2026-12-02-landing-light-app-style-design.md).
//   node scripts/check-style.mjs        (or: npm run check:style)
// Exits 1 and prints one "[rule] file:line detail" line per violation.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/* ------------------------------------------------------------ parsers (unit-tested) */

const LENGTH = /^-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)?$/
const VAR = /var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g

/** Split `str` on the single character `sep`, outside parentheses and quotes. */
function splitTop(str, sep) {
  const out = []
  let depth = 0
  let quote = ''
  let cur = ''
  for (const ch of str) {
    if (quote) {
      cur += ch
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === sep && depth === 0) {
      out.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

/** var(--x[, fallback]) -> the :root value of --x, else the fallback, else left as written. */
function resolveVars(value, vars, depth = 0) {
  return value.replace(VAR, (whole, name, fallback) => {
    if (vars[name] !== undefined && depth < 4) return resolveVars(vars[name], vars, depth + 1)
    return fallback !== undefined ? resolveVars(fallback.trim(), vars, depth + 1) : whole
  })
}

/** The shadows in `value` (a box-shadow list or one drop-shadow argument) that have a blur radius. */
export function softShadows(value, vars = {}) {
  return splitTop(resolveVars(value, vars), ',').filter((shadow) => {
    const lengths = splitTop(shadow.replace(/\s+/g, ' '), ' ').filter((t) => LENGTH.test(t))
    return lengths.length >= 3 && parseFloat(lengths[2]) !== 0
  })
}

function luminance(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2 contrast ratio between two hex colours. */
export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function parseRoot(css) {
  const vars = {}
  for (const block of css.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const d of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) vars[d[1]] = d[2].trim()
  }
  return vars
}

function dropShadows(value) {
  const open = 'drop-shadow('
  const out = []
  for (let i = value.indexOf(open); i !== -1; i = value.indexOf(open, i + 1)) {
    let depth = 0
    let j = i + open.length - 1
    for (; j < value.length; j++) {
      if (value[j] === '(') depth++
      if (value[j] === ')' && --depth === 0) break
    }
    out.push(value.slice(i + open.length, j))
  }
  return out
}

/* ------------------------------------------------------------------------- the rules */

const root = fileURLToPath(new URL('..', import.meta.url))
const rel = (f) => relative(root, f).split('\\').join('/')
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
// Blank comments out but keep their newlines, so line numbers stay true.
const blankCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
const blankTs = (s) => blankCss(s).replace(/(^|\s)\/\/.*$/gm, (m, lead) => lead + ' '.repeat(m.length - lead.length))
const lineOf = (text, i) => text.slice(0, i).split('\n').length
const short = (s) => (s.length > 90 ? s.slice(0, 87) + '...' : s)

const BLUE = /#(?:2a6fdb|2462c2|1f56ac|eaf1fc|dbe8fa|3a7ee6|9cc0ff|3a58a8|5fd6df|e3e9f7)\b|rgba\(\s*42\s*,\s*111\s*,\s*219/gi
const CONTRAST_PAIRS = [
  ['--navy', '--desk', 7],
  ['--ink-2', '--desk', 4.5],
  ['--ink-2', '#ffffff', 4.5],
  ['--navy', '--turquoise', 4.5],
]

function run() {
  const files = walk(join(root, 'src'))
  const css = files.filter((f) => f.endsWith('.css')).map((f) => ({ file: rel(f), text: blankCss(readFileSync(f, 'utf8')) }))
  const ts = files
    .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.generated\.ts$/.test(f))
    .map((f) => ({ file: rel(f), text: blankTs(readFileSync(f, 'utf8')) }))
  const bad = []
  const flag = (rule, file, text, index, detail) => bad.push({ rule, file, line: lineOf(text, index), detail: short(detail) })

  // no-gradients
  for (const { file, text } of css) {
    for (const m of text.matchAll(/(?:linear|radial|conic)-gradient\(/g)) flag('no-gradients', file, text, m.index, m[0])
  }

  // no-soft-shadows (tokens in :root are resolved first)
  const rootVars = Object.assign({}, ...css.map((c) => parseRoot(c.text)))
  for (const { file, text } of css) {
    for (const m of text.matchAll(/(?:^|[;{}\s])(box-shadow|text-shadow|-webkit-filter|filter)\s*:\s*([^;}]+)/g)) {
      const at = m.index + m[0].indexOf(m[1])
      const shadows = m[1].endsWith('filter') ? dropShadows(m[2]) : [m[2]]
      for (const s of shadows) {
        const soft = softShadows(s, rootVars)
        if (soft.length) flag('no-soft-shadows', file, text, at, `${m[1]}: ${soft.join(', ')}`)
      }
    }
  }

  // tokens: nothing defined and never read; nothing read (without a fallback) and never defined
  const defined = new Set()
  const read = new Set()
  const defs = []
  const uses = []
  for (const { file, text } of css) {
    for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) {
      defined.add(m[1])
      defs.push({ name: m[1], file, text, index: m.index })
    }
  }
  for (const { file, text } of [...css, ...ts]) {
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
      read.add(m[1])
      uses.push({ name: m[1], fallback: Boolean(m[2]), file, text, index: m.index })
    }
  }
  for (const { text } of ts) {
    for (const m of text.matchAll(/setProperty\(\s*['"](--[\w-]+)|['"](--[\w-]+)['"]\s*:/g)) defined.add(m[1] ?? m[2])
  }
  for (const d of defs) if (!read.has(d.name)) flag('tokens', d.file, d.text, d.index, `${d.name} is defined but never read`)
  for (const u of uses) if (!u.fallback && !defined.has(u.name)) flag('tokens', u.file, u.text, u.index, `var(${u.name}) has no definition`)

  // no-blue
  for (const { file, text } of [...css, ...ts]) {
    for (const m of text.matchAll(BLUE)) flag('no-blue', file, text, m.index, m[0])
  }

  // no-scroll-reveal
  for (const { file, text } of css) {
    for (const m of text.matchAll(/\.reveal\b|motion-ok/g)) flag('no-scroll-reveal', file, text, m.index, m[0])
  }
  for (const { file, text } of ts) {
    for (const m of text.matchAll(/IntersectionObserver/g)) flag('no-scroll-reveal', file, text, m.index, m[0])
  }

  // contrast: the four tokens must be hex in :root and the pairs must clear their floor
  const styles = css.find((c) => c.file === 'src/styles.css')
  const tokens = styles ? parseRoot(styles.text) : {}
  const hex = (t) => (t.startsWith('#') ? t : tokens[t])
  const isHex = (v) => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v ?? '')
  const ratios = []
  for (const t of ['--navy', '--desk', '--ink-2', '--turquoise']) {
    if (!isHex(tokens[t])) bad.push({ rule: 'contrast', file: 'src/styles.css', line: 1, detail: `${t} is not a hex colour in :root (found ${tokens[t] ?? 'nothing'})` })
  }
  for (const [fg, bg, floor] of CONTRAST_PAIRS) {
    if (!isHex(hex(fg)) || !isHex(hex(bg))) continue
    const ratio = contrastRatio(hex(fg), hex(bg))
    ratios.push(`${fg.slice(2)} on ${bg.startsWith('#') ? 'white' : bg.slice(2)} ${ratio.toFixed(1)}:1 (needs ${floor})`)
    if (ratio < floor) bad.push({ rule: 'contrast', file: 'src/styles.css', line: 1, detail: `${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${floor}` })
  }

  console.log(`contrast: ${ratios.length ? ratios.join(' · ') : 'no pair could be checked'}`)
  bad.sort((a, b) => a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line - b.line)
  for (const v of bad) console.log(`[${v.rule}] ${v.file}:${v.line} ${v.detail}`)
  if (bad.length) {
    const rules = [...new Set(bad.map((v) => v.rule))]
    console.log(`✗ ${bad.length} style violation(s) in ${rules.length} rule(s): ${rules.join(', ')}`)
    process.exit(1)
  }
  console.log('✓ style checks passed')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run()
