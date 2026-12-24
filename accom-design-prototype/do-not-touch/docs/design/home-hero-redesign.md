# Homepage hero redesign (v3: photographic)

Direction: full-bleed photograph of a UK student common lounge (windows over brick terraces and a church tower, warm late light), headline "Accommodation made easy" in Bricolage (800 / 500 with amber "easy"), and one rounded glass search pill: "Search for" + rotating suggestion, a quiet filters button (room type, weekly budget) and a red Search button.

Image: `assets/lounge.webp`, the project's existing photorealistic AI-generated lounge (prompt in `lounge.webp.json`), not a licensed real photograph. Swap in a licensed UK photo of identical framing without CSS changes.

Grade: navy at the top for the headline, dissolving to nothing by ~75% height so natural warm tones return; soft amber lift at the bottom, window glow and grain. A second, blurred copy of the photo sits behind a masked crisp copy for shallow depth.

Motion (transform/opacity only; none under reduced motion): photo settle + 26s breathing, line-mask headline reveal, search rise, hint rotation every 3.2s, 26-second glow, pointer parallax on fine pointers.

Search: GET form to `listing-archive.html?q=&type=&budget=&bills=`. Plain terms ("studios", "en suite rooms", "bills-included homes") are mapped onto the archive's real filters on submit.

Verified locally at 1440, 1280, 768, 390, 360: no horizontal overflow; handoff checked. Not run: Lighthouse, capture-layout.mjs, real devices. Headless browser here renders ~1.5fps, so animation smoothness is unmeasured.

## v5: UK-wide photographic panorama (current)
`public/assets/uk-panorama.webp` is a composite I built (Pillow, feathered blends, saturation/contrast/warm grade) from three real, openly licensed photographs on Wikimedia Commons:
- Edinburgh: "Edinburgh Castle 15.jpg", CC BY-SA 3.0.
- London: "London - Flickr - Pierre Blaché (1).jpg", CC0.
- Manchester: "Manchester - geograph.org.uk - 4606738.jpg", CC BY-SA 2.0.
Attribution for CC BY-SA must be shown if this ships; the composite is a derivative and must stay CC BY-SA. Confirm licensing before launch, or replace with commissioned or licensed imagery.
Effects: the media layer is masked to dissolve into the white page; headline text uses a background-clip gradient so its lower edge fades into the image.

## v6: image-through-type
Giant "UNITED KINGDOM" (`.uk-giant`) uses `background-clip:text` with the same panorama, same box and same position variables as `.uk-photo`, so the fill lines up with the picture. The picture is graded dark behind it; the letters are not, and are brightened and saturated. A mask fades the lower part of the letters; the picture layer fades to the page at the bottom.

## v7: real student-halls photograph (current)
The giant word is gone. Background is `public/assets/uk-student-halls.webp`, a real photograph: "Garden Halls, University of London across garden.jpg", Wikimedia Commons, CC BY-SA 4.0 (resized, light colour grade). It shows a university halls of residence in Bloomsbury, London; attribution is required if shipped. Overlay is light: a centre scrim for text legibility and faint top/bottom shading. No fade or mask on the picture.

## v8: interior + real UK skylines (current)
`public/assets/uk-student-living.webp` = the project lounge interior (`assets/lounge.webp`, AI-generated, illustrative) with its window glass replaced by one continuous real panorama: Edinburgh (Wikimedia, CC BY-SA 3.0 "Edinburgh Castle 15.jpg"), London (CC0, Pierre Blache), Manchester (CC BY-SA 2.0, geograph 4606738). The window views are composited, not real views from a property. Attribution for the CC BY-SA parts is needed if shipped.
