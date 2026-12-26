# ADR-012: Two columns on laptops, tabs that fit small phones

Date: 2026-12-25
Status: accepted

## Context

The owner asked to "make the UI more responsive". ADR-010 put every page in one 36rem column at every width. Screenshots at 320, 390, 820, 844×390 (phone sideways), 1180 and 1440px showed:
- on a laptop, two thirds of the screen was empty margin, and on Jobs the job sites sat below the fold under the search form;
- at 320px the fifth tab ("Help") was cut off at the screen edge;
- on a phone turned sideways (390px tall), the 250px map box filled most of the screen.

Nothing overflowed sideways at any width.

## Decision

- **Two columns from 1000px** for pages made of separate sections: Home, Get around, Jobs, Help, a bus route and a bus stop. `FS.ui.split(main, side)` wraps them; CSS makes it a two-column grid as wide as the top menu (64rem). Phones see the same sections in the same order. The next step (Home) and the route map stick below the menu while the other column scrolls, when the window is at least 640px tall.
- **Reading pages keep one column**: a step, the checklist, Settings and the all-routes list.
- **Tabs fit under 375px**: tighter tab padding and 13.6px text, so all five fit at 320px in all six languages (measured).
- **Map box** is kept under 55% of the screen height on phones (at least 190px), and is `min(60vh, 520px)` in a desktop main column.
- Chips get a pressed state, like rows and buttons already had.

## Consequences

- The One Column Rule in DESIGN.md becomes the Reading Column Rule: text you read top to bottom is still one 36rem column.
- Moving between a two-column page and a one-column page shifts the title's left edge on laptops. Both stay centred on the same line, so this was accepted.
- A new page made of several sections should use `FS.ui.split` to get the laptop layout.
