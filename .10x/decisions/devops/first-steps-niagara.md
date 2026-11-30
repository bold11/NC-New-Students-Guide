# devops: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Status
Not deployed. Host to be chosen with the user: GitHub Pages (git already installed), Netlify Drop, or the user's Hostinger plan (the Hostinger connector is available).

## Release checklist (draft)
1. node tools/check-content.mjs → no problems.
2. node tools/check-links.mjs → 0 broken; open the manual ones once.
3. Raise VERSION in sw.js.
4. Upload the whole folder (exclude .10x/, .impeccable/ and tools/ if preferred).
5. Open the live URL on a phone, install it to the home screen, test offline.

## Rollback
Re-upload the previous version (git tag) and raise VERSION again so phones refresh.
