/* Pages live in the address after the #, for example #/checklist or #/step/get-sin.
   Each page is a function in FS.views that returns { title, tab, html, back, mount }. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.router = (function () {
  var lastRoute = null;
  var observer = null;

  function parse() {
    var hash = location.hash.replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    return { name: parts[0] || 'home', params: parts.slice(1), key: hash };
  }

  function setNavbar(view) {
    var bar = document.getElementById('navbar');
    var left = bar.querySelector('.navbar__left');
    var right = bar.querySelector('.navbar__right');
    var title = bar.querySelector('.navbar__title');
    var esc = FS.ui.esc;

    left.innerHTML = view.back
      ? '<a class="navbar__back" href="' + esc(view.back.href) + '">' + FS.ui.icon('chevronLeft') + '<span>' + esc(view.back.label) + '</span></a>'
      : '';
    right.innerHTML = view.settings
      ? '<a class="navbar__icon" href="#/settings" aria-label="' + esc(t('nav.settings')) + '">' + FS.ui.icon('settings') + '</a>'
      : '';
    title.textContent = view.navTitle || view.title || '';
    bar.classList.remove('is-condensed');

    // Show the small title in the bar once the big page title scrolls away (like iOS).
    if (observer) observer.disconnect();
    var big = document.querySelector('.large-title h1');
    if (big && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        bar.classList.toggle('is-condensed', !entries[0].isIntersecting);
      }, { rootMargin: '-52px 0px 0px 0px' });
      observer.observe(big);
    } else {
      bar.classList.toggle('is-condensed', !big);
    }
  }

  function setTabs(tab) {
    document.querySelectorAll('.tabbar a[data-tab]').forEach(function (a) {
      var on = a.getAttribute('data-tab') === tab;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function render(opts) {
    opts = opts || {};
    var route = parse();
    var profile = FS.store.profile();
    if (!profile && route.name !== 'start') {
      location.replace('#/start');
      return;
    }
    var make = FS.views[route.name] || FS.views.home;
    var view = make(route.params, profile);
    var app = document.getElementById('app');
    var isNewPage = route.key !== lastRoute;
    var scroll = window.scrollY;

    // Each render gets a fresh container, so old event listeners are thrown away with it.
    var page = document.createElement('div');
    page.className = 'view view--' + (FS.views[route.name] ? route.name : 'home');
    page.innerHTML = view.html;
    document.body.classList.toggle('no-chrome', view.chrome === false);
    app.replaceChildren(page);
    document.title = (view.title && view.title !== t('app.name') ? view.title + ' · ' : '') + t('app.name');
    setNavbar(view);
    setTabs(view.tab);
    if (view.mount) view.mount(page, profile);

    if (isNewPage) {
      window.scrollTo(0, 0);
      // Move keyboard / screen reader focus to the new page title (not on first load).
      if (lastRoute !== null) {
        var h1 = app.querySelector('h1');
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      }
    } else if (opts.keepScroll !== false) {
      window.scrollTo(0, scroll);
    }
    if (opts.focus) {
      var el = app.querySelector(opts.focus);
      if (el) {
        if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    }
    lastRoute = route.key;
  }

  return {
    parse: parse,
    render: render,
    // Re-draw the current page after a change, keeping the scroll position.
    refresh: function (opts) { render(Object.assign({ keepScroll: true }, opts || {})); },
    start: function () {
      window.addEventListener('hashchange', function () { render(); });
      render();
    },
  };
})();
