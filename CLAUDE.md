# deploy & pray — project guide

Personal portfolio + tech blog of Lazar Kulasevic, live at https://deployandpray.com (GitHub Pages, custom domain).
Audience: recruiters, hiring managers, engineers — and LLM crawlers (see `llms.txt`, `knowledge-base.json`).

## Where things are

Astro 7 static site with one Vue island, at the repo root. Docs and commands: [README.md](README.md).

- `src/data/profile.yaml` — single source of truth for the résumé, home stats, JSON-LD and `/knowledge-base.json`.
- `src/content/blog/*.md` — posts; schema in `src/content.config.ts`. Images in `public/blog/<slug>/`.
- `src/pages/` — routes. `src/components/` — `Pipeline`, `CommandPalette` (⌘K + Pagefind), `AskAi.vue` (chat), `Comments` (giscus).
- `src/styles/global.css` — design tokens (`--green`, `--amber`, fonts) and all scroll-driven animation rules.
- `scripts/check-dist.mjs` — post-build smoke check (`npm run verify`).
- `.github/workflows/build-and-deploy.yml` — every PR/push: install → format check → build → verify; on `master` it
  also deploys `dist/` to `gh-pages`. `calibreapp-image-actions.yml` compresses images added in PRs (pushes a commit to the PR branch).
- `.pages.yml` — Pages CMS config for editing posts in the browser.

Design language: the site is a CI pipeline. Home = one run (`build → test → deploy → pray`), résumé = `git log --graph`
(companies on main, side projects as branches), blog = "deploy log". Green = passed, amber = running/"pray".

## Commands

Scripts live in [package.json](package.json); run them from the repo root. Node 22.23.4+.
Dev server: http://localhost:5173. Full-text search (Pagefind) only works after a build (`preview`), not in `dev`.
Slash commands: `/new-post <topic>` scaffolds a draft post, `/check` builds and runs the smoke check.

## Rules

- **DP-1 URLs are frozen.** `/`, `/portfolio/` (+ anchors `#briefly-about-me`, `#work-experience`, `#tech-stack`,
  `#get-in-touch`), `/blog/<slug>`, `/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/knowledge-base.json`.
  Search rankings, giscus threads (mapped by pathname) and the chat backend depend on them. `build.format: 'preserve'` keeps them.
- **DP-2 Keep the `knowledge-base.json` shape.** The AI chat backend (`shared-service.vercel.app`) reads it. Add fields freely; don't rename or remove.
- **DP-3 Résumé facts come from `profile.yaml`.** Don't hard-code jobs, stack or counts in components. Never invent achievements, metrics or dates.
- **DP-4 Motion is CSS-first.** Scroll-driven animations (`animation-timeline`) + cross-document View Transitions; wrap in `@supports` and honour `prefers-reduced-motion`. Ask before adding an animation library.
- **DP-5 Ship little JS.** Islands only where needed (`AskAi.vue` uses `client:visible`); prefer small vanilla `<script>`s.
- **DP-6 Accessible by default.** Real `<a>`/`<button>`, visible focus, 44px touch targets, text contrast ≥ 4.5:1 on the dark theme.
- **DP-7 No secrets in the repo or output.** Never read or print `.env`. Never put credentials in git remote URLs or commit them.
- **DP-8 Conventional Commits.** `feat:`, `fix:`, `content:` (posts/résumé copy), `style:`, `chore:`, `docs:`, `ci:`.
- Code style: Prettier with `prettier-plugin-astro` (`.prettierrc.json`: 120 cols, no semicolons, single quotes).
  Run `npm run format`; CI fails on unformatted files. Posts in `src/content/` are excluded on purpose.

## Verify before pushing

Run `/check` (= `format:check` + `build` + `verify`, the same steps CI runs). `verify` confirms every post page exists
at its URL, sitemap/RSS/knowledge-base agree with the content, and static files are present. There are no unit/E2E
tests, so for visual changes also eyeball desktop + phone widths in `npm run preview`.
Pushing to `master` deploys immediately — work on a branch and open a PR.

## Gotchas

- Astro 7 defaults to the Sätteri markdown processor; we use `unified()` from `@astrojs/markdown-remark` (in
  `astro.config.mjs`) so `remark-emoji` works. Code theme: `CODE_THEME` at the top of `astro.config.mjs`.
- Code fences need a space before line highlights: ` ```ts {1-3} ` (VitePress allowed `ts{1-3}`).
- Dates in frontmatter are free text (`27 January 2026 17:03`), parsed in `content.config.ts`.
- The chat API may reject `localhost` origins; test it on the deployed site.
- `.claude/` is ignored except `settings.json` and `commands/`; local design concepts and previews live there.
- Until 2026-11 the site was VitePress (`docs/`). It's gone; old posts were migrated as-is (`::: tip` → `<aside class="callout">`).

## Adoption record

Setup: Claude, 2026-11-29. Approach: **recommended baseline** (chosen by Lazar). Workflow: **on demand** — use the
agent-engineering skills only when asked.

| Practice                                      | Disposition     | Notes                                                                              |
| --------------------------------------------- | --------------- | ---------------------------------------------------------------------------------- |
| DP-1, DP-2                                    | Established     | Forced by live URLs, giscus mapping and the chat backend                           |
| DP-3 … DP-7                                   | Accepted        | Reflect how the Astro site was built; change here if you disagree                  |
| DP-8 Conventional Commits                     | Accepted        | Chosen by Lazar                                                                    |
| `/check`, `/new-post`, shared `settings.json` | Accepted        | Chosen by Lazar                                                                    |
| PR-first workflow                             | Proposed        | Push to `master` deploys; branch protection would enforce it                       |
| CI: format check + build + verify on PRs      | Accepted        | In `build-and-deploy.yml` since the VitePress cleanup                              |
| Dependabot (npm grouped + GitHub Actions)     | Accepted        | `.github/dependabot.yml`                                                           |
| ADRs / glossary                               | Not needed yet  | Design vocabulary above is enough; for a big tradeoff add an ADR under `docs/adr/` |
| Issue tracker                                 | Not established | GitHub issues/PRs if needed; `ROADMAP.md` is local-only (gitignored)               |
