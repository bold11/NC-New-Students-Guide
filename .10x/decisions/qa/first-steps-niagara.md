# qa: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Done so far
- Headless Edge click-through tests: Home "Mark as done" (stores, advances, moves focus); Checklist tick (counts and next update); job URLs with "café & bar" encode correctly; St. Catharines → postal L2R 7C2, 25 km; switching to Domestic shows OSAP and hides StudentGuard (21 steps); show-all = 29; unknown step page renders.
- Screenshots of every page (mobile light/dark, 320px, desktop): fixed button wrapping and a route-strip overflow at 320px.
- Offline test over localhost: SW active, page controlled, offline reload of the Checklist works.
- check-content: no problems. check-links: 62 ok, 1 false positive fixed (211 bot redirect), 5 robot-blocked (check by hand).
- Design detector (regex mode): bounce easing fixed.

## Pending
- Formal QA report (.10x/reviews), translations rendering in every script, keyboard-only pass, screen reader spot check.
