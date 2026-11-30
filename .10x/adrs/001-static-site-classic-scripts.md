# ADR-001: Static site with classic scripts and hash routing (no build step)

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The user chose a "simple website" and is a beginner. The site must open by double-clicking `index.html` (file://), be easy to edit, and also run on any static host. Text depends on the language and the student type, so pages are drawn by JavaScript anyway.

## Decision
- One `index.html` shell. Each page is a function in `FS.views` that returns `{ title, tab, html, back, mount }`, rendered by `js/router.js` from the URL hash (`#/checklist`, `#/step/<id>`).
- **Classic `<script>` tags** (not ES modules) on one global namespace `window.FS`, because modules and `fetch()` of JSON are blocked on file://.
- Data (`data/*.js`) is separate from words (`lang/*.js`) and from the engine (`js/*.js`).
- Each render mounts into a fresh `.view` element, so old event listeners are thrown away with it.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| React + Vite PWA | Components, tooling | Build step and npm; harder for a beginner | The user picked a simple website |
| ES modules + JSON | Modern, clean imports | Fails on file:// without a local server | Must open by double-click |
| Multi-page static HTML | Simplest mental model | Duplicated nav; every page needs JS for language anyway | Repetition with no gain |

## Consequences
### Positive
- No tools needed. Any static host works. Easy to read file by file.
### Negative
- Load order matters (documented in index.html). There is a global namespace, and no type checking.
### Risks
- Script-order mistakes. Mitigation: a single ordered list in index.html, and `tools/check-content.mjs` loads the data the same way.

## Dependencies
Constrains ADR-004 (languages load as classic scripts) and ADR-005 (the service worker lists every file).
