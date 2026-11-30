# cto: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Strategy
- **Problem:** new NC students, especially international students, piece together first-month tasks from many official sites, in English only.
- **Build vs buy:** no student-facing, NC-specific, multi-language checklist exists. Official pages exist but are scattered → **build** a thin guide layer that links to them.
- **Tech direction:** a static site (ADR-001), on-device storage (ADR-002), deep-link job search (ADR-003), classic-script i18n (ADR-004), offline service worker (ADR-005).
- **Cost:** $0 hosting on a static host. The main ongoing cost is content review each term.
- **Risks:** stale rules (mitigated by check dates and the link checker); being mistaken for an official NC site (mitigated by the "student-made" notice and no logo); translation errors (mitigated by draft labels and native review).
- **Opportunity:** a portfolio piece, and possible adoption by NCSAC or International Student Services once the content is reviewed.
