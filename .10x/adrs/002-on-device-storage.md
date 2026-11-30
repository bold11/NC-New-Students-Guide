# ADR-002: Progress and profile stored only on the device (localStorage)

**Status:** Accepted
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Students need their finished steps remembered. The user chose "on the phone, no login". The audience includes immigrants who may be wary of giving out personal data.

## Decision
One localStorage key `firstStepsNiagara.v1` holds `{ profile: {lang, type, campus}, lang, done: {stepId: 'YYYY-MM-DD'}, showAll, jobSearch }`, wrapped by `js/storage.js`. If storage is blocked, the site keeps working in memory. No names, emails or IDs are stored.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Supabase accounts | Syncs across devices | Login, personal data, backend cost and maintenance | The user declined |
| Cookies | Simple | Sent to the server with every request, size limits | No benefit over localStorage |
| IndexedDB | Large, structured | Overkill for a few KB | YAGNI |

## Consequences
### Positive
- Private by design. Zero backend. Works offline.
### Negative
- Progress doesn't follow the student to a new phone, and clearing browser data loses it.
### Risks
- The storage shape may change later. Mitigation: the versioned key (`.v1`), so a future v2 can migrate it.

## Dependencies
Accounts would need a new ADR that supersedes this one.
