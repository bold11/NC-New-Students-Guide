/* Campuses, bus routes, job-search cities and "near your campus" map searches.
   Place names are proper nouns, so they are not translated. */
window.FS = window.FS || {};

FS.campuses = {
  welland: {
    address: '100 Niagara College Blvd, Welland, ON L3C 7L3',
    jobCity: 'welland',
    // Niagara Transit routes that stop at this campus (checked 2026-11-30 on nrtransit.ca).
    routes: [
      { number: '60 / 65', from: 'Niagara Falls', to: 'Welland' },
      { number: '70 / 75', from: 'St. Catharines', to: 'Welland' },
      { number: '34', from: 'Welland Campus', to: 'Niagara-on-the-Lake Campus', seasonal: true },
    ],
  },
  notl: {
    address: '135 Taylor Rd, Niagara-on-the-Lake, ON L0S 1J0',
    jobCity: 'notl',
    routes: [
      { number: '40 / 45', from: 'Niagara Falls', to: 'St. Catharines' },
      { number: '34', from: 'Niagara-on-the-Lake Campus', to: 'Welland Campus', seasonal: true },
    ],
  },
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

// One-tap Google Maps searches near the student's campus.
// "query" stays in English because the map search is in English.
FS.mapSearches = [
  { id: 'grocery', icon: 'cart', tile: 'green', query: 'grocery store' },
  { id: 'intlGrocery', icon: 'store', tile: 'orange', query: 'international grocery store' },
  { id: 'halal', icon: 'store', tile: 'teal', query: 'halal grocery' },
  { id: 'pharmacy', icon: 'pill', tile: 'indigo', query: 'pharmacy' },
  { id: 'clinic', icon: 'heartPulse', tile: 'blue', query: 'walk-in clinic' },
  { id: 'bank', icon: 'landmark', tile: 'navy', query: 'bank' },
  { id: 'serviceCanada', icon: 'idCard', tile: 'indigo', query: 'Service Canada office' },
  { id: 'thrift', icon: 'shirt', tile: 'orange', query: 'thrift store' },
];

// Builds a Google Maps search link. No API key is needed for this link format.
FS.mapsUrl = function (query) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
};
