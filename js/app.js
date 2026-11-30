/* Starts the site: picks the language, draws the tab bar, opens the right page. */
window.FS = window.FS || {};

FS.app = {
  // Tab bar labels and icons (redrawn when the language changes).
  renderChrome: function () {
    var tabs = [
      { id: 'home', href: '#/', icon: 'home' },
      { id: 'checklist', href: '#/checklist', icon: 'checklist' },
      { id: 'jobs', href: '#/jobs', icon: 'briefcase' },
      { id: 'around', href: '#/around', icon: 'bus' },
      { id: 'help', href: '#/help', icon: 'lifeBuoy' },
    ];
    var nav = document.getElementById('tabbar');
    nav.setAttribute('aria-label', t('nav.main'));
    // The brand only shows when the tab bar becomes a sidebar on wide screens.
    nav.innerHTML = '<a class="tabbar__brand" href="#/" tabindex="-1" aria-hidden="true">' + FS.logo(34) +
      '<span>' + FS.ui.esc(t('app.name')) + '</span></a>' +
      tabs.map(function (tab) {
        return '<a href="' + tab.href + '" data-tab="' + tab.id + '">' + FS.ui.icon(tab.icon) +
          '<span>' + FS.ui.esc(t('nav.' + tab.id)) + '</span></a>';
      }).join('') +
      // Settings sits at the bottom of the sidebar on wide screens (on phones it's the gear at the top).
      '<a class="tabbar__settings" href="#/settings" data-tab="settings">' + FS.ui.icon('settings') +
        '<span>' + FS.ui.esc(t('nav.settings')) + '</span></a>';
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
