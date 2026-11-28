<p align="center">
  <img src="docs/cover.svg" alt="My Budget Ledger, saved to your own private account" width="100%">
</p>

<h1 align="center">My Budget Ledger</h1>

<p align="center">
  <em>A single-file, no-build budget tracker: one budget for spending, income, bills and savings. Sign in with Google and it saves to your own private account.</em>
</p>

<p align="center">
  <a href="https://offthewall.dev/my-budget-ledger/"><strong>Open the live app →</strong></a>
</p>

<p align="center">
  <a href="#using-the-app">Using the app</a> ·
  <a href="#features">Features</a> ·
  <a href="#how-saving-works">How saving works</a> ·
  <a href="#running-it-locally">Running it locally</a> ·
  <a href="#tech">Tech</a>
</p>

---

## Using the app

1. Open the live link above.
2. Click **Sign In with Google**. Google shares only your name, email address and profile picture.
3. Start entering, or bring over your data (below).

Not signed in? The app shows made-up demo data you can look around and edit. Nothing in the demo is ever saved.

### Moving over older data

**Settings → Your data → Restore from backup** takes a backup from any version, including the old two-tracker version and the `budget-ledger-data.json` file the Google Drive version saved. You see what's in it before anything changes.

When a signed-in account still holds the old two-tracker data, the app converts it on first load: the personal budget becomes the one budget, and a full copy of the old data stays in the same saved row under `legacy`. Wedding entries and vendors live only in that copy.

## Features

- **One budget**: categories with subcategories, each with a monthly or yearly budget. Savings categories never count as spending.
- **Home**: what's left to spend this month with a pace line, income / saved / left over, budgets, bills coming up in the next 14 days, and recent entries.
- **Expenses and Income**: month by month, with search and a category filter. Expenses has a Recurring tab.
- **Recurring bills and income**: weekly, every 2 weeks, twice a month, monthly or yearly. Each one is logged automatically on its date.
- **Salary take-home**: a recurring paycheck can carry its salary breakdown (gross, before-tax deductions, taxes, take-home). More than one salary is fine.
- **Cards & accounts**: one "Paid with" or "Deposited to" field on every entry.
- **Analytics**: income vs spending, where it goes (with subcategories), month-end forecast, yearly budgets, savings goals and spending by card.
- **Import**: a bank CSV or the Excel template. Every row is previewed with warnings and duplicate detection before anything is added.
- **Export and backup**: CSV of every entry, full JSON backup, and restore with a preview.
- **Light and dark themes** and a share button.

## How saving works

- Sign-in is shared by every app on [offthewall.dev](https://offthewall.dev), through [Supabase](https://supabase.com/) Auth with Google (`/shared/auth.js` in the site repo).
- Each person's ledger is one row in a Supabase (Postgres) table, stored in the same JSON shape as the app's full backup (`schemaVersion: 2`). Row-level security means only its owner can read or change it.
- Every save says which version it started from. If the ledger changed in another tab or on another device, the save is refused and the page asks you to reload, so nothing is silently overwritten.
- Earlier versions are kept automatically (at most one every 30 minutes, the newest 50), and the whole database is backed up nightly.
- **Settings → Your data → Delete my saved budget** removes your ledger from the server.

The table, its security rules and their tests live in the site owner's private database repo.

## Running it locally

This is a static single HTML file with no build step. It loads the shared sign-in from the main site (`/shared/vendor/` and `/shared/auth.js`), so run it alongside the [site repo](https://github.com/billywall732/billywall732.github.io) with this folder served at `/my-budget-ledger/`. On its own, everything except sign-in works, with the demo data.

`node tests/migrate.test.mjs` checks the old-to-new data conversion on a sample. Pass a backup file's path to check it on real data (the file is only read).

Sign-in works locally on `http://localhost:8123`, which is on the Supabase project's list of allowed addresses.

## Tech

Plain HTML/CSS/JavaScript in a single file (`index.html`), no framework, no build tooling. Deployed via GitHub Pages.

| Piece | Used for |
|---|---|
| Supabase (Auth + Postgres) | Sign-in with Google, and saving each person's ledger privately |
| IndexedDB + localStorage | Working offline and remembering settings in the browser |
| SheetJS (loaded on demand) | The Excel import template and bulk import |
| Hand-drawn SVG | Every chart, with no chart library |
| Web Share API | The share button |
| GitHub Pages + Cloudflare | Hosting at https://offthewall.dev/my-budget-ledger/, with security headers |

**Home-screen icon:** `app-icon.svg` (a gold coin) is the source for `icon-180.png` (iPhone) and `icon-192.png` / `icon-512.png` (Android, listed in `manifest.webmanifest`). The PNGs are screenshots of the SVG at those sizes; remake them after changing it. It matches the other Off the Wall app icons: one object on a dark glow in the app's color, with two white swooshes.

Ideas for what's next are tracked in [GitHub Issues](https://github.com/billywall732/my-budget-ledger/issues).

## License

[MIT](LICENSE)
