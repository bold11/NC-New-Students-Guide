# ADR-003: Job search as deep links, not a job API

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The user wants "job search nearby" but chose no server. Research on 2026-11-30 found:
- Job Bank has no public search API; it publishes open-data CSVs and offers an XML feed on request.
- Adzuna has a free API, but it needs a key and therefore a proxy.
- Indeed blocks automated access.

## Decision
`data/job-boards.js` builds search URLs from the keyword, city, km and part-time setting:
- **Indeed:** `q`, `l="City, ON"`, `radius` in km; part-time is added to the keywords.
- **Job Bank:** `searchstring`, `locationstring=<postal code>`, `d=<km>`. City names don't resolve on Job Bank, but postal codes do (verified).
- **NC MyCareer:** opens the portal home page, because it needs an NC login.

Keyword quick picks search in English whatever the interface language. Every value goes through `encodeURIComponent`.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Adzuna API + serverless proxy | Results inside the app | Key management, a server, attribution terms | No server (the user's choice) |
| Scraping Job Bank | More data | Fragile, terms of use | Not acceptable |
| Our own job board | Local jobs | Moderation, logins, scams | Out of scope |

## Consequences
### Positive
- No keys, no server, nothing to maintain except URL formats.
### Negative
- Results open on other sites, and the part-time filter only works on Indeed.
### Risks
- A site may change its URL parameters. Mitigation: `tools/check-links.mjs` tests a sample search on each board. Indeed and MyCareer block robots, so they are checked by hand.

## Dependencies
A job API would need a backend and a new ADR.
