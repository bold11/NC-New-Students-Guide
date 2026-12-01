/* Appearance: Light by default (or Dark / Same as my phone), plus the theme colour
   (Niagara Blue by default, Sky Blue, Bubblegum Pink, Rose or Mint).
   This file loads in <head>, before the page is drawn, so there's no flash of the wrong colours. */
window.FS = window.FS || {};

FS.theme = (function () {
  var KEY = 'firstStepsNiagara.v1'; // same as FS.config.storageKey
  var ACCENTS = ['niagara', 'sky', 'bubblegum', 'rose', 'mint'];
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function savedData() {
    try { return JSON.parse(window.localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }

  function apply(choice) {
    var dark = choice === 'dark' || (choice === 'auto' && !!media && media.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  }

  function applyAccent(accent) {
    document.documentElement.setAttribute('data-accent', accent);
  }

  var data = savedData();
  var current = data.theme === 'dark' || data.theme === 'auto' ? data.theme : 'light';
  var accent = ACCENTS.indexOf(data.accent) !== -1 ? data.accent : 'niagara';
  apply(current);
  applyAccent(accent);

  // "Same as my phone" follows the phone when it switches between light and dark.
  if (media && media.addEventListener) {
    media.addEventListener('change', function () { if (current === 'auto') apply('auto'); });
  }

  return {
    accents: ACCENTS,
    get: function () { return current; },
    set: function (choice) { current = choice; apply(choice); },
    accent: function () { return accent; },
    setAccent: function (value) {
      if (ACCENTS.indexOf(value) === -1) value = 'niagara';
      accent = value;
      applyAccent(value);
    },
  };
})();
