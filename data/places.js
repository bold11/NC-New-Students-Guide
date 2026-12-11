/* Campuses, bus routes, job-search cities, map place types and "near your campus" searches.
   Place names are proper nouns, so they are not translated. */
window.FS = window.FS || {};

/* Bus routes: copied word for word from Niagara Transit's "Niagara College Routes and Schedules"
   (nrtransit.ca/rider-information/niagara-college-students/) and NC's Parking and Transit page,
   checked 2026-11-30. "⬌" separates the places a route connects. kind: local | regional | link */
FS.campuses = {
  welland: {
    address: '100 Niagara College Blvd, Welland, ON L3C 7L3',
    jobCity: 'welland',
    // Niagara Transit stop codes at the college (shown as "Stop WLC" etc.): the loading zone
    // outside the front door, and the Rice Rd (502) stop at Chippawayan Tr. Used for "Next buses".
    busStops: ['WLC', '4070'],
    routes: [
      { number: '502', name: 'Rice Rd', kind: 'local' },
      { number: '503', name: 'First Ave', kind: 'local' },
      { number: '509', name: 'Niagara St', kind: 'local' },
      { number: '60 / 65', name: 'Niagara Falls ⬌ Niagara College ⬌ Welland', kind: 'regional' },
      { number: '70 / 75', name: 'St. Catharines ⬌ Welland', kind: 'regional' },
      { number: '34', name: 'Niagara College Campus Link', kind: 'link', seasonal: true },
    ],
  },
  notl: {
    address: '135 Taylor Rd, Niagara-on-the-Lake, ON L0S 1J0',
    jobCity: 'notl',
    busStops: ['GDC'], // the loading zone outside the front doors
    routes: [
      { number: '40 / 45', name: 'Niagara Falls ⬌ Niagara College (NOTL) ⬌ St. Catharines', kind: 'regional' },
      { number: '34', name: 'Niagara College Campus Link', kind: 'link', seasonal: true },
    ],
  },
};

// Niagara Transit customer service (nrtransit.ca, checked 2026-11-30).
FS.transitPhone = { display: '1-833-678-5463', tel: '+18336785463' };

// "Your bus": only routes whose OFFICIAL name connects the student's city and campus.
// Anything else → "use the Transit app trip planner". Keys are home-city ids (data/map-places.js).
FS.busFor = function (campus, home) {
  var table = {
    welland: { welland: ['502', '503', '509'], nf: ['60 / 65'], stc: ['70 / 75'], notl: ['34'] },
    notl: { nf: ['40 / 45'], stc: ['40 / 45'], welland: ['34'] },
  };
  return (table[campus] && table[campus][home]) || null;
};

// Cities for job search. Job Bank searches by postal code, so each city has one
// (the campus, or the city hall). Indeed searches by "City, ON".
FS.jobCities = [
  { id: 'welland', name: 'Welland', postal: 'L3C 7L3' },
  { id: 'notl', name: 'Niagara-on-the-Lake', postal: 'L0S 1J0' },
  { id: 'stc', name: 'St. Catharines', postal: 'L2R 7C2' },
  { id: 'nf', name: 'Niagara Falls', postal: 'L2E 6X5' },
  { id: 'thorold', name: 'Thorold', postal: 'L2V 4Y6' },
  { id: 'pc', name: 'Port Colborne', postal: 'L3K 3C8' },
];

// Map pins: one icon and colour per kind of place.
FS.placeTypes = {
  campus: { icon: 'graduationCap', color: 'navy' },
  serviceCanada: { icon: 'idCard', color: 'navy' },
  serviceOntario: { icon: 'building', color: 'indigo' },
  bank: { icon: 'landmark', color: 'blue' },
  grocery: { icon: 'cart', color: 'green' },
  pharmacy: { icon: 'pill', color: 'teal' },
  clinic: { icon: 'heartPulse', color: 'orange' },
  busStop: { icon: 'bus', color: 'gray' },
};

// One-tap Google Maps searches near the student's campus (for things the map doesn't list).
// "query" stays in English because the map search is in English.
FS.mapSearches = [
  { id: 'intlGrocery', icon: 'store', tile: 'orange', query: 'international grocery store' },
  { id: 'halal', icon: 'store', tile: 'teal', query: 'halal grocery' },
  { id: 'thrift', icon: 'shirt', tile: 'indigo', query: 'thrift store' },
  { id: 'clinic', icon: 'heartPulse', tile: 'blue', query: 'walk-in clinic' },
];

// Builds a Google Maps search link. No API key is needed for this link format.
FS.mapsUrl = function (query) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
};
FS.directionsUrl = function (lat, lon) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(lat + ',' + lon);
};
