# Homepage refinement: hero, cities, offers, quick filters, booking

## 1. Hero and differentiator cards
- Desktop (1001px and up): the photographic hero itself is `clamp(560px, calc(100svh - 64px), 1020px)` tall (about 92-94% of the viewport) with `padding-bottom: clamp(64px, 8svh, 96px)`; the photo is `background-size: cover` as before (not stretched, not padded). Tablet and phone keep the earlier 72svh behaviour.
- The cards still overlap the photograph by 22px (14px on phones) through a negative margin, so they move with the hero edge. Measured: the card headline band ends 887 / 851 / 787 / 1067px at 1440x900 / 1536x864 / 1280x800 / 1920x1080, and the first description line sits at the fold, so descriptions appear on scroll.

## 2. City tiles
Destination name only (no price, no count) and one shared right-facing chevron (`cityArrow()`), identical on all six cities and on "See all covered cities". Routes unchanged: Kingston opens the archive (`?city=Kingston`), the other cities open their real `accombyemlen.com/city/<slug>/` pages in a new tab.

## 3. Accommodation on offer
- No statistic tile. "View all homes" and the previous/next arrows sit in the heading area; arrows appear only when the rail overflows.
- Card: 4:3 photograph, offer pill, name, address, up to three highlights, `Starting from` price, compact CTA with a light shadow, and a reserved instalment line. The price/CTA row is pinned to the bottom of each card (`margin-top:auto`) so it aligns across cards. Four cards fit at 1440 (316px each). A five-up row was evaluated: at 249px the CTA wraps under the price and cards grow taller, so four-up is kept.
- Genuine data today: only iQ Kingston has an offer, so production shows one card (the section hides itself when there are none).
- **Design preview (local only):** `http://localhost:4173/?design-preview=offers`. It applies sample cashback/instalment values to the genuine catalogue properties (real names, prices, photographs and routes) so a full row can be evaluated; no property, price or route is invented. The sample file `public/assets/dev/home-preview-offers.js` is git-ignored (`.gitignore`), never referenced by `index.html`, and the loader only runs on `localhost`, `127.0.0.1` or `[::1]` with that exact query, so it cannot reach production. A small note under the rail says the values are samples.

## 4. Quick filters (Workspace `#other-solutions`)
Final computed reference: panel 1330 x 291, pills 239 x 60, heading at 41/41, no heading underline, decoration `::before` 550 x 500, `right:-160px; bottom:-340px`, `border:1px solid rgba(255,255,255,.16)` plus two concentric rings `box-shadow: 0 0 0 50px rgba(255,255,255,.024), 0 0 0 120px rgba(255,255,255,.02)`. Accom: the same decoration, no underline, panel 1324 x 285, pills at most 239px wide in a grid that follows the number of genuine filters (six filters = one row of 197 x 60 pills at desktop, 3 / 2 / 1 columns on smaller screens). Glass: the reference's final effective backdrop `blur(26px) saturate(1.25)` (the later `--we-nav-backdrop` override), reflection `::before`, one-shot 850ms ease-out shine on hover and keyboard focus (verified travelling: left -46px, 99px, 201px on a 197px pill). Only filters with working archive mappings are shown (En suite, Studio, Bills included, Up to £300, Up to £350, Near Kingston University); instalment, guarantor, move-in month, private/shared and non-en-suite filters have no archive parameter or catalogue field.

## 5. How to book
- Height 685px to 515px at 1440 (-25%): cards 150 / 159 / 159px (content driven, 150px minimum), rise 30px, stage 193px, headline 36px, card headings 21px.
- Badges red / yellow / red; accent tab at the top-right of every card; gradient cards use the specified stops (`#FDE7E7 > #FFF7F7 > #FFF` and `#FFF0BD > #FFFAED > #FFF`).
- Illustration: redrawn at furniture scale (viewBox 1800 x 244, 192 individually timed paths): window, bookshelf, desk, chair, laptop, lamps, bed with bedding, wardrobe, door, suitcase, study table, shelves and plants on one ground line, with only small key / checklist / pin details. `.hs-stage` opacity `.25` (the previous fully opaque illustration reduced by 75%; no other element is faded) with the top-fade mask `linear-gradient(180deg, transparent 0%, #000 30%)` plus the WebKit prefix.
- Animation unchanged in architecture (`pathLength`, `data-s/e/f`, 1.4s power1.inOut, one playback, static fallback). Measured: live playback moves the ground-line dash offset 1 > 0.89 > 0.59 > 0.2 > 0 in about 1.25s; seeking to 25 / 50 / 75% shows 61 / 119 / 160 of 192 paths started.

## 6. Fix found during this pass
The benefits photos started 48px sideways off-screen before their reveal, causing 20-32px of horizontal page overflow at 1280px and below until the section animated. The slide distance is now limited to the page gutter. Overflow before and after scrolling is 0 at 1920, 1536, 1440, 1280, 1024, 768, 390 and 360.
