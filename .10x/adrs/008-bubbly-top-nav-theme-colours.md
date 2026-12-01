# ADR-008: Top menu, bubbly animated style, theme colours, mascots

**Status:** Accepted (supersedes ADR-005's "frosted tab bar" and its calm-motion note)
**Date:** 2026-11-30
**Feature:** first-steps-niagara
**Author:** 10x-Team (Architect + Staff Engineer + PM)

## Context
After launch, the user asked for four changes:
- "menus should be at the top", on phones too (confirmed);
- "make it bubbly and animated style";
- a theme colour chosen while giving their information at the start, with blue and pink options (confirmed: Niagara Blue as default, Sky Blue, Bubblegum Pink, Rose, Mint);
- their two cute mascot pictures (a robot with a laptop, a little knight), using their exact images, saved by the user in `img/mascots/`.

## Decision
- **Top menu everywhere:** a floating, rounded, frosted header with the logo and a row of pill buttons (Home, Checklist, Jobs, Get around, Help) plus Settings.
  - On phones the pill row scrolls sideways and the active pill scrolls into view.
  - The bottom tab bar and desktop sidebar are removed.
  - Step pages get a "← Checklist" back pill at the top of the content.
- **Bubbly:**
  - Larger radii: cards 22–30px, pill buttons, squircle tiles.
  - Soft tinted shadows.
  - Drifting background bubbles in the theme colours.
  - A springy squish when pressed.
  - Sections pop in with a short stagger.
  - A confetti-bubble burst on "Mark as done".
  - All motion is off with `prefers-reduced-motion`.
- **Theme colours:** `<html data-accent>`, one of `niagara` (default), `sky`, `bubblegum`, `rose` or `mint`.
  - Each sets the tint (links, buttons, active pill), the soft tint, the hero/pass card gradient and the bubble colours, with light and dark variants.
  - Tint text and white-on-tint buttons are ≥4.5:1.
  - Applied before the first paint by `js/theme.js`.
  - Chosen on the setup "About you" screen (live preview) and in Settings › Appearance.
  - Phase line colours stay the same in every theme, so the four lines keep their meaning.
- **Mascots:**
  - Optimized copies of the user's images live in `img/mascots/`.
  - They appear on the welcome screen (robot), the Help page (knight) and the "all done" card (robot).
  - If a file is missing, its spot is hidden; nothing ever shows as broken.
  - The user stated they may use the images publicly.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Keep the bottom tab bar on phones | Thumb reach (iOS pattern) | Not what the user asked | User chose top everywhere |
| Accent colour only (no hero/bubble change) | Simpler | The theme barely shows | The user wants a visible colour choice |
| Drawn original mascots | No rights risk | Not the user's pictures | User chose their exact pictures |

## Consequences
### Positive
- More personal and playful; the student owns the look.
### Negative
- More motion and colour to keep accessible. A top menu is harder to reach one-handed on big phones.
### Risks
- **Image rights.** Mitigation: the user confirmed; the images are easy to swap.
- **Motion sensitivity.** Mitigation: reduced motion is respected everywhere.
