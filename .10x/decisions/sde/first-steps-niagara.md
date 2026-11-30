# sde: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Built
- **Core:**
  - `index.html` shell, direction contract, Content Security Policy;
  - `css/style.css` (Apple + NC colours, light and dark, 320px and up, desktop sidebar ≥1024px).
- **js:**
  - config, icons (Lucide, ISC), i18n, storage, model, ui, router, map, app;
  - views: onboarding (including About you), home, checklist, step, jobs, around, help, settings.
- **data:**
  - links (56 entries);
  - steps (29, each with an `icon`; places/notes where relevant);
  - places (official bus routes, `busFor`, placeTypes, job cities);
  - map-places (generated);
  - job-boards, help.
- **lang:** en (442 texts) + fr, hi, pa, zh, mn drafts.
- **vendor:** Leaflet 1.9.4 (BSD-2); fonts: Inter (OFL); `sw.js` (offline, VERSION 3); manifest; icons.
- **tools:**
  - load, check-links, check-content;
  - **fetch-places** (official offices + OSM places, ODbL).

## New in this round (spec addendum, ADR-006, ADR-007)
1. **Bus accuracy:**
   - Welland local routes 502/503/509 added.
   - Regional names copied word for word (60/65, 70/75, 40/45, 34).
   - Stop locations and customer service number added.
   - U-Pass sign-up wording: register in the Transit app with your NC student email.
2. **Icons:**
   - One per step (step page large tile, hero, Coming up, inline in Checklist).
   - One per place type (map pins and list tiles).
3. **Maps:**
   - "Show map" box; Leaflet is loaded on demand; OSM tiles toned down with a CSS filter (dark-mode variant).
   - Pins carry popups with Directions and official pages.
   - Text list with distances from home (or campus).
   - Step maps: SIN → Service Canada, health/driving → ServiceOntario, bank, groceries, clinics + pharmacies.
   - Get around: area map with filter chips; "Show maps automatically" setting.
4. **About you:**
   - Optional setup page plus a Settings group (saves as you type).
   - Fields: name greeting, home city (map origin, "Your bus", job city), start-date countdown, under-18 note (bank, phone), home-country note (driving).

## Deviations
- OSM had a stale Service Canada address in Niagara Falls (5853 Peer St). The official listing says **6080 McLeod Rd**, and the official one is used.
- Bus-stop pins dropped: OSM has 0–1 stops mapped at the campuses. The official stop descriptions are shown as text instead (accuracy over decoration).
- The geocoder put ServiceOntario NOTL in Old Town. It was fixed by geocoding "…, Virgil, Ontario" (L0S 1T0).

## Tech debt
- No unit-test suite (scripted headless-Edge checks live outside the repo).
- `map-places.js` must be refreshed each term (tool + README).
- Translations are drafts until a native speaker reviews them.
