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
