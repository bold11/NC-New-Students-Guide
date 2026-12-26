/* #/help: emergency, phone lines, college services, and staying safe from immigration scams. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.views.help = function (params, profile) {
  var ui = FS.ui, esc = ui.esc;

  var emergency = '<section class="sos" aria-labelledby="sos-title">' +
    '<h2 class="sos__title" id="sos-title">' + esc(t('help.emergencyTitle')) + '</h2>' +
    '<p class="sos__text">' + esc(t('help.emergencyText')) + '</p>' +
    '<a class="btn btn--sos btn--large btn--block" href="tel:911">' + ui.icon('phone') + esc(t('help.call911')) + '</a>' +
  '</section>';

  var talk = FS.helpContacts.map(function (c) {
    var key = 'help.contacts.' + c.id + '.';
    var actions = '<a class="pill-btn" href="tel:' + esc(c.tel || c.call) + '">' + ui.icon('phone') + esc(t('help.call', { number: c.call })) + '</a>';
    if (c.text) {
      actions += '<a class="pill-btn" href="sms:' + esc(c.text.number) + '?&body=' + encodeURIComponent(c.text.body) + '">' + ui.icon('messageSquare') +
        esc(t('help.text', { body: c.text.body, number: c.text.number })) + '</a>';
    }
    if (c.link) {
      actions += '<a class="pill-btn pill-btn--quiet" href="' + esc(FS.model.linkUrl(c.link)) + '" target="_blank" rel="noopener">' + esc(t('help.website')) + ui.icon('arrowUpRight') +
        '<span class="sr-only"> ' + esc(t('common.opensNewTab')) + '</span></a>';
    }
    return '<div class="contact">' + ui.tile(c.icon, c.tile) +
      '<div class="contact__body"><h3 class="contact__name">' + esc(t(key + 'name')) + '</h3>' +
      '<p class="contact__desc">' + esc(t(key + 'desc')) + '</p>' +
      '<div class="contact__actions">' + actions + '</div></div></div>';
  }).join('');

  var college = FS.helpCollege.map(function (c) {
    var key = 'help.college.' + c.id + '.';
    var row = ui.row({
      href: FS.model.linkUrl(c.link),
      external: true,
      tile: [c.icon, c.tile],
      title: t(key + 'name'),
      sub: t(key + 'desc'),
      meta: c.label ? ui.tag(c.label) : '',
    });
    if (c.email) {
      row += ui.row({ href: 'mailto:' + c.email, tile: ['mail', 'gray'], title: c.email, sub: t('help.email'), accessory: ui.icon('chevronRight', 'row__acc') });
    }
    return row;
  }).join('');

  var html =
    '<header class="large-title' + (ui.mascot('knight') ? ' mascot-row' : '') + '"><h1>' + esc(t('help.title')) + '</h1>' + ui.mascot('knight') + '</header>' +
    ui.split(emergency +
    '<section class="group" aria-labelledby="talk-h"><h2 class="group__header" id="talk-h">' + esc(t('help.talkTitle')) + '</h2>' +
      '<div class="group__body">' + talk + '</div></section>',
    ui.group({ header: t('help.collegeTitle'), body: college }) +
    ui.group({
      header: t('help.safetyTitle'),
      body: FS.helpSafety.map(function (id) { return ui.linkRow(id); }).join(''),
      footer: t('help.safetyFooter'),
    })) +
    ui.notOfficial();

  return { title: t('help.title'), tab: 'help', settings: true, html: html };
};
