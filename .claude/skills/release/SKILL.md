---
name: release
description: Commit and push the current change to my-budget-ledger, then log it in Notion (Budget Ledger changelog + Idea Backlog). Only Billy starts this by typing /release.
disable-model-invocation: true
---

# /release

Billy typing `/release` is his OK to commit and push this change. Nothing else is.

1. **Check.** `git status` and `git diff`. If the change is visible, open the app at
   http://localhost:8123/?sample (see CLAUDE.md) and look. Stop and report if
   anything is broken.
2. **Commit.** One small commit, message in plain English (what changed and why).
   Never commit `.serena/` or anything with secrets.
3. **Push.** `git push` to `origin` (billywall732/my-budget-ledger). If on a branch other
   than `main`, ask Billy whether to push the branch or merge first.
4. **Notion, Projects** (`collection://384dad15-515e-42dd-9219-a778801a6da2`): on the
   "Budget Ledger" page, add a dated Changelog bullet (what, short commit hash, related
   Idea Backlog item) and update "Planned next".
5. **Notion, Idea Backlog** (`collection://2adf136c-3193-4653-a889-ff9241820c57`): move the
   matching item to Shipped with date + commit in "Next step", or create it already
   Shipped. Add follow-ups as Idea/Planned, linked via the Project relation.
   Query one data source at a time (free plan).
6. **Report** the commit hash, the push result and the two Notion links. If Notion is
   down, list the updates that still need making.
