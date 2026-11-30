/* Job sites for the "Jobs near campus" page.
   Each board builds a search link from what the student typed. No job data is stored or sent anywhere else.
   To add a board: copy one entry, give it a new id, and add its name/description in lang/<code>.js under jobs.boards. */
window.FS = window.FS || {};

FS.jobBoards = [
  {
    id: 'indeed',
    icon: 'briefcase',
    tile: 'blue',
    partTime: true, // part-time is added to the search words
    url: function (s) {
      var what = (s.what || '').trim();
      if (s.partTime) what = (what + ' part time').trim();
      return 'https://ca.indeed.com/jobs?q=' + encodeURIComponent(what) +
        '&l=' + encodeURIComponent(s.city.name + ', ON') +
        '&radius=' + encodeURIComponent(s.km);
    },
  },
  {
    id: 'jobbank',
    icon: 'landmark',
    tile: 'indigo',
    partTime: false, // Job Bank has no part-time filter in its link
    url: function (s) {
      // Job Bank finds places by postal code; d = distance in km.
      return 'https://www.jobbank.gc.ca/jobsearch/jobsearch?searchstring=' + encodeURIComponent((s.what || '').trim()) +
        '&locationstring=' + encodeURIComponent(s.city.postal) +
        '&d=' + encodeURIComponent(s.km);
    },
  },
  {
    id: 'mycareer',
    icon: 'graduationCap',
    tile: 'navy',
    partTime: false,
    url: function () {
      // NC MyCareer needs a Niagara College login, so it opens the portal home page.
      return 'https://mycareer.niagaracollege.ca/';
    },
  },
];

// Quick-pick job types. "term" stays in English because the job sites search in English.
FS.jobChips = [
  { id: 'cashier', term: 'cashier' },
  { id: 'cook', term: 'cook' },
  { id: 'server', term: 'server' },
  { id: 'warehouse', term: 'warehouse' },
  { id: 'cleaner', term: 'cleaner' },
  { id: 'retail', term: 'retail sales associate' },
  { id: 'hospitality', term: 'winery hospitality' },
  { id: 'customerService', term: 'customer service' },
];

FS.jobDistances = [5, 10, 25];
