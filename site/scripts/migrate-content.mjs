#!/usr/bin/env node
/**
 * One-off migration from the old VitePress site (../docs) into this Astro site.
 *
 *   node scripts/migrate-content.mjs [path-to-old-docs]
 *
 * - copies blog posts into src/content/blog, converting VitePress `::: tip` containers
 * - copies post images + static files (llms.txt, CNAME, robots.txt, …) into public/
 * - extracts the résumé frontmatter from docs/portfolio/index.md into src/data/profile.yaml
 *
 * Safe to re-run: it only overwrites files it created.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as yaml from 'js-yaml'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docs = path.resolve(root, process.argv[2] || '../docs')

const out = (...p) => path.join(root, ...p)
const mkdir = (p) => fs.mkdirSync(p, { recursive: true })

// 1. Blog posts --------------------------------------------------------------
const blogSrc = path.join(docs, 'blog')
const blogDst = out('src/content/blog')
mkdir(blogDst)

const CONTAINER = /^:::\s*(tip|info|warning|danger|details)\s*(.*)\n([\s\S]*?)\n:::\s*$/gm

function convertContainers(md) {
  return md.replace(CONTAINER, (_, kind, title, body) => {
    const heading = title.trim() || kind.toUpperCase()
    return `<aside class="callout callout-${kind}">\n<p class="callout-title">${heading}</p>\n\n${body.trim()}\n\n</aside>`
  })
}

let posts = 0
for (const file of fs.readdirSync(blogSrc)) {
  if (!file.endsWith('.md') || file === 'index.md') continue
  const md = fs.readFileSync(path.join(blogSrc, file), 'utf8')
  // VitePress allows ```ts{1-3}; Shiki needs a space before the {highlight} meta
  const out = convertContainers(md).replace(/^(\s*```[\w-]+)\{/gm, '$1 {')
  fs.writeFileSync(path.join(blogDst, file), out)
  posts++
}

// 2. Static files ------------------------------------------------------------
const pub = path.join(docs, 'public')
const STATIC = ['CNAME', 'robots.txt', 'llms.txt', 'llms-full.txt', 'favicon.ico', 'logo.svg', 'logo.png', 'featured.webp', 'featured.png']
mkdir(out('public'))
for (const f of STATIC) {
  if (fs.existsSync(path.join(pub, f))) fs.copyFileSync(path.join(pub, f), out('public', f))
}
if (fs.existsSync(path.join(pub, 'blog'))) {
  fs.cpSync(path.join(pub, 'blog'), out('public/blog'), { recursive: true })
}

// 3. Résumé data -------------------------------------------------------------
const portfolio = fs.readFileSync(path.join(docs, 'portfolio/index.md'), 'utf8')
const fm = yaml.load(portfolio.match(/^---\n([\s\S]*?)\n---/)[1].replace(/<!--[\s\S]*?-->/g, ''))
const keep = ['profile', 'sideProjects', 'contact', 'worklog', 'technologies', 'concepts', 'openToWork', 'roleInterests', 'preferredContact', 'pitch']
const profile = Object.fromEntries(keep.filter((k) => k in fm).map((k) => [k, fm[k]]))
mkdir(out('src/data'))
if (fs.existsSync(out('src/data/profile.yaml'))) {
  console.log('src/data/profile.yaml already exists, leaving it alone')
} else fs.writeFileSync(
  out('src/data/profile.yaml'),
  '# Single source of truth for the résumé page, home page, JSON-LD and /knowledge-base.json\n' +
    yaml.dump(profile, { lineWidth: 100 })
)

console.log(`Migrated ${posts} posts, static files and profile.yaml from ${docs}`)
