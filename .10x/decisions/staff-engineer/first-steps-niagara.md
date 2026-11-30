# staff-engineer: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Conventions
- Views return `{ title, tab, back, settings, chrome, html, mount }`; they never touch other views.
- Text keys: `area.key`; step text: `steps.<id>.{title, short, why, how[], bring[], tip, facts[]}`.
- Comments are written for a beginner maintainer (README explains common edits).
- Accessibility: real inputs (checkbox/radio/switch) styled with CSS; aria-pressed on toggles; focus moves to the h1 on page change; external links carry an "opens in a new tab" sr-only hint.

## Cross-cutting
- **Escaping:** FS.ui.esc everywhere; URLs are built with encodeURIComponent.
- **Dates:** Intl.DateTimeFormat in the current language.
- **Theming:** CSS custom properties; dark mode by prefers-color-scheme; reduced motion respected.
- **Tooling:** tools/check-links.mjs and tools/check-content.mjs load the data the same way the browser does (vm).
