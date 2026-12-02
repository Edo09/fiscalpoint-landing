// Prerenders every route to its own static .html file (crawlable, hydrated by
// the client), plus 404.html, and writes the generated sitemap.xml + blog RSS feed.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const dist = join(root, 'dist')

const entry = pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href
const { renderPage, getRoutes, buildSitemapXml, buildRssXml } = await import(entry)

const templateRaw = readFileSync(join(dist, 'index.html'), 'utf-8')
if (!templateRaw.includes('<div id="root"></div>')) {
  throw new Error('prerender: could not find <div id="root"></div> in dist/index.html')
}
// Drop the dev fallback <title>; each route injects its own.
const template = templateRaw.replace(/\s*<title>[\s\S]*?<\/title>/, '')

function outPath(route) {
  if (route === '/') return join(dist, 'index.html')
  return join(dist, route.replace(/^\//, ''), 'index.html')
}

// One page = the built shell with the route's markup inside #root and its head before </head>.
// (Replacer functions, so a "$" in the markup, like the "RD$" amounts, is never read as a replacement pattern.)
function compose(route) {
  const { html, head } = renderPage(route)
  return template
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
    .replace('</head>', () => `${head}\n  </head>`)
}

const routes = getRoutes()
for (const route of routes) {
  const file = outPath(route)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, compose(route))
}

// 404.html: static hosts (Vercel) serve it, with a 404 status, for any path that matches no file; without it a
// wrong URL gets the host's own page. "/404" matches no route, so renderPage gives the NotFound page and buildHead
// its noindex fallback. No component reads the location, so the client hydrates the same markup at whatever URL
// was asked for. It is not a route: it stays out of getRoutes() and out of the sitemap.
writeFileSync(join(dist, '404.html'), compose('/404'))

// SEO feeds
writeFileSync(join(dist, 'sitemap.xml'), buildSitemapXml())
mkdirSync(join(dist, 'blog'), { recursive: true })
writeFileSync(join(dist, 'blog', 'rss.xml'), buildRssXml())

console.log(`✓ prerendered ${routes.length} route(s) + 404.html + sitemap.xml + blog/rss.xml`)
