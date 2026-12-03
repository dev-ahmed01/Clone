# Homepage: nine-section build (local preview, not deployed)

Sections follow the blueprint, in order: 01 hero (approved, unchanged), 02 Accom difference, 03 Explore by city,
04 Accommodation on offer, 05 Quick filters, 06 Consultation, 07 How to book, 08 Benefits, 09 Why us + enquiry.

Files: `public/index.html`, `public/assets/accom-home.css` (scoped `.hm-`), `public/assets/accom-home.js`,
`public/assets/home-catalogue.js`, `public/listing-archive.html` (reads `city` and `university` handoff params),
`tests/home.test.mjs`, `tests/page.test.mjs`.

## Data
- Catalogue = the 6 Kingston properties in the archive (`home-catalogue.js`, kept in step with the archive by `tests/home.test.mjs`)
  plus the published CMS properties from `https://dashboard.skillsalazar.com/api/listing-catalogue` (currently returns `[]`).
- Only Kingston is supported, so only a Kingston city card is shown. Cities appear automatically when published.
- Only iQ Kingston has offers (cashback up to £100*, group discount £50*) and an instalment note. No other offer is shown.
- Ratings and the archive's "Hear from students" summaries are NOT used: no authorisation or verification record exists.

## Enquiry form
No enquiry backend exists (the property-page form is also a demo). The homepage form validates, then shows
"Details checked. Nothing has been sent yet." If `window.AE_ENQUIRY_ENDPOINT` (https) is defined it POSTs JSON and only
shows success on an `ok` response. Blocker: an endpoint, plus consent/data-retention wording.

## Image credits (Wikimedia Commons)
- Kingston riverside, Colin Smith, CC BY-SA 2.0 (city card; credit shown on the card and in the page footer note).
- Hero window composite: Edinburgh (Ad Meskens, CC BY-SA 3.0), London (Pierre Blache, CC0), Manchester (Peter McDermott, CC BY-SA 2.0).
- Interiors (`studio`, `ensuite`, `study`) and the iQ room image are the project's illustrative images, labelled as such.
- External property photos are hotlinked from uniacco.imgix.net exactly as the archive already does.

## Missing content to confirm
Verified student testimonials with permission; confirmed support and consultation services; instalment counts per property
(so an instalment filter can work); guarantor / move-in-month / private-vs-shared fields in the catalogue; more cities.

> **Superseded in part:** the section visuals were rebuilt from Workspace by Emlen components. See `homepage-workspace-component-map.md` for the current structure (single-city landscape card, offers-only property section, red filter panel, ticket consult, stair-step process, no beige bands).
