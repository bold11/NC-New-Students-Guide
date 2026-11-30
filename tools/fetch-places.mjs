// Builds data/map-places.js: places shown on the maps.
//   node tools/fetch-places.mjs
// - Offices (Service Canada, ServiceOntario): addresses are typed in below from the
//   OFFICIAL pages (checked 2026-11-30); only their map position is looked up.
// - Campuses and home cities: positions looked up from their addresses.
// - Banks, groceries, pharmacies, clinics, bus stops: OpenStreetMap, near each campus.
// Data © OpenStreetMap contributors, available under the Open Database License (ODbL).
// Re-run every term to refresh. Uses the public Nominatim and Overpass services politely
// (one request at a time, with a pause). It sends only addresses and map areas, never personal data.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { root } from './load.mjs';

// --keep-places: when the Overpass servers are busy, reuse the banks/groceries/pharmacies/clinics
// already in data/map-places.js (offices, campuses and street names are still refreshed).
const KEEP = process.argv.includes('--keep-places');
function previousPlaces() {
  const file = path.join(root, 'data', 'map-places.js');
  if (!existsSync(file)) return null;
  const ctx = vm.createContext({}); ctx.window = ctx;
  vm.runInContext(readFileSync(file, 'utf8'), ctx);
  return ctx.FS && ctx.FS.mapData ? ctx.FS.mapData : null;
}

const UA = 'FirstStepsNiagara/1.0 (student-made guide; data refresh tool)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);

/* ---------- Official offices (verified by hand) ---------- */
const OFFICES = [
  { type: 'serviceCanada', name: 'Welland Service Canada Centre', address: '800 Niagara St (Seaway Mall), Welland, ON L3C 5Z4', city: 'Welland', url: 'https://offices.service.canada.ca/en/Office/3565', geocode: '800 Niagara Street, Welland, Ontario' },
  { type: 'serviceCanada', name: 'St. Catharines Service Canada Centre', address: '395 Ontario St, Units E & F (Henley Square Plaza), St. Catharines, ON', city: 'St. Catharines', url: 'https://offices.service.canada.ca/en/Office/3573', geocode: '395 Ontario Street, St. Catharines, Ontario' },
  { type: 'serviceCanada', name: 'Niagara Falls Service Canada Centre', address: '6080 McLeod Rd, Niagara Falls, ON L2G 7T4', city: 'Niagara Falls', url: 'https://offices.service.canada.ca/en/Office/3566', geocode: '6080 McLeod Road, Niagara Falls, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario Welland', address: '800 Niagara St (in Staples), Welland, ON', city: 'Welland', url: 'https://www.ontario.ca/locations/serviceontario/niagara-and-woodlawn-welland', geocode: '800 Niagara Street, Welland, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario Niagara-on-the-Lake', address: '1501 Niagara Stone Rd (Village Green Plaza), Niagara-on-the-Lake, ON', city: 'Niagara-on-the-Lake', url: 'https://www.ontario.ca/locations/serviceontario/niagara-stone-and-four-mile-creek-niagara-on-the-lake', geocode: '1501 Niagara Stone Road, Virgil, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario St. Catharines (Scott & Vine)', address: '350 Scott St, Unit 110 (Scott Vine Plaza), St. Catharines, ON', city: 'St. Catharines', url: 'https://www.ontario.ca/locations/serviceontario/scott-and-vine-st-catharines', geocode: '350 Scott Street, St. Catharines, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario St. Catharines (St. Paul & Carlisle)', address: '301 St. Paul St, Main Floor, St. Catharines, ON', city: 'St. Catharines', url: 'https://www.ontario.ca/locations/serviceontario/st-paul-and-carlisle-st-catharines', geocode: '301 St. Paul Street, St. Catharines, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario Niagara Falls', address: '6788 Thorold Stone Rd, Unit 4 (Thoroldstone Plaza), Niagara Falls, ON', city: 'Niagara Falls', url: 'https://www.ontario.ca/locations/serviceontario/thorold-stone-and-confederation-niagara-falls', geocode: '6788 Thorold Stone Road, Niagara Falls, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario Fonthill', address: '2575 Highway 20, Unit 2, Fonthill, ON', city: 'Pelham', url: 'https://www.ontario.ca/locations/serviceontario/highway-20-and-cataract-fonthill', geocode: '2575 Highway 20, Fonthill, Ontario' },
  { type: 'serviceOntario', name: 'ServiceOntario Port Colborne', address: '216 King St, Port Colborne, ON', city: 'Port Colborne', url: 'https://www.ontario.ca/locations/serviceontario/king-and-clarence-port-colborne', geocode: '216 King Street, Port Colborne, Ontario' },
];

const CAMPUSES = {
  welland: { geocode: '100 Niagara College Boulevard, Welland, Ontario', radius: 4000 },
  notl: { geocode: '135 Taylor Road, Niagara-on-the-Lake, Ontario', radius: 5000 },
};

// "Where do you live?" choices (city centres, for distances and the bus suggestion).
const HOME_CITIES = [
  ['welland', 'Welland'], ['notl', 'Niagara-on-the-Lake'], ['stc', 'St. Catharines'], ['nf', 'Niagara Falls'],
  ['thorold', 'Thorold'], ['pelham', 'Pelham'], ['pc', 'Port Colborne'], ['fe', 'Fort Erie'], ['lincoln', 'Lincoln'], ['grimsby', 'Grimsby'],
];

/* ---------- Helpers ---------- */
async function geocode(q) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ca&q=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
  await sleep(1200); // Nominatim policy: max 1 request per second
  const j = await r.json();
  if (!j.length) throw new Error('Not found: ' + q);
  return { lat: +(+j[0].lat).toFixed(5), lon: +(+j[0].lon).toFixed(5) };
}

const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
async function overpass(q) {
  for (let i = 0; i < 9; i++) {
    const ep = OVERPASS[i % OVERPASS.length];
    try {
      const r = await fetch(ep, { method: 'POST', headers: { 'user-agent': UA, 'content-type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) });
      if (r.ok) return (await r.json()).elements;
      console.log(`  ${ep} answered ${r.status}, retrying…`);
    } catch (e) { console.log(`  ${ep} ${e.message}, retrying…`); }
    await sleep(4000);
  }
  throw new Error('Overpass is busy. Try again later.');
}

// For places with no address in OpenStreetMap: look up the street they're on (no house number,
// so we never show a number that might belong to the building next door).
async function streetOf(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lon}`;
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
    await sleep(1200);
    const a = (await r.json()).address || {};
    const city = a.city || a.town || a.village || a.hamlet || '';
    return [a.road, city].filter(Boolean).join(', ');
  } catch { return ''; }
}

function km(a, b) {
  const R = 6371, d = (x) => (x * Math.PI) / 180;
  const h = Math.sin(d(b.lat - a.lat) / 2) ** 2 + Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(d(b.lon - a.lon) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function typeOf(tags) {
  if (tags.highway === 'bus_stop' || tags.public_transport === 'platform') return 'busStop';
  if (tags.amenity === 'bank') return 'bank';
  if (tags.amenity === 'pharmacy' || tags.healthcare === 'pharmacy') return 'pharmacy';
  if (/^(clinic|doctors)$/.test(tags.amenity || '') || /^(clinic|doctor)$/.test(tags.healthcare || '')) return 'clinic';
  if (/^(supermarket|grocery|greengrocer)$/.test(tags.shop || '')) return 'grocery';
  return null;
}

function addressOf(tags) {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  return [street, tags['addr:city']].filter(Boolean).join(', ');
}

/* ---------- Build ---------- */
const out = { generated: today, campuses: {}, homeCities: [], offices: [], places: {} };

console.log('Campuses…');
for (const [id, c] of Object.entries(CAMPUSES)) out.campuses[id] = await geocode(c.geocode);

console.log('Home cities…');
for (const [id, name] of HOME_CITIES) out.homeCities.push({ id, name, ...(await geocode(name + ', Ontario')) });

console.log('Offices…');
for (const o of OFFICES) {
  const pos = await geocode(o.geocode);
  const { geocode: _, ...rest } = o;
  out.offices.push({ ...rest, ...pos });
}

const CAP = { bank: 12, grocery: 12, pharmacy: 10, clinic: 10, busStop: 8 };
const prev = KEEP ? previousPlaces() : null;
if (KEEP && !prev) throw new Error('--keep-places needs an existing data/map-places.js');
if (prev) out.placesFrom = prev.placesFrom || prev.generated;
for (const [id, c] of Object.entries(CAMPUSES)) {
  const center = out.campuses[id];
  if (prev) {
    console.log(`Reusing places near ${id} from ${out.placesFrom}…`);
    out.places[id] = prev.places[id] || [];
    for (const p of out.places[id]) if (!p.address) p.address = await streetOf(p.lat, p.lon);
    continue;
  }
  console.log(`Places near ${id}…`);
  const els = await overpass(`[out:json][timeout:120];(
    nwr["amenity"="bank"]["name"](around:${c.radius},${center.lat},${center.lon});
    nwr["shop"~"^(supermarket|grocery|greengrocer)$"]["name"](around:${c.radius},${center.lat},${center.lon});
    nwr["amenity"="pharmacy"]["name"](around:${c.radius},${center.lat},${center.lon});
    nwr["amenity"~"^(clinic|doctors)$"]["name"](around:${c.radius},${center.lat},${center.lon});
    node["highway"="bus_stop"](around:450,${center.lat},${center.lon});
  );out center tags;`);
  const seen = new Set();
  const list = [];
  for (const e of els) {
    const tags = e.tags || {};
    const type = typeOf(tags);
    const pos = e.center || { lat: e.lat, lon: e.lon };
    if (!type || pos.lat == null) continue;
    const name = tags.name || (type === 'busStop' ? 'Bus stop' : null);
    if (!name) continue;
    const key = type + '|' + name.toLowerCase() + '|' + pos.lat.toFixed(3) + pos.lon.toFixed(3);
    if (seen.has(key)) continue;
    seen.add(key);
    const p = { type, name, address: addressOf(tags), lat: +pos.lat.toFixed(5), lon: +pos.lon.toFixed(5) };
    if (type === 'busStop' && tags.route_ref) p.routes = tags.route_ref;
    p._d = km(center, p);
    list.push(p);
  }
  out.places[id] = Object.keys(CAP).flatMap((t) => list.filter((p) => p.type === t).sort((a, b) => a._d - b._d).slice(0, CAP[t]))
    .map(({ _d, ...p }) => p);
  for (const p of out.places[id]) if (!p.address) p.address = await streetOf(p.lat, p.lon);
  const counts = Object.keys(CAP).map((t) => `${t} ${out.places[id].filter((p) => p.type === t).length}`).join(', ');
  console.log('  ', counts);
  await sleep(3000);
}

const file = `/* Places for the maps. GENERATED by tools/fetch-places.mjs on ${today}. Don't edit by hand: fix
   tools/fetch-places.mjs (offices) or OpenStreetMap itself (other places), then run the tool again.
   Contains data from OpenStreetMap, © OpenStreetMap contributors, available under the Open Database
   License (ODbL): https://www.openstreetmap.org/copyright
   Office addresses are from the official Service Canada and ServiceOntario pages. */
window.FS = window.FS || {};
FS.mapData = ${JSON.stringify(out, null, 1)};
`;
writeFileSync(path.join(root, 'data', 'map-places.js'), file);
console.log('Wrote data/map-places.js');
