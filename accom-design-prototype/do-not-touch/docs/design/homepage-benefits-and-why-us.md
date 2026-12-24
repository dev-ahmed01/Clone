# Homepage sections 08 (Benefits) and 09 (Why us + enquiry)

Source: accombyemlen.com (read 2026-12-03), restyled with the approved Accom/Workspace language.

## Original content restored
- **Four benefits** (headings, descriptions and bullets from the original; "Accomm" typo corrected to "Accom"): dedicated consultant; University & Accommodation Ambassadors; cashback & offers; work opportunities. Original photos `ae-consultation / ae-ambassador / ae-cashback / ae-internship` (1200x800) re-encoded as `benefit-*.webp`.
- **Why us**: "More than just an accommodation booking platform!", 4.9 Rated on Google, 4200+ Rooms listed, 100+ Students supported.
- **Founder's note** (M. Amaan Mirza, Founder, Emlen Group; portrait from the original site): "eco system" > "ecosystem", "were facing" > "was facing"; meaning unchanged and still the founder's own account.
- **Student voices**: the four anonymous excerpts shown on the original; no names, stars or photos were added.
- **Form fields** (Fluent Form 2): first/last name, mobile with country code, email, city going to, occupying in (January-December), connect in (Morning 10am-12pm / Afternoon 12pm-3pm / Evening 3pm-6pm / Night 6pm-9pm), how did you hear (Google Search / Facebook/Instagram Ads / Agent / Referral). Original typo "Morning (10am-12pm" fixed. Original consent line: "By submitting, you agree to our Terms & Policies, and receiving communication via voice, email, and WhatsApp about our services and promotions."

## Deliberately not published (need approval)
- Cashback and stipend figures from the original (up to £500 cashback, minimum £100, 10% partner discount, ambassador up to £500/mo, interns up to £400/£200/mo). They are not backed by the current catalogue, so bullets are phrased without numbers.
- 4.9 / 4200+ / 100+ are the original marketing figures and are shown unchanged; they are historical, not the 6-property catalogue, and need sign-off before publication.

## Form integration
Payload: `intent, name (first + last), firstName, lastName, email, phone (E.164 = selected code + digits), phoneCountry, city, occupyingIn, connectIn, source, consent, promotions, page`. `window.AE_ENQUIRY_ENDPOINT` is still not configured, so the form validates and then says nothing was sent. The original city list is loaded dynamically from the WordPress backend (empty in the static DOM); the list used is the ten cities on the original page plus Kingston. The original used a WordPress Fluent Form and its field names (`name[first_name]`, `city_dropdown`, `month_dropdown`, `dropdown`, `source_dropdown`) differ, so the real endpoint needs a mapping.
Consent is split: required terms + contact about the enquiry; optional unchecked promotions.
