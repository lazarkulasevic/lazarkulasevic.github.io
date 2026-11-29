#!/usr/bin/env node
/**
 * Post-build smoke check for dist/. Run after `npm run build`:
 *
 *   npm run verify
 *
 * Confirms every published post has a page at its old URL, and that the files other systems depend on
 * (sitemap.xml, rss.xml, knowledge-base.json for the AI chat backend, llms.txt, CNAME, Pagefind) exist and agree.
 * Exits 1 on any failure.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as yaml from 'js-yaml'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const SITE = 'https://deployandpray.com'

const results = []
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail })
const read = (p) => fs.readFileSync(path.join(dist, p), 'utf8')
const exists = (p) => fs.existsSync(path.join(dist, p))

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.')
  process.exit(1)
}

// Published posts, straight from the content folder
const blogDir = path.join(root, 'src/content/blog')
const posts = fs
  .readdirSync(blogDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({
    slug: f.replace(/\.md$/, ''),
    fm: yaml.load(fs.readFileSync(path.join(blogDir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1])
  }))
  .filter((p) => !p.fm.draft)

// 1. Pages at their frozen public URLs
for (const p of ['index.html', 'portfolio/index.html', 'blog/index.html', '404.html']) check(`page ${p}`, exists(p))
const missing = posts.filter((p) => !exists(`blog/${p.slug}.html`)).map((p) => p.slug)
check(`post pages (${posts.length})`, missing.length === 0, missing.join(', '))

// 2. sitemap.xml lists every post (robots.txt points here)
if (exists('sitemap.xml')) {
  const sm = read('sitemap.xml')
  const notListed = posts.filter((p) => !sm.includes(`<loc>${SITE}/blog/${p.slug}</loc>`)).map((p) => p.slug)
  check('sitemap.xml lists all posts', notListed.length === 0, notListed.join(', '))
} else check('sitemap.xml exists', false)

// 3. rss.xml
if (exists('rss.xml')) {
  const items = (read('rss.xml').match(/<item>/g) || []).length
  check('rss.xml item count', items === posts.length, `${items} items, ${posts.length} posts`)
} else check('rss.xml exists', false)

// 4. knowledge-base.json — read by the AI chat backend; keep its shape
if (exists('knowledge-base.json')) {
  try {
    const kb = JSON.parse(read('knowledge-base.json'))
    const keys = [
      'profile',
      'openToWork',
      'roleInterests',
      'pitch',
      'technicalSkills',
      'workExperience',
      'sideProjects',
      'blog',
      'contact'
    ]
    const lost = keys.filter((k) => !(k in kb))
    check('knowledge-base.json keys', lost.length === 0, lost.length ? `missing: ${lost.join(', ')}` : '')
    check(
      'knowledge-base.json articles',
      kb.blog?.articles?.length === posts.length,
      `${kb.blog?.articles?.length} articles`
    )
  } catch (e) {
    check('knowledge-base.json parses', false, e.message)
  }
} else check('knowledge-base.json exists', false)

// 5. Static files and search
for (const p of ['CNAME', 'robots.txt', 'llms.txt', 'llms-full.txt', 'favicon.ico', 'pagefind/pagefind.js'])
  check(`file ${p}`, exists(p))
if (exists('CNAME')) check('CNAME is deployandpray.com', read('CNAME').trim() === 'deployandpray.com')

// 6. Post images referenced in frontmatter exist
const noImage = posts.filter((p) => p.fm.image && !exists(p.fm.image.replace(/^\//, ''))).map((p) => p.fm.image)
check('featured images exist', noImage.length === 0, noImage.join(', '))

const failed = results.filter((r) => !r.ok)
for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? `  — ${r.detail}` : ''}`)
console.log(failed.length ? `\n${failed.length} check(s) failed.` : `\nAll ${results.length} checks passed. Amen.`)
process.exit(failed.length ? 1 : 0)
