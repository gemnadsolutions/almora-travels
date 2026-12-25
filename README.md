# almora-travels
Almora Travels — Sri Lanka tourism website and tour itineraries

## Local site preparation

Run `python3 build.py` from the project root. The deployable site is in `dist/`. To configure the business phone numbers, email, postal address, actual guest testimonials and the Tripadvisor profile link, edit `content/site-settings.json` and rebuild. Empty contact fields are rendered as explicitly marked placeholders. Sample reviews must be replaced with genuine traveller reviews before publishing; the Tripadvisor link remains disabled until configured. The local travel assistant is a rule-based guide to the 13 published itineraries and does not send or store messages.

### Asset credits

- Manrope and DM Sans: SIL Open Font License, local license files in `dist/assets/fonts/`.
- Country flag SVGs: flag-icons (MIT), local license in `dist/assets/flags/`. Country selection based on Sri Lanka Tourism Development Authority’s January–November 2026 source market report (https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-November-2026.pdf). The countries represent Sri Lanka visitor source markets, not Almora customer claims.
- Sri Lanka coastline: Natural Earth public-domain data, mirrored in eFrane/admin0.
- Safari banner: original illustrative AI-generated photography, not a documentary wildlife sighting.

Safari banner image generation brief (built-in image generation): premium wide Sri Lanka travel banner; a Sri Lankan leopard resting on a rugged rock in Yala-style dry-zone woodland at golden hour, subject in the right third, naturally dark forest foliage on the left for live heading overlay, authentic wildlife editorial photography, rich cinematic natural colours, no people, vehicles, violence, embedded text, watermarks or logos. The web asset is `dist/assets/safari-banner.jpg`.

## Seasonal travel guide

The month-by-month travel guide is configured in `content/season-guide.json`. It uses recurring seasonal patterns from Sri Lanka Tourism's [Weather in Sri Lanka](https://www.srilanka.travel/weather-in-sri-lanka) and the [Department of Meteorology](https://www.meteo.gov.lk/). It is a general travel planning guide, not a live forecast. The default selection uses the current month in Sri Lanka, and the map highlights suggested locations rather than weather boundaries. Rebuild after editing the guide data.
