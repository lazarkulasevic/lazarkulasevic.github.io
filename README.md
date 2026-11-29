# deploy & pray

[![Deploy](https://github.com/lazarkulasevic/lazarkulasevic.github.io/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/lazarkulasevic/lazarkulasevic.github.io/actions/workflows/deploy.yml)

Lazar Kulasevic's portfolio and tech blog — **[deployandpray.com](https://deployandpray.com)**.
Built with [Astro](https://astro.build); the home page is a CI run (`build → test → deploy → pray`),
the résumé is a `git log --graph`, the blog is a deploy log.

```
├─ src/
│  ├─ content/blog/*.md        posts
│  ├─ data/profile.yaml        résumé data: home, résumé, JSON-LD and /knowledge-base.json all read this
│  ├─ pages/                   /, /portfolio/, /blog/, /blog/<slug>, 404, rss.xml, sitemap.xml, knowledge-base.json
│  ├─ components/              Header, Footer, Pipeline, PostRow, CommandPalette, AskAi.vue, Comments
│  ├─ layouts/Base.astro       <head>, SEO/OG tags, JSON-LD, GoatCounter
│  └─ styles/global.css        design tokens, prose, scroll-driven animations
├─ public/                     images, llms.txt, llms-full.txt, robots.txt, CNAME
├─ scripts/check-dist.mjs      post-build smoke check
└─ .github/workflows/          CI on PRs, deploy on master, image compression
```

## Run it

Requires Node **22.23.4+** (Astro 7); `.nvmrc` pins major 22 (`nvm use`).

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # static site in dist/ + Pagefind search index
npm run preview        # serve dist/ (full-text search only works here, not in dev)
npm run verify         # smoke-check dist/: post URLs, sitemap, RSS, knowledge-base.json, static files
npm run format         # Prettier (with the Astro plugin); CI runs format:check
```

## Writing a post

Add `src/content/blog/my-post.md` (or run `/new-post` in Claude Code):

```yaml
---
title: 'My post'
description: One or two sentences for cards, RSS and OG tags.
image: /blog/my-post/featured.jpg # put the file in public/blog/my-post/
publishedOn: 29 November 2026 18:00
tags: [AI, CI/CD]
draft: false # true hides it everywhere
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

(`callout-info`, `callout-warning` also exist.) Posts can also be edited in the browser with
[Pages CMS](https://pagescms.org) — config in `.pages.yml`.

## Changing the code theme

Set `CODE_THEME` at the top of `astro.config.mjs` to any [Shiki theme](https://shiki.style/themes)
name and restart `npm run dev`.

## CI/CD

| Workflow     | Runs on                          | Does                                                                           |
| ------------ | -------------------------------- | ------------------------------------------------------------------------------ |
| `ci.yml`     | every PR                         | `npm ci` → `format:check` → `build` → `verify`; uploads `dist/` as an artifact |
| `deploy.yml` | push to `master`                 | `build` → `verify` → publish with the official GitHub Pages actions            |
| `images.yml` | PRs touching images in `public/` | compresses them and commits to the PR branch                                   |

GitHub Pages must use **Settings → Pages → Source: GitHub Actions**; the custom domain (deployandpray.com) is set
there too. Dependabot keeps npm packages and the actions above up to date (`.github/dependabot.yml`).

## Tech notes

- **No animation library.** Stage check-offs, the git graph drawing in, the reading-progress bar and section
  reveals are CSS scroll-driven animations (`animation-timeline: view()/scroll()`). Page-to-page transitions use
  cross-document View Transitions (`@view-transition { navigation: auto }`). Both respect `prefers-reduced-motion`.
- **Almost no JS.** Only the AI chat ships Vue (`client:visible`). The ⌘K palette and blog filters are small vanilla
  scripts.
- **Markdown:** Astro 7 defaults to the Sätteri processor; this site uses the `unified` processor from
  `@astrojs/markdown-remark` so `remark-emoji` keeps working.
- **Stable URLs:** `build.format: 'preserve'` keeps `/blog/<slug>` and `/portfolio/` exactly as the previous
  (VitePress) site had them, so links, search rankings and giscus comment threads carry over.
