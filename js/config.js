/* First Steps Niagara: site settings.
   This is the only file you need to edit for most changes to how the site behaves. */
window.FS = window.FS || {};

FS.config = {
  siteName: 'First Steps Niagara',
  siteUrl: 'https://bold11.github.io/NC-New-Students-Guide/', // the QR code (img/qr.svg) opens this

  // A link where students can report outdated or wrong information,
  // for example a Google Form. Leave it as '' to hide the "Report a problem" buttons.
  feedbackUrl: '',

  // The date the content was last reviewed against the official websites (YYYY-MM-DD).
  // Each step can also have its own "lastChecked" date in data/steps.js.
  contentReviewed: '2026-11-30',

  // Mascot pictures (optimized copies of the owner's images in img/mascots/).
  // Leave a path as '' and that mascot is simply not shown.
  mascots: {
    robot: '',
    knight: '',
  },

  // Live buses: the address of the relay in relay/worker.js once it is running (see relay/README.md),
  // for example 'https://first-steps-bus.<your-name>.workers.dev/live'.
  // Leave it as '' and the bus pages show timetable times only.
  liveBusUrl: '',

  // Where progress is saved on the phone (localStorage). Change the version
  // only if you change the shape of the saved data.
  storageKey: 'firstStepsNiagara.v1',

  // Languages. Set ready: true once the file lang/<code>.js exists.
  // draft: true shows a "draft translation" note until a native speaker has reviewed it.
  languages: [
    { code: 'en', name: 'English', htmlLang: 'en-CA', ready: true, draft: false },
    { code: 'fr', name: 'Français', htmlLang: 'fr-CA', ready: true, draft: true },
    { code: 'hi', name: 'हिन्दी', htmlLang: 'hi', ready: true, draft: true },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', htmlLang: 'pa', ready: true, draft: true },
    { code: 'zh', name: '简体中文', htmlLang: 'zh-Hans', ready: true, draft: true },
    { code: 'mn', name: 'Монгол', htmlLang: 'mn', ready: true, draft: true },
  ],
};
