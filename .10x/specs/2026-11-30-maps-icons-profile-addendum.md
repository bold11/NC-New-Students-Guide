# Spec addendum: maps, icons, "about you" setup, bus accuracy

**Date:** 2026-11-30 · **Feature slug:** `first-steps-niagara` · **Status:** Approved by the user in four answers (map style, map pins, map source, setup questions), plus two direct requests ("no mistake for the bus", "proper icons")

## 1. Bus accuracy (fix)
Re-verified word for word on 2026-11-30 against nrtransit.ca (the Niagara College students page) and niagaracollege.ca/studentlife/parking.

**Welland Campus routes**
| Route | Name | Type |
|---|---|---|
| 502 | Rice Rd | Local |
| 503 | First Ave | Local |
| 509 | Niagara St | Local |
| 60/65 | Niagara Falls ⬌ Niagara College ⬌ Welland | Regional |
| 70/75 | St. Catharines ⬌ Welland | Regional |
| 34 | Niagara College Campus Link | Sept–Apr only |

**NOTL Campus routes**
| Route | Name | Type |
|---|---|---|
| 40/45 | Niagara Falls ⬌ Niagara College (NOTL) ⬌ St. Catharines | Regional |
| 34 | Niagara College Campus Link | Sept–Apr only |

**Stops**
- Welland: in the bus loading zone outside the front door. The Rice Rd (502) stop is at Talbot Trail and Chippawayan Blvd, on campus.
- NOTL: in the bus loading zone outside the front doors.

**U-Pass:** full-time students charged the fee register in the Transit app with their NC student email.

**Niagara Transit customer service:** 1-833-678-5463. Open Mon–Sat 7 a.m.–7 p.m.; Sundays and holidays 10 a.m.–6 p.m.

**"Your bus"** suggests a route from home city to campus only where an official route name connects them. Otherwise it says to use the Transit app trip planner.

## 2. Icons
- Every step gets one Lucide icon, defined in `data/steps.js` with an `icon` field. It shows on the step page (large tile in the phase colour), the Home hero, Coming up, and inline in Checklist rows.
- Map pins get one icon per place type: Service Canada, ServiceOntario, bank, grocery, pharmacy, clinic, bus stop, campus.

## 3. Maps (ADR-006)
- Leaflet 1.9.4 is vendored in `vendor/leaflet/` and loaded only on "Show map" (or automatically if the "Show maps automatically" setting is on). Tiles are standard OpenStreetMap, toned down with a CSS filter for a clean look, with a dark variant.
- Place data comes from `tools/fetch-places.mjs` and is saved to `data/map-places.js`:
  - **Offices:** official addresses, checked against Service Canada's and ServiceOntario's own pages.
  - **Banks, groceries, pharmacies, clinics, bus stops:** OpenStreetMap extract near each campus, with the extract date. Licensed ODbL, credited "© OpenStreetMap contributors".
- **Where maps appear:**
  - get-sin → Service Canada
  - health-domestic and driving → ServiceOntario
  - open-bank → banks
  - groceries-budget → groceries
  - get-help → clinics and pharmacies
  - Get around → one map with filter chips
- Every pin also appears in a text list with name, address, distance and Directions. That list is the accessible, offline fallback.

## 4. "About you" (ADR-007)
An optional setup screen, also editable in Settings. Every answer is stored only on the phone.

| Field | What it changes |
|---|---|
| Name | "Hi, {name}" on Home |
| Where you live | Nearest offices and map centre, "Your bus" suggestion, default job-search city |
| Classes start (date) | "Classes start in N days" on Home |
| Age group (under 18 / 18 or older) | A parent-signature note on the bank and phone steps |
| Home country (international only) | A note on the driving step about licence exchange |

Not asked, by the user's decision on advice: gender, full date of birth.

## Acceptance
- Bus data matches the official pages exactly.
- No map loads until it's asked for (or the setting is on). With no internet, the place list still works.
- Every field is optional; skipping keeps the current behaviour.
- All new text exists in en.js and in all 5 translations (check-content 100%).
- Works at 320/390/1280px in light and dark mode; CSP updated only to allow `tile.openstreetmap.org` images.
