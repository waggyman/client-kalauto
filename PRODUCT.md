# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS with a little vanilla JS, prerendered so every word is in the HTML Google receives (owner asked for "the fastest, with strong SEO"). No framework, no build server. Served by the shared Caddy on the Bizpace VPS at `client.bizpace.cloud/kalauto`.

## Users

Drivers in Jakarta, Tangerang, Kab. Tangerang, Tangerang Selatan, Depok and Bogor whose car won't start or whose battery is dying, searching on a phone, often stranded, stressed, on a weak mobile signal, sometimes at night. Most don't know their battery type; they know their car.

## Product Purpose

kalAuto sells car batteries delivered and installed where the car is, 24/7. The website's one job is to turn a stranded driver into a WhatsApp order that already carries the car, the likely battery type, the location and the urgency. Success: a correct, complete WhatsApp message in under a minute.

## Positioning

A battery brought to the car and fitted on the spot, any hour, across Jakarta, Tangerang, Kab. Tangerang, Tangerang Selatan, Depok and Bogor, with official brand warranty. The owner sells; a partner workshop technician delivers and installs.

## Operating Context

- Orders go only through WhatsApp to +62 821-4458-9949 with a prefilled message the site generates. Payment goes to the owner; the owner pays the partner for the battery and the fitting.
- The phone number is never shown as text on the site (owner's decision, 2026-12-12): no "call us" line, no number in the footer. It lives only inside the WhatsApp links and in the page's structured data (JSON-LD `telephone`), which the owner approved on 2026-12-12 so Google can match the site to the Business Profile.
- Car → battery: the site suggests the usual battery size for the car from a starter list. If the car isn't listed, the order still goes through and the type is confirmed in WhatsApp.
- Inputs are typed or tapped: never dropdowns.

## Capabilities and Constraints

- Brands: Amaron (Hi Life/Flo, ONYX EFB, Pro, Jade AGM, GO, Hi-Way, Conventional Dry Charged) and Delkor (SLI MF JIS, SLI MF DIN, EFB, AGM, Commercial), from the partner's price lists (Amaron 1 Jul 2026, Delkor 5 Nov 2026).
- No prices on the site, ever. The partner's price lists must never be published, not even in a data file the browser loads.
- Warranty, per the price lists: Amaron Flo, ONYX, Pro and Jade 12 months; Amaron GO, Hi-Way and Dry Charged 6 months. Delkor warranty length is not stated on its list, so it is not claimed.
- The car → battery list is a draft written by Claude (2026-12-12) and must be checked by the partner technician before launch.
- Domain: launch on `client.bizpace.cloud/kalauto`; the owner will buy an own domain later (decided 2026-12-12, cost). Build so the switch is one setting: canonical URLs, sitemap and structured data all read the base URL from one place, and the old subpath 301-redirects when it moves.
- SEO goal (owner, 2026-12-12): rank for searches such as "ganti aki tangerang", "ganti aki gading serpong", "ganti aki terdekat", "emergency aki". "Terdekat" searches are won in the Google Maps pack through the Business Profile (service-area business, 24h, reviews), not by the site alone; the site carries one genuinely distinct page per area and per urgent topic.
- Tangerang Selatan (BSD, Alam Sutera, Bintaro, Ciputat, Pamulang) is served (owner, 2026-12-12). Gading Serpong is in Kab. Tangerang.
- Open: trade-in of old batteries (not confirmed, so not offered); partner workshop name (not shown).
- The site never mentions a partner or partner workshop (owner, 2026-12-12): customers see kalAuto doing the delivery and fitting.

## Brand Commitments

- Name: kalAuto. No logo existed; the owner asked for one to be made.

## Evidence on Hand

- Official warranty of Amaron and Delkor (above).
- Google Business profile: created, under review; link to be added once approved.
- No reviews, testimonials, customer counts, response times or years of experience: none may be invented.

## Product Principles

1. One minute to a WhatsApp order, one-handed, on a bad signal.
2. Never block the order: unknown car, unsure type, no landmark — all still go through.
3. Say only what is true: no prices, no invented proof, battery suggestions marked "biasanya" until the technician confirms.
4. Indonesian, plain and calm: the reader is stressed.

## Accessibility & Inclusion

Readable in sunlight and at night; large tap targets for one thumb; the WhatsApp link works even without JavaScript.
