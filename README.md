# First Steps Niagara

A student-made website for new Niagara College students: a personal step-by-step checklist (SIN, bank, phone, health insurance, U-Pass, work rules, taxes and more), jobs near campus, buses and essentials, and where to get help. Every step links to the official page.

> **Not an official Niagara College website.** It doesn't use the college logo, and it always says it is student-made. Information can change, so the site always points to the official page with the date it was last checked.

## Open it

- **Easiest:** double-click `index.html`. It works straight from the folder; no installation needed.
- **Like a real website:** in VS Code, install the *Live Server* extension and click **Go Live**, or run `npx serve` or `python -m http.server` in this folder.

Progress is saved only in the browser on that device (localStorage). There are no accounts, and nothing is sent anywhere.

## What's inside

```
index.html            the page shell (all pages are drawn by JavaScript)
css/style.css         the whole design ("clean guidebook": one reading column, theme colours, light + dark mode)
js/config.js          settings: languages, feedback link, content review date
js/views/*.js         one file per page (home, checklist, step, jobs, around, bus, help, settings, onboarding)
js/transit.js         bus times: reads the timetable in data/transit/ and live times from the relay
js/*.js               the engine: storage, translations, routing, small UI helpers
data/steps.js         THE CHECKLIST: each step's label, phase and official links
data/links.js         every official link in one place
data/places.js        campuses, bus routes, job-search cities, map searches
data/job-boards.js    Indeed / Job Bank / MyCareer search links
data/help.js          phone numbers for the Help page
data/transit/         Niagara Transit's timetable, made small for phones (built by tools/build-transit.mjs)
relay/                the live bus relay (a free Cloudflare Worker), see relay/README.md
lang/en.js            all English text (the master file for translations)
lang/<code>.js        other languages
img/                  app icon
sw.js                 offline mode (only works when the site is on https)
tools/                checkers for links and content (need Node.js)
```

## Common changes

**Edit the text of a step:** open `lang/en.js`, find `steps`, then the step's id (for example `'get-sin'`).

**Add a step**
1. In `data/steps.js`, add an entry in the right phase: `{ id: 'my-step', phase: 'week1', label: 'all', links: ['sin'] }`. The label is `all`, `domestic` or `international`.
2. In `lang/en.js` under `steps`, add `'my-step': { title, short, why, how: [...] }`.
3. Run `node tools/check-content.mjs`.

**Add or fix an official link:** edit `data/links.js` (and its button text in `lang/en.js` under `links`), then run `node tools/check-links.mjs`.

**Add a language**
1. Copy `lang/en.js` to `lang/<code>.js` and change `FS.lang.en` to `FS.lang.<code>`.
2. Translate the text. Keep official names in English (SIN, MyNC, U-Pass, OSAP, IRCC, StudentGuard / guard.me) and keep `{placeholders}` and `**bold**` markers exactly as they are.
3. In `js/config.js`, set `ready: true` for that language. Leave `draft: true` until a native speaker has checked it.
4. Add the file to the `FILES` list in `sw.js`, and raise `VERSION`.
5. Run `node tools/check-content.mjs`. It lists anything still missing.

**Let students report problems:** put a Google Form link in `feedbackUrl` in `js/config.js`.

**Refresh the map places (each term):** run `node tools/fetch-places.mjs`. It rebuilds `data/map-places.js`:
- **Offices:** Service Canada and ServiceOntario addresses are typed into the tool from the official pages. If an office moves, fix it there first.
- **Banks, groceries, pharmacies, clinics:** come from OpenStreetMap near each campus.

Then raise `VERSION` in `sw.js`.

**Bus routes:** they're in `data/places.js`, copied word for word from Niagara Transit's Niagara College page. Re-check them every term.

**Bus timetable (when Niagara Transit changes its schedule, about every 6 weeks):** run `node tools/build-transit.mjs`, then commit the `data/transit/` folder. It downloads Niagara Transit's open GTFS timetable and rebuilds the files the bus pages read. The bus pages say so when the timetable has ended, and the Buses page shows the dates it covers. Niagara Transit usually posts the next timetable about 10 days before it starts. If the downloaded one starts in the future, the script warns you: save the zip, then run it with both files, `node tools/build-transit.mjs current.zip next.zip` (the site switches on the day the new one starts). The current one can be downloaded again from Mobility Database (feed tld-859).

**Live buses:** see `relay/README.md`. Until the relay is running, `liveBusUrl` in `js/config.js` stays empty and the bus pages show timetable times.

**After changing any file on the live site:** raise `VERSION` in `sw.js` so phones get the new version.

## Keep it correct

- `node tools/check-links.mjs` checks every official link. A few sites (Indeed, NC MyCareer, CRTC, 211 Ontario) block robots, so those are listed as "check by hand". Open them in your browser.
- `node tools/check-content.mjs` checks for missing text, unknown links and translation gaps.
- Rules that change often (work hours, study permits, PGWP, SIN) are flagged in the site and show the date they were checked. Review them every term and update `contentReviewed` in `js/config.js` and `lastChecked` in `data/steps.js`.

## Publish it

It's a static site, so any static host works. For example:
- **GitHub Pages:** push this folder to a GitHub repository, then turn on Pages in Settings.
- **Netlify Drop:** drag the folder onto app.netlify.com/drop.
- **Your own hosting** (for example Hostinger): upload the folder's contents.

Offline mode (`sw.js`) turns on automatically on https.

## Credits

- Icons: [Lucide](https://lucide.dev) (ISC License).
- Font: [Inter](https://rsms.me/inter/) (SIL Open Font License, `fonts/OFL.txt`), used where Apple's SF font isn't available.
- Maps: [Leaflet](https://leafletjs.com) 1.9.4 (BSD-2-Clause, `vendor/leaflet/LICENSE`). Map tiles and place data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors; place data is available under the Open Database License (ODbL). Maps load only when a student taps "Show map".
- Facts were checked on 2026-11-30 against niagaracollege.ca, international.niagaracollege.ca, canada.ca (IRCC, Service Canada, CRA, FCAC), ontario.ca, nrtransit.ca, good2talk.ca, health811.ontario.ca and jobbank.gc.ca.
