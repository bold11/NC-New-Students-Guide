/* The checklist. Each step's FACTS live here. Its WORDS live in lang/<code>.js under steps.<id>.
   Fields:
   - id:          short unique name (used in the web address, e.g. #/step/get-sin)
   - phase:       before | week1 | month1 | ongoing
   - label:       all | domestic | international  (who the step is for)
   - icon:        icon name from js/icons.js
   - links:       official link ids from data/links.js. Use { id, for: 'domestic' | 'international' }
                  when a link is only for one group.
   - rulesChange: true if the rules change often; the step shows a "check the official page" warning
   - lastChecked: date the official pages were checked (defaults to FS.config.contentReviewed)
   - places:      map pins to show (types from FS.placeTypes, data in data/map-places.js)
   - map:         optional Google Maps search near the student's campus
   - go:          optional page inside this site (e.g. '#/jobs')
   - facts:       true if lang has a short "at a glance" summary (steps.<id>.facts)
   - notes:       extra personal notes: 'under18' (age) or 'country' (home country)
   To add a step: add it here in the right place, then add its words to lang/en.js. */
window.FS = window.FS || {};

FS.phases = ['before', 'week1', 'month1', 'ongoing'];

FS.steps = [
  /* ---------- Before you start ---------- */
  { id: 'confirm-offer', phase: 'before', label: 'all', icon: 'fileCheck',
    links: [{ id: 'ncRegistrationGuide', for: 'domestic' }, { id: 'ncIntlTuition', for: 'international' }] },
  { id: 'setup-mync', phase: 'before', label: 'all', icon: 'mail', links: ['ncRegistrationGuide'] },
  { id: 'choose-timetable', phase: 'before', label: 'all', icon: 'calendar',
    links: ['ncRegistrationGuide', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'student-id', phase: 'before', label: 'all', icon: 'camera', links: ['ncRegistrationGuide', 'ncOrientation'] },
  { id: 'apply-osap', phase: 'before', label: 'domestic', icon: 'wallet', links: ['ncOsapGuide', 'osap'] },
  { id: 'arrival-documents', phase: 'before', label: 'international', icon: 'file', rulesChange: true,
    links: ['irccPrepareArrival', 'ncIntlDiscoveryPass'] },
  { id: 'find-housing', phase: 'before', label: 'all', icon: 'home',
    links: ['ncResidence', { id: 'ncIntlHousing', for: 'international' }, 'standardLease', 'ltb'] },
  { id: 'plan-arrival', phase: 'before', label: 'international', icon: 'plane', links: ['ncIntlAfterArrive'] },

  /* ---------- First week ---------- */
  { id: 'check-study-permit', phase: 'week1', label: 'international', icon: 'shield', rulesChange: true,
    links: ['irccWorkOffCampus', 'irccPrepareArrival'] },
  { id: 'get-sin', phase: 'week1', label: 'all', icon: 'idCard', rulesChange: true, places: ['serviceCanada'],
    links: ['sin', 'ncRegistrationGuide'] },
  { id: 'open-bank', phase: 'week1', label: 'all', icon: 'landmark', places: ['bank'], notes: ['under18'],
    links: ['fcacBankAccount', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'phone-plan', phase: 'week1', label: 'all', icon: 'smartphone', notes: ['under18'],
    links: ['crtcWirelessCode', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'upass', phase: 'week1', label: 'all', icon: 'bus', go: '#/around', links: ['nrtNcStudents', 'transitApp', 'ncsacTransit'] },
  { id: 'orientation', phase: 'week1', label: 'all', icon: 'users',
    links: ['ncOrientation', 'ncGetStarted', { id: 'ncIntlDiscoveryPass', for: 'international' }] },
  { id: 'campus-places', phase: 'week1', label: 'all', icon: 'map', links: ['ncMaps', 'ncCampusSafety'] },
  { id: 'health-insurance-intl', phase: 'week1', label: 'international', icon: 'heartPulse',
    links: ['ncHealthPlans', 'ncIntlInsurance'] },
  { id: 'health-domestic', phase: 'week1', label: 'domestic', icon: 'stethoscope', places: ['serviceOntario'],
    links: ['ncHealthPlans', 'ohip'] },

  /* ---------- First month ---------- */
  { id: 'work-rules', phase: 'month1', label: 'international', icon: 'clock', rulesChange: true, facts: true,
    links: ['irccWorkOffCampus', 'irccWorkOnCampus', 'ncIntlAdvising'] },
  { id: 'resume', phase: 'month1', label: 'all', icon: 'fileUser', links: ['ncCareerServices', 'ncMyCareer'] },
  { id: 'find-job', phase: 'month1', label: 'all', icon: 'briefcase', go: '#/jobs', links: ['ncMyCareer'] },
  { id: 'groceries-budget', phase: 'month1', label: 'all', icon: 'cart', go: '#/around', places: ['grocery'],
    links: ['fcacBudgetPlanner', 'fcacBudget', 'on211'] },
  { id: 'get-help', phase: 'month1', label: 'all', icon: 'lifeBuoy', go: '#/help', places: ['clinic', 'pharmacy'],
    links: ['ncHwas', 'health811', 'good2talk', { id: 'ncIntlMentalHealth', for: 'international' }] },
  { id: 'scholarships', phase: 'month1', label: 'all', icon: 'award', links: ['ncScholarships'] },
  { id: 'winter', phase: 'month1', label: 'international', icon: 'snowflake', map: 'thrift store', links: ['weather'] },

  /* ---------- Ongoing ---------- */
  { id: 'file-taxes', phase: 'ongoing', label: 'all', icon: 'receipt',
    links: ['craStudents', { id: 'craNewcomers', for: 'international' }] },
  { id: 'keep-status', phase: 'ongoing', label: 'international', icon: 'rotate', rulesChange: true,
    links: ['irccExtendPermit', 'ncIntlAdvising'] },
  { id: 'plan-pgwp', phase: 'ongoing', label: 'international', icon: 'graduationCap', rulesChange: true,
    links: ['irccPgwp', 'ncIntlAdvising'] },
  { id: 'osap-renew', phase: 'ongoing', label: 'domestic', icon: 'wallet', links: ['osap', 'ncOsapGuide'] },
  { id: 'driving', phase: 'ongoing', label: 'all', icon: 'car', rulesChange: true, places: ['serviceOntario'], notes: ['country'],
    links: ['licenceExchange'] },
];
