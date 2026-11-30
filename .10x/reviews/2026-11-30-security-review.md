# Security review: First Steps Niagara

**Date:** 2026-11-30 · **Reviewer:** 10x-Team (Security Engineer) · **Scope:** the whole static site at `c:\FUN\first-steps-niagara`
**Verdict:** ✅ **Pass, ready to ship**, with 3 low-risk notes below.

## Attack surface
- **No backend, no accounts, no API keys, no third-party scripts, CDNs or analytics.** All assets are local (fonts self-hosted, icons inlined).
- **Inputs:** the job keyword (text), radio buttons and checkboxes, the URL hash (`#/step/<id>`), and localStorage contents (could be edited by the device owner).
- **Outputs:** HTML built with string templates; external links to official sites; `tel:`, `sms:` and `mailto:` links; Google Maps search links.

## Findings
| # | Area | Check | Result |
|---|---|---|---|
| 1 | XSS: rendering | Every dynamic value goes through `FS.ui.esc()` (& < > " '). `FS.ui.rich()` escapes first, then only turns `**x**` into `<strong>`. Views never put raw user input into HTML. | ✅ |
| 2 | XSS: job keyword | The keyword only goes into `input.value` (set by escaped attribute) and into URLs with `encodeURIComponent`. Tested: `café & bar` → `caf%C3%A9%20%26%20bar`. | ✅ |
| 3 | XSS: URL hash | Step ids from the hash are only used for lookup (`FS.model.byId`); an unknown id shows a fixed "not found" page; ids are escaped when echoed into attributes. | ✅ |
| 4 | XSS: translations | Translation files are treated as untrusted text (escaped). They are code (JS files), so they must be reviewed in pull requests like code. | ✅ / process note |
| 5 | Tampered localStorage | Values are only used as keys and flags; unknown type or campus → `profile()` returns null → setup screen; `JSON.parse` is wrapped in try/catch. | ✅ |
| 6 | Content Security Policy | Meta CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Verified on file:// and http (no violations; language files still load). `'unsafe-inline'` for styles is needed for the `style="--c: …"` attributes and only affects CSS. | ✅ |
| 7 | Tabnabbing | Every `target="_blank"` link has `rel="noopener"`. | ✅ |
| 8 | Referrer leakage | `<meta name="referrer" content="strict-origin-when-cross-origin">`; the hash (page and step) is never sent. | ✅ |
| 9 | Service worker | Same-origin GET only; scope is the site root; versioned cache; registered only on https or localhost. | ✅ |
| 10 | Privacy | Stored: language, student type, campus, done-step dates, last job search. No names, emails, SIN or IDs. Nothing is transmitted. | ✅ |
| 11 | Phishing / impersonation | "Student-made. Not an official Niagara College website" on every page; no NC logo; all outbound links go to official domains, listed in one file (`data/links.js`). | ✅ |
| 12 | Scam protection (content) | Job safety tips, the IRCC "authorized representative" and "fraud" pages, the Canadian Anti-Fraud Centre, and rental-scam advice in the housing step. | ✅ |

## Notes (low risk)
1. **frame-ancestors / clickjacking:** this can't be set in a meta CSP. GitHub Pages doesn't let you set headers. The risk is low (no actions with side effects beyond local storage).
2. **Supply chain:** Inter (OFL) and Lucide icon paths (ISC) are vendored; their licences are in `fonts/OFL.txt` and credited in the README.
3. **Content integrity:** the biggest real-world risk is **wrong or stale rules**, not code. Mitigated by "last checked" dates, rules-change warnings, `tools/check-links.mjs` and the SRE review cadence.

## Addendum: maps and "About you" (ADR-006, ADR-007)
| # | Area | Check | Result |
|---|---|---|---|
| 13 | CSP change | Only `img-src https://tile.openstreetmap.org` was added. Scripts stay `'self'`: Leaflet is vendored, not loaded from a CDN. | ✅ |
| 14 | Third-party requests | None until the student taps "Show map" (or enables auto maps). Tile requests reveal IP + viewed area to OSM only; stated in About/privacy text. | ✅ |
| 15 | Popups and place lists | OSM names and addresses are treated as untrusted. They are escaped in `placeRow()` and the map popup before rendering, and URLs are built with `encodeURIComponent`. | ✅ |
| 16 | About you data | Optional; stored only in localStorage; validated on read (name ≤40, country ≤56, home id whitelisted, date regex + parse, age enum); escaped on render; wiped by "Erase everything". Gender and full date of birth are deliberately not collected (data minimization). | ✅ |
| 17 | Data tool | `tools/fetch-places.mjs` sends only addresses and map areas, with a generic user agent. It follows the Nominatim limit of 1 request per second. | ✅ |
| 18 | Licences | Leaflet BSD-2 (LICENSE vendored); OSM data ODbL credited in the data file, the map attribution and the README. | ✅ |

## Sign-off
Security Engineer: approved for release on GitHub Pages (including the maps and About you addendum).
