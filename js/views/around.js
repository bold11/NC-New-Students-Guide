/* #/around: the U-Pass, buses at your campus, and one-tap map searches nearby. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.around = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;
  var campus = FS.campuses[profile.campus];
  var address = campus.address;

  var pass = '<section class="pass" aria-labelledby="pass-title">' +
    '<div class="pass__head"><span class="pass__badge">' + ui.icon('bus') + '</span>' +
      '<span class="pass__where">' + esc(t('around.passWhere')) + '</span></div>' +
    '<h2 class="pass__title" id="pass-title">' + esc(t('around.passTitle')) + '</h2>' +
    '<p class="pass__text">' + esc(t('around.passText')) + '</p>' +
    '<div class="pass__stripes" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
    '<div class="pass__actions">' +
      '<a class="btn btn--light" href="' + esc(FS.model.linkUrl('nrtNcStudents')) + '" target="_blank" rel="noopener">' + esc(t('around.passHow')) + ui.icon('arrowUpRight') +
        '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span></a>' +
      '<a class="btn btn--glass" href="' + esc(FS.model.linkUrl('transitApp')) + '" target="_blank" rel="noopener">' + esc(t('around.passApp')) + ui.icon('arrowUpRight') +
        '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span></a>' +
    '</div>' +
  '</section>';

  var routes = campus.routes.map(function (r) {
    return ui.row({
      lead: '<span class="route-no">' + esc(r.number) + '</span>',
      titleHtml: esc(r.from) + ' ' + ui.icon('arrowLeftRight', 'route-arrow') + '<span class="sr-only"> – </span> ' + esc(r.to),
      title: '',
      sub: r.seasonal ? t('around.seasonal') : '',
      cls: 'row--static',
    });
  }).join('');

  var near = FS.mapSearches.map(function (m) {
    return ui.row({
      href: FS.mapsUrl(m.query + ' near ' + address),
      external: true,
      tile: [m.icon, m.tile],
      title: t('around.places.' + m.id),
    });
  }).join('');

  var html =
    '<header class="large-title"><h1>' + esc(t('around.title')) + '</h1>' +
      '<p class="large-title__sub">' + esc(ui.campusName(profile)) + '</p></header>' +
    pass +
    ui.group({
      header: t('around.routesTitle'),
      body: routes,
      footer: t('around.routesFooter', { date: ui.date(FS.config.contentReviewed) }),
    }) +
    ui.group({ header: t('around.planTitle'), body: ui.linkRow('nrtHome') + ui.linkRow('ncParkingTransit') + ui.linkRow('ncsacTransit') }) +
    ui.group({ header: t('around.nearTitle'), body: near, footer: t('around.nearFooter', { campus: ui.campusName(profile) }) }) +
    ui.group({
      header: t('around.campusTitle'),
      body: ui.row({
        href: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address),
        external: true, tile: ['mapPin', 'navy'], title: ui.campusName(profile), sub: address,
      }) + ui.linkRow('ncMaps'),
    }) +
    ui.notOfficial();

  return { title: t('around.title'), tab: 'around', settings: true, html: html };
};
