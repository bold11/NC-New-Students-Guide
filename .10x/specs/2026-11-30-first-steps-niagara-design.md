# Spec: First Steps Niagara

**Date:** 2026-11-30 · **Feature slug:** `first-steps-niagara` · **Status:** Approved by the user (plan approved, then two design changes approved in conversation)

## Problem
New Niagara College (NC) students, international students most of all, have to work out a long list of first tasks on their own (study permit check, SIN, bank, phone, health insurance, work-hour rules, U-Pass, groceries, jobs). The information is spread across NC, IRCC, Service Canada, CRA and Ontario websites, in English only.

## Solution
A student-made, mobile-first website that turns this into one personal, ordered checklist. Each step links to its official source with a "last checked" date.

## Decisions made with the user
| Topic | Decision |
|---|---|
| Name | **First Steps Niagara**, always shown as *student-made, not an official Niagara College website*; no NC logo |
| Stack | Plain HTML/CSS/JS, no build step; works by double-clicking `index.html` |
| Labels | **Domestic** (the user's "national": citizen, PR or protected person) and **International** (study permit); steps for everyone are "All students" |
| Saving | On the device only (localStorage); no login, no backend, no personal data |
| Jobs | Quick links only: Indeed, Job Bank (postal code + km), NC MyCareer; no job API |
| Languages | English first, then French, Hindi, Punjabi (Gurmukhi), Chinese (Simplified), Mongolian (Cyrillic) as **draft** translations until a native speaker reviews them |
| Look | Apple/iOS-style simplicity (system fonts, large titles, inset grouped lists, switches, segmented controls, frosted tab bar, light and dark), in Niagara College colours (navy `#00164D`, blue, sky, ice), with the "transit line" idea the user picked: phases are lines, steps are stops |

## Screens
1. **Setup** (first run): welcome → language (when more than one is ready) → Domestic/International → campus (Welland or Daniel J. Patterson in NOTL).
2. **Home ("Next stop")**: navy card with the single next step, Open step / Mark as done, and the route strip (the line lights up behind you). Below it: Coming up (3), Rules that change (unfinished, max 3), Shortcuts.
3. **Checklist**: four phase lines (Before you start, First week, First month, Ongoing), each step a stop with a tickable station dot, label tags, a rules-change icon, and a Me / All students toggle.
4. **Step**: title, short line, phase and label, rules-change warning, At a glance (for work rules), Why it matters, How to do it (numbered stops), What to bring, Good to know, Official information (with last-checked date), On this site (internal page and map), Mark as done, Next stop.
5. **Jobs near campus**: keyword field plus quick picks, city chips, 5/10/25 km, part-time switch (Indeed only), three board links; for international students, the work-rules summary and a SIN reminder; safety tips; rights links.
6. **Get around**: U-Pass card, bus routes at the campus (checked 2026-11-30), trip-planning links, 8 Google Maps searches near the campus, campus directions.
7. **Help**: 911 card; Health811, Good2Talk (call and text), Campus Safety 24/7, 211 Ontario; NC services; immigration-scam safety links.
8. **Settings**: language, student type, campus, show-all switch, reset progress / start over (in-page confirmation), About and privacy.

## Content
29 steps (18 All students, 8 International, 3 Domestic). Facts were verified against official pages on 2026-11-30. Key facts:
- off campus, international students can work 24 h/week during terms and full time in scheduled breaks;
- a study permit needs a work condition before you can get a SIN;
- StudentGuard (guard.me) insurance is automatic, and the card arrives within about a month;
- the U-Pass is $280 per semester and covers all Niagara Transit buses;
- route 34, the Campus Link, runs September to April only;
- Campus Safety (24/7): 905-735-2211 ext. 6999;
- Good2Talk: call 1-866-925-5454, or text GOOD2TALKON to 686868;
- Job Bank searches need a postal code and a `d` (km) value.

## Out of scope (v1)
Accounts and sync, a job API or job posting, push notifications, the Niagara College Toronto campus, an admin CMS.

## Later ideas
A job-application tracker, "add deadline to calendar" (.ics) files, the NC Toronto campus, accounts and sync, student tips.

## Success criteria
- A new student can see their next step within 5 seconds of opening the site.
- Every rule-based statement shows an official link and a check date.
- Works on a 320px phone, offline after the first visit (https), and in 6 languages.
- No personal data leaves the device.
