# Architecture — Accom by Emlen (`accom-design-prototype`)

This document describes the repository **as it exists today** (audited December 2026, on branch `restructure/pro-setup`). It is written to be the baseline for a future restructuring effort. Its feature checklist (§9) is the regression checklist: anything checked there currently works in production and must keep working after any refactor.

> **This is a live, production-deployed site.** The public pages in `accom-design-prototype/public/` are served today at **https://skillsalazar.com**. CI (`.github/workflows/accom-deploy-contabo.yml`) deploys every push to `main` straight to that domain and then does byte-for-byte and pixel-level verification against the live site. Treat every file under `public/` as production code, not a prototype, regardless of what the repo's own README/PRODUCT.md/DESIGN.md say (see §10 — those docs describe an earlier, now-superseded single-page prototype).

---

## 1. Overview

**Accom by Emlen** is a UK student-accommodation marketing and lead-generation site. It helps prospective students (especially international students) browse student housing across several UK cities/universities, compare rooms and prices, and submit an enquiry to a human consultant. It explicitly does **not** take payment or confirm bookings itself — booking happens with the accommodation provider, with Accom acting as a guidance/cashback layer.

The production site is a **separate companion system from the one this repo's own internal docs describe**:

- What's actually live: a marketing homepage, a searchable/filterable property archive, a dedicated "iQ Kingston" property-detail page, a generic property-detail template serving 9 further properties, a login entry point, and a bridge to a separate authenticated "AE dashboard" application (`dashboard.skillsalazar.com`), plus a live CMS catalogue merge via `fetch()` to that dashboard's API.
- What `README.md`/`PRODUCT.md`/`DESIGN.md`/`docs/**` describe: an earlier, single-file, student-persona-driven "property-detail prototype" (`app.js` + `data.js` + `styles.css`/`concept-one.css`/`approved-glass.css`) for one fictionalised iQ Kingston page. That code still physically exists in the repo and still has passing unit tests, but **no live HTML page loads it any more** — it has been superseded in place without the prose docs being updated. See §10 and `DECISIONS.md`.

There is **no framework, no bundler, no TypeScript, no build step**. Every page is hand-written static HTML with inline and external vanilla JS/CSS, served byte-for-byte by a ~25-line Node `http` server. Styling is plain CSS (no Sass/PostCSS/Tailwind). The one third-party runtime library (GSAP + ScrollTrigger) is vendored as plain `.js` files under `public/assets/vendor/`, not installed via npm.

### Who it's for
- Prospective UK/international students comparing student accommodation (primary).
- Parents/guarantors checking terms.
- Internal team members using the (separate, not-in-this-repo) AE dashboard for CMS/catalogue/auth, reached via `dashboard.skillsalazar.com`.

### Deployment reality
- Production host: a Contabo VPS (`91.90.83.21`), reverse-proxied/served via Docker Compose, domain `skillsalazar.com`.
- Deploy mechanism: GitHub Actions SSHes into the VPS as a restricted `deploy` user whose key can only run one fixed dispatcher command; the dispatcher can only run one of two root-owned, root-installed shell scripts. CI then independently re-verifies the live site over plain HTTPS from the internet.
- A **second, unrelated repository** (`dev-ahmed01/AE-dashboard`) is deployed to the **same production host** by a workflow that lives in *this* repo (`accom-dashboard-contabo.yml`). See §8.

---

## 2. Tech stack

| Concern | What's actually used |
|---|---|
| Language | Vanilla JavaScript (ES modules in the legacy `app.js`/`data.js` pair; plain IIFEs everywhere else), HTML5, CSS3. No TypeScript anywhere. |
| Runtime/server | Node.js. `package.json` declares `"engines": { "node": ">=20" }`; CI workflows pin `node-version: "22"`. `server.mjs` uses only `node:http`, `node:fs`, `node:path` — no Express, no framework. |
| Bundler/build | None. No webpack/vite/esbuild/rollup. Assets are referenced directly with `?v=<hash-ish>` cache-busting query strings hand-edited in the HTML. |
| CSS | Hand-written CSS files, cascaded and layered by load order (see §5). No preprocessor. |
| Animation | **GSAP 3.15.1** + **ScrollTrigger 3.15.1**, vendored verbatim as `public/assets/vendor/gsap-3.15.1.js` and `scrolltrigger-3.15.1.js` — not an npm dependency, not in `package.json`. Used only for the homepage "Benefits" pinned scroll-stack/flip animation. |
| Testing | Node's built-in test runner (`node --test`, via `npm test`). No Jest/Mocha/Vitest. |
| Browser automation (dev/CI only) | **Playwright** (`playwright@1.56.1`), installed ad hoc with `npm install --no-save` inside CI steps and inline Node scripts — never a project dependency, never checked into `package.json`. Used for the visual-preview workflow, `scripts/capture-layout.mjs`, and the live post-deploy verification script embedded in `accom-deploy-contabo.yml`. |
| Performance auditing | **Lighthouse** (`lighthouse@12`, via `npx --yes`), run against a local server instance in CI (`accom-prototype-qa.yml`). |
| Image optimization | Python 3.11 + **Pillow 11.3.0** (`scripts/optimize_webp.py`), re-encodes 4 legacy PNG source images to WebP. Only runs in CI when that one script file changes (`accom-optimize-images.yml`). |
| Fonts | Google Fonts, loaded via `<link>`: **Bricolage Grotesque** (headings) and **Montserrat** or **Poppins** (body — inconsistently; see §10) depending on the page. |
| Package manager | npm, but the only `package.json` in the repo is inside `accom-design-prototype/`; there is no root-level `package.json`. |

---

## 3. Current folder layout

```
/ (repo root)
├── AGENTS.md                     Codex/agent instructions: brand constraints, non-negotiable design brief
├── ARCHITECTURE.md                This file
├── DECISIONS.md                   Judgment-call log for this audit
├── skills-lock.json                Lockfile for third-party "skill" packs installed into .agents/skills (tooling, not product)
├── .agents/skills/**               Vendored Claude/Codex "skill" packs (design-board personas, frontend-design guidance, etc.) — agent tooling, not product code
├── .codex/hooks.json               Codex CLI hook config (runs an "impeccable" lint hook after Edit/Write) — tooling only
├── .impeccable/config.local.json   Local consent flag for the "impeccable" hook tool — tooling only
├── .playwright-mcp/                Ad hoc console/page-snapshot logs left behind by an interactive Playwright MCP browsing session — not part of the product, not referenced by any script
├── roast-room/                     Empty directory. No files, no references found anywhere in the repo.
├── audit/amber/                    A prior, one-off automated competitive audit of a rival site ("Amber student housing"): route inventories, CSS/token dumps, screenshots and findings captured via Chrome DevTools MCP/Playwright MCP. Reference material for design decisions, not code that runs.
└── accom-design-prototype/         The entire product: static site + its own tests, scripts, docs
    ├── package.json                 "start" → node server.mjs; "test" → node --test; engines.node >=20
    ├── server.mjs                    ~25-line static file server (see §6)
    ├── AGENTS.md / README.md / PRODUCT.md / DESIGN.md / KINGSTON-QA.md   Product/design docs — describe an EARLIER architecture, now partly stale (§10)
    ├── .gitignore
    ├── .impeccable/, .superpowers/    More agent-tooling scaffolding, not product code
    ├── docs/
    │   ├── design/                    ~10 design-decision write-ups (homepage sections, property-detail revisions, a "design-board" multi-persona audit)
    │   ├── ux-research/                evidence.md (a sourced evidence register informing UX choices) and persona-evaluation.md (4 hypothetical personas)
    │   ├── surfaces/property-detail.md  A short "direction contract" brief for the property-detail page's visual thesis
    │   └── superpowers/plans|specs/     Two planning/spec documents for the 26 Oct 2026 property-detail work
    ├── scripts/
    │   ├── capture-layout.mjs          Playwright script: renders listing-page.html (and the account dialog) at 11 viewports, asserts dozens of exact layout/behaviour invariants, saves screenshots to screenshots/
    │   └── optimize_webp.py             Re-encodes 4 source PNGs (ensuite/lounge/studio/study) to WebP via Pillow
    ├── source-assets/                  The 4 original PNG images optimize_webp.py reads from (ensuite.png, lounge.png, studio.png, study.png)
    ├── screenshots/                     Checked-in sample screenshots + Lighthouse HTML report from earlier manual runs
    ├── tests/                          5 Node test files (see §7, §9)
    └── public/                         Everything server.mjs serves — the actual deployed site (see §4, §5)
```

```
.github/
├── workflows/
│   ├── accom-deploy-contabo.yml       Production deploy + live verification for THIS repo's site (skillsalazar.com)
│   ├── accom-dashboard-contabo.yml    Production deploy for the SEPARATE AE-dashboard repo, orchestrated from here (see §8)
│   ├── accom-prototype-qa.yml         PR-time unit tests + Lighthouse
│   ├── accom-visual-preview.yml       PR-time Playwright layout screenshots
│   └── accom-optimize-images.yml      PR-time auto-commit of re-encoded WebP images
└── ops/
    ├── README.md                       One-time setup instructions for the Contabo deploy SSH key/sudoers
    ├── deploy-accom-listing.sh          The root-owned script the CI SSH key is restricted to running (deploys THIS repo's public/ via Docker Compose)
    ├── enable-accom-dashboard-deploy.sh Interactive, human-run script that widens the same CI key to also allow the dashboard's deploy command
    ├── accom-dashboard-release.txt      A commit SHA: "please deploy this AE-dashboard commit" (edited by hand/PR to request a dashboard release)
    └── accom-dashboard-deployed.txt     A commit SHA: "this is the AE-dashboard commit actually verified live" (written only by CI, after verification)
```

---

## 4. Every page/route in `public/`

All paths are relative to `https://skillsalazar.com/`. "Live-verified" means `accom-deploy-contabo.yml`'s `verify()` function fetches that exact path from production over the internet on every deploy and byte-compares it to the checked-out file — the strongest evidence a page is the real, current one.

| File | Route(s) | What it renders | Status & evidence |
|---|---|---|---|
| `index.html` | `/` and `/index.html` | Marketing homepage: hero search, "Accom difference" cards, city tiles, property rail ("Accommodation on offer"), quick-filter pills, consultation CTA, "How to book" steps, GSAP pinned Benefits stack, founder's note + enquiry form, universal footer | **Live, current.** Verified by `accom-deploy-contabo.yml` (`verify '' index.html` and `verify index.html index.html`), plus a full Playwright rendered-DOM assertion pass at 1440/390px. |
| `listing-archive.html` | `/listing-archive.html` (+ query params: `q`, `type`, `bills`, `budget`, `university`, `city`, …) | The searchable/filterable property archive: 11 inline property records, sort/city/university pills, "all filters" dialog (budget, move-in, payment, type, bills, amenity, locality, commute, saved-only), pagination (8/page), save-to-favourites, guidance rail | **Live, current.** Verified by `verify()` in CI; extensively Playwright-asserted (filter pill geometry, menu behaviour, pagination, saved dialog, sticky guidance rail) at 3 widths. |
| `property-listing.html` | `/property-listing.html?id=<slug>` — slugs: `quebec, axo, davidson, penrhyn, vibe, arbury, bright, tribu, rex, melrose` | Generic property-detail template, hydrated client-side from `listing-demo-data.js` + `listing-demo-media.js` by `<script id="demo-property-hydration">`. Gallery, overview, offers ticket, amenities drawers, location/landmarks dialog, room cards + room-detail dialog, policy accordions (payments/rules), FAQs, similar properties, sticky booking rail | **Live, current.** Verified by `verify()` in CI (byte-for-byte on the template file itself) and exercised end-to-end by Playwright with `id=arbury` (asserts h1 = "Arbury Court", approved logo, drawers, room dialog). Linked from `home-catalogue.js` and `listing-demo-data.js` for every non-iQ property. |
| `listing-page.html` | `/listing-page.html` | The single, dedicated property-detail page for **iQ Kingston** specifically — structurally near-identical component set to `property-listing.html` (same section IDs: gallery, overview, offers, amenities, location, rooms, payments, rules, faqs, reviews, similar-properties) but statically authored rather than data-hydrated for this one property | **Live, current — this is "the" property page**, despite `README.md` claiming `listing-page-2.html` holds that role (stale; see §10/DECISIONS.md). Verified by `verify()` in CI; its own `tests/page.test.mjs` test is literally titled *"only the approved listing page is a property layout"* and asserts the other three `listing*.html` files are redirects to it. Also exercised by `scripts/capture-layout.mjs` (11 viewports) and the live Playwright check in `accom-deploy-contabo.yml` (asserts h1 = "iQ Kingston"). |
| `listing.html` | `/listing.html` | Nothing — pure compatibility shim. `<meta http-equiv="refresh">` + `location.replace('listing-page.html'+search+hash)`, preserving query string and fragment | **Legacy redirect, kept intentionally** for old inbound links. Confirmed by `deploy-accom-listing.sh`'s verify loop (SSH-side) and by `tests/page.test.mjs`. Not in the internet-facing CI `verify()` list (only checked by the separate server-side SSH deploy script). |
| `listing-page-2.html` | `/listing-page-2.html` | Same redirect shim as `listing.html`, target `listing-page.html` | **Legacy redirect.** Despite its name and despite `README.md` calling it "the sole maintained property-detail template," this file today contains only the 2-line redirect stub — see §10. |
| `listing-page-3.html` | `/listing-page-3.html` | Same redirect shim | **Legacy redirect**, same evidence as above. |
| `kingston-qa-archive.html` | `/kingston-qa-archive.html` | Nothing — redirects to `listing-archive.html` | **Legacy redirect / fully superseded.** `KINGSTON-QA.md` describes this as a once-real internal QA archive page with 11 cards; it has since been collapsed into a 1-line redirect because its 10 extra properties were merged into the real `listing-archive.html`/`listing-demo-data.js` catalogue (`tests/kingston-qa.test.mjs` now tests the production files directly, not a separate QA page). |
| `kingston-qa-property.html` | `/kingston-qa-property.html?id=<id>` | Nothing — redirects to `property-listing.html` (preserving query/hash) | **Legacy redirect / fully superseded**, same story as above. |
| `login.html` | `/login.html` | A minimal "Sign in" card. No `<input type="password">` — real auth lives entirely on the separate dashboard. `dashboard-link.js` intercepts clicks on the nav/login links across every page and opens a modal `<dialog>` with a sandboxed `<iframe>` pointed at `dashboard.skillsalazar.com/account-dialog`, instead of this page's content, whenever JS is available | **Live, current**, but mostly superseded at runtime by the `dashboard-link.js` modal — this static page is the no-JS/fallback destination. Uses the older `site.css`/`site-routes.css`/`rail-refinement.css` stack rather than the newer `assets/ae-design-system.css` stack (see §10). Not in the CI `verify()` list. |
| `image-sources.html` | `/image-sources.html` | A tiny static credits page for photo attributions, linked from every page's footer under "Legal & information" | **Live, current.** Not individually `verify()`-ed in CI, but linked from the universal footer on every page. |

### Not routed / not shipped as pages
- `account-dialog` (referenced as `/account-dialog?mode=login`) is **not a file in this repo** — it's a path on the separate dashboard origin (`dashboard.skillsalazar.com`), loaded cross-origin inside the `<iframe>` `dashboard-link.js` creates.

---

## 5. Every JS/CSS module under `public/`, grouped by feature area

### Root-level `public/*.js` and `public/*.css`

| File | Purpose | Live? |
|---|---|---|
| `app.js` | Legacy single-page prototype engine (room list render, compare, tenancy total, enquiry validation) — ES module, `import … from './data.js'` | **Dead at runtime.** Not `<script src>`'d by any current HTML page. Still covered by `tests/page.test.mjs`'s import and by nothing else. |
| `data.js` | Legacy prototype's data module: the original single `property`/`rooms` dataset for iQ Kingston, `formatMoney`, `totalRent`, `filterRooms`, `validateInquiry`, `readInquiryValues` | **Dead at runtime** (same reason), but still directly unit-tested by `tests/data.test.mjs` — those tests pass today even though no page loads the module. |
| `styles.css`, `concept-one.css`, `approved-glass.css` | Three layered stylesheets from the legacy prototype's design-iteration history (base styles → "Concept One" art direction → "approved glass" mockup, loaded last) | **Dead at runtime.** Not `<link>`'d by any current HTML page. |
| `site.css` | A copy/fork of the legacy `styles.css` ("source copy; preserve existing cascade order"), used by the newer site shell | Live — loaded by `login.html` only. |
| `site-routes.css` | Overrides for the Home/Listing/Login "simple route" shell's header nav | Live — loaded by `login.html` only. |
| `rail-refinement.css` | Branding + Google-Map-related utility styles for the older page shell | Live — loaded by `login.html` only. |
| `responsive.css` | Shared responsive-layout foundation (rem-based touch targets, mobile gutters) | **Live, widely used** — loaded by `index.html`, `listing-page.html`, `listing-archive.html`, `property-listing.html`, `login.html`. |
| `account-dialog.css` | Styling for the login/signup modal `<dialog>` (rounded corners, `::backdrop` blur, height-transition animation) | Live — injected dynamically by `dashboard-link.js` (not a static `<link>`) on every page it runs on. |
| `data.js`-adjacent media: `listing-demo-data.js` (4,695 lines) | The full dataset (10 properties × 4 rooms × tenancies, galleries, policies, offers) behind `property-listing.html` and cross-checked against `listing-archive.html`'s inline `properties` array | **Live**, loaded by `property-listing.html`. |
| `listing-demo-media.js` | Companion image-URL lookup table for the above | Live, loaded alongside `listing-demo-data.js`. |
| `kingston-qa-data.js` | The original 10-property QA dataset that predates `listing-demo-data.js` | **Dead at runtime** — referenced by nothing (`grep` finds zero HTML/JS references); superseded in place by `listing-demo-data.js`. |
| `catalogue-bridge.js` | Fetches `https://dashboard.skillsalazar.com/api/listing-catalogue`, maps CMS-published properties into the same shape as the static `properties` array, merges/replaces into it, and re-renders | Live — loaded only by `listing-archive.html`. |
| `dashboard-config.js` | Sets `window.AE_DASHBOARD_ORIGIN = 'https://dashboard.skillsalazar.com'` — the one place the dashboard's origin is configured | Live — loaded (deferred) by `index.html` and `login.html` (and implicitly relied on anywhere `dashboard-link.js` runs). |
| `dashboard-link.js` | The login/account bridge: validates `AE_DASHBOARD_ORIGIN`, builds a sandboxed iframe modal, does `postMessage` origin/source/shape checks, resizes the iframe to the dashboard's reported height, redirects on `accom-account-signed-in` to `/student` or `/admin` on the dashboard origin. No credentials ever touch this origin. | Live, same pages as `dashboard-config.js`. |

### `public/assets/*.js` — feature scripts

| File | Feature area | Purpose |
|---|---|---|
| `home-catalogue.js` | Homepage data | Static `window.ACCOM_HOME_CATALOGUE` array (10 properties incl. iQ Kingston), documented as mirroring `listing-archive.html`'s inline array; `tests/home.test.mjs` fails if they drift. |
| `accom-home.js` | Homepage | Renders homepage sections 02–09 from the catalogue: city tiles, property rail cards, quick-filter pills (deep-link into archive query params), consultation/how-it-works wiring, and the "Let's find your next home" enquiry form (client-side only, explicitly never fakes a successful send — `AE_ENQUIRY_ENDPOINT`-gated). |
| `accom-home-hero.js` | Homepage hero | Rotating search-hint text, rotating second headline phrase, a custom accessible combobox/listbox for place suggestions (keyboard nav, no native `<datalist>`), plain-language → structured filter translation on submit (`studio`/`en suite`/`bills included` → hidden fields), pointer parallax. |
| `accom-home-top.js` | Homepage header | Glass navigation scroll-state toggling, mobile nav open/close, pointer-reactive glass highlight on the nav bar, pointer-origin highlight + staggered reveal for the "Accom difference" cards. |
| `accom-benefits-workspace.js` | Homepage Benefits section | GSAP ScrollTrigger-pinned "managed office" stack: 4 cards flip/stack/scrub as the user scrolls, with a reduced-motion/narrow-viewport fallback that reverts to simple fade-in. Ported from an earlier "Workspace by Emlen" component. |
| `accom-glass-navigation.js` | Property-page header | Mobile nav toggle/close-on-outside-click/Escape for the glass header used on `listing-page.html`/`property-listing.html`. |
| `accom-we-gallery.js` | Property-page gallery | Full gallery + lightbox controller: category dock (All/En suites/Studios/Shared spaces/Exterior), thumbnail strip, keyboard (arrows/Escape) and focus-restore, background crossfade. Ported from a "Workspace by Emlen" gallery component. |
| `about-pill-hover.js` | Property-page Overview/Amenities | Pointer-position CSS custom-property fill-origin effect for feature pills/amenity items (hover only, pointer-fine only). |
| `offers-ribbon.js` | Property-page Offers | IntersectionObserver reveal for offer rows + a replayable "unwrap ribbon" hover animation on the Unlock button. |
| `ambassador-reveal.js` | Property-page Ambassadors section | One-shot IntersectionObserver fade-in, no-op under reduced motion or without JS. |
| `country-codes.js` | Enquiry forms (home + archive) | Static `window.ACCOM_COUNTRY_CODES` — ~120 ISO country/dial-code entries for the phone-number country-code `<select>`. |
| `vendor/gsap-3.15.1.js`, `vendor/scrolltrigger-3.15.1.js` | Homepage Benefits animation | Vendored, unmodified GSAP core + ScrollTrigger plugin, loaded only by `index.html`. |

### `public/assets/*.css` — feature stylesheets

| File | Feature area |
|---|---|
| `ae-design-system.css` | Base design tokens/typography/layout for the rebuilt property pages ("AE Design System · Listing Page 2" — an internal project codename, not the file `listing-page-2.html`; see DECISIONS.md). Loaded by `listing-page.html`/`property-listing.html`. |
| `accom-glass-navigation.css` | Glass header styling shared by the property pages. |
| `accom-property-refinement.css` / `accom-property-intro.css` | Property-page navigation and unified Overview-section refinements. |
| `accom-reading-offers.css` | About-drawer and offers-ticket styling. |
| `accom-amenities-categories.css` | Amenities category drawers. |
| `accom-location-clean.css` | Location/landmarks map layout. |
| `accom-room-cards.css` | Room card list styling (ported from "Workspace by Emlen"). |
| `accom-policy-drawers.css` | Shared House-rules/Payments drawer styling. |
| `accom-we-gallery.css` | Gallery/lightbox styling (ported from "Workspace by Emlen"). |
| `accom-home.css`, `accom-home-hero.css`, `accom-home-top.css`, `accom-benefits-workspace.css` | Homepage sections, hero, header, and Benefits stack respectively. |
| `accom-archive-refinement.css` | Archive-specific nav/hero tweaks (shares homepage header). |
| `accom-universal-footer.css` | The one shared footer, used by every current page. |

### Media
`assets/*.webp` (city photos, benefit photos, founder photo, iq-kingston-room, lounge) are the live production images; `ensuite.webp`/`studio.webp`/`study.webp` are only referenced by the dead `data.js` and are otherwise unused. `source-assets/*.png` are the 4 originals `scripts/optimize_webp.py` re-encodes.

---

## 6. Environment variables

| Variable | Where read | Purpose | Default |
|---|---|---|---|
| `PORT` | `accom-design-prototype/server.mjs` (`Number(process.env.PORT \|\| 4173)`) | Local/dev server listen port | `4173` |
| `ACCOM_DEPLOY_SSH_KEY` | GitHub Actions secret, used in `accom-deploy-contabo.yml` and `accom-dashboard-contabo.yml` | Private SSH key for the restricted `deploy@91.90.83.21` CI user | — (secret, required) |
| `ACCOM_DEPLOY_KNOWN_HOSTS` | Same workflows | Pinned SSH host key for the Contabo VPS | — (secret, required) |
| `GITHUB_TOKEN` / `GH_TOKEN` | Workflow steps (`gh api`, `github.token`) | GitHub API auth for reading/writing `accom-dashboard-deployed.txt` and querying the AE-dashboard repo's CI status | provided by Actions |
| `GITHUB_SHA` / `GITHUB_EVENT_NAME` / `GITHUB_REPOSITORY` | Workflow steps | Standard Actions context, used as cache-busting query params and for branch/event gating | provided by Actions |

No `.env` file, no `dotenv` usage, and no server-side secret is ever read by `server.mjs` or any file under `public/` — the only "configuration" in the browser is the hardcoded `window.AE_DASHBOARD_ORIGIN` in `dashboard-config.js`.

---

## 7. Build / test / dev commands

```bash
cd accom-design-prototype

# Install nothing — there are no npm dependencies to install.

# Run the site locally
npm start                 # → node server.mjs, listens on http://127.0.0.1:4173 (or $PORT)

# Run the unit/integration test suite (Node's built-in test runner)
npm test                  # → node --test, runs tests/*.test.mjs

# Run the Playwright layout-capture/assertion script (server must already be running)
npm start &               # start the server first, in another shell or backgrounded
npx playwright install chromium   # only needed once, if Chrome isn't already present
node scripts/capture-layout.mjs   # renders listing-page.html at 11 viewports + the account dialog, asserts layout invariants, writes screenshots/*.png and screenshots/layout-results.json

# Re-encode the 4 legacy source images to WebP (only needed if source-assets/*.png change)
python -m pip install Pillow==11.3.0
python scripts/optimize_webp.py

# Run Lighthouse locally (desktop + mobile; requires Chrome)
npm start &
npx lighthouse http://127.0.0.1:4173/ --chrome-flags="--headless" \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=html --output-path=./screenshots/lighthouse-post-fix.html
```

Notes:
- `node --check public/app.js` and `node --check public/data.js` are run in CI as a basic syntax gate even though neither file is live — see §10.
- `playwright@1.56.1` and `lighthouse@12` are never declared in `package.json`; CI installs them ad hoc (`npm install --no-save playwright@1.56.1`, `npx --yes lighthouse@12`) and a human running the same commands locally needs network access to fetch them the first time.
- The local server has no HTTPS, no auth, and is bound to `127.0.0.1` only (not reachable from other devices on the network without separate port-forwarding), per `README.md`.

---

## 8. CI/CD pipeline

### `accom-deploy-contabo.yml` — "Deploy Accom listing to Contabo"
**Triggers:** push to `main` touching `accom-design-prototype/**` or the workflow file itself; or manual `workflow_dispatch`.
**What it does:**
1. Writes the restricted deploy SSH key + pinned known_hosts from secrets.
2. SSHes to `deploy@91.90.83.21` and runs the single fixed remote command `deploy-accom`, which (per `.github/ops/README.md`) is itself restricted server-side to executing `sudo -n /usr/local/sbin/deploy-accom-listing` — a root-owned script that `git fetch && git merge --ff-only`s the server checkout to `origin/main`, refuses to run if the server checkout has uncommitted changes or isn't on `main`, runs `docker compose up -d --build`, and then **independently re-verifies** (from the VPS itself) that `listing-page.html`, `listing.html`, `listing-page-2.html`, `listing-page-3.html` now match byte-for-byte over HTTPS before declaring success.
3. Back in the Actions runner, checks out the exact pushed commit again and independently re-verifies over the public internet (not from the VPS) that `index.html`, `listing-archive.html`, `property-listing.html`, `listing-page.html`, and ~12 specific CSS/JS asset paths match byte-for-byte, **and** that every versioned asset URL actually referenced inside the live `index.html` resolves and matches.
4. Runs a large inline Playwright script against the **live production site** (not localhost) asserting dozens of exact rendered CSS values, element counts, copy strings, and interactive behaviours across the homepage, archive, and both property-detail routes (see §9 — most of the checklist is mined from this step).
5. Uploads the resulting screenshots as a build artifact regardless of pass/fail.

This is the only workflow that touches production for *this* repo, and it fails closed: any mismatch between the checked-out release and the live, publicly-fetched site aborts the deploy.

### `accom-dashboard-contabo.yml` — "Deploy Accom dashboard to Contabo" (cross-repo orchestration)
**Triggers:** push to `main` touching only `.github/ops/accom-dashboard-release.txt`; manual `workflow_dispatch`; or a schedule every 10 minutes (`7,17,27,37,47,57 * * * *`).
**What it does — this workflow deploys a *different* repository, `dev-ahmed01/AE-dashboard`, to the *same* production host, using infrastructure provisioned by this repo:**
1. Reads `dev-ahmed01/AE-dashboard`'s current `main` SHA via the public GitHub API.
2. On a push event, confirms the SHA just committed into `accom-dashboard-release.txt` in *this* repo matches that dashboard SHA exactly — i.e., `accom-dashboard-release.txt` is a hand/PR-edited "please deploy this dashboard commit" request, and the workflow refuses to act if the dashboard has since moved on.
3. Confirms `accom-dashboard-deployed.txt` (the last *verified-live* dashboard SHA, written only by this workflow's own last successful run) isn't already equal to the target — on the scheduled trigger, a no-op (same SHA) exits immediately without doing anything.
4. Polls the AE-dashboard repo's own GitHub Actions (`CI` and `Contabo production recovery rehearsal` workflow names) for up to ~8 minutes, requiring both to have completed successfully for that exact SHA before proceeding — i.e. it **will not deploy dashboard code whose own CI hasn't gone green**, and if `main` advances underneath it mid-poll it aborts rather than deploying a moving target.
5. Uses the **same** `ACCOM_DEPLOY_SSH_KEY`/`ACCOM_DEPLOY_KNOWN_HOSTS` secrets as the listing-deploy workflow, but SSHes with the remote command `deploy-accom-dashboard` instead of `deploy-accom` — per `enable-accom-dashboard-deploy.sh`, the same restricted key was widened once (by a human, interactively, never from CI) to dispatch to either of exactly two commands via a small `accom-ci-dispatch` shell script, each still gated by its own `NOPASSWD` sudoers entry to one specific root-owned script.
6. After a successful remote deploy, hits `https://dashboard.skillsalazar.com/api/health/ready` and requires `{"status":"ready"}`.
7. A second job (`record-deployment`, separate `contents: write` permission) then commits the newly-verified SHA into `accom-dashboard-deployed.txt` on `main` — this is the only workflow in the repo that writes back to `main` itself, and it only ever writes that one file.

**Why this matters for a restructure:** `accom-dashboard-release.txt`/`accom-dashboard-deployed.txt` and this workflow are a *deploy control-plane for another repository*, hosted here for operational convenience (shared VPS, shared SSH key, shared sudoers scaffolding). Moving or restructuring this repo's `.github/` directory, secrets, or the two `.txt` files would silently break production deploys of `AE-dashboard` too, with no signal visible from the AE-dashboard repo itself.

### `accom-prototype-qa.yml` — "Accom property prototype QA"
**Triggers:** PR touching `accom-design-prototype/**` or the workflow file; manual dispatch.
Two jobs: (1) `node --check` on `app.js`/`data.js` + `npm test`; (2) starts the local server and runs Lighthouse (desktop + mobile presets) against `http://127.0.0.1:4173/`, printing a score/LCP/CLS summary and uploading the JSON reports. Does not touch production.

### `accom-visual-preview.yml` — "Accom visual layout preview"
**Triggers:** PR touching `public/**`, `tests/**`, `scripts/capture-layout.mjs`, or the workflow file; manual dispatch.
Installs Playwright, starts the local server, runs `scripts/capture-layout.mjs` against `localhost`, uploads the resulting `screenshots/client-*.png` files as a PR artifact for human visual review. Does not touch production.

### `accom-optimize-images.yml` — "Optimize Accom demo images"
**Triggers:** PR touching only `scripts/optimize_webp.py`, and only on same-repo PRs (`head.repo.full_name == github.repository`, i.e. not forks).
Installs Pillow, re-runs `scripts/optimize_webp.py`, and if the regenerated `.webp` files differ, commits and pushes that diff straight back onto the PR's own branch as a bot commit. Has `contents: write` permission scoped to this one narrow trigger.

---

## 9. Feature checklist (regression checklist)

Mined primarily from the live-site Playwright assertions inside `accom-deploy-contabo.yml`, from `scripts/capture-layout.mjs`, and from `tests/*.test.mjs`. Grouped by page/feature area. Anything checked here is evidence of **current, working production behaviour** — not an aspiration.

### Global / cross-page
- [x] Every page shares one universal footer (`footer.page-footer-shell` / `.ae-universal-footer`) with no top border, containing Explore / Student support / Legal & information / "by location" nav groups and a back-to-top link.
- [x] The footer's "by location" nav links to `listing-archive.html?city=<City>` for Birmingham, Cardiff, Coventry, Edinburgh, Kingston, Leicester, London, New Malden, Nottingham, Sheffield.
- [x] Clicking any `.site-nav-login` / `.auth-dashboard-link` / login link opens a modal `<dialog class="ae-account-dialog">` (not a navigation) whenever JS runs.
- [x] The login dialog contains **zero** `<input>` elements of its own — no credentials are collected on this origin.
- [x] The dialog's iframe `src` is exactly `.../account-dialog?mode=login` on the configured dashboard origin.
- [x] The dialog has `border-radius: 28px` and a `::backdrop` with `blur(6px)`.
- [x] The dialog reveals only after it receives a `postMessage` height measurement from the iframe (`accom-account-height`), not on a fixed timer; height changes thereafter animate via a CSS `height` transition, disabled under `prefers-reduced-motion: reduce`.
- [x] The dialog closes on Escape, on an actual outside-the-box click (not just outside the `<dialog>` element's padding box), and restores focus to the element that opened it.
- [x] A `postMessage` of type `accom-account-signed-in` with `destination` of `/student` or `/admin` navigates the top-level page to that path on the dashboard origin; any other destination value is ignored.
- [x] `window.AE_DASHBOARD_ORIGIN` is read from a single config file and validated (https-only, no credentials/query/hash, root path) before use.

### Homepage (`index.html`)
- [x] Nine sections render in document order: hero → `difference` → `cities` → `offers` → `find` → `consult` → `how` → `benefits` → `enquiry`.
- [x] Hero search form posts to `listing-archive.html` with `q`, `type`, `bills` fields; `type`/`bills` are disabled hidden inputs unless plain-language text in the query matches ("studio"/"en suite"/"bills included" etc.), so the archive never receives a false filter.
- [x] Hero search box is a custom accessible combobox (role="combobox" + role="listbox"), not a native `<datalist>`; supports Arrow keys, `aria-activedescendant`, and Escape-to-close.
- [x] Hero headline's second line rotates through "made easy / for you / made simple" (static under reduced motion), with a screen-reader-only fallback text "made easy".
- [x] "Verified & Inspected", "Detailed Information", "Easy Cashback Process" trust badges render under the search.
- [x] "The Accom difference" renders exactly 5 cards, each with a hover/pointer-origin highlight and staggered scroll-in reveal (skipped under reduced motion).
- [x] City tiles ("Explore all cities" control + ≥4 items) render from a city guide merged with catalogue cities.
- [x] "Accommodation on offer" property rail renders ≥1 `.pcard`, each with: an image, a `.pcard__glass` info panel narrower than the image (`glass < image*0.9`), **no** pill/arrow/button decoration, a real `<a class="pcard__link">`, price label text that's either absent or exactly "Starting from", and `background: rgba(0,0,0,0)` / `border-top-width: 0` (i.e. no stray box styling).
- [x] A stored guide rate of **£202** appears among the visible property-rail prices.
- [x] University search combobox (`#offer-university`) filters the property rail live by typed text (e.g. "King" → Enter selects "Kingston University") and narrows the rail to only matching properties (`data-university` check), while leaving the quick-filter pills' `href`s unchanged.
- [x] Selecting "All universities" clears the rail filter back to the full set.
- [x] "View all accommodation" link always points at `listing-archive.html`.
- [x] Quick-filter pills (`#hm-filters`) are all real links into `listing-archive.html?...`, with no non-link entries.
- [x] Benefits section renders exactly 4 cards (`is-red`/`is-yellow` alternating), heading text matches `/More than a platform\s+to book/`.
- [x] On desktop widths (≥901px, no reduced motion), the Benefits section is a GSAP ScrollTrigger pin (`id: accom-workspace-benefits`) with `snap: false`: scrolling through it shows exactly one card `visible` at a time (others `hidden`) during the flip, cards rotate through roughly `-90°` to `-270°` mid-flip, and by the end of the pinned scroll distance all 4 cards are `visible` and stacked with the last card's `rotationX` settled to ~0. Scrolling past the pin's end exits normally into the next section.
- [x] On narrower/shorter viewports (<901px or <600px tall) or reduced motion, Benefits cards fall back to a simple fade/slide-in (`position: relative`, no pin).
- [x] "How to book" renders 3 ordered steps ending in "Select and book", plus a decorative progressively-drawn SVG scene.
- [x] The enquiry form (`#hm-enquiry`) has first/last name, a phone-with-country-code field defaulting to **India (`IN`, dial code `91`)**, email, city (≥79 options), occupying-month (13 options), preferred-contact-time (5 options), "how did you hear about us" (5 options), and a required Terms & Policies consent checkbox linking to `https://dashboard.skillsalazar.com/legal`.
- [x] Submitting the empty form marks exactly 9 fields `aria-invalid="true"` and never marks an untouched field invalid merely from focusing it; filling one field clears only that field's invalid state; validation never reorders the visible fields.
- [x] There is no `name="promotions"` field anywhere in the enquiry form (no bundled marketing-opt-in checkbox).
- [x] All visible section `<h2>` headings on the homepage share exactly one font-size and use the `Bricolage Grotesque` font family.
- [x] Section vertical rhythm is consistent: every section pads 40px top/bottom (except the first, which only pads bottom), and gaps between section wrappers are consistently `2×` that spacing value.
- [x] The floating glass nav bar (`#hn`) is ≤62px tall, narrower than the viewport with visible side gutters (≤1361px wide, and ≥20px narrower than viewport), has `border-radius: 999px`, `backdrop-filter: blur(9px)`, a translucent background (alpha ≈0.14 at top, ≈0.12 once scrolled), and its links/logo have no text-shadow or filter glow.
- [x] The nav gains an `is-scrolled` state once the hero has scrolled mostly past, and stays translucent (not opaque) in that state.
- [x] On mobile (390px), the nav's hamburger toggle opens a menu containing "Book Accommodation", flips `aria-expanded`, and Escape closes it again.
- [x] The hero media has a true alpha-fade mask (not a hard crop) and the highlight cards overlap the faded hero media by a fixed amount (~86px at 1440px wide, ~56px at narrower desktop widths).
- [x] On larger-than-mobile breakpoints, the first viewport shows only each difference-card's **heading** — the body copy starts below the fold.
- [x] The `#hm-props` property rail has no visible scrollbar (`scrollbar-width: none`) and the enquiry form column aligns to the top (`flex-start`/equivalent) of its row.
- [x] `#offers .pcard__offer` has `backdrop-filter: blur(22px) saturate(1.55)`.
- [x] No page-wide horizontal scroll/overflow at 1440px or 390px.
- [x] The homepage catalogue (`assets/home-catalogue.js`) and the archive's inline `properties` array stay in lockstep on `id`, `name`, `price`, `types`, `bills`, `url`, and the 4 booking fields (`cashback`, `groupDiscount`, `propertyCashback`, `instalmentNote`) — enforced by `tests/home.test.mjs`.
- [x] Every `assets/`-relative URL referenced from `index.html` resolves to a real file; every non-HTTPS image path referenced by the catalogue resolves to a real file under `public/`.
- [x] The homepage enquiry form never fakes a successful send (gated behind `AE_ENQUIRY_ENDPOINT`).

### Listing archive (`listing-archive.html`)
- [x] Exactly 11 property cards render with no filters applied.
- [x] Filter-tab order starts `locality, commute, amenity, …` and ends `…, sort, city, university, budget, moveIn, payment, pending-5, type, bills`; several numbered `pending-*` placeholder tab ids are explicitly **not** present (`pending-20, pending-19, offer, rating, pending-27, pending-26, pending-12, pending-6, pending-7, pending-8`).
- [x] An `<select data-mirror="amenity" multiple>` exists and every `data-mirror` id matches a real hidden-input id, with no duplicate ids.
- [x] Filtering logic (pure function extracted from the page and unit-tested) correctly narrows by: room type, amenity (ALL selected amenities must match, not any), move-in month, guarantor requirement, instalment count (1–6), tenancy duration band, occupancy, flat size, room size, sharing type, student type, accessibility, house rules, budget (price ≤ budget), city, and commute time to a specified destination (properties lacking that destination's commute data are excluded, not treated as passing).
- [x] A search with no matches (e.g. `zzzz-no-matches-zzzz`) returns zero results and hides pagination; clearing the query/filters restores results and resets pagination to page 1.
- [x] Pagination shows exactly 8 properties per page when more than 8 results exist; "Next page" advances to page 2 with a disjoint set of property ids and marks page "2" as `aria-current="page"`.
- [x] Visible primary filter controls (`sortTrigger, cityTrigger, universityTrigger, allFilters, reset`) sit on one row with no overlap at 1440/1280/390px widths, and the city/university dropdown menus fit within the mobile viewport width and match the mobile toolbar's width, with ≥44px-tall options on mobile.
- [x] Typing into the city or university menu's search box narrows the option list live (e.g. "Birmingham" → exactly 1 option; selecting it sets the hidden `#city`/`#university` value); "Clear all" resets those values.
- [x] "All filters" opens a `<dialog id="archiveFilterDialog">` containing tabs for `budget, moveIn, payment, pending-5, type, bills` and a "saved only" toggle, closable programmatically.
- [x] Property cover images do not change on hover (`:visible` `src` is stable across a 2s hover) on non-mobile widths.
- [x] All visible pill-shaped controls (archive pills + search box) are genuinely pill-radius (`border-radius ≥ height/2`).
- [x] The archive shares the homepage's glass nav (`#hn`), approved logo, and "Book Accommodation"/"Book Assistance" nav links, and uses only static (non-animated) cover images per card — no `advancePhoto`/photo-index cycling.
- [x] On wide viewports, a sticky "guidance rail" (`.ae-guidance-rail`) sits below the filter bar, never scrolls internally, keeps its decorative rotated "savings ticket" tucked under its CTA at a fixed ~8° rotation, and the nav loses its blur (`backdrop-filter: none`) while scrolled past the hero on this page.
- [x] Footer includes a working link to `/listing-archive.html?city=Kingston`.
- [x] `catalogue-bridge.js` merges any CMS-published properties fetched from the dashboard's `/api/listing-catalogue` into the in-memory `properties` array (matching by normalized name+city, replacing duplicates) and re-renders, failing silently (keeping the static catalogue) if that fetch fails.
- [x] `tests/kingston-qa.test.mjs`'s dataset invariants hold: 10 demo listings × 4 rooms × 2 tenancies = 40 rooms / 80 tenancies; each tenancy's `end − start` equals its stated week count × 7 days; each property's headline price equals the minimum of its own rooms' prices; each property has ≥5 gallery images; and the live archive itself independently yields 11 cards and non-empty results for every individual filter value exercised (type, move-in month, guarantor, 6 payment-plan counts, 5 duration bands, occupancy, flat size, room size, sharing, student type, accessibility, house rules, a budget value, a city, a multi-amenity combination, and a commute+destination pair).

### Property detail — `listing-page.html` (iQ Kingston) and `property-listing.html` (the other 9 properties)
- [x] `listing-page.html`'s `<h1>` is exactly "iQ Kingston"; `property-listing.html?id=arbury`'s is exactly "Arbury Court".
- [x] Both pages contain all of: `weGal` (gallery), `overview`, `offers`, `amenities`, `location`, `rooms`, `payments`, `rules`, `faqs`, `reviews`/`similar-properties`, a `railPrice` element, a `galleryDialog`/`lightbox`, and a `roomDetailsDialog`.
- [x] `#payments` appears before `#rules` both in nav order and in DOM order.
- [x] Exactly 8 `<details class="policy-accordion ae-faq-item">` accordions exist; there is no legacy `<dialog id="policyDetailsDialog">`.
- [x] The approved property logo (`.ae-approved-property-logo`) is visible, loaded, and at least 150×20px.
- [x] The glass header (`#top`) renders with `backdrop-filter: none` on the property page (flat, not glassy, unlike the homepage nav).
- [x] An "About" "View more" control sits directly below the description and above the feature-pill row, left-aligned with the description, and opens a full-height right-aligned drawer (`#aboutDetailsDialog`) containing exactly 6 `h3` detail sections and none of the old room-grid/chip-row/landmark-card layouts; closing it (Escape or its close button) returns focus to the opener.
- [x] Amenities has exactly 3 category triggers (special/bills/common) opening a shared `#amenitiesDialog` with the right title, item count, and sub-heading count per category (Special Amenities: 9 items/4 groups; Bills Included: 5/3; Common Amenities: 8/3); only one category panel is visible at a time.
- [x] Location shows the property name as its map-card heading, lists exactly the right named nearby landmarks (e.g. "Kingston University", "Kingston College", "Kingston Railway Station" for iQ Kingston), embeds a map iframe ≥319px tall, and "View all" opens a right-aligned full-viewport landmarks drawer with numbered pins grouped under category headings (first: "Universities & colleges", second: "Stations & transport"), each pin clickable and togglable via `aria-pressed`.
- [x] Offers render as a "ticket" list showing 3 rows by default and a 4th on "show more", each offer row ~44–54px tall with exactly 9px top/bottom padding, each clickable to open the enquiry dialog pre-filled with that offer's name in its context line.
- [x] Gallery renders exactly 5 visible grid tiles plus a 5-category lightbox dock (All Photos: 7, En suites: 2, Studios: 2, Shared spaces: 2, Exterior: 1) with Next/Prev, arrow-key navigation, a "NN / NN" counter, Escape-to-close with focus restored to whatever opened it, and switching categories from inside the lightbox updates its own count without altering the underlying grid thumbnails.
- [x] Room cards render in a filterable strip (`all`/`ensuite`/`studio` tabs, active tab styled `rgb(237, 32, 36)` = brand red, `border-radius: 999px`), filtering to a strictly smaller non-empty subset per category and back to the full set on "all"; clicking a card's details control opens `#roomDetailsDialog`, closable via Escape with focus restored.
- [x] `rules` and `payments` each show exactly 4 policy items with detail triggers opening a shared right-aligned, full-viewport `#policyDetailsDialog` whose heading matches the row that opened it, closable by Escape (restoring focus) or its own "done" button.
- [x] FAQs has a "view all" control opening a full-viewport `#aeFaqDialog` of `<details>` accordions, individually expandable; closing restores focus to the opener.
- [x] A sticky booking rail (`.cta-aside .booking-card`) on wide viewports stays pinned with equal top/bottom clearance to the header as the page scrolls past each section, never scrolls its own content, shows "Starting from" as its rail title, keeps its Save toggle, booking buttons (33–61px tall, matched heights) and nearby-landmarks panel visibly grouped and full-width within its padding.
- [x] Below ~1200px width, a fixed mobile booking bar appears pinned to the viewport bottom with a ≥44px-tall primary button that opens the same enquiry dialog.
- [x] A persistent on-page section nav (`#scrollNav`, 9 links: overview/offers/amenities/location/rooms/payments/rules/faqs/reviews) appears after scrolling past the gallery, floats below the glass header without overlapping it, and has no extra "section-nav-actions" cluster.
- [x] The "Book here and meet us there!" Ambassadors block states "After booking iQ Kingston with us, you will become eligible to apply as an Ambassador!" (property-name-specific) and has no separate note element.
- [x] Clicking the header's contact control opens `#enquiryDialog`; Escape closes it.
- [x] The old three `listing*.html` redirect shims (`listing.html`, `listing-page-2.html`, `listing-page-3.html`) all forward `?qa=1#rooms`-style query/fragment combinations through to `listing-page.html` unchanged, landing on the same `#rooms` section.
- [x] No horizontal overflow at any of 11 tested viewport widths from 360px to 1920px.

### Login / dashboard bridge
- [x] `login.html` contains no `type="password"` input and no non-`listing-page.html` "back to listing" link.
- [x] `index.html`/`listing-archive.html`/`login.html` and the dashboard-bridge scripts are all present and wired as described above (`tests/page.test.mjs`).

---

## 10. Known debt / cleanup candidates

These are **candidates only** — nothing has been deleted or changed.

1. **`app.js` + `data.js` are dead code kept alive only by unit tests.** No HTML page in `public/` loads either file (confirmed by `grep` across all `.html`/`.js`), yet `tests/data.test.mjs` imports `data.js` directly and `tests/page.test.mjs` imports `app.js`, so `npm test` still exercises them and `accom-prototype-qa.yml` still runs `node --check` on both. A restructure should decide whether to delete them (and their tests) or keep them intentionally as a documented historical reference.
2. **`styles.css`, `concept-one.css`, `approved-glass.css` are dead CSS.** Not `<link>`'d from any current page; they belonged to the same superseded single-page prototype as `app.js`/`data.js`.
3. **`kingston-qa-data.js` is dead data.** Referenced by nothing; fully superseded in place by `listing-demo-data.js`/`listing-demo-media.js`. `kingston-qa-archive.html` and `kingston-qa-property.html` are now empty redirect shims to the real pages.
4. **`ensuite.webp`, `studio.webp`, `study.webp` under `public/assets/` are near-dead media** — referenced only by the dead `data.js`. `lounge.webp` is still referenced by live `listing-page.html`/`listing-demo-media.js`, so it is not dead.
5. **`login.html` uses an older CSS stack** (`site.css`/`site-routes.css`/`rail-refinement.css`) rather than the `assets/ae-design-system.css` stack the rest of the newer pages share — likely fine functionally (it's a very small page, and mostly superseded at runtime by the `dashboard-link.js` modal anyway) but inconsistent if a restructure wants one shared page shell.
6. **README/PRODUCT.md/DESIGN.md/KINGSTON-QA.md describe an earlier architecture that no longer matches the live site.** `README.md` explicitly states `listing-page-2.html` is "the sole maintained property-detail template" — today that file is a 2-line redirect, and `listing-page.html` is the real, live, CI-verified property page. `PRODUCT.md`/`DESIGN.md` describe the `app.js`/`data.js`-driven single-property prototype (comparison dialog, local-only enquiry, four AI-generated images) as the current product; the live site instead has a multi-page archive, 10 properties, a CMS bridge, and a separate authenticated dashboard. These docs need a refresh pass, or an explicit "historical" header, before anyone relies on them again.
7. **Font family is inconsistent across pages.** `index.html`/`login.html` load `Poppins` as the body font (and `DESIGN.md`/`AGENTS.md` call for Montserrat); `listing-page.html`/`property-listing.html`/`listing-archive.html` also load `Poppins` in their `<link>` tag despite `ae-design-system.css`'s own `tests/page.test.mjs` check only asserting `family=Poppins` is present — Montserrat does not actually appear to be the live body font anywhere today, despite being the documented brand rule in `AGENTS.md`/`DESIGN.md`/`PRODUCT.md`.
8. **`screenshots/lighthouse-post-fix.html` and the other checked-in `screenshots/*.png`** are stale manual-run artifacts from one point in time, not reproducible build output; consider whether they belong in version control at all.
9. **`.playwright-mcp/` logs** (console + page-snapshot files from an interactive MCP browsing session) are not referenced by any script or test and look like accidentally-committed scratch output.
10. **`roast-room/`** is a fully empty directory with no references anywhere in the repo; its purpose (if any) is not documented.
11. **No root-level `package.json` or CI job runs from the repo root** — every workflow's `working-directory` or inline `cd` targets `accom-design-prototype/`. A restructure that moves files relative to the repo root must keep this in mind for every workflow file, not just the product code.

---

## 11. Open questions / assumptions

- **Why do the file names `listing-page-2.html`/`listing-page-3.html` not match their role?** The most plausible read, from `assets/ae-design-system.css`'s own header comment ("AE Design System · Listing Page 2"), is that "Listing Page 2" was an internal project/iteration codename for what is now simply `listing-page.html`, and the literal files `listing-page-2.html`/`listing-page-3.html` were themselves once real alternate layouts that were later collapsed into redirects without being renamed or deleted. This is an inference, not confirmed by any commit message or doc read during this audit — flagged in `DECISIONS.md`.
- **Is `login.html`'s older CSS stack (`site.css` etc.) intentional isolation, or simple staleness?** Unclear; it works today (its own test coverage passes), but no doc explains why it wasn't migrated to `assets/ae-design-system.css` along with the other pages.
- **What should happen to `app.js`/`data.js`/`kingston-qa-data.js` and their tests?** They're clearly superseded, but whether anyone still relies on them for documentation/learning purposes, or whether CI's `node --check` on `app.js`/`data.js` is itself a deliberate guard someone wants kept, wasn't established by anything read in this repo.
- **`AE-dashboard` repository internals** (its own CI jobs named `CI` and `Contabo production recovery rehearsal`, its `ops/contabo/deploy-dashboard-code.sh`, its `/api/health/ready` and `/legal`/`/student`/`/admin`/`/account-dialog` routes) are referenced extensively from this repo's workflows and JS but that repository itself was out of scope for this audit — anyone restructuring the deploy relationship should read it directly rather than relying solely on this document's inferences from the calling side.
- **Whether `Montserrat` is still meant to be the live body font** per the brand brief, given every live page actually loads `Poppins`, was not resolved — flagged as debt item 7 above rather than assumed either way.
