# security: first-steps-niagara

_Updated 2026-11-30. Source: decided with the user in this session (not reverse-engineered)._

## Threat model (preliminary; the formal review is in Phase 5)
| Threat | Mitigation |
|---|---|
| XSS via the job keyword or translation text | All text is escaped (FS.ui.esc); only **bold** is converted after escaping; URLs use encodeURIComponent |
| Tabnabbing from external links | target=_blank + rel=noopener |
| Phishing / impersonation of NC | "Student-made, not official" on every page; no NC logo; links go only to official domains |
| Scams against students | Safety tips, IRCC representative and fraud pages, Anti-Fraud Centre |
| Data exposure | Only the profile and progress are stored, in localStorage on the device; nothing is sent |
| Supply chain | No third-party scripts, CDNs or fonts; icons inlined |

## To do in Phase 5
Review the service worker scope, consider a CSP meta tag (script-src 'self'), and review tel:/sms:/mailto: links.
