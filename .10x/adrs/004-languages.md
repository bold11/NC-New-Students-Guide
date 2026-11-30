# ADR-004: Languages as per-language classic-script dictionaries with English fallback

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Six languages: English, French, Hindi, Punjabi (Gurmukhi), Chinese (Simplified) and Mongolian (Cyrillic). They must work on file://. Translators may be students, not developers. Official names must stay recognisable.

## Decision
- `lang/en.js` is the master (`FS.lang.en = {...}`), and it holds the UI text and all step text. Step *facts* stay in `data/steps.js`.
- Other languages are loaded on demand by injecting `<script src="lang/<code>.js">`. `t(path, vars)` falls back to English per key, so a missing key shows English, never a blank.
- `js/config.js` lists the languages with `ready` / `draft` flags. Draft languages show "Draft translation. Help us improve it."
- Official names (SIN, MyNC, U-Pass, OSAP, IRCC, StudentGuard/guard.me, …) stay in English. canada.ca links switch to French pages for French users (`urlFr`).
- `**bold**` is the only formatting allowed, and all text is HTML-escaped before rendering.
- `tools/check-content.mjs` reports missing keys, array-length mismatches and placeholder mismatches per language.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| JSON files + fetch | Standard i18n format | Blocked on file:// | ADR-001 |
| One file with all languages | One place | Large download, merge conflicts | Wasteful on phones |
| Machine translation at runtime | No files | Needs a network and an API key, quality unknown, privacy | No server |

## Consequences
### Positive
- Adding a language means one file plus one flag. Partial translations are safe.
### Negative
- Drafts are machine-assisted and need native-speaker review before they are trusted.
### Risks
- A mistranslated legal rule (work hours, study permit). Mitigation: rules always show the official link and a check date, and drafts are labelled.

## Dependencies
ADR-001. ADR-005 (the service worker must list the language files).
