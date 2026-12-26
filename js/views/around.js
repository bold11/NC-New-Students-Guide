/* #/around: the U-Pass, next buses (live when connected) and bus search, your bus, official routes
   and stops at your campus, and a map of your area. */
window.FS = window.FS || {};
FS.views = FS.views || {};

(function () {
  var filter = 'all'; // which places the area map shows (kept while you stay on the page)

  var FILTERS = {
    all: ['serviceCanada', 'serviceOntario', 'bank', 'grocery', 'pharmacy', 'clinic'],
    offices: ['serviceCanada', 'serviceOntario'],
    bank: ['bank'],
    grocery: ['grocery'],
    health: ['pharmacy', 'clinic'],
  };

  FS.views.around = function (params, profile) {
    var ui = FS.ui, esc = ui.esc;
    var campus = FS.campuses[profile.campus];
    var about = FS.model.about(profile);
    var ext = function () { return '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span>'; };

    var pass = '<section class="pass" aria-labelledby="pass-title">' +
      '<h2 class="pass__title" id="pass-title">' + esc(t('around.passTitle')) + '</h2>' +
      '<p class="pass__text">' + esc(t('around.passText')) + '</p>' +
      '<div class="pass__actions">' +
        '<a class="btn btn--filled" href="' + esc(FS.model.linkUrl('nrtNcStudents')) + '" target="_blank" rel="noopener">' + esc(t('around.passHow')) + ui.icon('arrowUpRight') + ext() + '</a>' +
        '<a class="btn btn--secondary" href="' + esc(FS.model.linkUrl('transitApp')) + '" target="_blank" rel="noopener">' + esc(t('around.passApp')) + ui.icon('arrowUpRight') + ext() + '</a>' +
      '</div>' +
    '</section>';

    // Each route opens its own page with live buses and stops ("60 / 65" opens both).
    var routeRow = function (r) {
      return ui.row({
        href: '#/bus/route/' + r.number.replace(/\s*\/\s*/g, ','),
        lead: '<span class="route-no">' + esc(r.number) + '</span>',
        titleHtml: ui.routeName(r.name),
        title: '',
        sub: r.seasonal ? t('around.seasonal') : t('around.kind.' + r.kind),
      });
    };

    // Your bus: only routes whose official name connects your city and your campus.
    var yourBus;
    if (about.home) {
      var numbers = FS.busFor(profile.campus, about.home.id);
      var rows = numbers
        ? campus.routes.filter(function (r) { return numbers.indexOf(r.number) !== -1; }).map(routeRow).join('')
        : '<p class="cell-text">' + esc(t('around.yourBusNone')) + '</p>';
      yourBus = ui.group({
        header: t('around.yourBus'),
        body: rows + ui.linkRow('transitApp', { title: t('around.planInApp') }),
        footer: t('around.yourBusFrom', { home: about.home.name, campus: ui.campusName(profile) }),
      });
    } else {
      yourBus = ui.group({
        header: t('around.yourBus'),
        body: ui.row({ href: '#/settings', tile: ['user', 'blue'], title: t('around.yourBusAsk') }),
      });
    }

    var chips = Object.keys(FILTERS).map(function (k) {
      return '<button class="chip" type="button" data-filter="' + k + '" aria-pressed="' + (filter === k) + '">' + esc(t('map.filter.' + k)) + '</button>';
    }).join('');

    var more = FS.mapSearches.map(function (m) {
      return ui.row({ href: FS.mapsUrl(m.query + ' near ' + campus.address), external: true, tile: [m.icon, m.tile], title: t('around.places.' + m.id) });
    }).join('');

    var html =
      '<header class="large-title"><h1>' + esc(t('around.title')) + '</h1>' +
        '<p class="large-title__sub">' + esc(ui.campusName(profile)) + '</p></header>' +
      ui.split(pass +
      FS.busUI.campusBlock(profile) +
      yourBus +
      ui.group({
        header: t('around.routesTitle'),
        body: campus.routes.map(routeRow).join(''),
        footer: t('around.routesFooter', { date: ui.date(FS.config.contentReviewed) }),
      }) +
      ui.group({
        header: t('around.stopsTitle'),
        body: '<p class="cell-text">' + esc(t('around.stops.' + profile.campus)) + '</p>' +
          ui.row({
            href: 'tel:' + FS.transitPhone.tel,
            tile: ['phone', 'teal'],
            title: t('around.customerService'),
            sub: FS.transitPhone.display + ' · ' + t('around.customerHours'),
          }),
      }) +
      ui.group({ header: t('around.planTitle'), body: ui.linkRow('nrtHome') + ui.linkRow('nrtNcStudents') + ui.linkRow('ncParkingTransit') + ui.linkRow('ncsacTransit') }),
      '<div class="chip-row" role="group" aria-label="' + esc(t('map.filter.label')) + '">' + chips + '</div>' +
      ui.mapSection({
        key: 'area', // one key, so an open map stays open when you change the filter
        types: FILTERS[filter],
        perType: filter === 'all' ? 2 : 6,
        profile: profile,
        title: t('around.areaTitle'),
      }) +
      ui.group({ header: t('around.moreTitle'), body: more, footer: t('around.nearFooter', { campus: ui.campusName(profile) }) }) +
      ui.group({
        header: t('around.campusTitle'),
        body: ui.row({
          href: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(campus.address),
          external: true, tile: ['graduationCap', 'navy'], title: ui.campusName(profile), sub: campus.address,
        }) + ui.linkRow('ncMaps'),
      })) +
      ui.notOfficial();

    return {
      title: t('around.title'),
      tab: 'around',
      settings: true,
      html: html,
      mount: function (root) {
        FS.map.mount(root);
        FS.busUI.mountCampus(root, profile);
        root.addEventListener('click', function (e) {
          var chip = e.target.closest('[data-filter]');
          if (!chip) return;
          filter = chip.getAttribute('data-filter');
          FS.router.refresh({ focus: '[data-filter="' + filter + '"]' });
        });
      },
    };
  };
})();
