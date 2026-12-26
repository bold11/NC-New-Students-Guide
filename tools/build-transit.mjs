// Builds the bus timetable files the site reads (data/transit/) from Niagara Transit's open
// GTFS schedule. Run it again when Niagara Transit publishes a new timetable (about every 6 weeks).
//
// Run from the project folder:
//   node tools/build-transit.mjs                 downloads the current timetable
//   node tools/build-transit.mjs path/to/gtfs.zip
//   node tools/build-transit.mjs current.zip next.zip
//     when the published timetable starts in the future, pass the one running now as well:
//     the site uses whichever has started (js/transit.js), so there is no gap in between.
//
// Output:
//   data/transit/index.json            routes, stops (for search), and each timetable's dates and service days
//   data/transit/<version>/r-<id>.json one file per route and timetable: its stop patterns, trips and map line
// No packages needed: it unzips and reads the CSV files itself.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'transit');
// Niagara Transit's own GTFS export (listed as the producer URL on Niagara Open Data and Mobility Database).
const SOURCES = ['http://68.71.24.110/gtfs/GTFSExport.zip', 'http://whereis.yourbus.com/gtfs/GTFSExport.zip'];

// ---------- read the zip ----------
async function readSource(arg) {
  if (arg && !/^https?:/.test(arg)) return fs.readFileSync(arg);
  const urls = arg ? [arg] : SOURCES;
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      console.warn(`${url}: HTTP ${res.status}`);
    } catch (e) {
      console.warn(`${url}: ${e.message}`);
    }
  }
  throw new Error('Could not download the timetable.');
}

function unzip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not a zip file.');
  const count = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const files = {};
  for (let n = 0; n < count; n++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    files[path.basename(name)] = method === 0 ? data : zlib.inflateRawSync(data);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

// ---------- CSV ----------
function splitLine(line) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

// Calls fn(row) for each line, where row(name) returns that column's value.
function eachRow(files, name, fn) {
  const buf = files[name];
  if (!buf) return;
  const lines = buf.toString('utf8').replace(/^﻿/, '').split(/\r?\n/);
  const head = splitLine(lines[0]).map((h) => h.trim());
  const col = Object.fromEntries(head.map((h, i) => [h, i]));
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const cells = splitLine(lines[i]);
    fn((k) => (col[k] === undefined ? '' : (cells[col[k]] || '').trim()));
  }
}

// ---------- text ----------
const KEEP_UPPER = new Set(['GO', 'NC', 'NOTL', 'QEW', 'YMCA', 'LCBO', 'II', 'III', 'IV', 'NE', 'NW', 'SE', 'SW', 'DJP', 'RR', 'CNE', 'FE', 'PC', 'NF', 'ST.C']);
// Stop names and destinations come in capitals ("CHURCH ST + LYMAN ST"); make them easier to read.
function nice(s) {
  if (!s || s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/[a-z0-9.']+/g, (w) => {
    const up = w.toUpperCase();
    if (KEEP_UPPER.has(up) || KEEP_UPPER.has(up.replace(/\.$/, '')) || /^([a-z]\.){2,}$/.test(w)) return up;
    if (/^mc[a-z]/.test(w)) return 'Mc' + w[2].toUpperCase() + w.slice(3);
    if (/^o'[a-z]/.test(w)) return "O'" + w[2].toUpperCase() + w.slice(3);
    if (/^\d+(st|nd|rd|th)$/.test(w)) return w;
    return w[0].toUpperCase() + w.slice(1);
  });
}

function secs(hms) {
  const [h, m, s] = hms.split(':').map(Number);
  return h * 3600 + m * 60 + (s || 0);
}

// ---------- map lines ----------
function simplify(pts, eps) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      let t = len ? ((px - ax) * dx + (py - ay) * dy) / len : 0;
      t = Math.max(0, Math.min(1, t));
      const ex = ax + t * dx - px, ey = ay + t * dy - py, d = ex * ex + ey * ey;
      if (d > max) { max = d; idx = i; }
    }
    if (max > eps * eps && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Google's encoded polyline format (precision 5), decoded in js/transit.js.
function encode(pts) {
  let out = '', plat = 0, plon = 0;
  const enc = (v) => {
    v = v < 0 ? ~(v << 1) : v << 1;
    let s = '';
    while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; }
    return s + String.fromCharCode(v + 63);
  };
  for (const [lat, lon] of pts) {
    const a = Math.round(lat * 1e5), b = Math.round(lon * 1e5);
    out += enc(a - plat) + enc(b - plon);
    plat = a; plon = b;
  }
  return out;
}

// ---------- build ----------
// One timetable: writes its route files to data/transit/<version>/ and returns what index.json needs.
function build(files) {
  let version = '', feedStart = '', feedEnd = '';
  eachRow(files, 'feed_info.txt', (r) => { version = r('feed_version'); feedStart = r('feed_start_date'); feedEnd = r('feed_end_date'); });

  const routes = new Map();
  eachRow(files, 'routes.txt', (r) => {
    routes.set(r('route_id'), {
      id: r('route_id'),
      short: r('route_short_name') || r('route_id'),
      long: nice(r('route_long_name')).replace(/\s+/g, ' ').trim(),
      color: (r('route_color') || '').toLowerCase(),
    });
  });

  const stops = new Map();
  eachRow(files, 'stops.txt', (r) => {
    if (r('location_type') && r('location_type') !== '0') return;
    stops.set(r('stop_id'), { id: r('stop_id'), code: r('stop_code'), name: nice(r('stop_name')), lat: +r('stop_lat'), lon: +r('stop_lon'), routes: new Set() });
  });

  // Destinations can start with a variant letter ("X-Welland"); riders only need "Welland".
  const trips = new Map();
  eachRow(files, 'trips.txt', (r) => {
    if (!routes.has(r('route_id'))) return;
    trips.set(r('trip_id'), { id: r('trip_id'), route: r('route_id'), service: r('service_id'), head: nice(r('trip_headsign')).replace(/^[A-Z]-\s*/, ''), dir: r('direction_id') || '0', shape: r('shape_id'), times: [] });
  });

  eachRow(files, 'stop_times.txt', (r) => {
    const trip = trips.get(r('trip_id'));
    if (!trip || !stops.has(r('stop_id'))) return;
    trip.times.push([+r('stop_sequence'), r('stop_id'), secs(r('departure_time') || r('arrival_time'))]);
  });

  const services = {};
  eachRow(files, 'calendar.txt', (r) => {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => r(d) === '1' ? '1' : '0').join('');
    services[r('service_id')] = { days, from: r('start_date'), to: r('end_date'), add: [], remove: [] };
  });
  eachRow(files, 'calendar_dates.txt', (r) => {
    const s = services[r('service_id')] || (services[r('service_id')] = { days: '0000000', from: '', to: '', add: [], remove: [] });
    (r('exception_type') === '1' ? s.add : s.remove).push(r('date'));
  });

  const shapes = new Map();
  eachRow(files, 'shapes.txt', (r) => {
    const id = r('shape_id');
    if (!shapes.has(id)) shapes.set(id, []);
    shapes.get(id).push([+r('shape_pt_sequence'), +r('shape_pt_lat'), +r('shape_pt_lon')]);
  });

  // Group each route's trips into patterns: same direction, destination and list of stops.
  const byRoute = new Map();
  for (const trip of trips.values()) {
    if (trip.times.length < 2) continue;
    trip.times.sort((a, b) => a[0] - b[0]);
    const stopIds = trip.times.map((x) => x[1]);
    const key = trip.dir + '|' + trip.head + '|' + stopIds.join(',');
    if (!byRoute.has(trip.route)) byRoute.set(trip.route, new Map());
    const patterns = byRoute.get(trip.route);
    if (!patterns.has(key)) patterns.set(key, { dir: trip.dir, head: trip.head, stops: stopIds, shapes: {}, trips: [] });
    const pat = patterns.get(key);
    pat.shapes[trip.shape] = (pat.shapes[trip.shape] || 0) + 1;
    // [trip id, service id, first departure (seconds after the start of the service day), then the gap to each next stop]
    const t = trip.times.map((x) => x[2]);
    pat.trips.push([trip.id, trip.service, t[0], ...t.slice(1).map((v, i) => v - t[i])]);
    for (const s of stopIds) stops.get(s).routes.add(trip.route);
  }

  const dir = path.join(OUT, version);
  fs.mkdirSync(dir, { recursive: true });

  let routeFiles = 0;
  for (const [routeId, patterns] of byRoute) {
    const shapeIds = [];
    const pats = [...patterns.values()]
      .sort((a, b) => a.dir.localeCompare(b.dir) || b.trips.length - a.trips.length)
      .map((p) => {
        p.trips.sort((a, b) => a[2] - b[2]);
        const shape = Object.entries(p.shapes).sort((a, b) => b[1] - a[1])[0][0];
        let s = shapeIds.indexOf(shape);
        if (s === -1 && shapes.has(shape)) { shapeIds.push(shape); s = shapeIds.length - 1; }
        return { dir: +p.dir, head: p.head, line: s, stops: p.stops, trips: p.trips };
      });
    const lines = shapeIds.map((id) => encode(simplify(shapes.get(id).sort((a, b) => a[0] - b[0]).map((x) => [x[1], x[2]]), 0.00004)));
    fs.writeFileSync(path.join(dir, `r-${routeId}.json`), JSON.stringify({ id: routeId, lines, patterns: pats }));
    routeFiles++;
  }

  return { version, from: feedStart, to: feedEnd, services, routes, stops, byRoute, trips: trips.size, routeFiles, dir };
}

fs.rmSync(OUT, { recursive: true, force: true });
const feeds = [];
for (const src of process.argv.length > 2 ? process.argv.slice(2) : [undefined]) feeds.push(build(unzip(await readSource(src))));
feeds.sort((a, b) => a.from.localeCompare(b.from));

// Routes and stops from every timetable: the newest name wins, and a stop lists every route that serves it.
const routes = new Map(), stops = new Map();
for (const f of feeds) {
  for (const r of f.routes.values()) if (f.byRoute.has(r.id)) routes.set(r.id, r);
  for (const s of f.stops.values()) {
    if (!s.routes.size) continue;
    const old = stops.get(s.id);
    stops.set(s.id, old ? { ...s, routes: new Set([...old.routes, ...s.routes]) } : s);
  }
}
const routeList = [...routes.values()]
  .sort((a, b) => (parseInt(a.short, 10) || 9999) - (parseInt(b.short, 10) || 9999) || a.short.localeCompare(b.short))
  .map((r) => [r.id, r.short, r.long, r.color]);
const stopList = [...stops.values()].map((s) => [s.id, s.code, s.name, +s.lat.toFixed(5), +s.lon.toFixed(5), [...s.routes]]);

const first = feeds[0];
const index = {
  // version, from, to and services repeat the first timetable for copies of js/transit.js from before "feeds".
  version: first.version,
  from: first.from,
  to: first.to,
  source: 'Niagara Region Transit GTFS (nrtransit.ca)',
  services: first.services,
  feeds: feeds.map((f) => ({ version: f.version, from: f.from, to: f.to, services: f.services })),
  routes: routeList,
  stops: stopList,
};
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));

const kb = (f) => Math.round(fs.statSync(f).size / 1024);
for (const f of feeds) {
  const total = fs.readdirSync(f.dir).reduce((n, x) => n + fs.statSync(path.join(f.dir, x)).size, 0);
  console.log(`Timetable ${f.version} (${f.from}–${f.to}): ${f.byRoute.size} routes, ${f.trips} trips, ${f.routeFiles} route files (${Math.round(total / 1024)} KB).`);
}
console.log(`Wrote data/transit/index.json (${kb(path.join(OUT, 'index.json'))} KB): ${routeList.length} routes, ${stopList.length} stops.`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date()).replace(/-/g, '');
if (today < first.from) console.warn(`Warning: no timetable covers today (${today}); the first starts ${first.from}. Pass the timetable running now as well.`);
