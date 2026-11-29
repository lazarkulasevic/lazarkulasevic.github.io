---
description: Build the Astro site and smoke-check the output before pushing
---

Run the pre-push check (same steps as CI) and report the result.

1. `npm run format:check`, `npm run build`, then `npm run verify` (script: `scripts/check-dist.mjs`).
   If formatting fails, offer `npm run format` rather than hand-editing.
   If `node_modules` is missing, run `npm ci` first. Requires Node 22.23.4+.
2. Report every ✗ line from `verify` with the likely cause and the file to fix. Don't "fix" a check by editing
   `check-dist.mjs` — the checks guard URLs the live site and the AI chat backend depend on.
3. Scan the build output for warnings (Shiki unknown language, content schema errors, broken imports) and list them.
4. If I changed anything visual and a browser tool is available, start `npm run preview` (port 5173) and look at the
   pages I touched at desktop and phone width; otherwise say that visual review is still pending.
5. Finish with one line: ready to push, or what's blocking. Don't commit or push as part of this command.
