/* #/checklist: every step as a stop on four lines (one line per phase). */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.checklist = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;
  var showAll = FS.model.showAll();
  var steps = FS.model.visible(profile, showAll);
  var next = FS.model.upcoming(profile, 1)[0];
  var progress = FS.model.progress(profile);

  var lines = FS.phases.map(function (phase) {
    var inPhase = steps.filter(function (s) { return s.phase === phase; });
    if (!inPhase.length) return '';
    var pp = FS.model.progress(profile, phase);
    var stops = inPhase.map(function (s) {
      var done = FS.store.isDone(s.id);
      var title = t('steps.' + s.id + '.title');
      var notMine = !FS.model.forMe(s, profile);
      return '<li class="stop' + (done ? ' is-done' : '') + (next && next.id === s.id ? ' is-next' : '') + (notMine ? ' is-other' : '') + '" data-id="' + esc(s.id) + '">' +
        '<input class="stop__check" type="checkbox" id="chk-' + esc(s.id) + '"' + (done ? ' checked' : '') +
          ' aria-label="' + esc(t('checklist.toggle', { title: title })) + '">' +
        '<a class="stop__link" href="#/step/' + esc(s.id) + '">' +
          '<span class="stop__head">' + ui.icon(s.icon || 'check', 'stop__icon') + '<span class="stop__title">' + esc(title) + '</span></span>' +
          '<span class="stop__short">' + esc(t('steps.' + s.id + '.short')) + '</span>' +
          ((s.label !== 'all' || s.rulesChange) ? '<span class="stop__meta">' + (s.label !== 'all' ? ui.tag(s.label) : '') +
            (s.rulesChange ? '<span class="stop__rules">' + ui.icon('alert') + '<span class="sr-only">' + esc(t('step.rulesWarning')) + '</span></span>' : '') + '</span>' : '') +
        '</a>' +
        ui.icon('chevronRight', 'stop__chev') +
      '</li>';
    }).join('');
    return '<section class="line-group" style="--c: var(--line-' + phase + ')" aria-labelledby="ph-' + phase + '">' +
      '<h2 class="line-group__header" id="ph-' + phase + '">' +
        '<span class="line-group__swatch" aria-hidden="true"></span>' +
        '<span class="line-group__name">' + esc(t('phases.' + phase)) + '</span>' +
        '<span class="line-group__count" data-count="' + phase + '">' + esc(t('checklist.phaseCount', { done: pp.done, total: pp.total })) + '</span>' +
      '</h2>' +
      '<ol class="line">' + stops + '</ol>' +
    '</section>';
  }).join('');

  var html =
    '<header class="large-title"><h1>' + esc(t('checklist.title')) + '</h1>' +
      '<p class="large-title__sub" data-progress>' + esc(t('checklist.progress', { done: progress.done, total: progress.total })) + '</p></header>' +
    '<div class="segmented" role="group" aria-label="' + esc(t('checklist.show')) + '">' +
      '<button type="button" data-show="mine" aria-pressed="' + (!showAll) + '">' + esc(t('checklist.mine')) + ' · ' + esc(t('labels.' + profile.type)) + '</button>' +
      '<button type="button" data-show="all" aria-pressed="' + showAll + '">' + esc(t('checklist.all')) + '</button>' +
    '</div>' +
    lines +
    '<p class="page-note">' + esc(t('checklist.footer')) + '</p>' +
    ui.notOfficial();

  function updateCounts(root) {
    var p = FS.model.progress(profile);
    root.querySelector('[data-progress]').textContent = t('checklist.progress', { done: p.done, total: p.total });
    FS.phases.forEach(function (phase) {
      var el = root.querySelector('[data-count="' + phase + '"]');
      if (!el) return;
      var pp = FS.model.progress(profile, phase);
      el.textContent = t('checklist.phaseCount', { done: pp.done, total: pp.total });
    });
    var n = FS.model.upcoming(profile, 1)[0];
    root.querySelectorAll('.stop').forEach(function (li) {
      li.classList.toggle('is-next', !!n && li.getAttribute('data-id') === n.id);
    });
  }

  return {
    title: t('checklist.title'),
    tab: 'checklist',
    settings: true,
    html: html,
    mount: function (root) {
      root.addEventListener('change', function (e) {
        var box = e.target;
        if (!box.classList.contains('stop__check')) return;
        var li = box.closest('.stop');
        if (box.checked) FS.ui.burst(box);
        FS.store.setDone(li.getAttribute('data-id'), box.checked);
        li.classList.toggle('is-done', box.checked);
        li.classList.toggle('is-just-done', box.checked);
        updateCounts(root);
      });
      root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-show]');
        if (!btn) return;
        FS.store.set('showAll', btn.getAttribute('data-show') === 'all');
        FS.router.refresh({ focus: '[data-show="' + btn.getAttribute('data-show') + '"]' });
      });
    },
  };
};
