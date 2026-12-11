# Status: First Steps Niagara

**Updated:** 2026-11-30 · **Feature:** `first-steps-niagara` · **Current phase:** Phase 3 Planning done for the new features → Phase 4 Implementation (maps, icons, about-you, bus fixes)

| Phase | Status | Evidence |
|---|---|---|
| 0 Brainstorming | ✅ | Base spec + addendum `specs/2026-11-30-maps-icons-profile-addendum.md` (approved through the user's answers) |
| 1 Strategy | ✅ | decisions/cto, product-manager |
| 2 Design | ✅ | ADR-001 to 005, plus **ADR-006** (maps) and **ADR-007** (about-you) |
| 3 Planning | ✅ | Task list below |
| 4 Implementation | 🟡 | Base site done; 6 languages done (379/379 each); design-review fixes done (8 of 8 resolved by the reviewer, plus one settings regression fixed); **new features in progress** |
| 5 Verification | 🟡 | Security review written (pass); CSP added and verified; QA report pending until the new features land |
| 6 Delivery | ✅ | LIVE and verified (23/23 journey checks on the live https site, no console errors). User approved (2026-11-30): repo made public, GitHub Pages from `main` /, commits rewritten to the GitHub noreply email. QA report + security review signed off. Live URL: https://bold11.github.io/NC-New-Students-Guide/ |

## Tasks for the new features (in order)
1. [ ] Bus data: official route list (502, 503, 509, 60/65, 70/75, 34; NOTL 40/45, 34), stops, U-Pass sign-up wording, customer service number
2. [ ] Icons: one per step (`icon` in data/steps.js) + place-type icons; show them on step page, hero, Coming up, Checklist
3. [ ] Verify official office addresses (Service Canada, ServiceOntario) near both campuses
4. [ ] Vendor Leaflet 1.9.4; write `tools/fetch-places.mjs`; generate `data/map-places.js` (ODbL credit)
5. [ ] `js/map.js` (lazy load, OSM tiles, clean filter, pins, popups) + map card with text list in step pages and Get around (filter chips)
6. [ ] About-you setup page + Settings group + effects (greeting, countdown, your bus, nearest offices, age and country notes)
7. [ ] CSP: allow tile.openstreetmap.org images; README/About privacy note; sw.js file list + VERSION
8. [ ] New English text → translators update the 5 languages
9. [ ] QA pass (320/390/1280, light/dark, offline, all languages) → QA report; update security review
10. [ ] Commit; Phase 6 deploy with the user's OK

## Update 2026-11-30: bubbly redesign (ADR-008), shipped
- Top menu on every screen (floating bubble, pill buttons, Settings button). Bottom tab bar and sidebar removed.
- Bubbly and animated: rounder shapes, soft tinted shadows, drifting background bubbles, springy taps, pop-in pages, confetti on "done". Reduced motion is respected.
- Theme colours: Niagara Blue (default), Sky Blue, Bubblegum Pink, Rose, Mint. They can be picked at setup ("About you") and in Settings › Appearance, and the app recolours live.
- 23/23 journey checks pass; all 6 languages 452/452.
- **Waiting on the user:** mascot files in `img/mascots/` (robot, knight). The slots are built and hidden until the files exist.

## Update 2026-12-11: clean guidebook redesign (ADR-010)
- Simpler and reading-first, as the user asked: a white page, one reading column, real headings, hairline lists instead of cards, and no boxes around the writing (only the red 911 panel on Help stays a panel). An independent design review asked for that last step; it was applied before shipping.
- A slim top menu with text tabs that slides away while reading and comes back when you scroll up.
- Bubbles, confetti and pop-in animations removed. Theme colours, light and dark mode, maps and all 6 languages unchanged (455/455 each).
- English step texts shortened (plain-language pass). The offline cache version is now `-9`, and installs always fetch fresh files.
- Claude co-author lines removed from the whole git history at the user's request (force-pushed; local backup branch `backup/with-claude-credit`).

## Open
- Native-speaker review of the 5 draft translations.
- feedbackUrl (optional Google Form).
