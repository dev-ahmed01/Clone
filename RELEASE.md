# Release process — Accom by Emlen (this repo)

This repo has two independent things it deploys to the same production
host (a Contabo VPS behind `skillsalazar.com`): **this repo's own site**,
and — via a workflow that happens to live here — **the separate
`AE-dashboard` repository**. See `ARCHITECTURE.md` §8 for the full
mechanics; this doc is the short "how do I ship a change" version.

## Shipping a change to the site (`accom-design-prototype/`)

1. **Branch from `main`.** Make your change under `accom-design-prototype/`.
2. **Run the checks locally before opening a PR:**
   ```bash
   cd accom-design-prototype
   npm ci
   npm run lint        # ESLint — correctness rules, no autofix
   npm run typecheck    # tsc --checkJs over the pure data/logic modules
   npm test             # node --test, the full unit/integration suite
   npm start &           # then, separately:
   node scripts/capture-layout.mjs   # Playwright layout/behavior assertions
   ```
3. **Open a PR.** Three workflows run automatically:
   - **`accom-prototype-qa.yml`** — lint, typecheck, syntax-check every live
     `.js` file, run the unit test suite, then a Lighthouse pass
     (performance/accessibility/best-practices/SEO, desktop + mobile).
   - **`accom-visual-preview.yml`** — runs `scripts/capture-layout.mjs`
     against a local server and uploads screenshots as a PR artifact, for a
     human to actually look at before approving.
   - **`accom-optimize-images.yml`** — only if `scripts/optimize_webp.py`
     itself changed; re-encodes the 4 source images and pushes the diff
     straight back onto your PR branch.
4. **Get it reviewed and merged to `main`.** This is the only approval gate
   today — see "Known gap" below.
5. **On merge, `accom-deploy-contabo.yml` deploys automatically** — no
   further human action, manual dispatch, or additional sign-off step
   exists between merge and production. It then independently
   re-verifies the live site (byte-for-byte file comparison plus a large
   Playwright assertion pass against `https://skillsalazar.com` itself,
   not just localhost) and fails loudly (with screenshots uploaded either
   way) if anything doesn't match what was just merged.

### Known gap vs. "a separate gated deploy step"

Unlike a staged rollout with a manual production-approval environment,
merging to `main` **is** the production trigger here — the only thing
standing between a merged PR and a live deploy is required PR review (a
GitHub branch-protection setting, not something in this repo's workflow
files) and the automated checks in step 3. Changing
`accom-deploy-contabo.yml` to add a manual approval gate was deliberately
**not** done as part of this restructuring pass: that workflow does a real
SSH deploy to a real production host using secrets this environment does
not have, so a mistake in it cannot be caught by any check available here
— only by actually running it. This is called out explicitly as a
recommended follow-up for a human with VPS/production access, in
`DECISIONS.md`.

## Shipping a change to AE-dashboard, from here

`accom-dashboard-contabo.yml` in this repo deploys `dev-ahmed01/AE-dashboard`,
not this repo's own code. To request a dashboard release: open a PR here
that updates `.github/ops/accom-dashboard-release.txt` to the exact commit
SHA of `AE-dashboard`'s `main` you want deployed, and merge it. The
workflow then polls `AE-dashboard`'s own CI (`CI` and
`Contabo production recovery rehearsal`) for that exact SHA, deploys only
once both are green, verifies `/api/health/ready`, and records the
verified SHA in `.github/ops/accom-dashboard-deployed.txt` on `main`. It
also runs unattended every 10 minutes and is a no-op if nothing changed.
You do not need to (and should not) touch this repo's own SSH secrets or
`.github/ops/*.sh` scripts to do this — see `.github/ops/README.md` for
the one-time setup those scripts handle.

## What CI will not catch for you

- CI never runs against production secrets locally — you cannot
  dry-run `accom-deploy-contabo.yml`'s actual SSH deploy step outside
  GitHub Actions.
- `accom-visual-preview.yml` uploads screenshots for a human to look at;
  it does not itself fail the build on a visual regression. Look at the
  artifact before approving a PR that touches `public/`.
