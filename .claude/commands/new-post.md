---
description: Create a new blog post in site/ with correct frontmatter and an image folder
argument-hint: <post title or topic>
---

Create a new blog post for the Astro site about: $ARGUMENTS

1. Derive a kebab-case slug from the title (lowercase, ASCII, no stop-word stuffing, max ~8 words).
   Check `site/src/content/blog/` so the slug is not already taken; the slug becomes the URL `/blog/<slug>`.
2. Create `site/src/content/blog/<slug>.md` with this frontmatter (schema: `site/src/content.config.ts`):

   ```yaml
   ---
   title: '<Title Case title>'
   description: <one or two plain sentences; used for cards, RSS and OG tags>
   image: /blog/<slug>/featured.png
   publishedOn: <today, e.g. 29 November 2026 18:00, Europe/Belgrade time>
   updatedOn: null
   tags:
     - <reuse existing tags where possible: run a quick grep over site/src/content/blog for current tags>
   draft: true
   ---
   ```

3. Create the folder `site/public/blog/<slug>/` and tell me to drop `featured.png` there
   (1200×675 or larger, 16:9). Do not invent or download an image.
4. Add a short outline as `##` headings with one placeholder line each. If I gave a topic, propose the outline;
   don't write the full article unless I ask.
5. Markdown features available: emoji shortcodes, ` ```ts {3-5} ` line highlights, `// [!code ++]` diff marks,
   and callouts (`<aside class="callout callout-tip">` with a `<p class="callout-title">` — see `site/README.md`).
6. Keep `draft: true`. Remind me to flip it to `false` and run `/check` before publishing.
