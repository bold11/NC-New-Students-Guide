# dba: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Storage schema (localStorage key `firstStepsNiagara.v1`)
```json
{ "profile": { "lang": "en", "type": "international", "campus": "welland" },
  "lang": "en",
  "done": { "get-sin": "2026-11-30" },
  "showAll": false,
  "jobSearch": { "what": "cook", "city": "welland", "km": 10, "partTime": true } }
```
- Size: under 2 KB. No indexes needed.
- Migration: bump the key version and write a migrator if the shape changes.
- Removing a step id leaves an orphan key in "done" (harmless; it isn't counted).
