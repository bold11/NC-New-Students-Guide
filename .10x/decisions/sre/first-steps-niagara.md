# sre: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## SLO-ish targets
- 0 broken official links (weekly check).
- Rule facts reviewed every term (Sept, Jan, May) and after IRCC announcements.

## Monitoring (lightweight)
- Weekly: node tools/check-links.mjs (could become a scheduled GitHub Action).
- Watch the IRCC work-off-campus, PGWP and study-permit pages.

## Runbook
- A link breaks → fix the URL in data/links.js, run the checker, raise the sw.js VERSION, redeploy.
- A rule changes → update lang/en.js (and translations), update lastChecked/contentReviewed, redeploy.
- A student reports wrong info → the feedback form (feedbackUrl), then the same steps.
