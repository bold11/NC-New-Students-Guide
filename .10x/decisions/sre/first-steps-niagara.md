# sre: first-steps-niagara

_Updated 2026-11-30._

## What "up" means
- The live page loads at https://bold11.github.io/NC-New-Students-Guide/ (GitHub Pages; no servers of our own).
- Official links work, rules are current, and the bus and office data are correct.

## Targets
- 0 broken official links (weekly check).
- Rules (work hours, study permit, PGWP, SIN) reviewed every term (Sept, Jan, May) and after IRCC announcements.
- Map places refreshed every term: `node tools/fetch-places.mjs` (or `--keep-places` if Overpass is busy).
- Bus routes re-checked every term against nrtransit.ca.

## Runbook
| Problem | What to do |
|---|---|
| A link breaks | Fix the URL in `data/links.js`, run `tools/check-links.mjs`, raise sw.js `VERSION`, push. |
| A rule changes | Update `lang/en.js` and the 5 translations, update `lastChecked` / `contentReviewed`, raise `VERSION`, push. |
| An office moves | Fix it in `tools/fetch-places.mjs` (official address), run the tool, raise `VERSION`, push. |
| A student reports wrong info | Set `feedbackUrl` (Google Form) in `js/config.js` so reports arrive; then follow the rows above. |
| Site down | Check GitHub status / repo Settings › Pages; redeploy by pushing any commit. |
