/* Phone numbers and contacts for the Help page (checked 2026-11-30).
   Words for each contact live in lang/<code>.js under help.contacts.<id>. */
window.FS = window.FS || {};

FS.helpContacts = [
  { id: 'health811', tile: 'blue', icon: 'phone', call: '811', link: 'health811' },
  { id: 'good2talk', tile: 'teal', icon: 'messageSquare', call: '1-866-925-5454', tel: '+18669255454',
    text: { number: '686868', body: 'GOOD2TALKON' }, link: 'good2talk' },
  { id: 'campusSafety', tile: 'navy', icon: 'shield', call: '905-735-2211 ext. 6999', tel: '+19057352211,6999',
    link: 'ncCampusSafety' },
  { id: 'on211', tile: 'green', icon: 'users', call: '211', link: 'on211' },
];

FS.helpCollege = [
  { id: 'hwas', tile: 'pink', icon: 'heartPulse', link: 'ncHwas' },
  { id: 'intlServices', tile: 'blue', icon: 'globe', link: 'ncIntlResources', email: 'international@niagaracollege.ca', label: 'international' },
  { id: 'intlAdvising', tile: 'indigo', icon: 'graduationCap', link: 'ncIntlAdvising', label: 'international' },
  { id: 'ncsac', tile: 'orange', icon: 'users', link: 'ncsac' },
  { id: 'career', tile: 'navy', icon: 'briefcase', link: 'ncCareerServices' },
];

FS.helpSafety = ['irccRepresentative', 'irccFraud', 'antiFraud'];
