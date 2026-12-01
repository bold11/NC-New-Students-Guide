/* #/settings: language, student type, campus, progress and about. */
window.FS = window.FS || {};
FS.views = FS.views || {};

(function () {
  var confirming = null; // 'reset' | 'startOver' | null

  FS.views.settings = function (params, profile) {
    var ui = FS.ui, esc = ui.esc;

    // meta = a tag shown under the title, so every title starts at the same place.
    function choice(name, value, title, sub, checked, meta) {
      var id = 'set-' + name + '-' + value;
      return '<label class="row choice" for="' + id + '">' +
        '<input class="choice__input" type="radio" name="' + name + '" id="' + id + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="row__text"><span class="row__title">' + esc(title) + '</span>' +
        (sub ? '<span class="row__sub">' + esc(sub) + '</span>' : '') +
        (meta ? '<span class="row__meta">' + meta + '</span>' : '') + '</span>' +
        ui.icon('check', 'choice__check') + '</label>';
    }

    var langs = FS.i18n.ready();
    var language = langs.length > 1 ? ui.group({
      header: t('settings.languageTitle'),
      body: '<div role="radiogroup" aria-label="' + esc(t('settings.languageTitle')) + '">' + langs.map(function (l) {
        return choice('lang', l.code, l.name, l.draft ? t('common.draft') : '', FS.i18n.code() === l.code);
      }).join('') + '</div>',
    }) : '';

    var type = ui.group({
      header: t('settings.typeTitle'),
      body: '<div role="radiogroup" aria-label="' + esc(t('settings.typeTitle')) + '">' +
        choice('type', 'domestic', t('labels.domesticStudent'), t('labels.domesticLong'), profile.type === 'domestic', ui.tag('domestic')) +
        choice('type', 'international', t('labels.internationalStudent'), t('labels.internationalLong'), profile.type === 'international', ui.tag('international')) +
      '</div>',
    });

    var campus = ui.group({
      header: t('settings.campusTitle'),
      body: '<div role="radiogroup" aria-label="' + esc(t('settings.campusTitle')) + '">' + ['welland', 'notl'].map(function (c) {
        return choice('campus', c, t('campuses.' + c), FS.campuses[c].address, profile.campus === c);
      }).join('') + '</div>',
    });

    var aboutYou = '<section class="group" aria-labelledby="you-h"><h2 class="group__header" id="you-h">' + esc(t('about.title')) + '</h2>' +
      ui.aboutFields(profile) +
      '<p class="group__footer">' + esc(t('about.privacy')) + '</p></section>';

    var theme = FS.theme ? FS.theme.get() : 'light';
    var appearance = ui.group({
      header: t('settings.appearanceTitle'),
      body: '<div class="segmented segmented--inset segmented--cell" role="group" aria-label="' + esc(t('settings.appearanceTitle')) + '">' +
        ['light', 'dark', 'auto'].map(function (v) {
          var label = { light: 'settings.themeLight', dark: 'settings.themeDark', auto: 'settings.themeAuto' }[v];
          return '<button type="button" data-theme-choice="' + v + '" aria-pressed="' + (theme === v) + '">' + esc(t(label)) + '</button>';
        }).join('') + '</div>' + ui.colourPicker(),
    });

    var maps = ui.group({
      header: t('settings.mapsTitle'),
      body: '<label class="row row--switch" for="set-automaps"><span class="row__text"><span class="row__title">' + esc(t('map.autoShow')) + '</span></span>' +
        '<input class="switch" type="checkbox" id="set-automaps" role="switch"' + (FS.store.get('autoMaps', false) ? ' checked' : '') + '></label>',
      footer: t('map.autoShowFooter'),
    });

    var checklist = ui.group({
      header: t('settings.checklistTitle'),
      body: '<label class="row row--switch" for="set-showall"><span class="row__text"><span class="row__title">' + esc(t('settings.showAll')) + '</span></span>' +
        '<input class="switch" type="checkbox" id="set-showall" role="switch"' + (FS.model.showAll() ? ' checked' : '') + '></label>',
      footer: t('settings.showAllFooter'),
    });

    function confirmPanel(kind) {
      return '<div class="confirm" role="group" aria-labelledby="confirm-text">' +
        '<p class="confirm__text" id="confirm-text">' + esc(t(kind === 'reset' ? 'settings.resetText' : 'settings.startOverText')) + '</p>' +
        '<div class="confirm__actions">' +
          '<button class="btn btn--tinted" type="button" data-action="cancel">' + esc(t('settings.cancel')) + '</button>' +
          '<button class="btn btn--destructive" type="button" data-action="' + (kind === 'reset' ? 'do-reset' : 'do-start-over') + '">' +
            esc(t(kind === 'reset' ? 'settings.resetYes' : 'settings.startOverYes')) + '</button>' +
        '</div></div>';
    }

    var progress = ui.group({
      header: t('settings.progressTitle'),
      body:
        ui.row({ button: true, attrs: ' data-action="ask-reset" aria-expanded="' + (confirming === 'reset') + '"', title: t('settings.reset'), sub: t('settings.resetSub'), cls: 'row--destructive', tile: ['rotate', 'orange'], accessory: '' }) +
        (confirming === 'reset' ? confirmPanel('reset') : '') +
        ui.row({ button: true, attrs: ' data-action="ask-start-over" aria-expanded="' + (confirming === 'startOver') + '"', title: t('settings.startOver'), sub: t('settings.startOverSub'), cls: 'row--destructive', tile: ['trash', 'gray'], accessory: '' }) +
        (confirming === 'startOver' ? confirmPanel('startOver') : ''),
    });

    var about = ui.group({
      header: t('settings.aboutTitle'),
      body:
        '<div class="about">' + FS.logo(56) +
          '<div><p class="about__name">' + esc(t('app.name')) + '</p><p class="about__made">' + esc(t('settings.madeBy')) + '</p></div></div>' +
        '<p class="cell-text">' + esc(t('settings.aboutText')) + '</p>' +
        '<p class="cell-text">' + esc(t('settings.privacyText')) + '</p>' +
        (FS.config.feedbackUrl ? ui.row({ href: FS.config.feedbackUrl, external: true, tile: ['flag', 'gray'], title: t('settings.feedback') }) : ''),
      footer: t('settings.reviewed', { date: ui.date(FS.config.contentReviewed) }),
    });

    var html =
      '<header class="large-title"><h1>' + esc(t('settings.title')) + '</h1></header>' +
      language + appearance + type + campus + aboutYou + checklist + maps + progress + about;

    return {
      title: t('settings.title'),
      tab: 'settings',
      back: { href: '#/', label: t('nav.home') },
      html: html,
      mount: function (root) {
        ui.bindColourPicker(root);
        // "About you" saves as you go (no Save button), then says so quietly.
        var timer = null;
        function saveAbout() {
          clearTimeout(timer);
          FS.store.setProfile(ui.readAbout(root));
          FS.app.announce(t('about.saved'));
        }
        root.addEventListener('input', function (e) {
          if (e.target.id !== 'ab-name' && e.target.id !== 'ab-country') return;
          clearTimeout(timer);
          timer = setTimeout(saveAbout, 700);
        });
        root.addEventListener('change', function (e) {
          var el = e.target;
          if (el.id === 'set-showall') {
            FS.store.set('showAll', el.checked);
            return;
          }
          if (el.id === 'set-automaps') {
            FS.store.set('autoMaps', el.checked);
            return;
          }
          if (/^ab-/.test(el.id)) {
            saveAbout();
            return;
          }
          if (!el.classList.contains('choice__input')) return;
          if (el.name === 'lang') {
            FS.i18n.use(el.value).then(function () {
              FS.store.setLang(el.value);
              FS.app.renderChrome();
              FS.router.refresh({ focus: '#set-lang-' + el.value });
            });
          } else {
            var change = {};
            change[el.name] = el.value;
            FS.store.setProfile(change);
            if (el.name === 'campus') {
              // A new campus means a new default city for job searches.
              var js = FS.store.get('jobSearch', null);
              if (js) { js.city = FS.campuses[el.value].jobCity; FS.store.set('jobSearch', js); }
            }
            FS.router.refresh({ focus: '#' + el.id });
          }
        });
        root.addEventListener('click', function (e) {
          var themeBtn = e.target.closest('[data-theme-choice]');
          if (themeBtn) {
            var choice = themeBtn.getAttribute('data-theme-choice');
            FS.store.set('theme', choice);
            FS.theme.set(choice);
            root.querySelectorAll('[data-theme-choice]').forEach(function (b) {
              b.setAttribute('aria-pressed', String(b === themeBtn));
            });
            return;
          }
          var age = e.target.closest('[data-age]');
          if (age) {
            var on = age.getAttribute('aria-pressed') !== 'true';
            root.querySelectorAll('[data-age]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            age.setAttribute('aria-pressed', String(on)); // tap again to clear
            saveAbout();
            return;
          }
          var btn = e.target.closest('[data-action]');
          if (!btn) return;
          var action = btn.getAttribute('data-action');
          if (action === 'ask-reset') { confirming = confirming === 'reset' ? null : 'reset'; FS.router.refresh({ focus: '[data-action="' + (confirming ? 'cancel' : 'ask-reset') + '"]' }); }
          else if (action === 'ask-start-over') { confirming = confirming === 'startOver' ? null : 'startOver'; FS.router.refresh({ focus: '[data-action="' + (confirming ? 'cancel' : 'ask-start-over') + '"]' }); }
          else if (action === 'cancel') { var was = confirming; confirming = null; FS.router.refresh({ focus: '[data-action="' + (was === 'reset' ? 'ask-reset' : 'ask-start-over') + '"]' }); }
          else if (action === 'do-reset') {
            confirming = null;
            FS.store.resetProgress();
            FS.router.refresh({ focus: '[data-action="ask-reset"]' });
            FS.app.announce(t('settings.resetDone'));
          } else if (action === 'do-start-over') {
            confirming = null;
            FS.store.clearAll();
            if (FS.theme) { FS.theme.set('light'); FS.theme.setAccent('niagara'); }
            if (FS.views.start.reset) FS.views.start.reset();
            location.hash = '#/start';
          }
        });
      },
    };
  };
})();
