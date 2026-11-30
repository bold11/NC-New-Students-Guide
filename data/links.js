/* Every official / outside link used on the site, in one place.
   - url:    the English page.
   - urlFr:  the French page (used when the site language is French), if one exists.
   - source: who runs the page. It is shown on the button so students know where they are going.
   - botBlocked: the site blocks automatic link checks (it still works in a normal browser).
   The words on each button live in lang/<code>.js under "links".
   Check every link with:  node tools/check-links.mjs */
window.FS = window.FS || {};

FS.links = {
  /* ---------- Niagara College ---------- */
  ncRegistrationGuide: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/mync/nc-registration-guide/' },
  ncGetStarted: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/advising/guide/get-started/' },
  ncOrientation: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/engagement/orientation/' },
  ncOsapGuide: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/enrolmentservices/financialaid/osap/guide/' },
  ncScholarships: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/enrolmentservices/financialaid/scholarships/' },
  ncHealthPlans: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/hwas/services/health/plans/' },
  ncHwas: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/hwas/' },
  ncCareerServices: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/careerservices/' },
  ncMyCareer: { source: 'Niagara College', url: 'https://mycareer.niagaracollege.ca/', botBlocked: true },
  ncResidence: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/studentlife/residence/' },
  ncMaps: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/maps/' },
  ncParkingTransit: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/studentlife/parking/' },
  ncCampusSafety: { source: 'Niagara College', url: 'https://www.niagaracollege.ca/campussafety/' },

  ncIntlAfterArrive: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/apply/after-applying/after-you-arrive' },
  ncIntlDiscoveryPass: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/apply/after-applying/nc-discovery-pass' },
  ncIntlTuition: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/fees-and-financial-aid/tuition-payment' },
  ncIntlHousing: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/student-services/housing' },
  ncIntlResources: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/student-services/resources' },
  ncIntlAdvising: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/student-services/resources/academic-immigration-advising' },
  ncIntlInsurance: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/student-services/resources/insurance' },
  ncIntlMentalHealth: { source: 'Niagara College International', url: 'https://international.niagaracollege.ca/student-services/resources/mental-health-supports' },

  ncsac: { source: 'NCSAC (student council)', url: 'https://www.yourncsac.ca/' },
  ncsacTransit: { source: 'NCSAC (student council)', url: 'https://www.yourncsac.ca/yourtransit' },

  /* ---------- Transit ---------- */
  nrtNcStudents: { source: 'Niagara Transit', url: 'https://nrtransit.ca/rider-information/niagara-college-students/' },
  nrtHome: { source: 'Niagara Transit', url: 'https://nrtransit.ca/' },
  transitApp: { source: 'Transit app', url: 'https://transitapp.com/' },

  /* ---------- Government of Canada ---------- */
  sin: {
    source: 'Service Canada',
    url: 'https://www.canada.ca/en/employment-social-development/services/sin.html',
    urlFr: 'https://www.canada.ca/fr/emploi-developpement-social/services/numero-assurance-sociale.html',
  },
  irccWorkOffCampus: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/work-off-campus.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/etudier-canada/travail/travailler-hors-campus.html',
  },
  irccWorkOnCampus: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/work-on-campus.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/etudier-canada/travail/travailler-sur-campus.html',
  },
  irccPrepareArrival: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare-arrival.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/etudier-canada/permis-etudes/preparer-arrivee.html',
  },
  irccExtendPermit: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/extend-study-permit.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/etudier-canada/prolongation-permis-etudes.html',
  },
  irccPgwp: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/etudier-canada/travail/apres-obtention-diplome.html',
  },
  irccRepresentative: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigration-citizenship-representative.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/representant-immigration-citoyennete.html',
  },
  irccFraud: {
    source: 'IRCC',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/protect-fraud.html',
    urlFr: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/services/proteger-fraude.html',
  },
  craStudents: {
    source: 'Canada Revenue Agency',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/segments/students.html',
    urlFr: 'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/segments/etudiants.html',
  },
  craNewcomers: {
    source: 'Canada Revenue Agency',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/international-non-residents/individuals-leaving-entering-canada-non-residents/newcomers-canada-immigrants.html',
    urlFr: 'https://www.canada.ca/fr/agence-revenu/services/impot/impot-international-non-residents/particuliers-depart-canada-entree-canada-non-residents/nouveaux-arrivants-canada-immigrants.html',
  },
  fcacBankAccount: {
    source: 'Government of Canada',
    url: 'https://www.canada.ca/en/financial-consumer-agency/services/banking/opening-bank-account.html',
    urlFr: 'https://www.canada.ca/fr/agence-consommation-matiere-financiere/services/activites-bancaires/ouvrir-compte-banque.html',
  },
  fcacBudget: {
    source: 'Government of Canada',
    url: 'https://www.canada.ca/en/financial-consumer-agency/services/make-budget.html',
    urlFr: 'https://www.canada.ca/fr/agence-consommation-matiere-financiere/services/faire-budget.html',
  },
  fcacBudgetPlanner: { source: 'Government of Canada', url: 'https://itools-ioutils.fcac-acfc.gc.ca/BP-PB/budget-planner' },
  crtcWirelessCode: {
    source: 'CRTC',
    url: 'https://crtc.gc.ca/eng/phone/mobile/codesimpl.htm',
    urlFr: 'https://crtc.gc.ca/fra/phone/mobile/codesimpl.htm',
    botBlocked: true,
  },
  weather: { source: 'Environment Canada', url: 'https://weather.gc.ca/' },
  antiFraud: { source: 'Canadian Anti-Fraud Centre', url: 'https://antifraudcentre-centreantifraude.ca/index-eng.htm' },

  /* ---------- Ontario ---------- */
  osap: { source: 'Government of Ontario', url: 'https://www.ontario.ca/page/osap-ontario-student-assistance-program' },
  ohip: { source: 'Government of Ontario', url: 'https://www.ontario.ca/page/apply-ohip-and-get-health-card' },
  standardLease: { source: 'Government of Ontario', url: 'https://www.ontario.ca/page/guide-ontarios-standard-lease' },
  ltb: { source: 'Tribunals Ontario', url: 'https://tribunalsontario.ca/ltb/' },
  minimumWage: { source: 'Government of Ontario', url: 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage' },
  employmentStandards: { source: 'Government of Ontario', url: 'https://www.ontario.ca/document/your-guide-employment-standards-act-0' },
  licenceExchange: { source: 'Government of Ontario', url: 'https://www.ontario.ca/page/exchange-out-province-drivers-licence' },
  health811: { source: 'Health811 (Ontario)', url: 'https://health811.ontario.ca/' },
  good2talk: { source: 'Good2Talk', url: 'https://good2talk.ca/' },
  on211: { source: '211 Ontario', url: 'https://on.211.ca/', botBlocked: true },
};
