# architect: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Components
| Unit | Purpose | Depends on |
|---|---|---|
| js/config.js | settings, languages, review date | — |
| data/links.js | every official URL (+ French) | — |
| data/steps.js | 29 steps: phase, label, links, rulesChange, map, go | links |
| data/places.js | campuses, routes, job cities (postal codes), map searches | — |
| data/job-boards.js | URL builders for Indeed / Job Bank / MyCareer | places |
| data/help.js | phone and help contacts | links |
| lang/<code>.js | all text per language | — |
| js/i18n.js | t(), English fallback, lazy load of a language | config, lang |
| js/storage.js | localStorage wrapper (profile, done, prefs) | config |
| js/model.js | filtering by label, progress, next step, link selection | steps, storage |
| js/ui.js | escaping, rows, groups, tags, route strip | model, i18n |
| js/router.js | hash → view, navbar/tabbar state, focus management | views |
| js/views/*.js | one page each | ui, model |
| sw.js | offline cache | — |

## Data flow
hashchange → router.parse → view(params, profile) → html string (escaped) → fresh .view element → mount() adds listeners → user action → storage → refresh (keeps scroll and focus).

## Failure modes
- localStorage blocked → keeps working in memory.
- Language file missing → falls back to English.
- Unknown step id → "We couldn't find that step" page.
- Offline before the first https visit → nothing cached (expected).
- Official page moved → link checker flags it.

ADRs: 001–005.
