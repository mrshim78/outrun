# MIATA RUN — Project Core Instructions

## Project Overview
- **Repo:** `mrshim78/outrun` (**MIATA RUN**) — static vanilla ES-module HTML5 Canvas pseudo-3D arcade coastal racer (`index.html`, `styles.css`, `src/`).
- No build step is required; serve the repository root directly over HTTP for local testing.

## Branch & Git Hygiene
- Before starting any ticket, sync `main` (`git checkout main && git pull --ff-only origin main`) because other tickets may be merged in parallel windows.
- Always work on a dedicated branch (`feat/...`, `fix/...`, `chore/...`). Never commit directly to `main`.

## End-of-Ticket Workflow (Required)
After completing the code changes for a ticket:
1. **Verify:** Run syntax/sanity checks (`node --check` on modified `src/*.js` files and any relevant unit or browser checks).
2. **Check test servers:** Check whether a local preview/test HTTP server is currently running for the branch/worktree being tested, and report its URL if one is up.
3. **Offer to start a server if none is running:** If no test server is running for the change, **offer to spin one up** — a lightweight no-cache HTTP server serving the current workspace/worktree with `Cache-Control: no-store` — so the user can test live.
4. **Wait for user verification, then offer PR:** Once the user verifies the change, **offer to commit, push the branch, and open a PR** (referencing `Closes #<n>`). Never push, open a PR, or merge to `main` without explicit user approval.

## Post-Merge / Production Ship Routine
After a PR is squash-merged to `main` (with `--delete-branch`):
- Fast-forward local `main` and delete the local feature branch.
- Immediately fetch and display the refreshed live GitHub ticket list (`gh issue list --state all`) with a live **Status** (`Open` / `Closed`) column.

## Static Hosting & Caching Notes
- Because the app is served statically (including GitHub Pages, where files may cache independently), avoid unnecessary cross-module ESM named-export churn when values can be derived locally.
- Always send `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` headers on local preview servers so edits reflect immediately.
