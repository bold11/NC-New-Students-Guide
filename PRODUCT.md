# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS and JavaScript chosen by the user: no framework, no build step, no server. Classic `<script>` files so the site opens by double-clicking `index.html` and runs on any static host. Deploy target not decided yet (GitHub Pages, Netlify or the user's Hostinger plan are candidates).

## Users

New Niagara College students in their first weeks, usually on a phone and often before they have a Canadian data plan:

- **International students** on a study permit. They are often stressed, far from home and reading English as a second or third language. They need the right order of tasks (study permit → SIN → bank → phone → job) and need to know which rules apply to them.
- **Domestic students** (Canadian citizens, permanent residents, protected persons). They need fewer newcomer steps, but also have OSAP, OHIP and the student health plan to handle.

Students pick one of two labels, **Domestic** or **International**, plus their campus (Welland, or Daniel J. Patterson in Niagara-on-the-Lake).

## Product Purpose

The website turns the scattered information on Niagara College, IRCC, Service Canada, CRA and Ontario sites into one personal step-by-step checklist. It tracks what the student has finished, points every step to the official source, and helps them find part-time jobs, buses, groceries and help near their campus. Success means a new student knows what to do next, does it correctly, and never misses something important (a SIN before working, a health insurance card, work-hour limits, OSAP).

## Positioning

A student-made companion, not an official college site. Its mechanism is filtering by label and campus, ordering steps in time ("Before you start → First week → First month → Ongoing"), and always deferring to the official link with a "last checked" date instead of restating rules that change.

## Operating Context

- Used on phones on the way to campus, in the airport, in line at Service Canada, or in residence. It must work offline once loaded, which newcomers without data need.
- Students switch between this site and official sites (MyNC, the Transit app, canada.ca, ontario.ca, Indeed, Job Bank, NC MyCareer).
- Official names stay in English in every language (SIN, MyNC, U-Pass, StudentGuard/guard.me, OSAP, IRCC) so students can match them to official documents.

## Capabilities and Constraints

- About 29 checklist steps, each labelled All students, Domestic or International, with official links and a last-checked date. Steps whose rules change often carry a warning.
- Progress, profile and last job search are stored only in localStorage. No accounts, no analytics, no personal data collected.
- The jobs page is quick links only: Indeed, Job Bank (postal code + km) and NC MyCareer (NC login), with no job API or server.
- Buses (2026-12-11, ADR-011): next departures from the campus, search for any route or stop, a page per route and per stop. Times come from Niagara Transit's open GTFS timetable (stored in the site), and live positions and arrival times from its GTFS-Realtime feed through one small free relay (a Cloudflare Worker), because the feed is plain http without permission for other sites. The site itself stays static. Live times are labelled as live, and every bus page says to check the Transit app before you go.
- Languages: English first. French, Hindi, Punjabi (Gurmukhi), Chinese (Simplified) and Mongolian (Cyrillic) are added after the English build; until a native speaker reviews them, they are marked as draft translations.
- Feedback link: the user fills it in later in `js/config.js`.

## Brand Commitments

- Name: **First Steps Niagara**.
- Always shown as *student-made, not an official Niagara College website*. No Niagara College logo, crest or wordmark, and nothing that imitates NC's website layout.
- Visual direction (the user's decision, 2026-12-11, replacing "Apple-like simplicity" of 2026-11-30): **Clean guidebook.** The site reads like a well-made printed guide: one calm column of text (two side by side on laptops for pages made of several sections, ADR-012), real headings, hairline-ruled lists, no boxes around the writing, larger and airier text, and a slim one-row top menu that slides away while reading. Kept from before: system fonts (SF on iPhone, Inter as the offline fallback), light plus dark mode, the theme-colour picker (Niagara Blue default plus four others), the top menu, segmented controls and switches in Settings, and the transit-line idea ("phases are lines and steps are stops") as the one drawn device. The theme colour appears only on links, buttons, tabs and the line of stops. See ADR-010.
- Voice: plain, warm, short sentences; second person; no jargon; never alarmist, but direct about legal risk (work hours, study permit validity).

## Evidence on Hand

- The official facts were checked on 2026-11-30 against the official pages (IRCC work-off-campus, Service Canada SIN, NC registration guide, NC health plans, NC campus safety, Niagara Transit NC page, Good2Talk, Health811, Ontario licence exchange, Job Bank search).
- There are no testimonials, user numbers, endorsements or partnerships, and none should be invented.

## Product Principles

1. **Official source first.** Summarise, then send people to the official page. Never present a changing rule without its last-checked date.
2. **Only what applies to me.** The label and campus decide what is shown; the rest is one toggle away.
3. **Next step, not everything.** Always make the single next action obvious.
4. **Works for a tired person on a small phone in a second language.** Short words, big targets, offline.
5. **Private by default.** Nothing leaves the phone.

## Accessibility & Inclusion

WCAG 2.2 AA. Readers of English as a second language, so plain language at about grade 6–8. Six languages using Latin, Devanagari, Gurmukhi, Han and Cyrillic scripts, all left-to-right. Large tap targets (at least 44px), works with system font scaling, keyboard and screen readers, respects reduced motion.
