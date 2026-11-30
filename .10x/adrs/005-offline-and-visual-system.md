# ADR-005: Offline mode via service worker, and the visual system

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
New arrivals often have no Canadian data plan, so the checklist should open offline. The user also steered the look to "Apple simple" plus Niagara College colours, keeping the transit-line direction they picked.

## Decision
**Offline:** `sw.js` precaches every site file under a versioned cache (`VERSION`) and serves cache-first with a background refresh. It is registered only on https or localhost (never on file://). Verified: with the server stopped and the network off, the Checklist still loads.

**Visual system:**
- iOS grammar: system font stack (SF on Apple devices), Dynamic Type through `font: -apple-system-body`, large titles that condense into the nav bar, inset grouped lists, switches, segmented controls, a frosted tab bar, and automatic light/dark mode.
- NC colours: navy `#00164D` for the hero and pass cards, blue `#0A5BC4` as the tint (`#6CB2FF` / `#1D6FD1` in dark mode).
- Four line inks for the phases (indigo, cyan, green, orange).
- Labels are shape-coded (circle = all, square = domestic, diamond = international) so they read without colour.
- Step state shows by form (filled stop + check), not by colour alone.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| No offline mode | Simpler, no cache staleness | Fails at the airport with no data | Core use case |
| Network-first service worker | Always fresh | Slow on bad networks | Content changes rarely |
| Midnight-enamel dark-only look (original round) | Strong identity | Heavy for daytime; the user asked for Apple-simple | User steer |

## Consequences
### Positive
- Fast and offline. Feels native on iPhone.
### Negative
- A stale cache until `VERSION` is raised. The system fonts look different on Windows and Android.
### Risks
- Forgetting to raise `VERSION` after a content change. Mitigation: a README rule; the devops checklist includes it.

## Dependencies
ADR-001 (file list), ADR-004 (language files must be precached once ready).
