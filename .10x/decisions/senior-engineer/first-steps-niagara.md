# senior-engineer: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Approach notes
- Re-render on state change via FS.router.refresh({focus}); the checklist updates in place to keep focus on the ticked box.
- Route strip: stops and rails in one flex row; rails "lit" when the previous stop is done; animation classes only on the render right after a toggle (FS.anim).
- Job board URLs are recomputed live on input; Enter moves focus to the first board link.
- The settings confirm panel is inline (no modal, no window.confirm).
- Tricky parts: Job Bank needs postal codes; Indeed and MyCareer block robots (manual checks); the iOS Dynamic Type root size.
