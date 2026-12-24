# Decisions Log

Judgment calls made while writing `ARCHITECTURE.md` (December 2026 audit, branch `restructure/pro-setup`). Each entry records a non-obvious call and the evidence behind it, so a later reader can check or overturn it.

## 1. `listing-page.html` is "the" live property-detail page for iQ Kingston — not `listing-page-2.html`

`README.md` states plainly: *"`listing-page-2.html` is the sole maintained property-detail template. `listing.html` and `listing-page-3.html` are compatibility redirects only."* That is stale. Evidence it no longer holds:

- `public/listing-page-2.html` today is a 2-line file: a `<meta http-equiv="refresh">` + `location.replace('listing-page.html'+location.search+location.hash)` — functionally identical to `listing.html` and `listing-page-3.html`.
- `public/listing-page.html` is 4,379 lines of real markup/inline scripts and is the one that actually contains `id="rooms"`, `id="weGal"`, etc.
- `tests/page.test.mjs`'s test, titled *"only the approved listing page is a property layout,"* asserts exactly this: every `listing(-page(-\d+)?)?\.html` file **except** `listing-page.html` must redirect to it and must **not** contain `id="rooms"`.
- `accom-deploy-contabo.yml`'s live-internet `verify()` step byte-compares `listing-page.html` (not `listing-page-2.html`) against production, and its Playwright assertions navigate to `listing-page.html` and expect `<h1>iQ Kingston</h1>`.
- `home-catalogue.js` and `listing-archive.html`'s inline catalogue both point iQ Kingston's `url` at `listing-page.html`.
- `login.html`'s "Back to listing" link points at `listing-page.html`.

**Decision:** Treat `listing-page.html` as the live, canonical single-property page in the architecture doc, and call out `README.md` as stale rather than silently following it. Documented as cleanup candidate #6.

## 2. `kingston-qa-archive.html` / `kingston-qa-property.html` are fully superseded, not a parallel QA surface

`KINGSTON-QA.md` describes a real, separate internal QA archive (11 cards: iQ Kingston + 10 new properties, each opening a property-detail page by `?id=`). Today both files are single-line redirect stubs to the *production* `listing-archive.html`/`property-listing.html`. The 10 "new property IDs" the QA doc describes (quebec, axo, davidson, penrhyn, vibe, arbury, bright, tribu, rex, melrose) are exactly the 10 slugs now live in `listing-demo-data.js` and routed through `property-listing.html`.

**Decision:** Describe this as "the QA exercise was merged into production, and the QA-specific pages became pure redirects," rather than as two parallel, still-independent features. Supported further by `tests/kingston-qa.test.mjs`, whose assertions run directly against `listing-demo-data.js`/`listing-archive.html`/`property-listing.html` rather than against the `kingston-qa-*.html` files.

## 3. `app.js`/`data.js`/`styles.css`/`concept-one.css`/`approved-glass.css`/`kingston-qa-data.js` are classified as dead code, not "legacy but still relevant"

I verified via `grep` across every `.html` and `.js` file in `public/` that none of these files are referenced by `<script src>`, `<link href>`, or any dynamic string construction visible in the code. `data.js` is only reached via `app.js`'s `import`, and `app.js` is only reached via `tests/page.test.mjs`'s `import` — i.e., the only thing keeping these files "alive" is the test suite itself, not any served page.

**Decision:** Call these dead at runtime rather than "in use" or "unclear," since the evidence (exhaustive grep, confirmed by the redirect pages' own tests asserting the *opposite* file is canonical) is unambiguous. I did not delete them — they're listed only as cleanup candidates, per the task's instructions not to delete anything.

## 4. The repo's own `PRODUCT.md`/`DESIGN.md`/`AGENTS.md` describe a superseded architecture, and I treated the live site as ground truth over them

These docs consistently describe a single local prototype: one property (iQ Kingston), `app.js`/`data.js`-driven, no backend, local-only save/enquiry state, four AI-generated images, a room-comparison dialog. The live, CI-verified site is materially different: a multi-page marketing site, an 11-property searchable archive, a CMS catalogue bridge to a separate dashboard application, and a real (if non-transactional) login/account flow.

**Decision:** Where the docs and the deploy pipeline / tests disagreed, I followed the deploy pipeline and tests, because the task explicitly says the checklist must describe "what exists TODAY" and must be accurate rather than aspirational, and because CI's live-site `verify()` and Playwright assertions are the strongest possible evidence of current production behaviour — stronger than prose docs that are dated 26 October 2026 and were evidently not revisited after later work (e.g. the Kingston QA merge, the CMS catalogue bridge, the dashboard login bridge) landed.

## 5. "Listing Page 2" as a codename vs. the literal file `listing-page-2.html`

`public/assets/ae-design-system.css` opens with the comment `AE Design System · Listing Page 2`, and that stylesheet is loaded by `listing-page.html` (the real page) and `property-listing.html` — not by the file literally named `listing-page-2.html` (which is a redirect stub). I concluded these are two unrelated uses of similar-looking names: an internal project/iteration codename ("Listing Page 2," presumably the second major visual iteration of the property-detail page) versus a leftover filename from an earlier set of alternate-layout experiments that were later collapsed into redirects.

**Decision:** I did not find a commit message, README note, or design doc that explicitly confirms this reading — it's my best inference from the available file contents, so I flagged it as an open question in `ARCHITECTURE.md` §11 rather than stating it as settled fact.

## 6. Scope of the cross-repo deploy relationship write-up

`accom-dashboard-contabo.yml`, `enable-accom-dashboard-deploy.sh`, and the two `.github/ops/accom-dashboard-*.txt` files all deploy and track a *different* GitHub repository (`dev-ahmed01/AE-dashboard`) from this one. I documented the mechanism precisely (SSH key reuse, the two-command dispatcher, the CI-green polling gate, the two tracking files' read/write roles) because the task called this out explicitly as something to get right, but I did not attempt to open or audit the `AE-dashboard` repository itself — it's out of scope for this repo's architecture doc, and I said so explicitly in the Open Questions section rather than guessing at its internals.

## 7. `audit/amber/`, `.agents/`, `.codex/`, `.impeccable/`, `skills-lock.json`, `roast-room/`, `.playwright-mcp/` treated as non-product

Per the task's own framing, I gave these one line each (or a short paragraph for `audit/amber/`) rather than deep-diving them: they are prior research output, AI-agent tooling scaffolding, or (for `roast-room/` and `.playwright-mcp/`) apparently-inert leftovers, not part of the deployed product. I flagged `.playwright-mcp/` and `roast-room/` as cleanup candidates since nothing in the repo references them, but did not investigate further who created them or why.

---

# Restructuring decisions (branch `restructure/pro-setup`, same audit pass)

These are the judgment calls made while actually restructuring the repo toward "a professional production layout," per the task that commissioned the architecture audit above.

## 8. Did not move or rename anything under `public/`

This is the single highest-leverage decision of the whole pass, so it gets stated plainly: **no file under `accom-design-prototype/public/` was moved, renamed, or had its URL changed.** The task asked for "clear separation of pages/routes, components, services, config, utils and styles," which for a conventional framework app usually means a physical directory reshuffle. Here that would mean:

- Rewriting every `<script src>`/`<link href>` across ~15 HTML files.
- Rewriting `accom-deploy-contabo.yml`'s hardcoded live `verify()` calls and its Python asset-URL scanner (both match on literal paths like `assets/accom-home.js`).
- Rewriting `deploy-accom-listing.sh`'s server-side verify loop (also path-literal).
- Trusting all of the above to be correct **without being able to run the actual deploy against production** — this environment has no SSH key, no VPS access, and no way to dry-run `accom-deploy-contabo.yml`'s real deploy step. A single typo in a renamed path would silently break the next production deploy, with the failure only surfacing when someone else merges to `main`.

Given the task's own non-negotiable rule — "nothing on the checklist may break" — and that this specific risk is structurally unverifiable from here, I judged a physical file-tree reorg not worth it. I made the layering explicit where it's genuinely free to express (ESLint/jsconfig file groupings by role: pages vs. feature scripts vs. shared/bridge scripts vs. vendor) and treated the documentation (`ARCHITECTURE.md` §3–§5, which already groups every file by feature area and live/dead status) as the "clear separation" deliverable instead of a directory move. If a human with real VPS/production access wants the physical move done later, `ARCHITECTURE.md` §4–§5's groupings are the ready-made plan for it — they'd just also need to update `accom-deploy-contabo.yml`, `deploy-accom-listing.sh`, and `accom-visual-preview.yml`'s path filters in the same change, and actually exercise a deploy to verify.

## 9. Removed confirmed-dead code (and its dedicated tests), left everything else alone

`app.js`, `data.js`, `styles.css`, `concept-one.css`, `approved-glass.css`, `kingston-qa-data.js` were confirmed (§10 items 1–3 above) to be loaded by zero live pages — deleting them changes zero visible behavior, which is exactly what "no dead code" should mean here. Deleted `tests/data.test.mjs` (its only subject was `data.js`) and replaced CI's pointless `node --check public/app.js`/`public/data.js` with a loop over every live `public/*.js`/`public/assets/*.js` file — strictly broader coverage of the code that's actually shipped. Did **not** touch the near-dead media (`ensuite.webp`/`studio.webp`/`study.webp`, §10 item 4) — the task's rules say not to delete data, and while these are arguably "dead" rather than "data" in the strict sense, I erred conservative on anything binary/media-shaped. Did not touch `screenshots/*`, `roast-room/` (empty, nothing to delete), or the stale Montserrat/Poppins font question (§10 item 7) — that's a brand-vs-reality discrepancy, not a code cleanup, and changing the live font would be a visible behavior change explicitly forbidden by the task.

## 10. Lint and typecheck: real devDependencies, scoped honestly rather than silenced

Added ESLint (flat config) as the actually-missing CI check relative to AE-dashboard (which already had unit tests + a form of smoke test). Configured globals per directory instead of disabling `no-undef` wholesale, and specifically declared the two genuine (and correct, pre-existing) cross-script global-sharing patterns — `catalogue-bridge.js` and `accom-we-gallery.js` each read globals that another `<script>` on the same page defines — as real ambient globals rather than either "fixing" them (they're not bugs) or blanket-disabling the rule.

For typecheck (`tsc --checkJs`), running it against every live script surfaced ~300 errors rooted in `querySelector` returning generic `Element`/`EventTarget` and several undeclared `window.*` globals — fixing all of that honestly would mean adding real JSDoc type annotations throughout genuinely complex, production-deployed interaction code (gallery lightbox, scroll-pinned animation, form validation) with no way to fully regression-test the result here. I scoped `jsconfig.json` to exactly the files that are pure data or pure logic with no DOM coupling (`dashboard-config.js`, `catalogue-bridge.js`, `listing-demo-data.js`, `listing-demo-media.js`, `home-catalogue.js`, `country-codes.js`) and declared the rest out of scope explicitly in both this file and a code comment in `jsconfig.json`, rather than quietly leaving `checkJs` off project-wide. This is real, if partial, type safety — not a rubber stamp.

## 11. Could not get `scripts/capture-layout.mjs` (or the live Playwright checks) to run clean in this environment — verified it's pre-existing, not a regression

Running `node scripts/capture-layout.mjs` locally against this restructured branch times out at its very first `page.waitForFunction` (an account-dialog iframe height assertion, `scripts/capture-layout.mjs:24`), after 30s. Before concluding this restructuring broke anything, I checked out the original pre-restructure commit (`8868abc`, before any work in this pass) into a scratch clone and ran the identical script against the identical unmodified code — **it times out at the exact same line**, with no changes of mine present. This is a pre-existing limitation of this sandboxed environment (likely headless-Chromium animation timing and/or the environment's restrictive outbound network policy, which blocked several unrelated hosts during the same run), not something introduced here.

What I could and did verify locally, on every commit in this pass: `npm run lint`, `npm run typecheck`, `npm test` (106/106), `node --check` on every live script, and a direct HTTP smoke test of every live route (`/`, `index.html`, `listing-archive.html`, `listing-page.html`, `property-listing.html?id=arbury`, `login.html`, and the three legacy redirect stubs) all returning `200`. The full Playwright suite (`scripts/capture-layout.mjs`, `accom-visual-preview.yml`, and `accom-deploy-contabo.yml`'s live-site assertions) needs to be exercised in GitHub Actions' CI environment — which has full network access and a non-sandboxed browser — as the authoritative check before this branch's PR is merged. I'm flagging this explicitly in the PR rather than claiming a level of verification I could not actually perform here.

## 12. Did not add a manual production-approval gate to `accom-deploy-contabo.yml`

The task asked for "a separate gated step for deploying to production." Today, merging to `main` is itself the production trigger for this repo's own deploy (see `RELEASE.md`'s "Known gap" section) — there's required PR review as a gate, but no additional manual-approval environment inside the workflow itself. I considered adding a `environment:` protection rule or an explicit `workflow_dispatch`-only trigger, but `accom-deploy-contabo.yml` performs a real SSH deploy to a real production host using secrets unavailable in this environment, so I cannot test any change to it before it's the next thing that runs for real. Given the task's explicit rule to never deploy or touch production, and that an untested change to the one workflow that does touch production is a worse risk than leaving a known, documented gap, I left it as-is and called this out as a recommended follow-up in `RELEASE.md` for a human with actual VPS/production access to implement and verify.

## 13. Merge conflict with `main` (after this PR was opened): kept `app.js` deleted, and flagged a likely bug on `main` rather than fixing it myself

While this PR was open, two more PRs merged to `main`: **#68** removed the same non-product tooling (`.agents/`, `.codex/`, `.impeccable/`, `.playwright-mcp/`, `audit/`, `roast-room/`, `skills-lock.json`, root `AGENTS.md`) that this PR's own cleanup pass had partially covered (we'd both independently deleted `.playwright-mcp/`; no conflict), and **#69**, titled "Wire the property enquiry form to the self-hosted admin," added 42 lines of real `fetch()`-based enquiry-submission logic to `accom-design-prototype/public/app.js` — the exact file this PR deletes as confirmed-dead code (§9/§10 above).

Merging `origin/main` into this branch produced exactly one conflict: a modify/delete on `app.js`. Before resolving it, I re-verified against the **current** `main` (post-#68 and -#69) that `app.js` is still not referenced by any `<script src>` in any `.html` file under `public/` — it isn't; the diff for both new commits touches no HTML file at all, and the live homepage's actual enquiry-handling script is (and remains) `assets/accom-home.js`, loaded by `index.html`. So PR #69's new logic, however well-intentioned, is wired into a file nothing serves to a browser — it cannot run in production. That is a real bug on `main`, independent of anything in this PR.

**Resolution**: kept this branch's deletion of `app.js` (and `data.js`, which only `app.js` imports) — re-affirming, not reopening, this branch's existing conclusion — rather than resurrecting a dead file to preserve someone else's unreachable logic. I did **not** attempt to fix PR #69's actual bug (e.g. by porting that logic into the live `accom-home.js`) as part of resolving this merge conflict: that's a separate, already-merged change to `main` that deserves its own reviewed PR, not a fix smuggled into an unrelated restructuring branch's conflict resolution. Flagging it here, and told the user directly, so a human can decide whether/how to port the enquiry-wiring intent into the file that's actually live.

Verified after the merge: `npm ci && npm run lint && npm run typecheck && npm test` all green (106/106 tests, 0 lint errors) on the merged tree.

## 14. Second merge conflict with `main`: adopted the new `master/`+`pages/`+`public/`(generated)+`do-not-touch/` layout, re-applied this branch's deletions and tooling paths on top of it

While this PR was still open, **#70** ("Restructure Accom into master/ + pages/ source with do-not-touch/ tooling") merged to `main` and did, directly on `main`, essentially the full physical file-tree reorganization this branch's §8 explicitly declined to attempt from this environment: `master/` is now the editable shared source, `pages/` holds one HTML file per page, `public/` is a **generated** artifact assembled byte-for-byte from `master/`+`pages/` by `do-not-touch/scripts/build.mjs` (verified to keep it byte-identical to the pre-restructure `public/`), and everything non-product (tests, scripts, screenshots, source PNGs, the historical design docs) moved under `do-not-touch/`. CI was updated accordingly on `main`.

Merging `origin/main` into this branch produced 3 conflicts, all mechanical:
- `accom-prototype-qa.yml` and `package.json`: combined this branch's `lint`/`typecheck` scripts/steps with `main`'s new `build`/`verify-build` scripts/steps, updating the syntax-check loop from `public/*.js public/assets/*.js` to `master/*.js master/assets/*.js` (there is no more reason to check the generated copy once the source is checked).
- `do-not-touch/tests/data.test.mjs`: `main`'s restructure renamed `tests/data.test.mjs` to this path (carrying `data.js` forward unchanged); this branch had deleted the original. Re-deleted it at its new location, for the same reason as always: `data.js` (now `master/data.js`) is still not referenced by any page.

That last point is the one that needed real verification, not just a mechanical path update: `main`'s restructure brought `master/app.js`, `master/data.js`, `master/styles.css`, `master/concept-one.css`, `master/approved-glass.css`, and `master/kingston-qa-data.js` back into the tree unchanged (including PR #69's enquiry-wiring edits to `app.js`, see §13) — because its own stated goal was byte-identical preservation, not cleanup, and `build.mjs` copies `master/`'s *entire* contents into `public/` regardless of whether any page references a given file. I re-verified against the restructured tree, the same way as the first time: grepped every file under the new `pages/` for `app.js`/`data.js`/etc. (one hit, `property-listing.html`, confirmed a false-positive substring match on `listing-demo-data.js`/`listing-demo-media.js`, not the files themselves) — still zero real references. Re-deleted all six at their new `master/` locations and the renamed test.

This resolution is self-consistent in a way worth stating plainly: `public/` in this branch already lacked these six files (deleted in §9, before `main`'s restructure existed), so once they're also gone from `master/`, running `do-not-touch/scripts/build.mjs` regenerates `public/` with **zero diff** — confirmed directly (`npm run build` followed by `git status`/`git diff` showed no changes). Had I instead kept them in `master/` "because main did," `verify-build` would immediately fail on this branch (generated `public/` would gain files back that the already-committed `public/` doesn't have), so keeping them deleted isn't just my preference carried over stubbornly — it's the only choice that keeps the new build pipeline's own consistency check passing.

Also updated, since they pointed at now-moved paths: `eslint.config.js` and `jsconfig.json` now target `master/**` (the real editable source) instead of `public/**` (now a generated copy — linting/type-checking it too would just duplicate the same findings against stale generated output), `do-not-touch/tests/**`/`do-not-touch/scripts/**` instead of the old `tests/**`/`scripts/**`; `RELEASE.md` and `.env.example` updated to describe the new `master/`+`pages/`+`public/`(generated)+`do-not-touch/` layout and the `build`/`verify-build` steps.

Verified after this second merge, on the fully restructured tree: `npm ci && npm run lint && npm run typecheck && npm run build && npm run verify-build && npm test` all green (0 lint errors, typecheck clean, build produces no diff, 106/106 tests), plus a direct HTTP smoke test of 10 live routes (`/`, `listing-page.html`, `listing-archive.html`, `property-listing.html?id=arbury`, `login.html`, the three legacy redirects, `kingston-qa-archive.html`, `image-sources.html`) all returning `200`.
