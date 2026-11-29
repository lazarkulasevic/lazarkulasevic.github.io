# deploy & pray — project guide

Personal portfolio + tech blog of Lazar Kulasevic, live at https://deployandpray.com (GitHub Pages, custom domain).
Audience: recruiters, hiring managers, engineers — and LLM crawlers (see `llms.txt`, `knowledge-base.json`).

## Where things are (mid-migration)

| Area | Path | Status |
|---|---|---|
| **New site** (Astro 7 + one Vue island) | `site/` | Work happens here. Docs: [site/README.md](site/README.md) |
| Old site (VitePress) | `docs/`, root `package.json`, `scripts/` | Still what deploys. Don't add features; delete after cut-over |
| Deploy | `.github/workflows/build-and-deploy.yml` | Builds **`docs/`** on every push to `master` → `gh-pages`. Switch steps: site/README.md § "Switching production over" |
| Image compression | `.github/workflows/calibreapp-image-actions.yml` | Runs on PRs that add images; it pushes a commit to the PR branch |
| Dependabot | `.github/dependabot.yml` | Watches root `/` only (old site) |

Inside `site/`:

- `src/data/profile.yaml` — single source of truth for the résumé, home stats, JSON-LD and `/knowledge-base.json`.
- `src/content/blog/*.md` — posts; schema in `src/content.config.ts`. Images in `public/blog/<slug>/`.
- `src/pages/` — routes. `src/components/` — `Pipeline`, `CommandPalette` (⌘K + Pagefind), `AskAi.vue` (chat), `Comments` (giscus).
- `src/styles/global.css` — design tokens (`--green`, `--amber`, fonts) and all scroll-driven animation rules.
- `scripts/check-dist.mjs` — post-build smoke check; `scripts/migrate-content.mjs` — one-off VitePress import.

Design language: the site is a CI pipeline. Home = one run (`build → test → deploy → pray`), résumé = `git log --graph`
(companies on main, side projects as branches), blog = "deploy log". Green = passed, amber = running/"pray".

## Commands

Scripts live in [site/package.json](site/package.json); run them from `site/`. Node 22.23.4+.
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
- Code style: root `.prettierrc.json` (120 cols, no semicolons, single quotes).

## Verify before pushing

Run `/check` (= `npm run build` + `npm run verify` in `site/`). It confirms every post page exists at its URL,
sitemap/RSS/knowledge-base agree with the content, and static files are present. There are no unit/E2E tests and
CI only builds on deploy, so for visual changes also eyeball desktop + phone widths in `npm run preview`.
Pushing to `master` deploys immediately — work on a branch and open a PR.

## Gotchas

- Astro 7 defaults to the Sätteri markdown processor; we use `unified()` from `@astrojs/markdown-remark` (in
  `astro.config.mjs`) so `remark-emoji` works. Code theme: `CODE_THEME` at the top of `astro.config.mjs`.
- Code fences need a space before line highlights: ` ```ts {1-3} ` (VitePress allowed `ts{1-3}`).
- Dates in frontmatter are free text (`27 January 2026 17:03`), parsed in `content.config.ts`.
- The chat API may reject `localhost` origins; test it on the deployed site.
- `.claude/` is ignored except `settings.json` and `commands/`; local design concepts and previews live there.

## Adoption record

Setup: Claude, 2026-11-29. Approach: **recommended baseline** (chosen by Lazar). Workflow: **on demand** — use the
agent-engineering skills only when asked.

| Practice | Disposition | Notes |
|---|---|---|
| DP-1, DP-2 | Established | Forced by live URLs, giscus mapping and the chat backend |
| DP-3 … DP-7 | Accepted | Reflect how `site/` was built; change here if you disagree |
| DP-8 Conventional Commits | Accepted | Chosen by Lazar |
| `/check`, `/new-post`, shared `settings.json` | Accepted | Chosen by Lazar |
| PR-first workflow | Proposed | Push to `master` deploys; branch protection would enforce it |
| CI build + `npm run verify` on PRs | Proposed | Today nothing runs before merge |
| Dependabot for `/site` | Proposed | Add a second `updates` entry with `directory: "/site"` |
| ADRs / glossary | Not needed yet | Design vocabulary above is enough; for a big tradeoff add an ADR under `site/adr/` (not `docs/`, which VitePress publishes) |
| Issue tracker | Not established | GitHub issues/PRs if needed; `ROADMAP.md` is local-only (gitignored) |
