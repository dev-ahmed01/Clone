# Homepage top: navigation, first fold and the five differentiators

## Navigation
Three plain text links (Listings, Support, Login; 14px/500 Poppins, 30px apart, no containers, icons, borders or shadows) over the hero photograph, white on the photo and Ink Navy once the compact light bar (64px) appears after the hero. The links stay inline on mobile (gap 18px). Support opens the enquiry form with consultation intent, because there is no separate support page.

Logo: `assets/accom-logo.png` (red "accom", dark "by emlen", TM) and `assets/accom-logo-white.png` (same, white lettering), rendered at 752px wide from the real logo (`AE - Creatives/src/assets/logo-color.png`), with the red fringe on the dark letters removed and no filter, outline or glow. No vector master exists in the repositories and accombyemlen.com serves a different lockup (OE monogram, black lettering), so a true SVG should be requested from the brand team.

## First fold
The hero is 72% of the viewport height (minimum 540px), so the section heading and the tops of the cards are visible on desktop. The hero photograph, headline effects, search and trust points are unchanged.

## Differentiators (second iteration)
The large-illustration cards were replaced by compact, content-led cards after review: the artwork dominated, the cards were about 420px tall and the section scrolled sideways.

- Layout: a static CSS grid, `repeat(5, minmax(0, 1fr))` from 1200px up, 3 + 2 (6-column grid with spans) from 900 to 1199px, 2 columns from 560 to 899px, 1 column below. No carousel, no scroll-snap, no fixed minimum widths and no `overflow-x` on the section. Cards are about 323px tall at 1440 and equal height within a row.
- Card: one surface, 20px radius, 20px padding, soft red-to-white gradient (as in the original accombyemlen.com cards, one consistent language), restrained neutral shadow. A 48px chip holds a 34px outlined symbol (ink navy with a red or yellow accent). Heading 21px Bricolage, description 14px/1.6 Poppins.
- Hover: the red tint intensifies slightly, the shadow refines, the symbol rises 2px. The cards are informational (not focusable, not links).
- Prototypes (screenshots in `screenshots/home-v4/proto-a|b|c.png`): A soft gradient with outlined symbols (chosen), B red-tinted surface with sculptural miniatures (symbols became muddy at 44px), C white card with a gradient top edge (lost the Accom red identity). Prototype files were removed.
- Copy follows the live accombyemlen.com promises: direct payment (no money collected by Accom), consultant guidance, post-occupancy support, cashback amount, approval status and payout date in the dashboard, and Intern & Earn. No guarantees are claimed; eligibility and work-right conditions are kept on card 5.

## Differentiators (third iteration)
- The standalone "The Accom difference" heading is gone (kept as a visually hidden h2 for screen readers). The five cards overlap the last 80px of the hero (56px on tablet, 36px on phones) through `--dif-ovl`; the hero's bottom padding grows by the same amount so the headline, search and trust points are not crowded (at least 61px clear of the trust points at every width tested).
- Each card is one surface with a strictly vertical 180deg gradient from `#ED2024` through softer reds to white, a white 21px Bricolage heading beside a 23px filled `#FFB900` star (decorative, not a rating), and an Ink Navy 14px description. Neutral shadow only; the gradient uses `background-origin:border-box` so it does not repeat into the 1px border.
- Layout: `repeat(5,minmax(0,1fr))` from 1200px, 3 + 2 to 900px, 2 columns to 560px, 1 column below. Measured at 14 viewport widths: all cards fully visible, no document or grid overflow, nav inside the viewport.

## Third refinement pass
- Hero/card alignment is measured, not hard-coded: `accom-home-top.js` sets `--dif-ovl` to the exact distance from a card's top to its description, equalises heading heights across the row, and the hero's bottom padding and the section's negative margin use that value. The photograph therefore ends exactly where the descriptions start (0.00px difference at every width tested); the gradient stays #ED2024 until just above that line and fades to white below it.
- Hero trust symbols are #FFB900 (same shape, size and spacing); the text is unchanged.

## Final placement
The cards no longer overlap the hero: no negative margin, translation or absolute positioning. The first row of cards starts exactly at the hero's bottom edge (0px gap, measured at 11 widths from 360 to 1920) and the hero height is unchanged (72% of the viewport, minimum 540px). The script in `accom-home-top.js` now only equalises heading heights in a row and sets the gradient's solid-red stop.

> Note: the `screenshots/home-*` and `screenshots/ref` folders referenced above are local working evidence and are not committed (they include captures of third-party sites).
