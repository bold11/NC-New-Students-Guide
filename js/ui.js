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
        (opts.kicker ? '<span class="row__source">' + esc(opts.kicker) + '</span>' : '') +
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

  return {
    esc: esc, rich: rich, icon: icon, tile: tile, tag: tag, phasePill: phasePill, date: date,
    row: row, linkRow: linkRow, group: group, routeStrip: routeStrip, notOfficial: notOfficial,
    campusName: campusName,
  };
})();
