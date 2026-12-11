# ADR-011: Bus times from Niagara Transit's open timetable, live times through a small relay

Date: 2026-12-11
Status: accepted (timetable live on the site; live times switch on when the relay is deployed)

## Context

The owner asked for the Get around page to "show routes, search freely, see the buses" and whether each bus is on time.

Niagara Transit publishes two open feeds:
- **Timetable (GTFS)** at `http://68.71.24.110/gtfs/GTFSExport.zip`. This is the producer URL listed by Niagara Open Data and Mobility Database. It holds 99 routes, about 1,870 stops and 36,000 trips, and is replaced about every 6 weeks. The current one runs 2026-11-29 to 2027-01-02.
- **Live data (GTFS-Realtime)** at `http://whereis.yourbus.com/gtfsrt/` (`vehicles`, `trips`, `alerts`). It gives bus positions and predicted arrival times at each stop. Its trip ids match the timetable (74 of 74 checked).

The live feed is plain http and sends no CORS header. A page on the https site cannot read it, and the site is static on GitHub Pages with no server. No published terms of use were found for either feed.

## Decision

- **Timetable inside the site.** `tools/build-transit.mjs` (no packages) downloads the GTFS zip and writes:
  - `data/transit/index.json` (145 KB): routes, stops for search, and service days;
  - one file per route (about 30 KB each), with stop patterns, trips as compact time gaps, and the map line simplified and encoded.

  Pages load only the files they need. The service worker asks the network first for `index.json` and keeps route files on the phone. All times are computed on Niagara's clock (America/Toronto), so a phone still set to the student's home time zone shows the right times.
- **Live times through one small relay.** `relay/worker.js` is a Cloudflare Worker (free plan). It fetches the three feeds and decodes them with a 40-line protobuf reader instead of a library. It serves one roughly 28 KB JSON file over https, cached 15 seconds, readable only by the site's own address. It stores and logs nothing about students. Pages ask for it every 20 seconds, and only while a bus page is visible.
- **Live is optional.** With `liveBusUrl` empty, every bus page shows timetable times and says so. With it set, rows show "On time", "N min late" or "N min early", routes show where each bus is, and maps show the buses.
- **Honest labels.** Every list says whether its times are live or from the timetable, and tells the student to check the Transit app, the official app for the U-Pass.

## Alternatives considered

- **Transitland or the Transit app's API:** each needs a key that would sit in public code, adds a third party, and gives little the open feeds don't.
- **Loading the GTFS zip in the browser:** 12.7 MB per student. Too heavy for a phone with no plan yet.
- **A public CORS proxy:** unreliable, and it would see every request.

## Consequences

- When Niagara Transit publishes a new schedule, someone runs `node tools/build-transit.mjs` and commits `data/transit/`. The pages warn students when the timetable has ended. A weekly GitHub Action could do this automatically; that needs the owner's go-ahead, because it would commit and publish on its own.
- The live feed lives on a bare server that could move. Change `FEED` in `relay/worker.js` if it does. Asking Niagara Transit for permission and an official address is still worth doing.
- The relay is the site's only server-side piece, and it is replaceable: the page works without it.
