# Handoff

**From:** SDE (implementation) **To:** QA + Security (Phase 5), then DevOps + SRE (Phase 6)
**Date:** 2026-11-30

## What was built
A static site in `c:\FUN\first-steps-niagara\`. Open `index.html` directly, or serve the folder. Read `README.md` for the layout and `.10x/decisions/sde/first-steps-niagara.md` for what was built and the deviations. Architecture: ADR-001 to ADR-005.

## In flight
- Five draft translations being written to `lang/fr.js`, `hi.js`, `pa.js`, `zh.js`, `mn.js`. After they land: set `ready: true` in `js/config.js`, add them to `FILES` in `sw.js`, raise `VERSION`, run `node tools/check-content.mjs`, and screenshot each language.
- Independent design review (Impeccable finish reviewer): apply its findings, then write DESIGN.md.

## What QA should test
All flows at 320/390/1280 px, light and dark: setup, mark done (Home and Checklist), show-all toggle, Domestic ⇄ International switch, campus switch (bus routes, maps, job city), job URL building, reset / start over, unknown step id, every language, keyboard-only use, offline after the first visit over http(s).

## What Security should review
Escaping (FS.ui.esc / rich), external links, tel/sms/mailto links, the service worker scope, a CSP meta tag, and that no request carries user data.

## For DevOps
Release checklist in `decisions/devops/first-steps-niagara.md`. Nothing goes public until the user approves a host.
