/* #/start: first-time setup, one question per screen (language, student type, campus). */
window.FS = window.FS || {};
FS.views = FS.views || {};

(function () {
  var esc = FS.ui.esc;
  var state = null;

  function pages() {
    var list = ['welcome'];
    if (FS.i18n.ready().length > 1) list.push('language');
    return list.concat(['type', 'campus', 'about']);
  }

  // extra = a leading tile (same width on every row); meta = a tag shown under the title.
  function choice(name, value, title, sub, checked, extra, meta) {
    var id = 'opt-' + name + '-' + value;
    return '<label class="row choice" for="' + id + '">' +
      (extra || '') +
      '<input class="choice__input" type="radio" name="' + name + '" id="' + id + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + '>' +
      '<span class="row__text"><span class="row__title">' + esc(title) + '</span>' +
      (sub ? '<span class="row__sub">' + esc(sub) + '</span>' : '') +
      (meta ? '<span class="row__meta">' + meta + '</span>' : '') + '</span>' +
      FS.ui.icon('check', 'choice__check') +
      '</label>';
  }

  FS.views.start = function () {
    var existing = FS.store.profile();
    if (!state) state = { page: 0, draft: Object.assign({}, existing || {}, { lang: FS.i18n.code() }) };
    var list = pages();
    if (state.page >= list.length) state.page = list.length - 1;
    var page = list[state.page];
    var d = state.draft;
    var html;

    if (page === 'welcome') {
      var features = FS.i18n.get('onboarding.features') || [];
      var icons = ['checklist', 'shield', 'mapPin', 'lock'];
      html = '<div class="setup setup--welcome">' +
        '<div class="setup__body">' +
          '<div class="setup__icon">' + (FS.ui.mascot('robot', 156) || FS.logo(88)) + '</div>' +
          '<h1 class="setup__title">' + esc(t('onboarding.welcomeTitle')) + '</h1>' +
          '<p class="setup__text">' + esc(t('onboarding.welcomeText')) + '</p>' +
          '<ul class="features">' + features.map(function (f, i) {
            return '<li class="feature">' + FS.ui.icon(icons[i] || 'check', 'feature__icon') +
              '<span><strong>' + esc(f.title) + '</strong><span>' + esc(f.text) + '</span></span></li>';
          }).join('') + '</ul>' +
          // Scan to open: on a computer or projector it opens the guide on your phone; on a phone, a friend can scan it.
          '<div class="qr-card">' +
            '<img class="qr-card__code" src="img/qr.svg" alt="" width="148" height="148">' +
            '<p class="qr-card__text">' +
              '<strong class="qr-card__title qr-card__title--wide">' + esc(t('onboarding.qrTitleWide')) + '</strong>' +
              '<strong class="qr-card__title qr-card__title--phone">' + esc(t('onboarding.qrTitlePhone')) + '</strong>' +
              '<span>' + esc(t('onboarding.qrText')) + '</span>' +
              '<span class="qr-card__url" translate="no">' + esc(FS.config.siteUrl.replace(/^https:\/\//, '').replace(/\/$/, '')) + '</span>' +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="setup__actions">' +
          '<button class="btn btn--filled btn--large btn--block" type="button" data-action="next">' + esc(t('onboarding.start')) + '</button>' +
          '<p class="setup__note">' + esc(t('app.notOfficial')) + '</p>' +
        '</div>' +
      '</div>';
    } else {
      var title, text, body, ready;
      if (page === 'language') {
        title = t('onboarding.languageTitle');
        text = '';
        body = FS.i18n.ready().map(function (l) {
          return choice('lang', l.code, l.name, l.draft ? t('common.draft') : '', d.lang === l.code);
        }).join('');
        ready = !!d.lang;
      } else if (page === 'type') {
        title = t('onboarding.typeTitle');
        text = t('onboarding.typeText');
        body = choice('type', 'domestic', t('labels.domesticStudent'), t('labels.domesticLong'), d.type === 'domestic', '', FS.ui.tag('domestic')) +
               choice('type', 'international', t('labels.internationalStudent'), t('labels.internationalLong'), d.type === 'international', '', FS.ui.tag('international'));
        ready = !!d.type;
      } else if (page === 'campus') {
        title = t('onboarding.campusTitle');
        text = t('onboarding.campusText');
        body = ['welland', 'notl'].map(function (c) {
          return choice('campus', c, t('campuses.' + c), FS.campuses[c].address, d.campus === c, FS.ui.tile('mapPin', c === 'welland' ? 'navy' : 'blue'));
        }).join('');
        ready = !!d.campus;
      } else {
        // "About you": every field optional, so the button is always ready.
        title = t('about.title');
        text = t('about.text');
        body = '<section class="group" aria-labelledby="colour-h"><h2 class="group__header" id="colour-h">' + esc(t('colours.title')) + '</h2>' +
          '<div class="group__body">' + FS.ui.colourPicker() + '</div></section>' +
          FS.ui.aboutFields(d);
        ready = true;
      }
      var isLast = state.page === list.length - 1;
      var wrap = page === 'about'
        ? body
        : '<div class="group__body choices" role="radiogroup" aria-labelledby="setup-title">' + body + '</div>';
      html = '<div class="setup">' +
        '<div class="setup__top">' +
          '<button class="navbar__back" type="button" data-action="back">' + FS.ui.icon('chevronLeft') + '<span>' + esc(t('onboarding.back')) + '</span></button>' +
          '<span class="setup__count">' + esc(t('onboarding.stepOf', { n: state.page, total: list.length - 1 })) + '</span>' +
        '</div>' +
        '<div class="setup__body">' +
          '<h1 class="setup__title" id="setup-title">' + esc(title) + '</h1>' +
          (text ? '<p class="setup__text">' + esc(text) + '</p>' : '') +
          wrap +
        '</div>' +
        '<div class="setup__actions">' +
          '<button class="btn btn--filled btn--large btn--block" type="button" data-action="next"' + (ready ? '' : ' disabled') + '>' +
            esc(isLast ? t('onboarding.finish') : t('onboarding.continue')) + '</button>' +
          (page === 'about' ? '<button class="btn btn--plain btn--block" type="button" data-action="skip">' + esc(t('about.skip')) + '</button>' : '') +
          '<p class="setup__note">' + FS.ui.icon('lock') + ' ' + esc(t('onboarding.privacy')) + '</p>' +
        '</div>' +
      '</div>';
    }

    return {
      title: t('app.name'),
      chrome: false,
      html: html,
      mount: function (root) {
        FS.ui.bindColourPicker(root);
        root.addEventListener('change', function (e) {
          var input = e.target;
          if (!input.classList.contains('choice__input')) return;
          d[input.name] = input.value;
          var next = root.querySelector('[data-action="next"]');
          if (next) next.disabled = false;
          if (input.name === 'lang') {
            FS.i18n.use(input.value).then(function () {
              FS.store.setLang(input.value);
              FS.app.renderChrome();
              FS.router.refresh({ focus: '#opt-lang-' + input.value });
            });
          }
        });
        root.addEventListener('click', function (e) {
          var age = e.target.closest('[data-age]');
          if (age) {
            var on = age.getAttribute('aria-pressed') !== 'true';
            root.querySelectorAll('[data-age]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            age.setAttribute('aria-pressed', String(on)); // tap again to clear
            return;
          }
          var btn = e.target.closest('[data-action]');
          if (!btn) return;
          var action = btn.getAttribute('data-action');
          var finish = function (withAbout) {
            var save = { lang: d.lang || FS.i18n.code(), type: d.type, campus: d.campus };
            if (withAbout) Object.assign(save, FS.ui.readAbout(root));
            FS.store.setProfile(save);
            FS.store.setLang(save.lang);
            state = null;
            location.hash = '#/';
          };
          if (action === 'back') {
            if (pages()[state.page] === 'about') Object.assign(d, FS.ui.readAbout(root));
            state.page = Math.max(0, state.page - 1);
            FS.router.refresh({ keepScroll: false, focus: 'h1' });
          } else if (action === 'skip') {
            finish(false);
          } else if (action === 'next') {
            if (state.page < pages().length - 1) {
              state.page++;
              FS.router.refresh({ keepScroll: false, focus: 'h1' });
            } else {
              finish(pages()[state.page] === 'about');
            }
          }
        });
      },
    };
  };

  // Called from Settings > Start over.
  FS.views.start.reset = function () { state = null; };
})();
