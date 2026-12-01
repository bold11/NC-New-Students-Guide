/* #/ Home: your next stop, your line, what's coming up, and shortcuts. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.home = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;
  var upcoming = FS.model.upcoming(profile, 4);
  var current = upcoming[0];
  var progress = FS.model.progress(profile);
  var showLabel = function (s) { return s.label !== 'all' ? ui.tag(s.label) : ''; };

  var about = FS.model.about(profile);

  // "Classes start in N days" (only if the student gave a start date in the future or today).
  var countdown = '';
  if (about.start) {
    var days = FS.model.daysUntil(about.start);
    var key = days > 1 ? 'home.startsIn' : days === 1 ? 'home.startsTomorrow' : days === 0 ? 'home.startsToday' : '';
    if (key) countdown = '<p class="countdown">' + ui.icon('calendar') + '<span>' + esc(t(key, { n: days })) + '</span></p>';
  }

  var hero;
  if (current) {
    hero = '<section class="hero" aria-labelledby="hero-title">' +
      ui.stepTile(current, 'md') +
      '<h2 class="hero__title" id="hero-title"><a href="#/step/' + esc(current.id) + '">' + esc(t('steps.' + current.id + '.title')) + '</a></h2>' +
      '<p class="hero__short">' + esc(t('steps.' + current.id + '.short')) + '</p>' +
      '<p class="hero__meta">' + ui.phasePill(current.phase) + showLabel(current) +
        '<span class="hero__stop">' + esc(t('home.stopOf', { n: FS.model.stopNumber(current.id, profile), total: progress.total })) + '</span></p>' +
      '<div class="hero__actions">' +
        '<a class="btn btn--light" href="#/step/' + esc(current.id) + '">' + esc(t('home.openStep')) + ui.icon('arrowRight') + '</a>' +
        '<button class="btn btn--glass" type="button" data-action="done" data-id="' + esc(current.id) + '">' + ui.icon('check') + esc(t('home.markDone')) + '</button>' +
      '</div>' +
      '<div class="hero__line">' + ui.routeStrip(profile) +
        '<p class="hero__caption"><span>' + esc(t('home.lineLabel', { done: progress.done, total: progress.total })) + '</span></p>' +
      '</div>' +
    '</section>';
  } else {
    hero = '<section class="hero hero--done" aria-labelledby="hero-title">' +
      ui.mascot('robot') +
      '<h2 class="hero__title" id="hero-title">' + esc(t('home.allDoneTitle')) + '</h2>' +
      '<p class="hero__short">' + esc(t('home.allDoneText')) + '</p>' +
      '<div class="hero__actions"><a class="btn btn--light" href="#/checklist">' + esc(t('home.seeChecklist')) + ui.icon('arrowRight') + '</a></div>' +
      '<div class="hero__line">' + ui.routeStrip(profile) + '</div>' +
    '</section>';
  }

  var coming = upcoming.slice(1).map(function (s) {
    return ui.row({
      href: '#/step/' + s.id,
      lead: ui.stepTile(s, 'sm'),
      title: t('steps.' + s.id + '.title'),
      sub: t('phases.' + s.phase),
      meta: showLabel(s),
    });
  }).join('');

  // Only unfinished steps whose rules change, and only a few, so Home stays calm.
  var rules = FS.model.mine(profile).filter(function (s) { return s.rulesChange && !FS.store.isDone(s.id); }).slice(0, 3).map(function (s) {
    return ui.row({
      href: '#/step/' + s.id,
      tile: ['alert', 'orange'],
      title: t('steps.' + s.id + '.title'),
      sub: t('common.lastChecked', { date: ui.date(FS.model.lastChecked(s)) }),
    });
  }).join('');

  var shortcuts =
    ui.row({ href: '#/jobs', tile: ['briefcase', 'blue'], title: t('home.toJobs') }) +
    ui.row({ href: '#/around', tile: ['bus', 'green'], title: t('home.toAround') }) +
    ui.row({ href: '#/help', tile: ['lifeBuoy', 'red'], title: t('home.toHelp') }) +
    ui.row({ href: '#/settings', tile: ['settings', 'gray'], title: t('home.toSettings') });

  var html =
    '<header class="large-title"><h1>' + esc(t('home.title')) + '</h1>' +
      '<p class="large-title__sub">' + (about.name ? esc(t('home.hi', { name: about.name })) + ' ' : '') +
        esc(t('labels.' + profile.type + 'Student')) + ' · ' + esc(ui.campusName(profile)) + '</p>' + countdown + '</header>' +
    hero +
    (coming ? ui.group({ header: t('home.comingUp'), body: coming }) : '') +
    (rules ? ui.group({ header: t('home.rulesTitle'), body: rules, footer: t('home.rulesFooter') }) : '') +
    ui.group({ header: t('home.shortcuts'), body: shortcuts }) +
    ui.notOfficial();

  return {
    title: t('home.title'),
    tab: 'home',
    settings: true,
    html: html,
    mount: function (root) {
      root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action="done"]');
        if (!btn) return;
        FS.ui.burst(btn);
        FS.store.setDone(btn.getAttribute('data-id'), true);
        FS.anim = { justDone: btn.getAttribute('data-id') };
        FS.router.refresh({ focus: '#hero-title' });
        FS.anim = null;
      });
    },
  };
};
