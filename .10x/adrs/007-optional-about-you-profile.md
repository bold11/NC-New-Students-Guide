# ADR-007: Optional "about you" fields, minimal and on-device

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Product Manager + Security + Architect)

## Context
The user asked the first page to ask several questions, like gender, name, location and date of birth. Asking for personal data needs a purpose, and newcomers are often targeted by scams, so data minimization matters even when data stays on the device. After advice, the user approved: name, where you live, classes-start date, age group, and home country. Gender and full date of birth were dropped.

## Decision
- A new optional setup page, "About you", after campus, with a "Skip" button. It can be edited later in Settings → About you.
- Stored inside the existing profile in localStorage (ADR-002):
  - `name`: text, at most 40 characters, trimmed
  - `home`: an id from `FS.homeCities`
  - `start`: `YYYY-MM-DD`
  - `age`: `under18` or `adult`
  - `country`: text, at most 56 characters, international students only
- Each field must change something visible:

| Field | Effect |
|---|---|
| name | greeting on Home |
| home | map centre and nearest offices, "Your bus" suggestion, default job city |
| start | countdown on Home |
| age | parent-signature note on the bank and phone steps |
| country | licence-exchange note on the driving step |

- Every value is HTML-escaped on render and validated on read. "Erase everything" clears them all.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Ask gender + full DOB as requested | Matches the literal request | No product use; sensitive; makes the phone a target if lost | User agreed to minimal set |
| Ask nothing extra | Simplest | No personalization | User wants a personal touch |
| Required fields | Richer data | Blocks students who don't want to share | Optional is kinder |

## Consequences
### Positive
- Personal, useful touches with very little sensitive data.
### Negative
- More strings to translate, and one more setup screen (skippable).
### Risks
- A name could appear on a shared phone. Mitigation: it's optional and can be cleared in Settings.

## Dependencies
ADR-002 (storage), ADR-006 (the home location feeds the maps).
