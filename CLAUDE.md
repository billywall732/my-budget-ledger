# My Budget Ledger

One-budget personal tracker (data `schemaVersion: 2`; old two-tracker rows migrate on load), live at https://offthewall.dev/my-budget-ledger/. Notion project name: "Budget Ledger".

- **One file:** all the app is `index.html` (inline `<script>`, plain JavaScript). No framework, no `package.json`, no build step. Don't add one.
- **Run locally:** `py -m http.server 8123` in this folder (on this PC `python` is the Windows Store stub), then http://localhost:8123/. Signed out it shows made-up demo data; everything except sign-in works this way.
- **With sign-in:** the app loads `/shared/vendor/`, `/shared/auth.js` and `/shared/count.js` from the site repo (`billywall732.github.io`), so sign-in needs that repo served with this folder at `/my-budget-ledger/`, on port 8123 (the only local address Supabase allows).
- **Database:** the Supabase table, its row-level security and their tests live in the private `offthewall-db` repo, not here.
- **Icons:** `app-icon.svg` is the source. After changing it, remake `icon-180.png`, `icon-192.png` and `icon-512.png` (screenshots of the SVG at those sizes).
- **Checks:** a PostToolUse hook (`.claude/hooks/check-js.mjs`) syntax-checks the inline scripts after every edit to `index.html`. `node tests/migrate.test.mjs` checks the v1 to v2 migration. Use the Playwright MCP server (`.mcp.json`) signed out for a click-through smoke test, and the `data-safety-reviewer` agent after import, rendering, saving or analytics changes.
- **Shipping:** Billy types `/release` (commit, push, Notion changelog + Idea Backlog).
