/* Starts the site: picks the language, draws the top menu, opens the right page. */
window.FS = window.FS || {};

FS.app = {
  // The floating top menu: logo, pill buttons and Settings (redrawn when the language changes).
  renderChrome: function () {
    var esc = FS.ui.esc;
    var tabs = [
      { id: 'home', href: '#/', icon: 'home' },
      { id: 'checklist', href: '#/checklist', icon: 'checklist' },
      { id: 'jobs', href: '#/jobs', icon: 'briefcase' },
      { id: 'around', href: '#/around', icon: 'bus' },
      { id: 'help', href: '#/help', icon: 'lifeBuoy' },
    ];
    document.getElementById('brand').innerHTML = FS.logo(36) + '<span>' + esc(t('app.name')) + '</span>';
    var pills = document.getElementById('pills');
    pills.setAttribute('aria-label', t('nav.main'));
    pills.innerHTML = tabs.map(function (tab) {
      return '<a href="' + tab.href + '" data-tab="' + tab.id + '">' + FS.ui.icon(tab.icon) +
        '<span>' + esc(t('nav.' + tab.id)) + '</span></a>';
    }).join('');
    var settings = document.getElementById('settings-link');
    settings.setAttribute('aria-label', t('nav.settings'));
    settings.innerHTML = FS.ui.icon('settings');
    document.querySelector('.skip-link').textContent = t('nav.skip');
  },

  // Tell screen readers (and show briefly) a short message.
  announce: function (message) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(FS.app._toast);
    FS.app._toast = setTimeout(function () { el.classList.remove('is-visible'); }, 2600);
  },

  start: function () {
    // English is the default; students can pick another language on the first screen or in Settings.
    var lang = FS.store.lang() || 'en';
    FS.i18n.use(lang).then(function () {
      FS.app.renderChrome();
      FS.router.start();
    });

    // Offline mode: only works when the site is served over https (or localhost), not from a file.
    if ('serviceWorker' in navigator && /^https:$|^http:$/.test(location.protocol) &&
        (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode is optional */ });
    }
  },
};

FS.app.start();
