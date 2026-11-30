# devops: first-steps-niagara

_Updated 2026-11-30. Decided with the user._

## Hosting
- **GitHub Pages**, from branch `main`, folder `/`, in the public repo `bold11/NC-New-Students-Guide`. The user chose to make it public, because free Pages needs a public repo.
- URL: https://bold11.github.io/NC-New-Students-Guide/ (all paths are relative, so the sub-path works).
- `.nojekyll` makes GitHub serve the files as they are.
- Commits use the GitHub noreply address (`git config user.email` is set in this repo) so the user's real email stays private.

## Release checklist
1. `node tools/check-content.mjs`: no problems; every language complete.
2. `node tools/check-links.mjs`: 0 broken; open the "check by hand" ones once.
3. Raise `VERSION` in `sw.js` (so phones fetch the new files).
4. Commit, then `git push`. Pages rebuilds automatically in about 1 minute.
5. Open the live URL on a phone, add it to the home screen, and test offline.

## Rollback
`git revert <bad commit>`, raise `VERSION` in `sw.js`, push. Pages redeploys the previous state.
