/* Small building blocks for the pages. Every piece of text goes through esc()
   so nothing typed by a student (or written by a translator) can become HTML. */
window.FS = window.FS || {};

FS.ui = (function () {
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Escaped text where **this** becomes bold.
  function rich(text) {
    return esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (FS.icons[name] || '') + '</svg>';
  }

  // Settings-style coloured square with a white icon.
  function tile(name, color) {
    return '<span class="tile tile--' + esc(color || 'gray') + '" aria-hidden="true">' + icon(name) + '</span>';
  }

  // Label tag: All students (circle), Domestic (square), International (diamond).
  // The shape means the label still reads without colour.
  function tag(label) {
    var shapes = {
      all: '<circle cx="5" cy="5" r="4"/>',
      domestic: '<rect x="1.2" y="1.2" width="7.6" height="7.6" rx="1"/>',
      international: '<path d="M5 .6 9.4 5 5 9.4.6 5z"/>',
    };
    return '<span class="tag tag--' + esc(label) + '"><svg class="tag__shape" viewBox="0 0 10 10" aria-hidden="true">' +
      shapes[label] + '</svg>' + esc(t('labels.' + label)) + '</span>';
  }

  function phasePill(phase) {
    return '<span class="phase-pill" style="--c: var(--line-' + esc(phase) + ')"><span class="phase-pill__line" aria-hidden="true"></span>' +
      esc(t('phases.' + phase)) + '</span>';
  }

  function date(iso) {
    try {
      return new Intl.DateTimeFormat(FS.i18n.info().htmlLang, { year: 'numeric', month: 'long', day: 'numeric' })
        .format(new Date(iso + 'T12:00:00'));
    } catch (e) {
      return iso;
    }
  }

  // One row in a grouped list. opts: href, external, tile:[icon,color], title, sub, meta(html), accessory, cls, attrs
  function row(opts) {
    var tagName = opts.href ? 'a' : (opts.button ? 'button' : 'div');
    var attrs = opts.attrs || '';
    if (opts.href) attrs += ' href="' + esc(opts.href) + '"';
    if (opts.external) attrs += ' target="_blank" rel="noopener"';
    if (opts.button) attrs += ' type="button"';
    var accessory = opts.accessory !== undefined ? opts.accessory
      : opts.external ? icon('arrowUpRight', 'row__acc')
      : opts.href ? icon('chevronRight', 'row__acc') : '';
    return '<' + tagName + ' class="row' + (opts.cls ? ' ' + opts.cls : '') + '"' + attrs + '>' +
      (opts.tile ? tile(opts.tile[0], opts.tile[1]) : '') +
      (opts.lead || '') +
      '<span class="row__text">' +
        '<span class="row__title">' + (opts.titleHtml || esc(opts.title)) + '</span>' +
        (opts.sub ? '<span class="row__sub">' + (opts.subHtml ? opts.sub : esc(opts.sub)) + '</span>' : '') +
        (opts.meta ? '<span class="row__meta">' + opts.meta + '</span>' : '') +
      '</span>' +
      (opts.external ? '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span>' : '') +
      accessory +
      '</' + tagName + '>';
  }

  // An official link as a row: page name, who runs it, arrow.
  function linkRow(id, extra) {
    var link = FS.links[id];
    if (!link) return '';
    return row(Object.assign({
      href: FS.model.linkUrl(id),
      external: true,
      title: t('links.' + id),
      sub: link.source,
    }, extra || {}));
  }

  // A grouped list section: optional header, rows, optional footer.
  function group(opts) {
    return '<section class="group' + (opts.cls ? ' ' + opts.cls : '') + '"' + (opts.id ? ' id="' + esc(opts.id) + '"' : '') + '>' +
      (opts.header ? '<h2 class="group__header">' + esc(opts.header) + '</h2>' : '') +
      '<div class="group__body">' + opts.body + '</div>' +
      (opts.footer ? '<p class="group__footer">' + (opts.footerHtml ? opts.footer : esc(opts.footer)) + '</p>' : '') +
      '</section>';
  }

  // The signature: your checklist as one transit line. Filled stops are done,
  // the ring is your next stop, and the line only lights up behind you.
  function routeStrip(profile) {
    var steps = FS.model.mine(profile);
    var next = FS.model.upcoming(profile, 1)[0];
    var p = FS.model.progress(profile);
    var anim = FS.anim || {};
    var html = '<div class="route" role="img" aria-label="' + esc(t('home.lineLabel', { done: p.done, total: p.total })) + '">';
    steps.forEach(function (s, i) {
      var done = FS.store.isDone(s.id);
      var isCurrent = next && next.id === s.id;
      if (i > 0) {
        var prev = steps[i - 1];
        html += '<span class="route__rail' + (FS.store.isDone(prev.id) ? ' is-lit' : '') +
          (anim.justDone === prev.id ? ' is-lighting' : '') +
          '" style="--c1: var(--line-' + prev.phase + '); --c2: var(--line-' + s.phase + ')"></span>';
      }
      html += '<span class="route__stop' + (done ? ' is-done' : '') + (isCurrent ? ' is-current' : '') +
        (anim.justDone === s.id ? ' is-just-done' : '') + (anim.justDone && isCurrent ? ' is-arriving' : '') +
        '" style="--c: var(--line-' + s.phase + ')"></span>';
    });
    return html + '</div>';
  }

  function notOfficial() {
    return '<p class="fineprint">' + icon('info') + '<span>' + esc(t('app.notOfficial')) + '</span></p>';
  }

  function campusName(profile) {
    return t('campuses.' + profile.campus);
  }

  // A step's own icon, on a tile in its phase colour. size: 'sm' | 'md' | 'lg'
  function stepTile(step, size) {
    return '<span class="step-tile step-tile--' + (size || 'md') + '" style="--c: var(--line-' + esc(step.phase) + ')" aria-hidden="true">' +
      icon(step.icon || 'check') + '</span>';
  }

  // Official route names use "⬌" between places; show it as an arrow icon.
  function routeName(name) {
    return name.split('⬌').map(function (part) { return esc(part.trim()); })
      .join(' ' + icon('arrowLeftRight', 'route-arrow') + '<span class="sr-only"> – </span> ');
  }

  function km(value) {
    if (value == null) return '';
    return t('map.km', { n: value < 10 ? value.toFixed(1) : Math.round(value) });
  }

  // One place in a list: icon, name, address, distance, Directions (+ official page for offices).
  function placeRow(p) {
    var type = FS.placeTypes[p.type] || FS.placeTypes.campus;
    var addr = p.address || t('map.noAddress');
    return '<div class="place">' + tile(type.icon, type.color) +
      '<div class="place__body"><h3 class="place__name">' + esc(p.name) + '</h3>' +
      '<p class="place__addr">' + esc(addr) + (p.km != null ? ' · <span class="place__km">' + esc(km(p.km)) + '</span>' : '') + '</p>' +
      '<div class="place__actions">' +
        '<a class="pill-btn" href="' + esc(FS.directionsUrl(p.lat, p.lon)) + '" target="_blank" rel="noopener">' + icon('navigation') +
          esc(t('map.directions')) + '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span></a>' +
        (p.url ? '<a class="pill-btn pill-btn--quiet" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(t('map.official')) + icon('arrowUpRight') +
          '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span></a>' : '') +
      '</div></div></div>';
  }

  // A map section: a "Show map" box (nothing loads until tapped) + the same places as a list.
  function mapSection(opts) {
    var places = FS.model.places(opts.types, opts.profile, opts.perType);
    if (!places.length) return '';
    var origin = FS.model.origin(opts.profile);
    FS.map.register(opts.key, { places: places, campus: FS.model.campusPin(opts.profile) });
    var hid = 'map-h-' + esc(opts.key);
    var hasOffices = places.some(function (p) { return p.url; });
    return '<section class="group" aria-labelledby="' + hid + '">' +
      '<h2 class="group__header" id="' + hid + '">' + esc(opts.title) + '</h2>' +
      '<div class="group__body">' +
        '<div class="mapbox" data-map="' + esc(opts.key) + '">' +
          '<div class="mapbox__canvas" role="region" aria-label="' + esc(t('map.mapLabel', { title: opts.title })) + '"></div>' +
          '<button class="mapbox__show" type="button">' + icon('map') + '<span><strong>' + esc(t('map.show')) + '</strong>' +
            '<small>' + esc(t('map.note')) + '</small></span></button>' +
          '<p class="mapbox__state mapbox__state--loading">' + esc(t('map.loading')) + '</p>' +
          '<p class="mapbox__state mapbox__state--offline">' + esc(t('map.offline')) + '</p>' +
          '<p class="mapbox__state mapbox__state--failed">' + esc(t('map.failed')) + '</p>' +
        '</div>' +
        places.map(placeRow).join('') +
      '</div>' +
      '<p class="group__footer">' + esc(t('map.fromPlace', { place: origin ? origin.name : '' })) + ' ' +
        esc(t(hasOffices ? 'map.dataNoteOffices' : 'map.dataNote', { date: date(FS.mapData.generated) })) + '</p>' +
    '</section>';
  }

  // "About you" fields (all optional). Used by first-time setup and by Settings.
  function aboutFields(profile) {
    var a = FS.model.about(profile);
    var homes = (FS.mapData && FS.mapData.homeCities) || [];
    var homeOptions = '<option value="">' + esc(t('about.homeNone')) + '</option>' + homes.map(function (h) {
      return '<option value="' + esc(h.id) + '"' + (a.home && a.home.id === h.id ? ' selected' : '') + '>' + esc(h.name) + '</option>';
    }).join('');
    var ageBtn = function (v) {
      return '<button type="button" data-age="' + v + '" aria-pressed="' + (a.age === v) + '">' + esc(t('about.' + v)) + '</button>';
    };
    return '<div class="group__body form">' +
      '<label class="field" for="ab-name"><span class="field__label">' + esc(t('about.name')) + '</span>' +
        '<input class="field__input" id="ab-name" type="text" maxlength="40" autocomplete="given-name" spellcheck="false" placeholder="' + esc(t('about.namePh')) + '" value="' + esc(a.name) + '"></label>' +
      '<label class="field" for="ab-home"><span class="field__label">' + esc(t('about.home')) + '</span>' +
        '<select class="field__input" id="ab-home">' + homeOptions + '</select></label>' +
      '<label class="field" for="ab-start"><span class="field__label">' + esc(t('about.start')) + '</span>' +
        '<input class="field__input" id="ab-start" type="date" min="2024-01-01" max="2032-12-31" value="' + esc(a.start) + '"></label>' +
      '<div class="field" role="group" aria-labelledby="ab-age-l"><span class="field__label" id="ab-age-l">' + esc(t('about.age')) + '</span>' +
        '<div class="segmented segmented--inset">' + ageBtn('under18') + ageBtn('adult') + '</div></div>' +
      (profile.type === 'international'
        ? '<label class="field" for="ab-country"><span class="field__label">' + esc(t('about.country')) + '</span>' +
          '<input class="field__input" id="ab-country" type="text" maxlength="56" autocomplete="country-name" placeholder="' + esc(t('about.countryPh')) + '" value="' + esc(a.country) + '"></label>'
        : '') +
    '</div>';
  }

  // Reads the "About you" fields back (unknown or empty values become '').
  function readAbout(root) {
    var val = function (id) { var el = root.querySelector('#' + id); return el ? el.value.trim() : ''; };
    var pressed = root.querySelector('[data-age][aria-pressed="true"]');
    return {
      name: val('ab-name').slice(0, 40),
      home: val('ab-home'),
      start: val('ab-start'),
      age: pressed ? pressed.getAttribute('data-age') : '',
      country: val('ab-country').slice(0, 56),
    };
  }

  // Theme colour bubbles. Tapping one recolours the whole app straight away.
  function colourPicker() {
    var current = FS.theme ? FS.theme.accent() : 'niagara';
    var list = FS.theme ? FS.theme.accents : ['niagara'];
    return '<div class="swatches" role="group" aria-label="' + esc(t('colours.title')) + '">' + list.map(function (a) {
      return '<button type="button" class="swatch swatch--' + a + '" data-accent="' + a + '" aria-pressed="' + (current === a) + '">' +
        '<span class="swatch__dot">' + icon('check') + '</span><span>' + esc(t('colours.' + a)) + '</span></button>';
    }).join('') + '</div>';
  }

  // Wires up colour bubbles inside root (used by setup and Settings).
  function bindColourPicker(root) {
    root.addEventListener('click', function (e) {
      var sw = e.target.closest('[data-accent]');
      if (!sw || !root.contains(sw)) return;
      var value = sw.getAttribute('data-accent');
      FS.store.set('accent', value);
      FS.theme.setAccent(value);
      root.querySelectorAll('[data-accent]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === sw)); });
      burst(sw.querySelector('.swatch__dot'));
    });
  }

  // A little burst of confetti bubbles from an element (skipped if the student prefers less motion).
  function burst(el) {
    if (!el || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var r = el.getBoundingClientRect();
    var box = document.createElement('div');
    box.className = 'burst';
    box.setAttribute('aria-hidden', 'true');
    box.style.left = (r.left + r.width / 2) + 'px';
    box.style.top = (r.top + r.height / 2) + 'px';
    var colours = ['var(--tint-fill)', 'var(--line-before)', 'var(--line-week1)', 'var(--line-month1)', 'var(--line-ongoing)', 'var(--bubble-a)'];
    for (var i = 0; i < 16; i++) {
      var s = document.createElement('span');
      var angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
      var dist = 50 + Math.random() * 60;
      s.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
      s.style.setProperty('--dy', Math.round(Math.sin(angle) * dist) + 'px');
      s.style.setProperty('--c', colours[i % colours.length]);
      s.style.setProperty('--s', (8 + Math.round(Math.random() * 8)) + 'px');
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 1000);
  }

  // A mascot picture in a round bubble, or nothing if that picture isn't in img/mascots yet.
  function mascot(name, size) {
    var src = FS.config.mascots && FS.config.mascots[name];
    if (!src) return '';
    return '<img class="mascot" src="' + esc(src) + '" alt="" aria-hidden="true"' + (size ? ' style="--size: ' + size + 'px"' : '') + '>';
  }

  return {
    colourPicker: colourPicker, bindColourPicker: bindColourPicker, burst: burst, mascot: mascot,
    aboutFields: aboutFields, readAbout: readAbout,
    esc: esc, rich: rich, icon: icon, tile: tile, tag: tag, phasePill: phasePill, date: date,
    row: row, linkRow: linkRow, group: group, routeStrip: routeStrip, notOfficial: notOfficial,
    campusName: campusName, stepTile: stepTile, routeName: routeName, placeRow: placeRow, mapSection: mapSection,
  };
})();
