/* The checklist. Each step's FACTS live here. Its WORDS live in lang/<code>.js under steps.<id>.
   Fields:
   - id:          short unique name (used in the web address, e.g. #/step/get-sin)
   - phase:       before | week1 | month1 | ongoing
   - label:       all | domestic | international  (who the step is for)
   - links:       official link ids from data/links.js. Use { id, for: 'domestic' | 'international' }
                  when a link is only for one group.
   - rulesChange: true if the rules change often; the step shows a "check the official page" warning
   - lastChecked: date the official pages were checked (defaults to FS.config.contentReviewed)
   - map:         optional Google Maps search near the student's campus
   - go:          optional page inside this site (e.g. '#/jobs')
   - facts:       true if lang has a short "at a glance" summary (steps.<id>.facts)
   To add a step: add it here in the right place, then add its words to lang/en.js. */
window.FS = window.FS || {};

FS.phases = ['before', 'week1', 'month1', 'ongoing'];

FS.steps = [
  /* ---------- Before you start ---------- */
  { id: 'confirm-offer', phase: 'before', label: 'all',
    links: [{ id: 'ncRegistrationGuide', for: 'domestic' }, { id: 'ncIntlTuition', for: 'international' }] },
  { id: 'setup-mync', phase: 'before', label: 'all', links: ['ncRegistrationGuide'] },
  { id: 'choose-timetable', phase: 'before', label: 'all',
    links: ['ncRegistrationGuide', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'student-id', phase: 'before', label: 'all', links: ['ncRegistrationGuide', 'ncOrientation'] },
  { id: 'apply-osap', phase: 'before', label: 'domestic', links: ['ncOsapGuide', 'osap'] },
  { id: 'arrival-documents', phase: 'before', label: 'international', rulesChange: true,
    links: ['irccPrepareArrival', 'ncIntlDiscoveryPass'] },
  { id: 'find-housing', phase: 'before', label: 'all',
    links: ['ncResidence', { id: 'ncIntlHousing', for: 'international' }, 'standardLease', 'ltb'] },
  { id: 'plan-arrival', phase: 'before', label: 'international', links: ['ncIntlAfterArrive'] },

  /* ---------- First week ---------- */
  { id: 'check-study-permit', phase: 'week1', label: 'international', rulesChange: true,
    links: ['irccWorkOffCampus', 'irccPrepareArrival'] },
  { id: 'get-sin', phase: 'week1', label: 'all', rulesChange: true, map: 'Service Canada office',
    links: ['sin', 'ncRegistrationGuide'] },
  { id: 'open-bank', phase: 'week1', label: 'all', map: 'bank',
    links: ['fcacBankAccount', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'phone-plan', phase: 'week1', label: 'all', links: ['crtcWirelessCode', { id: 'ncIntlAfterArrive', for: 'international' }] },
  { id: 'upass', phase: 'week1', label: 'all', go: '#/around', links: ['nrtNcStudents', 'transitApp', 'ncsacTransit'] },
  { id: 'orientation', phase: 'week1', label: 'all',
    links: ['ncOrientation', 'ncGetStarted', { id: 'ncIntlDiscoveryPass', for: 'international' }] },
  { id: 'campus-places', phase: 'week1', label: 'all', links: ['ncMaps', 'ncCampusSafety'] },
  { id: 'health-insurance-intl', phase: 'week1', label: 'international',
    links: ['ncHealthPlans', 'ncIntlInsurance'] },
  { id: 'health-domestic', phase: 'week1', label: 'domestic', links: ['ncHealthPlans', 'ohip'] },

  /* ---------- First month ---------- */
  { id: 'work-rules', phase: 'month1', label: 'international', rulesChange: true, facts: true,
    links: ['irccWorkOffCampus', 'irccWorkOnCampus', 'ncIntlAdvising'] },
  { id: 'resume', phase: 'month1', label: 'all', links: ['ncCareerServices', 'ncMyCareer'] },
  { id: 'find-job', phase: 'month1', label: 'all', go: '#/jobs', links: ['ncMyCareer'] },
  { id: 'groceries-budget', phase: 'month1', label: 'all', go: '#/around', map: 'grocery store',
    links: ['fcacBudgetPlanner', 'fcacBudget', 'on211'] },
  { id: 'get-help', phase: 'month1', label: 'all', go: '#/help',
    links: ['ncHwas', 'health811', 'good2talk', { id: 'ncIntlMentalHealth', for: 'international' }] },
  { id: 'scholarships', phase: 'month1', label: 'all', links: ['ncScholarships'] },
  { id: 'winter', phase: 'month1', label: 'international', map: 'thrift store', links: ['weather'] },

  /* ---------- Ongoing ---------- */
  { id: 'file-taxes', phase: 'ongoing', label: 'all',
    links: ['craStudents', { id: 'craNewcomers', for: 'international' }] },
  { id: 'keep-status', phase: 'ongoing', label: 'international', rulesChange: true,
    links: ['irccExtendPermit', 'ncIntlAdvising'] },
  { id: 'plan-pgwp', phase: 'ongoing', label: 'international', rulesChange: true,
    links: ['irccPgwp', 'ncIntlAdvising'] },
  { id: 'osap-renew', phase: 'ongoing', label: 'domestic', links: ['osap', 'ncOsapGuide'] },
  { id: 'driving', phase: 'ongoing', label: 'all', rulesChange: true, links: ['licenceExchange'] },
];
