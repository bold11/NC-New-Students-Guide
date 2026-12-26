/* #/jobs: build searches for Indeed, Job Bank and NC MyCareer around the student's campus.
   Nothing is fetched or sent from here; the buttons just open the job sites. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.jobs = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;
  var saved = FS.store.get('jobSearch', null) || {};
  // Default city: where the student lives (if it's a job-search city), otherwise their campus city.
  var home = FS.model.about(profile).home;
  var homeCity = home && FS.jobCities.some(function (c) { return c.id === home.id; }) ? home.id : null;
  var s = {
    what: typeof saved.what === 'string' ? saved.what : '',
    city: saved.city || homeCity || FS.campuses[profile.campus].jobCity,
    km: FS.jobDistances.indexOf(saved.km) !== -1 ? saved.km : 10,
    partTime: saved.partTime !== undefined ? !!saved.partTime : true,
  };
  function cityById(id) {
    for (var i = 0; i < FS.jobCities.length; i++) if (FS.jobCities[i].id === id) return FS.jobCities[i];
    return FS.jobCities[0];
  }
  function search() { return { what: s.what, city: cityById(s.city), km: s.km, partTime: s.partTime }; }

  var chips = FS.jobChips.map(function (c) {
    return '<button class="chip" type="button" data-chip="' + esc(c.term) + '" aria-pressed="' + (s.what === c.term) + '">' + esc(t('jobs.chips.' + c.id)) + '</button>';
  }).join('');

  var cities = FS.jobCities.map(function (c) {
    return '<button class="chip" type="button" data-city="' + esc(c.id) + '" aria-pressed="' + (s.city === c.id) + '">' + esc(c.name) + '</button>';
  }).join('');

  var distance = FS.jobDistances.map(function (km) {
    return '<button type="button" data-km="' + km + '" aria-pressed="' + (s.km === km) + '">' + esc(t('jobs.km', { n: km })) + '</button>';
  }).join('');

  var boards = FS.jobBoards.map(function (b) {
    return ui.row({
      href: b.url(search()),
      external: true,
      tile: [b.icon, b.tile],
      title: t('jobs.boards.' + b.id + '.name'),
      sub: t('jobs.boards.' + b.id + '.desc'),
      attrs: ' data-board="' + esc(b.id) + '"',
      cls: 'row--board',
    });
  }).join('');

  var work = '';
  if (profile.type === 'international') {
    var hasSin = FS.store.isDone('get-sin');
    var workStep = FS.model.byId('work-rules');
    work = ui.group({
      header: t('jobs.workTitle'),
      body:
        '<p class="cell-text">' + ui.rich(t('jobs.workSummary')) + '</p>' +
        ui.row({ href: '#/step/work-rules', tile: ['alert', 'orange'], title: t('jobs.workRulesStep'),
          sub: t('jobs.workAsOf', { date: ui.date(FS.model.lastChecked(workStep)) }) }) +
        ui.linkRow('irccWorkOffCampus', { tile: ['globe', 'gray'] }) +
        ui.row({ href: '#/step/get-sin', tile: [hasSin ? 'check' : 'idCard', hasSin ? 'green' : 'orange'],
          title: hasSin ? t('jobs.sinDone') : t('jobs.sinNeeded') }),
    });
  }

  var tips = (FS.i18n.get('jobs.tips') || []).map(function (tip) {
    return '<li>' + ui.icon('shield') + '<span>' + ui.rich(tip) + '</span></li>';
  }).join('');

  var html =
    '<header class="large-title"><h1>' + esc(t('jobs.title')) + '</h1>' +
      '<p class="large-title__sub">' + esc(t('jobs.subtitle')) + '</p></header>' +
    ui.split('<div class="search">' +
      '<label class="search__label" for="job-what">' + esc(t('jobs.whatLabel')) + '</label>' +
      '<div class="search__field">' + ui.icon('search') +
        '<input id="job-what" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false"' +
        ' placeholder="' + esc(t('jobs.whatPlaceholder')) + '" value="' + esc(s.what) + '" aria-describedby="job-what-hint">' +
      '</div>' +
      '<p class="search__hint" id="job-what-hint">' + esc(t('jobs.whatHint')) + '</p>' +
    '</div>' +
    '<div class="chip-row" role="group" aria-label="' + esc(t('jobs.quickPicks')) + '">' + chips + '</div>' +
    '<section class="group"><h2 class="group__header" id="where-h">' + esc(t('jobs.whereLabel')) + '</h2>' +
      '<div class="chip-row chip-row--inset" role="group" aria-labelledby="where-h">' + cities + '</div></section>' +
    '<section class="group"><h2 class="group__header" id="dist-h">' + esc(t('jobs.distanceLabel')) + '</h2>' +
      '<div class="segmented segmented--inset" role="group" aria-labelledby="dist-h">' + distance + '</div></section>' +
    ui.group({
      body: '<label class="row row--switch" for="job-pt"><span class="row__text"><span class="row__title">' + esc(t('jobs.partTime')) + '</span></span>' +
        '<input class="switch" type="checkbox" id="job-pt" role="switch"' + (s.partTime ? ' checked' : '') + '></label>',
      footer: t('jobs.partTimeNote'),
    }),
    ui.group({ header: t('jobs.searchOn'), body: boards }) +
    work +
    ui.group({ header: t('jobs.safetyTitle'), body: '<ul class="tips">' + tips + '</ul>' }) +
    ui.group({ header: t('jobs.rightsTitle'), body: ui.linkRow('minimumWage') + ui.linkRow('employmentStandards') + ui.linkRow('antiFraud') }) +
    ui.group({ header: t('jobs.helpTitle'), body: ui.linkRow('ncCareerServices') + ui.linkRow('ncMyCareer') })) +
    ui.notOfficial();

  return {
    title: t('jobs.title'),
    tab: 'jobs',
    settings: true,
    html: html,
    mount: function (root) {
      var input = root.querySelector('#job-what');

      function update() {
        FS.store.set('jobSearch', s);
        FS.jobBoards.forEach(function (b) {
          var a = root.querySelector('[data-board="' + b.id + '"]');
          if (a) a.href = b.url(search());
        });
        root.querySelectorAll('[data-chip]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-chip') === s.what.trim())); });
        root.querySelectorAll('[data-city]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-city') === s.city)); });
        root.querySelectorAll('[data-km]').forEach(function (c) { c.setAttribute('aria-pressed', String(Number(c.getAttribute('data-km')) === s.km)); });
      }

      input.addEventListener('input', function () { s.what = input.value; update(); });
      input.addEventListener('keydown', function (e) {
        // Enter opens the first job site, like pressing Search.
        if (e.key === 'Enter') {
          e.preventDefault();
          input.blur();
          var first = root.querySelector('[data-board]');
          if (first) first.focus();
        }
      });
      root.querySelector('#job-pt').addEventListener('change', function (e) { s.partTime = e.target.checked; update(); });
      root.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-chip]');
        var city = e.target.closest('[data-city]');
        var km = e.target.closest('[data-km]');
        if (chip) {
          var term = chip.getAttribute('data-chip');
          s.what = s.what.trim() === term ? '' : term;
          input.value = s.what;
          update();
        } else if (city) {
          s.city = city.getAttribute('data-city');
          update();
        } else if (km) {
          s.km = Number(km.getAttribute('data-km'));
          update();
        }
      });
    },
  };
};
