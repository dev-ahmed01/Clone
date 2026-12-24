# Kingston listing QA (2026-12-03)

> **Historical / fully superseded.** The 10 new property IDs this QA pass
> introduced were merged into production: `kingston-qa-archive.html` and
> `kingston-qa-property.html` are now 1-line redirects to
> `listing-archive.html`/`property-listing.html`, and `tests/kingston-qa.test.mjs`
> asserts its invariants directly against the real `listing-demo-data.js`/
> `listing-archive.html`/`property-listing.html`, not a separate QA page.
> See `ARCHITECTURE.md` at the repo root.

Open `public/kingston-qa-archive.html` using the existing static server. It contains existing iQ Kingston plus 10 new property IDs. Each new card opens `kingston-qa-property.html?id=<id>`. These are internal-only, noindex, not bookable, and do not change the existing listing or archive. Melrose is a nearby London control; Arbury Court is New Malden.

Research: source URL and dated advertised price per property; room options are partial, and unconfirmed values are null. Search vs detail pricing can disagree. No copied property imagery, offer guarantees, full contracts, or reviews. Gallery uses labelled placeholders. Synthetic test values are under `qa`, visibly marked and used by the QA archive only. The iQ card retains its original route and record. The QA view uses existing iQ stylesheet/head and header plus a simplified property layout; it is not a pixel-identical clone. 

Validation before commit: 10 unique IDs; schema key presence, positive rents, rating range, source URL shape, room count/type/date checks, unknown duration/move-out represented as null, all six instalment counts, three guarantor choices, five duration bands. Archive template anchors and link routing checked structurally. No browser execution or provider-authorised media/contract verification performed. 

Manual checks: open archive, verify all 11 cards, sort low/high and rated/popular, choose city, university, budget, type, bills, multiple amenities, move-in month, guarantor, instalments, locality, commute after destination, and duration; clear all; test no-results and save; open all property links, inspect every section and mobile layout. Synthetic test fields must never be promoted to production.
