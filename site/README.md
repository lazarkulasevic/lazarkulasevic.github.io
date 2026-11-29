# deploy & pray — v2 (Astro)

The "Pipeline" redesign of [deployandpray.com](https://deployandpray.com): the home page is a CI run
(`build → test → deploy → pray`), the résumé is a `git log --graph`, the blog is a deploy log.

```
site/
├─ src/
│  ├─ content/blog/*.md        ← posts (same frontmatter as before)
│  ├─ data/profile.yaml        ← résumé data: home, résumé, JSON-LD and /knowledge-base.json all read this
│  ├─ pages/                   ← /, /portfolio/, /blog/, /blog/<slug>, 404, rss.xml, sitemap.xml, knowledge-base.json
│  ├─ components/              ← Header, Footer, Pipeline, PostRow, CommandPalette, AskAi.vue, Comments
│  ├─ layouts/Base.astro       ← <head>, SEO/OG tags, JSON-LD, GoatCounter
│  └─ styles/global.css        ← design tokens, prose, scroll-driven animations
├─ public/                     ← images, llms.txt, llms-full.txt, robots.txt, CNAME
└─ scripts/migrate-content.mjs ← one-off import from the old VitePress ../docs folder
```

## Run it

Requires Node **22.23.4+** (Astro 7).

```bash
cd site
npm install
npm run dev       # http://localhost:5173 (opens the browser, same as the old site)
npm run build     # static site in dist/ + Pagefind search index
npm run preview   # serve dist/ (full-text search only works here, not in dev)
npm run verify    # smoke-check dist/: post URLs, sitemap, RSS, knowledge-base.json, static files
```

## Writing a post

Add `src/content/blog/my-post.md`:

```yaml
---
title: 'My post'
description: One or two sentences for cards, RSS and OG tags.
image: /blog/my-post/featured.jpg   # put the file in public/blog/my-post/
publishedOn: 29 November 2026 18:00
tags: [AI, CI/CD]
draft: false                         # true hides it everywhere
---
```

Supported in markdown: emoji shortcodes (`:tada:`), line highlights (` ```js {3-5} `),
diff marks (`// [!code ++]`), and callouts:

```html
<aside class="callout callout-tip">
<p class="callout-title">Pro tip</p>

Markdown works in here.

</aside>
```

(`callout-info`, `callout-warning` also exist.)

## Changing the code theme

Set `CODE_THEME` at the top of `astro.config.mjs` to any [Shiki theme](https://shiki.style/themes)
name and restart `npm run dev`.

## What's where (old → new)

| Old (VitePress)                         | New                                                              |
|-----------------------------------------|------------------------------------------------------------------|
| `docs/portfolio/index.md` frontmatter   | `src/data/profile.yaml`                                          |
| `scripts/extractKnowledgeBase.js`       | `src/pages/knowledge-base.json.ts` (same JSON shape, built automatically) |
| `scripts/generateSearchIndex.js` + lunr | Pagefind, run by `npm run build`                                 |
| Floating `AiChatWidget.vue`             | `AskAi.vue`, inline section on the home page (`/#ask`) + "Ask AI" in ⌘K |
| `BlogComments.vue` (giscus)             | `Comments.astro`, same repo/category, same pathname mapping      |
| `::: tip` containers                    | `<aside class="callout">` (converted by the migration script)    |

URLs are unchanged: `/portfolio/`, `/blog/`, `/blog/<slug>`, `/sitemap.xml`, `/llms.txt`,
`/knowledge-base.json`. New: `/rss.xml`.

## Switching production over

The old VitePress site keeps deploying until you change the workflow. When you're happy with `site/`,
edit `.github/workflows/build-and-deploy.yml`:

```yaml
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22          # was 18 — Astro 7 needs 22.23.4+

      - name: Install dependencies and build
        working-directory: site
        run: |
          npm ci
          npm run build

      - name: Deploy to GitHub Pages
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: gh-pages
          build_dir: site/dist      # was docs/.vitepress/dist
```

Drop the "Remove old build files" step and the `VITE_GROQ_API_KEY` env (the chat key lives on the
backend). After the first green deploy you can delete `docs/` and the old root `package.json`/`scripts/`.

## Tech notes

- **No animation library.** Stage check-offs, the git graph drawing in, the reading-progress bar and section
  reveals are CSS scroll-driven animations (`animation-timeline: view()/scroll()`), Baseline in all
  major browsers since Oct 2026. Page-to-page transitions use cross-document View Transitions
  (`@view-transition { navigation: auto }`). Both respect `prefers-reduced-motion`.
- **Almost no JS.** Only the AI chat ships Vue (`client:visible`, loads when scrolled to). The ⌘K palette and
  blog filters are a few lines of vanilla TS.
- **Markdown:** Astro 7 defaults to the Sätteri processor; this site uses the `unified` processor from
  `@astrojs/markdown-remark` so `remark-emoji` keeps working.
