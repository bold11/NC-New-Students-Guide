/* #/step/<id>: one step in detail, with official links and "Mark as done". */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.step = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;
  var step = FS.model.byId(params[0]);
  var back = { href: '#/checklist', label: t('nav.checklist') };

  if (!step) {
    return {
      title: t('step.notFound'), tab: 'checklist', back: back,
      html: '<header class="large-title"><h1>' + esc(t('step.notFound')) + '</h1></header>' +
        '<a class="btn btn--tinted btn--large btn--block" href="#/checklist">' + esc(t('step.backToChecklist')) + '</a>',
    };
  }

  var key = 'steps.' + step.id + '.';
  var get = function (field) { return FS.i18n.get(key + field); };
  var done = FS.store.isDone(step.id);
  var mine = FS.model.forMe(step, profile);
  var total = FS.model.progress(profile).total;
  var parts = [];

  var about = FS.model.about(profile);

  // Title block
  parts.push('<header class="large-title large-title--step">' +
    ui.stepTile(step, 'lg') +
    '<h1>' + esc(get('title')) + '</h1>' +
    '<p class="lead">' + esc(get('short')) + '</p>' +
    '<p class="step-meta">' + ui.phasePill(step.phase) + ui.tag(step.label) +
      (mine ? '<span class="step-meta__stop">' + esc(t('home.stopOf', { n: FS.model.stopNumber(step.id, profile), total: total })) + '</span>' : '') +
    '</p></header>');

  if (!mine) {
    parts.push('<p class="callout callout--info">' + ui.icon('info') + '<span>' + esc(t('step.onlyFor', { label: t('labels.' + step.label) })) + '</span></p>');
  }
  if (step.rulesChange) {
    parts.push('<p class="callout callout--warn">' + ui.icon('alert') + '<span>' + esc(t('step.rulesWarning')) + '</span></p>');
  }
  // Personal notes from "About you" (only when the student told us).
  var notes = step.notes || [];
  if (notes.indexOf('under18') !== -1 && about.age === 'under18') {
    parts.push('<p class="callout callout--info">' + ui.icon('user') + '<span>' + esc(t('step.under18')) + '</span></p>');
  }
  if (notes.indexOf('country') !== -1 && about.country && profile.type === 'international') {
    parts.push('<p class="callout callout--info">' + ui.icon('flag') + '<span>' + esc(t('step.countryLicence', { country: about.country })) + '</span></p>');
  }

  // At a glance (rule summary with its check date)
  var facts = get('facts');
  if (Array.isArray(facts) && facts.length) {
    parts.push(ui.group({
      header: t('step.glance'),
      body: '<ul class="facts">' + facts.map(function (f) { return '<li>' + ui.rich(f) + '</li>'; }).join('') + '</ul>',
      footer: t('common.lastChecked', { date: ui.date(FS.model.lastChecked(step)) }),
    }));
  }

  parts.push(ui.group({ header: t('step.why'), body: '<p class="cell-text">' + ui.rich(get('why')) + '</p>' }));

  var how = get('how');
  if (Array.isArray(how) && how.length) {
    parts.push(ui.group({
      header: t('step.how'),
      body: '<ol class="how" style="--c: var(--line-' + step.phase + ')">' + how.map(function (h, i) {
        return '<li><span class="how__num" aria-hidden="true">' + (i + 1) + '</span><span class="how__text">' + ui.rich(h) + '</span></li>';
      }).join('') + '</ol>',
    }));
  }

  var bring = get('bring');
  if (Array.isArray(bring) && bring.length) {
    parts.push(ui.group({
      header: t('step.bring'),
      body: '<ul class="bring">' + bring.map(function (b) {
        return '<li>' + ui.icon('file') + '<span>' + ui.rich(b) + '</span></li>';
      }).join('') + '</ul>',
    }));
  }

  var tip = get('tip');
  if (tip) {
    parts.push('<p class="callout callout--tip">' + ui.icon('info') + '<span><strong>' + esc(t('step.tip')) + '.</strong> ' + ui.rich(tip) + '</span></p>');
  }

  var links = FS.model.links(step, profile, FS.model.showAll());
  if (links.length) {
    parts.push(ui.group({
      header: t('step.official'),
      body: links.map(function (l) { return ui.linkRow(l.id); }).join(''),
      footer: t('step.lastChecked', { date: ui.date(FS.model.lastChecked(step)) }),
    }));
  }

  // Map + list of the nearest places for this step (e.g. Service Canada offices for the SIN).
  if (step.places && step.places.length) {
    parts.push(ui.mapSection({
      key: 'step-' + step.id,
      types: step.places,
      perType: step.places.length > 1 ? 4 : 5,
      profile: profile,
      title: t('map.stepTitle.' + step.places.join('-')),
    }));
  }

  var here = '';
  if (step.go) {
    var page = step.go.replace('#/', '');
    var tiles = { jobs: ['briefcase', 'blue'], around: ['bus', 'green'], help: ['lifeBuoy', 'red'] };
    here += ui.row({ href: step.go, tile: tiles[page], title: t('step.go.' + page) });
  }
  if (step.map && !step.places) {
    here += ui.row({
      href: FS.mapsUrl(step.map + ' near ' + FS.model.campusAddress(profile)),
      external: true, tile: ['mapPin', 'navy'], title: t('step.map'), sub: ui.campusName(profile),
    });
  }
  if (here) parts.push(ui.group({ header: t('step.onThisSite'), body: here }));

  // Mark as done
  parts.push('<div class="done-block">' +
    '<button class="btn btn--large btn--block ' + (done ? 'btn--done' : 'btn--filled') + '" type="button" data-action="toggle" aria-pressed="' + done + '">' +
      (done ? ui.icon('check') + esc(t('step.done')) : esc(t('step.markDone'))) + '</button>' +
    (done ? '<p class="done-block__hint">' + esc(t('step.undoHint')) + '</p>' : '') +
  '</div>');

  // Next stop
  var nextStep = mine ? FS.model.nextAfter(step.id, profile) : null;
  if (nextStep) {
    parts.push(ui.group({
      header: t('step.nextStop'),
      body: ui.row({
        href: '#/step/' + nextStep.id,
        lead: '<span class="stop-dot" style="--c: var(--line-' + nextStep.phase + ')" aria-hidden="true"></span>',
        title: t('steps.' + nextStep.id + '.title'),
        sub: t('phases.' + nextStep.phase),
      }),
    }));
  } else if (mine) {
    parts.push('<p class="page-note">' + esc(t('step.endOfLine')) + '</p>');
  }

  if (FS.config.feedbackUrl) {
    parts.push(ui.group({ body: ui.row({ href: FS.config.feedbackUrl, external: true, tile: ['flag', 'gray'], title: t('step.report') }) }));
  }

  parts.push(ui.notOfficial());

  return {
    title: get('title'),
    navTitle: get('title'),
    tab: 'checklist',
    back: back,
    html: parts.join(''),
    mount: function (root) {
      FS.map.mount(root);
      root.addEventListener('click', function (e) {
        var toggle = e.target.closest('[data-action="toggle"]');
        if (!toggle) return;
        if (!FS.store.isDone(step.id)) FS.ui.burst(toggle);
        FS.store.setDone(step.id, !FS.store.isDone(step.id));
        FS.router.refresh({ focus: '[data-action="toggle"]' });
      });
    },
  };
};
