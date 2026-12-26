/* Starts the site: picks the language, draws the top menu, opens the right page. */
window.FS = window.FS || {};

FS.app = {
  // The slim top menu: name, Settings and the five sections as text tabs (redrawn when the language changes).
  renderChrome: function () {
    var esc = FS.ui.esc;
    var tabs = [
      { id: 'home', href: '#/' },
      { id: 'checklist', href: '#/checklist' },
      { id: 'jobs', href: '#/jobs' },
      { id: 'around', href: '#/around' },
      { id: 'help', href: '#/help' },
    ];
    document.getElementById('brand').innerHTML = FS.logo(30) + '<span>' + esc(t('app.name')) + '</span>';
    var pills = document.getElementById('pills');
    pills.setAttribute('aria-label', t('nav.main'));
    pills.innerHTML = tabs.map(function (tab) {
      return '<a href="' + tab.href + '" data-tab="' + tab.id + '">' + esc(t('nav.' + tab.id)) + '</a>';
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

  // While you read down a page the menu slides out of the way; scrolling up (or tabbing into it) brings it back.
  tuckOnScroll: function () {
    var bar = document.getElementById('topbar');
    var lastY = window.scrollY;
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      if (y < 80) { bar.classList.remove('is-tucked'); lastY = y; return; }
      if (Math.abs(y - lastY) < 12) return; // ignore small wobbles
      var down = y > lastY;
      bar.classList.toggle('is-tucked', down && !bar.contains(document.activeElement));
      lastY = y;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    bar.addEventListener('focusin', function () { bar.classList.remove('is-tucked'); });
    window.addEventListener('hashchange', function () { bar.classList.remove('is-tucked'); });
  },

  start: function () {
    // English is the default; students can pick another language on the first screen or in Settings.
    var lang = FS.store.lang() || 'en';
    FS.i18n.use(lang).then(function () {
      FS.app.renderChrome();
      FS.app.tuckOnScroll();
      // iPhone Safari only shows :active (the pressed look, css "Tap feedback") when a touchstart listener exists.
      document.addEventListener('touchstart', function () {}, { passive: true });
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
