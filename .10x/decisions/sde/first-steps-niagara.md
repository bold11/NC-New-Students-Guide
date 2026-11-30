# sde: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Built (as of 2026-11-30)
- index.html shell + direction contract; css/style.css (Apple + NC colours, light/dark, 320px+).
- js: config, icons (Lucide, ISC), i18n, storage, model, ui, router, app; views: onboarding, home, checklist, step, jobs, around, help, settings.
- data: links (56 entries, 13 with French), steps (29), places, job-boards, help.
- lang/en.js (377 texts). Other languages are being written by translators.
- sw.js, manifest.webmanifest, img/icon.svg + PNG 180/192/512.
- tools: load.mjs, check-links.mjs, check-content.mjs. README.md, PRODUCT.md.

## Deviations from the approved plan
- Name changed from "Niagara Newcomer Guide" to **First Steps Niagara** (user).
- Look changed to Apple-simple + NC colours + transit line (user); the plan said "no NC colours" and the user later allowed them (no logo).
- Folder is c:\FUN\first-steps-niagara (not newcomer-guide).
- U-Pass fact corrected: the U-Pass works during the program of study; only route 34 (Campus Link) is Sept–Apr.
- Job Bank uses postal codes (city names don't resolve).
- data/help.js added (contacts) beyond the planned data files.

## Tech debt
- No automated unit tests (only scripted browser checks in the scratchpad).
- The global FS namespace; no type checks.
- feedbackUrl empty until the user provides a form.
