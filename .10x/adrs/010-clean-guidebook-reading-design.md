# ADR-010: Clean guidebook — a simpler, reading-first design

**Status:** Accepted (supersedes ADR-008's bubbly style and drifting bubbles; keeps its top menu and theme colours)
**Date:** 2026-12-11
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer + PM)

## Context
The user asked to make the design "better, simpler, reading oriented". On the live site:
- The two-row floating menu took about 120px of a phone screen and covered the text while scrolling.
- Drifting background bubbles moved behind the words.
- Every paragraph sat in its own white card under a small all-caps label, so a step page read like a settings screen, not a guide.
- Confetti and pop-in animations ran on every page and every "done".

Asked to choose, the user picked **Clean guidebook** over "Bubbly but calmer".

## Decision
- **Page:** a white page with navy-black ink, one centred reading column of about 36rem (around 70 characters), and the same single column on every screen size, desktop included.
- **Headings:** real headings in sentence case ("Why it matters", "How to do it") replace the all-caps grey labels.
- **Text:**
  - Reading text (step explanations, steps, lists) has a line height of 1.6; short interface text uses 1.5.
  - Summaries under titles are 19px.
  - Small print is at least 14px.
- **No boxes around the writing:** lists are divided by 1px hairlines, with no white cards or shadows.
- **No boxes around the writing:** the next step on Home and the U-Pass on Get around are open sections closed by a hairline rule. Notes on step pages sit between two hairlines with no fill. The steps in "How to do it" use plain bold numbers, and the Domestic/International labels are plain text with a small shape, not badges. The only panel is the red emergency panel on Help, because a 911 call must stand out.
- **Theme colour:** it appears only on links, buttons, the active tab and the line of stops. The five theme colours and light/dark mode are unchanged. The "Before you start" phase colour moved from indigo to purple (#9333ea), so it never looks like a second, slightly-wrong blue next to Niagara Blue.
- **Top menu:**
  - It's one slim bar: the name and Settings, with the five sections as text tabs underlined when active.
  - It slides away while you read down a page and comes back when you scroll up or tab into it (`FS.app.tuckOnScroll`).
  - On screens 760px and wider it fits on one row.
- **Icons:** small line icons replace the coloured squares. Orange (rules change), red (emergency) and green (safety tips) keep their meaning. The checklist drops its per-step icons because the stop ring already leads each row.
- **Progress:** it's one quiet line of stops in the theme colour, with no per-phase colours. Phase colours remain only as small markers and as the checklist line.
- **Motion:** we removed the bubbles, confetti, pop-in pages and bobbing. What remains:
  - small state changes;
  - the menu sliding away and back;
  - one authored moment, when the line fills in after "Mark as done".
- **Copy:** we kept the plain-language pass on the English step texts (shorter sentences, key words in bold).
- **Offline cache:**
  - `VERSION` moves to `first-steps-2026-12-11-9`.
  - On install, the service worker now fetches with `cache: 'reload'`, so a new version never saves stale copies from the browser cache.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Bubbly but calmer (remove bubbles and confetti, keep the cards) | Smaller change | Still reads like a settings app, with a box around every paragraph | User chose the guidebook |
| Serif body text, like a printed book | Bookish feel | Only covers Latin and Cyrillic; Hindi, Punjabi and Chinese fall back to other faces | One system family reads well in all six scripts |
| Bottom tab bar on phones | Easier to reach with a thumb | The user asked for the menu at the top (ADR-008) | Kept the top, made it slim and auto-hiding |

## Consequences
### Positive
- Step pages read top to bottom like a guide; the next step is still the loudest thing on Home.
- Less motion and colour to keep accessible; faster to scan on a small phone in a second language.
### Negative
- The look is quieter, with less personality than the bubbly version; the user's theme colour carries most of it.
- The mascot slots stay, but plain (no bubble frame or bobbing).
